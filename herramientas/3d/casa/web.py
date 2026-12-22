# Prepara la casa interactiva: cuece la luz de cada lámpara y la del cielo, y empaqueta la geometría para el navegador.
#   WEB=1 python modelo.py web.blend  &&  python web.py web.blend <carpeta> <tamaño del atlas> <muestras>
# Salida: casa.bin (geometría comprimida), luz_a.png (salón, cocina, recibidor), luz_b.png (dormitorio, baño, exterior), cielo.png
import sys, os, json, gzip, math, time
import bpy, numpy as np
from mathutils import Vector
blend, sal, LADO, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); os.makedirs(sal, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene
LAMP = ['salon', 'cocina', 'recibidor', 'dormitorio', 'bano', 'exterior']
EMI = dict(luz_salon=1, luz_cocina=2, luz_recibidor=3, luz_dormitorio=4, luz_bano=5, luz_puerta=6, luz_porche=6, luz_jardin=6, verde_led=7)
TEX = dict(cal=1, interior=1, grava=2, losa=3, piedra=3, piedra2=3, roble=4, madera=4, teja0=5, teja1=5, teja2=5, barro=5, tela=6, tela2=6, lino=6, cortina=6, corteza=2, agua=8, celula=9)


def grupo(o):
    c, n = o.users_collection[0].name, o.name.split('.')[0]
    if c == 'vegetacion':
        if n in ('olivo_h', 'lav_t', 'cipres'):
            x = sum(v.co.x for v in o.data.vertices) / len(o.data.vertices); return 'h_olivo1' if n == 'olivo_h' and x < 3 else 'h_olivo2' if n == 'olivo_h' else 'h_resto'
        if n == 'rama': return 'olivo1' if o.data.vertices[0].co.x < 3 else 'base'
        return 'base'
    if c == 'vidrio': return 'vidrio_b' if n.startswith('v_salon') else 'vidrio_l' if n.startswith('v_lat') else 'vidrio_a'
    if n in ('fachada_a', 'alfeizar', 'imposta', 'balcon', 'forro_a') or c == 'piedra': return 'fach_a'
    if n in ('fachada_b', 'albardilla_f') or n.startswith('v_salon'): return 'fach_b'
    if n in ('lado_b', 'albardilla_d') or n.startswith('v_lat'): return 'lat_b'
    if c == 'carpinteria' or n in ('luz_puerta',) or (n == 'aplique' and o.data.vertices[0].co.x < 0): return 'fach_a'
    if n in ('pilar', 'viga_p', 'viga_m', 'viga', 'cana'): return 'porche'
    if n == 'bajante': return 'fach_a'
    if c == 'tejado': return 'techo'
    if c == 'azotea': return 'azotea'
    if c == 'placas': return 'placa' if n.startswith('placa_00') else None
    if c == 'soportes': return 'sop_' + n[-1]
    if c in ('inversor', 'bateria', 'cuadro_puerta', 'palanca', 'palanca_agua'): return c
    if n == 'aspa': return 'aspa'
    if n == 'agua': return 'agua'
    return 'base'


VX = {'teja', 'tejas', 'cumbrera', 'cana', 'canalon', 'bajante', 'rama', 'maceta', 'maceta_b', 'cipres_n', 'agave', 'pie', 'aspa', 'baliza', 'espejo_m', 'espejo_im', 'llave_c', 'llave_v'}
obs = [o for o in s.objects if o.type == 'MESH']; GR = {}
for o in obs:
    g = grupo(o); n = o.name.split('.')[0]; c = o.users_collection[0].name
    if g is None or c == 'vidrio' or c == 'placas' or g.startswith('h_') or n == 'agua': GR[o] = (g, 'no'); continue
    d = o.dimensions; vx = n in VX or c in ('clima', 'soportes', 'apliques') and n != 'split' and n != 'ud' or max(d) < .16; GR[o] = (g, 'vx' if vx else 'lm')
print({k: sum(1 for o in GR if GR[o][1] == k) for k in ('lm', 'vx', 'no')})


def unir(tipo):
    sel = LISTAS[tipo]
    for o in sel:
        a = o.data.attributes.new('gid', 'INT', 'FACE'); a.data.foreach_set('value', [NOMBRES.index(GR[o][0])] * len(o.data.polygons))
        su = o.data.attributes.new('suelo', 'INT', 'FACE'); su.data.foreach_set('value', [1 if o.name.startswith('grava') else 0] * len(o.data.polygons))
        for u in list(o.data.uv_layers): o.data.uv_layers.remove(u)
    bpy.ops.object.select_all(action='DESELECT')
    for o in sel: o.select_set(True)
    bpy.context.view_layer.objects.active = sel[0]; bpy.ops.object.join(); j = bpy.context.view_layer.objects.active; j.name = tipo; return j


NOMBRES = sorted({g for g, _ in GR.values() if g}); otros = [o for o in obs if GR[o][1] == 'no' and GR[o][0]]; info = {o: GR[o][0] for o in otros}
LISTAS = {t: [o for o in obs if GR[o][1] == t] for t in ('lm', 'vx')}
lm = unir('lm'); vx = unir('vx')
# ---- desplegado ----
bpy.ops.object.select_all(action='DESELECT'); lm.select_set(True); bpy.context.view_layer.objects.active = lm; lm.data.uv_layers.new(name='luz')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0, scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
uv = np.empty(len(lm.data.loops) * 2, 'f4'); lay = lm.data.uv_layers['luz'].data; lay.foreach_get('uv', uv); uv = uv.reshape(-1, 2); su = np.empty(len(lm.data.polygons), 'i4'); lm.data.attributes['suelo'].data.foreach_get('value', su)
ls = np.empty(len(lm.data.polygons), 'i4'); lt = ls.copy(); lm.data.polygons.foreach_get('loop_start', ls); lm.data.polygons.foreach_get('loop_total', lt); lf = np.repeat(np.arange(len(ls)), lt)
uv[su[lf] == 1] *= .3; lay.foreach_set('uv', uv.ravel())
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, rotate_method='CARDINAL', scale=True, margin_method='FRACTION', margin=3.0 / LADO, shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
lay = lm.data.uv_layers['luz'].data; uv = uv.ravel(); lay.foreach_get('uv', uv); uv = uv.reshape(-1, 2); print('uv', uv.min(0), uv.max(0))
# ---- cocción ----
s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in p.devices]
cy = s.cycles; cy.device = 'GPU'; cy.samples = SPP; cy.use_adaptive_sampling = False; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 8
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; fondo = w.node_tree.nodes['Background']; fondo.inputs[0].default_value = (1, 1, 1, 1)
for o in s.objects:
    if o.type == 'MESH' and (o.users_collection[0].name == 'vidrio' or o.name.startswith('agua')): o.visible_shadow = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
for nm in ('hoja', 'hoja2', 'cipres', 'verde'):  # las tarjetas dejan pasar parte de la luz, como un follaje
    nt = bpy.data.materials[nm].node_tree; sal_ = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx.inputs[0].default_value = .35; nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(nt.nodes['Principled BSDF'].outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], sal_.inputs[0])
for m in bpy.data.materials:
    if m.name.split('.')[0] in EMI and m.use_nodes: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
img = bpy.data.images.new('b', LADO, LADO, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
for sl in lm.material_slots:
    nt = sl.material.node_tree; n = nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BK'; n.image = img; nt.nodes.active = n
ca = vx.data.color_attributes.new(name='cocida', type='FLOAT_COLOR', domain='POINT'); vx.data.color_attributes.active_color = ca
CAL = (1, 1, 1); LUCES = []; luces = ''


def area(n, pos, hacia, tx, ty, color, pot, grupo=None):
    if grupo not in luces: return
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = tx; l.size_y = ty; l.color = (1, 1, 1); l.energy = pot
    o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); LUCES.append(o)


def punto(n, pos, r, pot, grupo, color=CAL):
    if grupo not in luces: return
    l = bpy.data.lights.new(n, 'POINT'); l.shadow_soft_size = r; l.energy = pot; o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; LUCES.append(o)


def cocer(nombre):
    t = time.time(); r = []
    for o, destino in ((lm, 'IMAGE_TEXTURES'), (vx, 'VERTEX_COLORS')):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target=destino, margin=6, margin_type='EXTEND', use_clear=True)
    a = np.empty(LADO * LADO * 4, 'f4'); img.pixels.foreach_get(a); b = np.empty(len(vx.data.vertices) * 4, 'f4'); vx.data.color_attributes['cocida'].data.foreach_get('color', b)
    print('cocida', nombre, round(time.time() - t, 1), 's', flush=True); return a.reshape(LADO, LADO, 4)[:, :, :3].mean(2), b.reshape(-1, 4)[:, :3].mean(1)


AQUI = os.path.dirname(os.path.abspath(__file__)); codigo = open(os.path.join(AQUI, 'luces.py')).read(); mapas, verts, escala = [], [], []
GEO = os.environ.get('SOLO_GEO')  # solo rehacer casa.bin, con la luz ya cocida
for g in ([] if GEO else LAMP + ['cielo']):
    for o in LUCES: bpy.data.objects.remove(o)
    LUCES = []; luces = (g, 'piscina') if g == 'exterior' else (g,); fondo.inputs[1].default_value = 1 if g == 'cielo' else 0
    if g != 'cielo': exec(codigo)
    a, b = cocer(g); k = 1.0 if g == 'cielo' else float(np.percentile(a[a > 1e-4], 99.3)); mapas.append(np.sqrt(np.clip(a / k, 0, 1))); verts.append(np.sqrt(np.clip(b / k, 0, 1))); escala.append(round(k, 4))
import struct, zlib
def png(f, arr):  # 8 bits, sin gestión de color
    h, w_ = arr.shape[:2]; ch = 1 if arr.ndim == 2 else 3; d = (np.clip(arr, 0, 1) * 255 + .5).astype('u1')[::-1].reshape(h, -1); raw = np.hstack([np.zeros((h, 1), 'u1'), d]).tobytes()
    tr = lambda t, c: struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c)); open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + tr(b'IHDR', struct.pack('>IIBBBBB', w_, h, 8, 0 if ch == 1 else 2, 0, 0, 0)) + tr(b'IDAT', zlib.compress(raw, 6)) + tr(b'IEND', b''))
if GEO: d_ = json.load(open(sal + '/datos.json')); escala = d_['escala']; verts = list(np.load(sal + '/verts.npy'))
else: json.dump(dict(escala=escala), open(sal + '/datos.json', 'w')); png(sal + '/luz_a.png', np.dstack(mapas[0:3])); png(sal + '/luz_b.png', np.dstack(mapas[3:6])); png(sal + '/cielo.png', mapas[6]); np.save(sal + '/verts.npy', np.array(verts))
# ---- geometría ----
def color(m):
    e = m.node_tree.nodes['Principled BSDF'].inputs; c = np.array(e['Base Color'].default_value[:3])
    if e['Base Color'].is_linked:
        n = e['Base Color'].links[0].from_node; r = next((x for x in m.node_tree.nodes if x.type == 'VALTORGB'), None)
        if r: c = sum(np.array(x.color[:3]) for x in r.color_ramp.elements) / len(r.color_ramp.elements)
    return c, e['Roughness'].default_value, e['Metallic'].default_value
def datos(o, tipo):
    me = o.data; nl = len(me.loops); me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('loops', T); TP = np.empty(len(me.loop_triangles), 'i4'); me.loop_triangles.foreach_get('polygon_index', TP)
    vi = np.empty(nl, 'i4'); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', co); no = np.empty(nl * 3, 'f4'); me.corner_normals.foreach_get('vector', no)
    mi = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('material_index', mi); lt = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', lt); mi = np.repeat(mi, lt)
    M = []
    for sl in o.material_slots:
        n = sl.material.name.split('.')[0]; c, r, mt = color(sl.material); srgb = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055); M.append([*(srgb * 255), r * 255, mt * 255, EMI.get(n, 0), TEX.get(n, 0), 0])
    M = np.array(M); P = np.rint(co.reshape(-1, 3)[vi] * 2000).clip(-32767, 32767); N = np.rint(no.reshape(-1, 3) * 127); U = np.zeros((nl, 2)); Q = np.zeros((nl, 8))
    if tipo == 'lm': U = np.rint(uv * 65535).clip(0, 65535); Q[:, 7] = 255
    elif tipo == 'vx': Q[:, :7] = np.rint(np.array(verts).T[vi] * 255)
    elif tipo == 'hojas':
        x = np.empty(nl * 2, 'f4'); me.uv_layers['hoja'].data.foreach_get('uv', x); U = np.rint(x.reshape(-1, 2) * 65535); C = co.reshape(-1, 3)[vi]
        if o.name.startswith('olivo'): ce = (C.min(0) + C.max(0)) / 2; ra = (C.max(0) - C.min(0)) / 2; d = (C - ce) / ra; ld = ((-4.6, -5.2, .1) if ce[0] < 3 else (10.0, -.6, .1)); amb = .30 + .70 * np.clip(np.linalg.norm(d, axis=1), 0, 1) ** 1.6 * (.75 + .25 * d[:, 2]); f = .30 / (1 + np.linalg.norm(C - np.array(ld), axis=1) ** 2 * .25)
        elif o.name.startswith('cipres'): cx, cyy = C[:, 0].mean(), C[:, 1].mean(); d = np.stack([(C[:, 0] - cx) / .6, (C[:, 1] - cyy) / .6, np.full(nl, .35)], 1); amb = .35 + .5 * np.clip(np.hypot(d[:, 0], d[:, 1]), 0, 1); f = .5 * np.exp(-C[:, 2] / 2.6)
        else: d = np.tile(np.array([0, -.3, 1.0]), (nl, 1)); amb = .30 + .6 * np.clip(C[:, 2] / .5, 0, 1); f = np.full(nl, .12); 
        N = np.rint(d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-4) * 127); Q[:, 6] = np.sqrt(amb.clip(0, 1)) * 255; Q[:, 5] = np.sqrt(f.clip(0, 1)) * 255
    else: Q[:, 6] = 255 if o.name.startswith('placa') else 200
    return np.hstack([P, N, U, M[mi], np.rint(Q)]).astype('i4'), T, TP
PZ = {}
def meter(g, filas, tri): PZ.setdefault(g, []).append((filas, tri))
for o, tipo in ((lm, 'lm'), (vx, 'vx')):
    F, T, TP = datos(o, tipo); gid = np.empty(len(o.data.polygons), 'i4'); o.data.attributes['gid'].data.foreach_get('value', gid); g3 = gid[TP]
    for g in np.unique(g3): meter(NOMBRES[g], F, T.reshape(-1, 3)[g3 == g])
for o in otros:
    g = info[o]; F, T, _ = datos(o, 'hojas' if g.startswith('h_') else 'no'); meter(g, F, T.reshape(-1, 3))
cab, buf = [], b''
for g in sorted(PZ):
    Vx, Ix, base = [], [], 0
    for F, T in PZ[g]:
        us, inv = np.unique(T.ravel(), return_inverse=True); Vx.append(F[us]); Ix.append(inv + base); base += len(us)
    V = np.vstack(Vx); I = np.concatenate(Ix); V, inv = np.unique(V, axis=0, return_inverse=True); I = inv.ravel()[I]
    orden = np.full(len(V), -1); k = 0  # vértices en el orden en que se usan: comprime mejor
    pri = np.unique(I, return_index=True); o2 = pri[0][np.argsort(pri[1])]; orden[o2] = np.arange(len(o2)); I = orden[I]; V = V[o2]
    d = lambda a: np.diff(a, axis=0, prepend=np.zeros((1,) + a.shape[1:], a.dtype)); cab.append(dict(n=g, v=len(V), i=len(I)))
    buf += d(V[:, 0:3]).astype('<i2').T.tobytes() + d(V[:, 6:8]).astype('<i2').T.tobytes() + d(I.astype('<i4')).astype('<i4').view('u1').reshape(-1, 4)[:, :3].T.tobytes() + V[:, 3:6].astype('i1').T.tobytes() + V[:, 8:16].astype('u1').T.tobytes() + V[:, 16:24].astype('u1').T.tobytes()
H = json.dumps(dict(g=cab, escala=escala, m=1 / 2000)).encode(); H += b' ' * ((4 - len(H) % 4) % 4); crudo = struct.pack('<I', len(H)) + H + buf; z = gzip.compress(crudo, 9); open(sal + '/casa.bin', 'wb').write(z)
print('geometría', len(crudo) // 1024, '->', len(z) // 1024, 'KB', sum(c['i'] for c in cab) // 3, 'triángulos', sum(c['v'] for c in cab), 'vértices'); print(cab)
