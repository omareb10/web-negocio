# La web de Instal·lacions Karim i Omar

Web de una sola página, más aviso legal y privacidad, en castellano y en catalán. Está hecha con HTML, CSS y JavaScript, sin programas de otras empresas. La publica Vercel.

| | Castellano | Catalán |
|---|---|---|
| Portada | `/` | `/ca` |
| Aviso legal | `/aviso-legal` | `/ca/avis-legal` |
| Privacidad | `/privacidad` | `/ca/privacitat` |

## Cambiar algo

1. Abre el archivo que toque y cámbialo:

| Quiero cambiar | Archivo |
|---|---|
| Un texto en castellano | `textos/castellano.js` |
| Un texto en catalán | `textos/catala.js` |
| El teléfono, el correo, la dirección, la zona o las fotos de trabajos | `config.js` |
| Las reseñas de los clientes | `resenas.js` |

2. Doble clic en **`actualizar-web.command`**. Copia el cambio a las páginas de los dos idiomas. Si algo está mal escrito, no toca nada y dice en qué línea está.
3. Doble clic en **`ver-pruebas.command`** para ver el resultado en este ordenador.

Los archivos `.html` no se cambian a mano: se vuelven a escribir solos en el paso 2 y se perdería el cambio. El diseño de las páginas está en `plantillas/`, uno solo para los dos idiomas.

Si cambias un texto en un idioma, cambia también el otro.

## Dominio propio

Cuando haya un dominio, se cambia `urlPublica` en `config.js` y se hace el paso 2. De ahí salen Google, los enlaces entre idiomas y la vista previa al compartir.

## Publicar

Cada cambio que se sube a GitHub se publica solo en Vercel: la rama `main` es la web de verdad y las demás son vistas previas. En Vercel no se ejecuta nada: se suben las páginas ya hechas.

## Formulario

Abre el correo del cliente con el mensaje ya escrito. Para recibirlo sin que el cliente tenga que enviarlo, se puede usar Formspree (`formspreeId` en `config.js`), pero es otra empresa: antes hay que añadirla a la política de privacidad, en los dos idiomas.

## Qué hay en cada carpeta

- `textos/`, `plantillas/`: de donde salen las páginas.
- `ca/`: las páginas en catalán, ya hechas.
- `img/`, `fuentes/`: fotos, animaciones y letra.
- `herramientas/`: lo que prepara la web en el ordenador (páginas, 3D, fotos e imagen al compartir). No se publica.
- `NOCHE.md`: estado de los encargos, decisiones y dudas pendientes.
