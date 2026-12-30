# ENBA · mapa móvil

La app muestra ENBA en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de Overture Maps 2026-12-16.0 (S3 público de la Overture Maps Foundation), que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0) · https://docs.overturemaps.org/attribution/. [Extracto](osm.json).
- **Identificación.** El croquis oficial nombra A Gobierno, B Aulas, C Biblioteca, D Salón de deporte y E Almacén, y da sus niveles. A coincide con la huella de OSM; B y C con huellas de Google Open Buildings; E con una de Microsoft. D sólo está en el croquis.
- **Imagen aérea.** Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se estiman 19 árboles, las manchas de pasto y pavimento y el tono de 4 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ENBA: entrada con su trabe, cubierta roja de la Biblioteca, tragaluces de Gobierno y punto de reunión. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5117825, -99.1326858. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 2 accesos con reja abierta, 1 casetas y 2 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (600 × 960 px, 4 px/m). |
| `ENBA_IPN.glb` y `ENBA_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -75 a 75 m y z de -120 a 120 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `almacen` | E · Almacén (aproximado) | `overture/fa55b9af-7c35-4d21-ba1a-8a898518840a` | 1 | Estimado |
| `aulas` | B · Aulas (aproximado) | `overture/585599b5-d695-49d3-b8bd-42a60ba26094` | 2 | Croquis oficial: planta baja y planta alta |
| `biblioteca` | C · Biblioteca Francisco Orozco Muñoz (aproximado) | Google Open Buildings v3 (confianza 0.91) | 3 | Croquis oficial: planta baja y pisos 1 y 2. Foto oficial: tres niveles, columnas guinda y dos accesos con marquesina de vidrio hacia la explanada. |
| `deporte` | D · Salón de deporte (aproximado) | Croquis oficial | 1 | Foto oficial: módulo prefabricado de un nivel |
| `gobierno` | A · Gobierno | [way/986117407](https://www.openstreetmap.org/way/986117407) | 2 | Croquis oficial: planta baja y planta alta; building:levels=2 en OSM. Foto oficial: muros blancos con columnas y remate guinda, y un reloj en la esquina. |
| `vigilancia` | Caseta de vigilancia (aproximado) | `overture/86039c9f-2b44-469c-8102-c5cc6ffd1b47` | 1 | Estimado |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `cisterna`: Objeto pequeño entre A y B en el croquis, sin rótulo.
- `fachada-b`: La foto del edificio de Aulas es parcial; se usan los mismos colores que en A y C.
- `orientacion-deporte`: Medida exacta del salón de deporte.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
