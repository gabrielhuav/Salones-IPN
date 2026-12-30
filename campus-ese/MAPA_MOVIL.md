# ESE · mapa móvil

La app muestra ESE en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Plano oficial 2025 de la ESE (ese.ipn.mx, Conócenos, Instalaciones), ajustado a las huellas de OpenStreetMap. Las letras son las del plano.
- **Vegetación y suelo.** Las 247 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 10 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESE. La planta sale de OpenStreetMap y del plano oficial; fachadas, fuente, canchas y pintura siguen fotos públicas y la vista satelital, con medidas y lugares estimados. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.4550575, -99.167638. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 3 accesos con reja abierta, 0 casetas y 3 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Predio.** El contorno sigue el de OpenStreetMap y suma, al norte, la parte de Posgrado y sus módulos según el plano oficial. Ese tramo es aproximado.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (680 × 1040 px, 4 px/m). |
| `ESE_IPN.glb` y `ESE_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -85 a 85 m y z de -130 a 130 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `caseta-1` | Caseta de Posgrado | `plano/caseta-1` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `caseta-2` | Caseta de Gobierno | `plano/caseta-2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-a` | Edificio A, Gobierno | [way/1189226516](https://www.openstreetmap.org/way/1189226516) | 3 | Contados en la foto institucional. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-b` | Edificio B, Aulas | [way/1189226515](https://www.openstreetmap.org/way/1189226515) | 2 | Contados en la foto institucional. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-c` | Edificio C, Biblioteca | [way/578595675](https://www.openstreetmap.org/way/578595675) | 2 | Contados en la foto institucional. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-d` | Edificio D, Servicio Médico y Aulas | [way/1189226513](https://www.openstreetmap.org/way/1189226513) | 3 | Contados en la foto institucional. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-e` | Edificio E, Almacenes | [way/1189226502](https://www.openstreetmap.org/way/1189226502) | 1 | Aproximado: bodega sin dato de niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-f` | Edificio F, Cafetería | [way/1189226501](https://www.openstreetmap.org/way/1189226501) | 1 | Aproximado: sin dato de niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-g` | Edificio G, Salón de Usos Múltiples | `plano/edificio-g` | 1 | Aproximado: sin dato de niveles. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). Recortada al predio. |
| `edificio-h` | Edificio H, Auditorio Central | [way/1189226514](https://www.openstreetmap.org/way/1189226514) | 2 | Aproximado: un solo recinto, dibujado con la altura de dos pisos. Huella de OpenStreetMap (ODbL 1.0). El plano oficial lo dibuja en abanico; se usa la huella de OSM. |
| `edificio-i` | Edificio I, Canchas Deportivas | `plano/edificio-i` | 1 | Canchas a nivel de suelo. Canchas abiertas según la imagen aérea consultada. Falta confirmar si hay una techumbre posterior. |
| `edificio-j` | Edificio J, Posgrado (SEPI) | [way/578595665](https://www.openstreetmap.org/way/578595665) | 3 | Directorio de la SEPI ESE: planta baja, primer y segundo piso. Huella de OpenStreetMap (ODbL 1.0). |
| `modulo-f1` | Módulo 1 junto a la Cafetería | `plano/modulo-f1` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-f2` | Módulo 2 junto a la Cafetería | `plano/modulo-f2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-f3` | Módulo 3 junto a la Cafetería | `plano/modulo-f3` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-f4` | Módulo 4 junto a la Cafetería | `plano/modulo-f4` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-f5` | Módulo 5 junto a la Cafetería | `plano/modulo-f5` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j1` | Módulo 1 junto a Posgrado | `plano/modulo-j1` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j2` | Módulo 2 junto a Posgrado | `plano/modulo-j2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j3` | Módulo 3 junto a Posgrado | `plano/modulo-j3` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j4` | Módulo 4 junto a Posgrado | `plano/modulo-j4` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j5` | Módulo 5 junto a Posgrado | `plano/modulo-j5` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |
| `modulo-j6` | Módulo 6 junto a Posgrado | `plano/modulo-j6` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft y Google detectan parte de estos módulos. |

## Construcciones sin identificar

La maqueta dibuja 1 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/0618b095-7fca-4718-88ae-179ab6a59482` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
