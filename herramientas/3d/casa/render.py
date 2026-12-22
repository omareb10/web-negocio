# Renderiza la casa de noche. python render.py <blend> <salida.png> <ancho> <muestras> <vista> <luces encendidas separadas por comas | todas | nada> [prof]
import sys, bpy, math
from mathutils import Vector
blend, sal, ancho, spp, vista, luces = sys.argv[1:7]; prof = len(sys.argv) > 7
bpy.ops.wm.open_mainfile(filepath=blend); s = bpy.context.scene
s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in p.devices]
cy = s.cycles; cy.device = 'GPU'; cy.samples = int(spp); cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 10; cy.transmission_bounces = 8; cy.glossy_bounces = 5; cy.diffuse_bounces = 5; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False; cy.blur_glossy = .5
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .0
w = bpy.data.worlds.new('noche'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .16, .34, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .05
lp = w.node_tree.nodes.new('ShaderNodeLightPath'); mx = w.node_tree.nodes.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; mx.inputs[1].default_value = -.05; mx.inputs[2].default_value = .05  # la cámara ve negro puro
w.node_tree.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); w.node_tree.links.new(mx.outputs[0], w.node_tree.nodes['Background'].inputs[1])
CAL = (1, .60, .29)
def area(n, pos, hacia, tx, ty, color, pot, grupo=None):
    if grupo and luces != 'todas' and grupo not in luces.split(','): return
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = tx; l.size_y = ty; l.color = color; l.energy = pot
    o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_transmission = False; o.visible_glossy = n not in ('pis', 'salon_v')
def punto(n, pos, r, pot, grupo, color=CAL):
    if luces != 'todas' and grupo not in luces.split(','): return
    l = bpy.data.lights.new(n, 'POINT'); l.shadow_soft_size = r; l.color = color; l.energy = pot; o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; o.visible_camera = False
# luna: fría, alta, desde la izquierda del que mira; y un contraluz suave
l = bpy.data.lights.new('luna', 'SUN'); l.energy = .75; l.angle = .05; l.color = (.55, .70, 1); o = bpy.data.objects.new('luna', l); s.collection.objects.link(o); o.rotation_euler = Vector((-.42, .80, -.62)).to_track_quat('-Z', 'Y').to_euler()
# tarjeta fría detrás de la casa: solo se ve reflejada, y dibuja las placas y las tejas
l = bpy.data.lights.new('reflejo', 'AREA'); l.shape = 'RECTANGLE'; l.size = 15; l.size_y = 8; l.color = (.50, .66, 1); l.energy = 62; o = bpy.data.objects.new('reflejo', l); s.collection.objects.link(o); o.location = (-19, 19, 15); o.rotation_euler = (Vector((-2.5, 2, 7)) - o.location).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_diffuse = o.visible_transmission = False
area('salon', (3.8, 3.4, 2.85), (3.8, 3.4, 0), 3.6, 1.6, CAL, 120, 'salon'); punto('salon_pie', (1.75, 4.6, 1.6), .16, 26, 'salon'); area('salon_v', (3.7, 1.75, 2.75), (3.7, -2, .3), 3.6, .3, CAL, 34, 'salon')
area('cocina', (-4.0, 2.15, 2.70), (-4.0, 2.15, 0), 2.2, 1.0, CAL, 46, 'cocina'); area('cocina_b', (-4.1, 4.05, 1.60), (-4.1, 4.2, 1), 2.9, .06, CAL, 16, 'cocina')
area('recibidor', (-1.0, 2.0, 2.58), (-1, 2.0, 0), .8, .8, CAL, 42, 'recibidor'); area('dorm', (-3.9, 2.4, 5.70), (-3.9, 2.4, 3), 1.8, 1.4, CAL, 20, 'dormitorio')
for x in (-5.12, -2.82): punto('dorm_m', (x, 4.0, 3.8), .10, 12, 'dormitorio')
area('bano', (-.7, 2.6, 5.70), (-.7, 2.6, 3), .9, 1.2, (1, .72, .46), 13, 'bano')
for x, y, z in ((-2.02, -.13, 1.95), ): 
    for d in (-1, 1): area('ap', (x, y, z + d * .13), (x, y + .05, z + d * 2), .06, .06, CAL, 7, 'exterior')
for x in (.98, 6.52):
    for d in (-1, 1): area('ap', (x, 1.17, 2.05 + d * .13), (x, 1.2, 2.05 + d * 2), .06, .06, CAL, 7, 'exterior')
for x, y in ((-2.5, -2.4), (-2.5, -4.6), (-.15, -3.4), (-.15, -5.6)): punto('bal', (x, y, .47), .05, 4.0, 'exterior')
for d in (-1, 1): area('ap', (7.09, 2.35, 2.05 + d * .13), (7.05, 2.35, 2.05 + d * 2), .06, .06, CAL, 7, 'exterior')
area('cocina_i', (-5.48, 1.17, 1.585), (-5.6, 1.17, 1), .05, 1.2, CAL, 9, 'cocina')
area('olivo', (-4.6, -5.2, .08), (-4.1, -4.2, 3), .25, .25, CAL, 30, 'exterior'); area('olivo2', (10.0, -.6, .08), (10.7, .5, 3), .25, .25, CAL, 26, 'exterior'); area('cip', (-8.1, 1.0, .08), (-8.5, 2.6, 6), .3, .3, CAL, 26, 'exterior')
for x in (2.6, 4.8, 7.0): area('pis', (x, -3.98, -.55), (x, -7, -1.0), .30, .16, (.42, .86, 1), 24, 'piscina')
GR = dict(luz_salon='salon', luz_cocina='cocina', luz_recibidor='recibidor', luz_dormitorio='dormitorio', luz_bano='bano', luz_puerta='exterior', luz_porche='exterior', luz_jardin='exterior')
for m in bpy.data.materials:
    g = GR.get(m.name.split('.')[0]);
    if g: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = (9 if g != 'exterior' else 14) if luces == 'todas' or g in luces.split(',') else 0
# el suelo se funde con el negro al alejarse de la casa: sin línea de horizonte
for nm in ('grava',):
    nt = bpy.data.materials[nm].node_tree; N = nt.nodes.new; L = nt.links.new; sal_ = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    g = N('ShaderNodeNewGeometry'); m1 = N('ShaderNodeVectorMath'); m1.operation = 'SUBTRACT'; m1.inputs[1].default_value = (1.8, -.6, 0); m2 = N('ShaderNodeVectorMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = (1 / 1.3, 1, 0); le = N('ShaderNodeVectorMath'); le.operation = 'LENGTH'
    r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHERSTEP'; r.inputs[1].default_value = 5.6; r.inputs[2].default_value = 11.5; mx2 = N('ShaderNodeMixShader'); ne = N('ShaderNodeBsdfDiffuse'); ne.inputs[0].default_value = (0, 0, 0, 1)
    L(g.outputs['Position'], m1.inputs[0]); L(m1.outputs[0], m2.inputs[0]); L(m2.outputs[0], le.inputs[0]); L(le.outputs['Value'], r.inputs[0]); L(r.outputs[0], mx2.inputs[0]); L(nt.nodes['Principled BSDF'].outputs[0], mx2.inputs[1]); L(ne.outputs[0], mx2.inputs[2]); L(mx2.outputs[0], sal_.inputs[0])
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
VI = dict(p=((11.6, -18.2, 2.9), (1.45, 0, 2.95), 30.3, 8 / 3, (0, -.019)))  # p: panorámica de la portada
pos, hacia, foco, asp, desp = VI[vista]; o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); c.lens = foco; c.shift_x, c.shift_y = desp; c.clip_end = 300
c.sensor_fit = 'HORIZONTAL'
s.render.resolution_x = int(ancho); s.render.resolution_y = round(int(ancho) / asp); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '16'
if prof:  # mapa de profundidad: cerca blanco, lejos negro
    m = bpy.data.materials.new('z'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 9; mr.inputs[2].default_value = 42; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0
    em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(cd.outputs['View Z Depth'], mr.inputs[0]); nt.links.new(mr.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], ou.inputs[0])
    s.view_layers[0].material_override = m; cy.samples = 24; cy.use_denoising = False; s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.world.node_tree.nodes['Background'].inputs[1].default_value = 0; cy.max_bounces = 0
    # los vidrios cuentan como fachada: así los marcos no se deforman contra el fondo de la habitación
s.render.filepath = sal; import time; t = time.time(); bpy.ops.render.render(write_still=True); print('hecho', sal, round(time.time() - t, 1), 's')
