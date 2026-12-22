# La casa de la portada y de la casa interactiva. Medidas en metros: x a la derecha, y hacia el fondo, z hacia arriba.
#   python modelo.py <salida.blend>
import sys, math, random, os
import bpy, bmesh
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians

bpy.ops.wm.read_factory_settings(use_empty=True)
R = random.Random(7)
WEB = bool(os.environ.get('WEB'))  # versión ligera para la casa interactiva: menos caras, hojas en tarjetas y las piezas de extras_web.py
COLS = {}


def col(n):
    if n not in COLS:
        c = bpy.data.collections.new(n); bpy.context.scene.collection.children.link(c); COLS[n] = c
    return COLS[n]


# ---------- Materiales ----------
def mat(n, color=(.8, .8, .8), rug=.5, metal=0, capa=0, trans=0, ior=1.45, emision=None, fuerza=0, ruido=None, relieve=None, canto=0.006, alfa=1):
    """ruido=(escala, otro color, contraste): manchas; relieve=(escala, fuerza): textura en relieve"""
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    e = b.inputs; e['Base Color'].default_value = (*color, 1); e['Roughness'].default_value = rug; e['Metallic'].default_value = metal
    e['Coat Weight'].default_value = capa; e['Coat Roughness'].default_value = .08; e['Transmission Weight'].default_value = trans; e['IOR'].default_value = ior
    if emision:
        e['Emission Color'].default_value = (*emision, 1); e['Emission Strength'].default_value = fuerza
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if ruido:
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = ruido[0]; no.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], no.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); k = ruido[2]; r.color_ramp.elements[0].position = .5 - k; r.color_ramp.elements[1].position = .5 + k
        r.color_ramp.elements[0].color = (*color, 1); r.color_ramp.elements[1].color = (*ruido[1], 1); L(no.outputs[0], r.inputs[0]); L(r.outputs[0], e['Base Color'])
    nor = None
    if canto:
        be = nt.nodes.new('ShaderNodeBevel'); be.samples = 4; be.inputs['Radius'].default_value = canto; nor = be.outputs[0]
    if relieve:
        n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = relieve[0]; n2.inputs['Detail'].default_value = 8; L(tc.outputs['Object'], n2.inputs['Vector'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = relieve[1]; bu.inputs['Distance'].default_value = .02; L(n2.outputs[0], bu.inputs['Height'])
        if nor: L(nor, bu.inputs['Normal'])
        nor = bu.outputs[0]
    if nor: L(nor, e['Normal'])
    return m


cal = mat('cal', (.80, .775, .73), .82, ruido=(.7, (.72, .69, .64), .35), relieve=(38, .10))
interior = mat('interior', (.78, .74, .68), .75, relieve=(60, .03))
piedra = mat('piedra', (.40, .33, .25), .88, ruido=(3.2, (.62, .54, .43), .22), relieve=(22, .55), canto=.012)
piedra2 = mat('piedra2', (.52, .45, .36), .88, ruido=(4.1, (.36, .30, .23), .2), relieve=(24, .55), canto=.012)
losa = mat('losa', (.50, .46, .40), .55, ruido=(2.2, (.40, .365, .31), .3), relieve=(30, .10))
grava = mat('grava', (.30, .265, .22), .95, ruido=(55, (.52, .47, .40), .12), relieve=(70, .9), canto=0)
teja_m = [mat(f'teja{i}', c, .78, ruido=(6, d, .25), relieve=(45, .25), canto=.004) for i, (c, d) in enumerate([((.50, .235, .13), (.40, .18, .10)), ((.56, .29, .17), (.46, .22, .125)), ((.43, .20, .12), (.54, .29, .18))])]
roble = mat('roble', (.42, .255, .135), .5, ruido=(3, (.33, .19, .095), .3), relieve=(26, .10))
madera = mat('madera', (.30, .17, .085), .5, ruido=(5, (.22, .12, .058), .3), relieve=(30, .15))
alu = mat('alu', (.022, .022, .024), .38, .6, canto=.003)
vidrio = mat('vidrio', (1, 1, 1), .0, trans=1, ior=1.45, canto=0)
celula = mat('celula', (.008, .012, .030), .22, capa=1, canto=0)
marco_p = mat('marco_p', (.05, .05, .055), .35, .8, canto=.002)
linea_p = mat('linea_p', (.34, .36, .40), .4, .7, canto=0)
acero = mat('acero', (.6, .6, .62), .28, 1, canto=.002)
blanco = mat('blanco', (.80, .80, .79), .38, capa=.2, canto=.008)
rejilla = mat('rejilla', (.05, .05, .055), .5)
tela = mat('tela', (.56, .50, .43), .95, relieve=(160, .25), canto=.03)
tela2 = mat('tela2', (.20, .185, .17), .95, relieve=(160, .25), canto=.03)
lino = mat('lino', (.80, .77, .72), .95, relieve=(120, .2), canto=.02)
cortina = mat('cortina', (.82, .78, .72), .95, trans=.25, canto=0)
encimera = mat('encimera', (.66, .64, .60), .22, ruido=(3, (.5, .48, .45), .15), canto=.004)
mueble = mat('mueble', (.30, .315, .29), .5, canto=.004)
azulejo = mat('azulejo', (.52, .60, .58), .18, ruido=(5, (.42, .52, .50), .2), canto=0)
espejo = mat('espejo', (.9, .9, .9), .02, 1, canto=0)
oro = mat('oro', (.83, .58, .24), .25, 1, canto=.002)
corteza = mat('corteza', (.17, .135, .10), .95, ruido=(7, (.28, .235, .18), .2), relieve=(16, 1), canto=0)
hoja = mat('hoja', (.115, .165, .085), .55, canto=0); hoja2 = mat('hoja2', (.22, .27, .19), .6, canto=0)
cipres = mat('cipres', (.028, .055, .025), .8, canto=0)
lavanda = mat('lavanda', (.23, .16, .36), .85, canto=0); verde = mat('verde', (.13, .18, .09), .8, canto=0)
barro = mat('barro', (.46, .24, .14), .8, relieve=(40, .2))
agua = mat('agua', (.75, .93, .95), .02, trans=1, ior=1.33, relieve=(2.2, .10), canto=0)
vaso = mat('vaso', (.16, .42, .45), .45, ruido=(14, (.12, .34, .37), .2))
bombilla = mat('bombilla', (1, .9, .75), .5, emision=(1, .66, .34), fuerza=0, canto=0)
cuadro_arte = mat('cuadro_arte', (.62, .45, .22), .8, ruido=(1.3, (.12, .10, .09), .08))
cobre = mat('cobre', (.90, .45, .26), .25, 1, canto=.002)


# ---------- Geometría ----------
def malla(n, v, f, m, c, suave=False):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.materials.append(m); me.update()
    if suave: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(n, me); col(c).objects.link(o); return o


def caja(n, x0, x1, y0, y1, z0, z1, m, c, r=0, seg=3):
    if WEB: seg = 2 if r >= .04 else 1; r = r if r >= .008 else 0
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector(((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0)))
    if r: bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=seg, profile=.5, affect='EDGES')
    me = bpy.data.meshes.new(n); b.to_mesh(me); b.free(); me.materials.append(m)
    if r: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=radians(35))
    o = bpy.data.objects.new(n, me); col(c).objects.link(o); return o


def muro(n, eje, a0, a1, b0, b1, z0, z1, huecos, m, c):
    """Muro con huecos [(a0, a1, z0, z1)…]. eje 'x': corre en x (b es y); eje 'y': corre en y (b es x). Una sola malla, sin juntas."""
    A = sorted({a0, a1, *[h[0] for h in huecos], *[h[1] for h in huecos]}); Z = sorted({z0, z1, *[h[2] for h in huecos], *[h[3] for h in huecos]})
    lleno = lambda i, j: 0 <= i < len(A) - 1 and 0 <= j < len(Z) - 1 and not any(h[0] <= A[i] and A[i + 1] <= h[1] and h[2] <= Z[j] and Z[j + 1] <= h[3] for h in huecos)
    V, F, ix = [], [], {}
    def p(a, b, z):
        k = (a, b, z)
        if k not in ix: ix[k] = len(V); V.append((a, b, z) if eje == 'x' else (b, a, z))
        return ix[k]
    for i in range(len(A) - 1):
        for j in range(len(Z) - 1):
            if not lleno(i, j): continue
            a, a_, z, z_ = A[i], A[i + 1], Z[j], Z[j + 1]
            F.append([p(a, b0, z), p(a_, b0, z), p(a_, b0, z_), p(a, b0, z_)]); F.append([p(a, b1, z), p(a, b1, z_), p(a_, b1, z_), p(a_, b1, z)])
            if not lleno(i - 1, j): F.append([p(a, b0, z), p(a, b0, z_), p(a, b1, z_), p(a, b1, z)])
            if not lleno(i + 1, j): F.append([p(a_, b0, z), p(a_, b1, z), p(a_, b1, z_), p(a_, b0, z_)])
            if not lleno(i, j - 1): F.append([p(a, b0, z), p(a, b1, z), p(a_, b1, z), p(a_, b0, z)])
            if not lleno(i, j + 1): F.append([p(a, b0, z_), p(a_, b0, z_), p(a_, b1, z_), p(a, b1, z_)])
    o = malla(n, V, F, m, c); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o


def tubo(n, pts, r, m, c, seg=12, r1=None):
    if WEB: seg = min(seg, 5 if r < .012 else 8 if r < .05 else 20)
    pts = [Vector(p) for p in pts]; V, F = [], []; k = len(pts); u = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, k - 1)] - pts[max(i - 1, 0)]).normalized()
        if u is None: u = t.orthogonal().normalized()
        u = (u - t * u.dot(t)).normalized(); w = t.cross(u); q = r if r1 is None else r + (r1 - r) * i / (k - 1)
        for j in range(seg): V.append(p + (u * cos(2 * pi * j / seg) + w * sin(2 * pi * j / seg)) * q)
    for i in range(k - 1):
        for j in range(seg): F.append([i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j])
    F += [list(range(seg))[::-1], [(k - 1) * seg + j for j in range(seg)]]
    o = malla(n, V, F, m, c, True); o.data.set_sharp_from_angle(angle=radians(40)); return o


def cil(n, x, y, z0, z1, r, m, c, seg=40, r1=None): return tubo(n, [(x, y, z0), (x, y, z1)], r, m, c, seg, r1)


def disco(n, centro, eje, r0, r1, g, m, c, seg=64):
    if WEB: seg = 28
    e = Vector(eje).normalized(); a = Vector(centro); u = e.orthogonal().normalized(); w = e.cross(u); V, F = [], []
    for j in range(seg):
        d = u * cos(2 * pi * j / seg) + w * sin(2 * pi * j / seg); V += [a + d * r0, a + d * r1, a + d * r0 + e * g, a + d * r1 + e * g]
    for j in range(seg):
        i, k = 4 * j, 4 * ((j + 1) % seg); F += [[i, i + 1, k + 1, k], [i + 2, k + 2, k + 3, i + 3], [i + 1, i + 3, k + 3, k + 1], [i, k, k + 2, i + 2]]
    o = malla(n, V, F, m, c, True); o.data.set_sharp_from_angle(angle=radians(40)); return o


def ventana(n, eje, a0, a1, b, z0, z1, hojas=1, m=alu, c='carpinteria', g=.05, f=.07):
    """Marco y hojas de aluminio negro con su vidrio, a haces interiores"""
    def cj(k, a, a_, z, z_, d=0, gg=f): caja(k, *((a, a_, b + d, b + d + gg) if eje == 'x' else (b + d, b + d + gg, a, a_)), z, z_, m, c)
    cj(n + '_i', a0, a0 + g, z0, z1); cj(n + '_d', a1 - g, a1, z0, z1); cj(n + '_s', a0, a1, z1 - g, z1); cj(n + '_b', a0, a1, z0, z0 + g)
    w = (a1 - a0 - 2 * g) / hojas
    for i in range(hojas):
        x = a0 + g + i * w; d = .012 if i % 2 else .03
        if i: cj(f'{n}_m{i}', x - g / 2, x + g / 2, z0 + g, z1 - g, .005)
        cj(f'{n}_h{i}a', x, x + .035, z0 + g, z1 - g, d, .03); cj(f'{n}_h{i}b', x + w - .035, x + w, z0 + g, z1 - g, d, .03)
        q = (x, x + w, b + d + .012, b + d + .020) if eje == 'x' else (b + d + .012, b + d + .020, x, x + w)
        caja(f'{n}_v{i}', *q, z0 + g, z1 - g, vidrio, 'vidrio')


# ===== Volumen A: dos plantas (x −6…0,6) =====
E = .28  # grueso de muro
AX0, AX1, AY0, AY1 = -6.0, .6, 0, 7.6; Z1, Z2 = 3.05, 5.95
BX1, BY0 = 7.0, 1.3; ZB = 3.2
caja('suelo_a', AX0, AX1, AY0, AY1, -.12, .10, losa, 'suelos'); caja('suelo_b', AX1, BX1, BY0, AY1, -.12, .10, losa, 'suelos')
caja('madera_a', AX0 + E, AX1 - .1, AY0 + E, AY1 - E, .10, .115, roble, 'suelos'); caja('madera_b', AX1 + .1, BX1 - E, BY0 + .1, AY1 - E, .10, .115, roble, 'suelos')
HF = [(-5.15, -3.05, .98, 2.38), (-1.75, -.55, .10, 2.52), (-4.95, -2.75, Z1 + .12, 5.42), (-1.15, -.25, 4.25, 5.30)]
muro('fachada_a', 'x', AX0, AX1, AY0, AY0 + E, 0, Z2, HF, cal, 'muros')
muro('trasera_a', 'x', AX0, AX1, AY1 - E, AY1, 0, Z2, [], cal, 'muros_tras')
muro('lado_a_i', 'y', AY0 + E, AY1 - E, AX0, AX0 + E, 0, Z2, [(3.0, 4.2, 4.1, 5.3)], cal, 'muros_lat')
muro('lado_a_d', 'y', AY0 + E, AY1 - E, AX1 - E, AX1, 0, Z2, [(2.2, 3.9, .10, 2.5), (4.6, 5.6, 4.1, 5.3)], cal, 'muros_lat')
caja('forjado_1', AX0 + .02, AX1 - .02, AY0 + .02, AY1 - .02, Z1 - .28, Z1, interior, 'forjado'); caja('madera_1', AX0 + E, AX1 - E, AY0 + E, AY1 - E, Z1, Z1 + .015, roble, 'forjado')
caja('techo_2', AX0 + E, AX1 - E, AY0 + E, AY1 - E, Z2 - .20, Z2 - .05, interior, 'tejado')
# tabiques: cocina | recibidor y dormitorio | baño; el fondo de las habitaciones a 4,4 m
muro('tab_1', 'y', AY0 + E, 4.4, -2.42, -2.30, .10, Z1 - .28, [(3.1, 4.0, .10, 2.3)], interior, 'tabiques'); muro('tab_2', 'y', AY0 + E, 4.4, -1.78, -1.66, Z1, Z2 - .2, [(3.2, 4.0, Z1, 5.2)], interior, 'tabiques')
muro('tab_3', 'x', AX0 + E, AX1 - E, 4.4, 4.52, .10, Z1 - .28, [(-1.5, -.6, .10, 2.3)], interior, 'tabiques'); muro('tab_4', 'x', AX0 + E, AX1 - E, 4.4, 4.52, Z1, Z2 - .2, [], interior, 'tabiques')
# forro interior (que el muro por dentro sea cálido y liso)
muro('forro_a', 'x', AX0 + E, AX1 - E, AY0 + E, AY0 + E + .012, .1, Z2 - .2, HF, interior, 'tabiques')

# ===== Volumen B: una planta y azotea =====
muro('fachada_b', 'x', AX1, BX1, BY0, BY0 + E, 0, ZB + .42, [(1.25, 6.25, .10, 2.62)], cal, 'muros')
muro('trasera_b', 'x', AX1, BX1, AY1 - E, AY1, 0, ZB + .42, [], cal, 'muros_tras')
muro('lado_b', 'y', BY0 + E, AY1 - E, BX1 - E, BX1, 0, ZB + .42, [(5.4, 6.6, 1.0, 2.3)], cal, 'muros_lat')
caja('azotea', AX1, BX1 - E, BY0 + E, AY1 - E, ZB - .25, ZB, interior, 'azotea'); caja('azotea_losa', AX1, BX1 - E, BY0 + E, AY1 - E, ZB, ZB + .03, losa, 'azotea')
for n, q in dict(f=(AX1, BX1 + .03, BY0 - .03, BY0 + E + .03), d=(BX1 - E - .03, BX1 + .03, BY0, AY1), t=(AX1, BX1 + .03, AY1 - E - .03, AY1 + .03)).items(): caja('albardilla_' + n, *q, ZB + .42, ZB + .47, losa, 'azotea')
muro('tab_5', 'x', AX1, BX1 - E, 5.6, 5.72, .10, ZB - .25, [], interior, 'tabiques')

# ===== Piedra: el paño de la cocina y el machón entre volúmenes =====
def mamposteria(n, x0, x1, y, z0, z1, g, c='piedra', lado=1, eje='x'):
    z = z0
    while z < z1 - .02:
        h = min(R.uniform(.13, .27), z1 - z); h = z1 - z if z1 - z - h < .10 else h; x = x0
        while x < x1 - .01:
            w = R.uniform(.22, .62); w = x1 - x if x1 - x - w < .16 else w; j = .009; s = g * R.uniform(.7, 1.25)
            q = (x + j, x + w - j, *((y - s, y + .03) if lado > 0 else (y - .03, y + s)))
            if eje == 'y': q = (q[2], q[3], q[0], q[1])
            caja(n, *q, z + j, z + h - j, R.choice((piedra, piedra2)), c, .018, 2); x += w
        z += h
mamposteria('pie', AX0 - .02, -5.35, AY0, 0, Z1 + .02, .07); mamposteria('pie', -5.35, -2.85, AY0, 0, .86, .07); mamposteria('pie', -5.35, -2.85, AY0, 2.50, Z1 + .02, .07); mamposteria('pie', -2.85, -2.25, AY0, 0, Z1 + .02, .07)
caja('alfeizar', -5.22, -2.98, -.12, .06, .90, .97, losa, 'muros', .006); caja('imposta', AX0 - .05, AX1 + .02, -.10, .02, Z1 + .03, Z1 + .10, losa, 'muros', .006)

# ===== Carpintería =====
ventana('v_cocina', 'x', -5.15, -3.05, .12, .98, 2.38, 2); ventana('v_dorm', 'x', -4.95, -2.75, .12, Z1 + .12, 5.42, 2); ventana('v_bano', 'x', -1.15, -.25, .12, 4.25, 5.30, 1)
ventana('v_salon', 'x', 1.25, 6.25, BY0 + .1, .10, 2.62, 4); ventana('v_lat', 'y', 5.4, 6.6, BX1 - .2, 1.0, 2.3, 2)
caja('puerta', -1.70, -.86, .14, .20, .11, 2.47, madera, 'carpinteria', .004)
for i in range(1, 8): caja('duela', -1.70, -.86, .132, .142, .11 + i * .295, .118 + i * .295, alu, 'carpinteria')
tubo('tirador', [(-.96, .07, .75), (-.96, .07, 1.75)], .014, oro, 'carpinteria'); caja('p_marco', -.86, -.80, .12, .2, .1, 2.5, alu, 'carpinteria'); caja('p_vidrio', -.80, -.60, .155, .163, .1, 2.5, vidrio, 'vidrio')
for a in (-1.75, -.60): caja('p_marco', a, a + .05, .12, .2, .1, 2.52, alu, 'carpinteria')
caja('p_marco', -1.75, -.55, .12, .2, 2.47, 2.52, alu, 'carpinteria')
# barandilla de vidrio del balcón
caja('balcon', -5.15, -2.55, -.62, .02, Z1 - .14, Z1 + .06, cal, 'muros', .01); caja('b_vidrio', -5.10, -2.60, -.585, -.57, Z1 + .06, Z1 + 1.02, vidrio, 'vidrio')
for a in (-5.10, -2.612): caja('b_vidrio', a, a + .012, -.57, 0, Z1 + .06, Z1 + 1.02, vidrio, 'vidrio')
caja('b_pasamano', -5.12, -2.58, -.60, -.555, Z1 + 1.02, Z1 + 1.045, alu, 'carpinteria')

# ===== Tejado de teja, a dos aguas =====
PEND = radians(21); EY0, EZ0 = -.55, Z2 + .02; CY = 3.8; LARGO = (CY - EY0) / cos(PEND)
def tej(x, s, h=0, lado=1):  # s: metros por el faldón desde el alero; h: altura sobre el faldón
    y = EY0 + s * cos(PEND) - h * sin(PEND); z = EZ0 + s * sin(PEND) + h * cos(PEND); return (x, y if lado > 0 else 2 * CY - y, z)
TX0, TX1 = AX0 - .45, AX1 + .45
for l in (1, -1):
    so = .62 if WEB and l < 0 else 0  # en la interactiva, el alero de atrás no asoma por el costado
    q = [tej(TX0, so, -.10, l), tej(TX1, so, -.10, l), tej(TX1, LARGO, -.10, l), tej(TX0, LARGO, -.10, l), tej(TX0, so, 0, l), tej(TX1, so, 0, l), tej(TX1, LARGO, 0, l), tej(TX0, LARGO, 0, l)]
    malla('faldon', q, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [3, 0, 4, 7]], cal, 'tejado')
    paso, fila = .215, .37; nf = int(LARGO / fila) + 1; nc = int((TX1 - TX0) / paso)
    V, F, mi = [], [], []; NS = 5 if WEB else 8
    for i in range(nc):
        cx = TX0 + paso * (i + .5)
        for j in range(2 if so else 0, nf):
            s0 = j * fila - .03; s1 = min(LARGO + .02, s0 + fila + .06); dx = R.uniform(-.004, .004); tono = R.choice((0, 0, 1, 1, 2)); k = len(V)
            for s, r_, h in ((s0, .098, .030), (s1, .080, .006)):
                for a in range(NS + 1):
                    t = pi * a / NS; V.append(tej(cx + dx + cos(t) * r_, s, h + sin(t) * r_ * .78, l))
                for a in range(NS + 1):
                    t = pi * a / NS; V.append(tej(cx + dx + cos(t) * (r_ - .013), s, h + sin(t) * (r_ - .013) * .78, l))
            n = NS + 1
            for a in range(NS):
                F.append([k + a, k + a + 1, k + 2 * n + a + 1, k + 2 * n + a]); mi.append(tono)
                if not WEB: F.append([k + a, k + n + a, k + n + a + 1, k + a + 1]); mi.append(tono)
    o = malla('tejas', V, F, teja_m[0], 'tejado', True); [o.data.materials.append(m) for m in teja_m[1:]]; o.data.polygons.foreach_set('material_index', mi)
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
for i in range(int((TX1 - TX0) / .36)):
    x = TX0 + .36 * i; y, z = CY, EZ0 + LARGO * sin(PEND) + .02
    V = [(x + s * .40, y + cos(pi * a / 8) * r, z + sin(pi * a / 8) * r * .8) for s, r in ((0, .145), (1, .125)) for a in range(9)]; malla('cumbrera', V, [[a, a + 1, a + 10, a + 9] for a in range(8)], R.choice(teja_m), 'tejado', True)
for x in (AX0, AX1 - E):  # hastiales
    malla('hastial', [(x, 0, Z2), (x, AY1, Z2), (x, CY, EZ0 + LARGO * sin(PEND) - .1), (x + E, 0, Z2), (x + E, AY1, Z2), (x + E, CY, EZ0 + LARGO * sin(PEND) - .1)], [[0, 2, 1], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]], cal, 'tejado')
tubo('canalon', [(TX0 - .02, EY0 - .07, EZ0 - .05), (TX1 + .02, EY0 - .07, EZ0 - .05)], .065, alu, 'tejado', 20); tubo('bajante', [(AX1 + .12, EY0 - .07, EZ0 - .1), (AX1 + .12, EY0 + .1, EZ0 - .35), (AX1 + .12, -.07, EZ0 - .6), (AX1 + .12, -.07, ZB + .5)], .04, alu, 'tejado')
caja('chimenea', -5.0, -4.3, 4.5, 5.2, 6.6, 8.05, cal, 'tejado'); caja('chimenea_t', -5.08, -4.22, 4.42, 5.28, 8.12, 8.18, losa, 'tejado')
for a in (-4.98, -4.40): caja('chimenea_p', a, a + .08, 4.5, 5.2, 8.05, 8.12, cal, 'tejado')

# ===== Placas: dos filas de cinco sobre raíles =====
PW, PL, PH = 1.10, 1.72, .15
def en_faldon(n, x0, x1, s0, s1, h0, h1, m, c):
    V = [tej(x, s, h) for h in (h0, h1) for x, s in ((x0, s0), (x1, s0), (x1, s1), (x0, s1))]
    return malla(n, V, [[3, 2, 1, 0], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], m, c)
PX0 = -5.62
for f in range(2):
    s0 = .42 + f * (PL + .025)
    for k in (.36, 1.36): en_faldon(f'rail_{f}', PX0 - .08, PX0 + 5 * (PW + .02) + .06, s0 + k - .02, s0 + k + .02, PH - .045, PH, linea_p, 'soportes')
    for x in range(6):
        for k in (.36, 1.36): en_faldon(f'gancho_{f}', PX0 + .1 + x * 1.08 - .02, PX0 + .1 + x * 1.08 + .02, s0 + k - .05, s0 + k + .05, .0, PH - .045, acero, 'soportes')
    for i in range(5):
        x = PX0 + i * (PW + .02); c = 'placas'; n = f'placa_{f}{i}'
        en_faldon(n, x, x + PW, s0, s0 + PL, PH, PH + .035, marco_p, c); en_faldon(n + 'c', x + .012, x + PW - .012, s0 + .012, s0 + PL - .012, PH + .035, PH + .037, celula, c)
        for a in range(1, 6): en_faldon(n + 'l', x + a * PW / 6 - .0016, x + a * PW / 6 + .0016, s0 + .02, s0 + PL - .02, PH + .0372, PH + .0376, linea_p, c)
        for a in range(1, 18): en_faldon(n + 'l', x + .02, x + PW - .02, s0 + a * PL / 18 - (.006 if a == 9 else .0010), s0 + a * PL / 18 + (.006 if a == 9 else .0010), PH + .0372, PH + .0376, linea_p, c)

# ===== Porche: vigas de madera y cañizo =====
PY = -1.9
for x in (.95, 6.55): caja('pilar', x - .09, x + .09, PY, PY + .18, .06, 2.62, madera, 'porche', .008)
caja('viga_p', .7, 6.85, PY - .02, PY + .20, 2.62, 2.86, madera, 'porche', .008); caja('viga_m', .7, 6.85, BY0 - .14, BY0, 2.62, 2.86, madera, 'porche', .008)
for i in range(10): x = .82 + i * .655; caja('viga', x - .045, x + .045, PY - .30, BY0, 2.86, 3.02, madera, 'porche', .006)
for i in range(52): y = PY - .22 + i * .067; tubo('cana', [(.62, y, 3.035 + R.uniform(-.004, .004)), (6.92, y, 3.035 + R.uniform(-.004, .004))], (.021 if WEB else .016) + R.uniform(-.004, .003), R.choice((roble, madera)), 'porche', 6)
caja('porche_suelo', .6, 7.0, PY - .35, BY0, -.1, .06, losa, 'exterior')

# ===== Piscina, caminos y jardín =====
QX0, QX1, QY0, QY1 = 1.4, 8.2, -6.6, -3.9
for n, q in dict(a=(QX0 - .4, QX1 + .4, QY0 - .4, QY0), b=(QX0 - .4, QX1 + .4, QY1, QY1 + .4), c=(QX0 - .4, QX0, QY0, QY1), d=(QX1, QX1 + .4, QY0, QY1)).items(): caja('borde_' + n, *q, -.10, .045, losa, 'exterior', .012)
for n, q in dict(f=(QX0, QX1, QY0, QY1, -1.45, -1.40), a=(QX0 - .05, QX0, QY0, QY1, -1.45, 0), b=(QX1, QX1 + .05, QY0, QY1, -1.45, 0), c=(QX0, QX1, QY0 - .05, QY0, -1.45, 0), d=(QX0, QX1, QY1, QY1 + .05, -1.45, 0)).items(): caja('vaso_' + n, *q, vaso, 'exterior')
malla('agua', [(QX0, QY0, -.06), (QX1, QY0, -.06), (QX1, QY1, -.06), (QX0, QY1, -.06)], [[0, 1, 2, 3]], agua, 'exterior')
G = 16 if WEB else 60; muro_suelo = [(-G, QX0, -G, G), (QX1, G, -G, G), (QX0, QX1, -G, QY0), (QX0, QX1, QY1, G)]
for q in muro_suelo: caja('grava', *q, -.5, 0, grava, 'suelo_ext')
for i in range(7): y = -1.05 - i * .95; dx = R.uniform(-.06, .06); caja('losa_camino', -2.05 + dx, -.55 + dx, y - .74, y, -.03, .035, losa, 'exterior', .012)
caja('losa_puerta', -2.3, -.1, -.95, .0, -.03, .06, losa, 'exterior', .012)

TARJ = dict(olivo_h=(16, .25, 0), cipres=(9, .34, 1), lav_t=(20, .30, 2))  # cada cuántas hojas va una tarjeta, su medio lado y su dibujo


def tarjetas(n, puntos, m, c):
    cada, l, dib = TARJ[n]; V, F, uv = [], [], []
    for i, (p, d) in enumerate(puntos[::cada]):
        k = len(V); p = Vector(p); g = R.uniform(.8, 1.2) * l
        if dib == 2:
            a = R.uniform(0, pi); u = Vector((cos(a), sin(a), 0)) * g; w = Vector((R.gauss(0, .10), R.gauss(0, .10), 1)) * g; p = p + w * .92
        else:
            u = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, .7))).normalized(); w = u.cross(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized() * g; u = u * g
            if dib == 1: w = (Vector((R.gauss(0, .16), R.gauss(0, .16), 1))).normalized() * g * 1.3; u = w.cross(Vector((cos(i * 2.4), sin(i * 2.4), 0))).normalized() * g * .8
        V += [p - u - w, p + u - w, p + u + w, p - u + w]; F.append([k, k + 1, k + 2, k + 3]); uv += [(0, 0), (1, 0), (1, 1), (0, 1)]
    o = malla(n, V, F, m, c); la = o.data.uv_layers.new(name='hoja')
    for i, t in enumerate(uv): la.data[i].uv = ((t[0] + dib) / 3, t[1])
    return o


def hojas(n, puntos, l, a, m, c):
    if WEB and n == 'lav_f': return
    if WEB and n in TARJ: return tarjetas(n, puntos, m, c)
    V, F = [], []
    for p, d in puntos:
        d = Vector(d).normalized(); s = d.cross(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized(); p = Vector(p); k = len(V); L = l * R.uniform(.7, 1.25)
        V += [p, p + d * L * .5 + s * a, p + d * L, p + d * L * .5 - s * a]; F.append([k, k + 1, k + 2, k + 3])
    return malla(n, V, F, m, c)

def olivo(x, y, e=1.0, copa=2600, sem=1):
    r = random.Random(sem); P = []
    def rama(p, d, l, g, niv):
        pts = [p]; q = p.copy(); dd = d.copy()
        for i in range(5):
            dd = (dd + Vector((r.gauss(0, .20), r.gauss(0, .20), r.gauss(.03, .12)))).normalized(); q = q + dd * l / 5; pts.append(q.copy())
        tubo('rama', pts, g, corteza, 'vegetacion', 10 if niv < 2 else 6, g * .6)
        if niv >= 2:
            for t in pts[1:]: P.append((t, dd))
        if niv < 4:
            for i in range(3 if niv else 4):
                a = r.uniform(0, 2 * pi); ap = r.uniform(.45, .95); u = dd.orthogonal().normalized(); w = dd.cross(u); rama(pts[-1 - (i % 3 == 2)], (dd * cos(ap) + (u * cos(a) + w * sin(a)) * sin(ap) + Vector((0, 0, .12))).normalized(), l * r.uniform(.58, .78), g * .55, niv + 1)
    rama(Vector((x, y, -.05)), Vector((.12, .05, 1)), 1.25 * e, .17 * e, 0)
    pt = []
    for i in range(copa):
        t, d = r.choice(P); o = Vector((r.gauss(0, .14), r.gauss(0, .14), r.gauss(0, .11))) * e; pt.append((t + o, d * .5 + Vector((r.gauss(0, .6), r.gauss(0, .6), r.gauss(-.05, .5)))))
    hojas('olivo_h', pt[:copa * 2 // 3], .085 * e, .011 * e, hoja, 'vegetacion'); hojas('olivo_h', pt[copa * 2 // 3:], .085 * e, .011 * e, hoja2, 'vegetacion')
olivo(-4.3, -4.4, 1.12, 15000, 5); olivo(10.6, .4, 1.25, 12000, 9)

def cipres_(x, y, h, r):
    p = []
    for i in range(int(5200 * h / 7)):
        t = R.random() ** .85; a = R.uniform(0, 2 * pi); rr = r * (math.sin(min(1, t * 3.2) * pi / 2)) * (1 - t) ** .62 * R.uniform(.62, 1.05); p.append(((x + cos(a) * rr, y + sin(a) * rr, .15 + t * h), (cos(a) * .4, sin(a) * .4, 1)))
    hojas('cipres', p, .26, .035, cipres, 'vegetacion'); tubo('cipres_n', [(x, y, 0), (x, y, h * .5), (x, y, h * .93)], r * .55, cipres, 'vegetacion', 12, .02)
for q in ((-8.1, 2.2, 7.6, .62), (-9.4, 3.4, 8.6, .66), (-7.6, 5.6, 7.0, .58)): cipres_(*q)

def lavandas(x0, x1, y0, y1, n):
    a, b = [], []
    for i in range(n):
        x, y, s = R.uniform(x0, x1), R.uniform(y0, y1), R.uniform(.75, 1.2)
        for j in range(120):
            t = R.uniform(0, 2 * pi); in_ = R.uniform(.05, .75); d = Vector((cos(t) * in_, sin(t) * in_, 1)).normalized(); o = Vector((x + cos(t) * .06, y + sin(t) * .06, 0)); b.append((o, d)); L = R.uniform(.30, .44) * s
            for k in range(5): a.append((o + d * (L + k * .018), d + Vector((R.gauss(0, .5), R.gauss(0, .5), 0))))
    hojas('lav_t', b, .40, .0035, verde, 'vegetacion'); hojas('lav_f', a, .032, .010, lavanda, 'vegetacion')
lavandas(-5.9, -2.5, -1.15, -.35, 20); lavandas(7.4, 8.4, -2.6, 1.0, 14); lavandas(-3.3, -2.4, -7.2, -2.0, 18); lavandas(-.2, .5, -6.4, -2.6, 14)
def maceta(x, y, r, h):
    cil('maceta', x, y, .05, h, r * .72, barro, 'exterior', 40, r); disco('maceta_b', (x, y, h), (0, 0, 1), r * .82, r * 1.08, .05, barro, 'exterior')
    p = []
    for i in range(46):
        t = i * 2.4; el = .25 + 1.15 * (i / 46); p.append(((x, y, h - .02), (cos(t) * cos(el), sin(t) * cos(el), sin(el))))
    hojas('agave', p, .62, .035, hoja2, 'vegetacion')
maceta(-2.35, -.55, .24, .52); maceta(7.0, -2.1, .28, .60); None if WEB else maceta(.25, -.6, .22, .45)
# mesa y sillas del porche
caja('mesa', 2.2, 4.3, -.95, .0, .74, .785, roble, 'porche', .006)
for x in (2.35, 4.1):
    for y in (-.85, -.12): caja('mesa_p', x, x + .05, y, y + .05, .06, .74, alu, 'porche')
for x, y, s in ((2.7, -1.35, 1), (3.7, -1.35, 1), (2.7, .35, -1), (3.7, .35, -1)):
    caja('silla', x - .23, x + .23, y - .22, y + .22, .48, .52, tela2, 'porche', .015); caja('silla_r', x - .23, x + .23, *((y - .24, y - .20) if s > 0 else (y + .20, y + .24)), .55, .88, tela2, 'porche', .015)
    for a in (-.21, .19):
        for b in (-.20, .18): caja('silla_p', x + a, x + a + .02, y + b, y + b + .02, .06, .48, alu, 'porche')

# ===== Interiores =====
c = 'cocina'
for i in range(5): caja('mod', -5.65 + i * .64, -5.65 + i * .64 + .63, 3.80, 4.38, .18, .98, mueble, c, .004)
caja('enc', -5.68, -2.45, 3.76, 4.40, .98, 1.02, encimera, c, .004); caja('panel', -5.68, -2.45, 4.375, 4.395, 1.02, 1.62, azulejo, c)
for i in range(4 if WEB else 5): caja('alto', -5.65 + i * .64, -5.65 + i * .64 + .63, 4.02, 4.38, 1.62, 2.40, roble, c, .004)
caja('isla', -5.0, -3.0, 1.75, 2.55, .12, .98, mueble, c, .005); caja('isla_e', -5.1, -2.9, 1.65, 2.65, .98, 1.02, encimera, c, .004)
tubo('grifo_c', [(-4.4, 4.2, 1.02), (-4.4, 4.2, 1.32), (-4.4, 4.13, 1.38), (-4.4, 4.02, 1.36), (-4.4, 3.98, 1.28)], .014, acero, c)
for x in (-4.6, -4.0, -3.4): cil('colg_c', x, 2.15, 1.85, 2.02, .11, oro, c, 32, .05); tubo('colg_h', [(x, 2.15, 2.02), (x, 2.15, 2.77)], .004, alu, c, 6); cil('luz_cocina', x, 2.15, 1.845, 1.855, .09, bombilla, c, 24)
for x in (-4.6, -3.4): cil('taburete', x, 1.35, .70, .74, .17, roble, c, 28); tubo('tab_p', [(x, 1.35, .11), (x, 1.35, .7)], .018, alu, c)
c = 'recibidor'
if not WEB: caja('cuadro_caja', -2.29, -2.24, 1.55, 2.05, 1.45, 2.05, blanco, 'electrico', .006); caja('cuadro_puerta', -2.245, -2.225, 1.57, 2.03, 1.47, 2.03, blanco, 'electrico', .004)
caja('consola', -2.28, -1.98, 2.35, 3.4, .75, .80, roble, c, .004); caja('banco', .05, .30, 1.2, 2.0, .1, .5, roble, c, .01); caja('alfombra_r', -1.9, -.5, .9, 2.9, .115, .125, tela2, c)
cil('luz_recibidor', -1.0, 2.2, 2.60, 2.61, .17, bombilla, c, 40); cil('plafon', -1.0, 2.2, 2.61, 2.77, .19, oro, c, 40)
c = 'salon'
caja('sofa', 2.6, 5.2, 3.85, 4.75, .20, .50, tela, c, .08); caja('sofa_r', 2.6, 5.2, 4.55, 4.85, .35, .92, tela, c, .09)
for x in (2.45, 5.1): caja('sofa_b', x, x + .22, 3.85, 4.85, .20, .68, tela, c, .08)
for i in range(3): caja('cojin', 2.72 + i * .83, 3.52 + i * .83, 3.88, 4.55, .48, .62, tela, c, .06)
caja('cojin2', 2.85, 3.30, 4.30, 4.52, .62, 1.02, cuadro_arte, c, .07); caja('alfombra', 2.1, 5.7, 2.35, 4.4, .115, .13, lino, c); cil('mesita', 3.9, 3.05, .36, .40, .46, roble, c, 48); cil('mesita_p', 3.9, 3.05, .12, .36, .07, alu, c)
caja('arte', 3.2, 4.8, 5.565, 5.60, 1.30, 2.30, cuadro_arte, c, .003); caja('arte_m', 3.17, 4.83, 5.575, 5.605, 1.27, 2.33, alu, c)
caja('estante', 5.9, 6.68, 4.9, 5.55, .11, 2.2, roble, c, .004)
for i in range(4): caja('balda', 5.86, 5.90, 4.93, 5.52, .3 + i * .48, .70 + i * .48, tela2, c)
tubo('pie_l', [(1.75, 4.6, .12), (1.75, 4.6, 1.55)], .012, alu, c); cil('pie_b', 1.75, 4.6, .115, .14, .16, alu, c); cil('luz_salon', 1.75, 4.6, 1.45, 1.75, .19, bombilla, c, 40, .15)
for i in range(3): cil('colg_s', 3.1 + i * .8, 2.7, 2.18, 2.20, .13, bombilla, c, 32); cil('colg_s2', 3.1 + i * .8, 2.7, 2.20, 2.34, .14, oro, c, 32, .04); tubo('colg_s3', [(3.1 + i * .8, 2.7, 2.34), (3.1 + i * .8, 2.7, 2.95)], .004, alu, c, 6)
caja('split', 5.0 - 3.85, 5.0 - 2.95, 5.38, 5.595, 2.38, 2.67, blanco, 'clima', .04, 5); caja('split_b', 1.2, 2.0, 5.375, 5.40, 2.395, 2.42, rejilla, 'clima')
def visillo(n, x0, x1, y, z0, z1, c):
    e = 2.5 if WEB else 1; k = int((x1 - x0) / .018 / e); V = [(x0 + i * .018 * e, y + .045 * sin(i * e * .62) + .012 * sin(i * e * 1.7), z) for z in (z0, z1) for i in range(k + 1)]; malla(n, V, [[i, i + 1, k + 2 + i, k + 1 + i] for i in range(k)], cortina, c, True)
visillo('visillo', 1.05, 1.75, 1.75, .13, 2.80, c); visillo('visillo', 5.85, 6.55, 1.75, .13, 2.80, c)
c = 'dormitorio'
caja('cama', -4.9, -3.1, 2.2, 4.2, Z1 + .15, Z1 + .42, roble, c, .02); caja('colchon', -4.85, -3.15, 2.18, 4.15, Z1 + .38, Z1 + .62, lino, c, .07); caja('colcha', -4.90, -3.10, 2.14, 3.4, Z1 + .36, Z1 + .66, tela, c, .06)
for x in (-4.7, -3.95): caja('almohada', x, x + .66, 3.65, 4.1, Z1 + .62, Z1 + .80, lino, c, .07)
caja('cabecero', -5.3, -2.7, 4.32, 4.39, Z1 + .02, Z1 + 1.25, madera, c, .01)
for x in (-5.28, -2.98): caja('mesilla', x, x + .32, 3.95, 4.32, Z1 + .3, Z1 + .5, roble, c, .01); cil('luz_dormitorio', x + .16, 4.12, Z1 + .62, Z1 + .84, .12, bombilla, c, 32, .09); cil('lampara_p', x + .16, 4.12, Z1 + .5, Z1 + .62, .03, oro, c)
visillo('visillo', -5.35, -4.75, .5, Z1 + .03, 5.62, c); visillo('visillo', -2.95, -2.30, .5, Z1 + .03, 5.62, c)
c = 'bano'
caja('alicatado', AX0 + E + 4.06, AX1 - E, 4.375, 4.395, Z1, Z2 - .2, azulejo, c); caja('lavabo_m', -1.45, -.15, 3.88, 4.37, Z1 + .45, Z1 + .85, roble, c, .008); caja('lavabo', -1.48, -.12, 3.85, 4.38, Z1 + .85, Z1 + .93, blanco, c, .02)
disco('espejo', (-.8, 4.37, Z1 + 1.65), (0, -1, 0), 0, .40, .012, espejo, c); disco('espejo_m', (-.8, 4.372, Z1 + 1.65), (0, -1, 0), .40, .415, .018, oro, c)
tubo('grifo_b', [(-.8, 4.32, Z1 + 1.12), (-.8, 4.15, Z1 + 1.12), (-.8, 4.13, Z1 + 1.09)], .012, oro, c)
for x in (-1.36, -.24): cil('luz_bano', x, 4.28, Z1 + 1.45, Z1 + 1.80, .035, bombilla, c)

# lo que se ve desde fuera por las ventanas: la pared izquierda de la cocina y del dormitorio, y el tabique del baño
c = 'cocina'; X = AX0 + E + .012
caja('colm', X, X + .60, 1.9, 2.55, .12, 2.35, mueble, c, .004); caja('horno', X + .60, X + .612, 1.95, 2.50, 1.25, 1.80, rejilla, c, .004); caja('bajo_i', X, X + .60, .45, 1.9, .16, .98, mueble, c, .004); caja('enc_i', X, X + .64, .43, 1.9, .98, 1.02, encimera, c, .004)
caja('pan_i', X, X + .012, .43, 1.9, 1.02, 1.60, azulejo, c); caja('balda_i', X, X + .26, .5, 1.85, 1.60, 1.635, roble, c, .004); caja('balda_i', X, X + .26, .5, 1.85, 1.98, 2.015, roble, c, .004); caja('luz_cocina', X + .20, X + .23, .55, 1.8, 1.592, 1.599, bombilla, c)
for i in range(9): h = R.uniform(.10, .24); cil('bote', X + .13, .62 + i * .14, 1.636 + (.38 if i % 2 else 0), 1.636 + (.38 if i % 2 else 0) + h, R.uniform(.035, .055), R.choice((barro, blanco, oro, tela2, hoja2)), c, 20)
c = 'dormitorio'
caja('arte_d', X, X + .03, 1.3, 2.3, Z1 + 1.0, Z1 + 2.2, cuadro_arte, c, .003); caja('comoda', X, X + .45, 1.0, 2.6, Z1 + .02, Z1 + .80, roble, c, .006); cil('luz_dormitorio', X + .22, 1.15, Z1 + 1.0, Z1 + 1.26, .13, bombilla, c, 32, .09); cil('lampara_p', X + .22, 1.15, Z1 + .8, Z1 + 1.0, .03, oro, c)
c = 'bano'; XB = -1.655
caja('ali_i', XB, XB + .012, AY0 + E + .02, 4.38, Z1, Z2 - .2, azulejo, c); disco('espejo_i', (XB + .014, 1.05, Z1 + 1.72), (1, 0, 0), 0, .36, .012, espejo, c); disco('espejo_im', (XB + .014, 1.05, Z1 + 1.72), (1, 0, 0), .36, .378, .02, oro, c)
for y in (.52, 1.58): cil('luz_bano', XB + .07, y, Z1 + 1.52, Z1 + 1.92, .035, bombilla, c)
# aplique junto a la unidad exterior
caja('aplique', BX1 - .07, BX1 + .09, 2.30, 2.40, 1.93, 2.17, alu, 'apliques', .004)
for z in (1.927, 2.171): caja('luz_porche', BX1 + .01, BX1 + .075, 2.315, 2.385, z, z + .003, bombilla, 'apliques')

# ===== Clima: unidad exterior en la fachada lateral =====
ux, uy, uz = BX1 + .06, 3.0, 1.15; c = 'clima'
caja('ud', ux, ux + .34, uy, uy + .86, uz, uz + .64, blanco, c, .025); disco('ud_aro', (ux + .335, uy + .34, uz + .32), (1, 0, 0), .245, .275, .02, blanco, c); disco('ud_f', (ux + .325, uy + .34, uz + .32), (1, 0, 0), 0, .25, .012, rejilla, c)
for i in range(5 if WEB else 9): disco('ud_r', (ux + .348, uy + .34, uz + .32), (1, 0, 0), .03 + i * (.05 if WEB else .027), .034 + i * (.05 if WEB else .027), .005, blanco, c, 56)
for a in range(4):
    d = (cos(a * pi / 4) * .24, sin(a * pi / 4) * .24); tubo('ud_x', [(ux + .352, uy + .34 - d[0], uz + .32 - d[1]), (ux + .352, uy + .34 + d[0], uz + .32 + d[1])], .003, blanco, c, 6)
for a in range(5):
    t = a * 2 * pi / 5; V = [(ux + .30, uy + .34 + cos(t + s) * r, uz + .32 + sin(t + s) * r) for r, s in ((.05, 0), (.05, .6), (.225, .85), (.235, .15))]; malla('aspa', V, [[0, 1, 2, 3]], alu, c)
for y in (.1, .72): caja('ud_s', BX1, ux + .32, uy + y, uy + y + .04, uz - .05, uz - .01, acero, c)
caja('canaleta', BX1, BX1 + .06, uy + .90, uy + .97, uz + .1, ZB - .1, blanco, c, .006)

# ===== Apliques y balizas =====
c = 'apliques'
for n, x, y, z in (('puerta', -2.02, -.07, 1.95), ('porche', .98, BY0 - .07, 2.05), ('porche', 6.52, BY0 - .07, 2.05)): caja('aplique', x - .05, x + .05, y - .02, y + .07, z - .12, z + .12, alu, c, .004); caja('luz_' + n, x - .035, x + .035, y - .012, y + .05, z - .124, z - .121, bombilla, c); caja('luz_' + n, x - .035, x + .035, y - .012, y + .05, z + .121, z + .124, bombilla, c)
for x, y in ((-2.5, -2.4), (-2.5, -4.6), (-.15, -3.4), (-.15, -5.6)): cil('baliza', x, y, 0, .42, .035, alu, c, 20); cil('luz_jardin', x, y, .37, .405, .0355, bombilla, c, 20)

if WEB: exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'extras_web.py')).read())

# cada bombilla, su material: así se enciende cada habitación por separado
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name.startswith('luz_'):
        n = o.name.split('.')[0]; m = bpy.data.materials.get(n) or bombilla.copy(); m.name = n; o.data.materials.clear(); o.data.materials.append(m)
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1])
print('casa:', len(bpy.data.objects), 'objetos,', sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), 'caras')
