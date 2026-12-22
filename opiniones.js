/* Reseñas y sugerencias: el visitante las escribe aquí y se envían por WhatsApp o por correo. No se guarda nada en la web. */
(() => {
  "use strict";
  const sec = document.querySelector("[data-opiniones]"), S = window.SITE || {}, R = window.RESENAS || { lista: [] }; if (!sec || !window.TEXTOS) return;
  const X = window.TEXTOS.opiniones, $ = (q, e = sec) => e.querySelector(q), form = $(".opina__form"), sug = $(".opina__mejora"), radios = [...sec.querySelectorAll(".estrellas input")], voto = $(".opina__voto");
  const estrellas = (n) => { const s = document.createElement("p"); s.className = "resena__estrellas"; s.setAttribute("role", "img"); s.setAttribute("aria-label", X.de5.replace("{n}", n)); s.innerHTML = Array.from({ length: 5 }, (_, i) => `<svg aria-hidden="true"${i < n ? ' class="si"' : ""}><use href="#i-estrella" /></svg>`).join(""); return s; };

  /* Las publicadas: solo las que tienen permiso */
  const lista = (R.lista || []).filter((r) => r.permiso === true && r.texto && r.nombre), ul = $(".opina__lista");
  if (lista.length) {
    sec.classList.add("hay"); $(".opina__vacio").textContent = X.otra; ul.hidden = false;
    for (const r of lista) { const li = document.createElement("li"), q = document.createElement("blockquote"), p = document.createElement("p"), c = document.createElement("strong"); li.className = "resena"; q.textContent = r.texto; c.textContent = r.nombre; p.className = "resena__quien"; p.append(c, [r.pueblo, r.trabajo].filter(Boolean).length ? `, ${[r.pueblo, r.trabajo].filter(Boolean).join(". ")}` : ""); li.append(estrellas(Math.max(1, Math.min(5, r.estrellas | 0))), q, p); ul.append(li); }
  }
  if (R.enlaceGoogle) { const a = $(".opina__google"); a.href = R.enlaceGoogle; a.hidden = false; }

  /* Las estrellas son un grupo de opciones normal: se puede usar con el teclado */
  const pinta = (n) => radios.forEach((r) => r.nextElementSibling.classList.toggle("si", +r.value <= n)), actual = () => +(radios.find((r) => r.checked) || { value: 0 }).value;
  radios.forEach((r) => { r.addEventListener("change", () => { pinta(+r.value); voto.textContent = X.votos[r.value]; form.classList.add("is-abierta"); $(".opina__campos").hidden = false; }); r.nextElementSibling.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pinta(+r.value)); });
  $(".estrellas").addEventListener("pointerleave", () => pinta(actual()));

  const abre = (via, asunto, texto) => { via === "correo" ? (location.href = `mailto:${S.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`) : window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener"); };
  const revisa = (f) => { let mal = null; for (const c of f.querySelectorAll("[required]")) { const ok = c.value.trim() !== ""; c.classList.toggle("is-invalid", !ok); c.setAttribute("aria-invalid", !ok); if (!ok && !mal) mal = c; } const e = $(".opina__estado", f); e.textContent = mal ? X.falta : ""; if (mal) mal.focus(); return !mal; };
  form.addEventListener("submit", (e) => {
    e.preventDefault(); if (!actual()) { $(".opina__estado", form).textContent = X.faltaVoto; radios[0].focus(); return; } if (!revisa(form)) return; const d = new FormData(form);
    abre((e.submitter || {}).value, X.asuntoResena, [X.saludoResena, "", X.de5.replace("{n}", actual()), `${X.nombre}: ${d.get("nombre").trim()}`, `${X.pueblo}: ${d.get("pueblo").trim()}`, `${X.trabajo}: ${d.get("trabajo").trim()}`, "", d.get("texto").trim(), "", d.get("permiso") ? X.permisoSi : X.permisoNo].join("\n")); $(".opina__estado", form).textContent = X.enviado;
  });
  sug.addEventListener("submit", (e) => { e.preventDefault(); if (!revisa(sug)) return; abre((e.submitter || {}).value, X.asuntoMejora, [X.saludoMejora, "", new FormData(sug).get("texto").trim()].join("\n")); $(".opina__estado", sug).textContent = X.enviado; });
})();
