# ESIT · Instituto Politécnico Nacional

Mapa de la Escuela Superior de Ingeniería Textil, al oriente del edificio Z de la Unidad Adolfo López Mateos.

La [revisión de 139 zonas](../revision-100-zonas/eit/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen los tonos de techos y naves.

## De dónde sale cada cosa

| Elemento | Fuente |
| --- | --- |
| Contorno del edificio | Huella [way/293806675](https://www.openstreetmap.org/way/293806675) de OpenStreetMap, que allí se llama sólo «Laboratorios». |
| Talleres, laboratorios, aulas y pisos | [Croquis oficial de la ESIT](https://www.esit.ipn.mx/conocenos/instalaciones.html), periodo 2026-2: planta baja, primer piso y segundo piso. La lectura está en [plano-conjunto.json](plano-conjunto.json). |
| Fachada principal, entrada azul, aulas externas y dientes de sierra | Recorrido 360 oficial enlazado en la misma página. |
| Árboles y su altura | Altura de dosel de 1 m de Meta y World Resources Institute, imagen del 10 de abril de 2020. |

El croquis tiene el poniente arriba. Se dedujo por un andador de OSM que llega al pasillo norte y porque las aulas externas sólo caben al poniente. Una revisión visual lo confirmó.

## Qué es aproximado

- Divisiones entre talleres: el croquis no trae escala y se ajustó a la huella de OSM. Los pasillos interiores se repartieron entre los talleres vecinos.
- Aulas externas E-01 a E-28. Las huellas de Microsoft y Google confirman las hileras del poniente, entre 2 y 6 m de donde se dibujan, pero juntan varias en una y no sirven para corregirlas una por una.
- Altura de las naves, muros laterales, áreas verdes y andadores exteriores.
- La cubierta azul de la entrada se dibuja más angosta que en la foto para no encimarla con el aula E-28.

## Por decidir

El polígono de trabajo de ESIME Zacatenco cruza la mitad sur de este edificio, unos 3 970 m². ESIME no lo dibuja, así que no hay edificio repetido, pero conviene recortar allá esa esquina.

## Archivos

- [Mapa web](index.html) · [Mapa móvil y lista de edificios](MAPA_MOVIL.md) · [Revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md)
- [Identificación](correspondencia.json) · [Extracto de OSM](osm.json) · [Límites de las zonas](zonas-50.json)
- [Detalle por piezas](detalle-50-zonas.json), que escribe [detalle-50-zonas.mjs](detalle-50-zonas.mjs) · [Árboles medidos](referencia-aerea.json)

Los archivos se regeneran con [generador-planteles](../generador-planteles/README.md), no a mano. Datos de OpenStreetMap, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap, leídos en Overture Maps 2026-12-16.0. Altura de dosel de Meta y World Resources Institute bajo CC BY 4.0. Google Maps se usó sólo para mirar: ninguna huella, medida ni nombre sale de ahí. No se guarda ninguna fotografía del IPN.
