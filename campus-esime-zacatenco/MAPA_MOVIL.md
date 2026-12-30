# ESIME Zacatenco · mapa móvil

La app muestra ESIME Zacatenco en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Nombres de OSM (Edificio 1 a 5, Edificio Z, Laboratorios Pesados, DAE) contrastados con el croquis de ESIME y la evidencia de README.md.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 744 árboles, las manchas de pasto y pavimento y el tono de 14 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de ESIME Zacatenco por 50 zonas. Planta de OSM; fachadas y partes según fotos, croquis y tesis del IPN. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.49865, -99.134165. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Cerramiento.** 7 tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).
- **Puertas.** 6 accesos con reja abierta, 6 casetas y 9 vigilantes ilustrativos; 1 accesos tienen fuente y el resto es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Predio.** ESIME Zacatenco no tiene contorno propio en OSM: forma parte de la Unidad Profesional Adolfo López Mateos. El polígono encierra los edificios 1 a 5, el Z, los Laboratorios Pesados y sus patios.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1480 × 1760 px, 4 px/m). |
| `ESIME_Zacatenco_IPN.glb` y `ESIME_Zacatenco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -185 a 185 m y z de -220 a 220 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `cafeteria-2` | Cafetería 2 | [way/293884321](https://www.openstreetmap.org/way/293884321) | 1 | Volumen bajo estimado. Nombre de OSM; el croquis no la rotula. |
| `cafeteria-3` | Cafetería 3 | [way/293884324](https://www.openstreetmap.org/way/293884324) | 1 | Volumen bajo estimado. Nombre de OSM; el croquis no la rotula. |
| `cafeteria-4` | Cafetería 4 | [way/293884326](https://www.openstreetmap.org/way/293884326) | 1 | Volumen bajo estimado. Nombre de OSM; el croquis no la rotula. |
| `dae` | Dirección de Administración Escolar del IPN | [way/293807729](https://www.openstreetmap.org/way/293807729) | 2 | Estimado; OSM no da niveles. Referencia del croquis; no pertenece a ESIME. |
| `edificio-1` | Edificio 1 | [way/293805619](https://www.openstreetmap.org/way/293805619) | 4 | building:levels=4 en OSM |
| `edificio-2` | Edificio 2 | [way/293804631](https://www.openstreetmap.org/way/293804631) | 4 | Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-3` | Edificio 3 | [way/293804632](https://www.openstreetmap.org/way/293804632) | 4 | Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-4` | Edificio 4 | [way/293804633](https://www.openstreetmap.org/way/293804633) | 4 | Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-5` | Edificio 5 | [way/293804634](https://www.openstreetmap.org/way/293804634) | 4 | Directorio del IPN: planta baja y tres pisos (OSM decía 3). |
| `edificio-z1` | Edificio Z-1 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Directorio del IPN: planta baja y tres pisos; tesis IPN 14076, p. 39. Tramo entre los edificios 1 y 2. |
| `edificio-z2` | Edificio Z-2 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Directorio del IPN: planta baja y tres pisos; tesis IPN 14076, p. 39. Tramo entre los edificios 2 y 3. |
| `edificio-z3` | Edificio Z-3 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Directorio del IPN: planta baja y tres pisos; tesis IPN 14076, p. 39. Tramo entre los edificios 3 y 4. |
| `edificio-z4` | Edificio Z-4 | [way/293805608](https://www.openstreetmap.org/way/293805608) | 4 | Directorio del IPN: planta baja y tres pisos; tesis IPN 14076, p. 39. Tramo entre los edificios 4 y 5. Al norte de este corte, OSM continúa el mismo trazo hacia los edificios de ESIQIE. |
| `pesados` | Laboratorios Pesados 2 y 3 | [way/293804734](https://www.openstreetmap.org/way/293804734) | 2 | Naves de doble altura estimada; OSM no da niveles. Incluye pesados-2, pesados-3. Huella «Laboratorios Pesados» de OSM. El croquis del IPN asigna a ESIME el tramo sur (Pesados 2 y el sector al norte de él); el resto de la huella queda en blanco en ese croquis. |
| `pesados-1` | Laboratorios Pesados 1 | [way/168083468](https://www.openstreetmap.org/way/168083468) | 2 | Nave de doble altura; foto del IPN sin medidas. OSM la nombra «Laboratorios ISISA» (Ingeniería en Sistemas Automotrices); el croquis del IPN la rotula Laboratorios Pesados 1. |
| `udi` | Unidad de Informática | [way/293884317](https://www.openstreetmap.org/way/293884317) | 1 | Volumen bajo en la fig. 2.8 de la tesis IPN 14076. OSM la nombra «La Isla»; el croquis del IPN rotula UDI en esa posición. |

## Construcciones sin identificar

Ninguna: la maqueta sólo dibuja las construcciones identificadas.

## Pendientes de campo

- `aulas-modulares`: Sin huella en OSM. La tesis 14076 dibuja aulas provisionales junto a Pesados, pero el croquis vigente del IPN ya no las muestra.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
