# UPIIZ Zacatecas · mapa móvil

La app muestra UPIIZ Zacatecas en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Predio, ocho edificios con nombre, canchas, estacionamiento y caminos de OpenStreetMap, con base del 2026-12-05. Once huellas menores de Google Open Buildings y una de Microsoft ML Buildings, detectadas por computadora. Todo se leyó de Overture Maps 2026-12-16.0, bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Fuentes](FUENTES.md) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Los ocho edificios con nombre salen de OpenStreetMap y coinciden en número y uso con el Manual de Organización de la UPIIZ: dos de aulas, dos de laboratorios ligeros, dos de laboratorios pesados, Gobierno y cafetería. El croquis oficial del IPN no se ha podido consultar. Las huellas pequeñas de Google y Microsoft quedan sin identificar.
- **Vegetación y suelo.** En esta zona semiárida se mantienen las copas del mapa de altura de Meta/WRI (ninguna de 3 m o más). El verde detectado en la imagen no basta para distinguir matorral de arbolado. Se conserva la base de Sentinel-2 para los tonos sin muestra. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 11 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la UPIIZ: aulas rosas con corredores y puntas curvas, andadores techados, azoteas y entrada. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 22.7831409, -102.6160297. El plano y el GLB comparten el mismo encuadre. La exactitud absoluta depende del trazado de OSM. Se comparó con Sentinel-2 a 10 m por píxel y se estimaron los acabados con Esri World Imagery. Faltan medidas de campo.
- **Puertas.** 3 accesos con reja abierta, 3 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1880 × 820 px, 2 px/m). |
| `UPIIZ_IPN.glb` y `UPIIZ_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -470 a 470 m y z de -205 a 205 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `aulas-1` | Aulas 1 | [way/847719736](https://www.openstreetmap.org/way/847719736) | 3 | building:levels=3 en OSM. La Jornada Zacatecas (10 jun 2026) habla de tres pisos en el edificio de aulas. |
| `aulas-2` | Aulas 2 | [way/847719737](https://www.openstreetmap.org/way/847719737) | 3 | building:levels=3 en OSM. La Jornada Zacatecas (10 jun 2026) habla de tres pisos en el edificio de aulas. |
| `cafeteria` | Cafeterías Empresariales | [way/847719743](https://www.openstreetmap.org/way/847719743) | 1 | Aproximado: sin dato de niveles. |
| `gobierno` | Gobierno: Gestión Escolar y auditorio | [way/847719738](https://www.openstreetmap.org/way/847719738) | 2 | building:levels=2 en OSM. |
| `ligeros-1` | Laboratorios Ligeros I | [way/847719739](https://www.openstreetmap.org/way/847719739) | 2 | building:levels=2 en OSM. |
| `ligeros-2` | Laboratorios Ligeros II | [way/847719740](https://www.openstreetmap.org/way/847719740) | 2 | building:levels=2 en OSM. |
| `pesados-1` | Laboratorios Pesados I | [way/847719742](https://www.openstreetmap.org/way/847719742) | 1 | Aproximado: sin dato de niveles. Se dibuja como nave de una planta alta. |
| `pesados-2` | Laboratorios Pesados II | [way/847719741](https://www.openstreetmap.org/way/847719741) | 1 | Aproximado: sin dato de niveles. Se dibuja como nave de una planta alta. |

## Construcciones sin identificar

La maqueta dibuja 12 construcciones que no están en OpenStreetMap. Las detectó un algoritmo de Google (11) o de Microsoft (1) sobre imagen satelital, así que alguna puede no existir. No llevan nombre.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/2b12b715-ac7c-4622-9539-e13b7e55cedc` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/9ed035d4-88ac-4888-962d-dc781dcf215b` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/15f4042f-9285-4c18-bf33-1ce5c783f27e` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/1105b5f1-bf7c-4390-98d8-b490124e002b` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/3320a27a-63eb-4592-9ae2-d6de6d20f4a6` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/75261d0a-7f06-490b-9568-c397cdd249b8` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/b9b7c7f0-fd6f-4b92-89c2-4f03b18f5208` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/b058c574-9b18-460b-83ee-9295fa4d76ff` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/b71693db-9200-4675-b0e1-1cab91ff6c4c` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/befc4533-b5f5-42ab-9ae4-cb87242e5dd1` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/e4929f2c-78e6-45ee-8280-8dc3d757df82` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/edf25af2-792a-4070-a086-a45a41457c2f` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `biblioteca`: La UPIIZ tiene biblioteca, prevista en Gobierno según su manual. Falta confirmar su lugar.
- `cecyt-18`: El CECyT 18 comparte el domicilio y laboratorios. No se documenta un edificio propio.
- `canchas-voleibol-fronton`: Un sitio de terceros las menciona. No están en OSM y no se distinguen a 10 m por píxel.
- `posgrado-polifuncional`: Edificios anunciados para la segunda fase. No hay prueba de que existan.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
