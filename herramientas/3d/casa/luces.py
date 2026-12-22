# Las lámparas de la casa, por habitaciones. Las usan render.py (portada) y web.py (casa interactiva), que definen area() y punto().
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
