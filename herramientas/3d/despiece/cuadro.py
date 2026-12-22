# Cuadro eléctrico de vivienda (caja de 12 módulos): caja, carril DIN, general 2P 25 A, sobretensiones, diferencial 2P 40 A 30 mA,
# cinco magnetotérmicos (C10 luz, C16 enchufes, C25 cocina y horno, C20 lavadora, C16 baño y cocina), cableado y tapa. Medidas en mm.
import util; util.MM = 0.00215
from util import *
import bpy
from math import pi, sin, cos, radians
from mathutils import Vector, Matrix
blanco = material('blanco', (0.80, 0.80, 0.785), rug=0.36, capa=0.2, capa_rug=0.25, canto=0.5, grano=0.05, escala=900); dentro = material('dentro', (0.46, 0.46, 0.455), rug=0.5, canto=0.4)
gris = material('gris', (0.70, 0.71, 0.715), rug=0.42, canto=0.35, grano=0.05, escala=900); zinc = material('zinc', (0.62, 0.63, 0.64), rug=0.32, metal=1, canto=0.2); laton = material('laton', (0.86, 0.62, 0.28), rug=0.24, metal=1, canto=0.2)
negro = material('negro', (0.018, 0.018, 0.02), rug=0.36, canto=0.3); hueco = material('hueco', (0.012, 0.012, 0.013), rug=0.7); tinta = material('tinta', (0.03, 0.03, 0.035), rug=0.5); cart = material('cart', (0.30, 0.315, 0.335), rug=0.4, canto=0.3)
azul_b = material('azul_b', (0.02, 0.14, 0.52), rug=0.35, canto=0.3); amar = material('amar', (0.85, 0.52, 0.04), rug=0.38, canto=0.2); led = material('led', (0.02, 0.20, 0.07), rug=0.25, emision=(0.05, 1.0, 0.25), fuerza=0.0)
marron = material('marron', (0.125, 0.045, 0.018), rug=0.38, capa=0.2); azul = material('azul', (0.015, 0.085, 0.40), rug=0.38, capa=0.2); tierra = material('tierra', (0.10, 0.42, 0.06), rug=0.4, capa=0.2)
def rayas(m):  # verde y amarillo a franjas
    nt = m.node_tree; w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 26; w.bands_direction = 'DIAGONAL'; tc = nt.nodes.new('ShaderNodeTexCoord'); r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[0].color = (0.03, 0.30, 0.05, 1); r.color_ramp.elements[1].color = (0.82, 0.62, 0.03, 1); r.color_ramp.elements[1].position = 0.5; nt.links.new(tc.outputs['Object'], w.inputs['Vector']); nt.links.new(w.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
rayas(tierra)
W2, H2 = 150, 128; MOD = 17.5; X0 = -6 * MOD; RC = lambda k, r: rrect(-W2 + k, W2 - k, -H2 + k, H2 - k, r, 10)
# --- caja
c = coleccion('caja'); loft('caja', [(RC(3, 9), 0), (RC(0, 11), 3), (RC(0, 11), 57), (RC(1, 10), 58), (RC(2.6, 8.4), 58), (RC(2.6, 8.4), 3.5)], blanco, c, tapa0=True); loft('fondo', [(RC(2.6, 8.4), 3.4), (RC(2.7, 8.4), 3.5)], dentro, c, tapa1=True)
for x in (-95, 95):
    caja('torre', x - 9, x + 9, 3, 19, -13, 13, dentro, c, bis=1.2); cilindro('tor', V(x, 19, 0), (0, -1, 0), 3.6, 1.6, zinc, c)
for x in (-112, 112):
    for h in (-104, 104): cilindro('poste', V(x, 3, h), (0, -1, 0), 5.5, 52, dentro, c, bis=0.6); cilindro('ros', V(x, 55, h), (0, -1, 0), 2.4, 0.3, hueco, c, bis=0)
for x in (-88, -44, 0, 44, 88):
    for h, s in ((H2, 1), (-H2, -1)): torno('prensa', [(-1.5, 11.5), (2.4, 11.5), (3.2, 10.6), (3.2, 7.6), (-1.5, 7.6)], V(x, 30, h), (0, 0, s), gris, c, n=48)
# --- carril DIN de 35 mm, con sus ranuras
c = coleccion('carril'); solido('carril', banda([(26.5, 17.5), (26.5, 13.0), (20, 13.0), (20, -13.0), (26.5, -13.0), (26.5, -17.5)], 0.5, 0.5), -122, 122, zinc, c)
for i in range(13): placa_xh('ranura', rrect(-116 + i * 18.4, -105 + i * 18.4, -2.6, 2.6, 2.5), 20.45, 20.75, hueco, c)
# --- aparatos
PER = [(26, -17), (22, -17), (22, 17), (26, 17), (26, 42.5), (68, 42.5), (68, 23), (81, 22.4), (81, -22.4), (68, -23), (68, -42.5), (26, -42.5)]; PALANCAS = {}
def borne(c, x, h):
    cilindro('b_hueco', V(x, 68.05, h), (0, -1, 0), 4.0, 0.12, hueco, c, bis=0); cilindro('b_tor', V(x, 68.1, h), (0, -1, 0), 3.2, 0.5, zinc, c, bis=0.2); caja('b_cruz', x - 2.6, x + 2.6, 68.5, 68.7, h - 0.45, h + 0.45, hueco, c, bis=0); caja('b_cruz', x - 0.45, x + 0.45, 68.5, 68.7, h - 2.6, h + 2.6, hueco, c, bis=0)
    s = 1 if h > 0 else -1; caja('b_boca', x - 4, x + 4, 48, 58, s * 42.45 - 0.15, s * 42.45 + 0.15, hueco, c, bis=0)
def palanca(c, n, x, w, m):
    piv = V(x, 77, 0); o = [torno_x('pal_eje', [(x - w / 2, 6.8), (x + w / 2, 6.8)], (77, 0), m, c), caja('pal', x - w / 2, x + w / 2, 80, 94, -2.6, 2.6, m, c, bis=1.2, seg=3)]; PALANCAS.setdefault(n, []).append((o, piv))
def cuerpo(c, x, n, junto=False):
    for i in range(1 if junto else n): solido('cuerpo', PER, x + i * MOD + 0.12, x + (n if junto else i + 1) * MOD - 0.12, gris, c, r=0.5, n=3)
    for i in range(n):
        for h in (33, -33): borne(c, x + (i + 0.5) * MOD, h)
c = coleccion('general'); x = X0; cuerpo(c, x, 2); palanca(c, 'general', x + MOD * 0.5, 9, negro); palanca(c, 'general', x + MOD * 1.5, 9, negro); caja('puente', x + 7, x + 28, 90.4, 93.4, -2.4, 2.4, negro, c, bis=0.8); PALANCAS['general'][0][0].append(bpy.data.objects['puente']); letra('t', 'C25', x + MOD, 81.1, 15.5, 6, tinta, c); letra('t', '6000', x + MOD * 0.5, 81.1, -16.5, 3.4, tinta, c); letra('t', '230 V', x + MOD * 1.5, 81.1, -16.5, 3.4, tinta, c)
c = coleccion('sobre'); x = X0 + 2 * MOD; cuerpo(c, x, 2)
for i in range(2): caja('cartucho', x + i * MOD + 1.6, x + (i + 1) * MOD - 1.6, 78, 84.5, -19.5, 19.5, cart, c, bis=1); placa_xh('vent', rrect(x + i * MOD + 5.6, x + (i + 1) * MOD - 5.6, 6.5, 11.5, 1.2), 84.5, 84.75, led, c); letra('t', 'L' if i == 0 else 'N', x + (i + .5) * MOD, 84.75, -10, 5, blanco, c)
c = coleccion('diferencial'); x = X0 + 4 * MOD; cuerpo(c, x, 2, True); palanca(c, 'diferencial', x + MOD * 0.72, 13, azul_b); caja('test', x + 24.5, x + 31.5, 80.5, 83.4, -3.4, 3.4, amar, c, bis=0.8); letra('t', 'T', x + 28, 83.5, 0, 4.4, tinta, c); letra('t', '40 A   30 mA', x + MOD, 81.1, 15.5, 4.6, tinta, c); letra('t', '230 V', x + MOD, 81.1, -16, 3.6, tinta, c)
c = coleccion('magnetos')
for i, t in enumerate(('C10', 'C16', 'C25', 'C20', 'C16')): x = X0 + (6 + i) * MOD; cuerpo(c, x, 1); palanca(c, 'magnetos', x + MOD / 2, 10.5, negro); letra('t', t, x + MOD / 2, 81.1, 15.5, 5.6, tinta, c); letra('t', '6000', x + MOD / 2, 81.1, -16.5, 3.4, tinta, c)
# --- cableado: entra por arriba al general; de ahí, por detrás, a sobretensiones y diferencial; un peine reparte a los magnetotérmicos y salen por abajo
c = coleccion('cableado'); X = lambda k: X0 + (k + 0.5) * MOD
def cable(pts, r, m, n=14): barrido('cable', suavizar([V(*p) for p in pts], n), r, m, c, n=14); 
def puntera(x, h, m=None): s = 1 if h > 0 else -1; cilindro('puntera', V(x, 53, h), (0, 0, s), 2.3, 7, zinc, c, bis=0.2)
for k, m, xe in ((0, marron, -91), (1, azul, -84)):
    cable([(xe, 30, 158), (xe, 30, 128), (xe + (X(k) - xe) * 0.4, 40, 86), (X(k), 52, 62), (X(k), 53, 46)], 3.1, m); puntera(X(k), 41)
def detras(a, b, m, r=2.9, f=0.0):  # del borne de abajo de a, por detrás del carril, al de arriba de b
    cable([(X(a), 53, -46), (X(a), 52, -58 - f), (X(a) + 4, 34, -70 - f), (X(a) + 9, 13, -52), (X(a) + 11, 11, -10), (X(b) - 8, 11, 30), (X(b) - 5, 16, 62 + f), (X(b) - 1, 38, 72 + f), (X(b), 52, 59 + f), (X(b), 53, 46)], r, m, 12); puntera(X(a), -41); puntera(X(b), 41)
detras(0, 2, marron, f=0); detras(1, 3, azul, f=3); detras(0.12, 4, marron, f=9); detras(1.12, 5, azul, f=12)
for k in range(2):  # diferencial -> peine de los magnetotérmicos
    cable([(X(4 + k), 53, -46), (X(4 + k), 52, -60 - 4 * k), (X(4 + k) + 5, 32, -72 - 4 * k), (X(5 + k), 12, -50), (X(5.4 + k * .4), 11, 10), (X(5.6 + k * .4), 14, 60), (X(5.75 + k * 0.35), 36, 76 + 5 * k), (X(6) - 3 + k * 6, 50, 62), (X(6) - 3 + k * 6, 53, 50)], 2.9, (marron, azul)[k], 12); puntera(X(4 + k), -41)
for k, (m, d) in enumerate(((marron, 57), (azul, 49))):
    caja('peine', X(6) - 7, X(10) + 7, d - 1.6, d + 1.6, 45.5, 54, m, c, bis=0.5)
    for i in range(5): caja('pua', X(6 + i) - 1.6, X(6 + i) + 1.6, d - 0.7, d + 0.7, 38, 46, laton, c, bis=0.2)
caja('bt', -20, 100, 5, 13, -106, -96, zinc, c, bis=0.6); [cilindro('btt', V(-14 + i * 11.8, 13, -101), (0, -1, 0), 2.7, 2, laton, c) for i in range(10)]
for i in range(5):
    x = X(6 + i); sal = -44 + 33 * i + (4 if i > 2 else 0); sal = (0, 0, 44, 44, 88)[i]; dx = (-3.4, 3.4, -3.4, 3.4, 0)[i]
    for k, (m, o) in enumerate(((marron, -2.6), (azul, 2.6))): cable([(x + o, 53, -44), (x + o, 52, -58), (x + o + (sal + dx - x) * 0.45, 43 - k * 3, -82), (sal + dx + o * 0.7, 32 + k * 2, -108), (sal + dx + o * 0.7, 31, -128), (sal + dx + o * .7, 31, -156)], 1.75 if i in (0, 1, 4) else 2.2, m)
    cable([(-8 + i * 23.6, 14, -101), (-8 + i * 23.6, 22, -101), (sal + dx + (-8 + i * 23.6 - sal) * 0.3, 27, -112), (sal + dx, 27, -128), (sal + dx, 27, -156)], 1.8, tierra)
cable([(-44, 30, -156), (-44, 30, -128), (-40, 22, -108), (-24, 16, -101), (-18, 14, -101)], 2.6, tierra)
# --- tapa, con la ventana de 12 módulos y su obturador
c = coleccion('tapa'); VT = lambda k: rrect(X0 - 1 - k, -X0 + 1 + k, -23.6 - k, 23.6 + k, 2.2 + k * .5, 10)
loft('tapa', [(RC(3, 9), 58.5), (RC(-1.5, 12), 58.5), (RC(-1.5, 12), 63), (RC(-0.6, 11.4), 66), (RC(2, 10), 68.6), (RC(6, 8), 69.6), (VT(3.2), 71.5), (VT(1.2), 71.2), (VT(0), 69.8), (VT(0), 60)], blanco, c, ang=40)
caja('obturador', X0 + 11 * MOD + 0.3, X0 + 12 * MOD - 0.3, 60, 73, -23, 23, blanco, c, bis=0.7)
for x in (-112, 112):
    for h in (-104, 104): cilindro('tt', V(x, 68.8, h), (0, -1, 0), 4.2, 1.2, blanco, c, bis=0.4); caja('ttr', x - 2.8, x + 2.8, 69.95, 70.1, h - 0.5, h + 0.5, hueco, c, bis=0)

ORDEN = [('caja',), ('carril',), ('general',), ('sobre',), ('diferencial',), ('magnetos',), ('cableado',), ('tapa',)]
CAMARA = dict(ancho=1.2, aspecto=1.2, az=30, el=12, fov=20, centro=V(0, 45, 0))
INI = {o.name: o.matrix_world.copy() for l in PALANCAS.values() for g, _ in l for o in g}
def poner(n, grados):
    for g, piv in PALANCAS[n]:
        for o in g: o.matrix_world = Matrix.Translation(piv) @ Matrix.Rotation(radians(grados), 4, 'X') @ Matrix.Translation(-piv) @ INI[o.name]
def reposo():
    for n in PALANCAS: poner(n, 38)      # palanca abajo: abierto
    led.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
def subir(*ns):
    for n in ns: poner(n, -38)
    if 'general' in ns: led.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2
def enc(luces, E): subir(*PALANCAS); luces(0.17, 0); E.luz('foco', (0.16, -0.62, 0.86), (0.0, -0.12, 0.06), 0.16, 0.12, (1.0, 0.76, 0.48), 9.5, apertura=110)
FINALES = {'p_1': lambda l, E: subir('general'), 'p_2': lambda l, E: subir('general', 'diferencial'), 'p_3': lambda l, E: subir(*PALANCAS), 'encendido': enc}
def puntos(P): return {}
