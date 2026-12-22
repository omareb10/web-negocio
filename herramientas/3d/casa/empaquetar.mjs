// node empaquetar.mjs <carpeta de renders> <carpeta de salida> [grupo1 … grupo6] : las imágenes de la portada para la web
import sharp from 'sharp'; import fs from 'node:fs';
const [ent, sal, ...arg] = process.argv.slice(2); const G = arg.length ? arg : ['exterior', 'salon', 'cocina', 'recibidor', 'dormitorio', 'piscina'];
fs.mkdirSync(sal, { recursive: true });
// los bordes se apagan hasta el negro: la imagen no termina en ningún sitio
const borde = async (f, ancho) => {
  if (process.env.SIN_BORDE) return sharp(f).removeAlpha().resize(ancho);
  const { data, info } = await sharp(f).removeAlpha().resize(ancho).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true }); const { width: w, height: h } = info; const s = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = Math.abs(x / w - .5) * 2, v = y / h; const k = s((1 - Math.hypot(Math.max(0, u - .62) / .36, Math.max(0, v - .72) / .30)) * 1.6) * s((h - 1 - y) / (h * .10)); for (let c = 0; c < 3; c++) { const i = (y * w + x) * 3 + c; data[i] = Math.max(0, data[i] * k); } }
  return sharp(data, { raw: { width: w, height: h, channels: 3 } });
};
const pesos = {};
const escribir = async (f, ancho, q, n) => { const i = await (await borde(f, ancho)).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(`${sal}/${n}`); pesos[n] = i.size; };
await Promise.all([escribir(`${ent}/todas.png`, process.env.SIN_BORDE ? 2600 : 3200, 84, process.env.SIN_BORDE ? 'todas-2600.webp' : 'todas-3200.webp'), escribir(`${ent}/todas.png`, 2000, 84, 'todas-2000.webp'), escribir(`${ent}/todas.png`, 1280, 84, 'todas-1280.webp'), escribir(`${ent}/nada.png`, 1280, 76, 'nada.webp')]);
// reparto: cuánto pone cada luz en cada punto
const W = 720, lin = async (f) => { const { data, info } = await sharp(f).removeAlpha().resize(W).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true }); const o = new Float32Array(info.width * info.height); for (let i = 0; i < o.length; i++) for (let c = 0; c < 3; c++) o[i] += Math.pow(data[i * 3 + c] / 255, 2.2) / 3; return [o, info.height]; };
const [base, H] = await lin(`${ent}/nada.png`); const g = await Promise.all(G.map((n) => lin(`${ent}/g-${n}.png`))); const out = Buffer.alloc(W * H * 3 * 3);
for (let i = 0; i < W * H; i++) { const d = g.map(([o]) => Math.max(0, o[i] - base[i])); const t = d.reduce((a, b) => a + b, 0); d.forEach((x, k) => { out[(i + (k > 2 ? W * H : 0)) * 3 + (k % 3)] = Math.round(255 * (t > .0004 ? x / t : 1 / 6)); }); }
// profundidad: se ensancha lo cercano y se suaviza, para que al mover no se deformen los cantos
const z = await sharp(`${ent}/prof.png`).removeAlpha().resize(W).greyscale().dilate(2).blur(2.2).toColourspace('b-w').raw().toBuffer(); for (let i = 0; i < W * H; i++) for (let c = 0; c < 3; c++) out[(i + 2 * W * H) * 3 + c] = z[i];
const suave = await Promise.all([0, 1].map((k) => sharp(out.subarray(k * W * H * 3, (k + 1) * W * H * 3), { raw: { width: W, height: H, channels: 3 } }).blur(1.6).raw().toBuffer())); suave.forEach((b, k) => b.copy(out, k * W * H * 3));
pesos['datos.webp'] = (await sharp(out, { raw: { width: W, height: 3 * H, channels: 3 } }).webp({ quality: 82, effort: 6 }).toFile(`${sal}/datos.webp`)).size;
console.log(Object.entries(pesos).map(([n, b]) => `${n} ${(b / 1024).toFixed(0)} KB`).join(' · '));
