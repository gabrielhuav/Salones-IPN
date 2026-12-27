# CICS Santo Tomás · fuentes

Consulta del 24 de diciembre de 2026. Las láminas y fotografías se miraron en su sitio; no se guardan en el repositorio. Google Maps no se calcó ni se midió.

| Qué | Fuente | Licencia o uso |
| --- | --- | --- |
| Contorno, huellas y caminos | OpenStreetMap vía [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0 | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas que OSM no traza | Google Open Buildings y Microsoft ML Buildings, vía Overture Maps | ODbL 1.0 |
| Altura y lugar de los árboles | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta y World Resources Institute | CC BY 4.0 |
| Plano con letras de edificios, niveles y usos | [Croquis y zonificación del CICS](https://www.cics-sto.ipn.mx/conocenos/instalaciones.html) | Consulta; sólo datos y rasgos |
| Servicios del Edificio de Gobierno por piso | [Manual de nuevo ingreso 2027-1](https://www.cics-sto.ipn.mx/assets/files/cicssto/docs/estudiantes/se/manual-nuevo-ingreso-2027-1.pdf) | Consulta; sólo datos y rasgos |
| Edificio de aulas de 2016 | [Memoria documental 2013 a 2018 del POI-IPN](https://www.poi.ipn.mx/assets/files/poi/docs/Memorias/memoria-documental-2013-2018.pdf) | Consulta; sólo datos y rasgos |

## Cómo se colocó el plano oficial

Se ajustó sobre 6 huellas (afín). El error medio es de 1.6 m y el máximo de 2.4 m. Lo que sólo sale del plano hereda ese error. Está en [huellas-plano.json](huellas-plano.json), con el origen de cada polígono.

## Construcciones

| Nombre | Niveles | Origen de los niveles | Huella |
| --- | ---: | --- | --- |
| Edificio D, Aulas de Optometría y Odontología | 3 | Tres niveles según el programa interno de protección civil. | [way/1189226493](https://www.openstreetmap.org/way/1189226493). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio A, Salones de Psicología | 3 | Tres niveles según el programa interno de protección civil. | `plano/edificio-a`. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). Quince aulas. |
| Edificio B, Posgrado | 3 | Tres niveles según el programa interno de protección civil. | `plano/edificio-b`. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| Edificio C, Biblioteca y Servicios Educativos | 1 | Un nivel según el programa interno de protección civil. | `plano/edificio-c`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta sólo su extremo sur. |
| Edificio E, Gobierno | 3 | Tres niveles según el programa interno de protección civil. | [way/1189226494](https://www.openstreetmap.org/way/1189226494). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio F, CAPPSI y Clínica Anexa de Odontología | 2 | Aproximado: sin dato en el programa interno. | [way/1189226492](https://www.openstreetmap.org/way/1189226492). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio G, Clínicas de Odontología y Optometría | 2 | Dos niveles para la Clínica de Optometría; el de Odontología no consta. | [way/1189226491](https://www.openstreetmap.org/way/1189226491). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio H, Auditorio | 2 | Aproximado: un solo recinto, dibujado con la altura de dos pisos. | [way/1189226490](https://www.openstreetmap.org/way/1189226490). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio I, Optometría | 2 | Aproximado: sin dato en el programa interno. | `plano/edificio-i`. Huella de OpenStreetMap (ODbL 1.0). El cuerpo que sale al norte es de Microsoft y coincide con el plano oficial. |
| Edificio J, Ciencias Visuales | 1 | Aproximado: sin dato en el programa interno. | `plano/edificio-j`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta un cuerpo del mismo tamaño unos 10 m al oriente, sobre el lindero con el Estadio; su lugar exacto queda por confirmar. |
| Edificio K | 1 | Aproximado: sin dato. | `plano/edificio-k`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Cuerpo entre F y G | 1 | Aproximado: sin dato. | `plano/cuerpo-f-g`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Pórtico de acceso | 1 | Un nivel visible en la foto institucional. | `plano/portico-acceso`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Caseta de Calzada de los Gallos | 1 | Estimado por su tamaño. | `plano/caseta-gallos`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Caseta de Avenida de los Maestros | 1 | Estimado por su tamaño. | `plano/caseta-maestros`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba fuera del lindero; se corrió 5.6 m al norte. |

## Huellas que no se usaron

- `overture/dca7c671-3117-41a4-aaee-2ff1f7a85b1a`: Es el Edificio A (plano/edificio-a).
- `overture/231f6a9c-456a-4051-ad65-8cc1db1f3ca2`: Es el Edificio B (plano/edificio-b).
- `way/1189226489`: Unida a su cuerpo norte en plano/edificio-i.
- `overture/b73e944a-be0c-4c62-b925-2f51ec8dfc35`: Unida al Edificio I en plano/edificio-i.
- `way/578595673`: Dibujada con su piso en plano/cancha-1.
- `way/578595672`: Dibujada con su piso en plano/cancha-2.
- `overture/918219a9-de75-40c6-8aa8-d4ac86c48bee`: Se encima con una construcción ya dibujada; se conserva la de la lista de edificios.
- `overture/e842ed67-d4e5-4736-9531-320dfa1b7d2b`: Se encima con una construcción ya dibujada; se conserva la de la lista de edificios.

## Forma de los edificios

- **Edificio D, Aulas de Optometría y Odontología:** Fotografías de cics-sto.ipn.mx. Retícula guinda con muros blancos y la letra D en el testero.
- **Edificio A, Salones de Psicología:** Se supone igual al Edificio D. Fachada aproximada: no hallé foto exterior.
- **Edificio B, Posgrado:** Fachada aproximada: no hallé foto exterior.
- **Edificio C, Biblioteca y Servicios Educativos:** Fachada aproximada: no hallé foto exterior.
- **Edificio E, Gobierno:** Programa interno de protección civil del CICS. Fachada aproximada: no hallé foto exterior.
- **Edificio F, CAPPSI y Clínica Anexa de Odontología:** Fachada aproximada: no hallé foto exterior.
- **Edificio G, Clínicas de Odontología y Optometría:** Programa interno de protección civil del CICS. Fachada aproximada: no hallé foto exterior.
- **Edificio H, Auditorio:** Fachada aproximada: no hallé foto exterior.
- **Edificio I, Optometría:** Fachada aproximada: no hallé foto exterior.
- **Edificio J, Ciencias Visuales:** Fachada aproximada: no hallé foto exterior.
- **Edificio K:** Fachada aproximada: no hallé foto exterior.
- **Cuerpo entre F y G:** Fachada aproximada: no hallé foto exterior.
- **Pórtico de acceso:** Fotografías de cics-sto.ipn.mx. Entrada con las letras IPN, CICS y UST en celosía.
- **Caseta de Calzada de los Gallos:** Fachada aproximada: no hallé foto exterior.
- **Caseta de Avenida de los Maestros:** Fachada aproximada: no hallé foto exterior.

## Límites

- El CENLEX es un vecino y no se dibuja.
- Cada nivel mide 3.4 m por supuesto, salvo casetas y techumbres; ninguna altura se midió.
- La maqueta es plana. El 27 de diciembre se contrastaron acabados y suelo con [Esri World Imagery](referencia-aerea.json) a z19, conservando el dosel de Meta y WRI. [Resultados por zona](../generador-planteles/CONTRASTE_POR_ZONA.md). Falta verificación de campo.
