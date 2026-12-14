// Renderiza una escena 3D en Chrome headless y guarda los fotogramas para la web.
// La web no carga nada de esta carpeta: solo recibe los WebP que salen de aquí.
//   node render.mjs <escena> preview <ancho> <alto> <t,t,t> <prefijo>      -> PNG de prueba en ./preview
//   node render.mjs <escena> frames <ancho> <alto> <n> <carpeta> [ssaa] [q] -> WebP 001..n
// Ejemplo (Clima, ordenador): node render.mjs clima frames 1600 1000 120 ../../img/3d/clima/1600 2 85
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

// puppeteer-core y sharp: primero de ./node_modules (npm install); si no están, de la caché de npx
const NPX = `${os.homedir()}/.npm/_npx/702923228c2ce1e6/node_modules/`;
function cargar(nombre) {
  for (const base of [path.join(ROOT, 'noop.js'), NPX + 'noop.js']) {
    try { return createRequire(base).resolve(nombre); } catch {}
  }
  throw new Error(`Falta ${nombre}: ejecuta «npm install» en ${ROOT}`);
}
const puppeteer = (await import(pathToFileURL(cargar('puppeteer-core')).href)).default;
const sharp = createRequire(import.meta.url)(cargar('sharp'));

const [escena, mode, A, B, C, Dd, E, F] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(escena || '') || !fs.existsSync(path.join(ROOT, 'escenas', `${escena}.js`))) {
  console.error('Uso: node render.mjs <escena> preview|frames ...  (escenas en ./escenas)');
  process.exit(1);
}

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((rq, rs) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(rq.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rs.writeHead(404); rs.end(); return; }
  rs.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(rs);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const w = +A, h = +B;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, args: ['--no-first-run', '--hide-scrollbars'],
});
const page = await browser.newPage();
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/favicon/.test(m.text())) console.log('[page]', m.type(), m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.setViewport({ width: 400, height: 300 });
await page.goto(`http://127.0.0.1:${port}/render.html?escena=${escena}`, { waitUntil: 'load' });
await page.waitForFunction('window.KS_READY === true', { timeout: 60000 });
// Cámara de inspección (solo pruebas): CAM='{"tg":[0,0,0],"az":0,"el":0,"fw":0.3}' node render.mjs ...
if (process.env.CAM) await page.evaluate((c) => { window.KS_CAM = JSON.parse(c); }, process.env.CAM);
// Opciones de prueba de la escena (solo las que la escena lea): OPT='{"solo":"rimR"}' node render.mjs ...
if (process.env.OPT) await page.evaluate((c) => { window.KS_OPT = JSON.parse(c); }, process.env.OPT);

const grab = async (t) => {
  const url = await page.evaluate((tt) => window.KS.render(tt), t);
  return Buffer.from(url.split(',')[1], 'base64');
};

if (mode === 'preview') {
  fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
  await page.evaluate((o) => window.KS.setup(o), { width: w, height: h, aspect: w / h });
  for (const t of C.split(',').map(Number)) {
    const png = await grab(t);
    const out = path.join(ROOT, 'preview', `${Dd}-${String(Math.round(t * 100)).padStart(3, '0')}.png`);
    fs.writeFileSync(out, png);
    console.log(out);
  }
} else if (mode === 'frames') {
  // Se renderiza a ssaa× el tamaño final y se reduce (lanczos3 si no se dice otra cosa): bordes limpios sin MSAA.
  // Opciones (solo Sol las usa; ver README):
  //   KERNEL=mitchell  reduce con un filtro más suave: menos dibujo fino que comprimir
  //   MOTION=8         desenfoque de movimiento: cada fotograma es la media (en luz lineal) de 8 instantes
  //   SHUTTER=0.5      repartidos en la mitad del tiempo entre dos fotogramas (obturador de 180°, como en cine:
  //                    suaviza el movimiento sin dejar borroso el fotograma en el que uno se para)
  const n = +C, dir = path.resolve(ROOT, Dd), ssaa = +(E || 2), q = +(F || 72);
  const kernel = process.env.KERNEL || 'lanczos3', S = Math.max(1, Math.round(+(process.env.MOTION || 1)));
  const obturador = Math.min(1, Math.max(0, +(process.env.SHUTTER || 0.5)));
  const lineal = Float32Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const aSrgb = (l) => { const c = l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255); };
  const fotograma = async (t) => {
    if (S === 1) return sharp(await grab(t)).resize(w, h, { kernel });
    const suma = new Float32Array(w * h * 3), dt = n > 1 ? 1 / (n - 1) : 0;
    for (let k = 0; k < S; k++) {
      const tk = Math.min(1, Math.max(0, t + ((k + 0.5) / S - 0.5) * dt * obturador));
      const raw = await sharp(await grab(tk)).removeAlpha().resize(w, h, { kernel }).raw().toBuffer();
      for (let p = 0; p < raw.length; p++) suma[p] += lineal[raw[p]];
    }
    const out = Buffer.alloc(suma.length);
    for (let p = 0; p < suma.length; p++) out[p] = aSrgb(suma[p] / S);
    return sharp(out, { raw: { width: w, height: h, channels: 3 } });
  };
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate((o) => window.KS.setup(o), { width: w * ssaa, height: h * ssaa, aspect: w / h });
  let total = 0; const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 1 : i / (n - 1);
    const img = await fotograma(t);
    // PNG_DIR=carpeta (solo pruebas): guarda también el fotograma sin comprimir, para probar calidades sin renderizar otra vez
    if (process.env.PNG_DIR) { fs.mkdirSync(process.env.PNG_DIR, { recursive: true }); await img.clone().png({ compressionLevel: 1 }).toFile(path.join(process.env.PNG_DIR, `${String(i + 1).padStart(3, '0')}.png`)); }
    const buf = await img.webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    const out = path.join(dir, `${String(i + 1).padStart(3, '0')}.webp`);
    fs.writeFileSync(out, buf); total += buf.length;
    if (i % 20 === 0 || i === n - 1) console.log(`${i + 1}/${n} ${(buf.length / 1024).toFixed(1)} KB · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  console.log(`total ${(total / 1024 / 1024).toFixed(2)} MB, media ${(total / n / 1024).toFixed(1)} KB`);
} else {
  console.error(`Modo desconocido: ${mode} (preview o frames)`);
}
await browser.close();
server.close();
