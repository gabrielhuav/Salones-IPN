# ESIME Ticomán · mapa móvil

La app muestra ESIME Ticomán en las vistas Mapa, 2D y 3D. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Los edificios de OSM no tienen nombre y la lámina es una vista girada: la fila D–Café–A–Hangar admite dos orientaciones opuestas frente a OSM. Se identifican sólo Posgrado, por su planta en cruz, y el hangar, por la etiqueta building=hangar de OSM. El pin del SIC de la biblioteca (19.510104, −99.130048) cae en el CINVESTAV y no sirve como control.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. De ahí salen 333 árboles, las manchas de pasto y pavimento y el tono de 8 azoteas. Son estimaciones; la imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5094432, -99.1337172. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1360 × 1560 px, 4 px/m). |
| `ESIME_Ticoman_IPN.glb` y `ESIME_Ticoman_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -170 a 170 m y z de -195 a 195 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `pesados-hangar` | Pesados y Hangar | [way/421575390](https://www.openstreetmap.org/way/421575390) | 3 | Nave de triple altura estimada; OSM no da niveles. OSM lo etiqueta building=hangar. Su posición relativa frente a A y Posgrado queda por confirmar en campo. |
| `posgrado` | Posgrado | [way/421575388](https://www.openstreetmap.org/way/421575388) | 2 | Estimado; el croquis sólo menciona la planta baja. Identificado por la planta en cruz que dibujan el croquis y OSM. |

## Construcciones sin identificar

La maqueta dibuja 6 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [way/421575387](https://www.openstreetmap.org/way/421575387) | Construcción sin identificar | 1 (building:levels=1 en OSM) |
| [way/421575389](https://www.openstreetmap.org/way/421575389) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421575391](https://www.openstreetmap.org/way/421575391) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421575392](https://www.openstreetmap.org/way/421575392) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421575393](https://www.openstreetmap.org/way/421575393) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/421575394](https://www.openstreetmap.org/way/421575394) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |

## Pendientes de campo

- `edificio-a`: Sin correspondencia segura en OSM.
- `edificio-b`: Sin correspondencia segura en OSM.
- `edificio-c1`: Sin correspondencia segura en OSM.
- `edificio-c2`: Sin correspondencia segura en OSM.
- `edificio-c3`: Sin correspondencia segura en OSM.
- `edificio-d`: Sin correspondencia segura en OSM.
- `cafeteria`: Sin correspondencia segura en OSM.
- `nave-contigua-hangar`: Sin huella propia en OSM.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
