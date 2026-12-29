# ESIQIE · mapa móvil

La app muestra ESIQIE en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04); completado con Overture Maps 2026-12-16.0 (OpenStreetMap, Google Open Buildings y Microsoft ML Buildings). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Directorio oficial de la ESIQIE (mayo de 2026) para los usos, y nombres de OpenStreetMap para los edificios 6, 7 y 8, la biblioteca, las cafeterías y los laboratorios. Todas las huellas son de OSM.
- **Vegetación y suelo.** Las 632 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 12 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESIQIE por 50 zonas. Planta de OpenStreetMap; fachadas según fotos oficiales de la ESIQIE y del conjunto gemelo de ESIME Zacatenco. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.501561, -99.134101. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 11 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 9 accesos con reja abierta, 9 casetas y 15 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Transporte.** Trolebús Línea 8. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).
- **Predio.** ESIQIE no tiene contorno propio en OSM. El polígono de trabajo va del límite norte de ESIME Zacatenco al andador entre los edificios 8 y 9, rodea el predio de la ESIT e incluye la biblioteca y los laboratorios pesados.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1600 × 1260 px, 4 px/m). |
| `ESIQIE_IPN.glb` y `ESIQIE_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -200 a 200 m y z de -135 a 180 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `biblioteca` | Biblioteca de ESIQIE | [way/293805765](https://www.openstreetmap.org/way/293805765) | 2 | Estimado; sin dato de niveles. Nombre en OSM; el nombre completo es el que usa la escuela. |
| `cafeteria-6` | Cafetería 6 | [way/293884328](https://www.openstreetmap.org/way/293884328) | 1 | Volumen bajo estimado. Nombre en OSM. |
| `cafeteria-7` | Cafetería 7 | [way/293884330](https://www.openstreetmap.org/way/293884330) | 1 | Volumen bajo estimado. Nombre en OSM. |
| `cafeteria-8` | Cafetería 8 | [way/293884332](https://www.openstreetmap.org/way/293884332) | 1 | Volumen bajo estimado. Nombre en OSM. |
| `edificio-6` | Edificio 6 | [way/293804730](https://www.openstreetmap.org/way/293804730) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `edificio-7` | Edificio 7 | [way/293804731](https://www.openstreetmap.org/way/293804731) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `edificio-8` | Edificio 8 | [way/293804732](https://www.openstreetmap.org/way/293804732) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `edificio-z-norte` | Edificio Z, extremo norte | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. El directorio de la ESIQIE sólo nombra Z5 y Z6: falta saber qué escuela usa este tramo. |
| `edificio-z5` | Edificio Z, sección 5 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. Queda al sur del polígono de la ESIQIE, junto al Z-4 de ESIME. El corte con Z-6 es una estimación por el saliente de la huella. |
| `edificio-z6` | Edificio Z, sección 6 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. |
| `laboratorios-pesados` | Laboratorios pesados | [way/293805764](https://www.openstreetmap.org/way/293805764) | 2 | Nave de doble altura; altura estimada por analogía con los Laboratorios Pesados de ESIME Zacatenco. OSM la llama sólo «Laboratorios». Falta ubicar CEPROMIM y Operaciones Unitarias dentro de la nave. |

## Construcciones sin identificar

La maqueta dibuja 3 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/5a77943e` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/82c6d1cc` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| `overture/c9866769` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |

## Pendientes de campo

- `cepromim`: La sección de posgrado nombra el CEPROMIM y Operaciones Unitarias en los laboratorios pesados, sin decir en qué parte.
- `niveles-6-7-8`: Confirmar en campo que los edificios 6, 7 y 8 tienen planta baja y tres pisos.
- `uso-z-norte`: Confirmar qué escuela ocupa el extremo norte del edificio Z.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
