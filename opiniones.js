/* Reseñas y sugerencias, en sus páginas (/resena y /sugerencias) y, cuando hay alguna reseña publicada, también en la portada: el visitante las escribe aquí y se envían por WhatsApp o por correo. No se guarda nada en la web.
   Las publicadas (resenas.js) ya vienen escritas en la página. */
(() => {
  "use strict";
  const sec = document.querySelector("[data-opiniones]"), T = JSON.parse(document.getElementById("textos").textContent); if (!sec) return;
  const X = T.resenas, $ = (q, e = sec) => e.querySelector(q), form = $(".opina__form"), sug = $(".opina__mejora"), radios = [...sec.querySelectorAll(".estrellas input")], voto = $(".opina__voto");

  /* Las estrellas son un grupo de opciones normal: se puede usar con el teclado */
  const pinta = (n) => radios.forEach((r) => r.nextElementSibling.classList.toggle("si", +r.value <= n)), actual = () => +(radios.find((r) => r.checked) || { value: 0 }).value;
  radios.forEach((r) => { r.addEventListener("change", () => { pinta(+r.value); voto.textContent = X.votos[r.value - 1]; form.classList.add("is-abierta"); $(".opina__campos").hidden = false; }); r.nextElementSibling.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pinta(+r.value)); });
  $(".estrellas")?.addEventListener("pointerleave", () => pinta(actual()));

  const abre = (via, asunto, texto) => { via === "correo" ? (location.href = `mailto:${T.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`) : window.open(`https://wa.me/${T.whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener"); };
  const revisa = (f) => { let mal = null; for (const c of f.querySelectorAll("[required]")) { const ok = c.value.trim() !== ""; c.classList.toggle("is-invalid", !ok); c.setAttribute("aria-invalid", !ok); if (!ok && !mal) mal = c; } const e = $(".opina__estado", f); e.textContent = mal ? X.falta : ""; if (mal) mal.focus(); return !mal; };
  form?.addEventListener("submit", (e) => {
    e.preventDefault(); if (!actual()) { $(".opina__estado", form).textContent = X.faltaVoto; radios[0].focus(); return; } if (!revisa(form)) return; const d = new FormData(form);
    abre((e.submitter || {}).value, X.asunto, [X.saludo, "", X.de5.replace("{n}", actual()), `${X.nombre}: ${d.get("nombre").trim()}`, `${X.pueblo}: ${d.get("pueblo").trim()}`, `${X.trabajo}: ${d.get("trabajo").trim()}`, "", d.get("texto").trim(), "", d.get("permiso") ? X.permisoSi : X.permisoNo].join("\n")); $(".opina__estado", form).textContent = X.enviado;
  });
  sug?.addEventListener("submit", (e) => { e.preventDefault(); if (!revisa(sug)) return; abre((e.submitter || {}).value, X.asuntoMejora, [X.saludoMejora, "", new FormData(sug).get("texto").trim()].join("\n")); $(".opina__estado", sug).textContent = X.enviado; });
})();
