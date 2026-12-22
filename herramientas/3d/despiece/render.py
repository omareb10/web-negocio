# Saca todas las capas del despiece, con fondo transparente y la misma cámara (así encajan al píxel).
#   python render.py <modelo.blend> <carpeta> <px por metro> <muestras> [capa ...]
# Capas:  s_<pieza>  la pieza suelta, bien iluminada
#         m_<n>      montaje hasta la pieza n (con sus sombras de verdad)
#         encendido  split cerrado, pantalla encendida y sin lama · l_<grados>  solo la lama, abierta esos grados
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as proy
import estudio

blend, carpeta, escala, muestras = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
ORDEN = [('chasis',), ('turbina',), ('motor',), ('bateria',), ('bandeja',), ('placa',), ('aletas', 'lama'), ('filtro_i', 'filtro_d'), ('carcasa',)]
SUELTAS = [q for g in ORDEN for q in g]
ANGULOS = [0, 15, 30, 45, 60]
capas = sys.argv[5:] or ['s_' + q for q in SUELTAS] + ['m_%d' % i for i in range(1, 9)] + ['encendido'] + ['l_%02d' % a for a in ANGULOS]
ANCHO, ASPECTO = 1.2, 1.6

bpy.ops.wm.open_mainfile(filepath=blend)
s = estudio.render(muestras, 0.012); estudio.luces(); cam = estudio.camara(ANCHO, ASPECTO)
s.render.resolution_x = round(ANCHO * escala); s.render.resolution_y = round(ANCHO * escala / ASPECTO)
os.makedirs(carpeta, exist_ok=True)
mundo = {q.name: q.matrix_world.copy() for q in bpy.data.collections['lama'].objects}


def limpiar():
    for q in bpy.data.objects:
        if q.type == 'MESH':
            q.is_holdout = False; q.visible_camera = True; q.hide_render = False
    for n, m in mundo.items():
        bpy.data.objects[n].matrix_world = m
    estudio.encender(0); bpy.data.collections['fondo_boca'].hide_render = True


for c in capas:
    t = time.time(); limpiar()
    if c.startswith('s_'):
        estudio.solo([c[2:]])
    elif c.startswith('m_'):
        n = int(c[2:]); estudio.solo([q for g in ORDEN[:n + 1] for q in g])
        if n == 8:
            estudio.cerrar()
    elif c == 'encendido':
        estudio.solo([q for q in SUELTAS if q != 'lama']); estudio.cerrar(); estudio.encender()
        bpy.data.collections['lama'].hide_render = False                        # la lama no se ve, pero su sombra y su reflejo sí
        estudio.abrir_lama(60)
        for q in bpy.data.collections['lama'].objects:
            q.visible_camera = False
    elif c.startswith('l_'):
        estudio.solo(SUELTAS); estudio.cerrar(); estudio.encender(); estudio.abrir_lama(float(c[2:]))
        for g in SUELTAS + ['fondo_boca']:
            for q in bpy.data.collections[g].objects:
                if g == 'carcasa':
                    q.is_holdout = True                                          # recorta la lama por donde la tapa la carcasa
                elif g != 'lama':
                    q.visible_camera = False
    s.render.filepath = os.path.join(carpeta, c + '.png')
    bpy.ops.render.render(write_still=True)
    print(c, round(time.time() - t, 1), 's', flush=True)

# Puntos en la imagen (0..1 del encuadre, desde arriba a la izquierda) para la web: la lama y la boca
cam.data.clip_start = 0.01; bpy.context.view_layer.update()


def P(x, d, h):
    v = proy(s, cam, Vector((x / 1000, -d / 1000, h / 1000))); return [round(v.x, 5), round(1 - v.y, 5)]


from math import radians, sin, cos
piv = (150.6, 4.6); sup = (208, 84)
lama = {}
for a in range(0, 61, 5):
    r = radians(a); dd, dh = sup[0] - piv[0], sup[1] - piv[1]
    b = (piv[0] + dd * cos(r) + dh * sin(r), piv[1] - dd * sin(r) + dh * cos(r))
    lama[a] = [P(-384, *piv), P(384, *piv), P(0, *b)]
json.dump(dict(ancho=ANCHO, aspecto=ASPECTO, angulos=ANGULOS, lama=lama,
               boca=[P(x, d, h) for x, d, h in ((-380, 176, 62), (380, 176, 62), (-380, 150, 12), (380, 150, 12))],
               aire=[[P(x, d, h) for x in (-380, -190, 0, 190, 380)] for d, h in ((168, 40), (205, 30), (250, 4), (310, -38), (385, -98), (475, -180), (570, -285))]),
          open(os.path.join(carpeta, 'puntos.json'), 'w'))
