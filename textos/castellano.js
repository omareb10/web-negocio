/* =====================================================================
   LOS TEXTOS DE LA WEB, EN CASTELLANO
   El mismo archivo en catalán es catala.js: las mismas piezas y en el mismo orden.

   Para corregir un texto:
     1. Cambia solo lo que va entre comillas y guarda.
     2. Doble clic en «actualizar-web.command» (está en la carpeta de la web). Copia los textos a las páginas y avisa si algo falla.

   Cuatro cosas que verás dentro de los textos:
     **así**          sale en negrita.
     {telefono}       se rellena solo con el dato de config.js. Igual {nombre}, {corto}, {zona}, {oficios}, {anos}, {correo}, {direccion}, {titular} y {nif}.
     [texto](sitio)   es un enlace. Se puede cambiar el texto, no el sitio.
     «comillas»       dentro de un texto, siempre estas; las rectas (") solo al principio y al final.
   ===================================================================== */
window.TEXTOS = {

  // ---------- GOOGLE: la pestaña del navegador, Google y la vista previa al mandar el enlace ----------
  google: {
    titulo: "Electricidad, fontanería y climatización en Ulldecona", // detrás se añade el nombre de la empresa
    descripcion: "Más de {anos} años haciendo instalaciones y reparaciones de electricidad, fontanería y climatización en {zona}. Presupuesto sin compromiso.", // 160 letras como mucho, o Google lo corta
  },

  // ---------- LO QUE SE REPITE en varias partes ----------
  comun: {
    y: "y", // «Alcanar y els Barris»
    oficios: "Electricidad, fontanería y climatización", // portada, pie e imagen al compartir
    presupuesto: "Pedir presupuesto",
    presupuestoCorto: "Presupuesto", // en la barra del móvil
    llamar: "Llamar",
    llamarAl: "Llamar al {telefono}",
    whatsapp: "Escribir por WhatsApp",
    flotante: "Escríbenos por WhatsApp", // el botón verde
    mensaje: "Hola {nombre}, me gustaría pedir información.", // el mensaje ya escrito de los botones de WhatsApp que no son de un servicio
    hacemos: "Qué hacemos.",
    anterior: "Anterior",
    siguiente: "Siguiente",
    idioma: "Idioma",
    saltar: "Saltar al contenido",
  },

  // ---------- MENÚ ----------
  menu: {
    servicios: "Servicios",
    pasa: "¿Qué te pasa?",
    trabajos: "Trabajos",
    nosotros: "Nosotros",
    resenas: "Reseñas", // solo sale cuando hay alguna en resenas.js
    preguntas: "Preguntas",
    contacto: "Contacto",
    // Solo los oye quien usa un lector de pantalla:
    principal: "Principal",
    secciones: "Secciones",
    inicio: "{nombre}, ir al inicio",
  },

  // ---------- LAS CINCO ÁREAS: menú de servicios, pie y formulario ----------
  areas: {
    electricidad: "Electricidad",
    fontaneria: "Fontanería",
    climatizacion: "Climatización y calefacción",
    solar: "Energía solar",
    reformas: "Reformas de baño y cocina",
  },

  // ---------- PORTADA ----------
  portada: {
    frase: ["Bien", "hecho."], // la segunda parte sale en dorado
    donde: "{oficios} en {zona}.",
    foto: "Karim, subido a una escalera, conecta la unidad exterior de un aire acondicionado",
  },

  // ---------- LO QUE HACEMOS: cada área, su texto y lo que se ve en la foto ----------
  servicios: {
    titulo: "Lo que hacemos.",
    galeria: "Lo que hacemos, cinco áreas",
    elegir: "Elegir área",
    electricidad: ["**Electricidad.** Instalaciones completas de viviendas, locales y naves, cuadros nuevos y averías.", "Cuadro eléctrico terminado, con todos los interruptores etiquetados"],
    fontaneria: ["**Fontanería.** Instalaciones de agua pequeñas y grandes. Tuberías, grifos, cisternas y fugas.", "Columna de ducha termostática con ducha de mano en un alicatado gris"],
    climatizacion: ["**Climatización y calefacción.** Aire acondicionado, instalación y mantenimiento. Calderas, calefacción y radiadores.", "Karim montando la tubería de una unidad exterior de aire acondicionado"],
    solar: ["**Energía solar.** Placas solares para autoconsumo. Instalación completa: placas, inversor y baterías.", "Placas solares negras instaladas en un tejado de tejas"],
    reformas: ["**Reformas de baño y cocina.** Toda la parte de agua y electricidad, hecha por el mismo equipo.", "Baño reformado con mueble de lavabo gris oscuro y espejo con luz"],
  },

  // ---------- ASÍ TRABAJAMOS ----------
  pasos: {
    encima: "En tres pasos",
    titulo: "Así trabajamos.",
    lista: [
      "**Nos llamas** o escribes por WhatsApp.",
      "Lo miramos y te damos **presupuesto gratis**.",
      "Lo dejamos **hecho y funcionando**.",
    ],
  },

  // ---------- CLIMATIZACIÓN ----------
  climatizacion: {
    encima: "Climatización",
    titulo: ["Frío en verano.", "Calor en invierno."], // en dos líneas
    dibujo: "Split de aire acondicionado montado, encendido a 22 grados y echando aire",
    orden: "Piezas de un split, en el orden en que se montan",
    piezas: { // el nombre y para qué sirve, en una línea corta
      turbina: ["Turbina", "Mueve el aire por todo el split."],
      motor: ["Motor", "Hace girar la turbina."],
      bateria: ["Batería de intercambio", "Enfría o calienta el aire que pasa."],
      bandeja: ["Bandeja de condensados", "Recoge el agua y la lleva al desagüe."],
      placa: ["Placa electrónica", "Recibe el mando y lo controla todo."],
      lamas: ["Lamas", "Dirigen el aire hacia donde quieras."],
      filtros: ["Filtros", "Retienen el polvo. Se lavan en casa."],
      carcasa: ["Carcasa frontal", "Lo protege todo y deja entrar el aire."],
    },
    texto: "Para el verano, **instalamos aire acondicionado** y le hacemos el **mantenimiento**. Para el invierno, **calderas, calefacción y radiadores**. Del aparato te olvidas: **nos encargamos de elegirlo, pedirlo e instalarlo**.",
    whatsapp: "Hola, quería pedir presupuesto de climatización.",
    boton: "Pedir presupuesto de climatización por WhatsApp", // lo que oye quien usa un lector de pantalla
    hacemos: [
      ["Aire acondicionado", "Instalación del equipo y su mantenimiento."],
      ["Calderas", "Instalación y reparación, para el agua caliente y la calefacción."],
      ["Calefacción y radiadores", "La calefacción de la casa, con sus radiadores."],
    ],
    galeria: "Trabajos de climatización y calefacción",
    fotos: [ // el texto de debajo y lo que se ve en la foto
      ["**Aire acondicionado.** La unidad exterior, en la pared.", "Instalador subido a una escalera colocando una unidad exterior de aire acondicionado Mitsubishi en una pared"],
      ["**Montaje.** La tubería de la unidad exterior.", "Instalador sujetando una tubería junto a una unidad exterior de aire acondicionado Mitsubishi"],
      ["**Caldera.** Instalación de una caldera Baxi con sus tuberías.", "Caldera Baxi instalada sobre una base de ladrillos, con sus tuberías"],
    ],
  },

  // ---------- ELECTRICIDAD ----------
  electricidad: {
    encima: "Electricidad",
    titulo: ["Cada cable,", "en su sitio."],
    dibujo: "Cuadro eléctrico montado, con todas las palancas subidas y la luz encendida",
    orden: "Piezas de un cuadro eléctrico, en el orden en que se montan",
    piezas: {
      caja: ["Caja", "Guarda y protege todo el cuadro."],
      carril: ["Carril DIN", "Sujeta todos los aparatos en fila."],
      general: ["Interruptor general", "Corta la luz de toda la casa."],
      sobre: ["Protección contra sobretensiones", "Frena los picos de tensión de la red."],
      diferencial: ["Diferencial", "Si hay una fuga, salta y te protege."],
      magnetos: ["Magnetotérmicos", "Cortan el circuito que se sobrecarga."],
      cableado: ["Cableado", "Lleva la corriente a cada circuito."],
      tapa: ["Tapa", "Evita que toques nada con corriente."],
    },
    texto: "Hacemos **instalaciones eléctricas completas** de viviendas, locales y naves, del cuadro al último enchufe. **Cuadros nuevos y reformas de cuadros**, cableado e iluminación. Y cuando algo falla, **buscamos la avería y la reparamos**.",
    whatsapp: "Hola, quería pedir presupuesto de electricidad.",
    boton: "Pedir presupuesto de electricidad por WhatsApp",
    hacemos: [
      ["Instalaciones completas", "Viviendas, locales y naves, de principio a fin."],
      ["Cuadros eléctricos", "Cuadros nuevos y reformas de cuadros."],
      ["Cableado, enchufes e iluminación", "Enchufes y puntos de luz donde los necesitas."],
      ["Averías eléctricas", "Si es grave, la tratamos como prioridad."],
    ],
    galeria: "Trabajos de electricidad",
    fotos: [
      ["**Cuadro en obra.** Cableado de un cuadro eléctrico nuevo.", "Instalador en una escalera cableando un cuadro eléctrico en una obra"],
      ["**Cuadro terminado.** Con cada interruptor etiquetado.", "Cuadro eléctrico empotrado en la pared, terminado y con los interruptores etiquetados"],
      ["**Caja del contador.** Empotrada en la fachada.", "Caja del contador empotrada en una fachada, con la puerta abierta"],
    ],
  },

  // ---------- FONTANERÍA ----------
  fontaneria: {
    encima: "Fontanería",
    titulo: ["Agua caliente,", "cuando la necesitas."],
    dibujo: "Grifo monomando montado, con sus latiguillos y sus dos llaves de escuadra",
    orden: "Piezas de un grifo monomando, en el orden en que se montan",
    piezas: {
      cuerpo: ["Cuerpo", "De latón cromado. Lo aguanta todo."],
      juntas: ["Juntas y fijación", "Lo sujetan y evitan que se escape agua."],
      latiguillos: ["Latiguillos", "Traen el agua fría y la caliente."],
      llaves: ["Llaves de escuadra", "Cierran el agua solo de ese grifo."],
      cartucho: ["Cartucho cerámico", "Abre, cierra y mezcla el agua."],
      maneta: ["Maneta", "Regula el caudal y la temperatura."],
      aireador: ["Aireador", "Mezcla aire con el agua: gastas menos."],
    },
    texto: "Del grifo que gotea a la **instalación de agua completa** de una nave. Hacemos **instalaciones nuevas, pequeñas y grandes**, y **reparamos lo que falla**. Y al acabar, lo dejamos **todo funcionando y recogido**.",
    whatsapp: "Hola, quería pedir presupuesto de fontanería.",
    boton: "Pedir presupuesto de fontanería por WhatsApp",
    hacemos: [
      ["Instalaciones de agua", "Pequeñas y grandes, de viviendas a naves."],
      ["Tuberías y fugas", "Grifos y cisternas."],
      ["Sanitarios", "Instalamos inodoros, lavabos y duchas."],
      ["Descalcificadores y filtros", "Para quitar la cal y filtrar el agua de casa."],
      ["Termos y calentadores", "Termos eléctricos y calentadores de agua."],
      ["Motores y bombas", "Instalación de motores y bombas de agua."],
    ],
    galeria: "Trabajos de fontanería",
    fotos: [
      ["**Columna de ducha.** Termostática, con ducha de mano.", "Columna de ducha termostática con ducha de mano en un alicatado gris y beige"],
      ["**Reforma de baño.** Con lavabo doble.", "Baño con lavabo doble blanco y dos espejos redondos"],
      ["**Baño con mampara.** Ducha, inodoro y lavabo.", "Baño con mampara de ducha de perfiles negros, inodoro y mueble de lavabo de madera"],
    ],
  },

  // ---------- ENERGÍA SOLAR ----------
  solar: {
    encima: "Energía solar",
    titulo: ["Produce tu propia", "electricidad."],
    dibujo: "Tres placas solares sobre su estructura, con el inversor, la batería y la caja de protecciones, al sol",
    orden: "Partes de una instalación solar, en el orden en que se montan",
    piezas: {
      estructura: ["Estructura", "Da a las placas su inclinación."],
      modulos: ["Placas", "Convierten la luz del sol en electricidad."],
      cableado: ["Cableado", "Une las placas con el inversor."],
      protecciones: ["Protecciones", "Cortan la corriente si algo falla."],
      bateria: ["Batería", "Guarda lo que sobra para la noche."],
      inversor: ["Inversor", "Hace que esa energía sirva en casa."],
    },
    texto: "Instalamos **placas solares para autoconsumo**: la electricidad que producen en tu tejado la gastas en casa. Hacemos la **instalación completa: placas, inversor y baterías**. Y como también somos electricistas, **toda la parte eléctrica la hace el mismo equipo**, de las placas al cuadro.",
    whatsapp: "Hola, quería pedir presupuesto de energía solar.",
    boton: "Pedir presupuesto de energía solar por WhatsApp",
    foto: "Nuestras placas solares negras instaladas sobre un tejado de tejas, con casas alrededor",
    hacemos: [
      ["Placas solares", "Para autoconsumo, montadas en tu tejado."],
      ["Inversor y baterías", "Instalamos el inversor y baterías para guardar la energía."],
      ["La parte eléctrica", "La hace el mismo equipo: también somos electricistas."],
    ],
    galeria: "Trabajos de energía solar",
    fotos: [
      ["**Instalación de inversor solar.** Montado en la pared y conectado.", "Omar conectando el cableado de un inversor solar montado en la pared, visto de cerca"],
      ["**Cableado del inversor.** Los cables de las placas, por debajo.", "Omar conectando los cables de las placas en la parte de abajo de un inversor solar, junto a su interruptor"],
    ],
  },

  // ---------- LA CASA: cada botón, sus dos opciones y la frase de cada una (corta y con palabras de la calle) ----------
  casa: {
    titulo: "Tu casa, por dentro.",
    texto: "Toca un botón y mira cómo funciona.",
    foto: "Casa de noche con las luces encendidas, placas negras en el tejado, porche, piscina y aire acondicionado en la fachada",
    volver: "Volver",
    partes: {
      luz: {
        nombre: "Luz",
        opciones: [
          ["Encender", "Si hay una fuga de corriente, la palanca azul baja sola y corta la luz."],
          ["Apagar", "La primera palanca apaga la luz de toda la casa."],
        ],
        whatsapp: "Hola, quería pedir presupuesto de electricidad.",
      },
      agua: {
        nombre: "Agua",
        opciones: [
          ["Fría", "El agua fría viene directa de la calle."],
          ["Caliente", "La caliente pasa antes por el termo o la caldera."],
        ],
        whatsapp: "Hola, quería pedir presupuesto de fontanería.",
      },
      aire: {
        nombre: "Aire",
        opciones: [
          ["Frío", "En verano saca el calor de casa y la deja fresca."],
          ["Calor", "En invierno el mismo aparato te calienta la casa."],
        ],
        whatsapp: "Hola, quería pedir presupuesto de climatización.",
      },
      placas: {
        nombre: "Placas",
        opciones: [
          ["De día", "De día, el sol te da luz y llena la batería."],
          ["De noche", "De noche gastas la luz que guardó la batería."],
        ],
        whatsapp: "Hola, quería pedir presupuesto de placas solares.",
      },
    },
  },

  // ---------- ¿QUÉ TE PASA?: nunca se anima a tocar la instalación, solo a mirar, desenchufar o cerrar el agua ----------
  pasa: {
    titulo: "¿Qué te pasa?",
    texto: "Toca tu problema y te decimos qué hacer.",
    suele: "Qué suele ser",
    hacer: "Qué hacer",
    noTocar: "Qué no tocar",
    noHacer: "Qué no hacer",
    whatsapp: "WhatsApp",
    electrico: "¿Huele a quemado, hay chispas o hay agua cerca de la electricidad? Aléjate y llámanos. Si hay peligro, llama al [112](tel:112).", // sale donde pone {electrico}
    problemas: {
      salta: {
        nombre: "Me salta la luz",
        suele: "Un aparato con una fuga, o demasiados aparatos encendidos a la vez. El cuadro corta la luz para protegerte.",
        hacer: "Desenchufa lo último que encendiste, con las manos secas. Si vuelve a saltar, no insistas: déjala cortada.",
        noTocar: "No abras el cuadro ni sujetes la palanca para que no salte.",
        peligro: "{electrico}",
        whatsapp: "Hola, me salta la luz en casa. ¿Me podéis ayudar?",
      },
      noluz: {
        nombre: "No tengo luz",
        suele: "Un corte en la calle, o algo que ha saltado en tu cuadro. Si los vecinos tampoco tienen luz, es de la calle.",
        hacer: "Si es de la calle, avisa a tu distribuidora: su teléfono de averías está en la factura. Apaga la plancha, el horno y la vitro, por si vuelve la luz.",
        noTocar: "No abras el cuadro ni toques los cables o el contador.",
        peligro: "{electrico}",
        whatsapp: "Hola, me he quedado sin luz en casa. ¿Me podéis ayudar?",
      },
      grifo: {
        nombre: "Pierde un grifo",
        suele: "Casi siempre es una junta o un cartucho gastado. Si moja dentro del mueble, puede ser un latiguillo.",
        hacer: "Cierra la llave que hay debajo del fregadero. Si no puedes, cierra la llave de paso de la casa y pon un cubo.",
        noTocar: "No fuerces la llave si está dura. No toques enchufes ni aparatos mojados.",
        peligro: "{electrico}",
        whatsapp: "Hola, tengo un grifo que pierde agua. ¿Me podéis ayudar?",
      },
      caliente: {
        nombre: "No sale agua caliente",
        suele: "El termo o la caldera, que está apagado, sin presión o con una pieza gastada. Si solo falla en un grifo, el problema está en ese grifo.",
        hacer: "Prueba otro grifo para saber si falla en toda la casa. Si la pantalla enseña un error, hazle una foto y mándanosla.",
        noTocar: "No abras el aparato ni toques la parte del gas.",
        peligro: "¿Huele a gas? No enciendas nada ni toques interruptores. Abre las ventanas, sal de casa y llama al [112](tel:112).",
        whatsapp: "Hola, no me sale agua caliente. ¿Me podéis ayudar?",
      },
      aire: {
        nombre: "El aire no enfría",
        suele: "Casi siempre son los filtros sucios o la unidad de fuera tapada. Si no, puede faltarle gas, y eso lo tiene que mirar un profesional.",
        hacer: "Mira que el mando esté en frío. Apaga el aparato y lava los filtros con agua: ponlos cuando estén secos.",
        noTocar: "No te subas a mirar la unidad de fuera ni la abras.",
        whatsapp: "Hola, el aire acondicionado no me enfría. ¿Me podéis ayudar?",
      },
      ahorro: {
        nombre: "Quiero gastar menos luz",
        suele: "Lo que más gasta suele ser el aire, la calefacción y el agua caliente. Con placas, parte de esa luz la pones tú.",
        hacer: "Pon el aire a 24 o 25 grados en verano y la calefacción a 20 o 21 en invierno. Ten a mano una factura: con ella te decimos qué se puede hacer.",
        noHacer: "No compres placas ni baterías antes de que alguien mire tu tejado y tu factura.",
        whatsapp: "Hola, quiero gastar menos luz en casa. ¿Qué me recomendáis?",
      },
    },
  },

  // ---------- REFORMAS ----------
  reformas: {
    titulo: "Agua y luz, con el mismo equipo.",
    texto: "En la reforma de tu baño o tu cocina hacemos **toda la parte de agua y electricidad**, de principio a fin y **con el mismo equipo**.",
    whatsapp: "Hola, quería pedir presupuesto de una reforma.",
    boton: "Pedir presupuesto de una reforma por WhatsApp",
    foto: "Cocina reformada con muebles claros y alicatado de efecto mármol",
  },

  // ---------- TRABAJOS REALIZADOS: cada foto, con el nombre de su archivo. Primero el pie y después lo que se ve ----------
  trabajos: {
    titulo: "Trabajos realizados.",
    galeria: "Fotos de trabajos realizados",
    ampliar: "Ampliar foto.",
    fotos: {
      "cuadro-electrico-terminado": ["**Cuadro eléctrico** terminado", "Cuadro eléctrico empotrado en la pared, terminado y con los interruptores etiquetados"],
      "portada-cableado-cuadro-electrico": ["**Cuadro eléctrico** en obra", "Instalador subido a una escalera cableando un cuadro eléctrico en una obra"],
      "caja-contador-fachada": ["**Caja del contador** en fachada", "Caja del contador empotrada en una fachada, con la puerta abierta"],
      "aire-acondicionado-mitsubishi-escalera": ["Instalación de **aire acondicionado**", "Instalador subido a una escalera colocando una unidad exterior de aire acondicionado Mitsubishi en una pared"],
      "aire-acondicionado-vacio-tuberia": ["Montaje de **aire acondicionado**", "Instalador sujetando una tubería junto a una unidad exterior de aire acondicionado Mitsubishi"],
      "descalcificador-bwt-filtros": ["**Descalcificador** BWT con filtros", "Descalcificador BWT blanco con filtros de agua y tuberías montadas en la pared"],
      "caldera-baxi": ["Instalación de **caldera** Baxi", "Caldera Baxi instalada sobre una base de ladrillos, con sus tuberías"],
      "columna-ducha-termostatica": ["**Columna de ducha** termostática", "Columna de ducha termostática con ducha de mano en un alicatado gris y beige"],
      "bano-lavabo-doble-espejos-redondos": ["**Reforma de baño**, lavabo doble", "Baño con lavabo doble blanco y dos espejos redondos"],
      "bano-mueble-gris-roca": ["**Reforma de baño**, mueble Roca", "Baño con mueble de lavabo gris oscuro Roca, espejo con luz y toallero"],
      "cocina-reforma": ["**Reforma de cocina**", "Cocina con muebles claros y alicatado de efecto mármol"],
      "bano-mampara-negra": ["**Reforma de baño**, mampara negra", "Baño con mampara de ducha de perfiles negros, inodoro y mueble de lavabo de madera"],
    },
  },

  // ---------- POR QUÉ CON NOSOTROS ----------
  porque: {
    titulo: "Por qué con nosotros.",
    lista: [
      ["Presupuesto gratis.", "Vamos a verlo o, si es algo sencillo, te damos precio directamente. Sabes lo que cuesta antes de empezar."],
      ["Más de {anos} años.", "Haciendo instalaciones y reparaciones en viviendas, locales y naves."],
      ["Material en el taller.", "Tenemos de todo en nuestro taller de Ulldecona: electricidad, fontanería y climatización."],
      ["Averías graves, primero.", "Si es urgente, la tratamos como prioridad y vamos lo antes posible."],
    ],
  },

  // ---------- NOSOTROS ----------
  nosotros: {
    encima: "Empresa familiar en Ulldecona",
    titulo: "Nosotros.",
    texto: "Somos **Karim**, con más de {anos} años en el oficio, y **Omar**, su hijo, que se ha formado en Electricidad y trabaja con él. Hacemos instalaciones y reparaciones de electricidad, fontanería y climatización, y hablas siempre **directamente con el profesional** que hace el trabajo.",
    fotos: [
      "Karim sujetando una tubería junto a una unidad exterior de aire acondicionado Mitsubishi",
      "Omar conectando el cableado de un inversor solar montado en la pared",
    ],
  },

  // ---------- RESEÑAS Y SUGERENCIAS. La parte «Reseñas» de la portada solo sale cuando hay alguna (las reseñas de los clientes no se traducen: están en resenas.js) ----------
  resenas: {
    titulo: "Reseñas.",
    google: "Ver las de Google",
    otra: "¿Hemos trabajado en tu casa? Cuenta cómo fue.", // en la portada, debajo de las que ya hay
    cuantas: "¿Cuántas estrellas nos pones?",
    empieza: "Toca las estrellas para empezar.",
    nombre: "Tu nombre de pila",
    pueblo: "Tu pueblo",
    trabajo: "¿Qué trabajo hicimos?",
    como: "¿Cómo fue?",
    permiso: "Podéis publicarla en la web con mi nombre de pila y mi pueblo. Si no lo marcas, solo la leeremos nosotros.",
    porWhatsapp: "Enviar por WhatsApp",
    porCorreo: "Enviar por correo",
    nota: "Usamos lo que escribas solo para esto. Puedes pedirnos que la quitemos cuando quieras. Más en la [política de privacidad](privacidad).",
    sugerencia: "Tu sugerencia",
  },

  // Dos páginas sueltas. A la primera se llega con el enlace que se manda a los clientes; a la segunda, desde el pie
  resena: {
    titulo: "Tu reseña",
    descripcion: "Toca las estrellas y cuéntanos cómo fue el trabajo.", // sale al mandar el enlace por WhatsApp
    entrada: "Cuéntanos cómo fue el trabajo.",
  },
  sugerencia: {
    titulo: "¿Qué mejorarías?",
    descripcion: "Cuéntanos qué podríamos hacer mejor.",
  },

  // ---------- CONTACTO: título, texto y enlace de cada tarjeta ----------
  contacto: {
    titulo: "Contacto.",
    texto: "Llámanos, escríbenos o ven al taller. Trabajamos en {zona}.",
    formas: "Formas de contacto",
    llamar: ["Llamar", "Hablas directamente con el profesional."],
    whatsapp: ["WhatsApp", "Cuéntanos qué pasa y, si puedes, envía una foto.", "Escribir por WhatsApp"],
    taller: ["Visítanos en el taller", "Cómo llegar"],
    escribe: ["Escríbenos", "Cuéntanos qué necesitas y te preparamos el presupuesto.", "Pedir presupuesto"],
  },

  // ---------- PREGUNTAS ----------
  preguntas: {
    titulo: "Preguntas.",
    lista: [
      ["¿En qué zonas trabajáis?", "En Ulldecona, Alcanar, els Barris d’Ulldecona y alrededores. Si estás algo más lejos, llámanos y lo miramos."],
      ["¿El presupuesto cuesta algo?", "No, el presupuesto es gratuito y sin compromiso."],
      ["¿Hacéis trabajos pequeños?", "Sí. Desde cambiar un enchufe o un grifo hasta una instalación completa."],
      ["¿Atendéis urgencias?", "Sí. Si es una avería grave, la tratamos como prioridad y vamos lo antes posible."],
      ["¿Tenéis material?", "Sí. Disponemos de cualquier tipo de material de electricidad, fontanería y climatización."],
      ["¿Qué formas de pago aceptáis?", "Efectivo, Bizum y transferencia bancaria."],
    ],
  },

  // ---------- PIE ----------
  pie: {
    pie: "Pie de página",
    servicios: "Servicios",
    empresa: "La empresa",
    trabajos: "Trabajos realizados",
    porque: "Por qué con nosotros",
    nosotros: "Nosotros",
    resenas: "Reseñas",
    pasa: "¿Qué te pasa?",
    preguntas: "Preguntas frecuentes",
    contacto: "Contacto",
    whatsapp: "WhatsApp",
    aviso: "Aviso legal",
    privacidad: "Privacidad",
    sugerencias: "Sugerencias",
  },

  // ---------- FORMULARIO DE PRESUPUESTO ----------
  formulario: {
    titulo: "Pide tu presupuesto.",
    texto: "Cuéntanos qué necesitas. El presupuesto es gratis y sin compromiso.",
    nombre: "Nombre",
    telefono: "Teléfono",
    correo: "Email",
    servicio: "Servicio",
    elige: "Selecciona una opción",
    otro: "Otro",
    mensaje: "Mensaje",
    ejemplo: "Ej.: tengo una fuga debajo del fregadero, o quiero cambiar el cuadro eléctrico",
    responsable: "Responsable: {titular}. Usamos tus datos solo para responder a tu solicitud y hacerte el presupuesto.",
    derechos: "Puedes acceder a ellos, corregirlos o borrarlos, entre otros derechos, escribiendo a {correo}.",
    leido: "He leído la [política de privacidad](privacidad).",
    comoLlega: "Se abrirá WhatsApp con todo ya escrito. Solo tienes que darle a enviar.",
    porWhatsapp: "Enviar por WhatsApp",
    porCorreo: "Enviar por correo",
    cerrar: "Cerrar",
  },

  // ---------- AVISOS: lo que sale al usar la web, y los mensajes que llegan por WhatsApp o por correo ----------
  avisos: {
    menu: { abrir: "Abrir menú", cerrar: "Cerrar menú" },
    galeria: { pausar: "Pausar", reproducir: "Reproducir" },
    foto: { grande: "Foto ampliada", cerrar: "Cerrar", anterior: "Foto anterior", siguiente: "Foto siguiente" },
    formulario: {
      // Salen debajo de cada casilla:
      faltaNombre: "Escribe tu nombre.",
      faltaTelefono: "Escribe tu teléfono, para que podamos llamarte.",
      telefonoCorto: "Faltan números. Revisa tu teléfono.",
      correoMal: "Este correo no está completo. Corrígelo o déjalo vacío.",
      faltaPrivacidad: "Marca esta casilla para poder enviarlo.",
      // Salen debajo de los botones:
      enviando: "Enviando…",
      gracias: "¡Gracias! Te responderemos muy pronto.",
      error: "No se pudo enviar. Llámanos o escríbenos por WhatsApp.",
      abreWhatsapp: "Se ha abierto WhatsApp con tu mensaje ya escrito. Solo falta que le des a enviar. Si no se ha abierto, llámanos al {telefono}.",
      abreCorreo: "Se ha abierto tu correo con el mensaje ya escrito. Solo falta que le des a enviar. Si no se ha abierto, usa WhatsApp o llámanos al {telefono}.",
      // El mensaje que nos llega:
      asunto: "Solicitud de presupuesto", // el asunto del correo
      saludo: "Hola, quiero pedir presupuesto.",
      nombre: "Nombre", telefono: "Teléfono", correo: "Email", servicio: "Servicio",
    },
    resenas: {
      de5: "{n} de 5 estrellas",
      votos: ["Mal. Cuéntanos qué pasó.", "Regular. ¿Qué falló?", "Bien. ¿Qué faltó?", "Muy bien. ¿Qué te gustó?", "¡Perfecto! ¿Qué te gustó?"], // de 1 a 5 estrellas
      falta: "Falta rellenar algo.",
      faltaVoto: "Toca primero las estrellas.",
      enviado: "Se ha abierto el mensaje ya escrito. Solo falta que lo envíes.",
      asunto: "Reseña desde la web",
      saludo: "Hola, os dejo una reseña:",
      nombre: "Nombre", pueblo: "Pueblo", trabajo: "Trabajo",
      permisoSi: "Sí, podéis publicarla en la web con mi nombre de pila y mi pueblo.",
      permisoNo: "No la publiquéis: es solo para vosotros.",
      asuntoMejora: "Sugerencia desde la web",
      saludoMejora: "Hola, os hago una sugerencia:",
    },
  },

  // =====================================================================
  // PÁGINAS LEGALES. Van entre comillas inclinadas (`): dentro, cada línea es un párrafo;
  // «## » delante es un título, «- » un punto de una lista y «| » un dato con su nombre.
  // Si cambias algo que afecte a los datos de la gente, cambia también la fecha.
  // =====================================================================

  // ---------- AVISO LEGAL ----------
  avisoLegal: {
    titulo: "Aviso legal",
    descripcion: "Datos del titular de la web de {nombre} y condiciones de uso.",
    fecha: "Actualizado el 20 de diciembre de 2026.",
    texto: `
## Quién está detrás de esta web
| Titular | {titular}, trabajador autónomo
| Nombre comercial | {nombre}
| NIF | {nif}
| Domicilio | {direccion}
| Correo | [{correo}](correo)
| Teléfono | [+34 {telefono}](telefono)

## A qué nos dedicamos
Hacemos instalaciones y reparaciones de electricidad, fontanería, climatización y calefacción, energía solar y reformas de baño y cocina en {zona}.

## Uso de la web
Esta web sirve para que conozcas nuestros servicios y nos pidas presupuesto. Al usarla, te comprometes a hacerlo de buena fe y respetando la ley.
La información sobre los servicios es general. El precio y las condiciones de cada trabajo son los del presupuesto que te demos.

## Textos, fotos y logo
Los textos, las fotos de nuestros trabajos, las animaciones y el logo {corto} son nuestros o los usamos con permiso. No los copies ni los uses sin pedírnoslo antes. La letra de la web, Inter, tiene una licencia libre: la SIL Open Font License.

## Enlaces a otros servicios
Algunos botones te llevan a servicios de otras empresas, como WhatsApp o Google Maps. No respondemos de su contenido ni de cómo funcionan: tienen sus propias condiciones y su propia política de privacidad.

## Responsabilidad
Procuramos que la web funcione bien y que la información esté al día, pero no podemos garantizar que nunca haya errores o interrupciones.

## Tus datos
Cómo usamos los datos que nos das lo explicamos en la [política de privacidad](privacidad).

## Ley aplicable
Esta web y este aviso legal se rigen por la ley española.
`,
  },

  // ---------- PRIVACIDAD ----------
  privacidad: {
    titulo: "Política de privacidad",
    descripcion: "Qué datos usa {nombre}, para qué, cuánto tiempo los guarda y qué derechos tienes.",
    fecha: "Actualizado el 24 de diciembre de 2026.",
    entrada: "Aquí te contamos qué datos tuyos usamos, para qué, cuánto tiempo los guardamos y qué derechos tienes.",
    texto: `
## Quién es el responsable
El responsable de tus datos es {titular}, trabajador autónomo, con NIF {nif} y domicilio en {direccion}. Trabaja con el nombre comercial {nombre}.
Para cualquier cosa sobre tus datos, escríbenos a [{correo}](correo) o llámanos al [+34 {telefono}](telefono).

## Qué datos usamos y para qué
- **Si nos pides presupuesto con el formulario:** tu nombre y tu teléfono y, si quieres, tu correo, el servicio y lo que nos cuentes. El formulario no envía ni guarda nada por su cuenta: abre WhatsApp o, si lo prefieres, tu correo, con el mensaje ya escrito, y eres tú quien nos lo manda.
- **Si nos escribes por WhatsApp o por correo, o nos llamas:** tu número o tu correo y lo que nos cuentes.
- **Si usas la casa interactiva:** nada. Lo que tocas o contestas se queda en tu navegador y no se guarda. Solo nos llega si pulsas el botón de WhatsApp y nos envías el mensaje.
- **Si nos dejas una reseña o una sugerencia:** tu nombre de pila, tu pueblo, el trabajo que hicimos, las estrellas y lo que escribas. La web no las guarda: se abre WhatsApp o tu correo con el mensaje ya escrito, y eres tú quien nos lo manda. En la sugerencia solo pedimos el texto.
- **Si nos encargas un trabajo:** los datos que hacen falta para hacerlo y para hacerte la factura.
Los usamos solo para responderte, prepararte el presupuesto y, si nos lo encargas, hacer el trabajo y facturarlo. Las reseñas las publicamos en esta web solo si marcas que nos das permiso, con tu nombre de pila, tu pueblo y el trabajo. No los usamos para publicidad ni hacemos perfiles. Tu nombre y tu teléfono los necesitamos para poder contestarte; lo demás es opcional.

## Por qué podemos usarlos
- **Para responderte y prepararte el presupuesto:** porque tú nos lo pides (artículo 6.1.b del Reglamento General de Protección de Datos).
- **Para hacer el trabajo:** por el contrato que tenemos contigo (artículo 6.1.b).
- **Para publicar tu reseña:** porque nos das permiso (artículo 6.1.a). Puedes retirarlo cuando quieras, y la quitamos. Eso no afecta a lo que se hizo antes de retirarlo.
- **Para leer tu sugerencia o una reseña que no se publica:** por nuestro interés legítimo en mejorar (artículo 6.1.f).
- **Para la factura y la contabilidad:** porque lo exige la ley (artículo 6.1.c).
- **Para que la web funcione y esté protegida:** por nuestro interés legítimo en ello (artículo 6.1.f).

## Cuánto tiempo los guardamos
- Si nos pides presupuesto y al final no hacemos el trabajo, borramos tus datos al cabo de un año desde el último contacto.
- Las reseñas publicadas siguen en la web hasta que nos pidas quitarlas. Las sugerencias y las reseñas que no se publican las borramos al cabo de un año.
- Si eres cliente, los guardamos mientras dure el trabajo y, después, el tiempo que obliga la ley para las facturas y la contabilidad (en general, seis años).

## Quién más puede verlos
No vendemos ni cedemos tus datos a nadie, salvo cuando lo exige la ley (por ejemplo, a Hacienda). Si nos das permiso para publicar tu reseña, la puede leer cualquiera que entre en la web. Para funcionar usamos estos servicios, que pueden tratar datos en Estados Unidos:
- **Vercel Inc.** aloja la web. Como cualquier servidor, registra datos técnicos de cada visita, como la dirección IP, el navegador y la página que se pide, para servir la web y protegerla.
- **Google (Gmail)** es donde recibimos los correos.
- **WhatsApp**, si nos escribes o nos mandas el formulario por ahí. En Europa lo presta WhatsApp Ireland Limited, con sus propias condiciones y su propia política de privacidad.
Las tres empresas tratan los datos en Estados Unidos con las garantías del Marco de Privacidad de Datos UE-EE. UU., que la Comisión Europea reconoce como suficientes.

## Tus derechos
Puedes pedirnos en cualquier momento:
- Saber qué datos tuyos tenemos (acceso).
- Corregirlos si están mal (rectificación).
- Borrarlos (supresión).
- Que dejemos de usarlos, o que solo los guardemos sin usarlos (oposición y limitación).
- Recibirlos para llevarlos a otro sitio (portabilidad).
Escríbenos a [{correo}](correo) o mándanos una carta a {direccion} diciendo qué quieres. Si no podemos saber que eres tú, te pediremos que lo acredites. Te contestamos en un mes como máximo.
Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos, en [aepd.es](https://www.aepd.es).

## Cookies
Esta web no usa cookies ni herramientas de análisis o de publicidad, y no carga nada de otras empresas: hasta la letra está guardada en la propia web. Por eso no te pedimos permiso para cookies.
Solo guarda en tu navegador una marca técnica (se llama «ko-entrada») para no repetirte la animación de entrada mientras tengas la pestaña abierta. Se borra al cerrarla y no sirve para identificarte.
Los botones de WhatsApp y de Google Maps te llevan a esos servicios, que tienen sus propias cookies y sus propias políticas.

## Cambios
Si cambiamos algo de esta política, lo pondremos aquí con la nueva fecha de actualización.
`,
  },
};
