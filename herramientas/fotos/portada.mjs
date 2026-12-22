// Revelado de la foto de la portada. Solo luz y color: no se borra, añade ni retoca nada de la foto.
// node portada.mjs <foto.png derecha> <mascara-persona.png> <carpeta de salida>
// La máscara (la silueta de Karim, sacada con Vision de macOS) sirve para bajar la pared sin oscurecerlo a él.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const sharp = createRequire(new URL('../3d/noop.js', import.meta.url))('sharp');
const [foto, masc, sal] = process.argv.slice(2);
const { data: A, info } = await sharp(foto).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const W = info.width, H = info.height;
const mas = async (s) => (await sharp(masc).resize(W >> 2, H >> 2).blur(s).greyscale().raw().toBuffer());
const M1 = await sharp(masc).blur(2.6).greyscale().raw().toBuffer(), M2 = await mas(26), w4 = W >> 2, h4 = H >> 2; // el borde fino y la caída ancha de la luz
const lin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; lin[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const srgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bil = (B, x, y) => { x = Math.min(w4 - 1.001, x / 4); y = Math.min(h4 - 1.001, y / 4); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * w4 + i; return ((B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + w4] * (1 - u) + B[k + w4 + 1] * u) * v) / 255; };
const E = JSON.parse(process.env.LUZ || '{}'), P = { bal: [1.06, 1.0, 0.89], pared: 0.5, caida: 0.17, persona: 0.78, contraste: 1.16, sat: 0.95, verde: 0.8, ...E };
const O = Buffer.alloc(W * H * 3);
const curva = (v) => { v = Math.max(0, v); const p = 0.18; let r = p * (v / p) ** P.contraste; return r / (1 + r * 0.16) ; };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, n = ss(0.56, 0.98, M1[i] / 255), a = bil(M2, x, y);
  // Un foco ancho sobre la máquina y las manos; la pared cae hacia los bordes
  const dx = (x / W - 0.5) / 0.62, dy = (y / W - 0.36) / 0.46, foco = 1 - ss(0.25, 1.25, Math.hypot(dx, dy)), pared = P.pared * (P.caida + (1 - P.caida) * foco) * (1 + 0.28 * a), luz = pared * (1 - n) + P.persona * n;
  let r = lin[A[i * 3]] * P.bal[0] * luz, g = lin[A[i * 3 + 1]] * P.bal[1] * luz, b = lin[A[i * 3 + 2]] * P.bal[2] * luz;
  const l0 = 0.2126 * r + 0.7152 * g + 0.0722 * b, l1 = curva(l0), k = l0 > 1e-6 ? l1 / l0 : 0; const vd = P.sat * (1 - (1 - P.verde) * Math.min(1, Math.max(0, (g - Math.max(r, b)) / (g + 1e-6) * 2.4))); r = l1 + (r * k - l1) * vd; g = l1 + (g * k - l1) * vd; b = l1 + (b * k - l1) * vd;
  O[i * 3] = Math.round(255 * Math.min(1, Math.max(0, srgb(r)))); O[i * 3 + 1] = Math.round(255 * Math.min(1, Math.max(0, srgb(g)))); O[i * 3 + 2] = Math.round(255 * Math.min(1, Math.max(0, srgb(b))));
}
fs.mkdirSync(sal, { recursive: true }); await sharp(O, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 3 }).toFile(sal + '/revelada.png'); console.log(W, H);
// Recortes: apaisado (ordenador) y vertical (móvil), en AVIF y en WebP de reserva
const F = sal + '/revelada.png', AP = { left: 0, top: 190, width: 3024, height: 2016 }, VE = { left: 40, top: 0, width: 2580, height: 3870 };
for (const [n, r, T] of [['karim-escalera-a', AP, [1400, 2000, 3024]], ['karim-escalera-v', VE, [800, 1200, 1700]]]) for (const w of T) {
  const b = await sharp(F).extract(r).resize(w, null, { kernel: 'lanczos3' }).sharpen({ sigma: 0.6, m1: 0.3, m2: 0.8 }).toBuffer();
  for (const [e, o] of [['avif', { quality: w > 2500 ? 60 : 64, effort: 6, chromaSubsampling: '4:4:4' }], ['webp', { quality: w > 2500 ? 78 : 80, effort: 6 }]]) { const i = await sharp(b)[e](o).toFile(`${sal}/${n}-${w}.${e}`); console.log(n, w, e, i.width + 'x' + i.height, Math.round(i.size / 1024) + ' KB'); }
}
