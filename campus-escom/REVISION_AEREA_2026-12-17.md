# ESCOM · referencia aérea, franjas y huellas · 17 de diciembre de 2026

Fases 2 a 4 del método de la capa de vista (ver `MEMORIA_COMPARTIDA.md`). Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics), teselas x 117748–117753 e y 233170–233175, consultadas en el navegador con [muestreo-aereo.html](muestreo-aereo.html). El raster no se guarda: sólo quedan datos derivados. Orientación de ESCOM: x = px − 895 y z = py − 390 en metros; **+x ≈ este y +z ≈ sur** (en Azcapotzalco es al revés). Precisión de lectura ±3–5 m.

## Fase 2 · referencia-aerea.js

- **Azoteas.** Mediana de color a más de 2.5 m del borde de cada huella: 1 `#b9a492`, 2 `#baa491`, 3 `#bba794`, 4 `#bea996`, 5 `#b1846d`, LAB `#a89b8e`, GOB `#cbbcaa`, AUD `#afa795`, CAF `#a7745e`. **CAFE** sólo dio 12 muestras bajo una copa (verde oscuro): usa el tono por defecto. LAB incluye sus paneles solares en la mediana.
- **Arbolado.** 437 puntos de copa (3 772 celdas de 2 m con verde oscuro) dentro del predio y fuera de las huellas. No es un inventario.

## Fase 3 · franjas

Hecha a mano con el ayudante (rejilla de 10 m y `enModelo()`), no con subagentes, por el tamaño del predio. Sólo lo observado:

| Franja | Archivo | Observado |
| --- | --- | --- |
| x −150…−50 | [referencia-zona-1.js](referencia-zona-1.js) | Hilera baja junto al andador sur entre CAF y el edificio 5; seto sobre la cerca al poniente de la cancha; claro en la cancha de concreto. |
| x −50…50 | [referencia-zona-2.js](referencia-zona-2.js) | Claro en el terreno de tierra al sur del edificio 4 y sus dos árboles aislados. |
| x 50…155 | [referencia-zona-3.js](referencia-zona-3.js) | Fila de copas junto a la barda nororiente y fila en el borde oriente del estacionamiento. |

## Fase 4 · huellas contra la imagen (sin mover nada)

| Elemento | Veredicto |
| --- | --- |
| Edificios 1, 2, 3, 4, 5 y LAB | Coinciden con las cubiertas dentro de ±3 m. |
| GOB y AUD | Coinciden; el patio de GOB se ve en la imagen donde lo marca la huella. |
| CAF | Coincide; posible desfase de ~2 m al poniente, dentro de la precisión de lectura. |
| CAFE | No verificable: la cubierta queda bajo una copa. |
| Estacionamiento oriente | El polígono parece rebasar la barda unos metros en la esquina sureste. Es un dato protegido: si molesta, recortarlo al dibujar con una máscara. |
| Terreno sureste | En la imagen hay tierra desnuda, un autobús y una camioneta estacionados; el modelo no los dibuja (no se añadió nada). |

Ninguna diferencia justifica mover una huella sin la decisión de Gabriel.

## Pendientes

El arbolado del poniente se ve más ralo que en la imagen porque `vida-vista.js` sólo planta donde el mapa del modelo es verde o tierra; revisar `esVerde` o añadir árboles fijos. No se compararon las vistas a nivel de piso zona por zona.

## Revisión por zonas con antes y después · 17 de diciembre de 2026 (segunda pasada)

Mismas tres franjas (x −150…−50, −50…50, 50…155). Por zona: una vista cenital y dos a nivel de piso (1.7 m), con los mismos encuadres antes y después (JSON de encuadres y capturas fuera del repositorio, en la entrega de la revisión).

**Arbolado del poniente (pendiente de la primera pasada).** Causa medida: de los 437 puntos de copa de `referencia-aerea.js`, 167 caían sobre el suelo sin pavimentar del predio (`Predio_aproximado`, #b1be94), que `esVerde` no cuenta como verde; ahí se descartaban. Por franja se descartaban 95 de 127 (poniente), 50 de 131 (centro) y 96 de 179 (oriente; 60 de ellos sobre el asfalto del estacionamiento, que sigue sin árboles). Corrección (sólo vista): `mapaDeSuelo()` añade `esVerde.plantable`, que también admite el suelo del predio, y `vida.plantar` la usa; las personas siguen evitando sólo el área verde. Árboles en la vista: 104 → 369.

**Evidencia.** «Guardar cambios» con este código, en el mismo equipo, idéntico byte a byte a la exportación de referencia del código anterior (dos GLB, dos PNG, `campus_editado.json` y `rutas.json`). `verificar-campus-escom.mjs`, `verificar-planteles-ipn.mjs` y `sitio-web/verificar.mjs` en verde; visor autónomo sin errores de consola.

**Supuesto.** Un punto de copa sobre suelo sin pavimentar del predio es un árbol con el tronco ahí; la imagen sólo muestra la copa.

**Pendientes.** CAFE sigue sin verificar bajo la copa. Esta pasada no volvió a consultar la imagen aérea (el acceso a Esri no estaba disponible en el entorno): no hay hileras, claros ni setos nuevos.
