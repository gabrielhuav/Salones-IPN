# UPIIH · fuentes

Consulta del 23 y 24 de diciembre de 2026. Las fotos y el croquis del IPN no se copian al repositorio.

| Clave | Fuente | Qué aporta | Qué no aporta |
| --- | --- | --- | --- |
| F1 | [Programa Interno de Protección Civil 2024-2025, CECyT 16 «Hidalgo», IPN](https://www.test.desarrolloweb.ipn.mx/assets/files/cecyt16/docs/2024/Proteccion%20Civil/programa-interno-pc-2024-25.pdf) | Croquis del conjunto (fig. 5.1), niveles y uso de cada edificio (tabla 1), foto aérea oblicua (fig. 3.2) y fotos a nivel de calle (figs. 3.3 a 3.12) | Medidas, cotas del terreno y lindero del predio |
| F2 | OpenStreetMap, © sus colaboradores, [ODbL 1.0](https://www.openstreetmap.org/copyright). Centros de 13 objetos vistos en [sus fichas de Mapcarta](https://mapcarta.com/W731794876) | Coordenadas de los ocho edificios, el arcotecho, las canchas y la Cafetería UPIIH; algunas alturas | Huellas: la ficha sólo da el centro |
| F3 | [La Jornada, 13 de julio de 2021](https://www.jornada.com.mx/notas/2021/07/13/estados/desde-hace-2-anos-el-ipn-pachuca-sufre-robos-de-equipo-especializado/) | Predio de 60 ha, barda inconclusa en esa fecha, paneles solares retirados del Edificio 5 | Planos |
| F4 | [Esri World Imagery z19](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) | Módulos ligeros, cubiertas, tonos de azoteas, grupos de árboles jóvenes y pavimentos | Usos, interiores y fecha de toma |
| F5 | [OpenStreetMap, polígono 731794876](https://www.openstreetmap.org/way/731794876) y [13 huellas asociadas](contraste-osm.json), © sus colaboradores, [ODbL 1.0](https://www.openstreetmap.org/copyright) | Contorno indicativo y contraste directo de huellas | Deslinde legal y transitabilidad |

## Lo que no se usó

- **Google Maps.** Sus condiciones no permiten calcarlo. Las figuras 1.1 y 3.1 del documento del IPN son capturas de Google Maps y tampoco se usaron.
- Las fuentes F4 y F5 se incorporaron el 27 de diciembre, después de la referencia inicial. No se distribuyen imágenes ni teselas.

## Cómo se colocó el conjunto

1. El croquis se llevó a metros con una escala y un desplazamiento, sin giro, ajustados a los centros de los ocho edificios en OpenStreetMap. Error medio cuadrático: 2.58 m. El mayor es de 3.23 m, en el Edificio 2.
2. La foto aérea oblicua se rectificó sobre el croquis con 19 puntos. Error medio cuadrático: 3.1 m. Sirvió para lo que el croquis no dibuja.
3. El proceso está en [georreferenciar.mjs](georreferenciar.mjs) y los puntos en [control.json](control.json).

Son errores internos del ajuste. Los contrastes posteriores ayudan a interpretar detalles. No hay control topográfico independiente.

## Contraste del 27 de diciembre de 2026

- **F5.** La [API de OSM](https://api.openstreetmap.org/api/0.6/map.json?bbox=-98.847126,20.110883,-98.843300,20.116533) aporta el polígono del campus y las otras trece huellas de `control.json`. Los centroides de los edificios 1–8 difieren entre 1,7 y 3,6 m de las huellas del croquis. El predio de OSM ronda 60,91 ha frente a 60 ha en F3. La [cafetería UPIIH](https://www.openstreetmap.org/way/983728636) mide unos 218 m² en planta y está fuera del plano, al noreste del origen. Su trazo va en `maqueta.fuera`. El Edificio 8 es la cafetería del CECyT 16.
- **F4.** Se leyó una vista de 1427 × 1052 píxeles de las tres esquinas del plano. Para registrar los detalles se ajustaron los bordes este y oeste de las cubiertas 1–7 y los remates sur de las mismas, más dos bordes norte. En coordenadas de esa vista, `u ≈ 3,538 x + 620,57` y `v ≈ 3,610 z + 416,13`, con residuos RMS internos respectivos de 3,31 m y 1,03 m. Se redondearon las medidas en el sistema local del croquis sin modificar su origen, encuadre ni georreferencia.
- **Z03–Z09, Z16–Z19 y Z27.** Se ajustaron el arcotecho, la velaria y la malla al norte de los módulos. Al oriente de la plaza hay dos hileras de casetas y cuatro pares de cubiertas. Se distinguen dos tonos rojizos y el resto claros. Se muestran los techos y apoyos esquemáticos sin asignar uso al interior. El Edificio 5 tiene bandas oscuras en la imagen de fecha incierta. Se conserva el retiro de paneles documentado por F3.
- **Z22–Z23, Z28–Z29, Z34–Z38, Z42 y Z49–Z50.** Se ajustaron las casetas y la vereda del Edificio 1, se añadieron anexos al sur de Laboratorios Pesados, la cubierta frontal, árboles jóvenes y la losa de las dos canchas. El taller se asocia tentativamente a la cubierta larga del sureste y se distingue su anexo. Los colores de las azoteas 1–4 y 6–8 aproximan la mediana RGB de áreas despejadas en F4.

## Revisión del 29 de diciembre de 2026

Se miró la vista satelital de Google Maps y una foto publicada, sólo para comparar. Cambiaron tonos de techos, suelo y tezontle, los paneles del Edificio 5, la cubierta blanca de Pesados y los dientes de sierra de Ligeros. Google sigue sin ser fuente de posiciones: el andador techado, el kiosco y los cajones azules que se vieron ahí no se dibujaron.

## Pendientes

- Colocar el andador techado, el kiosco y los cajones azules con un plano o una imagen de uso libre. Buscados de nuevo el 31 de diciembre de 2026 sin encontrar plano, croquis ni foto con ubicación: memorias anuales de la UPIIH 2022, 2023 y 2024, mapas del IPN 2025, Wikimedia Commons, licitaciones y buscador web. Esa sesión no tuvo acceso a OpenStreetMap ni a Esri (F4 y F5). Serviría una foto propia con ubicación, o volver a mirar F4 y F5.

- Deslinde legal del predio y conexión peatonal con la cafetería exterior.
- Desniveles. El terreno se dibuja plano, aunque las fotos muestran terrazas.
- Confirmar los usos de las cubiertas y la identificación de ISISA, la vigilancia y las casetas. El matorral es ilustrativo.
- Visita de campo para confirmar accesos, niveles y nombres.
