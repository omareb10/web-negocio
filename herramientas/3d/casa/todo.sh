#!/bin/sh
# Todas las imágenes de la portada: encendida, apagada, profundidad y el reparto de cada luz.  sh todo.sh <python con bpy> <blend> <carpeta>
P=$1; B=$2; D=$3; mkdir -p $D; cd "$(dirname "$0")"
for g in exterior salon cocina recibidor dormitorio,bano piscina; do $P render.py $B $D/g-${g%%,*}.png 960 48 p $g; done
$P render.py $B $D/nada.png 1920 128 p nada; $P render.py $B $D/prof.png 960 24 p nada prof; $P render.py $B $D/todas.png 3200 160 p todas
