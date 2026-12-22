# Utilidades de modelado para el despiece del split (Blender, módulo bpy).
# Medidas en milímetros: x = ancho (derecha +), d = distancia a la pared (hacia el frente +), h = alto.
import bpy, bmesh
from math import sin, cos, pi, radians, hypot
from mathutils import Vector, Matrix

import os
MM = 0.001 * float(os.environ.get("ESCALA_MODELO", 1))   # los modelos pequeños se agrandan para que la luz y la cámara sean las mismas
piezas = {}                       # nombre -> colección de Blender


def V(x, d, h):
    return Vector((x * MM, -d * MM, h * MM))


def coleccion(nombre):
    c = bpy.data.collections.new(nombre)
    bpy.context.scene.collection.children.link(c)
    piezas[nombre] = c
    return c


# ---------- Curvas 2D (d, h) ----------
def bez2(a, b, c, n):
    return [tuple((1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k] for k in (0, 1)) for t in (i / n for i in range(1, n + 1))]


def bez3(a, b, c, e, n):
    out = []
    for i in range(1, n + 1):
        t = i / n; s = 1 - t
        out.append(tuple(s ** 3 * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t ** 3 * e[k] for k in (0, 1)))
    return out


def desplazar(pts, k, cerrado=True):
    """Desplaza un contorno k mm hacia fuera (contorno en sentido horario visto con d a la derecha y h arriba)."""
    n = len(pts); out = []
    for i in range(n):
        a = pts[i - 1] if (cerrado or i > 0) else pts[i]
        b = pts[(i + 1) % n] if (cerrado or i < n - 1) else pts[i]
        p = pts[i]
        t1 = (p[0] - a[0], p[1] - a[1]); t2 = (b[0] - p[0], b[1] - p[1])
        l1 = hypot(*t1); l2 = hypot(*t2)
        n1 = (-t1[1] / l1, t1[0] / l1) if l1 > 1e-9 else None
        n2 = (-t2[1] / l2, t2[0] / l2) if l2 > 1e-9 else None
        n1 = n1 or n2; n2 = n2 or n1
        m = (n1[0] + n2[0], n1[1] + n2[1]); lm = hypot(*m) or 1
        m = (m[0] / lm, m[1] / lm)
        c = max(0.35, m[0] * n1[0] + m[1] * n1[1])   # inglete, con tope en las esquinas muy cerradas
        out.append((p[0] + m[0] * k / c, p[1] + m[1] * k / c))
    return out


def banda(pts, fuera, dentro):
    """Contorno cerrado de una lámina que sigue una línea abierta: de +fuera a -dentro (mm)."""
    return desplazar(pts, fuera, False) + desplazar(pts, -dentro, False)[::-1]


def remuestrear(pts, paso):
    """Puntos cada «paso» mm a lo largo de una línea abierta."""
    L = [0]
    for a, b in zip(pts, pts[1:]):
        L.append(L[-1] + hypot(b[0] - a[0], b[1] - a[1]))
    n = max(2, round(L[-1] / paso)); out = []; j = 0
    for i in range(n + 1):
        s = L[-1] * i / n
        while j < len(L) - 2 and L[j + 1] < s:
            j += 1
        k = (s - L[j]) / ((L[j + 1] - L[j]) or 1)
        out.append(tuple(pts[j][q] + (pts[j + 1][q] - pts[j][q]) * k for q in (0, 1)))
    return out


def largo(pts):
    return sum(hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))


# ---------- Mallas ----------
def objeto(nombre, verts, caras, mat, col, suave=True, ang=32, recalcular=True):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([tuple(v) for v in verts], [], caras)
    if recalcular:
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me); bm.free()
    me.update()
    ob = bpy.data.objects.new(nombre, me)
    col.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if suave:
        me.shade_smooth(); me.set_sharp_from_angle(angle=radians(ang))
    return ob


def solido(nombre, perfil, x0, x1, mat, col, r=0, n=8, **k):
    """Extruye un contorno (d, h) de x0 a x1, con los cantos laterales redondeados con radio r."""
    if r > 0:
        an = [(x0 + r * (1 - cos(j / n * pi / 2)), desplazar(perfil, -r * (1 - sin(j / n * pi / 2)))) for j in range(n + 1)]
        an += [(x1 - r * (1 - cos(j / n * pi / 2)), desplazar(perfil, -r * (1 - sin(j / n * pi / 2)))) for j in range(n, -1, -1)]
    else:
        an = [(x0, perfil), (x1, perfil)]
    m = len(perfil); verts = []; caras = []
    for x, pf in an:
        verts += [V(x, d, h) for d, h in pf]
    for a in range(len(an) - 1):
        for i in range(m):
            j = (i + 1) % m
            caras.append((a * m + i, a * m + j, (a + 1) * m + j, (a + 1) * m + i))
    caras.append(tuple(range(m - 1, -1, -1)))
    caras.append(tuple((len(an) - 1) * m + i for i in range(m)))
    return objeto(nombre, verts, caras, mat, col, **k)


def placa_xh(nombre, contorno, d0, d1, mat, col, **k):
    """Placa paralela a la pared: contorno (x, h) entre d0 y d1."""
    m = len(contorno)
    verts = [V(x, d0, h) for x, h in contorno] + [V(x, d1, h) for x, h in contorno]
    caras = [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)]
    return objeto(nombre, verts, caras, mat, col, **k)


def rrect(x0, x1, y0, y1, r, n=6):
    pts = []
    for cx, cy, a0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        for i in range(n + 1):
            a = radians(a0 + 90 * i / n)
            pts.append((cx + r * cos(a), cy + r * sin(a)))
    return pts


def caja(nombre, x0, x1, d0, d1, h0, h1, mat, col, bis=0.4, seg=2, **k):
    v = [V(x, d, h) for x in (x0, x1) for d in (d0, d1) for h in (h0, h1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    ob = objeto(nombre, v, f, mat, col, **k)
    if bis:
        bisel(ob, bis, seg)
    return ob


def torno_x(nombre, perfil, centro, mat, col, n=72, **k):
    """Pieza de revolución con eje en x: perfil [(x, r)], centro (d, h)."""
    verts = []; caras = []; m = len(perfil)
    for x, r in perfil:
        for i in range(n):
            a = 2 * pi * i / n
            verts.append(V(x, centro[0] + r * cos(a), centro[1] + r * sin(a)))
    for j in range(m - 1):
        for i in range(n):
            q = (i + 1) % n
            caras.append((j * n + i, j * n + q, (j + 1) * n + q, (j + 1) * n + i))
    if perfil[0][1] > 0.01:
        caras.append(tuple(range(n - 1, -1, -1)))
    if perfil[-1][1] > 0.01:
        caras.append(tuple((m - 1) * n + i for i in range(n)))
    return objeto(nombre, verts, caras, mat, col, **k)


def cilindro(nombre, base, eje, r, alto, mat, col, n=40, bis=0.3, seg=2, r2=None):
    """Cilindro (o cono) desde «base» (Vector en metros) en la dirección «eje», medidas en mm."""
    eje = Vector(eje).normalized(); q = Vector((0, 0, 1)).rotation_difference(eje).to_matrix()
    r2 = r if r2 is None else r2
    verts = [base + q @ Vector((r * MM * cos(2 * pi * i / n), r * MM * sin(2 * pi * i / n), 0)) for i in range(n)]
    verts += [base + q @ Vector((r2 * MM * cos(2 * pi * i / n), r2 * MM * sin(2 * pi * i / n), alto * MM)) for i in range(n)]
    caras = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    ob = objeto(nombre, verts, caras, mat, col)
    if bis:
        bisel(ob, bis, seg)
    return ob


def barrido(nombre, camino, radio, mat, col, n=16, tapas=True, **k):
    """Tubo de radio fijo (mm) o variable (función de 0..1) a lo largo de una lista de puntos en metros."""
    camino = [Vector(p) for p in camino]; N = len(camino)
    tg = [(camino[min(i + 1, N - 1)] - camino[max(i - 1, 0)]).normalized() for i in range(N)]
    u = tg[0].orthogonal().normalized(); verts = []; caras = []
    for i in range(N):
        if i:
            u = (tg[i - 1].rotation_difference(tg[i]) @ u); u = (u - tg[i] * u.dot(tg[i])).normalized()
        w = tg[i].cross(u); r = (radio(i / (N - 1)) if callable(radio) else radio) * MM
        verts += [camino[i] + (u * cos(2 * pi * j / n) + w * sin(2 * pi * j / n)) * r for j in range(n)]
    for i in range(N - 1):
        for j in range(n):
            q = (j + 1) % n
            caras.append((i * n + j, i * n + q, (i + 1) * n + q, (i + 1) * n + j))
    if tapas:
        caras.append(tuple(range(n - 1, -1, -1))); caras.append(tuple((N - 1) * n + j for j in range(n)))
    return objeto(nombre, verts, caras, mat, col, **k)


def suavizar(puntos, n=12):
    """Curva Catmull-Rom por una lista de Vectores."""
    P = [puntos[0]] + list(puntos) + [puntos[-1]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, e = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n):
            t = j / n
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3))
    out.append(P[-2].copy())
    return out


# ---------- Modificadores ----------
def bisel(ob, w, seg=3, ang=35):
    m = ob.modifiers.new('bisel', 'BEVEL')
    m.width = w * MM; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = radians(ang)
    m.harden_normals = True
    return ob


def aplicar(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    ob.modifiers.clear(); viejo = ob.data; ob.data = me
    bpy.data.meshes.remove(viejo)
    return ob


def restar(ob, cortadores, ang=32):
    for c in cortadores:
        m = ob.modifiers.new('corte', 'BOOLEAN')
        m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; m.object = c; m.material_mode = 'TRANSFER'
    aplicar(ob)
    for c in cortadores:
        bpy.data.objects.remove(c, do_unlink=True)
    ob.data.shade_smooth(); ob.data.set_sharp_from_angle(angle=radians(ang))
    return ob


def unir_cajas(nombre, cajas, col, mat=None):
    """Muchas cajas sueltas en una sola malla (para cortar rejillas de una vez): [(x0,x1,d0,d1,h0,h1), ...]"""
    verts = []; caras = []
    for x0, x1, d0, d1, h0, h1 in cajas:
        b = len(verts)
        verts += [V(x, d, h) for x in (x0, x1) for d in (d0, d1) for h in (h0, h1)]
        caras += [tuple(b + i for i in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    return objeto(nombre, verts, caras, mat, col, suave=False)


# ---------- Materiales ----------
def _entrada(b, nombre, valor):
    if nombre in b.inputs:
        b.inputs[nombre].default_value = valor


def material(nombre, color=(0.8, 0.8, 0.8), rug=0.4, metal=0.0, capa=0.0, capa_rug=0.1, sss=0.0, espec=0.5, canto=0.0,
             grano=0.0, escala=900, emision=None, fuerza=0.0, aniso=0.0, trans=0.0, ior=1.5):
    """Principled BSDF. «canto» redondea las aristas al sombrear (mm); «grano» es la textura fina del plástico."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    c = (*color, 1)
    _entrada(b, 'Base Color', c); _entrada(b, 'Roughness', rug); _entrada(b, 'Metallic', metal)
    _entrada(b, 'Coat Weight', capa); _entrada(b, 'Coat Roughness', capa_rug)
    _entrada(b, 'Specular IOR Level', espec); _entrada(b, 'IOR', ior)
    _entrada(b, 'Anisotropic', aniso); _entrada(b, 'Transmission Weight', trans)
    if sss:
        _entrada(b, 'Subsurface Weight', sss); _entrada(b, 'Subsurface Radius', (1.0, 0.85, 0.7)); _entrada(b, 'Subsurface Scale', 0.0025)
    if emision:
        _entrada(b, 'Emission Color', (*emision, 1)); _entrada(b, 'Emission Strength', fuerza)
    normal = None
    if canto:
        be = nt.nodes.new('ShaderNodeBevel'); be.samples = 6; be.inputs['Radius'].default_value = canto * MM
        normal = be.outputs['Normal']
    if grano:
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = escala; no.inputs['Detail'].default_value = 3
        nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = grano; bu.inputs['Distance'].default_value = 0.0002
        nt.links.new(no.outputs[0], bu.inputs['Height'])
        if normal:
            nt.links.new(normal, bu.inputs['Normal'])
        normal = bu.outputs['Normal']
    if normal:
        nt.links.new(normal, b.inputs['Normal'])
    return m


def loft(nombre, anillos, mat, col, tapa0=False, tapa1=False, **k):
    """Une contornos (x, h) del mismo número de puntos puestos a distintas profundidades: [(contorno, d), …]."""
    m = len(anillos[0][0]); verts = [V(x, d, h) for c, d in anillos for x, h in c]
    caras = [(a * m + i, a * m + (i + 1) % m, (a + 1) * m + (i + 1) % m, (a + 1) * m + i) for a in range(len(anillos) - 1) for i in range(m)]
    if tapa0: caras.append(tuple(range(m)))
    if tapa1: caras.append(tuple((len(anillos) - 1) * m + i for i in range(m)))
    return objeto(nombre, verts, caras, mat, col, **k)


def torno(nombre, perfil, base, eje, mat, col, n=72, **k):
    """Revolución alrededor de un eje cualquiera: perfil [(alto, radio)…] en mm desde «base» (Vector)."""
    q = Vector((0, 0, 1)).rotation_difference(Vector(eje).normalized()).to_matrix(); m = len(perfil)
    verts = [base + q @ Vector((r * MM * cos(2 * pi * i / n), r * MM * sin(2 * pi * i / n), h * MM)) for h, r in perfil for i in range(n)]
    caras = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    if perfil[0][1] > 0.01: caras.append(tuple(range(n - 1, -1, -1)))
    if perfil[-1][1] > 0.01: caras.append(tuple((m - 1) * n + i for i in range(n)))
    return objeto(nombre, verts, caras, mat, col, **k)


def letra(nombre, texto, x, d, h, alto, mat, col, centro=True):
    """Marcado impreso (calibres, símbolos): letra plana mirando al frente."""
    c = bpy.data.curves.new(nombre, 'FONT'); c.body = texto; c.size = alto * MM; c.extrude = 0.00002; c.align_x = 'CENTER' if centro else 'LEFT'; c.align_y = 'CENTER'; c.materials.append(mat)
    o = bpy.data.objects.new(nombre, c); o.location = V(x, d, h); o.rotation_euler = (pi / 2, 0, 0); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o)
    ob = bpy.data.objects.new(nombre, me); col.objects.link(ob); return ob
