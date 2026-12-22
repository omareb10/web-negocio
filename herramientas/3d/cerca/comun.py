# Lo común de los planos cercanos de la casa (luz, agua, aire, placas): motor, cámara, luces y materiales de verdad (yeso, roble, tela, cerámica…).
# Los aparatos son los MISMOS modelos de los despieces, a tamaño real. Medidas en mm (x a la derecha, d hacia quien mira, h arriba).
#   python <escena>.py <carpeta> <ancho px> <muestras> [toma ...]      cada toma: nombre de TOMAS de la escena; sin tomas, todas
import sys, os, re, time, json
AQUI = os.path.dirname(os.path.abspath(__file__)); DESP = os.path.join(AQUI, '..', 'despiece'); sys.path[:0] = [DESP, AQUI]
import bpy
from math import radians, tan, sin, cos, pi
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as proy
bpy.ops.wm.read_factory_settings(use_empty=True)
import util
from util import *
util.MM = .001


def traer(nombre):
    """Construye un modelo de los despieces a tamaño real y devuelve su módulo (colecciones, palancas, funciones)."""
    src = re.sub(r'util\.MM = [\d.]+', 'util.MM = .001', open(os.path.join(DESP, nombre + '.py')).read()); ns = {'__name__': nombre}; exec(compile(src, nombre, 'exec'), ns); return ns


def traer_blend(ruta):
    with bpy.data.libraries.load(ruta) as (a, b): b.collections = a.collections
    for c in b.collections: bpy.context.scene.collection.children.link(c)
    return {c.name: c for c in b.collections}


def motor(muestras, ruido=.01, exp=0, mirada='AgX - Medium High Contrast'):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in p.devices]
    c = s.cycles; c.device = 'GPU'; c.samples = muestras; c.use_adaptive_sampling = True; c.adaptive_threshold = ruido; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 12; c.diffuse_bounces = 6; c.glossy_bounces = 6; c.transmission_bounces = 10; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False; c.blur_glossy = .4
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = mirada; s.view_settings.exposure = exp; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '8'; s.render.use_persistent_data = True
    w = bpy.data.worlds.new('mundo'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0; return s


def ambiente(archivo, fuerza, giro=0, color=None, camara=False):
    """Un cielo o una habitación de los que trae Blender (CC0), para que haya algo que reflejar"""
    nt = bpy.context.scene.world.node_tree; N, L = nt.nodes.new, nt.links.new; e = N('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles/studiolights/world', archivo + '.exr'), check_existing=True)
    tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, radians(giro)); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], e.inputs[0]); bg = nt.nodes['Background']; sal = e.outputs[0]
    if color: m = N('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = 'MULTIPLY'; m.inputs[0].default_value = 1; m.inputs[7].default_value = (*color, 1); L(sal, m.inputs[6]); sal = m.outputs[2]
    L(sal, bg.inputs[0]); bg.inputs[1].default_value = fuerza
    if not camara: bpy.context.scene.world.cycles_visibility.camera = False
    return bg


def luz(n, pos, hacia, w, h, color, pot, apertura=180, camara=False, espec=1.0, difusa=1.0):
    """Panel de luz; posiciones en mm (x, d, h)"""
    l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = w * .001; l.size_y = h * .001; l.energy = pot; l.color = color; l.spread = radians(apertura); l.specular_factor = espec; l.diffuse_factor = difusa
    o = bpy.data.objects.new(n, l); bpy.context.scene.collection.objects.link(o); o.location = V(*pos); o.rotation_euler = (V(*hacia) - V(*pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = camara; return o


def bombilla(n, pos, r, color, pot):
    l = bpy.data.lights.new(n, 'POINT'); l.shadow_soft_size = r * .001; l.color = color; l.energy = pot; o = bpy.data.objects.new(n, l); bpy.context.scene.collection.objects.link(o); o.location = V(*pos); return o


def camara(n, centro, ancho, az, el, lente=60, fstop=None, foco=None):
    """ancho: mm que caben a lo ancho en el centro; lente: cuanto más, menos perspectiva"""
    cd = bpy.data.cameras.new(n); o = bpy.data.objects.new(n, cd); bpy.context.scene.collection.objects.link(o); cd.sensor_fit = 'HORIZONTAL'; cd.lens = lente; cd.clip_start = .01; cd.clip_end = 400
    d = ancho * .001 * lente / 36; v = Vector((sin(radians(az)) * cos(radians(el)), -cos(radians(az)) * cos(radians(el)), sin(radians(el)))); c = V(*centro); o.location = c + v * d; o.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
    if fstop: cd.dof.use_dof = True; cd.dof.aperture_fstop = fstop; cd.dof.focus_distance = (V(*foco) - o.location).length if foco else d
    return o


# ---------- Materiales con textura de verdad ----------
def _nt(m): nt = m.node_tree; return nt, nt.nodes['Principled BSDF'], nt.nodes.new, nt.links.new


def _ruido(nt, esc, det=6, rug=.55, vec=None, dist=0, estira=None):
    N, L = nt.nodes.new, nt.links.new; n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = rug; n.inputs['Distortion'].default_value = dist
    if vec is None: tc = N('ShaderNodeTexCoord'); vec = tc.outputs['Object']
    if estira: mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = estira; L(vec, mp.inputs[0]); vec = mp.outputs[0]
    L(vec, n.inputs['Vector']); return n.outputs[0]


def _rampa(nt, ent, puntos):
    r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(ent, r.inputs[0]); E = r.color_ramp.elements
    while len(E) < len(puntos): E.new(.5)
    for e, (p, c) in zip(E, puntos): e.position = p; e.color = (*((c, c, c) if isinstance(c, (int, float)) else c), 1)
    return r.outputs[0]


def _bulto(nt, alt, fuerza, dist, normal=None):
    b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = fuerza; b.inputs['Distance'].default_value = dist; nt.links.new(alt, b.inputs['Height'])
    if normal: nt.links.new(normal, b.inputs['Normal'])
    return b.outputs[0]


def yeso(n, c=(.76, .73, .68), c2=(.70, .665, .61), grano=.35):
    """Pared enlucida a mano: manchas muy suaves, aguas de llana y poro fino"""
    m = material(n, c, rug=.86, espec=.3); nt, b, N, L = _nt(m); L(_rampa(nt, _ruido(nt, 1.7, 5, .6), [(.3, c2), (.7, c)]), b.inputs['Base Color'])
    a = _bulto(nt, _ruido(nt, 5, 3, .5, dist=.8), .5 * grano, .006); a = _bulto(nt, _ruido(nt, 90, 8, .7), .55 * grano, .0009, a); L(_bulto(nt, _ruido(nt, 620, 3, .6), .4 * grano, .0003, a), b.inputs['Normal']); return m


def roble(n, tono=1.0, eje='x', brillo=.42):
    """Roble aceitado: veta larga, poro oscuro y tablas con su aguas"""
    m = material(n, (.4, .25, .13), rug=brillo, capa=.12, capa_rug=.25); nt, b, N, L = _nt(m); e = {'x': (1, 11, 11), 'y': (11, 1, 11), 'z': (11, 11, 1)}[eje]; p = tuple(v * 1.0 for v in e)
    veta = _ruido(nt, 2.6, 8, .62, dist=1.6, estira=p); poro = _ruido(nt, 34, 4, .7, estira=(e[0] if e[0] == 1 else 18, e[1] if e[1] == 1 else 18, e[2] if e[2] == 1 else 18)); k = tono
    base = _rampa(nt, veta, [(.28, (.17 * k, .092 * k, .043 * k)), (.45, (.32 * k, .19 * k, .095 * k)), (.60, (.42 * k, .265 * k, .14 * k)), (.75, (.50 * k, .33 * k, .185 * k))]); osc = _rampa(nt, poro, [(.36, .45), (.50, 1)])
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .75; L(base, mx.inputs[6]); L(osc, mx.inputs[7]); L(mx.outputs[2], b.inputs['Base Color'])
    be = N('ShaderNodeBevel'); be.samples = 6; be.inputs['Radius'].default_value = .0015; L(_bulto(nt, poro, .22, .0006, be.outputs[0]), b.inputs['Normal']); L(_rampa(nt, veta, [(.3, brillo + .12), (.7, brillo - .06)]), b.inputs['Roughness']); return m


def tela(n, c, c2=None, hilo=900, pelo=.5):
    """Tejido con trama y urdimbre, y un poco de pelusa que coge la luz de canto"""
    m = material(n, c, rug=.95, espec=.2); nt, b, N, L = _nt(m); tc = N('ShaderNodeTexCoord'); al = []
    for d in ('X', 'Z'):
        w = N('ShaderNodeTexWave'); w.bands_direction = d; w.inputs['Scale'].default_value = hilo / 20; w.inputs['Distortion'].default_value = 1.4; w.inputs['Detail Scale'].default_value = 3; L(tc.outputs['Object'], w.inputs[0]); al.append(w.outputs[1])
    s = N('ShaderNodeMath'); s.operation = 'MULTIPLY'; L(al[0], s.inputs[0]); L(al[1], s.inputs[1]); L(_bulto(nt, _ruido(nt, 14, 4), .3, .004, _bulto(nt, s.outputs[0], .55, .0012)), b.inputs['Normal'])
    L(_rampa(nt, _ruido(nt, 160, 3), [(.3, c2 or tuple(v * .82 for v in c)), (.7, c)]), b.inputs['Base Color']); b.inputs['Sheen Weight'].default_value = pelo; b.inputs['Sheen Roughness'].default_value = .4; return m


def ceramica(n, c=(.86, .85, .82), rug=.09): return material(n, c, rug=rug, capa=.6, capa_rug=.03, sss=.05, canto=1.2)


# ---------- Tomas ----------
def tomar(TOMAS, preparar):
    """TOMAS: {nombre: (cámara, estado, proporción, (x0, y0, x1, y1) o None[, sube])}; la región es de 0 a 1 desde arriba a la izquierda y sale recortada; sube: cuánta imagen de más por arriba (0.6 = un 60 %), con el mismo encuadre abajo"""
    carpeta, ancho, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); pide = sys.argv[4:]; s = motor(spp) if not bpy.context.scene.world else bpy.context.scene; s.cycles.samples = spp; os.makedirs(carpeta, exist_ok=True)
    for n, (cam, estado, asp, reg, *mas) in TOMAS.items():
        if pide and not any(re.fullmatch(p, n) for p in pide): continue
        t = time.time(); preparar(estado); s.camera = cam; w = ancho if asp > 1 else round(ancho * .5625); s.render.resolution_x = w; sube = mas[0] if mas else 0; s.render.resolution_y = round(w / asp * (1 + sube)); cam.data.shift_y = sube / asp / 2; s.render.use_border = s.render.use_crop_to_border = bool(reg)
        if reg: s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = reg[0], reg[2], 1 - reg[3], 1 - reg[1]
        s.render.filepath = os.path.join(carpeta, n + '.png'); bpy.ops.render.render(write_still=True); print('toma', n, round(time.time() - t, 1), 's', flush=True)


def punto(cam, p, asp, ancho=1600):
    s = bpy.context.scene; s.render.resolution_x = ancho; s.render.resolution_y = round(ancho / asp); bpy.context.view_layer.update(); v = proy(s, cam, V(*p)); return [round(v.x, 5), round(1 - v.y, 5)]


TAM = {16 / 9: (1920, 1080), 4 / 5: (1080, 1350)}  # tamaño final de cada toma (python … 1920 …)


def region(cam, asp, pts, m=(0, 0, 0, 0)):
    """Rectángulo que encierra unos puntos 3D, en fracciones de la imagen y cuadrado a píxeles pares; m: margen en píxeles (izq, arriba, der, abajo)"""
    W, H = TAM[asp]; q = [punto(cam, p, asp, W) for p in pts]; x0, x1 = min(a for a, _ in q) * W - m[0], max(a for a, _ in q) * W + m[2]; y0, y1 = min(b for _, b in q) * H - m[1], max(b for _, b in q) * H + m[3]
    f = lambda v, t: max(0, min(t, 2 * round(v / 2))); e = 1e-6; return ((f(x0, W) + .01) / W, (f(y0, H) + .01) / H, (f(x1, W) + .01) / W, (f(y1, H) + .01) / H)


def cubo(x0, x1, d0, d1, h0, h1): return [(x, d, h) for x in (x0, x1) for d in (d0, d1) for h in (h0, h1)]


def apuntar(datos):
    """Guarda junto a las imágenes lo que la web necesita saber: dónde va cada recorte y por dónde pasa cada tubo"""
    import json; os.makedirs(sys.argv[1], exist_ok=True); json.dump(datos, open(os.path.join(sys.argv[1], 'datos.json'), 'w'), indent=1)
