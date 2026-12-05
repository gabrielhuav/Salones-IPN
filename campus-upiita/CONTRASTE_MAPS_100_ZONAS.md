# UPIITA · Contraste cartográfico de 100 zonas

Se revisaron **32 sectores exteriores y 68 recintos interiores distintos**. Para los exteriores, el enlace de Google Maps corresponde al punto local de la fila. Para cada interior, el enlace señala el edificio completo y la clave del IPN permite encontrar el recinto en su lámina. Dos locales superpuestos en planta se distinguen por su nivel y su clave.

## Qué se pudo comprobar

- **Google Maps.** La página oficial del Laboratorio de Inteligencia Geoespacial y Cómputo Móvil enlaza la ficha de UPIITA. Se recuperaron el nombre del plantel y el identificador `0x85d1f9c228b343cf:0x2f403a140132e3e7` del mapa incrustado. El Sistema de Información Cultural enlaza el punto 19.51132794, −99.12656664. La respuesta a ese enlace solicita JavaScript. [Ficha del plantel](https://www.google.com/maps?cid=3404785175885964263) · [Enlace que publica el laboratorio](https://labcomputomovil.upiita.ipn.mx/contacto.html) · [Ficha del SIC](https://sic.cultura.gob.mx/ficha.php?disciplina=&table=universidad&table_id=3602)
- **Visibilidad.** Se consultaron en Google Maps los 32 puntos exteriores y los siete puntos de edificio de las tablas. Ninguna de esas 39 consultas devolvió imágenes. El enlace de Street View de la entrada tampoco devolvió un panorama. El recorrido del IPN respondió con su portada y el botón «Comenzar». La fecha y cobertura de las imágenes, el aspecto de las fachadas, el mobiliario, la condición de los accesos y los interiores quedan sin corroboración visual directa. [Street View en el sector de entrada](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=19.510174%2C-99.125761) · [Recorrido institucional 360°](https://tour.upiita.ipn.mx/upiita-360/)
- **Evidencia espacial.** Las observaciones de forma en las filas 1 a 32 proceden de las huellas y ejes de OpenStreetMap. Los nombres escolares se cotejaron con el plano general. Cada par `x, y` cae dentro del polígono identificado en `mapa.js`. Las referencias «izquierda», «inferior» y «superior» describen la pantalla de planta con el noreste hacia arriba. [Correspondencia entre IDs y objetos OSM](FUENTES.md) · [Mapa general del IPN](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=1)
- **Evidencia interior.** Cada clave de las filas 33 a 100 corresponde a una estancia del directorio de 2025. Dos números de un mismo laboratorio cuentan una sola vez cuando el IPN los agrupa. PB significa planta baja y P1 primer piso. En LC se mantiene la indicación del sector norte o sur porque algunas numeraciones se repiten. El sitio del Laboratorio de Cómputo Móvil aporta una ubicación más precisa para LC-110. [Aulas](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=2) · [LC Sur](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=6) · [LC Norte](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=7) · [Gobierno](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=8) · [Pesados](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=9)

## Sectores exteriores

| N.º | Zona física | ID y punto local en Google Maps | Observación contrastada con la cartografía |
| ---: | --- | --- | --- |
| 1 | Superficie de entrada | `acceso-peatonal` · [754, 570](https://www.google.com/maps?q=19.510174,-99.125761) | El paso peatonal ocupa una pieza triangular junto a la cafetería. |
| 2 | Remate inferior de la entrada | `acceso-peatonal` · [775, 589](https://www.google.com/maps?q=19.510076,-99.125750) | Extremo del paso contiguo al tramo casi horizontal del contorno escolar. |
| 3 | Instalación de bicicletas | `bicicletas` · [741, 455](https://www.google.com/maps?q=19.510501,-99.125514) | El recinto aparece junto al paso peatonal y al costado de Gobierno. |
| 4 | Extremo estrecho del recinto ciclista | `bicicletas` · [760, 434](https://www.google.com/maps?q=19.510511,-99.125411) | La arista oblicua reduce el ancho del recinto hacia su punta superior. |
| 5 | Cafetería cartografiada | `cafeteria` · [663, 577](https://www.google.com/maps?q=19.510367,-99.126026) | Huella independiente entre la franja de estacionamiento y el paso peatonal. La guía enumera una cafetería con el 8. |
| 6 | Anexo CAE | `cae` · [172, 607](https://www.google.com/maps?q=19.511431,-99.127437) | El cuerpo largo queda al otro lado del borde del estacionamiento. |
| 7 | Portón vehicular | `salida-vehicular` · [240, 586](https://www.google.com/maps?q=19.511327,-99.127200) | El eje de circulación cambia de dirección en el punto de la reja registrado por OSM. |
| 8 | Ramal interno de la salida | `salida-vehicular` · [310, 580](https://www.google.com/maps?q=19.511180,-99.126994) | Tramo entre el estacionamiento y el portón, anterior al quiebre de la vialidad. |
| 9 | Ramal externo de la salida | `salida-vehicular` · [330, 602](https://www.google.com/maps?q=19.511077,-99.126994) | El otro brazo de la vialidad se separa del borde del estacionamiento. |
| 10 | Enlace hacia UPIBI, lado interior | `enlace-upibi` · [103, 568](https://www.google.com/maps?q=19.511692,-99.127529) | Entra al área cartografiada de estacionamiento. OSM identifica el paso entre las dos unidades. |
| 11 | Enlace hacia UPIBI, borde del predio | `enlace-upibi` · [58, 565](https://www.google.com/maps?q=19.511805,-99.127644) | El tramo visible termina donde cruza la orilla de la superficie de aparcamiento. |
| 12 | Aparcamiento frente a A1 | `estacionamiento` · [475, 471](https://www.google.com/maps?q=19.511078,-99.126278) | Esta parte del polígono toca el lado largo de A1. |
| 13 | Aparcamiento, tramo hacia la entrada | `estacionamiento` · [530, 575](https://www.google.com/maps?q=19.510682,-99.126383) | La franja se prolonga casi hasta la cafetería y comparte borde con el recinto escolar. |
| 14 | Aparcamiento lateral de A3 | `estacionamiento` · [110, 520](https://www.google.com/maps?q=19.511800,-99.127392) | Ala ancha entre A3 y el costado oblicuo del contorno. |
| 15 | Aparcamiento, extremo junto al área verde | `estacionamiento` · [92, 433](https://www.google.com/maps?q=19.512066,-99.127228) | El giro de la franja marca la transición entre el suelo verde y el aparcamiento. |
| 16 | Jardín al extremo de A3 | `jardin-a3` · [372, 520](https://www.google.com/maps?q=19.511191,-99.126678) | Franjas verde y vehicular lindan con el extremo corto del edificio. |
| 17 | Jardín entre A2 y LC | `jardin-a2` · [500, 297](https://www.google.com/maps?q=19.511469,-99.125783) | Área verde pequeña entre las huellas académicas. Uno de sus bordes está simplificado. |
| 18 | Área verde detrás de Pesados | `verde-exterior` · [726, 90](https://www.google.com/maps?q=19.511478,-99.124660) | La cartografía de uso del suelo continúa desde Pesados hasta la punta del conjunto. |
| 19 | Área verde entre A3 y A4 | `verde-exterior` · [270, 445](https://www.google.com/maps?q=19.511622,-99.126772) | Superficie abierta delimitada por el jardín cartografiado y las franjas de ambos edificios. |
| 20 | Franja verde junto a Gobierno | `verde-exterior` · [754, 330](https://www.google.com/maps?q=19.510793,-99.125172) | Banda estrecha entre Gobierno y el borde exterior del conjunto. |
| 21 | Retorno corto de A1 | `a1` · [541, 404](https://www.google.com/maps?q=19.511097,-99.125934) | Saliente del cuerpo de aulas en el extremo opuesto al tramo largo de la huella. |
| 22 | Retorno corto de A2 | `a2` · [548, 288](https://www.google.com/maps?q=19.511381,-99.125630) | Extremo de la barra que rebasa la alineación del resto de la fachada. |
| 23 | Retorno de A3 junto al jardín | `a3` · [339, 497](https://www.google.com/maps?q=19.511327,-99.126712) | El saliente de la huella forma el borde que mira al jardín de A3. |
| 24 | Contacto de A4 con LC | `a4` · [341, 383](https://www.google.com/maps?q=19.511617,-99.126427) | El extremo corto de A4 se prolonga por debajo del alineamiento de la barra principal. |
| 25 | Unión exterior de LC y A4 | `lc` · [364, 347](https://www.google.com/maps?q=19.511656,-99.126276) | Los contornos comparten una arista. La geometría no ubica una puerta de paso. |
| 26 | Extremo de LC frente a Gobierno | `lc` · [505, 340](https://www.google.com/maps?q=19.511346,-99.125875) | Testero de la barra de laboratorios orientado hacia el bloque administrativo. |
| 27 | Frente de Gobierno hacia LC | `eg` · [591, 346](https://www.google.com/maps?q=19.511131,-99.125655) | Costado largo próximo al extremo de LC. |
| 28 | Frente de Gobierno hacia la entrada | `eg` · [652, 404](https://www.google.com/maps?q=19.510839,-99.125631) | La arista de este lado mira al sector de bicicletas y al paso de entrada. |
| 29 | Extremo de Pesados hacia las aulas | `ep` · [583, 167](https://www.google.com/maps?q=19.511612,-99.125238) | Extremo corto del laboratorio, del lado más próximo a A2. |
| 30 | Lado de Pesados hacia Gobierno | `ep` · [646, 201](https://www.google.com/maps?q=19.511377,-99.125150) | Arista larga del rectángulo que mira al edificio administrativo. |
| 31 | Extremo de A1 hacia los bloques de la izquierda | `a1` · [417, 421](https://www.google.com/maps?q=19.511342,-99.126313) | Escalonamiento en el extremo de la huella opuesto al retorno corto. |
| 32 | Extremo libre de A4 | `a4` · [207, 354](https://www.google.com/maps?q=19.512003,-99.126721) | Testero alejado de LC, reconocible por el pequeño entrante de la huella. |

## Recintos por edificio

La referencia «p.» en la última columna indica la página del PDF. El enlace «edificio» lleva al punto de la huella en Google Maps. Las coordenadas individuales de puertas y cuartos no están disponibles en estas fuentes.

| N.º | Recinto | ID del mapa y sector del IPN | Observación y lámina institucional |
| ---: | --- | --- | --- |
| 33 | Aula de la planta baja | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-100 | Primera clave de aulas en la franja inferior. (p. 2) |
| 34 | Sala docente A-101 | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-101 | La lámina distingue este local de las aulas contiguas. (p. 2) |
| 35 | Aula A-106 | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-106 | Cierra la serie de la planta baja de A1. (p. 2) |
| 36 | Aula Magna | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-110 | El posgrado dispone aquí de su aula magna. (p. 2) |
| 37 | Unidad de Tecnología Educativa | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-114 | El directorio identifica esta estancia con las siglas UTE y CV. (p. 2) |
| 38 | Aula de posgrado | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-120 | Abre la serie del nivel superior. (p. 2) |
| 39 | Aula A-126 | [`a1` · edificio](https://www.google.com/maps?q=19.511179,-99.126172) · A-126 | Último recinto rotulado de la serie superior. (p. 2) |
| 40 | Desarrollo de proyectos | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-200 | Laboratorio para proyectos y desarrollo tecnológico en la planta inferior. (p. 3) |
| 41 | Cómputo 4 | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-203 | Esta sala comparte nivel con los laboratorios CIM. (p. 3) |
| 42 | Laboratorio TECAV | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-204 | El plano de 2025 utiliza la denominación TECAV. (p. 3) |
| 43 | Primer recinto CIM | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-205 | La guía distingue dos claves sucesivas de CIM. (p. 3) |
| 44 | Segundo recinto CIM | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-206 | Local independiente de A-205 en la misma planta. (p. 3) |
| 45 | Préstamo de equipo | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-210 | Sala de préstamo en la franja intermedia del edificio. (p. 3) |
| 46 | Multimedia | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-214 | Sala del primer piso distinta de los cómputos numerados. (p. 3) |
| 47 | Custodia de bienes de UDI | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-215 | Su clave y función aparecen en la edición de 2025. (p. 3) |
| 48 | Sala docente de A2 | [`a2` · edificio](https://www.google.com/maps?q=19.511631,-99.125743) · A-220 | La lámina de 2025 asigna este local superior a profesores. (p. 3) |
| 49 | Electrónica 3 | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-300 | Laboratorio en la planta baja de A3. (p. 4) |
| 50 | Robótica y televisión interactiva | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-303 | El salón agrupa ambos campos de trabajo. (p. 4) |
| 51 | SASMEX | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-304 | La edición de 2025 identifica aquí el laboratorio del posgrado. (p. 4) |
| 52 | Caracterización de materiales | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-305 | Se trabaja en caracterización eléctrica y estructural. (p. 4) |
| 53 | Síntesis química | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-306 | Laboratorio de posgrado en la misma planta que A-305. (p. 4) |
| 54 | Sala de préstamo de A3 | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-310 | El nivel intermedio arranca con el local de préstamo. (p. 4) |
| 55 | Cómputo 9 | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-314 | Sala ubicada en la serie intermedia de A3. (p. 4) |
| 56 | Sala de juntas | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-315 | El plano de 2025 la asigna al posgrado. (p. 4) |
| 57 | Sala docente de A3 | [`a3` · edificio](https://www.google.com/maps?q=19.511400,-99.126968) · A-320 | Recinto de profesores en la franja superior. (p. 4) |
| 58 | Imagen y señales | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-400 | Laboratorio de posgrado dedicado al procesamiento de señales e imagen. (p. 5) |
| 59 | Fenómenos cuánticos | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-401 | Laboratorio de posgrado en el sector inferior. (p. 5) |
| 60 | Fototérmica | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-402 | El plano asigna esta clave al laboratorio de estudios fototérmicos. (p. 5) |
| 61 | Nanomateriales | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-403 | Recinto de posgrado de materiales y nanotecnología. (p. 5) |
| 62 | Trabajo terminal de Mecatrónica | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-405 | Uno de los locales de trabajos terminales de esta planta. (p. 5) |
| 63 | Sala de estudiantes de posgrado | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-410 | Local en la franja intermedia de A4. (p. 5) |
| 64 | Sistemas complejos | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-413 | Laboratorio distinguido de las salas que lo rodean. (p. 5) |
| 65 | Sala de estudiantes de maestría | [`a4` · edificio](https://www.google.com/maps?q=19.511871,-99.126555) · A-422 | La guía de 2025 precisa el grupo que usa esta sala superior. (p. 5) |
| 66 | Química y biología | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-100/101 | Dos claves identifican un mismo laboratorio en el ala sur. (p. 6) |
| 67 | Física I | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-102 | El ala sur reúne los dos laboratorios de física en locales contiguos. (p. 6) |
| 68 | Física II | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-103 | El segundo laboratorio de física cuenta con clave propia. (p. 6) |
| 69 | Biblioteca, sector sur | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-104 | El espacio bibliotecario tiene también una referencia en el ala norte. (p. 6) |
| 70 | Red de Género | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-105 | La guía asigna esta clave a la Red de Género. (p. 6) |
| 71 | Cómputo Móvil | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-110 | La página del laboratorio precisa el ala poniente-sur junto a Telemática. (p. 6) |
| 72 | Robótica de competencia | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Sur · LC-124 | Laboratorio de robótica y agentes inteligentes en la sección superior. (p. 6) |
| 73 | Biblioteca, sector norte | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Norte · LC-106 a 109 | La lámina norte agrupa estos recintos bajo un solo uso. (p. 7) |
| 74 | Proyectos vinculados y seminarios | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Norte · LC-116 | Coordinación situada en el sector norte de LC. (p. 7) |
| 75 | CELEX | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Norte · LC-119 | En la edición de 2025 aparece bajo la clave LC-119. (p. 7) |
| 76 | Telecomunicaciones | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Norte · LC-121/122 | La guía agrupa las dos claves en un solo laboratorio del ala norte. (p. 7) |
| 77 | Neumática y control | [`lc` · edificio](https://www.google.com/maps?q=19.511506,-99.126083) · Norte · LC-128/129 | Ambas claves identifican un laboratorio de procesos en el sector norte. (p. 7) |
| 78 | Atención médica, psicológica y dental | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-001 | Servicios de atención agrupados en la planta baja de Gobierno. (p. 8) |
| 79 | Actividades culturales y deportivas | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-003 | Recinto del área cultural y deportiva. (p. 8) |
| 80 | Servicios estudiantiles | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-004 | Departamento de atención a estudiantes en la planta baja. (p. 8) |
| 81 | Bolsa de trabajo | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-005 | El directorio distingue esta oficina de los servicios estudiantiles. (p. 8) |
| 82 | Gestión Escolar | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-007 | Ubicación de la atención escolar en el cuerpo de Gobierno. (p. 8) |
| 83 | Decanato | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-008 | Oficina que precede al local asignado a la asistencia del Decanato. (p. 8) |
| 84 | Subdirección Administrativa | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-010 | Oficina administrativa del nivel de acceso. (p. 8) |
| 85 | Auditorio | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · PB · EG-015 | Sala de actos en la planta baja de Gobierno. (p. 8) |
| 86 | Unidad de Informática | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · P1 · EG-100 | La guía la sitúa en el primer piso. (p. 8) |
| 87 | Sala de Consejo | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · P1 · EG-103 | Sala de sesiones distinta de la Dirección. (p. 8) |
| 88 | Dirección | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · P1 · EG-108 | Despacho en el primer nivel sobre planta baja. (p. 8) |
| 89 | Coordinación de Laboratorios | [`eg` · edificio](https://www.google.com/maps?q=19.510995,-99.125479) · P1 · EG-120 | La edición de 2025 incluye esta coordinación en el primer piso. (p. 8) |
| 90 | Robótica industrial | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-01 | Laboratorio de la planta de acceso de Pesados. (p. 9) |
| 91 | Manufactura básica | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-02 | Sala distinta a la dedicada a manufactura avanzada. (p. 9) |
| 92 | Manufactura avanzada | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-03 | El plano identifica la siguiente etapa formativa con otra clave. (p. 9) |
| 93 | Metrología | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-04 | Laboratorio de medición en planta baja. (p. 9) |
| 94 | Biomimética | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-05 | El plano de 2025 asigna esta clave a biomimética. (p. 9) |
| 95 | Trabajo terminal de Mecatrónica en Pesados | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-06 | Local para proyectos terminales de la especialidad. (p. 9) |
| 96 | Manufactura asistida por computadora | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-08 | Espacio de manufactura de la Red de Expertos. (p. 9) |
| 97 | Consultorio | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · PB · EP-09 | Segundo local médico identificado en la revisión, dentro de Pesados. (p. 9) |
| 98 | Cálculo y simulación 2 | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · P1 · EP-101 | Uno de los dos laboratorios de simulación del primer piso. (p. 9) |
| 99 | Bioingeniería | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · P1 · EP-103 | El plano de 2025 asigna este espacio a bioingeniería. (p. 9) |
| 100 | Cómputo 10 | [`ep` · edificio](https://www.google.com/maps?q=19.511464,-99.125087) · P1 · EP-104 | Sala de cómputo del primer piso de Pesados. (p. 9) |

## Ajustes derivados del contraste

Se precisó en la ficha de LC que Cómputo Móvil corresponde a LC-110 y que el propio laboratorio sitúa su sede en el ala poniente-sur. La ficha de A3 incorpora la identificación de SASMEX en A-304 documentada en 2025. En la cafetería figuran por separado el nombre del establecimiento cartografiado y el número de referencia de la guía. No se pudo verificar una correspondencia de puerta o superficie entre ambos. [Contacto del laboratorio](https://labcomputomovil.upiita.ipn.mx/contacto.html) · [A3 en la edición 2025](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf#page=4) · [Establecimiento en OSM](https://www.openstreetmap.org/way/167558026)

Cartografía © colaboradores de OpenStreetMap. [Licencia de los datos](https://www.openstreetmap.org/copyright)
