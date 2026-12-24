# ESIT · Instituto Politécnico Nacional

Mapa de la Escuela Superior de Ingeniería Textil, al oriente del edificio Z de la Unidad Adolfo López Mateos.

## De dónde sale cada cosa

| Elemento | Fuente |
| --- | --- |
| Contorno del edificio | Huella [way/293806675](https://www.openstreetmap.org/way/293806675) de OpenStreetMap, que allí se llama sólo «Laboratorios». |
| Talleres, laboratorios, aulas y pisos | [Croquis oficial de la ESIT](https://www.esit.ipn.mx/conocenos/instalaciones.html), periodo 2026-2: planta baja, primer piso y segundo piso. La lectura está en [plano-conjunto.json](plano-conjunto.json). |

El croquis tiene el poniente arriba. Se dedujo por un andador de OSM que llega al pasillo norte y porque las aulas externas sólo caben al poniente. Una revisión visual lo confirmó.

## Qué es aproximado

- Divisiones entre talleres: el croquis no trae escala y se ajustó a la huella de OSM. Los pasillos interiores se repartieron entre los talleres vecinos.
- Aulas externas E-01 a E-28: pueden estar corridas unos metros.
- Altura de las naves, áreas verdes, andadores exteriores y tonos de azotea. Google Maps se usó sólo para mirar. Ninguna huella ni medida sale de ahí.

## Por decidir

El polígono de trabajo de ESIME Zacatenco cruza la mitad sur de este edificio, unos 3 970 m². ESIME no lo dibuja, así que no hay edificio repetido, pero conviene recortar allá esa esquina.

## Archivos

- [Mapa web](index.html) · [Mapa móvil y lista de edificios](MAPA_MOVIL.md) · [Revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md)
- [Identificación](correspondencia.json) · [Extracto de OSM](osm.json) · [Límites de las zonas](zonas-50.json)

Los archivos se regeneran con [generador-planteles](../generador-planteles/README.md), no a mano. Datos de OpenStreetMap bajo ODbL 1.0, © colaboradores de OpenStreetMap.
