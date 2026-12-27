# UPIBI · Detalle por 50 zonas · 24 de diciembre de 2026

Segunda pasada sobre UPIBI. La [cuadrícula del 23 de diciembre](REVISION_50_ZONAS_2026-12-23.md) dejaba varias celdas fuera del predio; estas 50 zonas caen todas dentro y tienen encuadre fijo, cenital y a nivel de piso, en [zonas-50.json](zonas-50.json).

El detalle vive en [detalle.mjs](detalle.mjs), que llama `construir-maqueta.mjs`. Las huellas, los IDs, los límites del plano y la georreferencia no cambian. `node campus-upibi/verificar-detalle.mjs` comprueba que nada flote ni salga del predio y que ninguna copa quede sobre canchas o construcciones.

## Qué se vio y dónde

- **Imagen aérea Esri World Imagery** (consulta del 24 de diciembre): azoteas, patios interiores, andadores techados, sombrillas, cajones, canchas, pista, muros y arbolado. Se guardan posiciones derivadas, ninguna imagen.
- **Lámina «Mapa de ubicación» de UPIBI**: qué número lleva cada edificio y cuántos niveles tiene.
- **Fotos publicadas por el IPN y por UPIBI**: fachada norte de Gobierno y fachadas del patio de mesas.
- **Sin consultar**: el recorrido en video de YouTube pidió comprobar que no era un robot y no se insistió; el PDF de rutas de evacuación de UPIBI respondió 403.

## Zonas

La última columna es la parte del encuadre que cambia frente a la versión anterior, cenital / a nivel de piso.

| Zona | Lugar | Celda previa | Observado | Cambio | Aproximado | Cambio visible |
| --- | --- | --- | --- | --- | --- | ---: |
| `U01` | Acceso por Acueducto | `Z04` | Techo blanco de la caseta, entrada vehicular y arbolado | Asfalto del acceso, caseta bajo su techo blanco, guarniciones | Pluma y muros de la caseta | 29 % / 24 % |
| `U02` | Estacionamiento norte, punta | `Z04` | Fila de cajones junto a la barda y árbol grande | Asfalto, cajones, autos y camellón arbolado | Número exacto de cajones | 42 % / 61 % |
| `U03` | Estacionamiento norte, centro | `Z04` | Doble fila central, camellones y copas grandes | Camellones con guarnición, cajones, autos y árboles grandes | Ancho de los camellones | 54 % / 59 % |
| `U04` | Estacionamiento central | `Z08` | Filas transversales de cajones | Filas transversales, rayas, autos y camellón | Número exacto de cajones | 56 % / 56 % |
| `U05` | Estacionamiento poniente | `Z13` | Caseta roja, dobles filas y losa clara | Losa clara, caseta roja, cajones y autos | Fachada de la caseta | 38 % / 31 % |
| `U06` | Jardín del frente | `Z05` | Setos en línea y árboles sueltos | Setos y árboles donde se ven | Alto de los setos | 11 % / 6 % |
| `U07` | Gobierno, fachada norte | `Z09` | Fotos del IPN: columnas, faja, ventana corrida, marquesina guinda, vestíbulo | Fachada completa con vestíbulo, escalinata, marquesina, columnas y rótulo | Medidas de cada elemento | 25 % / 30 % |
| `U08` | Gobierno, azotea | `Z09` | Techo oscuro central y equipos al noroeste | Techo vidriado con retícula, faja perimetral y equipos | Alto del techo vidriado | 25 % / 38 % |
| `U09` | Gobierno, fachada sur | `Z09` | Setos y andador paralelos | Columnas, ventana corrida, marquesina, tres puertas y setos | La fachada repite el sistema de la norte | 17 % / 24 % |
| `U10` | Andador techado norte | `Z10` | Cubierta curva clara de unos 62 m | Andador techado con postes, arcos y piso | Altura y separación de postes | 14 % / 27 % |
| `U11` | Jardín oriente | `Z10` | Base circular con una pieza, setos y andadores | Base, pieza neutra, setos y faroles | Forma de la pieza: no se distingue | 9 % / 14 % |
| `U12` | Jardín del frente, extremo oriente | `Z10` | Pasto, andador y árboles junto a la barda | Casi sin cambio: ya coincidía con la imagen | Casi sin elementos que distinguir | 4 % / 3 % |
| `U13` | Emblema y jardín frente a Laboratorios | `Z15` | Pavimento verde con figura clara y setos | Pavimento con figura de estrella, seto y faroles | Dibujo del emblema: esquemático, sin escudo | 8 % / 21 % |
| `U14` | Jardín entre Gobierno y Laboratorios | `Z09` | Andadores, copas y setos | Faroles, setos y árboles sin chocar con fachadas | Posición de los faroles | 17 % / 9 % |
| `U15` | Laboratorios, ala poniente | `Z09` | Foto del patio: faja y antepecho rojos, aletas | Faja roja volada, ventana corrida, aletas, puertas y testero blanco | Ubicación de las puertas | 35 % / 31 % |
| `U16` | Laboratorios, cuerpo central | `Z14` | Azoteas rojas escalonadas y equipos | Fachada continua sin muros internos, puertas y equipos | Tipo de equipos | 12 % / 39 % |
| `U17` | Laboratorios, claustro oriente | `Z15` | Patio interior alargado con plantas y franja blanca en testeros | Patio interior abierto, escaleras exteriores techadas y testeros | Escaleras: interpretación de la franja blanca | 15 % / 33 % |
| `U18` | Patio de mesas | `Z14` | Nueve sombrillas claras; mesas redondas en la foto del patio | Sombrillas, mesas, bancos rojos, faroles y piso | Número de bancos | 54 % / 56 % |
| `U19` | Bosque entre Laboratorios y Aulas | `Z14` | Copas densas entre los dos edificios | Árboles alejados de fachadas y nuevas fachadas a los dos lados | Especie y altura de los árboles | 14 % / 8 % |
| `U20` | Andador techado sur | `Z14` | Cubierta curva entre los edificios 2 y 3 | Andador techado, árboles y fachadas | Altura de la cubierta | 17 % / 34 % |
| `U21` | Jardín entre claustros | `Z19` | Cuatro árboles y pasto entre los claustros | Árboles donde se ven, fachadas y puertas | Puertas | 19 % / 40 % |
| `U22` | Aulas, ala poniente | `Z13` | Foto del patio y azotea roja | Faja y antepecho rojos, aletas, puertas y testero | Ubicación de las puertas | 15 % / 28 % |
| `U23` | Aulas, patio central | `Z19` | Patio angosto con dos copas grandes | Patio interior abierto con pasto y tres árboles | Ancho del patio | 16 % / 26 % |
| `U24` | Aulas, claustro oriente | `Z19` | Patio interior alargado y franja clara en el testero | Patio interior, escalera exterior, puertas y equipos | Escalera: interpretación | 19 % / 32 % |
| `U25` | Bosque entre Aulas y Planta Piloto | `Z18` | Cubierta clara de 11 × 5 m entre los árboles | Cubierta con postes y piso; árboles que no la atraviesan | Altura de la cubierta | 10 % / 17 % |
| `U26` | Planta Piloto | `Z18` | Nave central elevada a dos aguas y lucernario | Nave con lucernario, nervaduras, ventanas altas, portones y pilastras | Fachadas: no hay foto | 27 % / 33 % |
| `U27` | Jardín y acceso sur | `Z48` | Vialidad asfaltada y árboles en fila | Vialidad, guarniciones y árboles | Tipo de portón | 17 % / 23 % |
| `U28` | Vialidad de la Planta Piloto | `Z17` | Pavimento rojizo, cajones y casetas | Adoquín, cajones, autos y dos casetas | Tipo de adoquín | 27 % / 40 % |
| `U29` | Aulas provisionales | `Z18` | Azotea roja; la lámina oficial marca un nivel | Un nivel, corredor techado, puertas y ventanas | Ritmo de puertas | 18 % / 32 % |
| `U30` | Talleres y CAE | `Z18` | Tres franjas claras de luz en la cubierta | Franjas de luz, pilastras, portones, ventanas y extractores | Fachadas: sólo lámina | 20 % / 31 % |
| `U31` | Anexos de Talleres | `Z23` | Volúmenes rojos bajos al sur | Anexo rojo agregado y anexo en escuadra puesto donde se ve; el andador lo rodea | Altura y fachadas | 41 % / 46 % |
| `U32` | Plaza y cubiertas junto a Aulas | `Z19` | Cubierta blanca, terraza rojiza y tres sombrillas | Cubierta, terraza con pérgola, sombrillas, faroles y cubierta blanca del campo puesta donde se ve | Pérgola | 18 % / 21 % |
| `U33` | Campo de futbol, portería norte | `Z24` | Portería orientada a 46° | Portería con red, líneas y campo girado a su posición | Líneas de cal | 34 % / 45 % |
| `U34` | Campo de futbol, centro | `Z29` | Pasto seco con desgaste | Campo con la orientación observada | Ancho del campo | 22 % / 6 % |
| `U35` | Campo de futbol, portería sur | `Z30` | Portería a 46° | Portería con red y líneas | Líneas de cal | 5 % / 8 % |
| `U36` | Vestidores del oriente | `Z25` | Tres cuerpos rojos y una terraza clara | Dos construcciones, terraza y árboles | Uso y fachadas | 19 % / 15 % |
| `U37` | Esquina suroriente | `Z35` | Dos techos metálicos | Dos construcciones con techo claro | Uso y fachadas | 5 % / 9 % |
| `U38` | Lindero poniente del campo | `Z23` | Muro interior largo con pasto seco | Muro interior con pilastras y pasto seco | Alto del muro | 37 % / 20 % |
| `U39` | CIIEMAD, explanada | `Z22` | Explanada de concreto y techo blanco | Explanada, edificio bajo blanco, faroles y cubierta blanca puesta donde se ve | Altura de las cubiertas | 30 % / 66 % |
| `U40` | CIIEMAD, palapas | `Z22` | Cuatro techos redondos rojizos | Cuatro palapas con piso y postes | Material del techo | 25 % / 43 % |
| `U41` | CIIEMAD, edificio | `Z22` | Azotea roja y franja de equipos | Bandas, aletas, ventana corrida, acceso y equipos | Fachada sin foto; parece más alto de lo modelado | 25 % / 11 % |
| `U42` | CIIEMAD, jardín | `Z22` | Pasto, árboles y setos | Setos, andador y jardinera redonda | Alto de los setos | 9 % / 7 % |
| `U43` | CIIEMAD, estacionamiento | `Z27` | Asfalto, isleta, cajones azules | Asfalto, isleta arbolada, cajones, autos y lugares accesibles | Número de cajones | 44 % / 51 % |
| `U44` | CIIEMAD, sur | `Z27` | Tres techos: rojo, gris y blanco | Tres construcciones menores y muro | Uso y fachadas | 33 % / 16 % |
| `U45` | Terreno poniente | `Z31` | Matorral ralo y árboles sólo junto al muro | Suelo de matorral; fuera las copas falsas | Matas individuales | 82 % / 58 % |
| `U46` | Terreno central y vereda | `Z32` | Vereda de tierra clara | Vereda y matorral; fuera las copas falsas | Matas individuales | 86 % / 57 % |
| `U47` | Pista, curva norte | `Z33` | Tezontle de unos 10 m y pasto seco | Arroyo de tezontle con guarnición y campo interior | Forma exacta de la curva | 88 % / 71 % |
| `U48` | Pista, recta y curva sur | `Z43` | Tezontle, pasto seco y porterías chicas | Arroyo, campo interior y tres porterías chicas | Tamaño de las porterías | 86 % / 62 % |
| `U49` | Canchas de basquetbol | `Z39` | Tres canchas azules con borde rojizo y áreas verdes | Tres canchas con líneas, áreas, tableros, aros y jardineras | Medidas de las líneas | 56 % / 39 % |
| `U50` | Frontenis y voleibol | `Z34` | Tres canchas con muro y sombra; dos de voleibol | Tres canchas con muro divisorio y dos de voleibol con red | Alto del muro | 32 % / 24 % |

## Anexos recolocados

Gabriel autorizó moverlos el 24 de diciembre. Centros en metros de la maqueta.

| Elemento | Antes | Ahora | Se movió | Nota |
| --- | --- | --- | ---: | --- |
| `anexo-terracota-centro` | (18, −42) | (26, −46) | 9.5 m | Pasa de rectángulo a escuadra, como se ve; el andador que lo cruzaba lo rodea por el oriente |
| `cubierta-blanca-ne` | (78, −62) | (80, −67) | 5.5 m | Girada 5° para seguir su contorno |
| `cubierta-blanca-no` | (−88, −50) | (−97, −47) | 9.8 m | Más chica que antes: unos 16 × 8 m |

El CIIEMAD no se movió: su azotea se ve unos 8 m al noroeste de la huella de OSM, un efecto de altura en la imagen. El edificio puede tener más de tres niveles.

## Seguimiento del 27 de diciembre de 2026

El [directorio oficial](https://www.upibi.ipn.mx/conocenos/instalaciones.html) y la [lámina de ubicación](https://upibi.ipn.mx/assets/files/upibi/assets/uploads/mapaubicacion_600x600_transformed_1.jpeg) permiten vincular los seis edificios del croquis a once huellas. En [correspondencia.json](correspondencia.json), `vinculos` asocia cada número con las vías que lo forman. [detalle.mjs](detalle.mjs) añade `incluye` a cada cuerpo y activa `rotuloCroquis` en uno por edificio. Así se conservan los IDs `osm-way-*` de la maqueta y los nodos del GLB. El CIIEMAD queda fuera de esa numeración.

| Zonas | ID del croquis | Vías de OSM | Vía que lleva el rótulo |
| --- | --- | --- | --- |
| U07–U09 | `edificio-01` | 424229298 | 424229298 |
| U15–U17 | `edificio-02` | 424229302 a 424229306 | 424229304 |
| U22–U24 | `edificio-03` | 424229314 y 424229315 | 424229314 |
| U26 | `edificio-04` | 424229299 | 424229299 |
| U29 | `edificio-05` | 424229301 | 424229301 |
| U30 | `edificio-06` | 424229300 | 424229300 |

El croquis sustituye el octágono anterior de Laboratorios por la silueta alargada paralela a Aulas. Los contornos de los seis edificios y las referencias A–D siguen la planta de la maqueta. La maqueta conserva los patios interiores de los edificios 2 y 3, las huellas exteriores, el encuadre y la georreferencia. Quedan por confirmar en sitio las puertas, los niveles de Talleres y la distribución de las aulas provisionales.
