# ESIME Azcapotzalco · Contraste de 100 zonas

**4 de diciembre de 2026.** El frente público del plantel está en avenida de las Granjas 682, esquina con la calzada Azcapotzalco–La Villa. La ficha universitaria del SIC identifica ese domicilio. Su enlace de Google Maps apunta a otra posición. Para buscar la escuela conviene usar su nombre completo y verificar la avenida. [Ficha de la escuela en Google Maps](https://www.google.com/maps/search/?api=1&query=ESIME+Azcapotzalco&query_place_id=ChIJnxQ0k2X40YURskDxvPLgKlY) · [SIC 3590](https://sic.cultura.gob.mx/ficha.php?table=universidad&table_id=3590).

### Qué muestran los enlaces de Google Maps

Se abrieron los enlaces públicos de la escuela, la biblioteca y el registro de centros de trabajo. Los enlaces por coordenada devolvieron su destino y solicitaron JavaScript para mostrar el mapa. El enlace por identificador identifica el lugar según el directorio que lo publica. Las teselas, vistas de satélite y panorámicas de Street View quedaron sin inspección visual en esta consulta. Ninguna de las cien filas se atribuye a una panorámica de Google.

| Referencia | Destino del enlace o coordenada de contraste | Comparación con el centro del campus |
| --- | --- | --- |
| SIC 3590, universidad | 19.484103, −99.184167 | Aproximadamente 1,15 km al suroeste. El domicilio concuerda con el plantel y el punto discrepa. [Abrir el enlace del SIC](https://www.google.com/maps?q=19.484102777778000,-99.184166666667000). |
| SIC 8728, biblioteca | 19.456242, −99.153298 | Aproximadamente 4,30 km al sureste. Además, la ficha consigna Cuauhtémoc. Para ubicar la biblioteca se usó el edificio 4 que identifica el IPN. [Registro SIC](https://sic.gob.mx/ficha.php?table=otra_bib&table_id=8728) · [Enlace de Maps](https://www.google.com/maps?q=19.456242084634000,-99.153297901285000). |
| CCT 09DPN0078F | 19.490526, −99.174331 | A unos 140 m al norte-noreste del centro de referencia. Sirve para contrastar el entorno, sin identificar con precisión un acceso o edificio. [Registro de la CCT](https://escuelasmex.com/directorio/09DPN0078F/escuela-superior-de-ingenieria-mecanica-y-electrica-esime-azcapotzalco) · [Enlace de Maps](https://www.google.com/maps/search/?api=1&query=19.4905260,-99.1743310). |
| Centro cartográfico del plantel | 19.48930, −99.17467 | Referencia independiente para calcular las diferencias en línea recta. Objeto OSM 290432521. [Mapcarta, basado en OpenStreetMap](https://mapcarta.com/es/W290432521). |

El enlace nominal incorpora el identificador público `ChIJnxQ0k2X40YURskDxvPLgKlY` que acompaña a la dirección de la escuela en el [directorio de planteles del IPN](https://tiempoextramx.com/cadena/ipn). Los dos puntos discrepantes del SIC quedaron fuera de la geometría.

### Cómo leer las zonas

Cada fila corresponde a un lugar físico o a un grupo de recintos que la fuente sitúa conjuntamente. El ancla es un identificador de [mapa.js](mapa.js). En interiores permite seleccionar el edificio y la observación indica el piso o número de sala documentado. Las oficinas de un piso comparten huella exterior. La referencia a un anexo da la ubicación del conjunto, sin subdividirlo en salas arbitrarias. Las letras C, D, F, I, K, M y P remiten a las fuentes al final. O1 a O10 y OP identifican puntos cartográficos de comprobación.

## Llegadas, patios, deportes y servicios

Maps aporta el domicilio y puntos de referencia del conjunto. La imagen exterior de Protección Civil permite leer destinos en un poste, pero carece de posición y fecha de toma verificables. Los accesos, lotes y edificios auxiliares se distinguen en la lámina C. La sede deportiva del sótano se sustenta en K.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 001 | `entrada-principal` | Frente de la avenida de las Granjas | SIC y registro de la CCT comparten el número 682. C dibuja la avenida en el frente del acceso. |
| 002 | `entrada-principal` | Esquina con la calzada Azcapotzalco–La Villa | SIC identifica la intersección y C rotula la segunda vialidad. El ancla corresponde al sector de llegada. |
| 003 | `entrada-principal` | Umbral principal | C dirige la llamada de la entrada al frente del edificio 1. Su ancho y horario siguen sin medirse. |
| 004 | `entrada-estacionamiento` | Ingreso al estacionamiento de alumnos | C dedica otra llamada al paso vehicular, desplazado respecto del acceso principal. |
| 005 | `estacionamiento-alumnos` | Franja de estacionamiento estudiantil | C rotula la franja de coches detrás del conjunto de aulas y talleres. |
| 006 | `estacionamiento-motos` | Área de motocicletas | La llamada de C acaba en el costado del sector de los bloques académicos, hacia el edificio 6. |
| 007 | `estacionamiento-personal` | Estacionamiento de personal | C identifica el lote en el extremo de la lámina, más allá de la SEPI. |
| 008 | `estacionamiento-sepi` | Estacionamiento de personal de posgrado | C reserva un rótulo propio para el área al costado del conjunto SEPI. |
| 009 | `posgrado` | Estacionamiento mixto de personal y alumnos | C añade un rótulo mixto del lado opuesto de la SEPI. La referencia del modelo es el sector de posgrado, sin polígono individual para ese lote. |
| 010 | `jardin-central` | Sector ajardinado entre talleres y aulas prefabricadas | El verde continuo y las copas de árboles de C distinguen esta área de los edificios contiguos. |
| 011 | `edificio-3` | Poste exterior de orientación hacia el edificio 3 | En F se lee el edificio 3 junto con destinos como el 10 y el servicio médico. El ancla identifica un destino del poste. Su emplazamiento exacto queda sin determinar. |
| 012 | `edificio-3` | Área de kenpo karate | K sitúa este recinto en el sótano sur del 3 para los entrenamientos de 2024–2025. La convocatoria documenta el uso en ese periodo. |
| 013 | `lactancia` | Sala de lactancia | C señala el local cerca del edificio 1. El símbolo conserva la aproximación del croquis. |
| 014 | `deportivas` | Módulo prefabricado de Actividades Deportivas | La llamada de C apunta a un volumen propio, próximo al conjunto de música, química y gimnasio. |
| 015 | `quimica` | Laboratorio de química junto al sector deportivo | C coloca el rótulo junto a los edificios auxiliares. El sitio general también enumera química en un anexo, sin identificar ambos volúmenes como uno solo. |
| 016 | `musica` | Salón de música | C rotula una sala próxima al gimnasio y al módulo deportivo. |
| 017 | `gimnasio` | Nave del gimnasio | En C destaca la cubierta clara situada antes de la zona de la SEPI. |
| 018 | `prefabricadas` | Conjunto de aulas prefabricadas | C agrupa los módulos junto al edificio 7. El visor emplea una huella conjunta. |
| 019 | `naves` | Banda de naves de talleres | En C las cubiertas repetidas quedan entre los sectores de los edificios 2 y 3. El reparto interior de cada cubierta sigue abierto. |

## Edificio 1 · Gobierno, auditorio y servicios

Maps ofrece la referencia del campus. El punto independiente O1 respalda la identificación exterior del bloque. D e I localizan dependencias y señalización dentro de sus dos niveles.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 020 | `edificio-1` | Sala del auditorio | D sitúa la sala en planta baja y C la agrupa con los servicios del 1. |
| 021 | `edificio-1` | Espacio señalizado para silla de ruedas en el auditorio | I, página 17, registra la colocación de la señal en diciembre de 2025. El documento describe una zona para público dentro de la sala. |
| 022 | `edificio-1` | Consultorio del servicio médico | D lo ubica en planta baja. F muestra una flecha exterior con su nombre y M registra adecuaciones en sus accesos. |
| 023 | `edificio-1` | Oficina de Protección Civil | D la ubica en planta baja. La convocatoria reproducida en I la refiere junto a la sala de Consejo. |
| 024 | `edificio-1` | Sala de Consejo | La indicación de I para encontrar la oficina de Protección Civil cita esta sala contigua. |
| 025 | `edificio-1` | Arranque de la escalera | I, página 17, consigna un directorio de ambos niveles colocado en este punto en noviembre de 2025. |
| 026 | `edificio-1` | Dirección de la escuela | D indica planta alta. El directorio de la escalera constituye una referencia para el visitante. |
| 027 | `edificio-1` | Decanato | D enumera esta oficina entre las dependencias de la planta alta. |
| 028 | `edificio-1` | Recursos Financieros | D sitúa la dependencia en el nivel superior del bloque de gobierno. |
| 029 | `edificio-1` | Orientación Juvenil | D asigna la atención de Orientación Juvenil a la planta alta del 1. |

## Edificios 2 y 3 · Aulas y talleres

Los puntos O2 y O3 identifican volúmenes distintos en la cartografía abierta. La consulta pública de Maps no resolvió los interiores. D asigna los niveles y laboratorios, y M aporta precedentes de los trabajos realizados.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 030 | `edificio-2` | Salones 200–219 | D los agrupa en la planta baja del 2. |
| 031 | `edificio-2` | Salones 220–240 | El grupo superior de D comienza en el 220, por encima del grupo 200–219. |
| 032 | `edificio-2` | Laboratorio de neumática | D lo incluye en planta baja. M, en su apartado de infraestructura física, registra la ampliación del espacio. |
| 033 | `edificio-2` | Laboratorio de robótica | D identifica la instalación en la planta baja del 2. Los clubes tienen otra referencia en el anexo A. |
| 034 | `edificio-2` | Laboratorio eléctrico y electrónico | La ficha del 2 en D reúne ambas disciplinas en un laboratorio del nivel inferior. |
| 035 | `edificio-2` | Laboratorio CAD/CAM | D lo asocia al bloque de manufactura del 2. Las salas CAD 1 y 2 se enumeran en el edificio 4. |
| 036 | `edificio-2` | Laboratorio CNC | D ubica el recinto en planta baja. La memoria M también consigna laboratorios de CNC. |
| 037 | `edificio-2` | Aula 4.0 | D usa esta denominación dentro del 2, en la relación de la planta baja. |
| 038 | `edificio-2` | Laboratorio de interfases | Figura como recinto diferenciado en el mismo nivel que robótica y neumática según D. |
| 039 | `edificio-2` | Área de manufactura integrada por computadora | D identifica este espacio del 2 dentro de la relación de planta baja. |
| 040 | `edificio-3` | Salones 300–306 | D asigna a la planta baja esta serie de aulas junto a los talleres. |
| 041 | `edificio-3` | Salones 307–315 | D continúa la numeración en planta alta. I documenta la entrega de la sección de salones en 2025. |
| 042 | `edificio-3` | Laboratorio de térmicas | D lo coloca en el nivel inferior del 3. |
| 043 | `edificio-3` | Taller de fundición | D lo incluye en planta baja. La señal exterior de F también dirige al laboratorio de fundición. |
| 044 | `edificio-3` | Taller de forja | El directorio D lo ubica en planta baja y M vuelve a nombrar el sector de forja. |
| 045 | `edificio-3` | Laboratorio de hidráulica | D lo localiza en planta baja del 3, dentro del grupo de talleres de este edificio. |

## Edificio 4 · Biblioteca, cómputo y física

El marcador de biblioteca del SIC queda a unos 4,30 km de la referencia del campus. O4 sí identifica el bloque académico que D asigna a la biblioteca. Las dependencias interiores proceden de D y M, sin ubicaciones de estanterías o puertas deducidas de Maps.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 046 | `edificio-4` | Zona de lectura y consulta de la biblioteca | D ubica la biblioteca en planta baja y M, página 13 del PDF, distingue los espacios para consulta y lectura. |
| 047 | `edificio-4` | Entrepiso de la biblioteca | M registra el mezanine como sector propio de la biblioteca. El ancla exterior sigue siendo el 4. |
| 048 | `edificio-4` | Zona de reparación de libros | M relaciona el área de reparaciones con los trabajos en la biblioteca. La posición dentro de la sala queda por levantar. |
| 049 | `edificio-4` | Laboratorio de cómputo | D lo identifica en el primer piso del 4. |
| 050 | `edificio-4` | Laboratorio de proyecto mecánico | D lo sitúa también en el primer piso, dentro del bloque de academias y laboratorios. |
| 051 | `edificio-4` | Laboratorio de diseño automotriz | D incluye el recinto en el primer piso. El laboratorio de sistemas automotrices del edificio 5 tiene otra ficha. |
| 052 | `edificio-4` | Sala CAD 2 | D la asigna al primer piso. |
| 053 | `edificio-4` | Sala CAD 1 | D la asigna al segundo piso, un nivel por encima de CAD 2. |
| 054 | `edificio-4` | Unidad de Informática | D localiza la unidad en el segundo piso del 4. |
| 055 | `edificio-4` | Aula 402 | D individualiza este salón en el segundo piso. |
| 056 | `edificio-4` | Laboratorio de Física Clásica I | D lo enumera en el tercer piso, por encima de la Unidad de Informática. |
| 057 | `edificio-4` | Laboratorio de electricidad y magnetismo | D ubica este laboratorio de docencia de física en el tercer piso. |
| 058 | `edificio-4` | Salones 403–408 | D sitúa esta serie en el tercer piso, junto con los laboratorios de física. |

## Edificio 5 y anexo A · Ingeniería y clubes

La referencia O5 aproxima el bloque principal. La distribución de sus dos niveles procede de D y la localización de los clubes en un anexo, de C. El pin del campus no distingue ambos espacios.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 059 | `edificio-5` | Laboratorio de materiales | D asigna la instalación de ciencia de los materiales a la planta baja del 5. |
| 060 | `edificio-5` | Laboratorio de mecánica y vibraciones | D lo enumera en el nivel inferior como un laboratorio propio. |
| 061 | `edificio-5` | Laboratorio de sistemas automotrices | D lo ubica en planta baja del 5, distinto del laboratorio de diseño en el 4. |
| 062 | `edificio-5` | Cubículos docentes de planta baja | D señala el sector de cubículos en el nivel de los laboratorios. |
| 063 | `edificio-5` | Aula Siglo XXI | D ubica el aula en la planta alta. |
| 064 | `edificio-5` | Cubículos docentes de planta alta | D consigna un segundo sector de cubículos en el nivel del Aula Siglo XXI. |
| 065 | `anexo-a` | Laboratorio de análisis de esfuerzos | C identifica la sede del análisis experimental de esfuerzos en el anexo A. M también menciona el laboratorio. |
| 066 | `anexo-a` | Sector de clubes de robótica y mecatrónica | C asocia los dos clubes al anexo A. El interior se mantiene agrupado al nivel del anexo. |

## Edificio 6 · Atención escolar

O6 permite distinguir este bloque del 5. El vestíbulo está documentado en una fotografía de M y las oficinas en D. Google Maps no ofreció una posición para las ventanillas.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 067 | `edificio-6` | Vestíbulo de exposiciones | M, página 7 del PDF, identifica el vestíbulo del 6 al describir e ilustrar la iluminación destinada a las exposiciones. |
| 068 | `edificio-6` | Titulación | D sitúa el área de trámites de titulación en planta baja. |
| 069 | `edificio-6` | Gestión Escolar | D ubica la atención escolar en planta baja. M menciona además su archivo. |
| 070 | `edificio-6` | Servicios Estudiantiles | D indica planta baja para este departamento. |
| 071 | `edificio-6` | Subdirección Académica | D indica planta alta para la subdirección, por encima de los servicios de atención. |
| 072 | `edificio-6` | Salones 600–605 | D agrupa las seis aulas en la planta alta del 6. |

## Edificios 7 y 8 · Lenguas y metrología

La lámina C ubica el 7 junto a los prefabricados y el 8 junto a los bloques de talleres. O8 aporta una referencia exterior para el 8. El pin público de Maps no determina el nivel del CELEX ni el del laboratorio.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 073 | `edificio-7` | Cafetería | D sitúa el servicio en planta baja del 7 y C rotula el edificio en el conjunto del CELEX. |
| 074 | `edificio-7` | Capital Humano | D coloca el departamento en la misma planta que la cafetería. |
| 075 | `edificio-7` | Salones de idiomas 701–705 | D identifica las cinco aulas en planta alta. La página del CELEX documenta los cursos de idiomas de la unidad. |
| 076 | `edificio-7` | Control Escolar del CELEX | D lo asigna a planta alta del 7. Gestión Escolar del plantel tiene su sede en el 6. |
| 077 | `edificio-7` | Coordinación Académica del CELEX | D ubica esta coordinación en la planta alta del centro de lenguas. |
| 078 | `edificio-8` | Laboratorio de metrología | C identifica el edificio 8 y D coloca el laboratorio en planta baja. |
| 079 | `edificio-8` | Aulas de la planta alta | D reserva el nivel superior para salones de clase y no publica una serie numérica para ellos. |

## Edificio 10 · Recursos materiales, aulas y posgrado

O10, O4 y O5 son consistentes con el orden transversal 4–10–5 de C. La ficha de Google Maps del plantel carece de información por nivel. D da los intervalos de salones y P individualiza dos usos que la lista general de aulas engloba.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 080 | `edificio-10` | Almacén | D ubica el almacén en el sótano del 10. |
| 081 | `edificio-10` | Departamento de Recursos Materiales | D sitúa la dependencia en el sótano, junto al sector de almacén. |
| 082 | `edificio-10` | Primer tramo de aulas 1001–1003 | D coloca la serie 1001–1006 en el primer piso. Estos tres salones preceden al laboratorio 1004. |
| 083 | `edificio-10` | Laboratorio 1004 | P identifica aquí la instalación de mecánica de fluidos y transferencia de calor. El número corresponde al primer piso en D. |
| 084 | `edificio-10` | Salones 1007–1012 | D los asigna al segundo piso del 10. |
| 085 | `edificio-10` | Cubículo 1016 | P identifica este salón en la sección de cubículos. Su número corresponde al tercer piso en D. |
| 086 | `edificio-10` | Salones 1019–1024 | D agrupa estas seis aulas en el cuarto piso del bloque. |

## SEPI · Oficinas, aulas y laboratorios

El punto OP identifica el sector de posgrado. P publica números de plano para estos recintos. La lectura pública de Maps no expuso vistas ni pasillos interiores de la SEPI.

| Zona | Ancla del visor | Lugar o subsector | Observación y evidencia |
| ---: | --- | --- | --- |
| 087 | `posgrado` | Jefatura de la SEPI | El plano de gobierno P la marca con el 1 en planta alta. |
| 088 | `posgrado` | Departamento de Posgrado | El número 3 de P corresponde a este departamento en la planta alta. |
| 089 | `posgrado` | Departamento de Investigación | P asigna el número 5 a su oficina en la planta alta. |
| 090 | `posgrado` | Laboratorio de medio granular | P lo identifica con el número 35, en planta alta. |
| 091 | `posgrado` | Laboratorio de fuerza atómica | P señala el 36 en la planta alta. El laboratorio de medio granular tiene el número anterior. |
| 092 | `posgrado` | Aulas superiores 1 y 2 | P agrupa estas dos aulas bajo los números 37 y 38 de planta alta. |
| 093 | `posgrado` | Sector de aulas 1 a 3 de planta baja | P distingue este segundo grupo con los números 39 a 41. |
| 094 | `posgrado` | Sala de usos múltiples | P localiza la sala número 42 en planta baja. |
| 095 | `posgrado` | Laboratorio de manufactura sostenible | P lo identifica como 43, en planta baja. |
| 096 | `posgrado` | Laboratorio de termofluidos | P le asigna el 44. El laboratorio del salón 1004 pertenece al edificio 10. |
| 097 | `posgrado` | Laboratorio de ingeniería de materiales | P sitúa el 45 en la planta baja de posgrado. |
| 098 | `posgrado` | Laboratorio de biomodelado y simulación | P relaciona el número 46 de planta baja con estas dos líneas de trabajo. |
| 099 | `posgrado` | Laboratorio de mecatrónica y dispositivos médicos | P identifica su recinto con el 47 en planta baja. |
| 100 | `posgrado` | Laboratorio de dispositivos optoelectrónicos y sensores | P asigna el 48 a este último recinto de la serie de laboratorios de planta baja. |

## Fuentes y puntos independientes

- **C.** El croquis ilustrado del IPN sitúa los edificios, áreas exteriores, anexo, entradas y lotes de estacionamiento. [Lámina oficial](https://www.esimeazc.ipn.mx/assets/files/esimeazc/img/instalaciones/mapa33.jpg).
- **D.** El directorio general de la unidad distribuye salones, laboratorios y servicios por edificio y nivel. El sitio del CELEX precisa la oferta de lenguas. [Instalaciones](https://www.esimeazc.ipn.mx/conocenos/instalaciones.html) · [CELEX](https://www.esimeazc.ipn.mx/servicios/celex.html).
- **F.** Fotografía del plantel publicada por Protección Civil. Se observa un poste exterior con indicaciones a los edificios 10 y 3, la biblioteca, el servicio médico y fundición. No se conoce la orientación desde la que se tomó. [Fotografía del IPN](https://www.esimeazc.ipn.mx/assets/files/esimeazc/img/Proteccion%20Civil/img-20250115-wa0041.jpg).
- **I.** Informe de actividades 2025 de ESIME Azcapotzalco. La página 17 documenta las labores de señalización del edificio 1. El informe incluye la referencia a Protección Civil junto a la sala de Consejo y la entrega de la sección de salones del 3. [Informe 2025](https://www.dev.desarrolloweb.ipn.mx/assets/files/esimeazc/assets/docs/informe-2025ea-comp.pdf#page=17).
- **K.** La Dirección de Actividades Deportivas identifica expresamente el sótano sur del edificio 3 de ESIME Azcapotzalco como una de las sedes de la convocatoria. [Entrenamientos de karate, edición 2025](https://www.ipn.mx/assets/files/deportes/docs/2024/Convocatorias/centrenamientos-karate24.pdf#page=1).
- **M.** Memoria anual de ESIME Azcapotzalco de 2023. Las páginas 7–8 y 13 del PDF describen intervenciones en el vestíbulo del edificio 6, biblioteca, servicio médico y laboratorios. Se usan como constancia fechada. [Memoria 2023](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/esime-azc.pdf#page=7).
- **P.** La SEPI publica el directorio numerado de sus instalaciones por planta y, por separado, dos recintos en el edificio 10. [Instalaciones de posgrado](https://www.sepi.esimeazc.ipn.mx/con%C3%B3cenos/instalaciones.html).

Los siguientes puntos exteriores se consultaron como comprobación independiente de las posiciones relativas. Corresponden a la base de OpenStreetMap presentada por Mapcarta. El plano del visor conserva las coordenadas locales del croquis institucional. © colaboradores de OpenStreetMap, datos bajo ODbL. [Atribución y licencia](https://www.openstreetmap.org/copyright).

| Referencia | Punto de comprobación | Latitud, longitud |
| --- | --- | --- |
| O1 | [Edificio 1](https://mapcarta.com/es/W353889872) | 19.49011, −99.17402 |
| O2 | [Edificio 2](https://mapcarta.com/es/W352202056) | 19.48962, −99.17454 |
| O3 | [Edificio 3](https://mapcarta.com/es/W352202057) | 19.48947, −99.17530 |
| O4 | [Edificio 4](https://mapcarta.com/es/W352202058) | 19.48858, −99.17534 |
| O5 | [Edificio 5](https://mapcarta.com/es/W353889875) | 19.48858, −99.17474 |
| O6 | [Edificio 6](https://mapcarta.com/es/W353889876) | 19.48838, −99.17434 |
| O8 | [Edificio 8](https://mapcarta.com/es/W353889878) | 19.48913, −99.17416 |
| O10 | [Edificio 10](https://mapcarta.com/es/W352202059) | 19.48857, −99.17504 |
| OP | [Posgrado](https://mapcarta.com/es/W353892326) | 19.48921, −99.17322 |
