# ESE

Escuela Superior de Economía, en Plan de Agua Prieta 66, Casco de Santo Tomás, Miguel Hidalgo, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve.

**Estado:** croquis e inventario listos. El mapa móvil 3D (GLB, planos PNG y georreferencia) está pendiente de las huellas de OpenStreetMap y de la imagen aérea.

## Fuentes

- [Instalaciones de la ESE](https://www.ese.ipn.mx/conocenos/instalaciones.html): plano 2025 en planta con edificios A a J y fotos de A, B, C, D y J.
- [Instalaciones de la SEPI ESE](https://www.sepi.ese.ipn.mx/conocenos/instalaciones.html): uso de los tres pisos del Edificio J.
- [Guía CDMX del IPN, campus Santo Tomás](https://www.dev.desarrolloweb.ipn.mx/assets/files/riv/docs/2025/MapaIPN/unidades-ipn-cdmx-ipn.pdf): posición de la escuela entre calles y vecinos.

Consulta del 24 de diciembre de 2026. Las láminas y fotos no se guardan en el repositorio.

## Cómo leer el croquis

- El plano está en planta, sin norte ni escala. Se conserva su orientación.
- El mapa general del campus pone la SEPI al norte de la escuela. Si es así, el norte del plano queda a la derecha y el lindero inclinado es Plan de Agua Prieta. Falta confirmarlo.
- Los niveles de A a D se contaron en las fotos de la página.
- Las alturas distinguen volúmenes; no son medidas.

## Inventario de edificios

22 volúmenes: 9 con nombre o número oficial y 13 sin identificar.

| ID | Nombre | Niveles | Origen de los niveles |
| --- | --- | ---: | --- |
| `edificio-a` | Edificio A, Gobierno | 3 | Contados en la foto institucional. |
| `edificio-b` | Edificio B, Aulas | 2 | Contados en la foto institucional. |
| `edificio-c` | Edificio C, Biblioteca | 2 | Contados en la foto institucional. |
| `edificio-d` | Edificio D, Servicio Médico y Aulas | 3 | Contados en la foto institucional. |
| `edificio-e` | Edificio E, Almacenes | — | Sin dato en las fuentes consultadas. |
| `edificio-f` | Edificio F, Cafetería | — | Sin dato en las fuentes consultadas. |
| `edificio-g` | Edificio G, Salón de Usos Múltiples | — | Sin dato en las fuentes consultadas. |
| `edificio-h` | Edificio H, Auditorio Central | — | Sin dato en las fuentes consultadas. |
| `edificio-j` | Edificio J, Posgrado (SEPI) | 3 | Directorio de la SEPI ESE: planta baja, primer y segundo piso. |
| `modulo-f1` | Módulo 1 junto a la Cafetería (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-f2` | Módulo 2 junto a la Cafetería (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-f3` | Módulo 3 junto a la Cafetería (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-f4` | Módulo 4 junto a la Cafetería (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-f5` | Módulo 5 junto a la Cafetería (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j1` | Módulo 1 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j2` | Módulo 2 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j3` | Módulo 3 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j4` | Módulo 4 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j5` | Módulo 5 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `modulo-j6` | Módulo 6 junto a Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `caseta-1` | Caseta de Posgrado (sin identificar) | 1 | Estimado por su tamaño. |
| `caseta-2` | Caseta de Gobierno (sin identificar) | 1 | Estimado por su tamaño. |

Los usos por piso y los rasgos de fachada que servirán para la maqueta están en el campo `detalle` de [mapa.js](mapa.js).

## Revisión por 50 zonas

[Registro de las 50 zonas](REVISION_50_ZONAS.md): qué hay en cada una, cuánto está edificado y qué falta.

## Por confirmar

- Los once módulos junto a la Cafetería y Posgrado no tienen letra.
- El plano llama Edificio I a las canchas; falta saber si tienen cubierta.
- Niveles de E, F, G y H, y rótulo de los dos accesos.
