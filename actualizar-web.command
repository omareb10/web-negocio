#!/bin/sh
# Doble clic: pone en las páginas, en castellano y en catalán, lo que hayas cambiado en config.js, en resenas.js o en la carpeta «textos».
cd "$(dirname "$0")" || exit 1
PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
echo
command -v node > /dev/null || { echo "Falta Node en este ordenador. Se descarga gratis en nodejs.org."; exit 1; }
node herramientas/generar.mjs
echo
echo "Para verla en este ordenador, doble clic en ver-pruebas.command. Ya puedes cerrar esta ventana."
