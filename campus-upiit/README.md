# UPIIT Tlaxcala · en preparación

**Aún no hay mapa.** Esta carpeta guarda las [fuentes](FUENTES.md), el [inventario de espacios](inventario.json), la [configuración del plantel](plantel.pendiente.json) y el cálculo de las 50 zonas. No se dibujó nada porque falta el trazo real del predio.

## Cómo seguir

1. Permitir en la red del entorno `overpass-api.de` (contorno y edificios), `server.arcgisonline.com` (imagen aérea) y `upiit.ipn.mx` (fotos oficiales).
2. Pasar la entrada `upiit` de `plantel.pendiente.json` a `generador-planteles/planteles.json` y correr `node generador-planteles/descargar-osm.mjs upiit`. Si `overpass-api.de` no responde, el script prueba solo otros dos servidores.
3. Correr `node campus-upiit/zonificar.mjs`. Escribe `zonas-50.json`: 50 zonas de igual superficie, todas dentro del predio.
4. Asignar los espacios del inventario a las huellas, revisar zona por zona y construir la maqueta con los pasos del [generador](../generador-planteles/README.md).

El paso 3 se probó con los contornos de UPIBI, UPIITA, UPIICSA, ESIME Culhuacán y ESIME Ticomán, sin escribir en sus carpetas.
