// «Sol»: seis placas solares monocristalinas negras (2 filas × 3) sobre su estructura de aluminio, inclinadas y
// flotando sobre negro, sin casa, sin tejado y sin marcas. Para los fotogramas de la web de K&O.
// Guion: 0–25 % primer plano de las células de una placa en 3/4, casi a oscuras, y la luz de contorno descubre el
// marco; 25–55 % la cámara se aleja y sube hasta ver todo el conjunto en diagonal; 55–80 % una luz cálida de sol
// barre las placas de un lado a otro con un reflejo dorado que recorre las células, y un pulso dorado muy fino baja
// por el cable; 80–100 % queda quieto e iluminado, y baja. Se renderiza en Chrome headless; la web solo recibe WebP.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lerp, ss, inOut, bump, rad, rrect, slab, estudio } from './estudio.js';

// ---------- Medidas (metros, a 1/4 del tamaño real: así sirven las mismas luces y la misma oclusión del estudio) ----------
// El conjunto está centrado en el origen; el plano de las placas sube hacia atrás (−z) con una inclinación BETA.
const K = 0.25;
const PW = 1.134 * K, PL = 1.722 * K, PT = 0.035 * K; // placa: ancho (x), largo (en la pendiente) y grosor
const FB = 0.018 * K;                                 // ancho del marco visto desde arriba (el canto redondeado, menos de la mitad)
const GAP = 0.02 * K;                                 // separación entre placas (donde van las grapas)
const NC = 3, NR = 2;                                 // 3 columnas × 2 filas
const AW = NC * PW + (NC - 1) * GAP, AL = NR * PL + (NR - 1) * GAP;
const BETA = rad(25);
const RH = 0.04 * K;                                  // perfil de carriles y patas: 40 mm
const YF = -(AL / 2) * Math.sin(BETA) - 0.135;        // pies de la estructura (no hay suelo: flota sobre negro)
const SB = Math.sin(BETA), CB = Math.cos(BETA);
// del plano inclinado (x a lo ancho, y hacia arriba de la placa, z a lo largo de la pendiente, hacia delante) al mundo
const W = (x, y, z) => new THREE.Vector3(x, y * CB - z * SB, y * SB + z * CB);
const NORMAL = new THREE.Vector3(0, CB, SB);

// ---------- Texturas de las células: una columna de 10 medias células, repetida 6 × 2 por placa ----------
// (así cada célula tiene 512 px de ancho y los hilos colectores se ven nítidos en el primer plano)
function texturas() {
  const CW = 512, CH = 256, ROWS = 10, M = 12, H = ROWS * CH + 2 * M, G = 10; // célula, filas, margen, medio hueco
  const a = document.createElement('canvas'); a.width = CW; a.height = H;
  const r = document.createElement('canvas'); r.width = CW; r.height = H;
  const ca = a.getContext('2d'), cr = r.getContext('2d');
  ca.fillStyle = '#454952'; ca.fillRect(0, 0, CW, H);              // lámina trasera entre células: gris muy oscuro, mate
  cr.fillStyle = 'rgb(0, 170, 0)'; cr.fillRect(0, 0, CW, H);       // G = rugosidad, B = metal
  for (let j = 0; j < ROWS; j++) {
    const x = G, y = M + j * CH + G, w = CW - 2 * G, h = CH - 2 * G;
    const g = ca.createLinearGradient(x, y, x + w, y + h);           // negro azulado, con un brillo muy leve
    g.addColorStop(0, '#111723'); g.addColorStop(0.5, '#0d121b'); g.addColorStop(1, '#0a0e15');
    ca.fillStyle = g; ca.fillRect(x, y, w, h);
    cr.fillStyle = 'rgb(0, 150, 35)'; cr.fillRect(x, y, w, h);
    ca.fillStyle = 'rgba(58, 66, 82, 0.3)';                          // dedos: líneas finísimas a lo ancho
    for (let k = 5; k < h; k += 7) ca.fillRect(x, y + k, w, 1);
    for (let b = 1; b <= 10; b++) {                                  // diez hilos colectores a lo largo
      const bx = x + (b / 11) * w;
      ca.fillStyle = '#7b828d'; ca.fillRect(bx - 1.5, y, 3, h);
      cr.fillStyle = 'rgb(0, 70, 240)'; cr.fillRect(bx - 1.5, y, 3, h);
    }
  }
  const tex = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); t.anisotropy = 16;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: tex(a, true), rm: tex(r, false) };
}
const T = texturas();

// ---------- Materiales ----------
const celdas = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#ffffff'), map: T.map, roughness: 1, roughnessMap: T.rm, metalness: 1, metalnessMap: T.rm, specularIntensity: 0.5 });
const marcoMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#1d1e21'), metalness: 0.5, roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.08 });
const aluminio = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#cdd1d6'), metalness: 1, roughness: 0.34 });
const trasera = new THREE.MeshStandardMaterial({ color: new THREE.Color('#0b0b0c'), roughness: 0.85 });
const cableMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#111113'), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.25 });

// El vidrio: una capa aditiva encima de las células que solo pinta reflejos, calculados aquí mismo para controlarlos
// como en una foto de producto: un brillo frío y suave (una caja de luz grande, fija en el estudio) y la franja
// cálida del sol cuando pasa. Con Fresnel: casi nada de frente, más en ángulo rasante.
const vidrioMat = new THREE.ShaderMaterial({
  uniforms: {
    uDir: { value: new THREE.Vector3(0, 1, 0) }, uK: { value: 0 }, uPow: { value: 0.09 }, uCool: { value: new THREE.Color('#e3ebff') },
    uSunN: { value: new THREE.Vector3(1, 0, 0) }, uSunC: { value: new THREE.Vector3(0, 1, 0) }, uS: { value: 0 },
    uW: { value: 0.011 }, uLen: { value: 0.32 }, uWarm: { value: new THREE.Color('#ffb04a') },
  },
  vertexShader: `varying vec3 vW; varying vec3 vN;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 uDir, uCool, uSunN, uSunC, uWarm; uniform float uK, uPow, uS, uW, uLen; varying vec3 vW; varying vec3 vN;
    void main(){
      vec3 V = normalize(cameraPosition - vW); vec3 N = normalize(vN); if (dot(N, V) < 0.0) N = -N;
      vec3 R = reflect(-V, N);
      float c = max(dot(R, uDir), 0.0);
      float th = acos(clamp(dot(R, uDir), -1.0, 1.0));
      float caja = uK * (exp(-th * th / (uPow * uPow)) + 0.015 * c);
      float d = dot(R, uSunN);
      vec3 Rp = normalize(R - d * uSunN);
      float a = acos(clamp(dot(Rp, uSunC), -1.0, 1.0));
      float sol = uS * (exp(-d * d / (uW * uW)) + 0.12 * exp(-d * d / (16.0 * uW * uW))) * exp(-a * a / (uLen * uLen));
      float F = 0.04 + 0.96 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
      gl_FragColor = vec4((uCool * caja + uWarm * sol) * F, 1.0);
    }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});

// ---------- Modelo ----------
const model = new THREE.Group();
const plano = new THREE.Group(); plano.rotation.x = BETA; model.add(plano);

// Placa: marco de aluminio negro con el canto redondeado (la luz de contorno lo dibuja), células y vidrio
const marcoGeo = (() => { const s = rrect(PW, PL, 0.0015); s.holes.push(rrect(PW - 2 * FB, PL - 2 * FB, 0.0004, 0, 0, new THREE.Path())); return slab(s, PT, 0.0014, 6, 6); })();
const celdasGeo = new THREE.PlaneGeometry(PW - 2 * FB + 0.0012, PL - 2 * FB + 0.0012);
const traseraGeo = new THREE.PlaneGeometry(PW - 0.002, PL - 0.002);
for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) {
  const p = new THREE.Group();
  p.add(new THREE.Mesh(marcoGeo, marcoMat));
  const c = new THREE.Mesh(celdasGeo, celdas); c.position.z = PT - 0.0011; p.add(c);
  const v = new THREE.Mesh(celdasGeo, vidrioMat); v.position.z = PT - 0.0006; v.renderOrder = 2; p.add(v);
  const b = new THREE.Mesh(traseraGeo, trasera); b.rotation.x = Math.PI; b.position.z = 0.0008; p.add(b);
  p.rotation.x = -Math.PI / 2; // la cara de la placa (z local) mira hacia arriba del plano
  p.position.set((i - (NC - 1) / 2) * (PW + GAP), 0, (j - (NR - 1) / 2) * (PL + GAP));
  plano.add(p);
}

// Carriles (dos por fila), de aluminio, y grapas negras entre placas
const zCarril = [];
for (let j = 0; j < NR; j++) { const zc = (j - (NR - 1) / 2) * (PL + GAP); zCarril.push(zc - PL * 0.27, zc + PL * 0.27); }
const carrilGeo = new RoundedBoxGeometry(AW - 0.02, RH, RH, 2, 0.0008); // por dentro del borde: no asoma
for (const z of zCarril) { const c = new THREE.Mesh(carrilGeo, aluminio); c.position.set(0, -RH / 2, z); plano.add(c); }
const grapaGeo = new RoundedBoxGeometry(GAP + 0.003, 0.0022, 0.009, 2, 0.0005);
for (const z of zCarril) {
  for (let i = 0; i < NC - 1; i++) { const g = new THREE.Mesh(grapaGeo, marcoMat); g.position.set((i - (NC - 2) / 2) * (PW + GAP), PT + 0.0008, z); plano.add(g); }
}

// Estructura: tres cerchas con viga en la pendiente, pata delantera, pata trasera y una diagonal; pies sin suelo
const barra = (a, b, s = RH) => {
  const d = new THREE.Vector3().subVectors(b, a); const m = new THREE.Mesh(new RoundedBoxGeometry(s, d.length(), s, 2, 0.0007), aluminio);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
};
const XT = [-AW / 2 + 0.07, 0, AW / 2 - 0.07];
for (const x of XT) {
  const v = new THREE.Mesh(new RoundedBoxGeometry(RH, RH, AL - 0.03, 2, 0.0007), aluminio); v.position.set(x, -1.5 * RH, 0); plano.add(v);
  const f = W(x, -2 * RH, AL / 2 - 0.05), b = W(x, -2 * RH, -AL / 2 + 0.05);
  model.add(barra(f, new THREE.Vector3(f.x, YF, f.z)));
  model.add(barra(b, new THREE.Vector3(b.x, YF, b.z)));
  model.add(barra(new THREE.Vector3(b.x, YF + 0.06, b.z), W(x, -2 * RH, 0.02), RH * 0.8));
  for (const p of [f, b]) { const pie = new THREE.Mesh(new RoundedBoxGeometry(RH * 2.4, 0.003, RH * 2.4, 2, 0.0008), aluminio); pie.position.set(p.x, YF - 0.0015, p.z); model.add(pie); }
}

// Cable: sale de la caja de conexiones de la placa delantera derecha, baja junto a su pata y se va hacia abajo
const XC = XT[2] + RH * 1.4;
const caja = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.006, 0.02, 2, 0.001), trasera);
caja.position.copy(W(AW / 2 - 0.05, -0.004, AL / 2 - 0.07)); caja.quaternion.copy(plano.quaternion); model.add(caja);
const pf = W(XT[2], -2 * RH, AL / 2 - 0.05);
const camino = new THREE.CatmullRomCurve3([
  W(AW / 2 - 0.05, -0.006, AL / 2 - 0.07),
  W(AW / 2 - 0.035, -0.016, AL / 2 - 0.03),
  new THREE.Vector3(XC + 0.003, pf.y - 0.015, pf.z + 0.014),
  new THREE.Vector3(XC, pf.y - 0.07, pf.z + 0.014),
  new THREE.Vector3(XC, YF + 0.02, pf.z + 0.014),
  new THREE.Vector3(XC + 0.004, YF - 0.05, pf.z + 0.03),
  new THREE.Vector3(XC + 0.01, YF - 0.25, pf.z + 0.06),
], false, 'centripetal');
// hasta dónde se ve el cable (un poco por debajo de los pies): ahí acaba el recorrido del pulso
const U_FIN = (() => { for (let i = 0; i <= 400; i++) if (camino.getPointAt(i / 400).y < YF - 0.1) return i / 400; return 1; })();
const CR = 0.0024;
model.add(new THREE.Mesh(new THREE.TubeGeometry(camino, 260, CR, 14, false), cableMat));
// El pulso de energía: una banda dorada finísima, con una estela corta, que baja por el cable
const pulsoMat = new THREE.ShaderMaterial({
  uniforms: { uP: { value: -1 }, uK: { value: 0 }, uColor: { value: new THREE.Color('#ffc565') } },
  vertexShader: `varying float vU; varying vec3 vN; varying vec3 vV;
    void main(){ vU = uv.x; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uP, uK; uniform vec3 uColor; varying float vU; varying vec3 vN; varying vec3 vV;
    void main(){
      float d = vU - uP;
      float banda = exp(-d * d / 0.0002);
      float estela = 0.25 * exp(d / 0.045) * step(d, 0.0);
      float centro = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 1.2);
      gl_FragColor = vec4(uColor * uK * (banda + estela) * (0.35 + 0.65 * centro), 1.0); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
const pulso = new THREE.Mesh(new THREE.TubeGeometry(camino, 260, CR * 1.25, 14, false), pulsoMat); pulso.renderOrder = 3; model.add(pulso);

// ---------- Escena y luces ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000');
scene.add(model);
const E = estudio(scene);
// Contornos fríos: cuatro tiras de luz, cada una paralela a un canto del conjunto y colocada de modo que su reflejo
// en el canto redondeado del marco dibuje una línea fina desde la cámara (en el primer plano y en la vista final)
const X = new THREE.Vector3(1, 0, 0), FR = new THREE.Vector3(0, -SB, CB), EJE = new THREE.Vector3(0, SB, -CB);
const giro = (a, deg, b) => a.clone().multiplyScalar(Math.cos(rad(deg))).addScaledVector(b, Math.sin(rad(deg)));
const tira = (name, color, canto, dir, eje, peak) => {
  const pos = canto.clone().add(dir), arr = [pos.x, pos.y, pos.z], mira = [canto.x, canto.y, canto.z];
  E.luz(name, color, 0.12, 1.3, arr, mira, peak);
  E.lights[name].light.up.copy(eje); E.mover(name, arr, mira);
};
tira('rimR', '#dce7ff', W(AW / 2, PT, 0), giro(X, 40, NORMAL), EJE, 16);
tira('rimF', '#e4ecff', W(0, PT, AL / 2), giro(FR, 37, NORMAL), X, 13);
tira('rimL', '#dce7ff', W(-AW / 2, PT, 0), giro(X, 150, NORMAL), EJE, 9);
tira('rimTop', '#e4ecff', W(0, PT, -AL / 2), giro(EJE, 5, NORMAL), X, 9);
// Principal suave, alta y a la izquierda, y un relleno tenue desde delante y abajo (sobre todo para la estructura)
E.luz('key', '#ffffff', 1.2, 0.4, [-0.85, 1.25, 0.85], [0, -0.1, 0], 8);
E.luz('fill', '#f2f6ff', 1.6, 0.6, [0.8, -0.5, 1.5], [0, -0.1, 0], 1.2);
// El sol: luz cálida y estrecha que acompaña a su reflejo (calienta células, marcos y grapas al pasar)
E.luz('sol', '#ffb457', 0.06, 0.9, [-1.2, 0.6, 0.6], [0, 0, 0], 3);

// ---------- Guion: estado para un progreso t de 0 a 1 ----------
const CAMS = (portrait) => (portrait ? {
  C0: { tg: [0.375, -0.14, 0.35], az: 38, el: 14, fw: 0.15 }, C1: { tg: [0.355, -0.135, 0.335], az: 36, el: 16, fw: 0.3 },
  M: { tg: [0.15, 0.13, 0.15], az: 36, el: 19, fw: 0.7 }, F: { tg: [0, 0.2, 0], az: 35, el: 21, fw: 1.43 }, drop: 0.03,
} : {
  C0: { tg: [0.376, -0.171, 0.358], az: 38, el: 14, fw: 0.2 }, C1: { tg: [0.358, -0.169, 0.345], az: 36, el: 16, fw: 0.42 },
  M: { tg: [0.15, 0.12, 0.15], az: 36, el: 19, fw: 1.2 }, F: { tg: [0, 0.2, 0], az: 35, el: 21, fw: 2.73 }, drop: 0.025,
});
function state(t, aspect) {
  const { C0, C1, M, F, drop } = CAMS(aspect < 1);
  // El titular llega al 38 % del fotograma en un portátil de 1280 × 800 (al 33 % en un móvil pequeño):
  // lo brillante del primer plano (el canto del marco) y luego el conjunto entero quedan siempre por debajo.
  const mix = (A, B, k) => ({ tg: A.tg.map((v, j) => lerp(v, B.tg[j], k)), az: lerp(A.az, B.az, k), el: lerp(A.el, B.el, k), fw: lerp(A.fw, B.fw, k) });
  const curva = (A, P, B, u) => { const q = (a, p, b) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * p + u * u * b; return { tg: A.tg.map((v, j) => q(v, P.tg[j], B.tg[j])), az: q(A.az, P.az, B.az), el: q(A.el, P.el, B.el), fw: q(A.fw, P.fw, B.fw) }; };
  const ctrl = (A, Mi, B) => ({ tg: Mi.tg.map((v, j) => 2 * v - (A.tg[j] + B.tg[j]) / 2), az: 2 * Mi.az - (A.az + B.az) / 2, el: 2 * Mi.el - (A.el + B.el) / 2, fw: 2 * Mi.fw - (A.fw + B.fw) / 2 });
  const F2 = { ...F, az: F.az - 2, fw: F.fw * 0.99 };
  const F3 = { ...F2, tg: [F.tg[0], F.tg[1] + drop, F.tg[2]] };
  let cam;
  // 0-25 %: el primer plano se abre despacio (parte del zoom se hace aquí, para que el 25-55 % no vaya tan deprisa)
  if (t <= 0.25) cam = mix(C0, C1, t / 0.25);
  // Alejarse y bajar con curva suave (smoothstep: como mucho 1,5 veces la velocidad media, no 3 como inOut):
  // la rejilla de las células es un dibujo repetido y, si salta casi una célula por fotograma, el scroll se ve a tirones
  else if (t <= 0.55) cam = curva(C1, ctrl(C1, M, F), F, ss(0.25, 0.55, t));
  else if (t <= 0.8) cam = mix(F, F2, inOut((t - 0.55) / 0.25));
  else cam = mix(F2, F3, ss(0.8, 1, t));
  return {
    ...cam,
    rim: lerp(0.12, 1, ss(0, 0.22, t)), rimL: ss(0.3, 0.55, t),
    key: ss(0.3, 0.55, t) * lerp(1, 0.6, bump(0.55, 0.8, t)) * (1 + 0.35 * ss(0.78, 0.95, t)), fill: ss(0.3, 0.56, t),
    env: lerp(0.08, 1, ss(0.26, 0.56, t)),
    caja: lerp(0.08, 1, ss(0.2, 0.55, t)) * lerp(1, 0.5, bump(0.55, 0.8, t)) * (1 + 0.15 * ss(0.78, 0.95, t)),
    sweep: ss(0.56, 0.76, t),                 // posición del sol: de izquierda a derecha
    sol: bump(0.555, 0.755, t),               // se enciende, barre el conjunto y se apaga al salir por la derecha
    pulso: lerp(-0.03, U_FIN, ss(0.64, 0.79, t)), pulsoK: ss(0.63, 0.66, t) * (1 - ss(0.785, 0.8, t)),
    bloomTh: lerp(1.6, 2.2, ss(0.45, 0.6, t)) - 0.4 * bump(0.56, 0.76, t),
  };
}

// ---------- Render ----------
const tmp = new THREE.Vector3();
// Dirección del reflejo de la cámara en el vidrio, en el punto P del plano de las placas
const reflejo = (cam, P) => tmp.subVectors(P, cam).normalize().reflect(NORMAL).clone();
let cajaDir = null, cajaAspect = 0;
function frame(t) {
  const opt = window.KS_OPT || {};
  const s = state(t, E.cfg.aspect);
  // La caja de luz fría está fija en el estudio: colocada para que, desde la cámara final, su reflejo caiga
  // detrás y a la izquierda del conjunto (al moverse la cámara, el brillo resbala por el vidrio, como en la realidad)
  if (!cajaDir || cajaAspect !== E.cfg.aspect) {
    const { F } = CAMS(E.cfg.aspect < 1);
    E.encuadrar(F);
    cajaDir = reflejo(E.camera.position, W(-AW * 0.32, PT, -AL * 0.36)); cajaAspect = E.cfg.aspect;
  }
  E.encuadrar(s);
  const cam = E.camera.position;
  // El sol: una franja cuyo reflejo es una línea a lo largo de la pendiente que cruza el conjunto de izquierda a derecha
  const x0 = lerp(-AW / 2 - 0.16, AW / 2 + 0.16, s.sweep);
  const A = W(x0 - 0.05, PT, AL / 2), B = W(x0 + 0.05, PT, -AL / 2), Pc = W(x0, PT, 0);
  const nPi = new THREE.Vector3().crossVectors(tmp.subVectors(A, cam).clone(), new THREE.Vector3().subVectors(B, cam)).normalize();
  const nSol = nPi.clone().addScaledVector(NORMAL, -2 * nPi.dot(NORMAL)).normalize();
  const cSol = reflejo(cam, Pc);
  const u = vidrioMat.uniforms;
  u.uDir.value.copy(cajaDir); u.uK.value = 4.8 * s.caja;
  u.uSunN.value.copy(nSol); u.uSunC.value.copy(cSol); u.uS.value = 26 * s.sol;
  const Ls = Pc.clone().addScaledVector(cSol, 1.3);
  E.mover('sol', [Ls.x, Ls.y, Ls.z], [Pc.x, Pc.y, Pc.z]);
  pulsoMat.uniforms.uP.value = s.pulso;
  pulsoMat.uniforms.uK.value = 7 * s.pulsoK;
  let niveles = { rimR: s.rim, rimF: s.rim, rimL: s.rimL, rimTop: s.rimL, key: s.key, fill: s.fill, sol: s.sol };
  if (opt.solo) { niveles = { [opt.solo]: 1 }; u.uK.value = opt.solo === 'caja' ? 4 : 0; u.uS.value = opt.solo === 'sol' ? u.uS.value : 0; }
  E.render(niveles, s.env, s.bloomTh);
  // Pruebas (OPT en render.mjs): solo = una sola luz (o «caja», el brillo del vidrio); bbox = dónde cae el conjunto
  if (opt.bbox) {
    const pts = [W(-AW / 2, PT, -AL / 2), W(AW / 2, PT, -AL / 2), W(-AW / 2, PT, AL / 2), W(AW / 2, PT, AL / 2)];
    for (const x of XT) for (const z of [AL / 2 - 0.05, -AL / 2 + 0.05]) { const q = W(x, -2 * RH, z); pts.push(new THREE.Vector3(q.x, YF, q.z)); }
    const sc = pts.map((p) => p.clone().project(E.camera)).map((p) => [(p.x + 1) / 2, (1 - p.y) / 2]);
    const r2 = (v) => Math.round(v * 1000) / 1000;
    console.error('bbox', t, JSON.stringify({ x0: r2(Math.min(...sc.map((p) => p[0]))), x1: r2(Math.max(...sc.map((p) => p[0]))), y0: r2(Math.min(...sc.map((p) => p[1]))), y1: r2(Math.max(...sc.map((p) => p[1]))), panelBottom: r2(Math.max(...sc.slice(0, 4).map((p) => p[1]))), esquina: sc[3].map(r2) }));
  }
  return s;
}

window.KS = {
  setup: (o) => E.setup(o),
  render(t, type = 'image/png') { frame(t); return E.renderer.domElement.toDataURL(type); },
  state: (t) => state(t, E.cfg.aspect),
};
window.KS_READY = true;
