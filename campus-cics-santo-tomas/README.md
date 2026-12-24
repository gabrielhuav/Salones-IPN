# CICS Santo Tomás

Centro Interdisciplinario de Ciencias de la Salud, Unidad Santo Tomás, en Avenida de los Maestros, casi esquina con Calzada de los Gallos, Casco de Santo Tomás, Miguel Hidalgo, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve.

**Estado:** croquis e inventario listos. El mapa móvil 3D (GLB, planos PNG y georreferencia) está pendiente de las huellas de OpenStreetMap y de la imagen aérea.

## Fuentes

- [Instalaciones del CICS UST](https://www.cics-sto.ipn.mx/conocenos/instalaciones.html): plano de zonificación en planta y fotos.
- [Guía de inducción 2026-1](https://www.cics-sto.ipn.mx/assets/files/cicssto/docs/inicio/2025/induccion-26-1-cics.pdf): uso de cada letra, de la A a la J.
- [Programa interno de protección civil](https://www.test.desarrolloweb.ipn.mx/assets/files/cicssto/docs/conocenos/proteccion-civil.pdf): niveles y aulas de A, D, Gobierno, Posgrado y Biblioteca.
- [Guía CDMX del IPN, campus Santo Tomás](https://www.dev.desarrolloweb.ipn.mx/assets/files/riv/docs/2025/MapaIPN/unidades-ipn-cdmx-ipn.pdf): posición de la escuela entre calles y vecinos.

Consulta del 24 de diciembre de 2026. Las láminas y fotos no se guardan en el repositorio.

## Cómo leer el croquis

- El plano está en planta, girado: Avenida de los Maestros queda abajo y Calzada de los Gallos a la izquierda. No trae norte ni escala.
- Según el mapa general del campus, la escuela está al oriente de Avenida de los Maestros. El norte del plano queda entonces hacia la izquierda.
- CENLEX, el CECyT 11 y el Estadio Casillero Jacinto Licea son vecinos. CENLEX se dibuja como referencia y no cuenta en las 50 zonas.
- El lindero no aparece como línea en el plano. Se dedujo de las calles y de los vecinos.
- Las alturas distinguen volúmenes; no son medidas.

## Inventario de edificios

15 volúmenes: 11 con nombre o número oficial y 4 sin identificar.

| ID | Nombre | Niveles | Origen de los niveles |
| --- | --- | ---: | --- |
| `edificio-a` | Edificio A, Salones de Psicología | 3 | Tres niveles según el programa interno de protección civil. |
| `edificio-b` | Edificio B, Posgrado | 3 | Tres niveles según el programa interno de protección civil. |
| `edificio-c` | Edificio C, Biblioteca y Servicios Educativos | 1 | Un nivel según el programa interno de protección civil. |
| `edificio-d` | Edificio D, Aulas de Optometría y Odontología | 3 | Tres niveles según el programa interno de protección civil. |
| `edificio-e` | Edificio E, Gobierno | 3 | Tres niveles según el programa interno de protección civil. |
| `edificio-f` | Edificio F, CAPPSI y Clínica Anexa de Odontología | — | Sin dato en las fuentes consultadas. |
| `edificio-g` | Edificio G, Clínicas de Odontología y Optometría | 2 | Dos niveles para la Clínica de Optometría; el de Odontología no consta. |
| `edificio-h` | Edificio H, Auditorio | — | Sin dato en las fuentes consultadas. |
| `edificio-i` | Edificio I, Optometría | — | Sin dato en las fuentes consultadas. |
| `edificio-j` | Edificio J, Ciencias Visuales | — | Sin dato en las fuentes consultadas. |
| `edificio-k` | Edificio K (sin identificar) | — | Sin dato en las fuentes consultadas. |
| `cuerpo-f-g` | Cuerpo entre F y G (sin identificar) | — | Sin dato en las fuentes consultadas. |
| `portico-acceso` | Pórtico de acceso | 1 | Un nivel visible en la foto institucional. |
| `caseta-gallos` | Caseta de Calzada de los Gallos (sin identificar) | 1 | Estimado por su tamaño. |
| `caseta-maestros` | Caseta de Avenida de los Maestros (sin identificar) | 1 | Estimado por su tamaño. |

Los usos por piso y los rasgos de fachada que servirán para la maqueta están en el campo `detalle` de [mapa.js](mapa.js).

## Revisión por 50 zonas

[Registro de las 50 zonas](REVISION_50_ZONAS.md): qué hay en cada una, cuánto está edificado y qué falta.

## Por confirmar

- Uso del Edificio K y del cuerpo entre F y G.
- Niveles de F, H, I y J.
- Extremo del predio hacia Calzada de los Gallos, al norte del Edificio A.
