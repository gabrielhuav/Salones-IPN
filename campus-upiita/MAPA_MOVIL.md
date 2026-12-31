# UPIITA · mapa móvil

La app muestra UPIITA en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Tabla «Procedencia de las geometrías» de FUENTES.md, que ya vinculaba cada elemento del croquis con su objeto OSM.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 77 árboles, las manchas de pasto y pavimento y el tono de 14 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Vegetación ilustrativa.** Se añaden 38 árboles de ambientación, separados del recuento observado.
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5111646, -99.1261004. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 4 accesos con reja abierta, 2 casetas y 5 vigilantes ilustrativos; 1 accesos tienen fuente y el resto es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1440 × 1120 px, 4 px/m). |
| `UPIITA_IPN.glb` y `UPIITA_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -180 a 180 m y z de -140 a 140 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `a1` | Aulas 1 | [way/167558019](https://www.openstreetmap.org/way/167558019) | 3 | Las láminas de la guía distinguen tres niveles en las aulas (FUENTES.md). |
| `a2` | Aulas 2 | [way/167558020](https://www.openstreetmap.org/way/167558020) | 3 | Las láminas de la guía distinguen tres niveles en las aulas (FUENTES.md). |
| `a3` | Aulas 3 | [way/167558022](https://www.openstreetmap.org/way/167558022) | 3 | Las láminas de la guía distinguen tres niveles en las aulas (FUENTES.md). |
| `a4` | Aulas 4 | [way/167558025](https://www.openstreetmap.org/way/167558025) | 3 | Las láminas de la guía distinguen tres niveles en las aulas (FUENTES.md). |
| `bicicletas` | Estacionamiento de bicicletas | [way/1429061433](https://www.openstreetmap.org/way/1429061433) | 1 | Estacionamiento de bicicletas; se dibuja como cubierta ligera. |
| `cae` | CAE | [way/167558032](https://www.openstreetmap.org/way/167558032) | 1 | Volumen bajo convencional, como en el croquis web. |
| `cafeteria` | Cafetería | [way/167558026](https://www.openstreetmap.org/way/167558026) | 1 | Volumen bajo convencional, como en el croquis web. |
| `eg` | Edificio de Gobierno | [way/544237727](https://www.openstreetmap.org/way/544237727) | 2 | Planta baja y primer piso en la guía; building:levels=2 en OSM. |
| `ep` | Laboratorios Pesados | [way/1429061133](https://www.openstreetmap.org/way/1429061133) | 2 | Planta baja y primer piso en la guía; building:levels=2 en OSM. |
| `lc` | Laboratorios 1 | [way/167558028](https://www.openstreetmap.org/way/167558028) | 3 | Las láminas de la guía distinguen tres niveles en LC (FUENTES.md). |
| `osm-way-1429062168` | Taller Baja SAE | [way/1429062168](https://www.openstreetmap.org/way/1429062168) | 1 | Nave baja estimada en Z08 a partir de OSM y la guía de 2022. |

## Construcciones sin identificar

La maqueta dibuja 5 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/167558023](https://www.openstreetmap.org/way/167558023) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/167558024](https://www.openstreetmap.org/way/167558024) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/167558027](https://www.openstreetmap.org/way/167558027) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/167700318](https://www.openstreetmap.org/way/167700318) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/766165690](https://www.openstreetmap.org/way/766165690) | Open Source UPIITA-IPN (nombre en OSM) | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
