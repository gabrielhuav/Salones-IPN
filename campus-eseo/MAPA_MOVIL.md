# ESEO · mapa móvil

La app muestra ESEO en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Planta de conjunto oficial de la ESEO (División de Infraestructura Física del IPN, marzo de 2019, eseo.ipn.mx), ajustada a las huellas de OpenStreetMap. Las claves son las del plano.
- **Vegetación y suelo.** Las 93 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 7 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESEO. La planta sale de OpenStreetMap y del plano oficial; la fachada, el mural y la azotea siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.4533634, -99.1706951. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 1 accesos con reja abierta, 1 casetas y 2 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (640 × 600 px, 4 px/m). |
| `ESEO_IPN.glb` y `ESEO_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -80 a 80 m y z de -75 a 75 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `000` | Kiosco | `plano/000` | 1 | Un nivel visible en la foto institucional. Huella de Google Open Buildings vía Overture Maps (ODbL 1.0). Octágono del plano oficial. |
| `002` | Cuadrilátero | `plano/002` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. OSM traza una huella que rebasa el lindero; se usa la del plano. |
| `014` | Cafetería | [way/1189245999](https://www.openstreetmap.org/way/1189245999) | 1 | Un nivel visible en la foto institucional. Huella de OpenStreetMap (ODbL 1.0). |
| `017` | Gimnasio | `plano/017` | 2 | Dos niveles visibles en la foto de la cancha de voleibol. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta ahí una huella menor. |
| `024` | CAE | `plano/024` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `025` | Mantenimiento | `plano/025` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `036` | Caseta de Vigilancia | `plano/036` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `040` | Área Sindical | `plano/040` | 1 | Aproximado: local angosto adosado. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `046` | Subestación Eléctrica | `plano/046` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `050` | Edificio de Aulas | `plano/050` | 4 | Planta baja, primer, segundo y tercer piso en la Memoria 2023 de la ESEO. Incluye 090. Huella de OpenStreetMap (ODbL 1.0). OSM traza el cuerpo en dos tramos; el plano oficial lo muestra continuo y aquí se unen. La Sala de Audiovisual está en el segundo piso, según la Memoria 2022. |
| `060` | Edificio de Gobierno | `plano/060` | 4 | Estimado: con cuatro niveles las huellas suman cerca de los 8 570 m² construidos del plano oficial. Huella de OpenStreetMap (ODbL 1.0). |
| `070` | Auditorio | `plano/070` | 2 | Aproximado: un solo recinto, dibujado con la altura de dos pisos. El programa le da 250 lugares. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. OSM traza ahí un rectángulo de 28 × 10 m. |
| `080` | Biblioteca | `plano/080` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Es el anexo acristalado; el resto de la Biblioteca ocupa el extremo norte del Edificio de Aulas. |
| `cuerpo-poniente-040` | Cuerpo contiguo al Área Sindical | `plano/cuerpo-poniente-040` | 1 | Aproximado: sin dato. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `techumbre-estacionamiento` | Techumbre del estacionamiento delantero | `plano/techumbre-estacionamiento` | 1 | Cubierta ligera. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |

## Construcciones sin identificar

La maqueta dibuja 2 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/6b2a3606-6fc2-476c-8df9-f6bb4fa19c19` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/cf6e4c9a-9ae7-4add-8558-7dd9acb4cdc6` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
