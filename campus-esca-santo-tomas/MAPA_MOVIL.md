# ESCA Santo Tomás · mapa móvil

La app muestra ESCA Santo Tomás en las vistas Mapa, 2D y 3D, sin rutas ni cámara en este mapa. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del 2026-12-05. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Lámina oficial de la ESCA Santo Tomás (escasto.ipn.mx, Conócenos, Instalaciones). Las letras son las de la lámina; las huellas son de OpenStreetMap.
- **Vegetación y suelo.** Las 326 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Las manchas de pasto y pavimento se estiman con Esri. Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z19, consulta del 2026-12-27. Se midió el tono de 12 azoteas. Las demás conservan el acabado anterior. Las sombras y las copas limitan la lectura. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESCA Santo Tomás. La planta sale de OpenStreetMap y Overture; fachada, torres de escalera y entrada siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.453252, -99.167664. El plano y el GLB comparten el mismo encuadre. El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo.
- **Puertas.** 2 accesos con reja abierta, 0 casetas y 2 vigilantes ilustrativos; su lugar es aproximado. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Predio.** El contorno sigue el de OpenStreetMap y suma, al poniente, el Edificio H de Posgrado según la lámina oficial. Ese tramo es aproximado.

[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1000 × 960 px, 4 px/m). |
| `ESCA_Santo_Tomas_IPN.glb` y `ESCA_Santo_Tomas_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -125 a 125 m y z de -120 a 120 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `auditorio` | Auditorio Principal Armando Cuspinera | [way/1189226519](https://www.openstreetmap.org/way/1189226519) | 2 | Altura dibujada en la lámina; por confirmar. Huella de OpenStreetMap (ODbL 1.0). |
| `biblioteca` | Biblioteca | [way/1189226518](https://www.openstreetmap.org/way/1189226518) | 1 | Un nivel dibujado en la lámina. Huella de OpenStreetMap (ODbL 1.0). |
| `caseta-1` | Caseta 1 | `plano/caseta-1` | 1 | Un nivel dibujado en la lámina. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| `caseta-2` | Caseta 2 | `plano/caseta-2` | 1 | Un nivel dibujado en la lámina. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| `caseta-3` | Caseta 3 | `plano/caseta-3` | 1 | Un nivel dibujado en la lámina. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| `caseta-4` | Caseta 4 | `plano/caseta-4` | 1 | Un nivel dibujado en la lámina. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| `cuerpo-b-a` | Cuerpo entre A y B | `plano/cuerpo-b-a` | 3 | La lámina dibuja un nivel, pero el satélite muestra una torre de escalera a la altura del edificio. Por confirmar. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| `cuerpo-d` | Cuerpo bajo junto a D | `plano/cuerpo-d` | 1 | Un nivel dibujado en la lámina. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. |
| `cuerpo-patio` | Cuerpo bajo del patio D y B | `plano/cuerpo-patio` | 3 | La lámina dibuja un nivel, pero el satélite muestra una torre de escalera a la altura del edificio. Por confirmar. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| `edificio-a` | Edificio A | [way/1189226522](https://www.openstreetmap.org/way/1189226522) | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-b` | Edificio B | [way/1189226520](https://www.openstreetmap.org/way/1189226520) | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-c` | Edificio C, Gobierno | [way/1189226523](https://www.openstreetmap.org/way/1189226523) [way/1189226521](https://www.openstreetmap.org/way/1189226521) | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). OSM la traza en dos huellas: el frente recto y la curva que se une con A y B. |
| `edificio-d` | Edificio D | [way/1189226525](https://www.openstreetmap.org/way/1189226525) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-e` | Edificio E | [way/578595674](https://www.openstreetmap.org/way/578595674) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-f` | Edificio F | [way/1189226517](https://www.openstreetmap.org/way/1189226517) | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-g` | Edificio G, Posgrado | [way/1189226524](https://www.openstreetmap.org/way/1189226524) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |
| `edificio-h` | Edificio H, Posgrado | [way/371516739](https://www.openstreetmap.org/way/371516739) | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. Huella de OpenStreetMap (ODbL 1.0). |

## Construcciones sin identificar

La maqueta dibuja 10 construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.

| Huella | Nombre | Niveles |
| --- | --- | ---: |
| `overture/1e6bb013-b2dd-4e88-a0b5-c5f77428a2ef` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/3ea36978-68d7-4adf-9ea5-9793ec3d9ef0` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/18cf3a9a-6f3e-486c-8f22-60334dc187ea` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/24c17fbc-de2e-4f7d-875b-b70672974407` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/28afb0f9-2b82-4f8f-a6a4-2c225c682a3d` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/061e117b-48ae-4ba8-ba51-f14642075a85` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/165e6836-b0ee-4129-80f3-42e0d3efdeef` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/904f39e3-7a15-4e09-9c48-d162f9b78b28` | Construcción sin identificar | 2 (Estimado; sin dato de niveles) |
| `overture/38130688-2ecc-4c46-b174-5ef30ae58ee8` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |
| `overture/d2b89344-65dc-4ded-b97a-00f18a5bd6af` | Construcción sin identificar | 1 (Estimado; construcción de menos de 150 m²) |

## Pendientes de campo

- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
