# EST

Croquis de la Escuela Superior de Turismo, en Miguel Bernard 39, Gustavo A. Madero, 07630, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verlo en 3D.

La [revisión de 139 zonas](../revision-100-zonas/etu/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. Se rehicieron el Edificio A con sus dos patios, el frente de Gobierno, la plaza y las cuatro canchas de basquetbol.

## Fuentes

- **Identificación, niveles y colores:** la página [Instalaciones de la EST](https://www.est.ipn.mx/conocenos/instalaciones.html): plano oficial 2024 con 15 lugares numerados, fotos y descripción por piso. Consulta del 24 de diciembre de 2026. Las imágenes no se guardan en el repositorio.
- **Geometría:** Overture Maps `2026-12-16.0`, que redistribuye OpenStreetMap y Microsoft ML Buildings (ODbL 1.0) y Google Open Buildings (CC BY 4.0). Sólo se descargó el recorte de la escuela: [osm.json](osm.json).
- **Contraste:** Google Open Buildings v3, mayo de 2023 (CC BY 4.0): [huellas-google.json](huellas-google.json).

© colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft · Google. [Atribución de Overture](https://docs.overturemaps.org/attribution/). Los datos derivados de esta carpeta conservan esas licencias.

## Revisión por 50 zonas

El predio se parte en 50 zonas de la misma área, todas adentro. La [tabla](REVISION_50_ZONAS_2026-12-24.md) dice qué hay en cada una, de dónde sale, qué se hizo y qué falta; el [plano](plano_zonas.svg) las numera.

## Qué es aproximado

El signo ≈ marca en el visor las construcciones cuya huella no viene de un trazado de OSM o que sólo aparecen en el croquis.

- OSM sólo traza cuatro edificios, el campo de futbol y la vialidad. Canchas, plaza, jardines, estacionamientos y 72 árboles se digitalizaron del plano oficial.
- Almacén, cafetería y las dos subestaciones sólo están en el plano, así que su huella es aproximada.
- Las canchas se dibujan al mismo ángulo que el campo de futbol.
- Google detecta unos 1 500 m² techados sobre la plaza cívica que el plano no dibuja. No se modelan: hay que comprobarlo en sitio.
- Entrepiso de 3.4 m en todos los edificios, como en los demás planteles.
- Falta contrastar con imagen aérea: el arbolado y el tono de las azoteas no se han comparado con una.

## Archivos y mapa móvil

[croquis.json](croquis.json) guarda lo digitalizado del croquis y es el único que se edita a mano. De él salen `correspondencia.json`, `detalles-zonas.json` y `mapa.js`. El plano y los modelos `EST_IPN.glb` se describen en [MAPA_MOVIL.md](MAPA_MOVIL.md).
