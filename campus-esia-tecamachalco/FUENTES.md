# ESIA Tecamachalco · fuentes y alcance

Consultas del 24 de diciembre de 2026. Ninguna fotografía, tesela ni captura de terceros se guarda en el repositorio: sólo datos derivados.

## Geometría

| Dato | Fuente | Licencia o condición |
| --- | --- | --- |
| Predio, 13 edificios, cancha, calles interiores y andador | OpenStreetMap, leído en Overture Maps 2026-12-16.0 porque Overpass no era accesible. Contorno: [way/1063808794](https://www.openstreetmap.org/way/1063808794). | ODbL 1.0, © colaboradores de OpenStreetMap |
| UTE y construcción menor del estacionamiento sur | Microsoft ML Buildings, en Overture Maps | ODbL 1.0 |
| Paso a cubierto oriente, su pórtico y la caseta norte | Google Open Buildings, en Overture Maps. Es el conjunto abierto de huellas, distinto de Google Maps. | ODbL 1.0 |
| Nombres, explanada, pasos a cubierto, jardines, isletas, senderos y accesos | [Plano oficial de instalaciones](https://www.esiatec.ipn.mx/conocenos/instalaciones.html) de la escuela | El IPN permite reproducir su página sin fines de lucro si se cita la fuente completa |
| Arbolado y altura de las copas | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/) de Meta y World Resources Institute, 1 m, imagen del 25 de marzo de 2020 | CC BY 4.0 |

El plano oficial está girado casi media vuelta. Se colocó con una semejanza ajustada a seis edificios de OSM (Gobierno, 1, 2, 3 con Biblioteca, Laboratorios y Cafetería). El residuo medio por edificio es de 1.0 m y el mayor, de 2.2 m. Las cuatro esquinas de Gobierno, que no entraron una por una en el ajuste, caen a unos 1 m de las de OSM. Es la incertidumbre que hay que suponer para todo lo marcado con certeza `plano`.

## Niveles

Salen del [directorio oficial](https://www.esiatec.ipn.mx/conocenos/instalaciones.html) y de `building:levels` en OSM. Coinciden en Gobierno (2) y en los edificios 1 y 2 (4). En Laboratorios el directorio describe dos niveles y OSM uno: se usan dos. Gimnasio, UTE y las dos construcciones menores no tienen dato y se marcan como aproximados. El entrepiso de 3.4 m es el del resto de los planteles; ninguna altura se midió.

## Forma de los edificios

| Elemento | Qué se observó | Dónde |
| --- | --- | --- |
| Edificios 1 y 2 | Barras claras con cintas de ventana y testeros ciegos; pasarela cubierta entre ellas | Fotografía de archivo de la escuela en [Historia](https://www.esiatec.ipn.mx/conocenos/mision-vision.html) y fotos de [.135 Mag](https://135mag.com/intervencion-que-nadie-vio-esia/) |
| Gobierno | Volumen alto de piedra sobre pilotis; vestíbulo acristalado con mural | .135 Mag y galería oficial |
| Edificio 3 y Biblioteca | Volumen sobre pilotis frente al jardín; franjas a lo largo de la cubierta | Galería oficial y plano oficial |
| Cafetería | Planta en puntas y hojas color coral que bajan al terreno | OSM, plano oficial y foto de las canchas |
| Explanada | Adoquín oscuro, cuadro verde, pabellón piramidal del arquitecto Alejandro Sánchez Aragón, macetas, farol y torre de antena | .135 Mag |
| Multicancha | Azul con margen terracota, zonas grises y porterías; contenedor blanco | Galería oficial |
| Escalinata y mural de retícula | Intervención de 2019 por los cien años de la Bauhaus | Portada oficial y .135 Mag |

## Lo que se miró y no se usó como dato

Google Maps se abrió sólo para entender el lugar. No se midió, calcó ni guardó nada de ahí, porque sus condiciones no permiten usar su contenido para trazar mapas ni modelos 3D. Los emblemas de la fachada de Gobierno no se reproducen: el modelo lleva rótulos de orientación con texto.

## Lo que se buscó sin resultado

- **Esri World Imagery, Overpass y la API de OpenStreetMap:** la red de la sesión no los permite.
- **Wikimedia Commons:** rechazó la consulta por límite de solicitudes.
- **Repositorio digital del IPN:** el documento del 40 aniversario se leyó en texto. Sus láminas de la construcción no se pudieron abrir.
- **Plano arquitectónico, alturas o cortes:** no aparecieron en los sitios del IPN ni en la búsqueda web.

## Límites

La maqueta es plana, aunque la escuela está en una ladera. Cada pieza de [arquitectura.json](arquitectura.json) declara su certeza, y el [registro por zonas](REVISION_50_ZONAS_2026-12-24.md) dice qué falta en cada lugar.
