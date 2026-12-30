# ESCOM Zacatenco · Contraste de 100 zonas

**4 de diciembre de 2026.** Los siete directorios gráficos de ESCOM permiten reconocer aulas y servicios por edificio y planta. El croquis de la Final Mexicana ICPC sitúa esos edificios entre sí y la fotografía de la sede muestra Laboratorios frente a la explanada.

> **29 de diciembre de 2026.** El rótulo del dintel se retiró del modelo. Las fotos de 2019, 2024, 2025 y 2026 que se miraron muestran la fachada sin letras. La zona 090 y «Cambio en el modelo» se conservan como registro de la revisión del 4 de diciembre. [Explanada vigente](FUENTES.md#explanada-29-de-diciembre-de-2026).

### Qué se pudo ver en Google Maps

En la página de ubicación de ESCOM se comprobó el mapa incrustado de Google con el nombre de la escuela. Al seguir «abrir en google maps» en las fichas del Sistema de Información Cultural (SIC), Google devolvió dos coordenadas distintas y una página que pedía JavaScript. El enlace corto del organizador tampoco entregó una vista navegable. Quedaron sin inspección visual las imágenes satelitales y las panorámicas de Street View en esta consulta. [Ubicación oficial del IPN](https://www.escom.ipn.mx/htmls/conocenos/ubicacion.php) · [Google Maps enlazado por ICPC](https://maps.app.goo.gl/vY5bKTN56kxyaUXWA).

| Referencia | Punto enlazado | Distancia al origen de calibración de la maqueta |
| --- | --- | --- |
| [SIC, escuela](https://sic.cultura.gob.mx/ficha.php?table=universidad&table_id=3587) | [19.50314033, −99.14291024](https://www.google.com/maps?q=19.503140330489000,-99.142910242081000) | 435 m. El punto cae fuera del encuadre del plano. |
| [SIC, biblioteca](https://sic.cultura.gob.mx/ficha.php?table=otra_bib&table_id=8725) | [19.50456235, −99.14694580](https://www.google.com/maps?q=19.504562348138000,-99.146945804423000) | 28 m. El plano del edificio de Gobierno es la referencia para ubicar la biblioteca en PB. |

Las distancias se calcularon respecto a 19.50470308, −99.14671898. Este punto es el origen de la [calibración](georreferencia.json). La incertidumbre absoluta estimada para el plano es de 5–12 m. Ninguno de esos dos pines identifica una puerta.

### Lectura del registro

Los números 001–065 corresponden a recintos distintos en los edificios 1 a 5. Los números 066–089 cubren servicios de Laboratorios y Gobierno. Los últimos once corresponden a sectores del conjunto. En cada fila, el ancla se refiere al [modelo editable](campus_editado.json). Una misma ancla agrupa varios recintos por planta. Los números de salón y las indicaciones izquierda/derecha se leen en la lámina correspondiente. Los interiores se documentan para localizar la información del directorio. El visor representa volúmenes, fachadas y la red de PB. Los tres destinos de servicios en Gobierno comparten el nodo exterior `n120`.

**Fuentes.** Se inspeccionaron las copias de los siete PNG oficiales de 5315 × 3543 píxeles, identificados por los QR del croquis. Las siglas PB, P1 y P2 designan planta baja, primer y segundo piso, respectivamente. Los planos corresponden a 2022 y la distribución del evento a la Final de 2026. El uso actual de cada recinto requiere confirmación del plantel.

| Clave | Fuente |
| --- | --- |
| E1, E2, E3, E4, E5 | Planos del IPN de [Edificio 1][E1], [Edificio 2][E2], [Edificio 3][E3], [Edificio 4][E4] y [Edificio 5][E5]. |
| L, G | Planos del IPN de [Laboratorios][L] y [Gobierno][G]. |
| C, F, I | [Croquis general 2026][C], [fotografía del frente de Laboratorios][F] y [distribución de espacios de ICPC][I]. |

| N.º | Ancla | Zona | Qué muestra la fuente |
| --- | --- | --- | --- |
| 001 | `1` | PB · salón 1007 | Primera aula de la hilera junto a los sanitarios. [E1] |
| 002 | `1` | PB · salón 1006 | Entre el salón 1007 y el espacio de CELEX. [E1] |
| 003 | `1` | PB · CELEX 1005 | Ocupa la celda que llega hasta la escalera central por la izquierda. [E1] |
| 004 | `1` | PB · salón 1002 | Entre el laboratorio que abarca 1003/1004 y la UTEYCV. [E1] |
| 005 | `1` | PB · UTEYCV 1001 | Cierra el ala a la derecha de 1002. [E1] |
| 006 | `1` | P1 · laboratorio de cómputo 1107 | Laboratorio del extremo de los sanitarios. [E1] |
| 007 | `1` | P1 · laboratorio de cómputo 1105 | Último espacio antes de la escalera en el ala izquierda. [E1] |
| 008 | `1` | P1 · laboratorio de redes 1104 | Primer recinto al otro lado de la escalera, frente al tramo de 1105. [E1] |
| 009 | `1` | P1 · sala de impresiones 1103 | Figura entre el laboratorio de redes y 1102. [E1] |
| 010 | `1` | P1 · Unidad de Informática 1101 | Unidad en el extremo derecho de esta planta. [E1] |
| 011 | `1` | P2 · salón 1205 | Junto a la escalera por el lado izquierdo. [E1] |
| 012 | `1` | P2 · salón 1202 | Entre 1203 y los cubículos de profesores. [E1] |
| 013 | `1` | P2 · cubículos de profesores 1201 | Último espacio después de 1202. [E1] |
| 014 | `2` | PB · salón 2002 | Segunda celda del ala entre 2001 y 2003. [E2] |
| 015 | `2` | PB · salón 2004 | Termina el ala izquierda ante la escalera. [E2] |
| 016 | `2` | PB · salón 2005 | Inicia el ala derecha, tras la escalera. [E2] |
| 017 | `2` | PB · salón 2007 | El número más alto de PB queda junto a los sanitarios. [E2] |
| 018 | `2` | P1 · cubículos de profesores 2101 | Ocupan el extremo izquierdo de la hilera. [E2] |
| 019 | `2` | P1 · Laboratorio de Innovación Tecnológica 2102/2103 | El rótulo ocupa dos celdas consecutivas, contadas aquí como un espacio. [E2] |
| 020 | `2` | P1 · laboratorio de cómputo 2104 | Entre Innovación Tecnológica y la escalera. [E2] |
| 021 | `2` | P1 · laboratorio de cómputo 2105 | Primera celda después de la escalera hacia los sanitarios. [E2] |
| 022 | `2` | P1 · laboratorio de cómputo 2107 | Última celda del ala derecha. [E2] |
| 023 | `2` | P2 · cubículos de profesores 2201 | Encabezan la fila desde la izquierda. [E2] |
| 024 | `2` | P2 · salón 2204 | Extremo del primer tramo, inmediatamente antes de la escalera. [E2] |
| 025 | `2` | P2 · salón 2205 | Reinicia la secuencia al otro lado de la escalera. [E2] |
| 026 | `2` | P2 · salón 2207 | Contiguo a los sanitarios del extremo derecho. [E2] |
| 027 | `3` | PB · salón 1014 | Primera aula desde el extremo de los sanitarios. [E3] |
| 028 | `3` | PB · salón 1012 | Colinda con la escalera por la izquierda. [E3] |
| 029 | `3` | PB · salón 1011 | Colinda con la escalera por la derecha. [E3] |
| 030 | `3` | PB · almacén 1010 | Celda entre el aula 1011 y la sala de trabajos terminales. [E3] |
| 031 | `3` | PB · sala de TT 1009 | Entre el almacén y el club de biorrobótica. [E3] |
| 032 | `3` | PB · club de biorrobótica 1008 | Ocupa el extremo derecho del ala. [E3] |
| 033 | `3` | P1 · salón 1112 | Último salón del tramo izquierdo antes de la escalera. [E3] |
| 034 | `3` | P1 · salón 1111 | Primer salón del siguiente tramo. [E3] |
| 035 | `3` | P1 · laboratorio 1109 | Entre 1110 y Decanato. La lámina lo identifica como laboratorio. [E3] |
| 036 | `3` | P1 · Decanato 1108 | Último recinto a la derecha del laboratorio 1109. [E3] |
| 037 | `3` | P2 · salón 1214 | Situado al lado de los sanitarios. [E3] |
| 038 | `3` | P2 · salón 1211 | Encabeza el tramo derecho de la escalera. [E3] |
| 039 | `3` | P2 · club de programación 1208 | El club figura en el extremo opuesto a los sanitarios. [E3] |
| 040 | `4` | PB · Sección de Estudios de Posgrado e Investigación 2008 | Sección en el extremo izquierdo de la lámina. [E4] |
| 041 | `4` | PB · laboratorio de cómputo de posgrado 2009 | Entre la sección de posgrado y el laboratorio 2010. [E4] |
| 042 | `4` | PB · laboratorio de cómputo de posgrado 2010 | Último recinto de su ala, junto a la escalera. [E4] |
| 043 | `4` | PB · laboratorio de posgrado 2011 | Primer recinto de la hilera a la derecha de la escalera. [E4] |
| 044 | `4` | PB · laboratorio ISISA 2012 | Al extremo derecho, junto al núcleo de sanitarios. [E4] |
| 045 | `4` | P1 · cubículos de profesores DISC 2108 | En el extremo izquierdo de P1. [E4] |
| 046 | `4` | P1 · salón 2110 | Última aula del tramo que precede a la escalera. [E4] |
| 047 | `4` | P1 · salón 2111 | Primera aula del tramo que sigue a la escalera. [E4] |
| 048 | `4` | P1 · salón 2113 | Colinda con los sanitarios por el extremo derecho. [E4] |
| 049 | `4` | P2 · Formación Básica y cubículos 2208 | El rótulo conjunto ocupa el extremo izquierdo. [E4] |
| 050 | `4` | P2 · salón 2210 | En el borde izquierdo de la escalera central. [E4] |
| 051 | `4` | P2 · salón 2211 | En el borde derecho de esa escalera. [E4] |
| 052 | `4` | P2 · salón 2213 | En el extremo opuesto a los cubículos 2208. [E4] |
| 053 | `5` | PB · salón 3008 | En el bloque 3xxx, junto a los sanitarios del extremo izquierdo. [E5] |
| 054 | `5` | PB · salón 3011 | Última de las aulas antes de los laboratorios del bloque 3xxx. [E5] |
| 055 | `5` | PB · laboratorio 3012 | Entre el salón 3011 y el laboratorio 3013. [E5] |
| 056 | `5` | PB · laboratorio 3013 | Extremo derecho del bloque 3xxx, junto a sanitarios. [E5] |
| 057 | `5` | P1 · salón 3108 | Primera aula del bloque 3xxx desde la izquierda. [E5] |
| 058 | `5` | P1 · salón 3113 | Última aula del bloque 3xxx antes de los sanitarios derechos. [E5] |
| 059 | `5` | P2 · salón 3208 | Inicio del ala 3xxx en la segunda planta. [E5] |
| 060 | `5` | P2 · salón 3213 | Final de la hilera de 3xxx, al otro extremo de 3208. [E5] |
| 061 | `5` | PB · salón 4008 | Primera aula del bloque 4xxx, dibujado en la mitad superior. [E5] |
| 062 | `5` | PB · laboratorio 4012 | Entre el salón 4011 y el laboratorio del extremo derecho. [E5] |
| 063 | `5` | PB · laboratorio 4013 | Linda con los sanitarios del extremo derecho del bloque 4xxx. [E5] |
| 064 | `5` | P1 · salón 4113 | Extremo derecho de la fila 41xx. [E5] |
| 065 | `5` | P2 · salón 4213 | Extremo derecho de la fila 42xx, en la planta superior. [E5] |
| 066 | `LAB` | PB · Coordinación de Actividades Culturales y Deportivas | Figura en la franja estrecha del lado de la explanada, encima del dibujo de la escalera. [L] |
| 067 | `LAB` | PB · laboratorio de física | En el primer tramo ancho de la hilera superior del esquema, antes del sindicato. [L] |
| 068 | `LAB` | PB · sindicato PAAE/docente | Entre el laboratorio de física y una celda rotulada «Laboratorio». [L] |
| 069 | `LAB` | PB · sistemas digitales, hilera superior | El rótulo abarca el extremo derecho de la hilera paralela a la franja de estacionamiento. [L] |
| 070 | `LAB` | PB · club de minirrobótica | Celda estrecha inmediatamente a la izquierda del primer laboratorio de electrónica analógica. [L] |
| 071 | `LAB` | PB · electrónica analógica junto al club | Primer laboratorio con ese rótulo al recorrer la hilera inferior desde la explanada. [L] |
| 072 | `LAB` | P1 · sala Eduardo Torrijos Ocadiz | Ocupa el tramo inicial de la hilera superior, antes de los cubículos de Formación Integral. [L] |
| 073 | `LAB` | P1 · cubículos de Formación Integral e Institucional | Entre la sala Eduardo Torrijos y el primer laboratorio del lado derecho. [L] |
| 074 | `LAB` | P1 · Coordinación de Educación Continua | Aparece en la franja del extremo de la explanada, en la mitad inferior del dibujo. [L] |
| 075 | `LAB` | P1 · Ingeniería en Sistemas Computacionales | Departamento y cubículos ocupan el tramo intermedio de la hilera inferior. [L] |
| 076 | `LAB` | P1 · Ciencias e Ingeniería de la Computación | Departamento y cubículos en el extremo derecho, contiguo al tramo anterior. [L] |
| 077 | `LAB` | P2 · cubículos de Formación Básica | Primer tramo de la hilera superior, antes de las dos salas de TT. [L] |
| 078 | `GOB` | PB · vestíbulo | El lobby ocupa el extremo superior izquierdo del esquema, en el lado del Auditorio. [G] |
| 079 | `GOB` | PB · Departamento de Servicios Estudiantiles | Pequeño recinto junto a la biblioteca, arriba de la banda de oficinas de P1 en el dibujo. [G] |
| 080 | `GOB` | PB · biblioteca | Su superficie rodea por el lado de la explanada a la planta interior de oficinas que ilustra el esquema. [G] |
| 081 | `GOB` | PB · Gestión Escolar | En la banda inferior del plano, entre el lado del Auditorio y Servicios de Salud. [G] |
| 082 | `GOB` | PB · Servicios de Salud | La cruz roja identifica el espacio entre Gestión Escolar y biblioteca. [G] |
| 083 | `GOB` | P1 · sala del Consejo Técnico Consultivo Escolar | Oficina del extremo izquierdo de la banda superior de P1. [G] |
| 084 | `GOB` | P1 · Coordinación de Enlace y Gestión Técnica | Inmediatamente a la derecha de la sala del Consejo. [G] |
| 085 | `GOB` | P1 · Recursos Materiales y Servicios | Entre Enlace y Gestión Técnica y el Departamento de Recursos Financieros. [G] |
| 086 | `GOB` | P1 · Recursos Financieros | Entre Recursos Materiales y Capital Humano en la misma banda. [G] |
| 087 | `GOB` | P1 · Capital Humano | A la izquierda de la Subdirección Administrativa. [G] |
| 088 | `GOB` | P1 · Dirección | En el tramo lateral izquierdo, bajo la sala del Consejo en el dibujo. [G] |
| 089 | `GOB` | P1 · Subdirección Académica | Extremo izquierdo de la banda inferior de oficinas. [G] |
| 090 | `LAB` | Dintel de la portada a la explanada | La foto muestra letras separadas con el nombre de la escuela, sobre el vano central. El croquis sitúa la fachada frente a la explanada. [F] [C] |
| 091 | `EXPLANADA` | Plaza entre Gobierno y LAB | El croquis deja libre este espacio y el organizador lo señala como lugar de fotografía. [C] [I] |
| 092 | `AUD` | Auditorio junto a Gobierno | El croquis muestra el contorno adosado y la sede del evento confirma su uso para inauguración y clausura. [C] [I] |
| 093 | `PRINCIPAL` | Entrada del lado del Edificio 2 | El croquis marca E/S en el perímetro, junto al extremo del Edificio 2 que mira a la explanada. [C] |
| 094 | `CAF` | Cafetería | Edificio separado, al extremo del conjunto próximo al área deportiva y al 5. [C] |
| 095 | `CAFE` | Barra de café | Pieza pequeña próxima al área de estudio en el lado de Gobierno, alejada de la cafetería. [C] |
| 096 | `studyAreas[0]` | Área de estudio junto a Gobierno | En el croquis se distinguen las mesas circulares y el símbolo de sombrilla entre la zona deportiva y Gobierno. [C] |
| 097 | `courts[0..1]` | Zona deportiva del lado de la barra | El croquis agrupa este extremo en un único recuadro deportivo. La división en dos canchas proviene de la maqueta. [C] |
| 098 | `courts[2]` | Zona deportiva del lado de la cafetería | Segundo recuadro deportivo, entre la fila del Edificio 3 y la cafetería. [C] |
| 099 | `PATIO_O` | Separación entre el ala 1/3 y Laboratorios | Espacio longitudinal entre los recintos centrales y esa hilera. La lámina del 3 señala «Área verde». [C] [E3] |
| 100 | `PATIO_E` | Separación entre el ala 2/4 y Laboratorios | El croquis muestra la separación del otro lado y la lámina del 4 señala «Área verde». [C] [E4] |

### Cambio en el modelo

En el [visor autónomo](Visor_ESCOM_autonomo.html), mirando hacia Laboratorios desde la explanada, se lee «ESCUELA SUPERIOR DE CÓMPUTO» en el dintel. La foto fija el texto y su relación con el vano. Se estimaron el tipo de letra, su color y las dimensiones. En la maqueta, la inscripción ocupa 20,92 m de los 26,82 m del frente y las mayúsculas miden 0,74 m de alto. [Fotografía de referencia][F].

Cada GLB incorpora una malla de 276 triángulos y crece 15 952 bytes respecto a `8eb9eb4`. Una comparación con la cámara fija de la explanada (1440 × 810, 55°) detectó 3220 píxeles con una diferencia superior a cuatro niveles en al menos un canal. Los cambios se concentran en el dintel. Las proyecciones cenitales, incluidos sus canales alfa, coinciden byte por byte con los dos PNG anteriores de 1220 × 1420. La red de PB conserva sus 173 nodos, 233 tramos y 19 destinos, y se conservaron los diez edificios y la georreferencia.

[E1]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio1.png
[E2]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio2.png
[E3]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio3.png
[E4]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio4.png
[E5]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio5.png
[L]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificioLabs.png
[G]: https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edifGobierno.png
[C]: https://finals2026.icpcmexico.org/_astro/escom-croquis.hQBDDevt.jpg
[F]: https://finals2026.icpcmexico.org/_astro/escom-building.BKRXgfh-_Z1vK7CI.webp
[I]: https://finals2026.icpcmexico.org/sede
