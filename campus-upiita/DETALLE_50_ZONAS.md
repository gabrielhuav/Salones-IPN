# UPIITA · Detalle por 50 zonas · 24 de diciembre de 2026

La maqueta y el plano pasan de volúmenes genéricos a edificios con fachada propia, pasillos, escaleras, azoteas equipadas, patios, entradas y estacionamiento ordenado. El código está en [detalle-50-zonas.mjs](detalle-50-zonas.mjs) y agrega 7878 piezas.

**Lo que hay que saber antes de usarla:** no se pudo ver ninguna foto ni imagen aérea nueva. El lugar, los niveles, los nombres y varios servicios tienen fuente. La forma de las fachadas, los colores, el mobiliario y los equipos son ilustrativos y así quedan marcados en los datos (`entorno.zonas50`) y en cada grupo `Zona50_NN` del GLB.

![Antes y después](../docs/capturas/upiita-50-zonas/upiita-general-antes-despues.jpg)

> **Cambios del 29 de diciembre de 2026.** La [revisión de 145 zonas](../revision-100-zonas/uta/registro.csv) comparó el modelo con la vista satelital de Google Maps, sólo para mirar. Sustituye lo escrito abajo en las zonas 03, 04, 11, 16, 17, 21, 22, 28, 33, 38, 39, 40, 41 y 43: Gobierno tiene patio y ya no pórtico; el estacionamiento sur no lleva cubiertas; Laboratorios Pesados es de tablero terracota; los tragaluces de las azoteas se quitaron, y el patio central lleva jardineras redondas y andadores techados. El texto vigente de cada zona está en `detalle-50-zonas.mjs`.

## Qué tenía la UAM y le faltaba a UPIITA

Comparación con UAM Azcapotzalco, la más detallada (`navegacion-uam-equipo-00/campus`, 18 519 nodos y 11,5 MB en su GLB). El GLB de UPIITA tenía 202 nodos y 2,8 MB; ahora pesa 9 MB.

| Detalle en la UAM | UPIITA antes | UPIITA ahora |
| --- | --- | --- |
| Galerías y pasillos abiertos | No había | Aulas 1 a 4, tres niveles |
| Puertas y cancelería | 0 entradas | Puertas por local, canceles y accesos con nombre |
| Escaleras y rampas | No había | Escalera visible en Aulas 1 a 4, escalera de emergencia en Pesados y rampas |
| Fachadas distintas por edificio | Una sola para todos | Una por edificio |
| Conexiones entre edificios | No había | Elevador y galería de Gobierno a Aulas 1 y 2 |
| Azoteas con equipo | Tinacos y un cubo | Tragaluces, extractores, aire, ductos, antenas y juntas |
| Plazas con despiece | Manchas lisas | Explanada, tres patios y andadores |
| Pórticos de acceso, casetas y rejas | Sólo barda | Entrada peatonal, vigilancia, portones y paso a UPIBI |
| Estacionamiento ordenado | Autos sobre los pasillos | Cajones según los pasillos de OSM y cubiertas |

## Cómo leer la condición

- **Documentado:** lo dice una fuente citada (guía del IPN, OpenStreetMap, memorias).
- **Observado:** viene de la imagen aérea consultada el 23 de diciembre ([referencia-aerea.json](referencia-aerea.json)). Hoy no se volvió a abrir.
- **Derivado:** se deduce de la forma de las huellas o de los huecos entre ellas.
- **Ilustrativo:** forma supuesta, sin foto ni medida. En las zonas mixtas, la fuente cubre lo que cita y el resto es ilustrativo.

Zonas en las que aparece cada condición: documentado 33, observado 17, derivado 9, ilustrativo 50.

## Registro

Las 50 zonas siguen los elementos del plantel, no una rejilla: todas contienen parte de él. La columna «Rejilla 23 dic» dice a qué cuadros de la [revisión anterior](REVISION_50_ZONAS_2026-12-23.md) corresponde cada una. En esa rejilla, 12 de los 50 cuadros caían fuera del predio.

| Zona | Lugar | Rejilla 23 dic | Antes | Cambio | Condición | Fuente | Qué falta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Entrada peatonal | Z46 | Barda cerrada: no había entrada peatonal | La barda se abre donde OSM y la guía sitúan la entrada; pórtico con cubierta, rejas, torniquetes y rótulo UPIITA. | documentado + ilustrativo | OpenStreetMap way/1429060882 «Entrada peatonal»; Guía de instalaciones UPIITA (IPN, 2022), símbolo 10 | Foto del pórtico real, número de puertas y torniquetes. |
| 02 | Vigilancia y rampa de entrada | Z46 | Pasto, sin caseta ni rampa | Caseta de vigilancia con ventanilla y rampa con pasamanos junto al acceso. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), símbolo de vigilancia; memoria UPIITA 2023, p. 33 (rampas en la entrada principal) | Posición exacta de la caseta y de la rampa. |
| 03 | Explanada de llegada | Z46, Z36, Z35 | Una sola mancha de pavimento | Piso de losas con juntas y cenefas, bancas, luminarias bajas, jardineras y tablero de avisos. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): pavimento continuo entre la entrada y Gobierno | Despiece real del piso y mobiliario. |
| 04 | Jardín frente a Gobierno | Z37, Z36 | Pasto liso | Setos en el borde, arbustos, dos senderos hacia el pórtico y asta bandera. | documentado + ilustrativo | OpenStreetMap way/495296018 (césped) | Confirmar si hay asta y por dónde cruzan los senderos. |
| 05 | Cafetería: fachadas | Z46 | Volumen genérico con ventanas repetidas | Ventanal con barra de atención, toldo, puerta y rótulo en lugar de ventanas genéricas. | documentado + ilustrativo | OpenStreetMap way/167558026; Guía de instalaciones UPIITA (IPN, 2022), símbolo 8 | Foto de la barra y del acceso. |
| 06 | Cafetería: terraza y azotea | Z46 | Techo con un tinaco | Mesas con sombrilla frente al local; campana de cocina, tanque de gas y tinaco en la azotea. | ilustrativo | Sin foto; uso de cafetería en la guía | Número y lugar de las mesas; equipos de cocina. |
| 07 | Asociaciones y Open Source | Z45, Z35 | Dos volúmenes encimados (32 m²) y ventanas genéricas | Las dos huellas ya no se enciman: el cuerpo largo termina donde empieza Open Source. Cinco locales con puerta, ventana y cubierta de lámina. | documentado + ilustrativo | OpenStreetMap way/167558024 y way/766165690 «Open Source UPIITA-IPN»; Guía de instalaciones UPIITA (IPN, 2022), anexos 01–16 | Qué asociación ocupa cada local. |
| 08 | Taller Baja SAE | Z46, Z36 | Volumen genérico con ventanas repetidas | Nave ligera con techo a dos aguas, dos cortinas metálicas y un minibaja esquemático al frente. | documentado + ilustrativo | OpenStreetMap way/1429062168 (building «Baja SAE»); Guía de instalaciones UPIITA (IPN, 2022), anexos 05 y 06 «Asociación SAE-Minibaja» | Forma del techo y colores del taller. |
| 09 | Estacionamiento de bicicletas | Z37, Z47, Z38 | Cubierta con cuatro lados y sin apoyos | Armadura bajo la cubierta, bastidores, bicicletas y piso con pasillo. | documentado + ilustrativo | OpenStreetMap way/1429061433; Guía de instalaciones UPIITA (IPN, 2022), símbolo de bicicletas | Tipo de bastidor y capacidad. |
| 10 | Borde sur: descanso y barda | Z47, Z46 | Pasto con árboles | Mesas entre los árboles, área de fumar con colector, contenedores de madera para reciclaje y sendero. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), símbolos «Punto de reunión» y «Área de fumar»; memoria UPIITA 2023, pp. 25 y 59 (contenedores de madera y colectores de colillas) | Lugar exacto de cada servicio en el plano de la guía. |
| 11 | Gobierno: pórtico de acceso | Z37, Z36 | Volumen genérico con ventanas repetidas | Pórtico de doble altura con columnas, escalones, rampa, cancel de vidrio y nombre del edificio. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 8 (servicios de planta baja y primer piso); memoria 2023, p. 33 (rampas en las entradas) | Qué fachada tiene el acceso principal. Foto frontal. |
| 12 | Gobierno: fachada suroeste | Z37, Z26 | Volumen genérico con ventanas repetidas | Dos niveles de ventana corrida con parasoles, columnas y antepecho guinda. | ilustrativo | Niveles: Guía de instalaciones UPIITA (IPN, 2022) y building:levels=2 en OSM | Foto de la fachada hacia el jardín. |
| 13 | Gobierno: fachada sureste | Z38 | Volumen genérico con ventanas repetidas | Ventanas por oficina, puerta de servicio, banqueta con jardineras y equipos de aire al pie. | ilustrativo + observado | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): pavimento junto a la fachada | Foto lateral (la infraestructura del doctorado publica dos vistas laterales). |
| 14 | Gobierno: elevador y puente a Aulas 1 y 2 | Z27, Z26 | Dos muros enfrentados, sin conexión | Torre de elevador acristalada y galería de primer piso que une Gobierno con A1 y A2. | documentado + ilustrativo | Infraestructura del doctorado UPIITA, fig. 53: «Elevador ubicado en el Edificio de Gobierno que conecta con los edificios 1 y 2» | Forma real de la conexión: la fuente la confirma, pero no la dibuja. |
| 15 | Gobierno: auditorio | Z28, Z38 | Volumen genérico con ventanas repetidas | Muros ciegos con costillas, puertas de salida y marquesina propia. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), EG-015; Infraestructura del doctorado (250 personas) | En qué esquina está el auditorio. |
| 16 | Gobierno: azotea | Z27, Z28, Z38, Z37 | Techo liso con paneles, tinacos y un cubo | Pretil, juntas, tragaluces, ductos y cubos de escalera alrededor de los paneles observados. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): tono claro y paneles solares | Lugar de los equipos. |
| 17 | Corredor Gobierno–Aulas | Z27, Z36, Z26 | Suelo sin tratar | Andador con cenefas y guía, bancas, jardineras y luminarias; llega a la explanada. | derivado + observado + ilustrativo | Hueco de 6 m entre huellas de OpenStreetMap; referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): pavimento | Ancho útil y materiales. |
| 18 | Patio de servicio tras Gobierno | Z28, Z29 | Volumen genérico con ventanas repetidas | Cuarto de máquinas con rejillas y portón, andador hacia Pesados y contenedores. | documentado + ilustrativo | OpenStreetMap way/167558027; referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): pavimento entre Gobierno y Pesados | Uso de la construcción de 70 m². |
| 19 | Pesados: acceso y fachada a Gobierno | Z18, Z29, Z28 | Volumen genérico con ventanas repetidas | Fachada de panel con vestíbulo acristalado, marquesina, control de accesos y ventanas por laboratorio. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 9 («Control de accesos», EP-01 a EP-09); 2 942 m² en IPN C-041/2022, que coincide con dos niveles de la huella (1 470 m² cada uno) | Foto de la fachada inaugurada en 2022. |
| 20 | Pesados: portones de taller | Z19 | Volumen genérico con ventanas repetidas | Tres portones enrollables con topes, ventana alta y patio de maniobras. | documentado + ilustrativo | Uso de manufactura y robótica industrial (EP-01 a EP-03) en la guía | Número y lado de los portones. |
| 21 | Pesados: testeros y salida de emergencia | Z19, Z18, Z29 | Volumen genérico con ventanas repetidas | Escalera metálica exterior de emergencia y testero con clave EP. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 9: «SALIDA DE EMERGENCIA» y sanitarios | En qué extremo está la salida. |
| 22 | Pesados: azotea | Z19, Z18, Z29 | Techo liso con tres tinacos y un cubo | Tragaluces corridos, extractores de taller, equipos de aire y pasarela. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): tono claro | Equipos reales. |
| 23 | Jardín oriente | Z29, Z30, Z20 | Pasto y barda | Sendero, arbustos en la barda y bancas entre los árboles observados. | documentado + observado + ilustrativo | OpenStreetMap way/495296018; árboles y pavimento de referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026) | Trazo real del sendero. |
| 24 | Borde noreste entre barda y Aulas 2 | Z17, Z18, Z07 | Pasto y barda | Sendero de servicio, arbustos en la barda, registros y luminarias. | documentado + observado + ilustrativo | OpenStreetMap (césped); árboles de referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026) | Si el sendero existe. |
| 25 | Aulas 2: fachada exterior | Z17, Z16 | Volumen genérico con ventanas repetidas | Crujías con columnas, parasoles horizontales y antepecho de tabique; testeros con la clave A2. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 3: tres niveles y claves A-200 a A-226 | Foto de la fachada a la barda. |
| 26 | Aulas 2: pasillos | Z17, Z16 | Volumen genérico con ventanas repetidas | Pasillos abiertos en tres niveles con baranda, columnas y siete puertas por piso. | derivado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022): siete claves por nivel; el pasillo se pone del lado del retorno de la huella de OpenStreetMap | Confirmar de qué lado corre el pasillo. |
| 27 | Aulas 2: retorno y escalera | Z17, Z27 | Volumen genérico con ventanas repetidas | Escalera de dos tramos visible, celosía y sanitarios. | derivado + ilustrativo | Retorno de 12 × 8 m en la huella de OpenStreetMap | Lugar de escaleras y sanitarios. |
| 28 | Aulas 2: azotea | Z17, Z16 | Techo liso con paneles y un tinaco | Pretil, juntas, cubo de escalera, tinacos y equipos de las salas de cómputo. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): paneles solares en el extremo noroeste | Equipos reales. |
| 29 | Patio entre Aulas 2 y Laboratorios | Z16, Z17 | Manchas de pavimento y pasto | Andador central con adoquín, jardineras, bancas y setos en el jardín. | documentado + observado + ilustrativo | Jardín OpenStreetMap way/167703322; pavimento observado en u −15…5 | Despiece del piso. |
| 30 | Laboratorios 1: fachada noreste | Z16, Z15 | Volumen genérico con ventanas repetidas | Ventanal de laboratorio por crujía con columnas y antepecho de tabique; acceso con marquesina. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), láminas 6 y 7: tres niveles (LC-100 a LC-133) | Foto de la fachada. |
| 31 | Laboratorios 1: fachada suroeste | Z15, Z26 | Volumen genérico con ventanas repetidas | Ventanas con parteluces verticales, acceso con marquesina y rótulo. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), láminas 6 y 7 | Foto de la fachada. |
| 32 | Laboratorios 1: testero y biblioteca | Z26, Z27 | Volumen genérico con ventanas repetidas | Ventanal de doble módulo para la biblioteca, clave LC y andador lateral. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022): Biblioteca LC-104 y LC-106 a 109; pavimento observado al pie | De qué lado da la biblioteca. |
| 33 | Laboratorios 1: azotea | Z15, Z16, Z26 | Techo liso con tres tinacos y un equipo | Tragaluces sobre el pasillo central, extractores de química, equipos de aire, tinacos y antenas. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): un equipo de aire | Equipos reales. |
| 34 | Patio entre Laboratorios y Aulas 1 | Z26, Z25, Z15 | Manchas de pavimento y pasto | Paso central de adoquín, setos en los bordes de los dos jardines, bancas y luminarias. | documentado + observado + ilustrativo | Jardines OpenStreetMap way/167703324 y way/167703327; paso pavimentado observado entre ellos | Despiece del piso. |
| 35 | Aulas 1: pasillos | Z25, Z26 | Volumen genérico con ventanas repetidas | Pasillos abiertos en tres niveles con baranda, columnas y siete puertas por piso. | derivado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 2: siete claves por nivel (A-100 a A-126) | Confirmar de qué lado corre el pasillo. |
| 36 | Aulas 1: fachada al estacionamiento | Z25, Z26 | Volumen genérico con ventanas repetidas | Crujías con columnas, parteluces verticales, antepecho guinda y clave A1; franja de setos. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 2: tres niveles | Foto de la fachada. |
| 37 | Aulas 1: retorno y escalera | Z26 | Volumen genérico con ventanas repetidas | Escalera de dos tramos visible, celosía, sanitarios y rampa. | derivado + ilustrativo | Retorno de la huella de OpenStreetMap | Lugar de escaleras y sanitarios. |
| 38 | Aulas 1: azotea | Z25, Z26 | Techo liso con dos tinacos y un cubo | Pretil, juntas, cubo de escalera, tinacos y tragaluces del Aula Magna. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): tono claro | Equipos reales. |
| 39 | Estacionamiento techado: módulos noroeste y centro | Z24, Z25, Z35, Z34 | Autos repartidos sobre pasillos y cajones, sin cubiertas | Cubiertas ligeras inclinadas sobre dos filas dobles, con marcos, canalón y cajones alineados a los pasillos de OSM. | documentado + derivado + ilustrativo | OpenStreetMap way/1429060788: parking=carports; pasillos de OpenStreetMap | Color y tipo de la cubierta. |
| 40 | Estacionamiento techado: módulo sureste y cajones accesibles | Z35, Z25, Z24 | Autos sobre los pasillos | Tercer módulo techado, fila junto a Aulas 1, cuatro cajones azules y pasos peatonales. | documentado + ilustrativo | OpenStreetMap parking=carports; memoria 2023, p. 33 (estacionamiento accesible señalizado) | Lugar de los cajones accesibles. |
| 41 | Patio empedrado central | Z14, Z15, Z24 | Losa lisa | Retícula de adoquín en dos tonos, jardinera circular con borde para sentarse, punto de reunión y jardineras. | observado + ilustrativo | referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026): patio empedrado entre Aulas 3 y Laboratorios | Traza del empedrado; confirmar la pieza central y el punto de reunión. |
| 42 | Aulas 4: fachada exterior | Z04, Z15 | Volumen genérico con ventanas repetidas | Crujías con parteluces verticales y antepecho de tabique; clave A4 en los testeros. | documentado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 5; planta baja con laboratorios de posgrado | Foto (la infraestructura del doctorado publica una vista exterior del edificio 4). |
| 43 | Aulas 4: pasillos, escalera y azotea | Z14, Z04, Z03 | Volumen genérico con ventanas repetidas | Pasillos abiertos en tres niveles, escalera visible y azotea con extractores de laboratorio. | derivado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022): siete claves por nivel (A-400 a A-426); retorno de la huella de OpenStreetMap | Lado del pasillo y equipos. |
| 44 | Unión Aulas 4–Laboratorios y cuarto de servicio | Z15, Z05 | Volumen genérico con ventanas repetidas; pasto | Patio de servicio pavimentado con cuarto de máquinas, rejillas, tanque y malla. | documentado + observado + ilustrativo | OpenStreetMap way/167558023 (building=service); pavimento observado | Uso del cuarto de 81 m². |
| 45 | Aulas 3: fachada a la calle | Z23, Z12 | Volumen genérico con ventanas repetidas | Crujías con parasoles y antepecho gris, clave A3 visible desde la calle; el seto observado queda al pie y ya no atraviesa el muro. | documentado + observado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022), lámina 4; seto de referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026) | Foto (la infraestructura del doctorado publica una vista exterior del edificio 3). |
| 46 | Aulas 3: pasillos y escalera | Z13, Z23, Z12 | Volumen genérico con ventanas repetidas | Pasillos abiertos hacia el jardín, escalera visible, celosía y sanitarios. | derivado + ilustrativo | Guía de instalaciones UPIITA (IPN, 2022): siete claves por nivel (A-300 a A-326); retorno de la huella de OpenStreetMap | Lado del pasillo. |
| 47 | Aulas 3: azotea y caseta de servicio | Z13, Z23, Z12 | Techo liso; la caseta tenía azotea terracota sin fuente | Pretil, juntas, extractores, tinacos y antena; caseta con puerta y rejillas. | documentado + ilustrativo | OpenStreetMap way/167700318 (building=service); laboratorios de química y materiales en la lámina 4 | Uso de la caseta de 37 m². |
| 48 | Jardín arbolado entre Aulas 3 y 4 | Z13, Z14, Z03 | 17 árboles sobre pasto, sin senderos | Senderos que unen los dos edificios con el patio, mesas de estudio y arbustos. | documentado + observado + ilustrativo | OpenStreetMap way/495296018; 17 copas de referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026) | Trazo real de los senderos. |
| 49 | Estacionamiento noroeste | Z02, Z01, Z12, Z03 | Autos sobre los pasillos y una cubierta sin marcos | Cajones ordenados según la barda y los pasillos de OSM, camellón con arbustos, flechas y marcos bajo las cubiertas observadas. | documentado + observado + derivado + ilustrativo | OpenStreetMap way/766172729 y sus pasillos; cubiertas claras de referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026) | Número real de cajones; uso de las dos cubiertas. |
| 50 | Salida vehicular, paso a UPIBI y CAE | Z11, Z34, Z23, Z22 | Autos sobre la vialidad, barda con un hueco falso y CAE genérico | Portones corredizos, plumas y caseta, reja del paso a UPIBI, fila en cordón junto a la barda y CAE con fachada propia. Se cierra un hueco falso de la barda. | documentado + ilustrativo | OpenStreetMap nodo 8209011247 (portón), way/656135916 «Paso UPIBI-UPIITA» y way/167558032 «CAE UPIITA»; Guía de instalaciones UPIITA (IPN, 2022): salida vehicular y símbolo 9 | Sentido de cada acceso y fachada del CAE. |

## Láminas de antes y después

Misma cámara en los dos lados. Son imágenes de la maqueta, no fotografías.

| Zonas | Archivo |
| --- | --- |
| 01–05 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-01-05.jpg) |
| 06–10 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-06-10.jpg) |
| 11–15 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-11-15.jpg) |
| 16–20 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-16-20.jpg) |
| 21–25 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-21-25.jpg) |
| 26–30 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-26-30.jpg) |
| 31–35 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-31-35.jpg) |
| 36–40 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-36-40.jpg) |
| 41–45 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-41-45.jpg) |
| 46–50 | [Lámina](../docs/capturas/upiita-50-zonas/upiita-zonas-46-50.jpg) |

## Arbolado

Sí faltaban árboles. La revisión del 23 de diciembre midió cuánta copa se ve en cada cuadro, pero la maqueta sólo tenía las copas grandes que se separaron una por una: 95 en la referencia y 78 dibujadas. En varios cuadros con copa (Z04, Z06, Z22, Z25, Z36, Z45) no había ninguna.

Se agregaron **44 árboles ilustrativos** (`Vegetacion_ilustrativa`). La cantidad por cuadro sale de esa medida; el lugar de cada uno es supuesto. Se completa como máximo hasta el 60 % porque la medida también cuenta setos y pasto oscuro, y sólo donde hay pasto libre. Tres árboles observados que quedaban en medio de la entrada se corrieron al borde (2.5 a 4 m).

## Correcciones

- **Huellas encimadas.** La construcción sin nombre (way/167558024) y Open Source (way/766165690) ya no se dibujan una sobre otra. Las huellas de los datos no cambian.
- **Ventana flotante.** Estaba en una construcción sin identificar. Todas las fachadas se dibujan de nuevo. La revisión automática sólo marca 19 piezas de la cubierta de bicicletas y del camellón noroeste, que a la vista sí tienen apoyo.
- **Seto dentro de Aulas 3.** El seto observado atravesaba el muro; ahora corre al pie de la fachada.
- **Barda.** Se abre en la entrada peatonal que marca OSM y se cierra un hueco donde la calle interior sólo corre pegada al contorno.
- **Autos.** Bajan de 313 a 104 y ya no ocupan los pasillos. Siguen siendo decorativos.

No cambian las huellas, los identificadores, los niveles, la georreferencia ni el encuadre del plano.

## Fuentes consultadas el 24 de diciembre de 2026

- [Guía de instalaciones UPIITA 2022](https://www.upiita.ipn.mx/adjuntos/instalaciones/Instalaciones%20UPIITA.pdf): sólo el texto; los dibujos no se pudieron ver.
- [Infraestructura del doctorado UPIITA](https://www.doctorado.upiita.ipn.mx/adjuntos/Infraestructura%20doctorado.pdf): elevador de Gobierno que conecta con los edificios 1 y 2, y auditorio para 250 personas. Sólo el texto.
- [Memoria UPIITA 2023](https://ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/upiita.pdf): rampas, estacionamiento accesible, contenedores de madera y colectores de colillas.
- [Comunicado IPN 041/2022](https://ipn.mx/assets/files/imageninstitucional/docs/comunicados/2022/05/c-041-2022.pdf): Laboratorios Pesados, 2 942 m². Dos niveles de la huella de OSM suman 2 940 m².
- [Extracto de OpenStreetMap](osm.json) del 16 de diciembre, © colaboradores de OpenStreetMap, ODbL 1.0. De ahí salen «Entrada peatonal», «Baja SAE», «Open Source UPIITA-IPN» y las cubiertas del estacionamiento (`parking=carports`).
- No se usó contenido de Google Maps.

## Qué mejoraría con más acceso

| Dominio o material | Zonas que mejoran |
| --- | --- |
| `server.arcgisonline.com` y `services.arcgisonline.com` (Esri) | Azoteas 06, 16, 22, 28, 33, 38, 43 y 47; pisos 03, 29, 34, 41 y 44; estacionamientos 39, 40 y 49; arbolado |
| `www.upiita.ipn.mx` y `www.doctorado.upiita.ipn.mx` | Láminas y fotos: 01, 02, 10, 11, 13 a 15, 19 a 21, 42 y 45 |
| `api.mapillary.com` y sus imágenes | Calle y accesos: 01, 02, 45 y 50 |
| Fotos propias de cada fachada | 05, 07, 08, 11 a 15, 19 a 21, 25 a 27, 30 a 32, 35 a 37, 42 a 46 y 50 |

## Regenerar

1. `node generador-planteles/construir-maqueta.mjs upiita`
2. Exportar GLB y PNG desde el generador.
3. `node generador-planteles/construir-visor.mjs` y `node sitio-web/construir.mjs`
4. `node verificar-planteles-ipn.mjs` y `node sitio-web/verificar.mjs`

En esta entrega el paso 2 se hizo sin navegador, con la misma escena, luz y cámara, dibujando con headless-gl. Con la maqueta anterior ese método da un plano equivalente a la vista al publicado.
