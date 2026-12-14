// «Agua»: calentador de agua de pared, genérico y sin marca, para los fotogramas de la web de K&O.
// Carcasa blanca con un display pequeño y, abajo, las tomas de agua: tubos de cobre con llaves de paso
// (fría a la derecha, caliente a la izquierda). Con la «vista de rayos X» la carcasa se vuelve translúcida
// y se ve el serpentín de cobre: el agua entra fría (azul) y sale caliente (naranja suave).
// Se renderiza en Chrome headless; la web solo recibe los fotogramas WebP.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, ss, inOut, rad, rrect, slab, blanco, estudio } from './estudio.js';

// ---------- Medidas (metros). La pared es el plano z = 0; z va hacia la cámara ----------
const W = 0.32, H = 0.5, D = 0.16, R = 0.034;      // carcasa
const CR = 0.068, CZ = 0.08, CY0 = -0.03, CY1 = 0.16, VUELTAS = 6; // serpentín (hélice vertical)
const TR = 0.0075;                                  // radio del tubo de cobre (15 mm)
const PZ = CZ - 0.02;                               // tomas, a 6 cm de la pared
const VY = -H / 2 - 0.05;                           // llaves de paso
const YB = -1.2;                                    // los tubos siguen hacia abajo, fuera del encuadre

// ---------- Materiales ----------
const cobre = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#eaa47f'), metalness: 1, roughness: 0.28 });
const cromo = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#e4e6e8'), metalness: 1, roughness: 0.14 });
const negro = new THREE.MeshStandardMaterial({ color: new THREE.Color('#151618'), roughness: 0.7 });
const carcasaMat = blanco({ clearcoat: 0.5, clearcoatRoughness: 0.16, transparent: true });

// ---------- Recorrido del agua: sube por la derecha, da seis vueltas y baja por el centro hacia la izquierda ----------
const pts = [];
const add = (x, y, z) => pts.push(new THREE.Vector3(x, y, z));
for (const y of [YB, -0.8, -0.45, -0.2, CY0 - 0.05]) add(CR, y, PZ);
for (let k = 1; k < 8; k++) { const a = (k / 8) * Math.PI / 2; add(CR, CY0 - 0.02 + 0.02 * Math.sin(a), CZ - 0.02 * Math.cos(a)); } // codo
const NH = VUELTAS * 64;
let uH0 = 0, uH1 = 0; // índices de los puntos donde empieza y acaba la hélice
uH0 = pts.length;
for (let i = 0; i <= NH; i++) { const th = (i / NH) * VUELTAS * 2 * Math.PI; add(CR * Math.cos(th), CY0 + (CY1 - CY0) * (i / NH), CZ + CR * Math.sin(th)); }
uH1 = pts.length - 1;
{ // por encima de la última vuelta hasta el eje
  const b = new THREE.CubicBezierCurve3(new THREE.Vector3(CR, CY1, CZ), new THREE.Vector3(CR, CY1 + 0.03, CZ + 0.05), new THREE.Vector3(0, CY1 + 0.07, CZ), new THREE.Vector3(0, CY1 + 0.015, CZ));
  for (let k = 1; k <= 12; k++) pts.push(b.getPoint(k / 12));
}
for (const y of [CY1 - 0.04, 0.05, -0.01]) add(0, y, CZ);
{ // del eje a la salida de la izquierda
  const b = new THREE.CubicBezierCurve3(new THREE.Vector3(0, CY0 - 0.02, CZ), new THREE.Vector3(0, CY0 - 0.06, CZ), new THREE.Vector3(-CR, CY0 - 0.05, PZ), new THREE.Vector3(-CR, CY0 - 0.1, PZ));
  for (let k = 0; k <= 12; k++) pts.push(b.getPoint(k / 12));
}
for (const y of [-0.2, -0.45, -0.8, YB]) add(-CR, y, PZ);
const camino = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
// fracción de longitud (u del tubo) de un punto del recorrido
const largos = (() => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return L; })();
const uDe = (i) => largos[i] / largos[largos.length - 1];
const uIn = (() => { let i = 0; while (pts[i].y < -0.42) i++; return uDe(i); })(); // donde la entrada asoma en el encuadre
const U0 = uDe(uH0), U1 = uDe(uH1);
const SEG = Math.round(largos[largos.length - 1] / 0.0035);

// ---------- Modelo ----------
const model = new THREE.Group();

// Carcasa blanca (se vuelve translúcida con los rayos X) y su silueta luminosa para esa vista
const carcasaGeo = slab(rrect(W, H, R), D, 0.014, 6, 28);
const carcasa = new THREE.Mesh(carcasaGeo, carcasaMat); carcasa.renderOrder = 2; model.add(carcasa);
const fantasmaMat = new THREE.ShaderMaterial({
  uniforms: { uK: { value: 0 }, uColor: { value: new THREE.Color('#dbe7ff') } },
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uK; uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
    void main(){ vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float f = pow(1.0 - clamp(abs(dot(n, normalize(vV))), 0.0, 1.0), 2.2);
      gl_FragColor = vec4(uColor * uK * (0.02 + 0.55 * f), 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});
const fantasma = new THREE.Mesh(carcasaGeo, fantasmaMat); fantasma.renderOrder = 3; model.add(fantasma);

// Pantalla: cristal oscuro con «50°» en cálido
const digits = document.createElement('canvas'); digits.width = 640; digits.height = 260;
{
  const c = digits.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, 640, 260);
  c.fillStyle = '#ffb46b'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '500 170px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.fillText('50°', 334, 140);
}
const digitsTex = new THREE.CanvasTexture(digits); digitsTex.colorSpace = THREE.SRGBColorSpace; digitsTex.anisotropy = 8;
const glass = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#060607'), roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color('#ffffff'), emissiveMap: digitsTex, emissiveIntensity: 0 });
{
  const w = 0.084, h = 0.034, r = 0.006;
  const g = new THREE.ShapeGeometry(rrect(w, h, r), 12);
  const pos = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  const m = new THREE.Mesh(g, glass); m.position.set(0, -0.15, D + 0.0004); model.add(m);
}

// Tubo de cobre (todo el recorrido) y el brillo del agua que corre por dentro
const tubo = new THREE.Mesh(new THREE.TubeGeometry(camino, SEG, TR, 18, false), cobre); model.add(tubo);
const aguaMat = new THREE.ShaderMaterial({
  uniforms: {
    uFlow: { value: 0 }, uFront: { value: 0 }, uTau: { value: 0 }, uH0: { value: U0 }, uH1: { value: U1 },
    uCold: { value: new THREE.Color('#4f9dff') }, uHot: { value: new THREE.Color('#ff9a52') },
  },
  vertexShader: `varying float vU; varying vec3 vN; varying vec3 vV;
    void main(){ vU = uv.x; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uFlow, uFront, uTau, uH0, uH1; uniform vec3 uCold, uHot; varying float vU; varying vec3 vN; varying vec3 vV;
    void main(){
      float lleno = 1.0 - smoothstep(uFront - 0.03, uFront, vU);       // hasta dónde ha llegado el agua
      vec3 col = mix(uCold, uHot, smoothstep(uH0 + 0.02, uH1, vU));    // se calienta a lo largo del serpentín
      float pulso = 0.6 + 0.4 * sin(6.2832 * (vU * 120.0 - uTau));     // pulsos suaves que avanzan
      float centro = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 1.4);
      gl_FragColor = vec4(col * uFlow * lleno * pulso * (0.2 + 0.8 * centro), 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
const agua = new THREE.Mesh(new THREE.TubeGeometry(camino, SEG, TR * 1.1, 18, false), aguaMat); agua.renderOrder = 1; model.add(agua);

// Pasamuros oscuros donde los tubos entran en la carcasa
for (const x of [-CR, CR]) {
  const g = new THREE.Mesh(new THREE.TorusGeometry(TR * 1.35, 0.0022, 12, 40), negro);
  g.rotation.x = Math.PI / 2; g.position.set(x, -H / 2 - 0.0005, PZ); model.add(g);
}

// Llaves de paso: cuerpo cromado con tuercas y maneta (paralela al tubo = abierta); azul en la fría, roja en la caliente
for (const [x, color] of [[CR, '#2f5fae'], [-CR, '#b0402e']]) {
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.034, 40), cromo); cuerpo.position.set(x, VY, PZ); model.add(cuerpo);
  for (const dy of [-0.023, 0.023]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.0138, 0.0138, 0.009, 6), cromo); t.position.set(x, VY + dy, PZ); model.add(t);
  }
  const vastago = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.016, 24), cromo);
  vastago.rotation.x = Math.PI / 2; vastago.position.set(x, VY, PZ + 0.0125 + 0.006); model.add(vastago);
  const mango = new THREE.Mesh(new RoundedBoxGeometry(0.013, 0.05, 0.0045, 3, 0.002), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.2 }));
  mango.position.set(x, VY - 0.008, PZ + 0.0125 + 0.0145); model.add(mango);
}

// ---------- Escena y luces ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000');
scene.add(model);
const E = estudio(scene);
E.luz('rimR', '#dce7ff', 0.12, 0.9, [0.62, 0.05, 0.08], [0.16, 0.0, 0.08], 7);
E.luz('rimL', '#dce7ff', 0.12, 0.9, [-0.62, 0.05, 0.08], [-0.16, 0.0, 0.08], 5);
E.luz('rimTop', '#e4ecff', 0.7, 0.08, [0.0, 0.62, 0.17], [0.0, 0.25, 0.1], 4);
// Luz principal alta y cercana: degradado en la cara frontal, más claro arriba (como en Clima y Luz)
E.luz('key', '#ffffff', 1.0, 0.35, [-0.25, 0.75, 0.6], [0, 0.0, 0.08], 5.6);
E.luz('fill', '#f2f6ff', 1.6, 0.6, [0.5, -0.5, 1.4], [0, 0, 0.08], 0.45);

// ---------- Guion: estado para un progreso t de 0 a 1 ----------
function state(t, aspect) {
  const portrait = aspect < 1;
  // El titular llega al 38 % del fotograma en un portátil de 1280 × 800 (al 33 % en un móvil pequeño, en tres líneas):
  // la carcasa empieza siempre por debajo. De frente, carcasa y llaves centradas; los tubos siguen fuera del encuadre.
  const C0 = portrait ? { tg: [0.08, 0.2, 0.13], az: 44, el: 12, fw: 0.42 } : { tg: [0.1, 0.27, 0.13], az: 44, el: 12, fw: 0.62 };
  const C1 = portrait ? { tg: [0.07, 0.17, 0.13], az: 38, el: 11, fw: 0.5 } : { tg: [0.09, 0.24, 0.13], az: 38, el: 11, fw: 0.74 };
  const M = portrait ? { tg: [0.02, 0.1, 0.1], az: 20, el: 5, fw: 0.84 } : { tg: [0.03, 0.17, 0.1], az: 20, el: 5, fw: 1.8 };
  const F = portrait ? { tg: [0, 0.09, 0.08], az: 0, el: -1, fw: 0.86 } : { tg: [0, 0.145, 0.08], az: 0, el: -1, fw: 1.92 };
  const drop = portrait ? 0.025 : 0.012;
  const mix = (A, B, k) => ({ tg: A.tg.map((v, j) => lerp(v, B.tg[j], k)), az: lerp(A.az, B.az, k), el: lerp(A.el, B.el, k), fw: lerp(A.fw, B.fw, k) });
  const curva = (A, P, B, u) => { const q = (a, p, b) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * p + u * u * b; return { tg: A.tg.map((v, j) => q(v, P.tg[j], B.tg[j])), az: q(A.az, P.az, B.az), el: q(A.el, P.el, B.el), fw: q(A.fw, P.fw, B.fw) }; };
  const ctrl = (A, Mi, B) => ({ tg: Mi.tg.map((v, j) => 2 * v - (A.tg[j] + B.tg[j]) / 2), az: 2 * Mi.az - (A.az + B.az) / 2, el: 2 * Mi.el - (A.el + B.el) / 2, fw: 2 * Mi.fw - (A.fw + B.fw) / 2 });
  const F2 = { ...F, el: -1.5, fw: F.fw * 0.99 };
  const F3 = { ...F2, tg: [F.tg[0], F.tg[1] + drop, F.tg[2]] };
  let cam;
  if (t <= 0.25) cam = mix(C0, C1, t / 0.25);
  else if (t <= 0.5) cam = curva(C1, ctrl(C1, M, F), F, inOut((t - 0.25) / 0.25));
  else if (t <= 0.8) cam = mix(F, F2, inOut((t - 0.5) / 0.3));
  else cam = mix(F2, F3, inOut((t - 0.8) / 0.2));
  const xr = ss(0.5, 0.58, t) * (1 - ss(0.79, 0.87, t));
  return {
    ...cam, xr,
    display: ss(0.56, 0.6, t),
    flow: ss(0.55, 0.6, t) * (1 - ss(0.78, 0.86, t)),
    front: lerp(uIn, 1.03, ss(0.55, 0.71, t)),
    tau: Math.max(0, t - 0.55) * 14,
    rim: lerp(0.14, 1, ss(0, 0.22, t)), rimL: ss(0.28, 0.5, t),
    key: ss(0.26, 0.48, t), fill: ss(0.28, 0.52, t),
    env: lerp(0.13, 1, ss(0.24, 0.52, t)),
    bloomTh: lerp(1.6, 2.6, ss(0.45, 0.65, t)),
  };
}

// ---------- Render ----------
function frame(t) {
  const s = state(t, E.cfg.aspect);
  E.encuadrar(s);
  carcasaMat.opacity = 1 - 0.88 * s.xr;
  carcasaMat.depthWrite = s.xr < 0.5;
  fantasmaMat.uniforms.uK.value = s.xr;
  glass.emissiveIntensity = 3.2 * s.display;
  aguaMat.uniforms.uFlow.value = 1.1 * s.flow;
  aguaMat.uniforms.uFront.value = s.front;
  aguaMat.uniforms.uTau.value = s.tau;
  E.render({ rimR: s.rim, rimL: s.rimL, rimTop: s.rim, key: s.key, fill: s.fill }, s.env, s.bloomTh);
  return s;
}

window.KS = {
  setup: (o) => E.setup(o),
  render(t, type = 'image/png') { frame(t); return E.renderer.domElement.toDataURL(type); },
  state: (t) => state(t, E.cfg.aspect),
};
window.KS_READY = true;
