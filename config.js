/* =========================================================
   LOS DATOS DEL NEGOCIO: lo que es igual en todos los idiomas.
   Los textos no están aquí: están en la carpeta «textos», un archivo por idioma.

   Después de cambiar algo, doble clic en «actualizar-web.command»: lo copia a las páginas de los dos idiomas.
   ========================================================= */
window.SITE = {
  // --- Dirección pública de la web: https://dominio, sin barra al final ---
  // Sale de aquí todo lo que la necesita: Google, los enlaces entre idiomas y la vista previa al compartir (WhatsApp, Facebook, X…).
  // Si cambia (por ejemplo, al comprar un dominio), cámbiala SOLO aquí.
  urlPublica: "https://web-negocio-iota.vercel.app",

  // --- Identidad ---
  nombre: "Instal·lacions Karim i Omar", // en catalán: la «l·l» lleva el punto volado (·), no un punto normal
  nombreCorto: "K&O",                    // versión corta del nombre (la del logo)
  anos: 26,                              // años de experiencia: salen en «Por qué con nosotros», en «Nosotros» y en Google

  // --- Contacto ---
  telefono: "696 19 26 16",
  whatsapp: "34696192616",
  email: "karimelhadri75@gmail.com",
  direccion: "Carrer Murada de Dalt, 28 · 43550 Ulldecona (Tarragona)", // «calle, número · CP Pueblo (Provincia)»
  googleMapsQuery: "Murada de Dalt 28, Ulldecona",
  zona: ["Ulldecona", "Alcanar", "els Barris"],

  // --- Datos legales: salen en el aviso legal, en la privacidad y en el formulario ---
  // El titular es Karim, como autónomo. El domicilio, el correo y el teléfono son los de «Contacto», más arriba.
  titular: "Karim Elhadri Chaibi",
  nif: "47475523G",

  // --- Formulario: «Enviar por correo» (gratis en https://formspree.io). Vacío = abre el correo del cliente ---
  formspreeId: "",

  // --- Imágenes para Google y para compartir ---
  logoImagen: "img/icono-512.png", // logo cuadrado
  imagenHero: "img/trabajos/portada-cableado-cuadro-electrico-hero.webp", // la imagen del negocio (en la portada sale otra: la de la escalera)
  imagenCompartir: { es: "img/og-es.jpg", ca: "img/og.jpg" }, // vista previa al mandar el enlace, 1200×630, una por idioma: las hace herramientas/compartir/og.mjs

  // --- «Nosotros»: una foto de cada uno. El archivo está en img/trabajos, sin «-m.webp» ---
  equipo: [
    { nombre: "Karim", foto: "aire-acondicionado-vacio-tuberia" },
    { nombre: "Omar", foto: "omar-inversor-solar" },
  ],

  // --- «Trabajos realizados»: las fotos, en el orden en que salen ---
  // Casi todas salen también más arriba, en su servicio: primero van las que hace más rato que se han visto y al final las más recientes.
  // Para añadir una: súbela a img/trabajos como nombre-m.webp (pequeña, 760 px de ancho) y nombre-g.webp (grande: 1350 px si está
  // de pie, 1800 si está tumbada), pon aquí su nombre y las medidas de la pequeña, y escribe su texto en los dos archivos de la
  // carpeta «textos», en «trabajos».
  trabajos: [
    { foto: "bano-mueble-gris-roca", ancho: 760, alto: 1013 },
    { foto: "aire-acondicionado-mitsubishi-escalera", ancho: 760, alto: 1013 },
    { foto: "descalcificador-bwt-filtros", ancho: 760, alto: 1013 },
    { foto: "caldera-baxi", ancho: 760, alto: 1013 },
    { foto: "aire-acondicionado-vacio-tuberia", ancho: 760, alto: 1013 },
    { foto: "cuadro-electrico-terminado", ancho: 760, alto: 1013 },
    { foto: "portada-cableado-cuadro-electrico", ancho: 760, alto: 1014 },
    { foto: "caja-contador-fachada", ancho: 760, alto: 1013 },
    { foto: "columna-ducha-termostatica", ancho: 760, alto: 1013 },
    { foto: "bano-lavabo-doble-espejos-redondos", ancho: 760, alto: 1013 },
    { foto: "bano-mampara-negra", ancho: 760, alto: 1013 },
    // La cocina sale en grande justo encima, en «Reformas», y aquí se repetiría. Para que vuelva a salir, quita las dos barras:
    // { foto: "cocina-reforma", ancho: 760, alto: 570 },
  ],

  // Pendiente de confirmar, y no sale en la web: horario de lunes a viernes, de 8:00 a 19:00.
};
