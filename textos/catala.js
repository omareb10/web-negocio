/* =====================================================================
   LOS TEXTOS DE LA WEB, EN CATALÁN
   El mismo archivo en castellano es castellano.js: las mismas piezas y en el mismo orden.

   Para corregir un texto:
     1. Cambia solo lo que va entre comillas y guarda.
     2. Doble clic en «actualizar-web.command» (está en la carpeta de la web). Copia los textos a las páginas y avisa si algo falla.

   Cuatro cosas que verás dentro de los textos:
     **así**          sale en negrita.
     {telefono}       se rellena solo con el dato de config.js. Igual {nombre}, {corto}, {zona}, {oficios}, {anos}, {correo}, {direccion}, {titular} y {nif}.
     [texto](sitio)   es un enlace. Se puede cambiar el texto, no el sitio.
     «comillas»       dentro de un texto, siempre estas; las rectas (") solo al principio y al final.

   La «l·l» lleva el punto volado (·), nunca un punto normal: si se escapa uno, al actualizar te avisa.
   ===================================================================== */
window.TEXTOS = {

  // ---------- GOOGLE: la pestaña del navegador, Google y la vista previa al mandar el enlace ----------
  google: {
    titulo: "Electricitat, fontaneria i climatització a Ulldecona", // detrás se añade el nombre de la empresa
    descripcion: "Més de {anos} anys fent instal·lacions i reparacions d’electricitat, fontaneria i climatització a {zona}. Pressupost sense compromís.", // 160 letras como mucho, o Google lo corta
  },

  // ---------- LO QUE SE REPITE en varias partes ----------
  comun: {
    y: "i", // «Alcanar i els Barris»
    oficios: "Electricitat, fontaneria i climatització", // portada, pie e imagen al compartir
    presupuesto: "Demana pressupost",
    presupuestoCorto: "Pressupost", // en la barra del móvil
    llamar: "Truca’ns",
    llamarAl: "Truca’ns al {telefono}",
    whatsapp: "Escriu-nos per WhatsApp",
    flotante: "Escriu-nos per WhatsApp", // el botón verde
    mensaje: "Hola, {nombre}. M’agradaria demanar informació.", // el mensaje ya escrito de los botones de WhatsApp que no son de un servicio
    hacemos: "Què fem.",
    anterior: "Anterior",
    siguiente: "Següent",
    idioma: "Idioma",
    saltar: "Ves al contingut",
  },

  // ---------- MENÚ ----------
  menu: {
    servicios: "Serveis",
    pasa: "Què et passa?",
    trabajos: "Treballs",
    nosotros: "Nosaltres",
    resenas: "Ressenyes", // solo sale cuando hay alguna en resenas.js
    preguntas: "Preguntes",
    contacto: "Contacte",
    // Solo los oye quien usa un lector de pantalla:
    principal: "Principal",
    secciones: "Seccions",
    inicio: "{nombre}, ves a l’inici",
  },

  // ---------- LAS CINCO ÁREAS: menú de servicios, pie y formulario ----------
  areas: {
    electricidad: "Electricitat",
    fontaneria: "Fontaneria",
    climatizacion: "Climatització i calefacció",
    solar: "Energia solar",
    reformas: "Reformes de bany i cuina",
  },

  // ---------- PORTADA ----------
  portada: {
    frase: ["Ben", "fet."], // la segunda parte sale en dorado
    donde: "{oficios} a {zona}.",
    foto: "Karim, dalt d’una escala, connecta la unitat exterior d’un aire condicionat",
  },

  // ---------- LO QUE HACEMOS: cada área, su texto y lo que se ve en la foto ----------
  servicios: {
    titulo: "El que fem.",
    galeria: "El que fem, cinc àrees",
    elegir: "Tria una àrea",
    electricidad: ["**Electricitat.** Instal·lacions completes d’habitatges, locals i naus, quadres nous i avaries.", "Quadre elèctric acabat, amb tots els interruptors etiquetats"],
    fontaneria: ["**Fontaneria.** Instal·lacions d’aigua petites i grans. Canonades, aixetes, cisternes i fuites.", "Columna de dutxa termostàtica amb dutxa de telèfon, en una paret de rajoles grises"],
    climatizacion: ["**Climatització i calefacció.** Aire condicionat, instal·lació i manteniment. Calderes, calefacció i radiadors.", "Karim muntant la canonada d’una unitat exterior d’aire condicionat"],
    solar: ["**Energia solar.** Plaques solars per a autoconsum. Instal·lació completa: plaques, inversor i bateries.", "Plaques solars negres instal·lades en una teulada de teules"],
    reformas: ["**Reformes de bany i cuina.** Tota la part d’aigua i electricitat, feta pel mateix equip.", "Bany reformat amb moble de lavabo gris fosc i mirall amb llum"],
  },

  // ---------- ASÍ TRABAJAMOS ----------
  pasos: {
    encima: "En tres passos",
    titulo: "Així treballem.",
    lista: [
      "**Ens truques** o ens escrius per WhatsApp.",
      "Ens ho mirem i et fem el **pressupost gratis**.",
      "Ho deixem **fet i funcionant**.",
    ],
  },

  // ---------- CLIMATIZACIÓN ----------
  climatizacion: {
    encima: "Climatització",
    titulo: ["Fred a l’estiu.", "Calor a l’hivern."], // en dos líneas
    dibujo: "Split d’aire condicionat muntat, engegat a 22 graus i traient aire",
    orden: "Peces d’un split, en l’ordre en què es munten",
    piezas: { // el nombre y para qué sirve, en una línea corta
      turbina: ["Turbina", "Mou l’aire per tot l’split."],
      motor: ["Motor", "Fa girar la turbina."],
      bateria: ["Bateria", "Refreda o escalfa l’aire que hi passa."],
      bandeja: ["Safata de condensats", "Recull l’aigua i la porta al desguàs."],
      placa: ["Placa electrònica", "Rep les ordres i ho controla tot."],
      lamas: ["Lamel·les", "Dirigeixen l’aire cap on vulguis."],
      filtros: ["Filtres", "Retenen la pols. Es renten a casa."],
      carcasa: ["Carcassa frontal", "Ho protegeix tot i deixa entrar l’aire."],
    },
    texto: "Per a l’estiu, **instal·lem aire condicionat** i en fem el **manteniment**. Per a l’hivern, **calderes, calefacció i radiadors**. De l’aparell, te’n pots oblidar: **ens encarreguem de triar-lo, demanar-lo i instal·lar-lo**.",
    whatsapp: "Hola, voldria demanar pressupost de climatització.",
    boton: "Demana pressupost de climatització per WhatsApp", // lo que oye quien usa un lector de pantalla
    hacemos: [
      ["Aire condicionat", "Instal·lació de l’equip i manteniment."],
      ["Calderes", "Instal·lació i reparació, per a l’aigua calenta i la calefacció."],
      ["Calefacció i radiadors", "La calefacció de la casa, amb els radiadors."],
    ],
    galeria: "Treballs de climatització i calefacció",
    fotos: [ // el texto de debajo y lo que se ve en la foto
      ["**Aire condicionat.** La unitat exterior, a la paret.", "Instal·lador dalt d’una escala col·locant una unitat exterior d’aire condicionat Mitsubishi en una paret"],
      ["**Muntatge.** La canonada de la unitat exterior.", "Instal·lador aguantant una canonada al costat d’una unitat exterior d’aire condicionat Mitsubishi"],
      ["**Caldera.** Instal·lació d’una caldera Baxi amb les seves canonades.", "Caldera Baxi instal·lada sobre una base de maons, amb les seves canonades"],
    ],
  },

  // ---------- ELECTRICIDAD ----------
  electricidad: {
    encima: "Electricitat",
    titulo: ["Cada cable,", "al seu lloc."],
    dibujo: "Quadre elèctric muntat, amb totes les palanques amunt i la llum encesa",
    orden: "Peces d’un quadre elèctric, en l’ordre en què es munten",
    piezas: {
      caja: ["Caixa", "Guarda i protegeix tot el quadre."],
      carril: ["Carril DIN", "Subjecta tots els aparells en fila."],
      general: ["Interruptor general", "Talla la llum de tota la casa."],
      sobre: ["Protecció contra sobretensions", "Frena els pics de tensió de la xarxa."],
      diferencial: ["Diferencial", "Si hi ha una fuita, salta i et protegeix."],
      magnetos: ["Magnetotèrmics", "Tallen el circuit que se sobrecarrega."],
      cableado: ["Cablatge", "Porta el corrent a cada circuit."],
      tapa: ["Tapa", "Evita que toquis res amb corrent."],
    },
    texto: "Fem **instal·lacions elèctriques completes** d’habitatges, locals i naus, del quadre a l’últim endoll. **Quadres nous i reformes de quadres**, cablatge i il·luminació. I quan alguna cosa falla, **busquem l’avaria i la reparem**.",
    whatsapp: "Hola, voldria demanar pressupost d’electricitat.",
    boton: "Demana pressupost d’electricitat per WhatsApp",
    hacemos: [
      ["Instal·lacions completes", "Habitatges, locals i naus, de principi a fi."],
      ["Quadres elèctrics", "Quadres nous i reformes de quadres."],
      ["Cablatge, endolls i il·luminació", "Endolls i punts de llum on et facin falta."],
      ["Avaries elèctriques", "Si és greu, li donem prioritat."],
    ],
    galeria: "Treballs d’electricitat",
    fotos: [
      ["**Quadre en obra.** Cablatge d’un quadre elèctric nou.", "Instal·lador dalt d’una escala cablejant un quadre elèctric en una obra"],
      ["**Quadre acabat.** Amb cada interruptor etiquetat.", "Quadre elèctric encastat a la paret, acabat i amb els interruptors etiquetats"],
      ["**Caixa del comptador.** Encastada a la façana.", "Caixa del comptador encastada en una façana, amb la porta oberta"],
    ],
  },

  // ---------- FONTANERÍA ----------
  fontaneria: {
    encima: "Fontaneria",
    titulo: ["Aigua calenta,", "quan la necessites."],
    dibujo: "Aixeta monocomandament muntada, amb els latiguillos i les dues claus d’escaire",
    orden: "Peces d’una aixeta monocomandament, en l’ordre en què es munten",
    piezas: {
      cuerpo: ["Cos", "De llautó cromat. Ho aguanta tot."],
      juntas: ["Juntes i fixació", "La subjecten i eviten que s’escapi aigua."],
      latiguillos: ["Latiguillos", "Porten l’aigua freda i la calenta."],
      llaves: ["Claus d’escaire", "Tanquen l’aigua només d’aquesta aixeta."],
      cartucho: ["Cartutx ceràmic", "Obre, tanca i barreja l’aigua."],
      maneta: ["Maneta", "Regula el cabal i la temperatura."],
      aireador: ["Airejador", "Barreja aire amb l’aigua: gastes menys."],
    },
    texto: "De l’aixeta que degota a la **instal·lació d’aigua completa** d’una nau. Fem **instal·lacions noves, petites i grans**, i **reparem el que falla**. I quan acabem, ho deixem **tot funcionant i endreçat**.",
    whatsapp: "Hola, voldria demanar pressupost de fontaneria.",
    boton: "Demana pressupost de fontaneria per WhatsApp",
    hacemos: [
      ["Instal·lacions d’aigua", "Petites i grans, d’habitatges a naus."],
      ["Canonades i fuites", "Aixetes i cisternes."],
      ["Sanitaris", "Instal·lem vàters, lavabos i dutxes."],
      ["Descalcificadors i filtres", "Per treure la calç i filtrar l’aigua de casa."],
      ["Acumuladors i escalfadors", "Acumuladors elèctrics i escalfadors d’aigua."],
      ["Motors i bombes", "Instal·lació de motors i bombes d’aigua."],
    ],
    galeria: "Treballs de fontaneria",
    fotos: [
      ["**Columna de dutxa.** Termostàtica, amb dutxa de telèfon.", "Columna de dutxa termostàtica amb dutxa de telèfon, en una paret de rajoles grises i beix"],
      ["**Reforma de bany.** Amb lavabo doble.", "Bany amb lavabo doble blanc i dos miralls rodons"],
      ["**Bany amb mampara.** Dutxa, vàter i lavabo.", "Bany amb mampara de dutxa de perfils negres, vàter i moble de lavabo de fusta"],
    ],
  },

  // ---------- ENERGÍA SOLAR ----------
  solar: {
    encima: "Energia solar",
    titulo: ["Produeix la teva", "electricitat."],
    dibujo: "Tres plaques solars sobre la seva estructura, amb l’inversor, la bateria i la caixa de proteccions, al sol",
    orden: "Parts d’una instal·lació solar, en l’ordre en què es munten",
    piezas: {
      estructura: ["Estructura", "Dona la inclinació a les plaques."],
      modulos: ["Plaques", "Converteixen la llum del sol en electricitat."],
      cableado: ["Cablatge", "Uneix les plaques amb l’inversor."],
      protecciones: ["Proteccions", "Tallen el corrent si falla res."],
      bateria: ["Bateria", "Guarda el que sobra per a la nit."],
      inversor: ["Inversor", "Fa que l’energia serveixi a casa."],
    },
    texto: "Instal·lem **plaques solars per a autoconsum**: l’electricitat que produeixen a la teva teulada la gastes a casa. Fem la **instal·lació completa: plaques, inversor i bateries**. I com que també som electricistes, **tota la part elèctrica la fa el mateix equip**, de les plaques al quadre.",
    whatsapp: "Hola, voldria demanar pressupost d’energia solar.",
    boton: "Demana pressupost d’energia solar per WhatsApp",
    foto: "Les nostres plaques solars negres instal·lades sobre una teulada de teules, amb cases al voltant",
    hacemos: [
      ["Plaques solars", "Per a autoconsum, muntades a la teva teulada."],
      ["Inversor i bateries", "Instal·lem l’inversor i les bateries per guardar l’energia."],
      ["La part elèctrica", "La fa el mateix equip: també som electricistes."],
    ],
    galeria: "Treballs d’energia solar",
    fotos: [
      ["**Instal·lació d’inversor solar.** Muntat a la paret i connectat.", "Omar connectant el cablatge d’un inversor solar muntat a la paret, vist de prop"],
      ["**Cablatge de l’inversor.** Els cables de les plaques, per sota.", "Omar connectant els cables de les plaques a la part de sota d’un inversor solar, al costat de l’interruptor"],
    ],
  },

  // ---------- LA CASA: cada botón, sus dos opciones y la frase de cada una (corta y con palabras de la calle) ----------
  casa: {
    titulo: "Casa teva, per dins.",
    texto: "Toca un botó i mira com funciona.",
    foto: "Casa de nit amb els llums encesos, plaques negres a la teulada, porxo, piscina i aire condicionat a la façana",
    volver: "Enrere",
    partes: {
      luz: {
        nombre: "Llum",
        opciones: [
          ["Encén", "Si hi ha una fuita de corrent, la palanca blava baixa sola i talla la llum."],
          ["Apaga", "La primera palanca apaga la llum de tota la casa."],
        ],
        whatsapp: "Hola, voldria demanar pressupost d’electricitat.",
      },
      agua: {
        nombre: "Aigua",
        opciones: [
          ["Freda", "L’aigua freda ve directa del carrer."],
          ["Calenta", "La calenta passa abans per l’escalfador o la caldera."],
        ],
        whatsapp: "Hola, voldria demanar pressupost de fontaneria.",
      },
      aire: {
        nombre: "Aire",
        opciones: [
          ["Fred", "A l’estiu treu la calor de casa i la deixa fresca."],
          ["Calor", "A l’hivern el mateix aparell t’escalfa la casa."],
        ],
        whatsapp: "Hola, voldria demanar pressupost de climatització.",
      },
      placas: {
        nombre: "Plaques",
        opciones: [
          ["De dia", "De dia, el sol et dona llum i omple la bateria."],
          ["De nit", "De nit gastes la llum que ha guardat la bateria."],
        ],
        whatsapp: "Hola, voldria demanar pressupost de plaques solars.",
      },
    },
  },

  // ---------- ¿QUÉ TE PASA?: nunca se anima a tocar la instalación, solo a mirar, desenchufar o cerrar el agua ----------
  pasa: {
    titulo: "Què et passa?",
    texto: "Toca el teu problema i et diem què has de fer.",
    suele: "Què sol ser",
    hacer: "Què has de fer",
    noTocar: "Què no has de tocar",
    noHacer: "Què no has de fer",
    whatsapp: "WhatsApp",
    electrico: "Fa olor de cremat, hi ha espurnes o hi ha aigua a prop de l’electricitat? Allunya-te’n i truca’ns. Si hi ha perill, truca al [112](tel:112).", // sale donde pone {electrico}
    problemas: {
      salta: {
        nombre: "Em salta la llum",
        suele: "Un aparell amb una fuita, o massa aparells engegats alhora. El quadre talla la llum per protegir-te.",
        hacer: "Desendolla l’últim aparell que has engegat, amb les mans eixutes. Si torna a saltar, no insisteixis: deixa la llum tallada.",
        noTocar: "No obris el quadre ni aguantis la palanca perquè no salti.",
        peligro: "{electrico}",
        whatsapp: "Hola, em salta la llum a casa. Em podeu ajudar?",
      },
      noluz: {
        nombre: "No tinc llum",
        suele: "Un tall de llum al carrer, o alguna cosa que ha saltat al teu quadre. Si els veïns tampoc no tenen llum, és del carrer.",
        hacer: "Si és del carrer, avisa la teva distribuïdora: el seu telèfon d’avaries és a la factura. Apaga la planxa, el forn i la vitroceràmica, per si torna la llum.",
        noTocar: "No obris el quadre ni toquis els cables o el comptador.",
        peligro: "{electrico}",
        whatsapp: "Hola, m’he quedat sense llum a casa. Em podeu ajudar?",
      },
      grifo: {
        nombre: "Una aixeta perd aigua",
        suele: "Gairebé sempre és una junta o un cartutx gastat. Si es mulla dins del moble, pot ser un latiguillo.",
        hacer: "Tanca la clau que hi ha sota l’aigüera. Si no pots, tanca la clau de pas de la casa i posa-hi un poval.",
        noTocar: "No forcis la clau si està dura. No toquis endolls ni aparells mullats.",
        peligro: "{electrico}",
        whatsapp: "Hola, tinc una aixeta que perd aigua. Em podeu ajudar?",
      },
      caliente: {
        nombre: "No surt aigua calenta",
        suele: "L’escalfador o la caldera, que està apagat, sense pressió o amb una peça gastada. Si només falla en una aixeta, el problema és en aquella aixeta.",
        hacer: "Prova una altra aixeta per saber si falla a tota la casa. Si la pantalla mostra un error, fes-ne una foto i envia’ns-la.",
        noTocar: "No obris l’aparell ni toquis la part del gas.",
        peligro: "Fa olor de gas? No encenguis res ni toquis interruptors. Obre les finestres, surt de casa i truca al [112](tel:112).",
        whatsapp: "Hola, no em surt aigua calenta. Em podeu ajudar?",
      },
      aire: {
        nombre: "L’aire no refreda",
        suele: "Gairebé sempre són els filtres bruts o la unitat de fora tapada. Si no, li pot faltar gas, i això ho ha de mirar un professional.",
        hacer: "Mira que el comandament estigui en fred. Apaga l’aparell i renta els filtres amb aigua: torna’ls a posar quan estiguin secs.",
        noTocar: "No t’enfilis a mirar la unitat de fora ni l’obris.",
        whatsapp: "Hola, l’aire condicionat no em refreda. Em podeu ajudar?",
      },
      ahorro: {
        nombre: "Vull gastar menys llum",
        suele: "El que més gasta sol ser l’aire, la calefacció i l’aigua calenta. Amb plaques, part d’aquesta llum la poses tu.",
        hacer: "Posa l’aire a 24 o 25 graus a l’estiu i la calefacció a 20 o 21 a l’hivern. Tingues a mà una factura: amb la factura et diem què s’hi pot fer.",
        noHacer: "No compris plaques ni bateries abans que algú miri la teva teulada i la teva factura.",
        whatsapp: "Hola, vull gastar menys llum a casa. Què em recomaneu?",
      },
    },
  },

  // ---------- REFORMAS ----------
  reformas: {
    titulo: "Aigua i llum, amb el mateix equip.",
    texto: "En la reforma del teu bany o la teva cuina fem **tota la part d’aigua i electricitat**, de principi a fi i **amb el mateix equip**.",
    whatsapp: "Hola, voldria demanar pressupost d’una reforma.",
    boton: "Demana pressupost d’una reforma per WhatsApp",
    foto: "Cuina reformada amb mobles clars i rajoles d’efecte marbre",
  },

  // ---------- TRABAJOS REALIZADOS: cada foto, con el nombre de su archivo. Primero el pie y después lo que se ve ----------
  trabajos: {
    titulo: "Treballs fets.",
    galeria: "Fotos de treballs fets",
    ampliar: "Amplia la foto.",
    fotos: {
      "cuadro-electrico-terminado": ["**Quadre elèctric** acabat", "Quadre elèctric encastat a la paret, acabat i amb els interruptors etiquetats"],
      "portada-cableado-cuadro-electrico": ["**Quadre elèctric** en obra", "Instal·lador dalt d’una escala cablejant un quadre elèctric en una obra"],
      "caja-contador-fachada": ["**Caixa del comptador** a la façana", "Caixa del comptador encastada en una façana, amb la porta oberta"],
      "aire-acondicionado-mitsubishi-escalera": ["Instal·lació d’**aire condicionat**", "Instal·lador dalt d’una escala col·locant una unitat exterior d’aire condicionat Mitsubishi en una paret"],
      "aire-acondicionado-vacio-tuberia": ["Muntatge d’**aire condicionat**", "Instal·lador aguantant una canonada al costat d’una unitat exterior d’aire condicionat Mitsubishi"],
      "descalcificador-bwt-filtros": ["**Descalcificador** BWT amb filtres", "Descalcificador BWT blanc amb filtres d’aigua i canonades muntades a la paret"],
      "caldera-baxi": ["Instal·lació de **caldera** Baxi", "Caldera Baxi instal·lada sobre una base de maons, amb les seves canonades"],
      "columna-ducha-termostatica": ["**Columna de dutxa** termostàtica", "Columna de dutxa termostàtica amb dutxa de telèfon, en una paret de rajoles grises i beix"],
      "bano-lavabo-doble-espejos-redondos": ["**Reforma de bany**, lavabo doble", "Bany amb lavabo doble blanc i dos miralls rodons"],
      "bano-mueble-gris-roca": ["**Reforma de bany**, moble Roca", "Bany amb moble de lavabo gris fosc Roca, mirall amb llum i tovalloler"],
      "cocina-reforma": ["**Reforma de cuina**", "Cuina amb mobles clars i rajoles d’efecte marbre"],
      "bano-mampara-negra": ["**Reforma de bany**, mampara negra", "Bany amb mampara de dutxa de perfils negres, vàter i moble de lavabo de fusta"],
    },
  },

  // ---------- POR QUÉ CON NOSOTROS ----------
  porque: {
    titulo: "Per què amb nosaltres.",
    lista: [
      ["Pressupost gratuït.", "Anem a veure-ho o, si és una cosa senzilla, et donem preu directament. Saps què costa abans de començar."],
      ["Més de {anos} anys.", "Fent instal·lacions i reparacions en habitatges, locals i naus."],
      ["Material al taller.", "Tenim de tot al nostre taller d’Ulldecona: electricitat, fontaneria i climatització."],
      ["Avaries greus, primer.", "Si és urgent, li donem prioritat i hi anem al més aviat possible."],
    ],
  },

  // ---------- NOSOTROS ----------
  nosotros: {
    encima: "Empresa familiar a Ulldecona",
    titulo: "Nosaltres.",
    texto: "Som **Karim**, amb més de {anos} anys d’ofici, i **Omar**, el seu fill, que s’ha format en Electricitat i treballa amb ell. Fem instal·lacions i reparacions d’electricitat, fontaneria i climatització, i parles sempre **directament amb el professional** que fa la feina.",
    fotos: [
      "Karim aguantant una canonada al costat d’una unitat exterior d’aire condicionat Mitsubishi",
      "Omar connectant el cablatge d’un inversor solar muntat a la paret",
    ],
  },

  // ---------- RESEÑAS Y SUGERENCIAS. La parte «Ressenyes» de la portada solo sale cuando hay alguna (las reseñas de los clientes no se traducen: están en resenas.js) ----------
  resenas: {
    titulo: "Ressenyes.",
    google: "Mira les de Google",
    otra: "Hem treballat a casa teva? Explica com va anar.", // en la portada, debajo de las que ya hay
    cuantas: "Quantes estrelles ens poses?",
    empieza: "Toca les estrelles per començar.",
    nombre: "El teu nom de pila",
    pueblo: "El teu poble",
    trabajo: "Quina feina et vam fer?",
    como: "Com va anar?",
    permiso: "La podeu publicar al web amb el meu nom de pila i el meu poble. Si no ho marques, només la llegirem nosaltres.",
    porWhatsapp: "Envia per WhatsApp",
    porCorreo: "Envia per correu",
    nota: "Fem servir el que escriguis només per a això. Ens pots demanar que la traguem quan vulguis. Més informació a la [política de privacitat](privacidad).",
    sugerencia: "El teu suggeriment",
  },

  // Dos páginas sueltas. A la primera se llega con el enlace que se manda a los clientes; a la segunda, desde el pie
  resena: {
    titulo: "La teva ressenya",
    descripcion: "Toca les estrelles i explica’ns com va anar la feina.", // sale al mandar el enlace por WhatsApp
    entrada: "Explica’ns com va anar la feina.",
  },
  sugerencia: {
    titulo: "Què milloraries?",
    descripcion: "Explica’ns què podríem fer millor.",
  },

  // ---------- CONTACTO: título, texto y enlace de cada tarjeta ----------
  contacto: {
    titulo: "Contacte.",
    texto: "Truca’ns, escriu-nos o vine al taller. Treballem a {zona}.",
    formas: "Formes de contacte",
    llamar: ["Truca’ns", "Parles directament amb el professional."],
    whatsapp: ["WhatsApp", "Explica’ns què passa i, si pots, envia una foto.", "Escriu per WhatsApp"],
    taller: ["Visita’ns al taller", "Com arribar-hi"],
    escribe: ["Escriu-nos", "Explica’ns què necessites i et preparem el pressupost.", "Demana pressupost"],
  },

  // ---------- PREGUNTAS ----------
  preguntas: {
    titulo: "Preguntes.",
    lista: [
      ["A quines zones treballeu?", "A Ulldecona, Alcanar, els Barris d’Ulldecona i els voltants. Si ets una mica més lluny, truca’ns i ho mirem."],
      ["El pressupost costa res?", "No, el pressupost és gratuït i sense compromís."],
      ["Feu feines petites?", "Sí. Des de canviar un endoll o una aixeta fins a una instal·lació completa."],
      ["Ateneu urgències?", "Sí. Si és una avaria greu, li donem prioritat i hi anem al més aviat possible."],
      ["Teniu material?", "Sí. Tenim tota mena de material d’electricitat, fontaneria i climatització."],
      ["Quines formes de pagament accepteu?", "Efectiu, Bizum i transferència bancària."],
    ],
  },

  // ---------- PIE ----------
  pie: {
    pie: "Peu de pàgina",
    servicios: "Serveis",
    empresa: "L’empresa",
    trabajos: "Treballs fets",
    porque: "Per què amb nosaltres",
    nosotros: "Nosaltres",
    resenas: "Ressenyes",
    pasa: "Què et passa?",
    preguntas: "Preguntes freqüents",
    contacto: "Contacte",
    whatsapp: "WhatsApp",
    aviso: "Avís legal",
    privacidad: "Privacitat",
    sugerencias: "Suggeriments",
  },

  // ---------- FORMULARIO DE PRESUPUESTO ----------
  formulario: {
    titulo: "Demana el teu pressupost.",
    texto: "Explica’ns què necessites. El pressupost és gratuït i sense compromís.",
    nombre: "Nom",
    telefono: "Telèfon",
    correo: "Correu electrònic",
    servicio: "Servei",
    elige: "Tria una opció",
    otro: "Un altre",
    mensaje: "Missatge",
    ejemplo: "Ex.: tinc una fuita sota l’aigüera, o vull canviar el quadre elèctric",
    responsable: "Responsable: {titular}. Fem servir les teves dades només per respondre la teva sol·licitud i fer-te el pressupost.",
    derechos: "Hi pots accedir, les pots corregir o esborrar, entre altres drets, escrivint a {correo}.",
    leido: "He llegit la [política de privacitat](privacidad).",
    comoLlega: "S’obrirà WhatsApp amb tot ja escrit. Només has de tocar enviar.",
    porWhatsapp: "Envia per WhatsApp",
    porCorreo: "Envia per correu",
    cerrar: "Tanca",
  },

  // ---------- AVISOS: lo que sale al usar la web, y los mensajes que llegan por WhatsApp o por correo ----------
  avisos: {
    menu: { abrir: "Obre el menú", cerrar: "Tanca el menú" },
    galeria: { pausar: "Pausa", reproducir: "Reprodueix" },
    foto: { grande: "Foto ampliada", cerrar: "Tanca", anterior: "Foto anterior", siguiente: "Foto següent" },
    formulario: {
      // Salen debajo de cada casilla:
      faltaNombre: "Escriu el teu nom.",
      faltaTelefono: "Escriu el teu telèfon, perquè et puguem trucar.",
      telefonoCorto: "Falten números. Revisa el teu telèfon.",
      correoMal: "Aquest correu no està complet. Corregeix-lo o deixa’l buit.",
      faltaPrivacidad: "Marca aquesta casella per poder enviar-ho.",
      // Salen debajo de los botones:
      enviando: "S’està enviant…",
      gracias: "Gràcies! Et respondrem ben aviat.",
      error: "No s’ha pogut enviar. Truca’ns o escriu-nos per WhatsApp.",
      abreWhatsapp: "S’ha obert WhatsApp amb el teu missatge ja escrit. Només falta que toquis enviar. Si no s’ha obert, truca’ns al {telefono}.",
      abreCorreo: "S’ha obert el teu correu amb el missatge ja escrit. Només falta que toquis enviar. Si no s’ha obert, fes servir WhatsApp o truca’ns al {telefono}.",
      // El mensaje que nos llega:
      asunto: "Sol·licitud de pressupost", // el asunto del correo
      saludo: "Hola, vull demanar pressupost.",
      nombre: "Nom", telefono: "Telèfon", correo: "Correu electrònic", servicio: "Servei",
    },
    resenas: {
      de5: "{n} de 5 estrelles",
      votos: ["Malament. Explica’ns què va passar.", "Regular. Què va fallar?", "Bé. Què hi va faltar?", "Molt bé. Què et va agradar?", "Perfecte! Què et va agradar?"], // de 1 a 5 estrellas
      falta: "Falta omplir alguna cosa.",
      faltaVoto: "Toca primer les estrelles.",
      enviado: "S’ha obert el missatge ja escrit. Només falta que l’enviïs.",
      asunto: "Ressenya des del web",
      saludo: "Hola, us deixo una ressenya:",
      nombre: "Nom", pueblo: "Poble", trabajo: "Feina",
      permisoSi: "Sí, la podeu publicar al web amb el meu nom de pila i el meu poble.",
      permisoNo: "No la publiqueu: és només per a vosaltres.",
      asuntoMejora: "Suggeriment des del web",
      saludoMejora: "Hola, us faig un suggeriment:",
    },
  },

  // =====================================================================
  // PÁGINAS LEGALES. Van entre comillas inclinadas (`): dentro, cada línea es un párrafo;
  // «## » delante es un título, «- » un punto de una lista y «| » un dato con su nombre.
  // Si cambias algo que afecte a los datos de la gente, cambia también la fecha.
  // =====================================================================

  // ---------- AVISO LEGAL ----------
  avisoLegal: {
    titulo: "Avís legal",
    descripcion: "Dades del titular del web d’{nombre} i condicions d’ús.",
    fecha: "Actualitzat el 20 de desembre de 2026.",
    texto: `
## Qui hi ha darrere d’aquest web
| Titular | {titular}, treballador autònom
| Nom comercial | {nombre}
| NIF | {nif}
| Domicili | {direccion}
| Correu | [{correo}](correo)
| Telèfon | [+34 {telefono}](telefono)

## A què ens dediquem
Fem instal·lacions i reparacions d’electricitat, fontaneria, climatització i calefacció, energia solar i reformes de bany i cuina a {zona}.

## Ús del web
Aquest web serveix perquè coneguis els nostres serveis i ens demanis pressupost. En fer-lo servir, et compromets a fer-ho de bona fe i respectant la llei.
La informació sobre els serveis és general. El preu i les condicions de cada feina són els del pressupost que et fem.

## Textos, fotos i logotip
Els textos, les fotos de les nostres feines, les animacions i el logotip {corto} són nostres o els fem servir amb permís. No els copiïs ni els facis servir sense demanar-nos-ho abans. La lletra del web, Inter, té una llicència lliure: la SIL Open Font License.

## Enllaços a altres serveis
Alguns botons et porten a serveis d’altres empreses, com WhatsApp o Google Maps. No responem del seu contingut ni de com funcionen: tenen les seves pròpies condicions i la seva pròpia política de privacitat.

## Responsabilitat
Procurem que el web funcioni bé i que la informació estigui al dia, però no podem garantir que no hi hagi mai errors o interrupcions.

## Les teves dades
Com fem servir les dades que ens dones ho expliquem a la [política de privacitat](privacidad).

## Llei aplicable
Aquest web i aquest avís legal es regeixen per la llei espanyola.
`,
  },

  // ---------- PRIVACIDAD ----------
  privacidad: {
    titulo: "Política de privacitat",
    descripcion: "Quines dades fa servir {nombre}, per a què, quant de temps les guarda i quins drets tens.",
    fecha: "Actualitzat el 24 de desembre de 2026.",
    entrada: "Aquí t’expliquem quines dades teves fem servir, per a què, quant de temps les guardem i quins drets tens.",
    texto: `
## Qui és el responsable
El responsable de les teves dades és {titular}, treballador autònom, amb NIF {nif} i domicili a {direccion}. Treballa amb el nom comercial {nombre}.
Per a qualsevol cosa sobre les teves dades, escriu-nos a [{correo}](correo) o truca’ns al [+34 {telefono}](telefono).

## Quines dades fem servir i per a què
- **Si ens demanes pressupost amb el formulari:** el teu nom i el teu telèfon i, si vols, el teu correu, el servei i el que ens expliquis. El formulari no envia ni guarda res pel seu compte: obre WhatsApp o, si ho prefereixes, el teu correu, amb el missatge ja escrit, i ets tu qui ens l’envia.
- **Si ens escrius per WhatsApp o per correu, o ens truques:** el teu número o el teu correu i el que ens expliquis.
- **Si fas servir la casa interactiva:** res. El que toques o contestes es queda al teu navegador i no es guarda. Només ens arriba si prems el botó de WhatsApp i ens envies el missatge.
- **Si ens deixes una ressenya o un suggeriment:** el teu nom de pila, el teu poble, la feina que vam fer, les estrelles i el que escriguis. El web no ho guarda: s’obre WhatsApp o el teu correu amb el missatge ja escrit, i ets tu qui ens l’envia. En el suggeriment només demanem el text.
- **Si ens encarregues una feina:** les dades que calen per fer-la i per fer-te la factura.
Les fem servir només per respondre’t, preparar-te el pressupost i, si ens l’encarregues, fer la feina i facturar-la. Les ressenyes les publiquem en aquest web només si marques que ens dones permís, amb el teu nom de pila, el teu poble i la feina. No fem servir les teves dades per a publicitat ni fem perfils. El teu nom i el teu telèfon els necessitem per poder contestar-te; la resta és opcional.

## Per què les podem fer servir
- **Per respondre’t i preparar-te el pressupost:** perquè ens ho demanes tu (article 6.1.b del Reglament general de protecció de dades).
- **Per fer la feina:** pel contracte que tenim amb tu (article 6.1.b).
- **Per publicar la teva ressenya:** perquè ens dones permís (article 6.1.a). El pots retirar quan vulguis, i la traiem. Això no afecta el que es va fer abans de retirar-lo.
- **Per llegir el teu suggeriment o una ressenya que no es publica:** pel nostre interès legítim a millorar (article 6.1.f).
- **Per a la factura i la comptabilitat:** perquè ho exigeix la llei (article 6.1.c).
- **Perquè el web funcioni i estigui protegit:** pel nostre interès legítim en això (article 6.1.f).

## Quant de temps les guardem
- Si ens demanes pressupost i al final no fem la feina, esborrem les teves dades al cap d’un any des de l’últim contacte.
- Les ressenyes publicades continuen al web fins que ens demanis que les traguem. Els suggeriments i les ressenyes que no es publiquen els esborrem al cap d’un any.
- Si ets client, les guardem mentre duri la feina i, després, el temps que obliga la llei per a les factures i la comptabilitat (en general, sis anys).

## Qui més les pot veure
No venem ni cedim les teves dades a ningú, excepte quan ho exigeix la llei (per exemple, a Hisenda). Si ens dones permís per publicar la teva ressenya, la pot llegir qualsevol persona que entri al web. Per funcionar fem servir aquests serveis, que poden tractar dades als Estats Units:
- **Vercel Inc.** allotja el web. Com qualsevol servidor, registra dades tècniques de cada visita, com l’adreça IP, el navegador i la pàgina que es demana, per servir el web i protegir-lo.
- **Google (Gmail)** és on rebem els correus.
- **WhatsApp**, si ens escrius o ens envies el formulari per aquí. A Europa el presta WhatsApp Ireland Limited, amb les seves pròpies condicions i la seva pròpia política de privacitat.
Les tres empreses tracten les dades als Estats Units amb les garanties del Marc de Privacitat de Dades UE-EUA, que la Comissió Europea reconeix com a suficients.

## Els teus drets
Ens pots demanar en qualsevol moment:
- Saber quines dades teves tenim (accés).
- Corregir-les si estan malament (rectificació).
- Esborrar-les (supressió).
- Que deixem de fer-les servir, o que només les guardem sense fer-les servir (oposició i limitació).
- Rebre-les per portar-les a un altre lloc (portabilitat).
Escriu-nos a [{correo}](correo) o envia’ns una carta a {direccion} dient què vols. Si no podem saber que ets tu, et demanarem que ho acreditis. Et contestem en un mes com a màxim.
Si creus que no hem tractat bé les teves dades, pots reclamar davant de l’Agència Espanyola de Protecció de Dades, a [aepd.es](https://www.aepd.es).

## Galetes (cookies)
Aquest web no fa servir galetes ni eines d’anàlisi o de publicitat, i no carrega res d’altres empreses: fins i tot la lletra està guardada al mateix web. Per això no et demanem permís per a galetes.
Només guarda al teu navegador una marca tècnica (es diu «ko-entrada») per no repetir-te l’animació d’entrada mentre tinguis la pestanya oberta. S’esborra quan la tanques i no serveix per identificar-te.
Els botons de WhatsApp i de Google Maps et porten a aquests serveis, que tenen les seves pròpies galetes i les seves pròpies polítiques.

## Canvis
Si canviem alguna cosa d’aquesta política, ho posarem aquí amb la nova data d’actualització.
`,
  },
};
