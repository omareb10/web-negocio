// Escribe en index.html lo que leen WhatsApp, Facebook, X y Google: el título, la descripción,
// la vista previa al compartir (Open Graph y Twitter) y los datos del negocio para Google (JSON-LD).
// Esos programas no ejecutan JavaScript, así que tiene que estar escrito en el HTML. Aquí se copia
// de config.js, para que cada dato (la dirección de la web, el teléfono…) se cambie en un solo sitio.
//
// Uso (desde la carpeta de la web):
//   node herramientas/compartir/generar.mjs              reescribe el bloque «compartir» de index.html
//   node herramientas/compartir/generar.mjs --comprobar  no cambia nada: avisa si index.html no coincide con config.js
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const raiz = new URL("../../", import.meta.url);
const html = new URL("index.html", raiz);

// config.js solo define window.SITE: se ejecuta aparte, sin navegador
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL("config.js", raiz), "utf8"), ctx);
const S = ctx.window.SITE;

function error(msg) {
  console.error(`config.js: ${msg}`);
  process.exit(1);
}
for (const k of ["urlPublica", "nombre", "nombreCorto", "subtitulo", "eslogan", "descripcion", "telefono", "direccion", "zona", "logoImagen", "imagenHero", "imagenCompartir"]) {
  if (!S[k]) error(`falta «${k}»`);
}

const nombre = S.nombre;
// La frase de debajo del nombre en img/og.jpg (para el texto alternativo de la imagen)
const subtitulo = S.subtituloCompartir || S.subtitulo;

// La dirección pública: https://dominio, sin ruta. Todas las direcciones de abajo salen de aquí.
const web = String(S.urlPublica).trim().replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+$/i.test(web)) error(`urlPublica tiene que ser https://dominio, sin nada detrás (ahora es «${S.urlPublica}»)`);
const url = (ruta = "") => new URL(ruta, `${web}/`).href;

// «Carrer Murada de Dalt, 28 · 43550 Ulldecona (Tarragona)»
const [calle, resto = ""] = S.direccion.split(/\s*·\s*/);
const cp = resto.match(/^(\d{5})\s+(.+?)\s*\(([^)]+)\)$/);
if (!cp) error(`la dirección tiene que ser «calle, número · CP Pueblo (Provincia)» (ahora es «${S.direccion}»)`);

// Datos para Google. Solo estos: nada de horario, valoraciones ni precios.
const negocio = {
  "@context": "https://schema.org",
  "@type": "Electrician",
  name: nombre,
  telephone: S.telefono.startsWith("+") ? S.telefono : `+34 ${S.telefono}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: calle,
    postalCode: cp[1],
    addressLocality: cp[2],
    addressRegion: cp[3],
    addressCountry: "ES",
  },
  areaServed: S.zona.split(/\s*,\s*|\s+y\s+/).filter(Boolean).map((name) => ({ "@type": "Place", name })),
  logo: url(S.logoImagen),
  image: url(S.imagenHero),
};

const attr = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const texto = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const meta = (clave, nombre, valor) => `<meta ${clave}="${nombre}" content="${attr(valor)}" />`;

const imagen = url(S.imagenCompartir);
const alt = `Logo ${S.nombreCorto}, ${nombre}. ${subtitulo}.`;

const INICIO = "<!-- compartir: lo escribe herramientas/compartir/generar.mjs a partir de config.js. No lo cambies aquí: cambia config.js y vuelve a ejecutarlo. -->";
const FIN = "<!-- /compartir -->";
const bloque = [
  INICIO,
  `<title>${texto(`${S.eslogan} | ${nombre}`)}</title>`,
  meta("name", "description", S.descripcion),
  `<link rel="canonical" href="${attr(url())}" />`,
  meta("property", "og:type", "website"),
  meta("property", "og:locale", "es_ES"),
  meta("property", "og:site_name", nombre),
  meta("property", "og:url", url()),
  meta("property", "og:title", nombre),
  meta("property", "og:description", S.descripcion),
  meta("property", "og:image", imagen),
  meta("property", "og:image:type", "image/jpeg"),
  meta("property", "og:image:width", 1200),
  meta("property", "og:image:height", 630),
  meta("property", "og:image:alt", alt),
  meta("name", "twitter:card", "summary_large_image"),
  meta("name", "twitter:title", nombre),
  meta("name", "twitter:description", S.descripcion),
  meta("name", "twitter:image", imagen),
  meta("name", "twitter:image:alt", alt),
  `<script type="application/ld+json">`,
  ...JSON.stringify(negocio, null, 2).replace(/</g, "\\u003c").split("\n"),
  `</script>`,
  FIN,
].map((l) => `  ${l}`).join("\n");

const actual = readFileSync(html, "utf8");
const hueco = /^[ \t]*<!-- compartir:[^\n]*-->\n[\s\S]*?<!-- \/compartir -->/m;
if (!hueco.test(actual)) {
  console.error("index.html: no encuentro el bloque entre «<!-- compartir: … -->» y «<!-- /compartir -->» dentro de <head>");
  process.exit(1);
}
const nuevo = actual.replace(hueco, () => bloque);

if (process.argv.includes("--comprobar")) {
  if (nuevo === actual) console.log("index.html coincide con config.js");
  else {
    console.error("index.html NO coincide con config.js: ejecuta  node herramientas/compartir/generar.mjs");
    process.exit(1);
  }
} else if (nuevo === actual) {
  console.log("index.html ya estaba al día");
} else {
  writeFileSync(html, nuevo);
  console.log(`index.html actualizado: vista previa y datos para Google con ${web}`);
}
