# UPIBI · mapa móvil

La app muestra UPIBI en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** El [directorio de UPIBI](https://www.upibi.ipn.mx/conocenos/instalaciones.html) y su [plano de ubicación](https://upibi.ipn.mx/assets/files/upibi/assets/uploads/mapaubicacion_600x600_transformed_1.jpeg) permiten identificar seis edificios en once huellas de OSM. Laboratorios ocupa cinco cuerpos y Aulas, dos. Cada cuerpo conserva su ID de OSM y recibe el ID del croquis en `incluye`. El visor muestra un número por edificio. El CIIEMAD conserva su nombre de OSM y queda fuera de la numeración de UPIBI.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 372 árboles, las manchas de pasto y pavimento y el tono de 12 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la UPIBI: entrada de Acueducto con muros blancos, paso amarillo e hilera de cipreses. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5144124, -99.1281792. El plano y el GLB comparten el mismo encuadre. La [revisión por zonas](REVISION_50_ZONAS_DETALLE_2026-12-24.md) contrasta las formas con la imagen aérea. Falta medir la exactitud absoluta en campo.
- **Puertas.** 4 accesos con reja abierta, 4 casetas y 6 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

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

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `edificio-01` | Edificio 1 · Gobierno y biblioteca (lámina oficial de UPIBI) | [way/424229298](https://www.openstreetmap.org/way/424229298) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229298. |
| `edificio-04` | Edificio 4 · Planta Piloto (lámina oficial de UPIBI) | [way/424229299](https://www.openstreetmap.org/way/424229299) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229299. |
| `edificio-06` | Edificio 6 · Talleres y CAE (lámina oficial de UPIBI) | [way/424229300](https://www.openstreetmap.org/way/424229300) | 2 | Estimado; sin dato de niveles. ID de la maqueta: osm-way-424229300. |
| `edificio-05` | Edificio 5 · Aulas provisionales 27 a 32 (lámina oficial de UPIBI) | [way/424229301](https://www.openstreetmap.org/way/424229301) | 1 | Un nivel en la lámina oficial de UPIBI (aulas provisionales). ID de la maqueta: osm-way-424229301. |
| `edificio-02` | Edificio 2 · Laboratorios de Ciencia Básica, ala poniente (lámina oficial de UPIBI) | [way/424229302](https://www.openstreetmap.org/way/424229302) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229302. |
| `edificio-02` | Edificio 2 · Laboratorios de Ciencia Básica, núcleo (lámina oficial de UPIBI) | [way/424229303](https://www.openstreetmap.org/way/424229303) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229303. |
| `edificio-02` | Edificio 2 · Laboratorios de Ciencia Básica, cuerpo central (lámina oficial de UPIBI) | [way/424229304](https://www.openstreetmap.org/way/424229304) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229304. |
| `edificio-02` | Edificio 2 · Laboratorios de Ciencia Básica, enlace (lámina oficial de UPIBI) | [way/424229305](https://www.openstreetmap.org/way/424229305) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229305. |
| `edificio-02` | Edificio 2 · Laboratorios de Ciencia Básica, claustro oriente (lámina oficial de UPIBI) | [way/424229306](https://www.openstreetmap.org/way/424229306) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229306. |
| `edificio-03` | Edificio 3 · Aulas 1 a 26, ala poniente y patio (lámina oficial de UPIBI) | [way/424229314](https://www.openstreetmap.org/way/424229314) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229314. |
| `edificio-03` | Edificio 3 · Aulas 1 a 26, claustro oriente (lámina oficial de UPIBI) | [way/424229315](https://www.openstreetmap.org/way/424229315) | 2 | Dos niveles en los planos por planta que publica UPIBI. ID de la maqueta: osm-way-424229315. |

## Construcciones sin identificar

El CIIEMAD aparece en el predio con su nombre de OSM. No tiene número en el plano de UPIBI.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/419133106](https://www.openstreetmap.org/way/419133106) | CIIEMAD (nombre en OSM) | 3 (building:levels=3 en OSM) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
