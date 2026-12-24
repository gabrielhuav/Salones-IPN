# UPIICSA · Detalle propio en 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: llevar UPIICSA al nivel de detalle de las maquetas de la UAM, dividida en 50 zonas y con mejoras muy visibles. Continúa la [revisión del 23 de diciembre](REVISION_50_ZONAS_2026-12-23.md), que dejó 16 de sus 50 cuadros fuera del predio.

![Plano de las 50 zonas](laminas-50-zonas/plano-50-zonas.jpg)

## Cómo se dividió

Las 50 zonas están **todas dentro del predio** (111,426 m²) y lo cubren sin huecos: cada punto pertenece a la zona de centro más cercano. Centros, áreas y equivalencia con los cuadros `Z01`–`Z50` en [zonas-50.json](zonas-50.json).

## Fuentes

| Clave | Fuente | Uso |
| --- | --- | --- |
| C | [Croquis de ubicación de la SEPI UPIICSA (IPN)](https://www.sepi.upiicsa.ipn.mx/assets/files/sepiupiicsa/assets/uploads/croquis.jpg). El IPN permite reproducirlo sin fines de lucro si se cita. | Accesos, escalinatas, jardineras, jacarandas, puntos de reunión, camellones y marcas de canchas. Se ubicó por ajuste con las huellas: error de 1 a 2 m en la explanada y de unos 3 m en el resto (hasta 8 m junto al gimnasio). |
| F1 | [UPIICSA-Ingenieria.jpg](https://commons.wikimedia.org/wiki/File:UPIICSA-Ingenieria.jpg), 2007, dominio público | Cuatro niveles, paneles, canal central, torres, junta de vidrio, luminarias. |
| F1b | UPIICSAX.jpg, 2017, CC BY-SA 4.0, Raul.DuceLeon (Wikimedia Commons) | Confirma lo anterior diez años después. |
| F2 | Edificio-Gobierno.jpg, dominio público (Wikimedia Commons) | Bandas, voladizo, talud, bancas, troncos encalados, losa del pasillo. |
| F3 | UPIICSA-Culturales.jpg, dominio público, y UPIICSAPRINCIPAL.jpg, CC BY-SA (Wikimedia Commons) | Cornisa, columnas, vestíbulo, escalinata, setos. |
| F4 | UPIICSA-Posgrado.jpg, dominio público (Wikimedia Commons) | Bandas de Graduados, franja de vidrio, flechas amarillas. |
| F5 | [UPIICSA-Entrada.jpg](https://commons.wikimedia.org/wiki/File:UPIICSA-Entrada.jpg), 2007, dominio público | Muro blanco, texto y pavimento del acceso. |
| P | Planos por edificio y directorio del IPN, citados en el [contraste de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md) | Niveles y uso de cada edificio. |
| O | OpenStreetMap (`osm.json`), ODbL | Huellas, cubiertas `building=roof`, cercas y asfalto. |

No se guardó en el repositorio ninguna foto, plano ni textura de terceros. El modelo se dibujó desde cero con primitivas propias en [detalle-propio.mjs](detalle-propio.mjs).

**Google Maps no es fuente de esta revisión.** Se consultó al inicio y se descartó antes de modelar, porque sus condiciones no permiten calcar ni crear modelos 3D con su contenido. Nada del modelo sale de ahí.

**Sin acceso en esta sesión:** `server.arcgisonline.com` (Esri), `overpass-api.de` y `tile.openstreetmap.org` (OSM). Se reintentó tres veces. Lo aéreo viene de `referencia-aerea.json`, ya medida el 23 de diciembre; no se hizo un contraste aéreo nuevo.

## Registro por zona

«Aprox.» significa que la forma es verosímil para el edificio, pero no se observó.

| Zona | Lugar | Qué había | Qué se cambió | Fuente | Sin comprobar |
| --- | --- | --- | --- | --- | --- |
| `U01` | Estacionamiento de Graduados, acceso por Resina | Superficie clara sin asfalto; cajones y árboles sueltos. | Asfalto y carriles, camellón central con pasto, flechas, alcorques, punto de reunión con letrero y portón de reja en Resina. | C, F4, O | Lugar exacto de flechas; diseño del portón. |
| `U02` | Estacionamiento de Graduados, lado oriente | Igual que U01. | Mismo tratamiento; segundo punto de reunión y portón hacia Canela. | C, F4, O | Número real de cajones. |
| `U03` | Graduados, fachada norte y acceso | Muro blanco con ventanas iguales en los tres niveles. | Bandas gruesas de concreto con ventana corrida, planta baja retranqueada con columnas, franja vertical de vidrio en el acceso, marquesina y andador al estacionamiento. | F4, C | Altura de bandas; ancho del acceso. |
| `U04` | Graduados, patios y azotea | Dos huecos vacíos con ventanas genéricas y azotea lisa. | Patios con piso cuadriculado, jardinera y un árbol en cada uno; vidrio y corredores por nivel. Azotea con pretil, cubos de escalera, domos y equipos. | C, O; azotea aprox. | Equipos de azotea: posición y número. |
| `U05` | Graduados, fachada sur y jardín | Fachada repetida y árboles de una sola bola. | Fachada de bandas, franja de vidrio al sur y arbolado con jacarandas donde las marca el croquis. | F4, C | La franja sur se supone simétrica a la norte. |
| `U06` | Jardín y andador al oriente de Graduados | Jardín sin rasgos propios. | Portón y arbolado con jacarandas; testero oriente de Graduados con el mismo sistema de bandas. | C, F4 | Especies de los árboles sin símbolo. |
| `U07` | Laboratorios Ligeros, fachada norte a Canela | Dos niveles de ventanas genéricas. | Crujías con columnas y paneles, ventana alta corrida y testeros ciegos. | Aprox. por familia; P | No hay foto libre de Ligeros: fachada completa. |
| `U08` | Laboratorios Ligeros, accesos del sur | Entradas pequeñas sin ubicación clara. | Dos accesos al sur con marquesina, columnas y andador, en el sitio que dibuja el croquis; ductos de extracción en azotea. | C, O; azotea aprox. | Ductos de azotea (supuestos por ser laboratorios). |
| `U09` | Pasillo techado Graduados–Básicas | Losa plana flotando, sin columnas. | Pasillo con columnas cada 6 m, trabes, canto de losa y piso con juntas. | O, F2 | Altura, peralte y separación de columnas. |
| `U10` | Formación Básica, torres del norte | Barra de tres niveles con salientes iguales al resto. | Cuarto nivel; dos torres de paneles con junta de vidrio, acceso central y trama profunda de concreto. | F1, P, C, O | La foto es de Ingeniería; se aplica por ser edificios gemelos. |
| `U11` | Formación Básica, testero poniente | Ventanas en todo el testero. | Testero ciego de paneles con juntas y canal central con una ventana por nivel. | F1, P | Ídem U10. |
| `U12` | Formación Básica, testero oriente | Ventanas en todo el testero. | Testero ciego de paneles con juntas y canal central con una ventana por nivel. | F1, P | Ídem U10. |
| `U13` | Formación Básica, fachada sur y accesos | Fachada plana y dos puertas genéricas. | Trama profunda (antepechos y costillas) en cuatro niveles; dos portales con marquesina alineados con las torres y sus andadores. | F1, C, P | Ancho de los portales. |
| `U14` | Jardín y acceso de avenida Té junto a Básicas | Barda con un hueco. | Portón con postes y reja abatible; jacarandas; barda conservada. | C, O | Diseño de la reja. |
| `U15` | Jardín del punto de reunión, avenida Té | Pasto y árboles genéricos. | Punto de reunión con letrero y arbolado detallado con jacarandas. | C | Tamaño del círculo pintado (2.4 m supuesto). |
| `U16` | Pasillos techados entre Básicas y Sociales | Losas flotando. | Dos pasillos con columnas, trabes y piso con juntas. | O, F2 | Altura y columnas. |
| `U17` | Estacionamiento de Gobierno | Superficie clara sin asfalto. | Asfalto, camellón, flechas, alcorques, punto de reunión y portón a Canela. | C, F4, O | Sentido de circulación. |
| `U18` | Ciencias Sociales, torres y fachada norte | Tres niveles, salientes sin carácter. | Cuarto nivel; torres de paneles con ventanas al centro y junta de vidrio; trama profunda. | F1, P, C, O | Edificio gemelo de Ingeniería: sin foto propia. |
| `U19` | Ciencias Sociales, testero poniente | Ventanas en todo el testero. | Testero ciego de paneles con canal central. | F1, P | Ídem U18. |
| `U20` | Ciencias Sociales, testero oriente | Ventanas en todo el testero. | Testero ciego de paneles con canal central; portón y asfalto del estacionamiento contiguo. | F1, P, O | Ídem U18. |
| `U21` | Ciencias Sociales, fachada sur y pasillo techado | Fachada plana detrás de una losa flotante. | Trama de cuatro niveles, dos portales con andador y pasillo techado con columnas. | F1, C, O | Ancho de los portales. |
| `U22` | Jardín norte de Gobierno | Árboles genéricos sobre pasto. | Talud de pasto de Gobierno, setos al borde de la explanada, troncos encalados y jacarandas. | C, F2 | Posición de los setos. |
| `U23` | Gobierno, fachada poniente, patio y azotea | Cajón blanco con azotea lisa y patio vacío. | Volumen alto en voladizo, dos bandas de concreto con ventana corrida, talud y corona pavimentada; patio con corredor y jardinera; azotea equipada. | F2, O, P | Jardinera del patio y equipos de azotea. |
| `U24` | Gobierno, escalinatas y fachada oriente | Una puerta a ras de piso. | Basamento de 1.3 m, dos escalinatas con pasamanos, macizo con seto y placa en medio, rampa y vestíbulo acristalado. | F2, C | Altura del basamento; trazo exacto de la rampa. |
| `U25` | Gobierno, fachada sur y jardín | Fachada repetida. | Planta baja retranqueada con columnas, bandas, talud y árboles encalados. | F2 | Altura del talud. |
| `U26` | Explanada norte | Losa beige lisa. | Losas grises con juntas, jardineras con jacarandas, alcorques, luminarias de cuatro globos y bancas de concreto. | C, F1, F2, F5 | Posición de luminarias y bancas. |
| `U27` | Explanada central y asta bandera | Losa beige con el asta. | Pavimento cuadriculado, dos escalones y placa en la base del asta, punto de reunión y jardineras. | C, F5 | Escalones de la base. |
| `U28` | Explanada sur y acceso de avenida Té | Losa beige y un hueco en la barda. | Pavimento, jardineras, setos y portón de reja. La barda se conserva. | C, F5 | El croquis dibuja dos rejas; OSM sólo una. |
| `U29` | Muro del acceso principal y jardín | Barda genérica. | Muro blanco del acceso con el texto institucional y 1972, placas en lugar de los emblemas y seto detrás. | F5 | Largo, altura y vigencia del texto (foto de 2007). |
| `U30` | Actividades Culturales, escalinata y fachada poniente | Dos niveles de ventanas y una puerta. | Escalinata de 23 m con pasamanos, rampa, cornisa profunda corrida, columnas, vestíbulo de vidrio y paneles. | F3, C, P | Altura del basamento (1.2 m supuesto). |
| `U31` | Actividades Culturales, escalinata y fachada norte | Puerta a ras de piso. | Segunda escalinata de 10 m, acceso acristalado, cornisa y columnas. | C, F3, O | Número de escalones. |
| `U32` | Actividades Culturales, patio y azotea | Hueco vacío y azotea lisa. | Patio alargado con jardinera, tres jacarandas y un árbol; domos, cubos de escalera y equipos. | C, O; azotea aprox. | Domos: posición y número. |
| `U33` | Actividades Culturales, fachada oriente | Fachada repetida. | Crujías de paneles y ventanas altas, cornisa, talud y punto de reunión. | F3, C | Fachada oriente sin foto propia. |
| `U34` | Actividades Culturales, fachada sur y andador | Pasto y un camino estrecho. | Andador ancho de losas entre los dos jardines, talud y fachada de crujías. | C, O, F3 | Tipo de pavimento. |
| `U35` | Estacionamiento de Básicas (norte) | Superficie clara sin asfalto. | Asfalto, camellón largo con hilera de árboles y jacarandas, flechas, dos puntos de reunión y portones. | C, O | Especies: por símbolo del croquis. |
| `U36` | Pasillos techados del norte | Losas flotando. | Tres pasillos con columnas, trabes y juntas; jardín con jacarandas. | O, F2 | Altura y columnas. |
| `U37` | Pasillo techado del oriente | Losa flotando junto al campo. | Pasillo con columnas y piso; cerca del campo a un lado. | O, F2 | Altura y columnas. |
| `U38` | Salón de los espejos | Caja con ventanas genéricas. | Fachada de vidrio al sur y al oriente, faldón de concreto, domos y patio pavimentado alrededor. | O, C; fachada aprox. | Toda la fachada: no hay foto libre. |
| `U39` | Gimnasio | Dos niveles de ventanas como un edificio de aulas. | Volumen alto de paneles con contrafuertes y ventana superior corrida, dos accesos con marquesina, costillas y lucernarios. | P, O; fachada aprox. | Altura libre, lucernarios y fachada. |
| `U40` | Estacionamiento del gimnasio y esquina de Añil | Superficie clara y una caja. | Asfalto, dos puntos de reunión, portón, y edificación menor con cortinas metálicas sobre su plataforma. | C, O | Uso de la edificación menor. |
| `U41` | Campo de futbol americano | Pasto con líneas de futbol soccer y copas que lo invadían. | Franjas de césped, yardas numeradas de 10 a 50, marcas laterales, postes y cerca. Copas recortadas para no pisar el campo. | C, O | Altura de cerca y postes. |
| `U42` | Canchas de basquetbol | Rectángulos azul claro. | Superficie parda con áreas pintadas y círculo central. | C, O | Color real del piso. |
| `U43` | Canchas de futbol rápido y tenis | Rectángulos sin borde. | Dos canchas de futbol rápido con tablero redondeado y cerca, y cancha de tenis en dos tonos con cerca. Copas recortadas. | C, O | Altura de tableros y cercas; color actual. |
| `U44` | Ingeniería, testero poniente y torres del norte | Tres niveles, ventanas en el testero. | Cuarto nivel, testero de paneles con placa dorada en el sitio del escudo, torre con junta de vidrio y antena. | F1, F1b, C | El escudo no se reproduce: es una placa simple. |
| `U45` | Ingeniería, fachada sur y accesos | Fachada plana. | Trama profunda de cuatro niveles, dos portales alineados con las torres, andadores y reflectores en azotea. | F1, F1b, C | Ancho de los portales. |
| `U46` | Estacionamiento de Ingeniería | Superficie clara; un seto cruzaba los cajones. | Asfalto, cuatro camellones, alcorques, dos puntos de reunión, flechas y dos portones. El seto pasó al borde de avenida Té. | C, O | Seto: posición por comprobar en imagen aérea. |
| `U47` | Pasillos techados del sur | Losas flotando. | Cuatro pasillos con columnas, trabes y juntas. | O, F2 | Altura y columnas. |
| `U48` | Laboratorios Pesados, fachada poniente | Barra de un nivel con ventanas genéricas. | Nave de doble altura con marcos de concreto, paneles y vidrio alto; dos accesos con marquesina y andador adoquinado. | C, P, O; fachada aprox. | Altura y diseño de fachada: no hay foto libre. |
| `U49` | Laboratorios Pesados, fachada oriente y estacionamiento | Barra baja y superficie clara. | Portones de carga, lucernarios, extractores, asfalto, punto de reunión y dos portones de reja. | C, O; fachada y azotea aprox. | Lucernarios y portones de carga. |
| `U50` | Jardín triangular del sur | Pasto y árboles genéricos. | Punto de reunión, portón, jacaranda y arbolado detallado; testero sur de Pesados. | C, O | Conexión peatonal con la calle. |

## Cambios que conviene conocer

- **Niveles.** Ingeniería, Sociales y Básicas pasan de 3 a **4**: las fotos de Ingeniería muestran cuatro y el directorio del IPN llega al piso 3 en los tres edificios. Pesados pasa de 1 a **2**, porque el plano del IPN sitúa salas en su primer piso. OSM dice 3 y 1.
- **Árboles sobre canchas.** Se confirmó el aviso: ningún tronco estaba dentro, pero seis copas invadían canchas (cuatro sobre el campo de futbol americano, una sobre tenis y otra sobre futbol rápido y tenis a la vez). Se redujo su radio; ahora ninguna copa pisa una cancha (`U41` y `U43`).
- **Arbolado.** Se conservan los 664 árboles en su sitio. Se añadieron 17 que dibuja el croquis y no estaban cerca de ninguno existente. 81 se muestran como jacarandas por el símbolo del croquis.
- **Barda.** Se conserva completa. El muro blanco del acceso cubre su tramo; los portones ocupan los huecos que ya tenía.
- **Seto de avenida Té.** Atravesaba los cajones de Ingeniería. Se movió al borde de la barda, a la espera de comprobarlo en imagen aérea.
- **Edificios.** No se movió ninguna huella y no se encontró evidencia de que alguna esté mal puesta. Junto al gimnasio, croquis y OSM difieren hasta 8 m; se atribuye a la escala del croquis.

## Diferencias entre fuentes, sin resolver

- El croquis web (`mapa.js`) y el README ponen Canela a la izquierda y Azafrán arriba. La versión actual del croquis de la SEPI y OSM ponen **Canela al norte**. El croquis web no se tocó.
- El README registra el campo como béisbol según una versión anterior de la lámina; la actual lo dibuja como futbol americano, igual que OSM.
- El croquis marca dos rejas en el acceso de avenida Té; OSM sólo tiene un camino que cruza ahí.
- La explanada triangular exterior de avenida Té queda fuera del contorno de OSM y no se modeló.

## Láminas antes y después

Cada par usa la misma cámara. «Antes» es `main` en `fcbbbf8`.

- [Zonas U01 a U05](laminas-50-zonas/lamina-01.jpg)
- [Zonas U06 a U10](laminas-50-zonas/lamina-02.jpg)
- [Zonas U11 a U15](laminas-50-zonas/lamina-03.jpg)
- [Zonas U16 a U20](laminas-50-zonas/lamina-04.jpg)
- [Zonas U21 a U25](laminas-50-zonas/lamina-05.jpg)
- [Zonas U26 a U30](laminas-50-zonas/lamina-06.jpg)
- [Zonas U31 a U35](laminas-50-zonas/lamina-07.jpg)
- [Zonas U36 a U40](laminas-50-zonas/lamina-08.jpg)
- [Zonas U41 a U45](laminas-50-zonas/lamina-09.jpg)
- [Zonas U46 a U50](laminas-50-zonas/lamina-10.jpg)

## Cómo se genera

`construir-maqueta.mjs` llama a `detallar()` de [detalle-propio.mjs](detalle-propio.mjs) sólo si el plantel tiene ese archivo. El resultado viaja en `entorno.detallePropio` de `maqueta.json` y lo dibuja `detallePropio()` en `escena.js`. Las demás maquetas salen idénticas. El GLB pasa de 7.7 a 10.0 MB.

La georreferencia, los IDs, el encuadre y las medidas del PNG no cambian. Sin visita de campo.
