# ESIA Ticomán

Croquis de la Escuela Superior de Ingeniería y Arquitectura, Unidad Ticomán, Ciencias de la Tierra, en avenida Ticomán 600, San José Ticomán, Gustavo A. Madero, 07340, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verlo en 3D.

La [revisión de 130 zonas](../revision-100-zonas/eti/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. Se rehicieron el frente de Gobierno, la torre de agua, el techo de Posgrado, la plaza y las canchas.

## Fuentes

- **Identificación, niveles y colores:** la página [Instalaciones de la ESIA Ticomán](https://www.esiatic.ipn.mx/conocenos/instalaciones.html): croquis general y fotos de fachadas, plaza y torre de agua. Consulta del 24 de diciembre de 2026. Las imágenes no se guardan en el repositorio.
- **Geometría:** Overture Maps `2026-12-16.0`, que redistribuye OpenStreetMap y Microsoft ML Buildings (ODbL 1.0) y Google Open Buildings (CC BY 4.0). Sólo se descargó el recorte de la escuela: [osm.json](osm.json).
- **Contraste:** Google Open Buildings v3, mayo de 2023 (CC BY 4.0): [huellas-google.json](huellas-google.json).

© colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft · Google. [Atribución de Overture](https://docs.overturemaps.org/attribution/). Los datos derivados de esta carpeta conservan esas licencias.

## Revisión por 50 zonas

El predio se parte en 50 zonas de la misma área, todas adentro. La [tabla](REVISION_50_ZONAS_2026-12-24.md) dice qué hay en cada una, de dónde sale, qué se hizo y qué falta; el [plano](plano_zonas.svg) las numera.

## Qué es aproximado

El signo ≈ marca en el visor las construcciones cuya huella no viene de un trazado de OSM o que sólo aparecen en el croquis.

- Laboratorios, Aulas y Gobierno llevan los niveles y las franjas azules de la foto oficial; Gobierno, su cuerpo curvo de cristal.
- La torre de agua, la subestación, las canchas y el estacionamiento salen de OSM.
- El museo conserva un muro liso: falta una foto de su mural.
- Los 92 árboles son ilustrativos: se reparten dentro de los jardines de OSM.
- Entrepiso de 3.4 m en todos los edificios, como en los demás planteles.
- Falta contrastar con imagen aérea: el arbolado y el tono de las azoteas no se han comparado con una.

## Archivos y mapa móvil

[croquis.json](croquis.json) guarda lo digitalizado del croquis y es el único que se edita a mano. De él salen `correspondencia.json`, `detalles-zonas.json` y `mapa.js`. El plano y los modelos `ESIA_Ticoman_IPN.glb` se describen en [MAPA_MOVIL.md](MAPA_MOVIL.md).
