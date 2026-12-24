# ESIME Azcapotzalco · 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: llevar el plantel al detalle de las unidades UAM, revisado en 50 zonas y con mejoras muy visibles. Continúa la [revisión del 23 de diciembre](REVISION_50_ZONAS_2026-12-23.md) con la misma cuadrícula de 5 × 10.

**Resultado:** 38 zonas con cambios, 5 revisadas sin cambio y 7 fuera del predio.

## Comparación con la UAM

| Medida del GLB | Antes | Ahora | UAM Lerma |
| --- | ---: | ---: | ---: |
| Triángulos | 49,028 | 117,821 | 117,843 |
| Tamaño | 2.4 MB | 5.9 MB | 6.3 MB |

La comparación mide cantidad de geometría, no exactitud. Los edificios 1, 2, 3, 4, 5, 6, 8 y 10 dejaron de ser prismas y tienen volúmenes, cubiertas y fachadas propias. Las huellas de OSM no se movieron.

## Fuentes

| Clave | Fuente | Uso |
| --- | --- | --- |
| **O** | OpenStreetMap, ya en [osm.json](osm.json) (ODbL) | Huellas, contorno, vialidad, canchas y niveles. |
| **E** | Esri World Imagery, datos ya derivados en [referencia-aerea.json](referencia-aerea.json) | Árboles y manchas de pavimento. |
| **L** | [Lámina de instalaciones del IPN](https://www.esimeazc.ipn.mx/assets/files/esimeazc/img/instalaciones/mapa33.jpg) | Qué construcciones existen y su orden relativo. |
| **G** | Google Maps, vista aérea | Sólo consulta visual de cubiertas y patios. |
| **S** | Google Street View, enero y febrero de 2025 y junio de 2026 | Sólo consulta visual de fachadas, reja y accesos. |

De Google y de la lámina no se copiaron imágenes ni se calcaron medidas. Lo que OSM no traza se coloca por relación con las huellas, por ejemplo «entre el 2 y el 3». Cada anexo guarda su fuente y su regla de posición en [maqueta.json](maqueta.json). Los números de cajones y de árboles son del modelo, no conteos de campo.

## Zonas

| Zona | x / z (m) | Predio | Qué había | Qué se ve en la referencia | Qué cambió | Fuente | Observado | Supuesto o ilustrativo |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| `Z01` | -158 a -95 / -172 a -138 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z02` | -95 a -32 / -172 a -138 | 0 % | Sólo el borde de la barda. | Acceso peatonal principal con muro blanco. | Pilar poniente del acceso principal. | L, S | El acceso existe | Su punto exacto sobre la reja |
| `Z03` | -32 a 32 / -172 a -138 | 16 % | Barda continua y pavimento sin forma. | Reja roja sobre murete y llegada peatonal. | Reja, murete y explanada enlosada. | S, O, E | Reja y acceso | Tamaño y despiece de la explanada |
| `Z04` | 32 a 95 / -172 a -138 | 17 % | Barda continua. | Reja roja con árboles detrás. | Reja y murete. | S, O | Reja | Separación de barrotes |
| `Z05` | 95 a 158 / -172 a -138 | 63 % | Barda y 12 árboles. | Área arbolada al norte de Posgrado. | Reja en el frente de Granjas; barda y árboles se conservan. | S, O, E | Reja al frente | El lindero restante sigue aproximado |
| `Z06` | -158 a -95 / -138 a -103 | 30 % | Una nave suelta y barda. | La lámina dibuja las Aulas C en forma de U. | Brazo sur y unión poniente de las Aulas C; reja. | L, G | La U y la reja | Unión poniente: queda bajo árboles en la vista aérea |
| `Z07` | -95 a -32 / -138 a -103 | 85 % | Nave genérica, barda y 13 árboles, varios sobre pavimento. | Torre de ladrillo, motos en azul, reja con letras. | Torre de agua, estacionamiento de motos, letras ESIME, reja, casetas y nave con cubierta propia. | L, S, G, E | Torre, motos, letras y reja | Altura de la torre (13 m) y número de motos |
| `Z08` | -32 a 32 / -138 a -103 | 100 % | Edificio 1 como prisma; jardín sin elementos. | Edificio blanco de faldones guinda; subestación hacia el acceso. | Fachada poniente y azotea del 1; subestación con señal; explanada. | L, S, G, O | Faldones, azotea y subestación | Vanos de la cara poniente |
| `Z09` | 32 a 95 / -138 a -103 | 55 % | Edificio 1 como prisma y barda. | Reja, setos y palmas frente al 1. | Testero norte del 1, seto, dos palmas y reja. | S, G | Setos, palmas y reja | Número y posición de las palmas |
| `Z10` | 95 a 158 / -138 a -103 | 79 % | Posgrado con franjas genéricas. | Dos pisos alrededor de un patio. | Faldones, columnas, pasillo volado y jardinera del patio; reja. | O, G, S | Patio y volumen | Vanos y pasillo: casi no se ven desde la calle |
| `Z11` | -158 a -95 / -103 a -69 | 59 % | Laboratorios y Edificio 3 con techo plano. | Naves con cubierta de sierra. | Dientes de sierra del 3, brazo sur de Aulas C, techo ligero de Laboratorios. | G, L, O | Sierra y cubiertas | Altura de los dientes |
| `Z12` | -95 a -32 / -103 a -69 | 100 % | Tres prismas y 21 cajones apretados. | Extremo norte de las naves 2 y 3 y vuelta vehicular. | Sierra del 2 y del 3, vialidad asfaltada, 6 cajones fuera del paso y andador. | G, O, L | Sierra y vialidad | Reparto de cajones |
| `Z13` | -32 a 32 / -103 a -69 | 100 % | Edificios 1 y 2 como prismas; aire acondicionado genérico. | Campo de domos y cubo de luz en el 2; puerta del 1. | Domos, registros y cubo del 2; puertas; andadores; seto. | G, S, L | Domos, cubo y puerta oriente del 1 | Conteo de domos; puertas restantes |
| `Z14` | 32 a 95 / -103 a -69 | 56 % | 16 árboles, algunos sobre la llegada al 1. | Plaza frente a la puerta del 1, reja con letras. | Plaza enlosada, testero sur del 1, Decanato (borde), letras IPN, palma y reja. | S, E | Plaza, letras y reja | Despiece de la plaza; el mural no se copia |
| `Z15` | 95 a 158 / -103 a -69 | 65 % | Vialidad de Posgrado sin cajones. | Estacionamiento en dos hileras con cipreses. | 12 cajones, 5 cipreses, andador, puerta y seto. | G, S, O | Estacionamiento y cipreses | Número exacto; puerta sur |
| `Z16` | -158 a -95 / -69 a -34 | 66 % | Edificio 3 con dos pisos de ventanas a la calle. | Muro ciego de ladrillo crema bajo la sierra. | Muro de ladrillo, columnas oscuras y vidrio al norte de cada diente. | S, G, O | Muro, remate y sierra | Altura libre |
| `Z17` | -95 a -32 / -69 a -34 | 100 % | Crujías genéricas y 41 cajones. | Dos naves frente a frente con estacionamiento al centro. | Crujías con columnas, puerta del 3, asfalto y 28 cajones libres del paso. | G, O, L | Sierras y estacionamiento | Ritmo de columnas; puerta |
| `Z18` | -32 a 32 / -69 a -34 | 100 % | Techo plano con aire acondicionado genérico. | Domos en el 2; jardín al oriente. | Domos y registros del 2; andador. El edificio sin nombre de OSM se conserva. | G, O, L | Domos | El edificio sin nombre no se ve: requiere decisión |
| `Z19` | 32 a 95 / -69 a -34 | 56 % | Barda, 8 árboles y 5 cajones. | Acceso vehicular, Decanato y letrero grande. | Portón, caseta, Decanato, letrero institucional, letras IPN, seto y nave ligera de enfrente. | S, L | Acceso, Decanato y letrero | Fondo del Decanato y largo de la nave |
| `Z20` | 95 a 158 / -69 a -34 | 50 % | Explanada y cubierta clara. | Coincide con la vista aérea. | Sin cambio de volumen. | E, G | Explanada y cubierta | Altura de la cubierta |
| `Z21` | -158 a -95 / -34 a -0 | 73 % | Edificio 3 con ventanas a la calle. | Muro crema y sierra. | Dientes 5 a 8 con extractores; muro de ladrillo del lindero. | S, G, O | Muro, sierra y extractores | Posición de cada extractor |
| `Z22` | -95 a -32 / -34 a -0 | 100 % | Techos planos y 29 cajones. | Retorno vehicular; sanitarios al sur. | Crujías, Sanitarios (parte), asfalto y 9 cajones fuera del paso. | G, L, O | Retorno y sanitarios | Tamaño de Sanitarios |
| `Z23` | -32 a 32 / -34 a -0 | 100 % | Edificios 2 y 8 como prismas. | Azotea con domos; testero del 8 con recuadro IPN. | Segundo cubo de luz del 2, testero y recuadro del 8, andadores. | G, S, O | Cubo y testero | Andadores aproximados |
| `Z24` | 32 a 95 / -34 a -0 | 56 % | Lote de trabajadores con cajones cruzando el paso. | Hilera de autos junto a la reja. | Vialidad al poniente, 13 cajones al oriente y reja; extremos de dos naves ligeras. | S, G, O | Lote y reja | Número de cajones |
| `Z25` | 95 a 158 / -34 a -0 | 36 % | Explanada y cubierta clara. | Coincide con la vista aérea. | Sin cambio de volumen. | E, G | Explanada | Uso de la explanada |
| `Z26` | -158 a -95 / -0 a 34 | 81 % | Barda cerrada y 11 cajones. | Portón de la Cerrada de Cecati. | Acceso, caseta, vialidad y últimos dientes del 3; 6 cajones. | S, L, O | Portón y caseta | Trazo interior de la vialidad |
| `Z27` | -95 a -32 / -0 a 34 | 100 % | Jardín arbolado sin senderos; cajones sobre el paso. | Andadores que cruzan el jardín y mesas. | Cuatro andadores, tres mesas con sombrilla y Sanitarios. | L, G | Andadores y sombrillas | Trazo y número de mesas |
| `Z28` | -32 a 32 / -0 a 34 | 100 % | Edificio 8 como prisma. | Fachadas con faldón blanco inclinado y setos. | Faldones, puerta oriente, tinacos, setos, mesa y andadores. | S, G, L | Fachada oriente y setos | Cara poniente por semejanza |
| `Z29` | 32 a 95 / -0 a 34 | 56 % | Barda y 4 cajones. | Reja con letras; nave ligera enfrente. | Letras IPN, reja, 7 cajones y nave sur del Centro de Apoyo a Estudiantes. | S, G | Letras, reja y nave | Largo de la nave |
| `Z30` | 95 a 158 / -0 a 34 | 22 % | Pasto y 3 árboles. | Franja verde. | Sin cambio. | E, G | Franja verde | Nada añadido |
| `Z31` | -158 a -95 / 34 a 69 | 88 % | Edificio 4 como prisma y barda. | Biblioteca más baja al norte; reja con letras. | Biblioteca con cancel de vidrio, escalones, seto, palma, letras y reja. | S, L, G, O | Biblioteca, letras y reja | Altura de la biblioteca |
| `Z32` | -95 a -32 / 34 a 69 | 100 % | Edificios 5 y 10 como prismas. | Sierra en el 5; cuatro pisos y trabes en el 10. | Sierra del 5, ventanas y trabes del 10, núcleo de escalera y andadores. | G, L, O | Sierra, trabes y núcleo | Ancho del núcleo; puertas |
| `Z33` | -32 a 32 / 34 a 69 | 100 % | Mancha de pavimento y 19 árboles. | Patio enlosado; construcción entre el 8 y el 6. | Patio 5-6, construcción de dos pisos, andadores y vialidad. | L, G, E | Patio y construcción | Altura y contorno de la construcción |
| `Z34` | 32 a 95 / 34 a 69 | 56 % | Barda y 16 árboles. | Acceso de Granjas sur, cerrado. | Portón sur, reja y cubierta de la cancha (parte). | S, O | Portón y reja | Ancho del portón |
| `Z35` | 95 a 158 / 34 a 69 | 8 % | Borde del predio. | Franja arbolada. | Sin cambio. | E, G | Árbol | Nada añadido |
| `Z36` | -158 a -95 / 69 a 103 | 94 % | Edificio 4 como prisma. | Tres pisos con aletas verticales; equipos al centro. | Aletas, condensadoras, tinacos, cubo, Salón de Música, Gimnasio (parte), palma y reja. | S, G, L | Aletas, equipos y anexos | Tamaño de los anexos |
| `Z37` | -95 a -32 / 69 a 103 | 100 % | Edificios 5, 6 y 10 como prismas. | Crujía del 5 unida al 6; azotea con trabes. | Sierra y crujía del 5, trabes del 10, pórtico del 6 (parte). | G, L, O | Sierra y trabes | Caras interiores |
| `Z38` | -32 a 32 / 69 a 103 | 100 % | Edificio 6 como prisma; patio sin forma. | Dos pisos con faldón oscuro y un 6 en el testero. | Faldones, pórtico, número 6, equipos, setos, palma y patio. | S, G, L | Testero, faldón y patio | Pórtico y puerta |
| `Z39` | 32 a 95 / 69 a 103 | 49 % | Cancha abierta; una copa encima. | OSM marca la cancha como cubierta. | Cubierta curva sobre columnas; copas fuera de la línea. | O, G | Cancha cubierta | Forma y altura del arco |
| `Z40` | 95 a 158 / 69 a 103 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z41` | -158 a -95 / 103 a 138 | 26 % | Barda y un árbol. | Gimnasio al sur del 4. | Gimnasio, parte del Salón de Música y reja en Cecati. | L, G, S | Gimnasio | Altura y ventanas |
| `Z42` | -95 a -32 / 103 a 138 | 49 % | Edificio 5 y barda sur. | Nave baja pegada al 5. | LPAIC, último diente con nervaduras. | L, G | LPAIC | Altura y ventanas |
| `Z43` | -32 a 32 / 103 a 138 | 71 % | Edificio 6 y 15 árboles. | Franja arbolada al sur del 6. | Fachada sur del 6; árboles y barda se conservan. | G, E | Franja arbolada | Vanos de la fachada sur |
| `Z44` | 32 a 95 / 103 a 138 | 35 % | Cancha con copas encima. | Cancha descubierta. | Copas reducidas fuera de la línea; brazos de los tableros. | O, E | Cancha | Tipo de tablero |
| `Z45` | 95 a 158 / 103 a 138 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z46` | -158 a -95 / 138 a 172 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z47` | -95 a -32 / 138 a 172 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z48` | -32 a 32 / 138 a 172 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |
| `Z49` | 32 a 95 / 138 a 172 | 23 % | Extremo sur con 4 árboles. | Punta arbolada del predio. | Sin cambio. | E, G | Árboles | Nada añadido |
| `Z50` | 95 a 158 / 138 a 172 | 0 % | Fuera del predio. | — | Sin cambio. | — | — | — |

## Construcciones añadidas

Once: Aulas C (brazo sur y unión), Sanitarios, Subestación, Decanato, construcción entre el 8 y el 6, LPAIC, Gimnasio, Salón de Música y dos naves del Centro de Apoyo a Estudiantes. Su existencia sale de la lámina, de Google o de ambas; el Decanato, de un rótulo visto en Street View. Su tamaño es aproximado.

## Por decidir

- **Edificio sin nombre (way/353889874).** OSM lo traza entre el 1 y el 8. La vista aérea no muestra un edificio ahí y la lámina dibuja jardín. Se conserva hasta que Gabriel decida.
- **Número del Edificio 8.** La lámina rotula 7 (CELEX y cafetería) al que OSM llama 8, y pone el 8 en la construcción más pequeña del sur. Se conservan los nombres actuales.
- **Muro de la Cerrada de Cecati.** El muro del Edificio 3 da a la calle; el contorno de OSM pasa unos metros más afuera. La barda se conserva.

## Lo que falta por comprobar

- Alturas y entrepisos: son estimaciones, sin levantamiento.
- Fachadas de Posgrado y caras interiores tapadas por árboles.
- Puertas marcadas como `supuesto` en `entorno.entradas`.
- Número de domos, cajones, palmas y equipos.

## Reproducir y verificar

1. `node generador-planteles/construir-maqueta.mjs esime-azcapotzalco` lee [detalle-maqueta.mjs](detalle-maqueta.mjs) y escribe la maqueta.
2. La forma está en [detalle-esime-azcapotzalco.js](../generador-planteles/detalle-esime-azcapotzalco.js).
3. `node campus-esime-azcapotzalco/verificar-detalle.mjs` comprueba piezas sin apoyo, vegetación fuera del predio o dentro de edificios, copas sobre canchas, anexos encimados, huellas sin mover y aviso fijo.
