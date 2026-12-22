#!/bin/zsh
# Empaqueta un despiece para la web en sus dos juegos (g: pantallas densas; m: móviles y monitores normales).  zsh despiece/web.sh <carpeta de render> <img/3d/nombre-n> <capa grande=px/m …>
E=$1; W=$2; shift 2; cd "$(dirname "$0")/.."
G=(); M=(); for a in "$@"; do G+=("${a%%=*}@${a##*=}"); M+=("${a%%=*}@$(( ${a##*=} * 64 / 100 ))"); done
node despiece/empaquetar.mjs $E $W/g 1300 1900 80 $G | tail -1 & node despiece/empaquetar.mjs $E $W/m 850 1200 78 $M | tail -1 & wait; mv $W/g/capas.json $W/capas.json; rm -f $W/m/capas.json
