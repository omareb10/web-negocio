/* La casa interactiva: mandos, etiquetas y textos. El 3D (casa3d.js y la librería) solo se descarga al acercarse a la sección. */
(() => {
  "use strict";
  const sec = document.querySelector("[data-casa]"), S = window.SITE || {}; if (!sec || !window.TEXTOS) return;
  const X = window.TEXTOS.casa, Y = window.TEXTOS.averias, $ = (q, e = sec) => e.querySelector(q), marco = $(".casa__marco"), lienzo = $(".casa__lienzo"), panel = $(".casa__panel"), pista = $(".casa__pista"), partes = [...sec.querySelectorAll(".casa__parte")];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), estrecho = matchMedia("(max-width: 734px)");
  let casa = null, mod = null, vista = "casa", visible = false, pinta = 0, antes = 0, turno = 0, lentos = 0, buenos = 0, medidos = 0, suma = 0, estado = {};

  const el = (t, a = {}, ...h) => { const e = document.createElement(t); for (const k in a) k === "class" ? (e.className = a[k]) : k.startsWith("on") ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]); e.append(...h.filter((x) => x != null)); return e; };
  const espera = (ms) => { const n = turno; return new Promise((si) => setTimeout(() => n === turno && si(), quieto.matches ? Math.min(ms, 900) : ms)); };
  const soporta = () => { try { return "DecompressionStream" in window && !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; } };

  /* ---------- Carga ---------- */
  async function cargar() {
    if (casa || cargar.ya) return; cargar.ya = true; sec.classList.add("is-cargando");
    try {
      mod = await import("./casa3d.js" + cargar.v); const peque = Math.min(innerWidth, innerHeight) * (devicePixelRatio || 1) < 1100 || innerWidth < 735;
      casa = await mod.Casa.crear(lienzo, { base: sec.dataset.casa, peque, lento: quieto.matches }); sec.casa = casa;
      sec.classList.remove("is-cargando"); sec.classList.add("is-viva"); lienzo.tabIndex = 0; lienzo.setAttribute("aria-label", X.ayudaLienzo); medir(); casa.ir("casa", true); casa.cuadro(0.001); etiquetas(); requestAnimationFrame(() => sec.classList.add("is-lista")); despierta(); if (cargar.luego) { ver(cargar.luego); cargar.luego = null; }
    } catch (e) { sec.classList.remove("is-cargando", "is-viva"); sec.classList.add("is-fija"); console.warn("Casa 3D no disponible:", e && e.message); }
  }
  cargar.v = (/\?.*$/.exec((document.currentScript || {}).src || "") || [""])[0];

  function medir() {
    if (!casa) return; const ancho = panel.offsetWidth ? panel.offsetWidth < marco.clientWidth * 0.7 : innerWidth > 1068, abierto = vista !== "casa", c = $(".casa__copy"), r = marco.getBoundingClientRect(); const nav = parseFloat(getComputedStyle(sec).getPropertyValue("--top-h")) || 44;
    const debajo = sec.classList.contains("is-averia") && getComputedStyle(panel).position === "relative"; // en vertical, los consejos van por debajo de la casa
    casa.hueco = debajo ? { izq: 0, abajo: 0, arriba: nav } : abierto ? (ancho ? { izq: panel.offsetLeft + panel.offsetWidth, abajo: 0, arriba: nav } : { izq: 0, abajo: panel.offsetHeight, arriba: nav }) : marco.clientHeight < 480 && innerWidth > 640 ? { izq: c.offsetLeft + c.offsetWidth, abajo: 0, arriba: nav } : { izq: 0, abajo: ancho ? 0 : 40, arriba: c.offsetTop + c.offsetHeight }; casa.medir();
  }
  new ResizeObserver(() => { medir(); despierta(); }).observe(marco); new ResizeObserver(() => { if (vista !== "casa") { medir(); despierta(); } }).observe(panel);

  /* ---------- Bucle: solo pinta cuando algo se mueve y la sección se ve ---------- */
  function despierta() { if (casa && visible && !pinta) { antes = 0; pinta = requestAnimationFrame(bucle); } }
  function bucle(t) {
    const dt = antes ? Math.min(0.05, (t - antes) / 1000) : 0.016; if (antes) mideRitmo(t - antes); antes = t; const sigue = casa.cuadro(dt); etiquetas(); alPintar && alPintar(dt); pinta = visible && !document.hidden && sigue ? requestAnimationFrame(bucle) : 0;
  }
  function mideRitmo(ms) { // si el aparato no llega a 45 imágenes por segundo, se baja la nitidez
    if (ms > 120) return; suma += ms; if (++medidos < 40) return; const m = suma / medidos; suma = medidos = 0; if (m > 22 && casa.dpr > 1) { lentos++; buenos = 0; casa.dpr = Math.max(1, casa.dpr * 0.78); casa.medir(); } else if (m < 17.6 && casa.dpr < casa.dprMax && lentos < 3 && ++buenos > 8) { buenos = 0; casa.dpr = Math.min(casa.dprMax, casa.dpr / 0.78); casa.medir(); }
  }
  new IntersectionObserver((e) => { if (e[0].isIntersecting && soporta()) cargar(); else if (e[0].isIntersecting) sec.classList.add("is-fija"); }, { rootMargin: "120% 0px" }).observe(sec);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; document.documentElement.classList.toggle("casa-abierta", visible && vista !== "casa"); despierta(); }, { rootMargin: "4% 0px" }).observe(marco); document.addEventListener("visibilitychange", despierta);

  /* ---------- Etiquetas sobre la casa ---------- */
  function etiquetas() {
    if (vista !== "casa") return; const alto = marco.clientHeight, an = marco.clientWidth;
    for (const p of partes) { const q = casa.punto(mod.ANCLAS[p.dataset.parte]), poste = +(estrecho.matches ? p.dataset.posteM : p.dataset.poste) * (alto < 480 ? 0.42 : 1), w = p.offsetWidth, x = Math.min(Math.max(q.x, 8), an - 8), izq = x + w > an - 12, bajo = poste < 0; p.classList.toggle("is-izq", izq); p.classList.toggle("is-abajo", bajo); p.style.setProperty("--poste", Math.abs(poste) + "px"); p.style.transform = `translate(${(izq ? x - w : x).toFixed(1)}px, ${(bajo ? q.y : Math.min(alto - 60, q.y - poste)).toFixed(1)}px)`; }
  }
  for (const p of partes) $("a", p).addEventListener("click", (e) => { if (!casa && !soporta()) return; e.preventDefault(); if (casa) ver(p.dataset.parte); else { cargar.luego = p.dataset.parte; cargar(); } });

  /* ---------- Girar con el dedo, el ratón o el teclado ---------- */
  let dedo = null; lienzo.addEventListener("pointerdown", (e) => { if (!casa || e.button) return; dedo = { x: e.clientX, y: e.clientY, id: e.pointerId }; lienzo.setPointerCapture(e.pointerId); lienzo.classList.add("is-asida"); });
  lienzo.addEventListener("pointermove", (e) => { if (!dedo || e.pointerId !== dedo.id) return; casa.girar(e.clientX - dedo.x, e.pointerType === "mouse" ? e.clientY - dedo.y : 0); dedo.x = e.clientX; dedo.y = e.clientY; pista.classList.add("is-vista"); despierta(); });
  for (const n of ["pointerup", "pointercancel"]) lienzo.addEventListener(n, () => { dedo = null; lienzo.classList.remove("is-asida"); });
  lienzo.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (d && casa) { e.preventDefault(); casa.girar(...d); despierta(); } }); sec.addEventListener("keydown", (e) => { if (e.key === "Escape" && vista !== "casa") vista in Y.lista ? ver("averias") : cerrar(); });

  /* ---------- Piezas del panel ---------- */
  let alPintar = null, texto = null;
  const di = (t) => { if (texto && texto.textContent !== t) { texto.textContent = t; texto.classList.remove("is-nuevo"); void texto.offsetWidth; texto.classList.add("is-nuevo"); } };
  const boton = (t, fn, clase = "casa__ficha") => el("button", { type: "button", class: clase, onclick: fn }, t);
  const fichas = (nombre, lista, fn) => el("div", { class: "casa__fichas", role: "group", "aria-label": nombre }, ...lista.map(([k, t, on]) => { const b = boton(t, () => fn(k, b)); b.dataset.k = k; b.setAttribute("aria-pressed", !!on); return b; }));
  const elige = (nombre, lista, fn) => { const g = el("div", { class: "casa__elige", role: "group", "aria-label": nombre }, ...lista.map(([k, t, on]) => { const b = boton(t, () => { [...g.children].forEach((x) => x.setAttribute("aria-pressed", x === b)); fn(k); despierta(); }, "casa__opcion"); b.setAttribute("aria-pressed", !!on); return b; })); return g; };
  function montaPanel(k, cuerpo) {
    const t = X[k]; texto = el("p", { class: "casa__texto", "aria-live": "polite" });
    panel.replaceChildren(el("h3", { class: "casa__titulo", tabindex: "-1" }, t.titulo), texto, el("div", { class: "casa__mandos" }, ...cuerpo), el("div", { class: "casa__salidas" },
      el("a", { class: "btn btn--wa", href: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t.whatsapp)}`, target: "_blank", rel: "noopener" }, X.quiero), boton(X.volver, () => cerrar(), "casa__volver link")));
  }

  function limpia() { // todo encendido y en su sitio
    turno++; alPintar = null; const f = casa.f; [f.pv, f.aCasa, f.aBat, f.deBat, f.red, f.aRed, f.gasA, f.gasB, f.chispa, f.chorroBano, f.chorroCocina, ...Object.values(f.luz), ...Object.values(f.agua)].forEach((x) => x.pon(false)); casa.secar(); casa.dif.meta = 0; casa.puerta.meta = 0; casa.corte.meta = 1; casa.clima.meta = 0; for (const k in casa.lamp) casa.lamp[k].meta = 1; if (casa.obra) casa.obra.t = 99;
  }
  function ver(k) {
    limpia(); vista = k; estado = {}; const av = k === "averias" || k in Y.lista; sec.classList.toggle("is-averia", av); sec.classList.add("is-dentro"); document.documentElement.classList.add("casa-abierta"); sec.dataset.vista = k; panel.hidden = false; panel.scrollTop = 0; panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = ""; av ? averia(k) : ESCENAS[k](); medir(); casa.ir(av ? (AVERIAS[k] || { vista: "casa" }).vista : k); despierta(); const h = $(".casa__titulo"); h && h.focus({ preventScroll: true });
    const r = marco.getBoundingClientRect(); if (Math.abs(r.top) > 60) scrollTo({ top: r.top + scrollY, behavior: quieto.matches ? "auto" : "smooth" });
  }
  function cerrar() { const k = vista; limpia(); vista = "casa"; sec.classList.remove("is-dentro", "is-averia"); document.documentElement.classList.remove("casa-abierta"); delete sec.dataset.vista; panel.hidden = true; casa.hora = 20.5; medir(); casa.ir("casa"); despierta(); const p = partes.find((x) => x.dataset.parte === k); (p ? $("a", p) : $(".casa__pasa")).focus({ preventScroll: true }); }

  /* ---------- Las cuatro escenas ---------- */
  const ESCENAS = {
    placas() {
      const t = X.placas, reloj = el("output", { class: "casa__valor" }), nivel = el("span", { class: "casa__nivel" }), pct = el("span", { class: "casa__valor" }), mando = el("input", { type: "range", class: "casa__rango", min: "6", max: "30", step: "0.25", value: "13", id: "casa-hora" });
      const pon = (h) => {
        const m = casa.energia(h), hh = Math.floor(h) % 24, mm = Math.round((h % 1) * 60), s = `${hh}:${String(mm).padStart(2, "0")}`; reloj.textContent = s; mando.setAttribute("aria-valuetext", s); mando.style.setProperty("--lleno", ((h - 6) / 24).toFixed(4)); nivel.style.transform = `scaleX(${m.nivel.toFixed(3)})`; pct.textContent = Math.round(m.nivel * 100) + " %"; casa.hora = h;
        di(t.estados[m.sol > 0.06 ? (m.sobra > 0.06 ? "llena" : m.aBat > 0.06 ? "sobra" : m.deBat > 0.06 ? "justa" : "amanece") : m.deBat > 0.06 ? "noche" : "red"]); despierta();
      };
      const obra = () => { turno++; const n = turno; di(t.obra); caja.inert = true; caja.classList.add("is-espera"); casa.hora = 10; casa.instalar(() => { if (n !== turno) return; caja.inert = false; caja.classList.remove("is-espera"); let h = 10; if (quieto.matches) return pon((mando.value = 13)); alPintar = (dt) => { h = Math.min(13, h + dt * 1.6); mando.value = h; pon(+mando.value); if (h >= 13) alPintar = null; }; }); despierta(); };
      mando.addEventListener("input", () => { alPintar = null; pon(+mando.value); });
      const caja = el("div", { class: "casa__dia" }, el("div", { class: "casa__fila" }, el("label", { for: "casa-hora" }, t.hora), reloj), mando, el("div", { class: "casa__fila" }, el("span", {}, t.bateria), pct), el("div", { class: "casa__bateria", "aria-hidden": "true" }, nivel), el("p", { class: "casa__nota" }, t.ejemplo));
      montaPanel("placas", [caja, boton(t.repetir, obra, "casa__ficha casa__ficha--sola")]); obra();
    },

    luz() {
      const t = X.luz, K = ["salon", "cocina", "recibidor", "dormitorio", "bano", "fuera"], dentro = ["salon", "cocina"]; casa.hora = 22.5;
      const pon = (k, on, b) => { casa.lamp[k].meta = on ? 1 : 0; casa.f.luz[k].pon(on); b && b.setAttribute("aria-pressed", on); };
      const g = fichas(t.habitaciones, K.map((k) => [k, t[k], dentro.includes(k)]), (k, b) => { pon(k, b.getAttribute("aria-pressed") !== "true", b); di(K.some((q) => casa.lamp[q].meta) ? t.texto : t.apagada); despierta(); });
      const fuga = boton(t.fuga, async () => {
        turno++; const lista = [...g.children]; if (!estado.salto) {
          fuga.disabled = true; g.inert = true; g.classList.add("is-espera"); pon("cocina", true, lista.find((b) => b.dataset.k === "cocina")); di(t.fugaAhora); casa.f.chispa.pon(true); despierta(); await espera(2600);
          casa.ir("cuadro"); casa.puerta.meta = 1; despierta(); await espera(1500); casa.dif.meta = 1; await espera(60); casa.corte.meta = 0; casa.f.chispa.pon(false); K.forEach((k) => casa.f.luz[k].pon(false)); casa.f.red.pon(false); di(t.fugaSalta); despierta(); await espera(900); estado.salto = true; fuga.textContent = t.rearmar; fuga.disabled = false;
        } else {
          fuga.disabled = true; casa.dif.meta = 0; despierta(); await espera(260); casa.corte.meta = 1; di(t.fugaFin); casa.f.red.pon(true); K.forEach((k) => casa.lamp[k].meta && casa.f.luz[k].pon(true)); despierta(); await espera(1300); casa.puerta.meta = 0; casa.ir("luz"); g.inert = false; g.classList.remove("is-espera"); estado.salto = false; fuga.textContent = t.fuga; fuga.disabled = false; despierta();
        }
      }, "casa__ficha casa__ficha--sola");
      montaPanel("luz", [g, fuga]); di(t.texto); casa.f.red.pon(true); K.forEach((k) => pon(k, dentro.includes(k)));
    },

    agua() {
      const t = X.agua, f = casa.f, on = { cocina: true, bano: false }; let cal = false, rota = false, cerrada = false; casa.hora = 20.6;
      const pon = () => {
        const a = !cerrada, c = on.cocina && a && !rota, b = on.bano && a && !rota; f.agua.entrada.pon((c || b || rota) && a); f.agua.termo.pon((c || b) && cal); f.agua.cocinaF.pon((c && !cal) || (rota && a)); f.agua.cocinaC.pon(c && cal); f.agua.banoF.pon(b && !cal); f.agua.banoC.pon(b && cal);
        f.chorroCocina.pon(c, cal ? 0xffc9b0 : 0xbfe2ff); f.chorroBano.pon(b, cal ? 0xffc9b0 : 0xbfe2ff); f.fuga.pon(rota && a); casa.fugaAgua = rota; if (!rota && !cerrada) di(c || b ? (cal ? t.saleCaliente : t.sale) : t.texto); despierta();
      };
      const g = fichas(t.grifos, [["cocina", t.cocina, true], ["bano", t.bano, false]], (k, b) => { on[k] = !on[k]; b.setAttribute("aria-pressed", on[k]); pon(); }), te = elige(t.temperatura, [["f", t.fria, true], ["c", t.caliente]], (k) => { cal = k === "c"; pon(); });
      const caja = el("div", { class: "casa__grupo" }, g, te);
      const fuga = boton(t.fuga, async () => {
        turno++; if (!rota) { rota = true; caja.inert = true; caja.classList.add("is-espera"); di(t.fugaAhora); pon(); fuga.textContent = t.cerrar; fuga.classList.add("is-urgente"); }
        else if (!cerrada) { fuga.disabled = true; casa.ir("llave"); despierta(); await espera(1300); casa.llave.meta = 1; despierta(); await espera(700); cerrada = true; pon(); di(t.fugaCerrada); fuga.classList.remove("is-urgente"); fuga.textContent = t.reparar; fuga.disabled = false; await espera(1900); casa.ir("agua"); despierta(); }
        else { rota = cerrada = false; casa.secar(); casa.ir("agua"); caja.inert = false; caja.classList.remove("is-espera"); pon(); di(t.fugaFin); fuga.textContent = t.fuga; }
      }, "casa__ficha casa__ficha--sola");
      montaPanel("agua", [caja, fuga]); pon();
    },

    clima() {
      const t = X.clima; let frio = true, meta = 24, ahora = 31; const val = el("output", { class: "casa__grados" }), sala = el("p", { class: "casa__nota" });
      const pon = () => { val.textContent = meta + " °C"; casa.clima.frio = frio; casa.clima.meta = 1; casa.hora = frio ? 18.4 : 21; casa.f.gasA.pon(true, frio ? 0x3f9dff : 0xff5a3c); casa.f.gasB.pon(true, frio ? 0xff5a3c : 0x3f9dff); di(frio ? (meta < 22 ? t.derrocheFrio : t.textoFrio) : meta > 23 ? t.derrocheCalor : t.textoCalor); despierta(); };
      const paso = (d) => { meta = Math.max(16, Math.min(30, meta + d)); pon(); };
      alPintar = (dt) => { ahora += Math.sign(meta - ahora) * Math.min(Math.abs(meta - ahora), dt * 1.5); const s = t.sala.replace("{grados}", Math.round(ahora)); if (sala.textContent !== s) sala.textContent = s; };
      montaPanel("clima", [elige(t.modo, [["frio", t.frio, true], ["calor", t.calor]], (k) => { frio = k === "frio"; meta = frio ? 24 : 21; ahora = frio ? 31 : 14; pon(); }), el("div", { class: "casa__termo", role: "group", "aria-label": t.temperatura }, el("button", { type: "button", class: "casa__mas", "aria-label": t.baja, onclick: () => paso(-1) }, "−"), val, el("button", { type: "button", class: "casa__mas", "aria-label": t.sube, onclick: () => paso(1) }, "+")), sala]); casa.lamp.salon.meta = 1; pon();
    },
  };
  /* ---------- «¿Qué te pasa?»: seis problemas, cada uno en el sitio de la casa donde suele estar ---------- */
  const AVERIAS = {
    salta: { vista: "cuadro", async haz() { casa.hora = 22.5; casa.puerta.meta = 1; casa.f.red.pon(true); await espera(1900); casa.dif.meta = 1; await espera(60); casa.corte.meta = 0; casa.f.red.pon(false); despierta(); } },
    noluz: { vista: "luz", async haz() { casa.hora = 21.4; casa.f.red.pon(true); await espera(1500); casa.corte.meta = 0; casa.f.red.pon(false); despierta(); } },
    grifo: { vista: "grifo", haz() { casa.hora = 20.6; casa.f.agua.entrada.pon(true); casa.f.agua.cocinaF.pon(true); casa.f.chorroCocina.pon(true, 0xbfe2ff); } },
    caliente: { vista: "termo", haz() { casa.hora = 20.6; casa.f.agua.entrada.pon(true); casa.f.agua.termo.pon(true); } },
    aire: { vista: "clima", haz() { casa.hora = 18.4; casa.clima.frio = true; casa.clima.meta = 0.3; casa.f.gasA.pon(true, 0x3f9dff); casa.f.gasB.pon(true, 0xff5a3c); } },
    ahorro: { vista: "placas", haz() { casa.hora = 13; casa.energia(13); } },
  };
  const conTelefonos = (t) => { const p = el("p", { class: "averia__peligro" }); t.split("112").forEach((x, i, l) => p.append(x, ...(i < l.length - 1 ? [el("a", { href: "tel:112" }, "112")] : []))); return p; };
  const pideAyuda = (a) => el("a", { class: "btn btn--wa", href: `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(a.whatsapp)}`, target: "_blank", rel: "noopener" }, Y.ayuda);
  const consejos = (a) => [a.peligro === "" ? null : conTelefonos(a.peligro || Y.electrico), el("dl", { class: "averia__datos" }, ...["suele", "mientras", "no"].map((k) => el("div", {}, el("dt", {}, Y[k]), el("dd", {}, a[k]))))].filter(Boolean);
  const llama = () => el("a", { class: "link casa__volver", href: `tel:${String(S.telefono).replace(/\D/g, "")}` }, Y.llamar);
  function averia(k) {
    texto = null; const a = Y.lista[k];
    if (!a) return panel.replaceChildren(el("h3", { class: "casa__titulo", tabindex: "-1" }, Y.titulo), el("p", { class: "casa__texto" }, Y.texto), el("ul", { class: "averia__lista", role: "list" }, ...Object.entries(Y.lista).map(([n, x]) => { const b = boton(x.nombre, () => ver(n), "averia__fila"); b.insertAdjacentHTML("beforeend", '<svg class="chev" aria-hidden="true"><use href="#i-chev" /></svg>'); return el("li", {}, b); })), el("div", { class: "casa__salidas" }, boton(Y.volver, () => cerrar(), "casa__volver link")));
    panel.replaceChildren(el("h3", { class: "casa__titulo", tabindex: "-1" }, a.nombre + "."), ...consejos(a), el("div", { class: "casa__salidas" }, pideAyuda(a), llama(), boton(Y.otra, () => ver("averias"), "casa__volver link"))); AVERIAS[k].haz();
  }
  // Sin 3D, los mismos consejos en una lista que se despliega
  function averiasSinCasa() { if ($(".casa__averias")) return; const d = el("div", { class: "casa__averias" }, el("h3", { class: "casa__titulo" }, Y.titulo), ...Object.values(Y.lista).map((a) => el("details", {}, el("summary", {}, a.nombre), ...consejos(a), el("div", { class: "casa__salidas" }, pideAyuda(a), llama())))); marco.append(d); }
  new MutationObserver(() => sec.classList.contains("is-fija") && averiasSinCasa()).observe(sec, { attributes: true, attributeFilter: ["class"] });
  const abreAverias = () => { if (sec.classList.contains("is-fija") || !soporta()) { sec.classList.add("is-fija"); averiasSinCasa(); $(".casa__averias").scrollIntoView({ behavior: quieto.matches ? "auto" : "smooth" }); } else if (casa) ver("averias"); else { cargar.luego = "averias"; cargar(); sec.scrollIntoView(); } };
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href="#que-te-pasa"], .casa__pasa'); if (a) { e.preventDefault(); abreAverias(); } }); if (location.hash === "#que-te-pasa") abreAverias();
  sec.verParte = (k) => (casa ? (k === "casa" ? cerrar() : ver(k)) : null);
})();
