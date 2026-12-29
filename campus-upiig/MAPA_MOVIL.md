# UPIIG Guanajuato · mapa móvil

La app muestra UPIIG Guanajuato en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** OpenStreetMap sólo traza aquí el contorno, las calles y el dren: las huellas son de Microsoft ML Buildings y Google Open Buildings vía Overture Maps, y la de la biblioteca sale de la capa de alturas. Los nombres se asignaron por forma en planta y altura, contrastadas con la descripción de Arkin y las memorias del IPN (FUENTES.md), más los puntos con nombre de Overture Maps. No hay plano oficial de por medio.
- **Vegetación y suelo.** Las 973 copas candidatas y su altura salen de la altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0): marcan hileras y masas reales, pero cada tronco es una estimación. El pasto procede del promedio de 47 fechas de Sentinel-2 de 2026 y el pavimento de Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 25 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la UPIIG: fachada del Polifuncional, letras, aviones, campo con pista, hileras del canal y lonas. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 21.01414, -101.5026236. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 4 accesos con reja abierta, 4 casetas y 8 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (2370 × 1710 px, 3 px/m). |
| `UPIIG_IPN.glb` y `UPIIG_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -395 a 395 m y z de -285 a 285 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `biblioteca` | Biblioteca Bicentenario | `derivado/biblioteca` | 2 | Aproximado: 2 por una altura estimada de 8.8 m. Planta triangular, como la describe Arkin; es el único volumen triangular del campus. |
| `cafeteria` | Cafetería | `derivado/cafeteria` | 1 | Aproximado: 1 por una altura estimada de 5.8 m. Planta en cruz, como la describe Arkin, y el punto «Cafetería UPIIG» de Overture a 7 m. |
| `cafeteria-norte` | Cafetería, brazo norte | `derivado/cafeteria-norte` | 1 | Aproximado: 1 por una altura estimada de 4.0 m. Parte de la cruz. |
| `cafeteria-sur` | Cafetería, brazo sur | `derivado/cafeteria-sur` | 1 | Aproximado: 1 por una altura estimada de 5.8 m. Parte de la cruz. |
| `osm-derivado-frente-a` | Edificio de Gobierno | `derivado/frente-a` | 2 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-6b444f56-8051-4314-b7b6-69933ebc6d85` | Laboratorios Pesados 1 | `overture/6b444f56-8051-4314-b7b6-69933ebc6d85` | 1 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-008ea6ba-07ca-40ca-8b59-3be54c75e3e2` | Posgrado | `overture/008ea6ba-07ca-40ca-8b59-3be54c75e3e2` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-48a757e5-8546-4eee-ba01-125bc8acd744` | Aulas 1 | `overture/48a757e5-8546-4eee-ba01-125bc8acd744` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-072e232e-7f0c-4222-b94b-a3172bb04d4b` | Aulas 4 | `overture/072e232e-7f0c-4222-b94b-a3172bb04d4b` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-9320f08c-9f8f-4e3f-9d07-f34339515341` | Aulas 2 | `overture/9320f08c-9f8f-4e3f-9d07-f34339515341` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-045974f1-2ec2-48e1-87ac-a33033b28c77` | Aulas 3 | `overture/045974f1-2ec2-48e1-87ac-a33033b28c77` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-a9a52004-28a1-40b8-842b-189a8beb693c` | Gimnasio | `overture/a9a52004-28a1-40b8-842b-189a8beb693c` | 1 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `osm-overture-bae68c77-b5f3-4ee5-80e0-aa4ec3b7be82` | Laboratorios Ligeros 1 | `overture/bae68c77-b5f3-4ee5-80e0-aa4ec3b7be82` | 3 | Aproximado, por la altura estimada. Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio. |
| `polifuncional` | Edificio Polifuncional | `derivado/polifuncional` | 4 | Aproximado: 4 por una altura estimada de 13.8 m. Volumen más alto del campus y punto «Auditorio» de Overture en su interior; las memorias del IPN ponen el auditorio en el Polifuncional. |
| `polifuncional-oriente` | Edificio Polifuncional, saliente oriente | `derivado/polifuncional-oriente` | 3 | Aproximado: 3 por una altura estimada de 10 m. Parte de la misma huella. |
| `polifuncional-poniente` | Edificio Polifuncional, cuerpo bajo poniente | `derivado/polifuncional-poniente` | 2 | Aproximado: 2 por una altura estimada de 6 m. Parte de la misma huella. |

## Construcciones sin identificar

La maqueta dibuja 18 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `derivado/frente-b` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/0ea2ac1d-57fb-4c8f-a922-c8fc14f79f5d` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/4e460cd4-d991-404a-a9e5-ab9d499224de` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/5d33ed3f-c821-425a-8028-05425b81b79a` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/5ff5436c-6185-431d-82c8-8313b03f6c7b` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/086c85b6-703d-4945-9584-5dc64280d7dc` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/303f4b69-4913-4173-879b-d23107b85c90` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/798b6908-7a11-4b08-a8d3-7c740879e623` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/8853a2fa-114e-451b-a536-98b4cbeb1bbf` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/695752b2-0d4a-4468-8be5-5b4720149817` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/bbdcc4e4-a18b-4988-8d24-30373cfbc108` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/bcfde600-2768-4a8e-98b8-bf98a769f05f` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/bebd02bd-ff16-424e-a89e-e46519ef2446` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/c76fae8a-af89-4de1-8ec6-ebfb98451e3a` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/da19f40b-68a6-4187-8dda-bf9454f5b99c` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/ebbd840e-942a-459d-a146-8e37874c36e4` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/f5f516af-8e64-467d-a083-af562354e03d` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/f9bc116b-7914-4334-a757-db810177a526` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `torre-agua`: Arkin la describe junto a Gobierno. Ningún dato abierto muestra su lugar; no se dibuja.
- `pesados`: Una de las dos naves de cubierta blanca lleva el rótulo Pesados 1 en Google Maps; falta confirmar el uso de la otra.
- `aulas-ligeros`: Seis barras tienen rótulo en Google Maps; faltan por identificar la larga al oriente del canal y la del extremo nororiente.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
