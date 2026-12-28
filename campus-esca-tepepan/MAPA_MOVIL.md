# ESCA Tepepan · mapa móvil

La app muestra ESCA Tepepan en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-24. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Croquis oficial de la escuela (https://www.escatep.ipn.mx/conocenos/instalaciones.html) y croquis por niveles de su Sección de Posgrado (https://www.sepi.escatep.ipn.mx/conocenos/instalaciones.html), consultados el 24 de diciembre de 2026. Cada huella de OSM se identificó por su forma y su lugar en el conjunto; las seis construcciones con nombre y los tres andadores del croquis tienen una huella clara. No se tomó geometría de los croquis.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-24. Se estiman 347 árboles, las manchas de pasto y pavimento y el tono de 6 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.2842271, -99.1488641. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 3 accesos con reja abierta, 3 casetas y 5 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1920 × 1080 px, 4 px/m). |
| `ESCA_Tepepan_IPN.glb` y `ESCA_Tepepan_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -240 a 240 m y z de -135 a 135 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `andador-a-b` | Andador techado de A a B | [way/453544634](https://www.openstreetmap.org/way/453544634) | 1 | Cubierta ligera. En la imagen aérea el techo queda unos 3 m al sur de la huella de OSM. |
| `andador-gobierno-a` | Andador techado de Gobierno al Edificio A | [way/453544633](https://www.openstreetmap.org/way/453544633) | 1 | Cubierta ligera. |
| `andador-periferico` | Andador techado a Periférico | [way/453544635](https://www.openstreetmap.org/way/453544635) | 1 | Cubierta ligera. |
| `cafeteria` | Cafetería | [way/452332426](https://www.openstreetmap.org/way/452332426) | 2 | IPN: el croquis ubica la Sala de Maestros en la planta alta de la cafetería. La huella de OSM sigue el borde del cascarón, no el del cuerpo cerrado. |
| `edificio-a` | Edificio A | [way/452332421](https://www.openstreetmap.org/way/452332421) | 4 | IPN: niveles contados en el croquis por niveles y en las fotografías del sitio de la escuela. |
| `edificio-b` | Edificio B | [way/452332419](https://www.openstreetmap.org/way/452332419) | 4 | IPN: niveles contados en el croquis por niveles y en las fotografías del sitio de la escuela. |
| `edificio-c` | Edificio C | [way/452332418](https://www.openstreetmap.org/way/452332418) | 4 | IPN: niveles contados en el croquis por niveles y en las fotografías del sitio de la escuela. |
| `gimnasio` | Gimnasio | [way/452332422](https://www.openstreetmap.org/way/452332422) | 2 | Estimado; el sitio oficial no publica niveles ni altura |
| `gobierno` | Edificio de Gobierno | [way/452332420](https://www.openstreetmap.org/way/452332420) | 2 | IPN: planta baja y primer nivel en el croquis de Posgrado |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `aulas-prefabricadas`: El croquis de Posgrado rotula «Aulas» en el estacionamiento de Av. Arenal, sin número ni contorno. Se dibujan las que se ven en la imagen, sin nombre.
- `salones`: Las fuentes públicas citan salones 301 a 307 y un laboratorio de cómputo en el tercer nivel de B, sin su posición en planta. No se dibujan interiores.
- `mesas-de-concreto`: La Memoria 2022 del IPN menciona 19 mesas de concreto sin ubicarlas.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
