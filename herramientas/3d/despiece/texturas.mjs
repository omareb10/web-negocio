// Texturas de la placa electrónica y de la etiqueta del motor: se dibujan en SVG y se pasan a PNG.
//   node texturas.mjs <carpeta de salida>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)('sharp');
const salida = path.resolve(process.argv[2] || path.join(AQUI, 'texturas'));
fs.mkdirSync(salida, { recursive: true });
let s = 11; const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const P = JSON.parse(fs.readFileSync(path.join(AQUI, 'placa.json')));
const W = P.ancho, H = P.alto, K = 16; // 16 px por mm
const y = (v) => H - v;
const pista = (pts, w) => `<path d="M${pts.map(([a, b]) => `${a.toFixed(2)} ${y(b).toFixed(2)}`).join('L')}" stroke-width="${w}"/>`;
// Pista en L con el codo a 45°
const codo = (a, b, primero = 'v') => {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.min(Math.abs(dx), Math.abs(dy)) * 0.5;
  return primero === 'v' ? [a, [a[0], b[1] - Math.sign(dy) * m], [a[0] + Math.sign(dx) * m, b[1]], b] : [a, [b[0] - Math.sign(dx) * m, a[1]], [b[0], a[1] + Math.sign(dy) * m], b];
};
const pads = [], pistas = [], seri = [], vias = [];
const pad = (x, yy, w, h = w, r = 0) => pads.push(`<rect x="${(x - w / 2).toFixed(2)}" y="${(y(yy) - h / 2).toFixed(2)}" width="${w}" height="${h}" rx="${r}"/>`);
const via = (x, yy) => vias.push(`<circle cx="${x.toFixed(2)}" cy="${y(yy).toFixed(2)}" r="0.42"/>`);
const caja = (x, yy, w, h, ref, tx = 0, ty = 0, z = 2.1) => {
  seri.push(`<rect x="${x - w / 2 - 0.7}" y="${y(yy) - h / 2 - 0.7}" width="${w + 1.4}" height="${h + 1.4}" rx="0.4"/>`);
  if (ref) seri.push(`<text x="${x + tx}" y="${y(yy) + ty}" font-size="${z}" text-anchor="middle">${ref}</text>`);
};
const cn = {};
for (const p of P.piezas) {
  const w = p.w || p.d, h = p.h || p.d;
  if (p.d) { seri.push(`<circle cx="${p.x}" cy="${y(p.y)}" r="${p.d / 2 + 0.6}"/>`, `<text x="${p.x + p.d / 2 + 2.6}" y="${y(p.y) - p.d / 2 + 0.6}" font-size="2" text-anchor="middle">${p.ref}</text>`, `<text x="${p.x - p.d / 2 - 1.4}" y="${y(p.y) + 0.8}" font-size="2.4" text-anchor="middle">+</text>`); }
  else caja(p.x, p.y, w, h, p.ref, 0, (h > 8 ? h / 2 + 3.1 : -h / 2 - 1.5));
  if (p.t === 'conector') cn[p.ref] = p;
}
// Buses del microcontrolador a los conectores, y pistas anchas de potencia
const mc = P.piezas.find((p) => p.ref === 'IC1');
const lado = (i, n, a) => a - (n - 1) * 0.4 + i * 0.8;
[['CN5', -6], ['CN6', -3], ['CN7', 0], ['CN8', 3], ['CN9', 6]].forEach(([r, o]) => {
  const c = cn[r]; for (let i = 0; i < c.n; i++) { const x0 = mc.x + o + (i - c.n / 2) * 0.55, x1 = c.x + (i - (c.n - 1) / 2) * 2.5; pistas.push(pista(codo([x0, mc.y + 8.4], [x1, c.y], 'v').map((q, k) => (k === 1 || k === 2 ? [q[0], q[1] - 6 - i * 0.55] : q)), 0.32)); }
});
for (let i = 0; i < 14; i++) { const x0 = lado(i, 14, mc.x), b = 104 - (i % 7) * 1.1; pistas.push(pista([[x0, mc.y - 8.4], [x0, b + 3], [x0 + (i < 7 ? -3 : 3), b], [i < 7 ? 27 + i * 1.2 : 84 - i, b], [i < 7 ? 27 + i * 1.2 : 84 - i, b - 9 - i]], 0.32)); }
for (let i = 0; i < 12; i++) { const yy = lado(i, 12, mc.y); pistas.push(pista([[mc.x + 8.4, yy], [mc.x + 13 + i * 0.7, yy], [mc.x + 17 + i * 0.7, yy + (i < 6 ? -4 : 4)], [mc.x + 17 + i * 0.7, i < 6 ? 98 - i : 139 + i * 0.5]], 0.32)); pistas.push(pista([[mc.x - 8.4, yy], [mc.x - 14 - i * 0.7, yy], [mc.x - 17 - i * 0.7, yy + (i < 6 ? -3 : 3)], [mc.x - 17 - i * 0.7, i < 6 ? 105 - i : 141 + i * 0.4]], 0.32)); }
[[[12, 13], [12, 30], [18, 42]], [[21, 13], [21, 24], [34, 34], [34, 42]], [[84, 11], [66, 11], [56, 20], [56, 31]], [[96, 11], [108, 14], [108, 26]], [[76, 31], [92, 31], [96, 42]], [[106, 42], [111, 52], [103, 66]], [[79, 66], [66, 66], [58, 74]], [[32, 62], [24, 62], [15, 73]], [[91, 78], [91, 84], [101, 88]], [[101, 105], [112, 108], [112, 132], [101, 132]]].forEach((p) => pistas.push(pista(p, 2.6)));
for (let i = 0; i < 46; i++) { const a = [6 + rnd() * 104, 80 + rnd() * 78], b = [a[0] + (rnd() - 0.5) * 34, a[1] + (rnd() - 0.5) * 26]; pistas.push(pista(codo(a, b, rnd() < 0.5 ? 'v' : 'h'), rnd() < 0.8 ? 0.32 : 0.7)); via(...a); via(...b); }
// Patillas de los integrados y pasivos de superficie (los mismos sitios que usa modelo.py)
const smd = [];
for (const p of P.piezas) {
  if (p.t === 'qfp') for (let i = 0; i < p.n; i++) { const o = (i - (p.n - 1) / 2) * 0.8; pad(p.x + o, p.y + p.h / 2 + 1, 0.42, 1.6); pad(p.x + o, p.y - p.h / 2 - 1, 0.42, 1.6); pad(p.x + p.w / 2 + 1, p.y + o, 1.6, 0.42); pad(p.x - p.w / 2 - 1, p.y + o, 1.6, 0.42); }
  if (p.t === 'so') for (let i = 0; i < p.n; i++) { const o = (i - (p.n - 1) / 2) * 1.27; pad(p.x + o, p.y + p.h / 2 + 1, 0.6, 1.6); pad(p.x + o, p.y - p.h / 2 - 1, 0.6, 1.6); }
}
const libre = (x, yy, m = 1.6) => P.piezas.every((p) => { const w = (p.w || p.d) / 2 + m + (p.t === 'qfp' || p.t === 'so' ? 2 : 0), h = (p.h || p.d) / 2 + m + (p.t === 'qfp' || p.t === 'so' ? 2 : 0); return Math.abs(x - p.x) > w || Math.abs(yy - p.y) > h; }) && smd.every((q) => Math.hypot(q.x - x, q.y - yy) > 3.1) && P.taladros.every(([a, b]) => Math.hypot(a - x, b - yy) > 5);
for (let i = 0, n = 0; i < 6000 && n < 96; i++) {
  const x = 4 + rnd() * (W - 8), yy = (rnd() < 0.8 ? 84 + rnd() * 74 : 6 + rnd() * 74), v = rnd() < 0.5;
  if (!libre(x, yy)) continue;
  smd.push({ x: +x.toFixed(2), y: +yy.toFixed(2), v, k: rnd() < 0.55 ? 'r' : rnd() < 0.85 ? 'c' : 'd' }); n++;
  if (v) { pad(x, yy + 1, 1.2, 0.9); pad(x, yy - 1, 1.2, 0.9); } else { pad(x + 1, yy, 0.9, 1.2); pad(x - 1, yy, 0.9, 1.2); }
  if (rnd() < 0.7) seri.push(`<text x="${(x + (v ? 2.2 : 0)).toFixed(2)}" y="${(y(yy) + (v ? 0.5 : -1.1)).toFixed(2)}" font-size="1.25" text-anchor="middle">${['R', 'C', 'D'][smd.at(-1).k === 'r' ? 0 : smd.at(-1).k === 'c' ? 1 : 2]}${n + 12}</text>`);
}
fs.writeFileSync(path.join(salida, 'smd.json'), JSON.stringify(smd));
seri.push(`<text x="60" y="${y(154.5)}" font-size="2.6" text-anchor="middle">MAIN CONTROL PCB</text>`, `<text x="${30}" y="${y(23.4)}" font-size="2.6" text-anchor="middle">L   N   1   2   G</text>`, `<text x="84" y="${y(17.6)}" font-size="1.9" text-anchor="middle">T3.15A 250V</text>`, `<path d="M52 ${y(48)}L52 ${y(54)}L112 ${y(54)}" stroke-dasharray="1.6 1.2"/>`, `<text x="69" y="${y(50)}" font-size="2" text-anchor="middle">HIGH VOLTAGE</text>`);
const taladros = P.taladros.map(([a, b]) => `<circle cx="${a}" cy="${y(b)}" r="3.4"/>`).join('');
const svg = (fondo, cobre, estano, serig, color) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * K}" height="${H * K}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color ? '#0f5a3b' : fondo}"/><stop offset="1" stop-color="${color ? '#0a4630' : fondo}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g fill="${cobre}" opacity="${color ? 0.55 : 1}"><path d="M4 ${y(60)}H60V${y(82)}H4Z M62 ${y(158)}h48v14h-48z M8 ${y(158)}h30v10h-30z"/></g>
  <g fill="none" stroke="${cobre}" stroke-linecap="round" stroke-linejoin="round">${pistas.join('')}</g>
  <g fill="${estano}">${pads.join('')}${taladros}${vias.join('')}</g>
  <g fill="none" stroke="${serig}" stroke-width="0.26" font-family="Helvetica, Arial" >${seri.map((t) => (t.startsWith('<text') ? t.replace('<text', `<text fill="${serig}" stroke="none"`) : t)).join('')}</g></svg>`);
await sharp(svg('#0c4f34', '#1b7a52', '#c9c6bb', '#e9efe9', true)).png().toFile(path.join(salida, 'placa-color.png'));
await sharp(svg('#000', '#000', '#fff', '#000', false)).png().toFile(path.join(salida, 'placa-metal.png'));
await sharp(svg('#404040', '#5c5c5c', '#6a6a6a', '#909090', false)).png().toFile(path.join(salida, 'placa-relieve.png'));

// Etiqueta del motor: datos técnicos genéricos, sin marca
const barras = Array.from({ length: 46 }, (_, i) => `<rect x="${6 + i * 1.02}" y="33" width="${(0.3 + rnd() * 0.6).toFixed(2)}" height="9"/>`).join('');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="720" viewBox="0 0 107 48"><rect width="107" height="48" fill="#e7e6e0"/><g fill="#1b1b1b" font-family="Helvetica, Arial"><text x="6" y="10" font-size="6.4" font-weight="700">FAN MOTOR</text><text x="6" y="17.4" font-size="4">DC 310 V   30 W   1300 r/min</text><text x="6" y="23.4" font-size="4">8 POLES   CLASS E   IPX0</text><text x="6" y="29.4" font-size="4">THERMALLY PROTECTED</text>${barras}<path d="M70 8h30v18h-30z M72 10v14h26v-14z" fill-rule="evenodd"/><text x="85" y="19.6" font-size="6" font-weight="700" text-anchor="middle">DC</text><text x="70" y="40" font-size="4">2026.10</text></g></svg>`)).png().toFile(path.join(salida, 'motor-etiqueta.png'));

// Pantalla: «22°» encendido (la misma temperatura que la animación anterior)
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="400" viewBox="0 0 64 20"><rect width="64" height="20" fill="#000"/><text x="33" y="15.4" font-size="15.5" font-weight="500" font-family="Helvetica Neue, Helvetica, Arial" fill="#9fd0ff" text-anchor="middle">22°</text></svg>`)).png().toFile(path.join(salida, 'pantalla.png'));
console.log('texturas en', salida);
