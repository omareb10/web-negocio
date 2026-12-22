/* =========================================================
   TARIFAS de la calculadora de presupuesto orientativo.
   ESTE ES EL ÚNICO ARCHIVO CON PRECIOS.

   ⚠️  TODO ESTÁ «PENDIENTE»: los números de ahora son INVENTADOS, solo para probar.
   Mientras quede algo en PENDIENTE, la web publicada NO enseña ningún precio: pide las
   respuestas por WhatsApp. En las pruebas (este ordenador) sí salen, con el aviso «PRECIOS DE PRUEBA».

   Cómo rellenarlo (la lista de preguntas para Karim está en PRECIOS.md):
     1. Cambia «min» y «max» por los euros de verdad: lo más barato y lo más caro que suele costar.
     2. Cambia «PENDIENTE» por «OK» en esa línea.
     3. Cuando todas estén en «OK», los precios salen solos.
   ========================================================= */
window.TARIFAS = {
  ivaIncluido: { valor: true, estado: "PENDIENTE" },          // ¿los precios de abajo llevan el IVA dentro? true = sí, false = no
  redondeo: 10,                                                // la horquilla se redondea a decenas de euros

  precios: {
    // --- Aire acondicionado ---
    climaInstalar1:    { min: 111, max: 222, estado: "PENDIENTE" }, // instalar 1 aparato (1 dentro + 1 fuera), hasta 4 m de tubería, sin el aparato
    climaInstalarMas:  { min: 111, max: 222, estado: "PENDIENTE" }, // cada aparato de dentro de más
    climaAparato:      { min: 333, max: 777, estado: "PENDIENTE" }, // el aparato en sí, cada uno
    climaMetro:        { min: 11,  max: 22,  estado: "PENDIENTE" }, // cada metro de tubería a partir de 4

    // --- Electricidad ---
    luzAveria:         { min: 55,  max: 155, estado: "PENDIENTE" }, // encontrar y arreglar una avería corriente
    luzCuadro:         { min: 222, max: 555, estado: "PENDIENTE" }, // cambiar el cuadro de una vivienda, con el material
    luzPunto:          { min: 22,  max: 55,  estado: "PENDIENTE" }, // cada enchufe o punto de luz nuevo
    luzMetro:          { min: 22,  max: 44,  estado: "PENDIENTE" }, // instalación completa, por metro cuadrado de vivienda

    // --- Fontanería ---
    aguaAveria:        { min: 55,  max: 155, estado: "PENDIENTE" }, // arreglar una fuga o avería corriente
    aguaGrifo:         { min: 44,  max: 99,  estado: "PENDIENTE" }, // cambiar un grifo, sin el grifo
    aguaSanitario:     { min: 77,  max: 177, estado: "PENDIENTE" }, // cambiar un váter o un lavabo, sin la pieza
    aguaTermo:         { min: 222, max: 444, estado: "PENDIENTE" }, // termo o calentador instalado, con el aparato
    aguaTuberiasZona:  { min: 333, max: 777, estado: "PENDIENTE" }, // tuberías nuevas de un baño o una cocina
    aguaTuberiasCasa:  { min: 999, max: 2222, estado: "PENDIENTE" }, // tuberías nuevas de toda la casa

    // --- Placas solares ---
    solarBase:         { min: 999, max: 1555, estado: "PENDIENTE" }, // lo fijo: inversor, protecciones, papeles
    solarPlaca:        { min: 222, max: 333, estado: "PENDIENTE" },  // cada placa puesta, con su estructura
    solarBateria:      { min: 1555, max: 3333, estado: "PENDIENTE" }, // la batería, instalada

    // --- Agua y luz de una reforma ---
    reformaBano:       { min: 555, max: 1111, estado: "PENDIENTE" },
    reformaCocina:     { min: 555, max: 1111, estado: "PENDIENTE" },

    // --- Desplazamiento ---
    salidaCerca:       { min: 0,   max: 0,   estado: "PENDIENTE" }, // Ulldecona, Alcanar y els Barris
    salidaLejos:       { min: 11,  max: 44,  estado: "PENDIENTE" }, // otros pueblos
  },

  // Cuánto sube el trabajo según la prisa y el sitio (1 = igual; 1.2 = un 20 % más)
  recargos: {
    urgente:           { min: 1.0, max: 1.2, estado: "PENDIENTE" }, // hoy o mañana
    local:             { min: 1.0, max: 1.1, estado: "PENDIENTE" }, // en un local o una nave
  },

  // Cuántas placas salen según el recibo de la luz: [de, a]
  placasPorRecibo: { a: [4, 5], b: [6, 8], c: [8, 11], d: [11, 15], estado: "PENDIENTE" },
};
