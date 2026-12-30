# ESM · mapa móvil

La app muestra ESM en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Mapa y croquis oficiales de la ESM (esm.ipn.mx, Conócenos, Instalaciones), ajustados a las huellas de OpenStreetMap. Los números son los del plano.
- **Vegetación y suelo.** Las 367 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 22 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESM. La planta sale de OpenStreetMap, Overture y el plano oficial; el muro inclinado, la cubierta del auditorio y las azoteas siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.4514786, -99.1676553. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 2 accesos con reja abierta, 1 casetas y 3 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1000 × 960 px, 4 px/m). |
| `ESM_IPN.glb` y `ESM_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -125 a 125 m y z de -120 a 120 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `004` | Edificio de Gobierno | [way/639559107](https://www.openstreetmap.org/way/639559107) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `008` | Auditorio Principal Dr. Mariano Vázquez Rodríguez | [way/639559115](https://www.openstreetmap.org/way/639559115) | 2 | El directorio cita planta de acceso y primer piso. Huella de OpenStreetMap (ODbL 1.0). |
| `009` | Bioterio | [way/639559111](https://www.openstreetmap.org/way/639559111) | 1 | Un nivel alto en el mapa 2026; por confirmar. Incluye 009-anexos. Huella de OpenStreetMap (ODbL 1.0). OSM traza en una sola huella el Bioterio y sus cuerpos contiguos. |
| `011` | Biblioteca | [way/371516744](https://www.openstreetmap.org/way/371516744) | 2 | Planta baja y primer piso. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `014` | Cafetería | `plano/014` | 2 | Altura dibujada en el mapa 2026; por confirmar. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `020` | Mantenimiento y Servicio | `overture/3817bede-bac5-4325-baca-f0252a664bc6` | 1 | Un nivel en el mapa 2026. Huella de Google Open Buildings vía Overture Maps (ODbL 1.0). |
| `022` | Cirugía | [way/639559110](https://www.openstreetmap.org/way/639559110) | 1 | Un nivel en el mapa 2026. Huella de OpenStreetMap (ODbL 1.0). |
| `025` | Talleres | `plano/025` | 1 | Un nivel en el mapa 2026. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. OSM sólo traza la mitad oriente (way/1189226504). |
| `046` | Servicios Generales | [way/639559109](https://www.openstreetmap.org/way/639559109) | 2 | Planta baja y primer piso. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `048` | Subestación Eléctrica | `plano/048` | 1 | Un nivel en el mapa 2026. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `060` | Anexo Aulas (Anexo II) | [way/639559116](https://www.openstreetmap.org/way/639559116) | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `061-1` | Aulas prefabricadas 61, módulo 1 | `plano/061-1` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-2` | Aulas prefabricadas 61, módulo 2 | `plano/061-2` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-3` | Aulas prefabricadas 61, módulo 3 | `plano/061-3` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-4` | Aulas prefabricadas 61, módulo 4 | `plano/061-4` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-5` | Aulas prefabricadas 61, módulo 5 | `plano/061-5` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-6` | Aulas prefabricadas 61, módulo 6 | `plano/061-6` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `061-7` | Aulas prefabricadas 61, módulo 7 | `plano/061-7` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta seis de estos módulos. |
| `062` | Aulas prefabricadas 62 | [way/1189226503](https://www.openstreetmap.org/way/1189226503) | 1 | Un nivel en el mapa 2026. Huella de OpenStreetMap (ODbL 1.0). |
| `070` | Edificio de Laboratorios | [way/639559106](https://www.openstreetmap.org/way/639559106) [way/639559114](https://www.openstreetmap.org/way/639559114) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `071` | Edificio de Posgrado | [way/639559108](https://www.openstreetmap.org/way/639559108) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESM. Huella de OpenStreetMap (ODbL 1.0). |
| `072-1` | Aulas prefabricadas nuevas 72, módulo 1 | `plano/072-1` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-2` | Aulas prefabricadas nuevas 72, módulo 2 | `plano/072-2` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-3` | Aulas prefabricadas nuevas 72, módulo 3 | `plano/072-3` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-4` | Aulas prefabricadas nuevas 72, módulo 4 | `plano/072-4` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-5` | Aulas prefabricadas nuevas 72, módulo 5 | `plano/072-5` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-6` | Aulas prefabricadas nuevas 72, módulo 6 | `plano/072-6` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-7` | Aulas prefabricadas nuevas 72, módulo 7 | `plano/072-7` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-8` | Aulas prefabricadas nuevas 72, módulo 8 | `plano/072-8` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `072-9` | Aulas prefabricadas nuevas 72, módulo 9 | `plano/072-9` | 1 | Sólo planta baja. Directorio de instalaciones de la ESM. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta el conjunto. |
| `073` | Laboratorios 73 | [way/1189226505](https://www.openstreetmap.org/way/1189226505) | 1 | Un nivel en el mapa 2026. Huella de OpenStreetMap (ODbL 1.0). |
| `caseta-entrada` | Caseta de la entrada principal | `plano/caseta-entrada` | 1 | Estimado por su tamaño. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| `cuarto-basura` | Cuarto de Recolección de Basura | `overture/d6a27902-7a64-4bfb-8354-217d11984f77` | 1 | Un nivel en el mapa 2026. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |

## Construcciones sin identificar

La maqueta dibuja 9 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/0aaeb799-f2d2-4164-80d0-2ac8462e6550` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/0bb647ba-8b8a-442c-9bd6-a2f3da87154f` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/5ce8c2bb-8f9e-4fd9-a5b6-fbf43e69cc4f` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/7646d40d-70f0-432c-b1c5-a10c70ec4b63` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/7897b491-613c-4a9a-adb3-1125beedfd53` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/ae135603-1eda-45a2-bf97-93f0b34d8302` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/e8c3e49a-f544-45c7-9c26-abd9d1190bea` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/e46cc522-db0f-4259-8a20-3440960911a0` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/f8b6780d-a26e-47cb-ae45-f8c64fad8907` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `cuerpo-maestros`: OSM ya incluye en la huella del Bioterio un cuerpo saliente en ese lugar; no se dibuja aparte.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
