# ENMyH

Croquis de la Escuela Nacional de Medicina y Homeopatía, en Guillermo Massieu Helguera 239, Gustavo A. Madero, 07320, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verlo en 3D.

La [revisión de 123 zonas](../revision-100-zonas/emh/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. Se rehizo el Edificio A y se añadieron la cubierta de la Biblioteca, seis módulos blancos y el muro de la entrada.

## Fuentes

- **Identificación, niveles y colores:** la página [Instalaciones de la ENMyH](https://www.enmh.ipn.mx/conocenos/instalaciones.html): plano oficial con claves y foto de Posgrado, Gimnasio y Gobierno. Consulta del 24 de diciembre de 2026. Las imágenes no se guardan en el repositorio.
- **Geometría:** Overture Maps `2026-12-16.0`, que redistribuye OpenStreetMap y Microsoft ML Buildings (ODbL 1.0) y Google Open Buildings (CC BY 4.0). Sólo se descargó el recorte de la escuela: [osm.json](osm.json).
- **Contraste:** Google Open Buildings v3, mayo de 2023 (CC BY 4.0): [huellas-google.json](huellas-google.json).

© colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft · Google. [Atribución de Overture](https://docs.overturemaps.org/attribution/). Los datos derivados de esta carpeta conservan esas licencias.

## Revisión por 50 zonas

El predio se parte en 50 zonas de la misma área, todas adentro. La [tabla](REVISION_50_ZONAS_2026-12-24.md) dice qué hay en cada una, de dónde sale, qué se hizo y qué falta; el [plano](plano_zonas.svg) las numera.

## Qué es aproximado

El signo ≈ marca en el visor las construcciones cuya huella no viene de un trazado de OSM o que sólo aparecen en el croquis.

- Las claves del plano (04, 11, 17, 60, 61, 70…) se conservan en el nombre de cada edificio.
- Una sola huella de OSM reúne Gobierno y Laboratorios. El corte entre los dos se deduce del plano y de la foto.
- 34 árboles tienen posición en OSM y 49 son ilustrativos.
- Microsoft detecta 415 m² techados sobre la cancha del estacionamiento. No se modelan: hay que comprobarlo en sitio.
- Entrepiso de 3.4 m en todos los edificios, como en los demás planteles.
- Falta contrastar con imagen aérea: el arbolado y el tono de las azoteas no se han comparado con una.

## Archivos y mapa móvil

[croquis.json](croquis.json) guarda lo digitalizado del croquis y es el único que se edita a mano. De él salen `correspondencia.json`, `detalles-zonas.json` y `mapa.js`. El plano y los modelos `ENMyH_IPN.glb` se describen en [MAPA_MOVIL.md](MAPA_MOVIL.md).
