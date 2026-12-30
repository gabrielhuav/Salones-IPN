# EST · mapa móvil

La app muestra EST en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de Overture Maps 2026-12-16.0 (S3 público de la Overture Maps Foundation), que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0) · https://docs.overturemaps.org/attribution/. [Extracto](osm.json).
- **Identificación.** El plano oficial 2024 numera 15 lugares. Sus edificios 1, 2, 3 y 6 y el campo 12 coinciden en forma y posición con huellas de OSM; el 4 coincide con huellas de Google y Microsoft. Los lugares 5, 7, 11, 13, 14 y 15 sólo están en el plano y se colocan por su ajuste a las huellas.
- **Imagen aérea.** Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se estiman 176 árboles, las manchas de pasto y pavimento y el tono de 13 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la EST: Edificio A con sus dos patios, frente de Gobierno, plaza, canchas y paso de la entrada. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.5145476, -99.140873. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 3 accesos con reja abierta, 3 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1200 × 1560 px, 4 px/m). |
| `EST_IPN.glb` y `EST_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -150 a 150 m y z de -195 a 195 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `almacen` | 5 · Almacén y mantenimiento (aproximado) | Plano oficial 2024 | 1 | Estimado |
| `bicentenario` | 4 · Salones Bicentenario (aproximado) | `overture/f72805ea-dc7a-491f-8b9f-fd050b46464b` | 1 | Estimado. La huella detectada rebasa el lindero de OSM; se recortó a la barda. |
| `bicentenario-oriente` | 4 · Salones Bicentenario, ala oriente (aproximado) | `overture/d7d5d98a-3f6c-4d28-83d7-c49c37f1f036` | 1 | Estimado |
| `bicentenario-poniente` | 4 · Salones Bicentenario, ala poniente (aproximado) | Google Open Buildings v3 (confianza 0.86) | 1 | Estimado |
| `cafeteria` | 7 · Cafetería (aproximado) | Plano oficial 2024 | 1 | Estimado |
| `deportes` | 6 · Coordinación de Actividades Deportivas | [way/421576247](https://www.openstreetmap.org/way/421576247) | 1 | Estimado; el plano sólo da una planta |
| `edificio-a` | 2 · Edificio de Aulas y Laboratorios A | [way/419133760](https://www.openstreetmap.org/way/419133760) | 4 | Plano oficial 2024: planta baja y pisos 1 a 3; building:levels=4 en OSM |
| `edificio-b` | 3 · Edificio de Aulas y Laboratorios B | [way/1079343737](https://www.openstreetmap.org/way/1079343737) | 4 | Página Instalaciones: planta baja, primer, segundo y tercer piso |
| `gobierno` | 1 · Edificio de Gobierno y Cultura | [way/421576246](https://www.openstreetmap.org/way/421576246) | 2 | Plano oficial 2024: planta baja y primer piso. Foto oficial: primer piso guinda sobre planta baja con columnas. El patio interior viene del plano. |
| `subestacion-1` | 13 · Subestación eléctrica 1 (aproximado) | Plano oficial 2024 | 1 | Estimado |
| `subestacion-2` | 14 · Subestación eléctrica 2 (aproximado) | Plano oficial 2024 | 1 | Estimado. Recorrida 6 m para no encimarse con la huella del Edificio B. |

## Construcciones sin identificar

La maqueta dibuja 4 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/535c703e-fd1f-43f0-ac72-d31757965137` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/a143d572-6cbd-4f7b-9b3b-bbbd0eb56907` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/ef05cc29-3252-4ace-951e-65ab227294d1` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/fefdf21a-2395-43be-93d5-646fce0f8132` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- `construcciones-sur`: Tres construcciones pequeñas junto a los Salones Bicentenario aparecen en el plano sin número: falta su uso.
- `fachadas-a-b`: No hay foto de la fachada del Edificio B; su color se supone como el de los demás.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
