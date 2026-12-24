# ESIA Tecamachalco · mapa móvil

La app muestra ESIA Tecamachalco en las vistas Mapa, 2D y 3D. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Plano oficial de instalaciones de la ESIA Tecamachalco (esiatec.ipn.mx/conocenos/instalaciones.html), superpuesto a las huellas de OpenStreetMap: los seis edificios principales coinciden con un residuo medio de 1.0 m, y los nombres de OSM concuerdan con los del plano.
- **Vegetación y suelo.** Sin Esri World Imagery en este plantel. Las 421 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Marcan masas arboladas reales; cada tronco es una estimación. Los tonos de cubierta son aproximados y siguen las fotos y el plano oficial. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.4300885, -99.2317721. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1360 × 1200 px, 4 px/m). |
| `ESIA_Tecamachalco_IPN.glb` y `ESIA_Tecamachalco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -170 a 170 m y z de -150 a 150 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `anexo-norte` | Anexo entre la UTE y las Aulas PF | [way/1539101295](https://www.openstreetmap.org/way/1539101295) | 1 | building:levels=1 en OSM. El plano oficial lo muestra sin rótulo. |
| `aulas-pf` | Aulas PF | [way/1539101294](https://www.openstreetmap.org/way/1539101294) | 1 | building:levels=1 en OSM. |
| `cae` | Centro de Apoyo a Estudiantes | [way/1539101296](https://www.openstreetmap.org/way/1539101296) | 1 | building:levels=1 en OSM, con el nombre «Centro de Atención Escolar». |
| `cafeteria` | Cafetería | [way/1539101290](https://www.openstreetmap.org/way/1539101290) | 2 | building:levels=2 en OSM. |
| `caseta-norte` | Caseta del acceso vehicular norte | `overture/15d506b5-3cfd-4647-97a5-1e99edd41fa5` | 1 | Aproximado por su tamaño (14 m²). El uso se deduce de su posición junto al acceso. |
| `caseta-sur` | Construcción menor del estacionamiento sur | `overture/22b0e341-8b6c-4276-8944-132c47c1c8ac` | 1 | Aproximado por su tamaño (15 m²). |
| `edificio-1` | Edificio 1 | [way/1539101287](https://www.openstreetmap.org/way/1539101287) | 4 | Planta baja y tres pisos (aulas 1-101 a 1-311) en el directorio oficial; building:levels=4 en OSM. |
| `edificio-2` | Edificio 2 | [way/1539101288](https://www.openstreetmap.org/way/1539101288) | 4 | Planta baja y tres pisos (aulas 2-001 a 2-213 y posgrado) en el directorio oficial; building:levels=4 en OSM. |
| `edificio-3` | Edificio 3 y Biblioteca | [way/1539101289](https://www.openstreetmap.org/way/1539101289) | 1 | building:levels=1 en OSM; el directorio oficial no lo divide en pisos (aulas 3-001 a 3-006). El nivel va sobre pilotis. Incluye biblioteca. |
| `gimnasio` | Gimnasio | [way/1539101293](https://www.openstreetmap.org/way/1539101293) | 1 | Aproximado: sin dato de niveles en OSM ni en el directorio. |
| `gobierno` | Edificio de Gobierno | [way/1539101286](https://www.openstreetmap.org/way/1539101286) | 2 | Planta baja y planta alta en el directorio oficial de instalaciones; building:levels=2 en OSM. |
| `laboratorios` | Laboratorios | [way/1539101291](https://www.openstreetmap.org/way/1539101291) | 2 | Nivel de canchas y primer piso en el directorio oficial. OSM dice building:levels=1. |
| `salon-pf-1` | Salón PF 1 | [way/1539101299](https://www.openstreetmap.org/way/1539101299) | 1 | building:levels=1 en OSM. |
| `salon-pf-2` | Salón PF 2 | [way/1539101298](https://www.openstreetmap.org/way/1539101298) | 1 | building:levels=1 en OSM. |
| `salon-pf-3` | Salón PF 3 | [way/1539101297](https://www.openstreetmap.org/way/1539101297) | 1 | building:levels=1 en OSM. |
| `ute` | Unidad de Tecnología Educativa y Campus Virtual | `overture/9af65954-d368-48fc-a5de-e3465ed462b1` | 1 | Aproximado: sin dato de niveles. |

## Construcciones sin identificar

La maqueta dibuja 3 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| `overture/9267852d-0ba1-4aa9-9e24-d256d4787107` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/b085eebe-8815-4329-b06d-4a744bc2f84d` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/de6954ec-b052-42f4-91ef-802ec46478dd` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `biblioteca`: Comparte la huella del Edificio 3. El plano oficial le asigna la parte sur, cerca de tres quintos del edificio; el muro divisorio requiere visita.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
