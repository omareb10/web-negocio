# Instalación solar con batería: estructura inclinada, tres módulos, cableado (rojo + y negro −, tierra), inversor híbrido, batería y caja de protecciones.
# Medidas en mm, a escala reducida para que la luz sea la misma que en los demás despieces. h = 0 es el suelo.
import util; util.MM = 0.000205
from util import *
import bpy
from math import pi, sin, cos, radians
from mathutils import Vector, Matrix
alu = material('alu', (0.78, 0.79, 0.81), rug=0.30, metal=1, canto=3); alu2 = material('alu2', (0.60, 0.61, 0.63), rug=0.38, metal=1, canto=2); acero = material('acero', (0.62, 0.63, 0.65), rug=0.28, metal=1, canto=2); marco = material('marco', (0.030, 0.031, 0.034), rug=0.36, metal=0.6, canto=3)
def celdas():
    m = material('celda', (0.010, 0.016, 0.042), rug=0.30, capa=1.0, capa_rug=0.03); nt = m.node_tree; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 30; return m
celda = celdas(); fondo_c = material('fondo_c', (0.004, 0.005, 0.009), rug=0.3, capa=1.0, capa_rug=0.03); hilo = material('hilo', (0.42, 0.44, 0.48), rug=0.35, metal=0.8, capa=1.0, capa_rug=0.03)
blanco = material('blanco', (0.80, 0.80, 0.79), rug=0.34, capa=0.3, capa_rug=0.2, canto=6); gris = material('gris', (0.16, 0.165, 0.175), rug=0.42, canto=5); negro = material('negro', (0.016, 0.016, 0.018), rug=0.38, canto=3); pant = material('pant', (0.006, 0.006, 0.008), rug=0.08, capa=1, capa_rug=0.03)
led = material('led', (0.02, 0.05, 0.03), rug=0.3, emision=(0.10, 1.0, 0.36), fuerza=0); luzp = material('luzp', (0.02, 0.02, 0.02), rug=0.3, emision=(1.0, 0.86, 0.62), fuerza=0); rojo = material('rojo', (0.50, 0.02, 0.015), rug=0.4); cneg = material('cneg', (0.045, 0.046, 0.05), rug=0.42); cgr = material('cgr', (0.16, 0.165, 0.175), rug=0.42)
clara = material('clara', (0.70, 0.71, 0.72), rug=0.4, canto=3); vid = material('vid', (0.9, 0.95, 1.0), rug=0.02, trans=1.0, ior=1.3); verde = material('verde', (0.06, 0.32, 0.05), rug=0.4)
A = radians(28); H0, D0 = 330, 620; PW, PL = 1134, 1500; XS = [-2380 + i * (PW + 22) for i in range(3)]
def T(x, s, k): return (x, D0 - s * cos(A) + k * sin(A), H0 + s * sin(A) + k * cos(A))      # s: metros por la pendiente; k: altura sobre ella
def tabla(n, x0, x1, s0, s1, k0, k1, m, c, bis=0):
    v = [V(*T(x, s, k)) for x in (x0, x1) for s in (s0, s1) for k in (k0, k1)]; o = objeto(n, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, c)
    if bis: bisel(o, bis, 2)
    return o
def perfil(n, a, b, g, m, c): barrido(n, [V(*a), V(*b)], g * 0.72, m, c, n=4, suave=False)
# --- estructura: cuatro triángulos, dos carriles y el poste de la caja de protecciones
c = coleccion('estructura'); X_ = [-2230, -1260, -290, 1010 - 20]
for x in X_:
    a, b, t = T(x, 60, -88), T(x, PL - 60, -88), T(x, PL - 210, -88); perfil('viga', a, b, 44, alu, c); perfil('pie', (x, a[1] + 30, 22), (x, b[1] - 40, 22), 44, alu, c); perfil('mont', (x, b[1] + 40, 22), T(x, PL - 100, -88), 40, alu, c); perfil('mont', (x, a[1] - 10, 22), T(x, 80, -88), 40, alu, c); perfil('tirante', (x, (a[1] + b[1]) / 2 + 60, 22), t, 32, alu2, c)
    for q in (a, b): caja('zap', x - 70, x + 70, q[1] - 60 + (30 if q is a else -40), q[1] + 60 + (30 if q is a else -40), -14, 2, alu2, c, bis=3)
for s in (330, PL - 330): tabla('carril', -2440, 1140, s - 22, s + 22, -56, -6, alu, c, bis=3)
for s in (330, PL - 330):
    for x in [XS[0] - 11] + [q + PW + 11 for q in XS]: tabla('grapa', x - 22, x + 22, s - 34, s + 34, -4, 6, alu2, c, bis=2); 
# --- módulos: 6 × 18 medias células
PIEZ = []
for i, x in enumerate(XS):
    c = coleccion(f'modulo_{i + 1}'); PIEZ.append(c.name); F = 34
    for q in ((x, x + 12, 0, PL), (x + PW - 12, x + PW, 0, PL), (x + 12, x + PW - 12, 0, 12), (x + 12, x + PW - 12, PL - 12, PL)): tabla('marco', *q, 0, F, marco, c, bis=1.5)
    tabla('fondo', x + 11, x + PW - 11, 11, PL - 11, F - 9, F - 3, fondo_c, c); w, h = (PW - 60) / 6, (PL - 74) / 16
    for a in range(6):
        for b in range(16):
            y = 28 + b * h + (18 if b > 7 else 0); X0 = x + 30 + a * w; g = 2.4; e = 9; v = [(X0 + g + e, y + g), (X0 + w - g - e, y + g), (X0 + w - g, y + g + e), (X0 + w - g, y + h - g - e), (X0 + w - g - e, y + h - g), (X0 + g + e, y + h - g), (X0 + g, y + h - g - e), (X0 + g, y + g + e)]
            objeto('cel', [V(*T(p, q, F - 2.4)) for p, q in v], [tuple(range(8))], celda, c, suave=False)
        for k in range(5): xx = x + 30 + a * w + w * (k + 0.5) / 5; tabla('hilo', xx - 0.9, xx + 0.9, 30, PL - 30, F - 2.3, F - 2.0, hilo, c)
    for k in (0.25, 0.5, 0.75): tabla('caja_con', x + PW * k - 40, x + PW * k + 40, PL / 2 - 45, PL / 2 + 45, -14, 24, negro, c, bis=3)
# --- batería (torre de módulos apilados) e inversor encima
BX, BW, BD, BD1 = 1720, 660, 60, 430
c = coleccion('bateria'); caja('zocalo', BX + 20, BX + BW - 20, BD + 20, BD1 - 20, 0, 60, gris, c, bis=8)
for i in range(3):
    h = 62 + i * 292; caja('mod', BX, BX + BW, BD, BD1, h, h + 286, blanco, c, bis=22, seg=5); caja('junta', BX + 14, BX + BW - 14, BD + 14, BD1 - 14, h - 6, h + 4, gris, c, bis=2)
for i in range(4): caja('led', BX + BW / 2 - 74 + i * 40, BX + BW / 2 - 46 + i * 40, BD1 - 1, BD1 + 2, 840, 848, led, c, bis=1)
c = coleccion('inversor'); h = 62 + 3 * 292; caja('base_i', BX + 14, BX + BW - 14, BD + 14, BD1 - 14, h - 6, h + 6, gris, c, bis=2); caja('inv', BX, BX + BW, BD, BD1, h + 4, h + 470, blanco, c, bis=22, seg=5); caja('pantalla', BX + 200, BX + BW - 200, BD1 - 3, BD1 + 3, h + 250, h + 350, pant, c, bis=6, seg=3)
for i in range(7): a = 26 + 56 * sin(pi * (i + 0.7) / 7.6); caja('barra', BX + 226 + i * 31, BX + 244 + i * 31, BD1 + 2.5, BD1 + 4, h + 266, h + 266 + a, luzp, c, bis=1)
for i in range(11): caja('aleta', BX + BW - 3, BX + BW + 20, BD + 60 + i * 24, BD + 68 + i * 24, h + 60, h + 420, gris, c, bis=2)
for i in range(4): cilindro('conector', V(BX - 1, BD + 90 + i * 52, h + 60), (-1, 0, 0), 15, 34, negro, c, bis=3)
# --- caja de protecciones en su poste: fusibles y sobretensiones de continua, y el magnetotérmico y el diferencial de alterna
c = coleccion('protecciones'); QX = 1290; perfil('poste', (QX + 130, 150, 0), (QX + 130, 150, 900), 46, alu, c); caja('zap', QX + 60, QX + 200, 80, 220, -14, 2, alu2, c, bis=3)
o = [(rrect(QX, QX + 260, 560, 900, 16, 6), 174), (rrect(QX, QX + 260, 560, 900, 16, 6), 268), (rrect(QX + 9, QX + 251, 569, 891, 10, 6), 268), (rrect(QX + 9, QX + 251, 569, 891, 10, 6), 186)]; loft('p_caja', o, clara, c, tapa0=True, tapa1=True); caja('p_riel', QX + 18, QX + 242, 190, 200, 805, 825, acero, c, bis=1); caja('p_riel', QX + 18, QX + 242, 190, 200, 660, 680, acero, c, bis=1)
for r, hh in ((0, 815), (1, 670)):
    for i in range(6):
        x = QX + 26 + i * 35; m = (gris if r == 0 and i in (2, 3) else blanco); caja('p_ap', x, x + 33, 200, 244, hh - 46, hh + 46, m, c, bis=3); caja('p_ap2', x, x + 33, 244, 262, hh - 25, hh + 25, m, c, bis=3)
        if not (r == 0 and i in (2, 3)): caja('p_pal', x + 8, x + 25, 262, 276, hh + 2, hh + 14, negro if not (r == 1 and i in (2, 3)) else rojo, c, bis=2)
        else: caja('p_v', x + 11, x + 22, 262, 263, hh + 6, hh + 14, led, c, bis=0)
loft('p_marco', [(rrect(QX - 3, QX + 263, 557, 903, 18, 6), 268), (rrect(QX - 3, QX + 263, 557, 903, 18, 6), 288), (rrect(QX + 16, QX + 244, 576, 884, 10, 6), 290), (rrect(QX + 16, QX + 244, 576, 884, 10, 6), 272)], clara, c)
for i in range(4): cilindro('p_pren', V(QX + 52 + i * 52, 222, 562), (0, 0, -1), 15, 30, negro, c, bis=3)
# --- cableado: serie de los módulos con conectores MC4, bajada a protecciones, de ahí al inversor, y del inversor a la casa
c = coleccion('cableado')
def cab(p, r, m, n=12): barrido('cab', suavizar([V(*q) for q in p], n), r, m, c, n=12)
def mc4(p, eje): cilindro('mc4', V(*p), eje, 20, 110, negro, c, n=24, bis=3)
z = lambda x, s, k=-34: T(x, s, k)
for i in range(2): x = XS[i] + PW * 0.75; y = XS[i + 1] + PW * 0.25; cab([z(x, PL / 2), z(x + 60, PL / 2 - 90, -60), z((x + y) / 2, PL / 2 - 120, -70), z(y - 60, PL / 2 - 90, -60), z(y, PL / 2)], 14, cneg); mc4(z((x + y) / 2 - 45, PL / 2 - 120, -70), (1, 0, 0))
e1, e2 = XS[2] + PW * 0.75, XS[0] + PW * 0.25
cab([z(e2, PL / 2), z(e2 + 50, PL / 2 - 200, -70), z(e2 + 400, 250, -76), z(-600, 240, -76), z(900, 240, -76), (1190, 400, 390), (1270, 330, 330), (QX + 52, 240, 400), (QX + 52, 222, 470), (QX + 52, 222, 545)], 14, cneg)
cab([z(e1, PL / 2), z(e1 + 40, PL / 2 - 200, -70), z(1000, 280, -72), (1200, 380, 440), (1300, 310, 380), (QX + 104, 240, 430), (QX + 104, 222, 480), (QX + 104, 222, 545)], 14, rojo)
hi = 62 + 3 * 292 + 60
for k, (m, y) in enumerate(((cneg, 0), (rojo, 1))): cab([(QX + 156 + k * 26, 222, 545), (QX + 156 + k * 26, 222, 470), (QX + 210 + k * 26, 215, 410 + k * 20), (QX + 300, BD + 150 + y * 52, 460 + k * 20), (BX - 90, BD + 90 + y * 52, 700), (BX - 88, BD + 90 + y * 52, hi - 60), (BX - 62, BD + 90 + y * 52, hi - 6), (BX - 30, BD + 90 + y * 52, hi)], 14, m)
cab([(BX - 30, BD + 246, hi), (BX - 70, BD + 246, hi - 12), (BX - 100, BD + 250, hi - 90), (BX - 104, BD + 260, 500), (BX - 104, BD + 270, 120), (BX - 60, BD + 330, 12), (BX + 120, BD + 460, 12), (BX + 700, BD + 520, 12), (BX + 1050, BD + 520, 12)], 19, cgr)

ORDEN = [('estructura',), ('modulo_1', 'modulo_2', 'modulo_3'), ('cableado',), ('inversor',), ('bateria',), ('protecciones',)]
# el inversor va sobre la batería, así que se monta la batería antes; el orden de los textos es el de este reparto
ORDEN = [('estructura',), ('modulo_1', 'modulo_2', 'modulo_3'), ('cableado',), ('protecciones',), ('bateria',), ('inversor',)]
CAMARA = dict(ancho=1.3, aspecto=1.6, az=24, el=15, fov=20, centro=V(180, 100, 560))
def E_(m, f): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = f
def reposo():
    E_(led, 0); E_(luzp, 0)
    for m in (celda, fondo_c, hilo): m.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = 0.03
def cielo():  # lo que reflejan las células: un cielo oscuro en degradado
    from grifo_entorno import entorno; entorno(0.32)
def luces(L, c, k):
    cielo(); L('cielo', (c[0] - 0.3, c[1] + 1.8, c[2] + 1.9), c, 2.6, 0.9, (0.55, 0.72, 1.0), 20 * k, difusa=0.1)
def sol(l, E, k):
    E_(led, 3.0); E_(luzp, 2.4); l(0.42)
    for m in (celda, fondo_c, hilo): m.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value = 0.09
    s = bpy.data.lights.new('sol', 'SUN'); s.energy = 3.4 * k; s.angle = 0.02; s.color = (1.0, 0.84, 0.62); o = bpy.data.objects.new('sol', s); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector((0.62, 0.50, -0.62)).to_track_quat('-Z', 'Y').to_euler()
    # el sol reflejado en las células: justo donde rebota la vista de la cámara
    for n, r, p, c in (('sol_r', 0.13, 5.0, (1.0, 0.92, 0.78)), ('sol_h', 0.70, 2.6, (1.0, 0.66, 0.30))):
        q = E.luz(n, (-0.98, 0.52, 1.95), (-0.22, 0, 0.18), r, r, c, p * k, difusa=0.0); q.data.shape = 'DISK'
FINALES = {'encendido': lambda l, E: sol(l, E, 1)}
def puntos(P):
    r = [z(1080, 250, -60), (1190, 420, 390), (1270, 350, 330), (QX + 52, 260, 400), (QX + 52, 240, 545), (QX + 130, 292, 730), (QX + 156, 240, 545), (QX + 170, 240, 440), (QX + 300, BD + 170, 470), (BX - 90, BD + 110, 700), (BX - 60, BD + 110, hi), (BX + 60, BD1, hi + 40), (BX + 330, BD1 + 6, hi + 180)]
    casa = [(BX - 100, BD + 262, 860), (BX - 104, BD + 272, 500), (BX - 104, BD + 285, 120), (BX - 60, BD + 345, 24), (BX + 120, BD + 475, 24), (BX + 700, BD + 535, 24), (BX + 1050, BD + 535, 24)]
    return dict(corriente=[[P(*q) for q in r], [P(*q) for q in casa]])
