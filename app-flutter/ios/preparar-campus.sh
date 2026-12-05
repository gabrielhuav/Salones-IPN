#!/bin/sh
set -eu

fuente="$SRCROOT/../../campus-escom"
destino="$SRCROOT/../assets/campus/escom"
mkdir -p "$destino"
cp "$fuente/ESCOM_IPN.glb" "$destino/modelo.glb"
cp "$fuente/ESCOM_IPN_sin_marca.glb" "$destino/modelo_sin_marca.glb"
for archivo in plano_2d.png plano_2d_sin_marca.png georreferencia.json rutas.json; do
  cp "$fuente/$archivo" "$destino/$archivo"
done
