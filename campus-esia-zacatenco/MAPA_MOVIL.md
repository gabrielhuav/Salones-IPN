# ESIA Zacatenco · mapa móvil

Los archivos cumplen el contrato de la app para las vistas Mapa, 2D y 3D, pero ESIA Zacatenco todavía no está integrado en la app Android ni en el sitio web. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04). El respaldo no trae jardines, canchas ni estacionamientos: esas superficies se colocaron a mano entre las huellas y son aproximadas. Datos de OSM bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Huella con nombre en OSM (edificio principal) y rótulos públicos de Google Maps contrastados a la vista para los demás. De Google Maps no se copió geometría: todas las huellas son de OSM.
- **Arbolado.** Sin imagen aérea: 330 árboles ilustrativos en las áreas verdes. No son un inventario.
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.50523, -99.136475. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.
- **Predio.** ESIA no tiene contorno propio en el respaldo de OSM. El polígono ocupa la manzana entre las avenidas Luis Enrique Erro, Juan de Dios Bátiz y Miguel Bernard.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (2120 × 1560 px, 4 px/m). |
| `ESIA_Zacatenco_IPN.glb` y `ESIA_Zacatenco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -265 a 265 m y z de -195 a 195 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `biblioteca` | Biblioteca | [way/421576240](https://www.openstreetmap.org/way/421576240) | 2 | Estimado; sin dato de niveles Nombre leído en la ficha pública de Google Maps (consulta visual del 2026-12-24) sobre la huella de OSM; por confirmar en campo. |
| `cafeteria` | Cafetería 1 | [way/424472085](https://www.openstreetmap.org/way/424472085) | 1 | Volumen bajo estimado. OSM la etiqueta como cafetería; el número viene de la ficha de Google Maps. |
| `edificio-principal` | Edificio principal de ESIA | [way/420417792](https://www.openstreetmap.org/way/420417792) | 4 | building:levels=4 en OSM OSM lo nombra «Escuela Superior de Ingeniería y Arquitectura ESIA Zacatenco». |
| `gestion-escolar` | Gestión Escolar | [way/421576239](https://www.openstreetmap.org/way/421576239) | 2 | Estimado; sin dato de niveles Nombre leído en la ficha pública de Google Maps (consulta visual del 2026-12-24) sobre la huella de OSM; por confirmar en campo. La ficha del gimnasio cae junto a la misma huella. |
| `laboratorio-hidraulica` | Laboratorio de Hidráulica | [way/421576242](https://www.openstreetmap.org/way/421576242) | 2 | Estimado; sin dato de niveles Nombre leído en la ficha pública de Google Maps (consulta visual del 2026-12-24) sobre la huella de OSM; por confirmar en campo. |
| `laboratorio-maritima` | Laboratorio de Ingeniería Marítima | [way/421576241](https://www.openstreetmap.org/way/421576241) | 2 | Estimado; sin dato de niveles Nombre leído en la ficha pública de Google Maps (consulta visual del 2026-12-24) sobre la huella de OSM; por confirmar en campo. |
| `posgrado` | Sección de Estudios de Posgrado e Investigación | [way/421576243](https://www.openstreetmap.org/way/421576243) | 3 | building:levels=3 en OSM Nombre leído en la ficha pública de Google Maps (consulta visual del 2026-12-24) sobre la huella de OSM; por confirmar en campo. |

## Construcciones sin identificar

La maqueta dibuja 1 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [way/421576238](https://www.openstreetmap.org/way/421576238) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |

## Pendientes de campo

- `cuerpo-bajo-norte`: Al norte del edificio principal se ve un cuerpo bajo grande (cafetería nueva, laboratorios de estructuras y pavimentos, auditorio Salvador Padilla Alonso). OSM no lo traza en el respaldo y no se calcó de Google Maps: falta su huella.
- `canchas`: Hay dos canchas al norte del estacionamiento norte sin huella en el respaldo de OSM.
- `cae`: El CAE de ESIA queda junto a Miguel Bernard; sin huella en el respaldo de OSM.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
