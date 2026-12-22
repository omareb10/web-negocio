# Portada B: un interruptor de palanca de latón sobre una pared de cal. Medidas en cm (1 unidad = 1 cm).
#   python interruptor.py <salida.png> <ancho> <muestras> <si|no> [prof]
import sys, bpy, math
from mathutils import Vector
from math import sin, cos, pi, radians
sal, ancho, spp, on = sys.argv[1:5]; on = on == 'si'; prof = len(sys.argv) > 5
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
def mat(n, c, rug, metal=0, **k):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (*c, 1); b['Roughness'].default_value = rug; b['Metallic'].default_value = metal
    for a, v in k.items(): b[a.replace('_', ' ')].default_value = v
    return m
def bump(m, capas):
    nt = m.node_tree; L = nt.links.new; tc = nt.nodes.new('ShaderNodeTexCoord'); ant = None
    for esc, fu, dist, est in capas:
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = est; L(tc.outputs['Object'], mp.inputs[0]); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .58; L(mp.outputs[0], n.inputs['Vector'])
        b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = fu; b.inputs['Distance'].default_value = dist; L(n.outputs[0], b.inputs['Height'])
        if ant: L(ant, b.inputs['Normal'])
        ant = b.outputs[0]
    L(ant, nt.nodes['Principled BSDF'].inputs['Normal'])
pared = mat('pared', (.105, .092, .080), .80); bump(pared, [(.05, .55, 1.4, (1, 1, 1.5)), (.30, .22, .30, (1, 1, 1.8)), (5, .16, .04, (1, 1, 1))])
laton = mat('laton', (.83, .58, .25), .23, 1); bump(laton, [(30, .05, .01, (1, .04, 1))]); laton2 = mat('laton2', (.86, .62, .28), .12, 1); placa = mat('placa', (.016, .016, .017), .34, Coat_Weight=.5, Coat_Roughness=.15)
def malla(n, v, f, m, suave=True, ang=35):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.materials.append(m); me.update(); me.polygons.foreach_set('use_smooth', [suave] * len(me.polygons)); me.set_sharp_from_angle(angle=radians(ang)); o = bpy.data.objects.new(n, me); s.collection.objects.link(o); return o
malla('pared', [(-90, 0, -60), (90, 0, -60), (90, 0, 60), (-90, 0, 60)], [[0, 1, 2, 3]], pared)
def losa(n, w, r, y0, y1, bis, m, w_int=None):
    def an(h, rr): return [(sx * (h - rr) + rr * cos(a), sz * (h - rr) + rr * sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)) for a in [a0 + pi / 2 * i / 14 for i in range(15)]]
    pasos = [(w, r, y0)] + [(w - bis * (1 - cos(t)), r - bis * (1 - cos(t)) * .6, y1 + bis * (1 - sin(t))) for t in [pi / 2 * i / 6 for i in range(7)]]
    if w_int: pasos += [(w_int + .05, r * .7, y1), (w_int, r * .7, y1 + .05), (w_int, r * .7, y0)]
    V = [(x, y, z) for h, rr, y in pasos for x, z in an(h, rr)]; k = 60; F = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(len(pasos) - 1) for j in range(k)]
    if not w_int: F.append([(len(pasos) - 1) * k + j for j in range(k)])
    return malla(n, V, F, m)
losa('marco', 4.45, .62, .02, -.95, .14, laton, 3.72); losa('placa', 3.70, .42, .02, -.72, .08, placa)
def torno(n, perfil, m, eje=Vector((0, -1, 0)), c=Vector((0, 0, 0)), k=96, estr=0):
    u = Vector((1, 0, 0)); w = eje.cross(u).normalized(); V = []
    for r, h in perfil:
        for j in range(k):
            q = r + (estr if (j % 2) else 0) * (r > .9); a = 2 * pi * j / k; V.append(c + eje * h + (u * cos(a) + w * sin(a)) * q)
    F = [[i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j] for i in range(len(perfil) - 1) for j in range(k)] + [[(len(perfil) - 1) * k + j for j in range(k)]]
    return malla(n, V, F, m, ang=50)
torno('base', [(1.62, .70), (1.62, .84), (1.56, .90), (1.18, .92), (1.18, .92)], laton2); torno('moleta', [(1.12, .9), (1.12, 1.42), (1.06, 1.50), (.80, 1.54), (.62, 1.44), (.0, 1.30)], laton, k=144, estr=.045)
t = radians(24 if on else -24); e = Vector((0, -cos(t), -sin(t))); torno('palanca', [(.30, .9), (.27, 1.5), (.25, 2.2), (.34, 3.0), (.46, 3.5), (.52, 3.85), (.50, 4.10), (.40, 4.28), (.22, 4.38), (.0, 4.41)], laton2, eje=e)
for z in (2.72, -2.72): torno('tornillo', [(.27, .70), (.27, .78), (.23, .81), (0, .81)], laton2, c=Vector((0, 0, z)), k=48); malla('ranura', [(-.2, -.815, z - .03), (.2, -.815, z - .03), (.2, -.815, z + .03), (-.2, -.815, z + .03)], [[0, 1, 2, 3]], placa)
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
def area(pos, hacia, tx, ty, c, e, disp=180):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = tx, ty; l.color = c; l.energy = e; l.spread = radians(disp); o = bpy.data.objects.new('l', l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
area((-10, -26, 20), (0, 0, 0), 5, 26, (.62, .76, 1), 850 if not on else 700, 60)     # contorno frío: dibuja el latón a oscuras
if on:
    l = bpy.data.lights.new('foco', 'SPOT'); l.energy = 88000; l.color = (1, .66, .36); l.spot_size = radians(62); l.spot_blend = 1; l.shadow_soft_size = 1.2; o = bpy.data.objects.new('foco', l); s.collection.objects.link(o); o.location = (3, -9.5, 27); o.rotation_euler = (Vector((.5, 0, -3)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    area((14, -22, 6), (0, 0, 0), 10, 22, (1, .74, .48), 1300, 70)
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
o.location = (-13, -43, -5.5); hacia = Vector((0, 0, .2)); o.rotation_euler = (hacia - o.location).to_track_quat('-Z', 'Y').to_euler(); c.lens = 46; c.sensor_fit = 'HORIZONTAL'; c.shift_x = -.21; c.shift_y = .02; c.dof.use_dof = not prof; c.dof.focus_distance = 42.5; c.dof.aperture_fstop = .32
s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in p.devices]
cy = s.cycles; cy.device = 'GPU'; cy.samples = int(spp); cy.adaptive_threshold = .02; cy.use_denoising = not prof; cy.denoiser = 'OPENIMAGEDENOISE'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
s.render.resolution_x = int(ancho); s.render.resolution_y = round(int(ancho) * .6); s.render.image_settings.color_depth = '16'
if prof:
    m = bpy.data.materials.new('z'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 38; mr.inputs[2].default_value = 48; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = .2; em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); nt.links.new(mr.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0]); s.view_layers[0].material_override = m; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'
s.render.filepath = sal; bpy.ops.render.render(write_still=True); print('hecho', sal)
