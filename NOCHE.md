# NOCHE.md · estado de los encargos

Encargos de Omar, tal cual: `.hallmark/noche/encargo.md`, `encargo-2.md`, `encargo-3.md`, `encargo-4.md` y `encargo-5.md`. Para retomar: «sigue».
Rama: `noche`, subida a GitHub por orden de Omar el 22 de diciembre de 2026 para probarla en el iPhone. `main` y `version-iphone`, sin tocar.

## Encargo 5: la web en catalán y en castellano

| Punto | Estado |
|---|---|
| 1. Dos versiones | Hecho. Castellano en `/`; catalán en `/ca`, `/ca/avis-legal` y `/ca/privacitat`. Misma plantilla para las dos |
| 2. Selector | Hecho. Arriba, en el menú del móvil, en la barra de cada sección y en el pie. Se queda en la misma sección |
| 3. Traducción | Hecha entera, también lo legal. Faltan las dudas de abajo, que son de Omar |
| 4. Google y compartir | Hecho. La imagen al compartir en castellano es nueva: `img/og-es.jpg` |
| 5. Pruebas | Hechas |
| 6. Revisión del diseño | Es solo opinión y se le da a Omar en la conversación. No cambia nada |

**Cómo se cambia un texto:** se corrige en `textos/` y doble clic en `actualizar-web.command` (o `node herramientas/generar.mjs`). Las páginas `.html` no se tocan a mano: se vuelven a escribir solas.

**Fallos que ya estaban y se han arreglado**, en los dos idiomas:
- En portátiles pequeños y tabletas tumbadas, algunos nombres de piezas se cortaban o se pisaban, y al final el aparato tapaba el título. El título encoge solo en pantallas de menos de 840 px de alto.
- En el motor de Safari, al saltar a otra parte de la página, a veces se acababa en otro sitio.
- En el móvil, el desplegable de «Servicios» dejaba ver el texto de detrás. Ahora el fondo es liso.

**Pruebas (24 de diciembre), en Chrome y en el motor de Safari:**
- Las dos versiones enteras en ordenador, portátil, tableta y móvil. Nombres de piezas y títulos, en 20 tamaños de pantalla: nada cortado ni tapado.
- Cambio de idioma desde cada sección, en los dos sentidos. Casa, «¿Qué te pasa?», reseñas, sugerencias, formulario con errores, fotos y menús: todo bien en los dos idiomas.
- Ningún enlace roto. Teléfono, WhatsApp y mensajes, correctos en las seis páginas. Sin palabras coladas de un idioma en el otro.
- Mismo peso que antes: página entera, 2,4 MB en el móvil y 3,6 MB en ordenador (en este ordenador, con pantalla normal).
- El castellano está igual que antes, menos el hueco del selector y los arreglos de arriba.

**Dudas de catalán para Omar** (lo que está puesto → la alternativa):
- «teva», «feina» → «teua», «faena», como se dice en Ulldecona
- «fontaneria» → «lampisteria»
- «escalfador» y «acumulador elèctric» → «termo», que lo dice todo el mundo pero no está en el diccionario
- «tubs flexibles» (latiguillos), «claus d’escaire» (llaves de escuadra), «lamel·les» (lamas), «bescanviador de calor» (batería), «carril DIN»
- «dutxa de telèfon» (ducha de mano), «poal» → «galleda», «comandament» (mando), «vàter» → «inodor»
- «el web» en masculino, «l’split», «el Karim» y «l’Omar» con artículo
- «tot funcionant i endreçat» → «recollit»; «Fas tu la primera?» (reseñas); «Ben fet.» (portada)
- «Tallen el corrent si falla res» (protecciones); «Enrere» (botón Volver); «Truca’ns» (Llamar); «Treballs fets» (Trabajos realizados)

**Otros cambios:** de `config.js` se han quitado campos que la web ya no usaba, y el pie de las páginas legales tiene ahora también «Reseñas» y «¿Qué te pasa?».

## Encargo 4: el aire del split

| Punto | Qué se ha hecho |
|---|---|
| Aire en la casa | Neblina que nace en toda la ranura, se abre, cae y se deshace. Siempre en movimiento |
| Frío y calor | Frío: azulado, cae. Calor: cálido, baja hacia el suelo y sube por los lados |
| El cambio | Se corta el aire que había, la lama gira, cambia la luz y sale el aire nuevo |
| Cortina | Se mueve con las mismas rachas que el aire, un suspiro después |
| Climatización | El mismo aire al terminar de montarse. Ya no hay hilos dibujados: el cable reaparece en el margen |
| Reducir movimiento | Imagen fija con el aire, en la casa y en Climatización |

Capturas de antes y después, y las tres intensidades probadas: `.hallmark/capturas/noche-4/comparar.html`.

- El aire es una simulación de humo en 3D (`herramientas/3d/cerca/niebla.swift`). La de Blender falla en la versión instalada, así que el programa es propio. El salón sí es de Blender.
- El split de Climatización es un 5 % más pequeño y está algo más arriba en ordenador, para que quepa el aire debajo.
- Peso: unos 90 KB en Climatización. En la casa, unos 210 KB en ordenador y 290 KB en móvil, que solo se bajan al tocar «Aire».
- `img/3d/casa-4` ya está publicada: si se vuelve a renderizar, carpeta nueva (`casa-5`).

## Encargo 3: retoques

El encargo 2 está aprobado. Los seis puntos del 3, hechos:

| Punto | Qué se ha hecho |
|---|---|
| 1. Casa | Casa algo más pequeña en ordenador: título, casa y botones enteros desde 1280 × 650 |
| 2. Aire | Sin chorro: se mueve la cortina. En la sección Climatización, el mismo dibujo de aire pasa a un velo muy tenue |
| 3. Portada | Fundido más largo por arriba y por la derecha, y foto con más pared por arriba |
| 4. Luz | Frase de Omar, tal cual |
| 5. Agua | La pared se abre, se ven las tuberías (azul fría, roja caliente), se cierra y sale el grifo |
| 6. Fotos | Enteras: verticales en tarjeta vertical y apaisadas en tarjeta apaisada, con el texto debajo |

Capturas de antes y después: `.hallmark/capturas/noche-3/comparar.html`.

- La única foto que se recorta es la de portada, porque ocupa toda la pantalla. Karim y la máquina se ven enteros en ordenador.
- Con «reducir movimiento», las tuberías salen quietas un momento y la cortina no se mueve.
- Página entera en ordenador con pantalla retina: 5,1 MB (antes, 5,5).

## Encargo 2

| Punto | Estado |
|---|---|
| 1. Portada con Karim | Hecho |
| 2. Diseño con las medidas de Apple | Hecho |
| 3. Quitar la calculadora | Hecho |
| 4. Despieces que flotan más | Hecho |
| 5. La casa, real y fácil | Hecho |
| 6. El cable rodea Contacto | Hecho |
| 7. Prueba final | Hecho |

Capturas de antes y después de cada punto, y las de Apple: `.hallmark/capturas/noche-2/`.

## Decisiones

- **Portada**: la foto de la escalera, sin retoques en Karim: solo luz, color y recorte.
- **Botones**: azules en toda la web. El dorado queda para el & del logo, «hecho.» y el cable. El verde, solo en el botón flotante.
- **Letra**: la barra de arriba lleva el botón a 14 px (Apple, 12) y los pies de foto del móvil van a 17 (Apple, 14), pensando en gente mayor.
- **La casa ya no es 3D en directo**: son renders de Blender, porque en directo los planos cercanos no llegaban a esa calidad. A cambio, no se puede girar. Los modelos son los de los despieces.
- **Diferencial**: al tocar Luz, la palanca azul baja sola, se va la luz y vuelve. «Apagar» baja la palanca general.
- **«¿Qué te pasa?»**: es una sección aparte, debajo de la casa. Una sola respuesta abierta a la vez.
- **Contacto en negro**: probado también en claro; ahí el hilo casi no se ve.
- **Contacto en el móvil**: las cuatro tarjetas van una debajo de otra. Así el hilo las rodea enteras y no hay que deslizar de lado.
- **«Llamar» con letras** en la barra del móvil: solo el dibujo del teléfono no lo entiende todo el mundo.
- **Pie de página del móvil a 16 px** y con más sitio para el dedo.
- **Contacto sin botón «Pedir presupuesto»**: el enlace sigue en la tarjeta «Escríbenos» y en la barra de arriba.

## Lo que falta de Omar y Karim

1. Que Karim mire el cuadro (orden y calibres), las frases de la casa y los consejos de «¿Qué te pasa?». Están en `textos/castellano.js` y `textos/catala.js`.
2. Reseñas reales, con permiso, y el enlace de Google cuando exista.
3. Probar en un iPhone de verdad.

## Anotado, sin borrar

- `img/3d/clima`, `img/3d/luz`, `img/3d/agua` y `img/3d/sol-2` (los fotogramas viejos, 12 MB) ya casi no se usan: de `sol-2` queda una imagen en la galería «Lo que hacemos».
- Idea sin hacer: subir «Trabajos realizados» justo detrás de «Así trabajamos». Son fotos reales y dan confianza antes que el 3D.
- `img/3d/clima-2/montado-h.webp` y `montado-v.webp`: ya no se usan. Las sustituyen `montado-niebla-h.webp` y `montado-niebla-v.webp`.

## Medidas

Primera visita con una conexión de móvil normal (4G), en Chrome:

| | Antes (primer encargo) | Ahora |
|---|---|---|
| Móvil: carga | 1,37 s | 0,78 s |
| Móvil: foto de portada a la vista | 0,58 s | 0,59 s |
| Móvil: página entera | 4,6 MB | 3,7 MB |
| Ordenador: carga | 1,82 s | 0,77 s |
| Ordenador: foto de portada a la vista | 0,59 s | 0,62 s |
| Ordenador: página entera | 6,2 MB | 5,0 MB |

Las imágenes de cerca de la casa (hasta 1,4 MB en total) solo se bajan al usarla.
Chrome (ocho tamaños y páginas) y el motor de Safari (móvil y ordenador): sin errores, sin imágenes rotas y sin nada que se salga por los lados. En el motor de Safari, 60 imágenes por segundo. Nada se carga de otras empresas.
