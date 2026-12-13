/* Rellena la web con los datos de config.js. No hace falta tocar este archivo. */
(function () {
  const S = window.SITE || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const use = (id) => `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;
  const slug = (t = "") => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean)[0] || "area";

  /* ---------- Iconos de redes sociales ---------- */
  const ICONS = {
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2c.5 2.5 2.5 4.5 5 5"/>',
    google: '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.google}</svg>`;

  /* ---------- SEO (el título de la pestaña se queda el del HTML) ---------- */
  if (S.nombre) $('meta[property="og:title"]')?.setAttribute("content", S.nombre);
  if (S.descripcion) {
    $('meta[name="description"]')?.setAttribute("content", S.descripcion);
    $('meta[property="og:description"]')?.setAttribute("content", S.descripcion);
  }

  /* ---------- Textos simples ---------- */
  const formato = { direccion: (v) => v.replace(/\s*·\s*/g, ", ") };
  $$("[data-text]").forEach((el) => {
    const k = el.dataset.text; const v = S[k] == null ? "" : String(S[k]);
    el.textContent = formato[k] ? formato[k](v) : v;
  });
  // El teléfono grande, en grupos de cifras (cada grupo entra por separado)
  $$("[data-grupos]").forEach((el) => {
    el.innerHTML = String(S[el.dataset.grupos] || "").split(/\s+/).filter(Boolean).map((g) => `<span class="digits">${esc(g)}</span>`).join(" ");
  });
  // Oculta datos de contacto que no se hayan rellenado (email, dirección…)
  ["email", "direccion"].forEach((k) => {
    if (!S[k]) $$(`[data-text="${k}"]`).forEach((el) => (el.closest("li") || el).remove());
  });
  $$("[data-hide-if-empty]").forEach((el) => { if (!S[el.dataset.hideIfEmpty]) el.remove(); });

  $$("[data-logo]").forEach((el) => {
    el.innerHTML = S.logoImagen ? `<img src="${esc(S.logoImagen)}" alt="${esc(S.nombre)}" width="46" height="46">` : esc(S.logoTexto || (S.nombre || "N")[0]);
  });

  /* ---------- Enlaces de contacto ---------- */
  const tel = (S.telefono || "").replace(/[^\d+]/g, "");
  const waMsg = encodeURIComponent(`Hola ${S.nombre || ""}, me gustaría pedir información.`);
  $$("[data-tel]").forEach((a) => {
    a.href = `tel:${tel}`;
    if (a.hasAttribute("aria-label")) a.setAttribute("aria-label", `Llamar al ${S.telefono || ""}`);
  });
  $$("[data-mail]").forEach((a) => (a.href = `mailto:${S.email}`));
  $$("[data-whatsapp]").forEach((a) => {
    if (S.whatsapp) a.href = `https://wa.me/${S.whatsapp}?text=${waMsg}`;
    else a.remove();
  });

  /* ---------- Fotos de portada y de "Nosotros" ---------- */
  const foto = (img, src, alt) => {
    if (!img) return;
    if (src && img.getAttribute("src") !== src) { img.removeAttribute("srcset"); img.removeAttribute("sizes"); img.src = src; }
    if (alt) img.alt = alt;
  };
  foto($("[data-hero-img]"), S.imagenHero, S.imagenHeroAlt);
  foto($("[data-about-img]"), S.imagenNosotros, S.imagenNosotrosAlt);

  // Los años de la portada salen de la cifra de experiencia
  const anos = (S.cifras || []).map((c) => /años/i.test(c.texto || "") && String(c.valor).match(/\d+/)).find(Boolean);
  if (anos) $$("[data-anos]").forEach((el) => (el.textContent = anos[0]));
  else { const lead = $(".hero__lead"); if (lead) lead.textContent = S.zona ? `Trabajamos en ${S.zona}.` : ""; }

  /* ---------- Listas ---------- */
  const fill = (name, html) => { const el = $(`[data-list="${name}"]`); if (el) el.innerHTML = html; };
  const showIfData = (id, arr) => {
    const has = Array.isArray(arr) && arr.length > 0;
    const sec = document.getElementById(id);
    if (has) { if (sec) sec.hidden = false; $$(`[data-section-link="${id}"]`).forEach((a) => (a.hidden = false)); }
    else { sec?.remove(); $$(`[data-section-link="${id}"]`).forEach((a) => a.remove()); }
    return has;
  };

  if (!(S.cifras || []).length) $(".facts")?.remove();
  fill("cifras", (S.cifras || []).map((c, i) => {
    const m = String(c.valor).match(/^(\D*)(\d+)(\D*)$/);
    const valor = i === 0 && m
      ? `<span class="visually-hidden">${esc(c.valor)}</span><span aria-hidden="true" data-count="${m[2]}" data-prefix="${esc(m[1])}" data-suffix="${esc(m[3])}">${esc(c.valor)}</span>`
      : esc(c.valor);
    return `<div class="fact${i === 0 ? " fact--lead" : ""}"><strong>${valor}</strong><span>${esc(c.texto)}</span></div>`;
  }).join(""));

  $(".services__track")?.style.setProperty("--n", (S.servicios || []).length || 1);
  fill("servicios-indice", (S.servicios || []).map((s, i) => `<li data-area="${slug(s.titulo)}" style="--i: ${i}">${esc(s.titulo)}</li>`).join(""));
  fill("servicios", (S.servicios || []).map((s, i) => `
    <article class="area" data-area="${slug(s.titulo)}" style="--i: ${i}">
      <h3 class="area__title">${esc(s.titulo)}</h3>
      <ul class="area__list">${(s.trabajos || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    </article>`).join(""));
  fill("confianza", (S.confianza || []).map((c) => `<li data-tilt><h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p></li>`).join(""));
  fill("servicios-select", ['<option value="">Selecciona una opción</option>']
    .concat((S.servicios || []).map((s) => `<option>${esc(s.titulo)}</option>`), "<option>Otro</option>").join(""));
  fill("ventajas", (S.ventajas || []).map((v) => `<li>${use("i-check")}<span>${esc(v)}</span></li>`).join(""));
  fill("pasos", (S.pasos || []).map((p) => `<li class="step"><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join(""));

  if (showIfData("precios", S.precios)) {
    fill("precios", S.precios.map((p) => `
      <div class="plan${p.destacado ? " plan--featured" : ""}">
        <h3>${esc(p.nombre)}</h3>
        <p class="plan__price">${esc(p.precio)}</p>
        <ul>${(p.incluye || []).map((i) => `<li>${use("i-check")}<span>${esc(i)}</span></li>`).join("")}</ul>
        <a href="#contacto" class="btn ${p.destacado ? "btn--primary" : "btn--ghost"} btn--block">Solicitar</a>
      </div>`).join(""));
  }

  if (showIfData("opiniones", S.opiniones)) {
    fill("opiniones", S.opiniones.map((o) => `
      <figure class="review">
        <p class="review__stars" aria-label="${o.estrellas || 5} de 5 estrellas">${"★".repeat(o.estrellas || 5)}${"☆".repeat(5 - (o.estrellas || 5))}</p>
        <blockquote><p>“${esc(o.texto)}”</p></blockquote>
        <figcaption><strong>${esc(o.nombre)}</strong></figcaption>
      </figure>`).join(""));
  }

  /* ---------- Galería "Trabajos realizados" ---------- */
  // Con transiciones de vista (si el navegador las tiene y no se ha pedido menos movimiento)
  const conTransicion = (cambio) => {
    if (typeof document.startViewTransition !== "function" || reduce.matches) { cambio(); return null; }
    return document.startViewTransition(cambio);
  };
  if (typeof document.startViewTransition === "function" && !reduce.matches) document.documentElement.classList.add("vt");

  if (showIfData("trabajos", S.trabajos)) {
    const obras = S.trabajos;
    const NO_DESTACAR = /bano-mampara-negra/; // IMG_9353: solo en la galería, nunca destacada ni más grande que las demás
    const cats = (S.categoriasTrabajos || []).filter((c) => obras.some((o) => o.categoria === c.id));
    fill("trabajos-filtros", [{ id: "todos", nombre: "Todos" }].concat(cats).map((c, i) =>
      `<button type="button" class="filter" data-filter="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.nombre)}</button>`).join(""));
    fill("trabajos", obras.map((o, i) => {
      const w = o.ancho || 760; const h = o.alto || 570; const ancha = w > h;
      const gw = ancha ? 1800 : Math.round((1800 * w) / h);
      return `
      <li class="work${ancha ? " work--wide" : ""}" data-cat="${esc(o.categoria)}" data-i="${i}">
        <a class="work__btn" data-tilt href="${esc(o.archivo)}-g.webp" aria-label="Ampliar foto: ${esc(o.pie)}">
          <img src="${esc(o.archivo)}-m.webp" srcset="${esc(o.archivo)}-m.webp ${w}w, ${esc(o.archivo)}-g.webp ${gw}w" sizes="${ancha ? "(min-width: 52rem) min(1232px, 90vw), 92vw" : "(min-width: 52rem) 30vw, 46vw"}" alt="${esc(o.alt || o.pie)}" width="${w}" height="${h}" loading="lazy" decoding="async">
        </a>
        <p class="work__cap">${esc(o.pie)}</p>
      </li>`;
    }).join(""));

    const gallery = $(".gallery");
    const items = $$(".work");
    const visibles = () => items.filter((li) => !li.hidden);

    // Sin huecos sueltos: en el ordenador van de tres en tres (las apaisadas, a lo ancho);
    // si sobran fotos, las últimas van de dos en dos. En el móvil, si quedan impares, una va a lo ancho.
    const equilibrar = () => {
      const sueltas = visibles().filter((li) => !li.classList.contains("work--wide"));
      items.forEach((li) => li.classList.remove("work--half", "work--lead"));
      const resto = sueltas.length % 3;
      if (sueltas.length === 1 || resto === 2) sueltas.slice(-2).forEach((li) => li.classList.add("work--half"));
      else if (resto === 1) sueltas.slice(-4).forEach((li) => li.classList.add("work--half"));
      if (sueltas.length % 2 === 1) sueltas.find((li) => !NO_DESTACAR.test(obras[+li.dataset.i].archivo))?.classList.add("work--lead");
    };
    // Cada columna llega un poco después que la anterior
    const escalonar = () => {
      const ancho = gallery.clientWidth || 1;
      visibles().forEach((li) => {
        const col = Math.min(2, Math.floor(((li.offsetLeft - gallery.offsetLeft) / ancho) * (innerWidth > 832 ? 3 : 2) + 0.05));
        li.style.setProperty("--d", li.classList.contains("work--wide") ? 0 : col);
      });
    };
    equilibrar(); escalonar();
    let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(escalonar, 150); });

    // Filtros: las fotos que se quedan se deslizan a su nuevo sitio; las demás se desvanecen
    $$(".filter").forEach((b) => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      $$(".filter").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      items.forEach((li, i) => (li.style.viewTransitionName = `obra-${i}`));
      const t = conTransicion(() => {
        items.forEach((li) => { li.hidden = b.dataset.filter !== "todos" && li.dataset.cat !== b.dataset.filter; });
        equilibrar(); escalonar();
      });
      const limpiar = () => items.forEach((li) => (li.style.viewTransitionName = ""));
      t ? t.finished.finally(limpiar) : limpiar();
    }));

    // Visor: la miniatura crece hasta la foto grande. Escape, la X o tocar fuera lo cierran; flechas para pasar de foto.
    const lb = document.getElementById("lightbox");
    const lbImg = new Image(); lbImg.id = "lb-img"; lbImg.decoding = "async";
    lb.querySelector(".lightbox__fig").prepend(lbImg);
    const lbCap = document.getElementById("lb-cap");
    let actual = 0;
    const grande = (li) => `${obras[+li.dataset.i].archivo}-g.webp`;
    const precargar = (src) => { const im = new Image(); im.src = src; return Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 450))]); };
    const mostrar = (li) => {
      const o = obras[+li.dataset.i];
      actual = visibles().indexOf(li);
      lbImg.src = grande(li);
      lbImg.alt = o.alt || o.pie;
      lbCap.textContent = o.pie;
    };
    const enPantalla = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
    const abrir = async (li) => {
      const mini = li.querySelector(".work__btn");
      await precargar(grande(li));
      mini.style.viewTransitionName = "foto";
      const t = conTransicion(() => {
        mini.style.viewTransitionName = "";
        mostrar(li);
        lbImg.style.viewTransitionName = "foto";
        lb.showModal();
      });
      const fin = () => (lbImg.style.viewTransitionName = "");
      t ? t.finished.finally(fin) : fin();
    };
    const cerrar = () => {
      if (!lb.open) return;
      const mini = visibles()[actual]?.querySelector(".work__btn");
      if (!mini || !enPantalla(mini)) { lb.close(); return; }
      lbImg.style.viewTransitionName = "foto";
      const t = conTransicion(() => {
        lbImg.style.viewTransitionName = "";
        lb.close();
        mini.style.viewTransitionName = "foto";
      });
      const fin = () => (mini.style.viewTransitionName = "");
      t ? t.finished.finally(fin) : fin();
    };
    const mover = async (d) => {
      const v = visibles(); if (!v.length) return;
      const li = v[(actual + d + v.length) % v.length];
      await precargar(grande(li));
      lbImg.style.viewTransitionName = "foto";
      const t = conTransicion(() => mostrar(li));
      const fin = () => (lbImg.style.viewTransitionName = "");
      t ? t.finished.finally(fin) : fin();
    };
    items.forEach((li) => li.querySelector(".work__btn").addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
      e.preventDefault(); abrir(li);
    }));
    document.getElementById("lb-close").addEventListener("click", cerrar);
    document.getElementById("lb-prev").addEventListener("click", () => mover(-1));
    document.getElementById("lb-next").addEventListener("click", () => mover(1));
    lb.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox__stage")) cerrar(); });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") mover(-1);
      if (e.key === "ArrowRight") mover(1);
    });
    lb.addEventListener("close", () => { lbImg.removeAttribute("src"); });
  }

  /* ---------- Inclinación con el ratón y, en el móvil, con el giroscopio ---------- */
  const inclinar = (el, x, y) => {
    el.style.setProperty("--mx", x.toFixed(3)); el.style.setProperty("--my", y.toFixed(3));
  };
  if (!reduce.matches && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-tilt]").forEach((el) => {
      let raf = 0;
      el.addEventListener("pointermove", (e) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          el.classList.add("is-tilting");
          inclinar(el, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
        });
      });
      el.addEventListener("pointerleave", () => { cancelAnimationFrame(raf); el.classList.remove("is-tilting"); inclinar(el, 0, 0); });
    });
  } else if (!reduce.matches && "DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
    // Solo donde el navegador lo da sin pedir permiso (Android). En iPhone no se pide nada.
    const fotos = $$(".gallery [data-tilt]");
    const cerca = new Set(); let raf = 0; let escuchando = false;
    const alGirar = (e) => {
      if (e.gamma == null || e.beta == null) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = Math.max(-0.5, Math.min(0.5, e.gamma / 40));
        const y = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 40));
        cerca.forEach((el) => inclinar(el, x, y));
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? cerca.add(en.target) : (cerca.delete(en.target), inclinar(en.target, 0, 0))));
      if (cerca.size && !escuchando) { addEventListener("deviceorientation", alGirar); escuchando = true; }
      if (!cerca.size && escuchando) { removeEventListener("deviceorientation", alGirar); escuchando = false; }
    });
    fotos.forEach((el) => io.observe(el));
  }

  const tipo = (t) => String(t || "").replace(/(\w)'(\w)/g, "$1’$2");
  fill("faq", (S.faq || []).map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(tipo(f.p))}<span class="faq__icon" aria-hidden="true"></span></summary><p>${esc(tipo(f.r))}</p></details>`).join(""));

  // Horario (resalta el día de hoy si coincide). "Lunes – Viernes" se escribe "Lunes a viernes".
  const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const hoy = new Date().getDay();
  const esHoy = (txt) => {
    const t = txt.toLowerCase();
    const rango = t.split(/[–-]/).map((x) => dias.indexOf(x.trim()));
    if (rango.length === 2 && rango[0] >= 0 && rango[1] >= 0) {
      const [a, b] = rango; return a <= b ? hoy >= a && hoy <= b : hoy >= a || hoy <= b;
    }
    return t.includes(dias[hoy]);
  };
  const conA = (t) => String(t).replace(/\s*[–—-]\s*/g, " a ");
  const frase = (t) => { const s = conA(t); return s.charAt(0) + s.slice(1).toLowerCase(); };
  fill("horario", (S.horario || []).map((h) => `<tr${esHoy(h.dias) ? ' class="is-today"' : ""}><td>${esc(frase(h.dias))}</td><td>${esc(conA(h.horas))}</td></tr>`).join(""));

  // Mapa
  const map = $("[data-map]");
  if (S.googleMapsQuery && map) {
    map.innerHTML = `<iframe title="Mapa: cómo llegar al taller" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
      src="https://www.google.com/maps?q=${encodeURIComponent(S.googleMapsQuery)}&output=embed"></iframe>`;
  } else map?.remove();

  // Redes
  const soc = $("[data-socials]");
  if (soc) soc.innerHTML = Object.entries(S.redes || {}).filter(([, url]) => url)
    .map(([red, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(red)}">${icon(red)}</a>`).join("");

  /* ---------- Datos estructurados (SEO local), solo con datos reales ---------- */
  const ldEl = document.getElementById("ld-negocio");
  if (ldEl) {
    const [calle, resto = ""] = String(S.direccion || "").split(/\s*·\s*/);
    const cp = resto.match(/(\d{5})\s+([^(]+?)\s*(?:\(([^)]+)\))?$/);
    const ld = {
      "@context": "https://schema.org",
      "@type": ["Electrician", "Plumber", "HVACBusiness"],
      name: S.nombre, description: S.descripcion,
      telephone: S.telefono ? (/^\+/.test(S.telefono) ? S.telefono : `+34 ${S.telefono}`) : undefined,
      email: S.email || undefined,
      address: S.direccion ? { "@type": "PostalAddress", streetAddress: calle, postalCode: cp?.[1], addressLocality: cp?.[2] || S.ciudad, addressRegion: cp?.[3], addressCountry: "ES" } : undefined,
      areaServed: String(S.zona || S.ciudad || "").split(/\s*,\s*|\s+y\s+/).filter(Boolean).map((name) => ({ "@type": "Place", name })),
    };
    if (location.protocol.startsWith("http")) {
      ld.url = `${location.origin}/`;
      if (S.imagenHero) ld.image = new URL(S.imagenHero, location.href).href;
      if (S.logoImagen) ld.logo = new URL(S.logoImagen, location.href).href;
    }
    const redes = Object.values(S.redes || {}).filter(Boolean);
    if (redes.length) ld.sameAs = redes;
    ldEl.textContent = JSON.stringify(ld);
  }

  /* ---------- Interacción ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  // Menú del móvil
  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const setNav = (open) => {
    header.classList.toggle("nav-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  burger.addEventListener("click", () => setNav(!header.classList.contains("nav-open")));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && header.classList.contains("nav-open")) { setNav(false); burger.focus(); } });
  document.addEventListener("click", (e) => { if (header.classList.contains("nav-open") && !header.contains(e.target)) setNav(false); });

  const legal = document.getElementById("legal");
  $$("[data-open-legal]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); legal.showModal(); }));

  // Los años de experiencia cuentan hasta la cifra real cuando aparecen en pantalla
  const contadores = $$("[data-count]");
  if (contadores.length && !reduce.matches && "IntersectionObserver" in window) {
    const texto = (el, n) => (el.textContent = `${el.dataset.prefix || ""}${n}${el.dataset.suffix || ""}`);
    const contar = (el) => {
      const fin = +el.dataset.count; const t0 = performance.now(); const dur = 1500;
      const paso = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        texto(el, Math.round(fin * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { contar(e.target); io.unobserve(e.target); }
    }), { threshold: 0.6 });
    contadores.forEach((el) => {
      if (el.getBoundingClientRect().bottom > innerHeight) { texto(el, 0); io.observe(el); }
    });
  }

  // Llamar y WhatsApp siempre a mano. La barra del móvil solo se aparta mientras se ven enteros los botones
  // de la portada o mientras escribes en el formulario. El botón flotante del ordenador se aparta cuando
  // asoma otro botón de WhatsApp, el formulario o el pie, para no taparlos.
  const quick = $(".quick"); const fab = $(".fab"); const form = document.getElementById("form");
  if ("IntersectionObserver" in window) {
    const heroActions = $(".hero__card .actions");
    const apartan = $$(".hero__card .actions, .more [data-whatsapp], .call [data-whatsapp], #form, .footer");
    const asoman = new Set(); let heroVisto = false; let escribiendo = false;
    const sync = () => {
      quick?.classList.toggle("is-tucked", heroVisto || escribiendo);
      fab?.classList.toggle("is-tucked", asoman.size > 0);
    };
    const top = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue("--top-h"), 10) || 72;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.target === heroActions) heroVisto = e.intersectionRatio > 0.98;
      e.isIntersecting ? asoman.add(e.target) : asoman.delete(e.target);
      sync();
    }), { threshold: [0, 0.5, 0.99, 1], rootMargin: `-${top()}px 0px 0px 0px` });
    apartan.forEach((el) => io.observe(el));
    form?.addEventListener("focusin", (e) => { if (e.target.matches("input:not([type=checkbox]), textarea, select")) { escribiendo = true; sync(); } });
    form?.addEventListener("focusout", () => setTimeout(() => {
      escribiendo = !!document.activeElement?.closest?.("#form") && document.activeElement.matches("input:not([type=checkbox]), textarea, select");
      sync();
    }, 0));
  }

  /* ---------- Formulario ---------- */
  const status = document.getElementById("form-status");
  form.addEventListener("submit", async (e) => {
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
})();
