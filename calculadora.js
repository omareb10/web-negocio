/* Calculadora de presupuesto orientativo: una pregunta por pantalla. Los precios están en tarifas.js y los textos en textos.js. */
(() => {
  "use strict";
  const caja = document.querySelector("[data-calculadora]"), S = window.SITE || {}, TA = window.TARIFAS; if (!caja || !TA || !window.TEXTOS) return;
  const X = window.TEXTOS.calculadora, Q = X.preguntas, FIN = ["vivienda", "pueblo", "urgencia"], RAMAS = {
    clima: () => ["splits", "aparato", "distancia"], luz: (r) => ["luzQue", ...({ puntos: ["puntos"], completa: ["metros"] }[r.luzQue] || [])],
    agua: (r) => ["aguaQue", ...({ grifo: ["cuantos"], sanitario: ["cuantos"], tuberias: ["zonaAgua"] }[r.aguaQue] || [])], solar: () => ["recibo", "bateria"], reforma: () => ["reformaQue"], otro: () => [],
  };
  const DUDA = new Set(["distancia", "metros", "recibo", "bateria", "puntos"]); // en estas también se puede contestar «No lo sé»
  const RANGOS = { distancia: { corta: [0, 0], media: [0, 4], larga: [4, 10], nose: [0, 8] }, puntos: { a: [1, 3], b: [4, 8], c: [9, 15], d: [16, 25], nose: [2, 12] }, metros: { a: [40, 60], b: [60, 90], c: [90, 120], d: [120, 170], nose: [60, 120] }, cuantos: { 1: [1, 1], 2: [2, 2], 3: [3, 4] }, splits: { 1: [1, 1], 2: [2, 2], 3: [3, 3], 4: [4, 5] } };
  let r = {}, i = 0, pueblo = "";
  const el = (t, a = {}, ...h) => { const e = document.createElement(t); for (const k in a) k === "class" ? (e.className = a[k]) : k.startsWith("on") ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]); e.append(...h.filter((x) => x != null)); return e; };
  const pasos = () => r.servicio === "otro" ? ["servicio"] : ["servicio", ...(r.servicio ? RAMAS[r.servicio](r) : ["", ""]), ...FIN];
  const dice = (k) => k === "pueblo" && r.pueblo === "otro" ? pueblo || Q.pueblo.o.otro : r[k] === "nose" ? X.noSe : Q[k].o[r[k]];
  const euros = (n) => n.toLocaleString("es-ES", { useGrouping: "always" }) + "\u00a0€";

  /* ---------- La cuenta: cada línea es [precio, cantidad mínima, cantidad máxima] ---------- */
  function lineas() {
    const L = [], m = (k, a = 1, b = a) => L.push([k, a, b]), g = (k) => RANGOS[k][r[k]];
    if (r.servicio === "clima") { const [a, b] = g("splits"), [d, e] = g("distancia"); m("climaInstalar1"); if (b > 1) m("climaInstalarMas", a - 1, b - 1); if (e) m("climaMetro", d * a, e * b); if (r.aparato === "no") m("climaAparato", a, b); }
    if (r.servicio === "luz") ({ averia: () => m("luzAveria"), cuadro: () => m("luzCuadro"), puntos: () => m("luzPunto", ...g("puntos")), completa: () => m("luzMetro", ...g("metros")) })[r.luzQue]();
    if (r.servicio === "agua") ({ fuga: () => m("aguaAveria"), termo: () => m("aguaTermo"), grifo: () => m("aguaGrifo", ...g("cuantos")), sanitario: () => m("aguaSanitario", ...g("cuantos")), tuberias: () => r.zonaAgua === "toda" ? m("aguaTuberiasCasa") : m("aguaTuberiasZona", r.zonaAgua === "dos" ? 2 : 1) })[r.aguaQue]();
    if (r.servicio === "solar") { const p = TA.placasPorRecibo, [a, b] = r.recibo === "nose" ? [p.a[0], p.c[1]] : p[r.recibo]; m("solarBase"); m("solarPlaca", a, b); if (r.bateria !== "no") m("solarBateria", r.bateria === "si" ? 1 : 0, 1); }
    if (r.servicio === "reforma") { if (r.reformaQue !== "cocina") m("reformaBano"); if (r.reformaQue !== "bano") m("reformaCocina"); }
    m(r.pueblo === "otro" ? "salidaLejos" : "salidaCerca"); return L;
  }
  function horquilla() {
    let min = 0, max = 0, pend = TA.ivaIncluido.estado !== "OK" || (r.servicio === "solar" && TA.placasPorRecibo.estado !== "OK"); for (const [k, a, b] of lineas()) { const p = TA.precios[k]; min += p.min * a; max += p.max * b; pend = pend || p.estado !== "OK"; }
    for (const [k, on] of [["urgente", r.urgencia === "ya"], ["local", r.vivienda === "local"]]) if (on) { const p = TA.recargos[k]; min *= p.min; max *= p.max; pend = pend || p.estado !== "OK"; }
    const d = TA.redondeo; min = Math.max(d, Math.floor(min / d) * d); max = Math.ceil(max / d) * d; if (max <= min) max = min + d; return { min, max, pend };
  }
  const deprueba = () => ["localhost", "127.0.0.1", ""].includes(location.hostname) || location.hostname.endsWith(".local");
  const wa = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;

  /* ---------- Pantallas ---------- */
  function pinta(foco = true, atras) {
    const P = pasos(), k = P[i]; let h; const hoja = el("div", { class: "calc__hoja" + (atras ? " is-atras" : "") });
    if (k === undefined) h = final(hoja, P); else {
      h = el("h3", { class: "calc__pregunta", tabindex: "-1", id: "calc-p" }, Q[k].p); hoja.append(h); if (Q[k].a) hoja.append(el("p", { class: "calc__ayuda" }, Q[k].a));
      const op = Object.entries(Q[k].o); if (DUDA.has(k)) op.push(["nose", X.noSe]);
      const ul = el("ul", { class: "calc__opciones", role: "list", "aria-labelledby": "calc-p" }, ...op.map(([v, t]) => { const b = el("button", { type: "button", class: "calc__opcion", "aria-pressed": r[k] === v, onclick: () => elige(k, v) }, el("span", {}, t)); b.insertAdjacentHTML("beforeend", '<svg class="chev" aria-hidden="true"><use href="#i-chev" /></svg>'); return el("li", {}, b); })); hoja.append(ul);
      if (k === "pueblo") { const inp = el("input", { type: "text", class: "calc__campo", id: "calc-pueblo", autocomplete: "address-level2", maxlength: "40" }); inp.value = pueblo; const f = el("form", { class: "calc__otro", onsubmit: (e) => { e.preventDefault(); pueblo = inp.value.trim(); if (!pueblo) return inp.focus(); r.pueblo = "otro"; i++; pinta(); } }, el("label", { for: "calc-pueblo" }, Q.pueblo.escribe), el("div", { class: "calc__fila" }, inp, el("button", { type: "submit", class: "btn" }, X.seguir))); f.hidden = r.pueblo !== "otro"; hoja.append(f); }
    }
    const cab = el("div", { class: "calc__cab" }, i ? el("button", { type: "button", class: "calc__atras link", onclick: () => { i--; pinta(true, true); } }, X.atras) : el("span"), k !== undefined ? el("p", { class: "calc__paso" }, r.servicio ? X.paso.replace("{n}", i + 1).replace("{total}", P.length) : "") : null);
    const bar = el("div", { class: "calc__barra", "aria-hidden": "true" }, el("span", { style: `transform:scaleX(${(k === undefined ? 1 : i / P.length).toFixed(3)})` })); caja.replaceChildren(cab, bar, hoja); if (foco) h.focus({ preventScroll: true });
    const t = caja.getBoundingClientRect(); if (foco && (t.top < 60 || t.top > 150)) scrollTo({ top: scrollY + t.top - 110, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function elige(k, v) {
    if (r[k] !== v && (k === "servicio" || k === "luzQue" || k === "aguaQue")) { const guarda = Object.fromEntries(FIN.filter((x) => r[x]).map((x) => [x, r[x]])); r = k === "servicio" ? guarda : { servicio: r.servicio, ...guarda }; }
    r[k] = v; if (k === "pueblo" && v === "otro") { [...caja.querySelectorAll(".calc__opcion")].forEach((b, n, a) => b.setAttribute("aria-pressed", n === a.length - 1)); const f = caja.querySelector(".calc__otro"); f.hidden = false; f.querySelector("input").focus(); return; } i++; pinta();
  }
  function final(hoja, P) {
    if (r.servicio === "otro") { const h = el("h3", { class: "calc__pregunta", tabindex: "-1" }, X.otro); hoja.append(h, el("p", { class: "calc__ayuda" }, X.otroTexto), el("div", { class: "calc__salidas" }, el("a", { class: "btn btn--wa", href: wa(X.mensajeOtro), target: "_blank", rel: "noopener" }, X.enviar))); return h; }
    const { min, max, pend } = horquilla(), ver = !pend || deprueba(), precio = X.entre.replace("{min}", euros(min)).replace("{max}", euros(max)), h = el("h3", { class: ver ? "calc__precio" : "calc__pregunta", tabindex: "-1" }, ver ? precio : X.sinPrecio);
    if (pend && ver) hoja.append(el("p", { class: "calc__prueba", role: "note" }, X.prueba)); hoja.append(h);
    hoja.append(ver ? el("p", { class: "calc__aviso" }, el("strong", {}, TA.ivaIncluido.valor ? X.ivaSi : X.ivaNo), " " + X.aviso) : el("p", { class: "calc__ayuda" }, X.sinPrecioTexto));
    const msg = [X.mensaje, "", ...P.map((k) => `${Q[k].c}: ${dice(k)}`), ...(!pend ? ["", X.mensajePrecio.replace("{precio}", precio.toLowerCase())] : [])].join("\n");
    hoja.append(el("div", { class: "calc__salidas" }, el("a", { class: "btn btn--wa", href: wa(msg), target: "_blank", rel: "noopener" }, X.enviar), el("button", { type: "button", class: "link calc__nuevo", onclick: () => { r = {}; pueblo = ""; i = 0; pinta(); } }, X.empezar)));
    hoja.append(el("h4", { class: "calc__sub" }, X.incluye), el("dl", { class: "calc__lista" }, ...P.map((k, n) => el("div", {}, el("dt", {}, Q[k].c), el("dd", {}, dice(k)), el("button", { type: "button", class: "link", "aria-label": `${X.cambiar}: ${Q[k].c}`, onclick: () => { i = n; pinta(true, true); } }, X.cambiar))))); return h;
  }
  caja.hidden = false; pinta(false);
})();
