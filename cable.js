/* =========================================================
   El cable: un hilo dorado que baja por el margen de la página y une las secciones.
   Alimenta el split y sale como aire; enciende el cuadro; se convierte en tubería, da agua al grifo y la recoge;
   sube a las placas y acaba enchufado en el botón de contacto.

   Va en SVG, por detrás de los textos y de las fotos (z-index -1 dentro de cada sección), y en trozos pequeños:
   así, al bajar, el navegador solo repinta el trozo que se está dibujando.
   Cada trozo sabe entre qué dos puntos del scroll se dibuja (s0 y s1). Solo adorna: si falla, la web no cambia.
   ========================================================= */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", $ = (q) => document.querySelector(q), main = $("#main"), contacto = $("#contacto"), enchufe = $(".enchufe");
  if (!main || !contacto || !enchufe) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"), clamp = (v) => Math.min(1, Math.max(0, v)), OJO = 0.62; // altura de la pantalla a la que va la punta del cable
  let tramos = [], y = null, corre = false, antes = 0, clave = "", punta = null;

  /* Camino con las esquinas redondeadas a partir de sus puntos */
  const camino = (P, r) => {
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let i = 1; i < P.length - 1; i++) {
      const [a, b, c] = [P[i - 1], P[i], P[i + 1]], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, u / 2, v / 2);
      d += `L${b[0] + ((a[0] - b[0]) / u) * k} ${b[1] + ((a[1] - b[1]) / u) * k}Q${b[0]} ${b[1]} ${b[0] + ((c[0] - b[0]) / v) * k} ${b[1] + ((c[1] - b[1]) / v) * k}`;
    }
    return d + `L${P[P.length - 1].join(" ")}`;
  };
  const CAPAS = { hilo: ["luz", "hilo"], tubo: ["tubo", "hueco", "agua"], aire: ["aire", "aire", "aire"] };

  /* Un trozo. caminos: uno o varios «d»; caja: [x0, y0, x1, y1] en píxeles del elemento que lo lleva */
  const trozo = (host, tipo, caminos, caja, s0, s1, op = {}) => {
    const m = 16, svg = document.createElementNS(NS, "svg"), [x0, y0, x1, y1] = [Math.min(caja[0], caja[2]) - m, Math.min(caja[1], caja[3]), Math.max(caja[0], caja[2]) + m, Math.max(caja[1], caja[3])];
    svg.setAttribute("class", `cable cable--${tipo}${op.clase ? ` ${op.clase}` : ""}`); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false"); svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
    if (tipo === "aire") { const id = `aire-${tramos.length}`; svg.innerHTML = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${caja[0]}" y1="0" x2="${caja[2]}" y2="0"><stop class="cable__a" offset="0.02"></stop><stop class="cable__b" offset="0.4"></stop></linearGradient></defs>`; svg.style.setProperty("--trazo", `url(#${id})`); }
    const L = CAPAS[tipo].map((c, i) => { const p = document.createElementNS(NS, "path"); p.setAttribute("class", `cable__${c}`); p.setAttribute("d", caminos[i % caminos.length]); svg.append(p); return p; });
    (op.racor || []).forEach(([x, yy]) => { const r = document.createElementNS(NS, "rect"); r.setAttribute("class", "cable__racor"); r.setAttribute("x", x - 7); r.setAttribute("y", yy - 6); r.setAttribute("width", 14); r.setAttribute("height", 12); r.setAttribute("rx", 2); svg.append(r); });
    const g = document.createElementNS(NS, "g"); g.setAttribute("class", "cable__punta"); g.innerHTML = '<circle r="9"></circle><circle r="2.5"></circle>'; svg.append(g); host.insertBefore(svg, [...host.children].find((e) => !e.classList.contains("cable")) || null); // los últimos, encima
    const t = { svg, L, largo: L.map((p) => p.getTotalLength()), g, s0, s1: Math.max(s1, s0 + 1), p: -1, ...op }; L.forEach((p, i) => { p.style.strokeDasharray = `${t.largo[i]} ${t.largo[i] + 20}`; }); tramos.push(t); return t;
  };
  const pinta = (t, p) => {
    if (Math.abs(p - t.p) < 0.0002 && (p > 0) === (t.p > 0) && (p < 1) === (t.p < 1)) return; t.p = p; t.svg.style.visibility = p > 0 ? "visible" : "hidden";
    t.L.forEach((l, i) => { l.style.strokeDashoffset = t.largo[i] * (1 - p); }); if (t.alMover) t.alMover(p);
  };

  const montar = () => {
    const W = main.clientWidth, vh = document.documentElement.clientHeight, estatico = reduce.matches;
    tramos.forEach((t) => t.svg.remove()); tramos = []; punta = null;
    const G = Math.max(W * 0.0625, (W - 1260) / 2), izq = Math.round(G - Math.min(G / 2, 48)), der = W - izq, r = W < 735 ? 14 : 26, doc = (e) => e.getBoundingClientRect().top + scrollY, s = (yy) => yy - OJO * vh;
    let x = izq;
    /* Tramo recto por el margen */
    const recto = (host, tipo, a, b, op) => { const t = doc(host); return trozo(host, tipo, [`M${x} ${a}V${b}`], [x, a, x, b], op && op.desde != null ? op.desde : s(t + a), s(t + b), op); };
    /* Cruza de un margen al otro por el hueco de arriba (o de abajo) de la sección, donde no hay texto, y sigue recto */
    const cruza = (host, tipo, a, hasta, medio, op) => {
      const t = doc(host), otro = x === izq ? der : izq, fin = medio + r + 6; trozo(host, tipo, [camino([[x, a], [x, medio], [otro, medio], [otro, fin]], r)], [Math.min(x, otro), a, Math.max(x, otro), fin], s(t + a), s(t + fin) + vh * 0.14, op);
      x = otro; if (hasta > fin) recto(host, tipo, fin, hasta, { desde: s(t + fin) + vh * 0.14 });
    };
    const seccion = (id, tipo = "hilo", cruce) => { const e = $(id); if (!e) return; const h = e.offsetHeight, hueco = parseFloat(getComputedStyle(e).paddingTop); cruce ? cruza(e, tipo, 0, h, Math.round(hueco / 2)) : recto(e, tipo, 0, h); };

    /* Escena de piezas: el cable espera en el margen mientras flotan, se conecta cuando encaja la última y sale cuando funciona.
       entra y sale: puntos en metros del modelo, los mismos con que se renderizó (Sc = píxeles por metro) */
    const escena = (id, tipo, { lado, entra, sale, tarda, tras, tipoSale = tipo }) => {
      const sec = $(id), stage = sec.querySelector(".scrub__stage"), c = sec._caja && sec._caja(); x = lado === "der" ? der : izq;
      if (!c || estatico) { const st = sec.querySelector(".scrub__track"), h = st.offsetHeight; recto(st, tipo, 0, h); x = sale.lado === "der" ? der : izq; return; }
      const H = c.H, Q = (q) => c.top + q * H, P = ([mx, my]) => [Math.round(c.cx + mx * c.Sc), Math.round(c.cy + my * c.Sc)];
      const e = entra.puntos(P, c, x), yA = e[1][1] - r, leve = [Q(-0.25), Q(c.fin - 0.35)];
      trozo(stage, tipo, [`M${x} 0V${yA}`], [x, 0, x, yA], s(c.top), Math.min(s(c.top + yA), Q(0)), { leve });
      const cj = (p) => [Math.min(...p.map((k) => k[0])), Math.min(...p.map((k) => k[1])), Math.max(...p.map((k) => k[0])), Math.max(...p.map((k) => k[1]))];
      e[0][1] = yA; trozo(stage, tipo, [camino(e, r)], cj(e), Q(c.fin - 0.3), Q(c.fin + 0.04));
      x = sale.lado === "der" ? der : izq; const b0 = Q(c.fin + tarda), b1 = b0 + H * 0.32, fin = c.top + (c.ultimo + 1 - OJO) * H;
      if (sale.aire) { const A = sale.aire(P, c, x, H), t = trozo(stage, "aire", A.d, A.caja, b0, b0 + H * 0.55); t.sinPunta = true; }
      else { const f = sale.puntos(P, c, x, H), u = f[f.length - 1]; trozo(stage, tipoSale, [camino(f, r)], cj(f), b0, b1); if (u[1] < H - 1) trozo(stage, tipoSale, [`M${x} ${u[1]}V${H}`], [x, u[1], x, H], b1, Math.max(b1 + 60, fin)); }
      return tras;
    };
    const cuerpo = (id, tipo, luego) => { const b = $(id).querySelector(".scrub__body"), h = b.offsetHeight; if (!luego) return recto(b, tipo, 0, h); const k = h - parseFloat(getComputedStyle(b).paddingBottom) / 2; recto(b, tipo, 0, k); recto(b, luego, k, h, { racor: [[x, k]] }); };
    const giro = (px, py) => (P, c, g) => { const [ax, ay] = P([px, py]); return [[g, 0], [g, ay], [ax, ay]]; };

    seccion("#servicios"); tramos[0].svg.classList.add("cable--nace"); seccion("#como-trabajamos");
    escena("#climatizacion", "hilo", {
      lado: "izq", tarda: 0.24, entra: { puntos: (P, c, g) => { const yy = Math.round(c.y + c.h * 0.4); return [[g, 0], [g, yy], [Math.round(c.x + c.w * 0.06), yy]]; } },
      // Tres hilos de aire: salen por la lama, siguen la corriente hacia abajo y se juntan en el margen
      sale: { lado: "izq", aire: (P, c, g, H) => { const a = [P([-0.27, 0.16]), P([-0.17, 0.175]), P([-0.06, 0.195])]; return { d: a.map(([ax, ay], i) => { const n = ax - g, b = H - r - 14 + (i - 1) * 7, m = b - ay; return `M${ax} ${ay}C${ax - n * 0.08} ${ay + m * 0.55} ${ax - n * 0.2} ${b} ${ax - n * 0.5} ${b}L${g + r} ${b}Q${g} ${b} ${g} ${b + r}V${H}`; }), caja: [g, a[0][1], a[2][0], H] }; } },
    });
    cuerpo("#climatizacion", "hilo");
    escena("#electricidad", "hilo", {
      lado: "izq", tarda: 0.5, entra: { puntos: (P, c, g) => { const [ax, ay] = P([-0.146, -0.335]), alto = ay - (W < 735 ? 30 : 34); return [[g, 0], [g, alto], [ax, alto], [ax, ay]]; } },
      sale: { lado: "der", puntos: (P, c, g, H) => { const [ax, ay] = P([0.178, 0.29]), bajo = Math.min(H - 30, P([0, 0.385])[1]); return [[ax, ay], [ax, bajo], [g, bajo], [g, Math.min(H, bajo + r + 4)]]; } },
    });
    cuerpo("#electricidad", "hilo", "tubo");
    escena("#fontaneria", "tubo", {
      lado: "der", tarda: 0.34, entra: { puntos: giro(0.2, 0.349) },
      sale: { lado: "izq", puntos: (P, c, g, H) => { const [ax] = P([-0.213, 0]), a = P([0, 0.33])[1], bajo = Math.min(H - 24, P([0, 0.405])[1]); return [[ax, a], [ax, bajo], [g, bajo], [g, Math.min(H, bajo + r + 4)]]; } },
    });
    cuerpo("#fontaneria", "tubo", "hilo");
    escena("#solar", "hilo", {
      lado: "izq", tarda: 0.36, entra: { puntos: (P, c, g) => { const [ax, ay] = P([-0.36, 0.03]), bajo = P([0, 0.215])[1]; return [[g, 0], [g, bajo], [ax, bajo], [ax, ay]]; } },
      sale: { lado: "der", puntos: (P, c, g, H) => { const [ax, ay] = P([0.474, 0.2015]); return ax > g - r ? [[g, ay], [g, ay + 40]] : [[ax, ay], [g, ay], [g, ay + r + 4]]; } },
    });
    cuerpo("#solar", "hilo");
    const casa = $("#casa .casa__marco"); if (casa) { const t = recto(casa, "hilo", 0, Math.round(casa.offsetHeight * 0.3)); t.svg.classList.add("cable--entierra"); }
    seccion("#reformas", "hilo", true); seccion("#trabajos"); seccion("#porque", "hilo", true); seccion("#nosotros"); seccion("#resenas", "hilo", true); seccion("#calculadora", "hilo", true);

    /* Final: entra en el botón de contacto y lo enciende */
    const btn = enchufe.querySelector(".btn"), a = s(doc(contacto)); let by = btn.offsetHeight / 2, bx = btn.offsetWidth + 34; // sin getBoundingClientRect: al aparecer, el botón viene desplazado
    for (let e = btn; e && e !== contacto; e = e.offsetParent) { by += e.offsetTop; bx += e.offsetLeft; } by = Math.round(by); bx = Math.round(bx);
    x = der; trozo(contacto, "hilo", [`M${x} 0V${by - r}`], [x, 0, x, by - r], a, a + by - r);
    trozo(contacto, "hilo", [camino([[x, by - r], [x, by], [bx, by]], r)], [bx, by - r, x, by + 4], a + by - r, a + by - r + vh * (W < 735 ? 0.12 : 0.24), { alMover: (p) => enchufe.classList.toggle("is-encendido", p > 0.985) });
    enchufe.classList.add("is-lista");
  };

  const medir = () => { const k = `${main.clientWidth}|${main.offsetHeight}|${reduce.matches}|${[...document.querySelectorAll("[data-despiece]")].map((d) => (d._caja && d._caja() ? 1 : 0)).join("")}`; if (k === clave) return; clave = k; montar(); y = null; despierta(); };
  const paso = (ahora) => {
    const o = reduce.matches ? 1e7 : scrollY, dt = antes ? Math.min(64, ahora - antes) : 16.7; antes = ahora; if (y == null || Math.abs(o - y) > 4000) y = o; y += (o - y) * (1 - Math.exp(-dt / 70)); if (Math.abs(o - y) < 0.3) y = o;
    let ult = null; for (const t of tramos) { const p = clamp((y - t.s0) / (t.s1 - t.s0)); pinta(t, p); if (t.leve) { const l = y > t.leve[0] && y < t.leve[1]; if (l !== t._l) { t._l = l; t.svg.classList.toggle("is-leve", l); } } if (p > 0 && !t.sinPunta) ult = t; }
    if (ult !== punta) { if (punta) punta.g.style.visibility = "hidden"; punta = ult; if (punta) punta.g.style.visibility = "visible"; }
    if (punta && !reduce.matches) { const q = punta.L[0].getPointAtLength(punta.largo[0] * punta.p); punta.g.setAttribute("transform", `translate(${q.x} ${q.y})`); if (enchufe.classList.contains("is-encendido")) punta.g.style.visibility = "hidden"; else punta.g.style.visibility = "visible"; }
    if (y !== o) requestAnimationFrame(paso); else { corre = false; antes = 0; }
  };
  const despierta = () => { if (!corre && tramos.length) { corre = true; requestAnimationFrame(paso); } };
  let espera = 0; const luego = () => { clearTimeout(espera); espera = setTimeout(medir, 160); };
  const empieza = () => { new ResizeObserver(luego).observe(main); addEventListener("resize", luego); addEventListener("scroll", despierta, { passive: true }); reduce.addEventListener("change", luego); luego(); };
  document.readyState === "complete" ? empieza() : addEventListener("load", empieza);
})();
