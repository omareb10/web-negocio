# LUZ: el cuadro terminado, empotrado en una pared enlucida, con un aplique encima. El diferencial baja y la luz se va.
from comun import *
s = motor(200)
C = traer('cuadro'); FD = 58  # la caja va empotrada: su borde, a ras de pared
for o in list(bpy.data.objects): o.matrix_world = Matrix.Translation((0, FD * .001, 0)) @ o.matrix_world
C['INI'].update({n: bpy.data.objects[n].matrix_world.copy() for n in C['INI']})
bpy.context.view_layer.update()
def poner(n, g):
    for grupo, piv in C['PALANCAS'][n]:
        p = piv + Vector((0, FD * .001, 0))
        for o in grupo: o.matrix_world = Matrix.Translation(p) @ Matrix.Rotation(radians(g), 4, 'X') @ Matrix.Translation(-p) @ C['INI'][o.name]
# pared con su hueco
c = coleccion('pared'); pared = yeso('yeso'); W, H, w, h = 2600, 1700, 150.5, 128.5; X = [-W, -w, w, W]; Z = [-H, -h, h, H]; v = [V(x, 0, z) for z in Z for x in X]
objeto('pared', v, [(j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4) for j in range(3) for i in range(3) if (i, j) != (1, 1)], pared, c, suave=False, recalcular=False)
# embellecedor ancho de la tapa, como el de un cuadro de empotrar, y tornillos de estrella
blanco = bpy.data.materials['blanco']; t = bpy.data.collections['tapa']; RR = lambda k, r: rrect(-150 + k, 150 - k, -128 + k, 128 - k, r, 12)
loft('marco_t', [(RR(-13, 15), 0), (RR(-13, 15), 3), (RR(-12, 14), 5), (RR(-3, 11), 7.5), (RR(0, 10), 8.2), (RR(3, 9), 5)], blanco, t, ang=40)
zin = bpy.data.materials['zinc']
for x in (-112, 112):
    for q in (-104, 104):
        cilindro('tor', V(x, 71.3 - FD, q), (0, -1, 0), 4.6, 1.3, zin, t, bis=.5, seg=3)
        for a in (0, 1): caja('cruz', x - (3 if a else .55), x + (3 if a else .55), 72.5 - FD, 72.75 - FD, q - (.55 if a else 3), q + (.55 if a else 3), bpy.data.materials['hueco'], t, bis=0)
# rótulos bajo cada aparato
tinta = bpy.data.materials['tinta']; X0, MOD = -105, 17.5; papel = material('papel', (.86, .86, .84), rug=.6)
caja('tira', X0, X0 + 11 * MOD, 71.35 - FD, 71.6 - FD, -39.5, -28.5, papel, t, bis=0)
for k, n, txt in ((1, 2, 'GENERAL'), (3, 2, 'SOBRETENS.'), (5, 2, 'DIFERENCIAL'), (6.5, 1, 'LUZ'), (7.5, 1, 'ENCHUFES'), (8.5, 1, 'COCINA'), (9.5, 1, 'LAVADORA'), (10.5, 1, 'BAÑO')): letra('rot', txt, X0 + k * MOD, 71.75 - FD, -34, 4.9 if n == 2 else 3.5, tinta, t)
# aplique: medio cilindro de latón satinado que baña la pared hacia arriba y hacia abajo
c = coleccion('aplique'); lat = material('lat', (.62, .42, .20), rug=.3, metal=1, canto=.6); cal = material('calido', (1, .85, .65), rug=.5, emision=(1, .70, .40), fuerza=0)
AX, AH = 0, 262; a = [radians(k) for k in range(0, 181, 6)]; pf = [(AX + 46 * cos(q), 12 + 46 * sin(q)) for q in a]
v = [V(x, d, z) for z in (AH - 55, AH + 55) for x, d in pf] + [V(AX + (x - AX) * .95, 12 + (d - 12) * .95, z) for z in (AH - 55, AH + 55) for x, d in pf]; n = len(pf); f = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)] + [(2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1) for i in range(n - 1)] + [(i, 2 * n + i, 2 * n + i + 1, i + 1) for i in range(n - 1)] + [(n + i, n + i + 1, 3 * n + i + 1, 3 * n + i) for i in range(n - 1)]
objeto('ap', v, f, lat, c); caja('ap_base', AX - 46, AX + 46, 0, 12, AH - 55, AH + 55, lat, c, bis=1)
cilindro('foco', V(AX, 34, AH - 18), (0, 0, 1), 20, 30, cal, c, bis=2)
calida = [luz('abajo', (AX, 34, AH - 24), (AX, 26, -400), 34, 34, (1, .70, .42), 1.5, 120), luz('arriba', (AX, 34, AH + 24), (AX, 26, 900), 34, 34, (1, .70, .42), 1.5, 120), luz('sala', (900, 1500, 900), (0, 0, 0), 900, 900, (1, .78, .55), 12)]
tarde = luz('tarde', (-1700, 1300, 500), (0, 0, 0), 900, 1500, (.52, .68, 1), 7)
ambiente('interior', .05)
def estado(e):
    on = e['luz']; [setattr(l, 'hide_render', not on) for l in calida]; cal.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 22 if on else 0; tarde.data.energy = 7 if on else 11
    for n in ('general', 'diferencial', 'magnetos'): poner(n, e.get(n, -38))
    C['led'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2 if on else 0
CH = camara('h', (-6, 0, 12), 590, 15, 3, 70); CV = camara('v', (2, 0, 16), 346, 9, 2, 80)
TOMAS, DATOS, NL = {}, {}, 6
for a, cam, asp in (('h', CH, 16 / 9), ('v', CV, 4 / 5)):
    D = DATOS[a] = {}
    for n, e in (('on', dict(luz=1)), ('salta', dict(luz=0, diferencial=38)), ('off', dict(luz=0, general=38))): TOMAS[f'{n}-{a}'] = (cam, e, asp, None)
    for p, x0, x1, est in (('diferencial', -38, 3, 'salta'), ('general', -108, -67, 'off')):  # la palanca que baja, con luz y a oscuras
        r = D[p] = region(cam, asp, cubo(x0, x1, 70 - FD, 98 - FD, -31, 27))
        for k in range(1, NL):
            for l, b in ((1, 'on'), (0, est)): TOMAS[f'{p}-{b}-{a}-{k}'] = (cam, {'luz': l, p: -38 + 76 * k / NL}, asp, r)
if __name__ == '__main__': apuntar(DATOS); tomar(TOMAS, estado)
