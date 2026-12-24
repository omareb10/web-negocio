# Instal·lacions Karim i Omar

Esta es la web de Instal·lacions Karim i Omar (versión corta: «K&O»), la empresa del usuario, Omar, y de su padre, Karim, en Ulldecona (Tarragona). Hacen instalaciones y reparaciones de electricidad, fontanería y climatización.

El nombre va en catalán: la «l·l» lleva el punto volado (·, U+00B7), nunca un punto normal.

## Páginas e idiomas

La web está en castellano (`/`) y en catalán (`/ca`). Los `.html` se generan: no los cambies a mano.

- Textos: `textos/castellano.js` y `textos/catala.js`, con las mismas claves. Si cambias uno, cambia el otro.
- Datos: `config.js`. HTML: `plantillas/`, uno para los dos idiomas.
- Después de cambiar textos, datos, plantillas, CSS o JS: `node herramientas/generar.mjs`. Antes de un commit: `node herramientas/generar.mjs --comprobar`.

## Diseño

Para cualquier cambio de diseño, usa la skill Hallmark.
