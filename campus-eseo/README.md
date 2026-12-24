# ESEO

Escuela Superior de Enfermería y Obstetricia, en Prolongación de Carpio y Plan de Ayala, Casco de Santo Tomás, Miguel Hidalgo, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve.

**Estado:** croquis e inventario listos. El mapa móvil 3D (GLB, planos PNG y georreferencia) está pendiente de las huellas de OpenStreetMap y de la imagen aérea.

## Fuentes

- [Infraestructura de la ESEO](https://www.eseo.ipn.mx/conocenos/instalaciones.html): planta de conjunto de marzo de 2019, de la División de Infraestructura Física del IPN, con claves y fotos.
- [Memoria del programa de licenciatura, CGFIE](https://www.siie.cgfie.ipn.mx/_documents/pdf_programas/eseo.pdf): aulas, laboratorios, aforos, estacionamientos e historia del edificio.
- [Guía CDMX del IPN, campus Santo Tomás](https://www.dev.desarrolloweb.ipn.mx/assets/files/riv/docs/2025/MapaIPN/unidades-ipn-cdmx-ipn.pdf): posición de la escuela entre calles y vecinos.

Consulta del 24 de diciembre de 2026. Las láminas y fotos no se guardan en el repositorio.

## Cómo leer el croquis

- Es la única de las seis con dato métrico. La superficie de terreno del plano, 9 573.04 m², da 0.115 m por unidad del croquis.
- La cancha de voleibol comprueba esa escala: sin la franja azul mide unos 17 × 9 m, y la reglamentaria es de 18 × 9 m.
- La superficie construida es de 8 570.22 m² y las huellas dibujadas suman unos 3 190 m². Son 2.7 niveles en promedio, sin que el plano diga cuántos tiene cada edificio.
- El norte queda arriba, como en el plano. Colinda al norte con la ENCB y al oriente con Canal Once.
- Las alturas distinguen volúmenes; no son medidas.

## Inventario de edificios

14 volúmenes: 13 con nombre o número oficial y 1 sin identificar.

| ID | Nombre | Niveles | Origen de los niveles |
| --- | --- | ---: | --- |
| `050` | Edificio de Aulas | — | Sin dato en las fuentes consultadas. |
| `060` | Edificio de Gobierno | — | Sin dato en las fuentes consultadas. |
| `070` | Auditorio | — | Sin dato en las fuentes consultadas. |
| `080` | Biblioteca | — | Sin dato en las fuentes consultadas. |
| `090` | Sala de Audiovisual | — | Sin dato en las fuentes consultadas. |
| `040` | Área Sindical | — | Sin dato en las fuentes consultadas. |
| `cuerpo-poniente-040` | Cuerpo contiguo al Área Sindical (sin identificar) | — | Sin dato en las fuentes consultadas. |
| `014` | Cafetería | 1 | Un nivel visible en la foto institucional. |
| `002` | Cuadrilátero | 1 | Un nivel visible en la foto institucional. |
| `017` | Gimnasio | — | Sin dato en las fuentes consultadas. |
| `025` | Mantenimiento | — | Sin dato en las fuentes consultadas. |
| `046` | Subestación Eléctrica | 1 | Instalación de un nivel; estimado. |
| `036` | Caseta de Vigilancia | 1 | Un nivel visible en la foto institucional. |
| `024` | CAE | 1 | Un nivel visible en la foto institucional. |

Los usos por piso y los rasgos de fachada que servirán para la maqueta están en el campo `detalle` de [mapa.js](mapa.js).

## Revisión por 50 zonas

[Registro de las 50 zonas](REVISION_50_ZONAS.md): qué hay en cada una, cuánto está edificado y qué falta.

## Por confirmar

- Niveles de los edificios 050, 060, 070 y 080.
- Uso del cuerpo sin clave junto al Área Sindical.
- La memoria del programa cita un estacionamiento subterráneo y una azotea verde que el plano no ubica.
