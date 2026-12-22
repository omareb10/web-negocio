# Lo que se ve en los reflejos (cromo, vidrio): un estudio en degradado. No ilumina ni se ve de fondo.
import bpy


def entorno(fuerza=1.0):
    # lo que ve el cromo al reflejar: un estudio en degradado, claro arriba y oscuro abajo, con dos ventanas blandas
    w = bpy.context.scene.world; nt = w.node_tree
    if 'ent' in nt.nodes: return
    N, L = nt.nodes.new, nt.links.new; tc = N('ShaderNodeTexCoord'); tc.name = 'ent'; sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0])
    def rampa(ent, puntos):
        r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'EASE'; m = N('ShaderNodeMapRange'); m.inputs[1].default_value = -1; L(ent, m.inputs[0]); L(m.outputs[0], r.inputs[0])
        while len(r.color_ramp.elements) < len(puntos): r.color_ramp.elements.new(0.5)
        for e, (p, v) in zip(r.color_ramp.elements, puntos): e.position = p; e.color = (*(v if isinstance(v, tuple) else (v * 0.94, v * 0.97, v)), 1)
        return r.outputs[0]
    a = rampa(sp.outputs['Z'], [(0.0, (0.045, 0.030, 0.016)), (0.40, 0.02), (0.52, 0.10), (0.68, 0.34), (1.0, 0.70)]); b = rampa(sp.outputs['X'], [(0.0, 0.75), (0.16, 1.0), (0.34, 0.35), (0.60, 0.55), (0.84, 1.0), (1.0, 0.5)])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L(a, mx.inputs[6]); L(b, mx.inputs[7]); bg = nt.nodes['Background']; L(mx.outputs[2], bg.inputs[0]); lp = N('ShaderNodeLightPath'); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = fuerza; L(lp.outputs['Is Glossy Ray'], mu.inputs[0]); L(mu.outputs[0], bg.inputs[1])


