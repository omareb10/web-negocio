// Recorta las capas de render.py, las pasa a WebP y escribe capas.json (posiciones en metros desde el centro del encuadre).
//   node despiece/empaquetar.mjs <carpeta de PNG> <carpeta de salida> <px/m piezas> <px/m split montado> <calidad> [capa=calidad | capa@px/m …]
// De los estados de montaje (m_1 … m_8) solo se guarda el trozo que cambia respecto al anterior.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('sharp');
const [ent, sal, EP, EM, Q, ...ex] = process.argv.slice(2);
const cal = Object.fromEntries(ex.filter((e) => e.includes('=')).map((e) => e.split('='))), esc = Object.fromEntries(ex.filter((e) => e.includes('@')).map((e) => e.split('@')));
const puntos = JSON.parse(fs.readFileSync(path.join(ent, 'puntos.json')));
fs.mkdirSync(sal, { recursive: true });
const orden = puntos.orden || ['s_chasis', 's_turbina', 's_motor', 's_bateria', 's_bandeja', 's_placa', 's_aletas', 's_lama', 's_filtro_i', 's_filtro_d', 's_carcasa', ...Array.from({ length: 8 }, (_, i) => `m_${i + 1}`), 'encendido', ...puntos.angulos.map((a) => `l_${String(a).padStart(2, '0')}`)];
const crudo = async (n) => sharp(path.join(ent, `${n}.png`)).ensureAlpha().toColourspace('srgb').raw({ depth: 'uchar' }).toBuffer({ resolveWithObject: true });
const caja = (b, w, h, hay) => {
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hay((y * w + x) * 4)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
};
const N = puntos.ultimo || 8, parche = (n) => /^p_/.test(n); // p_: cambios pequeños sobre el montaje terminado
const capas = {}; let total = 0, previa = await crudo(orden[0]);
for (const n of orden) {
  const im = await crudo(n), b = im.data; let c; const W = im.info.width, H = im.info.height, E = W / puntos.ancho; // las piezas pequeñas pueden venir renderizadas más grandes
  if (n.startsWith('m_') || parche(n)) {
    const a = previa.data; const B = 8; // cambios por bloques de 8 px: así el grano del render no cuenta
    const bw = Math.ceil(W / B), bh = Math.ceil(H / B), s = new Float32Array(bw * bh);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; let d = 0; for (let k = 0; k < 3; k++) d += Math.abs(a[i + k] * a[i + 3] - b[i + k] * b[i + 3]) / 255; s[((y / B) | 0) * bw + ((x / B) | 0)] += (d + Math.abs(a[i + 3] - b[i + 3])) / (B * B); }
    let x0 = bw, x1 = -1, y0 = bh, y1 = -1;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (s[y * bw + x] > 7) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    c = [x0 * B, y0 * B, Math.min(W, (x1 + 1) * B) - 1, Math.min(H, (y1 + 1) * B) - 1]; if (!parche(n)) previa = { data: b };
  } else c = caja(b, W, H, (i) => b[i + 3] > 5);
  c = [Math.max(0, c[0] - 3), Math.max(0, c[1] - 3), Math.min(W - 1, c[2] + 3), Math.min(H - 1, c[3] + 3)];
  const w = c[2] - c[0] + 1, h = c[3] - c[1] + 1, grande = !/^(s_|m_)/.test(n) || n === `m_${N}` || n === 's_carcasa', e = +(esc[n] || (grande ? EM : EP)), k = Math.min(1, e / E);
  const buf = await sharp(b, { raw: { width: W, height: H, channels: 4 } }).extract({ left: c[0], top: c[1], width: w, height: h })
    .resize(Math.round(w * k), Math.round(h * k), { kernel: 'lanczos3' }).webp({ quality: +(cal[n] || Q), alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer();
  fs.writeFileSync(path.join(sal, `${n}.webp`), buf); total += buf.length;
  const r = (v) => +v.toFixed(5);
  capas[n] = { x: r(c[0] / E - puntos.ancho / 2), y: r(c[1] / E - puntos.ancho / puntos.aspecto / 2), w: r(w / E), h: r(h / E), pw: Math.round(w * k), ph: Math.round(h * k), kb: +(buf.length / 1024).toFixed(1) };
}
const alto = puntos.ancho / puntos.aspecto, M = ([x, y]) => [+((x - 0.5) * puntos.ancho).toFixed(5), +((y - 0.5) * alto).toFixed(5)];
const tiras = (f) => f && f.map((g) => g.map(M));
fs.writeFileSync(path.join(sal, 'capas.json'), JSON.stringify({ capas, angulos: puntos.angulos, lama: puntos.lama && Object.fromEntries(Object.entries(puntos.lama).map(([a, p]) => [a, p.map(M)])), boca: puntos.boca && puntos.boca.map(M), aire: tiras(puntos.aire), agua: tiras(puntos.agua), corriente: tiras(puntos.corriente) }));
for (const [n, c] of Object.entries(capas)) console.log(n.padEnd(12), `${c.pw}×${c.ph}`.padEnd(11), `${c.kb} KB`);
console.log(`TOTAL ${(total / 1024).toFixed(0)} KB en ${orden.length} imágenes`);
