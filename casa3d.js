/* La casa interactiva. Este archivo pinta la casa en 3D; los mandos y los textos van en casa.js y textos.js.
   La geometría y la luz de cada lámpara vienen cocidas de Blender (herramientas/3d/casa/web.py); el sol, las sombras y las corrientes se calculan aquí. */
import * as T from "./vendor/three-casa.js";

const V3 = (x, y, z) => new T.Vector3(x, z, -y); // de las medidas de la casa (x derecha, y fondo, z arriba) a las del 3D
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mezcla = (a, b, k) => a + (b - a) * k;
const LAMPARAS = ["salon", "cocina", "recibidor", "dormitorio", "bano", "fuera"];

/* ---------- Geometría ---------- */
async function leerCasa(url) {
  const r = await fetch(url); if (!r.ok) throw new Error("casa.bin " + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), piezas = {}; let p = 4 + n;
  const cortos = (v, k, sinSigno) => { const o = sinSigno ? new Uint16Array(v * k) : new Int16Array(v * k), d = new DataView(b, p); for (let c = 0; c < k; c++) for (let i = 0, a = 0; i < v; i++) { a += d.getInt16(2 * (c * v + i), true); o[i * k + c] = a; } p += v * k * 2; return o; };
  const octetos = (v, k, C) => { const o = new C(v * k), d = new C(b, p, v * k); for (let c = 0; c < k; c++) for (let i = 0; i < v; i++) o[i * k + c] = d[c * v + i]; p += v * k; return o; };
  for (const g of cab.g) {
    const pos = cortos(g.v, 3), uvl = cortos(g.v, 2, true), a = new Uint8Array(b, p, g.i * 3), idx = g.v > 65535 ? new Uint32Array(g.i) : new Uint16Array(g.i);
    for (let i = 0, s = 0; i < g.i; i++) { s = (s + (a[i] | (a[g.i + i] << 8) | (a[2 * g.i + i] << 16))) & 0xffffff; idx[i] = s; } p += g.i * 3;
    const nor = octetos(g.v, 3, Int8Array), mat = octetos(g.v, 8, Uint8Array), luz = octetos(g.v, 8, Uint8Array), geo = new T.BufferGeometry(), P = new Float32Array(g.v * 3), N = new Int8Array(g.v * 4), col = new Uint8Array(g.v * 4), ext = new Uint8Array(g.v * 4);
    for (let i = 0; i < g.v; i++) {
      P[i * 3] = pos[i * 3] * cab.m; P[i * 3 + 1] = pos[i * 3 + 2] * cab.m; P[i * 3 + 2] = -pos[i * 3 + 1] * cab.m; N[i * 4] = nor[i * 3]; N[i * 4 + 1] = nor[i * 3 + 2]; N[i * 4 + 2] = -nor[i * 3 + 1];
      for (let k = 0; k < 4; k++) { col[i * 4 + k] = mat[i * 8 + k]; ext[i * 4 + k] = mat[i * 8 + 4 + k]; } ext[i * 4 + 3] = luz[i * 8 + 7];
    }
    const la = new Uint8Array(g.v * 4), lb = new Uint8Array(g.v * 4); for (let i = 0; i < g.v; i++) for (let k = 0; k < 4; k++) { la[i * 4 + k] = luz[i * 8 + k]; lb[i * 4 + k] = luz[i * 8 + 4 + k]; }
    geo.setAttribute("position", new T.BufferAttribute(P, 3)); geo.setAttribute("normal", new T.BufferAttribute(N, 4, true)); geo.setAttribute("col", new T.BufferAttribute(col, 4, true)); geo.setAttribute("ext", new T.BufferAttribute(ext, 4));
    geo.setAttribute("uv", new T.BufferAttribute(uvl, 2, true)); geo.setAttribute("luzA", new T.BufferAttribute(la, 4, true)); geo.setAttribute("luzB", new T.BufferAttribute(lb, 4, true)); geo.setIndex(new T.BufferAttribute(idx, 1)); piezas[g.n] = geo;
  }
  return { piezas, escala: cab.escala };
}

const textura = (url, fin) => new Promise((si, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.flipY = true; fin && fin(t); t.needsUpdate = true; si(t); }; i.onerror = () => no(new Error(url)); i.src = url; });

// ruido que se repite, para el revoco, la grava, la piedra y la madera
function ruido() {
  const n = 256, d = new Uint8Array(n * n * 4), sem = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
  for (let c = 0; c < 4; c++) {
    const r = sem(91 + c * 37), sum = new Float32Array(n * n); let amp = 1, tot = 0;
    for (let f = c === 3 ? 64 : 8; f <= 128; f *= 2) { const g = Array.from({ length: f * f }, r); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % f, j1 = (j + 1) % f; sum[y * n + x] += amp * mezcla(mezcla(g[j * f + i], g[j * f + i1], s), mezcla(g[j1 * f + i], g[j1 * f + i1], s), t); } tot += amp; amp *= 0.6; }
    for (let i = 0; i < n * n; i++) d[i * 4 + c] = 255 * Math.min(1, Math.max(0, (sum[i] / tot - 0.5) * 2 + 0.5));
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/* ---------- Material de la casa ---------- */
const VERT_CAB = `attribute vec4 col, ext, luzA, luzB; varying vec4 vCol, vExt, vLA, vLB; varying vec2 vUl; varying vec3 vP, vNw;\n`;
const FRAG_CAB = `varying vec4 vCol, vExt, vLA, vLB; varying vec2 vUl; varying vec3 vP, vNw;
uniform sampler2D tA, tB, tR; uniform vec3 uLamp[6], uCielo; uniform float uEsp, uT, uAlfa, uSuelo, uVerde; uniform vec4 uFoco;
#ifdef HOJA
uniform sampler2D tH;
#endif
vec4 rug(float e) { vec3 a = abs(vNw); vec2 q = a.y > .6 ? vP.xz : a.x > .6 ? vP.zy : vP.xy; return texture2D(tR, q * e); }
float gCielo = 1.0;\n`;
const LUZ = `
vec3 lA, lB3; float ci;
#ifndef HOJA
if (vExt.a > 127.) { vec4 a = texture2D(tA, vUl), b = texture2D(tB, vUl); a *= a; b *= b; lA = a.rgb; lB3 = vec3(a.a, b.rg); ci = b.b; } else
#endif
{ lA = vLA.rgb * vLA.rgb; lB3 = vec3(vLA.a * vLA.a, vLB.r * vLB.r, vLB.g * vLB.g); ci = vLB.b * vLB.b; }
gCielo = ci;
irradiance += PI * (uLamp[0] * lA.r + uLamp[1] * lA.g + uLamp[2] * lA.b + uLamp[3] * lB3.r + uLamp[4] * lB3.g + uLamp[5] * lB3.b + uCielo * ci);
if (uFoco.a > .001) { vec3 l = uFoco.xyz - vP; float d = length(l); irradiance += PI * vec3(1., .93, .80) * uFoco.a * max(dot(vNw, l / d), 0.) / (.10 + d * d); }
#if defined( USE_ENVMAP )
radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * uEsp * ci;
#endif
radiance += irradiance * .24;
`;
function material(U, extra = {}) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, side: extra.hoja ? T.DoubleSide : T.FrontSide, envMap: U.env });
  const pr = { uAlfa: { value: 1 } }; m.userData = pr; if (extra.hoja) { m.defines = { ...m.defines, HOJA: "" }; }
  m.customProgramCacheKey = () => "casa" + (extra.hoja ? "h" : "");
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U.u, pr);
    s.vertexShader = VERT_CAB + s.vertexShader.replace("#include <uv_vertex>", "vCol = col; vExt = ext; vLA = luzA; vLB = luzB; vUl = uv;").replace("#include <fog_vertex>", "vec4 pw_ = vec4(transformed, 1.); vec3 nw_ = objectNormal;\n#ifdef USE_INSTANCING\npw_ = instanceMatrix * pw_; nw_ = mat3(instanceMatrix) * nw_;\n#endif\nvP = (modelMatrix * pw_).xyz; vNw = normalize(mat3(modelMatrix) * nw_);");
    s.fragmentShader = FRAG_CAB + s.fragmentShader
      .replace("#include <color_fragment>", `float tipo = vExt.b; diffuseColor.rgb = pow(vCol.rgb, vec3(2.2)); float bulto = 0.; float rugosa = 0.;
#ifdef HOJA
vec4 ho = texture2D(tH, vUl); if (ho.a < .45) discard; diffuseColor.rgb = pow(ho.rgb, vec3(2.2)) * (.72 + .5 * rug(.31).r);
#else
if (tipo > .5 && tipo < 1.5) { vec4 r = rug(.55), q = rug(3.1); diffuseColor.rgb *= .93 + .10 * r.r + .05 * q.a; bulto = q.g * .0010 + r.b * .0030; }
else if (tipo > 1.5 && tipo < 2.5) { vec4 r = rug(.9), q = rug(.13); diffuseColor.rgb *= .50 + .75 * r.a + .30 * (q.r - .5); bulto = r.a * .0050; }
else if (tipo > 2.5 && tipo < 3.5) { vec4 r = rug(.8), q = rug(3.3); diffuseColor.rgb *= .74 + .36 * r.r + .16 * q.b; bulto = r.g * .0050 + q.b * .0010; }
else if (tipo > 3.5 && tipo < 4.5) { vec3 a = abs(vNw); vec2 q = a.y > .6 ? vec2(vP.x * .35, vP.z * 5.) : a.x > .6 ? vec2(vP.z * .35, vP.y * 5.) : vec2(vP.x * .35, vP.y * 5.); float r = texture2D(tR, q * .55).r; diffuseColor.rgb *= .70 + .60 * r; rugosa = (r - .5) * .2; }
else if (tipo > 4.5 && tipo < 5.5) { vec4 r = rug(1.3); diffuseColor.rgb *= .70 + .60 * r.r; bulto = r.b * .0030; }
else if (tipo > 5.5 && tipo < 6.5) { diffuseColor.rgb *= .88 + .24 * rug(4.).a; }
#endif
diffuseColor.a = uAlfa;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vCol.a + rugosa, .04, 1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vExt.r / 255.;")
      .replace("#include <normal_fragment_begin>", `float faceDirection = 1.; vec3 normal = normalize(vNormal);
#ifndef HOJA
if (bulto > 0.) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float bx = dFdx(bulto), by = dFdy(bulto); float cerca = 1. - smoothstep(.006, .03, length(fwidth(vP))); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float de = dot(dx, r1); vec3 g = sign(de) * (bx * r1 + by * r2); normal = normalize(abs(de) * normal - g * cerca * .8); }
if (tipo > 7.5 && tipo < 8.5) { vec2 q = vP.xz; float a = uT * .9; vec3 o = vec3(sin(q.x * 5.1 + a) + sin(q.y * 7.3 - a * 1.3) * .6 + sin((q.x + q.y) * 11. + a * 1.7) * .35, 0., cos(q.y * 5.7 + a * .8) + cos((q.x - q.y) * 8.9 - a) * .5) * .035; normal = normalize((viewMatrix * vec4(o.x, 1., o.z, 0.)).xyz); diffuseColor.a = .62; }
#endif
vec3 nonPerturbedNormal = normal;`)
      .replace("#include <emissivemap_fragment>", `int id = int(vExt.g + .5); if (id > 0 && id < 7) { vec3 e = id == 1 ? uLamp[0] : id == 2 ? uLamp[1] : id == 3 ? uLamp[2] : id == 4 ? uLamp[3] : id == 5 ? uLamp[4] : uLamp[5]; totalEmissiveRadiance += e * 3.4; } else if (id == 7) totalEmissiveRadiance += vec3(.05, .9, .35) * uVerde;`)
      .replace("#include <lights_fragment_maps>", LUZ)
      .replace("#include <opaque_fragment>", `if (uSuelo > 0. && vP.y < .012) { float f = 1. - smoothstep(5.2, 11.6, length((vP.xz - vec2(1.8, .6)) / vec2(1.3, 1.))); outgoingLight *= f; }\n#include <opaque_fragment>`)
      .replace("#include <tonemapping_fragment>", "#include <tonemapping_fragment>\n#ifdef TONE_MAPPING\n{ vec3 c = gl_FragColor.rgb; c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.22); gl_FragColor.rgb = pow(max(c, 0.), vec3(1.28)) * 1.16; }\n#endif");
  };
  return m;
}

/* ---------- Tubos: cables, tuberías y lo que corre por dentro ---------- */
function camino(pts, r = 0.12) { // esquinas redondeadas, un punto cada pocos centímetros
  const P = pts.map((p) => V3(...p)), o = [P[0]];
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], q = Math.min(r, a.distanceTo(b) / 2, b.distanceTo(c) / 2), u = b.clone().lerp(a, q / a.distanceTo(b)), w = b.clone().lerp(c, q / b.distanceTo(c)); for (let k = 0; k <= 5; k++) { const t = k / 5; o.push(u.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(w, t * t)); } }
  o.push(P[P.length - 1]); return o.filter((p, i) => !i || p.distanceTo(o[i - 1]) > 1e-4);
}
function tubo(listas, radio, seg = 8) { // varias ramas en una malla; «s» es la distancia recorrida desde el origen
  const pos = [], nor = [], s = [], idx = []; let largo = 0;
  for (const { P, desde = 0 } of listas) {
    let u = null, d = desde; const base = pos.length / 3;
    P.forEach((p, i) => {
      const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(); if (i) d += p.distanceTo(P[i - 1]);
      if (!u) u = new T.Vector3(0.3, 1, 0.2).cross(t).normalize(); u.addScaledVector(t, -u.dot(t)).normalize(); const w = t.clone().cross(u);
      for (let j = 0; j < seg; j++) { const a = j / seg * 6.28319, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); pos.push(p.x + n.x * radio, p.y + n.y * radio, p.z + n.z * radio); nor.push(n.x, n.y, n.z); s.push(d); }
      if (i) for (let j = 0; j < seg; j++) { const a = base + (i - 1) * seg + j, b = base + (i - 1) * seg + (j + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); }
    }); largo = Math.max(largo, d);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute("s", new T.BufferAttribute(new Float32Array(s), 1)); g.setIndex(idx); g.userData.largo = largo; return g;
}
const F_VERT = `attribute float s; varying float vS; varying vec3 vN, vV; void main() { vS = s; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`;
const F_FRAG = `uniform vec3 uC; uniform float uT, uHasta, uDesde, uK, uFuerza, uPaso, uCuerpo, uHalo; varying float vS; varying vec3 vN, vV;
void main() { if (vS > uHasta || vS < uDesde) discard; float f = fract((vS - uT) / uPaso), p = smoothstep(.0, .75, f) * (1. - smoothstep(.86, 1., f)); float c = abs(dot(normalize(vN), normalize(vV))); float punta = exp(-(uHasta - vS) * 5.) * step(uHasta, 900.);
 float l = uHalo > .5 ? pow(c, 2.6) * .30 * (.35 + p * 1.1 + punta) : (uCuerpo + p * 1.25 + punta) * (.55 + .45 * c); vec3 x = mix(uC, vec3(1.), uHalo > .5 ? 0. : p * p * .30); gl_FragColor = vec4(x * l * uK * uFuerza, uHalo > .5 ? 0. : uK * uFuerza * uCuerpo); }`;
class Flujo {
  constructor(casa, ramas, color, { radio = 0.02, vel = 1.6, paso = 1.3, cuerpo = 0.34, halo = 3.6, fijo } = {}) {
    this.u = { uC: { value: new T.Color(color) }, uT: { value: 0 }, uHasta: { value: 0 }, uDesde: { value: -1 }, uK: { value: 0 }, uPaso: { value: paso }, uCuerpo: { value: cuerpo } };
    const L = ramas.map((r) => ({ P: camino(r.pts || r), desde: r.desde || 0 })); this.g = new T.Group(); this.largo = 0; this.vel = vel; this.k = 0; this.meta = 0; this.hasta = 0;
    for (const [r, h, fuera] of [[radio, 0, 0], [radio, 0, 1], [radio * halo, 1, 1]]) {
      const geo = tubo(L, r, h ? 10 : 7); this.largo = geo.userData.largo;
      const m = new T.ShaderMaterial({ uniforms: { ...this.u, uHalo: { value: h }, uFuerza: { value: h ? 1 : fuera ? 0.5 : 1 } }, vertexShader: F_VERT, fragmentShader: F_FRAG, transparent: true, depthWrite: false, depthTest: !fuera, blending: T.AdditiveBlending, premultipliedAlpha: true, toneMapped: false });
      if (h) m.uniforms.uFuerza.value = 0.55; const q = new T.Mesh(geo, m); q.renderOrder = 6 + h; q.frustumCulled = false; this.g.add(q);
    }
    if (fijo) { // el tubo de verdad, que se ve aunque no pase nada
      const m = new T.MeshStandardMaterial({ color: fijo.color, emissive: fijo.color, emissiveIntensity: fijo.luz || 0.12, roughness: 0.45, envMap: casa.env, envMapIntensity: 0.35, transparent: true, opacity: 0 }), q = new T.Mesh(tubo(L, radio * 0.86, 8), m), x = new T.Mesh(q.geometry, new T.MeshBasicMaterial({ color: fijo.color, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); q.renderOrder = 4; x.renderOrder = 4; q.visible = x.visible = false; casa.escena.add(q, x); casa.fijos.push({ q, x, vistas: fijo.vistas, v: 0, meta: 0 });
    }
    this.g.visible = false; casa.escena.add(this.g); casa.flujos.push(this);
  }
  pon(on, color) { this.meta = on ? 1 : 0; if (on && this.k < 0.02) this.hasta = 0; if (color) this.u.uC.value.set(color); return this; }
  paso(dt) {
    this.k += (this.meta - this.k) * Math.min(1, dt * (this.meta ? 6 : 5)); if (this.meta) this.hasta += dt * Math.max(5, this.largo / 1.1); this.u.uHasta.value = this.hasta >= this.largo ? 999 : this.hasta;
    this.u.uT.value += dt * this.vel; this.u.uK.value = this.k; this.g.visible = this.k > 0.01; return this.meta > 0 || this.k > 0.01;
  }
  get llego() { return this.meta > 0 && this.hasta >= this.largo; }
}

/* ---------- El aire del split ---------- */
const A_VERT = `attribute vec3 semilla; uniform float uT, uFrio, uK; varying vec2 vU; varying float vA; varying float vX;
vec3 sitio(float t) { float x = mix(1.12, 2.08, semilla.x), z = semilla.y, ab = (semilla.x - .5) * 2.;
 vec3 f = vec3(x + ab * t * 1.05 + t * t * 1.15, 2.42 - 2.02 * smoothstep(.02, .95, t) * (.72 + .28 * z), 5.32 - t * (2.5 + z * 1.1));
 vec3 c = vec3(x + ab * t * 1.2 + t * t * .9, 2.42 - 2.1 * sin(min(t, .62) / .62 * 1.5708) * (1. - .0) + max(0., t - .55) * 3.2 * (.5 + .5 * z), 5.32 - sin(min(1., t * 1.15) * 1.7) * (2.2 + z * .9));
 vec3 p = mix(c, f, uFrio); p.z += 0.; p.x += sin(t * 7. + uT * 1.1 + semilla.z * 6.3) * .05 * t; p.y += cos(t * 6. + uT * .8 + semilla.z * 9.) * .05 * t; return vec3(p.x, p.y, -p.z); }
void main() { float t = uv.x; vec3 a = sitio(t), b = sitio(t + .02); vec4 m = modelViewMatrix * vec4(a, 1.), n = modelViewMatrix * vec4(b, 1.); vec2 d = normalize(n.xy - m.xy + 1e-5); m.xy += vec2(-d.y, d.x) * (uv.y - .5) * (.035 + .16 * t); vU = uv; vX = semilla.z; vA = smoothstep(0., .08, t) * (1. - smoothstep(.55, 1., t)) * uK; gl_Position = projectionMatrix * m; }`;
const A_FRAG = `uniform vec3 uC; uniform float uT; varying vec2 vU; varying float vA, vX; void main() { float b = 1. - abs(vU.y - .5) * 2.; float f = fract(vU.x * 1.15 - uT * .42 + vX * 7.); float p = smoothstep(0., .55, f) * (1. - smoothstep(.6, 1., f)); gl_FragColor = vec4(uC * vA * b * b * (.05 + p * .34), 0.); }`;
function aire(escena) {
  const n = 44, k = 36, g = new T.InstancedBufferGeometry(), pos = [], uv = [], idx = [], se = [];
  for (let i = 0; i <= k; i++) for (const y of [0, 1]) { pos.push(0, 0, 0); uv.push(i / k, y); } for (let i = 0; i < k; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  for (let i = 0; i < n; i++) se.push((i + 0.5) / n, (i * 0.618) % 1, (i * 0.377) % 1);
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute("semilla", new T.InstancedBufferAttribute(new Float32Array(se), 3)); g.setIndex(idx);
  const m = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uFrio: { value: 1 }, uK: { value: 0 }, uC: { value: new T.Color(0x7fc4ff) } }, vertexShader: A_VERT, fragmentShader: A_FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, premultipliedAlpha: true, side: T.DoubleSide, toneMapped: false });
  const q = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 8; q.visible = false; escena.add(q); return q;
}

/* ---------- Por dónde van las cosas ---------- */
const PEND = 21 * Math.PI / 180, tej = (x, s, h = 0) => [x, -0.55 + s * Math.cos(PEND) - h * Math.sin(PEND), 5.97 + s * Math.sin(PEND) + h * Math.cos(PEND)];
const SUBE = [[-2.24, 1.8, 2.0], [-2.24, 1.8, 2.72]];
const RUTAS = {
  recibidor: [[...SUBE, [-1.0, 1.8, 2.72], [-1.0, 2.2, 2.72], [-1.0, 2.2, 2.62]]],
  cocina: [[...SUBE, [-2.5, 1.8, 2.72], [-2.5, 2.15, 2.72], [-4.6, 2.15, 2.72], [-4.6, 2.15, 2.0]], { pts: [[-3.4, 2.15, 2.72], [-3.4, 2.15, 2.0]], desde: 2.2 }, { pts: [[-4.0, 2.15, 2.72], [-4.0, 2.15, 2.0]], desde: 2.8 }],
  salon: [[...SUBE, [0.5, 1.8, 2.72], [0.75, 2.7, 2.86], [4.7, 2.7, 2.88], [4.7, 2.7, 2.36]], { pts: [[3.1, 2.7, 2.88], [3.1, 2.7, 2.36]], desde: 6.9 }, { pts: [[3.9, 2.7, 2.88], [3.9, 2.7, 2.36]], desde: 7.7 }],
  dormitorio: [[...SUBE, [-1.95, 1.8, 2.9], [-1.95, 1.8, 3.5], [-1.95, 4.3, 3.5], [-5.12, 4.3, 3.5], [-5.12, 4.15, 3.62]], { pts: [[-2.82, 4.3, 3.5], [-2.82, 4.15, 3.62]], desde: 5 }],
  bano: [[...SUBE, [-1.55, 1.8, 2.9], [-1.55, 1.8, 4.9], [-1.55, 4.3, 4.9], [-0.24, 4.3, 4.9], [-0.24, 4.28, 4.8]], { pts: [[-1.36, 4.3, 4.9], [-1.36, 4.28, 4.8]], desde: 5.6 }],
  fuera: [[...SUBE, [-2.24, 0.16, 2.72], [-2.02, 0.12, 2.6], [-2.02, 0.05, 2.08]], { pts: [[-2.24, 0.3, 2.72], [0.98, 0.35, 2.72], [0.98, 1.4, 2.72], [0.98, 1.32, 2.2]], desde: 2.3 }, { pts: [[0.98, 1.4, 2.72], [6.52, 1.4, 2.78], [6.52, 1.32, 2.2]], desde: 6.6 }],
};
const RED = [[-3.3, -10.5, 0.03], [-3.3, -1.4, 0.03], [-2.34, -0.4, 0.03], [-2.34, 1.8, 0.14], [-2.24, 1.8, 0.14], [-2.24, 1.8, 1.48]];
const PV = [tej(-5.2, 1.3, 0.1), tej(0.1, 1.3, 0.06), tej(0.1, 0.1, 0.06), [0.1, -0.68, 5.9], [0.1, -0.60, 5.55], [0.1, -0.13, 5.2], [0.1, -0.13, 2.08]];
const A_CASA = [[-0.28, -0.12, 1.86], [-0.42, -0.12, 1.86], [-0.42, 0.34, 1.95], [-0.42, 0.34, 2.72], [-2.24, 0.34, 2.72], [-2.24, 1.8, 2.72], [-2.24, 1.8, 2.02]];
const FRIA0 = [[-2.62, -9, 0.03], [-2.62, 0.72, 0.03], [-2.62, 0.72, 1.3], [-2.5, 0.9, 1.3], [-2.5, 4.3, 1.3]], L0 = 16.2;
const AGUA = {
  entrada: [FRIA0], termo: [{ pts: [[-2.5, 4.3, 1.3], [-2.82, 4.28, 1.3], [-2.82, 4.13, 1.34], [-2.82, 4.13, 1.47]], desde: 0 }],
  cocinaF: [[[-2.5, 4.3, 1.3], [-2.5, 4.3, 0.72], [-4.47, 4.3, 0.72], [-4.47, 4.24, 0.98], [-4.40, 4.2, 1.05], [-4.4, 4.2, 1.32], [-4.4, 4.13, 1.38], [-4.4, 4.02, 1.36], [-4.4, 3.98, 1.28]]],
  cocinaC: [[[-2.66, 4.13, 1.47], [-2.66, 4.13, 1.20], [-2.66, 4.32, 1.12], [-4.33, 4.32, 0.86], [-4.33, 4.24, 0.98], [-4.40, 4.2, 1.05], [-4.4, 4.2, 1.32], [-4.4, 4.13, 1.38], [-4.4, 4.02, 1.36], [-4.4, 3.98, 1.28]]],
  banoF: [[[-2.5, 4.3, 1.3], [-2.38, 4.34, 1.6], [-2.38, 4.34, 2.98], [-0.87, 4.34, 2.98], [-0.87, 4.34, 4.1], [-0.8, 4.3, 4.17], [-0.8, 4.13, 4.14]]],
  banoC: [[[-2.66, 4.13, 1.47], [-2.66, 4.13, 1.30], [-2.52, 4.32, 1.30], [-2.52, 4.32, 3.10], [-0.73, 4.34, 3.10], [-0.73, 4.34, 4.1], [-0.8, 4.3, 4.17], [-0.8, 4.13, 4.14]]],
};
const COBRE = (d) => [[7.12, 3.92 + d, 1.62], [7.03, 3.95 + d, 1.72], [7.03, 3.95 + d, 2.84 + d], [6.66, 3.95 + d, 2.84 + d], [6.66, 5.54, 2.84 + d], [2.2, 5.54, 2.84 + d], [2.12 + d, 5.52, 2.58]];

/* ---------- Un día de sol, hora a hora ---------- */
const DIA = (() => { // de 6:00 a 6:00 del día siguiente; un ejemplo, sin medidas reales
  const o = []; let b = 0; const campana = (h, c, a) => Math.exp(-(((h - c) / a) ** 2));
  for (let i = 0; i <= 288; i++) {
    const h = 6 + i / 12, sol = Math.max(0, Math.sin(Math.PI * (h - 7) / 13)) ** 1.3 * (h < 20 ? 3.2 : 0), casa = 0.42 + 0.9 * campana(h, 8, 0.9) + 1.3 * campana(h, 14.2, 1.1) + 2.0 * campana(h, 21.6, 1.7) + 0.25 * campana(h, 24, 3);
    let x = sol - casa, aBat = 0, deBat = 0, red = 0, sobra = 0; if (x > 0) { aBat = Math.min(x, (9.2 - b) * 12); sobra = x - aBat; } else { deBat = Math.min(-x, b * 12); red = -x - deBat; }
    b += (aBat - deBat) / 12; o.push({ h, sol, casa, aBat, deBat, red, sobra, nivel: b / 9.2 });
  } return o;
})();
export const momento = (h) => DIA[Math.max(0, Math.min(288, Math.round((h - 6) * 12)))];

/* ---------- Vistas: hacia dónde mira la cámara y qué paredes se quitan ---------- */
const VISTAS = {
  casa: { hacia: [0.5, 1.2, 3.5], az: 31, el: 9, w: 20.5, h: 9.6, wm: 16.6, libre: 1 },
  placas: { hacia: [-2.5, 1.0, 4.15], az: 6, el: 17, w: 10.6, h: 8.6, libre: 0.6 },
  luz: { hacia: [0.4, 2.0, 2.75], az: 13, el: 13, w: 15.4, h: 7.8, libre: 0.5, quita: { fach_a: 0.05, vidrio_a: 0, fach_b: 0.05, vidrio_b: 0, porche: 0.06, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  cuadro: { hacia: [-2.18, 1.83, 1.75], az: 45, el: 7, w: 0.72, h: 0.62, libre: 0.25, quita: { fach_a: 0, vidrio_a: 0, fach_b: 0, vidrio_b: 0, porche: 0, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  agua: { hacia: [-2.75, 2.0, 2.85], az: 1, el: 11, w: 8.8, h: 7.8, libre: 0.45, quita: { fach_a: 0.05, vidrio_a: 0, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  llave: { hacia: [-2.62, 0.7, 0.72], az: -38, el: 12, w: 1.7, h: 1.4, libre: 0.25, quita: { fach_a: 0, vidrio_a: 0, h_resto: 0, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  grifo: { hacia: [-4.15, 3.7, 1.0], az: 14, el: 19, w: 2.9, h: 2.5, libre: 0.3, quita: { fach_a: 0, vidrio_a: 0, h_resto: 0, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  termo: { hacia: [-3.0, 4.1, 1.6], az: -24, el: 7, w: 2.7, h: 2.4, libre: 0.3, quita: { fach_a: 0, vidrio_a: 0, h_resto: 0, h_olivo1: 0, olivo1: 0, inversor: 0, bateria: 0 } },
  clima: { hacia: [4.1, 3.3, 1.75], az: 36, el: 15, w: 9.2, h: 5.6, libre: 0.45, quita: { fach_b: 0.05, vidrio_b: 0, lat_b: 0.10, vidrio_l: 0, porche: 0.05, azotea: 0.05, h_olivo2: 0 } },
};
export const ANCLAS = { placas: tej(-3.4, 2.1, 0.2), luz: [-1.28, 0.1, 2.35], agua: [-4.1, 0, 1.85], clima: [7.35, 3.4, 1.8] };

export class Casa {
  static async crear(lienzo, { base, peque, lento }) {
    const c = new Casa(); const t = peque ? "m/" : "g/";
    const [d, tH, ...luz] = await Promise.all([leerCasa(base + "casa.bin"), textura(base + "hojas.webp"), ...[...LAMPARAS, "cielo"].map((n) => textura(base + t + n + ".webp", (x) => { x.generateMipmaps = false; x.minFilter = T.LinearFilter; }))]);
    c.montar(lienzo, d, { tH, luz }, peque); c.lento = lento; return c;
  }

  montar(lienzo, { piezas, escala }, tex, peque) {
    const r = this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: "high-performance" }); r.setClearColor(0x000000, 1); r.toneMapping = T.AgXToneMapping; r.toneMappingExposure = 1.25; r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.escena = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 0.3, 90); this.flujos = []; this.fijos = []; this.escala = escala; this.dprMax = Math.min(window.devicePixelRatio || 1, peque ? 2 : 2); this.dpr = this.dprMax;
    this.sol = new T.DirectionalLight(0xffffff, 3); const s = this.sol.shadow; s.mapSize.set(peque ? 1536 : 2048, peque ? 1536 : 2048); Object.assign(s.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 60 }); s.bias = -0.0004; s.normalBias = 0.035; s.radius = 2.2; this.escena.add(this.sol, this.sol.target); this.sol.target.position.copy(V3(1.2, 0.5, 2));
    this.entorno(); tex.tA = this.juntar(tex.luz.slice(0, 4), peque); tex.tB = this.juntar(tex.luz.slice(4), peque);
    this.U = { env: this.env, u: { tA: { value: tex.tA }, tB: { value: tex.tB }, tH: { value: tex.tH }, tR: { value: ruido() }, uLamp: { value: LAMPARAS.map(() => new T.Vector3()) }, uCielo: { value: new T.Vector3() }, uEsp: { value: 1 }, uT: { value: 0 }, uSuelo: { value: 1 }, uVerde: { value: 2.2 }, uFoco: { value: new T.Vector4() } } }; this.foco = { v: 0, meta: 0 };
    this.m = {}; this.alfa = {};
    const vidrio = () => new T.MeshStandardMaterial({ color: 0x05080a, roughness: 0.03, metalness: 0, envMap: this.env, transparent: true, opacity: 0.16, depthWrite: false });
    for (const [n, g] of Object.entries(piezas)) {
      if (n === "placa") continue; const hoja = n.startsWith("h_"), vid = n.startsWith("vidrio"), m = new T.Mesh(g, vid ? vidrio() : material(this.U, { hoja }));
      if (n === "agua") { m.material.transparent = true; m.material.depthWrite = false; } m.castShadow = !vid && n !== "agua"; m.receiveShadow = !vid; m.renderOrder = vid ? 5 : n === "agua" ? 4 : 0; m.matrixAutoUpdate = false; this.escena.add(m); this.m[n] = m; this.alfa[n] = { v: 1, meta: 1 };
      if (hoja) { m.material.alphaTest = 0.45; m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex.tH, alphaTest: 0.45, side: T.DoubleSide }); }
    }
    // las diez placas, cada una por su cuenta
    const p = this.placas = new T.InstancedMesh(piezas.placa, material(this.U), 10); p.castShadow = p.receiveShadow = true; p.frustumCulled = false; this.escena.add(p); this.subida = new Float32Array(10); this.soporte = [0, 0]; this.ponPlacas();
    // el tubo de las placas al inversor
    const gt = tubo([{ P: camino(PV.slice(1), 0.1) }], 0.022, 8), mt = new T.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.2, envMap: this.env, envMapIntensity: 0.5 }); this.conducto = new T.Mesh(gt, mt); this.conducto.castShadow = true; this.escena.add(this.conducto);
    const oro = 0xffb648, azul = 0x3f9dff, rojo = 0xff5a3c;
    this.f = { pv: new Flujo(this, [PV], oro, { radio: 0.024 }), aCasa: new Flujo(this, [A_CASA], oro, { radio: 0.02 }), aBat: new Flujo(this, [[[-0.07, -0.22, 1.62], [-0.07, -0.22, 0.75]]], oro, { radio: 0.02, paso: 0.5, vel: 0.7 }), deBat: new Flujo(this, [[[-0.07, -0.22, 0.75], [-0.07, -0.22, 1.7]]], 0x67e08f, { radio: 0.02, paso: 0.5, vel: 0.7 }), red: new Flujo(this, [RED], 0xcfe0ff, { radio: 0.022 }), aRed: new Flujo(this, [RED.slice().reverse()], oro, { radio: 0.022 }), luz: {}, agua: {}, gasA: new Flujo(this, [COBRE(0)], azul, { radio: 0.02, vel: 1.1 }), gasB: new Flujo(this, [COBRE(0.09).reverse()], rojo, { radio: 0.026, vel: 1.1 }) };
    for (const k of LAMPARAS) this.f.luz[k] = new Flujo(this, RUTAS[k], oro, { radio: 0.024, cuerpo: 0.5, halo: 4, fijo: { color: 0x6b6a66, luz: 0.10, vistas: "luz cuadro" } });
    for (const k in AGUA) this.f.agua[k] = new Flujo(this, AGUA[k], /C$/.test(k) ? rojo : azul, { radio: 0.026, vel: 1.2, paso: 0.9, cuerpo: 0.85, halo: 3.4, fijo: { color: /C$/.test(k) ? 0xc23b26 : 0x2468c8, luz: 0.28, vistas: "agua llave grifo termo" } });
    // chorros de los grifos, fuga y charco
    const ch = (pts, r, c = 0xbfe2ff) => new Flujo(this, [pts], c, { radio: r, vel: 1.4, paso: 0.16, cuerpo: 0.75, halo: 2 });
    this.f.chorroCocina = ch([[-4.4, 3.98, 1.27], [-4.4, 3.98, 1.03]], 0.016); this.f.chorroBano = ch([[-0.8, 4.13, 4.13], [-0.8, 4.13, 3.99]], 0.013);
    this.f.fuga = new Flujo(this, [[[-3.86, 4.3, 0.72], [-3.80, 3.74, 0.80], [-3.76, 3.40, 0.55], [-3.74, 3.22, 0.12]], [[-3.86, 4.3, 0.72], [-3.95, 3.76, 0.86], [-4.05, 3.46, 0.6], [-4.10, 3.30, 0.12]], [[-3.86, 4.3, 0.72], [-3.70, 3.75, 0.72], [-3.55, 3.52, 0.4], [-3.50, 3.44, 0.12]]], 0xbfe2ff, { radio: 0.014, vel: 2.2, paso: 0.3, cuerpo: 0.5, halo: 2 });
    this.charco = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshStandardMaterial({ color: 0x0b1a26, roughness: 0.04, metalness: 0.1, envMap: this.env, transparent: true, opacity: 0.75, envMapIntensity: 1.6, depthWrite: false })); this.charco.rotation.x = -Math.PI / 2; this.charco.position.copy(V3(-3.8, 3.28, 0.119)); this.charco.scale.setScalar(0.001); this.charco.renderOrder = 3; this.escena.add(this.charco); this.mojado = 0; this.fugaAgua = false;
    this.f.chispa = new Flujo(this, [[[-2.24, 1.8, 2.0], [-2.24, 1.8, 2.72], [-2.45, 1.8, 2.72], [-2.45, 4.32, 2.72], [-5.55, 4.32, 2.72], [-5.55, 2.35, 2.5], [-5.02, 2.2, 1.5]], { pts: [[-5.02, 2.2, 1.5], [-4.96, 2.2, 0.9], [-4.94, 2.2, 0.13]], desde: 11.3 }], 0xff4a2e, { radio: 0.02, vel: 3.2, paso: 0.7 });
    this.aire = aire(this.escena); this.frio = 1; this.color = { salon: null };
    // mandos
    this.lamp = Object.fromEntries(LAMPARAS.map((k) => [k, { v: 0, meta: 1 }])); this.corte = { v: 1, meta: 1 }; this.hora = 20.5; this.horaV = 20.5; this.dif = { v: 0, meta: 0 }; this.llave = { v: 0, meta: 0 }; this.puerta = { v: 0, meta: 0 }; this.clima = { v: 0, meta: 0, frio: true };
    this.c = { az: 31, el: 11, d: 30, x: 0, y: 0, z: 0, ox: 0, oy: 0 }; this.v = { az: 0, el: 0, d: 0, x: 0, y: 0, z: 0, ox: 0, oy: 0 }; this.giro = { az: 0, el: 0 }; this.hueco = { izq: 0, abajo: 0, arriba: 0 }; this.vista = "casa"; this.t = 0; this.obra = null; this.medir(); this.ir("casa", true); this.sombras = 2;
  }

  juntar(luces, peque) { // cada lámpara llega en su imagen gris; aquí se juntan de cuatro en cuatro en una sola textura
    const n = peque ? 1024 : 2048, d = new T.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: 4 }), u = {}, nada = new T.DataTexture(new Uint8Array(4), 1, 1); nada.needsUpdate = true; for (let i = 0; i < 4; i++) u["t" + i] = { value: luces[i] || nada };
    const m = new T.ShaderMaterial({ uniforms: u, toneMapped: false, depthTest: false, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "uniform sampler2D t0, t1, t2, t3; varying vec2 u; void main(){ gl_FragColor = vec4(texture2D(t0, u).r, texture2D(t1, u).r, texture2D(t2, u).r, texture2D(t3, u).r); }" });
    const e = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; e.add(q); m.blending = T.NoBlending; this.r.setRenderTarget(d); this.r.render(e, this.cam); this.r.setRenderTarget(null); luces.forEach((t) => t.dispose()); m.dispose(); return d.texture;
  }

  entorno() { // un cielo de estudio pequeño, solo para los reflejos
    const e = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.62,.58,.55), vec3(.30,.44,.78), smoothstep(0., .75, h)); c = mix(c, vec3(.05,.045,.04), smoothstep(.02, -.12, h)); c += vec3(1.,.9,.78) * 5. * smoothstep(.955, .99, dot(p, normalize(vec3(-.55,.5,.66)))); c += vec3(.8,.9,1.) * 1.6 * smoothstep(.1, .0, abs(h - .42)) * smoothstep(.25,.5,p.x) * smoothstep(.95,.7,p.x); gl_FragColor = vec4(c, 1.); }" });
    e.add(new T.Mesh(g, m)); const pm = new T.PMREMGenerator(this.r); this.env = pm.fromScene(e, 0.02).texture; pm.dispose();
  }

  medir() { const e = this.r.domElement, w = e.clientWidth || 1, h = e.clientHeight || 1; this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; if (this.c) this.ir(this.vista, false); this.sucio = true; }

  ir(vista, ya) {
    const v = VISTAS[vista]; this.vista = vista; const w = Math.max(120, this.w - this.hueco.izq), h = Math.max(120, this.h - this.hueco.abajo - this.hueco.arriba), tg = 2 * Math.tan(this.cam.fov * Math.PI / 360);
    const d = Math.max(v.h / tg * (this.h / h), (this.w < this.h * 0.8 && v.wm ? v.wm : v.w) / tg / (w / this.h)), p = V3(...v.hacia); this.g = { az: v.az, el: v.el, d, x: p.x, y: p.y, z: p.z, ox: -this.hueco.izq / 2, oy: (this.hueco.abajo - this.hueco.arriba) / 2 }; this.libre = v.libre;
    if (!this._antes || this._antes !== vista) { this.giro.az = this.giro.el = 0; this._antes = vista; }
    for (const n in this.alfa) this.alfa[n].meta = v.quita && n in v.quita ? v.quita[n] : 1; if (ya) { Object.assign(this.c, this.g); for (const n in this.alfa) this.alfa[n].v = this.alfa[n].meta; } this.sucio = true;
  }

  girar(dx, dy) { const l = this.libre; this.giro.az = Math.max(-78 * l, Math.min(58 * l, this.giro.az - dx * 0.28)); this.giro.el = Math.max(-9 * l, Math.min(34 * l, this.giro.el + dy * 0.18)); this.tocado = true; this.sucio = true; }

  ponPlacas() {
    const M = new T.Matrix4(), q = new T.Quaternion(), ej = new T.Vector3(1, 0, 0), p = new T.Vector3(), uno = new T.Vector3(1, 1, 1), nor = new T.Vector3(0, Math.cos(PEND), Math.sin(PEND)), c0 = V3(...tej(-5.07, 1.28, 0.15));
    for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) { const n = f * 5 + i, k = this.subida[n], a = V3(...tej(0, f * 1.745)).sub(V3(...tej(0, 0))); a.x += i * 1.12; const s = Math.max(0.0001, k < 0.985 ? 1 : (1 - k) / 0.015); q.setFromAxisAngle(ej, k * -0.5); const cc = c0.clone(); p.copy(cc).applyQuaternion(q).negate().add(cc).add(a).addScaledVector(nor, k * 2.6); if (k > 0.985) p.y += 0; uno.setScalar(s); M.compose(p, q, uno); this.placas.setMatrixAt(n, M); }
    this.placas.instanceMatrix.needsUpdate = true; for (const f of [0, 1]) { const m = this.m["sop_" + f]; if (m) { const k = this.soporte[f]; m.matrix.makeTranslation(0, k * 1.6 * Math.cos(PEND), k * 1.6 * Math.sin(PEND)); m.visible = k < 0.99; } }
  }

  instalar(alAcabar) { this.obra = { t: this.lento ? 99 : 0, fin: alAcabar }; for (const k of ["pv", "aCasa", "aBat", "deBat", "red", "aRed"]) this.f[k].pon(false); }
  pasoObra(dt) {
    const o = this.obra; if (!o) return false; o.t += dt; const t = o.t, sal = (a, b) => 1 - (1 - Math.min(1, Math.max(0, (t - a) / (b - a)))) ** 3, sube = suave(0, 0.75, t);
    for (let i = 0; i < 10; i++) this.subida[i] = t < 1.5 ? sube : 1 - sal(1.75 + i * 0.17, 2.45 + i * 0.17); for (const f of [0, 1]) this.soporte[f] = t < 1.0 ? suave(0.15, 0.9, t) : 1 - sal(1.05 + f * 0.22, 1.7 + f * 0.22); this.ponPlacas();
    const cab = t < 1.5 ? 1 - suave(0, 0.5, t) : sal(3.9, 4.9) ; const g = this.conducto.geometry; g.setDrawRange(0, Math.floor(g.index.count / 48 * cab) * 48);
    for (const [n, a] of [["inversor", 4.5], ["bateria", 4.8]]) { const k = t < 1.5 ? suave(0, 0.7, t) : 1 - sal(a, a + 0.8), m = this.m[n]; m.matrix.makeTranslation(0, 0, k * 1.5); this.alfa[n].v = this.alfa[n].meta = 1 - suave(0.35, 0.95, k); }
    this.sombras = 1; if (t > 5.8) { this.obra = null; for (const n of ["inversor", "bateria"]) { this.alfa[n].v = this.alfa[n].meta = 1; this.m[n].matrix.identity(); } g.setDrawRange(0, Infinity); this.subida.fill(0); this.soporte = [0, 0]; this.ponPlacas(); o.fin && o.fin(); } return true;
  }

  luzDelDia() {
    const h = this.horaV, H = (h - 13.5) * 15 * Math.PI / 180, fi = 0.709, de = 0.21, x = -Math.cos(de) * Math.sin(H), y = Math.sin(fi) * Math.sin(de) + Math.cos(fi) * Math.cos(de) * Math.cos(H), z = Math.sin(fi) * Math.cos(de) * Math.cos(H) - Math.cos(fi) * Math.sin(de);
    const dia = suave(-0.02, 0.22, y), oro = 1 - suave(0.05, 0.5, y), noche = 1 - suave(-0.16, 0.06, y), D = new T.Vector3(x, Math.max(y, 0.05), z).normalize(), L = new T.Vector3(-0.46, 0.66, 0.62).normalize();
    const esSol = y > -0.02; this.sol.position.copy(this.sol.target.position).addScaledVector(esSol ? D : L, 28); if (esSol) this.sol.color.setRGB(1, mezcla(0.93, 0.62, oro), mezcla(0.84, 0.30, oro)); else this.sol.color.setRGB(0.52, 0.68, 1); this.sol.intensity = esSol ? 3.3 * suave(-0.02, 0.16, y) : 0.55 * noche;
    const c = this.U.u.uCielo.value; c.set(mezcla(0.40, 0.62, oro), mezcla(0.52, 0.52, oro), mezcla(0.74, 0.60, oro)).multiplyScalar(0.62 * dia + 0.08); c.lerp(new T.Vector3(0.045, 0.07, 0.15), noche); this.U.u.uEsp.value = mezcla(0.95 * dia + 0.25, 0.16, noche); this.dia = dia; this.noche = noche;
    for (const n of ["vidrio_a", "vidrio_b", "vidrio_l"]) this.m[n].material.envMapIntensity = mezcla(1.2 * dia + 0.4, 0.35, noche); this.conducto.material.envMapIntensity = mezcla(0.6, 0.1, noche);
  }

  cuadro(dt) { // un fotograma; devuelve si hay que seguir pintando
    this.t += dt; let vivo = false; const c = this.c, v = this.v, g = this.g, rap = this.lento ? 60 : this.vista === "casa" ? 4.4 : 4.0;
    const vaiven = this.lento || this.tocado || this.vista !== "casa" ? 0 : Math.sin(this.t * 0.22) * 5;
    for (const k in g) { const m = g[k] + (k === "az" ? this.giro.az + vaiven : k === "el" ? this.giro.el : 0), w = rap, x = c[k] - m, e = Math.exp(-w * dt), j = (v[k] + w * x) * dt; v[k] = (v[k] - w * j) * e; c[k] = m + (x + j) * e; if (Math.abs(v[k]) > 0.002) vivo = true; }
    const a = c.az * Math.PI / 180, b = c.el * Math.PI / 180; this.cam.position.set(c.x + Math.sin(a) * Math.cos(b) * c.d, Math.max(0.25, c.y + Math.sin(b) * c.d), c.z + Math.cos(a) * Math.cos(b) * c.d); this.cam.lookAt(c.x, c.y, c.z); this.cam.near = Math.max(0.05, c.d * 0.04); this.cam.far = c.d + 40; this.cam.setViewOffset(this.w, this.h, c.ox, c.oy, this.w, this.h);
    const ha = (o, r = 5) => { const d = o.meta - o.v; if (Math.abs(d) > 0.002) { o.v += d * Math.min(1, dt * (this.lento ? 60 : r)); return true; } o.v = o.meta; return false; };
    for (const n in this.alfa) { const al = this.alfa[n], m = this.m[n]; if (ha(al, 4)) vivo = true; const vid = n.startsWith("vidrio"), x = al.v; m.visible = x > 0.012 && !(n.startsWith("sop_") && this.soporte[+n[4]] >= 0.99); if (vid) m.material.opacity = 0.16 * x; else if (n !== "agua") { m.material.userData.uAlfa.value = x; const tr = x < 0.995; if (m.material.transparent !== tr) { m.material.transparent = tr; m.material.needsUpdate = true; m.renderOrder = tr ? 2 : 0; m.material.depthWrite = !tr; this.sombras = 1; } } }
    if (Math.abs(this.hora - this.horaV) > 0.002) { this.horaV += (this.hora - this.horaV) * Math.min(1, dt * (this.lento ? 60 : 3.2)); this.sombras = 1; vivo = true; } this.luzDelDia();
    ha(this.corte, 26) && (vivo = true); const lam = this.U.u.uLamp.value; LAMPARAS.forEach((k, i) => { const l = this.lamp[k]; if (ha(l, 7)) vivo = true; const e = this.escala[i] * l.v * this.corte.v * mezcla(0.34, 1, 1 - this.dia) * [1.5, 1.7, 1.5, 2.1, 2.0, 1.15][i]; const cl = k === "salon" ? this.clima.v : 0, f = this.clima.frio; lam[i].set(mezcla(1, f ? 0.42 : 1.15, cl * 0.62), mezcla(0.60, f ? 0.72 : 0.46, cl * 0.62), mezcla(0.29, f ? 1.15 : 0.16, cl * 0.62)).multiplyScalar(e); });
    this.foco.meta = this.vista === "cuadro" ? 1 : this.vista === "llave" ? 0.8 : 0; if (ha(this.foco, 4)) vivo = true; const fp = this.vista === "llave" ? V3(-2.9, -0.6, 1.5) : V3(-1.62, 1.42, 2.12); this.U.u.uFoco.value.set(fp.x, fp.y, fp.z, this.foco.v * (this.vista === "llave" ? 1.1 : 0.62));
    this.U.u.uVerde.value = 2.2 * this.corte.v; if (ha(this.dif, 22)) vivo = true; if (ha(this.llave, 5)) vivo = true; if (ha(this.puerta, 4)) vivo = true; if (ha(this.clima, 2)) vivo = true;
    const gira = (n, p, eje, ang) => { const m = this.m[n]; m.matrix.makeTranslation(p.x, p.y, p.z).multiply(new T.Matrix4().makeRotationAxis(eje, ang)).multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); };
    gira("palanca", V3(-2.198, 1.6, 1.76), new T.Vector3(0, 0, 1), -this.dif.v * 0.35); if (this.dif.v > 0) this.m.palanca.matrix.elements[13] -= this.dif.v * 0.024; gira("palanca_agua", V3(-2.62, 0.61, 0.59), new T.Vector3(0, 0, 1), -this.llave.v * Math.PI / 2); gira("cuadro_puerta", V3(-2.183, 2.1, 1.75), new T.Vector3(0, 1, 0), this.puerta.v * 1.95); this.m.aspa.matrix.identity(); if (this.clima.v > 0.02) { this.aspa = (this.aspa || 0) + dt * 9 * this.clima.v; gira("aspa", V3(7.36, 3.34, 1.47), new T.Vector3(1, 0, 0), this.aspa); vivo = true; }
    for (const f of this.fijos) { f.meta = f.vistas.includes(this.vista) ? 1 : 0; if (ha(f, 5)) vivo = true; f.q.visible = f.x.visible = f.v > 0.01; f.q.material.opacity = f.v; f.x.material.opacity = f.v * 0.16; }
    if (this.pasoObra(dt)) vivo = true; for (const f of this.flujos) if (f.paso(dt)) vivo = true;
    this.conducto.visible = this.alfa.inversor.v > 0.3 || !!this.obra; this.aire.visible = this.clima.v > 0.01; const ai = this.aire.material.uniforms; ai.uK.value = this.clima.v; ai.uT.value = this.t; this.frio += ((this.clima.frio ? 1 : 0) - this.frio) * Math.min(1, dt * 2.5); ai.uFrio.value = this.frio; ai.uC.value.setRGB(mezcla(1, 0.42, this.frio), mezcla(0.46, 0.76, this.frio), mezcla(0.18, 1, this.frio));
    const mo = this.fugaAgua && this.llave.meta < 0.5 ? 1 : 0; if (mo) this.mojado = Math.min(1, this.mojado + dt / 7); this.charco.visible = this.mojado > 0.01; this.charco.scale.set(0.15 + this.mojado * 1.0, 0.1 + this.mojado * 0.42, 1);
    this.U.u.uT.value = this.t; if (this.sombras) { this.r.shadowMap.needsUpdate = true; this.sombras--; } this.r.render(this.escena, this.cam); this.sucio = false; return vivo || vaiven !== 0;
  }

  punto(p) { const q = V3(...p).project(this.cam); return { x: (q.x + 1) / 2 * this.w, y: (1 - q.y) / 2 * this.h, d: q.z < 1 }; }
  secar() { this.mojado = 0; this.fugaAgua = false; this.f.fuga.pon(false); this.llave.meta = 0; }
  energia(h, casa = true) { const m = momento(h), f = this.f, u = 0.06; f.pv.pon(m.sol > u); f.aCasa.pon(casa && (m.sol > u || m.deBat > u)); f.aBat.pon(m.aBat > u); f.deBat.pon(m.deBat > u); f.red.pon(m.red > u); f.aRed.pon(m.sobra > u); f.pv.vel = 0.8 + m.sol * 0.35; return m; }
  liberar() { this.r.dispose(); this.r.forceContextLoss && this.r.forceContextLoss(); }
}
