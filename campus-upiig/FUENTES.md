# UPIIG Guanajuato · fuentes y alcance

Consultas del 24 de diciembre de 2026. No se guarda ninguna imagen de terceros: sólo datos derivados.

## Geometría y medidas

| Dato | Fuente | Licencia |
| --- | --- | --- |
| Contorno del predio (19.3 ha), calles interiores, circuitos de estacionamiento y dren | OpenStreetMap, leído en Overture Maps 2026-12-16.0. Contorno: [way/704571934](https://www.openstreetmap.org/way/704571934) | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas de los edificios | Microsoft ML Buildings y Google Open Buildings, en Overture Maps. OSM no traza edificios aquí | ODbL 1.0 |
| Alturas y triángulo de la biblioteca | [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), 2016 a 2023. Es un conjunto abierto, distinto de Google Maps | CC BY 4.0 |
| Tonos de azotea, pasto y superficies pavimentadas | Sentinel-2 L2A, promedio de 47 fechas despejadas de 2026 | Contiene datos modificados de Copernicus Sentinel 2026 |
| Arbolado y su altura | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/) de Meta y World Resources Institute, 1 m | CC BY 4.0 |

El contorno coincide con las 20 hectáreas que publica [Arkin](https://arkin.mx/upiig/).

## Edificios con nombre

| ID | Edificio | Por qué |
| --- | --- | --- |
| `biblioteca` | Biblioteca Bicentenario | Arkin la describe de geometría triangular. En la capa de alturas hay un solo volumen triangular, de unos 36 m de lado. El nombre viene de la [Memoria IPN 2023](https://ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/upiig-gto.pdf). |
| `cafeteria` | Cafetería | Arkin la describe con planta en cruz. Hay una sola planta en cruz, y el punto «Cafetería UPIIG» de Overture cae a unos metros. |
| `polifuncional` | Edificio Polifuncional | Las memorias [2019-2021](https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m192021/uans/upiig.pdf) y 2023 ponen el auditorio en el Polifuncional, y el punto «Auditorio» de Overture cae dentro de este volumen, el más alto. |

## Edificios documentados sin lugar confirmado

| Edificio | Candidato | Qué falta |
| --- | --- | --- |
| Edificio de Gobierno | Cuerpo de 33 × 19 m y 9 m de alto frente al acceso surponiente | Arkin dice que marca el acceso, sin plano |
| Torre de agua | Ninguno; no se dibuja | Su posición |
| Laboratorios pesados | Dos naves de cubierta blanca de 45 × 37 m y 10 m de alto | Confirmar el uso |
| Aulas y laboratorios ligeros | Ocho barras de 11 m de ancho | Cuál es cuál |
| Posgrado e Investigación, inaugurado en enero de 2017 ([comunicado 56/2017](https://www.repositoriodigital.ipn.mx/bitstream/123456789/23054/1/C-056-2017.pdf)) | Ninguno | Los volúmenes grandes ya aparecen en junio de 2016, así que la fecha no lo distingue |

## Qué tan exacto es

- **Posición y planta:** ±5 m. Las huellas de Microsoft quedan unos 5 m al oriente y 2.5 m al sur de lo que muestra Sentinel-2; no se movieron. El triángulo de la biblioteca se ajustó a píxeles con detalle efectivo de 4 m.
- **Alturas:** estimación satelital, con error típico de 1.5 m. Los niveles se deducen de la altura y son aproximados.
- **Fachadas, ventanas, domos y rótulos:** supuestos. Las fotos del artículo de Arkin no se pudieron abrir; sólo se usó su texto.
- **Superficies vistas en Sentinel-2:** borde de ±5 m, y su uso no está confirmado.
- **Canchas:** se ven dos rectángulos de 31 × 17 m, sin altura. El deporte se supone por la medida.
- **Autos, personas, luminarias, bancas, casetas y barda:** ilustrativos.
- **Andadores:** ninguna fuente los traza, así que no se dibujan.

## Sin consultar

La red de la sesión no permitió Overpass, Esri World Imagery, [la página de instalaciones de la UPIIG](https://www.upiig.ipn.mx/conocenos/instalaciones.html) ni las fotos de Arkin. Wikimedia Commons respondió con límite de consultas. Google Maps no se usó.
