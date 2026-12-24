# UPIIZ

Mapa en preparación de la Unidad Profesional Interdisciplinaria de Ingeniería, Campus Zacatecas, del IPN. Calle Circuito del Gato 202, Ciudad Administrativa, 98160 Zacatecas, Zac.

**Todavía no hay plano ni maqueta.** Falta la geometría del predio y de los edificios. El plantel no está en `generador-planteles/planteles.json`, porque el verificador exige maqueta, PNG y GLB a todo plantel registrado. Lo que ya está documentado, con su fuente, está en [FUENTES.md](FUENTES.md).

## Qué falta

| Dato | De dónde sale | Para qué |
| --- | --- | --- |
| Predio, huellas, caminos y superficies | OpenStreetMap, vía `overpass-api.de` o un archivo `.osm` exportado | Plano, maqueta y georreferencia |
| Croquis oficial y puntos de reunión | `zacatecas.ipn.mx`, Conócenos: Instalaciones y Protección Civil | Nombre de cada edificio y `mapa.js` |
| Imagen aérea para muestreo | `server.arcgisonline.com` (Esri World Imagery) | Azoteas, arbolado, pasto, pavimento y revisión de zonas |

## Cómo seguir

1. Añadir a `planteles.json`, después de comprobar que el contorno es el del plantel:

   ```json
   "upiiz": {"nombre": "UPIIZ", "glb": "UPIIZ_IPN.glb", "areas": ["way/847719752"]}
   ```

   El identificador `847719752` aparece en un resultado de búsqueda de Mapcarta (`W847719752`) con el nombre de la UPIIZ y del CECyT 18. No se ha abierto en OSM.
2. Descargar OSM. Con red: `node generador-planteles/descargar-osm.mjs upiiz`. Sin red: **Exportar** en openstreetmap.org un recuadro que contenga todo el predio y ejecutar `node generador-planteles/descargar-osm.mjs upiiz --archivo <archivo.osm> --fecha <AAAA-MM-DD>`.
3. Transcribir el croquis oficial a `mapa.js` e identificar las huellas en `correspondencia.json`, sólo con evidencia.
4. Construir la maqueta y dividir el predio: `node generador-planteles/dividir-zonas.mjs upiiz`. Escribe `zonas.json` con 50 zonas de igual superficie, todas dentro del contorno, y lo que contiene cada una. Con las 14.8 ha que documenta el IPN, cada zona tendría unos 2 960 m².
5. Revisar las zonas una por una y registrar en cada fila lo encontrado, lo corregido y la fuente. `zonas.json` no marca ninguna como revisada.
6. Exportar, documentar y verificar según [el generador](../generador-planteles/README.md).
