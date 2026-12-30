# ENMyH · mapa móvil

La app muestra ENMyH en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de Overture Maps 2026-12-16.0 (S3 público de la Overture Maps Foundation), que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0) · https://docs.overturemaps.org/attribution/. [Extracto](osm.json).
- **Identificación.** El plano oficial da una clave a cada edificio. OSM nombra Gobierno, Posgrado, Biblioteca, Gimnasio, Laboratorios y Aulas, Farmacia y las aulas provisionales, en la misma disposición. El plano separa en la huella de Gobierno el cuerpo 04 (Gobierno) y el 70 (laboratorios), y llama «60, edificio de aulas» al que la escuela y OSM llaman hoy Posgrado.
- **Imagen aérea.** Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se estiman 158 árboles, las manchas de pasto y pavimento y el tono de 18 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ENMyH: Edificio A con bandas y torres redondas, Biblioteca, Gimnasio, módulos blancos y entrada. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5126283, -99.1379275. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 5 accesos con reja abierta, 3 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1120 × 1680 px, 4 px/m). |
| `ENMyH_IPN.glb` y `ENMyH_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -140 a 140 m y z de -210 a 210 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `almacen` | 07 · Almacén (aproximado) | Plano oficial | 1 | Estimado. Recorrido 6 m para no encimarse con la huella de Laboratorios. |
| `aulas-22-23` | Aulas 22-23 (provisionales) | [way/364045197](https://www.openstreetmap.org/way/364045197) | 1 | building:levels=1 en OSM |
| `aulas-24-25` | Aulas 24-25 (provisionales) | [way/364045654](https://www.openstreetmap.org/way/364045654) | 1 | building:levels=1 en OSM |
| `aulas-26-27` | Aulas 26-27 (provisionales) | [way/364046319](https://www.openstreetmap.org/way/364046319) | 1 | building:levels=1 en OSM |
| `aulas-28-29` | Aulas 28-29 (provisionales) | [way/364046863](https://www.openstreetmap.org/way/364046863) | 1 | building:levels=1 en OSM |
| `aulas-30` | Aula 30 (provisionales) | [way/363652001](https://www.openstreetmap.org/way/363652001) | 1 | building:levels=1 en OSM |
| `aulas-31` | Aula 31 (provisionales) | [way/363651945](https://www.openstreetmap.org/way/363651945) | 1 | building:levels=1 en OSM |
| `aulas-32` | Aula 32 (provisionales) | [way/363651916](https://www.openstreetmap.org/way/363651916) | 1 | building:levels=1 en OSM |
| `biblioteca` | 11 · Biblioteca | [way/363528787](https://www.openstreetmap.org/way/363528787) | 1 | building:levels=1 en OSM |
| `bioterio` | H · Bioterio (aproximado) | `overture/81e49266-e222-412c-87dc-e2255c93f044` | 1 | Estimado |
| `bombas` | 48 · Área de servicios, bombas (aproximado) | Plano oficial | 1 | Estimado. Recorrida 3.6 m para librar el gimnasio y un árbol de OSM. |
| `cafeteria` | I · Cafetería (aproximado) | `overture/1f107312-3b42-4bc4-a346-ab84c565c1c6` | 1 | Estimado |
| `caseta-1` | 36-1 · Caseta de vigilancia 1 (aproximado) | `overture/661566ec-d07a-46e9-93ae-7dc607a74dd6` | 1 | Estimado |
| `caseta-2` | 36-2 · Caseta de vigilancia 2 (aproximado) | Plano oficial | 1 | Estimado |
| `edificio-a` | A · Edificio de Aulas y Laboratorios | [way/363530719](https://www.openstreetmap.org/way/363530719) | 3 | building:levels=3 en OSM |
| `farmacia` | J · Farmacia Homeopática | [way/363528061](https://www.openstreetmap.org/way/363528061) | 1 | building:levels=1 en OSM |
| `gimnasio` | 17 · Gimnasio, Sala Deportiva Dr. Joaquín Segura y Pesado | [way/363529018](https://www.openstreetmap.org/way/363529018) | 2 | building:levels=2 en OSM; la foto muestra una nave de doble altura |
| `gobierno` | 04 · Edificio de Gobierno (aproximado) | [way/363527533](https://www.openstreetmap.org/way/363527533) | 2 | Foto oficial: cuerpo bajo de dos niveles junto al acceso. El corte entre 04 y 70 se deduce del plano y de la foto; OSM traza una sola huella. |
| `laboratorios` | 70 · Edificio de laboratorios (Gobierno) (aproximado) | [way/363527533](https://www.openstreetmap.org/way/363527533) | 4 | Página Instalaciones: planta baja y pisos 1 a 3; building:levels=4 en OSM |
| `mantenimiento` | D · Área de mantenimiento (aproximado) | Plano oficial; colocada al sur de las aulas 30 a 32, como en el plano | 1 | Estimado |
| `policia-1` | Policía Bancaria, cuerpo 1 | [way/421189771](https://www.openstreetmap.org/way/421189771) | 1 | Estimado; construcción de menos de 150 m² |
| `policia-2` | Policía Bancaria, cuerpo 2 | [way/421189770](https://www.openstreetmap.org/way/421189770) | 1 | Estimado; construcción de menos de 150 m² |
| `policia-3` | Policía Bancaria, cuerpo 3 | [way/421189769](https://www.openstreetmap.org/way/421189769) | 1 | Estimado; construcción de menos de 150 m² |
| `posgrado` | 60 · Edificio de Posgrado y clínicas | [way/363528253](https://www.openstreetmap.org/way/363528253) | 4 | Página Instalaciones: planta baja y pisos 1 a 3; building:levels=4 en OSM |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `busto-hahnemann`: OSM ubica tres bancas y el busto de Samuel Hahnemann dentro de la huella de Posgrado: falta saber si es vestíbulo o patio; no se dibujan.
- `gimnasio-pesas`: Clave F-2, gimnasio de pesas: el plano la rotula junto a la biblioteca sin dibujar su contorno.
- `bodegas`: Clave 13, bodegas: contorno ilegible junto a la farmacia.
- `cancha-basquet`: El plano dibuja basquetbol donde OSM marca tenis; se conserva OSM.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
