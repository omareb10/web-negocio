# Piezas que solo existen en la casa interactiva. Se ejecuta dentro de modelo.py (WEB=1), con sus mismas funciones y materiales.
gris = mat('gris', (.30, .31, .33), .45); negro = mat('negro', (.02, .02, .022), .35); azul = mat('azul', (.02, .10, .42), .35); verde_led = mat('verde_led', (.10, .85, .40), .4)
acero2 = mat('acero2', (.62, .63, .65), .28, 1)
# --- inversor y batería, en la fachada, junto a la bajante ---
caja('inversor', -.30, .16, -.20, -.02, 1.62, 2.08, blanco, 'inversor', .03); caja('inv_pant', -.17, .03, -.204, -.198, 1.84, 1.93, negro, 'inversor'); caja('inv_led', -.16, -.02, -.206, -.203, 1.875, 1.89, verde_led, 'inversor')
caja('bateria', -.40, .26, -.21, -.02, .30, 1.38, blanco, 'bateria', .035); caja('bat_junta', -.402, .262, -.213, -.03, .995, 1.003, gris, 'bateria')
# --- cuadro eléctrico: caja abierta, aparatos y puerta aparte ---
c = 'electrico'; Y0, Y1, Z0_, Z1_ = 1.50, 2.10, 1.48, 2.02
crema = mat('crema', (.60, .60, .58), .42); gris2 = mat('gris2', (.36, .37, .39), .5); rotulo = mat('rotulo', (.10, .10, .11), .6); ambar = mat('ambar', (.85, .50, .06), .4)
caja('cu_fondo', -2.295, -2.27, Y0, Y1, Z0_, Z1_, blanco, c)
for q in ((Y0, Y0 + .018, Z0_, Z1_), (Y1 - .018, Y1, Z0_, Z1_), (Y0, Y1, Z0_, Z0_ + .018), (Y0, Y1, Z1_ - .018, Z1_)): caja('cu_borde', -2.29, -2.186, *q, blanco, c)
y = Y0 + .062; zc = 1.75; YF = y + 3 * .080 + 5 * .044
muro('cu_tapa', 'y', Y0 + .018, Y1 - .018, -2.216, -2.206, Z0_ + .018, Z1_ - .018, [(y - .006, YF + .004, zc - .046, zc + .046)], blanco, c); caja('cu_negro', -2.236, -2.226, y - .01, YF + .01, zc - .05, zc + .05, negro, c)
for a in (Y0 + .04, Y1 - .04):
    for b in (Z0_ + .04, Z1_ - .04): tubo('cu_tornillo', [(-2.207, a, b), (-2.2035, a, b)], .0075, gris2, c)
for k, w in enumerate(('general', 'sobre', 'dif', 'm1', 'm2', 'm3', 'm4', 'm5')):
    g = .080 if k < 3 else .044; a, b = y + .0015, y + g - .0015; caja('cu_mod', -2.226, -2.203, a, b, zc - .044, zc + .044, crema, c); caja('cu_nariz', -2.203, -2.196, a, b, zc - .026, zc + .026, blanco, c)
    for q in range(2 if k < 3 else 1): caja('cu_rotulo', -2.203, -2.2024, a + .008 + q * .036, a + .030 + q * .036, zc + .032, zc + .035, rotulo, c); caja('cu_rotulo', -2.203, -2.2024, a + .008 + q * .036, a + .022 + q * .036, zc + .037, zc + .039, rotulo, c); caja('cu_rotulo', -2.203, -2.2024, a + .010 + q * .036, a + .028 + q * .036, zc - .037, zc - .034, rotulo, c)
    if w == 'sobre':
        for q in (0, .036): caja('cu_vis', -2.196, -2.1945, a + .010 + q, a + .030 + q, zc - .010, zc + .010, verde_led, c)
    elif w == 'dif': caja('palanca_dif', -2.198, -2.166, a + .008, a + .042, zc + .000, zc + .022, azul, 'palanca'); caja('cu_test', -2.196, -2.189, a + .055, a + .069, zc - .008, zc + .008, ambar, c)
    else: caja('cu_pal', -2.198, -2.168, a + .007, b - .007, zc + .002, zc + .022, negro, c)
    y += g
caja('cu_puerta', -2.19, -2.176, Y0, Y1, Z0_, Z1_, blanco, 'cuadro_puerta')
# --- termo de agua caliente, en la cocina ---
c = 'cocina'; cil('termo', -2.74, 4.13, 1.46, 2.36, .225, blanco, c, 40); disco('termo_t', (-2.74, 4.13, 2.36), (0, 0, 1), 0, .20, .02, blanco, c); disco('termo_b', (-2.74, 4.13, 1.46), (0, 0, -1), 0, .20, .02, gris, c); caja('termo_p', -2.77, -2.71, 3.895, 3.91, 1.60, 1.63, verde_led, c)
# --- llave general del agua ---
c = 'llave'; cil('llave_c', -2.62, .72, .50, .68, .040, acero2, c, 20); cil('llave_c', -2.62, .72, .49, .53, .048, acero2, c, 20); cil('llave_c', -2.62, .72, .65, .69, .048, acero2, c, 20); tubo('llave_v', [(-2.62, .72, .59), (-2.62, .62, .59)], .022, acero2, c); caja('palanca_agua', -2.638, -2.602, .600, .622, .575, .80, azul, 'palanca_agua', .008)
