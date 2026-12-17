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

### Observaciones de Gabriel sobre la vista (17 dic 2026)

| Punto | Qué se encontró | Qué se hizo |
| --- | --- | --- |
| Bancas flotando | Las siete bancas de la explanada y las bancas de las mesas del área de estudio norte no tenían patas: el asiento quedaba 7 cm sobre el adoquín, sin apoyo. | Dos apoyos por banca en la explanada y dos por banca en las mesas del norte (90 nodos `Apoyo_de_banca`). No se movió ninguna banca. |
| Cosas flotando en los techos | No son paneles solares: es la marca «copyright @gabrielhuav» (`Marca_copyright_modelo`), que flota sobre todo el predio por diseño. Las manchas grises de las azoteas son el tono observado, no objetos. | Sin cambio: la marca se conserva fija por regla. |
| Explanada pequeña | Ya ocupa todo el hueco entre Gobierno, Laboratorios y los edificios 1 y 2: unos 40 × 38 m en el marco del campus. Esas huellas coinciden con la imagen aérea ±3 m. | Sin cambio. Agrandarla exige mover huellas de edificios: queda para Gabriel. Falta contrastar el adoquín con Esri. |
| Falta la barda | El modelo no tenía cerca perimetral. | `Barda_perimetral` en el modelo: muro de 2,4 m, albardilla y pilastras cada 6 m sobre el contorno del predio (`site`). Vanos en el acceso de Gobierno (9 m, vehicular), en el de cafetería y donde un andador llega al borde (3,6 m). En la vista, ningún tronco queda a menos de 0,9 m del muro. |

**Evidencia.** Exportación contra la referencia propia: `campus_editado.json` y `rutas.json` idénticos. GLB: 4 595 → 4 871 nodos, sólo altas (`Barda_perimetral`, 7 tramos, 9 muros, 9 albardillas, 160 pilastras y 90 apoyos de banca); ningún nodo previo cambió de posición. Plano: 6 854 píxeles distintos, todos a menos de 2 px del contorno del predio; mismo tamaño, 1220 × 1420. Comprobadores en verde; visor autónomo sin errores.

**Supuestos.** El contorno `site` es aproximado; la barda lo sigue tal cual. Altura y acabado no medidos. El vano en el andador poniente (x ≈ −64, z ≈ 46) supone un acceso que no está en la lista de accesos: por confirmar. El acceso principal queda 56 m dentro del predio, así que no abre la barda. El polígono del estacionamiento oriente rebasa el contorno hasta 4,7 m en la esquina sureste; la barda corta ese asfalto, como ya se veía en la imagen aérea.
