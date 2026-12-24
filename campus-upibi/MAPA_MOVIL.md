# UPIBI · mapa móvil

La app muestra UPIBI en las vistas Mapa, 2D y 3D. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** La lámina oficial «Mapa de ubicación» de UPIBI permite reconocer los seis edificios en las huellas de OSM, y detalle.mjs les pone ese nombre. Los IDs del croquis siguen sin asignar porque cambiaría los IDs de la maqueta: queda pendiente del visto bueno del autor. CIIEMAD conserva su nombre de OSM.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. De ahí salen 372 árboles, las manchas de pasto y pavimento y el tono de 12 azoteas. Son estimaciones; la imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5144124, -99.1281792. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1380 × 1890 px, 3 px/m). |
| `UPIBI_IPN.glb` y `UPIBI_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -230 a 230 m y z de -315 a 315 m respecto del origen.

## Construcciones identificadas

Ninguna. Ver la sección siguiente.

## Construcciones sin identificar

La maqueta dibuja 12 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM o el de la fuente que cita entre paréntesis.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [way/419133106](https://www.openstreetmap.org/way/419133106) | CIIEMAD (nombre en OSM) | 3 (building:levels=3 en OSM) |
| [way/424229298](https://www.openstreetmap.org/way/424229298) | Edificio 1 · Gobierno y biblioteca (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229299](https://www.openstreetmap.org/way/424229299) | Edificio 4 · Planta Piloto (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229300](https://www.openstreetmap.org/way/424229300) | Edificio 6 · Talleres y CAE (lámina oficial de UPIBI) | 2 (Estimado; sin dato de niveles) |
| [way/424229301](https://www.openstreetmap.org/way/424229301) | Edificio 5 · Aulas provisionales 27 a 32 (lámina oficial de UPIBI) | 1 (Un nivel en la lámina oficial de UPIBI (aulas provisionales)) |
| [way/424229302](https://www.openstreetmap.org/way/424229302) | Edificio 2 · Laboratorios, ala poniente (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229303](https://www.openstreetmap.org/way/424229303) | Edificio 2 · Laboratorios, núcleo (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229304](https://www.openstreetmap.org/way/424229304) | Edificio 2 · Laboratorios, cuerpo central (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229305](https://www.openstreetmap.org/way/424229305) | Edificio 2 · Laboratorios, enlace (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229306](https://www.openstreetmap.org/way/424229306) | Edificio 2 · Laboratorios, claustro oriente (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229314](https://www.openstreetmap.org/way/424229314) | Edificio 3 · Aulas 1 a 26, ala poniente y patio (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |
| [way/424229315](https://www.openstreetmap.org/way/424229315) | Edificio 3 · Aulas 1 a 26, claustro oriente (lámina oficial de UPIBI) | 2 (Dos niveles en los planos por planta que publica UPIBI) |

## Pendientes de campo

- `edificio-01`: Coincide con way/424229298 según la lámina oficial de UPIBI; falta autorizar la asignación del ID.
- `edificio-02`: Coincide con way/424229302 a 424229306 según la lámina oficial de UPIBI; falta autorizar la asignación del ID. El croquis lo dibuja octagonal y la lámina lo muestra alargado.
- `edificio-03`: Coincide con way/424229314 y 424229315 según la lámina oficial de UPIBI; falta autorizar la asignación del ID.
- `edificio-04`: Coincide con way/424229299 según la lámina oficial de UPIBI; falta autorizar la asignación del ID.
- `edificio-05`: Coincide con way/424229301 según la lámina oficial de UPIBI; falta autorizar la asignación del ID.
- `edificio-06`: Coincide con way/424229300 según la lámina oficial de UPIBI; falta autorizar la asignación del ID.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
