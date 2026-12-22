/* =========================================================
   TEXTOS de las partes interactivas, en castellano.
   Para traducir la web basta con cambiar lo que va entre comillas
   (lo que está entre llaves, como {hora}, se rellena solo: no se toca).
   ========================================================= */
window.TEXTOS = {
  casa: {
    ayudaLienzo: "Casa en 3D. Gírala con las flechas del teclado.",
    girar: "Arrastra para girarla",
    volver: "Volver a la casa",
    quiero: "Quiero esto en mi casa",
    cargando: "Preparando la casa…",
    placas: {
      titulo: "Placas solares.",
      whatsapp: "Hola, he visto la casa de la web y quiero placas solares en mi casa.",
      obra: "Primero los soportes, después las placas y el cable. Al final, el inversor y la batería.",
      hora: "Hora del día", bateria: "Batería", ejemplo: "Ejemplo de un día de sol.", repetir: "Ver la instalación otra vez",
      estados: {
        amanece: "Sale el sol y las placas empiezan a producir. Lo que falta viene de fuera.",
        sobra: "Las placas dan luz a toda la casa. Lo que sobra se guarda en la batería.",
        llena: "La batería ya está llena. Lo que sobra sale a la red.",
        justa: "Las placas ya no llegan a todo. La batería pone lo que falta.",
        noche: "De noche no hay sol. La casa gasta lo que guardó la batería.",
        red: "La batería se ha acabado. Ahora la luz viene de la red, como siempre.",
      },
    },
    luz: {
      titulo: "Electricidad.",
      whatsapp: "Hola, he visto la casa de la web y quiero revisar o cambiar la instalación eléctrica de mi casa.",
      texto: "Toca una habitación y mira por dónde le llega la corriente.",
      apagada: "Todo apagado. El cuadro sigue ahí, esperando.",
      habitaciones: "Habitaciones", salon: "Salón", cocina: "Cocina", recibidor: "Entrada", dormitorio: "Dormitorio", bano: "Baño", fuera: "Fuera",
      fuga: "Simular una fuga", rearmar: "Subir el diferencial",
      fugaAhora: "El horno tiene una fuga: parte de la corriente se escapa por donde no debe.",
      fugaSalta: "Salta el diferencial y corta toda la casa en una fracción de segundo. Así esa corriente no pasa por ti si tocas el horno.",
      fugaFin: "Vuelve la luz. En tu casa, si salta otra vez, no insistas: llámanos y buscamos la fuga.",
    },
    agua: {
      titulo: "Fontanería.",
      whatsapp: "Hola, he visto la casa de la web y necesito un trabajo de fontanería en mi casa.",
      texto: "Abre un grifo y sigue el agua desde la llave general.",
      grifos: "Grifos", cocina: "Cocina", bano: "Baño", temperatura: "Temperatura", fria: "Fría", caliente: "Caliente",
      sale: "El agua entra por la llave general y sube por su tubería hasta el grifo.",
      saleCaliente: "El agua fría entra en el termo, se calienta y va al grifo por su propia tubería.",
      fuga: "Simular una fuga", cerrar: "Cerrar la llave de paso", reparar: "Reparar y abrir el agua",
      fugaAhora: "Se ha roto una tubería debajo del fregadero. Lo primero es cerrar la llave de paso.",
      fugaCerrada: "Cerrada. Ya no sale agua. Busca hoy dónde está la tuya: suele estar a la entrada, en la cocina o junto al contador.",
      fugaFin: "Tubería cambiada y agua abierta.",
    },
    clima: {
      titulo: "Climatización.",
      whatsapp: "Hola, he visto la casa de la web y quiero aire acondicionado en mi casa.",
      modo: "Modo", frio: "Frío", calor: "Calor", temperatura: "Temperatura", sube: "Subir la temperatura", baja: "Bajar la temperatura",
      sala: "Ahora en el salón: {grados} °C",
      textoFrio: "El split enfría el aire del salón. El calor viaja por las tuberías de cobre y sale por la unidad de fuera.",
      textoCalor: "Ahora trabaja al revés: coge calor de la calle, aunque haga frío, y lo mete en casa.",
      derrocheFrio: "Tan bajo gasta mucho más. Con 24 o 25 grados en verano se está bien.",
      derrocheCalor: "Tan alto gasta mucho más. Con 20 o 21 grados en invierno se está bien.",
    },
  },

  // «¿Qué te pasa?», dentro de la casa. Nunca se anima a tocar la instalación: solo a mirar, desenchufar o cerrar el agua.
  averias: {
    titulo: "¿Qué te pasa?", texto: "Toca lo que te pasa y la casa te enseña dónde puede estar.", volver: "Volver a la casa", otra: "Otro problema",
    suele: "Qué suele ser", mientras: "Mientras tanto", no: "No hagas esto", ayuda: "Pedir ayuda por WhatsApp", llamar: "Llamar", emergencias: "Llamar al 112",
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
