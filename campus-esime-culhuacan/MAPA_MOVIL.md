# ESIME Culhuacán · mapa móvil

La app muestra ESIME Culhuacán en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Dos láminas oficiales de la página Instalaciones de ESIME Culhuacán (consultadas el 23 de diciembre de 2026). El croquis numerado sólo coincide por nombre con OSM en la Biblioteca: sus edificios 1 a 9 siguen sin correspondencia segura. El mapa general (mapageneral.jpg) usa otros códigos y sí permite nombrar varias huellas por su posición; esas entradas llevan «fueraDelCroquis» y conservan su ID de OSM. OSM llama «Edificio 1», «Edificio 2» y «Edificio 3» a las tres barras de aulas.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 502 árboles, las manchas de pasto y pavimento y el tono de 15 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ESIME Culhuacán: letras metálicas de la plaza cívica. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.3305617, -99.1117263. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 7 accesos con reja abierta, 5 casetas y 10 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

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
| `osm-way-80893856` | Edificio de Gobierno | [way/80893856](https://www.openstreetmap.org/way/80893856) | 4 | Estimado en cuatro niveles por la sombra en la imagen aérea del 24 de febrero de 2025 y la fotografía de Commons de 2016; por confirmar. Incluye edificio-01. Código 04 del mapa general. OSM lo llama XHUPC-FM. |
| `osm-way-174786397` | Edificio 3 · Aulas IM | [way/174786397](https://www.openstreetmap.org/way/174786397) | 4 | Cuatro niveles por la fotografía oficial de Instalaciones (misma barra) y por la sombra en la imagen aérea del 24 de febrero de 2025. Código 62 del mapa general. |
| `osm-way-174786398` | Edificio 2 · Aulas IC | [way/174786398](https://www.openstreetmap.org/way/174786398) | 4 | Cuatro niveles por la fotografía oficial de Instalaciones (misma barra) y por la sombra en la imagen aérea del 24 de febrero de 2025. Código 61 del mapa general. |
| `osm-way-174786399` | Edificio 1 · Aulas ICE | [way/174786399](https://www.openstreetmap.org/way/174786399) | 4 | Cuatro niveles en la fotografía oficial de Instalaciones y por la sombra en la imagen aérea del 24 de febrero de 2025. Código 60 del mapa general. |
| `osm-way-174786400` | Gimnasio | [way/174786400](https://www.openstreetmap.org/way/174786400) | 2 | Una nave alta; dos entrepisos estimados. Código 17 del mapa general. |
| `osm-way-174786403` | Vestidores de la alberca | [way/174786403](https://www.openstreetmap.org/way/174786403) | 1 | Un nivel por la sombra en la imagen aérea del 24 de febrero de 2025. Código 27 del mapa general. |
| `osm-way-174786404` | Laboratorios ligeros | [way/174786404](https://www.openstreetmap.org/way/174786404) | 4 | building:levels=4 en OSM. Código 70 del mapa general; nombre de OSM. |
| `osm-way-174786405` | Recursos materiales | [way/174786405](https://www.openstreetmap.org/way/174786405) | 1 | Un nivel por la sombra en la imagen aérea del 24 de febrero de 2025. Código 50 del mapa general. |
| `osm-way-174786406` | Cafetería (según OSM) | [way/174786406](https://www.openstreetmap.org/way/174786406) | 1 | building:levels=1 en OSM. OSM la marca como amenity=cafe. En el mapa general el código 14, Cafetería, cae más al norte: falta confirmarlo. |
| `osm-way-627699231` | Laboratorios pesados | [way/627699231](https://www.openstreetmap.org/way/627699231) | 1 | building:levels=1 en OSM. Código 70 del mapa general; nombre de OSM. |

## Construcciones sin identificar

La maqueta dibuja 4 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/174786402](https://www.openstreetmap.org/way/174786402) | Centro de (nombre en OSM) | 2 (Estimado; sin dato de niveles) |
| [way/526167596](https://www.openstreetmap.org/way/526167596) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/527530188](https://www.openstreetmap.org/way/527530188) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| [way/527530189](https://www.openstreetmap.org/way/527530189) | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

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
