# NOCHE.md · estado del encargo de la noche

Encargo completo, tal cual lo escribió Omar: `.hallmark/noche/encargo.md`. Para retomar: «sigue».
Rama: `noche` (sale de `clima-despiece`). Solo commits locales. Nada de push ni tocar `main` o `version-iphone`.

## Estado

| Bloque | Estado |
|---|---|
| 0. Split desmontado | Hecho: guardado en `clima-despiece` y montado en `noche` |
| 1. Portada nueva | Hecho: A (casa que se enciende) puesta; B (interruptor) en `portada-b.html` |
| 2. Cuadro, grifo y placas desmontados | Hecho |
| 3. Casa 3D interactiva | Hecho |
| 4. Calculadora | Hecho |
| 5. Reseñas y sugerencias | Hecho |
| 6. Cable de luz | Hecho |
| 7. ¿Qué te pasa? | Hecho |
| 8. Acabado profesional | Hecho |

## Decisiones tomadas

- Split: al listado le faltaba el chasis (la parte trasera que va a la pared). Está dibujado, sin texto, porque pediste ocho frases.
- Móvil: un texto cada vez, arriba, donde no lo tapa el dedo; la pieza de la que se habla se queda encendida.
- Portada: ninguna foto de `img/trabajos` da la calidad para pantalla grande (son de móvil, 1.350 px de ancho). Va en 3D.

- Portada A puesta y B guardada: en la A se ve de un vistazo todo lo que hacéis (placas, luz, agua, clima). Para poner la B: `node .hallmark/noche/portada-b.mjs --poner`.
- Titular: «Luz, agua y clima. Bien hecho.» Se conserva vuestro «Bien hecho.».
- Todos los botones principales pasan de azul a dorado con texto oscuro, para que la portada y el resto sean la misma web. Está en `tokens.css` (`--c-btn`).
- La franja gris tenía la frase «Presupuesto gratis y sin compromiso»: «gratis» ha pasado al botón de la portada.
- La foto de Karim sale de la portada, pero sigue en Trabajos y como imagen del negocio para Google (ahí no conviene una casa en 3D, que no es un trabajo vuestro).

- Cuadro: caja de 12 módulos con el orden habitual en una vivienda: general 25 A, sobretensiones, diferencial de 30 mA y cinco magnetotérmicos (C10, C16, C25, C20 y C16). **Que Karim lo mire**: es el único dibujo con calibres a la vista.
- Placas: las protecciones se montan antes que la batería, y el inversor al final, porque va encima de ella.
- Fontanería: antes había un calentador; ahora, el grifo. El titular «Agua caliente, cuando la necesitas» se queda.

- Casa interactiva: es la misma casa de la portada. La luz de cada lámpara está calculada en Blender y el navegador la mezcla; el sol y las sombras son en directo. Va detrás de Energía solar, sin mover nada. Pesa 0,85 MB en ordenador y 0,72 MB en móvil (librería incluida) y solo se descarga al acercarse.
- La batería y el consumo de la casa son un ejemplo de un día de sol, y lo pone. No hay ni un kilovatio inventado.
- Calculadora: **la web publicada no enseña precios mientras haya alguno en PENDIENTE**; manda las respuestas por WhatsApp. En este ordenador sí salen, con el aviso.
- Reseñas: se publican desde `resenas.js`, y solo si pone `permiso: true`. El enlace de Google está preparado y vacío.

- Cable: sigue el orden que ya tiene la página (split, cuadro, grifo, placas), no el del encargo (cuadro, tubería, split, placas), para no mover secciones. En Contacto hay un botón nuevo, «Pedir presupuesto»: ahí se enchufa.
- Arreglado un fallo del bloque 2: en el grifo y las placas, al encajar la última pieza, el resto desaparecía un momento.

- «¿Qué te pasa?» es un botón dentro de la casa, no una sección más. Si el móvil no puede con el 3D, salen los mismos consejos en una lista.

## Medidas (primera visita, 4G simulado de 9 Mb/s)

| | Ordenador | Móvil |
|---|---|---|
| Antes: página entera | 8,98 MB | 7,23 MB |
| Antes: al abrir (2,5 s después) | 0,33 MB (1,96 MB) | 0,30 MB (1,76 MB) |
| Antes: LCP | 704 ms | 680 ms |
| **Ahora: página entera** | **6,17 MB** | **4,60 MB** |
| **Ahora: al abrir (2,5 s después)** | **1,21 MB (2,15 MB)** | **0,65 MB (1,09 MB)** |
| **Ahora: LCP** | **588 ms** | **580 ms** |
| Cuadro: fotogramas → piezas | 1,6 → 0,42 MB | 1,0 → 0,25 MB |
| Grifo: fotogramas → piezas | 1,4 → 0,48 MB | 0,9 → 0,28 MB |
| Placas: fotogramas → piezas | 2,2 → 0,48 MB | 1,3 → 0,27 MB |
| Split con fotogramas → con piezas | 2,10 → 0,96 MB | 1,07 → 0,45 MB |

La portada se ve antes que antes. La página termina de cargar algo más tarde (1,4 s en móvil; antes, 0,7 s), porque se adelantan dos fotos de la galería. No frena nada de lo que se ve.
La casa interactiva va a 60 imágenes por segundo en el motor de Safari de este ordenador, y el resto de la página también. **No está probada en un iPhone de verdad.**

## Lo que falta de Omar y Karim

1. Los precios: las preguntas están en `PRECIOS.md`.
2. Que Karim mire el cuadro eléctrico y los consejos de «¿Qué te pasa?» (están en `textos.js`).
3. Reseñas reales, con permiso, y el enlace de Google cuando exista.
4. Probar en un iPhone.

## Propuesta de orden (no está hecha)

Subir «Trabajos realizados» justo detrás de «Así trabajamos»: son fotos reales, y dan confianza antes que el 3D. La calculadora podría ir detrás de la casa.

## Anotado para Omar

- Hay seis fotos nuevas `img/trabajos/*-n.webp`: son las mismas fotos en un tamaño intermedio para el móvil.

- `img/3d/clima`, `img/3d/luz`, `img/3d/agua` y `img/3d/sol-2` (los fotogramas viejos, 12 MB) ya casi no se usan: de `sol-2` queda una imagen en la galería «Lo que hacemos». No los he borrado.
