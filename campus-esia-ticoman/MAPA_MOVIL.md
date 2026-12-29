# ESIA Ticomán · mapa móvil

La app muestra ESIA Ticomán en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de Overture Maps 2026-12-16.0 (S3 público de la Overture Maps Foundation), que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0) · https://docs.overturemaps.org/attribution/. [Extracto](osm.json).
- **Identificación.** El croquis oficial numera 1 Laboratorios, 2 Aulas, 3 Gobierno, 4 Posgrado y M Museo; OSM usa los mismos nombres en las huellas. La cafetería se identifica por el símbolo de alimentos del croquis y la etiqueta comercial de OSM. Los niveles salen de los planos por planta de la escuela.
- **Imagen aérea.** Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se estiman 226 árboles, las manchas de pasto y pavimento y el tono de 11 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ESIA Ticomán: Gobierno con muro cortina, plaza, torre de agua, nave de Posgrado, canchas y arcos. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5076396, -99.1315823. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 5 accesos con reja abierta, 5 casetas y 8 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1480 × 1640 px, 4 px/m). |
| `ESIA_Ticoman_IPN.glb` y `ESIA_Ticoman_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -185 a 185 m y z de -205 a 205 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `aulas` | 2 · Aulas | [way/335487038](https://www.openstreetmap.org/way/335487038) | 4 | Planos oficiales de planta baja y pisos 1 a 3; building:levels=4 en OSM. Foto oficial de la fachada en la página Instalaciones: muro blanco con franjas azules y emblema sobre el acceso. |
| `cafeteria` | Cafetería (aproximado) | [way/335487044](https://www.openstreetmap.org/way/335487044) | 1 | Estimado; construcción de menos de 150 m² |
| `caseta-norte` | Caseta del acceso vehicular norte (aproximado) | `overture/da6718ac-0eb4-4f5b-ae07-cc83c852ea43` | 1 | Estimado |
| `caseta-sur` | Caseta del acceso vehicular sur (aproximado) | `overture/ca33f681-4aef-4aff-a1c4-fdebc853eb6a` | 1 | Estimado |
| `gobierno` | 3 · Gobierno y Biblioteca Daniel Gutiérrez Gutiérrez | [way/335487036](https://www.openstreetmap.org/way/335487036) | 3 | Planos oficiales de planta baja y pisos 1 y 2; building:levels=3 en OSM. Foto oficial de la fachada en la página Instalaciones: precolados claros y muro cortina curvo azul; el muro curvo sigue los vértices curvos de la huella de OSM. |
| `laboratorios` | 1 · Laboratorios | [way/335487037](https://www.openstreetmap.org/way/335487037) | 4 | Planos oficiales de planta baja y pisos 1 a 3; building:levels=4 en OSM. Foto oficial de la fachada en la página Instalaciones: muro blanco con franjas azules. |
| `museo` | M · Museo de Geología y Paleontología, UPIS | [way/1164918673](https://www.openstreetmap.org/way/1164918673) | 1 | La escuela sólo publica plano de planta baja. La foto oficial muestra un mural en un muro más alto que un nivel; falta saber en qué fachada está. |
| `posgrado` | 4 · Posgrado | [way/1164918669](https://www.openstreetmap.org/way/1164918669) | 1 | La escuela sólo publica plano de planta baja |

## Construcciones sin identificar

La maqueta dibuja 8 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/1164918672](https://www.openstreetmap.org/way/1164918672) | Construcción sin identificar | 1 (building:levels=1 en OSM) |
| [way/1164918674](https://www.openstreetmap.org/way/1164918674) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1164918675](https://www.openstreetmap.org/way/1164918675) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/1164918676](https://www.openstreetmap.org/way/1164918676) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1164918677](https://www.openstreetmap.org/way/1164918677) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/1176705428](https://www.openstreetmap.org/way/1176705428) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/1176705430](https://www.openstreetmap.org/way/1176705430) | Construcción sin identificar | 1 (Cubierta ligera) |
| [way/1176705432](https://www.openstreetmap.org/way/1176705432) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `mural-museo`: Falta la fachada exacta del mural del museo.
- `fachada-posgrado`: No hay foto de la fachada completa de Posgrado; sus colores son los de los demás edificios.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
