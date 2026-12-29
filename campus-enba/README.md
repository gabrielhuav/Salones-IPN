# ENBA

Croquis de la Escuela Nacional de Biblioteconomía y Archivonomía, en calzada Ticomán 645, Santa María Ticomán, Gustavo A. Madero, 07330, Ciudad de México. La escuela [pasó de la SEP al IPN en febrero de 2017](https://www.jornada.com.mx/2017/02/04/sociedad/031n2soc). Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verlo en 3D.

La [revisión de 130 zonas](../revision-100-zonas/eba/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. Se añadieron la entrada con el nombre, la cubierta roja de la Biblioteca y los tragaluces de Gobierno.

## Fuentes

- **Identificación, niveles y colores:** la página [Instalaciones de la ENBA](https://www.enba.ipn.mx/conocenos/instalaciones.html): croquis con los edificios A a E y fotos de fachadas, explanada y estacionamiento. Consulta del 24 de diciembre de 2026. Las imágenes no se guardan en el repositorio.
- **Geometría:** Overture Maps `2026-12-16.0`, que redistribuye OpenStreetMap y Microsoft ML Buildings (ODbL 1.0) y Google Open Buildings (CC BY 4.0). Sólo se descargó el recorte de la escuela: [osm.json](osm.json).
- **Contraste:** Google Open Buildings v3, mayo de 2023 (CC BY 4.0): [huellas-google.json](huellas-google.json).

© colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft · Google. [Atribución de Overture](https://docs.overturemaps.org/attribution/). Los datos derivados de esta carpeta conservan esas licencias.

## Revisión por 50 zonas

El predio se parte en 50 zonas de la misma área, todas adentro. La [tabla](REVISION_50_ZONAS_2026-12-24.md) dice qué hay en cada una, de dónde sale, qué se hizo y qué falta; el [plano](plano_zonas.svg) las numera.

## Qué es aproximado

El signo ≈ marca en el visor las construcciones cuya huella no viene de un trazado de OSM o que sólo aparecen en el croquis.

- OSM sólo traza el edificio de Gobierno. Aulas y Biblioteca usan huellas detectadas por Google y el almacén, una de Microsoft; el croquis oficial las confirma.
- Gobierno, Aulas y Biblioteca llevan las columnas guinda y los niveles de las fotos oficiales.
- El salón de deporte sólo está en el croquis, así que su huella es aproximada.
- Los 14 árboles, las mesas y los estacionamientos salen del croquis y las fotos.
- Entrepiso de 3.4 m en todos los edificios, como en los demás planteles.
- Falta contrastar con imagen aérea: el arbolado y el tono de las azoteas no se han comparado con una.

## Archivos y mapa móvil

[croquis.json](croquis.json) guarda lo digitalizado del croquis y es el único que se edita a mano. De él salen `correspondencia.json`, `detalles-zonas.json` y `mapa.js`. El plano y los modelos `ENBA_IPN.glb` se describen en [MAPA_MOVIL.md](MAPA_MOVIL.md).
