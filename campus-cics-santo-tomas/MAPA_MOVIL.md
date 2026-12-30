# CICS Santo Tomás · mapa móvil

La app muestra CICS Santo Tomás en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Croquis oficial del CICS Unidad Santo Tomás y su programa interno de protección civil, ajustados a las huellas de OpenStreetMap. Las letras son las del plano.
- **Vegetación y suelo.** Las 46 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 11 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino del CICS Santo Tomás. La planta sale de OpenStreetMap y del croquis oficial; entrada, techos, pasos y emblemas siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.455141, -99.165512. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 4 accesos con reja abierta, 1 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Predio.** El contorno sigue el de OpenStreetMap y suma, al norte, los edificios A, B y C según el plano oficial. Ese tramo es aproximado. El CENLEX queda fuera.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (600 × 840 px, 4 px/m). |
| `CICS_Santo_Tomas_IPN.glb` y `CICS_Santo_Tomas_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -75 a 75 m y z de -105 a 105 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `caseta-gallos` | Caseta de Calzada de los Gallos | `plano/caseta-gallos` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `caseta-maestros` | Caseta de Avenida de los Maestros | `plano/caseta-maestros` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba fuera del lindero; se corrió 5.6 m al norte. |
| `cuerpo-f-g` | Cuerpo entre F y G | `plano/cuerpo-f-g` | 1 | Aproximado: sin dato. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-a` | Edificio A, Salones de Psicología | `plano/edificio-a` | 3 | Tres niveles según el programa interno de protección civil. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). Quince aulas. |
| `edificio-b` | Edificio B, Posgrado | `plano/edificio-b` | 3 | Tres niveles según el programa interno de protección civil. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| `edificio-c` | Edificio C, Biblioteca y Servicios Educativos | `plano/edificio-c` | 1 | Un nivel según el programa interno de protección civil. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta sólo su extremo sur. |
| `edificio-d` | Edificio D, Aulas de Optometría y Odontología | [way/1189226493](https://www.openstreetmap.org/way/1189226493) | 3 | Tres niveles según el programa interno de protección civil. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-e` | Edificio E, Gobierno | [way/1189226494](https://www.openstreetmap.org/way/1189226494) | 3 | Tres niveles según el programa interno de protección civil. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-f` | Edificio F, CAPPSI y Clínica Anexa de Odontología | [way/1189226492](https://www.openstreetmap.org/way/1189226492) | 2 | Aproximado: sin dato en el programa interno. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-g` | Edificio G, Clínicas de Odontología y Optometría | [way/1189226491](https://www.openstreetmap.org/way/1189226491) | 2 | Dos niveles para la Clínica de Optometría; el de Odontología no consta. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-h` | Edificio H, Auditorio | [way/1189226490](https://www.openstreetmap.org/way/1189226490) | 2 | Aproximado: un solo recinto, dibujado con la altura de dos pisos. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-i` | Edificio I, Optometría | `plano/edificio-i` | 2 | Aproximado: sin dato en el programa interno. Huella de OpenStreetMap (ODbL 1.0). El cuerpo que sale al norte es de Microsoft y coincide con el plano oficial. |
| `edificio-j` | Edificio J, Ciencias Visuales | `plano/edificio-j` | 1 | Aproximado: sin dato en el programa interno. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta un cuerpo del mismo tamaño unos 10 m al oriente, sobre el lindero con el Estadio; su lugar exacto queda por confirmar. |
| `edificio-k` | Edificio K | `plano/edificio-k` | 1 | Aproximado: sin dato. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `portico-acceso` | Pórtico de acceso | `plano/portico-acceso` | 1 | Un nivel visible en la foto institucional. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
