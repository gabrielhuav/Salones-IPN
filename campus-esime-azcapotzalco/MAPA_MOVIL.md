# ESIME Azcapotzalco · mapa móvil

La app muestra ESIME Azcapotzalco en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-16. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** OSM nombra los edificios con la misma numeración del croquis (1 a 6, 8 y 10). Las posiciones relativas coinciden: 4 y 10 contiguos, 5 y 6 junto a ellos, el 1 en un extremo y Posgrado en su propio predio.
- **Imagen aérea.** Esri World Imagery (Esri, Maxar, Earthstar Geographics), z19, consulta del 2026-12-23. Se estiman 282 árboles, las manchas de pasto y pavimento y el tono de 11 azoteas. Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle de la ESIME Azcapotzalco: andadores lavanda, letras de la escuela, mural del Edificio 10 y cruce amarillo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.489207, -99.1742378. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 6 accesos con reja abierta, 4 casetas y 10 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1400 × 1480 px, 4 px/m). |
| `ESIME_Azcapotzalco_IPN.glb` y `ESIME_Azcapotzalco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -175 a 175 m y z de -185 a 185 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `edificio-1` | Edificio 1 · Dirección, auditorio y servicio médico | [way/353889872](https://www.openstreetmap.org/way/353889872) | 2 | building:levels=2 en OSM; el croquis cita planta baja y planta alta. |
| `edificio-2` | Edificio 2 · Aulas y laboratorios | [way/352202056](https://www.openstreetmap.org/way/352202056) | 2 | building:levels=2 en OSM; el croquis cita planta baja y planta alta. |
| `edificio-3` | Edificio 3 · Aulas y talleres | [way/352202057](https://www.openstreetmap.org/way/352202057) | 2 | building:levels=2 en OSM; el croquis cita planta baja y planta alta. |
| `edificio-4` | Edificio 4 · Biblioteca | [way/352202058](https://www.openstreetmap.org/way/352202058) | 3 | building:levels=3 en OSM. El croquis menciona el segundo y el tercer piso; queda por confirmar si hay un cuarto nivel. |
| `edificio-5` | Edificio 5 · Laboratorios y Aula Siglo XXI | [way/353889875](https://www.openstreetmap.org/way/353889875) | 2 | building:levels=2 en OSM; el croquis cita planta alta. |
| `edificio-6` | Edificio 6 · Gestión Escolar y Titulación | [way/353889876](https://www.openstreetmap.org/way/353889876) | 2 | building:levels=2 en OSM; el croquis cita planta baja y planta alta. |
| `edificio-8` | Edificio 8 · Metrología | [way/353889878](https://www.openstreetmap.org/way/353889878) | 2 | Planta baja y planta alta según el croquis; OSM no da niveles. |
| `edificio-10` | Edificio 10 · Aulas | [way/352202059](https://www.openstreetmap.org/way/352202059) | 4 | building:levels=4 en OSM; el croquis cita del primero al cuarto piso. |
| `posgrado` | Sección de Estudios de Posgrado e Investigación | [relation/17761631](https://www.openstreetmap.org/relation/17761631) | 2 | Planta baja y planta alta según el croquis; OSM no da niveles. |

## Construcciones sin identificar

La maqueta dibuja 2 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| [way/352202060](https://www.openstreetmap.org/way/352202060) | Laboratorios (nombre en OSM) | 1 (building:levels=1 en OSM) |
| [way/353889874](https://www.openstreetmap.org/way/353889874) | Construcción sin identificar | 2 (building:levels=2 en OSM) |

## Pendientes de campo

- `edificio-7`: El Edificio 7 (CELEX y cafetería) no tiene huella con nombre en OSM. La construcción sin nombre way/353889874 queda sin identificar.
- `anexo-a`: Sin huella identificable en OSM.
- `gimnasio`: Sin huella identificable en OSM.
- `prefabricadas`: Sin huella identificable en OSM.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
