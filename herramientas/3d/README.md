# Estudio 3D

Aquí se hacen los fotogramas de las cuatro secciones 3D de la web: Clima (split de aire acondicionado), Luz (cuadro eléctrico), Agua (calentador) y Sol (placas solares). Los cuatro objetos son genéricos, sin marca.
**La web no carga nada de esta carpeta**: solo usa los WebP que salen de aquí, en `img/3d/<sección>/`. Por eso esta carpeta no se publica (está en `.vercelignore`).

## La casa (`cerca/`)

La sección «Tu casa, por dentro» son renders de Blender (Cycles), no 3D en directo. Cada parte es una escena:

- `cerca/casa.py`: la casa entera al anochecer. Usa el modelo de `casa/modelo.py` y sus luces, `casa/luces.py`.
- `cerca/luz.py`: el cuadro del despiece, montado, con sus palancas en movimiento.
- `cerca/agua.py`: el grifo del despiece en un lavabo, con el agua corriendo (24 fotogramas que se repiten).
- `cerca/aire.py`: el split del despiece en un salón, en verano y en invierno, y la lama girando.
- `cerca/niebla.swift`: el aire que sale del split, una simulación de humo vista con las mismas cámaras. `cerca/niebla-tira.mjs` la guarda en una tira que se repite y `cerca/niebla-fija.mjs` hace la foto fija de Climatización.
- `cerca/placas.py`: placas, inversor y batería en una fachada, con el paso del día a la noche.

Se necesita Python con `bpy` 5.2. Primero, los dos modelos: `python casa/modelo.py casa.blend` y `python despiece/modelo.py split.blend`. Después, cada escena a tamaño final:

```
python cerca/casa.py casa.blend F/casa 1920 128
python cerca/luz.py F/luz 1920 96
python cerca/aire.py split.blend F/aire 1920 128
python cerca/placas.py F/placas 1920 110 'dia-.' 'noche-.'
python cerca/placas.py F/placas-paso 1280 40 'cae-.*'
python cerca/agua.py F/agua 1920 110 '(fria|caliente)-.'
python cerca/agua.py F/agua-paso 1280 40 'gira-.*'
python cerca/agua.py F/agua 1920 56 '(fria|caliente)-.-[0-9]+'
node cerca/empaquetar.mjs F ../../img/3d/casa-4
```

El aire va antes de `empaquetar.mjs` (solo en Mac, con Metal). El segundo número de cada línea de `niebla-tira.mjs` es el alto que dice `niebla` al empezar:

```
swiftc -O cerca/niebla.swift -o niebla
./niebla frio 192 7 58 0.1 f vel=.60 baja=1.0 abre=.30 flota=-1.6 vort=.03 turb=.26 vida=2.0 visc=.06 dif=.05 h:420:.12,0,.80,.88 v:400:0,.06,1,.90 g:440:-.95,-.15,.5,.7
./niebla calor 192 7 58 0.1 c vel=2.3 baja=2.6 abre=.40 flota=.72 lama=118 vort=.03 turb=.26 vida=2.0 visc=.05 dif=.06 h:420:.12,0,.80,.88 v:400:0,.06,1,.90
node cerca/niebla-tira.mjs f-h.f32 420 306 48 8 F/niebla/frio-h
node cerca/niebla-tira.mjs f-v.f32 400 420 48 8 F/niebla/frio-v
node cerca/niebla-tira.mjs c-h.f32 420 306 48 8 F/niebla/calor-h luz=.35
node cerca/niebla-tira.mjs c-v.f32 400 420 48 8 F/niebla/calor-v luz=.35
node cerca/niebla-tira.mjs f-g.f32 440 258 48 8 F/niebla/frio-g abajo=.5
```

`frio-g` es el split grande: se copia como `img/3d/clima-2/niebla.webp` y `niebla-rumbo.webp`, y sus datos van en `AIRE`, en `despiece.js`.

## Preparar (una vez)

```
npm install
```

Necesita Google Chrome instalado en el Mac.

## Renderizar

Cada escena tiene 120 fotogramas en dos tamaños: 1600 × 1000 para ordenador y 900 × 1200 para móvil (vertical).

```
node render.mjs clima frames 1600 1000 120 ../../img/3d/clima/1600 2 85
node render.mjs clima frames 900 1200 120 ../../img/3d/clima/900 2 82
node render.mjs luz frames 1600 1000 120 ../../img/3d/luz/1600 2 85
node render.mjs luz frames 900 1200 120 ../../img/3d/luz/900 2 82
node render.mjs agua frames 1600 1000 120 ../../img/3d/agua/1600 2 85
node render.mjs agua frames 900 1200 120 ../../img/3d/agua/900 2 82
MOTION=6 SHUTTER=0.3 KERNEL=mitchell node render.mjs sol frames 1600 1000 120 ../../img/3d/sol-2/1600 2 78
MOTION=6 SHUTTER=0.3 KERNEL=mitchell node render.mjs sol frames 900 1200 120 ../../img/3d/sol-2/900 2 72
```

Sol lleva tres opciones que las demás no necesitan, porque la rejilla de las células es un dibujo fino y repetido:

- `MOTION=6 SHUTTER=0.3`: un desenfoque de movimiento ligero. Cada fotograma es la media, en luz lineal, de 6 instantes repartidos en el 30 % del tiempo entre dos fotogramas (un obturador de 108°). Si la rejilla salta de golpe de un fotograma al siguiente, el ojo no sabe qué línea va a dónde y el scroll se ve a tirones; así se ve un movimiento continuo. Más desenfoque deja borroso el fotograma en el que uno se para a mitad del movimiento.
- `KERNEL=mitchell`: reduce de 2× al tamaño final con un filtro más suave que lanczos3, con menos dibujo fino que comprimir.
- Calidad 78 y 72: así Sol pesa como las demás (1,67 MB en ordenador y 1,35 MB en móvil; Clima, 2,10 y 1,07).

Para probar calidades sin volver a renderizar: `PNG_DIR=carpeta` guarda también cada fotograma sin comprimir.

**Si vuelves a renderizar una sección que ya está publicada, usa una carpeta nueva.** `vercel.json` le dice al navegador que guarde los fotogramas de `img/3d` durante un año sin volver a preguntar (caché `immutable`): si se sustituyen con el mismo nombre, quien ya visitó la web seguiría viendo los viejos. Renderiza, por ejemplo, a `img/3d/agua-2/1600` y `img/3d/agua-2/900`; en `index.html` cambia `data-scrub="img/3d/agua"` por `data-scrub="img/3d/agua-2"` y las dos rutas del póster de esa sección (`…/900/120.webp` y `…/1600/120.webp`); y después borra la carpeta vieja.

Prueba rápida de unos pocos momentos (PNG en `./preview`):

```
node render.mjs luz preview 1600 1000 0,0.25,0.55,0.7,1 prueba
```

Para mirar el modelo de cerca desde otra cámara sin tocar el guion: `CAM='{"tg":[0,0,0.02],"az":20,"el":5,"fw":0.2}' node render.mjs luz preview 1600 1000 0.7 detalle` (`tg` es el punto al que mira, `az` y `el` los grados de giro y altura, y `fw` el ancho que se ve, en metros).

Sol acepta además opciones de prueba: `OPT='{"solo":"rimR"}'` enciende una sola luz (o `"caja"`, solo el brillo del vidrio) y `OPT='{"bbox":1}'` escribe en la consola en qué parte del fotograma cae el conjunto.

Para comparar varios fotogramas en una sola imagen: `node sheet.mjs salida.jpg <columnas> <ancho> <imágenes…>`.

## Las escenas

`escenas/clima.js` lleva su propio estudio. Luz, Agua y Sol comparten `escenas/estudio.js`: el mismo fondo negro, la luz de contorno fría, el entorno que se refleja, la oclusión ambiental, el brillo y el viñeteado de Clima. Cada escena solo pone su modelo, sus luces y su guion (función `state`).

**Clima** (`escenas/clima.js`)

- 0–25 %: casi a oscuras, plano cercano de la rejilla y la esquina; la luz de contorno descubre la forma.
- 25–55 %: la cámara se aleja y gira hasta verlo de frente.
- 55–75 %: se abre la lama, se enciende la pantalla («22°») y sale un aire azul muy suave.
- 75–100 %: de frente y quieto, baja un poco.

**Luz** (`escenas/luz.js`): cuadro eléctrico de vivienda empotrado, con puerta blanca y, en el carril, interruptor general, diferencial y ocho magnetotérmicos con etiquetas que no se leen.

- 0–25 %: casi a oscuras, primer plano de la puerta cerrada en 3/4; la luz de contorno marca el borde.
- 25–55 %: la cámara se aleja y gira hasta verlo de frente, y la puerta se abre.
- 55–80 %: las palancas suben una a una, de izquierda a derecha, con un reflejo cálido en cada una; al final, un barrido de luz blanca.
- 80–100 %: de frente, encendido y quieto, baja un poco.

**Agua** (`escenas/agua.js`): calentador de pared blanco con una pantalla pequeña y, abajo, dos tubos de cobre con llave de paso (fría y caliente).

- 0–25 %: primer plano oscuro del frontal en 3/4, revelado por la luz de contorno.
- 25–50 %: la cámara se aleja y gira hasta verlo de frente.
- 50–80 %: la carcasa se vuelve translúcida y se ve el serpentín de cobre; el agua entra fría (azul) y sale caliente (naranja suave); la pantalla marca «50°».
- 80–100 %: la carcasa vuelve a opaca; de frente y quieto, baja un poco.

**Sol** (`escenas/sol.js`): seis placas monocristalinas negras (2 filas de 3) sobre su estructura de aluminio, inclinadas, flotando sobre negro, sin casa ni tejado. El reflejo del vidrio lo pinta la propia escena (una caja de luz fría fija y la franja del sol), para controlarlo como en una foto de producto.

- 0–25 %: primer plano muy cercano de las células de una placa en 3/4, casi a oscuras; la luz de contorno marca el canto del marco.
- 25–55 %: la cámara se aleja y sube hasta ver todo el conjunto en diagonal. Va con curva suave (smoothstep, como mucho 1,5 veces la velocidad media) y parte del zoom ya se hace en el primer plano, que se abre despacio: así ningún fotograma cambia de escala más de un 9 % respecto al anterior (antes, un 18 %).
- 55–80 %: una luz cálida de sol barre las placas de izquierda a derecha con un reflejo dorado, y un pulso dorado muy fino baja por el cable.
- 80–100 %: quieto e iluminado, baja un poco.

El titular de la web ocupa la parte de arriba de cada fotograma (hasta el 38 % de alto en un portátil de 1280 × 800, y hasta el 33 % en un móvil pequeño con tres líneas): los encuadres dejan el objeto siempre por debajo.

## Añadir otra sección

1. Crea `escenas/<nombre>.js` a partir de `luz.js` o `agua.js`: importa `estudio.js` y cambia el modelo, las luces y el guion.
2. Renderiza a `img/3d/<nombre>/1600` y `img/3d/<nombre>/900` con los mismos tamaños.
3. En `index.html`, copia una sección `<section class="scrub" … data-scrub="img/3d/…">` y cambia `data-scrub`, el `id`, los textos y el póster (el último fotograma). El CSS (`.scrub…`) y el JS (`[data-scrub]`) ya valen para cualquier sección.

## Despieces (`despiece/`)

El split desmontado de Climatización no son fotogramas: son 25 imágenes sueltas (cada pieza y cada paso del montaje), hechas con Blender y
con la misma cámara, que la web mueve. Pesa 451 KB en el móvil y 955 KB en pantallas de mucha densidad; con fotogramas eran 1,07 y 2,10 MB.

1. `python despiece/modelo.py <texturas> <salida.blend>` modela el split. Antes, `node despiece/texturas.mjs <texturas>`.
2. `python despiece/render.py <blend> <carpeta> 1900 128` saca las capas con fondo transparente (unos 4 minutos en un M5).
3. `node despiece/empaquetar.mjs <carpeta> <salida> <px/m> …` las recorta y las pasa a WebP con sus posiciones (`capas.json`).

El Python necesita el paquete `bpy` 5.2 (Blender como módulo). Van en `img/3d/clima-2/g` y `/m`; si se cambian, a una carpeta con otro
nombre, porque `img/3d` se guarda un año en el navegador.
