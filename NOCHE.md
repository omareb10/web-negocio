# NOCHE.md · estado del encargo de la noche

Encargo completo, tal cual lo escribió Omar: `.hallmark/noche/encargo.md`. Para retomar: «sigue».
Rama: `noche` (sale de `clima-despiece`). Solo commits locales. Nada de push ni tocar `main` o `version-iphone`.

## Estado

| Bloque | Estado |
|---|---|
| 0. Split desmontado | Hecho: guardado en `clima-despiece` y montado en `noche` |
| 1. Portada nueva | Hecho: A (casa que se enciende) puesta; B (interruptor) en `portada-b.html` |
| 2. Cuadro, grifo y placas desmontados | En curso |
| 3. Casa 3D interactiva | Pendiente |
| 4. Calculadora | Pendiente |
| 5. Reseñas y sugerencias | Pendiente |
| 6. Cable de luz | Pendiente |
| 7. ¿Qué te pasa? | Pendiente |
| 8. Acabado profesional | Pendiente |

## Decisiones tomadas

- Split: al listado le faltaba el chasis (la parte trasera que va a la pared). Está dibujado, sin texto, porque pediste ocho frases.
- Móvil: un texto cada vez, arriba, donde no lo tapa el dedo; la pieza de la que se habla se queda encendida.
- Portada: ninguna foto de `img/trabajos` da la calidad para pantalla grande (son de móvil, 1.350 px de ancho). Va en 3D.

- Portada A puesta y B guardada: en la A se ve de un vistazo todo lo que hacéis (placas, luz, agua, clima). Para poner la B: `node .hallmark/noche/portada-b.mjs --poner`.
- Titular: «Luz, agua y clima. Bien hecho.» Se conserva vuestro «Bien hecho.».
- Todos los botones principales pasan de azul a dorado con texto oscuro, para que la portada y el resto sean la misma web. Está en `tokens.css` (`--c-btn`).
- La franja gris tenía la frase «Presupuesto gratis y sin compromiso»: «gratis» ha pasado al botón de la portada.
- La foto de Karim sale de la portada, pero sigue en Trabajos y como imagen del negocio para Google (ahí no conviene una casa en 3D, que no es un trabajo vuestro).

## Medidas (primera visita, 4G simulado de 9 Mb/s)

| | Ordenador | Móvil |
|---|---|---|
| Antes: página entera | 8,98 MB | 7,23 MB |
| Antes: al abrir (2,5 s después) | 0,33 MB (1,96 MB) | 0,30 MB (1,76 MB) |
| Antes: LCP | 704 ms | 680 ms |
| Split con fotogramas → con piezas | 2,10 → 0,96 MB | 1,07 → 0,45 MB |

## Anotado para Omar

