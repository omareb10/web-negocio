/* Instal·lacions Karim i Omar · rellena la web con los datos de config.js y mueve las animaciones. No hace falta tocar este archivo. */
(function () {
  "use strict";
  const S = window.SITE || {};
  // Si el contenedor no existe (las páginas legales no tienen franja, barra local ni secciones), no hay nada que buscar
  const $ = (s, el = document) => (el ? el.querySelector(s) : null);
  const $$ = (s, el = document) => (el ? [...el.querySelectorAll(s)] : []);
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const movil = matchMedia("(max-width: 734px)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* =========================================================
     Entrada: solo la primera vez por sesión (el <head> pone .entrada en <html> si toca;
     con ?entrada en la dirección se ve siempre).
     Las letras y el brillo del & entran solos con CSS; cuando el brillo termina, el logo vuela
     con FLIP (solo transform) a su sitio en el menú mientras se funde el negro y entra la portada.
     Si la pestaña se abre sin estar a la vista (en segundo plano, o mientras el navegador aún
     viene de otro escritorio), la entrada espera quieta (.entrada-espera) y empieza al verse.
     Un toque, una tecla, la rueda o deslizar la saltan: todo acaba en un cuarto de segundo.
     ========================================================= */
  (function entrada() {
    if (!root.classList.contains("entrada")) { $$(".intro").forEach((el) => el.remove()); return; }
    const capas = [$("#intro-fondo"), $("#intro")], marca = $("#intro-marca"), destino = $("#gnav-marca");
    const EVENTOS = ["pointerdown", "keydown", "wheel", "touchmove"];
    let fase = 0, espera = 0, empezada = false, y0 = 0; // fase: 0 letras · 1 vuelo · 2 saltando · 3 terminada
    const fin = () => {
      if (fase === 3) return;
      fase = 3; clearTimeout(espera);
      EVENTOS.forEach((e) => removeEventListener(e, saltar, true));
      removeEventListener("scroll", saltar);
      document.removeEventListener("visibilitychange", vista);
      root.classList.remove("entrada", "entrada-sale", "entrada-rapida", "entrada-espera");
      capas.forEach((el) => el && el.remove());
    };
    function saltar(e) {
      if (fase >= 2) return;
      // una tecla sola de las que acompañan a otras (mayúsculas, cmd…) no cuenta; un «scroll» sin moverse, tampoco
      if (e && e.type === "keydown" && /^(Shift|Control|Alt|Meta|CapsLock|Fn|Dead)$/.test(e.key)) return;
      if (e && e.type === "scroll" && Math.abs(scrollY - y0) < 4) return;
      fase = 2; clearTimeout(espera);
      root.classList.add("entrada-sale", "entrada-rapida"); root.classList.remove("entrada", "entrada-espera");
      espera = setTimeout(fin, 260);
    }
    function volar() {
      if (fase !== 0) return;
      try {
        const a = marca.getBoundingClientRect(), b = destino && destino.getBoundingClientRect();
        // sin sitio visible al que volar (página ya bajada, menú oculto): se funde y listo
        if (!b || !b.width || !a.width || b.bottom <= 0 || !marca.animate) { saltar(); return; }
        fase = 1;
        root.classList.add("entrada-sale"); root.classList.remove("entrada");
        const vuelo = marca.animate(
          [{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }],
          { duration: 850, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "forwards" });
        // el logo se queda un instante encima del suyo, mientras termina de entrar el texto de la portada
        vuelo.onfinish = () => { if (fase === 1) espera = setTimeout(fin, 200); };
        vuelo.oncancel = fin;
      } catch (e) { fin(); }
    }
    // Arranca con la pestaña a la vista: las animaciones de CSS empiezan (o siguen) desde el principio
    function arrancar() {
      if (empezada || fase === 3) return;
      empezada = true; y0 = scrollY;
      root.classList.remove("entrada-espera");
      EVENTOS.forEach((e) => addEventListener(e, saltar, { capture: true, passive: true }));
      addEventListener("scroll", saltar, { passive: true }); // también si se baja con la barra de desplazamiento
      $(".intro__brillo", marca)?.addEventListener("animationend", () => { clearTimeout(espera); espera = setTimeout(volar, 60); }, { once: true });
      espera = setTimeout(volar, 3000); // por si el brillo no llega a terminar
    }
    // Se ve: arranca. Se oculta a medias (otra pestaña, otra app): se termina y queda la portada.
    function vista() {
      if (document.visibilityState === "visible") arrancar();
      else if (empezada) fin();
    }
    if (!marca) { fin(); return; }
    document.addEventListener("visibilitychange", vista);
    if (document.visibilityState === "visible") arrancar(); else root.classList.add("entrada-espera");
  })();

  /* =========================================================
     Datos de config.js
     ========================================================= */
  // El título, la vista previa al compartir y los datos para Google no se tocan aquí: están escritos
  // en el <head> de index.html (herramientas/compartir/generar.mjs), porque quien los lee no ejecuta JavaScript.
  const formato = { direccion: (v) => v.replace(/\s*·\s*/g, ", ") };
  $$("[data-text]").forEach((el) => {
    const k = el.dataset.text; const v = S[k] == null ? "" : String(S[k]);
    if (v) el.textContent = formato[k] ? formato[k](v) : v;
  });
  ["email", "direccion"].forEach((k) => {
    if (!S[k]) $$(`[data-text="${k}"]`).forEach((el) => (el.closest("li") || el).remove());
  });

  // Subtítulo junto al logo y al nombre (si se deja vacío en config.js, se esconde)
  $$("[data-subtitulo]").forEach((el) => { if (S.subtitulo) el.textContent = S.subtitulo; else el.hidden = true; });

  // Nombre en la barra local, junto al logo (en pantallas pequeñas solo se ve el logo; el nombre lo sigue leyendo el lector de pantalla)
  const largo = $("[data-nombre-corto] .lnav__long");
  if (largo && S.nombre) largo.textContent = S.nombre;

  const tel = (S.telefono || "").replace(/[^\d+]/g, "");
  const waMsg = encodeURIComponent(`Hola ${S.nombre || ""}, me gustaría pedir información.`);
  $$("[data-tel]").forEach((a) => {
    if (!tel) return;
    a.href = `tel:${tel}`;
    if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", `Llamar al ${S.telefono}`);
  });
  $$("[data-mail]").forEach((a) => { if (S.email) a.href = `mailto:${S.email}`; else (a.closest("li") || a).remove(); });
  $$("[data-whatsapp]").forEach((a) => {
    // data-wa-msg: mensaje ya escrito para ese botón (p. ej. «Hola, quería pedir presupuesto de fontanería.»)
    if (S.whatsapp) a.href = `https://wa.me/${S.whatsapp}?text=${a.dataset.waMsg ? encodeURIComponent(a.dataset.waMsg) : waMsg}`;
    else (a.closest("li") || a).remove();
  });

  const fill = (name, html) => { const el = $(`[data-list="${name}"]`); if (el) el.innerHTML = html; };
  fill("servicios-select", ['<option value="">Selecciona una opción</option>']
    .concat((S.servicios || []).map((s) => `<option>${esc(s.titulo)}</option>`), "<option>Otro</option>").join(""));

  $$("[data-maps]").forEach((a) => {
    const q = S.googleMapsQuery || S.direccion;
    if (q) a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  });
  $$("[data-open-form]").forEach((a) => { a.href = S.email ? `mailto:${S.email}` : "#contacto"; });

  // Galería de trabajos y preguntas: salen de config.js. El HTML trae la misma versión para que se vea sin JS.
  const conClave = (pie = "", clave = "") => {
    if (!clave) return esc(pie);
    const i = pie.toLowerCase().indexOf(clave.toLowerCase());
    if (i < 0) return `<strong>${esc(clave)}.</strong> ${esc(pie)}`;
    return `${esc(pie.slice(0, i))}<strong>${esc(pie.slice(i, i + clave.length))}</strong>${esc(pie.slice(i + clave.length))}`;
  };
  const tileTrabajo = (t) => {
    const ancha = (t.ancho || 0) > (t.alto || 0);
    const m = `${t.archivo}-m.webp`; const g = `${t.archivo}-g.webp`;
    return `<li class="tile work${ancha ? " tile--wide" : ""}" data-cat="${esc(t.categoria)}"><figure>`
      + `<a class="tile__media work__open" href="${esc(g)}"><span class="visually-hidden">Ampliar foto. </span><img src="${esc(m)}" srcset="${esc(m)} 760w, ${esc(g)} ${ancha ? 1800 : 1350}w" sizes="(max-width: 734px) 80vw, ${ancha ? 696 : 372}px" width="${t.ancho || 760}" height="${t.alto || 1013}" alt="${esc(t.alt)}" loading="lazy" decoding="async" /><span class="work__plus" aria-hidden="true"><svg class="work__icon"><use href="#i-plus" /></svg></span></a>`
      + `<figcaption class="tile__cap">${conClave(t.pie, t.clave)}</figcaption></figure></li>`;
  };
  const quitarSeccion = (id) => {
    $(`#${id}`)?.remove();
    $$(`a[href="#${id}"]`).forEach((a) => (a.closest("li") || a).remove());
  };
  if (Array.isArray(S.trabajos)) {
    if (!S.trabajos.length) quitarSeccion("trabajos");
    else {
      fill("trabajos", S.trabajos.map(tileTrabajo).join(""));
      const usadas = new Set(S.trabajos.map((t) => t.categoria));
      const cats = (S.categoriasTrabajos || []).filter((c) => usadas.has(c.id));
      const filtros = $('[data-list="filtros"]');
      if (cats.length < 2) $('[data-seg="trabajos"]')?.remove(); // con una sola categoría, el filtro sobra
      else if (filtros) {
        filtros.innerHTML = '<span class="seg__glider" aria-hidden="true"><span class="seg__l"></span><span class="seg__m"></span><span class="seg__r"></span></span>'
          + [{ id: "todos", nombre: "Todos" }, ...cats].map((c, i) => `<button class="seg__tab" type="button" data-filtro="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.nombre)}</button>`).join("");
      }
    }
  }
  if (Array.isArray(S.faq)) {
    if (!S.faq.length) quitarSeccion("preguntas");
    else fill("faq", S.faq.map((f, i) => `<div class="faq__item"><h3 class="faq__q"><button type="button" id="faq-q${i + 1}" aria-controls="faq-a${i + 1}" aria-expanded="true"><span>${esc(f.p)}</span><svg class="faq__plus" aria-hidden="true"><use href="#i-plus" /></svg></button></h3><div class="faq__a" id="faq-a${i + 1}"><div class="faq__inner"><p>${esc(f.r)}</p></div></div></div>`).join(""));
  }

  const yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Los años de experiencia salen de la cifra de config.js ("+26 años de experiencia")
  const anos = (S.cifras || []).map((c) => /años/i.test(c.texto || "") && String(c.valor).match(/\d+/)).find(Boolean);
  if (anos) $$("[data-anos]").forEach((el) => (el.textContent = anos[0]));

  /* =========================================================
     Cabecera: medidas, menú del móvil y barra local
     ========================================================= */
  const gnav = $("#gnav"); const ribbon = $("#ribbon"); const lnav = $("#lnav"); const fab = $("#fab");
  const hero = $("#inicio");

  // Menú del móvil
  const burger = $("#burger");
  const links = $$("#gnav-links li");
  links.forEach((li, i) => li.style.setProperty("--i", i));
  const setMenu = (open) => {
    gnav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    root.style.overflow = open ? "hidden" : "";
  };
  burger?.addEventListener("click", () => setMenu(!gnav.classList.contains("is-open")));
  $$("#gnav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  movil.addEventListener("change", () => setMenu(false));

  // Desplegable "Servicios" de la barra local (móvil)
  const lToggle = $("#lnav-toggle"); const lDrop = $("#lnav-drop");
  $$("li", lDrop).forEach((li, i) => li.style.setProperty("--i", i));
  const setDrop = (open) => {
    if (!lToggle) return;
    lToggle.setAttribute("aria-expanded", String(open));
    lDrop.hidden = !open;
  };
  lToggle?.addEventListener("click", () => setDrop(lToggle.getAttribute("aria-expanded") !== "true"));
  $$("a", lDrop).forEach((a) => a.addEventListener("click", () => setDrop(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (gnav.classList.contains("is-open")) { setMenu(false); burger.focus(); }
    if (lToggle?.getAttribute("aria-expanded") === "true") { setDrop(false); lToggle.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (lToggle?.getAttribute("aria-expanded") === "true" && !lnav.contains(e.target)) setDrop(false);
  });

  /* =========================================================
     Medidas de la página (se recalculan al cambiar de tamaño)
     ========================================================= */
  const M = { umbralNav: 0, finHero: 0, claros: [], apartar: [], esconder: [], vh: innerHeight, lnavH: 52 };
  const docTop = (el) => el.getBoundingClientRect().top + scrollY;
  const medir = () => {
    M.vh = innerHeight;
    // Las páginas legales solo tienen la barra global y el pie: sin franja, ni barra local, ni portada
    M.lnavH = lnav?.offsetHeight || 52;
    const topH = gnav.offsetHeight + (ribbon?.offsetHeight || 0);
    root.style.setProperty("--top-h", `${topH}px`);
    M.finHero = hero ? docTop(hero) + hero.offsetHeight : topH;
    // Ordenador y tableta: la barra local entra al dejar atrás la portada. Móvil: en cuanto se va la barra global,
    // para que llamar y WhatsApp estén siempre a mano.
    M.umbralNav = movil.matches ? topH : M.finHero - M.lnavH;
    M.claros = $$(".section--light, .section--index, .foot").map((s) => [docTop(s), docTop(s) + s.offsetHeight]);
    M.esconder = movil.matches ? $$("[data-fab-hide]").map((el) => [docTop(el), docTop(el) + el.offsetHeight]) : []; // formularios en el móvil: ahí ya están llamar y WhatsApp en la barra
    M.apartar = $$("[data-fab-avoid]").map((el) => [docTop(el), docTop(el) + el.offsetHeight]);
    onScroll();
  };

  /* =========================================================
     Al hacer scroll: barra local, WhatsApp flotante y escenas
     ========================================================= */
  const escenas = []; // { activa, actualizar(dt) } se registran más abajo, por sección
  let pendiente = false;
  const tick = () => {
    pendiente = false;
    const y = scrollY;
    const visible = y > M.umbralNav;
    lnav?.classList.toggle("is-shown", visible);
    if (!visible && lToggle?.getAttribute("aria-expanded") === "true") setDrop(false);
    const sonda = y + M.lnavH / 2;
    lnav?.classList.toggle("is-light", M.claros.some(([a, b]) => sonda >= a && sonda < b));
    fab?.classList.toggle("is-shown", y > M.finHero - M.vh * 0.5 && !M.esconder.some(([a, b]) => a < y + M.vh - 110 && b > y + M.vh - 90));
    const abajo = y + M.vh;
    fab?.classList.toggle("is-raised", M.apartar.some(([a, b]) => a < abajo - 24 && b > abajo - 140));
    if (abajo >= root.scrollHeight - 2) revelarTodo();
  };
  function onScroll() { if (!pendiente) { pendiente = true; requestAnimationFrame(tick); } }
  addEventListener("scroll", onScroll, { passive: true });

  // Bucle de animación de las escenas ligadas al scroll: solo corre mientras alguna no ha llegado a donde marca el scroll
  let enMarcha = false;
  const bucle = () => {
    let seguir = false;
    for (const e of escenas) if (e.activa && e.paso()) seguir = true;
    enMarcha = seguir;
    if (seguir) requestAnimationFrame(bucle);
  };
  const despertar = () => { if (!enMarcha) { enMarcha = true; requestAnimationFrame(bucle); } };
  addEventListener("scroll", despertar, { passive: true });
  const nuevaEscena = (el, paso, alCambiar) => {
    const e = { el, paso, activa: false };
    escenas.push(e);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { e.activa = en.isIntersecting; if (alCambiar) alCambiar(e.activa); if (e.activa) despertar(); }, { rootMargin: "50% 0px 50% 0px" }).observe(el);
    } else e.activa = true;
    return e;
  };

  /* =========================================================
     Aparición escalonada (StaggeredFadeIn) y animaciones de una vez
     ========================================================= */
  const grupos = $$("[data-stagger]");
  grupos.forEach((g) => $$(".fx", g).forEach((el, i) => el.style.setProperty("--i", i)));
  const entrar = (g) => {
    if (g.classList.contains("is-in")) return;
    const fx = $$(".fx", g);
    fx.forEach((el) => (el.style.willChange = "opacity, transform"));
    g.classList.add("is-in");
    setTimeout(() => fx.forEach((el) => (el.style.willChange = "")), (fx.length - 1) * 150 + 1000);
  };
  const unaVez = [
    { sel: "[data-reveal]", clase: "reveal", margen: "0px 0px -15% 0px" },
    { sel: "[data-animate]", clase: "animate", margen: "0px 0px -30% 0px" },
  ];
  function revelarTodo() {
    const enPantalla = (el) => el.getBoundingClientRect().top < innerHeight;
    grupos.filter(enPantalla).forEach(entrar);
    unaVez.forEach(({ sel, clase }) => $$(sel).filter(enPantalla).forEach((el) => el.classList.add(clase)));
  }
  if (reduce.matches || !("IntersectionObserver" in window)) {
    grupos.forEach((g) => g.classList.add("is-in"));
    unaVez.forEach(({ sel, clase }) => $$(sel).forEach((el) => el.classList.add(clase)));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { entrar(e.target); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -22% 0px" });
    grupos.forEach((g) => io.observe(g));
    unaVez.forEach(({ sel, clase, margen }) => {
      const o = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add(clase); o.unobserve(e.target); }
      }), { rootMargin: margen });
      $$(sel).forEach((el) => o.observe(el));
    });
  }

  /* =========================================================
     Fotos de config.js y, si el navegador no tiene
     animaciones ligadas al scroll, el paralaje en JS
     ========================================================= */
  const foto = (img, src, alt) => {
    if (!img) return;
    if (src && img.getAttribute("src") !== src) { img.removeAttribute("srcset"); img.removeAttribute("sizes"); img.src = src; }
    if (alt) img.alt = alt;
  };
  // Nosotros: la foto y el nombre de cada uno
  (S.equipo || []).forEach((p, i) => {
    const img = $(`[data-equipo="${i}"]`);
    if (!img) return;
    foto(img, p.foto ? `${p.foto}-m.webp` : "", p.alt);
    const nombre = img.closest("figure")?.querySelector("figcaption");
    if (nombre && p.nombre) nombre.textContent = p.nombre;
  });

  const conTimeline = window.CSS && CSS.supports("animation-timeline: scroll()");
  if (hero && !conTimeline && !reduce.matches) {
    const media = $(".hero__media", hero); const sombra = $(".hero__shade", hero);
    nuevaEscena(hero, () => {
      const y = clamp(scrollY, 0, innerHeight);
      media.style.transform = `translate3d(0, ${(y * 0.2).toFixed(1)}px, 0)`;
      sombra.style.opacity = (0.4 * (y / innerHeight)).toFixed(3);
      return false;
    });
  }

  /* =========================================================
     Lo que hacemos: galería destacada que avanza sola
     (pausa al pasar el ratón, al tocarla, con el foco del teclado o fuera de pantalla)
     ========================================================= */
  const hlBox = $("[data-hl]");
  if (hlBox) {
    const track = $(".hl__track", hlBox);
    const items = $$(".hl__item", hlBox);
    const gos = $$(".hl__go", hlBox);
    const playBtn = $(".hl__play", hlBox);
    const DUR = 5500;
    let actual = 0; let anim = null;
    let pausaUsuario = reduce.matches; let encima = false; let foco = false; let enVista = false;

    const reproduciendo = () => !pausaUsuario && !encima && !foco && enVista;
    const marcar = (i, flip = true) => {
      const marcas = gos.map((g) => $(".hl__mark", g));
      const antes = marcas.map((m) => m.getBoundingClientRect());
      gos.forEach((g, k) => { g.classList.toggle("is-active", k === i); if (k === i) g.setAttribute("aria-current", "true"); else g.removeAttribute("aria-current"); });
      if (!flip || reduce.matches) return;
      // Del punto a la barra con transform (FLIP): nada de animar el ancho
      marcas.forEach((m, k) => {
        const r = m.getBoundingClientRect(); const a = antes[k];
        const dx = a.left - r.left; const sx = r.width ? a.width / r.width : 1;
        if (Math.abs(dx) < 0.5 && Math.abs(sx - 1) < 0.01) return;
        m.animate([{ transform: `translateX(${dx}px) scaleX(${sx})` }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(0.25, 0.1, 0.25, 1)" });
      });
    };
    const progreso = () => {
      anim?.cancel(); anim = null;
      if (pausaUsuario) return; // barra llena y quieta
      const nivel = $(".hl__level", gos[actual]);
      anim = nivel.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: DUR, easing: "linear", fill: "forwards" });
      anim.onfinish = () => { if (reproduciendo()) ir((actual + 1) % items.length); };
      if (!reproduciendo()) anim.pause();
    };
    const ir = (i) => {
      actual = i;
      track.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: reduce.matches ? "auto" : "smooth" });
      marcar(i);
      progreso();
    };
    const sync = () => {
      if (!anim) { if (!pausaUsuario) progreso(); return; }
      if (reproduciendo()) anim.play(); else anim.pause();
    };
    const boton = () => {
      playBtn.classList.toggle("is-paused", pausaUsuario);
      playBtn.setAttribute("aria-label", pausaUsuario ? "Reproducir" : "Pausar");
    };

    gos.forEach((g, i) => g.addEventListener("click", () => ir(i)));
    playBtn.addEventListener("click", () => {
      pausaUsuario = !pausaUsuario; boton();
      if (pausaUsuario) { anim?.cancel(); anim = null; } else progreso();
    });
    hlBox.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { encima = true; sync(); } });
    hlBox.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { encima = false; sync(); } });
    track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !pausaUsuario) { pausaUsuario = true; boton(); anim?.cancel(); anim = null; } });
    hlBox.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) { foco = true; sync(); } });
    hlBox.addEventListener("focusout", (e) => { if (!hlBox.contains(e.relatedTarget)) { foco = false; sync(); } });
    // Si se desliza a mano, la barra sigue a la tarjeta que queda delante
    let quieto = 0;
    track.addEventListener("scroll", () => {
      clearTimeout(quieto);
      quieto = setTimeout(() => {
        const paso = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth;
        const i = clamp(Math.round(track.scrollLeft / paso), 0, items.length - 1);
        if (i !== actual) { actual = i; marcar(i); progreso(); }
      }, 140);
    }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { enVista = en.isIntersecting; sync(); }, { threshold: 0.35 }).observe(track);
    else enVista = true;

    boton(); marcar(0, false); progreso();
  }

  /* =========================================================
     Secciones 3D (Clima, Luz, Agua y Sol, con el mismo marcado): fotogramas WebP dibujados
     en un <canvas>. Cada fotograma depende solo de cuánto se ha bajado: el progreso va de 0 a 1
     entre (arriba de la pista − alto del escenario) y (final de la pista − alto del escenario),
     en cualquier tamaño, y nunca se reproduce solo. El alto del escenario (100svh) se mide al
     cambiar de tamaño y no en cada fotograma: así no salta cuando la barra de Safari del iPhone
     se esconde o aparece (innerHeight sí cambia). El suavizado solo suaviza: sigue al scroll con
     una constante de 60 ms, nunca se pasa y nunca va más de 3 fotogramas por detrás, así que al
     parar el scroll se para. Entre un fotograma y el siguiente hay fundido: se pinta la posición
     exacta (el fotograma de antes y encima el siguiente, con opacidad), así al bajar despacio no se
     ve el salto de una imagen a otra. Al parar, el fundido acaba en el fotograma más cercano (como
     mucho medio fotograma, en ~0,3 s) para que nunca se quede una imagen doble.
     Con «reducir movimiento» o si no cargan, queda el último fotograma fijo.
     Para que vaya bien la primera vez que se entra, con todo por descargar:
     · los fotogramas llegan de grueso a fino: primero 1 de cada 8 y el último (con eso, la octava
       parte del peso, la animación ya va de principio a fin), luego 1 de cada 4, 1 de cada 2 y el resto.
       Los gruesos también: el primero, el último, el del medio… así, llegue lo que llegue, hay final;
     · hay una sola cola para las cuatro secciones, con 16 descargas a la vez (Vercel sirve HTTP/2);
     · al cargar la página (o a los 2 s, si tarda) se baja lo grueso de las cuatro; el resto de cada una, cuando está a cuatro
       pantallas, antes la que está más cerca, y siempre después de las fotos que se estén viendo;
     · mientras falta un fotograma, el fundido va del anterior al siguiente que ya estén: con pocos
       fotogramas el fundido es más largo, pero la animación nunca se queda parada y siempre llega al final.
     Para que vaya fluido:
     · se decodifican fuera del hilo principal (createImageBitmap en un worker) y solo los de alrededor
       del actual, más por delante en el sentido del scroll; los demás se liberan (a dos pantallas, todos);
     · el canvas mide lo que el fotograma (como mucho a devicePixelRatio 2) y el CSS lo
       escala: dibujar es copiar (dos copias durante el fundido), sin decodificar ni reescalar,
       y solo si cambia lo que hay que pintar;
     · mientras está cerca pero fuera de la vista, solo guarda los primeros fotogramas por
       los que se va a entrar.
     <section data-scrub="img/3d/clima" data-frames="120" data-frames-m="120">
     ========================================================= */
  const vertical = matchMedia("(orientation: portrait)");
  const conBitmap = "createImageBitmap" in window;
  // Sin createImageBitmap: imagen normal ya decodificada (navegadores antiguos)
  const aImagen = (blob) => new Promise((ok, mal) => {
    const img = new Image(); const u = URL.createObjectURL(blob);
    img.onload = () => (img.decode ? img.decode() : Promise.resolve()).then(() => ok(img), () => ok(img));
    img.onerror = () => { URL.revokeObjectURL(u); mal(); };
    img.close = () => URL.revokeObjectURL(u);
    img.src = u;
  });
  // Decodificar en un worker: Safari (en Mac y en iPhone) hace createImageBitmap en el hilo principal,
  // y con el móvil lento eso eran tirones al hacer scroll. Un solo worker para las cuatro secciones;
  // el Blob va por referencia y el ImageBitmap vuelve transferido (sin copias). Si no hay worker o
  // falla, se decodifica como antes.
  const enHilo = (blob) => (conBitmap ? createImageBitmap(blob) : aImagen(blob));
  const decodificador = (() => {
    if (!conBitmap || !window.Worker || !window.Blob || !window.URL) return enHilo;
    let w = null, n = 0;
    const pendientes = new Map();
    try {
      w = new Worker(URL.createObjectURL(new Blob([
        "onmessage=(e)=>{const d=e.data;(self.createImageBitmap?createImageBitmap(d.blob):Promise.reject())",
        ".then((b)=>{try{postMessage({id:d.id,b},[b])}catch(x){postMessage({id:d.id})}},()=>postMessage({id:d.id}))}",
      ], { type: "text/javascript" })));
    } catch (e) { return enHilo; }
    const roto = () => { w && w.terminate(); w = null; pendientes.forEach((p) => p.mal()); pendientes.clear(); };
    w.onmessage = (e) => {
      const p = pendientes.get(e.data.id); if (!p) return;
      pendientes.delete(e.data.id);
      if (e.data.b) p.ok(e.data.b); else { roto(); p.mal(); } // un fallo: este fotograma y los siguientes, en el hilo
    };
    w.onerror = roto;
    return (blob) => (!w ? enHilo(blob) : new Promise((ok, mal) => {
      const id = ++n; pendientes.set(id, { ok, mal });
      w.postMessage({ id, blob });
    }).catch(() => enHilo(blob)));
  })();
  const DELANTE = 10, DETRAS = 4, A_LA_VEZ = 3; // ventana decodificada y decodificaciones en paralelo
  const SUAVE = 60, MAX_RETRASO = 3; // suavizado: constante de tiempo (ms) y fotogramas que puede ir por detrás
  // Fundido entre un fotograma y el siguiente: pasos de opacidad, y cuánto tiempo quieto (ms) hace falta para darlo
  // por parado y acabar el fundido en el fotograma más cercano (como mucho medio fotograma: así nunca se queda una imagen doble)
  const FUNDIDO = 64, REPOSO = 150;
  // Parado sobre un fotograma que aún no ha llegado: se le espera este tiempo (ms) y, si tarda más, queda el más cercano que haya
  const ESPERA = 600;
  // Cola de descargas, común a las cuatro secciones: cada hueco libre es para la sección con el turno más bajo
  const DESCARGAS = 16, GRUESO = 8, A_TIRO = 4; // a la vez; 1 de cada 8 es lo grueso; pantallas de antelación para lo fino
  const cola = []; // en cada sección, la función que dice qué fotograma pide ahora: { turno, bajar } o null
  let bajando = 0, cargada = document.readyState === "complete", pausa = 0, demora = 0;
  const repartir = () => {
    while (bajando < DESCARGAS && !pausa) {
      let mejor = null;
      for (const pedir of cola) { const p = pedir(); if (p && (!mejor || p.turno < mejor.turno)) mejor = p; }
      if (!mejor) return;
      bajando++;
      mejor.bajar().finally(() => { bajando--; repartir(); });
    }
  };
  // Si se corta la red (un túnel, cambio de wifi a datos), la cola espera 1 s, 2 s, 4 s… y sigue
  const esperarRed = () => {
    if (pausa) return;
    demora = Math.min(8000, demora * 2 || 1000);
    pausa = setTimeout(() => { pausa = 0; repartir(); }, demora);
  };
  // Las fotos que se están viendo van antes que lo fino de una sección que aún no se ve: mientras falte alguna, eso espera
  const fotos = $$("img");
  let aviso = 0;
  const faltaFoto = () => {
    const si = fotos.some((f) => {
      if (f.complete) return false;
      const r = f.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    if (si && !aviso) aviso = setTimeout(() => { aviso = 0; repartir(); }, 300);
    return si;
  };
  // Lo que no urge espera a que la página haya cargado; con la red lenta «load» puede tardar 25 s (fotos de la galería
  // a medias), así que como mucho 2 s
  const yaCargada = () => { if (!cargada) { cargada = true; repartir(); } };
  if (!cargada) { addEventListener("load", yaCargada); setTimeout(yaCargada, 2000); }
  $$("[data-scrub]").forEach((sec) => {
    const track = $(".scrub__track", sec); const canvas = $(".scrub__canvas", sec); const stage = $(".scrub__stage", sec);
    const ctx = canvas && canvas.getContext && canvas.getContext("2d", { alpha: false });
    if (!track || !ctx || reduce.matches || !window.fetch) return;
    sec.classList.add("is-live");
    const base = sec.dataset.scrub;
    let juego = null;          // fotogramas según la orientación: { dir, n, w, h }
    let datos = [];            // cada fotograma descargado (Blob comprimido)
    let faltan = new Set();    // los que aún no se han pedido
    let veces = [];            // intentos fallidos de cada uno
    let anclas = [];           // descargados que hacen falta para dibujar: anterior, siguiente y el que viene después
    const listos = new Map();  // decodificados: índice -> ImageBitmap
    const enCurso = new Set(); // decodificándose ahora
    let fallos = 0, cerca = false, activa = false; // a dos pantallas y a media
    let prog = null, idx = 0, sentido = 1, pintado = "", antes = 0;
    let visto = null, movido = 0; // último objetivo visto y cuándo cambió por última vez
    let quieta = false; // si el scroll está parado, se descarga antes el fotograma que toca
    let tam = { w: 0, h: 0 }, pista = { top: 0, alto: 1, vh: 1 };

    // Pista y escenario se miden aquí (al acercarse y al cambiar de tamaño), nunca con innerHeight en cada fotograma
    const medirPista = () => {
      const r = track.getBoundingClientRect();
      pista = { top: r.top + scrollY, alto: Math.max(1, r.height), vh: (stage && stage.offsetHeight) || innerHeight };
    };
    const objetivo = () => clamp((scrollY + pista.vh - pista.top) / pista.alto);
    const soltar = () => { for (const b of listos.values()) b.close && b.close(); listos.clear(); pintado = ""; };
    const elegir = () => {
      const v = vertical.matches;
      soltar();
      juego = { dir: v ? "900" : "1600", n: (v && +sec.dataset.framesM) || +sec.dataset.frames || 1, w: 0, h: 0 };
      datos = new Array(juego.n).fill(null); faltan = new Set(datos.keys()); veces = []; fallos = 0;
    };
    // De grueso a fino, por mitades: 0 son el primero y el último, y luego 1 de cada 64, 32, 16, 8, 4, 2 y 1
    const nivel = (i) => { if (!i || i === juego.n - 1) return 0; let g = 7; while (g > 1 && i % 2 === 0) { i /= 2; g--; } return g; };
    const grueso = (i) => i % GRUESO === 0 || i === juego.n - 1;
    const ruta = (i) => `${base}/${juego.dir}/${String(i + 1).padStart(3, "0")}.webp`;
    // Tamaño del canvas: el del fotograma en pantalla (object-fit: contain), a dpr ≤ 2, sin pasar del original
    const ajustar = () => {
      if (!juego.w) return;
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return;
      const k = Math.min(cw / juego.w, ch / juego.h) * Math.min(devicePixelRatio || 1, 2);
      const w = Math.min(juego.w, Math.round(juego.w * k)); const h = Math.round((w * juego.h) / juego.w);
      if (w !== tam.w || h !== tam.h) { tam = { w, h }; canvas.width = w; canvas.height = h; pintado = ""; }
    };
    // Los dos fotogramas que cumplen «hay» y encierran la posición: el de antes (−1 si no hay) y el de después (n si no hay)
    const entorno = (pos, hay) => {
      let a = Math.floor(pos), b = a + 1;
      while (a >= 0 && !hay(a)) a--;
      while (b < juego.n && !hay(b)) b++;
      return [a, b];
    };
    const descargado = (i) => !!datos[i], decodificado = (i) => listos.has(i);
    // Ventana decodificada: en pantalla, la de alrededor del actual; fuera, solo los fotogramas de entrada.
    // Y siempre las anclas, que con la descarga a medias pueden quedar más lejos
    const enVentana = (i) => {
      if (anclas.includes(i)) return true;
      const del = activa ? DELANTE : 2, det = activa ? DETRAS : 0;
      return sentido > 0 ? i >= idx - det && i <= idx + del : i <= idx + det && i >= idx - del;
    };
    // Fuera de la vista, la sección se queda en el fotograma por el que se va a entrar (el primero o el último)
    const situar = () => { prog = objetivo(); idx = Math.round(prog * (juego.n - 1)); sentido = prog < 0.5 ? 1 : -1; antes = 0; quieta = false; };
    const decodificar = (i) => {
      const mio = juego;
      enCurso.add(i);
      decodificador(datos[i]).then((bmp) => {
        enCurso.delete(i);
        if (mio !== juego || !cerca || !enVentana(i)) { bmp.close && bmp.close(); bombear(); return; }
        listos.set(i, bmp);
        if (!juego.w) { juego.w = bmp.width; juego.h = bmp.height; ajustar(); }
        despertar();
        bombear();
      }, () => { enCurso.delete(i); if (mio === juego) perdido(i); bombear(); });
    };
    // Suelta lo que queda fuera de la ventana y pide lo que falta: primero los dos que se dibujan y luego del más
    // cercano al más lejano. Los que se están dibujando no se sueltan hasta que haya otros mejores
    const bombear = () => {
      if (!cerca || !juego) return;
      const pos = clamp(prog) * (juego.n - 1);
      const [a, b] = entorno(pos, descargado);
      let c = sentido > 0 ? b : a;
      do c += sentido; while (c >= 0 && c < juego.n && !datos[c]);
      anclas = [a, b, c];
      const [x, y] = entorno(pos, decodificado);
      for (const [i, bmp] of listos) if (!enVentana(i) && i !== x && i !== y) { bmp.close && bmp.close(); listos.delete(i); }
      const pide = (i) => { if (enCurso.size < A_LA_VEZ && datos[i] && !listos.has(i) && !enCurso.has(i) && enVentana(i)) decodificar(i); };
      pide(a); pide(b);
      for (let d = 0; d <= DELANTE; d++) { pide(idx + sentido * d); pide(idx - sentido * d); }
      pide(c);
    };
    // Pinta la posición exacta del scroll: el fotograma de antes y, encima, el siguiente con la opacidad de lo
    // que falta para llegar a él (fundido), así al bajar despacio no se ve el salto de un fotograma al otro.
    // Son los más cercanos que ya estén: con todo descargado, dos seguidos; si no, el fundido cubre el hueco.
    const dibujar = () => {
      if (!tam.w) return;
      const pos = clamp(prog) * (juego.n - 1);
      let [a, b] = entorno(pos, decodificado);
      const hayA = a >= 0, hayB = b < juego.n;
      if (!hayA && !hayB) return;
      let mezcla = !hayA ? 1 : !hayB ? 0 : Math.round(((pos - a) / (b - a)) * FUNDIDO) / FUNDIDO;
      if (mezcla >= 1) { a = b; mezcla = 0; }
      const clave = mezcla ? `${a}-${b}-${mezcla}` : `${a}`;
      if (clave === pintado) return;
      ctx.globalAlpha = 1;
      ctx.drawImage(listos.get(a), 0, 0, tam.w, tam.h);
      if (mezcla) { ctx.globalAlpha = mezcla; ctx.drawImage(listos.get(b), 0, 0, tam.w, tam.h); ctx.globalAlpha = 1; }
      pintado = clave;
    };
    const fijo = () => { cerca = false; soltar(); sec.classList.remove("is-live"); medir(); };
    // Un fotograma suelto que no llega lo tapa el fundido; si faltan más de dos de los gruesos, se deja la imagen fija
    const perdido = (i) => { datos[i] = null; if (grueso(i) && ++fallos > 2) fijo(); };
    const bajar = (i, prioridad) => {
      const mio = juego;
      faltan.delete(i);
      return fetch(ruta(i), { priority: prioridad })
        .then((r) => { if (!r.ok) throw r.status; return r.blob(); })
        .then((blob) => { demora = 0; if (mio === juego) { datos[i] = blob; bombear(); if (activa) despertar(); } }, (e) => {
          if (mio !== juego) return;
          veces[i] = (veces[i] || 0) + 1;
          if (typeof e !== "number" && veces[i] < 4) { faltan.add(i); esperarRed(); } else perdido(i);
        });
    };
    // Qué fotograma pide esta sección. Lo grueso va siempre antes; dentro de la sección, lo fino que queda justo
    // delante va antes que lo menos fino de más allá, y lo que ha quedado atrás, al final. Si el scroll está parado,
    // lo primero es el fotograma que toca y luego los de alrededor, a los dos lados.
    // Turno: lo grueso de las cercanas (o el que toca, si está parado), lo grueso de las demás y lo fino. Lo grueso, por
    // niveles: antes el principio y el final de la siguiente sección que todos los de esta. A igualdad, la que está más
    // cerca (la que ha quedado arriba cuenta como si estuviera al doble de distancia).
    cola.push(() => {
      if (!faltan.size || !sec.classList.contains("is-live")) return null;
      // Se mide aquí, con el scroll de ahora: los avisos de «está cerca» llegan sección por sección
      const abajo = pista.top - scrollY - pista.vh, arriba = scrollY - pista.top - pista.alto;
      const aTiro = Math.max(abajo, arriba) <= A_TIRO * pista.vh, meta = Math.round(objetivo() * (juego.n - 1));
      const fino = activa || (aTiro && cargada && !faltaFoto());
      let mejor = -1, menor = Infinity;
      for (const i of faltan) {
        const g = nivel(i), gr = grueso(i);
        if (gr ? !aTiro && !cargada : !fino) continue;
        const d = (i - meta) * sentido;
        const p = quieta && !d ? -2000 : (d >= 0 ? d : quieta ? -d : 2000 - d) + g * (activa && !gr ? DELANTE : juego.n) - (gr ? 1000 : 0);
        if (p < menor) { menor = p; mejor = i; }
      }
      if (mejor < 0) return null;
      const urge = grueso(mejor) || (quieta && mejor === meta);
      return {
        turno: (!urge ? 2000 : (aTiro ? 0 : 1000) + (grueso(mejor) ? nivel(mejor) * 100 : 0)) + Math.min(99, Math.max(0, abajo, arriba * 2) / pista.vh),
        bajar: () => bajar(mejor, activa || (aTiro && urge) ? "high" : "low"),
      };
    });

    elegir(); medirPista();
    nuevaEscena(sec, () => {
      if (!cerca || !sec.classList.contains("is-live")) return false;
      const ahora = performance.now(); const f = juego.n - 1 || 1;
      let t = objetivo();
      if (visto == null || Math.abs(t - visto) * f > 0.001) { visto = t; movido = ahora; }
      // Parado: el objetivo pasa a ser el fotograma entero más cercano, para terminar el fundido. Si aún no ha llegado,
      // se le espera un momento y, si tarda, se queda en el más cercano que haya (cuando llegue, pasará a él)
      const quieto = ahora - movido, parado = quieto > REPOSO;
      let falta = false;
      quieta = parado;
      if (parado) {
        let r = Math.round(t * f);
        falta = !datos[r] && quieto <= ESPERA;
        if (!datos[r] && !falta) {
          const [a, b] = entorno(r, descargado);
          if (a >= 0 || b < juego.n) r = b >= juego.n || (a >= 0 && r - a <= b - r) ? a : b;
        }
        t = r / f;
      }
      if (prog == null) prog = t;
      else {
        // Se acerca al objetivo sin pasarse (igual a 60 que a 120 Hz) y sin quedarse más de MAX_RETRASO fotogramas atrás
        prog += (t - prog) * (1 - Math.exp(-(antes ? Math.min(64, ahora - antes) : 16.7) / SUAVE));
        prog = clamp(prog, t - MAX_RETRASO / f, t + MAX_RETRASO / f);
      }
      if (Math.abs(t - prog) * f < 0.05) prog = t;
      const nuevo = Math.round(prog * (juego.n - 1));
      if (nuevo !== idx) { if (!parado) sentido = nuevo > idx ? 1 : -1; idx = nuevo; bombear(); }
      dibujar();
      antes = prog !== t ? ahora : 0;
      // Sigue mientras no ha llegado, y si se ha quedado entre dos fotogramas, hasta darlo por parado y terminar el fundido
      return prog !== t || falta || (!parado && Math.abs(t * f - Math.round(t * f)) > 0.001);
    }, (v) => { activa = v; if (cerca) { if (!v) situar(); bombear(); } repartir(); });
    // Al llegar a cuatro pantallas ya puede bajar lo fino: se reparte otra vez
    new IntersectionObserver(repartir, { rootMargin: `${A_TIRO * 100}% 0px` }).observe(sec);
    // Cerca (a dos pantallas): decodifica. Lejos: suelta lo decodificado.
    new IntersectionObserver(([e]) => {
      cerca = e.isIntersecting;
      if (cerca) { medirPista(); ajustar(); situar(); bombear(); despertar(); }
      else { soltar(); enCurso.clear(); prog = visto = null; antes = 0; }
    }, { rootMargin: "200% 0px 200% 0px" }).observe(sec);
    if (window.ResizeObserver) new ResizeObserver(() => { medirPista(); ajustar(); despertar(); }).observe(document.body);
    let rz = 0;
    addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { medirPista(); ajustar(); despertar(); }); });
    vertical.addEventListener("change", () => { elegir(); repartir(); });
  });

  /* =========================================================
     Galerías con pie: flechas fijas abajo (solo con ratón se ven al pasar por encima)
     ========================================================= */
  $$("[data-tiles]").forEach((g) => {
    const track = $(".tiles__track", g); const flechas = $$(".paddle", g);
    const estado = () => {
      const max = track.scrollWidth - track.clientWidth;
      g.classList.toggle("is-static", max <= 2);
      if (flechas[0]) flechas[0].disabled = track.scrollLeft <= 2;
      if (flechas[1]) flechas[1].disabled = track.scrollLeft >= max - 2;
    };
    flechas.forEach((b) => b.addEventListener("click", () => {
      const lado = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollBy({ left: +b.dataset.dir * Math.max(200, track.clientWidth - lado * 2), behavior: reduce.matches ? "auto" : "smooth" });
    }));
    track.addEventListener("scroll", estado, { passive: true });
    // Se mide cuando la maqueta ya está hecha: justo en el «resize» las fotos aún tienen la anchura vieja
    let rz = 0;
    addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(estado); });
    if ("ResizeObserver" in window) new ResizeObserver(() => estado()).observe(track);
    g.estado = estado;
    estado();
  });

  /* =========================================================
     Pestañas segmentadas: el fondo de la activa se desliza a la nueva (0,3 s)
     ========================================================= */
  const segmentos = [];
  const segmentar = (seg, alElegir) => {
    const tabs = $$(".seg__tab", seg);
    if (!tabs.length) return;
    const esTab = tabs[0].getAttribute("role") === "tab";
    const marca = esTab ? "aria-selected" : "aria-pressed";
    const glider = $(".seg__glider", seg); const caja = $(".seg__scroll", seg);
    const activa = () => tabs.find((t) => t.getAttribute(marca) === "true") || tabs[0];
    const pintar = (tab, animar) => {
      if (!glider || !tab.offsetWidth) return;
      glider.classList.toggle("is-instant", !animar);
      seg.style.setProperty("--gx", tab.offsetLeft);
      seg.style.setProperty("--gw", tab.offsetWidth);
      if (!animar) { void glider.offsetWidth; glider.classList.remove("is-instant"); }
      seg.classList.add("is-ready");
    };
    const elegir = (tab, animar = true, foco = false) => {
      tabs.forEach((t) => {
        const on = t === tab; t.setAttribute(marca, String(on));
        if (esTab) t.tabIndex = on ? 0 : -1;
      });
      pintar(tab, animar && !reduce.matches);
      if (foco) tab.focus();
      if (caja && caja.scrollWidth > caja.clientWidth + 1) {
        caja.scrollTo({ left: tab.offsetLeft - (caja.clientWidth - tab.offsetWidth) / 2, behavior: animar && !reduce.matches ? "smooth" : "auto" });
      }
      alElegir(tab, animar);
    };
    tabs.forEach((t) => t.addEventListener("click", () => { if (t.getAttribute(marca) !== "true") elegir(t); }));
    if (esTab) seg.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j == null) return;
      e.preventDefault(); elegir(tabs[(j + tabs.length) % tabs.length], true, true);
    });
    elegir(activa(), false);
    segmentos.push(() => pintar(activa(), false));
  };

  // Por qué con nosotros: cada pestaña enseña su bloque, con fundido de 250 ms
  const segPorque = $('[data-seg="porque"]');
  if (segPorque) {
    const paneles = $$(".why__panel");
    segmentar(segPorque, (tab) => {
      const id = tab.getAttribute("aria-controls");
      paneles.forEach((p) => p.classList.toggle("is-active", p.id === id));
    });
  }

  /* =========================================================
     Trabajos realizados: filtro por tipo y visor a pantalla completa
     (la foto crece desde su tarjeta con View Transitions; si no, fundido y escala 0,96 a 1)
     ========================================================= */
  const obras = $("[data-works]");
  if (obras) {
    const track = $(".tiles__track", obras);
    const segObras = $('[data-seg="trabajos"]');
    if (segObras) segmentar(segObras, (tab, animar) => {
      const f = tab.dataset.filtro;
      $$(".work", track).forEach((li) => { li.hidden = !(f === "todos" || li.dataset.cat === f); });
      if (!animar) return;
      track.scrollTo({ left: 0, behavior: "auto" });
      track.classList.remove("is-fresh"); void track.offsetWidth; track.classList.add("is-fresh");
      obras.estado?.();
    });

    const visor = document.createElement("dialog");
    visor.className = "viewer";
    visor.setAttribute("aria-label", "Foto ampliada");
    visor.innerHTML = '<figure class="viewer__fig"><div class="viewer__stage"><img class="viewer__img" alt="" /></div><figcaption class="viewer__cap" aria-live="polite"></figcaption></figure>'
      + '<button class="viewer__btn viewer__close" type="button" aria-label="Cerrar"><svg aria-hidden="true"><use href="#i-close" /></svg></button>'
      + '<button class="viewer__btn viewer__prev" type="button" aria-label="Foto anterior"><svg aria-hidden="true"><use href="#i-prev" /></svg></button>'
      + '<button class="viewer__btn viewer__next" type="button" aria-label="Foto siguiente"><svg aria-hidden="true"><use href="#i-next" /></svg></button>';
    document.body.append(visor);
    const vImg = $(".viewer__img", visor); const vCap = $(".viewer__cap", visor); const vStage = $(".viewer__stage", visor);
    // La caja de la foto mide justo lo que la foto (sin bandas), para que crezca limpia desde su tarjeta
    const encajar = () => {
      const im = lista[pos] && $("img", lista[pos]); if (!im || !visor.open) return;
      const w = +im.getAttribute("width") || im.naturalWidth || 3; const h = +im.getAttribute("height") || im.naturalHeight || 4;
      const k = Math.min(vStage.clientWidth / w, vStage.clientHeight / h);
      vImg.style.width = `${Math.floor(w * k)}px`; vImg.style.height = `${Math.floor(h * k)}px`;
    };
    addEventListener("resize", encajar);
    let lista = []; let pos = 0; let trasDeslizar = 0;
    const conVT = () => "startViewTransition" in document && !reduce.matches;

    const mostrar = (i, fundir) => {
      pos = (i + lista.length) % lista.length;
      const li = lista[pos]; const im = $("img", li); const grande = $(".work__open", li).getAttribute("href");
      vImg.src = im.currentSrc || im.src; vImg.alt = im.alt;
      vCap.innerHTML = $(".tile__cap", li).innerHTML;
      encajar();
      if (grande && grande !== vImg.getAttribute("src")) {
        const pre = new Image(); pre.src = grande;
        pre.decode().then(() => { if (lista[pos] === li) vImg.src = grande; }).catch(() => {});
      }
      if (fundir && !reduce.matches) vImg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease-out" });
      // La galería de detrás acompaña, para volver a la misma foto al cerrar
      track.scrollTo({ left: li.offsetLeft - lista[0].offsetLeft, behavior: "auto" });
    };
    const abrir = (li) => {
      lista = $$(".work", track).filter((x) => !x.hidden);
      const i = Math.max(0, lista.indexOf(li));
      const desde = $("img", li);
      if (conVT()) {
        visor.classList.remove("is-plain");
        desde.style.viewTransitionName = "foto";
        const vt = document.startViewTransition(async () => {
          desde.style.viewTransitionName = "";
          vImg.style.viewTransitionName = "foto";
          visor.showModal(); mostrar(i);
          try { await vImg.decode(); } catch { /* se ve igual */ }
        });
        vt.finished.finally(() => { vImg.style.viewTransitionName = ""; });
      } else { visor.classList.add("is-plain"); visor.showModal(); mostrar(i); }
    };
    const cerrar = () => {
      if (!visor.open) return;
      const hacia = lista[pos] && $("img", lista[pos]);
      const r = hacia?.getBoundingClientRect();
      const seVe = r && r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      if (conVT() && seVe) {
        vImg.style.viewTransitionName = "foto";
        const vt = document.startViewTransition(() => {
          vImg.style.viewTransitionName = "";
          hacia.style.viewTransitionName = "foto";
          visor.close();
        });
        vt.finished.finally(() => { hacia.style.viewTransitionName = ""; });
      } else visor.close();
    };
    // Tocar fuera de la foto (no solo fuera de la etiqueta) la cierra
    const sobreFoto = (e) => {
      if (e.target !== vImg || !vImg.naturalWidth) return false;
      const r = vImg.getBoundingClientRect();
      const k = Math.min(r.width / vImg.naturalWidth, r.height / vImg.naturalHeight);
      const w = vImg.naturalWidth * k; const h = vImg.naturalHeight * k;
      const x = r.left + (r.width - w) / 2; const y = r.top + (r.height - h) / 2;
      return e.clientX >= x && e.clientX <= x + w && e.clientY >= y && e.clientY <= y + h;
    };

    track.addEventListener("click", (e) => {
      const a = e.target.closest(".work__open");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); abrir(a.closest(".work"));
    });
    $(".viewer__close", visor).addEventListener("click", cerrar);
    $(".viewer__prev", visor).addEventListener("click", () => mostrar(pos - 1, true));
    $(".viewer__next", visor).addEventListener("click", () => mostrar(pos + 1, true));
    visor.addEventListener("click", (e) => {
      if (Date.now() - trasDeslizar < 400 || e.target.closest(".viewer__btn") || sobreFoto(e)) return;
      cerrar();
    });
    visor.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); mostrar(pos + 1, true); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(pos - 1, true); }
    });
    visor.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });
    visor.addEventListener("close", () => { $(".work__open", lista[pos])?.focus({ preventScroll: true }); });
    // Deslizar con el dedo cambia de foto
    let x0 = null;
    visor.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
    visor.addEventListener("pointerup", (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { trasDeslizar = Date.now(); mostrar(pos + (dx < 0 ? 1 : -1), true); }
    });
  }

  /* ---------- Preguntas: se abren y cierran (de 0fr a 1fr en 0,3 s) ---------- */
  $$(".faq__item").forEach((it) => {
    const b = $(".faq__q button", it); if (!b) return;
    const poner = (abierta) => { it.classList.toggle("is-open", abierta); b.setAttribute("aria-expanded", String(abierta)); };
    poner(false);
    b.addEventListener("click", () => poner(!it.classList.contains("is-open")));
  });

  // Orden de entrada de los iconos del índice
  $$(".index__item").forEach((el, i) => el.style.setProperty("--i", i));

  /* =========================================================
     Panel del formulario (el aviso legal y la privacidad son páginas: /aviso-legal y /privacidad)
     ========================================================= */
  const panelForm = $("#form-panel");
  $$("[data-open-form]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); panelForm.showModal();
  }));
  $$("dialog.panel").forEach((d) => {
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });

  /* ---------- Formulario (Formspree; sin id, abre el correo o WhatsApp) ---------- */
  const form = $("#form"); const status = $("#form-status");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form__status"; status.textContent = "";
    let ok = true;
    $$("[required]", form).forEach((f) => {
      const bad = f.type === "checkbox" ? !f.checked : !f.value.trim();
      f.classList.toggle("is-invalid", bad); f.setAttribute("aria-invalid", String(bad)); if (bad) ok = false;
    });
    if (!ok) { status.textContent = "Revisa los campos obligatorios."; status.classList.add("err"); return; }

    const data = Object.fromEntries(new FormData(form));
    if (S.formspreeId) {
      const btn = $("button[type=submit]", form); btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = "Enviando…";
      try {
        const r = await fetch(`https://formspree.io/f/${S.formspreeId}`, {
          method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data),
        });
        if (!r.ok) throw new Error();
        form.reset(); status.textContent = "¡Gracias! Te responderemos muy pronto."; status.classList.add("ok");
      } catch {
        status.textContent = "No se pudo enviar. Llámanos o escríbenos por WhatsApp."; status.classList.add("err");
      } finally { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = "Enviar solicitud"; }
    } else {
      const body = `Nombre: ${data.nombre}\nTeléfono: ${data.telefono}\nEmail: ${data.email || "-"}\nServicio: ${data.servicio || "-"}\n\n${data.mensaje || ""}`;
      if (S.email) {
        location.href = `mailto:${S.email}?subject=${encodeURIComponent("Solicitud de presupuesto")}&body=${encodeURIComponent(body)}`;
        status.textContent = "Abriendo tu aplicación de correo…";
      } else {
        window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent("Hola, quiero pedir presupuesto.\n\n" + body)}`, "_blank", "noopener");
        status.textContent = "Abriendo WhatsApp con tu mensaje…";
      }
      status.classList.add("ok");
    }
  });

  /* ---------- Pie: columnas plegables en el móvil ---------- */
  const columnas = $$(".foot__col");
  const ajustarPie = () => columnas.forEach((d) => { d.open = !movil.matches; });
  columnas.forEach((d) => $("summary", d).addEventListener("click", (e) => { if (!movil.matches) e.preventDefault(); }));
  ajustarPie(); movil.addEventListener("change", ajustarPie);

  /* =========================================================
     Arranque
     ========================================================= */
  medir();
  let rz = 0;
  addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(medir); });
  if ("ResizeObserver" in window) new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(medir); }).observe(document.body);
  addEventListener("load", medir);
  document.fonts?.ready.then(medir);
  const repintar = () => segmentos.forEach((f) => f());
  addEventListener("resize", repintar);
  document.fonts?.ready.then(repintar);

  window.KARIM = { $, $$, esc, S, reduce, movil, clamp, nuevaEscena, despertar, medir, cola, repartir, faltaFoto, cargada: () => cargada };
  window.KARIM_OK = true;
})();
