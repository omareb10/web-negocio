/* =========================================================
   TEXTOS de las partes interactivas, en castellano.
   Para traducir la web basta con cambiar lo que va entre comillas
   (lo que está entre llaves, como {hora}, se rellena solo: no se toca).
   ========================================================= */
window.TEXTOS = {
  // Una frase por parte y por opción: corta, con palabras de la calle. Los botones «Volver» y «Pedir presupuesto» están en index.html
  casa: {
    luz: {
      nombre: "Luz", opciones: ["Encender", "Apagar"], whatsapp: "Hola, quería pedir presupuesto de electricidad.",
      frases: ["Si hay una fuga de corriente, la palanca azul baja sola y corta la luz.", "La primera palanca apaga la luz de toda la casa."],
    },
    agua: {
      nombre: "Agua", opciones: ["Fría", "Caliente"], whatsapp: "Hola, quería pedir presupuesto de fontanería.",
      frases: ["El agua fría viene directa de la calle.", "La caliente pasa antes por el termo o la caldera."],
    },
    aire: {
      nombre: "Aire", opciones: ["Frío", "Calor"], whatsapp: "Hola, quería pedir presupuesto de climatización.",
      frases: ["En verano saca el calor de casa y la deja fresca.", "En invierno el mismo aparato te calienta la casa."],
    },
    placas: {
      nombre: "Placas", opciones: ["De día", "De noche"], whatsapp: "Hola, quería pedir presupuesto de placas solares.",
      frases: ["De día, el sol te da luz y llena la batería.", "De noche gastas la luz que guardó la batería."],
    },
  },

  // «¿Qué te pasa?», la lista de problemas. Nunca se anima a tocar la instalación: solo a mirar, desenchufar o cerrar el agua.
  averias: {
    suele: "Qué suele ser", mientras: "Qué hacer", no: "Qué no tocar", llamar: "Llamar", ayuda: "WhatsApp",
    electrico: "¿Huele a quemado, hay chispas o hay agua cerca de la electricidad? Aléjate y llámanos. Si hay peligro, llama al 112.",
    lista: {
      salta: {
        nombre: "Me salta la luz",
        suele: "Un aparato con una fuga, o demasiados aparatos encendidos a la vez. El cuadro corta la luz para protegerte.",
        mientras: "Desenchufa lo último que encendiste, con las manos secas. Si vuelve a saltar, no insistas: déjala cortada.",
        no: "No abras el cuadro ni sujetes la palanca para que no salte.",
        whatsapp: "Hola, me salta la luz en casa. ¿Me podéis ayudar?",
      },
      noluz: {
        nombre: "No tengo luz",
        suele: "Un corte en la calle, o algo que ha saltado en tu cuadro. Si los vecinos tampoco tienen luz, es de la calle.",
        mientras: "Si es de la calle, avisa a tu distribuidora: su teléfono de averías está en la factura. Apaga la plancha, el horno y la vitro, por si vuelve la luz.",
        no: "No abras el cuadro ni toques los cables o el contador.",
        whatsapp: "Hola, me he quedado sin luz en casa. ¿Me podéis ayudar?",
      },
      grifo: {
        nombre: "Pierde un grifo",
        suele: "Casi siempre es una junta o un cartucho gastado. Si moja dentro del mueble, puede ser un latiguillo.",
        mientras: "Cierra la llave que hay debajo del fregadero. Si no puedes, cierra la llave de paso de la casa y pon un cubo.",
        no: "No fuerces la llave si está dura. No toques enchufes ni aparatos mojados.",
        whatsapp: "Hola, tengo un grifo que pierde agua. ¿Me podéis ayudar?",
      },
      caliente: {
        nombre: "No sale agua caliente",
        suele: "El termo o la caldera, que está apagado, sin presión o con una pieza gastada. Si solo falla en un grifo, el problema está en ese grifo.",
        mientras: "Prueba otro grifo para saber si falla en toda la casa. Si la pantalla enseña un error, hazle una foto y mándanosla.",
        no: "No abras el aparato ni toques la parte del gas.",
        peligro: "¿Huele a gas? No enciendas nada ni toques interruptores. Abre las ventanas, sal de casa y llama al 112.",
        whatsapp: "Hola, no me sale agua caliente. ¿Me podéis ayudar?",
      },
      aire: {
        nombre: "El aire no enfría",
        suele: "Casi siempre son los filtros sucios o la unidad de fuera tapada. Si no, puede faltarle gas, y eso lo tiene que mirar un profesional.",
        mientras: "Mira que el mando esté en frío. Apaga el aparato y lava los filtros con agua: ponlos cuando estén secos.",
        no: "No te subas a mirar la unidad de fuera ni la abras.",
        whatsapp: "Hola, el aire acondicionado no me enfría. ¿Me podéis ayudar?",
      },
      ahorro: {
        nombre: "Quiero gastar menos luz",
        suele: "Lo que más gasta suele ser el aire, la calefacción y el agua caliente. Con placas, parte de esa luz la pones tú.",
        mientras: "Pon el aire a 24 o 25 grados en verano y la calefacción a 20 o 21 en invierno. Ten a mano una factura: con ella te decimos qué se puede hacer.",
        tituloNo: "Qué no hacer",
        no: "No compres placas ni baterías antes de que alguien mire tu tejado y tu factura.",
        peligro: "", whatsapp: "Hola, quiero gastar menos luz en casa. ¿Qué me recomendáis?",
      },
    },
  },

  opiniones: {
    de5: "{n} de 5 estrellas",
    votos: { 1: "Mal. Cuéntanos qué pasó.", 2: "Regular. ¿Qué falló?", 3: "Bien. ¿Qué faltó?", 4: "Muy bien. ¿Qué te gustó?", 5: "¡Perfecto! ¿Qué te gustó?" },
    otra: "¿Hemos trabajado en tu casa? Cuenta cómo fue.",
    nombre: "Nombre", pueblo: "Pueblo", trabajo: "Trabajo",
    saludoResena: "Hola, os dejo una reseña:", saludoMejora: "Hola, os hago una sugerencia:", asuntoResena: "Reseña desde la web", asuntoMejora: "Sugerencia desde la web",
    permisoSi: "Sí, podéis publicarla en la web con mi nombre de pila y mi pueblo.", permisoNo: "No la publiquéis: es solo para vosotros.",
    falta: "Falta rellenar algo.", faltaVoto: "Toca primero las estrellas.", enviado: "Se ha abierto el mensaje ya escrito. Solo falta que lo envíes.",
  },
};
