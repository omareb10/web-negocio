// Prepara para la web los renders de la casa: imágenes enteras y tiras de recortes (palancas y agua), con el borde fundido en la imagen de base.
//   node cerca/empaquetar.mjs <carpeta con casa, luz, agua, aire, placas, agua-paso y placas-paso> <carpeta de salida>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const sharp = createRequire(import.meta.url)('sharp'), [E, S] = process.argv.slice(2); fs.mkdirSync(S, { recursive: true });
const lee = (f) => JSON.parse(fs.readFileSync(path.join(E, f, 'datos.json'))), sal = (n) => path.join(S, n + '.webp'), W = { h: 1920, v: 1080 }, H = { h: 1080, v: 1350 };
const una = (de, a, q, an) => { let i = sharp(path.join(E, de + '.png')).removeAlpha(); if (an) i = i.resize(an); return i.webp({ quality: q, effort: 6, smartSubsample: true }).toFile(sal(a)); };
const crudo = (i) => i.removeAlpha().raw().toBuffer({ resolveWithObject: true });
// Tira de recortes: cada uno se funde con su imagen de base en los últimos píxeles, para que no se note el corte
async function tira(fichas, reg, a, cols, q, F = 12) {
  const v = a.split('-')[1], x = Math.floor(reg[0] * W[v]), y = Math.floor(reg[1] * H[v]); let w, h; const L = [];
  for (const [de, base] of fichas) {
    const r = await crudo(sharp(path.join(E, de + '.png'))); w = r.info.width; h = r.info.height; const b = (await crudo(sharp(path.join(E, base + '.png')).extract({ left: x, top: y, width: w, height: h }))).data, d = Buffer.from(r.data);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const m = Math.min(i + x === 0 ? 99 : i, j, w - 1 - i, h - 1 - j); if (m < F) { const k = m / F; for (let c = 0; c < 3; c++) { const o = (j * w + i) * 3 + c; d[o] = Math.round(b[o] + (d[o] - b[o]) * k); } } }
    L.push({ input: d, raw: { width: w, height: h, channels: 3 }, left: (L.length % cols) * w, top: Math.floor(L.length / cols) * h });
  }
  await sharp({ create: { width: cols * w, height: Math.ceil(L.length / cols) * h, channels: 3, background: '#000' } }).composite(L).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(sal(a)); return [x, y, w, h];
}
// La cortina, en tres capas una al lado de otra: lo que tiene detrás, ella sola y el sofá que tiene delante
async function capas(L, a) {
  const I = await Promise.all(L.map((f) => sharp(path.join(E, f + '.png')).ensureAlpha().toBuffer({ resolveWithObject: true }))), { width: w, height: h } = I[0].info;
  await sharp({ create: { width: w * 3, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(I.map((i, k) => ({ input: i.data, left: k * w, top: 0 }))).webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(sal(a));
}
// El aire del split (niebla.swift y niebla-tira.mjs): la región de la imagen que ocupa, dónde está la ranura dentro de ella y cuánto se ve
const REGION = { h: [0.12, 0, 0.68, 0.88], v: [0, 0.06, 1, 0.84] }, RANURA = { h: [0.475, 0.262], v: [0.495, 0.202] }, NIEBLA = {};
for (const v of ['h', 'v']) { const [x, y, w, h] = REGION[v], boca = [+((RANURA[v][0] - x) / w).toFixed(3), +((RANURA[v][1] - y) / h).toFixed(3)]; NIEBLA[v] = { region: REGION[v], fuerza: [50, 32] };
  for (const n of ['frio', 'calor']) { NIEBLA[v][n] = { ...JSON.parse(fs.readFileSync(path.join(E, `niebla/${n}-${v}.json`))), paso: 0.1, boca }; for (const q of ['', '-rumbo']) fs.copyFileSync(path.join(E, `niebla/${n}-${v}${q}.webp`), sal(`aire-${v}-${n}-niebla${q}`)); } }
const luz = lee('luz'), agua = lee('agua'), aire = lee('aire'), placas = lee('placas'), casa = lee('casa'), D = {}, dos = (n) => String(n).padStart(2, '0'), T = [];
for (const v of ['h', 'v']) {
  D[v] = { sitios: casa[v], tela: aire[v].tela[2], niebla: NIEBLA[v], baja: placas[v].baja, casa: placas[v].casa, boca: agua[v].boca, fondo: agua[v].fondo };
  T.push(una(`casa/casa-${v}`, `casa-${v}`, 82)); for (const n of ['on', 'salta', 'off']) T.push(una(`luz/${n}-${v}`, `luz-${v}-${n}`, 80)); for (const n of ['fria', 'caliente']) T.push(una(`agua/${n}-${v}`, `agua-${v}-${n}`, 80));
  for (const n of ['frio', 'calor']) T.push(una(`aire/${n}-${v}`, `aire-${v}-${n}`, 82)); for (const n of ['dia', 'noche']) T.push(una(`placas/${n}-${v}`, `placas-${v}-${n}`, 78));
  for (const n of ['pared', 'tubos']) T.push(una(`agua/${n}-${v}`, `agua-${v}-${n}`, 74)); // la misma pared cerrada y abierta, con más alto que las demás: la cámara baja por ella hasta el grifo
  for (const n of ['frio', 'calor']) T.push(capas(['fondo', 'tela', 'sofa'].map((q) => `aire/${q}-${n}-${v}`), `aire-${v}-${n}-tela`));
  for (let k = 1; k < 10; k++) T.push(una(`agua-paso/gira-${v}-${dos(k)}`, `agua-${v}-gira-${k}`, 66)); for (let k = 1; k < 16; k++) T.push(una(`placas-paso/cae-${v}-${dos(k)}`, `placas-${v}-cae-${k}`, 60));
  const R = [1, 2, 3, 4, 5];
  D[v].diferencial = await tira([...R.map((k) => [`luz/diferencial-on-${v}-${k}`, `luz/on-${v}`]), ...R.map((k) => [`luz/diferencial-salta-${v}-${k}`, `luz/salta-${v}`])], luz[v].diferencial, `luz-${v}-diferencial`, 5, 84);
  D[v].general = await tira([...R.map((k) => [`luz/general-on-${v}-${k}`, `luz/on-${v}`]), ...R.map((k) => [`luz/general-off-${v}-${k}`, `luz/off-${v}`])], luz[v].general, `luz-${v}-general`, 5, 84);
  D[v].lama = await tira(['frio', 'calor'].flatMap((n) => Array.from({ length: 8 }, (_, k) => [`aire/lama-${n}-${v}-${k}`, `aire/${n}-${v}`])), aire[v].lama, `aire-${v}-lama`, 4, 80, 10);
  for (const n of ['fria', 'caliente']) D[v].chorro = await tira(Array.from({ length: 24 }, (_, f) => [`agua/${n}-${v}-${dos(f)}`, `agua/${n}-${v}`]), agua[v].chorro, `agua-${v}-${n}-corre`, 6, 76, 16);
}
await Promise.all(T); fs.writeFileSync(path.join(S, 'datos.json'), JSON.stringify(D)); const t = fs.readdirSync(S).map((f) => [f, fs.statSync(path.join(S, f)).size]);
for (const v of ['h', 'v']) for (const n of ['casa', 'luz', 'agua', 'aire', 'placas']) console.log(v, n, Math.round(t.filter(([f]) => f.startsWith(`${n}-${v}`)).reduce((a, [, b]) => a + b, 0) / 1024), 'KB'); console.log(D.h.diferencial, D.h.general, D.h.chorro, D.v.chorro);
