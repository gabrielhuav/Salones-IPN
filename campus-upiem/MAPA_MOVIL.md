# UPIEM · mapa móvil

Los archivos cumplen el contrato de la app para las vistas Mapa, 2D y 3D, pero UPIEM todavía no está integrado en la app Android ni en el sitio web. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04) y la planta de conjunto oficial de la UPIEM (RFI 09-17519-8); completado con Overture Maps 2026-12-16.0 (OpenStreetMap). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Lectura de la planta oficial](plano-conjunto.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Planta de conjunto oficial de la UPIEM (RFI 09-17519-8): números, usos y huellas. OSM no traza ninguna de estas construcciones en el respaldo.
- **Arbolado.** Las 13 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Marcan masas arboladas reales; cada tronco es una estimación. No se muestreó Esri World Imagery: los tonos de azotea son aproximados. La maqueta dibuja 8. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la UPIEM por 50 zonas. Planta, números y usos de la planta de conjunto oficial; las fachadas son ilustrativas porque no se encontró ninguna foto de la escuela. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.498102, -99.1429442. La planta oficial no trae coordenadas: se colocó respecto a los caminos de OSM y se comprobó contra huellas de Microsoft y Google, que coinciden sin mover nada. Queda una incertidumbre de unos 2 m en la posición y unos 0.2 m en las medidas. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.
- **Predio.** Lindero de la planta de conjunto oficial de la UPIEM (6 526.56 m²), colocado respecto a los caminos de OSM y comprobado contra huellas de Microsoft y Google; unos 2 m de incertidumbre.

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
