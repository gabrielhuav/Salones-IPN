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

El predio se corta en 50 partes de igual superficie, todas dentro del lindero (`generador-planteles/zonas-predio.mjs`). La cuadrícula de 5 × 10 sobre el recuadro, usada el 23 de diciembre, dejaba zonas vacías en terrenos irregulares como los de la ENCB y la ESEO. La ENCB reparte sus 50 zonas entre sus dos predios según su superficie.

```
node generador-planteles/zonas-croquis.mjs esca-santo-tomas encb-santo-tomas esm eseo ese cics-santo-tomas
```

Con `--comprobar` sólo verifica que los registros correspondan a cada `mapa.js`.

## Qué falta para el mapa móvil

1. Huellas y contorno de OpenStreetMap: entrada en `planteles.json` y `descargar-osm.mjs`.
2. `correspondencia.json` de cada escuela: qué huella corresponde a cada ID del croquis.
3. Maqueta, georreferencia, GLB y planos con el generador, y verificación del contrato.
4. Referencia aérea, y repetir la revisión de las 50 zonas en metros.
5. Alta en el selector web, en `docs/mapas/` y en la app.
