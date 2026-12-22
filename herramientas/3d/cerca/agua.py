# AGUA: el grifo del despiece en un lavabo de cerámica, con azulejo hecho a mano detrás. Sale agua: fría (maneta a un lado) o caliente (al otro).
# «tubos» es la misma pared sin el azulejo: la roza abierta en el ladrillo y los dos tubos, fría y caliente, que bajan hasta el grifo.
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
# --- la pared por dentro: mortero picado, ladrillo al fondo de la roza y dos tubos corrugados (azul, fría; rojo, caliente) sujetos con pegotes de yeso
from mathutils import noise as nz
c = coleccion('muro'); TD = -352; CAL, FRI = -272, -192  # x de cada bajante
def camino(x, h, r=62):
    """Viene de la izquierda a la altura h, dobla y baja por x"""
    P = [Vector((q, h + 2.2 * sin(q * .011 + h), 0)) for q in range(-1300, int(x - r), 2)]; P += [Vector((x - r + r * sin(t), h - r + r * cos(t) + 2.2 * sin((x - r) * .011 + h) * (1 - t / (pi / 2)), 0)) for t in [pi / 2 * i / 50 for i in range(51)]]
    return P + [Vector((x + 1.8 * sin((h - r - q) * .013), q, 0)) for q in range(int(h - r), -240, -2)]
FRIA, CALIENTE = camino(FRI, 306), camino(CAL, 238)
def corrugado(n, P, r, m):
    v, L, A_, paso = [], 0, 22, 4.4; Q = [P[0]]
    for a, b in zip(P, P[1:]):  # puntos cada 1,1 mm: cuatro por anilla
        d = (b - a).length; k = 1.1 - (L % 1.1) if L % 1.1 else 0
        while k <= d: Q.append(a.lerp(b, k / d)); k += 1.1
        L += d
    for i, q in enumerate(Q):
        t = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); nn = Vector((-t.y, t.x, 0)); rr_ = r + (1.0 if (i % 4) < 2 else -.8)
        for j in range(A_): a = 2 * pi * j / A_; w = q + nn * (rr_ * cos(a)); v.append(V(w.x, TD + rr_ * sin(a), w.y))
    return objeto(n, v, [(i * A_ + j, i * A_ + (j + 1) % A_, (i + 1) * A_ + (j + 1) % A_, (i + 1) * A_ + j) for i in range(len(Q) - 1) for j in range(A_)], m, c, ang=50)
corrugado('fria', FRIA, 12.5, material('azul', (.018, .125, .46), rug=.36, capa=.25, capa_rug=.2)); corrugado('caliente', CALIENTE, 12.5, material('rojo', (.52, .030, .016), rug=.36, capa=.25, capa_rug=.2))
def muro():
    paso, x0, x1, h0, h1 = 2.6, -1050, 640, -170, 860; NX, NH = int((x1 - x0) / paso), int((h1 - h0) / paso); v, col = [], []
    def cerca(x, h):  # distancia a la roza (un canal que abraza los dos tubos), con el canto roto a cincel
        q = Vector((x * .021, h * .021, 1.7)); q2 = Vector((x * .09, h * .09, 5)); n = 13 * nz.noise(q) + 5 * nz.noise(q2) + 2.2 * nz.noise(q2 * 2.7)
        d1 = max(abs(h - 272) - 70, x - (FRI + 44)) if x < (CAL + FRI) / 2 else 1e9; d2 = max(abs(x - (CAL + FRI) / 2) - 76, h - 340); return min(d1, d2) + n
    for j in range(NH + 1):
        for i in range(NX + 1):
            x, h = x0 + i * paso, h0 + j * paso; d = cerca(x, h); k = max(0, min(1, (3 - d) / 9)); k = k * k * (3 - 2 * k); g_ = 1.5 * nz.noise(Vector((x * .012, h * .012, 0))) + .9 * nz.noise(Vector((x * .05, h * .05, 3))) + .5 * nz.noise(Vector((x * .19, h * .19, 7)))
            f = 4.5 * nz.noise(Vector((x * .04, h * .04, 9))) + 2.4 * nz.noise(Vector((x * .13, h * .13, 11))); hil = (h + 160) % 78; jx = (x + (110 if int((h + 160) // 78) % 2 else 0)) % 236; ju = max(0, 1 - min(hil, 78 - hil, jx, 236 - jx) / 6)  # hiladas de ladrillo, con su junta hundida
            v.append(V(x, (-336 + g_) * (1 - k) + (-372 + f - 5 * ju) * k, h)); col.append((k, ju, 0, 1))
    F = [(j * (NX + 1) + i, j * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i + 1, (j + 1) * (NX + 1) + i) for j in range(NH) for i in range(NX)]
    m = material('mortero', (.42, .40, .37), rug=.95, espec=.2); nt = m.node_tree; b = nt.nodes['Principled BSDF']; N, L = nt.nodes.new, nt.links.new; import comun as K
    at = N('ShaderNodeVertexColor'); at.layer_name = 'roza'; sp = N('ShaderNodeSeparateColor'); L(at.outputs[0], sp.inputs[0])
    mor = K._rampa(nt, K._ruido(nt, 7, 8, .65), [(.32, (.235, .222, .205)), (.55, (.335, .318, .292)), (.74, (.44, .42, .385))]); lad = K._rampa(nt, K._ruido(nt, 22, 6, .7), [(.3, (.25, .092, .055)), (.55, (.40, .155, .092)), (.75, (.52, .25, .165))])
    def mez(f, a, b_): x = N('ShaderNodeMix'); x.data_type = 'RGBA'; L(f, x.inputs[0]); (L(a, x.inputs[6]) if hasattr(a, 'node') else setattr(x.inputs[6], 'default_value', (*a, 1))); (L(b_, x.inputs[7]) if hasattr(b_, 'node') else setattr(x.inputs[7], 'default_value', (*b_, 1))); return x.outputs[2]
    L(mez(sp.outputs[0], mor, mez(sp.outputs[1], lad, (.36, .335, .30))), b.inputs['Base Color']); L(K._bulto(nt, K._ruido(nt, 420, 5, .75), .5, .0011, K._bulto(nt, K._ruido(nt, 85, 6, .7), .55, .003)), b.inputs['Normal'])
    o = objeto('muro', v, F, m, c, ang=70, recalcular=False); a = o.data.color_attributes.new('roza', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', [q for k in col for q in k]); return o
muro(); yes = yeso('pegote', (.60, .575, .53), (.50, .475, .435), 1.6)
for k, (x, h) in enumerate(((-560, 272), (-905, 272), (-236, 78))):
    v, f = [], []; U, W_ = 72, 30; gir = abs(x) < 400
    for i in range(W_ + 1):
        for j in range(U):
            a, b_ = 2 * pi * j / U, pi / 2 * i / W_; e = 1 + .34 * nz.noise(Vector((cos(a) * 1.5, sin(a) * 1.5, k * 7 + 2))) + .16 * nz.noise(Vector((cos(a) * 5, sin(a) * 5, k * 7))) + .07 * nz.noise(Vector((cos(a) * 14, sin(a) * 14, k * 7))); w, t = ((80, 27) if gir else (28, 80)); q = cos(b_) ** .55
            px, ph = w * e * q * cos(a), t * e * q * sin(a); v.append(V(x + px, -355 + (19.5 + 4.2 * nz.noise(Vector((px * .045, ph * .09, k))) + 1.5 * nz.noise(Vector((px * .17, ph * .3, k + 4)))) * sin(b_) ** .6, h + ph))
    objeto('pegote', v, [(i * U + j, i * U + (j + 1) % U, (i + 1) * U + (j + 1) % U, (i + 1) * U + j) for i in range(W_) for j in range(U)], yes, c, ang=80)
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
    t = e['t']; maneta(26 - 52 * t, 15 + 4 * sin(pi * t)); hacer_agua(e.get('f', 0)); seca, abierta = e.get('seca', 0), e.get('abierta', 0); bpy.data.collections['agua'].hide_render = bool(seca); bpy.data.collections['muro'].hide_render = not abierta; bpy.data.collections['azulejo'].hide_render = bool(abierta); ventana.data.color = mz((.60, .80, 1), (1, .84, .66), t); ventana.data.energy = 30 - 8 * t; lamp.data.energy = 9 + 21 * t
CH = camara('h', (-70, 0, 2), 640, 24, 31, 75, 9, (-70, 20, 20)); CV = camara('v', (-62, 0, 6), 372, 24, 31, 80, 9, (-70, 20, 20))
TOMAS, DATOS, NT = {}, {}, 10; SUBE = {'h': .80, 'v': .56}
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    r = region(cam, asp, cubo(-137.5 - 14, -137.5 + 14, 46, 74, -112, 0) + cubo(-137.5 - 74, -137.5 + 74, -14, 134, -112, -109), (4, 0, 4, 4)); DATOS[a] = dict(chorro=r, boca=punto(cam, (-137.5, 60, 0), asp), fondo=punto(cam, (-137.5, 60, -110), asp))
    DATOS[a]['tubos'] = {n: [punto(cam, (q.x, TD, q.y), asp) for q in P[::12] if q.y > -40] for n, P in (('fria', FRIA), ('caliente', CALIENTE))}; DATOS[a]['sube'] = SUBE[a]
    for n, e in (('pared', dict(t=0, seca=1)), ('tubos', dict(t=0, seca=1, abierta=1))): TOMAS[f'{n}-{a}'] = (cam, e, asp, None, SUBE[a])
    for n, t in (('fria', 0), ('caliente', 1)):
        TOMAS[f'{n}-{a}'] = (cam, dict(t=t), asp, None)
        for f in range(NF): TOMAS[f'{n}-{a}-{f:02d}'] = (cam, dict(t=t, f=f), asp, r)
    for k in range(1, NT): TOMAS[f'gira-{a}-{k:02d}'] = (cam, dict(t=k / NT, f=k * 2), asp, None)
if __name__ == '__main__': apuntar(DATOS); tomar(TOMAS, estado)
