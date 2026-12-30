# UPIITA · Fuentes y alcance del mapa

Abre `index.html` para consultar la planta y el relieve. El mapa sitúa 17 elementos en la unidad de Ticomán. Conserva los identificadores que usan las láminas de orientación del IPN y distingue las dos conexiones peatonales de la salida vehicular.

## Guía de la unidad

El [registro de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md) vincula 32 sectores exteriores y 68 recintos interiores con su edificio, piso y lámina de referencia.

La página 1 de la guía institucional identifica A1 a A4, LC, EG, EP, la cafetería y los símbolos de acceso y estacionamiento. Las páginas 2 a 5 corresponden a las aulas, las páginas 6 y 7 a los dos sectores de LC, la página 8 a Gobierno y la página 9 a Pesados. Las descripciones del visor remiten a algunos espacios que ayudan a reconocer cada edificio. [Instalaciones UPIITA, edición 2022](https://www.upiita.ipn.mx/adjuntos/instalaciones/Instalaciones%20UPIITA.pdf)

La guía de 2022 rotula el CAE con el número 9. La edición de 2025 conserva el número 8 para la cafetería y enumera espacios del CAE en la página 10. El visor sitúa sólo el anexo que cuenta con huella identificada. La ubicación del establecimiento no informa de su horario. [Planos de la UPIITA, edición 2025](https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf)

## Procedencia de las geometrías

Las formas y posiciones proceden de los nodos de los siguientes objetos de OpenStreetMap. Los datos cartográficos adaptados se distribuyen bajo ODbL 1.0. © colaboradores de OpenStreetMap. [Atribución](https://www.openstreetmap.org/copyright) · [Licencia ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)

| Elemento del visor | Objeto OSM |
| --- | --- |
| Contorno cartográfico de la unidad | [Área escolar 167566557](https://www.openstreetmap.org/way/167566557) |
| Aulas 1 | [167558019](https://www.openstreetmap.org/way/167558019) |
| Aulas 2 | [167558020](https://www.openstreetmap.org/way/167558020) |
| Aulas 3 | [167558022](https://www.openstreetmap.org/way/167558022) |
| Aulas 4 | [167558025](https://www.openstreetmap.org/way/167558025) |
| Laboratorios 1 | [Edificio Central 167558028](https://www.openstreetmap.org/way/167558028) |
| Edificio de Gobierno | [544237727](https://www.openstreetmap.org/way/544237727) |
| Laboratorios Pesados | [1429061133](https://www.openstreetmap.org/way/1429061133) |
| Cafetería | [167558026](https://www.openstreetmap.org/way/167558026) |
| CAE | [167558032](https://www.openstreetmap.org/way/167558032) |
| Área verde exterior | [495296018](https://www.openstreetmap.org/way/495296018) |
| Jardín entre A2 y LC | [167703322](https://www.openstreetmap.org/way/167703322) |
| Jardín junto a A3 | [189156261](https://www.openstreetmap.org/way/189156261) |
| Estacionamiento | [766172729](https://www.openstreetmap.org/way/766172729) |
| Estacionamiento de bicicletas | [1429061433](https://www.openstreetmap.org/way/1429061433) |
| Paso peatonal de entrada | [1429061432](https://www.openstreetmap.org/way/1429061432) |
| Paso hacia UPIBI | [Segmento 656135916](https://www.openstreetmap.org/way/656135916) |
| Salida vehicular | [Vialidad 167699921](https://www.openstreetmap.org/way/167699921) y [portón 8209011247](https://www.openstreetmap.org/node/8209011247) |

## Orientación y precisión

La planta de 820 × 650 unidades sitúa el noreste hacia la parte superior. Para repetir la proyección, toma `e = (lon + 99.126) × 104939` y `n = (lat − 19.5115) × 110720`. Con un ángulo de 42°, las coordenadas de dibujo son `x = 450 + 2.6 × (e cos 42° − n sen 42°)` e `y = 330 − 2.6 × (e sen 42° + n cos 42°)`. Los vértices están redondeados al entero. Se simplificaron bordes cortos y casi colineales. La esquina que comparten A2 y su jardín se representa con una diagonal entre los vértices disponibles.

El contorno representa la zona educativa registrada en OSM. Las figuras verdes reproducen suelos cartografiados a otra resolución y pueden sobrepasar ligeramente ese contorno. La guía institucional incluye el anexo del CAE al otro lado del borde dibujado. La delimitación de propiedad, las distancias transitables y las condiciones de acceso requieren otras fuentes.

Los edificios se elevan en unidades visuales. Las láminas distinguen tres niveles en las aulas y LC, y planta baja y primer piso en EG y EP. Para los dos anexos se utilizó un volumen bajo convencional. El paso hacia UPIBI se corta donde su eje cruza el borde del estacionamiento. En este tramo y en la salida vehicular se amplía el ancho para reconocerlos en pantalla.

## Mapa móvil

La app Android muestra UPIITA en las vistas Mapa, 2D y 3D con las mismas huellas de OpenStreetMap de la tabla anterior. [Fuentes, identificación y pendientes del mapa móvil](MAPA_MOVIL.md)

La [revisión de 145 zonas](../revision-100-zonas/uta/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y dos fotos de prensa, sólo para mirar.

El detalle de fachadas, pasillos, azoteas, patios y accesos se registra zona por zona, con su fuente y lo que es ilustrativo. [Detalle por 50 zonas](DETALLE_50_ZONAS.md)

## Taller Baja SAE · 27 de diciembre de 2026

La zona 08 ya modelaba el taller. Se mantiene el identificador `osm-way-1429062168` para la [nave Baja SAE](https://www.openstreetmap.org/way/1429062168) y se vincula a la Asociación SAE-Minibaja de los anexos 05 y 06 de la guía de 2022. El contorno se trasladó al croquis con una rotación y escala ajustadas a sus 17 vértices de predio (diferencia máxima de una unidad por eje tras redondear). El techo y los colores siguen siendo estimaciones.
