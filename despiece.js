/* Despieces: Climatización, Electricidad, Fontanería y Energía solar.
   Al llegar, el aparato está desmontado, con todas sus piezas flotando a la vez; al bajar, cada una va a su sitio.
   Cada pieza es una imagen suelta (renderizada con luz de verdad y fondo transparente) y aquí solo se mueve:
   · el scroll decide dónde está cada pieza, siempre igual al bajar y al subir; nunca se monta solo;
   · sin scroll, las piezas que aún no han encajado suben, bajan y giran un poco, cada una a su ritmo, y su texto va con ellas;
   · al encajar una pieza se funde con la imagen del montaje (m_1, m_2…), que ya trae sus sombras;
   · los textos son HTML (vienen escritos en la página) y las líneas SVG, siguiendo a su pieza;
   · al final el aparato se enciende (ver «final» en cada escena).
   En vertical (móvil) los textos salen de uno en uno, siempre en el mismo sitio, encima de las piezas.
   Las imágenes y sus posiciones (capas.json) las hace herramientas/3d/despiece. Se descargan con la cola de script.js:
   primero las piezas sueltas de la sección que está cerca y después los pasos del montaje. */
(function () {
  "use strict";
  const K = window.KARIM;
  if (!K || !window.fetch) return;
  const { clamp, reduce } = K;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const NS = "http://www.w3.org/2000/svg";

  // Afín que lleva tres puntos a otros tres: para girar la lama entre dos ángulos ya renderizados
  const afin = (a, b) => {
    const [x0, y0] = a[0], [x1, y1] = a[1], [x2, y2] = a[2], d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    const f = (k) => { const u = b[1][k] - b[0][k], v = b[2][k] - b[0][k]; const m = (u * (y2 - y0) - v * (y1 - y0)) / d, n = (v * (x1 - x0) - u * (x2 - x0)) / d; return [m, n, b[0][k] - m * x0 - n * y0]; };
    const [A, C, E] = f(0), [B, F, G] = f(1); return [A, B, C, F, E, G];
  };
  const dos = (a) => `l_${String(a).padStart(2, "0")}`;
  // Final del split: 22° en la pantalla, la lama se abre (cinco ángulos renderizados, fundidos y girados) y sale aire
  const finSplit = ({ q, fin, D, C, Sc, imgs, vis, fijar }) => {
    const enc = ss(fin + 0.05, fin + 0.1, q), giro = 60 * ss(fin + 0.1, fin + 0.34, q), A = D.angulos;
    fijar("encendido", enc);
    let j = A.length - 2; while (j > 0 && giro < A[j]) j--;
    const mix = clamp((giro - A[j]) / (A[j + 1] - A[j])), g5 = clamp(Math.floor(giro / 5), 0, 11), f5 = giro / 5 - g5, a5 = D.lama[g5 * 5], b5 = D.lama[g5 * 5 + 5];
    const pt = a5.map((p, i) => [lerp(p[0], b5[i][0], f5), lerp(p[1], b5[i][1], f5)]);
    A.forEach((g, i) => {
      const im = imgs[dos(g)], o = enc * (i === j ? (mix < 0.75 ? 1 : 0) : i === j + 1 ? ss(0.25, 0.75, mix) : 0);
      vis(im, o); if (o <= 0.002) return;
      const c = D.capas[dos(g)], [a, b, c_, d, e, f] = afin(D.lama[g], pt), k = Sc / im._b;
      im.style.transform = `matrix(${a * k},${b * k},${c_ * k},${d * k},${C[0] + (a * c.x + c_ * c.y + e) * Sc},${C[1] + (b * c.x + d * c.y + f) * Sc})`;
    });
    return ss(fin + 0.24, fin + 0.5, q); // cuánto aire sale
  };

  // Final del cuadro: suben las palancas, de la general a los circuitos, y se enciende la luz
  const finCuadro = ({ q, fin, fijar }) => {
    fijar("p_1", ss(fin + 0.08, fin + 0.11, q)); fijar("p_2", ss(fin + 0.2, fin + 0.23, q)); fijar("p_3", ss(fin + 0.32, fin + 0.35, q)); fijar("encendido", ss(fin + 0.42, fin + 0.62, q));
    return 0;
  };
  // Final del grifo: la maneta sube (tres ángulos renderizados) y cae el agua
  const abre = (q, fin) => 3 * ss(fin + 0.08, fin + 0.3, q);
  const finGrifo = ({ q, fin, imgs, fijar, ult }) => {
    const g = conLaManeta({ q, fin, imgs }) ? abre(q, fin) : 0; [1, 2, 3].forEach((i) => fijar(`a_${i}`, g >= i - 0.5 && (i === 3 || g < i + 0.5) ? 1 : 0)); if (g >= 0.5) fijar(ult, 0);
    return ss(fin + 0.16, fin + 0.42, q);
  };
  // Final de las placas: sale el sol y la corriente recorre los cables
  const finPlacas = ({ q, fin, fijar }) => { fijar("encendido", ss(fin + 0.06, fin + 0.4, q)); return ss(fin + 0.3, fin + 0.5, q); };
  // ¿Cuándo hay ya una sola imagen que lo cubre todo? En el split y el cuadro, con la última pieza (la carcasa, la tapa);
  // en el grifo y las placas la última pieza es pequeña: hay que esperar a la maneta abierta y al sol
  const conLaUltima = ({ q, fin, imgs, ult }) => q > fin + 0.035 && imgs[ult]._lista;
  const conLaManeta = ({ q, fin, imgs }) => abre(q, fin) >= 0.5 && [1, 2, 3].every((i) => imgs[`a_${i}`]._lista);
  const conElSol = ({ q, fin, imgs }) => q >= fin + 0.4 && imgs.encendido._lista;

  /* ESCENAS. piezas: en el orden en que se montan, de dentro hacia fuera; cada una con sus capas y desde dónde entra (metros).
     modo h (ordenador, sobre 1440 × 900) y v (móvil, sobre 390 × 664), en píxeles desde el centro:
     capas: [x, y, escala, giro]; etiquetas: ancla (punto de la pieza, en metros desde su centro) y alto del poste.
     Tiempos (empieza, paso, viaje…) en pantallas de scroll desde que la sección se queda fija; negativo: aún está entrando. */
  // El aire del split: dónde cae la simulación (metros desde el centro del aparato) y los datos de su tira (los da herramientas/3d/cerca/niebla-tira.mjs)
  const AIRE = { region: [-0.95, -0.15, 0.5, 0.7], n: 48, cols: 8, tope: 0.01683, vm: 0.5416, paso: 0.1, boca: [0.62, 0.32], fuerza: 60 };
  const ESCENAS = {
    clima: {
      carpeta: "/img/3d/clima-2", base: "s_chasis",
    piezas: [
        { id: "turbina", capas: ["s_turbina"], entra: [-0.10, 0.05] },
        { id: "motor", capas: ["s_motor"], entra: [0.12, 0.016] },
        { id: "bateria", capas: ["s_bateria"], entra: [-0.05, -0.12] },
        { id: "bandeja", capas: ["s_bandeja"], entra: [-0.07, 0.09] },
        { id: "placa", capas: ["s_placa"], entra: [-0.02, 0.10] },
        { id: "lamas", capas: ["s_aletas", "s_lama"], entra: [-0.07, 0.10] },
        { id: "filtros", capas: ["s_filtro_i", "s_filtro_d"], entra: [-0.05, -0.12] },
        { id: "carcasa", capas: ["s_carcasa"], entra: [-0.16, 0.07] },
      ],
    modo: {
        h: {
          ref: [1440, 900], S: 575, pista: 4.2, texto: "poste",
          grupo: { z: 0.72, y: 150, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16], vuelve: [2.3, 2.56] },
          base: [16, 30, 1, 0], fin: { x: -17, y: 88, S: 960 }, crece: [0.55, 2.3, 1.9],
          textos: [-0.12, 0.012, 0.12], empieza: 0.55, paso: 0.2, viaje: 0.34,
          capas: {
            s_filtro_i: [-530, -226, 1, 0], s_filtro_d: [-352, -204, 1, 0], s_turbina: [-440, 12, 1, 0], s_carcasa: [-434, 284, 1, 0],
            s_bateria: [18, -212, 1, 0], s_aletas: [30, 262, 1, 0], s_lama: [52, 332, 1, 0],
            s_placa: [350, -196, 1.3, 0], s_motor: [540, -52, 1.5, 0], s_bandeja: [464, 226, 1, 0],
          },
          etiquetas: {
            filtros: { ancla: ["s_filtro_i", -0.11, -0.098], alto: 66 }, turbina: { ancla: ["s_turbina", -0.245, -0.055], alto: 66 }, carcasa: { ancla: ["s_carcasa", -0.31, -0.168], alto: 66, pronto: 1 },
            bateria: { ancla: ["s_bateria", -0.29, -0.135], alto: 66 }, lamas: { ancla: ["s_aletas", -0.29, -0.052], alto: 62 },
            placa: { ancla: ["s_placa", -0.045, -0.098], alto: 66 }, motor: { ancla: ["s_motor", -0.005, -0.06], alto: 66 }, bandeja: { ancla: ["s_bandeja", -0.27, -0.058], alto: 66 },
          },
        },
        v: {
          ref: [390, 664], S: 303, pista: 5.1, texto: "zona", alto: 1.24,
          grupo: { z: 0.76, y: 96, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16], vuelve: [3.62, 3.84] },
          base: [35, -136, 1, 0], fin: { x: -7, y: 78, S: 398 }, crece: [0.2, 3.5, 1],
          empieza: 0.14, paso: 0.42, lee: 0.2, viaje: 0.24, atenua: 0.36,
          capas: {
            s_turbina: [-56, -70, 1, 0], s_motor: [116, -50, 1.4, 0], s_bateria: [-40, -3, 1, 0], s_placa: [131, 32, 1.2, 0], s_bandeja: [-6, 63, 1, 0],
            s_aletas: [-26, 92, 1, 0], s_lama: [-20, 119, 1, 0], s_filtro_i: [-91, 162, 1, 0], s_filtro_d: [11, 176, 1, 0], s_carcasa: [-31, 264, 1, 0],
          },
          etiquetas: {
            turbina: { ancla: ["s_turbina", -0.285, -0.03] }, motor: { ancla: ["s_motor", 0.047, 0.0], lado: "d" }, bateria: { ancla: ["s_bateria", -0.352, 0.0] },
            bandeja: { ancla: ["s_bandeja", -0.33, -0.05] }, placa: { ancla: ["s_placa", 0.066, 0.02], lado: "d" }, lamas: { ancla: ["s_lama", -0.345, -0.05] },
            filtros: { ancla: ["s_filtro_i", -0.17, 0] }, carcasa: { ancla: ["s_carcasa", -0.42, 0] },
          },
        },
      },
      // 22° en la pantalla, la lama se abre y sale aire
      final: { capas: (D) => ["encendido", ...D.angulos.map(dos)], pintar: finSplit, tapa: conLaUltima, flujo: "aire" },
    },
    cuadro: {
      carpeta: "/img/3d/cuadro-1", base: "s_caja", corte: 1250,
      piezas: [
        { id: "caja", base: true, capas: [] },
        { id: "carril", capas: ["s_carril"], entra: [-0.10, 0.04] },
        { id: "general", capas: ["s_general"], entra: [-0.10, 0.045] },
        { id: "sobre", capas: ["s_sobre"], entra: [-0.10, 0.045] },
        { id: "diferencial", capas: ["s_diferencial"], entra: [-0.10, 0.045] },
        { id: "magnetos", capas: ["s_magnetos"], entra: [-0.10, 0.045] },
        { id: "cableado", capas: ["s_cableado"], entra: [-0.12, 0.05] },
        { id: "tapa", capas: ["s_tapa"], entra: [-0.16, 0.07] },
      ],
      modo: {
        h: {
          ref: [1440, 900], S: 520, pista: 4.0, texto: "poste",
          grupo: { z: 0.72, y: 150, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [-10, 142, 1, 0], fin: { x: -4, y: 158, S: 690 }, crece: [0.55, 2.1, 1.9],
          textos: [-0.12, 0.012, 0.12], empieza: 0.55, paso: 0.2, viaje: 0.34,
          capas: {
            s_general: [-572, -252, 1.25, 0], s_sobre: [-268, -252, 1.25, 0], s_diferencial: [118, -252, 1.25, 0], s_magnetos: [470, -252, 1.2, 0],
            s_carril: [-466, -66, 1, 0], s_cableado: [-470, 214, 0.86, 0], s_tapa: [452, 142, 1, 0],
          },
          etiquetas: {
            general: { ancla: ["s_general", -0.052, -0.085], alto: 62 }, sobre: { ancla: ["s_sobre", -0.05, -0.085], alto: 62 }, diferencial: { ancla: ["s_diferencial", -0.05, -0.085], alto: 62 }, magnetos: { ancla: ["s_magnetos", -0.10, -0.092], alto: 62, tras: "diferencial" },
            carril: { ancla: ["s_carril", -0.215, -0.045], alto: 62 }, cableado: { ancla: ["s_cableado", -0.17, -0.33], alto: 60 }, caja: { ancla: ["s_caja", -0.29, -0.275], alto: 66 }, tapa: { ancla: ["s_tapa", -0.27, -0.285], alto: 66, pronto: 1 },
          },
        },
        v: {
          ref: [390, 664], S: 292, pista: 5.1, texto: "zona", alto: 1.2,
          grupo: { z: 0.76, y: 96, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [-78, 74, 0.86, 0], fin: { x: 0, y: 84, S: 480 }, crece: [0.6, 3.5, 1],
          empieza: 0.14, paso: 0.42, lee: 0.2, viaje: 0.24, atenua: 0.36,
          capas: {
            s_general: [-112, -140, 1.55, 0], s_sobre: [-42, -140, 1.55, 0], s_diferencial: [28, -140, 1.55, 0], s_magnetos: [118, -140, 1.45, 0],
            s_carril: [6, -44, 1.25, 0], s_tapa: [88, 74, 0.86, 0], s_cableado: [8, 248, 0.82, 0],
          },
          etiquetas: {
            caja: { ancla: ["s_caja", -0.30, 0.0] }, carril: { ancla: ["s_carril", -0.22, -0.01] }, general: { ancla: ["s_general", -0.066, 0.0] }, sobre: { ancla: ["s_sobre", -0.03, -0.098] },
            diferencial: { ancla: ["s_diferencial", 0.03, -0.098], lado: "d" }, magnetos: { ancla: ["s_magnetos", 0.115, 0.0], lado: "d" }, cableado: { ancla: ["s_cableado", -0.17, 0.05] }, tapa: { ancla: ["s_tapa", 0.285, 0.0], lado: "d" },
          },
        },
      },
      // suben las palancas y se enciende la luz
      final: { capas: () => ["p_1", "p_2", "p_3", "encendido"], pintar: finCuadro, tapa: conLaUltima },
    },
    grifo: {
      carpeta: "/img/3d/grifo-1", base: "s_cuerpo", corte: 1000,
      piezas: [
        { id: "cuerpo", base: true, capas: [] },
        { id: "juntas", capas: ["s_juntas"], entra: [0, 0.10] },
        { id: "latiguillos", capas: ["s_latiguillos"], entra: [0, 0.14] },
        { id: "llaves", capas: ["s_llaves"], entra: [0, 0.10] },
        { id: "cartucho", capas: ["s_cartucho"], entra: [0, -0.15] },
        { id: "maneta", capas: ["s_maneta"], entra: [0.02, -0.13] },
        { id: "aireador", capas: ["s_aireador"], entra: [0, 0.08] },
      ],
      modo: {
        h: {
          ref: [1440, 900], S: 600, pista: 3.8, texto: "poste",
          grupo: { z: 0.72, y: 150, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [10, 4, 1.5, 0], fin: { x: 0, y: 176, S: 600 }, crece: [0.55, 1.9, 1.1],
          textos: [-0.12, 0.012, 0.12], empieza: 0.55, paso: 0.2, viaje: 0.34,
          capas: {
            s_cartucho: [-500, -206, 2.3, 0], s_maneta: [150, -262, 1.45, 0], s_aireador: [474, -196, 3.2, 0], s_juntas: [-478, 176, 2.0, 0], s_latiguillos: [446, 178, 1.15, 0], s_llaves: [-70, 300, 1.25, 0],
          },
          etiquetas: {
            cartucho: { ancla: ["s_cartucho", -0.034, -0.03], alto: 90 }, maneta: { ancla: ["s_maneta", -0.095, -0.004], alto: 88 }, aireador: { ancla: ["s_aireador", -0.019, -0.012], alto: 66 }, juntas: { ancla: ["s_juntas", -0.043, -0.055], alto: 76 },
            latiguillos: { ancla: ["s_latiguillos", -0.012, -0.215], alto: 60 }, llaves: { ancla: ["s_llaves", -0.165, 0.012], alto: 126 }, cuerpo: { ancla: ["s_cuerpo", -0.148, -0.02], alto: 72, lado: "i" },
          },
        },
        v: {
          ref: [390, 664], S: 330, pista: 4.7, texto: "zona", alto: 1.2,
          grupo: { z: 0.76, y: 96, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [14, -46, 1.35, 0], fin: { x: 6, y: 126, S: 404 }, crece: [0.6, 3.1, 1],
          empieza: 0.14, paso: 0.42, lee: 0.2, viaje: 0.24, atenua: 0.36,
          capas: {
            s_cartucho: [-112, -146, 2.0, 0], s_maneta: [16, -166, 1.3, 0], s_aireador: [132, -140, 3.0, 0], s_juntas: [-96, 92, 1.8, 0], s_latiguillos: [66, 128, 1.05, 0], s_llaves: [-34, 268, 1.2, 0],
          },
          etiquetas: {
            cuerpo: { ancla: ["s_cuerpo", -0.158, -0.01] }, juntas: { ancla: ["s_juntas", -0.05, 0.0] }, latiguillos: { ancla: ["s_latiguillos", 0.125, 0.10], lado: "d" }, llaves: { ancla: ["s_llaves", -0.18, 0.02] },
            cartucho: { ancla: ["s_cartucho", -0.04, 0.0] }, maneta: { ancla: ["s_maneta", 0.105, -0.036], lado: "d" }, aireador: { ancla: ["s_aireador", 0.023, 0.0], lado: "d" },
          },
        },
      },
      // la maneta sube y sale agua
      final: { capas: () => ["a_1", "a_2", "a_3"], pintar: finGrifo, tapa: conLaManeta, flujo: "agua" },
    },
    placas: {
      carpeta: "/img/3d/placas-1", base: "s_estructura",
      piezas: [
        { id: "estructura", base: true, capas: [] },
        { id: "modulos", capas: ["s_modulo_1", "s_modulo_2", "s_modulo_3"], entra: [-0.02, -0.13] },
        { id: "cableado", capas: ["s_cableado"], entra: [0, 0.10] },
        { id: "protecciones", capas: ["s_protecciones"], entra: [0.10, 0.02] },
        { id: "bateria", capas: ["s_bateria"], entra: [0.13, 0.02] },
        { id: "inversor", capas: ["s_inversor"], entra: [0.02, -0.14] },
      ],
      modo: {
        h: {
          ref: [1440, 900], S: 800, pista: 3.6, texto: "poste",
          grupo: { z: 0.72, y: 150, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [-352, 190, 0.98, 0], fin: { x: 12, y: 132, S: 1010 }, crece: [0.55, 1.7, 1.2],
          textos: [-0.12, 0.012, 0.12], empieza: 0.55, paso: 0.2, viaje: 0.34,
          capas: {
            s_modulo_1: [-540, -200, 0.86, 0], s_modulo_2: [-316, -184, 0.86, 0], s_modulo_3: [-92, -168, 0.86, 0],
            s_inversor: [196, -222, 1.3, 0], s_bateria: [196, 66, 1.3, 0], s_protecciones: [478, -108, 1.55, 0], s_cableado: [408, 312, 0.8, 0],
          },
          etiquetas: {
            modulos: { ancla: ["s_modulo_1", -0.052, -0.10], alto: 66 }, estructura: { ancla: ["s_estructura", -0.272, -0.10], alto: 96 }, inversor: { ancla: ["s_inversor", -0.066, -0.05], alto: 66 }, bateria: { ancla: ["s_bateria", -0.068, -0.10], alto: 66 },
            protecciones: { ancla: ["s_protecciones", -0.026, -0.09], alto: 66, tras: "inversor" }, cableado: { ancla: ["s_cableado", 0.225, -0.115], alto: 60, lado: "i" },
          },
        },
        v: {
          ref: [390, 664], S: 300, pista: 4.3, texto: "zona", alto: 1.2,
          grupo: { z: 0.76, y: 96, de: -0.34, a: 0.02 }, titulo: { sale: [-0.36, -0.16] },
          base: [-14, -50, 1.15, 0], fin: { x: 4, y: 66, S: 392 }, crece: [0.6, 2.6, 1],
          empieza: 0.14, paso: 0.42, lee: 0.2, viaje: 0.24, atenua: 0.36,
          capas: {
            s_modulo_1: [-104, -166, 1.02, 0], s_modulo_2: [-2, -158, 1.02, 0], s_modulo_3: [100, -150, 1.02, 0],
            s_cableado: [2, 68, 1.05, 0], s_protecciones: [-112, 204, 2.1, 0], s_bateria: [6, 208, 2.0, 0], s_inversor: [120, 186, 2.0, 0],
          },
          etiquetas: {
            estructura: { ancla: ["s_estructura", -0.35, 0.05] }, modulos: { ancla: ["s_modulo_1", -0.14, 0.05] }, cableado: { ancla: ["s_cableado", -0.40, -0.05] },
            protecciones: { ancla: ["s_protecciones", -0.03, -0.04] }, bateria: { ancla: ["s_bateria", 0.02, 0.108], lado: "d" }, inversor: { ancla: ["s_inversor", 0.08, 0.0], lado: "d" },
          },
        },
      },
      // sale el sol y la corriente recorre los cables
      final: { capas: () => ["encendido"], pintar: finPlacas, tapa: conElSol, flujo: "corriente" },
    },
  };

  // ---------- Agua: una columna lisa que se estrecha al caer; brillo en los bordes, vetas que bajan y burbujas del aireador cerca de la boca (sombreador WebGL propio) ----------
  const crearAgua = (lienzo, filas) => {
    const gl = lienzo && lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return null;
    const VS = "attribute vec2 p;attribute vec2 a;varying vec2 v;uniform vec4 c;void main(){v=a;gl_Position=vec4((p.x*c.z+c.x),(p.y*c.w+c.y),0.,1.);}";
    const FS = `precision highp float;varying vec2 v;uniform float t,k;
float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),q.x),q.y);}
void main(){float y=v.y,x=(v.x-.5)*2.;x+=(n(vec2(y*3.-t*2.4,1.7))-.5)*.10*y;float r=abs(x);
float baja=smoothstep(0.,.05,k*1.12-y);float d=1.-smoothstep(.86,1.,r);
float borde=smoothstep(.45,.93,r)*(1.-smoothstep(.93,1.,r));
float veta=n(vec2(x*5.+3.,y*7.-t*7.5))*.55+n(vec2(x*11.,y*15.-t*11.))*.45;
float brillo=exp(-pow((x+.42)*5.5,2.))*.85+exp(-pow((x-.52)*8.,2.))*.4;
float esp=n(vec2(x*16.,y*46.-t*15.))*smoothstep(.34,0.,y)*.55;
float l=borde*.62+brillo*(.55+.6*veta)+veta*.17+esp;
float a=(.13+l)*d*baja*(1.-smoothstep(.55,1.,y));
vec3 c=mix(vec3(.62,.80,.95),vec3(1.),clamp(l,0.,1.));gl_FragColor=vec4(c*a,a);}`;
    const sh = (tp, src) => { const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const u = {}; ["c", "t", "k"].forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
    const NX = 24, NY = 28, g = [], v = []; let W = 0, H = 0, vacio = true;
    const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
    const muestra = (R, i) => { const j = clamp(Math.floor(i), 0, R.length - 2), k = i - j, g = (m) => R[clamp(m, 0, R.length - 1)]; return [0, 1].map((e) => cr(g(j - 1)[e], g(j)[e], g(j + 1)[e], g(j + 2)[e], k)); };
    for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) {
      const fy = y / NY, col = filas.map((fila) => muestra(fila, (x / NX) * (fila.length - 1))), [px, py] = muestra(col, fy * (filas.length - 1)); g.push([px, py, x / NX, fy]);
    }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x, j = i + NX + 1; for (const m of [i, i + 1, j, i + 1, j + 1, j]) v.push(...g[m]); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    ["p", "a"].forEach((a, i) => { const l = gl.getAttribLocation(pr, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, i * 8); });
    return {
      medir(w, h) { W = w; H = h; const d = Math.min(devicePixelRatio || 1, 1.5), a = Math.round(w * d), b = Math.round(h * d); if (lienzo.width !== a || lienzo.height !== b) { lienzo.width = a; lienzo.height = b; gl.viewport(0, 0, a, b); } },
      pintar(t, k, C, S) {
        if (k <= 0) { if (!vacio) { gl.clear(gl.COLOR_BUFFER_BIT); vacio = true; } return; }
        vacio = false; gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(u.c, (C[0] / W) * 2 - 1, 1 - (C[1] / H) * 2, (S / W) * 2, (-S / H) * 2); gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.k, k); gl.drawArrays(gl.TRIANGLES, 0, v.length / 4);
      },
    };
  };
  // ---------- Aire: la misma simulación que en la casa (niebla.js), vista desde la cámara del despiece. Se baja al final, cuando ya está todo lo demás ----------
  const crearAire = (lienzo, carpeta) => {
    const N = K.crearNiebla && K.crearNiebla(lienzo); if (!N) return null; let A = null, W = 1, H = 1, pide = false; const D = AIRE, [x0, y0, x1, y1] = D.region;
    const foto = (n) => { const i = new Image(); i.src = `${carpeta}/${n}.webp`; return (i.decode ? i.decode() : new Promise((si, no) => { i.onload = si; i.onerror = no; })).then(() => i); };
    return {
      trae(luego) { if (pide) return; pide = true; Promise.all([foto("niebla"), foto("niebla-rumbo")]).then((L) => { A = N.carga(L[0], L[1], D); luego(); }).catch(() => { pide = false; }); },
      medir(w, h) { W = w; H = h; const d = Math.min(1, 1200 / Math.max(w, h)); N.medir(Math.round(w * d), Math.round(h * d)); },
      pintar(t, k, C, S) { N.borra(); if (A && k > 0) N.pinta(A, { region: [(C[0] + x0 * S) / W, (C[1] + y0 * S) / H, ((x1 - x0) * S) / W, ((y1 - y0) * S) / H], fase: 0.62 * (t - 0.387 * Math.cos(t * 0.62) - 0.102 * Math.cos(t * 1.37 + 1)), fuerza: D.fuerza, color: [0.72, 0.86, 1], llega: k * 1.3, suelo: 0.17 }); },
    };
  };


  const montar = (sec) => {
    const E0 = ESCENAS[sec.dataset.despiece];
    if (!E0) return;
    // Una pieza con «base: true» es la que recibe a las demás: lleva su texto, pero no viaja
    const PIEZAS = E0.piezas, NP = PIEZAS.length, pri = PIEZAS[0].base ? 1 : 0, ULT = `m_${NP - pri}`, base = E0.carpeta, $ = (s) => sec.querySelector(s);
    const track = $(".scrub__track"), stage = $(".scrub__stage"), caja = $(".despiece__piezas"), svg = $(".despiece__lineas"), titulo = $(".scrub__copy");
    let D = null, M = null, modo = null, juego = "", imgs = {}, listo = false, U = 1, V = 1, W = 0, H = 0, baja = 0, top = 0, alto = 1, aire = null;
    let q = null, activa = false, corre = false, antes = 0, porBajar = [];
    const lineas = {}, textos = {};
    sec.querySelectorAll(".despiece__texto").forEach((li) => {
      const g = document.createElementNS(NS, "g");
      g.innerHTML = '<path class="despiece__linea"></path><circle class="despiece__punto" r="2.5"></circle>';
      svg.append(g); lineas[li.dataset.pieza] = { g, l: g.firstChild, c: g.lastChild }; textos[li.dataset.pieza] = li;
    });

    // ---------- Modo: ordenador (h), móvil y tableta de pie (v) o versión fija (""), según lo que quepa ----------
    const regla = document.createElement("div"); regla.className = "despiece__regla"; sec.append(regla); // mide 100svh
    const elegir = () => {
      const w = sec.clientWidth, h = regla.offsetHeight;
      return reduce.matches ? "" : Math.min(w / 1440, h / 900) >= 0.66 ? "h" : h >= 440 ? "v" : "";
    };
    // Juego grande para pantallas de mucha densidad; el mediano para móviles, tabletas y monitores normales
    const cual = (m) => { const F = E0.modo[m], u = Math.min(sec.clientWidth / F.ref[0], regla.offsetHeight / F.ref[1]); return F.fin.S * u * Math.min(devicePixelRatio || 1, 3) > (E0.corte || 1400) ? "g" : "m"; };
    // El orden en la página es el de profundidad: lo que se monta después va delante
    const nombres = () => [E0.base, ...PIEZAS.flatMap((p, i) => (p.base ? [] : [...p.capas, `m_${i + 1 - pri}`])), ...E0.final.capas(D)];
    const suelta = (n) => n[0] === "s";
    // Cada capa se maqueta a un tamaño parecido al que tendrá en pantalla: así el navegador no la reduce ni la estira de más
    const dimensionar = () => {
      for (const n in imgs) {
        const im = imgs[n], c = D.capas[n]; im._b = suelta(n) ? M.S * U * (M.capas[n] ? M.capas[n][2] : M.base[2]) : M.fin.S * U * (n[0] === "m" && n !== ULT ? 0.8 : 1);
        im.width = Math.round(c.w * im._b); im.height = Math.round(c.h * im._b);
      }
    };
    const medir = () => {
      W = stage.clientWidth; H = stage.offsetHeight; U = Math.min(W / M.ref[0], H / M.ref[1]); V = M.alto ? clamp(H / U / M.ref[1], 1, M.alto) : 1;
      const r = track.getBoundingClientRect(); top = r.top + scrollY; alto = r.height; svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      baja = M.texto === "poste" ? 18 * clamp((765 - H) / 100) : 0; // en pantallas bajas, las piezas sueltas y sus textos bajan un poco: los de arriba quedaban debajo de la barra
      sec.classList.toggle("is-justa", M.texto === "poste" && W / M.ref[0] < 0.93 && W / M.ref[0] < (H / M.ref[1]) * 1.1); // tableta tumbada: la escena encoge y la letra no, así que las frases que chocarían con la de al lado van en dos líneas (styles.css)
      sec.classList.toggle("is-una", M.texto !== "poste");
      Object.values(textos).forEach((l) => { l.style.maxWidth = M.texto === "poste" ? "" : `${Math.floor(W - margen() - 16)}px`; l._w = l.offsetWidth; l._h = l.offsetHeight; });
      if (aire) aire.medir(W, H);
    };
    const margen = () => (W <= 345 ? 20 : Math.max(22, W / 2 - 173 * U)); // móvil: a qué distancia del borde baja la línea del texto. En los más estrechos, pegada al borde, para que quepa la frase
    const soltar = () => { modo = ""; porBajar = []; sec.classList.remove("is-live", "is-justa", "is-una"); [titulo, ...Object.values(textos)].forEach((e) => { e.style.cssText = ""; e._o = null; }); };
    const preparar = () => {
      const nuevo = elegir(); if (nuevo === modo && (!nuevo || juego === cual(nuevo))) return;
      modo = nuevo; listo = false; imgs = {}; caja.textContent = ""; sec.classList.remove("is-lista", "is-completa");
      if (!modo) { soltar(); K.medir(); return; }
      sec.classList.add("is-live"); M = E0.modo[modo]; juego = cual(modo); sec.style.setProperty("--scrub-h", `${M.pista * 100}svh`);
      for (const n of nombres()) {
        const im = new Image(); im.decoding = "async"; im.alt = ""; im.style.visibility = "hidden"; imgs[n] = im; caja.append(im);
        im._ok = new Promise((r) => { im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { im._lista = true; r(true); }); im.onerror = () => r(false); });
      }
      medir(); dimensionar(); porBajar = nombres().sort((a, b) => suelta(b) - suelta(a));
      const mio = imgs, van = (ns) => Promise.all(ns.map((n) => mio[n]._ok));
      // Las piezas sueltas se enseñan todas a la vez, cuando están todas; si alguna no llega, queda la versión fija
      van(nombres().filter(suelta)).then((ok) => { if (mio !== imgs) return; if (ok.includes(false)) { soltar(); K.medir(); return; } listo = true; sec.classList.add("is-lista"); despertar(); });
      van(nombres()).then(() => { if (mio === imgs) { sec.classList.add("is-completa"); despertar(); if (aire && aire.trae) aire.trae(despertar); } });
      K.medir(); K.repartir();
    };
    // Descargas, en la cola común de la web: las piezas sueltas a cinco pantallas; los pasos del montaje, a tres
    K.cola.push(() => {
      if (!modo || !porBajar.length) return null;
      const lejos = Math.max(0, top - scrollY - H, (scrollY - top - alto) * 2) / H, n = porBajar[0], s = suelta(n);
      if (lejos > (s ? 5 : 3) || (!activa && !s && (!K.cargada() || K.faltaFoto()))) return null;
      if (lejos > 1 && !K.cargada() && scrollY < 40) return null; // recién abierta y sin bajar todavía: la portada va primero
      return { turno: (s ? 0 : activa ? 1500 : 2000) + Math.min(99, lejos), bajar: () => { porBajar.shift(); const im = imgs[n]; im.fetchPriority = s || activa ? "high" : "low"; im.src = `${base}/${juego}/${n}.webp`; return im._ok; } };
    });

    // ---------- Colocar ----------
    const vis = (im, o) => { const v = o > 0.002; if (im._v !== v) { im._v = v; im.style.visibility = v ? "visible" : "hidden"; } if (v && im._o !== o) { im._o = o; im.style.opacity = o; } };
    const poner = (n, x, y, s, r, o) => {
      const im = imgs[n]; vis(im, o); if (o <= 0.002) return;
      im.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${(s / im._b).toFixed(5)}) translate(-50%,-50%)`;
    };
    // Flotar como en gravedad cero: cada capa sube y baja a su compás (de 5,4 a 8,4 s) y gira un poco; las piezas pequeñas, algo más.
    // La razón áurea reparte compases y arranques: dos piezas vecinas nunca van a la par. Devuelve x, y (de -1 a 1) y grados
    const ritmo = {};
    const flota = (n, t) => {
      const R = ritmo[n] || (ritmo[n] = ((k) => ({ T: 6.2832 / (5.4 + 3 * ((k * 0.618 + 0.2) % 1)), f: 6.2832 * ((k * 0.381 + 0.13) % 1), g: clamp((640 - D.capas[n].w * M.S * (M.capas[n] ? M.capas[n][2] : M.base[2])) / 640) }))(Object.keys(ritmo).length)), a = t * R.T + R.f;
      return [Math.sin(a / 1.31 + R.f * 1.7) * 0.42, Math.sin(a) * 0.84 + Math.sin(a / 1.73 + R.f * 2.1) * 0.24, Math.sin(a / 1.18 + 1.1 + R.f) * (1 + 1.2 * R.g)];
    };

    // Ordenador: todos los textos a la vez, así que la base no gasta turno. Móvil: de uno en uno, y la base es la primera
    const turno = (i) => (M.texto === "poste" ? Math.max(0, i - pri) : i);
    function pintar(t) {
      const G = M.grupo, cx = W / 2, cy = H / 2, ab = ss(G.de, G.a, q), z = lerp(G.z, 1, ab), dy = lerp(G.y * U, baja, ab), S = M.S * U;
      const viajes = PIEZAS.map((_, i) => { const a = M.empieza + turno(i) * M.paso + (M.lee || 0); return [a, a + M.viaje]; }), fin = viajes[NP - 1][1];
      // el conjunto que se va montando: nace donde flota la base y acaba grande y centrado
      const kz = ss(0, 1, Math.pow(clamp((q - M.crece[0]) / (M.crece[1] - M.crece[0])), M.crece[2])), F = M.fin, B = M.base;
      const vaiven = (M.texto === "poste" ? 17 : 10) * U * z, calma = (a) => 1 - 0.5 * ss(0.1, Math.max(0.3, a), q); // se va apagando según se acerca el turno de encajar
      const libre = (1 - ss(viajes[pri][0], viajes[pri][1], q)) * calma(viajes[pri][0]) * 0.8, fl = flota(E0.base, t), fb = flota(E0.base, t - 0.3), amp = vaiven;
      const c0 = D.capas[E0.base], Sc = lerp(S * B[2] * z, F.S * U, kz);
      const C = [cx + lerp(B[0] * z, F.x, kz) * U - (1 - kz) * (c0.x + c0.w / 2) * Sc + fl[0] * amp * libre, cy + lerp(B[1] * z * V, F.y * V, kz) * U + dy - baja * ab * kz - (1 - kz) * (c0.y + c0.h / 2) * Sc + fl[1] * amp * libre];
      const encaja = (n) => { const c = D.capas[n]; return [C[0] + (c.x + c.w / 2) * Sc, C[1] + (c.y + c.h / 2) * Sc]; };
      const fijar = (n, o) => poner(n, ...encaja(n), Sc, 0, imgs[n]._lista ? o : 0);
      const tapado = E0.final.tapa({ q, fin, imgs, ult: ULT }); // en cuanto una sola imagen lo cubre todo, lo de dentro ya no se dibuja
      fijar(E0.base, tapado ? 0 : 1);
      const sitio = {}, foco = M.atenua ? ss(M.empieza - 0.06, M.empieza + 0.06, q) : 0;
      PIEZAS.forEach((p, i) => {
        if (p.base) { const [x, y] = encaja(E0.base); sitio[E0.base] = { x, y, s: Sc, r: 0, fx: fb[0] * amp * libre, fy: fb[1] * amp * libre }; return; }
        const [a, b] = viajes[i], e = suave(clamp((q - a) / (b - a))), w = ss(b, b + 0.035, q), m = 1 - e, m_ = `m_${i + 1 - pri}`;
        const ini = M.empieza + turno(i) * M.paso, mia = foco ? ss(ini - 0.05, ini + 0.07, q) : 1, luz = 1 - foco * (1 - mia) * (1 - M.atenua || 0);
        p.capas.forEach((n) => {
          const L = M.capas[n], d = encaja(n), f = flota(n, t), h = flota(n, t - 0.3), ca = calma(a) * m * m, am = amp * ca; // h: el texto sigue a su pieza un suspiro después
          const o = [cx + L[0] * U * z, cy + L[1] * U * z * V + dy], pre = [d[0] + p.entra[0] * Sc, d[1] + p.entra[1] * Sc];
          const x = m * m * o[0] + 2 * m * e * pre[0] + e * e * d[0] + f[0] * am, y = m * m * o[1] + 2 * m * e * pre[1] + e * e * d[1] + f[1] * am;
          const s = lerp(S * L[2] * z * (1 + 0.07 * foco * mia), Sc, e), r = L[3] * m + f[2] * ca;
          sitio[n] = { x, y, s, r, fx: h[0] * am, fy: h[1] * am };
          poner(n, x, y, s, r, (w >= 1 && imgs[m_]._lista) || tapado ? 0 : luz);
        });
        fijar(m_, i < NP - 1 && tapado ? 0 : w);
      });
      // el titular se aparta mientras se leen las piezas y vuelve con el aparato montado
      const T = M.titulo; titulo.style.opacity = 1 - ss(T.sale[0], T.sale[1], q) + ss(fin + 0.02, fin + 0.26, q);
      etiquetas(sitio, viajes);
      const k = E0.final.pintar({ q, t, fin, D, C, Sc, U, imgs, vis, fijar, sec, ult: ULT });
      if (aire) aire.pintar(t, k, C, Sc);
      if (cables.length) correr(t, k, C, Sc);
      return q < viajes[NP - 1][0] || k > 0; // ¿queda algo que se mueva sin scroll?
    }

    // Corriente: destellos dorados que recorren los cables, de las placas al inversor y del inversor a la casa
    const cables = [];
    const crearCables = () => D.corriente.forEach((pts, i) => {
      const g = document.createElementNS(NS, "g"); g.setAttribute("class", "despiece__corriente"); g.innerHTML = "<path></path><path></path>"; svg.prepend(g); cables.push({ g, pts, i, a: g.firstChild, b: g.lastChild });
    });
    function correr(t, k, C, Sc) {
      cables.forEach((c) => {
        if (c._k !== k) { c._k = k; c.g.style.opacity = k; c.g.style.visibility = k > 0.002 ? "visible" : "hidden"; } if (k <= 0.002) return;
        const P = c.pts.map(([x, y]) => [C[0] + x * Sc, C[1] + y * Sc]); let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
        for (let i = 0; i < P.length - 1; i++) { const p = P[Math.max(0, i - 1)], a = P[i], b = P[i + 1], n = P[Math.min(P.length - 1, i + 2)]; d += `C${(a[0] + (b[0] - p[0]) / 6).toFixed(1)} ${(a[1] + (b[1] - p[1]) / 6).toFixed(1)} ${(b[0] - (n[0] - a[0]) / 6).toFixed(1)} ${(b[1] - (n[1] - a[1]) / 6).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
        if (c._d !== d) { c._d = d; c.a.setAttribute("d", d); c.b.setAttribute("d", d); }
        const paso = 0.17 * Sc, luz = 0.045 * Sc; c.b.style.strokeDasharray = `${luz.toFixed(1)} ${(paso - luz).toFixed(1)}`; c.b.style.strokeDashoffset = (-(t * 0.16 * Sc) % paso).toFixed(1);
      });
    }

    function etiquetas(sitio, viajes) {
      const lx = margen(), ly = 52 + 24 * Math.min(U, 1.5); // móvil: margen de la línea y alto del texto
      PIEZAS.forEach((p, i) => {
        const E = M.etiquetas[p.id], li = textos[p.id], ln = lineas[p.id], [a, b] = viajes[i];
        const s = sitio[E.ancla[0]], g = (s.r * Math.PI) / 180, ax = E.ancla[1] * s.s, ay = E.ancla[2] * s.s;
        const X = s.x + ax * Math.cos(g) - ay * Math.sin(g), Y = s.y + ax * Math.sin(g) + ay * Math.cos(g);
        let o, x, y, d;
        if (M.texto === "poste") {
          // ordenador: todos a la vez. El texto y su línea flotan con la pieza; al viajar, solo se mueve la punta de la línea
          const ini = M.textos[0] + i * M.textos[1], R = M.capas[E.ancla[0]] || M.base, izq = E.lado === "i";
          o = ss(ini, ini + M.textos[2], q) * (1 - (E.pronto ? ss(lerp(a, b, 0.05), lerp(a, b, 0.4), q) : ss(lerp(a, b, 0.4), lerp(a, b, 0.95), q)));
          x = W / 2 + (R[0] + E.ancla[1] * M.S * R[2]) * U + s.fx;
          // en pantallas pequeñas la letra no encoge con la escena: el texto se aparta del que tiene delante y del borde, para no pisarlo ni cortarse
          if (E.tras) x = Math.max(x, (textos[E.tras]._d || 0) + 10);
          x = izq ? Math.max(x, 27 + li._w) : Math.min(x, W - 27 - li._w); li._d = x + 11 + li._w;
          const pie = H / 2 + baja + (R[1] + E.ancla[2] * M.S * R[2]) * U + s.fy, sube = E.alto >= 0;
          y = pie - E.alto * U - (sube ? Math.max(0, 1 - U) * 22 + Math.max(0, li._h - 43) : li._h - Math.max(0, 1 - U) * 22);
          y = Math.max(y, 54); // ni debajo de la barra de arriba, que mide 52
          const punta = sube ? y + 2 : y + li._h - 2, borde = sube ? Math.min(y + li._h, pie - 6) : Math.max(y, pie + 6);
          const pata = lerp(punta, borde, ss(8, 40, Math.hypot(X - x, Y - pie))); // de lejos, la línea sale del borde del texto para no pisarlo
          d = `M${x.toFixed(1)} ${punta.toFixed(1)}V${pata.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}`; x += izq ? -11 - li._w : 11;
        } else {
          // móvil: de uno en uno, arriba, donde estaba el titular; la línea baja por el margen de su lado y no cruza ninguna pieza
          const ini = M.empieza + i * M.paso, der = E.lado === "d"; o = ss(ini - 0.01, ini + 0.06, q) * (1 - ss(lerp(a, b, 0.5), lerp(a, b, 0.95), q));
          x = der ? W - lx : lx; y = ly + s.fy * 0.3; d = `M${x} ${y + 3}V${Y.toFixed(1)}H${X.toFixed(1)}`; x = der ? x - 12 - li._w : x + 12;
        }
        const v = o > 0.002;
        if (li._o !== o) { li._o = o; li.style.opacity = ln.g.style.opacity = o; li.style.visibility = ln.g.style.visibility = v ? "visible" : "hidden"; }
        if (!v) return;
        li.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
        ln.l.setAttribute("d", d); ln.c.setAttribute("cx", X.toFixed(1)); ln.c.setAttribute("cy", Y.toFixed(1));
      });
    }

    // ---------- Bucle: solo corre con la sección a la vista ----------
    const objetivo = () => clamp((scrollY - top) / H, -1, M.pista - 1);
    const paso = (ahora) => {
      if (!activa || !listo || !modo || q === "fijo") { corre = false; return; }
      const o = objetivo(), dt = antes ? Math.min(64, ahora - antes) : 16.7; antes = ahora;
      if (q == null) q = o; else { q += (o - q) * (1 - Math.exp(-dt / 60)); q = clamp(q, o - 0.09, o + 0.09); if (Math.abs(o - q) < 0.0004) q = o; }
      if (pintar(ahora / 1000) || q !== o) requestAnimationFrame(paso); else { corre = false; antes = 0; }
    };
    const despertar = () => { if (!corre && activa && listo && modo) { corre = true; antes = 0; requestAnimationFrame(paso); } };

    fetch(`${base}/capas.json`).then((r) => r.json()).then((d) => {
      D = d; const fl = E0.final.flujo; if (fl === "corriente") crearCables(); else if (fl === "aire") aire = crearAire($(".despiece__aire"), base); else if (fl) aire = crearAgua($(".despiece__aire"), D[fl]);
      preparar();
      new IntersectionObserver(([e]) => { activa = e.isIntersecting; sec.classList.toggle("is-activa", activa); if (activa && modo) { medir(); despertar(); } else q = null; K.repartir(); }, { rootMargin: "10% 0px" }).observe(stage);
      new IntersectionObserver(() => K.repartir(), { rootMargin: "500% 0px" }).observe(sec);
      new IntersectionObserver(() => K.repartir(), { rootMargin: "300% 0px" }).observe(sec);
      addEventListener("scroll", despertar, { passive: true });
      const re = () => { preparar(); if (modo) { medir(); dimensionar(); despertar(); } };
      addEventListener("resize", re); reduce.addEventListener("change", re);
      if (window.ResizeObserver) new ResizeObserver(() => { if (modo) { medir(); despertar(); } }).observe(document.body);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (modo) { medir(); despertar(); } });
    }).catch(() => {});
    // Para el cable (cable.js): dónde queda el aparato montado, en píxeles de la escena, y en qué punto del recorrido encaja la última pieza
    sec._caja = () => {
      if (!D || !modo) return null; const F = M.fin, Sc = F.S * U, c = D.capas[ULT], a = M.empieza + turno(NP - 1) * M.paso + (M.lee || 0);
      return { cx: W / 2 + F.x * U, cy: H / 2 + F.y * V * U, Sc, x: W / 2 + F.x * U + c.x * Sc, y: H / 2 + F.y * V * U + c.y * Sc, w: c.w * Sc, h: c.h * Sc, W, H, top, fin: a + M.viaje, ultimo: M.pista - 1, modo };
    };
    // Para las capturas: fija el punto del recorrido y el instante del flotar
    sec._ver = (a, t = 3) => { activa = false; medir(); q = a; pintar(t); };
  };
  document.querySelectorAll("[data-despiece]").forEach(montar);
})();
