# AIRE: el split del despiece en la pared del salón, con el sofá debajo. Frío: tarde de verano, con la lama hacia delante. Calor: noche de invierno, con la lámpara encendida y la lama hacia el suelo.
# El aire no se renderiza aquí: es la simulación de niebla.swift, vista con estas mismas cámaras.
#   python aire.py <split.blend> <carpeta> <ancho> <muestras> [toma ...]
import sys; BLEND = sys.argv.pop(1)
from comun import *
import comun, random
s = motor(200); rr = random.Random(11)
SP = traer_blend(BLEND); ALTO = 1960  # el split cuelga a 1,96 m
import estudio
estudio.cerrar(True); SP['aletas'].hide_render = True; LAMA = {o.name: o.matrix_world.copy() for o in SP['lama'].objects}
SUBE = Matrix.Translation((0, 0, ALTO * .001))
for c in SP.values():
    for o in c.objects: o.matrix_world = SUBE @ o.matrix_world
piv = Vector((0, -.1506, .0046))
def lama(g):
    M = SUBE @ Matrix.Translation(piv) @ Matrix.Rotation(radians(g), 4, 'X') @ Matrix.Translation(-piv)
    for n, m in LAMA.items(): bpy.data.objects[n].matrix_world = M @ m
# --- habitación
c = coleccion('sala'); pared = yeso('yeso', (.60, .555, .49), (.55, .505, .44), .5); caja('pared', -3600, 3600, -60, 0, -100, 2900, pared, c, bis=0); caja('techo', -3600, 3600, -60, 1200, 2700, 2760, yeso('yeso2', (.78, .76, .72), (.75, .73, .69), .3), c, bis=0)
su = roble('suelo', .8, 'x', .4); [caja('tabla', -3600, 3600, d, d + 178, -40, 0, su, c, bis=1) for d in range(0, 3600, 180)]
# --- sofá: respaldo, brazos y cojines de lino, blandos
lino = tela('lino', (.50, .455, .385), (.43, .39, .33), 900); lana = tela('lana', (.075, .115, .105), (.055, .09, .082), 520, .7); mosta = tela('mosta', (.42, .235, .06), (.35, .19, .05), 620, .6)
def blando(n, cx, cd, ch, w, d, h, m, giro=0, inc=0, p=3.6, arr=5.0, sem=0, vivo=True):
    """Cojín: superelipsoide con las esquinas apuradas, arrugas de tela y un vivo en la costura"""
    from mathutils import noise as nz
    U, W_ = 96, 64; v, f = [], []; sg = lambda q, e: abs(q) ** e * (1 if q >= 0 else -1)
    for i in range(W_ + 1):
        b = -pi / 2 + pi * i / W_
        for j in range(U):
            a = 2 * pi * j / U; e = 2 / p; pic = (1 - .05 * cos(4 * a)) if vivo == 2 else 1; x = sg(cos(a), e) * abs(cos(b)) ** .55 * pic; z = sg(sin(a), e) * abs(cos(b)) ** .55 * pic; y = sin(b); r2 = min(1, (x * x + z * z) ** .5); y *= (1 - .55 * max(abs(x), abs(z)) ** 5)
            q = Vector((x * w / 2, -y * d / 2, z * h / 2)); k = arr * (nz.noise(Vector((q.x * .008 + sem, q.z * .008, sem))) + .5 * nz.noise(Vector((q.x * .021, q.z * .021 + sem, 3 + sem)))) + arr * .7 * max(0, max(abs(x), abs(z)) - .6) * sin(q.x * .06 + q.z * .05 + sem * 5) ; q += Vector((x * .2, -y, z * .2)) * k; v.append(q * .001)
    f = [(i * U + j, i * U + (j + 1) % U, (i + 1) * U + (j + 1) % U, (i + 1) * U + j) for i in range(W_) for j in range(U)]; o = objeto(n, v, f, m, coleccion_('sofa'), ang=80)
    if vivo:
        P = [Vector((sg(cos(2 * pi * j / 160), 2 / p) * w / 2, 0, sg(sin(2 * pi * j / 160), 2 / p) * h / 2)) * .001 * ((1 - .05 * cos(8 * pi * j / 160)) if vivo == 2 else 1) for j in range(161)]; barrido(n + '_v', P, 2.6, m, coleccion_('sofa'), n=10, tapas=False); vv = bpy.context.scene.objects[-1] if False else [q for q in coleccion_('sofa').objects if q.name.startswith(n + '_v')][-1]
        vv.matrix_world = Matrix.Translation(V(cx, cd, ch)) @ Matrix.Rotation(radians(giro), 4, 'Y') @ Matrix.Rotation(radians(inc), 4, 'X')
    o.matrix_world = Matrix.Translation(V(cx, cd, ch)) @ Matrix.Rotation(radians(giro), 4, 'Y') @ Matrix.Rotation(radians(inc), 4, 'X'); return o
def coleccion_(n): return bpy.data.collections.get(n) or coleccion(n)
for i, x in enumerate((-560, 560)): blando('resp', x, 300, 690, 1120, 260, 560, lino, inc=-9, p=11, arr=7, sem=i * 3.1); blando('asiento', x, 640, 400, 1120, 260, 900, lino, inc=90, p=8, arr=5, sem=8 + i)
for x in (-1230, 1230): blando('brazo', x, 560, 420, 230, 900, 640, lino, p=7, arr=4, sem=x)
caja('zocalo', -1290, 1290, 110, 980, 70, 330, lino, coleccion_('sofa'), bis=24, seg=5)
blando('coj1', -770, 470, 735, 520, 190, 500, lana, giro=-7, inc=-20, p=5, arr=9, sem=1.7, vivo=2); blando('coj2', -395, 520, 700, 430, 170, 410, mosta, giro=9, inc=-24, p=5, arr=9, sem=5.2, vivo=2); blando('coj3', 820, 470, 730, 520, 190, 490, lana, giro=6, inc=-19, p=5, arr=9, sem=9.1, vivo=2)
# --- lámpara de pie con pantalla de lino, a la derecha; ventana con visillo, a la izquierda
c = coleccion('lampara'); neg = material('neg', (.02, .02, .02), rug=.4, metal=.6, canto=.5); LX, LD, LH = 1330, 330, 1500; cilindro('pie', V(LX, LD, 0), (0, 0, 1), 9, 1700, neg, c); cilindro('base', V(LX, LD, 0), (0, 0, 1), 140, 14, neg, c, n=72, bis=2)
pan = material('pantalla', (.78, .70, .58), rug=.9, emision=(1, .62, .30), fuerza=0); torno('pantalla', [(0, 210), (300, 168), (300, 166), (0, 208), (0, 210)], V(LX, LD, LH - 60), (0, 0, 1), pan, c, n=96)
b_l = bombilla('bomb', (LX, LD, LH + 90), 60, (1, .66, .36), 30)
c = coleccion('visillo'); vis = material('vis', (.80, .79, .76), rug=.95); vis.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .35
v = []; NP = 260
for z in (0, 2640):
    for i in range(NP + 1): x = -2900 + 1300 * i / NP; v.append(V(x, 70 + 34 * sin(i * .42) + 12 * sin(i * .19 + 1), z))
objeto('visillo', v, [(i, i + 1, NP + 2 + i, NP + 1 + i) for i in range(NP)], vis, c, ang=80); cilindro('barra', V(-3000, 78, 2650), (1, 0, 0), 11, 1500, neg, c); VIS = list(c.objects)
# --- luces
dia = luz('dia', (-2900, 1500, 1700), (200, 200, 1200), 1500, 1900, (.80, .90, 1), 60); _s = luz('sol_n', (-2600, 2000, 2500), (0, 0, 1500), 120, 120, (1, .90, .74), 0); rell = luz('relleno', (1800, 3300, 1500), (0, 0, 1500), 1800, 1600, (.75, .84, 1), 10); noche = luz('noche', (-2900, 1500, 1700), (0, 200, 1200), 1500, 1900, (.26, .42, 1), 0); techo = luz('techo', (0, 1700, 2650), (0, 500, 1500), 1200, 500, (1, .72, .45), 0)
SOL = bpy.data.lights.new('sol', 'SUN'); SOL.angle = .012; SOL.color = (1, .86, .66); so = bpy.data.objects.new('sol', SOL); bpy.context.scene.collection.objects.link(so); so.rotation_euler = Vector((.80, .72, -.46)).to_track_quat('-Z', 'Y').to_euler()
# plantilla de la ventana: solo la nota el sol (dos hojas de tres vidrios)
gx, gz, gd = -4520, 2350, 2700; hu = [(gx + i * 520, gx + i * 520 + 470, gz + j * 480, gz + j * 480 + 430) for i in range(2) for j in range(3)]; XS = sorted({gx - 6000, gx + 9000, *[q for h in hu for q in h[:2]]}); ZS = sorted({gz - 6000, gz + 6000, *[q for h in hu for q in h[2:]]})
v = [V(x, gd, z) for z in ZS for x in XS]; n = len(XS); cx = lambda i, j: any(a <= (XS[i] + XS[i + 1]) / 2 <= b and p <= (ZS[j] + ZS[j + 1]) / 2 <= q for a, b, p, q in hu)
g = objeto('plantilla', v, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ZS) - 1) for i in range(n - 1) if not cx(i, j)], neg, coleccion_('visillo'), suave=False, recalcular=False)
gg = bpy.data.collections.new('solo_sol'); gg.objects.link(g)
for l in bpy.data.objects:
    if l.type == 'LIGHT' and l.name != 'sol' and l is not so: k_ = bpy.data.collections.new('b_' + l.name); [k_.objects.link(o) for o in bpy.data.objects if o.type == 'MESH' and o is not g]; l.light_linking.blocker_collection = k_
g.visible_camera = g.visible_glossy = g.visible_diffuse = g.visible_transmission = False
ambiente('interior', .10)
def estado(e):
    f = e['frio']; dia.data.energy = 64 if f else 0; SOL.energy = 6 if f else 0; rell.data.energy = 26 if f else 3; noche.data.energy = 0 if f else 11; techo.data.energy = 0 if f else 7; b_l.data.energy = 0 if f else 46; pan.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0 if f else 2.2
    for o in VIS: o.location.x = e.get('vis', 0) * .001
    # Capas para que la cortina ondee en la web: «fondo» (todo menos ella, con su sombra), «tela» (solo ella) y «sofa» (lo que tiene delante)
    capa = e.get('capa'); sofa = set(bpy.data.collections['sofa'].objects); s.render.film_transparent = capa in ('tela', 'sofa'); s.render.image_settings.color_mode = 'RGBA' if s.render.film_transparent else 'RGB'
    for o in bpy.data.objects:
        if o.type == 'MESH' and o is not g: o.visible_camera = {None: True, 'fondo': o not in VIS, 'tela': o in VIS, 'sofa': o in sofa}[capa]
    lama(e.get('lama', 42)); estudio.encender(5 if e.get('on', 1) else 0)
CH = camara('h', (60, 100, 1560), 3050, 13, 1, 42, 4, (0, 210, 2050)); CV = camara('v', (0, 100, 1530), 1330, 13, 1, 52, 4, (0, 210, 2050))
LAMAS = [42, 52, 62, 73, 84, 96, 107, 118]  # grados de la lama, del frío al calor
TOMAS, VX, TELA = {}, {'h': 420, 'v': 1050}, {'h': (0, 0, .1875, 1), 'v': (0, 0, .25, 1)}  # TELA: el trozo de imagen que ocupa la cortina
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    for n, f in (('frio', 1), ('calor', 0)): TOMAS[f'{n}-{a}'] = (cam, dict(frio=f, vis=VX[a], lama=LAMAS[0 if f else -1]), asp, None)
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    for n, f in (('frio', 1), ('calor', 0)):
        for q in ('fondo', 'tela', 'sofa'): TOMAS[f'{q}-{n}-{a}'] = (cam, dict(frio=f, vis=VX[a], capa=q), asp, TELA[a])
# la lama girando, con cada luz: solo el trozo de imagen que cambia
LAMA_R = {a: region(cam, asp, cubo(-425, 425, 0, 260, ALTO - 95, ALTO + 95), (26, 10, 26, 40)) for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5))}
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    for n, f in (('frio', 1), ('calor', 0)):
        for k, g_ in enumerate(LAMAS): TOMAS[f'lama-{n}-{a}-{k}'] = (cam, dict(frio=f, vis=VX[a], lama=g_), asp, LAMA_R[a])
DATOS = {a: dict(tela=TELA[a], lama=LAMA_R[a]) for a in ('h', 'v')}
if __name__ == '__main__': apuntar(DATOS); tomar(TOMAS, estado)
