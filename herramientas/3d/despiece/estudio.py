# Estudio de luz y cámara del despiece: fondo negro, luz principal suave, contornos fríos y un toque cálido (el dorado de la marca).
import bpy
from math import radians, sin, cos, tan
from mathutils import Vector

CENTRO = Vector((0, -0.105, 0.145))
AZ, EL, FOV = 30.0, 13.0, 20.0        # giro (hacia la derecha), altura y apertura de la cámara


def render(muestras=64, ruido=0.02):
    s = bpy.context.scene; s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices:
        d.use = d.type == 'METAL'
    c = s.cycles; c.device = 'GPU'; c.samples = muestras; c.use_adaptive_sampling = True; c.adaptive_threshold = ruido
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_use_gpu = True
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 10; c.diffuse_bounces = 5; c.glossy_bounces = 6; c.transparent_max_bounces = 24; c.transmission_bounces = 6
    c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'
    s.render.use_persistent_data = True; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.look = 'None'; s.view_settings.exposure = 0
    w = bpy.data.worlds.new('mundo'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.0, 0.0, 0.0, 1)
    return s


def luz(nombre, pos, hacia, w, h, color, potencia, difusa=1.0, espec=1.0, apertura=180, para=None):
    l = bpy.data.lights.new(nombre, 'AREA'); l.shape = 'RECTANGLE'; l.size = w; l.size_y = h
    l.energy = potencia; l.color = color; l.diffuse_factor = difusa; l.specular_factor = espec; l.spread = radians(apertura)
    o = bpy.data.objects.new(nombre, l); bpy.context.scene.collection.objects.link(o)
    o.location = Vector(pos); o.rotation_euler = (Vector(hacia) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    if para:                                     # luz enlazada: solo la reciben esas piezas
        g = bpy.data.collections.new('luz_' + nombre)
        for p in para:
            for q in bpy.data.collections[p].objects:
                g.objects.link(q)
        o.light_linking.receiver_collection = g
    return o


def abrir_lama(grados):
    """Gira la lama sobre su eje de atrás: el borde de arriba sale hacia delante y baja."""
    from math import radians as r
    from mathutils import Matrix
    piv = Vector((0, -0.1506, 0.0046)); M = Matrix.Translation(piv) @ Matrix.Rotation(r(grados), 4, 'X') @ Matrix.Translation(-piv)
    for q in bpy.data.collections['lama'].objects:
        q.matrix_world = M @ q.matrix_world


CERRADO = ('bd_', 'ba_', 'mo_c', 'mo_s', 'pl_', 'ch_cuna')


def cerrar(si=True):
    """Split ya cerrado: la boca llega al borde derecho y no se ven ni la electrónica por dentro ni el cobre por la junta del panel."""
    bpy.data.collections['fondo_boca'].hide_render = not si
    for q in bpy.data.objects:
        if q.name.startswith(CERRADO) and not q.name.startswith(('bd_canal', 'bd_nervio')) or (q.name.startswith('ch_lado') and max(v.co.x for v in q.data.vertices) > 0):
            q.hide_render = si


def encender(fuerza=5.0):
    bpy.data.materials['vidrio'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = fuerza


METALES = ('bateria', 'motor', 'turbina')


def luces():
    # y negativo = hacia quien mira. Las que llevan «para» solo iluminan esas piezas (igual sueltas que montadas).
    luz('principal', (-1.25, -2.7, 1.55), (0, -0.1, 0.12), 1.7, 1.3, (1.0, 0.99, 0.975), 92)
    luz('relleno', (2.2, -2.3, 0.4), (0, -0.1, 0.12), 1.4, 1.6, (0.88, 0.93, 1.0), 8)
    luz('cenital', (0.0, 0.05, 1.9), (0, -0.1, 0.1), 2.6, 0.5, (0.90, 0.94, 1.0), 17)
    luz('contorno_i', (-1.7, 1.0, 0.75), (-0.2, -0.05, 0.15), 0.35, 1.7, (0.74, 0.85, 1.0), 46)
    luz('contorno_d', (1.75, 0.75, 0.7), (0.2, -0.05, 0.15), 0.35, 1.7, (0.78, 0.87, 1.0), 24)
    luz('calida', (1.5, -1.0, -0.9), (0.1, -0.1, 0.12), 1.3, 0.35, (1.0, 0.66, 0.30), 11, para=METALES)
    # paneles que solo se ven reflejados: dan volumen al plástico brillante, al cristal y a las palas
    luz('reflejo', (-2.0, -2.6, -0.35), (0.1, -0.15, 0.1), 0.9, 1.5, (0.93, 0.96, 1.0), 9, difusa=0)
    luz('interior', (0.9, -2.4, 1.2), (0.3, -0.15, 0.15), 0.9, 0.9, (1.0, 0.99, 0.97), 24, para=('placa',))
    luz('palas', (-0.4, -2.2, 0.2), (-0.05, -0.1, 0.12), 2.2, 0.5, (0.90, 0.95, 1.0), 16, para=('turbina',))


def camara(ancho=1.2, aspecto=1.6, az=AZ, el=EL, fov=FOV, centro=CENTRO):
    s = bpy.context.scene
    cd = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cd); s.collection.objects.link(co); s.camera = co
    cd.sensor_fit = 'HORIZONTAL'; cd.angle = radians(fov); cd.clip_start = 0.05; cd.clip_end = 50
    d = (ancho / 2) / tan(radians(fov) / 2)
    v = Vector((sin(radians(az)) * cos(radians(el)), -cos(radians(az)) * cos(radians(el)), sin(radians(el))))
    co.location = Vector(centro) + v * d
    co.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
    return co


def solo(nombres):
    """Deja visibles solo las piezas de la lista."""
    for c in bpy.context.scene.collection.children:
        c.hide_render = c.name not in nombres
