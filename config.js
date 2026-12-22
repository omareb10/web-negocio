/* =========================================================
   CONFIGURACIÓN DEL NEGOCIO
   Cambia SOLO este archivo. Todo lo marcado con "PENDIENTE"
   hay que rellenarlo con los datos reales antes de publicar.
   ========================================================= */
window.SITE = {
  // --- Dirección pública de la web: https://dominio, sin barra al final ---
  // La usan la vista previa al compartir (WhatsApp, Facebook, X…) y los datos para Google.
  // Si cambia (por ejemplo, al comprar un dominio), cámbiala SOLO aquí y después ejecuta
  //   node herramientas/compartir/generar.mjs
  // para que se copie a index.html (esos programas no leen config.js: leen el HTML).
  // Lo mismo si cambias el nombre, el eslogan, la descripción, el teléfono, la dirección o la zona.
  urlPublica: "https://web-negocio-iota.vercel.app",

  // --- Identidad ---
  nombre: "Instal·lacions Karim i Omar", // en catalán: la «l·l» lleva el punto volado (·), no un punto normal
  nombreCorto: "K&O",               // versión corta del nombre (la del logo)
  // Subtítulo que acompaña al logo y al nombre donde cabe: menú y barra local en el ordenador, portada y pie
  subtitulo: "Electricidad, fontanería y climatización",
  // PROVISIONAL: la frase de debajo del nombre en img/og.jpg, en catalán. El resto de la web sigue con «subtitulo».
  subtituloCompartir: "Electricitat, fontaneria i climatització",
  eslogan: "Electricidad, fontanería y climatización en Ulldecona", // título de la pestaña y de Google, delante del nombre
  // Texto de Google y de la vista previa al compartir: 160 caracteres como mucho, o Google lo corta
  descripcion:
    "Más de 26 años haciendo instalaciones y reparaciones de electricidad, fontanería y climatización en Ulldecona, Alcanar y els Barris. Presupuesto sin compromiso.",
  ciudad: "Ulldecona",
  zona: "Ulldecona, Alcanar y els Barris",
  colorPrincipal: "#0b5cad",
  logoTexto: "K&O",
  logoImagen: "img/icono-512.png", // logo cuadrado para Google (datos estructurados)
  imagenCompartir: "img/og.jpg",   // vista previa al compartir, 1200×630: la hace herramientas/compartir/og.mjs
  imagenHero: "img/trabajos/portada-cableado-cuadro-electrico-hero.webp", // la imagen del negocio para Google (en la portada sale otra: la de la escalera, en index.html)
  imagenHeroAlt: "Karim subido a una escalera cableando un cuadro eléctrico",
  // "Nosotros": una foto de cada uno, con su nombre debajo (archivo sin "-m.webp")
  equipo: [
    { nombre: "Karim", foto: "img/trabajos/aire-acondicionado-vacio-tuberia", alt: "Karim sujetando una tubería junto a una unidad exterior de aire acondicionado Mitsubishi" },
    { nombre: "Omar", foto: "img/trabajos/omar-inversor-solar", alt: "Omar conectando el cableado de un inversor solar montado en la pared" },
  ],

  // --- Contacto ---
  telefono: "696 19 26 16",
  whatsapp: "34696192616",
  email: "karimelhadri75@gmail.com",
  direccion: "Carrer Murada de Dalt, 28 · 43550 Ulldecona (Tarragona)", // «calle, número · CP Pueblo (Provincia)»
  googleMapsQuery: "Murada de Dalt 28, Ulldecona",

  horario: [                      // PENDIENTE: confirmar horario real
    { dias: "Lunes – Viernes", horas: "8:00 – 19:00" },
    { dias: "Urgencias", horas: "Llámanos" },
  ],

  redes: {
    instagram: "",
    facebook: "",
    tiktok: "",
    google: "", // enlace a la ficha de Google cuando esté creada
  },

  // --- Formulario (gratis en https://formspree.io). Vacío = abre el email del cliente ---
  formspreeId: "",

  // --- Cifras de confianza ---
  cifras: [
    { valor: "+26", texto: "años de experiencia" },
    { valor: "Todo en uno", texto: "electricidad, fontanería y clima" },
    { valor: "Material", texto: "de todo tipo en nuestro taller" },
    { valor: "Gratis", texto: "presupuesto sin compromiso" },
  ],

  // --- Servicios: una entrada por área, con la lista de trabajos concretos debajo ---
  servicios: [
    { titulo: "Electricidad", trabajos: [
      "Instalaciones eléctricas completas de viviendas, locales y naves",
      "Cuadros eléctricos nuevos y reformas de cuadros",
      "Cableado, enchufes e iluminación",
      "Averías eléctricas",
    ] },
    { titulo: "Fontanería", trabajos: [
      "Instalaciones de agua pequeñas y grandes, de viviendas a naves",
      "Tuberías, grifos, cisternas y fugas",
      "Instalación de sanitarios",
      "Descalcificadores y filtros de agua",
      "Termos eléctricos y calentadores",
      "Motores y bombas de agua",
    ] },
    { titulo: "Climatización y calefacción", trabajos: [
      "Aire acondicionado: instalación y mantenimiento",
      "Calderas",
      "Calefacción y radiadores",
    ] },
    { titulo: "Energía solar", trabajos: [
      "Placas solares para autoconsumo: instalación completa con placas, inversor y baterías",
    ] },
    { titulo: "Reformas de baño y cocina", trabajos: [
      "Toda la parte de agua y electricidad de la reforma, hecha por el mismo equipo",
    ] },
  ],

  // --- Puntos de confianza (no son servicios: se muestran aparte, debajo de la lista) ---
  confianza: [
    { titulo: "Todo tipo de material en nuestro taller", texto: "Disponemos de cualquier tipo de material de electricidad, fontanería y climatización." },
    { titulo: "Urgencias", texto: "Si la avería es grave, la tratamos como prioridad y vamos lo antes posible." },
  ],

  // --- Por qué elegirnos ---
  ventajas: [
    "Más de 26 años de experiencia en la zona",
    "Electricidad, fontanería y climatización con el mismo profesional",
    "Todo tipo de material de electricidad, fontanería y climatización",
    "Presupuesto claro antes de empezar",
  ],

  // --- Cómo trabajamos ---
  pasos: [
    { titulo: "Llámanos", texto: "Por teléfono, WhatsApp o con el formulario. Cuéntanos qué pasa y, si puedes, envía una foto." },
    { titulo: "Presupuesto", texto: "Vamos a verlo o te damos precio directamente si es algo sencillo. Sin compromiso." },
    { titulo: "Trabajo hecho", texto: "Hacemos el trabajo el día acordado y lo dejamos todo funcionando y recogido." },
  ],


  // --- Trabajos realizados (galería). Cada foto: archivo (sin "-m.webp"/"-g.webp"), categoria,
  //     pie (una línea corta), clave (la parte del pie que sale en blanco) y alt (qué se ve en la foto).
  //     Para añadir una foto: súbela a img/trabajos/ como nombre-m.webp (miniatura, ~760 px de ancho)
  //     y nombre-g.webp (grande, ~1800 px) y añade una línea aquí. Vacío = sección oculta. ---
  categoriasTrabajos: [
    { id: "electricidad", nombre: "Electricidad" },
    { id: "climatizacion", nombre: "Climatización" },
    { id: "fontaneria", nombre: "Fontanería y calefacción" },
    { id: "reformas", nombre: "Reformas" },
  ],
  trabajos: [
    { archivo: "img/trabajos/cuadro-electrico-terminado", categoria: "electricidad", pie: "Cuadro eléctrico terminado", clave: "Cuadro eléctrico", alt: "Cuadro eléctrico empotrado en la pared, terminado y con los interruptores etiquetados", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/portada-cableado-cuadro-electrico", categoria: "electricidad", pie: "Cuadro eléctrico en obra", clave: "Cuadro eléctrico", alt: "Instalador subido a una escalera cableando un cuadro eléctrico en una obra", ancho: 760, alto: 1014 },
    { archivo: "img/trabajos/caja-contador-fachada", categoria: "electricidad", pie: "Caja del contador en fachada", clave: "Caja del contador", alt: "Caja del contador empotrada en una fachada, con la puerta abierta", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/aire-acondicionado-mitsubishi-escalera", categoria: "climatizacion", pie: "Instalación de aire acondicionado", clave: "aire acondicionado", alt: "Instalador subido a una escalera colocando una unidad exterior de aire acondicionado Mitsubishi en una pared", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/aire-acondicionado-vacio-tuberia", categoria: "climatizacion", pie: "Montaje de aire acondicionado", clave: "aire acondicionado", alt: "Instalador sujetando una tubería junto a una unidad exterior de aire acondicionado Mitsubishi", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/descalcificador-bwt-filtros", categoria: "fontaneria", pie: "Descalcificador BWT con filtros", clave: "Descalcificador", alt: "Descalcificador BWT blanco con filtros de agua y tuberías montadas en la pared", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/caldera-baxi", categoria: "fontaneria", pie: "Instalación de caldera Baxi", clave: "caldera", alt: "Caldera Baxi instalada sobre una base de ladrillos, con sus tuberías", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/columna-ducha-termostatica", categoria: "fontaneria", pie: "Columna de ducha termostática", clave: "Columna de ducha", alt: "Columna de ducha termostática con ducha de mano en un alicatado gris y beige", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/bano-lavabo-doble-espejos-redondos", categoria: "reformas", pie: "Reforma de baño, lavabo doble", clave: "Reforma de baño", alt: "Baño con lavabo doble blanco y dos espejos redondos", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/bano-mueble-gris-roca", categoria: "reformas", pie: "Reforma de baño, mueble Roca", clave: "Reforma de baño", alt: "Baño con mueble de lavabo gris oscuro Roca, espejo con luz y toallero", ancho: 760, alto: 1013 },
    { archivo: "img/trabajos/cocina-reforma", categoria: "reformas", pie: "Reforma de cocina", clave: "Reforma de cocina", alt: "Cocina con muebles claros y alicatado de efecto mármol", ancho: 760, alto: 570 },
    { archivo: "img/trabajos/bano-mampara-negra", categoria: "reformas", pie: "Reforma de baño, mampara negra", clave: "Reforma de baño", alt: "Baño con mampara de ducha de perfiles negros, inodoro y mueble de lavabo de madera", ancho: 760, alto: 1013 },
  ],

  // --- Precios: vacío = sección oculta (cada trabajo se presupuesta) ---
  precios: [],

  // --- Opiniones: SOLO reseñas reales de clientes (vacío = sección oculta) ---
  opiniones: [],

  // --- Preguntas frecuentes ---
  faq: [
    { p: "¿En qué zonas trabajáis?", r: "En Ulldecona, Alcanar, els Barris d’Ulldecona y alrededores. Si estás algo más lejos, llámanos y lo miramos." },
    { p: "¿El presupuesto cuesta algo?", r: "No, el presupuesto es gratuito y sin compromiso." },
    { p: "¿Hacéis trabajos pequeños?", r: "Sí. Desde cambiar un enchufe o un grifo hasta una instalación completa." },
    { p: "¿Atendéis urgencias?", r: "Sí. Si es una avería grave, la tratamos como prioridad y vamos lo antes posible." },
    { p: "¿Tenéis material?", r: "Sí. Disponemos de cualquier tipo de material de electricidad, fontanería y climatización." },
    { p: "¿Qué formas de pago aceptáis?", r: "Efectivo, Bizum y transferencia bancaria." },
  ],

  // --- Datos legales: salen en /aviso-legal, /privacidad y en las dos líneas de información del formulario ---
  // El titular es Karim, como autónomo. El domicilio, el correo y el teléfono son los de «Contacto», más arriba.
  titular: "Karim Elhadri Chaibi",
  nif: "47475523G",
};
