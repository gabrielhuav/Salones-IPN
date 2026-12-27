# ESCA Santo Tomás · fuentes

Consulta del 24 de diciembre de 2026. Las láminas y fotografías se miraron en su sitio; no se guardan en el repositorio. Google Maps no se calcó ni se midió.

| Qué | Fuente | Licencia o uso |
| --- | --- | --- |
| Contorno, huellas y caminos | OpenStreetMap vía [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0 | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas que OSM no traza | Google Open Buildings y Microsoft ML Buildings, vía Overture Maps | ODbL 1.0 |
| Altura y lugar de los árboles | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta y World Resources Institute | CC BY 4.0 |
| Lámina en perspectiva y directorio por piso | [Instalaciones de la ESCA Santo Tomás](https://www.escasto.ipn.mx/conocenos/instalaciones.html) | Consulta; sólo datos y rasgos |
| Cancha compartida | [Memoria documental 2013 a 2018 del POI-IPN](https://www.poi.ipn.mx/assets/files/poi/docs/Memorias/memoria-documental-2013-2018.pdf) | Consulta; sólo datos y rasgos |

## Cómo se colocó el plano oficial

Se ajustó sobre 10 huellas (afín). El error medio es de 8.82 m y el máximo de 20.19 m. La lámina está en perspectiva, así que el ajuste sólo sirvió para reconocer cada edificio: ninguna medida sale de él. Está en [huellas-plano.json](huellas-plano.json), con el origen de cada polígono.

## Construcciones

| Nombre | Niveles | Origen de los niveles | Huella |
| --- | ---: | --- | --- |
| Edificio A | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226522](https://www.openstreetmap.org/way/1189226522). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio B | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226520](https://www.openstreetmap.org/way/1189226520). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio C, Gobierno | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226523](https://www.openstreetmap.org/way/1189226523), [way/1189226521](https://www.openstreetmap.org/way/1189226521). Huella de OpenStreetMap (ODbL 1.0). OSM la traza en dos huellas: el frente recto y la curva que se une con A y B. |
| Edificio D | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226525](https://www.openstreetmap.org/way/1189226525). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio E | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/578595674](https://www.openstreetmap.org/way/578595674). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio F | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226517](https://www.openstreetmap.org/way/1189226517). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio G, Posgrado | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/1189226524](https://www.openstreetmap.org/way/1189226524). Huella de OpenStreetMap (ODbL 1.0). |
| Edificio H, Posgrado | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA Santo Tomás. | [way/371516739](https://www.openstreetmap.org/way/371516739). Huella de OpenStreetMap (ODbL 1.0). |
| Auditorio Principal Armando Cuspinera | 2 | Altura dibujada en la lámina; por confirmar. | [way/1189226519](https://www.openstreetmap.org/way/1189226519). Huella de OpenStreetMap (ODbL 1.0). |
| Biblioteca | 1 | Un nivel dibujado en la lámina. | [way/1189226518](https://www.openstreetmap.org/way/1189226518). Huella de OpenStreetMap (ODbL 1.0). |
| Cuerpo bajo del patio D y B | 1 | Un nivel dibujado en la lámina. | `plano/cuerpo-patio`. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| Cuerpo entre A y B | 1 | Altura dibujada en la lámina; por confirmar. | `plano/cuerpo-b-a`. Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0). |
| Cuerpo bajo junto a D | 1 | Un nivel dibujado en la lámina. | `plano/cuerpo-d`. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. |
| Caseta 1 | 1 | Un nivel dibujado en la lámina. | `plano/caseta-1`. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| Caseta 2 | 1 | Un nivel dibujado en la lámina. | `plano/caseta-2`. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| Caseta 3 | 1 | Un nivel dibujado en la lámina. | `plano/caseta-3`. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |
| Caseta 4 | 1 | Un nivel dibujado en la lámina. | `plano/caseta-4`. La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada. Se pone junto al acceso que traza OSM. |

## Huellas que no se usaron

- `overture/68b0c261-942f-41d8-bcb7-a9be8e41ef3f`: Es el cuerpo bajo del patio D y B (plano/cuerpo-patio).
- `overture/bec84c3b-64e0-4ae6-b2b2-1d136d661eed`: Es el cuerpo entre A y B (plano/cuerpo-b-a).
- `way/1189235721`: Dibujada con su piso en plano/cancha.

## Forma de los edificios

- **Edificio A:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Fachada oscura de parteluces horizontales.
- **Edificio B:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Pasillos abiertos con barandal blanco y columnas guinda. El lado del pasillo es una suposición.
- **Edificio C, Gobierno:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Frente largo que remata en curva al oriente.
- **Edificio D:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Ventanas corridas entre franjas claras.
- **Edificio E:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Cubo de escalera saliente al frente.
- **Edificio F:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Muros claros y ventanas corridas.
- **Edificio G, Posgrado:** Fachada aproximada: no hallé foto exterior.
- **Edificio H, Posgrado:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Fachada clara con pórtico guinda.
- **Auditorio Principal Armando Cuspinera:** Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones). Vestíbulo acristalado hacia el Edificio C. La cubierta es aproximada.
- **Biblioteca:** Un nivel en la lámina. Fachada aproximada: no hallé foto exterior.
- **Cuerpo bajo del patio D y B:** Fachada aproximada: no hallé foto exterior.
- **Cuerpo entre A y B:** Fachada aproximada: no hallé foto exterior.
- **Cuerpo bajo junto a D:** Fachada aproximada: no hallé foto exterior.
- **Caseta 1:** Fachada aproximada: no hallé foto exterior.
- **Caseta 2:** Fachada aproximada: no hallé foto exterior.
- **Caseta 3:** Fachada aproximada: no hallé foto exterior.
- **Caseta 4:** Fachada aproximada: no hallé foto exterior.

## Límites

- La lámina no permite medir: ninguna huella de edificio con letra sale de ella.
- Cada nivel mide 3.4 m por supuesto, salvo casetas y techumbres; ninguna altura se midió.
- La maqueta es plana. El 27 de diciembre se contrastaron acabados y suelo con [Esri World Imagery](referencia-aerea.json) a z19, conservando el dosel de Meta y WRI. [Resultados por zona](../generador-planteles/CONTRASTE_POR_ZONA.md). Falta verificación de campo.
