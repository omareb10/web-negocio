// La imagen fija de Climatización con el aire (para «reducir movimiento» y sin JavaScript): el mismo split y la misma neblina de la web, en una sola foto.
//   node cerca/niebla-fija.mjs <web en marcha> <carpeta de salida>
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const [web, sale] = process.argv.slice(2), espera = (ms) => new Promise((r) => setTimeout(r, ms)), W = 1440, H = 900, K = 1.25;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-first-run', '--use-angle=metal'] }), p = await b.newPage();
await p.setViewport({ width: W, height: H, deviceScaleFactor: K }); await p.setRequestInterception(true);
// En la foto no hay título: el split sube y deja sitio al aire
p.on('request', async (r) => { if (!/\/despiece\.js/.test(r.url())) return r.continue(); const c = await (await fetch(r.url())).text(); r.respond({ contentType: 'text/javascript', body: c.replace(/fin: \{ x: -17, y: \d+, S: \d+ \}/, 'fin: { x: -17, y: -130, S: 940 }') }); });
await p.goto(web, { waitUntil: 'load' });
const VE = '#climatizacion :is(.despiece__piezas, .despiece__aire)'; await p.addStyleTag({ content: `body *:not(${VE}, ${VE} *) { visibility: hidden !important; } ${VE} { visibility: visible !important; }` });
const T = await p.evaluate(() => { const t = document.querySelector('#climatizacion .scrub__track'); return [t.getBoundingClientRect().top + scrollY, t.offsetHeight - innerHeight]; });
for (const q of [0.5, 0.97]) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), T[0] + T[1] * q); await espera(1500); }
await espera(5000); const foto = await p.screenshot();
// El borde izquierdo se funde con el negro de la página, por si la neblina llega hasta él
const guarda = async (n, x, y, w, h, ancho) => { const i = await sharp(foto).extract({ left: Math.round(x * K), top: Math.round(y * K), width: Math.round(w * K), height: Math.round(h * K) }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * K)}" height="${Math.round(h * K)}"><defs><linearGradient id="a"><stop offset="0" stop-color="#000"/><stop offset=".14" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#a)"/></svg>`) }]).toBuffer().then((x) => sharp(x)).then((x) => x.resize({ width: ancho }).webp({ quality: 88 }).toFile(`${sale}/montado-niebla-${n}.webp`)); console.log(n, i.width, i.height, `${Math.round(i.size / 1024)} KB`); };
await guarda('h', 0, 70, W, 760, 1600); await guarda('v', 200, 70, 1000, 790, 900); b.close(); setTimeout(() => process.exit(0), 700);
