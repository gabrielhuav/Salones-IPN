# ENCB Zacatenco · mapa móvil

La app muestra ENCB Zacatenco en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04); completado con Overture Maps 2026-12-16.0 (OpenStreetMap, Google Open Buildings y Microsoft ML Buildings). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Croquis oficial «Mapa de ubicación ENCB Zacatenco» (programa de inducción, agosto de 2026): los números del croquis se asignaron a las huellas de OSM por forma, orden y vecindad.
- **Vegetación y suelo.** Las 189 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 21 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ENCB Zacatenco por 50 zonas. Planta, niveles, plazas y bardas de OpenStreetMap; usos del croquis oficial. Las fachadas son ilustrativas: sólo se encontró una foto de la obra. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.500128, -99.1450325. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 19 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 9 accesos con reja abierta, 9 casetas y 13 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Transporte.** Trolebús Línea 8. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).
- **Predio.** Contorno de la ENCB en OpenStreetMap (relation/18000987, 82 650 m²), que también traza bardas y puertas.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1560 × 1760 px, 4 px/m). |
| `ENCB_Zacatenco_IPN.glb` y `ENCB_Zacatenco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -195 a 195 m y z de -220 a 220 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `aula-24` | Aula provisional 24 | [way/1390572470](https://www.openstreetmap.org/way/1390572470) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-25` | 25 · Servicio médico | [way/1390572463](https://www.openstreetmap.org/way/1390572463) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-26` | Aula provisional 26 | [way/1390572464](https://www.openstreetmap.org/way/1390572464) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-27` | Aula provisional 27 | [way/1390572465](https://www.openstreetmap.org/way/1390572465) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-28` | Aula provisional 28 | [way/1390572466](https://www.openstreetmap.org/way/1390572466) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-29` | Aula provisional 29 | [way/1390572467](https://www.openstreetmap.org/way/1390572467) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-30` | Aula provisional 30 | [way/1390572468](https://www.openstreetmap.org/way/1390572468) | 1 | Aula provisional prefabricada: un nivel. |
| `aula-31` | Aula provisional 31 | [way/1390572469](https://www.openstreetmap.org/way/1390572469) | 1 | Aula provisional prefabricada: un nivel. |
| `aulas-21-23` | 21 a 23 · Aulas provisionales | [way/1390572473](https://www.openstreetmap.org/way/1390572473) | 1 | Aula provisional prefabricada: un nivel. |
| `cae-19` | 19 · Centro de Apoyo a Estudiantes | [way/1390572471](https://www.openstreetmap.org/way/1390572471) | 1 | Aula provisional prefabricada: un nivel. |
| `cafeteria-3` | 3 · Cafetería | [way/424472064](https://www.openstreetmap.org/way/424472064) | 1 | Volumen bajo estimado. |
| `edificio-7` | 7 · Farmacia y Fisiología | [way/293808385](https://www.openstreetmap.org/way/293808385) | 3 | building:levels=3 en OSM. OSM lo nombra «Farmacia». |
| `edificio-14` | 14 · Ingeniería en Sistemas Ambientales | [way/293808386](https://www.openstreetmap.org/way/293808386) | 3 | building:levels=3 en OSM |
| `edificio-15` | 15 · Edificio de aulas y Unidad de Informática | [way/1312941995](https://www.openstreetmap.org/way/1312941995) | 3 | building:levels=3 en OSM. OSM lo nombra «Microbiología»; el croquis oficial de 2026 lo rotula como aulas y manda. |
| `edificio-33` | 33 · Ingeniería Bioquímica y plantas piloto de alimentos | [way/293808588](https://www.openstreetmap.org/way/293808588) | 2 | building:levels=2 en OSM. OSM lo nombra «Bioquímica». |
| `gradas` | Gradas | [way/1541838613](https://www.openstreetmap.org/way/1541838613) [way/1541838614](https://www.openstreetmap.org/way/1541838614) | 1 | Volumen bajo estimado. |
| `palapas-4` | 4 · Palapas junto a la cafetería | [way/1312942028](https://www.openstreetmap.org/way/1312942028) [way/1312942029](https://www.openstreetmap.org/way/1312942029) [way/1312942030](https://www.openstreetmap.org/way/1312942030) [way/1312942031](https://www.openstreetmap.org/way/1312942031) [way/1312942032](https://www.openstreetmap.org/way/1312942032) [way/1312942033](https://www.openstreetmap.org/way/1312942033) | 1 | Cubierta ligera |
| `palapas-5` | 5 · Palapas de la entrada | [way/1312942034](https://www.openstreetmap.org/way/1312942034) [way/1312942035](https://www.openstreetmap.org/way/1312942035) [way/1312942036](https://www.openstreetmap.org/way/1312942036) [way/1312942037](https://www.openstreetmap.org/way/1312942037) [way/1312942038](https://www.openstreetmap.org/way/1312942038) [way/1312942039](https://www.openstreetmap.org/way/1312942039) [way/1312942040](https://www.openstreetmap.org/way/1312942040) [way/1312942041](https://www.openstreetmap.org/way/1312942041) [way/1312942042](https://www.openstreetmap.org/way/1312942042) [way/1312942043](https://www.openstreetmap.org/way/1312942043) [way/1312942044](https://www.openstreetmap.org/way/1312942044) [way/1312942045](https://www.openstreetmap.org/way/1312942045) | 1 | Cubierta ligera |
| `plancha-18` | 18 · Plancha de usos múltiples | [way/1390572474](https://www.openstreetmap.org/way/1390572474) | 1 | Cubierta ligera supuesta. OSM la traza como construcción y el croquis la llama plancha; se dibuja como cubierta ligera, por confirmar. |
| `portico-entrada` | Pórtico curvo de la entrada principal | [way/424472077](https://www.openstreetmap.org/way/424472077) | 1 | Cubierta ligera supuesta. OSM sólo la traza; el nombre describe su forma y posición. Por confirmar. |
| `servicios-8-13` | 8 a 13 · Bodega, jardinería, intendencia, consejeros y mantenimiento | [way/424472081](https://www.openstreetmap.org/way/424472081) | 1 | Volumen bajo estimado. El croquis dibuja una L de locales pequeños; OSM traza un solo bloque. |
| `sseis-20` | 20 · Gestión Escolar, Extensión y Apoyos Educativos, UPIS y CELEX | [way/1390572472](https://www.openstreetmap.org/way/1390572472) | 1 | Aula provisional prefabricada: un nivel. |

## Construcciones sin identificar

La maqueta dibuja 6 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/49b6c9a2` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/87e5141e` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/92538017` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Microsoft ML Buildings)) |
| `overture/bc954f92` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/e0add7d1` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/f08cebe4` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |

## Pendientes de campo

- `cuarto-de-maquinas-32`: El croquis lo dibuja al sur del 33; OSM no traza su huella.
- `cancha-35`: La lista oficial la da en construcción y el croquis no la ubica. OSM traza una cancha llamada «Zacateja» junto a las gradas; no se sabe si es la misma.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
