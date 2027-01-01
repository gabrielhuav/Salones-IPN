# Fuentes y decisiones · ESCOM · 20 octubre 2026

## Referencias primarias consultadas

1. [Ubicación oficial ESCOM](https://www.escom.ipn.mx/htmls/conocenos/ubicacion.php): identificación del plantel de Zacatenco, Av. Juan de Dios Bátiz y Miguel Othón de Mendizábal. No se confundió con CIC/CIDETEC, que aparecen en la misma vista satelital pero no se incorporaron como edificios ESCOM.
2. [Sede ICPC México 2026](https://finals2026.icpcmexico.org/sede), organizador del evento: croquis general, fotografía de Laboratorios, existencia de Edificio 5 y uso de su sótano. [Croquis en alta resolución](https://finals2026.icpcmexico.org/_astro/escom-croquis.CZRTYkfH.jpg). Se decodificaron sus siete QR y se consultaron todos los planos enlazados.
3. Planos oficiales ESCOM 2022: [1](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio1.png), [2](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio2.png), [3](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio3.png), [4](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio4.png), [5](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificio5.png), [Laboratorios](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edificioLabs.png), [Gobierno](https://www.escom.ipn.mx/docs/conocenos/ubicacion/croquisESCOM2022_edifGobierno.png). Confirman PB/P1/P2 de las aulas y LAB, PB/P1 de Gobierno, biblioteca y escalera/patio. Son esquemas funcionales, no planos ejecutivos acotados.
4. [Protección Civil semestre 2025-1, página 7](https://www.escom.ipn.mx/docs/escomunidad/formatosDocumentos/proteccion_civil_25_1.pdf): contraste de distribución, dos filas laterales de aulas, LAB y 5 en el eje central. No se presentaron sus indicaciones de evacuación como rutas accesibles de la app.
5. [Protección Civil 2019, página 5](https://www.escom.ipn.mx/docs/escomunidad/formatosDocumentos/uipc_presentacion20191.pdf): referencia histórica; no usar su inventario como completo para 2026, pues no incluye el Edificio 5.
6. [Plan integral de regreso 2020](https://www.escom.ipn.mx/docs/slider/planIntegralRegresoClases_ESCOM2020.pdf), pp. 18 y 22–30: fotos de barra, cafetería roja con cubierta ligera, accesos de Gobierno/principal/cafetería, jardines y escaleras. Se revisaron láminas fotográficas con vistas diferentes. Las restricciones sanitarias de ese año **no** se consideran vigentes. Cafetería y barra están en su ubicación de croquis; operación actual por confirmar.
7. [Directorio actual ESCOM](https://www.escom.ipn.mx/htmls/conocenos/organigramaDirectorio.php): Gobierno PB/P1, biblioteca y Gestión Escolar. [Servicio de biblioteca](https://www.escom.ipn.mx/SSEIS/serviciosestudiantiles/servicios/biblioteca.php): fotografías interiores contrastadas; no se construyó una biblioteca independiente ficticia.
8. [OpenStreetMap](https://www.openstreetmap.org/#map=19/19.5047/-99.1467), datos del 20 octubre 2026: huellas y puntos de acceso. © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). IDs originales en `calibracion/huellas.json` y `puntos.json`. Trazados derivados de OSM sujetos a ODbL; la marca del autor del modelo no sustituye dicha atribución.
9. [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer), mosaico consultado el 20 octubre 2026. Teselas z19, primera columna/fila y origen en `georreferencia.json`. La fecha de consulta **no** es fecha de adquisición de la imagen. Se usó como referencia de comparación; no se distribuyen teselas ni fotografías como texturas del modelo.

## Distribución y discrepancias resueltas

Gobierno queda al extremo norte del conjunto, Auditorio adosado por el exterior y el patio de Gobierno permanece abierto. Explanada al sur de Gobierno. Aulas 1/3 al poniente y 2/4 al oriente; LAB central seguido del 5. Dos patios longitudinales entre brazos laterales y el bloque central. La malla de caminos pasa por exteriores; los puentes superiores son geometría esquemática, sin añadir conexiones transitables de PB a través de cuerpos cerrados.

OSM agrega los dos cuerpos poniente bajo «Edificio 1» y los dos oriente bajo «Edificio 2». Además, dos polígonos del cuerpo central sur están rotulados como 3 y 4. Se usaron los croquis oficiales 2022/2025/2026 para **dividir las filas 1/3 y 2/4**, y representar el cuerpo central sur como **5**. No se copiaron las etiquetas incorrectas de OSM. La división interna de volúmenes se estima en los núcleos de escalera visibles; no es deslinde estructural medido.

## Calibración reproducible

`calibracion/puntos.json` contiene ocho correspondencias de esquinas: coordenada métrica inicial OSM y destino satelital este/norte. Se ajusta `[x,z,1] × matriz3x2 → [este,norte]` por mínimos cuadrados. Origen geográfico del plano de trabajo: 19,5047030751° N, −99,1467189789°. Se usa R=6378137 y cos(latitud) para convertir a metros locales. La matriz se incorpora sólo a las tres esquinas del PNG; las apps no deben volver a escalar la geometría ni aplicar dos veces la matriz.

`node ../verificar-campus-escom.mjs` recalcula los residuos del ajuste almacenado. RMS 0,816 m es **interno**, con controles escogidos sobre las mismas referencias que originan la geometría. No son controles GPS independientes. La resolución de imagen, el paralaje de cubierta, la antigüedad y el trazado manual impiden deducir exactitud absoluta a partir de ese RMS. Se declara incertidumbre orientativa 5–12 m, con verificación de campo pendiente. Entrepisos 3,4 m estimados; sin cotas de altura oficiales.

## Pendientes reales

- Recorrido de campo para accesos abiertos, rampas, pendientes, ancho libre y puntos exactos de puertas; por ahora la red marca toda accesibilidad como no confirmada.
- Los interiores se recorren en el visor desde el 31 de diciembre de 2026 (ver [Interiores](#interiores-conectados-31-de-diciembre-de-2026)). `rutas.json` sigue siendo sólo de planta baja. El estacionamiento subterráneo bajo el Edificio 4 se dibuja con medidas aproximadas (ver [Subterráneo, cancha y pórticos](#subterráneo-cancha-pórticos-y-bocas-a-la-calle-31-de-diciembre-de-2026)). Del sótano del Edificio 5 no hay cotas ni fotos del interior, y sigue sin dibujarse.
- Revisar cambios posteriores a 2022 en servicios/aulas y la operación actual de la barra de café. Rótulo de acceso, mobiliario, asta, puentes, escaleras, colores y detalles son interpretaciones.
- La integración en Android ya usa las exportaciones de esta carpeta. Las pruebas de campo quedan pendientes.

## Revisión por zonas · 28 de noviembre de 2026

Se compararon las fotos de campo del corpus ESCOM (prefijos de ID en la tabla) con el corpus de Internet etiquetado (números de seis dígitos). El croquis ICPC permitió relacionar los lados que dan a la explanada y a los patios con el plano de cada edificio. El enlace de Google Maps del organizador resolvió a la ficha de ESCOM. No se pudo inspeccionar una panorámica de Street View ni localizar un recorrido interior de 360° de ESCOM con esos puntos de vista.

| Zona | Cambio visible | Referencias contrastadas | Pendiente |
| --- | --- | --- | --- |
| Laboratorios, frente a la explanada | Portada rectangular con machones anchos, dintel y vano central acristalado rehundido. La galería superior conserva sus bandas hacia el patio. | Campo `fec83c3` (día), `cbf85a8` (noche) y `fa73940`. Se distinguen la plaza, los mástiles y el mismo vano. Internet `000049` identifica la fachada lateral. | Medir el retranqueo. El mural de la galería interior aparece en `2c5d3ec`, `cf73523` y `000026`; falta situar su pared en el plano. |
| Gobierno, fachada de la explanada | Bandas horizontales, galería acristalada alta, canceles de PB y arranque de escalera central bajo la galería. | Campo `7200604`, `a4f958d` y `3374c44` desde el pavimento de la plaza. El plano de Gobierno sitúa el patio y la escalera. Internet `000109` muestra otro frente del mismo edificio. | Ancho, cota y desembarco interior de la escalera. Biblioteca, Gestión y Salud siguen compartiendo su llegada exterior. |
| Explanada principal | Adoquín continuo entre Gobierno y LAB con cuatro alcorques de borde claro y copas columnares. Los árboles siguen siendo editables con el mismo ID. Tres centros se ajustaron entre 2,50 y 4,01 m para dejar libres las rutas. | Campo `fec83c3`, `f8a98b5`, `18492b9`, `5008cfa` y `7200604`. La referencia de Internet `000033` muestra explanada y mástiles. | Levantar posición, dimensiones y especies. Las fotos identifican la tipología del alcorque y el pavimento, pero no permiten medir el aparejo. |
| Aulas 1 y 2, lados poniente y oriente | En P1/P2, los antepechos claros recorren las fachadas largas por delante de los huecos oscuros. | Campo `f8a98b5` y `65a8c4f` (1), `2a59b7b` y `f61ebbb` (2); Internet `000111`, planos de edificios 1 y 2 y croquis del conjunto. | Medidas de módulos y anchura de los corredores. |
| Aulas 3 y 4, patios laterales | Las bandas continuas de las galerías altas permiten leer desde los patios la prolongación de cada ala. Los puentes siguen en P1/P2. | Campo `e14e38d6`, `12e5e2ee` (3), `069c0fd6`, `aba026fe` y `585eb1c9` (4). Plantas oficiales 3/4 e Internet `000049` contextualizan patios y bloque central. | Salidas interiores y posición de la carpintería de cada crujía. |
| Cafetería, junto a las canchas | Pabellón rojo con ventanillas y cubierta gris de dos aguas; el comedor queda abierto bajo el alero con soportes ligeros. | Campo `2a57871` muestra el remate a dos aguas, fachada roja y césped. Las láminas 22, 23 y 24 del plan IPN de 2020 muestran cantos de cubierta, mostrador, comedor y aproximaciones. El croquis la distingue de la barra de café. | Ancho real de la terraza y emplazamiento exacto de las rampas. Falta una toma reciente para verificar apertura y configuración del servicio. |
| Barra de café, frente a Gestión Escolar | Quiosco independiente con losa blanca volada, ventanillas verdes, antepecho de ladrillo y pilares blancos. | Internet `000100` y fotografía de la Memoria IPN 2023 identifican el quiosco frente al Departamento de Gestión Escolar. El plan 2020, lámina 18, documenta la reubicación. | El corpus de campo revisado no aportó una vista específica de la barra. Huella, reparto de postes y operación actual son aproximados o pendientes. |

[Croquis y fotografía ICPC](https://finals2026.icpcmexico.org/sede) · [Plan integral ESCOM 2020, láminas 18 y 22–24](https://www.escom.ipn.mx/docs/slider/planIntegralRegresoClases_ESCOM2020.pdf#page=18) · [Memoria IPN 2023, p. 59 del PDF, p. 116 impresa](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/escom.pdf#page=59).

Las cámaras emparejan posición, objetivo y campo visual entre la base `5d9c817` y la revisión. Se usaron los mismos límites X/Z y los mismos 1220 × 1420 píxeles de ambos PNG. El inventario de 10 edificios, los tres controles de georreferencia del PNG y la red de 173 nodos, 233 aristas y 19 destinos se mantienen.

Para comprobar el paso se seccionaron los dos GLB sin marca a 1,00, 1,80 y 2,20 m de altura. En cada sección se contrastaron 229.779 muestras, separadas por un máximo de 12 cm a lo largo de las aristas y por 18 cm a lo ancho de una franja de 1,80 m. Ninguna muestra libre en la base pasó a estar ocupada. Las ocupaciones previas disminuyeron en 2.632, 2.016 y 2.440 muestras, respectivamente. Persisten intersecciones heredadas entre la red aproximada y partes de la maqueta. El canal alfa de cada PNG coincide píxel por píxel con su exportación anterior.

### Antes y después

- [Fachada de Laboratorios](../docs/capturas/escom-laboratorios-antes-despues.jpg)
- [Fachada de Gobierno](../docs/capturas/escom-gobierno-antes-despues.jpg)
- [Explanada y galerías laterales](../docs/capturas/escom-explanada-antes-despues.jpg)
- [Pabellón de cafetería](../docs/capturas/escom-cafeteria-antes-despues.jpg)
- [Barra de café](../docs/capturas/escom-barra-cafe-antes-despues.jpg)

## Segunda revisión visual · 28 de noviembre de 2026

La base de comparación es `a900e6c` (PR #23). Se revisaron 34 imágenes diurnas únicas de campo, las vistas nocturnas pertinentes de la revisión anterior y las 17 imágenes etiquetadas como ESCOM del corpus de Internet. Se contrastaron los detalles con las fotografías de las memorias IPN y la ubicación de los conjuntos con los planos ESCOM y el croquis ICPC. Los códigos diurnos de la tabla son prefijos SHA-256 del corpus local; los prefijos de noche conservan la convención de la primera revisión. Los códigos `000xxx` son entradas del corpus de Internet. No se reutilizaron los rótulos sobreimpresos en las fotos como única prueba de ubicación.

| Zona | Cambio visible | Evidencia y límite |
| --- | --- | --- |
| Plataforma frente a Laboratorios | Plinto bajo de concreto con coronamiento claro y fila de mástiles finos, independiente del asta editable que ya existía. | Campo diurno `3fcf74db`, `764e670f` y `74267cf2`, más Internet `000033`. La primera toma muestra placas al pie de los mástiles y el canto de la plataforma. Posición aproximada en el frente LAB, con separación de la diagonal peatonal. No se reprodujeron la carpa ni las letras de aniversario. |
| Edificio 1 frente a la plaza | Zócalo malva mate y solera clara en la planta baja, sobre el paño existente. | Campo diurno `7db4e199` y `71abc682`, nocturno `f8a98b5`. Se reconoce el contraste entre el nivel bajo y los antepechos claros. No se copiaron ventanas, rótulos ni puertas de la foto como destinos nuevos. |
| Edificio 2 frente al interior | Juntas horizontales y verticales en los antepechos altos, con una franja malva retranqueada que mantiene visible la separación entre los niveles. | Campo diurno `f0a60c46` y `c2da0615`; el croquis del Edificio 2 ayuda a ubicar la crujía. Despiece y ritmo de paños esquemáticos. |
| Retorno alto del Edificio 4 | Los antepechos continúan en los cantos cortos del extremo y las juntas recorren la galería larga. En los niveles altos se retiran los marcos típicos de ventanal en el retorno. | Campo diurno `fda0ad28`, nocturno `069c0fd6` y `585eb1c9`, más plano oficial del Edificio 4. Se representó la continuidad de los paños, no el portón ni la rampa de la foto, que no se han ubicado y medido con certeza. |
| Puentes de los patios | Antepechos claros y opacos con remate gris en las conexiones altas ya presentes. | Campo diurno `f0a60c46` y `586dbddf`, Internet `000049` y `000111`. Se conservan anchos aproximados, extremos y alturas existentes. No se añaden conexiones en planta baja ni rutas por nivel. |
| Cancha verde junto a cafetería | Campo verde con línea media, marcas blancas de las zonas y dos arcos ocres, sobre la misma superficie. | Internet `000098` y `000107`, Memorias IPN 2023 y 2024. Las dos tomas muestran marcaje doble y el entorno de la cancha. Trazado ilustrativo dentro de su huella de referencia, sin tableros, postes ni valla nuevos. |
| Mesas exteriores del sector sur | Mesas redondas de concreto con bancas curvas, césped y sombrillas azules de cuatro aguas en la distribución de la maqueta. | Campo diurno `d490f8a4` y `462ec084`; el nocturno `3e8ddefd` muestra el entorno de las mesas junto al ala oriente. No se afirma el número real de mesas ni que las sombrillas sean fijas. No se modificó el área junto a la barra de café. |
| Gobierno y Auditorio hacia el exterior | Franja alta acristalada de Gobierno y lectura del muro exterior del Auditorio como paño claro predominantemente ciego. | Internet `000109`, [Comunicado IPN 194 de 2019](https://www.ipn.mx/imageninstitucional/comunicados/ver-comunicado.html?n=194&y=2019) y croquis ICPC. El muro se interpreta con la relación de volúmenes y el frente visible, sin reconstruir el escudo, la rotulación ni el interior. |
| Acceso principal | Marco fijo metálico con celosías laterales en lugar del bloque opaco de la maqueta. Conserva la posición, la orientación y la caja límite previas. | [Plan integral ESCOM 2020, pp. 25 y 28](https://www.escom.ipn.mx/docs/slider/planIntegralRegresoClases_ESCOM2020.pdf#page=25). Se compararon la posición en la imagen aérea y los barrotes del control escolar de aquel año. Sin flechas ni cartelería sanitaria, hojas móviles o afirmación de apertura actual. |

Fuentes públicas de contraste: [croquis ICPC y distribución de espacios](https://finals2026.icpcmexico.org/sede), [planos ESCOM 2022](https://www.escom.ipn.mx/htmls/conocenos/ubicacion.php), [Memoria IPN 2023, p. 49](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/escom.pdf#page=49), [Memoria IPN 2024, p. 14](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2024/ns/escomxe.pdf#page=14) y [foto de Laboratorios en Flickr](https://www.flickr.com/photos/maph65/15078680102). Las fotografías originales y las hojas de contacto se conservan fuera del repositorio.

También se revisaron el mural del LAB, el portón del estacionamiento del Edificio 5, el Auditorio interior y la zona de motos. No se trasladaron al modelo. Varias vistas prueban su existencia pero no la posición exacta, la geometría completa o la condición actual necesaria para representarlas en el plano.

No se modificaron los JSON de referencia, el inventario de 10 edificios, sus huellas, los IDs editables ni la red de 173 nodos, 233 aristas y 19 destinos. Se mantienen el encuadre, la transparencia de fondo y las tres esquinas de georreferencia del PNG de 1220 × 1420. Esto sigue siendo una maqueta visual y una red PB aproximada, sin evidencia nueva de transitabilidad o accesibilidad.

## Detalle por 50 zonas · 24 de diciembre de 2026

[Registro por zona](REVISION_DETALLE_50_ZONAS_2026-12-24.md). Fuentes consultadas además de los siete planos de 2022 y del croquis ICPC 2026:

- Plan integral de regreso 2020, pp. 22–31: andador techado, cafetería, accesos, reja, estacionamiento, escaleras y multicancha.
- Reja perimetral de Zacatenco (27 dic 2026). El Plan 2020, pp. 26–28, documenta los barrotes hacia la avenida. La referencia visual general es el acceso de Luis Enrique Erro junto al Planetario (Street View, junio de 2021). Se conservan el trazo del predio y los accesos del modelo. El murete claro, la separación de los postes, los dos largueros, el tono guinda y la continuidad por el resto del perímetro son ilustrativos.
- Memoria gráfica del IPN 2023, p. 49: multicancha verde con líneas blancas, ocres y rojas. Comunicado IPN 066/2022: Edificio 5 de tres plantas y áreas de estudio con contactos. Comunicado IPN 194/2019: Auditorio.
- Fotografías públicas de Flickr con licencia CC BY-NC-SA (maph65, 2014; c0d1g0, 2005; Vicfredboy y kahuazama, 2011): **sólo consulta**, no se copiaron ni se usan como textura.
- Copas y cancha de concreto derivadas de Esri World Imagery z19 (17 dic 2026), ya registradas en `referencia-aerea.js` y `referencia-zona-1.js`.

No se tomó ningún dato de Google Maps. Las fotos de alumnos del corpus de reconocimiento no se usaron ni se reproducen.

En la [revisión del 27 de diciembre](REVISION_DETALLE_50_ZONAS_2026-12-24.md#ajustes-del-27-de-diciembre-de-2026) se usaron los ejes de la red PB existente para los andadores del norte y de la barra de café, y el límite `site` del modelo para recortar el estacionamiento oriente. El margen de la barda y la separación de cajones son estimaciones gráficas.

## Banquetas y reja del conjunto de Zacatenco

Actualización del 28 de diciembre de 2026: la reja sigue la foto «Rejas remodeladas» del IPN que envió Gabriel. El tramo de Gobierno y el de la cafetería se añadieron remetidos unos 3 m, con vanos donde cruzan los caminos de OSM. El letrero del estacionamiento se movió 3 m para dejar libre uno de ellos. Lo que sigue describe la revisión del 27 de diciembre.

El [extracto peatonal del 27 de diciembre de 2026](../campus-zacatenco/red-osm.json) procede de © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0. La reja ilustrativa anterior cortaba seis veces las vías 1046692220, 1063749090, 1076926094, 1094546099 y 1263587807. Dos de ellas siguen casi en paralelo el borde del predio.

[recortar-reja.mjs](recortar-reja.mjs) proyecta el lindero mediante la transformación afín de ESCOM. Examina intervalos de hasta medio metro y omite los que se acercan a los caminos peatonales del extracto. Aplica el margen de 2,15 m del [plano general](../campus-zacatenco/rejas.mjs) y 2 cm por redondeo. [reja-escom.js](reja-escom.js) combina estos recortes con los vanos existentes. El resultado conserva ocho tramos de reja. La distancia mínima entre sus ejes y la red general es de 2,17 m en el modelo.

Los recortes dejan espacio para los trazados aproximados. No se midieron anchos libres ni se añadieron portones o destinos. La red interior mantiene los 19 destinos, entre ellos el acceso principal del sector 17.

## Explanada, 29 de diciembre de 2026

Esta sección sustituye lo que arriba se dice del dintel de Laboratorios, de la plaza y de su plataforma. Se miraron nueve fotos: dos de la ficha de Google Maps (junio de 2019 y agosto de 2024), las de los ingresos 25-2, 26-1 y 26-2 del [sitio de ESCOM](https://www.escom.ipn.mx/), la miniatura de un video de dron en YouTube y miniaturas de Bing. También se miró el satélite de Google Maps. Todo ello sólo se observó y se describió con palabras. No se calcó, no se midió sobre esas imágenes y ninguna se guardó en el repositorio. Las huellas de Gobierno, LAB y las aulas son las que ya tenía el modelo.

| Elemento | Qué se ve | Cómo quedó | Límite |
|---|---|---|---|
| Fachada de LAB | Muro de paneles de concreto con un hueco vertical central. Sin letras en el dintel en ninguna toma. | Paneles, hueco con galerías y dos reflectores. Se retiró el nombre de la escuela. | Proporciones estimadas a ojo. |
| Plataforma | Exenta, con adoquín entre ella y LAB, y peldaños en el extremo oriente. | 19,6 × 5,8 m, tres peldaños y dos hileras de mástiles. | Medidas y número de mástiles aproximados. |
| Asta | Sobre la plataforma, en el extremo poniente. | Se movió del centro de la plaza a la plataforma. | Altura estimada. |
| Letras | `#ESCOM`, un número e `IPN`, mirando a Gobierno. | Número 33, por el aniversario de 2026 que aparece en el logotipo de la escuela. | Gabriel confirmó el 33 el 29 de diciembre. En 2027 dirán 34: se cambia `NUMERO_LETRAS` en `zonas-escom.js`. |
| Punto de reunión | Cuadro verde pintado con marcas blancas, al centro. | Pintura al ras del piso. | Posición aproximada. |
| Piso | Adoquín rectangular rojizo y gris, trabado, sin bandas. | Textura propia generada por código. | Aparejo aproximado. |
| Árboles | Cipreses columnares más altos que los edificios y un ficus, en alcorques cuadrados. Jardín con seto junto a 1 y 2. | Seis alcorques, jacaranda, coníferas y setos. | Posiciones y especies aproximadas. |
| Azoteas de 1 a 5 y LAB | Impermeabilizante rojo en el satélite y en el video. | Rojo opaco en el plano y en el modelo. | Tono estimado. Gobierno conserva su color claro. |

Se quitaron bandas de piso, farolas, macetas, bancas sueltas y barandal porque no aparecen en esas tomas. La red peatonal rodea la plataforma y conserva sus 19 destinos.

## Revisión de 100 zonas, 29 de diciembre de 2026

[Atlas](../revision-100-zonas/esc/index.html) y [registro](../revision-100-zonas/esc/registro.csv) de 130 zonas: 100 base y las importantes partidas en cuatro. Sustituye lo que arriba describe de las canchas del norte, las áreas de estudio, el patio de Gobierno, las azoteas, el estacionamiento oriente y el terreno sureste. El satélite y Street View se miraron y se anotaron con palabras.

| Lugar | Fuente de la posición | Qué es aproximado |
|---|---|---|
| Carriles, manzanas y banquetas del estacionamiento | OSM, vías 83450074, 189156256 a 189156259, 883759250, 883789811, 1088051306, 1063751726 y 1063751727, © colaboradores de OpenStreetMap, ODbL | Tamaño de las isletas y número de cajones |
| Canchas del norte | Huella de OSM ya usada, partida a lo largo | Colores, tableros y malla |
| Sombrillas y andador sur | Área de estudio de OSM | Número de sombrillas. La ruta por ese andador se movió hasta 9 m, a su orilla poniente. |
| Paneles solares de Laboratorios | Proporción estimada sobre la azotea del modelo | Número y tamaño de las filas |
| Puente del Edificio 1 a Laboratorios | Palabra de Gabriel (29 de diciembre): sale de la unión con el Edificio 3, unos 9 m al sur de donde estaba | Trazo y ancho |
| Cafetería | Palabra de Gabriel (29 de diciembre): es la casa en L de techo rojizo junto a la multicancha. Se movió unos 3 m y su destino en la ruta (n122) se movió con ella | Tamaño de la L y acomodo interior |
| Terreno sureste, terreno adoquinado del norte, techumbre y andador ancho | Sin fuente de geometría | Contorno y medidas |

Los tres árboles que Esri mostraba en el terreno sureste ya no aparecen en el satélite de 2026 y se retiraron. También se quitaron dos árboles editables que caían en esa tierra.

## Calles, autos y tráfico, 29 de diciembre de 2026

Segunda revisión de ESCOM que pidió Gabriel. El satélite de Google Maps (2026) y Street View (2024 a 2026) se miraron y se anotaron con palabras; no se calcaron ni se midieron.

| Elemento | Fuente de la posición | Qué es aproximado |
|---|---|---|
| Av. Bátiz, Av. Mendizábal, retornos y Corredor Computacional | Ejes de OSM en `campus-zacatenco/red-osm.json`, © colaboradores de OpenStreetMap, ODbL | Anchos, número de carriles, camellón, banquetas, topes y rayas |
| Entrada al estacionamiento | Vía de servicio 83450088 de OSM. La reja se abre 8 m ahí | Ancho y rampa |
| Canchas de pasto, estacionamiento de pasto y lugar de motos | Superficies de OSM en `campus-zacatenco/osm.json` | Tono y rayas |
| Semáforos | Nodos 885837590 y 885837605 de OSM | Tiempos y forma |
| Paso peatonal de la avenida | Visto junto al acceso; sin fuente de posición exacta | Lugar y ancho |
| Sombrillas | Áreas de estudio de OSM; giradas y al tresbolillo, como en el satélite | Número y separación |
| Barra de café | Techo rojizo visto en el satélite | Tono |
| Autos | 811 diseños propios y 24 taxis y peseras de varias épocas que evocan autos vistos en México, muchos clásicos ([lista con el auto real de cada uno](../carros/AUTOS_DE_REFERENCIA.md)). En el mapa van sin marcas, emblemas ni nombres comerciales. Taxis: colores y rótulos del [manual de SEMOVI](https://www.semovi.cdmx.gob.mx/storage/app/media/CDMX_MANUAL_TAXIS_1.pdf) | Medidas y años aproximados, formas simplificadas, mezcla de tipos y colores |
| Micros, autobuses, motos, camiones y tráileres | 189 diseños propios que evocan vehículos vistos en México ([lista](../carros/AUTOS_DE_REFERENCIA.md)). Dos micros, un volteo y un tráiler se hicieron viendo fotos que mandó Gabriel (no se guardan aquí). Sin marca, empresa, placa ni número. Los pesados sólo circulan por el Eje Central, como pidió Gabriel | Medidas aproximadas, colores (salvo los dos micros) y cuántos pasan |
| Tráfico y peatones | Sentidos de OSM y Línea 8 del trolebús | Todo lo demás: no representa aforos ni horarios |

### Reja de la avenida

El 29 de diciembre Gabriel autorizó recorrerla. Va unos 10 m adentro del lindero y pasa junto a la puerta que OSM registra en el nodo 9770785820 (`access=no`, por eso se dibuja cerrada). En Street View se ve ahí, detrás de adoquín y pasto. Entre esa puerta y las dos esquinas el trazo es aproximado. `data.site` no cambió: sólo se recorta al dibujar la punta norte, donde el lindero caía sobre la calzada. El acceso vehicular dibujado en el lado de Gobierno parece ser, en sitio, la puerta del Corredor Computacional; no se movió.

### Estacionamiento

Lleno deja libre alrededor de un lugar de cada trece, para que entren y salgan autos. Se ocupan los cajones del modelo base, los que rodean las islas y una fila en el extremo sur, vista en el satélite. El número de cajones es aproximado.

### Camino al Metro Politécnico

Gabriel pidió que el mapa llegue a la estación por el andador que rodea al CIC.

| Elemento | Fuente de la posición | Qué es aproximado |
|---|---|---|
| Andador | Vía 1063749090 de OSM, desde el acceso de la cafetería hasta Cerrada Venus | Ancho, techo, barandal y hiedra |
| Banqueta del Eje Central | A 4,3 m del eje de la lateral de OSM | Todo el tramo entre Venus y Diana, con sus dos cruces |
| Estación, vías y entrada oriente | OSM; vías 217900648, 535042566 y 535042569 | Forma, letreros y trenes |
| Estacionamiento del CIC | Pasillos 83450075, 83450076, 83450078 y 421189802 de OSM; tres techumbres en huellas de Google Open Buildings | Cajones, islas, autos, árboles y luminarias |
| CIC, CIDETEC, centro infantil, gasolinera, agencias y naves | Huellas de Overture Maps `2026-12-16.0` en `entorno-overture.json` | Alturas, colores y equipo. Los negocios van con nombre genérico |
| Calle Diana, Poniente 152 y Wilfrido Massieu | Overture Maps (OSM) | Ancho |

© colaboradores de OpenStreetMap y Overture Maps Foundation; Microsoft ML Buildings (ODbL 1.0) y Google Open Buildings (CC BY 4.0). [Atribución de Overture](https://docs.overturemaps.org/attribution/).

**CIC y andador techado, 31 de diciembre de 2026.** Gabriel avisó que el CIC no se parecía. Se miraron, sin copiar cuadros, el video [De Metro Poli a ESCOM](https://www.youtube.com/watch?v=LXvXCkf7pTA) y fotos públicas del CIC. En el video el CIC sale en **1:01–1:03**, desde el andador; de 1:20 a 1:25 ya se está dentro de ESCOM y se ven los edificios 3, 5 y Laboratorios. Lo que se vio y ahora se dibuja en [cic-escom.js](cic-escom.js):

- Dos alas de concreto rosado de tres niveles, con ventanas cuadradas en PB y P2 y ventana corrida en P1. Antes tenía dos niveles. Entre ellas, vestíbulo de cristal inclinado, trabe azul y dos machones. El nombre va en el ala norte, sin escudo.
- Azotea guinda con paneles solares y tramo vertical de cristal en el costado norte.
- Andador con postes y arcos cafés, lámina translúcida, guarnición amarilla, barandal del lado de los autos y malla con hiedra del otro. Entre el andador y la calle hay cajones, no banqueta.
- Señal redonda del sendero en Cerrada Venus, barda blanca y cactos antes del portón.

Altura (11,6 m), número de vanos, paneles y autos son aproximados. El costado sur y el frente oriente del CIC no se vieron: repiten el norte y el poniente.

La ruta sale por el acceso de la cafetería. No está comprobado en campo que siempre esté abierto. El tiempo a pie supone 1,2 m/s. Los pasos del trolebús y del Metro son ilustrativos: no se encontró un horario oficial legible.

El plano 2D, el GLB y la app terminan donde siempre: el tramo hasta el Metro sólo existe en el visor web.

## Edificio 5 visto desde el CIC, 31 de diciembre de 2026

De la descripción de Gabriel y los minutos 1:20–1:35 del [video del camino al Metro](https://www.youtube.com/watch?v=LXvXCkf7pTA), que sólo se miró: bandas blancas en volado (0,5 m) piso por piso, corredores remetidos (2,3 m) y oscuros con columnas cuadradas, y una bandera de México vertical en la esquina oriente. En PB, rampa con barandal negro que entra al corredor, andador de adoquín rojo con piezas claras y un cajón accesible.

Son aproximados el tamaño de la bandera, el lugar de la rampa a lo largo del frente y el del cajón. La bandera lleva tres paños verticales y el escudo sólo se insinúa. En el video el corredor de PB queda cerca de un metro sobre el jardín; el modelo conserva su piso casi a nivel, así que la rampa es más tendida que la real. El andador sigue el trazo que ya tenía y la red no cambia.

## Cotejo XYZ aplicado, 30 de diciembre de 2026

Gabriel cotejó las 130 zonas con Google Maps a zoom 21 y pidió pasar el resultado al mapa. El satélite sólo se miró: lugar y tamaño van a ojo.

- Azotea de Laboratorios: ocho filas de paneles, ducto en L, equipos y ventilas.
- Azoteas de 1 a 5, Gobierno y Auditorio: equipos donde se ven y sin tinacos donde no hay.
- Área de estudio sur: 15 sombrillas.
- Cajones azules junto a la techumbre blanca, y remolque con cobertizo en el terreno sureste.

Qué se aplicó de cada punto y qué no está en [sus hallazgos](../revision-100-zonas/esc/hallazgos-xyz.md).

## Interiores conectados, 31 de diciembre de 2026

Encargo de Gabriel: todos los edificios accesibles por dentro y conectados. Los diez se abren: 1 a 5, Laboratorios, Gobierno, Auditorio, cafetería y barra de café.

- **De los planos oficiales de 2022:** orden de los salones, lugar general de escaleras, elevadores y sanitarios, franja transversal de Laboratorios, patio y escalera de Gobierno, y los dos cabezales del Edificio 5.
- **De la palabra de Gabriel y las fotos ya citadas:** el paso por Laboratorios entre 3 y 4, los puentes en P1 y P2, el muro malva, las puertas ocre y el mural.
- **Aproximado:** medidas de cuartos y pasillos, lugar exacto de cada puerta, tabiques sin rótulo en el plano, mesas, butacas y estrado del Auditorio, cocina, y peldaños y descansos.

La red interior vive en `plantas-interiores.js` y se une a la peatonal sólo dentro del visor. `rutas.json` tampoco cambió con esta obra. El recorrido no es una ruta de evacuación ni indica accesibilidad. El sótano del Edificio 5 sigue sin dibujarse.

## Subterráneo, cancha, pórticos y bocas a la calle, 31 de diciembre de 2026

Correcciones marcadas por Gabriel en el plano y en una vista 3D. Se miraron, sin copiarlas, las fotos y tomas con dron del corpus estudiantil y la ficha de Google Maps de ESCOM.

| Tema | De dónde sale | Aproximado |
|---|---|---|
| Andador techado: empieza en la entrada suroeste y nada pasa por el sur ni el oriente | Gabriel y dron | Punto exacto donde arranca |
| Camino del subterráneo, terreno del autobús y salida del estacionamiento unidos a la calle interna | Gabriel | Ancho de las bocas y rampas |
| Estacionamiento oriente: fila junto a la calle, salida igual a la entrada y fila poniente pegada a la barda | Gabriel | Número de cajones |
| Estacionamiento bajo el Edificio 4, su rampa, el portón de malla con letrero y el patio curvo bardeado junto al Edificio 5 | Corpus y foto pública del sótano (feb 2022) | Profundidad (2,6 m), extensión, columnas y cajones |
| Multicancha hundida, camino rojo a un lado, escalinata con barandal y talud de pasto | Corpus, dron y Google Maps | Desnivel (1 m), pendiente y anchos |
| Cabezales norte de los edificios 3 y 4 abiertos en los tres niveles | Foto de Gabriel, corpus y Google Maps (ago 2019) | Separación de columnas |
| Alebrije bajo el pórtico del Edificio 4 | Lugar marcado por Gabriel | Tamaño |

- Las cotas bajo el terreno están en [subsuelo-escom.js](subsuelo-escom.js). La base de la maqueta y los suelos se abren ahí de verdad.
- Del lado del Edificio 5 el patio vehicular termina en una reja cerrada: no se sabe si continúa.
- **Puentes del Edificio 5 al 3 y al 4:** se ven en las tomas con dron y Gabriel los confirmó. Salen de los costados del cabezal norte, junto a su esquina sur, con pasarela en P1 y en P2; la de P2 no tiene techo. El punto exacto, el ancho (2,4 m) y los pasillos que los reciben por dentro son aproximados.
- **Red:** `n33`, `n34` y `n35` siguen el camino nuevo de la cancha y se quitó el tramo `n66`–`n141`, que cruzaba el patio bardeado. Quedan 176 nodos, 233 tramos y 19 destinos. `n33`–`n34` baja por una escalinata. Mismos identificadores y misma georreferencia.
