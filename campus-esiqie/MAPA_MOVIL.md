# ESIQIE · mapa móvil

Los archivos cumplen el contrato de la app para las vistas Mapa, 2D y 3D, pero ESIQIE todavía no está integrado en la app Android ni en el sitio web. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04); completado con Overture Maps 2026-12-16.0 (OpenStreetMap, Google Open Buildings y Microsoft ML Buildings). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Directorio oficial de la ESIQIE (mayo de 2026) para los usos, y nombres de OpenStreetMap para los edificios 6, 7 y 8, la biblioteca, las cafeterías y los laboratorios. Todas las huellas son de OSM.
- **Arbolado.** Las 632 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Marcan masas arboladas reales; cada tronco es una estimación. No se muestreó Esri World Imagery: los tonos de azotea son aproximados. La maqueta dibuja 616. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESIQIE por 50 zonas. Planta de OpenStreetMap; fachadas según fotos oficiales de la ESIQIE y del conjunto gemelo de ESIME Zacatenco. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.501561, -99.134101. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.
- **Predio.** ESIQIE no tiene contorno propio en OSM. El polígono de trabajo va del límite norte de ESIME Zacatenco al andador entre los edificios 8 y 9, rodea el predio de la ESIT e incluye la biblioteca y los laboratorios pesados.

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

La maqueta dibuja 3 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [overture/5a77943e](https://www.openstreetmap.org/overture/5a77943e) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/82c6d1cc](https://www.openstreetmap.org/overture/82c6d1cc) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/c9866769](https://www.openstreetmap.org/overture/c9866769) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |

## Pendientes de campo

- `cepromim`: La sección de posgrado nombra el CEPROMIM y Operaciones Unitarias en los laboratorios pesados, sin decir en qué parte.
- `niveles-6-7-8`: Confirmar en campo que los edificios 6, 7 y 8 tienen planta baja y tres pisos.
- `uso-z-norte`: Confirmar qué escuela ocupa el extremo norte del edificio Z.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
