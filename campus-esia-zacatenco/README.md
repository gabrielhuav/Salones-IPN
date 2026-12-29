# ESIA Zacatenco · Instituto Politécnico Nacional

Mapa de la Escuela Superior de Ingeniería y Arquitectura, en la manzana entre las avenidas Luis Enrique Erro, Juan de Dios Bátiz y Miguel Bernard.

La [revisión de 124 zonas](../revision-100-zonas/eia/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen los tonos de techos y pisos, la terraza de la biblioteca, el pasillo de la explanada y el largo del ala oriente de Gobierno, todos aproximados.

## De dónde sale cada cosa

| Elemento | Fuente |
| --- | --- |
| Nombres de todos los edificios, canchas y C.A.E. | [Plano oficial de instalaciones](https://www.esiaz.ipn.mx/conocenos/instalaciones.html) de la ESIA. |
| Huellas, andadores y pasillos | OpenStreetMap. |
| Huellas de Laboratorios Pesados, Gobierno y la cafetería central | Microsoft ML Buildings, donde OSM no traza nada. |
| Fachadas del edificio principal y de posgrado, muros de los laboratorios | Fotos de la misma página de la escuela. |
| Árboles y su altura | Altura de dosel de 1 m de Meta y World Resources Institute, imagen del 10 de abril de 2020. |

El plano se colocó con una semejanza ajustada a cinco edificios. El error medio es de unos 5 m: basta para poner nombres y canchas, no para corregir huellas.

## Nombres que antes venían de Google Maps

Los seis aparecen en el plano oficial: Biblioteca, Laboratorio de Hidráulica, Sección de Posgrado, Gestión Escolar, Cafetería y Laboratorio de Costas. Este último estaba como «Ingeniería Marítima» y se corrigió a **Laboratorio de Puertos y Costas**. El plano dice «Lab Costas»; el nombre completo es el de la sección de posgrado.

## Qué es aproximado

- Dónde termina cada tramo (12, 11 y 10) del edificio principal: el plano los numera sin marcar el corte.
- Posición de las tres canchas, unos 5 m. Áreas verdes, explanadas y estacionamientos se colocaron entre las huellas y los pasillos de OSM.
- Alturas de las naves y niveles de Gobierno, Mantenimiento y Almacén, C.A.E. y cafeterías.
- El andador exacto del pasillo techado rojo que se ve en la foto.

## Qué falta

- Ver en campo qué son las construcciones pequeñas que sólo trae la detección automática.

## Archivos

- [Mapa web](index.html) · [Mapa móvil y lista de edificios](MAPA_MOVIL.md) · [Revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md)
- [Identificación](correspondencia.json) · [Extracto de OSM](osm.json) · [Límites de las zonas](zonas-50.json)
- [Detalle por piezas](detalle-50-zonas.json), que escribe [detalle-50-zonas.mjs](detalle-50-zonas.mjs) · [Árboles medidos](referencia-aerea.json)

Los archivos se regeneran con [generador-planteles](../generador-planteles/README.md), no a mano. Datos de OpenStreetMap, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap, leídos en Overture Maps 2026-12-16.0. Altura de dosel de Meta y World Resources Institute bajo CC BY 4.0. Google Maps se usó sólo para mirar: ninguna huella, medida ni nombre sale de ahí. No se guarda ninguna fotografía del IPN.
