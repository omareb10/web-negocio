// Hace las páginas de la web, en castellano y en catalán, a partir de una sola plantilla.
//
//   config.js              los datos (teléfono, dirección pública de la web, fotos…)
//   textos/castellano.js   los textos en castellano
//   textos/catala.js       los mismos textos en catalán
//   resenas.js             las reseñas de los clientes (no se traducen)
//   plantillas/            el HTML, igual para los dos idiomas
//
// Uso, desde la carpeta de la web (o doble clic en «actualizar-web.command»):
//   node herramientas/generar.mjs              escribe las páginas
//   node herramientas/generar.mjs --comprobar  no escribe nada: avisa si alguna no está al día
//
// Las páginas ya hechas se guardan y se suben: en Vercel no se ejecuta nada.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = new URL("../", import.meta.url), ruta = (r) => fileURLToPath(new URL(r, RAIZ)), lee = (r) => readFileSync(ruta(r), "utf8");
const errores = [], falla = (m) => errores.push(m);
const para = () => { if (!errores.length) return; console.error(`\nNo se ha cambiado nada. ${errores.length === 1 ? "Hay algo" : `Hay ${errores.length} cosas`} que corregir:\n\n${errores.map((e) => `  · ${e}`).join("\n")}\n`); process.exit(1); };

/* ---------- Las direcciones: páginas y secciones en cada idioma ---------- */
const IDIOMAS = [
  { codigo: "es", nombre: "Castellano", archivo: "textos/castellano.js", og: "es_ES", manifiesto: "site.webmanifest", paginas: { inicio: "/", aviso: "/aviso-legal", privacidad: "/privacidad", resena: "/resena", sugerencia: "/sugerencias" } },
  { codigo: "ca", nombre: "Català", archivo: "textos/catala.js", og: "ca_ES", manifiesto: "ca/site.webmanifest", paginas: { inicio: "/ca", aviso: "/ca/avis-legal", privacidad: "/ca/privacitat", resena: "/ca/ressenya", sugerencia: "/ca/suggeriments" } },
];
const EN_EL_SELECTOR = ["ca", "es"]; // «Català | Castellano»
const SECCIONES = { // el nombre que usa el código: [castellano, catalán]
  inicio: ["inicio", "inici"], servicios: ["servicios", "serveis"], pasos: ["como-trabajamos", "com-treballem"], pasa: ["que-te-pasa", "que-et-passa"], climatizacion: ["climatizacion", "climatitzacio"], electricidad: ["electricidad", "electricitat"],
  fontaneria: ["fontaneria", "fontaneria"], solar: ["solar", "solar"], casa: ["casa", "casa"], reformas: ["reformas", "reformes"], trabajos: ["trabajos", "treballs"],
  porque: ["porque", "per-que"], nosotros: ["nosotros", "nosaltres"], resenas: ["resenas", "ressenyes"], contacto: ["contacto", "contacte"], preguntas: ["preguntas", "preguntes"], pie: ["pie", "peu"],
};

/* ---------- Leer los archivos de datos ---------- */
const abre = (archivo, nombre) => {
  const ctx = { window: {} };
  try { vm.runInNewContext(lee(archivo), ctx, { filename: archivo }); } catch (e) {
    const linea = (String(e.stack).match(new RegExp(`${archivo.replace(/[.]/g, "\\.")}:(\\d+)`)) || [])[1];
    falla(e.code === "ENOENT" ? `falta el archivo ${archivo}` : `${archivo}${linea ? `, línea ${linea}` : ""}: falta o sobra una coma, unas comillas o una llave ahí o justo antes (${e.message})`); para();
  }
  return ctx.window[nombre];
};
const C = abre("config.js", "SITE"), RESENAS = abre("resenas.js", "RESENAS"), TEXTOS = Object.fromEntries(IDIOMAS.map((i) => [i.codigo, abre(i.archivo, "TEXTOS")]));

for (const k of ["urlPublica", "nombre", "nombreCorto", "anos", "telefono", "whatsapp", "email", "direccion", "googleMapsQuery", "zona", "titular", "nif", "logoImagen", "imagenHero", "imagenCompartir", "equipo", "trabajos"]) if (!C[k] || C[k].length === 0) falla(`config.js: falta «${k}»`);
para();
const WEB = String(C.urlPublica).trim().replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+$/i.test(WEB)) falla(`config.js: urlPublica tiene que ser https://dominio, sin nada detrás (ahora es «${C.urlPublica}»)`);
const [CALLE, RESTO = ""] = C.direccion.split(/\s*·\s*/), CP = RESTO.match(/^(\d{5})\s+(.+?)\s*\(([^)]+)\)$/) || [];
if (!CP[0]) falla(`config.js: la dirección tiene que ser «calle, número · CP Pueblo (Provincia)» (ahora es «${C.direccion}»)`);

/* ---------- Los dos archivos de textos tienen que tener las mismas piezas ---------- */
const hojas = (v, camino = "") => (typeof v === "string" ? [[camino, v]] : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => hojas(x, camino ? `${camino} > ${k}` : k)) : [[camino, null]]);
const [ES, CA] = IDIOMAS.map((i) => new Map(hojas(TEXTOS[i.codigo]))), [F_ES, F_CA] = IDIOMAS.map((i) => i.archivo);
const datos = (t) => (t.match(/\{\w+\}|\]\([^)]*\)/g) || []).sort().join(" "), forma = (t) => t.split("\n").map((l) => (l.match(/^(## |- |\| )/) || [l.trim() ? "p" : ""])[0]).join("\n");
for (const [k] of ES) if (!CA.has(k)) falla(`${F_CA}: falta «${k}», que sí está en castellano`);
for (const [k, t] of CA) {
  if (!ES.has(k)) { falla(`${F_ES}: falta «${k}», que sí está en catalán`); continue; }
  const e = ES.get(k); if (typeof t !== "string" || typeof e !== "string") { falla(`«${k}» tiene que ser un texto entre comillas`); continue; }
  if (!t.trim() !== !e.trim()) falla(`${t.trim() ? F_ES : F_CA}: «${k}» está vacío`);
  if (datos(t) !== datos(e)) falla(`«${k}»: lo que va entre llaves { } y los enlaces ( ) tienen que ser los mismos en los dos idiomas (castellano: ${datos(e) || "ninguno"}; catalán: ${datos(t) || "ninguno"})`);
  if (forma(t) !== forma(e)) falla(`«${k}»: no tiene los mismos títulos, puntos o párrafos en los dos idiomas`);
}
for (const [archivo, M] of [[F_ES, ES], [F_CA, CA]]) for (const [k, t] of M) {
  const mal = String(t).match(/\S*(?:l[.•∙⋅‧]l|[ŀĿ])\S*/i); if (mal) falla(`${archivo}: en «${k}», «${mal[0]}» tiene que llevar el punto volado: l·l`);
  if ((String(t).match(/\*\*/g) || []).length % 2) falla(`${archivo}: en «${k}» hay un ** sin su pareja`);
}
for (const f of C.trabajos) { if (!ES.has(`trabajos > fotos > ${f.foto} > 0`)) falla(`La foto «${f.foto}» de config.js no tiene texto en la carpeta textos (en «trabajos»)`); for (const t of ["m", "g"]) if (!existsSync(ruta(`img/trabajos/${f.foto}-${t}.webp`))) falla(`config.js: no existe la foto img/trabajos/${f.foto}-${t}.webp`); }
para();

/* ---------- Del texto al HTML ---------- */
const html = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), atributo = (t) => html(t).replace(/"/g, "&quot;");
const wa = (mensaje) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(mensaje)}`, web = (r) => (r === "/" ? `${WEB}/` : WEB + r);
const version = {}, conVersion = (r) => `${r}?v=${(version[r] ||= createHash("sha256").update(readFileSync(ruta(`.${r}`))).digest("hex").slice(0, 8))}`; // si el archivo cambia, el navegador lo vuelve a pedir
const DIRECCION = C.direccion.replace(/\s*·\s*/g, ", "), TEL = `tel:${C.telefono.replace(/[^\d+]/g, "")}`, CORREO = `mailto:${C.email}`;

const pagina = (I, clave) => {
  const T = TEXTOS[I.codigo], n = IDIOMAS.indexOf(I), O = IDIOMAS[1 - n], inicio = clave === "inicio", legal = { aviso: T.avisoLegal, privacidad: T.privacidad }[clave], suelta = { resena: T.resena, sugerencia: T.sugerencia }[clave];
  const DATOS = { nombre: C.nombre, corto: C.nombreCorto, anos: C.anos, telefono: C.telefono, correo: C.email, direccion: DIRECCION, titular: C.titular, nif: C.nif, oficios: T.comun.oficios, zona: `${C.zona.slice(0, -1).join(", ")} ${T.comun.y} ${C.zona.at(-1)}`, electrico: T.pasa.electrico };
  const SITIOS = { ...I.paginas, correo: CORREO, telefono: TEL };
  // {datos} y apóstrofos tipográficos. «n» y «total» los rellena el navegador
  const rellena = (t) => String(t).replace(/\{(\w+)\}/g, (x, k) => (k in DATOS ? rellena(DATOS[k]) : k === "n" ? x : (falla(`${I.archivo}: no existe el dato ${x}`), x))).replace(/(\p{L})'(?=\p{L})/gu, "$1’");
  const plano = (t) => rellena(t).replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const enlace = (texto, sitio) => {
    const a = SITIOS[sitio] || (/^(https:|tel:)/.test(sitio) ? sitio : (falla(`${I.archivo}: el enlace a «${sitio}» no existe`), "#")), fuera = a.startsWith("https:"), aparte = !legal && I.paginas[sitio]; // en otra pestaña, para no perder lo que se ha escrito en un formulario
    return `<a href="${atributo(a)}"${aparte ? ' target="_blank"' : ""}${fuera || aparte ? ' rel="noopener"' : ""}>${texto}</a>`;
  };
  const NOMBRE = html(C.nombre), rico = (t) => html(rellena(t)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, x, s) => enlace(x, s)).replaceAll(NOMBRE, I.codigo === "ca" ? NOMBRE : `<span lang="ca">${NOMBRE}</span>`);

  /* Las páginas legales: títulos, párrafos, listas y datos */
  const anclas = (t) => t.split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3).normalize("NFD").replace(/[\u0300-\u036f·]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  const cuerpo = (t) => {
    const ids = anclas(t), sale = []; let k = 0, grupo = "";
    const abre = (g) => { if (g === grupo) return; if (grupo) sale.push(`      </${grupo}>`); if (g) sale.push(g === "dl" ? '      <dl class="legal__datos">' : `      <${g}>`); grupo = g; };
    for (const l of t.trim().split("\n")) {
      if (l.startsWith("- ")) { abre("ul"); sale.push(`        <li>${rico(l.slice(2))}</li>`); } else if (l.startsWith("| ")) { abre("dl"); const [a, ...b] = l.slice(2).split(" | "); sale.push(`        <div><dt>${rico(a)}</dt><dd>${rico(b.join(" | "))}</dd></div>`); }
      else { abre(""); if (l.startsWith("## ")) { sale.push(`${sale.length ? "\n" : ""}      <h2 id="${ids[k]}" data-sec="${k++}">${rico(l.slice(3))}</h2>`); } else if (l.trim()) sale.push(`      <p>${rico(l)}</p>`); }
    }
    abre(""); return sale.join("\n");
  };

  /* Lo que leen Google, WhatsApp, Facebook… en la cabecera */
  const url = web(I.paginas[clave]), titulo = `${plano((inicio ? T.google : legal || suelta).titulo)} | ${C.nombre}`, tituloCompartir = inicio ? C.nombre : titulo, descripcion = plano((inicio ? T.google : legal || suelta).descripcion), imagen = web(`/${C.imagenCompartir[I.codigo]}`), alt = `Logo ${C.nombreCorto}, ${C.nombre}. ${plano(T.comun.oficios)}.`;
  if (descripcion.length > 160) falla(`${I.archivo}: la descripción de «${titulo}» tiene ${descripcion.length} letras; más de 160, Google la corta`);
  const meta = (tipo, k, v) => `<meta ${tipo}="${k}" content="${atributo(v)}" />`, otros = IDIOMAS.map((i) => `<link rel="alternate" hreflang="${i.codigo}" href="${web(i.paginas[clave])}" />`);
  // Solo datos del negocio que son verdad: nada de horario, valoraciones ni precios
  const negocio = {
    "@context": "https://schema.org", "@type": "Electrician", "@id": `${WEB}/#negocio`, name: C.nombre, description: descripcion, url,
    telephone: C.telefono.startsWith("+") ? C.telefono : `+34 ${C.telefono}`,
    address: { "@type": "PostalAddress", streetAddress: CALLE, postalCode: CP[1], addressLocality: CP[2], addressRegion: CP[3], addressCountry: "ES" },
    areaServed: C.zona.map((name) => ({ "@type": "Place", name })), logo: web(`/${C.logoImagen}`), image: web(`/${C.imagenHero}`),
  };
  const cabecera = [
    `<title>${html(titulo)}</title>`, meta("name", "description", descripcion), `<link rel="canonical" href="${url}" />`, ...otros, `<link rel="alternate" hreflang="x-default" href="${web(IDIOMAS[0].paginas[clave])}" />`,
    meta("property", "og:type", "website"), meta("property", "og:locale", I.og), meta("property", "og:locale:alternate", O.og), meta("property", "og:site_name", C.nombre), meta("property", "og:url", url), meta("property", "og:title", tituloCompartir), meta("property", "og:description", descripcion),
    meta("property", "og:image", imagen), meta("property", "og:image:type", "image/jpeg"), meta("property", "og:image:width", 1200), meta("property", "og:image:height", 630), meta("property", "og:image:alt", alt),
    meta("name", "twitter:card", "summary_large_image"), meta("name", "twitter:title", tituloCompartir), meta("name", "twitter:description", descripcion), meta("name", "twitter:image", imagen), meta("name", "twitter:image:alt", alt),
    ...(inicio ? ['<script type="application/ld+json">', ...JSON.stringify(negocio, null, 2).replace(/</g, "\\u003c").split("\n"), "</script>"] : []),
  ].map((l) => `  ${l}`).join("\n");

  /* Lo que necesita el código del navegador: los avisos y a dónde se escribe */
  const llano = (v) => (typeof v === "string" ? plano(v) : Array.isArray(v) ? v.map(llano) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, llano(x)])));
  const mias = inicio ? Object.keys(SECCIONES) : legal ? [...anclas(legal.texto).keys()] : [], suyas = inicio ? (k) => SECCIONES[k][1 - n] : (k) => anclas((clave === "aviso" ? TEXTOS[O.codigo].avisoLegal : TEXTOS[O.codigo].privacidad).texto)[k];
  const navegador = { ...(inicio ? { whatsapp: C.whatsapp, correo: C.email, formspree: C.formspreeId || "", ...llano(T.avisos) } : { ...(suelta && { whatsapp: C.whatsapp, correo: C.email, resenas: llano(T.avisos.resenas) }), menu: llano(T.avisos.menu) }), secciones: Object.fromEntries([...mias.map((k) => [k, suyas(k)]), ["pie", SECCIONES.pie[1 - n]]]) };

  /* Las reseñas publicadas: solo las que tienen permiso, tal cual las escribió el cliente */
  const resenas = (RESENAS.lista || []).filter((r) => r.permiso === true && r.texto && r.nombre).map((r) => {
    const s = Math.max(1, Math.min(5, r.estrellas | 0));
    return { html: `<li class="resena"${r.idioma && r.idioma !== I.codigo ? ` lang="${r.idioma}"` : ""}><p class="resena__estrellas" role="img" lang="${I.codigo}" aria-label="${atributo(plano(T.avisos.resenas.de5).replace("{n}", s))}">${Array.from({ length: 5 }, (_, i) => `<svg aria-hidden="true"${i < s ? ' class="si"' : ""}><use href="#i-estrella" /></svg>`).join("")}</p><blockquote>${html(r.texto)}</blockquote><p class="resena__quien"><strong>${html(r.nombre)}</strong>${[r.pueblo, r.trabajo].filter(Boolean).length ? `, ${html([r.pueblo, r.trabajo].filter(Boolean).join(". "))}` : ""}</p></li>` };
  });

  const ancla = Object.fromEntries(Object.entries(SECCIONES).map(([k, v]) => [k, v[n]]));
  const X = {
    ...T, c: { ...C, tel: TEL, mailto: CORREO, direccion: DIRECCION, ano: new Date().getFullYear() }, ancla,
    p: { idioma: I.codigo, nombre: NOMBRE, inicio, legal: legal && { ...legal, cuerpo: cuerpo(legal.texto) }, suelta: suelta && { encabezado: suelta.titulo.replace(/([^.?!])$/, "$1.") }, [clave]: true, manifiesto: `/${I.manifiesto}`, cabecera, navegador: JSON.stringify(navegador).replace(/</g, "\\u003c"), resenas, hayResenas: resenas.length > 0, google: RESENAS.enlaceGoogle || "", origen: `herramientas/generar.mjs con plantillas/ y ${I.archivo}` },
    ir: Object.fromEntries(Object.entries(ancla).map(([k, a]) => [k, inicio || k === "pie" ? `#${a}` : k === "inicio" ? I.paginas.inicio : `${I.paginas.inicio}#${a}`])), pagina: I.paginas,
    idiomas: EN_EL_SELECTOR.map((c) => IDIOMAS.find((i) => i.codigo === c)).map((i) => ({ codigo: i.codigo, nombre: i.nombre, ruta: i.paginas[clave], este: i === I })),
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.googleMapsQuery)}`,
    obras: C.trabajos.map((f) => ({ ...f, ancha: f.ancho > f.alto, texto: T.trabajos.fotos[f.foto] })),
    averias: Object.entries(T.pasa.problemas).map(([id, a]) => ({ id, ...a, tituloNo: a.noHacer ? T.pasa.noHacer : T.pasa.noTocar, no: a.noHacer || a.noTocar })),
    partes: Object.entries(T.casa.partes).map(([id, a]) => ({ id, ...a })), equipo: C.equipo.map((q, i) => ({ ...q, alt: T.nosotros.fotos[i] })),
  };

  /* ---------- La plantilla. {{clave}} pone un texto; {{{clave}}}, HTML ya hecho; {{#clave}}…{{/clave}} repite una lista o sale solo si hay algo;
     {{^clave}}…{{/clave}}, si no lo hay; {{> parte}} mete plantillas/partes/parte.html; {{v /archivo}}, un archivo con su versión; {{wa clave}}, un enlace de WhatsApp con ese mensaje ---------- */
  const busca = (k, pila) => {
    if (k === ".") return pila[0]; if (k === "@n") return pila.find((x) => x && x["@n"])?.["@n"];
    const [a, ...resto] = k.split("."); let v; for (const x of pila) if (x != null && typeof x === "object" && a in x) { v = x[a]; for (const r of resto) v = v?.[r]; break; } return v;
  };
  const usa = (k, pila) => { const v = busca(k, pila); if (v === undefined || v === null || typeof v === "object") falla(`plantillas: «${k}» no existe en ${I.archivo}`); else usadas.add(v); return v; };
  const pon = (t, pila, dentroDe = false) => { // dentroDe: el trozo empieza ya dentro de una etiqueta (un atributo que sale o no sale)
    let sale = "", i = 0; const enEtiqueta = () => { const a = sale.lastIndexOf("<"), b = sale.lastIndexOf(">"); return a === b ? dentroDe : a > b; }; const re = /\{\{(\{?)([#^>/]?)\s*([^{}]+?)\s*\}\}(\}?)/g; let m;
    while ((m = re.exec(t))) {
      const antes = t.slice(i, m.index), [todo, cruda, signo, clave] = m; sale += antes; i = m.index + todo.length;
      if (signo === ">") { sale += pon(lee(`plantillas/partes/${clave}.html`).replace(/\n$/, ""), pila); continue; }
      if (signo === "/") { falla(`plantillas: sobra {{/${clave}}}`); continue; }
      if (signo === "#" || signo === "^") {
        let hondo = 1, j = i; const fin = /\{\{([#^/])\s*([^{}]+?)\s*\}\}/g; fin.lastIndex = i; let f; while (hondo && (f = fin.exec(t))) { if (f[2] === clave) hondo += f[1] === "/" ? -1 : 1; j = f.index; } if (!f) { falla(`plantillas: falta cerrar {{${signo}${clave}}}`); return sale; }
        const v = busca(clave, pila), hay = Array.isArray(v) ? v.length > 0 : !!v, dentro = t.slice(i, j), e = enEtiqueta(); i = re.lastIndex = j + f[0].length;
        if (signo === "^") { if (!hay) sale += pon(dentro, pila, e); } else if (Array.isArray(v)) sale += v.map((x, q) => pon(dentro, [x, { "@n": q + 1 }, ...pila], e)).join(""); else if (hay) sale += pon(dentro, typeof v === "object" ? [v, ...pila] : pila, e); continue;
      }
      const [ayuda, arg] = clave.split(/\s+/);
      if (ayuda === "v" && arg) sale += conVersion(arg); else if (ayuda === "wa" && arg) sale += atributo(wa(plano(usa(arg, pila)))); else if (cruda) sale += usa(clave, pila); else { const v = usa(clave, pila); sale += enEtiqueta() ? atributo(plano(v)) : rico(v); }
    }
    return sale + t.slice(i);
  };
  return pon(lee(`plantillas/${inicio ? "inicio" : legal ? "legal" : "opinar"}.html`), [X]).replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n");
};
const usadas = new Set();

/* ---------- Escribir ---------- */
const SALIDA = new Map();
for (const I of IDIOMAS) {
  for (const k of Object.keys(I.paginas)) SALIDA.set(`${I.paginas[k] === "/" ? "/index" : I.paginas[k] === "/ca" ? "/ca/index" : I.paginas[k]}.html`.slice(1), pagina(I, k));
  const T = TEXTOS[I.codigo], zona = `${C.zona.slice(0, -1).join(", ")} ${T.comun.y} ${C.zona.at(-1)}`, icono = (t, m) => ({ src: `/img/icono-${t}.png`, sizes: `${t}x${t}`, type: "image/png", ...(m && { purpose: m }) });
  SALIDA.set(I.manifiesto, `${JSON.stringify({ name: C.nombre, short_name: C.nombreCorto, description: T.portada.donde.replace("{oficios}", T.comun.oficios).replace("{zona}", zona), lang: I.codigo, start_url: I.paginas.inicio, display: "browser", background_color: "#000000", theme_color: "#000000", icons: [icono(192), icono(512), icono(512, "maskable")] }, null, 2)}\n`);
}
const sinUsar = [...ES].filter(([k, t]) => t.trim() && !usadas.has(t) && !/^(avisos|(avisoLegal|privacidad) > (texto|descripcion)|google|casa > partes|pasa > (electrico|problemas)|comun > y|trabajos > fotos|(menu|pie) > resenas|resenas > (titulo|google|otra)|(resena|sugerencia) > (titulo|descripcion))/.test(k)).map(([k]) => k);
para();
if (sinUsar.length) console.warn(`Aviso: estos textos no salen en ninguna página: ${sinUsar.join("; ")}`);
const viejas = [...SALIDA].filter(([f, t]) => !existsSync(ruta(f)) || lee(f) !== t).map(([f]) => f);
if (process.argv.includes("--comprobar")) {
  if (viejas.length) { console.error(`No están al día: ${viejas.join(", ")}. Ejecuta  node herramientas/generar.mjs`); process.exit(1); }
  console.log(`Las ${SALIDA.size} páginas y archivos están al día.`);
} else {
  for (const f of viejas) { mkdirSync(dirname(ruta(f)), { recursive: true }); writeFileSync(ruta(f), SALIDA.get(f)); }
  console.log(viejas.length ? `Hecho. Se han actualizado: ${viejas.join(", ")}` : "Todo estaba ya al día: no ha hecho falta cambiar nada.");
}
