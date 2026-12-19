// Hace img/og.jpg: la imagen de 1200×630 que sale al compartir la web por WhatsApp, Facebook, X…
// La plantilla es og.html (fondo negro, el logo K&O, y el nombre y el subtítulo de config.js).
//
// Uso (desde la carpeta de la web):  node herramientas/compartir/og.mjs
// Necesita Google Chrome, conexión (la letra Inter viene de Google Fonts) y las dependencias
// de herramientas/3d, que son las mismas:  cd herramientas/3d && npm install
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const req = createRequire(new URL("../3d/package.json", import.meta.url));
let puppeteer, sharp;
try {
  puppeteer = req("puppeteer-core");
  sharp = req("sharp");
} catch {
  console.error("Faltan las dependencias: cd herramientas/3d && npm install");
  process.exit(1);
}

const raiz = new URL("../../", import.meta.url);
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL("config.js", raiz), "utf8"), ctx);
const destino = ctx.window.SITE.imagenCompartir || "img/og.jpg";

const ANCHO = 1200, ALTO = 630;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: ANCHO, height: ALTO, deviceScaleFactor: 1 });
  await page.goto(new URL("og.html", import.meta.url).href, { waitUntil: "networkidle0" });
  const listo = await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector(".logo").decode();
    const inter = [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Inter" && f.status === "loaded");
    return { inter, textos: [...document.querySelectorAll("[data-campo]")].map((el) => el.textContent) };
  });
  if (!listo.inter) throw new Error("No se ha cargado la letra Inter (¿hay conexión a internet?)");
  const png = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: ANCHO, height: ALTO } });
  // 4:4:4 para que el dorado del & no se emborrone sobre el negro
  const jpg = await sharp(png).jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true }).toBuffer();
  writeFileSync(fileURLToPath(new URL(destino, raiz)), jpg);
  console.log(`${destino}: ${ANCHO}×${ALTO}, ${Math.round(jpg.length / 1024)} KB · ${listo.textos.join(" / ")}`);
} finally {
  await browser.close();
}
