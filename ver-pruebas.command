#!/bin/sh
# Doble clic: abre la página de pruebas en el navegador. Para cerrarla, cierra esta ventana.
cd "$(dirname "$0")" && (sleep 1; open "http://localhost:4180/pruebas.html") & cd "$(dirname "$0")" && exec python3 -m http.server 4180 --bind 127.0.0.1
