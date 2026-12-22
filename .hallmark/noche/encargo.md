# Encargo de la noche (texto de Omar, tal cual)

PLAN PARA ESTA NOCHE. Sustituye a cualquier encargo anterior de «trabaja de noche». Me voy a dormir y no podré contestarte. No te pares a preguntar: elige la opción más sensata, apúntala y sigue.

OBJETIVO
Que la web de Instal·lacions Karim i Omar parezca hecha por un estudio de primer nivel y que quien entre, flipe. Pero es una empresa real: el cliente viene a saber qué hacemos, cuánto cuesta y si puede fiarse. Cada efecto tiene que explicar algo o ayudar a contactar. Usa la skill Hallmark.

ESTILO: NO REDISEÑES LA WEB
El estilo que tiene ahora me gusta: es el de las páginas de producto de Apple, con fondo negro, mucho espacio, letra grande y animaciones ligadas al scroll. Todo lo nuevo tiene que parecer hecho por la misma persona y el mismo día que lo que ya existe: mismos tokens, tamaños, botones, bordes y ritmo. Solo cambia de verdad la portada, y también dentro de este estilo.
- Paleta y letra de la marca: negro, blanco, dorado e Inter. El logo K&O y la animación de entrada no se tocan.
- No reordenes las secciones que ya hay; si crees que conviene, proponlo en el resumen.
- Nada de aspecto genérico de IA: ni degradados morados, ni tarjetas de cristal, ni emojis, ni iconos dentro de circulitos, ni filas de tres tarjetas iguales, ni frases vacías tipo «soluciones innovadoras».
- Antes de cerrar cada bloque, ponlo al lado de una sección actual y comprueba que encajan.

FORMA DE TRABAJAR
- Termina lo que tengas a medias del split y guárdalo con un commit local en su rama. Luego crea una rama nueva, "noche", que lo incluya.
- Sigue el orden de los bloques. Acaba y prueba uno antes de empezar el siguiente. Prefiero 4 bloques perfectos que 8 a medias.
- Haz un commit local al acabar cada bloque, para no perder nada si te quedas sin uso.
- Mantén NOCHE.md al día (hecho, en curso, pendiente), para poder retomarlo con un «sigue».
- En cada bloque visual: haz capturas en ordenador y móvil, míralas con ojo crítico como un director de arte y mejóralo hasta 3 rondas.
- Monta las novedades en la rama "noche" y crea una página de pruebas con enlaces a cada bloque.

BLOQUE 1. PORTADA NUEVA
La actual no me gusta nada. La animación de entrada (el logo) sí: no la toques, y que la portada nazca de ese negro sin corte.
- Quita la foto de mi padre con el cuadro a medio cablear: se ve borrosa y el trabajo no luce. Busca en img/trabajos una más limpia, nítida y de un trabajo acabado. Si ninguna tiene calidad para pantalla grande, haz la portada en 3D y dímelo.
- Tiene que ser muy visual y con profundidad: luz, sombras, materiales reales y un movimiento suave al mover el ratón o bajar.
- En 3 segundos se tiene que entender quiénes somos, qué hacemos, dónde y cómo pedir presupuesto. Que se lea «Instal·lacions Karim i Omar».
- Fuera la franja gris de arriba. Botón con los colores de la marca y buen contraste.
- Haz 2 versiones muy distintas, deja puesta la mejor y guarda la otra para que compare.

BLOQUE 2. LAS OTRAS TRES SECCIONES 3D, DESMONTADAS
Lo mismo que el split, con la misma calidad: al llegar, todas las piezas flotando a la vez, cada una con una línea fina, su nombre y una explicación de una línea; al bajar, cada una viaja a su sitio y encaja. Si se sube, se desmonta.
- Electricidad: cuadro eléctrico (caja, carril DIN, interruptor general, protección contra sobretensiones, diferencial, magnetotérmicos, cableado, tapa). Al final se enciende.
- Fontanería: un grifo monomando (cuerpo, cartucho cerámico, maneta, aireador, latiguillos, juntas, llaves de escuadra). Al final sale agua.
- Placas: estructura, módulos, cableado, inversor, batería y protecciones. Al final les da el sol y producen.
- Que todo sea técnicamente correcto. Si dudas de una pieza, investígalo.
- Textos en HTML por encima, nunca dentro de la imagen. En móvil, que se lean sin tapar las piezas.

BLOQUE 3. LA CASA 3D INTERACTIVA (la joya de la web)
Una casa bonita y actual, de estilo mediterráneo, vista desde fuera, que se puede girar con el dedo o el ratón. Cuatro etiquetas señalan: tejado (placas), cuadro (luz), baño o cocina (agua) y fachada (clima).
Al tocar una, la cámara se acerca con suavidad y ocurre esto:
- PLACAS: animación rápida de la instalación. Se fijan los soportes, van cayendo las placas y encajan, baja el cable y se conectan el inversor y la batería. Después queda interactivo: un control de hora mueve el sol, del día a la noche. De día se ve la energía ir de las placas a la casa y lo que sobra a la batería; de noche la casa tira de la batería y, si se acaba, de la red. Explícalo con frases cortas.
- LUZ: la pared se vuelve transparente y se ven el cuadro y los circuitos. Se encienden y apagan habitaciones y se ve por dónde va la corriente. Un botón simula una fuga y salta el diferencial, explicando por qué eso protege a las personas.
- AGUA: se ven las tuberías, fría en azul y caliente en rojo. Al abrir un grifo se ve el recorrido desde la llave general. Un botón simula una fuga y enseña a cerrar la llave de paso.
- CLIMA: se ven la unidad exterior, las tuberías y el split. El usuario elige frío o calor y la temperatura, y ve cómo se mueve el aire y cambia la habitación.
Siempre: botón para volver a la casa entera y botón «Quiero esto en mi casa», que abre WhatsApp con el servicio ya escrito.
Usa 3D en tiempo real con la librería guardada en la propia web. Que se cargue solo al acercarse a la sección, sin frenar el resto, y con una imagen fija de reserva si el móvil no puede.
Que NO parezca un juguete ni un videojuego barato: cuida proporciones, materiales, luz y sombras.

BLOQUE 4. CALCULADORA DE PRESUPUESTO ORIENTATIVO
Paso a paso, una pregunta por pantalla, fácil para una persona mayor: qué necesitas, detalles (cuántos splits, metros, puntos de luz, tipo de vivienda...), pueblo y urgencia. Al final, una horquilla «entre X € y Y €», nunca un precio exacto.
- Junto al resultado, bien visible: «Estimación orientativa. No es un presupuesto ni compromete a las partes. El precio final puede variar y se confirma después de ver el trabajo.» Indica si incluye IVA.
- Botón que abre WhatsApp con todas las respuestas ya escritas.
- NO TE INVENTES PRECIOS. Pon todas las tarifas en un solo archivo, marcadas como PENDIENTE. Usa números de ejemplo solo para probar, con un aviso visible de «PRECIOS DE PRUEBA». Déjame en PRECIOS.md la lista de lo que tengo que preguntarle a mi padre.

BLOQUE 5. RESEÑAS Y SUGERENCIAS
- Una parte para dejar una reseña (estrellas, nombre de pila, pueblo, qué trabajo se hizo y comentario) y otra para sugerir mejoras.
- De momento, que se envíen por WhatsApp o correo. No abras cuentas ni bases de datos. Las reseñas se publican a mano, desde un archivo, y solo con permiso del cliente.
- PROHIBIDO inventar reseñas, estrellas o clientes. Si aún no hay ninguna, diseña un estado vacío elegante que invite a ser el primero. Deja preparado el enlace a las reseñas de Google, vacío.
- Actualiza la política de privacidad para que lo incluya.

BLOQUE 6. EL CABLE DE LUZ
Un cable dorado muy fino que recorre toda la página conforme se baja y une las secciones: enciende el cuadro, se transforma en tubería con agua, pasa por el split como aire, sube a las placas y termina enchufándose en el botón de contacto, que se ilumina. Elegante y discreto: nunca tapa texto ni distrae. Ligero, en SVG.

BLOQUE 7. «¿QUÉ TE PASA?»
Reutiliza la casa 3D. El cliente toca su problema: me salta la luz, no tengo luz, pierde un grifo, no sale agua caliente, el aire no enfría, quiero gastar menos luz. La casa enseña dónde puede estar, en 2 frases qué suele ser, qué puede hacer mientras tanto sin peligro y qué NO debe tocar. Nunca animes a manipular la instalación eléctrica. Si hay olor a quemado, chispas o agua cerca de la electricidad: que se aleje y llame, y al 112 si hay peligro. Botón de WhatsApp con el problema ya escrito.

BLOQUE 8. ACABADO PROFESIONAL
Repasa la web entera: espacios, tamaños, alineaciones, transiciones, estados de los botones, textos claros y sin relleno, fotos nítidas, y que todo parezca una sola web y no trozos pegados. Botones de llamar y WhatsApp siempre a mano en el móvil.

REGLAS PARA TODO
- Fluida en un móvil normal con 4G en la primera visita. Conserva el arreglo de la carga de fotogramas. Mide cuánto pesa y tarda antes y después. Lo pesado se carga solo cuando hace falta.
- Funciona en Safari de iPhone, Chrome, tableta y ordenador. Se puede usar con teclado y respeta «reducir movimiento».
- Sin cargar nada de otras empresas, sin cookies y sin banner.
- No inventes datos de la empresa: ni años, ni garantías, ni certificados, ni número de clientes, ni precios. No uses imágenes generadas como si fueran trabajos nuestros.
- Textos en castellano, todos en un sitio fácil de traducir, porque después haremos la versión en catalán.
- El aviso legal, los datos para Google y la vista previa al compartir tienen que seguir bien.

LO QUE NO PUEDES HACER
Nada de push. No toques main ni version-iphone. No borres archivos míos: si algo sobra, apúntalo. No gastes dinero ni créditos, no crees cuentas y no publiques nada.

AL TERMINAR
Déjame un resumen corto: qué bloques están acabados y cuáles no, cómo abrir la página de pruebas, dónde están las capturas, qué has decidido tú, cuánto pesa la web antes y ahora, y qué necesitas de mí.

Make visuals look better.
