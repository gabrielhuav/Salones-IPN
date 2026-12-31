# ESFM · mapa móvil

La app muestra ESFM en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04); completado con Overture Maps 2026-12-16.0 (OpenStreetMap, Google Open Buildings y Microsoft ML Buildings). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Domicilio oficial de la ESFM y convocatoria oficial de su módulo de cafetería, que lo sitúa en la planta baja del Edificio 9; nombres de OpenStreetMap para la biblioteca, los laboratorios y la cafetería. Todas las huellas son de OSM.
- **Vegetación y suelo.** Las 343 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 4 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESFM por 50 zonas. Planta de OpenStreetMap; el edificio 9 se dibuja con fotos y por analogía con los edificios gemelos de ESIME Zacatenco; cada grupo dice si es observado, por analogía o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.502604, -99.1338745. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 9 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 4 accesos con reja abierta, 4 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Transporte.** Trolebús Línea 8. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).
- **Predio.** ESFM no tiene contorno propio en OSM. El polígono de trabajo va del andador entre los edificios 8 y 9 a la avenida Juan de Dios Bátiz, sin la biblioteca de la ESIQIE.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1480 × 840 px, 4 px/m). |
| `ESFM_IPN.glb` y `ESFM_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -185 a 185 m y z de -105 a 105 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `biblioteca` | Biblioteca ESFM | [way/293805766](https://www.openstreetmap.org/way/293805766) | 2 | Estimado; sin dato de niveles. Nombre en OSM. |
| `cafeteria-9` | Cafetería 9 | [way/293884334](https://www.openstreetmap.org/way/293884334) | 1 | Volumen bajo estimado. Nombre en OSM. |
| `edificio-9` | Edificio 9 | [way/293804733](https://www.openstreetmap.org/way/293804733) | 4 | Analogía con los edificios 2 a 5 de ESIME Zacatenco, de la misma planta: planta baja y tres pisos. OSM no da niveles. OSM traza la huella sin nombre. |
| `laboratorios` | Laboratorios ESFM | [way/293807084](https://www.openstreetmap.org/way/293807084) | 2 | Estimado; sin dato de niveles. Nombre en OSM. Google Maps rotula cerca «Física Avanzada»; no se usó porque no aparece en una fuente oficial. |

## Construcciones sin identificar

La maqueta dibuja 1 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/628329a9` | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |

## Pendientes de campo

- `niveles-9`: Confirmar en campo que el edificio 9 tiene planta baja y tres pisos.
- `uso-laboratorios`: El sitio de la ESFM no abrió en esta sesión: falta la lista oficial de laboratorios.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
