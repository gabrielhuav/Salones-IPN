# ESIT · mapa móvil

La app muestra ESIT en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04) y el croquis oficial de aulas y laboratorios de la ESIT (periodo 2026-2); completado con Overture Maps 2026-12-16.0 (OpenStreetMap). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Lectura de la planta oficial](plano-conjunto.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Croquis oficial «Ubicación de aulas de clase y laboratorios» de la ESIT (periodo 2026-2): nombres, muros y número de pisos. El contorno del edificio es la huella way/293806675 de OSM, que allí se llama sólo «Laboratorios».
- **Vegetación y suelo.** Las 63 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 13 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESIT por 50 zonas. Contorno de OpenStreetMap, muros del croquis oficial y fachadas según el recorrido 360 oficial. Cada grupo indica si es observado o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5004492, -99.133019. El contorno del edificio es el de OSM (way/293806675). El croquis oficial no trae escala: las divisiones interiores se ajustaron a esa huella y las aulas externas E-01 a E-28 pueden estar corridas unos metros. Las huellas de Google y Microsoft confirman las hileras de aulas al poniente, entre 2 y 6 m de donde se dibujan, pero juntan varias en una y no sirven para corregirlas una por una. El edificio principal se recorta 4.5 m por el norte y la cubierta del lado norte se reduce a un módulo, por el cotejo XYZ del 30 de diciembre de 2026. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 2 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 2 accesos con reja abierta, 2 casetas y 2 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Predio.** ESIT no tiene contorno propio en el respaldo de OSM. El polígono encierra el edificio y las aulas externas del croquis oficial; no es un lindero.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (560 × 640 px, 4 px/m). |
| `ESIT_IPN.glb` y `ESIT_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -70 a 70 m y z de -80 a 80 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `almacenes` | Almacén, archivo y carpintería | `plano/almacenes` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `area-corte` | Área de Corte | `plano/area-corte` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `aula-e01` | Aula externa E-01 | `plano/aula-e01` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e02` | Aula externa E-02 | `plano/aula-e02` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e03` | Aula externa E-03 | `plano/aula-e03` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e04` | Aula externa E-04 | `plano/aula-e04` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e05` | Aula externa E-05 | `plano/aula-e05` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e06` | Aula externa E-06 | `plano/aula-e06` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e07` | Aula externa E-07 | `plano/aula-e07` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e08` | Aula externa E-08 | `plano/aula-e08` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e09` | Aula externa E-09 | `plano/aula-e09` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e10` | Aula externa E-10 | `plano/aula-e10` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e11` | Aula externa E-11 | `plano/aula-e11` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e12` | Aula externa E-12 | `plano/aula-e12` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e13` | Aula externa E-13 | `plano/aula-e13` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e14` | Aula externa E-14 | `plano/aula-e14` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e15` | Aula externa E-15 | `plano/aula-e15` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e16` | Aula externa E-16 | `plano/aula-e16` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e17` | Aula externa E-17 | `plano/aula-e17` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e18` | Aula externa E-18 | `plano/aula-e18` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e19` | Aula externa E-19 | `plano/aula-e19` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e20` | Aula externa E-20 | `plano/aula-e20` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e21` | Aula externa E-21 | `plano/aula-e21` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e22` | Aula externa E-22 | `plano/aula-e22` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e23` | Aula externa E-23 | `plano/aula-e23` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e24` | Aula externa E-24 | `plano/aula-e24` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e25` | Aula externa E-25 | `plano/aula-e25` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e26` | Aula externa E-26 | `plano/aula-e26` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e27` | Aula externa E-27 | `plano/aula-e27` | 1 | Aula provisional: un nivel supuesto. |
| `aula-e28` | Aula externa E-28 | `plano/aula-e28` | 1 | Aula provisional: un nivel supuesto. |
| `aulas-102-103` | Aulas 102, 103 y EPSON · Recursos Materiales | `plano/aulas-102-103` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `banos-exteriores` | Baños exteriores | `plano/banos-exteriores` | 1 | Volumen bajo supuesto. |
| `biblioteca` | Biblioteca | `plano/biblioteca` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `bodega-norte` | Cuarto del lado norte | `plano/bodega-norte` | 1 | Volumen bajo supuesto. |
| `cafeteria` | Cafetería | `plano/cafeteria` | 1 | Volumen bajo supuesto. |
| `cubierta-norte` | Cubierta del lado norte | `plano/cubierta-norte` | 1 | Cubierta ligera supuesta. |
| `cuerpo-principal` | Edificio principal de la ESIT | `plano/cuerpo-principal` | 3 | El croquis oficial dibuja planta baja, primer piso y segundo piso. En planta baja el auditorio sobresale un poco del frente; no se dibuja porque la huella de OSM es recta. |
| `laboratorio-acabados` | Laboratorio de Acabados | `plano/laboratorio-acabados` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `servicios-estudiantiles` | Servicios Estudiantiles | `plano/servicios-estudiantiles` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `taller-calada` | Taller de Tejido de Calada | `plano/taller-calada` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `taller-confeccion` | Taller de Máquinas de Manufactura y aula Lectra | `plano/taller-confeccion` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `taller-hilatura` | Taller de Hilatura | `plano/taller-hilatura` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `taller-hilatura-lana` | Taller de Hilatura de Lana | `plano/taller-hilatura-lana` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `taller-tejido-punto` | Taller de Tejido de Punto | `plano/taller-tejido-punto` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |
| `vestibulo` | Vestíbulo y pasillo central | `plano/vestibulo` | 1 | El croquis sólo lo dibuja en planta baja; la altura de la nave no tiene dato. |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `cubiertas-poniente`: El croquis marca otras dos cubiertas pequeñas en el lado poniente, sin nombre ni medida.
- `escalera-exterior-norte`: El croquis dibuja una escalera exterior en el extremo norte del edificio principal; falta su altura y forma.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
