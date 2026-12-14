// «Luz»: cuadro eléctrico de vivienda empotrado, genérico y sin marcas, para los fotogramas de la web de K&O.
// Puerta blanca con bisagra a la izquierda. Dentro, tras la tapa, un carril DIN con el interruptor general
// (2 polos), el diferencial (2 polos, con botón de prueba), ocho magnetotérmicos y una tapa ciega, con
// etiquetas pequeñas e ilegibles. Se renderiza en Chrome headless; la web solo recibe los fotogramas WebP.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import { clamp, lerp, ss, inOut, bump, rad, prng, rrect, slab, plain, blanco, estudio } from './estudio.js';

// ---------- Medidas (metros). La pared es el plano z = 0; z va hacia la cámara ----------
const FW = 0.364, FH = 0.272, FR = 0.014, FT = 0.020;            // marco: ancho, alto, radio, grosor
const OW = 0.334, OH = 0.242, OR = 0.007;                        // hueco del marco
const DW = 0.332, DH = 0.240, DR = 0.006, DZ = 0.010, DT = 0.014; // puerta: de z = 0,010 a 0,024
const MOD = 0.018, NMOD = 14;                                    // módulos DIN de 18 mm
const WW = NMOD * MOD + 0.002, WH = 0.047, WY = -0.014;           // ventana de la tapa
const NZ0 = -0.004, NZ1 = 0.009, NH = 0.045;                     // frontal de los aparatos
const HX = -OW / 2, HZ = DZ + DT;                                // eje de la bisagra (canto delantero izquierdo)
const LY = WY + WH / 2 + 0.0088;                                 // portaetiquetas, encima de la ventana

// ---------- Materiales ----------
const matMarco = blanco();
const matPuerta = blanco({ clearcoat: 0.55, clearcoatRoughness: 0.16 });
const matTapa = blanco({ color: new THREE.Color('#ecece8'), roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.12 });
const matAparato = blanco({ color: new THREE.Color('#e8e8e4'), roughness: 0.44, clearcoat: 0.12, clearcoatRoughness: 0.3, specularIntensity: 0.5 });
const matPalanca = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#2a2c30'), roughness: 0.36, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.16, specularIntensity: 0.75 });
const matRanura = new THREE.MeshStandardMaterial({ color: new THREE.Color('#1c1d21'), roughness: 0.7 });
const matBoton = new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#a3a5a9'), roughness: 0.45, clearcoat: 0.3 });

// Marcas impresas ilegibles: renglones de trazos grises, como letra muy pequeña
function trazos(g, r, x0, y, w, h, color) {
  g.fillStyle = color;
  let x = x0;
  while (x < x0 + w - 3) {
    const lw = Math.min(5 + r() * 15, x0 + w - x);
    g.fillRect(x, y, lw, h);
    x += lw + 3 + r() * 3;
  }
}
function rotulo(tipo, n, seed) {
  const c = document.createElement('canvas'); c.width = 128 * n; c.height = 320;
  const g = c.getContext('2d'); const r = prng(seed); const W = c.width;
  const gris = 'rgba(100,103,110,0.75)', claro = 'rgba(128,131,138,0.5)';
  g.clearRect(0, 0, W, 320);
  // calibre (como «C16») bajo el testigo, y un renglón; abajo, tres o cuatro renglones de letra pequeña
  const cx = tipo === 'general' ? W / 2 + 40 : tipo === 'diferencial' ? W / 2 + 8 : W / 2;
  trazos(g, r, cx - 16, 54, 32, 9, gris);
  trazos(g, r, 16, 74, W - 32, 4, claro);
  trazos(g, r, 16, 244, W - 32, 4, claro);
  trazos(g, r, 16, 255, W - 48, 4, claro);
  trazos(g, r, 16, 266, W - 40, 4, claro);
  if (n > 1) trazos(g, r, 16, 277, W - 70, 4, claro);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------- Modelo ----------
const model = new THREE.Group();
const ev = new Evaluator(); ev.attributes = ['position', 'normal']; ev.useGroups = false;

// Marco que asoma de la pared
{
  const s = rrect(FW, FH, FR); s.holes.push(rrect(OW, OH, OR, 0, 0, new THREE.Path()));
  model.add(new THREE.Mesh(slab(s, FT, 0.0045, 5, 28), matMarco));
}

// Tapa interior con la ventana de los aparatos, y sus cuatro tornillos de cuarto de vuelta
{
  const s = rrect(OW - 0.001, OH - 0.001, OR - 0.0005); s.holes.push(rrect(WW, WH, 0.0015, 0, WY, new THREE.Path()));
  const tapa = new THREE.Mesh(slab(s, 0.006, 0.0012, 3, 16), matTapa); tapa.position.z = -0.004; model.add(tapa);
  for (const [x, y] of [[-0.147, 0.102], [0.147, 0.102], [-0.147, -0.102], [0.147, -0.102]]) {
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0046, 0.0018, 40), matTapa);
    cab.rotation.x = Math.PI / 2; cab.position.set(x, y, 0.0029); model.add(cab);
    const ran = new THREE.Mesh(new THREE.BoxGeometry(0.0056, 0.0009, 0.0008), matRanura);
    ran.position.set(x, y, 0.0037); ran.rotation.z = rad(30); model.add(ran);
  }
}

// Aparatos sobre el carril DIN (el carril queda detrás de la tapa)
const DISP = [['general', 2], ['diferencial', 2], ...Array.from({ length: 8 }, () => ['magneto', 1]), ['ciega', 2]];
const aparatos = [];
{
  let m0 = 0;
  for (const [tipo, n] of DISP) { aparatos.push({ tipo, n, x: -NMOD * MOD / 2 + (m0 + n / 2) * MOD }); m0 += n; }
}
const palancas = [];
aparatos.forEach((a, i) => {
  const w = a.n * MOD - 0.0006;
  if (a.tipo === 'ciega') {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, NH, 0.0068, 2, 0.0009), matTapa);
    b.position.set(a.x, WY, -0.0011); model.add(b);
    return;
  }
  const nariz = new THREE.Mesh(new RoundedBoxGeometry(w, NH, NZ1 - NZ0, 3, 0.0013), matAparato);
  nariz.position.set(a.x, WY, (NZ0 + NZ1) / 2); model.add(nariz);
  // rótulo impreso
  const tex = rotulo(a.tipo, a.n, 11 + i * 7);
  const deca = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.0016, NH - 0.0016), new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.35, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  deca.position.set(a.x, WY, NZ1 + 0.00006); model.add(deca);
  // palanca (en los de 2 polos, dos palancas unidas por un puente) y su ranura oscura;
  // gira sobre un eje horizontal dentro del aparato: abajo = apagado, arriba = encendido
  const polos = a.n > 1 ? [-0.009, 0.009] : [0];
  const piv = new THREE.Group(); piv.position.set(a.x, WY - 0.0006, 0.003);
  for (const dx of polos) {
    const ran = new THREE.Mesh(new RoundedBoxGeometry(0.0102, 0.0165, 0.0012, 2, 0.0005), matRanura);
    ran.position.set(a.x + dx, WY - 0.0006, NZ1 + 0.0001); model.add(ran);
    const pg = new RoundedBoxGeometry(0.0078, 0.0068, 0.0152, 3, 0.0021); pg.translate(dx, 0, 0.0076);
    piv.add(new THREE.Mesh(pg, matPalanca));
  }
  if (a.n > 1) { const pu = new RoundedBoxGeometry(0.0255, 0.0036, 0.0042, 2, 0.0013); pu.translate(0, 0, 0.0128); piv.add(new THREE.Mesh(pu, matPalanca)); }
  model.add(piv);
  // testigo de posición: se ilumina cálido al encender
  const mi = new THREE.MeshStandardMaterial({ color: new THREE.Color('#2b2521'), roughness: 0.35, emissive: new THREE.Color('#ff8a4c'), emissiveIntensity: 0 });
  const ind = new THREE.Mesh(new RoundedBoxGeometry(0.0058, 0.0024, 0.0009, 2, 0.0003), mi);
  ind.position.set(a.x + (a.n > 1 ? -0.0075 : 0), WY + 0.0172, NZ1 + 0.0002); model.add(ind);
  // botón de prueba del diferencial
  if (a.tipo === 'diferencial') {
    const bt = new THREE.Mesh(new RoundedBoxGeometry(0.0054, 0.0054, 0.0032, 2, 0.0009), matBoton);
    bt.position.set(a.x + 0.0095, WY + 0.0166, NZ1 + 0.0010); model.add(bt);
  }
  palancas.push({ piv, mi, x: a.x });
});

// Portaetiquetas sobre la ventana: etiquetas de papel con letra ilegible, bajo plástico brillante
{
  const c = document.createElement('canvas'); c.width = 2048; c.height = 96;
  const g = c.getContext('2d'); const r = prng(3);
  g.fillStyle = '#f3f3ef'; g.fillRect(0, 0, 2048, 96);
  const px = 2048 / (NMOD * MOD);
  let m0 = 0;
  for (const [tipo, n] of DISP) {
    const x0 = (m0 * MOD) * px, x1 = ((m0 + n) * MOD) * px;
    g.fillStyle = 'rgba(150,152,158,0.55)'; g.fillRect(x1 - 1.5, 10, 3, 76);
    if (tipo !== 'ciega') trazos(g, r, x0 + 14, 40, (x1 - x0) * (0.45 + r() * 0.35), 12, 'rgba(78,80,88,0.8)');
    m0 += n;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const et = new THREE.Mesh(new THREE.PlaneGeometry(NMOD * MOD, 0.0105), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.06 }));
  et.position.set(0, LY, 0.0031); model.add(et);
  const marco = rrect(WW + 0.002, 0.0135, 0.0012, 0, LY); marco.holes.push(rrect(NMOD * MOD, 0.0105, 0.0006, 0, LY, new THREE.Path()));
  const pm = new THREE.Mesh(slab(marco, 0.0016, 0.0005, 2, 8), matTapa); pm.position.z = 0.0021; model.add(pm);
}

// Puerta: placa blanca con un reborde por dentro y una ranura vertical de tirador junto al canto derecho
const bisagra = new THREE.Group(); bisagra.position.set(HX, 0, HZ); model.add(bisagra);
{
  let b = new Brush(slab(rrect(DW, DH, DR), DT, 0.004, 5, 28)); b.updateMatrixWorld();
  const bol = new Brush(slab(rrect(DW - 0.02, DH - 0.02, 0.004), 0.009, 0)); bol.position.z = -0.001; bol.updateMatrixWorld();
  b = ev.evaluate(b, bol, SUBTRACTION);
  const tir = new Brush(plain(new RoundedBoxGeometry(0.0036, 0.066, 0.0064, 3, 0.0017))); tir.position.set(DW / 2 - 0.013, 0, DT); tir.updateMatrixWorld();
  b = ev.evaluate(b, tir, SUBTRACTION);
  const puerta = new THREE.Mesh(b.geometry, matPuerta);
  puerta.position.set(-HX, 0, -DT); // la puerta cerrada queda centrada, de z = DZ a DZ + DT
  bisagra.add(puerta);
}
// Nudillos de la bisagra
for (const y of [-0.078, 0.078]) {
  const k = new THREE.Mesh(new THREE.CylinderGeometry(0.0029, 0.0029, 0.026, 32), matMarco);
  k.position.set(HX, y, HZ); model.add(k);
}

// ---------- Escena y luces ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color('#000');
scene.add(model);
const E = estudio(scene);
E.luz('rimR', '#dce7ff', 0.12, 0.7, [0.6, 0.04, 0.05], [0.18, 0.0, 0.012], 7);
E.luz('rimL', '#dce7ff', 0.12, 0.7, [-0.6, 0.04, 0.05], [-0.18, 0.0, 0.012], 5);
E.luz('rimTop', '#e4ecff', 0.8, 0.08, [0.0, 0.5, 0.035], [0.0, 0.13, 0.012], 4);
// Luz principal alta y cercana: en la tapa (plana) deja un degradado, más claro arriba, como en Clima
E.luz('key', '#ffffff', 1.0, 0.35, [-0.25, 0.55, 0.5], [0, -0.04, 0], 4.5);
E.luz('fill', '#f2f6ff', 1.6, 0.6, [0.5, -0.5, 1.4], [0, 0, 0], 0.45);
E.luz('sweep', '#ffffff', 0.025, 0.7, [-0.6, 0.0, 0.55], [0, 0, 0], 18);
// Reflejo cálido: un foco diminuto por palanca, arriba y delante; en la palanca (lacada) deja un brillo pequeño
const GLINT = 0.009;
const glints = palancas.map((p) => {
  const l = new THREE.SpotLight('#ffb070', 0, 0.3, rad(7), 0.7, 2);
  l.position.set(p.x, WY + 0.055, 0.07); l.target.position.set(p.x, WY - 0.0006, 0.012);
  scene.add(l); scene.add(l.target);
  return l;
});

// ---------- Guion: estado para un progreso t de 0 a 1 ----------
const T0 = 0.565, PASO = 0.0165, DUR = 0.026; // palancas: una tras otra, de izquierda a derecha
function state(t, aspect) {
  const portrait = aspect < 1;
  // El titular (dos líneas) llega al 38 % del fotograma en un portátil de 1280 × 800 y al 24 % en un móvil pequeño:
  // el cuadro empieza siempre por debajo (ordenador ≥ 40 %, móvil ≥ 28 %). De frente, cuadro y puerta abierta centrados.
  const C0 = portrait ? { tg: [0.1, 0.05, 0.02], az: 46, el: 12, fw: 0.36 } : { tg: [0.12, 0.15, 0.02], az: 46, el: 12, fw: 0.44 };
  const C1 = portrait ? { tg: [0.08, 0.03, 0.02], az: 38, el: 11, fw: 0.44 } : { tg: [0.1, 0.14, 0.02], az: 38, el: 11, fw: 0.56 };
  const M = portrait ? { tg: [0.01, 0.02, 0.02], az: 22, el: 6, fw: 0.65 } : { tg: [0.02, 0.09, 0.02], az: 22, el: 6, fw: 1.0 };
  const F = portrait ? { tg: [-0.05, 0.02, 0.02], az: 0, el: -1, fw: 0.7 } : { tg: [-0.06, 0.1, 0.02], az: 0, el: -1, fw: 1.1 };
  const drop = portrait ? 0.07 : 0.012;
  const mix = (A, B, k) => ({ tg: A.tg.map((v, j) => lerp(v, B.tg[j], k)), az: lerp(A.az, B.az, k), el: lerp(A.el, B.el, k), fw: lerp(A.fw, B.fw, k) });
  const curva = (A, P, B, u) => { const q = (a, p, b) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * p + u * u * b; return { tg: A.tg.map((v, j) => q(v, P.tg[j], B.tg[j])), az: q(A.az, P.az, B.az), el: q(A.el, P.el, B.el), fw: q(A.fw, P.fw, B.fw) }; };
  const ctrl = (A, Mi, B) => ({ tg: Mi.tg.map((v, j) => 2 * v - (A.tg[j] + B.tg[j]) / 2), az: 2 * Mi.az - (A.az + B.az) / 2, el: 2 * Mi.el - (A.el + B.el) / 2, fw: 2 * Mi.fw - (A.fw + B.fw) / 2 });
  const F2 = { ...F, el: -1.5, fw: F.fw * 0.99 };
  const F3 = { ...F2, tg: [F.tg[0], F.tg[1] + drop, F.tg[2]] };
  let cam;
  if (t <= 0.25) cam = mix(C0, C1, t / 0.25);
  else if (t <= 0.55) cam = curva(C1, ctrl(C1, M, F), F, inOut((t - 0.25) / 0.3));
  else if (t <= 0.8) cam = mix(F, F2, inOut((t - 0.55) / 0.25));
  else cam = mix(F2, F3, inOut((t - 0.8) / 0.2));
  const pal = palancas.map((_, j) => lerp(rad(32), rad(-32), inOut(clamp((t - (T0 + j * PASO)) / DUR))));
  const enc = palancas.map((_, j) => ss(T0 + j * PASO + DUR * 0.75, T0 + j * PASO + DUR * 1.25, t));
  const cal = palancas.map((_, j) => bump(T0 + j * PASO - DUR * 0.2, T0 + j * PASO + DUR * 1.3, t));
  return {
    ...cam,
    puerta: rad(105) * inOut(clamp((t - 0.3) / 0.25)),
    pal, enc, cal,
    rim: lerp(0.14, 1, ss(0, 0.22, t)), rimL: ss(0.3, 0.55, t),
    key: ss(0.28, 0.52, t), fill: ss(0.3, 0.56, t),
    env: lerp(0.06, 1, ss(0.26, 0.56, t)),
    sx: lerp(-0.6, 0.6, ss(0.735, 0.805, t)), sweep: bump(0.735, 0.805, t),
    bloomTh: lerp(1.6, 2.6, ss(0.5, 0.7, t)),
  };
}

// ---------- Render ----------
function frame(t) {
  const s = state(t, E.cfg.aspect);
  E.encuadrar(s);
  bisagra.rotation.y = -s.puerta;
  palancas.forEach((p, j) => { p.piv.rotation.x = s.pal[j]; p.mi.emissiveIntensity = 2.4 * s.enc[j]; glints[j].intensity = GLINT * s.cal[j]; });
  E.mover('sweep', [s.sx, 0.0, 0.55], [s.sx * 0.7, WY, 0]);
  E.render({ rimR: s.rim, rimL: s.rimL, rimTop: s.rim, key: s.key, fill: s.fill, sweep: s.sweep }, s.env, s.bloomTh);
  return s;
}

window.KS = {
  setup: (o) => E.setup(o),
  render(t, type = 'image/png') { frame(t); return E.renderer.domElement.toDataURL(type); },
  state: (t) => state(t, E.cfg.aspect),
};
window.KS_READY = true;
