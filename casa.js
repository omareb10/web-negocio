/* La casa: cuatro botones (Luz, Agua, Aire y Placas). Al tocar uno, la cámara va hasta allí, pasa la animación y sale una frase.
   Todo son renders de Blender (herramientas/3d/cerca); los textos están en textos.js. Las imágenes de cada parte se descargan al acercarse o al tocarla.
   Debajo, «¿Qué te pasa?»: la lista de problemas con sus consejos. */
(() => {
  "use strict";
  const T = window.TEXTOS, S = window.SITE || {}, sec = document.querySelector("[data-casa]"); if (!T) return;
  const el = (t, a = {}, ...h) => { const e = document.createElement(t); for (const k in a) k === "class" ? (e.className = a[k]) : k.startsWith("on") ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]); e.append(...h.filter(Boolean)); return e; };
  const wa = (texto) => `https://wa.me/${S.whatsapp || "34696192616"}?text=${encodeURIComponent(texto)}`, tel = `tel:${(S.telefono || "696192616").replace(/[^\d+]/g, "")}`;

  if (sec) casa();
  problemas();

  function casa() {
    const X = T.casa, $ = (q) => sec.querySelector(q), escena = $(".casa__escena"), foto = $(".casa__foto"), lienzo = $(".casa__lienzo"), aireC = $(".casa__aire"), vahoC = $(".casa__vaho"), energia = $(".casa__energia"), botones = $(".casa__botones"), mandos = $(".casa__parte");
    const frase = $(".casa__frase"), elige = $(".casa__elige"), volver = $(".casa__volver"), pedir = $(".casa__pedir"), quieto = matchMedia("(prefers-reduced-motion: reduce)"), movil = matchMedia("(max-width: 734px)"), g = lienzo.getContext("2d");
    if (!g) return;
    const base = sec.dataset.casa, TAM = { h: [1920, 1080], v: [1080, 1350] }, NOMBRES = { luz: ["on", "off"], agua: ["fria", "caliente"], aire: ["frio", "calor"], placas: ["dia", "noche"] };
    let D = null, v = "h", parte = "", modo = 0, turno = 0, actual = null, visible = false, corre = 0, hora = 0, aire = null, vaho = null, soplo = [0, 0], nube = [0, 0], origen = null;
    const guardadas = {};
    const imagen = (n) => guardadas[n] || (guardadas[n] = new Promise((si, no) => { const i = new Image(); i.src = `${base}${n}.webp`; (i.decode ? i.decode() : new Promise((a, b) => { i.onload = a; i.onerror = b; })).then(() => si(i), (e) => { delete guardadas[n]; no(e); }); }));
    const datos = () => (D ? Promise.resolve(D) : fetch(`${base}datos.json`).then((r) => r.json()).then((d) => (D = d))), n_ = (a, b) => `${a}-${v}-${b}`, serie = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`);
    const cuadro = () => new Promise(requestAnimationFrame), espera = (ms) => new Promise((si) => setTimeout(si, ms)), suave = (p) => p * p * (3 - 2 * p);

    /* ---------- Dibujo: una imagen entera, dos fundidas o un recorte encima ---------- */
    const pinta = (i, a = 1) => { g.globalAlpha = a; g.drawImage(i, 0, 0, lienzo.width, lienzo.height); g.globalAlpha = 1; };
    const recorte = (tira, k, cols, [x, y, w, h]) => { const o = 3; g.drawImage(tira, (k % cols) * w + o, Math.floor(k / cols) * h + o, w - 2 * o, h - 2 * o, x + o, y + o, w - 2 * o, h - 2 * o); }; // sin los 3 píxeles del borde: ahí la compresión mezcla un recorte con el de al lado
    const anima = async (ms, n, f) => { const t0 = performance.now(); for (;;) { const p = quieto.matches ? 1 : Math.min(1, (performance.now() - t0) / ms); f(p); if (p >= 1) return true; await cuadro(); if (n !== turno) return false; } };
    const funde = (de, a, ms, n) => anima(ms, n, (p) => { pinta(de); pinta(a, suave(p)); });

    /* ---------- Lo que se mueve solo: agua, aire y vaho ---------- */
    let agua = null;
    const bucle = (t) => {
      corre = 0; if (!visible || !parte) return; const dt = Math.min(60, t - (hora || t)) / 1000; hora = t; let sigue = false;
      if (agua && !quieto.matches) { recorte(agua.tira, Math.floor((t / 1000) * 24) % 24, 6, D[v].chorro); sigue = true; }
      for (const [q, k] of [[aire, soplo], [vaho, nube]]) { if (!q) continue; k[0] += (k[1] - k[0]) * (1 - Math.exp(-dt * 2.6)); if (k[1] === 0 && k[0] < 0.01) k[0] = 0; q.pinta(quieto.matches ? 4 : t / 1000, quieto.matches ? k[1] : k[0]); if (k[0] > 0 || k[1] > 0) sigue = !quieto.matches; }
      if (sigue) despierta();
    };
    const despierta = () => { if (!corre && visible && parte) corre = requestAnimationFrame(bucle); };
    let calor = 0;
    const montaAire = () => {
      if (aire && aire.v === v) return; const K = window.KARIM, [w, h] = v === "h" ? [960, 540] : [540, 675];
      const m = K && K.crearAire && K.crearAire(aireC, D[v].aire.map((f) => f.map(([x, y]) => [(x * w) / h, y])), "aire"); if (!m) return (aire = null);
      m.medir(w, h); aire = { v, pinta: (t, k) => m.pintar(t, k, [0, 0], h, calor ? [[1, 0.74, 0.46], [1, 0.42, 0.16]] : [[0.78, 0.9, 1], [0.42, 0.68, 1]]) };
    };
    /* El vaho del agua caliente: humo muy suave que sube del chorro */
    const montaVaho = () => {
      if (vaho && vaho.v === v) return; const [w, h] = v === "h" ? [640, 360] : [432, 540]; vahoC.width = w; vahoC.height = h; const gl = vahoC.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return (vaho = null); gl.viewport(0, 0, w, h);
      const sh = (tp, s) => { const o = gl.createShader(tp); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }, pr = gl.createProgram();
      sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}");
      sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 q;uniform float t,k,r;uniform vec4 o;
float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float b(vec2 p){return n(p)*.52+n(p*2.1+7.)*.28+n(p*4.3+3.)*.14+n(p*8.7)*.06;}
void main(){vec2 u=vec2((q.x-o.x)*r,o.y-q.y)/o.z;float y=u.y,s=.16+.42*y;vec2 m=vec2(b(vec2(u.x*2.2,y*1.6-t*.42))-.5,b(vec2(u.x*2.2+9.,y*1.6-t*.36))-.5);float x=u.x+m.x*(.35+.9*y);
float d=b(vec2(x*3.4,y*2.1-t*.62)+m*1.4);float a=smoothstep(.40,.86,d)*exp(-pow(x/s,2.)*1.3)*smoothstep(-.05,.18,y)*pow(max(0.,1.-y/1.55),1.6);a*=.8*k;gl_FragColor=vec4(vec3(1.,.985,.96)*a,a);}`);
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return (vaho = null); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      const u = (x) => gl.getUniformLocation(pr, x), B = D[v].boca, F = D[v].fondo; gl.uniform4f(u("o"), F[0], F[1], (F[1] - B[1]) * 1.25, 0); gl.uniform1f(u("r"), w / h); const ut = u("t"), uk = u("k"); vaho = { v, pinta: (t, k) => { gl.uniform1f(ut, t % 3600); gl.uniform1f(uk, k); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
    };
    /* La corriente de las placas: un hilo que recorre los tubos de la pared */
    const montaEnergia = () => {
      const [W, H] = TAM[v], d = (P) => "M" + P.map(([x, y]) => `${(x * W).toFixed(1)} ${(y * H).toFixed(1)}`).join("L"); energia.setAttribute("viewBox", `0 0 ${W} ${H}`);
      energia.innerHTML = [["baja", D[v].baja], ["casa", D[v].casa]].map(([n, P]) => `<g class="casa__hilo casa__hilo--${n}"><path d="${d(P)}"></path><path d="${d(P)}" pathLength="100"></path></g>`).join("");
    };

    /* ---------- Las cuatro partes ---------- */
    const palanca = async (cual, fila, baja, ms, n) => { const t = await imagen(n_("luz", cual)), r = D[v][cual]; return anima(ms, n, (p) => { const k = Math.min(4, Math.floor(p * 5)); recorte(t, fila * 5 + (baja ? k : 4 - k), 5, r); }); };
    const PARTES = {
      luz: {
        trae: () => ["on", "salta", "off", "diferencial", "general"].map((x) => n_("luz", x)),
        // Se va la luz sola: baja la palanca azul, se queda a oscuras un momento y vuelve
        async llega(n) {
          if (quieto.matches) return; const on = await imagen(n_("luz", "on")), sal = await imagen(n_("luz", "salta")); await espera(1100); if (n !== turno) return;
          if (!(await palanca("diferencial", 0, true, 190, n)) || !(await funde(actual, (actual = sal), 130, n))) return; await espera(2400); if (n !== turno) return;
          if (await palanca("diferencial", 1, false, 260, n)) await funde(sal, (actual = on), 320, n);
        },
        async pon(m, n) { const a = await imagen(n_("luz", m ? "off" : "on")), de = await imagen(n_("luz", m ? "on" : "off")); if (n !== turno) return; pinta(de); if (await palanca("general", m ? 0 : 1, !!m, 190, n)) await funde(de, (actual = a), m ? 130 : 320, n); },
      },
      agua: {
        trae: () => [n_("agua", "fria"), n_("agua", "fria-corre"), n_("agua", "caliente"), n_("agua", "caliente-corre"), ...serie(n_("agua", "gira"), 9)],
        async llega(n) { montaVaho(); const t = await imagen(n_("agua", "fria-corre")); if (n === turno) { agua = { tira: t }; despierta(); } },
        async pon(m, n) {
          agua = null; const L = await Promise.all([n_("agua", "fria"), ...serie(n_("agua", "gira"), 9), n_("agua", "caliente")].map(imagen)), t = await imagen(n_("agua", m ? "caliente-corre" : "fria-corre")); if (n !== turno) return;
          nube[1] = m; if (!(await anima(620, n, (p) => { const q = suave(p); pinta(L[Math.round((m ? q : 1 - q) * 10)]); }))) return; actual = L[m ? 10 : 0]; agua = { tira: t }; despierta();
        },
      },
      aire: {
        trae: () => [n_("aire", "frio"), n_("aire", "calor")],
        async llega() { calor = 0; montaAire(); soplo[1] = 1; despierta(); },
        async pon(m, n) { const a = await imagen(n_("aire", m ? "calor" : "frio")); if (n !== turno) return; soplo[1] = 0; await funde(actual, a, 700, n); if (n !== turno) return; actual = a; calor = m; soplo[1] = 1; despierta(); },
      },
      placas: {
        trae: () => [n_("placas", "dia"), n_("placas", "noche"), ...serie(n_("placas", "cae"), 15)],
        async llega() { montaEnergia(); escena.dataset.energia = "dia"; },
        // Se hace de noche (o de día) de verdad: el sol baja, se encienden las estrellas y la ventana
        async pon(m, n) {
          escena.dataset.energia = ""; const L = await Promise.all([n_("placas", "dia"), ...serie(n_("placas", "cae"), 15), n_("placas", "noche")].map(imagen)); if (n !== turno) return;
          if (!(await anima(2200, n, (p) => { const q = (m ? suave(p) : 1 - suave(p)) * 16, i = Math.min(15, Math.floor(q)); pinta(L[i]); pinta(L[i + 1], q - i); }))) return; actual = L[m ? 16 : 0]; escena.dataset.energia = m ? "noche" : "dia";
        },
      },
    };

    const di = (texto) => { frase.classList.remove("is-dicha"); frase.textContent = texto; void frase.offsetWidth; frase.classList.add("is-dicha"); };
    const marca = () => elige.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === modo)));
    const limpia = () => { agua = null; soplo = [0, 0]; nube = [0, 0]; escena.dataset.energia = ""; [aire, vaho].forEach((q) => q && q.pinta(0, 0)); };
    const apunta = (n) => { // la foto se acerca hasta que la parte elegida queda en el centro
      const W = escena.clientWidth, H = escena.clientHeight, [w, h] = TAM[v], k = Math.max(W / w, H / h), [x, y] = D[v].sitios[n], z = 3.4; foto.style.transform = `translate(${W / 2 - ((x - 0.5) * w * k + W / 2) * z}px, ${H / 2 - ((y - 0.5) * h * k + H / 2) * z}px) scale(${z})`;
    };
    const alaVista = () => { const r = escena.getBoundingClientRect(), nav = 60, b = mandos.getBoundingClientRect(); if (r.top < nav || b.bottom > innerHeight) scrollTo({ top: scrollY + r.top - nav, behavior: quieto.matches ? "auto" : "smooth" }); };

    async function abre(nombre, boton) {
      const n = ++turno; origen = boton; parte = nombre; modo = 0; v = movil.matches ? "v" : "h"; const X_ = X[nombre], P = PARTES[nombre]; limpia();
      sec.classList.add("is-dentro"); escena.dataset.parte = nombre; botones.hidden = true; mandos.hidden = false; frase.classList.remove("is-dicha"); frase.textContent = ""; pedir.href = wa(X_.whatsapp); elige.setAttribute("aria-label", X_.nombre);
      elige.replaceChildren(...X_.opciones.map((t, i) => el("button", { type: "button", class: "casa__opcion", "aria-pressed": String(i === 0), onclick: () => cambia(i) }, t))); elige.firstElementChild.focus({ preventScroll: true }); alaVista();
      try {
        const lista = P.trae(), primera = Promise.all([datos(), imagen(lista[0])]); await datos(); if (n !== turno) return; apunta(nombre); escena.classList.add("is-cerca"); const [[, i]] = await Promise.all([primera, espera(quieto.matches ? 0 : 620)]); if (n !== turno) return;
        [lienzo.width, lienzo.height] = TAM[v]; actual = i; pinta(i); escena.classList.add("is-llega"); lista.slice(1).forEach((x) => imagen(x).catch(() => {})); await espera(quieto.matches ? 0 : 420); if (n !== turno) return; di(X_.frases[0]); await P.llega(n);
      } catch (e) { if (n === turno) di(X_.frases[0]); }
    }
    async function cambia(m) { if (m === modo || !parte) return; const n = ++turno; modo = m; marca(); di(X[parte].frases[m]); try { await PARTES[parte].pon(m, n); } catch (e) { /* sin conexión: se queda la imagen que había */ } }
    function cierra() { turno++; escena.classList.remove("is-llega", "is-cerca"); foto.style.transform = ""; limpia(); sec.classList.remove("is-dentro"); parte = ""; mandos.hidden = true; botones.hidden = false; if (origen) origen.focus({ preventScroll: true }); }

    botones.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => abre(b.dataset.parte, b)));
    volver.addEventListener("click", cierra); sec.addEventListener("keydown", (e) => { if (e.key === "Escape" && parte) cierra(); });
    movil.addEventListener("change", () => { if (parte) cierra(); }); quieto.addEventListener("change", () => { if (parte) cierra(); }); addEventListener("resize", () => { if (parte && D) apunta(parte); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; escena.classList.toggle("is-parada", !visible); hora = 0; despierta(); }).observe(escena);
    // Al acercarse a la sección se traen los datos y la primera imagen de cada parte: al tocar un botón ya está lista
    const cerca = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; cerca.disconnect(); v = movil.matches ? "v" : "h"; datos().catch(() => {}); Object.keys(PARTES).forEach((p) => imagen(n_(p, NOMBRES[p][0])).catch(() => {})); }, { rootMargin: "60% 0px" }); cerca.observe(escena);
    sec.casa = { abre: (p) => abre(p, botones.querySelector(`[data-parte="${p}"]`)), cambia, cierra };
  }

  /* ---------- «¿Qué te pasa?» ---------- */
  function problemas() {
    const lista = document.querySelector(".pasa__lista"), Y = T.averias; if (!lista) return;
    const con112 = (t) => { const [a, b] = t.split(/112(?!.*112)/); return b == null ? [t] : [a, el("a", { href: "tel:112" }, "112"), b]; }, dato = (t, x) => el("div", { class: "pasa__dato" }, el("h4", {}, t), el("p", {}, x));
    const abre = (li, si) => { li.classList.toggle("is-open", si); li.querySelector("button").setAttribute("aria-expanded", String(si)); };
    lista.replaceChildren(...Object.entries(Y.lista).map(([id, a]) => {
      const peligro = a.peligro == null ? (["salta", "noluz", "grifo"].includes(id) ? Y.electrico : "") : a.peligro, chev = el("span", { class: "pasa__mas", "aria-hidden": "true" });
      const li = el("li", { class: "pasa__item" }, el("h3", {}, el("button", { type: "button", id: `pasa-${id}`, class: "pasa__fila", "aria-expanded": "false", "aria-controls": `pasa-${id}-r` }, el("span", {}, a.nombre), chev)),
        el("div", { class: "pasa__abre", id: `pasa-${id}-r`, role: "region", "aria-labelledby": `pasa-${id}` }, el("div", { class: "pasa__dentro" }, el("div", { class: "pasa__datos" }, dato(Y.suele, a.suele), dato(Y.mientras, a.mientras), dato(a.tituloNo || Y.no, a.no)), peligro && el("p", { class: "pasa__peligro" }, ...con112(peligro)),
          el("div", { class: "pasa__salidas" }, el("a", { class: "btn", href: tel }, Y.llamar), el("a", { class: "btn", href: wa(a.whatsapp), target: "_blank", rel: "noopener" }, Y.ayuda)))));
      li.querySelector("button").addEventListener("click", () => {
        const si = !li.classList.contains("is-open"), antes = li.getBoundingClientRect().top; lista.querySelectorAll(".is-open").forEach((o) => o !== li && abre(o, false)); abre(li, si);
        if (si) setTimeout(() => { const t = li.getBoundingClientRect().top; if (t < 70 || t > innerHeight * 0.45) scrollTo({ top: scrollY + t - 90, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, antes < 0 ? 0 : 380);
      });
      return li;
    }));
  }
})();
