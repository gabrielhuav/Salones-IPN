# UPIIZ · revisión por 50 zonas · 24 de diciembre de 2026

El predio de OpenStreetMap (140 507 m²) se dividió en 50 zonas de 2 810 m². Todas son de una pieza, ninguna sale del predio y juntas lo cubren completo. Sus límites están en [zonas.json](zonas.json).

![Mapa de las 50 zonas](zonas-50.svg)

## Alcance

**Ninguna zona se revisó contra imagen aérea de alta resolución.** La red de esta sesión no permite Esri World Imagery. Cada zona se comparó, una por una, con dos imágenes de Copernicus Sentinel-2: 28 de septiembre (húmeda) y 26 de abril (seca) de 2026. A 10 m por píxel se distinguen techos grandes, canchas, suelo y vegetación. No se distinguen calles angostas, casetas, bancas, puertas ni fachadas.

- **Techos.** Los ocho edificios con nombre aparecen en su lugar. Las 12 construcciones menores vienen de detección automática y casi ninguna se puede confirmar.
- **Arbolado.** El mapa de dosel de 1 m de Meta y WRI no muestra árboles de 3 m o más en el predio. No se dibuja ninguno.
- **Relieve.** El predio va de unos 2 357 a 2 397 m de altitud en Copernicus DEM (30 m por píxel, incluye edificios). La maqueta es plana, como las demás.

## Correcciones que salieron de la revisión

- **Suelo:** el verde uniforme del generador se cambió por matorral, suelo oscuro y suelo claro según la imagen.
- **Explanada central y patio blanco:** agregados; OSM no los tiene.
- **Canchas:** piso claro en básquetbol y césped oscuro en futbol.
- **Acceso peatonal:** se quitaron dos casetas y plumas que el generador ponía en la bahía exterior.
- **Árboles:** sin arbolado ilustrativo.

## Registro

La columna «Verde» es la parte de la zona con vegetación viva en septiembre. «Altitud» es el intervalo en metros.

| Zona | Qué hay | Qué se ve en Sentinel-2 | Qué se hizo | Verde | Altitud | Qué falta |
| --- | --- | --- | --- | ---: | --- | --- |
| Z01 | Matorral o pastizal. Extremo noroeste. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 96 % | 2371–2374 | Tipo de cerca en el lindero. |
| Z02 | Matorral o pastizal. Punta poniente. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2372–2377 | Tipo de cerca en el lindero. |
| Z03 | Paso de matorral a suelo descubierto. | Mitad poniente verde en septiembre; mitad oriente clara en las dos fechas. | Límite entre ambos suelos trazado con la imagen. | 52 % | 2373–2380 | Uso del claro. |
| Z04 | Matorral o pastizal. | Verde en septiembre, con el claro de las canchas en el borde sur. | Suelo según la imagen. | 93 % | 2369–2374 | Comprobar en visita. |
| Z05 | Terreno claro y orilla de la cancha de básquetbol. | Claro en las dos fechas. | Suelo claro en lugar del verde genérico del generador. | 0 % | 2374–2377 | Si es terreno nivelado o una cancha sin trazar. |
| Z06 | Salida poniente del circuito vehicular. | Claro al norte. La calle, de 5 m, no se distingue. | Calle y vano en la barda sobre el trazo de OSM; suelo claro. | 10 % | 2377–2382 | Si hay puerta y si se usa. |
| Z07 | Claro rodeado de matorral, al norte de las canchas. | Mancha clara al oriente en las dos fechas. | Suelo claro con su contorno. | 48 % | 2369–2374 | Uso del claro. |
| Z08 | Mitad poniente de Gobierno y circuito vehicular. | Techo rojo dentro de la huella. | Edificio de dos niveles con el tono observado. | 23 % | 2367–2376 | Fachada, puertas y altura. |
| Z09 | Mitad oriente de Gobierno. | Techo rojo, salvo la punta sur, que se ve oscura. | Edificio de dos niveles. La punta sur conserva el mismo techo. | 21 % | 2368–2377 | Qué cubre la punta sur; lugar del auditorio y de la biblioteca. |
| Z10 | Canchas de futbol y de básquetbol. | La de básquetbol es muy clara y la de futbol, verde oscura en las dos fechas. | Corregido: piso claro en básquetbol, que salía azul, y césped oscuro en futbol. | 3 % | 2373–2381 | Canchas de voleibol y frontón que menciona un tercero. |
| Z11 | Orilla de la cancha de futbol, circuito y terreno. | Franja oscura al oriente de la calle. | Mancha de matorral y suelo. | 12 % | 2374–2382 | Alumbrado de la cancha, que OSM registra sin ubicar. |
| Z12 | Terreno al sur de Gobierno. | Suelo café uniforme; la punta de Gobierno no es roja. | Suelo según la imagen. | 10 % | 2376–2382 | Andadores que OSM no tenga. |
| Z13 | Terreno entre Gobierno y Aulas 2, con el circuito al centro. | Verde al norte de la calle y claro al sur. | Claro entre los dos edificios. | 44 % | 2368–2375 | Uso del claro. |
| Z14 | Matorral o pastizal. Junto a la vía del tren. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2367–2371 | Tipo de cerca en el lindero. |
| Z15 | Mitad norte de Aulas 2 y circuito. | Techo rojo alargado sobre la huella. | Edificio de tres niveles con el tono observado. | 25 % | 2371–2377 | Fachada norte. |
| Z16 | Cabeceras poniente de Aulas 1 y 2 y andador. | Los techos rojos terminan donde termina la huella. | Andadores de OSM y cabeceras redondeadas de las huellas. | 0 % | 2375–2383 | Escaleras y rampas. |
| Z17 | Patio entre Aulas 1 y 2. | Franja oscura entre dos techos rojos. | Patio con el andador de OSM. | 0 % | 2377–2382 | Jardineras y paso a cubierto, si existen. |
| Z18 | Aulas 1, andador sur y dos construcciones menores. | Techo rojo sobre la huella. Las construcciones menores no se distinguen. | Edificio de tres niveles; las dos menores, sin nombre y con tono neutro. | 10 % | 2379–2386 | Confirmar que las dos construcciones existen y su uso. |
| Z19 | Matorral, circuito y cruce de andadores. | Verde al norte de la calle; rojizo junto a los andadores. | Calle y andadores de OSM. | 62 % | 2367–2377 | Material de los andadores. |
| Z20 | Matorral o pastizal. Junto a la vía del tren. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2364–2371 | Tipo de cerca en el lindero. |
| Z21 | Curva del circuito y una construcción de 10 m². | Verde al norte. Franja rojiza sobre el andador. La construcción no se distingue. | Curva y andador de OSM; construcción sin nombre. | 43 % | 2369–2375 | Confirmar la construcción y el material del andador. |
| Z22 | Mitad poniente de la explanada central. | Superficie clara y despejada; la parte norte es más oscura. | Agregada: la explanada no está en OSM. | 0 % | 2376–2382 | Si es tierra, grava o pavimento. |
| Z23 | Mitad oriente de la explanada y orilla de Ligeros I. | Clara hasta el andador y oscura después. | Agregada con borde en los andadores. | 4 % | 2375–2382 | Si es tierra, grava o pavimento. |
| Z24 | Acceso peatonal y construcción de 99 m². | Zona gris clara, como pavimento. La construcción no se separa del piso. | Vano de 3.5 m donde el andador cruza el lindero. Se quitó la bahía exterior, que el generador llenaba de casetas. | 0 % | 2382–2393 | Puerta, caseta y uso de la construcción. |
| Z25 | Andador junto a Pesados I. | Suelo gris y arranque del techo blanco. | Andador de OSM y nave. | 0 % | 2382–2395 | Fachada poniente de la nave. |
| Z26 | Circuito norte y poniente de la cafetería. | El tercio poniente de la huella es oscuro, no rojo. | Edificio de un nivel sobre toda la huella de OSM. | 42 % | 2364–2377 | Si el tercio poniente es terraza u otro techo. |
| Z27 | Oriente de la cafetería y construcción de 18 m². | Techo rojo en la parte oriente. La construcción no se distingue. | Edificio de un nivel; construcción sin nombre. | 38 % | 2367–2377 | Uso de la construcción. |
| Z28 | Curva nororiente del circuito y fin del andador. | Verde fuera de la curva y claro dentro. | Suelo claro dentro de la curva. | 48 % | 2368–2375 | A dónde lleva el andador. |
| Z29 | Laboratorios Ligeros I y patio entre los dos edificios. | Techo terracota oscuro. En el patio, una superficie blanca tan brillante como los techos de Pesados. | Edificio de dos niveles. Agregada la superficie blanca, al ras. | 0 % | 2377–2387 | Si la superficie blanca es una cubierta. |
| Z30 | Laboratorios Ligeros II y construcción de 45 m². | Techo terracota oscuro. La construcción no se distingue. | Edificio de dos niveles; construcción sin nombre. | 0 % | 2377–2386 | Fachada y uso de la construcción. |
| Z31 | Terreno entre Ligeros II y el circuito. | Claro en abril y gris en septiembre. | Suelo claro con su contorno. | 23 % | 2373–2385 | Uso del terreno. |
| Z32 | Matorral o pastizal. Lindero norte. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 97 % | 2364–2373 | Tipo de cerca en el lindero. |
| Z33 | Matorral o pastizal. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2370–2376 | Comprobar en visita. |
| Z34 | Matorral y orilla de una construcción de 130 m². | La construcción se ve como un punto claro. | Construcción sin nombre, con suelo descubierto alrededor. | 88 % | 2366–2374 | Uso; puede no ser de la unidad. |
| Z35 | Grupo de tres construcciones aisladas. | La poniente se ve clara; las otras dos no se separan de ella. | Tres volúmenes sin nombre, de un nivel. | 83 % | 2363–2368 | Uso; pueden no ser de la unidad. |
| Z36 | Matorral o pastizal. | Verde en septiembre, con un claro que entra por el norte. | Claro en la esquina norte. | 90 % | 2359–2365 | Uso del claro. |
| Z37 | Punta oriente del predio. | Verde en septiembre, con suelo claro en la punta norte. | Claro en la punta norte. | 81 % | 2357–2362 | Tipo de cerca en el lindero. |
| Z38 | Laboratorios Pesados I y paso entre naves. | Techo blanco sobre la huella en las dos fechas. | Nave de techo claro; construcción menor entre naves, sin nombre. | 0 % | 2385–2394 | Altura de la nave y laboratorios que contiene. |
| Z39 | Laboratorios Pesados II. | Techo blanco cargado al oriente; el tercio poniente es menos brillante. | Nave de techo claro sobre toda la huella de OSM. | 0 % | 2385–2390 | Si el tercio poniente tiene otro techo o es un patio. |
| Z40 | Circuito oriente y matorral. | Claro junto a la calle y verde después. | Calle de OSM y límite del matorral. | 67 % | 2377–2387 | Comprobar en visita. |
| Z41 | Calle de servicio al sur de Pesados y construcción de 23 m². | Suelo claro a los lados de la calle. La construcción no se distingue. | Calle de OSM, suelo claro y construcción sin nombre. | 0 % | 2388–2396 | Uso de la construcción. |
| Z42 | Norte del estacionamiento. | Superficie gris rojiza uniforme, como asfalto. | Estacionamiento de OSM con cajones supuestos. | 4 % | 2385–2391 | Número y orden de los cajones. |
| Z43 | Brazo sur del estacionamiento y calle de salida. | La misma superficie gris rojiza. | Estacionamiento de OSM con cajones supuestos. | 0 % | 2388–2397 | Uso de la isleta central. |
| Z44 | Matorral o pastizal. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2374–2382 | Comprobar en visita. |
| Z45 | Matorral o pastizal. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2369–2377 | Comprobar en visita. |
| Z46 | Matorral o pastizal. Lindero suroriente. | Verde en septiembre y café en abril, en toda la zona. | Suelo según la imagen. | 100 % | 2363–2374 | Tipo de cerca en el lindero. |
| Z47 | Borde del estacionamiento y matorral. | Límite diagonal claro entre asfalto y vegetación. | Coincide con el polígono de OSM. | 58 % | 2380–2388 | Comprobar en visita. |
| Z48 | Matorral o pastizal. Lindero oriente. | Verde en septiembre, café en abril. | Suelo según la imagen. | 96 % | 2376–2384 | Tipo de cerca en el lindero. |
| Z49 | Punta oriente del estacionamiento. | Suelo muy claro junto al estacionamiento. | Suelo claro con su contorno. | 11 % | 2383–2395 | Si es una ampliación del estacionamiento. |
| Z50 | Acceso vehicular y punta sur del predio. | Verde ralo y suelo café. | Vano en la barda sobre la puerta de OSM. La caseta y la pluma son supuestas. | 31 % | 2388–2396 | Puerta, caseta y letrero reales. |

## Pendientes de todo el plantel

- Contrastar las 50 zonas con imagen aérea de alta resolución.
- Consultar el croquis oficial y las fotografías del IPN para fachadas y nombres.
- Visita: alturas, puertas, escaleras, rampas, barda y desniveles.
