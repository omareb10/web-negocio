/* Despiece del split de Climatización.
   Cada pieza es una imagen suelta (renderizada con luz de verdad y fondo transparente) y aquí solo se mueve:
   · el scroll decide dónde está cada pieza, siempre igual al bajar y al subir; nunca se reproduce solo;
   · sin scroll, las piezas que aún no han encajado flotan unos píxeles, como sin peso;
   · al encajar una pieza se funde con la imagen del montaje, que ya trae sus sombras;
   · los textos son HTML y las líneas SVG, siguiendo a su pieza;
   · al final se enciende la pantalla, se abre la lama y sale aire (un sombreador WebGL propio, sin librerías).
   En vertical (móvil) los textos salen de uno en uno, siempre en el mismo sitio, debajo de las piezas. */
(function () {
  "use strict";
  const sec = document.querySelector("[data-despiece]");
  if (!sec) return;
  const $ = (s) => sec.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const track = $(".scrub__track"), stage = $(".scrub__stage"), caja = $(".despiece__piezas"), svg = $(".despiece__lineas");
  const titulo = $(".scrub__copy"), lienzo = $(".despiece__aire"), sombra = $(".scrub__shade");
  if (!track || !stage || !caja || !svg || !window.fetch) return;

  // Orden de montaje, de dentro hacia fuera. Cada pieza: sus capas y desde dónde entra en su sitio (en metros).
  const PIEZAS = [
    { id: "turbina", capas: ["s_turbina"], entra: [-0.10, 0.05] },
    { id: "motor", capas: ["s_motor"], entra: [0.12, 0.016] },
    { id: "bateria", capas: ["s_bateria"], entra: [-0.05, -0.12] },
    { id: "bandeja", capas: ["s_bandeja"], entra: [-0.07, 0.09] },
    { id: "placa", capas: ["s_placa"], entra: [-0.02, 0.10] },
    { id: "lamas", capas: ["s_aletas", "s_lama"], entra: [-0.07, 0.10] },
    { id: "filtros", capas: ["s_filtro_i", "s_filtro_d"], entra: [-0.05, -0.12] },
    { id: "carcasa", capas: ["s_carcasa"], entra: [-0.16, 0.07] },
  ];

  /* Composición. Medidas en píxeles sobre una pantalla de referencia (h: 1440 × 900, v: 390 × 700), desde su centro.
     capa: [x, y, escala, giro]; texto: x, y de la línea junto al texto; ancla: punto de la pieza (metros desde su centro).
     Tiempos en pantallas de scroll desde que la sección se queda fija (negativo: aún está entrando). */
  const MODO = {
    h: {
      ref: [1440, 900], S: 575, pista: 4.2, texto: "poste",
      grupo: { z: 0.72, y: 150, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16], vuelve: [2.3, 2.56] },
      chasis: [16, 30, 1, 0], fin: { x: -17, y: 118, S: 1010 }, crece: [0.55, 2.3, 1.9],
      textos: [-0.12, 0.012, 0.12], empieza: 0.55, paso: 0.2, viaje: 0.34,
      capas: {
        s_filtro_i: [-530, -226, 1, 0], s_filtro_d: [-352, -204, 1, 0], s_turbina: [-440, 12, 1, 0], s_carcasa: [-434, 284, 1, 0],
        s_bateria: [18, -212, 1, 0], s_aletas: [30, 262, 1, 0], s_lama: [52, 332, 1, 0],
        s_placa: [350, -196, 1.3, 0], s_motor: [540, -52, 1.5, 0], s_bandeja: [464, 226, 1, 0],
      },
      etiquetas: {
        filtros: { ancla: ["s_filtro_i", -0.11, -0.098], alto: 66 }, turbina: { ancla: ["s_turbina", -0.245, -0.055], alto: 66 }, carcasa: { ancla: ["s_carcasa", -0.31, -0.168], alto: 66, pronto: 1 },
        bateria: { ancla: ["s_bateria", -0.29, -0.135], alto: 66 }, lamas: { ancla: ["s_aletas", -0.29, -0.052], alto: 62 },
        placa: { ancla: ["s_placa", -0.045, -0.098], alto: 66 }, motor: { ancla: ["s_motor", -0.005, -0.06], alto: 66 }, bandeja: { ancla: ["s_bandeja", -0.27, -0.058], alto: 66 },
      },
    },
    v: {
      ref: [390, 664], S: 303, pista: 5.1, texto: "zona", alto: 1.24,
      grupo: { z: 0.76, y: 96, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16], vuelve: [3.62, 3.84] },
      chasis: [35, -136, 1, 0], fin: { x: -7, y: 78, S: 398 }, crece: [0.2, 3.5, 1],
      empieza: 0.14, paso: 0.42, lee: 0.2, viaje: 0.24, atenua: 0.36,
      capas: {
        s_turbina: [-56, -70, 1, 0], s_motor: [116, -50, 1.4, 0], s_bateria: [-40, -3, 1, 0], s_placa: [131, 32, 1.2, 0], s_bandeja: [-6, 63, 1, 0],
        s_aletas: [-26, 92, 1, 0], s_lama: [-20, 119, 1, 0], s_filtro_i: [-91, 162, 1, 0], s_filtro_d: [11, 176, 1, 0], s_carcasa: [-31, 264, 1, 0],
      },
      etiquetas: {
        turbina: { ancla: ["s_turbina", -0.285, -0.03] }, motor: { ancla: ["s_motor", 0.047, 0.0], lado: "d" }, bateria: { ancla: ["s_bateria", -0.352, 0.0] },
        bandeja: { ancla: ["s_bandeja", -0.33, -0.05] }, placa: { ancla: ["s_placa", 0.066, 0.02], lado: "d" }, lamas: { ancla: ["s_lama", -0.345, -0.05] },
        filtros: { ancla: ["s_filtro_i", -0.17, 0] }, carcasa: { ancla: ["s_carcasa", -0.42, 0] },
      },
    },
  };
  const base = sec.dataset.despiece, NS = "http://www.w3.org/2000/svg";
  let D = null, M = null, modo = null, juego = "", imgs = {}, listo = false, U = 1, V = 1, W = 0, H = 0, pistaTop = 0;
  let q = null, activa = false, corre = false, antes = 0, t0 = 0;
  const lineas = {}, textos = {};
  sec.querySelectorAll(".despiece__texto").forEach((li) => {
    const id = li.dataset.pieza, g = document.createElementNS(NS, "g");
    g.innerHTML = '<path class="despiece__linea"></path><circle class="despiece__punto" r="2.5"></circle>';
    svg.append(g); lineas[id] = { g, l: g.firstChild, c: g.lastChild }; textos[id] = li;
  });

  // ---------- Modo: ordenador (h), móvil y tableta de pie (v) o versión fija, según lo que quepa ----------
  const regla = document.createElement("div"); regla.className = "despiece__regla"; sec.append(regla); // mide 100svh
  const elegir = () => {
    const w = sec.clientWidth, h = regla.offsetHeight;
    return reduce.matches ? "" : Math.min(w / 1440, h / 900) >= 0.66 ? "h" : h >= 440 ? "v" : "";
  };
  // ---------- Carga: primero las piezas sueltas, que se enseñan todas a la vez; luego los estados de montaje ----------
  const lamas = () => D.angulos.map((a) => `l_${String(a).padStart(2, "0")}`);
  const nombres = () => ["s_chasis", ...PIEZAS.flatMap((p, i) => [...p.capas, `m_${i + 1}`]), "encendido", ...lamas()];
  // Cada capa se maqueta a un tamaño parecido al que tendrá en pantalla: así el navegador no la reduce ni la estira de más
  const dimensionar = () => {
    for (const n in imgs) {
      const im = imgs[n], c = D.capas[n]; im._b = /^s_/.test(n) ? M.S * U * (M.capas[n] ? M.capas[n][2] : 1) : M.fin.S * U * (/^m_[1-6]/.test(n) ? 0.8 : 1);
      im.width = Math.round(c.w * im._b); im.height = Math.round(c.h * im._b);
    }
  };
  const llegan = (ns) => Promise.all(ns.map((n) => imgs[n]._ok));
  const preparar = () => {
    const nuevo = elegir(); if (nuevo === modo && (!nuevo || juego === cual(nuevo))) return;
    modo = nuevo; listo = false; imgs = {}; caja.textContent = ""; sec.classList.toggle("is-live", !!modo); sec.classList.remove("is-lista", "is-completa");
    if (!modo) { [titulo, ...Object.values(textos)].forEach((e) => { e.style.cssText = ""; e._o = e._h = null; }); return; }
    M = MODO[modo]; juego = cual(modo); sec.style.setProperty("--scrub-h", `${M.pista * 100}svh`); medir();
    // el orden en la página es el de profundidad: lo que se monta después va delante
    for (const n of nombres()) {
      const im = new Image(); im.decoding = "async"; im.alt = ""; im.style.visibility = "hidden"; im.fetchPriority = n[0] === "s" ? "high" : "low";
      im._ok = new Promise((r) => { im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { im._lista = true; r(true); }); im.onerror = () => r(false); });
      im.src = `${base}/${juego}/${n}.webp`; imgs[n] = im; caja.append(im);
    }
    dimensionar();
    const mio = imgs, sueltas = nombres().filter((n) => n[0] === "s");
    llegan(sueltas).then((ok) => { if (mio !== imgs) return; if (ok.includes(false)) { sec.classList.remove("is-live"); modo = ""; return; } listo = true; sec.classList.add("is-lista"); despertar(); });
    llegan(nombres()).then(() => { if (mio === imgs) { sec.classList.add("is-completa"); despertar(); } });
  };
  // Juego grande para pantallas de mucha densidad; el mediano para móviles, tabletas y monitores normales
  const cual = (m) => { const F = MODO[m], u = Math.min(sec.clientWidth / F.ref[0], regla.offsetHeight / F.ref[1]); return F.fin.S * u * Math.min(devicePixelRatio || 1, 3) > 1400 ? "g" : "m"; };
  const medir = () => {
    W = stage.clientWidth; H = stage.offsetHeight; U = Math.min(W / M.ref[0], H / M.ref[1]); V = M.alto ? clamp(H / U / M.ref[1], 1, M.alto) : 1;
    pistaTop = track.getBoundingClientRect().top + scrollY; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    Object.values(textos).forEach((l) => { l._w = l.offsetWidth; l._h = l.offsetHeight; });
    aire && aire.medir();
  };
  const objetivo = () => clamp((scrollY - pistaTop) / H, -1, M.pista - 1);

  // ---------- Colocar ----------
  const vis = (im, o) => { const v = o > 0.002; if (im._v !== v) { im._v = v; im.style.visibility = v ? "visible" : "hidden"; } if (v && im._o !== o) { im._o = o; im.style.opacity = o; } };
  const poner = (n, x, y, s, r, o) => {
    const im = imgs[n]; vis(im, o); if (o <= 0.002) return;
    im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${(s / im._b).toFixed(5)}) translate(-50%,-50%)`;
  };
  // Flotar: tres ondas lentas por capa, cada una con su compás (8 a 13 s)
  const fase = (n) => { let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 997 * 6.283; };
  const flota = (n, t) => { const f = fase(n); return [Math.sin(t / 1.75 + f) * 0.6 + Math.sin(t / 2.9 + f * 2.1) * 0.4, Math.sin(t / 1.45 + f * 1.7) * 0.7 + Math.sin(t / 2.3 + f) * 0.3, Math.sin(t / 2.1 + f * 1.3)]; };

  // Afín que lleva tres puntos a otros tres: para girar la lama entre dos ángulos ya renderizados
  const afin = (a, b) => {
    const [x0, y0] = a[0], [x1, y1] = a[1], [x2, y2] = a[2], d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const f = (k) => { const u = b[1][k] - b[0][k], v = b[2][k] - b[0][k]; const m = (u * (y2 - y0) - v * (y1 - y0)) / d, n = (v * (x1 - x0) - u * (x2 - x0)) / d; return [m, n, b[0][k] - m * x0 - n * y0]; };
    const [A, C, E] = f(0), [B, Dd, F] = f(1); return [A, B, C, Dd, E, F];
  };
  const puntosLama = (g) => { const k = clamp(Math.floor(g / 5), 0, 11), f = g / 5 - k, a = D.lama[k * 5], b = D.lama[k * 5 + 5]; return a.map((p, i) => [lerp(p[0], b[i][0], f), lerp(p[1], b[i][1], f)]); };

  function pintar(t) {
    const G = M.grupo, cx = W / 2, cy = H / 2, ab = ss(G.de, G.a, q), z = lerp(G.z, 1, ab), dy = lerp(G.y, 0, ab) * U;
    const S = M.S * U, viajes = PIEZAS.map((_, i) => { const a = M.empieza + i * M.paso + (M.lee || 0); return [a, a + M.viaje]; });
    // el conjunto que se va montando: nace donde flota el chasis y acaba grande y centrado
    const kz = ss(0, 1, Math.pow(clamp((q - M.crece[0]) / (M.crece[1] - M.crece[0])), M.crece[2])), F = M.fin;
    const libre = 1 - ss(viajes[0][0], viajes[0][1], q), fl = flota("s_chasis", t), amp = 5 * U * z;
    const c0 = D.capas.s_chasis, ch = M.chasis, S0 = S * z, Sc = lerp(S0, F.S * U, kz);
    const C = [cx + lerp(ch[0] * z, F.x, kz) * U - (1 - kz) * (c0.x + c0.w / 2) * Sc + fl[0] * amp * libre, cy + lerp(ch[1] * z * V, F.y * V, kz) * U + dy - (1 - kz) * (c0.y + c0.h / 2) * Sc + fl[1] * amp * libre];
    const encaja = (n) => { const c = D.capas[n]; return [C[0] + (c.x + c.w / 2) * Sc, C[1] + (c.y + c.h / 2) * Sc]; };
    const cierre = viajes[7][1], enc = ss(cierre + 0.05, cierre + 0.1, q), giro = 60 * ss(cierre + 0.1, cierre + 0.34, q);
    const tapado = ss(cierre, cierre + 0.035, q) >= 1; // con la carcasa puesta, lo de dentro ya no se dibuja
    poner("s_chasis", ...encaja("s_chasis"), Sc, 0, tapado ? 0 : 1);
    const sitio = {}, foco = M.atenua ? ss(M.empieza - 0.06, M.empieza + 0.06, q) : 0;
    PIEZAS.forEach((p, i) => {
      const [a, b] = viajes[i], e = suave(clamp((q - a) / (b - a))), w = ss(b, b + 0.035, q), pegada = w >= 1;
      const lista = imgs[`m_${i + 1}`]._lista, ini = M.empieza + i * M.paso, mia = foco ? ss(ini - 0.05, ini + 0.07, q) : 1, luz = 1 - foco * (1 - mia) * (1 - M.atenua || 0);
      p.capas.forEach((n) => {
        const L = M.capas[n], d = encaja(n), f = flota(n, t), am = amp * (1 - e) * (1 - e);
        const o = [cx + L[0] * U * z, cy + L[1] * U * z * V + dy], pre = [d[0] + p.entra[0] * Sc, d[1] + p.entra[1] * Sc];
        const m = 1 - e, x = m * m * o[0] + 2 * m * e * pre[0] + e * e * d[0] + f[0] * am, y = m * m * o[1] + 2 * m * e * pre[1] + e * e * d[1] + f[1] * am;
        const s = lerp(S * L[2] * z * (1 + 0.07 * foco * mia), Sc, e), r = (L[3] + f[2] * 0.45) * m;
        sitio[n] = { x, y, s, r };
        poner(n, x, y, s, r, (pegada && lista) || tapado ? 0 : luz);
      });
      poner(`m_${i + 1}`, ...encaja(`m_${i + 1}`), Sc, 0, lista ? (i < 7 && tapado ? 0 : i === 7 ? w * (enc >= 1 ? 0 : 1) : w) : 0);
      p.e = e;
    });
    // encendido: pantalla, lama que se abre y aire
    poner("encendido", ...encaja("encendido"), Sc, 0, enc);
    const A = D.angulos; let j = A.length - 2; while (j > 0 && giro < A[j]) j--;
    const mix = clamp((giro - A[j]) / (A[j + 1] - A[j])), pt = puntosLama(giro);
    A.forEach((g, i) => {
      const n = `l_${String(g).padStart(2, "0")}`, im = imgs[n], o = enc * (i === j ? (mix < 0.75 ? 1 : 0) : i === j + 1 ? ss(0.25, 0.75, mix) : 0);
      vis(im, o); if (o <= 0.002) return;
      const c = D.capas[n], [a_, b_, c_, d_, e_, f_] = afin(D.lama[g], pt), k = Sc / im._b;
      im.style.transform = `matrix(${a_ * k},${b_ * k},${c_ * k},${d_ * k},${C[0] + (a_ * c.x + c_ * c.y + e_) * Sc},${C[1] + (b_ * c.x + d_ * c.y + f_) * Sc})`;
    });
    // el titular se aparta mientras se leen las piezas y vuelve con el split montado
    const T = M.titulo, ot = 1 - ss(T.sale[0], T.sale[1], q) + ss(T.vuelve[0], T.vuelve[1], q);
    titulo.style.opacity = ot; if (sombra) sombra.style.opacity = ot;
    etiquetas(sitio, viajes);
    aire && aire.pintar(t, ss(cierre + 0.24, cierre + 0.5, q), C, Sc);
    return viajes[6][1] > q || q > cierre + 0.2; // ¿queda algo que se mueva sin scroll?
  }

  function etiquetas(sitio, viajes) {
    const lx = Math.max(22, W / 2 - 173 * U), ly = 52 + 24 * Math.min(U, 1.5); // móvil: margen de la línea y alto del texto
    PIEZAS.forEach((p, i) => {
      const E = M.etiquetas[p.id], li = textos[p.id], ln = lineas[p.id], [a, b] = viajes[i];
      const s = sitio[E.ancla[0]], g = s.r * Math.PI / 180, ax = E.ancla[1] * s.s, ay = E.ancla[2] * s.s;
      const X = s.x + ax * Math.cos(g) - ay * Math.sin(g), Y = s.y + ax * Math.sin(g) + ay * Math.cos(g);
      let o, x, y, d;
      if (M.texto === "poste") {
        // ordenador: los ocho a la vez. El poste sale recto de donde descansa la pieza; al flotar o al viajar, solo se mueve su punta
        const ini = M.textos[0] + i * M.textos[1]; o = ss(ini, ini + M.textos[2], q) * (1 - (E.pronto ? ss(lerp(a, b, 0.05), lerp(a, b, 0.4), q) : ss(lerp(a, b, 0.4), lerp(a, b, 0.95), q)));
        const R = M.capas[E.ancla[0]]; x = W / 2 + (R[0] + E.ancla[1] * M.S * R[2]) * U; const pie = H / 2 + (R[1] + E.ancla[2] * M.S * R[2]) * U;
        y = pie - E.alto * U - Math.max(0, 1 - U) * 22;
        const pata = lerp(y + 2, Math.min(y + li._h, pie - 6), ss(8, 40, Math.hypot(X - x, Y - pie))); // de lejos, la línea sale de debajo del texto para no pisarlo
        d = `M${x.toFixed(1)} ${(y + 2).toFixed(1)}V${pata.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}`; x += 11;
      } else {
        // móvil: de uno en uno, arriba, donde estaba el titular; la línea baja por el margen de su lado y no cruza ninguna pieza
        const ini = M.empieza + i * M.paso, der = E.lado === "d"; o = ss(ini - 0.01, ini + 0.06, q) * (1 - ss(lerp(a, b, 0.5), lerp(a, b, 0.95), q));
        x = der ? W - lx : lx; y = ly; d = `M${x} ${y + 3}V${Y.toFixed(1)}H${X.toFixed(1)}`; x = der ? x - 12 - li._w : x + 12;
      }
      const v = o > 0.002;
      if (li._o !== o) { li._o = o; li.style.opacity = ln.g.style.opacity = o; li.style.visibility = ln.g.style.visibility = v ? "visible" : "hidden"; }
      if (!v) return;
      li.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      ln.l.setAttribute("d", d); ln.c.setAttribute("cx", X.toFixed(1)); ln.c.setAttribute("cy", Y.toFixed(1));
    });
  }

  // ---------- Aire: láminas finas que salen de la boca y caen hacia quien mira ----------
  const aire = (() => {
    const gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return null;
    const VS = "attribute vec2 p;attribute vec2 a;varying vec2 v;uniform vec4 c;void main(){v=a;gl_Position=vec4((p.x*c.z+c.x),(p.y*c.w+c.y),0.,1.);}";
    const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform float t,k,f;uniform vec3 col;
float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),q.x),q.y);}
void main(){float y=v.y,x=v.x;
x+=(n(vec2(x*2.6+f*7.,y*1.5-t*.3))-.5)*(.015+.13*y*y)+(n(vec2(x*7.+f*3.,y*3.2-t*.55))-.5)*.035*y;
float a1=n(vec2(x*24.+f*61.,y*.85-t*.5)),a2=n(vec2(x*66.+f*17.,y*1.3-t*.8)),a3=n(vec2(x*9.+f*29.,y*1.2-t*.42));
float hebra=pow(1.-abs(2.*a1-1.),7.)*.55+pow(1.-abs(2.*a2-1.),5.)*.3*(1.-y);
float velo=smoothstep(.34,.86,mix(a1,a3,.35+.65*y))*.42;
float racha=mix(.22,1.,smoothstep(.22,.74,n(vec2(x*3.1+f*9.,y*.8-t*.3))));
float cae=smoothstep(0.,.1,y)*mix(.34,1.,smoothstep(.16,.4,y))*pow(1.-y,1.35);
float lado=smoothstep(0.,.07,v.x)*smoothstep(0.,.07,1.-v.x);
gl_FragColor=vec4(mix(vec3(.72,.87,1.),col,smoothstep(.2,.95,y))*(hebra+velo)*racha*cae*lado*k,0.);}`;
    const sh = (tp, src) => { const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const u = {}; ["c", "t", "k", "f", "col"].forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
    const NX = 24, NY = 28, CAPAS = 5; let n = 0, dpr = 1, vacio = true;
    const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
    const muestra = (R, i) => { const j = clamp(Math.floor(i), 0, R.length - 2), k = i - j, g = (q_) => R[clamp(q_, 0, R.length - 1)]; return [0, 1].map((e) => cr(g(j - 1)[e], g(j)[e], g(j + 1)[e], g(j + 2)[e], k)); };
    const malla = () => {
      const R = D.aire, v = [];
      for (let c = 0; c < CAPAS; c++) {
        const f = c / (CAPAS - 1) - 0.5, g = [];
        for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) {
          const fy = y / NY, col = R.map((fila) => muestra(fila, (x / NX) * (fila.length - 1)));
          const [px, py] = muestra(col, fy * (R.length - 1)); g.push([px + f * 0.03 * fy, py + f * (0.012 + 0.1 * fy), x / NX, fy]);
        }
        for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x, j = i + NX + 1; for (const q_ of [i, i + 1, j, i + 1, j + 1, j]) v.push(...g[q_]); }
      }
      n = v.length / 4 / CAPAS; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      ["p", "a"].forEach((a_, i) => { const l = gl.getAttribLocation(pr, a_); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, i * 8); });
    };
    return {
      medir() { dpr = Math.min(devicePixelRatio || 1, 1.5); const w = Math.round(W * dpr), h_ = Math.round(H * dpr); if (lienzo.width !== w || lienzo.height !== h_) { lienzo.width = w; lienzo.height = h_; gl.viewport(0, 0, w, h_); } },
      pintar(t, k, C, S) {
        if (k <= 0) { if (!vacio) { gl.clear(gl.COLOR_BUFFER_BIT); vacio = true; } return; }
        if (!n) malla();
        vacio = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform4f(u.c, (C[0] / W) * 2 - 1, 1 - (C[1] / H) * 2, (S / W) * 2, (-S / H) * 2); gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.k, k * 0.7); gl.uniform3f(u.col, 0.36, 0.62, 1);
        for (let c = 0; c < CAPAS; c++) { gl.uniform1f(u.f, c * 0.37 + 0.11); gl.drawArrays(gl.TRIANGLES, c * n, n); }
      },
    };
  })();

  // ---------- Bucle: solo corre con la sección a la vista ----------
  const paso = (ahora) => {
    if (!activa || !listo || !modo) { corre = false; return; }
    const o = objetivo(), dt = antes ? Math.min(64, ahora - antes) : 16.7; antes = ahora;
    if (q == null) q = o; else { q += (o - q) * (1 - Math.exp(-dt / 60)); q = clamp(q, o - 0.09, o + 0.09); if (Math.abs(o - q) < 0.0004) q = o; }
    const vivo = pintar((ahora - t0) / 1000);
    if (vivo || q !== o) requestAnimationFrame(paso); else { corre = false; antes = 0; }
  };
  const despertar = () => { if (!corre && activa && listo && modo) { corre = true; antes = 0; requestAnimationFrame(paso); } };

  fetch(`${base}/capas.json`).then((r) => r.json()).then((d) => {
    D = d; preparar();
    new IntersectionObserver(([e]) => { activa = e.isIntersecting; sec.classList.toggle("is-activa", activa); if (activa && modo) { medir(); despertar(); } else q = null; }, { rootMargin: "10% 0px" }).observe(stage);
    addEventListener("scroll", despertar, { passive: true });
    const re = () => { preparar(); if (modo) { medir(); dimensionar(); despertar(); } };
    addEventListener("resize", re); new ResizeObserver(() => { if (modo) { medir(); despertar(); } }).observe(document.body);
    reduce.addEventListener("change", re);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (modo) { medir(); despertar(); } });
  });
  // Solo para las capturas del prototipo: fija el punto del recorrido y el instante del flotar
  window.DESPIECE = { ver(q_, t = 0) { corre = true; activa = false; medir(); q = q_; pintar(t); }, get listo() { return sec.classList.contains("is-completa"); }, MODO, PIEZAS };
})();
