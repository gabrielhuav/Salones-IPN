# UPIEM · mapa móvil

La app muestra UPIEM en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04) y la planta de conjunto oficial de la UPIEM (RFI 09-17519-8); completado con Overture Maps 2026-12-16.0 (OpenStreetMap). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Lectura de la planta oficial](plano-conjunto.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Planta de conjunto oficial de la UPIEM (RFI 09-17519-8): números, usos y huellas. OSM no traza ninguna de estas construcciones en el respaldo.
- **Vegetación y suelo.** Las 13 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 14 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la UPIEM por 50 zonas. Planta, números y usos de la planta de conjunto oficial; las fachadas son ilustrativas porque no se encontró ninguna foto de la escuela. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.498102, -99.1429442. La planta oficial no trae coordenadas: se colocó respecto a los caminos de OSM y se comprobó contra huellas de Microsoft y Google, que coinciden sin mover nada. Queda una incertidumbre de unos 2 m en la posición y unos 0.2 m en las medidas. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 11 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 9 accesos con reja abierta, 4 casetas y 12 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Transporte.** Trolebús Línea 8. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).
- **Predio.** Lindero de la planta de conjunto oficial de la UPIEM (6 526.56 m²), colocado respecto a los caminos de OSM y comprobado contra huellas de Microsoft y Google; unos 2 m de incertidumbre.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (480 × 600 px, 4 px/m). |
| `UPIEM_IPN.glb` y `UPIEM_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -60 a 60 m y z de -75 a 75 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `edificio-04` | Edificio 04 · Gobierno | `plano/edificio-04` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-14` | Edificio 14 · Cafetería | `plano/edificio-14` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-36` | Edificio 36 · Caseta de vigilancia | `plano/edificio-36` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-48` | Edificio 48 · Cuarto de bombas | `plano/edificio-48` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-49` | Edificio 49 · Cuarto de control eléctrico | `plano/edificio-49` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-50` | Edificio 50 · Gobierno | `plano/edificio-50` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-60` | Edificio 60 · Aulas | `plano/edificio-60` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-61` | Edificio 61 · Aulas | `plano/edificio-61` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-62` | Edificio 62 · Aulas | `plano/edificio-62` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-63` | Edificio 63 · Aulas | `plano/edificio-63` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-64` | Edificio 64 · Aulas | `plano/edificio-64` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-65` | Edificio 65 · Aulas | `plano/edificio-65` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-66` | Edificio 66 · Aulas | `plano/edificio-66` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-67` | Edificio 67 · Aulas | `plano/edificio-67` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-68` | Edificio 68 · Aulas | `plano/edificio-68` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-70` | Edificio 70 · Laboratorio | `plano/edificio-70` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `edificio-71` | Edificio 71 · Laboratorio | `plano/edificio-71` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. |
| `sanitarios-oriente` | Sanitarios junto al edificio 60 | `plano/sanitarios-oriente` | 1 | La planta de conjunto no da niveles; se supone uno. El diagnóstico ambiental de la UPIEM habla de cubiertas de lámina de aluminio. La planta lo dibuja sin número. |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `cisterna-46`: Es subterránea: se dibuja sólo su superficie.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
