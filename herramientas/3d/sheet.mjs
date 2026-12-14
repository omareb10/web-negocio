// Junta varias imágenes en una hoja: node sheet.mjs <salida> <cols> <anchoCelda> <img...>
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
// sharp: primero de ./node_modules (npm install); si no está, de la caché de npx
let sharp;
try { sharp = createRequire(import.meta.url)('sharp'); } catch { sharp = createRequire(`${homedir()}/.npm/_npx/702923228c2ce1e6/node_modules/noop.js`)('sharp'); }
const [out, cols, cw, ...files] = process.argv.slice(2);
const metas = await Promise.all(files.map((f) => sharp(f).metadata()));
const cellW = +cw; const cellH = Math.round(cellW * metas[0].height / metas[0].width);
const rows = Math.ceil(files.length / +cols);
const gap = 6, lab = 22;
const tiles = await Promise.all(files.map(async (f, i) => {
  const img = await sharp(f).resize(cellW, cellH, { fit: 'contain', background: '#202020' }).toBuffer();
  const name = f.split('/').pop();
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cellW}" height="${lab}"><rect width="100%" height="100%" fill="#202020"/><text x="6" y="16" font-family="Helvetica" font-size="14" fill="#ddd">${name}</text></svg>`);
  return { img, svg, x: (i % +cols) * (cellW + gap), y: Math.floor(i / +cols) * (cellH + lab + gap) };
}));
await sharp({ create: { width: +cols * (cellW + gap) - gap, height: rows * (cellH + lab + gap) - gap, channels: 3, background: '#202020' } })
  .composite(tiles.flatMap((t) => [{ input: t.svg, left: t.x, top: t.y }, { input: t.img, left: t.x, top: t.y + lab }]))
  .jpeg({ quality: 88 }).toFile(out);
console.log(out);
