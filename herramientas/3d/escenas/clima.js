// Split de aire acondicionado de pared, genérico y sin marca, para los fotogramas de la web de K&O.
// Se renderiza en Chrome headless; la web solo recibe los fotogramas WebP.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';

RectAreaLightUniformsLib.init();

// ---------- Utilidades ----------
const mm = (v) => v / 1000;
const W = 0.86, H = 0.29, D = 0.21;            // ancho, alto y fondo del split (metros)
const p = (z, y) => [mm(z) - D / 2, mm(y) - H / 2]; // perfil: z hacia delante, y hacia arriba
const v2 = (z, y) => new THREE.Vector2(...p(z, y));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const outQ = (k) => 1 - (1 - k) * (1 - k);
const rad = THREE.MathUtils.degToRad;
function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Extruye un perfil (en el plano z-y) a lo ancho (eje x), centrado, con los cantos redondeados
function extrudeX(shape, width, bevel, segs = 10, curveSegments = 56) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelOffset: -bevel, bevelSegments: segs, curveSegments, steps: 1,
  });
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  let m = mergeVertices(g, 1e-7);
  m.computeVertexNormals();
  m.rotateY(-Math.PI / 2);           // x del perfil -> z del mundo; extrusión -> -x
  m.computeBoundingBox();
  const bb = m.boundingBox; m.translate(-(bb.min.x + bb.max.x) / 2, 0, 0);
  return m;
}
const plain = (g) => { g.deleteAttribute('uv'); return g; };

// ---------- Perfil del cuerpo ----------
const F1 = v2(208, 84), F2 = v2(150, 2);             // arriba y abajo de la lama
const flapCurve = new THREE.CubicBezierCurve(F1, v2(207, 48), v2(187, 10), F2);
const frontCurve = new THREE.CubicBezierCurve(v2(208, 230), v2(210, 190), v2(211, 128), F1);
const bodyShape = new THREE.Shape();
bodyShape.moveTo(...p(0, 22));
bodyShape.lineTo(...p(0, 270));
bodyShape.quadraticCurveTo(...p(0, 290), ...p(20, 290));
bodyShape.lineTo(...p(138, 290));
bodyShape.bezierCurveTo(...p(178, 290), ...p(205, 268), ...p(208, 230));
bodyShape.bezierCurveTo(...p(210, 190), ...p(211, 128), ...p(208, 84));
bodyShape.bezierCurveTo(...p(207, 48), ...p(187, 10), ...p(150, 2));
bodyShape.quadraticCurveTo(...p(140, 0), ...p(122, 0));
bodyShape.lineTo(...p(22, 0));
bodyShape.quadraticCurveTo(...p(0, 0), ...p(0, 22));

// normal hacia fuera de la curva de la lama (el perfil se recorre en sentido horario)
const outN = (u) => { const t = flapCurve.getTangent(u); return new THREE.Vector2(-t.y, t.x); };
const onFlap = (u, off) => flapCurve.getPoint(u).add(outN(u).multiplyScalar(off));
function bandShape(u0, u1, outer, inner, n = 64) {
  const s = new THREE.Shape();
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(onFlap(lerp(u0, u1, i / n), outer));
  for (let i = n; i >= 0; i--) pts.push(onFlap(lerp(u0, u1, i / n), -inner));
  s.setFromPoints(pts);
  return s;
}
const zFront = (yMm) => { // z de la cara frontal a una altura dada
  let best = 0, err = 1;
  for (let i = 0; i <= 400; i++) { const q = frontCurve.getPoint(i / 400); const e = Math.abs(q.y - (mm(yMm) - H / 2)); if (e < err) { err = e; best = q.x; } }
  return best;
};

// ---------- Materiales ----------
const plastic = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#eeeeeb'), roughness: 0.36, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.3, specularIntensity: 0.55 });
const panel = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#f1f1ee'), roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.18, specularIntensity: 0.6 });
const flapInner = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#cfd0cd'), roughness: 0.6, metalness: 0, specularIntensity: 0.3 });
const inner = new THREE.MeshStandardMaterial({ color: new THREE.Color('#1c1d1f'), roughness: 0.85 });
const groove = new THREE.MeshStandardMaterial({ color: new THREE.Color('#0d0d0e'), roughness: 0.9 });
const vaneMat = new THREE.MeshStandardMaterial({ color: new THREE.Color('#45474b'), roughness: 0.65 });

// ---------- Cuerpo con la boca de salida, la rejilla y la junta (CSG) ----------
const model = new THREE.Group();
{
  const ev = new Evaluator();
  ev.attributes = ['position', 'normal'];
  ev.useGroups = true;
  let body = new Brush(extrudeX(bodyShape, W, 0.013), plastic); body.updateMatrixWorld();
  const cav = new Brush(extrudeX(bandShape(0, 1, 0.01, 0.042), 0.772, 0, 1, 64), inner); cav.updateMatrixWorld();
  body = ev.evaluate(body, cav, SUBTRACTION);
  const gr = new Brush(plain(new THREE.BoxGeometry(0.8, 0.012, 0.098)), groove);
  gr.position.set(0, H / 2, mm(79) - D / 2); gr.updateMatrixWorld();
  body = ev.evaluate(body, gr, SUBTRACTION);
  const seam = new Brush(plain(new THREE.BoxGeometry(0.812, 0.005, 0.0012)), groove);
  seam.position.set(0, H / 2, mm(134) - D / 2); seam.updateMatrixWorld();
  body = ev.evaluate(body, seam, SUBTRACTION);
  const mesh = new THREE.Mesh(body.geometry, body.material);
  model.add(mesh);
}
// Lamas de la rejilla superior
for (let i = 0; i < 14; i++) {
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.796, 0.005, 0.0036), plastic);
  s.position.set(0, H / 2 - 0.0027, -0.075 + 0.0035 + i * 0.007);
  model.add(s);
}
// Aletas verticales dentro de la boca
{
  const c = onFlap(0.45, -0.02); const n = outN(0.45);
  for (let i = 0; i < 16; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.0016, 0.034, 0.03), vaneMat);
    v.position.set(-0.36 + i * 0.048, c.y, c.x);
    v.rotation.x = Math.atan2(n.y, n.x) * -1; // alinea la aleta con la salida del aire
    model.add(v);
  }
}
// Lama frontal (deflector): gira sobre su borde trasero
const flapPivot = new THREE.Group();
const pivot = onFlap(0.99, -0.003);
flapPivot.position.set(0, pivot.y, pivot.x);
{
  const g = extrudeX(bandShape(0.012, 0.988, 0, 0.003, 72), 0.766, 0.0012, 3, 72);
  // Separa los triángulos de la cara interior (los que miran hacia dentro del split)
  const idx = g.index.array, pos = g.attributes.position;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3();
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(pos, idx[i]); b.fromBufferAttribute(pos, idx[i + 1]); c.fromBufferAttribute(pos, idx[i + 2]);
    vol += a.dot(q.crossVectors(b, c));
  }
  const sign = vol >= 0 ? 1 : -1; // orientación de los triángulos, para que la normal apunte hacia fuera
  const outerT = [], innerT = [];
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(pos, idx[i]); b.fromBufferAttribute(pos, idx[i + 1]); c.fromBufferAttribute(pos, idx[i + 2]);
    n.crossVectors(q.subVectors(b, a), new THREE.Vector3().subVectors(c, a)).normalize().multiplyScalar(sign);
    const m = a.clone().add(b).add(c).divideScalar(3);
    const toC = new THREE.Vector3(0, -m.y, -m.z).normalize();
    (Math.abs(n.x) < 0.7 && n.dot(toC) > 0.2 ? innerT : outerT).push(idx[i], idx[i + 1], idx[i + 2]);
  }
  g.setIndex([...outerT, ...innerT]);
  g.clearGroups(); g.addGroup(0, outerT.length, 0); g.addGroup(outerT.length, innerT.length, 1);
  g.translate(0, -pivot.y, -pivot.x);
  const flap = new THREE.Mesh(g, [panel, flapInner]);
  flapPivot.add(flap);
}
model.add(flapPivot);

// Pantalla: cristal oscuro con «22°» en azul
const digits = document.createElement('canvas'); digits.width = 640; digits.height = 200;
{
  const c = digits.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, 640, 200);
  c.fillStyle = '#4fa3ff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '500 150px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.fillText('22°', 334, 110);
}
const digitsTex = new THREE.CanvasTexture(digits); digitsTex.colorSpace = THREE.SRGBColorSpace; digitsTex.anisotropy = 8;
const glass = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#060607'), roughness: 0.14, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, emissive: new THREE.Color('#ffffff'), emissiveMap: digitsTex, emissiveIntensity: 0 });
{
  const w = 0.064, h = 0.02, r = 0.005;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ShapeGeometry(s, 12);
  const pos = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  const yMm = 110; const z = zFront(yMm);
  const m = new THREE.Mesh(g, glass);
  m.position.set(0, mm(yMm) - H / 2, z + 0.0004);
  model.add(m);
}

// ---------- Escena, luces y entorno ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000');
scene.add(model);

const lights = {};
const addRect = (name, color, w, h, pos, look) => {
  const l = new THREE.RectAreaLight(color, 0, w, h); l.position.set(...pos); l.lookAt(...look);
  scene.add(l); lights[name] = { light: l, color: new THREE.Color(color), w, h };
  return l;
};
addRect('rimL', '#dce7ff', 0.26, 1.6, [-0.62, 0.15, -1.15], [-0.43, 0.0, -0.05]);
addRect('rimR', '#dce7ff', 0.26, 1.6, [0.62, 0.15, -1.15], [0.43, 0.0, -0.05]);
addRect('rimTop', '#e4ecff', 1.9, 0.2, [0, 1.0, -0.6], [0, 0.1, 0.03]);
addRect('key', '#ffffff', 2.0, 1.3, [-0.35, 1.55, 1.05], [0, 0, 0]);
addRect('fill', '#f2f6ff', 2.4, 0.8, [0.7, -0.55, 1.9], [0, 0, 0]);
addRect('sweep', '#d4e3ff', 0.18, 1.0, [1.2, 0.3, -0.4], [0.4, 0.03, 0]);

// Entorno para los reflejos: los mismos paneles de luz, como emisivos alrededor
const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#000');
const envPanels = {};
for (const [k, v] of Object.entries(lights)) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(v.w, v.h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#000'), side: THREE.DoubleSide }));
  m.position.copy(v.light.position); m.quaternion.copy(v.light.quaternion);
  envScene.add(m); envPanels[k] = m;
}

// ---------- Aire frío: partículas azules muy suaves ----------
const N = 4200;
const rnd = prng(7);
const seeds = Array.from({ length: N }, () => ({ x: lerp(-0.37, 0.37, rnd()), b: rnd(), sp: lerp(0.26, 0.4, rnd()), dy: rnd() * 2 - 1, dx: rnd() * 2 - 1, ph: rnd() * 6.283 }));
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
pGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(N), 1));
pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(N), 1));
const pMat = new THREE.ShaderMaterial({
  uniforms: { uScale: { value: 1000 }, uColor: { value: new THREE.Color('#9cc8ff') } },
  vertexShader: `attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale;
    void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uScale / -mv.z; vA = aAlpha; }`,
  fragmentShader: `varying float vA; uniform vec3 uColor;
    void main(){ vec2 q = gl_PointCoord - 0.5; float a = exp(-dot(q, q) * 14.0); gl_FragColor = vec4(uColor * a * vA, 1.0); }`,
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
});
const particles = new THREE.Points(pGeo, pMat); particles.frustumCulled = false;
const airScene = new THREE.Scene(); airScene.add(particles);
const LIFE = 2.0;
function updateAir(tau, flow) {
  const pos = pGeo.attributes.position.array, sz = pGeo.attributes.aSize.array, al = pGeo.attributes.aAlpha.array;
  const mouth = { y: F1.y - 0.014, z: F1.x + 0.004 };
  for (let i = 0; i < N; i++) {
    const s = seeds[i]; const born = s.b * LIFE;
    if (flow <= 0 || tau < born) { al[i] = 0; sz[i] = 0; continue; }
    const a = (tau - born) % LIFE; const k = a / LIFE;
    const vz = s.sp * 0.75, vy = -s.sp * 0.32 + s.dy * 0.05;
    pos[i * 3] = s.x + s.dx * 0.035 * a + 0.006 * Math.sin(2.1 * a + s.ph);
    pos[i * 3 + 1] = mouth.y + vy * a - 0.035 * a * a + 0.006 * Math.sin(2.7 * a + s.ph * 1.7);
    pos[i * 3 + 2] = mouth.z + vz * a;
    sz[i] = 0.03 + 0.12 * k;
    al[i] = flow * 0.0045 * ss(0, 0.16, k) * (1 - ss(0.28, 0.85, k));
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aSize.needsUpdate = true; pGeo.attributes.aAlpha.needsUpdate = true;
}

// ---------- Guion: estado para un progreso t de 0 a 1 ----------
function state(t, aspect) {
  const portrait = aspect < 1;
  const fwClose0 = portrait ? 0.4 : 0.5, fwClose1 = portrait ? 0.46 : 0.58, fwFront = portrait ? 1.12 : 1.42;
  const drop = portrait ? 0.15 : 0.06;
  const c0 = portrait ? 0.105 : 0.17, c1 = portrait ? 0.1 : 0.165, fy = portrait ? 0.045 : 0.07;
  const K = [
    { t: 0, tg: [0.3, c0, 0.05], az: 44, el: 15, fw: fwClose0 },
    { t: 0.25, tg: [0.27, c1, 0.045], az: 38, el: 12, fw: fwClose1, ease: (k) => k },
    { t: 0.55, tg: [0, fy, 0], az: 0, el: -4, fw: fwFront, ease: inOut },
    { t: 0.75, tg: [0, fy, 0], az: 0, el: -5, fw: fwFront * 0.975, ease: inOut },
    { t: 1, tg: [0, fy + drop, 0], az: 0, el: -5, fw: fwFront * 0.975, ease: inOut, shift: true },
  ];
  let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
  const A = K[i], B = K[i + 1];
  const k = B.ease(clamp((t - A.t) / (B.t - A.t)));
  const tg = A.tg.map((v, j) => lerp(v, B.tg[j], k));
  const az = lerp(A.az, B.az, k), el = lerp(A.el, B.el, k), fw = lerp(A.fw, B.fw, k);
  return {
    tg, az, el, fw,
    sweep: lerp(0.12, 1, ss(0, 0.14, t)) * (1 - 0.55 * ss(0.3, 0.55, t)),
    sweepAng: lerp(205, 140, ss(0, 0.3, t)),
    rim: ss(0.06, 0.3, t),
    key: ss(0.3, 0.56, t),
    fill: ss(0.33, 0.6, t),
    env: lerp(0.08, 1, ss(0.27, 0.58, t)),
    flap: rad(80) * inOut(clamp((t - 0.56) / 0.15)),
    display: ss(0.6, 0.645, t),
    flow: ss(0.63, 0.76, t),
    tau: Math.max(0, t - 0.6) * 9,
    bloomTh: lerp(1.6, 2.6, ss(0.5, 0.7, t)), // de frente solo brillan los reflejos más fuertes
  };
}

// ---------- Render ----------
let renderer, camera, composer, pmrem, envRT, gtao, bloom, finish, airPass, cfg;
const PEAK = { rimL: 8, rimR: 8, rimTop: 5, key: 4.4, fill: 0.95, sweep: 7 };

function setup({ width, height, aspect }) {
  cfg = { width, height, aspect };
  renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(width, height);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  pmrem = new THREE.PMREMGenerator(renderer);
  camera = new THREE.PerspectiveCamera(aspect < 1 ? 30 : 24, aspect, 0.02, 40);
  const rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(width, height);
  composer.addPass(new RenderPass(scene, camera));
  gtao = new GTAOPass(scene, camera, width, height);
  gtao.output = GTAOPass.OUTPUT.Default;
  gtao.blendIntensity = 0.9;
  gtao.updateGtaoMaterial({ radius: 0.05, distanceExponent: 1.5, thickness: 1.2, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16 });
  composer.addPass(gtao);
  airPass = new RenderPass(airScene, camera); airPass.clear = false; airPass.clearDepth = false;
  composer.addPass(airPass);
  bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.25, 0.35, 1.6);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uEdge: { value: new THREE.Vector2(0.07, 0.09) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uEdge; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
        float m = smoothstep(0.0, uEdge.x, vUv.x) * smoothstep(0.0, uEdge.x, 1.0 - vUv.x) * smoothstep(0.0, uEdge.y, vUv.y) * smoothstep(0.0, uEdge.y, 1.0 - vUv.y);
        c *= m; c = max(c - 2.0 / 255.0, 0.0) * (255.0 / 253.0);
        gl_FragColor = vec4(c, 1.0); }`,
  });
  composer.addPass(finish);
  return renderer.capabilities.isWebGL2;
}

function frame(t) {
  const s = state(t, cfg.aspect);
  // cámara
  const d = (s.fw / 2) / (Math.tan(rad(camera.fov / 2)) * camera.aspect);
  const tg = new THREE.Vector3(...s.tg);
  const dir = new THREE.Vector3(Math.sin(rad(s.az)) * Math.cos(rad(s.el)), Math.sin(rad(s.el)), Math.cos(rad(s.az)) * Math.cos(rad(s.el)));
  camera.position.copy(tg).addScaledVector(dir, d); camera.lookAt(tg); camera.updateMatrixWorld();
  // luces
  const sw = lights.sweep.light;
  const a = rad(s.sweepAng);
  sw.position.set(0.3 + Math.sin(a) * 1.0, 0.42, Math.cos(a) * 1.0); sw.lookAt(0.3, 0.06, 0.0);
  envPanels.sweep.position.copy(sw.position); envPanels.sweep.quaternion.copy(sw.quaternion);
  const lvl = { rimL: s.rim, rimR: s.rim, rimTop: s.rim, key: s.key, fill: s.fill, sweep: s.sweep };
  for (const [k, v] of Object.entries(lights)) {
    v.light.intensity = PEAK[k] * lvl[k];
    envPanels[k].material.color.copy(v.color).multiplyScalar(PEAK[k] * lvl[k] * 0.12);
  }
  if (envRT) envRT.dispose();
  envRT = pmrem.fromScene(envScene, 0.03, 0.1, 20);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.42 * s.env;
  // lama, pantalla y aire
  flapPivot.rotation.x = s.flap;
  glass.emissiveIntensity = 3.4 * s.display;
  bloom.threshold = s.bloomTh;
  updateAir(s.tau, s.flow);
  pMat.uniforms.uScale.value = cfg.height / (2 * Math.tan(rad(camera.fov / 2)));
  composer.render();
  return s;
}

window.KS = {
  setup,
  render(t, type = 'image/png') { frame(t); return renderer.domElement.toDataURL(type); },
  state: (t) => state(t, cfg.aspect),
};
window.KS_READY = true;
