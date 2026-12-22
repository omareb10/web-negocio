// Prototipo: copia index.html y cambia solo la parte 3D de Clima. No toca la web.
//   node montar.mjs   ->  prueba.html (servir la raíz del proyecto y abrir /.hallmark/clima-despiece/prueba.html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');
let h = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const seccion = fs.readFileSync(path.join(AQUI, 'seccion.html'), 'utf8').trimEnd();
const a = h.indexOf('<section class="scrub" id="climatizacion"'), b = h.indexOf('<div class="scrub__body">', a);
if (a < 0 || b < 0) throw new Error('No encuentro la sección de Clima en index.html');
h = h.slice(0, a) + seccion + '\n      ' + h.slice(b);
h = h.replace('<head>', '<head>\n  <base href="../../" />\n  <meta name="robots" content="noindex" />')
  .replace(/(<link rel="stylesheet" href="styles\.css[^>]*>)/, '$1\n  <link rel="stylesheet" href=".hallmark/clima-despiece/despiece.css" />')
  .replace(/(<script src="script\.js[^>]*><\/script>)/, '$1\n  <script src=".hallmark/clima-despiece/despiece.js"></script>');
fs.writeFileSync(path.join(AQUI, 'prueba.html'), h);
console.log('prueba.html listo');
