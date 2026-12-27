# ESEO · fuentes

Consulta del 24 de diciembre de 2026. Las láminas y fotografías se miraron en su sitio; no se guardan en el repositorio. Google Maps no se calcó ni se midió.

| Qué | Fuente | Licencia o uso |
| --- | --- | --- |
| Contorno, huellas y caminos | OpenStreetMap vía [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0 | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas que OSM no traza | Google Open Buildings y Microsoft ML Buildings, vía Overture Maps | ODbL 1.0 |
| Altura y lugar de los árboles | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta y World Resources Institute | CC BY 4.0 |
| Planta de conjunto con superficies, claves y fotografías | [Infraestructura de la ESEO](https://www.eseo.ipn.mx/conocenos/instalaciones.html) | Consulta; sólo datos y rasgos |
| Aulas en planta baja y tres pisos | [Memoria 2023 de la ESEO](https://ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/eseo.pdf) | Consulta; sólo datos y rasgos |
| Audiovisual en el segundo piso; edificios impermeabilizados | [Memoria 2022 de la ESEO](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2022/02-ns/eseo.pdf) | Consulta; sólo datos y rasgos |
| Rejas perimetrales y techumbre de Posgrado en el tercer piso | [Memoria 2024 de la ESEO](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2024/ns/eseoxe.pdf) | Consulta; sólo datos y rasgos |
| Aforos y cajones de estacionamiento | [Memoria del programa de licenciatura, CGFIE](https://www.siie.cgfie.ipn.mx/_documents/pdf_programas/eseo.pdf) | Consulta; sólo datos y rasgos |

## Cómo se colocó el plano oficial

Se ajustó sobre 6 huellas (afín). El error medio es de 1.18 m y el máximo de 1.92 m. Lo que sólo sale del plano hereda ese error. Está en [huellas-plano.json](huellas-plano.json), con el origen de cada polígono.

## Construcciones

| Nombre | Niveles | Origen de los niveles | Huella |
| --- | ---: | --- | --- |
| Edificio de Aulas | 4 | Planta baja, primer, segundo y tercer piso en la Memoria 2023 de la ESEO. | `plano/050`. Huella de OpenStreetMap (ODbL 1.0). OSM traza el cuerpo en dos tramos; el plano oficial lo muestra continuo y aquí se unen. La Sala de Audiovisual está en el segundo piso, según la Memoria 2022. |
| Edificio de Gobierno | 4 | Estimado: con cuatro niveles las huellas suman cerca de los 8 570 m² construidos del plano oficial. | `plano/060`. Huella de OpenStreetMap (ODbL 1.0). |
| Auditorio | 2 | Aproximado: un solo recinto, dibujado con la altura de dos pisos. El programa le da 250 lugares. | `plano/070`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. OSM traza ahí un rectángulo de 28 × 10 m. |
| Biblioteca | 1 | Un nivel visible en la foto institucional. | `plano/080`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Es el anexo acristalado; el resto de la Biblioteca ocupa el extremo norte del Edificio de Aulas. |
| Área Sindical | 1 | Aproximado: local angosto adosado. | `plano/040`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Cuerpo contiguo al Área Sindical | 1 | Aproximado: sin dato. | `plano/cuerpo-poniente-040`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Cafetería | 1 | Un nivel visible en la foto institucional. | [way/1189245999](https://www.openstreetmap.org/way/1189245999). Huella de OpenStreetMap (ODbL 1.0). |
| Cuadrilátero | 1 | Un nivel visible en la foto institucional. | `plano/002`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. OSM traza una huella que rebasa el lindero; se usa la del plano. |
| Gimnasio | 2 | Dos niveles visibles en la foto de la cancha de voleibol. | `plano/017`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Microsoft detecta ahí una huella menor. |
| Mantenimiento | 1 | Un nivel visible en la foto institucional. | `plano/025`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Subestación Eléctrica | 1 | Un nivel visible en la foto institucional. | `plano/046`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Caseta de Vigilancia | 1 | Un nivel visible en la foto institucional. | `plano/036`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| CAE | 1 | Un nivel visible en la foto institucional. | `plano/024`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Kiosco | 1 | Un nivel visible en la foto institucional. | `plano/000`. Huella de Google Open Buildings vía Overture Maps (ODbL 1.0). Octágono del plano oficial. |
| Techumbre del estacionamiento delantero | 1 | Cubierta ligera. | `plano/techumbre-estacionamiento`. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |

## Huellas que no se usaron

- `way/1189226498`: Repartida en plano/050.
- `way/371516755`: Repartida en plano/050.
- `way/371516750`: Recortada en plano/060 para no encimarse con el Edificio de Aulas.
- `way/1189246000`: Se dibuja con la planta en abanico del plano oficial (plano/070).
- `way/1189245998`: Rebasa el lindero de la escuela; se dibuja plano/002.
- `overture/cbe15fee-9793-4697-ba0e-395c3a4e892c`: Coincide con el Gimnasio, que se dibuja con la planta del plano oficial.
- `overture/ea8af8a0-d145-41c5-a0d1-671711adb8ac`: Es el Kiosco, dibujado con su octágono (plano/000).
- `overture/c6939b15-0ad7-4b26-923c-05eba9cf0f03`: Recortada al predio en plano/techumbre-estacionamiento.
- `overture/af3033d8-8935-4f26-82c2-762feef49666`: Coincide con el anexo de la Biblioteca que dibuja el plano oficial.
- `overture/23394ef0-4da3-4934-8e79-26e455a02ca7`: Detección sobre la cancha de voleibol; la foto institucional la muestra descubierta.
- `overture/cd0027ce-a732-45be-a9a4-cd7c3295dffd`: Detección sobre la banqueta de Prolongación de Carpio, en su mayor parte fuera del predio.
- `overture/c6109b9e-f8b0-4e6f-af19-02f5596abdc3`: Detección de 14 m² sobre el estacionamiento delantero, donde el plano no dibuja construcción.
- `way/1189235723`: La cancha rebasa el lindero; se dibuja recortada en plano/035.

## Forma de los edificios

- **Edificio de Aulas:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). El pasillo interior tiene muros claros y franja rosa. Fachada aproximada: no hallé foto exterior.
- **Edificio de Gobierno:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Cancelería oscura y puertas de vidrio en la planta baja. Fachada aproximada: no hallé foto exterior.
- **Auditorio:** Planta en abanico del plano oficial. Fachada aproximada: no hallé foto exterior.
- **Biblioteca:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Sala con estructura metálica negra, muros de vidrio y techo de lámina translúcida.
- **Área Sindical:** Fachada aproximada: no hallé foto exterior.
- **Cuerpo contiguo al Área Sindical:** Fachada aproximada: no hallé foto exterior.
- **Cafetería:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Muros rosas, ventanas oscuras y techo inclinado.
- **Cuadrilátero:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Pilares de ladrillo, antepecho claro, cortinas blancas y techo de teja.
- **Gimnasio:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Marcos de concreto, antepechos de ladrillo y ventanas oscuras.
- **Mantenimiento:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Cancel oscuro con postes naranja, zócalo de ladrillo y techo de lámina.
- **Subestación Eléctrica:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Caseta blanca con rejillas.
- **Caseta de Vigilancia:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Caseta rosa con ventanas y cancelería negra.
- **CAE:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Módulo de ladrillo pintado de rosa con ventanas corridas.
- **Kiosco:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Pilares de ladrillo y techo de teja.
- **Techumbre del estacionamiento delantero:** Fotografías de eseo.ipn.mx (Conócenos, Instalaciones). Cubierta curva y translúcida sobre armaduras metálicas.

## Límites

- El plano oficial es de 2019.
- La memoria del programa cita un estacionamiento subterráneo y una azotea verde que ninguna fuente ubica; no se dibujan.
- Cada nivel mide 3.4 m por supuesto, salvo casetas y techumbres; ninguna altura se midió.
- La maqueta es plana. El 27 de diciembre se contrastaron acabados y suelo con [Esri World Imagery](referencia-aerea.json) a z19, conservando el dosel de Meta y WRI. [Resultados por zona](../generador-planteles/CONTRASTE_POR_ZONA.md). Falta verificación de campo.
