# Saca las capas de cualquier despiece (el split tiene el suyo en render.py): construye el modelo y lo renderiza, todo en la misma cámara.
#   python capas.py <cuadro|grifo|placas> <carpeta> <px por metro> <muestras> [capa ...]
# El modelo define: ORDEN (grupos de piezas, de dentro hacia fuera; el primero es la base), CAMARA, FINALES {capa: función}, puntos(P) y, si quiere, luces(E).
# Capas: s_<pieza> suelta · m_<n> montaje hasta el grupo n · las de FINALES.   «prueba» en vez de carpeta/px: ver al final.
import sys, os, json, time, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as proy
import estudio, util

nombre, carpeta, escala, muestras = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
M = importlib.import_module(nombre); SUELTAS = [q for g in M.ORDEN for q in g]
capas = sys.argv[5:] or ['s_' + q for q in SUELTAS] + ['m_%d' % i for i in range(1, len(M.ORDEN))] + list(M.FINALES)
C = M.CAMARA; ANCHO, ASPECTO = C['ancho'], C['aspecto']
s = estudio.render(muestras, 0.012); cam = estudio.camara(**C)


def luces(k=1.0, calida=0.0):
    """La misma luz que el split: principal suave a la izquierda, contornos fríos y un toque dorado."""
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    L = estudio.luz; c = tuple(C['centro'])
    p = lambda x, y, z: (c[0] + x, c[1] + y, c[2] + z)
    L('principal', p(-1.25, -2.6, 1.4), c, 1.7, 1.3, (1.0, 0.99, 0.975), 92 * k); L('relleno', p(2.2, -2.2, 0.25), c, 1.4, 1.6, (0.88, 0.93, 1.0), 9 * k)
    L('cenital', p(0, 0.15, 1.8), c, 2.6, 0.5, (0.90, 0.94, 1.0), 17 * k); L('contorno_i', p(-1.7, 1.1, 0.6), c, 0.35, 1.7, (0.74, 0.85, 1.0), 46 * k); L('contorno_d', p(1.75, 0.85, 0.55), c, 0.35, 1.7, (0.78, 0.87, 1.0), 26 * k)
    L('reflejo', p(-2.0, -2.5, -0.5), c, 0.9, 1.5, (0.93, 0.96, 1.0), 9 * k, difusa=0)
    if calida:
        L('calida', p(0.5, -1.5, 1.7), c, 1.0, 0.8, (1.0, 0.72, 0.40), calida)
    if hasattr(M, 'luces'):
        M.luces(L, c, k)


s.render.resolution_x = round(ANCHO * escala); s.render.resolution_y = round(ANCHO * escala / ASPECTO); os.makedirs(carpeta, exist_ok=True)
for c in capas:
    t = time.time()
    for q in bpy.data.objects:
        if q.type == 'MESH': q.is_holdout = False; q.visible_camera = True; q.hide_render = False
    M.reposo(); luces()
    if c.startswith('s_'): estudio.solo([c[2:]])
    elif c.startswith('m_'): estudio.solo([q for g in M.ORDEN[:int(c[2:]) + 1] for q in g])
    else: estudio.solo(SUELTAS); M.FINALES[c](luces, estudio)
    if c.startswith('s_') and hasattr(M, 'suelta'): M.suelta(c[2:])
    s.render.filepath = os.path.join(carpeta, c + '.png'); bpy.ops.render.render(write_still=True); print('capa', c, round(time.time() - t, 1), 's', flush=True)
cam.data.clip_start = 0.01; bpy.context.view_layer.update()


def P(x, d, h):  # milímetros del modelo -> 0..1 del encuadre
    v = proy(s, cam, util.V(x, d, h)); return [round(v.x, 5), round(1 - v.y, 5)]


json.dump(dict(ancho=ANCHO, aspecto=ASPECTO, orden=['s_' + q for q in SUELTAS] + ['m_%d' % i for i in range(1, len(M.ORDEN))] + list(M.FINALES), ultimo=len(M.ORDEN) - 1, **M.puntos(P)), open(os.path.join(carpeta, 'puntos.json'), 'w'))
