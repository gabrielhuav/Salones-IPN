# ENCB Zacatenco · Instituto Politécnico Nacional

Mapa de la Escuela Nacional de Ciencias Biológicas en Zacatenco, entre la cerrada Manuel Stampa y la avenida Wilfrido Massieu.

La [revisión de 124 zonas](../revision-100-zonas/enz/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen los tonos y las cubiertas de los dos andadores, sobre su trazo de OSM.

## De dónde sale cada cosa

| Elemento | Fuente |
| --- | --- |
| Lindero, huellas, niveles, andadores, explanada, césped, cancha y estacionamientos | OpenStreetMap. El lindero es [relation/18000987](https://www.openstreetmap.org/relation/18000987). |
| Números y nombres | «Mapa de ubicación ENCB Zacatenco», última página del [programa de inducción de agosto de 2026](https://www.ipn.mx/assets/files/encb/docs/slider/indu-2026.pdf). |
| Usos y niveles del edificio 33 | [La Jornada](https://www.jornada.com.mx/2016/10/01/sociedad/030n1soc), 1 de octubre de 2016. |
| Árboles y su altura | Altura de dosel de 1 m de Meta y World Resources Institute, imagen del 10 de abril de 2020. |

## Qué es aproximado

- **Fachadas:** casi todas son ilustrativas. Sólo se encontró una [foto de la obra](https://www.ipn.mx/assets/files/imageninstitucional/img/comunicados/2019/08/c191.jpg), que muestra la estructura de acero rojiza.
- La barda sigue el lindero de OSM con una altura supuesta.
- Casetas 1 y 2, palapas 34 y los jardines de la entrada: posición y tamaño.
- Niveles de las áreas de servicio, la cafetería y las aulas provisionales.

## Qué falta

- Cuarto de máquinas 32: el croquis lo dibuja, OSM no lo traza.
- Cancha 35: la lista oficial la da en construcción. OSM traza una cancha llamada «Zacateja»; no se sabe si es la misma.
- OSM llama «Microbiología» al edificio 15; el croquis oficial lo rotula como aulas e informática y se siguió el croquis.

## Archivos

- [Mapa web](index.html) · [Mapa móvil y lista de edificios](MAPA_MOVIL.md) · [Revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md)
- [Identificación](correspondencia.json) · [Extracto de OSM](osm.json) · [Límites de las zonas](zonas-50.json)
- [Detalle por piezas](detalle-50-zonas.json), que escribe [detalle-50-zonas.mjs](detalle-50-zonas.mjs) · [Árboles medidos](referencia-aerea.json)

Los archivos se regeneran con [generador-planteles](../generador-planteles/README.md), no a mano. Datos de OpenStreetMap, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap, leídos en Overture Maps 2026-12-16.0. Altura de dosel de Meta y World Resources Institute bajo CC BY 4.0. Google Maps se usó sólo para mirar: ninguna huella, medida ni nombre sale de ahí. No se guarda ninguna fotografía del IPN.
