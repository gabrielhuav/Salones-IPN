# UPIIZ · fuentes e inventario

Consulta del 24 de diciembre de 2026. Primero va la geometría y la imagen satelital; después, los documentos del IPN. De los documentos se leyó el texto. Sus láminas, el croquis oficial y las fotografías no se han visto.

## Geometría

Todo se leyó de [Overture Maps](https://docs.overturemaps.org/), versión 2026-12-16.0, que reúne OpenStreetMap con huellas detectadas por computadora. La base de OpenStreetMap es del 5 de diciembre de 2026. Licencia: ODbL 1.0, © colaboradores de OpenStreetMap; Google Open Buildings y Microsoft ML Buildings, por medio de Overture Maps Foundation.

- **Predio:** [way/847719752](https://www.openstreetmap.org/way/847719752), 14.05 ha. El IPN documenta 14.8 ha. La diferencia no está explicada.
- **Canchas:** futbol [way/847719751](https://www.openstreetmap.org/way/847719751) y básquetbol [way/1335185508](https://www.openstreetmap.org/way/1335185508).
- **Estacionamiento y puerta:** [way/847719744](https://www.openstreetmap.org/way/847719744) y [node/8460514032](https://www.openstreetmap.org/node/8460514032).
- **Caminos:** cada tramo conserva su `way/…` en [osm.json](osm.json).

`osm.json` sigue el formato y las reglas de `generador-planteles/descargar_overture.py`, que viene del trabajo de ESIA Tecamachalco (PR 16). Ese guion no se ejecutó aquí: pide bibliotecas que no se instalaron, así que las mismas tablas se leyeron con DuckDB. Además se leyó `base/infrastructure`, que el guion no consulta y donde están el estacionamiento y la puerta. Volver a ejecutarlo tal cual perdería esos dos elementos.

### Fuente de cada huella

| Huella | Nombre | Superficie | Fuente | Licencia |
| --- | --- | ---: | --- | --- |
| [way/847719738](https://www.openstreetmap.org/way/847719738) | Gobierno: Gestión Escolar y auditorio | 2 091 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719742](https://www.openstreetmap.org/way/847719742) | Laboratorios Pesados I | 1 996 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719741](https://www.openstreetmap.org/way/847719741) | Laboratorios Pesados II | 1 589 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719739](https://www.openstreetmap.org/way/847719739) | Laboratorios Ligeros I | 1 433 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719740](https://www.openstreetmap.org/way/847719740) | Laboratorios Ligeros II | 1 370 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719737](https://www.openstreetmap.org/way/847719737) | Aulas 2 | 1 068 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719736](https://www.openstreetmap.org/way/847719736) | Aulas 1 | 1 067 m² | OpenStreetMap | ODbL 1.0 |
| [way/847719743](https://www.openstreetmap.org/way/847719743) | Cafeterías Empresariales | 362 m² | OpenStreetMap | ODbL 1.0 |
| `overture/1105b5f1-bf7c-4390-98d8-b490124e002b` | Sin nombre | 130 m² | Google Open Buildings (confianza 0.89) | ODbL 1.0 |
| `overture/e4929f2c-78e6-45ee-8280-8dc3d757df82` | Sin nombre | 99 m² | Google Open Buildings (confianza 0.78) | ODbL 1.0 |
| `overture/9ed035d4-88ac-4888-962d-dc781dcf215b` | Sin nombre | 45 m² | Google Open Buildings (confianza 0.83) | ODbL 1.0 |
| `overture/edf25af2-792a-4070-a086-a45a41457c2f` | Sin nombre | 41 m² | Google Open Buildings (confianza 0.84) | ODbL 1.0 |
| `overture/2b12b715-ac7c-4622-9539-e13b7e55cedc` | Sin nombre | 39 m² | Microsoft ML Buildings | ODbL 1.0 |
| `overture/75261d0a-7f06-490b-9568-c397cdd249b8` | Sin nombre | 36 m² | Google Open Buildings (confianza 0.84) | ODbL 1.0 |
| `overture/15f4042f-9285-4c18-bf33-1ce5c783f27e` | Sin nombre | 34 m² | Google Open Buildings (confianza 0.85) | ODbL 1.0 |
| `overture/befc4533-b5f5-42ab-9ae4-cb87242e5dd1` | Sin nombre | 26 m² | Google Open Buildings (confianza 0.81) | ODbL 1.0 |
| `overture/b71693db-9200-4675-b0e1-1cab91ff6c4c` | Sin nombre | 23 m² | Google Open Buildings (confianza 0.79) | ODbL 1.0 |
| `overture/3320a27a-63eb-4592-9ae2-d6de6d20f4a6` | Sin nombre | 23 m² | Google Open Buildings (confianza 0.70) | ODbL 1.0 |
| `overture/b058c574-9b18-460b-83ee-9295fa4d76ff` | Sin nombre | 18 m² | Google Open Buildings (confianza 0.79) | ODbL 1.0 |
| `overture/b9b7c7f0-fd6f-4b92-89c2-4f03b18f5208` | Sin nombre | 10 m² | Google Open Buildings (confianza 0.71) | ODbL 1.0 |

Las huellas sin nombre son detecciones automáticas. Pueden ser casetas, cubiertas o errores. Se dibujan de un nivel y con tono neutro.

## Suelo, techos, vegetación y relieve

| Fuente | Uso | Licencia |
| --- | --- | --- |
| Copernicus Sentinel-2 L2A, escenas `S2B_13QGF_20260928_0_L2A` y `S2C_13QGF_20260426_0_L2A`, 10 m por píxel | Suelo, matorral, tono de ocho techos y revisión de las 50 zonas | Datos modificados de Copernicus Sentinel (2026), uso libre con atribución |
| Mapa de altura de dosel de Meta y World Resources Institute, 1 m por píxel | No muestra vegetación de 3 m o más: la maqueta no lleva árboles | CC BY 4.0 |
| Copernicus DEM GLO-30, 30 m por píxel | Altitud de cada zona. No deforma la maqueta, que es plana | © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, provisto bajo COPERNICUS por la Unión Europea y la ESA |

El repositorio guarda sólo los datos derivados, en [satelite.json](satelite.json). No guarda imágenes.

## Qué es aproximado en la maqueta

- Entrepiso de 3.4 m, naves de Pesados de 7.2 m y un nivel en cafetería y en las huellas sin nombre.
- Fachadas, ventanas, puertas, equipos de azotea y rótulos.
- Barda, casetas, plumas y luminarias.
- Cajones, autos, bancas, botes y personas: son ambientación.
- Bordes del suelo y del matorral, con error de unos 10 m.

## Documentos

| Clave | Fuente | Qué aporta |
| --- | --- | --- |
| MO-A | [Manual de Organización, versión anterior](https://www.zacatecas.ipn.mx/assets/files/upiiz/docs/conocenos/manual-organizacion.pdf), hojas 4 y 5 | Superficie del predio y edificios por fase |
| MO-25 | [Manual de Organización, noviembre de 2025](https://www.aplicaciones.abogadogeneral.ipn.mx/MOP/NS/UPIIZ/MO_UPIIZ.pdf), hojas 8 a 12 | Superficie, primera piedra, inauguración de la primera etapa |
| INST | [Página de instalaciones](https://zacatecas.ipn.mx/conocenos/instalaciones.html) | Croquis en imagen (sin ver) y galería rotulada por edificio |
| PC | [Página de Protección Civil](https://zacatecas.ipn.mx/conocenos/proteccion-civil.html) | Puntos de reunión en imagen (sin ver) |
| POI | [Memoria 2012-2013, organismos auxiliares](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2012/orgaux-apoyo.pdf), p. 431 | Avance de obra: 85 % ponderado de las etapas 1 y 2 a junio de 2013 |
| MEM | Memorias de la unidad [2015](https://www.test.desarrolloweb.ipn.mx/assets/files/secgeneral/docs/memorias/m2015/02-ns/upiiz.pdf) y [2016](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2016/02-ns/upiiz.pdf) | Auditorio y biblioteca en uso |
| C18 | [Horarios del CECyT 18, 25-2](https://www.cecyt18.ipn.mx/assets/files/cecyt18/docs/Estudiantes/Gesti%C3%B3n%20Escolar/Horario/horarios-de-clases-25-2.pdf) | Claves de aula y laboratorios; mismo domicilio que la UPIIZ |
| LJZ | [La Jornada Zacatecas, 10 de junio de 2026](https://ljz.mx/10/06/2026/demandan-alumnos-de-cecyt-ipn-mejores-instalaciones-en-la-upiiz/) | Nombres «Aulas 1» y «Aulas 2»; tres pisos |
| PP | [Nota de la primera piedra](https://www.ciudadargentum.com/img/links/1477951424_P_101209-Colocan_primera_piedra_del_IPN_campus_Zacatecas1292427037.pdf), diciembre de 2010 | Ubicación entre el circuito Cerro del Gato y la vía del ferrocarril |
| MEX | [mextudia.com](https://mextudia.com/universidades/ipn/zacatecas/) | Canchas. Sitio de terceros, sin fuente citada |

## Predio

Unas 14.8 hectáreas en el ejido La Escondida, Ciudad Gobierno (MO-A, MO-25). Limita con el circuito Cerro del Gato y la vía del ferrocarril (PP). El contorno usado es el de OpenStreetMap.

## Edificios

| Lugar | Existencia | Niveles | Fuente y límites |
| --- | --- | --- | --- |
| Aulas 1 | Documentada y en OSM | 3 en OSM | MO-A: dos edificios de aulas con 36 salones, 6 aulas magnas y 36 cubículos. LJZ da el nombre y habla de baños «en los tres pisos del edificio», sin decir cuál. |
| Aulas 2 | Documentada y en OSM | 3 en OSM | Igual que Aulas 1. |
| Laboratorios Ligeros I | Documentada y en OSM | 2 en OSM | MO-A: dos edificios con química, biología, física, control y automatización, electrónica y 10 salas de cómputo. Reparto entre ambos sin documentar. |
| Laboratorios Ligeros II | Documentada y en OSM | 2 en OSM | Igual que el anterior. |
| Laboratorios Pesados, Mecatrónica | Documentada; OSM tiene Pesados I y II | Sin dato | MO-A: máquinas-herramienta, robótica, CNC, CIM, termodinámica y diseño. |
| Laboratorios Pesados, Alimentos y Ambiental | Documentada; OSM tiene Pesados I y II | Sin dato | MO-A: incluye bioingeniería y bioprocesos. Falta saber cuál es I y cuál es II. |
| Gobierno | Documentada y en OSM como Gestión Escolar y auditorio | 2 en OSM | MO-A: cimientos en la primera fase y conclusión prevista en la segunda, con biblioteca y auditorio. INST lo muestra en su galería. |
| Cafetería | Documentada y en OSM como Cafeterías Empresariales | Sin dato | INST la rotula por separado y OSM la traza como edificio propio. MEX la situaba dentro del edificio principal. |
| Auditorio y biblioteca | En uso | — | MEM. MO-A los preveía en Gobierno; falta confirmar que quedaron ahí. |
| CECyT 18 | Comparte el domicilio | — | C18: aulas 200 a 206, 210 a 216 y 220 a 223, y laboratorios de la UPIIZ. No se documenta un edificio propio. |
| Posgrado y polifuncional | **Sólo proyecto** | — | MO-A los anunciaba para la segunda fase. No se dibujan sin prueba de que existen. |

## Exteriores

- **Andadores, estacionamiento y barda perimetral:** en la obra de la primera fase (MO-A). Andadores y estacionamiento salen de OSM. La barda se supone sobre el lindero.
- **Canchas:** fútbol rápido, voleibol, básquetbol y un frontón (MEX). OSM tiene la de futbol y la de básquetbol; las otras no se dibujan.
- **Campo de fútbol americano:** sólo hubo gestiones para nivelar el terreno (MO-25, hoja 12). No se dibuja sin prueba.
- **Accesos:** el vehicular tiene puerta en OSM. El peatonal y la salida poniente se deducen de caminos que cruzan el lindero.

## Discrepancias

- La primera piedra es del 8 de diciembre de 2010 en MO-25 y del 9 en PP.
- El [Sistema de Información Cultural](https://sic.cultura.gob.mx/ficha.php?table=otra_bib&table_id=8743) sitúa la biblioteca en Alameda García de la Cadena 418. Es la sede provisional anterior al campus; esas coordenadas no sirven para este mapa.

## Lo que no se usó

- **Google Maps:** sólo se abrió para ubicar la zona. No se tomaron de ahí contornos, medidas ni nombres. Google Open Buildings es otra cosa: un conjunto de datos abierto, con licencia propia.
- **Seguimiento del 27 de diciembre.** Se recuperaron once tonos con Esri World Imagery z19. Se conserva el registro de Sentinel y Meta/WRI. [Contraste por zona](../generador-planteles/CONTRASTE_POR_ZONA.md).
