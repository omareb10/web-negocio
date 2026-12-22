/* Portada con luz de verdad. Vale para las dos versiones (la casa y el interruptor): solo cambian las imágenes.
   La imagen fija (todo encendido) va en el HTML y es lo único que se ve sin JavaScript, sin WebGL o con «reducir movimiento».
   Encima, un lienzo con la misma escena en tres imágenes hechas con herramientas/3d/casa:
   · «todas» (la del HTML) y «nada» (solo la luna): la mezcla de las dos, luz a luz, es lo que enciende la casa;
   · «datos»: tres franjas, una debajo de otra: cuánto ilumina cada luz en cada punto (dos franjas, seis luces) y la profundidad.
   La profundidad mueve lo cercano más que lo lejano: al mover el ratón o al bajar se nota el fondo.
   Si hay animación de entrada, la escena espera en negro y empieza cuando el logo sale volando. */
(function () {
  "use strict";
  const hero = document.querySelector("[data-portada]"), root = document.documentElement;
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const img = hero.querySelector(".hero__img"), lienzo = hero.querySelector(".hero__luz");
  const gl = lienzo && lienzo.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const clamp = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  // cuándo se enciende cada luz, en segundos: las tres de la primera franja y las tres de la segunda
  const TIEMPOS = (hero.dataset.tiempos || "0.5,1.7,1.25,0.9,2.1,2.6").split(",").map(Number), DURA = 0.8;
  const PROF = Number(hero.dataset.fondo || 0.016), AGUA = hero.hasAttribute("data-agua") ? 1 : 0;

  const VS = "attribute vec2 a;varying vec2 v;uniform vec4 m;void main(){v=(a*.5+.5)*m.xy+m.zw;gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;varying vec2 v;uniform sampler2D T,N,D;uniform vec3 A,B;uniform vec2 r;uniform float s,t,g;
  float prof(vec2 p){return texture2D(D,vec2(p.x,(clamp(p.y,.004,.996)+2.)/3.)).r;}
  void main(){
    vec2 p=v;
    for(int i=0;i<5;i++)p=v+r*(prof(p)-.45);
    if(p.x<0.||p.x>1.||p.y<0.||p.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
    float y=clamp(p.y,.004,.996);
    vec3 a=texture2D(D,vec2(p.x,y/3.)).rgb,b=texture2D(D,vec2(p.x,(y+1.)/3.)).rgb;
    float ag=g*smoothstep(.45,.8,b.b)*B.z;
    p+=ag*vec2(sin(p.y*420.+t*1.7)+sin(p.y*230.-t*1.1+p.x*60.),0.)*.00055;
    float k=clamp(dot(a,A)+dot(b,B),0.,1.);
    vec3 c=mix(texture2D(N,p).rgb,texture2D(T,p).rgb,k)*s;
    float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    gl_FragColor=vec4(c+(n-.5)/255.,1.);
  }`;
  const pr = gl.createProgram();
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(tipo); gl.shaderSource(sh, txt); gl.compileShader(sh); gl.attachShader(pr, sh); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["m", "T", "N", "D", "A", "B", "r", "s", "t", "g"].forEach((n) => { U[n] = gl.getUniformLocation(pr, n); });
  const textura = (n, im) => {
    gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  };

  // El lienzo cubre la portada; la imagen se coloca donde el CSS ha puesto la fija, así el cambio no se nota
  let W = 0, H = 0, m = null;
  const medir = () => {
    const c = hero.getBoundingClientRect(), i = img.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const caja = img.parentElement.getBoundingClientRect();
    W = Math.round(c.width * d); H = Math.round(c.height * d); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
    const x = (i.left - caja.left), y = (i.top - caja.top); // v va de arriba abajo, como la imagen
    m = [c.width / i.width, -c.height / i.height, -x / i.width, (c.height - y) / i.height];
  };

  let listo = false, visto = true, marcha = 0, t0 = 0, encendida = !root.classList.contains("entrada");
  const raton = { x: 0, y: 0, X: 0, Y: 0 };
  // Interruptor: la luz se puede apagar y encender
  let on = 1, quiere = 1;
  const palanca = hero.querySelector(".hero__palanca");
  if (palanca) palanca.addEventListener("click", () => { quiere = quiere ? 0 : 1; palanca.setAttribute("aria-pressed", String(!!quiere)); despertar(); });
  function cuadro(ahora) {
    marcha = 0; if (!listo || !visto || document.hidden) return;
    const s = (ahora - t0) / 1000, L = TIEMPOS.map((x) => encendida ? 1 : suave((s - x) / DURA));
    if (!encendida && s > Math.max(...TIEMPOS) + DURA) encendida = true;
    raton.x += (raton.X - raton.x) * 0.055; raton.y += (raton.Y - raton.y) * 0.055; on += (quiere - on) * 0.16;
    const bajar = clamp(scrollY / innerHeight), vaiven = matchMedia("(hover: none)").matches ? Math.sin(ahora / 3400) * 0.45 : Math.sin(ahora / 5200) * 0.12;
    gl.uniform4f(U.m, m[0], m[1], m[2], m[3]);
    gl.uniform3f(U.A, L[0] * on, L[1] * on, L[2] * on); gl.uniform3f(U.B, L[3] * on, L[4] * on, L[5] * on);
    gl.uniform2f(U.r, (raton.x + vaiven) * PROF, raton.y * PROF * 0.55 - bajar * PROF * 2.2);
    gl.uniform1f(U.s, encendida ? 1 : suave(s / 1.1)); gl.uniform1f(U.t, ahora / 1000); gl.uniform1f(U.g, AGUA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    despertar();
  }
  function despertar() { if (!marcha && listo) marcha = requestAnimationFrame(cuadro); }

  const cargar = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const fija = img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok, no) => { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", no, { once: true }); });
  Promise.all([fija, cargar(hero.dataset.nada), cargar(hero.dataset.datos)]).then(([, nada, datos]) => {
    textura(0, img); textura(1, nada); textura(2, datos); gl.uniform1i(U.T, 0); gl.uniform1i(U.N, 1); gl.uniform1i(U.D, 2);
    medir();
    const empezar = () => { t0 = performance.now(); listo = true; hero.classList.add("hero--viva"); despertar(); };
    if (root.classList.contains("entrada")) {
      new MutationObserver((_, o) => { if (!root.classList.contains("entrada")) { o.disconnect(); empezar(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });
    } else { encendida = true; empezar(); } // la foto fija ya se está viendo: se sigue desde ahí, sin apagar nada
    addEventListener("resize", () => { medir(); despertar(); });
    if (window.ResizeObserver) new ResizeObserver(() => { medir(); despertar(); }).observe(hero);
    if (window.IntersectionObserver) new IntersectionObserver(([e]) => { visto = e.isIntersecting; despertar(); }).observe(hero);
    document.addEventListener("visibilitychange", despertar);
    if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { raton.X = e.clientX / innerWidth * 2 - 1; raton.Y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  }).catch(() => {});
  lienzo.addEventListener("webglcontextlost", () => { listo = false; hero.classList.remove("hero--viva"); });
})();
