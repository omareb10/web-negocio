# Modelo del split por piezas, en su sitio (montado). Genérico, sin marca. Medidas en mm.
#   python modelo.py <texturas> <salida.blend>
# Cada pieza va en su colección; render.py saca de aquí todas las imágenes.
import sys, os, json, random
from math import sin, cos, pi, radians, sqrt, atan2, hypot, degrees
import bpy, bmesh
from mathutils import Vector, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
import util

TEX, SALIDA = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(7)

# ---------- Materiales ----------
blanco = material('blanco', (0.80, 0.80, 0.785), rug=0.34, capa=0.18, capa_rug=0.28, sss=0.12, canto=0.5, grano=0.05, escala=1400)
frente = material('frente', (0.83, 0.83, 0.815), rug=0.24, capa=0.45, capa_rug=0.12, sss=0.10, canto=0.4)
blanco_int = material('blanco_int', (0.62, 0.62, 0.61), rug=0.5, sss=0.1, canto=0.4)
gris_osc = material('gris_osc', (0.085, 0.09, 0.098), rug=0.42, canto=0.6, grano=0.10, escala=1200)
gris_med = material('gris_med', (0.24, 0.25, 0.265), rug=0.42, canto=0.4, grano=0.06, escala=1200)
turb = material('turb', (0.085, 0.092, 0.104), rug=0.30, capa=0.3, capa_rug=0.18)
goma = material('goma', (0.018, 0.018, 0.019), rug=0.62, canto=0.4)
negro = material('negro', (0.02, 0.02, 0.022), rug=0.38, canto=0.25)
acero = material('acero', (0.62, 0.63, 0.65), rug=0.22, metal=1, canto=0.3)
zinc = material('zinc', (0.60, 0.615, 0.63), rug=0.34, metal=1, canto=0.3)
alu = material('alu', (0.86, 0.87, 0.885), rug=0.27, metal=1)
alu_pul = material('alu_pul', (0.86, 0.87, 0.88), rug=0.42, metal=1, canto=0.2)
oscuro = material('oscuro', (0.030, 0.031, 0.034), rug=0.6)          # interior de la carcasa: se lee como hueco
cobre = material('cobre', (0.93, 0.47, 0.27), rug=0.17, metal=1)
soldadura = material('soldadura', (0.86, 0.70, 0.42), rug=0.3, metal=1)
laton = material('laton', (0.86, 0.62, 0.26), rug=0.2, metal=1, canto=0.3)
resina = material('resina', (0.66, 0.655, 0.63), rug=0.46, sss=0.08, canto=0.5, grano=0.12, escala=700)
estano = material('estano', (0.72, 0.72, 0.70), rug=0.3, metal=1)
bandeja_m = material('bandeja', (0.70, 0.715, 0.73), rug=0.38, sss=0.15, canto=0.5, grano=0.05, escala=1200)
tubo_m = material('tubo', (0.56, 0.575, 0.59), rug=0.45, sss=0.2)
vidrio_neg = material('vidrio', (0.006, 0.006, 0.007), rug=0.08, capa=1, capa_rug=0.03, canto=0.2)
c_azul = material('c_azul', (0.03, 0.13, 0.42), rug=0.32, canto=0.3)
c_amar = material('c_amar', (0.80, 0.50, 0.05), rug=0.42, canto=0.3)
c_rojo = material('c_rojo', (0.55, 0.035, 0.03), rug=0.4, canto=0.2)
c_blanco = material('c_blanco', (0.76, 0.75, 0.71), rug=0.42, sss=0.1, canto=0.2)
c_verde = material('c_verde', (0.03, 0.26, 0.13), rug=0.4, canto=0.3)
ferrita = material('ferrita', (0.035, 0.035, 0.038), rug=0.55, canto=0.3)
cable = {k: material('cable_' + k, c, rug=0.42) for k, c in dict(rojo=(0.55, 0.03, 0.02), negro=(0.02, 0.02, 0.02), blanco=(0.75, 0.75, 0.72), amarillo=(0.75, 0.48, 0.03), azul=(0.03, 0.12, 0.45)).items()}
COL = dict(azul=c_azul, amarillo=c_amar, rojo=c_rojo, blanco=c_blanco, negro=negro)


def con_imagen(m, archivo, entrada='Base Color', datos=False):
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, archivo)); im.image.pack()
    im.interpolation = 'Cubic'
    if datos:
        im.image.colorspace_settings.name = 'Non-Color'
    nt.links.new(im.outputs['Color'], b.inputs[entrada])
    return im


def uv_plana(ob, eje_u, eje_v, u0, u1, v0, v1):
    """UV por proyección: eje_u/eje_v son funciones de las coordenadas en mm (x, d, h)."""
    me = ob.data; uv = me.uv_layers.new(name='uv')
    for l in me.loops:
        c = me.vertices[l.vertex_index].co; x, d, h = c.x / MM, -c.y / MM, c.z / MM
        uv.data[l.index].uv = ((eje_u(x, d, h) - u0) / (u1 - u0), (eje_v(x, d, h) - v0) / (v1 - v0))


# ---------- Perfil del split (el mismo de la animación anterior) ----------
F1, F2 = (208, 84), (150, 2)
curva_lama = [F1] + bez3(F1, (207, 48), (187, 10), F2, 64)
curva_frente = [(208, 230)] + bez3((208, 230), (210, 190), (211, 128), F1, 48)
cuerpo = [(0, 22), (0, 270)] + bez2((0, 270), (0, 290), (20, 290), 10) + [(138, 290)] \
    + bez3((138, 290), (178, 290), (205, 268), (208, 230), 28) + curva_frente[1:] + curva_lama[1:] \
    + bez2(F2, (140, 0), (122, 0), 6) + [(22, 0)] + bez2((22, 0), (0, 0), (0, 22), 10)[:-1]
piel = [(30, 290), (138, 290)] + bez3((138, 290), (178, 290), (205, 268), (208, 230), 40) + curva_frente[1:]  # de arriba atrás a la boca
T = (98, 118); R = 50.0                          # eje y radio de la turbina
AX0, AX1 = -366.0, 246.0                         # largo de la turbina
BX0, BX1 = -372.0, 250.0                         # aletas de la batería
polar = lambda a, r: (T[0] + r * cos(radians(a)), T[1] + r * sin(radians(a)))


def en_piel(h0, h1):
    """Tramo del frente entre dos alturas."""
    return [p for p in remuestrear(piel, 1.5) if h0 <= p[1] <= h1 and p[0] > 150]


# =====================================================================
# 1. Chasis trasero: la base donde se atornilla todo (la pieza que no lleva texto)
# =====================================================================
c = coleccion('chasis')
placa_xh('ch_fondo', rrect(-413, 413, 9, 282, 12), 1.5, 4.5, gris_osc, c)
b1 = rrect(-413, 413, 9, 282, 12, 8); b2 = rrect(-410, 410, 12, 279, 9.5, 8); m = len(b1)   # reborde de 32 mm todo alrededor
v = [V(x, d, h) for d in (2, 34) for x, h in b1] + [V(x, d, h) for d in (2, 34) for x, h in b2]
f = []
for i in range(m):
    j = (i + 1) % m
    f += [(i, j, m + j, m + i), (2 * m + i, 3 * m + i, 3 * m + j, 2 * m + j), (m + i, m + j, 3 * m + j, 3 * m + i), (i, 2 * m + i, 2 * m + j, j)]
bisel(objeto('ch_borde', v, f, gris_osc, c), 0.5, 2)
voluta = [(26, 190), (26, 170), (57, 168)] + [polar(a, 55.5 + (a - 142) * 0.155) for a in range(142, 276, 3)] + [(128, 26), (152, 5)]
solido('ch_voluta', banda(voluta, 0, 3), -380, 266, gris_med, c)
lado = [(4, 10), (4, 214), (62, 214), (92, 196), (118, 172), (139, 150), (146, 118), (149, 62), (153, 4)]
for x0, x1, rh in ((-383, -379.5, 15), (264.5, 268, 34)):
    ob = solido('ch_lado', lado, x0, x1, gris_med, c)
    k = torno_x('k', [(x0 - 5, rh), (x1 + 5, rh)], T, None, c, n=48); restar(ob, [k]); bisel(ob, 0.5, 2)
torno_x('ch_cojinete', [(-386, 14), (-374, 14), (-374, 7), (-386, 7)], T, goma, c, n=48)
# Cuna del motor y nervios del compartimento eléctrico
for x in (282, 318):
    arco = [polar(a, 47) for a in range(180, 361, 6)] + [(150, 118), (150, 60), (150, 12), (6, 12), (6, 118)]
    bisel(solido('ch_cuna', arco, x, x + 3.2, gris_med, c), 0.5, 2)
for h in (196, 236):
    bisel(caja('ch_nervio', 270, 410, 4, 26, h, h + 2.6, gris_med, c, bis=0), 0.5, 2)
for x in (338, 372, 404):
    caja('ch_nervio_v', x, x + 2.4, 4, 22, 14, 276, gris_med, c, bis=0.5)
for x in range(-340, 260, 60):
    caja('ch_nervio_s', x, x + 2.4, 4, 24, 206, 279, gris_med, c, bis=0.5)
for x, h in ((-398, 262), (-398, 40), (398, 262), (398, 28), (276, 262), (-60, 262)):
    cilindro('ch_torreta', V(x, 4, h), (0, -1, 0), 5.2, 26, gris_med, c, n=28)
    cilindro('ch_tornillo', V(x, 30, h), (0, -1, 0), 3.6, 1.8, zinc, c, n=20, bis=0.4)

# =====================================================================
# 2. Turbina tangencial: 9 tramos de 35 palas curvas, con el último cubo de goma
# =====================================================================
c = coleccion('turbina')
TRAMOS, PALAS = 9, 35
paso = (AX1 - AX0) / TRAMOS
linea = []
for i in range(9):                                # línea media de una pala: curva hacia delante
    k = i / 8; r = 36.8 + (R - 0.6 - 36.8) * k
    linea.append((r, 0.02 + 0.33 * k ** 1.55))
gro = lambda k: 0.55 + 0.5 * sin(pi * min(1, k * 1.08)) ** 0.8
verts, caras = [], []
for t in range(TRAMOS):
    x0 = AX0 + t * paso + 1.2; x1 = x0 + paso - 2.4 + 1.2
    for p in range(PALAS):
        a0 = 2 * pi * p / PALAS + t * radians(4.1)
        cont = []
        for s in (1, -1):
            rng = range(9) if s == 1 else range(8, -1, -1)
            for i in rng:
                r, a = linea[i]; g = gro(i / 8) * 0.5
                cont.append((T[0] + r * cos(a0 + a) - s * g * sin(a0 + a), T[1] + r * sin(a0 + a) + s * g * cos(a0 + a)))
        b = len(verts); m = len(cont)
        verts += [V(x0, d, h) for d, h in cont] + [V(x1, d, h) for d, h in cont]
        caras += [(b + i, b + (i + 1) % m, b + m + (i + 1) % m, b + m + i) for i in range(m)]
objeto('tu_palas', verts, caras, turb, c, ang=50)
for t in range(TRAMOS + 1):
    x = AX0 + t * paso; e = 1.3
    if t in (0, TRAMOS):
        torno_x('tu_tapa', [(x - e, 4), (x - e, 48), (x - e + 0.6, R + 0.2), (x + e - 0.6, R + 0.2), (x + e, 48), (x + e, 4)], T, turb, c, n=96, ang=25)
    else:
        torno_x('tu_disco', [(x - e, 34.5), (x - e, R - 0.6), (x - e + 0.6, R + 0.2), (x + e - 0.6, R + 0.2), (x + e, R - 0.6), (x + e, 34.5), (x - e, 34.5)], T, turb, c, n=96, ang=25)
torno_x('tu_eje', [(AX0 - 16, 0), (AX0 - 16, 3.4), (AX0 - 15.4, 4), (AX0, 4)], T, acero, c, n=32)
torno_x('tu_cubo', [(AX1, 17), (AX1 + 5, 16.4), (AX1 + 5.6, 15.6), (AX1 + 5.6, 5), (AX1, 5)], T, goma, c, n=48)
torno_x('tu_casquillo', [(AX1 + 2, 8.4), (AX1 + 8.6, 8.4), (AX1 + 9.2, 7.8), (AX1 + 9.2, 4.2), (AX1 + 3, 4.2)], T, laton, c, n=40)
for a in range(0, 360, 60):                       # nervios de la tapa derecha
    q = polar(a, 17); w = polar(a, 46)
    barrido('tu_nervio', [V(AX1 + 1.4, *q), V(AX1 + 1.4, *w)], 1.2, turb, c, n=8)

# =====================================================================
# 3. Motor de la turbina: cuerpo de resina, tapa de acero, gomas y cable con conector
# =====================================================================
c = coleccion('motor')
torno_x('mo_eje', [(247, 0), (247, 3.4), (247.6, 4), (270, 4)], T, acero, c, n=32)
torno_x('mo_tapa', [(268, 12), (271, 12), (272.5, 13.5), (273.5, 30), (275.5, 38), (278.5, 42), (281, 43.4), (289, 43.4), (289, 46.4), (291.2, 46.4), (291.2, 40)], T, zinc, c, n=96, ang=28)
torno_x('mo_cuerpo', [(291.2, 44), (292, 44.6), (322, 44.6), (326, 43.6), (328.6, 40.6), (330, 36), (331, 15), (338, 14.4), (339, 13.4), (339, 0)], T, resina, c, n=96, ang=28)
for a in range(0, 360, 30):
    p = polar(a, 44.4); q = polar(a, 44.4)
    ob = caja('mo_nervio', 293, 324, -1.3, 1.3, -1.2, 1.4, resina, c, bis=0.5)
    ob.matrix_world = Matrix.Translation(V(0, *p)) @ Matrix.Rotation(-radians(a - 90), 4, 'X')
for x0, x1 in ((263, 270), (333, 342)):
    torno_x('mo_goma', [(x0, 8), (x0, 17), (x0 + 1, 18.6), (x0 + 2.6, 18.6), (x0 + 3.2, 16.6), (x1 - 3.2, 16.6), (x1 - 2.6, 18.6), (x1 - 1, 18.6), (x1, 17), (x1, 8)], T, goma, c, n=56)
for a in (45, 135, 225, 315):                     # tornillos de la tapa
    p = polar(a, 30); cilindro('mo_tornillo', V(273.6, *p), (-1, 0, 0), 2.6, 1.6, acero, c, n=20)
# etiqueta pegada al cuerpo, hacia el frente
n = 24; a0, a1 = -26, 40; verts = []; caras = []
for i in range(n + 1):
    a = a0 + (a1 - a0) * i / n
    for x in (294.5, 321.5):
        verts.append(V(x, *polar(a, 45.95)))
caras = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)]
et = objeto('mo_etiqueta', verts, caras, None, c); me = et.data
metiq = material('m_etiqueta', rug=0.42); con_imagen(metiq, 'motor-etiqueta.png'); me.materials.append(metiq)
uv = me.uv_layers.new(name='uv')
for l in me.loops:
    co = me.vertices[l.vertex_index].co; a = degrees(atan2(co.z / MM - T[1], -co.y / MM - T[0]))
    uv.data[l.index].uv = ((a1 - a) / (a1 - a0), (co.x / MM - 294.5) / 27.0)
# cable corto con su conector
caja('mo_salida', 312, 324, -8, 8, 0, 8, negro, c, bis=0.8).matrix_world = Matrix.Translation(V(0, *polar(-70, 42))) @ Matrix.Rotation(-radians(-70 - 90), 4, 'X')
for i, k in enumerate(('rojo', 'negro', 'blanco', 'amarillo', 'azul')):
    y0 = V(314 + i * 2.2, *polar(-70, 48)); fin = V(352 + i * 2.4, 152, 52)
    barrido('mo_cable', suavizar([y0, y0 + V(1, 6, -9), V(332 + i * 2.6, 136 + i, 52 - i * 1.2), V(345 + i * 2.4, 147, 44 + i), fin], 10), 0.85, cable[k], c, n=10)
caja('mo_conector', 349.5, 364.5, 149, 156, 50, 61, c_blanco, c, bis=0.5)
caja('mo_conector2', 351.5, 362.5, 155, 157.4, 53, 59, c_blanco, c, bis=0.4)

# =====================================================================
# 4. Batería de intercambio (evaporador): tres cuerpos de aletas, tubos y codos de cobre
# =====================================================================
c = coleccion('bateria')
GR = 26.0                                          # fondo de las aletas
SEC = [((168, 98), (168, 181)), ((164.5, 187), (107, 260)), ((98, 260), (45, 194))]  # línea media de cada cuerpo
PASO = 2.05
tubos_x = {}
for s, (a, b) in enumerate(SEC):
    L = hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
    w = (u[1], -u[0])                              # hacia fuera del conjunto
    N = round((BX1 - BX0) / PASO); verts = []; caras = []
    NL, NT = 7, 8
    for f in range(N + 1):
        x = BX0 + (BX1 - BX0) * f / N + rnd.gauss(0, 0.07)
        ladeo = rnd.gauss(0, 0.10); esp = 0.085
        base = len(verts)
        for i in range(NL + 1):
            l = L * i / NL
            for j in range(NT + 1):
                t = -GR / 2 + GR * j / NT
                on = 0.42 * sin(2 * pi * (j / NT) * 2)                         # onda de la aleta
                do = 0.55 * noise.noise(Vector((x * 0.035, l * 0.045, s * 7.3))) * (0.35 + 0.65 * j / NT)   # aletas algo dobladas, como en la realidad
                verts.append((x + on + do + ladeo * (j / NT), a[0] + u[0] * l + w[0] * t, a[1] + u[1] * l + w[1] * t))
        fila = NT + 1
        for i in range(NL):
            for j in range(NT):
                q = base + i * fila + j
                caras.append((q, q + 1, q + fila + 1, q + fila))
    ob = objeto('ba_aletas%d' % s, [V(*v) for v in verts], caras, alu, c, ang=60, recalcular=False)
    so = ob.modifiers.new('grosor', 'SOLIDIFY'); so.thickness = 0.17 * MM; so.offset = 0
    # tubos: dos filas al tresbolillo
    nt_ = 4 if s == 0 else 5 if s == 1 else 4
    for fila_, t in ((0, 6.2), (1, -6.2)):
        for i in range(nt_):
            l = L * (i + (0.62 if fila_ else 0.30)) / nt_
            ctr = (a[0] + u[0] * l + w[0] * t, a[1] + u[1] * l + w[1] * t)
            tubos_x.setdefault(s, {})[(fila_, i)] = ctr
            torno_x('ba_tubo', [(BX0 - 5, 3.5), (BX1 + 5, 3.5)], ctr, cobre, c, n=20)
            for x in (BX0 - 3.2, BX1 + 3.2):
                torno_x('ba_collar', [(x - 0.9, 3.5), (x - 0.5, 4.6), (x + 0.5, 4.6), (x + 0.9, 3.5)], ctr, cobre, c, n=20)
    # chapas de los extremos, con pestaña
    for x, sg in ((BX0 - 2.6, -1), (BX1 + 1.4, 1)):
        cont = [(a[0] + u[0] * l + w[0] * t, a[1] + u[1] * l + w[1] * t) for l, t in ((-1.5, -GR / 2 - 1), (L + 1.5, -GR / 2 - 1), (L + 1.5, GR / 2 + 1.5), (-1.5, GR / 2 + 1.5))]
        solido('ba_chapa', cont, x, x + 1.2, zinc, c)
        cont2 = [(a[0] + u[0] * l + w[0] * t, a[1] + u[1] * l + w[1] * t) for l, t in ((-1.5, GR / 2 + 0.3), (L + 1.5, GR / 2 + 0.3), (L + 1.5, GR / 2 + 1.5), (-1.5, GR / 2 + 1.5))]
        solido('ba_pestana', cont2, min(x, x + sg * 9), max(x + 1.2, x + 1.2 + sg * 8), zinc, c)


def horquilla(p, q, x, sg, largo_=4.0, r=3.5, col=None):
    """Codo de 180° entre dos tubos, con el anillo de soldadura en cada boca."""
    A = V(x, *p); B = V(x, *q); ej = Vector((sg, 0, 0)); m = (A + B) / 2; rad_ = (B - A).length / 2; dr = (A - B).normalized()
    pts = [A, A + ej * largo_ * MM * 0.5, A + ej * largo_ * MM]
    pts += [m + ej * largo_ * MM + dr * rad_ * cos(t) + ej * rad_ * sin(t) for t in (pi * i / 18 for i in range(1, 18))]
    pts += [B + ej * largo_ * MM, B + ej * largo_ * MM * 0.5, B]
    barrido('ba_codo', pts, r, cobre, c, n=20)
    for P0 in (p, q):
        x2 = x + sg * 1.2
        torno_x('ba_soldadura', sorted([(x2 - 1.5, 3.5), (x2 - 0.7, 4.35), (x2 + 0.7, 4.25), (x2 + 1.6, 3.5)]), P0, soldadura, c, n=20)


for s in (0, 1, 2):
    t = tubos_x[s]; n_ = max(i for _, i in t) + 1
    for i in range(n_):                            # derecha: une las dos filas; izquierda: salta de tubo a tubo
        horquilla(t[(0, i)], t[(1, i)], BX1 + 4, 1)
    for i in range(n_ - 1):
        horquilla(t[(1, i)], t[(0, i + 1)], BX0 - 4, -1)
horquilla(tubos_x[0][(0, 3)], tubos_x[1][(0, 0)], BX1 + 4, 1, largo_=11, r=3.5)
horquilla(tubos_x[1][(0, 4)], tubos_x[2][(0, 0)], BX1 + 4, 1, largo_=11, r=3.5)
# tuberías de gas y de líquido, con sus tuercas de latón
e0 = tubos_x[2][(1, 3)]; e1 = tubos_x[2][(0, 3)]
gas = suavizar([V(BX1 + 6, *e0), V(BX1 + 22, *e0), V(BX1 + 30, e0[0] - 2, e0[1] - 12), V(BX1 + 31, e0[0] - 4, 150), V(BX1 + 31, 34, 96), V(BX1 + 34, 30, 60), V(BX1 + 52, 26, 46), V(BX1 + 92, 24, 44)], 14)
barrido('ba_gas', gas, 4.8, cobre, c, n=24)
liq = suavizar([V(BX1 + 6, *e1), V(BX1 + 14, *e1), V(BX1 + 21, e1[0] + 2, e1[1] - 10), V(BX1 + 22, e1[0] - 6, 150), V(BX1 + 22, 44, 92), V(BX1 + 26, 38, 40), V(BX1 + 46, 34, 26), V(BX1 + 92, 30, 24)], 14)
barrido('ba_liquido', liq, 3.2, cobre, c, n=20)
for p0, r in ((gas[-1], 9.5), (liq[-1], 7.5)):
    cilindro('ba_tuerca', p0 - Vector((0.012, 0, 0)), (1, 0, 0), r, 17, laton, c, n=6, bis=0.8, seg=3)

# =====================================================================
# 5. Bandeja de condensados: canal bajo la batería, con su tubo de desagüe
# =====================================================================
c = coleccion('bandeja')
canal = [(144.5, 97), (145.5, 78), (149, 70.5), (156, 68), (178, 65.5), (185, 67.5), (189, 73), (191.5, 95), (196.5, 97)]
fino = []
for i in range(len(canal) - 1):
    fino += [canal[i], ((canal[i][0] + canal[i + 1][0]) / 2, (canal[i][1] + canal[i + 1][1]) / 2)]
fino.append(canal[-1])
solido('bd_canal', banda(fino, 0, 2.4), -386, 270, bandeja_m, c, ang=40)
tapa = fino[:-1] + [(189.5, 97.5), (144.5, 97.5)]
for x0, x1 in ((-388, -385), (269, 272)):
    bisel(solido('bd_tapa', tapa, x0, x1, bandeja_m, c), 0.6, 2)
for x in range(-340, 260, 75):                     # nervios bajos del fondo
    bisel(solido('bd_nervio', [(147.5, 80), (150.5, 73), (157, 70.4), (178, 68), (184, 69.6), (187, 74), (187.6, 80), (178, 75.6), (157, 77)], x, x + 2, bandeja_m, c), 0.4, 2)
for x in (-300, -60, 180):                         # patillas de fijación
    caja('bd_pata', x, x + 16, 196, 199, 86, 97, bandeja_m, c, bis=0.8)
torno_x('bd_boca', [(271, 11.5), (274, 11.5), (274, 9.6), (288, 9.2), (288, 6.6), (271, 6.6)], (168, 76), bandeja_m, c, n=48)
manguera = suavizar([V(276, 168, 76), V(288, 168, 75.4), V(299, 166, 69), V(305, 158, 55), V(306, 143, 40), V(304, 122, 29), V(301, 98, 23), V(299, 74, 21)], 26)
LM = sum((b - a).length for a, b in zip(manguera, manguera[1:])) / MM
barrido('bd_manguera', manguera, lambda t: 9.9 + 1.15 * (1 if sin(2 * pi * t * LM / 5.2) > 0 else -1) * min(1, max(0, (t * LM - 14) / 2)), tubo_m, c, n=36, ang=24)
torno_x('bd_abrazadera', [(280, 11.4), (285, 11.4), (285, 10), (280, 10), (280, 11.4)], (168, 75.9), zinc, c, n=48)

# =====================================================================
# 6. Placa electrónica, en su caja
# =====================================================================
c = coleccion('placa')
PX, PH, PD = 288, 78, 156.0
pl = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'placa.json')))
smd = json.load(open(os.path.join(TEX, 'smd.json')))
B = lambda x, y, z=0: V(PX + x, PD + 1.6 + z, PH + y)
fondo = placa_xh('pl_caja', rrect(PX - 5, PX + pl['ancho'] + 5, PH - 6, PH + pl['alto'] + 6, 6), 146, 168, negro, c)
k = placa_xh('k', rrect(PX - 2.6, PX + pl['ancho'] + 2.6, PH - 3.6, PH + pl['alto'] + 3.6, 4), 148.4, 200, None, c)
restar(fondo, [k])
for x in (PX + 20, PX + 80):
    caja('pl_pestana', x, x + 14, 160, 171, PH + pl['alto'] + 5, PH + pl['alto'] + 8, negro, c, bis=0.8)
    caja('pl_pestana', x, x + 14, 160, 171, PH - 8, PH - 5, negro, c, bis=0.8)
verde = material('m_placa', (0.03, 0.2, 0.1), rug=0.28, capa=0.6, capa_rug=0.12)
con_imagen(verde, 'placa-color.png'); con_imagen(verde, 'placa-metal.png', 'Metallic', True)
rel = verde.node_tree.nodes.new('ShaderNodeTexImage'); rel.image = bpy.data.images.load(os.path.join(TEX, 'placa-relieve.png')); rel.image.colorspace_settings.name = 'Non-Color'; rel.image.pack()
bu = verde.node_tree.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value = 0.0001; bu.inputs['Strength'].default_value = 0.5
verde.node_tree.links.new(rel.outputs['Color'], bu.inputs['Height']); verde.node_tree.links.new(bu.outputs['Normal'], verde.node_tree.nodes['Principled BSDF'].inputs['Normal'])
ob = placa_xh('pl_circuito', rrect(PX, PX + pl['ancho'], PH, PH + pl['alto'], 2), PD, PD + 1.6, verde, c)
uv_plana(ob, lambda x, d, h: x, lambda x, d, h: h, PX, PX + pl['ancho'], PH, PH + pl['alto'])


def cj(n, x, y, w, h, z0, z1, m, bis=0.35):
    return caja('pl_' + n, PX + x - w / 2, PX + x + w / 2, PD + 1.6 + z0, PD + 1.6 + z1, PH + y - h / 2, PH + y + h / 2, m, c, bis=bis)


for p in pl['piezas']:
    x, y, z, t = p['x'], p['y'], p['z'], p['t']
    w, h = p.get('w', p.get('d')), p.get('h', p.get('d'))
    if t == 'electro':
        r = p['d'] / 2
        cilindro('pl_electro', B(x, y, 0.6), (0, -1, 0), r, z - 0.6, negro if r > 6 or x < 40 else c_azul, c, n=48, bis=0.7, seg=3)
        cilindro('pl_electro_tapa', B(x, y, z - 0.12), (0, -1, 0), r * 0.86, 0.3, alu_pul, c, n=48, bis=0.1)
        for g in (45, 135):
            o = caja('pl_ranura', -r * 0.7, r * 0.7, 0, 0.12, -0.16, 0.16, ferrita, c, bis=0); o.matrix_world = Matrix.Translation(B(x, y, z + 0.16)) @ Matrix.Rotation(radians(g), 4, 'Y')
        verts = []; n = 8                                                    # franja del polo negativo
        for i in range(n + 1):
            a = radians(150 + 40 * i / n)
            for q in (1.2, z - 1.6):
                verts.append(B(x + (r + 0.06) * cos(a), y + (r + 0.06) * sin(a), q))
        objeto('pl_franja', verts, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], c_blanco, c)
    elif t == 'bornas':
        cj('bornas', x, y, w, h, 0, z, c_verde, 0.6); pasoB = w / p['n']
        for i in range(p['n']):
            bx = x - w / 2 + pasoB * (i + 0.5)
            cilindro('pl_borna', B(bx, y + 2.4, z - 0.2), (0, -1, 0), 2.7, 0.9, zinc, c, n=24)
            o = caja('pl_ranura', -2.2, 2.2, 0, 0.1, -0.35, 0.35, ferrita, c, bis=0); o.matrix_world = Matrix.Translation(B(bx, y + 2.4, z + 0.72)) @ Matrix.Rotation(rnd.uniform(-1, 1), 4, 'Y')
            cj('boca', bx, y - 4.6, pasoB * 0.62, 2.8, z - 0.1, z + 0.08, ferrita, 0)
            if i:
                cj('tabique', x - w / 2 + pasoB * i, y, 0.9, h, z - 0.3, z + 1.8, c_verde, 0.3)
    elif t == 'fusible':
        cilindro('pl_fusible', B(x - w / 2 + 2, y, 4.2), (1, 0, 0), 2.6, w - 4, material('ceramica', (0.80, 0.78, 0.72), rug=0.3), c, n=32)
        for q in (-1, 1):
            cilindro('pl_fus_tapa', B(x + q * (w / 2 - 3) - 3, y, 4.2), (1, 0, 0), 2.85, 6, alu_pul, c, n=32)
            cj('pinza', x + q * (w / 2 - 3), y, 3, 6.4, 0, 4.6, estano, 0.3)
    elif t in ('varistor', 'disco'):
        cilindro('pl_disco', B(x, y - h / 2, z / 2 + 0.8), (0, 0, 1), w / 2, h, COL[p['color']], c, n=40, bis=1.0, seg=3)
    elif t == 'pelicula':
        cj('pelicula', x, y, w, h, 0.4, z, COL[p['color']], 0.7)
    elif t == 'choque':
        cj('choque_base', x, y, w, h, 0, 2, negro, 0.6)
        Rm, rm = w / 2 - 4.6, 3.9; verts = []; caras = []; nu, nv = 60, 18
        for i in range(nu):
            for j in range(nv):
                a, b_ = 2 * pi * i / nu, 2 * pi * j / nv
                verts.append(B(x + (Rm + rm * cos(b_)) * cos(a), y + (Rm + rm * cos(b_)) * sin(a), 6.6 + rm * sin(b_)))
                caras.append((i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + (j + 1) % nv, i * nv + (j + 1) % nv))
        objeto('pl_toroide', verts, caras, ferrita, c)
        for g0 in (22, 202):
            for i in range(13):
                a = radians(g0 + i * 11)
                pts = [B(x + (Rm + (rm + 0.9) * cos(b_)) * cos(a), y + (Rm + (rm + 0.9) * cos(b_)) * sin(a), 6.6 + (rm + 0.9) * sin(b_)) for b_ in (2 * pi * q / 20 for q in range(21))]
                barrido('pl_hilo', pts, 0.72, cobre, c, n=8, tapas=False)
    elif t == 'puente':
        cj('puente', x, y, w, h, 2.6, z, negro, 0.5)
        for i in range(4):
            cj('pata', x - w / 2 + w * (i + 0.5) / 4, y, 1, 0.7, 0, 2.8, estano, 0)
    elif t == 'trafo':
        cj('trafo_nucleo', x, y, w, h * 0.46, 2, z, ferrita, 0.5)
        cj('trafo_carrete', x, y, w * 0.78, h, 1.2, 3.8, negro, 0.4); cj('trafo_carrete', x, y, w * 0.78, h, z - 5.6, z - 3.4, negro, 0.4)
        cj('trafo_cinta', x, y, w * 0.70, h * 0.93, 3.6, z - 5.4, c_amar, 1.6)
        cj('trafo_fleje', x, y, w * 1.012, h * 0.2, z - 0.4, z + 0.25, estano, 0.15)
    elif t == 'rele':
        cj('rele', x, y, w, h, 0.3, z, COL[p['color']], 0.7)
        cj('rele_txt', x, y + h * 0.2, w * 0.6, 1.0, z, z + 0.05, c_blanco, 0); cj('rele_txt', x, y + h * 0.05, w * 0.7, 0.7, z, z + 0.05, c_blanco, 0); cj('rele_txt', x, y - h * 0.07, w * 0.5, 0.7, z, z + 0.05, c_blanco, 0)
    elif t == 'disipador':
        cj('dis_base', x, y, w, 2.4, 0.4, z, alu_pul, 0.3)
        for i in range(8):
            cj('dis_aleta', x - w / 2 + 0.7 + (w - 1.4) * i / 7, y - h / 4 - 0.5, 1.1, h / 2, 0.4, z, alu_pul, 0.25)
        cj('to220', x, y + 3.4, 10.2, 4.4, 1.6, 11, negro, 0.4); cj('to220_chapa', x, y + 1.9, 10.2, 1.3, 1.6, 17, estano, 0.2)
        cilindro('pl_tornillo', B(x, y + 2.4, 14.2), (0, 0, 1), 2.6, 1.8, zinc, c, n=20)
    elif t in ('qfp', 'so'):
        cj('ic', x, y, w, h, 0.25, z, negro, 0.25); n = p['n']; ps = 0.8 if t == 'qfp' else 1.27; an = 0.36 if t == 'qfp' else 0.5
        for i in range(n):
            o = (i - (n - 1) / 2) * ps
            for q in (-1, 1):
                cj('pin', x + o, y + q * (h / 2 + 0.7), an, 1.6, 0.04, 0.55, estano, 0)
                if t == 'qfp':
                    cj('pin', x + q * (w / 2 + 0.7), y + o, 1.6, an, 0.04, 0.55, estano, 0)
        cilindro('pl_ic_punto', B(x - w / 2 + 1.5, y + h / 2 - 1.3, z), (0, -1, 0), 0.5, 0.03, gris_med, c, n=16, bis=0)
    elif t == 'cristal':
        placa_xh('pl_cristal', [(PX + a, PH + b_) for a, b_ in rrect(x - w / 2, x + w / 2, y - h / 2, y + h / 2, w / 2 - 0.05)], PD + 1.8, PD + 1.6 + z, alu_pul, c)
    elif t == 'conector':
        m = COL[p['color']]; horiz = w > h
        cj('con_base', x, y, w, h, 0, 1.6, m, 0.25)
        for q in (-1, 1):
            if horiz:
                cj('con_lado', x, y + q * (h / 2 - 0.45), w, 0.9, 0, z, m, 0.25); cj('con_tapa', x + q * (w / 2 - 0.45), y, 0.9, h, 0, z, m, 0.25)
            else:
                cj('con_lado', x + q * (w / 2 - 0.45), y, 0.9, h, 0, z, m, 0.25); cj('con_tapa', x, y + q * (h / 2 - 0.45), w, 0.9, 0, z, m, 0.25)
        for i in range(p['n']):
            o = (i - (p['n'] - 1) / 2) * 2.5
            cj('con_pin', x + (o if horiz else 0), y + (0 if horiz else o), 0.64, 0.64, 1, z - 2.4, estano, 0)
res = material('smd_r', (0.03, 0.03, 0.032), rug=0.35); cer = material('smd_c', (0.42, 0.30, 0.19), rug=0.4)
for q in smd:
    w, h = (1.25, 2.0) if q['v'] else (2.0, 1.25)
    cj('smd', q['x'], q['y'], w * 0.999, h * 0.999, 0.05, 0.65 if q['k'] == 'r' else 1.0, res if q['k'] != 'c' else cer, 0.1)
    for s_ in (-1, 1):
        cj('smd_t', q['x'] + (0 if q['v'] else s_ * 0.86), q['y'] + (s_ * 0.86 if q['v'] else 0), 1.28 if q['v'] else 0.34, 0.34 if q['v'] else 1.28, 0.04, 0.68 if q['k'] == 'r' else 1.03, estano, 0.05)

# =====================================================================
# 7. Lamas: las aletas verticales (reparten a los lados) y la lama horizontal (sube y baja)
# =====================================================================
c = coleccion('aletas')
CV = (166, 50); GV = -52                            # centro y giro (grados) de las aletas en la boca
MV = Matrix.Translation(V(0, *CV)) @ Matrix.Rotation(radians(GV), 4, 'X').inverted()
XA = [-352 + i * 47.0 for i in range(16)]
for g in (range(0, 8), range(8, 16)):
    for i in g:
        x = XA[i]
        cont = [(-15, -15), (-15, 15)] + bez2((-15, 15), (6, 20), (17, 13), 8) + bez2((17, 13), (21, 0), (17, -13), 8) + bez2((17, -13), (6, -20), (-15, -15), 8)[:-1]
        ob = solido('al_aleta', cont, x - 0.9, x + 0.9, blanco_int, c); ob.matrix_world = MV @ Matrix.Translation(Vector((x * MM, 0, 0))) @ Matrix.Rotation(radians(14), 4, 'Z') @ Matrix.Translation(Vector((-x * MM, 0, 0)))
        bisel(ob, 0.5, 2)
        for s_ in (-1, 1):
            o = cilindro('al_pivote', Vector((x * MM, 0.004, s_ * 0.0165 if s_ > 0 else -0.0205)), (0, 0, 1), 1.7, 4, blanco_int, c, n=16); o.matrix_world = MV
    a, b = XA[g[0]] - 8, XA[g[-1]] + 8
    o = caja('al_varilla', a, b, -14.6, -11.4, -1.6, 1.6, gris_med, c, bis=0.5); o.matrix_world = MV
    for i in g:
        o = cilindro('al_boton', Vector((XA[i] * MM, 0.0114, -0.0022)), (0, 0, 1), 2.6, 5.4, gris_med, c, n=18); o.matrix_world = MV
o = caja('al_soporte', XA[0] - 20, XA[-1] + 20, -7, -1, 19.5, 22.5, blanco_int, c, bis=0.8); o.matrix_world = MV
c = coleccion('lama')
PIV = (150.6, 4.6)                                 # eje de giro, atrás y abajo
curva_fina = remuestrear(curva_lama, 1.6)
tr = curva_fina[1:-1]
lam = solido('la_lama', banda(tr, 0, 2.6), -384, 384, frente, c, r=1.1, n=4, ang=40)
for x in (-374, -128, 126, 372):
    bisel(solido('la_nervio', banda(tr[5:-5], -2.2, 6.2), x, x + 2.2, frente, c), 0.5, 2)
torno_x('la_eje', [(-392, 2.4), (-378, 2.4)], (154, 8), frente, c, n=20); torno_x('la_eje', [(378, 2.4), (392, 2.4)], (154, 8), frente, c, n=20)

# =====================================================================
# 8. Filtros de malla: dos medios filtros curvos con su marco
# =====================================================================
FR = desplazar(piel, -11.5, False)
FR = [p for p in remuestrear(FR, 1.4) if not (p[0] > 150 and p[1] < 101)]
LF = largo(FR)
marco = material('marco', (0.36, 0.385, 0.42), rug=0.36, capa=0.15, canto=0.3)
malla_m = bpy.data.materials.new('malla'); malla_m.use_nodes = True
nt = malla_m.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (0.34, 0.37, 0.42, 1); bs.inputs['Roughness'].default_value = 0.38
uvn = nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map = 'uv'; se = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(uvn.outputs[0], se.inputs[0])
hilos = []
for eje in ('X', 'Y'):
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'; nt.links.new(se.outputs[eje], fr.inputs[0])
    s1 = nt.nodes.new('ShaderNodeMath'); s1.operation = 'SUBTRACT'; s1.inputs[1].default_value = 0.5; nt.links.new(fr.outputs[0], s1.inputs[0])
    ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; nt.links.new(s1.outputs[0], ab.inputs[0])
    lt = nt.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = 0.105; nt.links.new(ab.outputs[0], lt.inputs[0]); hilos.append(lt)
mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; nt.links.new(hilos[0].outputs[0], mx.inputs[0]); nt.links.new(hilos[1].outputs[0], mx.inputs[1])
nt.links.new(mx.outputs[0], bs.inputs['Alpha'])
PM = 2.0                                          # paso de la malla (mm)
for nombre, x0, x1 in (('filtro_i', -376, -64), ('filtro_d', -58, 254)):
    c = coleccion(nombre)
    verts = []; caras = []; n = len(FR); acum = [0]
    for a, b in zip(FR, FR[1:]):
        acum.append(acum[-1] + hypot(b[0] - a[0], b[1] - a[1]))
    for x in (x0 + 2, x1 - 2):
        verts += [V(x, d, h) for d, h in FR]
    caras = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    ob = objeto('fi_malla', verts, caras, malla_m, c, recalcular=False); uv = ob.data.uv_layers.new(name='uv')
    for l in ob.data.loops:
        i = l.vertex_index % n; uv.data[l.index].uv = ((x1 - x0) / PM if l.vertex_index >= n else 0, acum[i] / PM)
    tramo = lambda s0, s1: [p for p, s in zip(FR, acum) if s0 - 0.01 <= s <= s1 + 0.01]
    for x, w, g in ((x0, 6.5, 1.7), (x1 - 6.5, 6.5, 1.7), (x0 + (x1 - x0) * 0.25 - 1.2, 2.4, 1.2), (x0 + (x1 - x0) * 0.5 - 1.2, 2.4, 1.2), (x0 + (x1 - x0) * 0.75 - 1.2, 2.4, 1.2)):
        bisel(solido('fi_montante', banda(FR, g, g), x, x + w, marco, c), 0.45, 2)
    nT = 7
    for i in range(nT + 1):
        w = 6.5 if i in (0, nT) else 2.4; g = 1.7 if i in (0, nT) else 1.15
        s0 = (LF - w) * i / nT; seg = tramo(s0, s0 + w)
        if len(seg) < 3:
            seg = [seg[0], seg[-1]]
        bisel(solido('fi_travesano', banda(seg, g, g), x0 + 0.4, x1 - 0.4, marco, c), 0.45, 2)
    # asa para sacarlo
    m_ = (x0 + x1) / 2; pie = FR[-1]
    ob = caja('fi_asa', m_ - 26, m_ + 26, pie[0] - 1.6, pie[0] + 1.6, pie[1] - 9, pie[1] + 2, marco, c, bis=1.2, seg=3)
    for q in range(-4, 5):
        caja('fi_asa_raya', m_ + q * 4.6 - 0.8, m_ + q * 4.6 + 0.8, pie[0] + 1.2, pie[0] + 2.4, pie[1] - 7, pie[1] - 1, marco, c, bis=0.4)

# =====================================================================
# 9. Carcasa frontal: cuerpo hueco, rejilla de arriba, panel y pantalla
# =====================================================================
c = coleccion('carcasa')
W2 = 430
fuera = solido('ca_cuerpo', cuerpo, -W2, W2, blanco, c, r=13, n=10)
dentro = desplazar(cuerpo, -2.9); dentro = [(-12 if d < 24 and 2.5 < h < 288 else d, h) for d, h in dentro]
hueco = solido('k1', dentro, -W2 + 3.2, W2 - 3.2, oscuro, c, r=10, n=6)
boca = solido('k2', banda(curva_fina, 10, 44), -386, 386, blanco, c)
rej = []
for i in range(12):
    d0 = 32 + i * 8.0
    for j in range(20):
        x0 = -388 + j * 38.9
        rej.append((x0, x0 + 35.6, d0, d0 + 5.2, 270, 300))
rejilla = unir_cajas('k3', rej, c, oscuro)
panel_c = en_piel(95, 259)
rebaje = solido('k4', banda(panel_c, 6, 8), -403.5, 403.5, oscuro, c)
restar(fuera, [hueco, boca, rejilla, rebaje])
pan = solido('ca_panel', banda([p for p in panel_c if 96.2 < p[1] < 257.8], 0.35, 2.6), -402.2, 402.2, frente, c)
bm = bmesh.new(); bm.from_mesh(pan.data)
esq = [e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) < 1e-6 and abs(abs(e.verts[0].co.x) - 0.4022) < 1e-6 and (e.verts[0].co - e.verts[1].co).length > 0.0024 and (e.verts[0].co.z > 0.2575 or e.verts[0].co.z < 0.0965) and abs(e.verts[0].co.y - e.verts[1].co.y) > 0.0015]
bmesh.ops.bevel(bm, geom=esq, offset=0.005, segments=6, affect='EDGES', profile=0.5)
bm.to_mesh(pan.data); bm.free(); pan.data.shade_smooth(); pan.data.set_sharp_from_angle(angle=radians(32)); bisel(pan, 0.7, 3)
# detrás de los huecos, oscuro (en el split montado no se ve el interior)
# pantalla
zf = lambda h: min(piel, key=lambda p: abs(p[1] - h) + (1000 if p[0] < 150 else 0))[0]
hp = 113
m_pant = vidrio_neg; nt = m_pant.node_tree; b = nt.nodes['Principled BSDF']
im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, 'pantalla.png')); im.image.pack(); im.name = 'digitos'
nt.links.new(im.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0.0
ob = placa_xh('ca_pantalla', rrect(268, 332, hp - 10, hp + 10, 5, 8), zf(hp) - 1, zf(hp) + 0.75, m_pant, c)
uv_plana(ob, lambda x, d, h: x, lambda x, d, h: h, 268, 332, hp - 10, hp + 10)
bisel(ob, 0.35, 3)

# La boca sigue hasta el borde derecho (solo en el split ya cerrado): si no, por ahí se vería el hueco de la electrónica
c = coleccion('fondo_boca')
solido('fb_voluta', banda(voluta, 0, 3), 266, 390, gris_med, c)
solido('fb_canal', banda(fino, 0, 2.4), 270, 390, bandeja_m, c, ang=40)
solido('fb_panel', banda(desplazar(panel_c, -7, False), 0, 1), -408, 408, oscuro, c)
caja('fb_lado', 387, 390, 6, 150, 4, 200, gris_med, c, bis=0); caja('fb_techo', 262, 392, 40, 190, 97, 99, oscuro, c, bis=0)

json.dump(dict(pivote=PIV, eje=T, W=860, H=290, D=210), open(os.path.splitext(SALIDA)[0] + '.json', 'w'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(SALIDA), compress=False)
print('modelo:', {k: (len(v.objects), sum(len(o.data.polygons) for o in v.objects)) for k, v in piezas.items()})
