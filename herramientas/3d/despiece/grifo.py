# Grifo monomando de lavabo: cuerpo de latón cromado con el caño, juntas y fijación, latiguillos trenzados (M10 arriba, tuerca de 3/8" abajo),
# llaves de escuadra (1/2" a la pared, 3/8" al latiguillo), cartucho cerámico de 35 mm, maneta y aireador. Medidas en mm; h = 0 es la encimera.
import util; util.MM = 0.0019
from util import *
import bpy
from math import pi, sin, cos, radians
from grifo_entorno import entorno
from mathutils import Vector, Matrix
cromo = material('cromo', (0.80, 0.81, 0.83), rug=0.045, metal=1, canto=0.25); cromo2 = material('cromo2', (0.74, 0.75, 0.77), rug=0.16, metal=1, canto=0.2); laton = material('laton', (0.86, 0.60, 0.25), rug=0.26, metal=1, canto=0.2)
acero = material('acero', (0.66, 0.67, 0.69), rug=0.26, metal=1, canto=0.2); goma = material('goma', (0.020, 0.020, 0.022), rug=0.55, canto=0.4); rojo = material('rojo', (0.60, 0.025, 0.02), rug=0.38, canto=0.3); azul = material('azul', (0.02, 0.13, 0.58), rug=0.36, canto=0.3)
plast = material('plast', (0.80, 0.80, 0.78), rug=0.36, capa=0.2, sss=0.08, canto=0.4); plast_g = material('plast_g', (0.20, 0.21, 0.23), rug=0.42, canto=0.4); ceram = material('ceram', (0.90, 0.89, 0.86), rug=0.12, capa=0.5, canto=0.2); hueco = material('hueco', (0.01, 0.01, 0.011), rug=0.6); malla_m = material('malla_m', (0.42, 0.43, 0.45), rug=0.35, metal=0.6)
Z = (0, 0, 1); O = V(0, 0, 0); DX, DD = -cos(radians(14)), sin(radians(14))   # hacia dónde mira el caño: a la izquierda y un poco al frente
def E(k, h, lado=0): return V(DX * k - DD * lado, DD * k + DX * -lado * 0, h)
# --- cuerpo y caño
c = coleccion('cuerpo')
torno('cuerpo', [(0, 0), (0, 25.5), (1.6, 26), (3.4, 25.6), (4.2, 24.4), (4.2, 23), (112, 21.6), (118, 21.6), (118.6, 21.2), (118.6, 18.2), (70, 18.0), (70, 0)], O, Z, cromo, c, n=128, ang=28)
torno('rosca', [(108, 19.4), (118, 19.4), (118.4, 19), (127, 19), (127.6, 18.6), (127.6, 17.7), (100, 17.7)], O, Z, laton, c, n=96)
pts = [E(8, 74), E(40, 80), E(78, 86.5), E(112, 90.5), E(128, 88), E(136, 78.5), E(137.5, 69)]; barrido('cano', suavizar(pts, 18), lambda t: 12.8 - 1.6 * t, cromo, c, n=64, ang=45)
torno('boca', [(0, 11.6), (-9, 11.6), (-9.6, 11.0), (-9.6, 9.4), (0, 9.4)], E(137.5, 70), Z, cromo, c, n=80); torno('boca_h', [(-3, 9.5), (-3, 0)], E(137.5, 70), Z, hueco, c, n=48)
# --- juntas y fijación: junta de la base, goma y herradura metálica bajo la encimera, espárrago y tuerca
c = coleccion('juntas'); torno('junta', [(-0.2, 24.6), (-3.2, 24.6), (-3.2, 18.5), (-0.2, 18.5), (-0.2, 24.6)], O, Z, goma, c, n=96); H0 = -36
def herradura(n, h, g, r0, r1, m):
    an = [radians(a) for a in range(-125, 126, 5)]; con = [(r1 * cos(a - pi / 2), r1 * sin(a - pi / 2)) for a in an] + [(r0 * cos(a - pi / 2), r0 * sin(a - pi / 2)) for a in an[::-1]]; m_ = len(con)
    v = [V(x, -y, h) for x, y in con] + [V(x, -y, h - g) for x, y in con]; objeto(n, v, [tuple(range(m_)), tuple(range(2 * m_ - 1, m_ - 1, -1))] + [(i, (i + 1) % m_, m_ + (i + 1) % m_, m_ + i) for i in range(m_)], m, c, ang=40)
herradura('her_g', H0, 4, 13.5, 26, goma); herradura('her_m', H0 - 4.1, 2.4, 13.5, 26, acero)
esp = V(0, 19.5, 0); barrido('esparrago', [V(0, 19.5, 6 - i * 0.5) for i in range(141)], lambda t: 3.0 - (0.35 if int(t * 140) % 3 == 0 else 0), laton, c, n=24)
torno('tuerca', [(H0 - 6.6, 7.2), (H0 - 7.2, 7.8), (H0 - 17, 7.8), (H0 - 17.6, 7.2), (H0 - 17.6, 3), (H0 - 6.6, 3), (H0 - 6.6, 7.2)], esp, Z, laton, c, n=6, suave=False)
# --- latiguillos trenzados
c = coleccion('latiguillos'); HV = -232
def latiguillo(sx, m):
    P = suavizar([V(sx * 7.5, -2, -12), V(sx * 7.5, -2, -40), V(sx * 14, -2, -78), V(sx * 44, 4, -122), V(sx * 66, 8, -164), V(sx * 70, 8, -186), V(sx * 70, 8, HV + 34)], 30); barrido('lat_alma', P, 5.0, malla_m, c, n=20)
    N = len(P); tg = [(P[min(i + 1, N - 1)] - P[max(i - 1, 0)]).normalized() for i in range(N)]; u = [tg[0].orthogonal().normalized()]
    for i in range(1, N): q = tg[i - 1].rotation_difference(tg[i]) @ u[-1]; u.append((q - tg[i] * q.dot(tg[i])).normalized())
    L = [0]; [L.append(L[-1] + (b - a).length / util.MM) for a, b in zip(P, P[1:])]; tot = L[-1]; V_, F_ = [], []; nh, paso = 14, 30.0
    for sen in (1, -1):
        for k in range(nh):
            K = int(tot / 1.15); j = 0; b0 = len(V_)
            for q in range(K + 1):
                s = tot * q / K
                while j < N - 2 and L[j + 1] < s: j += 1
                f = (s - L[j]) / (L[j + 1] - L[j]); p = P[j].lerp(P[j + 1], f); T = tg[j].lerp(tg[j + 1], f).normalized(); U_ = u[j].lerp(u[j + 1], f); U_ = (U_ - T * U_.dot(T)).normalized(); W_ = T.cross(U_); a = sen * 2 * pi * s / paso + 2 * pi * k / nh
                r = 5.35 + 0.28 * sin(a * nh / 2 * 1.0 + (0 if sen > 0 else pi) + k * pi); n_ = U_ * cos(a) + W_ * sin(a); d = (T * paso + (W_ * cos(a) - U_ * sin(a)) * sen * 2 * pi * r).normalized(); l = n_.cross(d)
                V_ += [p + (n_ * r + l * 0.62) * util.MM, p + (n_ * (r + 0.30)) * util.MM, p + (n_ * r - l * 0.62) * util.MM]
            for q in range(K): i = b0 + q * 3; F_ += [(i, i + 3, i + 4, i + 1), (i + 1, i + 4, i + 5, i + 2)]
    objeto('trenza', V_, F_, acero, c, ang=60, recalcular=False)
    torno('m10', [(4, 4.6), (-8, 4.6), (-8, 5.4), (-9, 5.8), (-15, 5.8), (-15, 6.6), (-32, 6.6), (-33, 6.2), (-33, 4)], V(sx * 7.5, -2, -2), Z, laton, c, n=48); torno('aro', [(-20, 6.9), (-22, 6.9), (-22, 6.4), (-20, 6.4), (-20, 6.9)], V(sx * 7.5, -2, -2), Z, m, c, n=48)
    b = V(sx * 70, 8, HV); torno('casq', [(20, 6.4), (36, 6.4), (37, 5.6), (20, 5.6), (20, 6.4)], b, Z, cromo2, c, n=48); torno('tuerca38', [(3, 8.6), (3.8, 9.4), (17.6, 9.4), (18.4, 8.6), (18.4, 5), (3, 5), (3, 8.6)], b, Z, cromo2, c, n=6, suave=False); torno('aro2', [(24, 6.7), (26.4, 6.7), (26.4, 6.3), (24, 6.3), (24, 6.7)], b, Z, m, c, n=48)
latiguillo(-1, rojo); latiguillo(1, azul)
# --- llaves de escuadra
c = coleccion('llaves')
for sx, m in ((-1, rojo), (1, azul)):
    b = V(sx * 70, 8, HV - 14); torno('l_sal', [(-6, 9), (4, 9), (4.6, 7.6), (16, 7.6), (16.4, 7.2), (16.4, 5), (4, 5)], b, Z, cromo, c, n=64)
    torno('l_cuerpo', [(-16, 11), (-15, 12), (12, 12), (13, 11), (13, 9), (17, 9), (17, 0)], b, (0, -1, 0), cromo, c, n=80); torno('l_tubo', [(14, 9.6), (46, 9.6), (46, 7), (14, 7)], b, (0, 1, 0), cromo, c, n=64); torno('l_roseta', [(34, 10), (35, 20), (38, 26), (41, 27.5), (42, 27.5), (42, 9)], b, (0, 1, 0), cromo, c, n=96)
    pf = [(18, 0), (18, 13.0), (19, 14.6), (31, 14.6), (32.6, 13.2), (33, 11), (33, 5.6), (32.5, 5.4), (32.5, 0)]; mm = torno('l_pomo', pf, b, (0, -1, 0), cromo2, c, n=96, ang=30); torno('l_marca', [(32.6, 5.2), (33.1, 4.9), (33.1, 0)], b, (0, -1, 0), m, c, n=48)
    for i in range(18):
        a = 2 * pi * i / 18; caja_ = cilindro('l_estr', b + Vector((14.7 * util.MM * cos(a), -19.6 * util.MM, 14.7 * util.MM * sin(a))), (0, -1, 0), 1.05, 11, cromo2, c, n=12, bis=0.3)
# --- cartucho cerámico de 35 mm
c = coleccion('cartucho'); b = V(0, 0, 82)
torno('c_base', [(0, 15.6), (0.8, 16.4), (6, 16.4), (6, 17.2), (8, 17.4), (27, 17.4), (28, 16.8), (28, 12.8), (31, 12.4), (31, 0)], b, Z, plast, c, n=96); torno('c_disco', [(-3.4, 14.8), (-2.9, 15.3), (-0.4, 15.3), (0, 14.8), (0, 0), (-3.4, 0), (-3.4, 14.8)], b, Z, ceram, c, n=96)
for a in (30, 150, 270): torno('c_or', [(-4.6 + 1.2 * (1 - cos(t)), 4.2 + 1.2 * sin(t)) for t in [2 * pi * i / 16 for i in range(17)]], b + Vector((7.6 * util.MM * cos(radians(a)), 7.6 * util.MM * sin(radians(a)), 0)), Z, rojo, c, n=40)
for a in range(0, 360, 60): x, y = 17.2 * cos(radians(a)), 17.2 * sin(radians(a)); caja('c_nerv', x - 1.3, x + 1.3, -y - 1.3, -y + 1.3, 92, 108, plast, c, bis=0.4)
torno('c_cuello', [(31, 10.4), (34.5, 9.4), (34.5, 0)], b, Z, plast_g, c, n=64); caja('c_vastago', -4.2, 4.2, -4.2, 4.2, 114, 132, plast, c, bis=0.7); cilindro('c_vt', V(0, 0, 131.9), Z, 1.8, 0.3, hueco, c, bis=0)
torno('c_tuerca', [(22, 18.0), (22, 19.6), (22.8, 20.2), (26, 20.2), (27, 19.4), (29.5, 19.2), (29.5, 13.2), (28.2, 13.2)], b, Z, laton, c, n=96)
# --- maneta
c = coleccion('maneta'); torno('campana', [(119.2, 20.4), (119.2, 21.6), (134, 21.5), (140, 20.4), (143.6, 17.6), (145.6, 12.5), (146.3, 6), (146.4, 0)], O, Z, cromo, c, n=128, ang=28); torno('camp_in', [(119.4, 20.3), (132, 20.0), (132, 0)], O, Z, hueco, c, n=64)
def hoja(t): k = min(1, t / 0.16); return (3.4 + 4.6 * k - 1.6 * t, 3.0 + 0.4 * k - 1.1 * t)
N = 40; v, f = [], []; S_ = 28; pal = [(14 + 80 * i / N, 136.5 + 13 * (i / N) + 8 * (i / N) ** 2) for i in range(N + 1)]
for i, (k, h) in enumerate(pal):
    t = i / N; w, g = 9.6 - 2.0 * t, 4.6 - 1.4 * t; e = 1 if t < 0.965 else max(0.25, max(0, 1 - ((t - 0.965) / 0.035) ** 2) ** 0.5)
    for j in range(S_): a = 2 * pi * j / S_; ca, sa = cos(a), sin(a); X_ = w * e * (abs(ca) ** 0.7) * (1 if ca > 0 else -1); H_ = g * e * (abs(sa) ** 0.7) * (1 if sa > 0 else -1); v.append(V(DX * -0 + k * cos(radians(38)) + X_ * sin(radians(38)), -k * sin(radians(38)) + X_ * cos(radians(38)), h + H_))
for i in range(N): f += [(i * S_ + j, i * S_ + (j + 1) % S_, (i + 1) * S_ + (j + 1) % S_, (i + 1) * S_ + j) for j in range(S_)]
f += [tuple(range(S_)), tuple(N * S_ + j for j in range(S_))]; objeto('palanca', v, f, cromo, c, ang=50)
torno('marca', [(0, 3.0), (0.3, 2.7), (0.3, 0)], V(0, 21.2, 128), (0, -1, 0), azul, c, n=32)
# --- aireador
c = coleccion('aireador'); b = E(137.5, 60); torno('a_aro', [(6, 9.0), (6, 9.2), (0.6, 9.2), (0.4, 11.6), (-8.6, 11.6), (-9.4, 11.0), (-9.4, 9.2), (-8.6, 9.0), (-8.6, 9.0), (6, 9.0)], b, Z, cromo, c, n=96)
for i in range(9): barrido('a_rosca', [b + Vector((9.35 * util.MM * cos(t), 9.35 * util.MM * sin(t), (1.4 + i * 0.5) * util.MM)) for t in [2 * pi * j / 48 for j in range(49)]], 0.18, cromo2, c, n=6)
torno('a_cuerpo', [(5.6, 0), (5.6, 8.9), (-7.4, 8.9), (-7.4, 0)], b, Z, plast, c, n=64); an = [i * 1.7 - 8.5 for i in range(11)]
for q in an:
    l = (8.8 ** 2 - q * q) ** 0.5 if abs(q) < 8.8 else 0
    if l > 1: o = b / util.MM; caja('a_m1', o.x + q - 0.3, o.x + q + 0.3, -o.y - l, -o.y + l, o.z - 8.5, o.z - 7.6, plast_g, c, bis=0); caja('a_m2', o.x - l, o.x + l, -o.y + q - 0.3, -o.y + q + 0.3, o.z - 8.5, o.z - 7.6, plast_g, c, bis=0)

ORDEN = [('cuerpo',), ('juntas',), ('latiguillos',), ('llaves',), ('cartucho',), ('maneta',), ('aireador',)]
CAMARA = dict(ancho=1.2, aspecto=1.15, az=30, el=14, fov=20, centro=V(-20, 0, -52))
INI = {o.name: o.matrix_world.copy() for o in bpy.data.collections['maneta'].objects}
def abrir(g):
    piv = V(0, 0, 122); e = Vector((-sin(radians(38)), cos(radians(38)), 0)).cross(Vector((0, 0, 1))); e = Vector((cos(radians(38)), sin(radians(38)), 0)).cross(Vector((0, 0, 1)))
    for n, m in INI.items(): bpy.data.objects[n].matrix_world = Matrix.Translation(piv) @ Matrix.Rotation(radians(g), 4, e) @ Matrix.Translation(-piv) @ m
def reposo(): abrir(0)
FINALES = {'a_1': lambda l, E: abrir(5), 'a_2': lambda l, E: abrir(10), 'a_3': lambda l, E: abrir(15)}
def luces(L, c, k):
    entorno()
    # el cromo vive de lo que refleja: dos paneles largos y uno dorado, abajo
    L('tira_i', (c[0] - 1.6, c[1] - 1.3, c[2] + 0.2), c, 0.30, 2.6, (0.95, 0.97, 1.0), 26 * k, difusa=0.2); L('tira_d', (c[0] + 1.9, c[1] - 0.9, c[2] + 0.3), c, 0.22, 2.4, (0.86, 0.92, 1.0), 15 * k, difusa=0.2); L('oro', (c[0] + 0.7, c[1] - 1.7, c[2] - 1.1), c, 1.3, 0.35, (1.0, 0.66, 0.30), 9 * k, difusa=0.3)
def puntos(P):
    f = []
    for h, r in ((50, 11.6), (30, 10.8), (0, 10.0), (-60, 9.2), (-110, 8.7), (-160, 8.4), (-210, 8.2), (-260, 8.0)):
        o = E(137.5, h) / util.MM; f.append([P(o.x + r * k * cos(radians(30)), -o.y - r * k * sin(radians(30)) * -1, o.z) for k in (-1, -0.5, 0, 0.5, 1)])
    return dict(agua=f)
