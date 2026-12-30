# ENCB Santo Tomás · mapa móvil

La app muestra ENCB Santo Tomás en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Plano oficial ENCB Santo Tomás, ajustado a las huellas de OpenStreetMap. Los números son los del plano.
- **Vegetación y suelo.** Las 725 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 27 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ENCB Santo Tomás. La planta sale de OpenStreetMap, Overture y el plano oficial; la estructura blanca, la entrada y los techos siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.454104, -99.17109. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 8 accesos con reja abierta, 7 casetas y 9 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (2000 × 1080 px, 4 px/m). |
| `ENCB_Santo_Tomas_IPN.glb` y `ENCB_Santo_Tomas_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -250 a 250 m y z de -135 a 135 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `anexo-gimnasio` | Anexo del gimnasio | [way/1452444932](https://www.openstreetmap.org/way/1452444932) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). No aparece en el plano oficial; uso por confirmar. |
| `cobertizo-36` | Cobertizo entre Calderas y Biblioteca | [way/1410142043](https://www.openstreetmap.org/way/1410142043) | 1 | Cubierta ligera. Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| `cobertizo-37` | Paso cubierto de la Biblioteca | [way/1452444934](https://www.openstreetmap.org/way/1452444934) | 1 | Cubierta ligera. Huella de OpenStreetMap (ODbL 1.0). |
| `cobertizo-52-1` | Cobertizo 1 de Bioquímica | [way/1410142040](https://www.openstreetmap.org/way/1410142040) | 1 | Cubierta ligera. Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| `cobertizo-52-2` | Cobertizo 2 de Bioquímica | [way/1410142041](https://www.openstreetmap.org/way/1410142041) | 1 | Cubierta ligera. Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| `cuerpo-1-9` | Cuerpo entre Gobierno y Química | `plano/cuerpo-1-9` | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. Huella de OpenStreetMap (ODbL 1.0). El corte sale del plano. |
| `cuerpo-circular` | Cuerpo circular junto al edificio 6 | [way/1565696515](https://www.openstreetmap.org/way/1565696515) | 3 | Aproximado: se iguala con el edificio 6. Huella de OpenStreetMap (ODbL 1.0). Uso por confirmar. |
| `edificio-1` | Edificio de Gobierno | `plano/edificio-1` | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. Huella de OpenStreetMap (ODbL 1.0). El corte con sus vecinos sale del plano. |
| `edificio-2` | Oficialía de Partes | `plano/edificio-2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-3` | Reloj Checador | `plano/edificio-3` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-4` | Salones y Recursos Financieros | `plano/edificio-4` | 3 | Al menos tres niveles: la leyenda cita un segundo piso. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| `edificio-5` | Cafetería | [way/1275412320](https://www.openstreetmap.org/way/1275412320) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Olga's food. |
| `edificio-6` | Gestión Escolar, Subdirecciones y salones | `plano/edificio-6` | 3 | Al menos tres niveles: la leyenda cita un segundo piso. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| `edificio-7` | Pagaduría | `plano/edificio-7` | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. Huella de OpenStreetMap (ODbL 1.0). OSM traza 7, 1 y el cuerpo siguiente en una sola huella; el corte sale del plano. |
| `edificio-9` | Química Orgánica e Inorgánica | [way/1275412328](https://www.openstreetmap.org/way/1275412328) | 3 | Aproximado: el plano cita sótano, sin decir cuántos pisos. Huella de OpenStreetMap (ODbL 1.0). El sótano no se dibuja. |
| `edificio-10` | Piscicultura | [way/1312945097](https://www.openstreetmap.org/way/1312945097) | 1 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-11` | Biofísica y Laboratorio Central de Instrumentación | [way/371516733](https://www.openstreetmap.org/way/371516733) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| `edificio-12` | Salones | [way/1275412331](https://www.openstreetmap.org/way/1275412331) [way/1275412332](https://www.openstreetmap.org/way/1275412332) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| `edificio-13-1` | Laboratorios 13, módulo 1 | `plano/edificio-13-1` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| `edificio-13-2` | Laboratorios 13, módulo 2 | `plano/edificio-13-2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| `edificio-13-3` | Laboratorios 13, módulo 3 | `plano/edificio-13-3` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| `edificio-13-4` | Laboratorios 13, módulo 4 | `plano/edificio-13-4` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| `edificio-14` | Salones | `plano/edificio-14` | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| `edificio-15` | Fisiología y Morfología | [way/1275412327](https://www.openstreetmap.org/way/1275412327) | 3 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Histología. |
| `edificio-16` | Área de Producción de Tintas | [way/1189235720](https://www.openstreetmap.org/way/1189235720) | 1 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-17` | Sanitarios del área de Tintas | `plano/edificio-17` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 5 m hacia adentro. |
| `edificio-18` | Becas, IMSS y Seguro | [way/1312945094](https://www.openstreetmap.org/way/1312945094) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| `edificio-19` | Análisis Clínicos, Servicio Médico y Dental | [way/1189226506](https://www.openstreetmap.org/way/1189226506) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Enfermería. |
| `edificio-20` | Subestación derivada de 500 kVA | `plano/edificio-20` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 11 m hacia adentro. |
| `edificio-21` | Subestación | `plano/edificio-21` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| `edificio-22` | Insectario | `plano/edificio-22` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| `edificio-23` | Bioterio de Bioquímica | `plano/edificio-23` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| `edificio-24` | Hidroneumático | `plano/edificio-24` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Se corrió 6 m para acompañar a la cisterna que traza OSM. |
| `edificio-25` | Cisterna | [way/1275412309](https://www.openstreetmap.org/way/1275412309) | 1 | Tanque a nivel de piso; altura estimada. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-26` | Extensión y Apoyos Educativos, Servicio Social | `plano/edificio-26` | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM traza 26 y 27 juntos; el corte sale del plano. |
| `edificio-27` | Edificio 27 | `plano/edificio-27` | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM traza 26 y 27 juntos; el corte sale del plano. OSM lo llama Laboratorio Nacional de Vacunología y Virus Tropicales. |
| `edificio-28` | Edificio 28 | `plano/edificio-28` | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM traza 28 y 29 juntos; el corte sale del plano. |
| `edificio-29` | Bioterio Central | `plano/edificio-29` | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). OSM traza 28 y 29 juntos y los llama Bioterio; el corte sale del plano. |
| `edificio-30` | C.Q.B. Química Orgánica | `plano/edificio-30` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-31` | Cárcamo | `plano/edificio-31` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-32` | Innovación Educativa y jefaturas de carrera | [way/1189226507](https://www.openstreetmap.org/way/1189226507) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Incluye edificio-32-2. Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Flecha y lo traza en una sola huella con su cuerpo triangular. |
| `edificio-33` | Incinerador | `plano/edificio-33` | 1 | Estimado por su tamaño. Huella de Google Open Buildings vía Overture Maps (ODbL 1.0). |
| `edificio-34` | Contenedor de Basura | `plano/edificio-34` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 6 m hacia adentro. |
| `edificio-35` | Almacén Temporal de Residuos | `plano/edificio-35` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 6 m hacia adentro. |
| `edificio-36` | Calderas | [way/1312945096](https://www.openstreetmap.org/way/1312945096) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). Se reconoce por su lugar en el plano. |
| `edificio-37` | Biblioteca, SEPI e Informática | [way/371516734](https://www.openstreetmap.org/way/371516734) | 2 | Planta baja y primer piso en la leyenda. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-39` | Subestación principal de 500 kVA | `plano/edificio-39` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-40` | Departamento de Microbiología | [way/371516749](https://www.openstreetmap.org/way/371516749) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-41` | Botánica y Zoología | [way/371516747](https://www.openstreetmap.org/way/371516747) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-42-1` | Invernadero 42, módulo 1 | [way/1312945102](https://www.openstreetmap.org/way/1312945102) | 1 | Cubierta ligera. Incluye edificio-42-2. Huella de OpenStreetMap (ODbL 1.0). El plano pone aquí dos invernaderos chicos; OSM traza un solo cobertizo, Rincón Brujo. Falta confirmar qué queda en sitio. |
| `edificio-43-1` | Invernadero 43, módulo 1 | `plano/edificio-43-1` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-43-2` | Invernadero 43, módulo 2 | `plano/edificio-43-2` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-44` | Invernadero 44 | [way/1312945100](https://www.openstreetmap.org/way/1312945100) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Botánica. |
| `edificio-45` | Invernadero 45 | `plano/edificio-45` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-46` | Invernadero 46 | `plano/edificio-46` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-47` | Subestación de 400 kVA | `plano/edificio-47` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `edificio-48` | Colecciones | [way/371516742](https://www.openstreetmap.org/way/371516742) | 1 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-49` | Archivo Histórico | [way/1312945101](https://www.openstreetmap.org/way/1312945101) | 1 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-50` | Parasitología, Inmunología y Factor de Transferencia | [way/1565696516](https://www.openstreetmap.org/way/1565696516) [way/1189226512](https://www.openstreetmap.org/way/1189226512) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-51` | Subestación receptora | `plano/edificio-51` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Se corrió 7 m con el edificio 50, que en OSM está más al norte. |
| `edificio-52` | Departamento de Bioquímica | [way/371516737](https://www.openstreetmap.org/way/371516737) | 2 | Aproximado: ninguna fuente consultada da sus niveles. Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| `escalera-caracol` | Escalera de caracol del edificio 4 | [way/1509647314](https://www.openstreetmap.org/way/1509647314) | 3 | Aproximado: se iguala con el edificio 4. Huella de OpenStreetMap (ODbL 1.0). |
| `gimnasio` | Gimnasio de la ENCB | [way/1452444931](https://www.openstreetmap.org/way/1452444931) | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). No aparece en el plano oficial; sale de OSM (Gym ENCB). |
| `mini-muro` | Mini muro de escalada | `plano/mini-muro` | 1 | Estimado por su tamaño. Huella de OpenStreetMap (ODbL 1.0). |
| `muro-escalada` | Muro de escalada | [way/1312945095](https://www.openstreetmap.org/way/1312945095) | 3 | Aproximado: altura supuesta para un muro de escalada. Huella de OpenStreetMap (ODbL 1.0). |

## Construcciones sin identificar

La maqueta dibuja 7 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/9fcb5743-e2c6-41a8-a509-e54f2a8a78e9` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/10a838e7-c10a-4ea1-af4d-392fcd104af9` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/02091a91-1f5d-4765-ba80-337362abba1e` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/10005d23-a027-4431-9bf7-12bbc75cd348` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/db47abc4-7783-442e-8218-d7d5b7067b3d` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/ef1fe1ff-d3c5-4463-a892-c3ad520ca55e` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/f522fc0a-6988-4a60-853c-864edeb81d4e` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
