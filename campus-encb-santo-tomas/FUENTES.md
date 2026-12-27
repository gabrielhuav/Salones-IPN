# ENCB Santo Tomás · fuentes

Consulta del 24 de diciembre de 2026. Las láminas y fotografías se miraron en su sitio; no se guardan en el repositorio. Google Maps no se calcó ni se midió.

| Qué | Fuente | Licencia o uso |
| --- | --- | --- |
| Contorno, huellas y caminos | OpenStreetMap vía [Overture Maps](https://docs.overturemaps.org/attribution/) 2026-12-16.0 | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas que OSM no traza | Google Open Buildings y Microsoft ML Buildings, vía Overture Maps | ODbL 1.0 |
| Altura y lugar de los árboles | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta y World Resources Institute | CC BY 4.0 |
| Números, nombres y servicios de cada edificio | [Plano ENCB Santo Tomás](https://www.encb.ipn.mx/conocenos/instalaciones.html) | Consulta; sólo datos y rasgos |

## Cómo se colocó el plano oficial

Se ajustó sobre 9 huellas (afín). El error medio es de 3.07 m y el máximo de 5.79 m. Lo que sólo sale del plano hereda ese error. Está en [huellas-plano.json](huellas-plano.json), con el origen de cada polígono.

## Construcciones

| Nombre | Niveles | Origen de los niveles | Huella |
| --- | ---: | --- | --- |
| Pagaduría | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. | `plano/edificio-7`. Huella de OpenStreetMap (ODbL 1.0). OSM traza 7, 1 y el cuerpo siguiente en una sola huella; el corte sale del plano. |
| Edificio de Gobierno | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. | `plano/edificio-1`. Huella de OpenStreetMap (ODbL 1.0). El corte con sus vecinos sale del plano. |
| Cuerpo entre Gobierno y Química | 3 | Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso. | `plano/cuerpo-1-9`. Huella de OpenStreetMap (ODbL 1.0). El corte sale del plano. |
| Salones y Recursos Financieros | 3 | Al menos tres niveles: la leyenda cita un segundo piso. | `plano/edificio-4`. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| Gestión Escolar, Subdirecciones y salones | 3 | Al menos tres niveles: la leyenda cita un segundo piso. | `plano/edificio-6`. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| Salones | 2 | Aproximado: ninguna fuente consultada da sus niveles. | `plano/edificio-14`. Huella de OpenStreetMap (ODbL 1.0). OSM llama Edificio Común al conjunto 4, 6 y 14. |
| Muro de escalada | 3 | Aproximado: altura supuesta para un muro de escalada. | [way/1312945095](https://www.openstreetmap.org/way/1312945095). Huella de OpenStreetMap (ODbL 1.0). |
| Química Orgánica e Inorgánica | 3 | Aproximado: el plano cita sótano, sin decir cuántos pisos. | [way/1275412328](https://www.openstreetmap.org/way/1275412328). Huella de OpenStreetMap (ODbL 1.0). El sótano no se dibuja. |
| Fisiología y Morfología | 3 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1275412327](https://www.openstreetmap.org/way/1275412327). Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Histología. |
| Salones | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1275412331](https://www.openstreetmap.org/way/1275412331), [way/1275412332](https://www.openstreetmap.org/way/1275412332). Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| Laboratorios 13, módulo 1 | 1 | Estimado por su tamaño. | `plano/edificio-13-1`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| Laboratorios 13, módulo 2 | 1 | Estimado por su tamaño. | `plano/edificio-13-2`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| Laboratorios 13, módulo 3 | 1 | Estimado por su tamaño. | `plano/edificio-13-3`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| Laboratorios 13, módulo 4 | 1 | Estimado por su tamaño. | `plano/edificio-13-4`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12. |
| Cafetería | 1 | Estimado por su tamaño. | [way/1275412320](https://www.openstreetmap.org/way/1275412320). Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Olga's food. |
| Escalera de caracol del edificio 4 | 3 | Aproximado: se iguala con el edificio 4. | [way/1509647314](https://www.openstreetmap.org/way/1509647314). Huella de OpenStreetMap (ODbL 1.0). |
| Cuerpo circular junto al edificio 6 | 3 | Aproximado: se iguala con el edificio 6. | [way/1565696515](https://www.openstreetmap.org/way/1565696515). Huella de OpenStreetMap (ODbL 1.0). Uso por confirmar. |
| Extensión y Apoyos Educativos, Servicio Social | 2 | Aproximado: ninguna fuente consultada da sus niveles. | `plano/edificio-26`. Huella de OpenStreetMap (ODbL 1.0). OSM traza 26 y 27 juntos; el corte sale del plano. |
| Edificio 27 | 2 | Aproximado: ninguna fuente consultada da sus niveles. | `plano/edificio-27`. Huella de OpenStreetMap (ODbL 1.0). OSM traza 26 y 27 juntos; el corte sale del plano. OSM lo llama Laboratorio Nacional de Vacunología y Virus Tropicales. |
| Edificio 28 | 2 | Aproximado: ninguna fuente consultada da sus niveles. | `plano/edificio-28`. Huella de OpenStreetMap (ODbL 1.0). OSM traza 28 y 29 juntos; el corte sale del plano. |
| Bioterio Central | 2 | Aproximado: ninguna fuente consultada da sus niveles. | `plano/edificio-29`. Huella de OpenStreetMap (ODbL 1.0). OSM traza 28 y 29 juntos y los llama Bioterio; el corte sale del plano. |
| Gimnasio de la ENCB | 1 | Estimado por su tamaño. | [way/1452444931](https://www.openstreetmap.org/way/1452444931). Huella de OpenStreetMap (ODbL 1.0). No aparece en el plano oficial; sale de OSM (Gym ENCB). |
| Anexo del gimnasio | 1 | Estimado por su tamaño. | [way/1452444932](https://www.openstreetmap.org/way/1452444932). Huella de OpenStreetMap (ODbL 1.0). No aparece en el plano oficial; uso por confirmar. |
| Innovación Educativa y jefaturas de carrera | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1189226507](https://www.openstreetmap.org/way/1189226507). Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Flecha y lo traza en una sola huella con su cuerpo triangular. |
| Biblioteca, SEPI e Informática | 2 | Planta baja y primer piso en la leyenda. | [way/371516734](https://www.openstreetmap.org/way/371516734). Huella de OpenStreetMap (ODbL 1.0). |
| Paso cubierto de la Biblioteca | 1 | Cubierta ligera. | [way/1452444934](https://www.openstreetmap.org/way/1452444934). Huella de OpenStreetMap (ODbL 1.0). |
| Calderas | 1 | Estimado por su tamaño. | [way/1312945096](https://www.openstreetmap.org/way/1312945096). Huella de OpenStreetMap (ODbL 1.0). Se reconoce por su lugar en el plano. |
| Cobertizo entre Calderas y Biblioteca | 1 | Cubierta ligera. | [way/1410142043](https://www.openstreetmap.org/way/1410142043). Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| Subestación derivada de 500 kVA | 1 | Estimado por su tamaño. | `plano/edificio-20`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 11 m hacia adentro. |
| Subestación | 1 | Estimado por su tamaño. | `plano/edificio-21`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| Insectario | 1 | Estimado por su tamaño. | `plano/edificio-22`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| Bioterio de Bioquímica | 1 | Estimado por su tamaño. | `plano/edificio-23`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 7 m hacia adentro. |
| Contenedor de Basura | 1 | Estimado por su tamaño. | `plano/edificio-34`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 6 m hacia adentro. |
| Almacén Temporal de Residuos | 1 | Estimado por su tamaño. | `plano/edificio-35`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 6 m hacia adentro. |
| Incinerador | 1 | Estimado por su tamaño. | `plano/edificio-33`. Huella de Google Open Buildings vía Overture Maps (ODbL 1.0). |
| Hidroneumático | 1 | Estimado por su tamaño. | `plano/edificio-24`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Se corrió 6 m para acompañar a la cisterna que traza OSM. |
| Cisterna | 1 | Tanque a nivel de piso; altura estimada. | [way/1275412309](https://www.openstreetmap.org/way/1275412309). Huella de OpenStreetMap (ODbL 1.0). |
| C.Q.B. Química Orgánica | 1 | Estimado por su tamaño. | `plano/edificio-30`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Cárcamo | 1 | Estimado por su tamaño. | `plano/edificio-31`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Subestación principal de 500 kVA | 1 | Estimado por su tamaño. | `plano/edificio-39`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Piscicultura | 1 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1312945097](https://www.openstreetmap.org/way/1312945097). Huella de OpenStreetMap (ODbL 1.0). |
| Biofísica y Laboratorio Central de Instrumentación | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/371516733](https://www.openstreetmap.org/way/371516733). Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| Análisis Clínicos, Servicio Médico y Dental | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1189226506](https://www.openstreetmap.org/way/1189226506). Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Enfermería. |
| Becas, IMSS y Seguro | 1 | Estimado por su tamaño. | [way/1312945094](https://www.openstreetmap.org/way/1312945094). Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| Área de Producción de Tintas | 1 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1189235720](https://www.openstreetmap.org/way/1189235720). Huella de OpenStreetMap (ODbL 1.0). |
| Sanitarios del área de Tintas | 1 | Estimado por su tamaño. | `plano/edificio-17`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. El ajuste la dejaba sobre el lindero; se corrió 5 m hacia adentro. |
| Mini muro de escalada | 1 | Estimado por su tamaño. | `plano/mini-muro`. Huella de OpenStreetMap (ODbL 1.0). |
| Oficialía de Partes | 1 | Estimado por su tamaño. | `plano/edificio-2`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Reloj Checador | 1 | Estimado por su tamaño. | `plano/edificio-3`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Departamento de Microbiología | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/371516749](https://www.openstreetmap.org/way/371516749). Huella de OpenStreetMap (ODbL 1.0). |
| Botánica y Zoología | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/371516747](https://www.openstreetmap.org/way/371516747). Huella de OpenStreetMap (ODbL 1.0). |
| Parasitología, Inmunología y Factor de Transferencia | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1565696516](https://www.openstreetmap.org/way/1565696516), [way/1189226512](https://www.openstreetmap.org/way/1189226512). Huella de OpenStreetMap (ODbL 1.0). |
| Departamento de Bioquímica | 2 | Aproximado: ninguna fuente consultada da sus niveles. | [way/371516737](https://www.openstreetmap.org/way/371516737). Huella de OpenStreetMap (ODbL 1.0). El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM. |
| Cobertizo 1 de Bioquímica | 1 | Cubierta ligera. | [way/1410142040](https://www.openstreetmap.org/way/1410142040). Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| Cobertizo 2 de Bioquímica | 1 | Cubierta ligera. | [way/1410142041](https://www.openstreetmap.org/way/1410142041). Huella de OpenStreetMap (ODbL 1.0). Sale de OSM; uso por confirmar. |
| Colecciones | 1 | Aproximado: ninguna fuente consultada da sus niveles. | [way/371516742](https://www.openstreetmap.org/way/371516742). Huella de OpenStreetMap (ODbL 1.0). |
| Archivo Histórico | 1 | Aproximado: ninguna fuente consultada da sus niveles. | [way/1312945101](https://www.openstreetmap.org/way/1312945101). Huella de OpenStreetMap (ODbL 1.0). |
| Invernadero 44 | 1 | Estimado por su tamaño. | [way/1312945100](https://www.openstreetmap.org/way/1312945100). Huella de OpenStreetMap (ODbL 1.0). OSM lo llama Botánica. |
| Invernadero 42, módulo 1 | 1 | Cubierta ligera. | [way/1312945102](https://www.openstreetmap.org/way/1312945102). Huella de OpenStreetMap (ODbL 1.0). El plano pone aquí dos invernaderos chicos; OSM traza un solo cobertizo, Rincón Brujo. Falta confirmar qué queda en sitio. |
| Invernadero 43, módulo 1 | 1 | Estimado por su tamaño. | `plano/edificio-43-1`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Invernadero 43, módulo 2 | 1 | Estimado por su tamaño. | `plano/edificio-43-2`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Invernadero 45 | 1 | Estimado por su tamaño. | `plano/edificio-45`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Invernadero 46 | 1 | Estimado por su tamaño. | `plano/edificio-46`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Subestación de 400 kVA | 1 | Estimado por su tamaño. | `plano/edificio-47`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. |
| Subestación receptora | 1 | Estimado por su tamaño. | `plano/edificio-51`. Medida sobre el plano oficial, ya ajustado a las huellas de OSM. Se corrió 7 m con el edificio 50, que en OSM está más al norte. |

## Huellas que no se usaron

- `relation/17508554`: Repartida en los edificios 4, 6 y 14 con el plano oficial.
- `way/1564978950`: Repartida en los edificios 7, 1 y el cuerpo 1-9 con el plano oficial.
- `way/1189226508`: Repartida en los edificios 26 y 27 con el plano oficial.
- `way/1276179906`: Repartida en los edificios 28 y 29 con el plano oficial.
- `overture/bd516fcb-dde8-415b-ad07-375a4291e991`: Es el Incinerador (plano/edificio-33).
- `overture/0ca4f5eb-2321-499d-a48a-f64369bbdecc`: Franja sobre el lindero donde el plano dibuja 21, 22 y 23 por separado.
- `way/1509647306`: Aula de Montañismo: OSM la traza dentro del edificio 15; se señala con su muro.
- `way/1509647307`: Recortada contra el edificio 15 en plano/mini-muro.
- `way/1509647315`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647316`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647317`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647318`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647319`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647320`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647321`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647322`: Sombrilla del patio 8, dibujada como pieza.
- `way/1509647323`: Sombrilla del patio 8, dibujada como pieza.
- `way/1189246434`: Es el puente peatonal; va elevado como pieza propia.
- `way/1189246436`: Es el puente peatonal; va elevado como pieza propia.
- `way/1189246437`: Es el puente peatonal; va elevado como pieza propia.

## Forma de los edificios

- **Pagaduría:** Fachada aproximada: no hallé foto exterior.
- **Edificio de Gobierno:** Fachada aproximada: no hallé foto exterior.
- **Cuerpo entre Gobierno y Química:** Fachada aproximada: no hallé foto exterior.
- **Salones y Recursos Financieros:** Fachada aproximada: no hallé foto exterior.
- **Gestión Escolar, Subdirecciones y salones:** Fachada aproximada: no hallé foto exterior.
- **Salones:** Fachada aproximada: no hallé foto exterior.
- **Muro de escalada:** OSM lo llama Muro de Escalada. Forma aproximada.
- **Química Orgánica e Inorgánica:** Fachada aproximada: no hallé foto exterior.
- **Fisiología y Morfología:** Fachada aproximada: no hallé foto exterior.
- **Salones:** Fachada aproximada: no hallé foto exterior.
- **Laboratorios 13, módulo 1:** Fachada aproximada: no hallé foto exterior.
- **Laboratorios 13, módulo 2:** Fachada aproximada: no hallé foto exterior.
- **Laboratorios 13, módulo 3:** Fachada aproximada: no hallé foto exterior.
- **Laboratorios 13, módulo 4:** Fachada aproximada: no hallé foto exterior.
- **Cafetería:** Fachada aproximada: no hallé foto exterior.
- **Escalera de caracol del edificio 4:** La leyenda del plano cita la escalera de caracol del edificio 4; OSM traza un cuerpo circular en ese lugar.
- **Cuerpo circular junto al edificio 6:** Cuerpo circular de OSM entre los edificios 1 y 6. Forma aproximada.
- **Extensión y Apoyos Educativos, Servicio Social:** Fachada aproximada: no hallé foto exterior.
- **Edificio 27:** Fachada aproximada: no hallé foto exterior.
- **Edificio 28:** Fachada aproximada: no hallé foto exterior.
- **Bioterio Central:** Fachada aproximada: no hallé foto exterior.
- **Gimnasio de la ENCB:** Fachada aproximada: no hallé foto exterior.
- **Anexo del gimnasio:** Fachada aproximada: no hallé foto exterior.
- **Innovación Educativa y jefaturas de carrera:** Fachada aproximada: no hallé foto exterior.
- **Biblioteca, SEPI e Informática:** Fachada aproximada: no hallé foto exterior.
- **Paso cubierto de la Biblioteca:** OSM lo marca como cobertizo (building=shelter). Forma aproximada.
- **Calderas:** Fachada aproximada: no hallé foto exterior.
- **Cobertizo entre Calderas y Biblioteca:** OSM lo marca como cobertizo (building=shelter). Forma aproximada.
- **Subestación derivada de 500 kVA:** Fachada aproximada: no hallé foto exterior.
- **Subestación:** Fachada aproximada: no hallé foto exterior.
- **Insectario:** Fachada aproximada: no hallé foto exterior.
- **Bioterio de Bioquímica:** Fachada aproximada: no hallé foto exterior.
- **Contenedor de Basura:** Fachada aproximada: no hallé foto exterior.
- **Almacén Temporal de Residuos:** Fachada aproximada: no hallé foto exterior.
- **Incinerador:** Fachada aproximada: no hallé foto exterior.
- **Hidroneumático:** Fachada aproximada: no hallé foto exterior.
- **Cisterna:** Tanque circular en el plano oficial y en OSM.
- **C.Q.B. Química Orgánica:** Fachada aproximada: no hallé foto exterior.
- **Cárcamo:** Fachada aproximada: no hallé foto exterior.
- **Subestación principal de 500 kVA:** Fachada aproximada: no hallé foto exterior.
- **Piscicultura:** Fachada aproximada: no hallé foto exterior.
- **Biofísica y Laboratorio Central de Instrumentación:** Fachada aproximada: no hallé foto exterior.
- **Análisis Clínicos, Servicio Médico y Dental:** Fachada aproximada: no hallé foto exterior.
- **Becas, IMSS y Seguro:** Fachada aproximada: no hallé foto exterior.
- **Área de Producción de Tintas:** Fachada aproximada: no hallé foto exterior.
- **Sanitarios del área de Tintas:** Fachada aproximada: no hallé foto exterior.
- **Mini muro de escalada:** OSM lo llama Mini muro de Escalada. Forma aproximada.
- **Oficialía de Partes:** Fachada aproximada: no hallé foto exterior.
- **Reloj Checador:** Fachada aproximada: no hallé foto exterior.
- **Departamento de Microbiología:** Fachada aproximada: no hallé foto exterior.
- **Botánica y Zoología:** Fachada aproximada: no hallé foto exterior.
- **Parasitología, Inmunología y Factor de Transferencia:** Fachada aproximada: no hallé foto exterior.
- **Departamento de Bioquímica:** Fachada aproximada: no hallé foto exterior.
- **Cobertizo 1 de Bioquímica:** OSM lo marca como cobertizo (building=shelter). Forma aproximada.
- **Cobertizo 2 de Bioquímica:** OSM lo marca como cobertizo (building=shelter). Forma aproximada.
- **Colecciones:** Fachada aproximada: no hallé foto exterior.
- **Archivo Histórico:** Fachada aproximada: no hallé foto exterior.
- **Invernadero 44:** Invernadero en el plano oficial. Forma aproximada.
- **Invernadero 42, módulo 1:** OSM lo marca como cobertizo (building=shelter). Forma aproximada.
- **Invernadero 43, módulo 1:** Invernadero en el plano oficial. Forma aproximada.
- **Invernadero 43, módulo 2:** Invernadero en el plano oficial. Forma aproximada.
- **Invernadero 45:** Invernadero en el plano oficial. Forma aproximada.
- **Invernadero 46:** Invernadero en el plano oficial. Forma aproximada.
- **Subestación de 400 kVA:** Fachada aproximada: no hallé foto exterior.
- **Subestación receptora:** Fachada aproximada: no hallé foto exterior.

## Límites

- La leyenda deja en blanco los números 27 y 28.
- Los sótanos que cita el plano no se dibujan.
- Las construcciones que sólo detectan Google o Microsoft quedan sin identificar.
- Cada nivel mide 3.4 m por supuesto, salvo casetas y techumbres; ninguna altura se midió.
- La maqueta es plana. El 27 de diciembre se contrastaron acabados y suelo con [Esri World Imagery](referencia-aerea.json) a z19, conservando el dosel de Meta y WRI. [Resultados por zona](../generador-planteles/CONTRASTE_POR_ZONA.md). Falta verificación de campo.
