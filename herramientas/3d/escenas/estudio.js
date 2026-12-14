// Estudio común de «Luz» y «Agua»: el mismo aspecto que Clima (fondo negro puro, luces de área
// frías, entorno hecho con los mismos paneles de luz, oclusión ambiental, bloom suave, tono neutro
// y una viñeta en los bordes). Clima tiene su copia propia en clima.js y no depende de este archivo.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

RectAreaLightUniformsLib.init();

// ---------- Utilidades ----------
export const mm = (v) => v / 1000;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const outQ = (k) => 1 - (1 - k) * (1 - k);
export const bump = (a, b, x) => { const k = clamp((x - a) / (b - a)); return Math.sin(Math.PI * k) ** 2; }; // 0 → 1 → 0
export const rad = THREE.MathUtils.degToRad;
export function prng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Rectángulo de esquinas redondeadas (arcos de verdad), centrado en (cx, cy)
export function rrect(w, h, r, cx = 0, cy = 0, path = new THREE.Shape()) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  path.moveTo(x0 + r, y0); path.lineTo(x1 - r, y0); path.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x1, y1 - r); path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  path.lineTo(x0 + r, y1); path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x0, y0 + r); path.absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, false);
  return path;
}

// Placa: extruye una forma del plano x-y hacia +z (de z = 0 a z = t) con los cantos redondeados
export function slab(shape, t, bevel = 0, segs = 4, curveSegments = 18) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(1e-5, t - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelOffset: -bevel, bevelSegments: segs, curveSegments, steps: 1,
  });
  g.deleteAttribute('uv');
  if (!(bevel > 0)) return g;
  g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-7);
  m.computeVertexNormals();
  m.translate(0, 0, bevel);
  return m;
}
export const plain = (g) => { g.deleteAttribute('uv'); return g; };

// Blanco de producto (el mismo de Clima)
export const blanco = (o = {}) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color('#f0f0ed'), roughness: 0.32, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.2, specularIntensity: 0.6, ...o });

// ---------- Estudio: luces, entorno, cámara y revelado ----------
export function estudio(scene) {
  const lights = {};
  const envScene = new THREE.Scene(); envScene.background = new THREE.Color('#000');
  // Luz de área + su panel emisivo en el entorno (para que los reflejos la muestren)
  const luz = (name, color, w, h, pos, look, peak) => {
    const l = new THREE.RectAreaLight(color, 0, w, h); l.position.set(...pos); l.lookAt(...look); scene.add(l);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color('#000'), side: THREE.DoubleSide }));
    m.position.copy(l.position); m.quaternion.copy(l.quaternion); envScene.add(m);
    lights[name] = { light: l, panel: m, color: new THREE.Color(color), peak };
    return l;
  };
  const mover = (name, pos, look) => {
    const v = lights[name]; v.light.position.set(...pos); v.light.lookAt(...look);
    v.panel.position.copy(v.light.position); v.panel.quaternion.copy(v.light.quaternion);
  };
  let renderer, camera, composer, pmrem, envRT, bloom, cfg;

  function setup({ width, height, aspect }, encima = []) {
    cfg = { width, height, aspect };
    renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1); renderer.setSize(width, height);
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(renderer.domElement);
    pmrem = new THREE.PMREMGenerator(renderer);
    camera = new THREE.PerspectiveCamera(aspect < 1 ? 30 : 24, aspect, 0.01, 40);
    const rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(1); composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    const gtao = new GTAOPass(scene, camera, width, height);
    gtao.output = GTAOPass.OUTPUT.Default;
    gtao.blendIntensity = 0.9;
    gtao.updateGtaoMaterial({ radius: 0.025, distanceExponent: 1.5, thickness: 1.2, scale: 1, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
    gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: 16 });
    composer.addPass(gtao);
    for (const s of encima) { const p = new RenderPass(s, camera); p.clear = false; p.clearDepth = false; composer.addPass(p); }
    bloom = new UnrealBloomPass(new THREE.Vector2(width, height), 0.25, 0.35, 1.6);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const finish = new ShaderPass({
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

  // Coloca la cámara: mira a tg desde el acimut az y la elevación el (grados), con fw metros de ancho de encuadre
  // (window.KS_CAM, si existe, la sustituye: cámara de inspección para las pruebas; ver README)
  function encuadrar(cam) {
    const { tg, az, el, fw } = window.KS_CAM || cam;
    const d = (fw / 2) / (Math.tan(rad(camera.fov / 2)) * camera.aspect);
    const t = new THREE.Vector3(...tg);
    const dir = new THREE.Vector3(Math.sin(rad(az)) * Math.cos(rad(el)), Math.sin(rad(el)), Math.cos(rad(az)) * Math.cos(rad(el)));
    camera.position.copy(t).addScaledVector(dir, d); camera.lookAt(t); camera.updateMatrixWorld();
  }

  function render(niveles, env, bloomTh) {
    for (const [k, v] of Object.entries(lights)) {
      const n = niveles[k] || 0;
      v.light.intensity = v.peak * n;
      v.panel.material.color.copy(v.color).multiplyScalar(v.peak * n * 0.12);
    }
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(envScene, 0.03, 0.1, 20);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42 * env;
    bloom.threshold = bloomTh;
    composer.render();
  }

  return { lights, luz, mover, setup, encuadrar, render, get camera() { return camera; }, get cfg() { return cfg; }, get renderer() { return renderer; } };
}
