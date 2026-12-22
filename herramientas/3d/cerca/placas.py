# PLACAS: tres módulos negros sobre teja y, debajo, en la pared, la batería y el inversor del despiece. De día y de noche.
from comun import *
import comun, random
s = motor(200); rr = random.Random(5)
P_ = traer('placas'); SUB = 2250; A = P_['A']; T0 = P_['T']; PL, PW, XS = P_['PL'], P_['PW'], P_['XS']
for n in ('estructura', 'protecciones', 'cableado'): bpy.data.collections[n].hide_render = True
bpy.context.view_layer.update(); CX = 620  # las placas, centradas en x = 0
for n in ('modulo_1', 'modulo_2', 'modulo_3'):
    for o in bpy.data.collections[n].objects: o.matrix_world = Matrix.Translation((CX * .001, 0, SUB * .001)) @ o.matrix_world
T = lambda x, q, k: (T0(x, q, k)[0], T0(x, q, k)[1], T0(x, q, k)[2] + SUB)
# célula negra de verdad: monocristalina, con los hilos finos y claros y el rombo entre obleas
def tono(n, c, rug, capa=.03): b = bpy.data.materials[n].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Coat Roughness'].default_value = capa
tono('celda', (.0045, .0050, .0085), .34); tono('fondo_c', (.30, .31, .33), .45); tono('hilo', (.40, .42, .46), .4); tono('marco', (.012, .012, .013), .34)
for n, k in (('celda', .30), ('fondo_c', .30), ('hilo', .25)): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = k; bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .25
# batería e inversor, contra la pared
PAR = -40; BX = P_['BX']; MB = Matrix.Translation(((-BX - 330 - 330) * .001, (P_['BD'] - 4) * .001, 0))
for n in ('bateria', 'inversor'):
    for o in bpy.data.collections[n].objects: o.matrix_world = MB @ o.matrix_world
MB2 = Matrix.Translation((0, -(PAR + 12) * .001, 0))
for n in ('bateria', 'inversor'):
    for o in bpy.data.collections[n].objects: o.matrix_world = MB2 @ o.matrix_world
bxc = -330  # centro de la torre
# --- pared encalada, zócalo de piedra, ventana encendida
c = coleccion('muro'); cal = yeso('cal', (.74, .71, .655), (.67, .635, .575), .9); WX, WZ = (820, 1720), (820, 1960)
X = [-6000, *WX, 6000]; Z = [-20, *WZ, 2420]; v = [V(x, PAR, z) for z in Z for x in X]; objeto('muro', v, [(j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4) for j in range(3) for i in range(3) if (i, j) != (1, 1)], cal, c, suave=False, recalcular=False)
for q in ((WX[0] - 5, WX[0], *WZ), (WX[1], WX[1] + 5, *WZ), (*WX, WZ[0] - 5, WZ[0]), (*WX, WZ[1], WZ[1] + 5)): caja('jamba', q[0], q[1], PAR - 260, PAR, q[2], q[3], cal, c, bis=0)
pie = material('pie', (.46, .40, .33), rug=.8, canto=3, grano=.3, escala=60); caja('alfeizar', WX[0] - 50, WX[1] + 50, PAR - 200, PAR + 45, WZ[0] - 42, WZ[0], pie, c, bis=4)
alu = material('alu_n', (.022, .022, .024), rug=.38, metal=.5, canto=1); vd = material('vd', (1, 1, 1), rug=0, trans=1, ior=1.08); m = (WX[0] + WX[1]) / 2
for a, b, p, q in ((WX[0], WX[0] + 48, *WZ), (WX[1] - 48, WX[1], *WZ), (*WX, WZ[0], WZ[0] + 48), (*WX, WZ[1] - 48, WZ[1]), (m - 30, m + 30, *WZ)): caja('marco_v', a, b, PAR - 170, PAR - 110, p, q, alu, c, bis=1)
caja('vidrio', WX[0] + 40, WX[1] - 40, PAR - 146, PAR - 140, WZ[0] + 40, WZ[1] - 40, vd, c, bis=0)
vis = material('visillo', (.80, .74, .64), rug=.95); vis.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .45; vis.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .60, .28, 1); NP = 200; v = [V(WX[0] - 60 + (WX[1] - WX[0] + 120) * i / NP, PAR - 300 + 20 * sin(i * .55) + 7 * sin(i * .23), z) for z in (WZ[0] - 60, WZ[1] + 60) for i in range(NP + 1)]; objeto('visillo', v, [(i, i + 1, NP + 2 + i, NP + 1 + i) for i in range(NP)], vis, c, ang=80)
caja('cuarto', WX[0] - 500, WX[1] + 500, PAR - 2300, PAR - 2290, 0, 2800, material('cuarto', (.60, .42, .26), rug=.9), c, bis=0)
# --- alero: tablero, canes de madera y canalón
AL = 28; bajo = roble('bajo', .62, 'y', .55); can = roble('can', .55, 'y', .5); EH = lambda q, k: T(0, q, k)
S0, S1 = -230, PL + 420
def losa(n, x0, x1, s0, s1, k0, k1, m, c): v = [V(*T(x, q, k)) for x in (x0, x1) for q in (s0, s1) for k in (k0, k1)]; return objeto(n, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, c)
c = coleccion('tejado'); TEJ = -150; losa('tablero', -6000, 6000, S0 + 60, S1, TEJ - 60, TEJ - 30, bajo, c)
for i in range(-9, 10): o = losa('can', i * 620 - 45, i * 620 + 45, S0 + 90, S1, TEJ - 200, TEJ - 60, can, c); bisel(o, 5, 2)
# tejas curvas, canal y cobija, cada una con su tono, su giro y su mancha
ts = []
for i, (a, b) in enumerate((((.40, .205, .115), (.30, .145, .08)), ((.47, .26, .15), (.36, .19, .11)), ((.34, .17, .10), (.44, .25, .155)), ((.50, .33, .21), (.38, .23, .145)))):
    m = material(f'teja{i}', a, rug=.82, canto=1.5); nt = m.node_tree; b_ = nt.nodes['Principled BSDF']; nt.links.new(comun._rampa(nt, comun._ruido(nt, 7, 8, .65), [(.30, b), (.52, a), (.72, tuple(min(1, k * 1.35) for k in a))]), b_.inputs['Base Color']); be = next(n for n in nt.nodes if n.type == 'BEVEL'); nt.links.new(comun._bulto(nt, comun._ruido(nt, 90, 6, .7), .5, .002, be.outputs[0]), b_.inputs['Normal']); ts.append(m)
PASO, FIL, NS = 232, 345, 14
for cob in (0, 1):
    V_, F_, mi = [], [], []
    for i in range(-26, 27):
        for j in range(int((S1 - S0) / FIL) + 1):
            s0 = S0 + j * FIL; s1 = s0 + FIL + 85; x = (i + (.5 if cob else 0)) * PASO + rr.gauss(0, 2.5); g = rr.gauss(0, .006); k = len(V_); t = rr.choice((0, 0, 1, 1, 2, 3)); r0, r1 = (104, 86) if cob else (92, 104); dz = rr.gauss(0, 1.5)
            for q, r, z in ((s0, r0, 34 if cob else 62), (s1, r1, 12 if cob else 40)):
                for e in (0, 14):
                    for a in range(NS + 1): an = pi * a / NS; sg = 1 if cob else -1; V_.append(V(*T(x + (q - s0) * g + cos(an) * (r - e), q, TEJ - 20 + dz + z + sg * sin(an) * (r - e) * .80 + (0 if cob else 22))))
            n = NS + 1
            for a in range(NS): F_ += [(k + a, k + a + 1, k + 2 * n + a + 1, k + 2 * n + a), (k + n + a, k + 3 * n + a, k + 3 * n + a + 1, k + n + a + 1), (k + a, k + n + a, k + n + a + 1, k + a + 1)]; mi += [t] * 3
    o = objeto('tejas', V_, F_, ts[0], c, ang=50, recalcular=False); [o.data.materials.append(m) for m in ts[1:]]; o.data.polygons.foreach_set('material_index', mi) if len(mi) == len(o.data.polygons) else None
# raíles y grapas de aluminio
c = coleccion('railes'); al = material('al', (.78, .79, .81), rug=.30, metal=1, canto=1.5); a0 = min(XS) + CX
for q in (330, PL - 330):
    losa('rail', a0 - 60, -a0 + 60, q - 20, q + 20, -52, -4, al, c)
    for x in [XS[0] - 11] + [k + PW + 11 for k in XS]: o = losa('grapa', x + CX - 20, x + CX + 20, q - 30, q + 30, -4, 40, al, c); bisel(o, 2, 2)
# --- tubo por la pared: del alero al inversor
c = coleccion('tubo'); gr = material('tubo_g', (.62, .62, .61), rug=.45, canto=.5); IH = 62 + 3 * 292; tx = bxc + 330 + 90; ALE = 2290
RUTA = [V(tx, PAR + 22, ALE), V(tx, PAR + 22, IH + 330), V(tx - 6, PAR + 22, IH + 262), V(tx - 40, PAR + 24, IH + 236), V(tx - 100, PAR + 40, IH + 232)]; barrido('tubo', suavizar(RUTA, 14), 11, gr, c, n=24)
R2 = [V(tx, PAR + 22, IH + 150), V(tx + 260, PAR + 22, IH + 150)]
for h in (ALE - 200, 1700, 1420): caja('brida', tx - 20, tx + 20, PAR, PAR + 36, h - 8, h + 8, gr, c, bis=2)
barrido('tubo2', suavizar([V(tx - 100, PAR + 40, IH + 120), V(tx + 60, PAR + 24, IH + 120), V(tx + 120, PAR + 22, IH + 120), V(WX[0] - 130, PAR + 22, IH + 120)], 10), 11, gr, c, n=24); caja('cajetin', WX[0] - 180, WX[0] - 90, PAR, PAR + 38, IH + 75, IH + 165, gr, c, bis=5, seg=3)
# --- suelo de barro y una maceta de lavanda
c = coleccion('suelo'); sb = [material(f'sb{i}', k, rug=.7, canto=2, grano=.3, escala=70) for i, k in enumerate(((.36, .19, .11), (.32, .165, .095), (.40, .22, .13)))]; caja('junta_s', -6000, 6000, PAR, 5000, -30, -4, material('js', (.35, .31, .26), rug=.95), c, bis=0)
for i in range(-14, 15):
    for j in range(12): caja('baldosa', i * 300 - 146, i * 300 + 146, PAR + 4 + j * 300, PAR + 296 + j * 300, -30, rr.uniform(-1, 1), rr.choice(sb), c, bis=3)
ma = coleccion('maceta'); barr = material('barro_m', (.42, .22, .125), rug=.8, canto=2, grano=.3, escala=90); mx, md = -1330, 330; torno('maceta', [(0, 0), (0, 120), (10, 128), (250, 165), (262, 182), (300, 184), (304, 178), (300, 164), (240, 150), (240, 0)], V(mx, md, 0), (0, 0, 1), barr, ma, n=96)
tal = material('tallo', (.20, .26, .13), rug=.7); flo = material('flor', (.27, .17, .44), rug=.8); hoj = material('hoja', (.22, .29, .17), rug=.7); Vt, Ft, Vf, Ff = [], [], [], []
def varilla(V_, F_, a, b, r0, r1, n=5):
    d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); k = len(V_); V_ += [a + (u * cos(2 * pi * i / n) + w * sin(2 * pi * i / n)) * r0 for i in range(n)] + [b + (u * cos(2 * pi * i / n) + w * sin(2 * pi * i / n)) * r1 for i in range(n)]; F_ += [(k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for i in range(n)]
for i in range(230):
    a = rr.uniform(0, 6.283); r = 120 * rr.random() ** .5; inc = r / 120 * .62 + rr.gauss(0, .08); l = rr.uniform(300, 520); b0 = V(mx + r * cos(a), md + r * sin(a), 240); d = Vector((cos(a) * sin(inc), -sin(a) * sin(inc), cos(inc))); b1 = b0 + d * l * .001; varilla(Vt, Ft, b0, b1, .0013, .0009)
    for k in range(12):
        q = b1 - d * (.085 * k / 12); 
        for z in range(4): an = z * 1.57 + k * .8; u = d.orthogonal().normalized(); w = d.cross(u); e = (u * cos(an) + w * sin(an)); varilla(Vf, Ff, q, q + e * .0075 + d * .006, .0022, .0032, 4)
    for k in range(7): q = b0 + d * l * .001 * rr.uniform(.05, .55); e = Vector((rr.gauss(0, 1), rr.gauss(0, 1), .9)).normalized(); varilla(Vt, Ft, q, q + e * .045, .0018, .0006, 4)
objeto('tallos', Vt, Ft, hoj, ma, recalcular=False, suave=False); objeto('flores', Vf, Ff, flo, ma, recalcular=False, suave=False)
# --- luces: el sol de la tarde, o la luna y la ventana encendida
SOL = bpy.data.lights.new('sol', 'SUN'); SOL.angle = .010; so = bpy.data.objects.new('sol', SOL); bpy.context.scene.collection.objects.link(so)
W = s.world.node_tree; N, L = W.nodes.new, W.links.new; tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'], sp.inputs[0]); mr = N('ShaderNodeMapRange'); L(sp.outputs['Z'], mr.inputs[0]); ra = N('ShaderNodeValToRGB'); L(mr.outputs[0], ra.inputs[0]); L(ra.outputs[0], W.nodes['Background'].inputs[0]); RE = ra.color_ramp.elements; RE.new(.35)
# cielo para la cámara (de día azul; de noche, casi negro, con estrellas) y otro más oscuro para los reflejos de las placas
bg = W.nodes['Background']; lp = N('ShaderNodeLightPath'); cie = N('ShaderNodeBackground'); L(ra.outputs[0], cie.inputs[0]); refl = N('ShaderNodeBackground'); L(ra.outputs[0], refl.inputs[0]); m1 = N('ShaderNodeMixShader'); m2 = N('ShaderNodeMixShader'); L(lp.outputs['Is Glossy Ray'], m1.inputs[0]); L(bg.outputs[0], m1.inputs[1]); L(refl.outputs[0], m1.inputs[2]); L(lp.outputs['Is Camera Ray'], m2.inputs[0]); L(m1.outputs[0], m2.inputs[1]); L(cie.outputs[0], m2.inputs[2]); L(m2.outputs[0], next(n for n in W.nodes if n.type == 'OUTPUT_WORLD').inputs[0])
vo = N('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 210; L(tc.outputs['Generated'], vo.inputs['Vector']); es = N('ShaderNodeMath'); es.operation = 'LESS_THAN'; es.inputs[1].default_value = .055; L(vo.outputs['Distance'], es.inputs[0]); se = N('ShaderNodeSeparateColor'); L(vo.outputs['Color'], se.inputs[0]); p4 = N('ShaderNodeMath'); p4.operation = 'POWER'; p4.inputs[1].default_value = 5; L(se.outputs[0], p4.inputs[0]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(es.outputs[0], mu.inputs[0]); L(p4.outputs[0], mu.inputs[1]); est = N('ShaderNodeMath'); est.operation = 'MULTIPLY'; L(mu.outputs[0], est.inputs[0]); est.inputs[1].default_value = 0; ad = N('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs[0].default_value = 1; L(ra.outputs[0], ad.inputs[6]); L(est.outputs[0], ad.inputs[7]); L(ad.outputs[2], cie.inputs[0])
vent = luz('vent', ((WX[0] + WX[1]) / 2, PAR - 1300, 1900), ((WX[0] + WX[1]) / 2, PAR - 300, 1350), 900, 900, (1, .62, .30), 0); fuera = luz('fuera', ((WX[0] + WX[1]) / 2, PAR + 30, 1400), ((WX[0] + WX[1]) / 2, 900, 1250), 800, 1000, (1, .66, .36), 0); apl = luz('apl', (bxc - 700, PAR + 90, 2080), (bxc - 700, PAR + 40, 0), 60, 60, (1, .66, .36), 0, 150)
def E_(n, f): bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = f
ss = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(max(0, min(1, (t - a) / (b - a)))); mz = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
CIELO = (((.62, .66, .70), (.42, .56, .80), (.14, .28, .62)), ((1, .46, .20), (.62, .36, .34), (.12, .17, .40)), ((.10, .12, .20), (.06, .09, .20), (.02, .035, .10)))
def estado(e):
    """t: 0 a media tarde, .5 la puesta de sol, 1 de noche"""
    t = e['t']; dia = 1 - ss(.10, .56, t); luna = ss(.62, 1, t); casa = ss(.52, .80, t); o = ss(0, .5, t); n = ss(.5, 1, t); lp = lambda a, b, c: a + (b - a) * o + (c - b) * n
    if t < .6: SOL.energy = 4.6 * dia; SOL.color = mz((1, .87, .70), (1, .42, .14), ss(.05, .45, t)); so.rotation_euler = Vector((.60 + .10 * o, .62, -.62 + .54 * ss(0, .56, t))).to_track_quat('-Z', 'Y').to_euler()
    else: SOL.energy = .42 * luna; SOL.color = (.55, .70, 1); so.rotation_euler = Vector((-.5, .62, -.60)).to_track_quat('-Z', 'Y').to_euler()
    for q, p, a, b, c in zip(RE, (0, .35, 1), *CIELO): q.position = p; q.color = (*mz(mz(a, b, o), c, n), 1)
    W.nodes['Background'].inputs[1].default_value = lp(.55, .42, .30); vent.data.energy = 6 * casa; fuera.data.energy = 7 * casa; E_('visillo', .62 * casa); cie.inputs[1].default_value = lp(.62, .5, .16); refl.inputs[1].default_value = lp(.22, .35, .34); est.inputs[1].default_value = 9 * ss(.8, 1, t); E_('led', 4 - 1.5 * t); E_('luzp', 2.4 - 1.2 * t); s.view_settings.exposure = lp(-.25, .05, .35)
    for q in ('celda', 'fondo_c'): bpy.data.materials[q].node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = .30 + .25 * n
CH = camara('h', (180, 200, 1990), 5000, 14, 11, 50); CV = camara('v', (-60, 200, 1980), 2560, 12, 11, 62)
TOMAS, DATOS, NT = {}, {}, 16
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    TOMAS[f'dia-{a}'] = (cam, dict(t=0), asp, None); TOMAS[f'noche-{a}'] = (cam, dict(t=1), asp, None)
    for k in range(1, NT): TOMAS[f'cae-{a}-{k:02d}'] = (cam, dict(t=k / NT), asp, None)
    tr = lambda P: [punto(cam, (p[0] / .001, -p[1] / .001, p[2] / .001), asp) for p in P]
    DATOS[a] = dict(baja=tr(suavizar(RUTA, 6)), casa=tr([V(tx - 100, PAR + 40, IH + 120), V(tx + 60, PAR + 24, IH + 120), V(tx + 120, PAR + 22, IH + 120), V(WX[0] - 180, PAR + 22, IH + 120)]))
if __name__ == '__main__': apuntar(DATOS); tomar(TOMAS, estado)
