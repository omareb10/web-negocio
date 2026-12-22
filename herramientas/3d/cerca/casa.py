# LA CASA entera, al caer la tarde. Usa el modelo de herramientas/3d/casa (modelo.py -> .blend).
#   python casa.py <modelo.blend> <carpeta> <ancho> <muestras> [toma ...]
import sys; BLEND = sys.argv.pop(1)
from comun import *
bpy.ops.wm.open_mainfile(filepath=BLEND); s = motor(200, exp=.25)
W = s.world.node_tree
# cielo de última hora: azul arriba, cálido en el horizonte; la cámara ve negro (la web es negra)
N, L = W.nodes.new, W.links.new; tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0]); mr = N('ShaderNodeMapRange'); mr.inputs[1].default_value = -.1; mr.inputs[2].default_value = 1; L(sp.outputs['Z'], mr.inputs[0])
ra = N('ShaderNodeValToRGB'); E = ra.color_ramp.elements; E.new(.3)
for e, (p, c) in zip(E, ((.0, (.30, .22, .20)), (.25, (.22, .26, .42)), (1, (.045, .085, .22)))): e.position = p; e.color = (*c, 1)
L(mr.outputs[0], ra.inputs[0]); bg = W.nodes['Background']; L(ra.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .55; s.world.cycles_visibility.camera = False
sun = bpy.data.lights.new('ocaso', 'SUN'); sun.energy = .55; sun.angle = .3; sun.color = (.62, .74, 1); o = bpy.data.objects.new('ocaso', sun); s.collection.objects.link(o); o.rotation_euler = Vector((-.55, .62, -.55)).to_track_quat('-Z', 'Y').to_euler()
CAL = (1, .60, .29); luces_ = 'todas'
def area(n, pos, hacia, tx, ty, color, pot, grupo=None):
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = tx; l.size_y = ty; l.color = color; l.energy = pot * KL
    o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = o.visible_transmission = False; o.visible_glossy = n not in ('pis', 'salon_v')
def punto_(n, pos, r, pot, grupo, color=CAL):
    l = bpy.data.lights.new(n, 'POINT'); l.shadow_soft_size = r; l.color = color; l.energy = pot * KL; o = bpy.data.objects.new(n, l); s.collection.objects.link(o); o.location = pos; o.visible_camera = False
KL = 1.15; ns = dict(area=area, punto=punto_, CAL=CAL, luces='todas'); exec(open(os.path.join(AQUI, '..', 'casa', 'luces.py')).read(), ns)
for m in bpy.data.materials:
    if m.name.split('.')[0].startswith('luz_'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 10
# placas negras: casi sin barniz (no reflejan el cielo azul) y con la rejilla fina que se ve en las de verdad
def pr(n): return bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs
e = pr('celula'); e['Base Color'].default_value = (.0035, .0038, .0055, 1); e['Coat Weight'].default_value = .12; e['Specular IOR Level'].default_value = .22; e['Roughness'].default_value = .3
e = pr('marco_p'); e['Base Color'].default_value = (.014, .014, .015, 1); e['Metallic'].default_value = .4
e = pr('linea_p'); e['Base Color'].default_value = (.34, .35, .37, 1); e['Metallic'].default_value = 0; e['Roughness'].default_value = .5
# suelo: gravilla con piedrecitas, que se funde con el negro al alejarse; sin línea de horizonte
nt = bpy.data.materials['grava'].node_tree; N, L = nt.nodes.new, nt.links.new; b = nt.nodes['Principled BSDF']; sal = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); g = N('ShaderNodeNewGeometry'); P = g.outputs['Position']
v1 = N('ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value = 26; L(P, v1.inputs['Vector']); v2 = N('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value = 61; L(P, v2.inputs['Vector']); no = N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .9; no.inputs['Detail'].default_value = 8; L(P, no.inputs['Vector'])
hs = N('ShaderNodeSeparateColor'); L(v1.outputs['Color'], hs.inputs[0]); c1 = N('ShaderNodeValToRGB'); L(hs.outputs[0], c1.inputs[0]); E = c1.color_ramp.elements; E[0].color = (.19, .15, .11, 1); E[1].color = (.50, .43, .34, 1); mz = N('ShaderNodeMix'); mz.data_type = 'RGBA'; mz.blend_type = 'MULTIPLY'; mz.inputs[0].default_value = .75; L(c1.outputs[0], mz.inputs[6]); c2 = N('ShaderNodeValToRGB'); L(no.outputs[0], c2.inputs[0]); E = c2.color_ramp.elements; E[0].position, E[1].position = .34, .66; E[0].color = (.42, .40, .38, 1); E[1].color = (1, 1, 1, 1); L(c2.outputs[0], mz.inputs[7]); L(mz.outputs[2], b.inputs['Base Color'])
b1 = N('ShaderNodeBump'); b1.invert = True; b1.inputs['Strength'].default_value = .9; b1.inputs['Distance'].default_value = .018; L(v1.outputs['Distance'], b1.inputs['Height']); b2 = N('ShaderNodeBump'); b2.invert = True; b2.inputs['Strength'].default_value = .6; b2.inputs['Distance'].default_value = .008; L(v2.outputs['Distance'], b2.inputs['Height']); L(b1.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], b.inputs['Normal'])
m1 = N('ShaderNodeVectorMath'); m1.operation = 'SUBTRACT'; m1.inputs[1].default_value = (1.2, -2.2, 0); m2 = N('ShaderNodeVectorMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = (1 / 1.12, 1, 0); le = N('ShaderNodeVectorMath'); le.operation = 'LENGTH'; r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHERSTEP'; r.inputs[1].default_value = 5.5; r.inputs[2].default_value = 12.5
mx = N('ShaderNodeMixShader'); ne = N('ShaderNodeBsdfDiffuse'); ne.inputs[0].default_value = (0, 0, 0, 1); L(P, m1.inputs[0]); L(m1.outputs[0], m2.inputs[0]); L(m2.outputs[0], le.inputs[0]); L(le.outputs['Value'], r.inputs[0]); L(r.outputs[0], mx.inputs[0]); L(b.outputs[0], mx.inputs[1]); L(ne.outputs[0], mx.inputs[2]); L(mx.outputs[0], sal.inputs[0])
def cam(n, pos, hacia, lente, asp_h=True):
    c = bpy.data.cameras.new(n); o = bpy.data.objects.new(n, c); s.collection.objects.link(o); c.lens = lente; c.sensor_fit = 'HORIZONTAL'; c.clip_end = 300; o.location = pos; o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
CH = cam('h', (16.5, -23, 7.6), (1.3, -.7, 2.55), 39); CV = cam('v', (14.2, -25.2, 8.8), (.75, -.4, 2.45), 52)
SITIOS = dict(luz=(-1.0, -.0, 1.5), agua=(-1.3, 0, 4.3), aire=(4.4, 0, 1.4), placas=(-3, 1.4, 6.6))
def punto_img(c, p, asp): s.render.resolution_x = 1600; s.render.resolution_y = round(1600 / asp); bpy.context.view_layer.update(); v = proy(s, c, Vector(p)); return [round(v.x, 4), round(1 - v.y, 4)]
TOMAS = {'casa-h': (CH, {}, 16 / 9, None), 'casa-v': (CV, {}, 4 / 5, None)}
if __name__ == '__main__': apuntar({a: {n: punto_img(c, p, q) for n, p in SITIOS.items()} for a, c, q in (('h', CH, 16 / 9), ('v', CV, 4 / 5))}); tomar(TOMAS, lambda e: None)
