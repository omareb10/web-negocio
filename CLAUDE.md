# Instal·lacions Karim i Omar

Esta es la web de Instal·lacions Karim i Omar (versión corta: «K&O»), la empresa del usuario, Omar, y de su padre, Karim, en Ulldecona (Tarragona). Hacen instalaciones y reparaciones de electricidad, fontanería y climatización.

El nombre va en catalán: la «l·l» lleva el punto volado (·, U+00B7), nunca un punto normal.

## Páginas e idiomas

La web está en castellano (`/`) y en catalán (`/ca`). Los `.html` se generan: no los cambies a mano.

- Textos: `textos/castellano.js` y `textos/catala.js`, con las mismas claves. Si cambias uno, cambia el otro.
- Datos: `config.js`. HTML: `plantillas/`, uno para los dos idiomas.
- Reseñas: `resenas.js`. Mientras no haya ninguna, la sección no sale en la portada, en el menú ni en el pie. Se escriben en `/resena` y `/ca/ressenya`.
- Después de cambiar textos, datos, plantillas, CSS o JS: `node herramientas/generar.mjs`. Antes de un commit: `node herramientas/generar.mjs --comprobar`.

## Catalán de Ulldecona

Lo ha decidido Omar, que es de allí. Vale para todos los textos en catalán: página, fotos, consejos, páginas legales y mensajes de WhatsApp.

- Los nombres de persona van siempre sin artículo: «Karim» y «Omar», nunca «el Karim», «l’Omar» ni «en Karim». Con «de»: «de Karim», «d’Omar».
- Cubo: «poval», no «poal» ni «galleda».
- La batería del split: «bateria», no «bescanviador de calor».
- Los latiguillos: «latiguillos», no «tubs flexibles».

## Diseño

Para cualquier cambio de diseño, usa la skill Hallmark.
