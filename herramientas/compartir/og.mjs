// Hace la imagen de 1200×630 que sale al compartir la web por WhatsApp, Facebook, X… Hay una por idioma.
// La plantilla es og.html (fondo negro, el logo K&O, el nombre de config.js y la frase de la carpeta «textos»).
//
// Uso (desde la carpeta de la web):  node herramientas/compartir/og.mjs es     (o  ca,  o los dos)
// Necesita Google Chrome y las dependencias de herramientas/3d, que son las mismas:  cd herramientas/3d && npm install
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
const lee = (archivo, nombre) => { const ctx = { window: {} }; vm.runInNewContext(readFileSync(new URL(archivo, raiz), "utf8"), ctx); return ctx.window[nombre]; };
const SITE = lee("config.js", "SITE"), TEXTOS = { es: "textos/castellano.js", ca: "textos/catala.js" };
const idiomas = process.argv.slice(2).filter((i) => TEXTOS[i]);
if (!idiomas.length) { console.error("Di en qué idioma: node herramientas/compartir/og.mjs es  (o  ca)"); process.exit(1); }

const ANCHO = 1200, ALTO = 630;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--allow-file-access-from-files"], // la letra de la web (fuentes/), abierta como archivo
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: ANCHO, height: ALTO, deviceScaleFactor: 1 });
  for (const idioma of idiomas) {
    const frase = lee(TEXTOS[idioma], "TEXTOS").comun.oficios, destino = process.env.DESTINO || SITE.imagenCompartir[idioma];
    await page.goto(new URL("og.html", import.meta.url).href, { waitUntil: "networkidle0" });
    const inter = await page.evaluate(async (nombre, texto, lang) => {
      document.querySelector(".nombre").textContent = nombre;
      const sub = document.querySelector(".sub"); sub.textContent = texto; sub.lang = lang;
      await document.fonts.ready; await document.querySelector(".logo").decode();
      return [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Inter" && f.status === "loaded");
    }, SITE.nombre, frase, idioma);
    if (!inter) throw new Error("No se ha cargado la letra Inter (carpeta fuentes)");
    const png = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: ANCHO, height: ALTO } });
    // 4:4:4 para que el dorado del & no se emborrone sobre el negro
    const jpg = await sharp(png).jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true }).toBuffer();
    writeFileSync(destino.startsWith("/") ? destino : fileURLToPath(new URL(destino, raiz)), jpg);
    console.log(`${destino}: ${ANCHO}×${ALTO}, ${Math.round(jpg.length / 1024)} KB · ${SITE.nombre} / ${frase}`);
  }
} finally {
  await browser.close();
}
