# ESIME Culhuacán · mapa móvil

La app muestra ESIME Culhuacán en las vistas Mapa, 2D y 3D. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Sólo la Biblioteca coincide por nombre entre OSM y el croquis. OSM llama «Edificio 1», «Edificio 2» y «Edificio 3» a tres barras paralelas e iguales que no encajan con Gobierno, Posgrado e Informática del croquis; se conservan como construcciones sin identificar con su nombre de OSM.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. De ahí salen 516 árboles, las manchas de pasto y pavimento y el tono de 16 azoteas. Son estimaciones; la imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.3305617, -99.1117263. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1520 × 2080 px, 4 px/m). |
| `ESIME_Culhuacan_IPN.glb` y `ESIME_Culhuacan_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -190 a 190 m y z de -260 a 260 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `edificio-10` | 10 · Edificio de Biblioteca | [way/174786401](https://www.openstreetmap.org/way/174786401) | 2 | Estimado; ni OSM ni el croquis dan niveles. |

## Construcciones sin identificar

La maqueta dibuja 15 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [way/80893856](https://www.openstreetmap.org/way/80893856) | XHUPC-FM (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/174786397](https://www.openstreetmap.org/way/174786397) | Edificio 3 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/174786398](https://www.openstreetmap.org/way/174786398) | Edificio 2 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/174786399](https://www.openstreetmap.org/way/174786399) | Edificio 1 (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/174786400](https://www.openstreetmap.org/way/174786400) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/174786402](https://www.openstreetmap.org/way/174786402) | Centro de (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/174786403](https://www.openstreetmap.org/way/174786403) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/174786404](https://www.openstreetmap.org/way/174786404) | Laboratorios ligeros (nombre en OSM) | 4 (building:levels=4 en OSM) |
| [way/174786405](https://www.openstreetmap.org/way/174786405) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/174786406](https://www.openstreetmap.org/way/174786406) | Construcción sin identificar | 1 (building:levels=1 en OSM) |
| [way/526167596](https://www.openstreetmap.org/way/526167596) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/526601617](https://www.openstreetmap.org/way/526601617) | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| [way/527530188](https://www.openstreetmap.org/way/527530188) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/527530189](https://www.openstreetmap.org/way/527530189) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/627699231](https://www.openstreetmap.org/way/627699231) | Laboratorios pesados (nombre en OSM) | 1 (building:levels=1 en OSM) |

## Pendientes de campo

- `edificio-01`: Sin correspondencia segura en OSM.
- `edificio-02`: Sin correspondencia segura en OSM.
- `edificio-03`: Sin correspondencia segura en OSM.
- `edificio-04`: Sin correspondencia segura en OSM.
- `edificio-05`: Sin correspondencia segura en OSM.
- `edificio-06`: Sin correspondencia segura en OSM.
- `edificio-07`: Sin correspondencia segura en OSM.
- `edificio-08`: Sin correspondencia segura en OSM.
- `edificio-09`: Sin correspondencia segura en OSM.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
