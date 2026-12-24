/* =========================================================
   RESEÑAS de clientes. Se publican A MANO, desde este archivo.

   Reglas:
     - Solo reseñas REALES, con las palabras del cliente. Nunca se inventan ni se «mejoran».
     - Solo si el cliente ha dado permiso (en el mensaje que llega pone «Sí, podéis publicarla»).
       Guarda ese mensaje: es la prueba de que dijo que sí.
     - Si un cliente pide quitarla, se borra su bloque de aquí y ya está.

   Para publicar una: copia el ejemplo de abajo dentro de «lista», quita las // y rellénalo.
   Después, doble clic en «actualizar-web.command».
   Mientras la lista esté vacía, «Reseñas» no sale en la portada, ni en el menú, ni en el pie. Con la primera, sale sola en los tres.

   Para pedirle una a un cliente, mándale por WhatsApp el enlace a la página donde se escribe (funciona siempre, haya reseñas o no):
     castellano  https://web-negocio-iota.vercel.app/resena
     catalán     https://web-negocio-iota.vercel.app/ca/ressenya
   ========================================================= */
window.RESENAS = {
  // Enlace a las reseñas de la ficha de Google, cuando exista. Vacío = no sale nada.
  enlaceGoogle: "",

  lista: [
    // {
    //   nombre: "Nombre de pila",
    //   pueblo: "Pueblo",
    //   trabajo: "Qué trabajo se hizo",
    //   estrellas: 5,                       // de 1 a 5, las que puso el cliente
    //   texto: "Lo que escribió, tal cual.",
    //   fecha: "2027-01",                   // año y mes
    //   permiso: true,                      // sin esto no se publica
    //   idioma: "ca",                       // en el que la escribió: "ca" o "es". No se traduce: sale igual en las dos versiones
    // },
  ],
};
