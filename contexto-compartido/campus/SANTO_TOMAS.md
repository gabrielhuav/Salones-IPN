# Casco de Santo Tomás · seis escuelas

Estado al 24 de diciembre de 2026 de los mapas de la Unidad Profesional Lázaro Cárdenas. Cada escuela tiene su carpeta, su croquis y su división en 50 zonas.

| Escuela | Carpeta | Lámina oficial usada | Vista de la lámina | Escala |
| --- | --- | --- | --- | --- |
| ESCA | [campus-esca-santo-tomas](../../campus-esca-santo-tomas/README.md) | Plano de zonificación | Perspectiva | Sin escala |
| ENCB | [campus-encb-santo-tomas](../../campus-encb-santo-tomas/README.md) | Plano ENCB Sto. Tomás | Planta con norte | Sin escala |
| ESM | [campus-esm](../../campus-esm/README.md) | Croquis de aulas y mapa 2026 | Planta y perspectiva | Sin escala |
| ESEO | [campus-eseo](../../campus-eseo/README.md) | Planta de conjunto, marzo de 2019 | Planta con norte | Por superficie de terreno |
| ESE | [campus-ese](../../campus-ese/README.md) | Plano 2025 | Planta | Sin escala |
| CICS | [campus-cics-santo-tomas](../../campus-cics-santo-tomas/README.md) | Plano de zonificación | Planta girada | Sin escala |

## Predios

- **Manzana central,** entre Plan de Ayala, Prolongación de Carpio y Plan de Agua Prieta: área anexa de la ENCB, ESEO, Canal Once, ESCA, ESE y su posgrado, CENDI y Campo Carillón.
- **Poniente de Plan de Ayala:** conjunto principal de la ENCB, unido a su área anexa por un puente peatonal.
- **Oriente de Avenida de los Maestros:** CICS, con CENLEX, CECyT 11 y el Estadio Casillero Jacinto Licea.
- **Sur de Manuel Carpio:** la ESM ocupa la manzana entre Plan de San Luis, Salvador Díaz Mirón y Avenida de los Maestros.

Fuente: [Guía CDMX del IPN](https://www.dev.desarrolloweb.ipn.mx/assets/files/riv/docs/2025/MapaIPN/unidades-ipn-cdmx-ipn.pdf), esquema sin escala. Ninguna escuela comparte lindero dibujado con otra en su propia lámina, salvo ESEO y ENCB.

## Método de 50 zonas

El predio se corta en 50 partes de igual superficie, todas dentro del lindero ([zonas-predio.mjs](../../casco-santo-tomas/zonas-predio.mjs)). La ENCB reparte sus 50 zonas entre sus dos manzanas según su superficie. El registro de cada escuela está en su `REVISION_50_ZONAS.md`.

```sh
node casco-santo-tomas/zonas.mjs --comprobar eseo esm ese esca-santo-tomas encb-santo-tomas cics-santo-tomas
```

## Maquetas

| Escuela | Construcciones | Con huella real | Sólo del plano | Niveles estimados | Sin identificar | Error medio del plano |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| ESCA | 17 | 12 | 5 | 0 | 10 | No se usó |
| ENCB | 65 | 42 | 23 | 56 | 7 | 3.07 m |
| ESM | 33 | 13 | 20 | 1 | 9 | 0.83 m |
| ESEO | 15 | 5 | 10 | 4 | 2 | 1.18 m |
| ESE | 23 | 10 | 13 | 17 | 1 | 0.77 m |
| CICS | 15 | 8 | 7 | 8 | 0 | 1.6 m |

- **Con huella real:** la planta sale de OpenStreetMap, Google Open Buildings o Microsoft ML Buildings, por Overture Maps (ODbL).
- **Sólo del plano:** la planta se midió sobre el plano oficial, ajustado a las huellas. En la ESCA la lámina está en perspectiva, así que se respeta su orden y la medida es aproximada.
- **Sin identificar:** hay una huella real y el plano oficial no dice qué es.

## Pendientes

1. Confirmar en sitio los niveles, sobre todo en la ENCB, donde sólo constan los de los edificios 4, 6 y 37.
2. Conseguir fotografías exteriores. Sin ellas, muchas fachadas son genéricas; cada `FUENTES.md` dice cuáles.
3. Confirmar la techumbre de las canchas de la ESE, el lugar del Edificio J del CICS y las construcciones del frente sur de la ESCA.
4. Revisar con imagen aérea: Esri World Imagery no se consultó.
5. Alta de las seis escuelas en la app Android.
