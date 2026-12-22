# AGUA: el grifo del despiece en un lavabo de cerámica, con azulejo hecho a mano detrás. Sale agua: fría (maneta a un lado) o caliente (al otro).
from comun import *
s = motor(200, exp=-.35)
G = traer('grifo'); [bpy.data.collections[n].__setattr__('hide_render', True) for n in ('juntas', 'latiguillos', 'llaves', 'cartucho')]
E = G['E']; BO = E(137.5, 60); bx, bd = BO.x / .001, -BO.y / .001; FONDO = -112
def anillo(x0, x1, d0, d1, r, h, n=14): return [V(x, d, h) for x, d in rrect(x0, x1, d0, d1, r, n)]
def cuenco(n, A, m, c, tapa=False):
    k = len(A[0]); v = [p for a in A for p in a]; f = [(i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j) for i in range(len(A) - 1) for j in range(k)]
    if tapa: f.append(tuple((len(A) - 1) * k + j for j in range(k)))
    return objeto(n, v, f, m, c, ang=60)
c = coleccion('lavabo'); cer = material('cer', (.030, .032, .034), rug=.34, capa=.22, capa_rug=.12, canto=1.2, grano=.05, escala=420); X0, X1, D0, D1 = -470, 95, -205, 205
A = [anillo(X0 + 6, X1 - 6, D0 + 6, D1 - 6, 34, -150)] + [anillo(X0 + 7 * (1 - sin(t)), X1 - 7 * (1 - sin(t)), D0 + 7 * (1 - sin(t)), D1 - 7 * (1 - sin(t)), 40, -7 + 7 * sin(t) * 0 - 7 * (0) + (-7 * (1 - cos(t))) * 0) for t in (0,)]
R = lambda k, r, h: anillo(X0 + 26 + k, -62 - k, D0 + 26 + k, D1 - 26 - k, r, h)
A = [anillo(X0, X1, D0, D1, 40, -150), anillo(X0, X1, D0, D1, 40, -8)] + [anillo(X0 + 8 * (1 - cos(t)), X1 - 8 * (1 - cos(t)), D0 + 8 * (1 - cos(t)), D1 - 8 * (1 - cos(t)), 40, -8 + 8 * sin(t)) for t in [pi / 2 * i / 6 for i in range(1, 7)]]
A += [R(9 * (1 - cos(t)) * 0 + 9 * sin(t) - 9, 60, -9 * (1 - cos(t))) for t in [pi / 2 * i / 6 for i in range(7)]]
A += [R(0 + 4 * i / 6, 60, -9 - 58 * i / 6) for i in range(1, 7)] + [R(4 + 48 * (1 - cos(t)), 60 + 8 * sin(t), -67 - 43 * sin(t)) for t in [pi / 2 * i / 10 for i in range(1, 11)]] + [R(95, 42, FONDO - .5), R(140, 14, FONDO - 1.5)]
cuenco('lavabo', A, cer, c, True)
cro = bpy.data.materials['cromo']; DS = V((X0 + -62 + 26) / 2, 0, FONDO); torno('desague', [(-3, 0), (0.5, 0), (2.6, 14), (3.4, 27), (2.4, 31), (.2, 32.5)], DS, (0, 0, 1), cro, c, n=96)
enc = roble('enc', .72, 'x', .38); caja('encimera', -1500, 1100, -330, 330, -190, -150.2, enc, c, bis=2.5, seg=3)
# azulejo: piezas de 100 × 100, cada una un poco torcida y con su tono
c = coleccion('azulejo'); import random; rr = random.Random(4); P, DP = 101.6, -330; tonos = [material(f'az{i}', k, rug=.12, capa=.7, capa_rug=.05, canto=1.6) for i, k in enumerate(((.60, .565, .50), (.56, .52, .455), (.64, .605, .545), (.52, .485, .43)))]
for m in tonos: nt = m.node_tree; b = nt.nodes['Principled BSDF']; be = next(n for n in nt.nodes if n.type == 'BEVEL'); nt.links.new(__import__('comun')._bulto(nt, __import__('comun')._ruido(nt, 13, 3), .35, .0035, be.outputs[0]), b.inputs['Normal'])
caja('junta', -1600, 1300, DP - 30, DP - 2.5, -160, 1300, material('junta', (.42, .40, .36), rug=.9), c, bis=0)
for i in range(-15, 13):
    for j in range(13):
        o = caja('az', -49.6, 49.6, -4, 4, -49.6, 49.6, rr.choice(tonos), c, bis=1.4, seg=2); o.matrix_world = Matrix.Translation(V(i * P + 30, DP, -150 + 51 + j * P)) @ Matrix.Rotation(rr.gauss(0, .006), 4, 'X') @ Matrix.Rotation(rr.gauss(0, .006), 4, 'Z')
# jabón en un cuenco de barro y una toalla doblada: lo justo para que sea un baño
c = coleccion('cosas'); bar = material('barro', (.50, .47, .43), rug=.75, canto=.8, grano=.2, escala=260); torno('vasito', [(0, 0), (0, 33), (3, 36), (92, 38), (95, 36.6), (92, 34.6), (8, 32), (8, 0)], V(255, -150, -150), (0, 0, 1), bar, c, n=96)
mad = roble('mad', 1.05, 'z', .5)
for a, l, k in ((10, 172, -.10), (150, 160, .13)): cilindro('cepillo', V(255 + 12 * cos(a), -150 + 10 * sin(a), -140), (k, .06, 1), 4.2, l, mad, c, bis=1.5); q = V(255 + 12 * cos(a), -150 + 10 * sin(a), -140) + Vector((k, .06, 1)).normalized() * l * .001 * .93; cilindro('cerdas', q, (cos(a) * 1, sin(a) * .4, .05), 4.4, 11, material('cerda', (.85, .83, .78), rug=.8), c, bis=.6)
# --- el agua: un hilo liso que se estrecha al caer, con ondas que bajan; y las ondas donde toca el fondo. Todo se repite cada NF fotogramas
NF = 24; c = coleccion('agua'); agua = material('agua', (1, 1, 1), rug=.0, trans=1, ior=1.333); agua.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .5
ON = [(rr.choice((1, 2, 2, 3)), rr.uniform(.02, .075), rr.choice((1, 1, 2, 2, 3)), rr.uniform(0, 6.28), rr.uniform(.012, .030)) for _ in range(9)]
def hacer_agua(f):
    for o in list(c.objects): m = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    t = f / NF; HS, A_ = 120, 48; h0, h1 = 61, FONDO + 3.2; v, F = [], []
    for i in range(HS + 1):
        q = i / HS; h = h0 + (h1 - h0) * q; r0 = 8.6 * (1 + 2.1 * q) ** -.25 * (1 + (.9 * max(0, (q - .965) / .035) ** 2)); amp = min(1, q * 5) * (1 - .35 * q)
        for j in range(A_):
            a = 2 * pi * j / A_; k = sum(w * sin(n * a + kk * (h0 - h) - 2 * pi * m * t + p) for n, kk, m, p, w in ON) * amp; v.append(BO + Vector((r0 * (1 + k) * cos(a), r0 * (1 + k) * sin(a), h - 60)) * .001)
    F = [(i * A_ + j, i * A_ + (j + 1) % A_, (i + 1) * A_ + (j + 1) % A_, (i + 1) * A_ + j) for i in range(HS) for j in range(A_)] + [tuple(range(A_))]
    NR, NA = 46, 96; b0 = len(v); RM = 74
    for i in range(NR + 1):
        r = 7 + (RM - 7) * (i / NR) ** 1.15
        for j in range(NA):
            a = 2 * pi * j / NA; ex = 1 + .10 * sin(2 * a + 1) + .07 * sin(3 * a + 2.2); x, y = r * ex * cos(a), r * ex * sin(a); on = 1.5 * math_exp(-r / 26) * sin(r * .62 - 2 * pi * 3 * t + .5 * sin(3 * a)) + .35 * sin(r * .33 - 2 * pi * t + 2 * a) * math_exp(-r / 60)
            alto = 3.0 * (1 - (r / RM) ** 6) + on * (1 - (r / RM) ** 3); v.append(BO + Vector((x, y, FONDO - 60 + max(.05, alto))) * .001)
    F += [(b0 + i * NA + j, b0 + (i + 1) * NA + j, b0 + (i + 1) * NA + (j + 1) % NA, b0 + i * NA + (j + 1) % NA) for i in range(NR) for j in range(NA)]
    objeto('chorro', v, F, agua, c, ang=80, recalcular=False)
from math import exp as math_exp
INI = G['INI']; piv = V(0, 0, 122); ej = Vector((cos(radians(38)), sin(radians(38)), 0)).cross(Vector((0, 0, 1)))
def maneta(giro, alto):
    for n, m in INI.items(): bpy.data.objects[n].matrix_world = Matrix.Translation(piv) @ Matrix.Rotation(radians(giro), 4, 'Z') @ Matrix.Rotation(radians(alto), 4, ej) @ Matrix.Translation(-piv) @ m
# --- luz: una ventana alta a la izquierda y un toque cálido; el cromo refleja una habitación
ventana = luz('ventana', (-1500, 500, 900), (-60, 0, 0), 900, 1300, (.86, .93, 1), 26); lamp = luz('lampara', (900, 300, 900), (0, -100, 0), 500, 500, (1, .72, .44), 16); contra = luz('contra', (300, -290, 760), (-40, 40, -20), 700, 240, (1, .93, .84), 5.5); luz('tira', (-700, 900, 260), (0, 0, 40), 120, 1100, (1, 1, 1), 3.2, difusa=.2)
ambiente('interior', .30, 200)
mz = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
def estado(e):
    t = e['t']; maneta(26 - 52 * t, 15 + 4 * sin(pi * t)); hacer_agua(e.get('f', 0)); ventana.data.color = mz((.60, .80, 1), (1, .84, .66), t); ventana.data.energy = 30 - 8 * t; lamp.data.energy = 9 + 21 * t
CH = camara('h', (-70, 0, 2), 640, 24, 31, 75, 9, (-70, 20, 20)); CV = camara('v', (-62, 0, 6), 372, 24, 31, 80, 9, (-70, 20, 20))
TOMAS, DATOS, NT = {}, {}, 10
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    r = region(cam, asp, cubo(-137.5 - 14, -137.5 + 14, 46, 74, -112, 0) + cubo(-137.5 - 74, -137.5 + 74, -14, 134, -112, -109), (4, 0, 4, 4)); DATOS[a] = dict(chorro=r, boca=punto(cam, (-137.5, 60, 0), asp), fondo=punto(cam, (-137.5, 60, -110), asp))
    for n, t in (('fria', 0), ('caliente', 1)):
        TOMAS[f'{n}-{a}'] = (cam, dict(t=t), asp, None)
        for f in range(NF): TOMAS[f'{n}-{a}-{f:02d}'] = (cam, dict(t=t, f=f), asp, r)
    for k in range(1, NT): TOMAS[f'gira-{a}-{k:02d}'] = (cam, dict(t=k / NT, f=k * 2), asp, None)
if __name__ == '__main__': apuntar(DATOS); tomar(TOMAS, estado)
