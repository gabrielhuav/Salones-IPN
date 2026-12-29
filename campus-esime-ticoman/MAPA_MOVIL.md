# ESIME Ticomán · mapa móvil

La app muestra ESIME Ticomán en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** El plano del directorio que hoy publica el IPN (planouesimetic.jpg, consulta del 2026-12-24) sustituyó a la lámina anterior, y desde el 2026-12-24 también es la base del croquis web. Rotula cada edificio y, girado con el sur arriba, coincide con las huellas de OSM: el ajuste afín de ocho edificios, dos canchas y dos aviones deja entre 0.6 y 8 m de residuo (entre 0.6 y 4 m en los edificios). Con eso se identifican todas las construcciones. Corrección: el id `posgrado` estaba en la planta en cruz, que es la Biblioteca; Posgrado es el Edificio D. Se conservan los ids que siguen existiendo en el plano. Las construcciones que OSM no traza llevan huella aproximada de la lámina.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 314 árboles, las manchas de pasto y pavimento y el tono de 13 azoteas. De estas últimas, 4 se recuperaron con Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ESIME Ticomán: letrero de la entrada, sombras del jardín, andador curvo, piso de tezontle y construcciones chicas. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5094432, -99.1337172. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 2 accesos con reja abierta, 2 casetas y 3 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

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
| `biblioteca` | Biblioteca Ing. Eduardo Patiño Nava | [way/421575388](https://www.openstreetmap.org/way/421575388) | 1 | Un nivel con bóveda en las fotos del IPN. Rotulada en la lámina; planta en cruz con bóveda oriente-poniente en la foto aérea oblicua del IPN. |
| `cafeteria` | Cafetería (aproximado) | No trazado; huella aproximada | 1 | La lámina la dibuja de un nivel. Lámina del directorio del IPN (consulta del 2026-12-24): símbolo de comida junto a Aceros Ticomán. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). Se alineó al lindero y ocupa el extremo poniente de un estacionamiento de OSM: su lugar exacto queda por confirmar. |
| `edificio-a` | Edificio A · Gobierno | [way/421575389](https://www.openstreetmap.org/way/421575389) | 2 | Dos niveles en la foto del IPN del Edificio de Gobierno. Rotulado en la lámina; planta en L. |
| `edificio-b` | Edificio B | [way/421575391](https://www.openstreetmap.org/way/421575391) | 2 | Dos niveles en la foto aérea oblicua del IPN. Rotulado en la lámina. |
| `edificio-c` | Edificio C | [way/421575393](https://www.openstreetmap.org/way/421575393) | 2 | La lámina lo dibuja igual que D, que tiene dos niveles en foto. Rotulado en la lámina; cuerpo semicircular al sur, igual que D. |
| `edificio-e` | Edificio E | [way/421575392](https://www.openstreetmap.org/way/421575392) | 2 | La lámina lo dibuja igual que B, de dos niveles. Rotulado en la lámina. La memoria 2024 menciona su barandal. |
| `edificio-f` | Edificio F (aproximado) | No trazado; huella aproximada | 1 | La lámina lo dibuja de un nivel. Lámina del directorio del IPN (consulta del 2026-12-24): Edificio F. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). |
| `edificio-g` | Edificio G (aproximado) | No trazado; huella aproximada | 1 | Un nivel en la foto aérea oblicua del IPN. Lámina del directorio del IPN (consulta del 2026-12-24): Edificio G. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). Queda fuera del contorno de OSM, así que la barda lo rodea. |
| `edificio-h` | Edificio H (aproximado) | No trazado; huella aproximada | 1 | La lámina lo dibuja de un nivel. Lámina del directorio del IPN (consulta del 2026-12-24): Edif. H. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). |
| `fomento-deportivo` | Fomento Deportivo (aproximado) | No trazado; huella aproximada | 1 | La lámina lo dibuja de un nivel. Lámina del directorio del IPN (consulta del 2026-12-24): Fomento Deportivo. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). |
| `laboratorios-ligeros` | Laboratorios Ligeros | [way/421575387](https://www.openstreetmap.org/way/421575387) | 1 | building:levels=1 en OSM y un nivel en la foto aérea oblicua del IPN. Rotulado en la lámina. |
| `pesados-hangar` | Laboratorios Pesados y Hangar | [way/421575390](https://www.openstreetmap.org/way/421575390) | 3 | Nave de un solo nivel y unos 10 m de cumbrera, estimados con la foto del hangar; se cuenta como tres entrepisos. Rotulado en la lámina; OSM lo etiqueta building=hangar. |
| `posgrado` | Edificio D · Posgrado (SEPI) | [way/421575394](https://www.openstreetmap.org/way/421575394) | 2 | Dos niveles en la foto de la SEPI. La lámina rotula aquí el Edificio D, y la SEPI y el informe 2022 llaman Edificio D al de Posgrado. Antes este id estaba en la Biblioteca. |
| `salon-espejos` | Salón de los espejos (aproximado) | No trazado; huella aproximada | 1 | La lámina lo dibuja de un nivel. Lámina del directorio del IPN (consulta del 2026-12-24): Salón de los espejos. OSM no la traza; la huella sale de ajustar la lámina a las ocho huellas de OSM (residuo de 0.6 a 4 m). |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
