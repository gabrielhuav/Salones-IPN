# ESIA Zacatenco · mapa móvil

Los archivos cumplen el contrato de la app para las vistas Mapa, 2D y 3D, pero ESIA Zacatenco todavía no está integrado en la app Android ni en el sitio web. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).

## Fuentes y precisión

- **Geometría.** OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04); completado con Overture Maps 2026-12-16.0 (OpenStreetMap, Google Open Buildings y Microsoft ML Buildings). Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).
- **Identificación.** Plano oficial de instalaciones de la ESIA Zacatenco, colocado sobre las huellas con una semejanza ajustada a cinco edificios (error medio de unos 5 m). Las huellas son de OpenStreetMap y, donde OSM no traza nada, de Microsoft ML Buildings. De Google Maps no queda ningún nombre ni medida.
- **Arbolado.** Las 711 copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Marcan masas arboladas reales; cada tronco es una estimación. No se muestreó Esri World Imagery: los tonos de azotea son aproximados. La maqueta dibuja 668. [Datos derivados](referencia-aerea.json).
- **Detalle.** Detalle fino de la ESIA Zacatenco por 50 zonas. Planta de OpenStreetMap y Microsoft ML Buildings, nombres del plano oficial y fachadas según fotos oficiales. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo. [Piezas y fuente de cada una](detalle-50-zonas.json).
- **Alturas.** Entrepiso estimado de 3.4 m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.
- **Georreferencia.** Proyección local equirectangular con origen en 19.505195, -99.13647. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.
- **Predio.** ESIA no tiene contorno propio en el respaldo de OSM. El polígono ocupa la manzana entre las avenidas Luis Enrique Erro, Juan de Dios Bátiz y Miguel Bernard.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |
| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (2120 × 1560 px, 4 px/m). |
| `ESIA_Zacatenco_IPN.glb` y `ESIA_Zacatenco_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

Encuadre: x de -265 a 265 m y z de -195 a 195 m respecto del origen.

## Construcciones identificadas

| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |
| --- | --- | --- | ---: | --- |
| `biblioteca` | Biblioteca | [way/421576240](https://www.openstreetmap.org/way/421576240) | 2 | Estimado; sin dato de niveles Nombre del plano oficial de instalaciones de la ESIA.  |
| `cae` | C.A.E. | [way/424472084](https://www.openstreetmap.org/way/424472084) | 1 | Volumen bajo estimado. Nombre del plano oficial de instalaciones de la ESIA. El plano sólo da las siglas. |
| `cafeteria-central` | Cafetería frente al edificio 11 | [overture/b98a7161](https://www.openstreetmap.org/overture/b98a7161) | 1 | Volumen bajo estimado. Nombre del plano oficial de instalaciones de la ESIA. Es la clave 14 del plano; la memoria 2015 menciona cafeterías frente a los edificios 10 y 11. Huella detectada por computadora en una imagen satelital (Microsoft ML Buildings): el borde puede variar 1 o 2 m. |
| `cafeteria-oriente` | Cafetería frente al edificio 10 | [way/424472085](https://www.openstreetmap.org/way/424472085) | 1 | Volumen bajo estimado. Nombre del plano oficial de instalaciones de la ESIA. Es la clave 14 del plano y OSM también la etiqueta como cafetería. |
| `edificio-gobierno` | Edificio de Gobierno | [overture/bb2640c9](https://www.openstreetmap.org/overture/bb2640c9) | 2 | Estimado; el plano y la memoria de la escuela lo nombran sin dar niveles. Nombre del plano oficial de instalaciones de la ESIA. Huella detectada por computadora en una imagen satelital (Microsoft ML Buildings): el borde puede variar 1 o 2 m. El plano lo dibuja unos metros más largo hacia el oriente. |
| `edificio-principal` | Edificio principal · 10, 11 y 12 | [way/420417792](https://www.openstreetmap.org/way/420417792) | 4 | building:levels=4 en OSM Nombre del plano oficial de instalaciones de la ESIA. El plano no marca dónde termina cada tramo; por eso se conserva una sola huella. |
| `gestion-escolar` | Gestión Escolar | [way/421576239](https://www.openstreetmap.org/way/421576239) | 2 | Estimado; sin dato de niveles Nombre del plano oficial de instalaciones de la ESIA. El plano marca además una cancha en su esquina. |
| `laboratorio-costas` | Laboratorio de Puertos y Costas | [way/421576241](https://www.openstreetmap.org/way/421576241) | 2 | Altura de nave estimada: el plano no la da. Nombre del plano oficial de instalaciones de la ESIA. Antes aparecía como «Ingeniería Marítima», un rótulo de Google Maps; el plano dice «Lab Costas» y la sección de posgrado, «Laboratorio de Puertos y Costas». |
| `laboratorio-hidraulica` | Laboratorio de Hidráulica | [way/421576242](https://www.openstreetmap.org/way/421576242) | 2 | Altura de nave estimada: el plano no la da. Nombre del plano oficial de instalaciones de la ESIA.  |
| `laboratorios-pesados` | Laboratorios Pesados | [overture/4d1e282a](https://www.openstreetmap.org/overture/4d1e282a) [overture/f02b45b8](https://www.openstreetmap.org/overture/f02b45b8) | 2 | Altura de nave estimada: el plano no la da. Nombre del plano oficial de instalaciones de la ESIA. Huella detectada por computadora en una imagen satelital (Microsoft ML Buildings): el borde puede variar 1 o 2 m. |
| `mantenimiento-almacen` | Mantenimiento y Almacén | [way/421576238](https://www.openstreetmap.org/way/421576238) | 1 | Volumen bajo estimado. Nombre del plano oficial de instalaciones de la ESIA.  |
| `posgrado` | Sección de Estudios de Posgrado e Investigación | [way/421576243](https://www.openstreetmap.org/way/421576243) | 3 | building:levels=3 en OSM Nombre del plano oficial de instalaciones de la ESIA.  |

## Construcciones sin identificar

La maqueta dibuja 7 construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM.

| OSM | Nombre | Niveles |
| --- | --- | ---: |
| [overture/3b349096](https://www.openstreetmap.org/overture/3b349096) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/45cf034c](https://www.openstreetmap.org/overture/45cf034c) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/62a1fa25](https://www.openstreetmap.org/overture/62a1fa25) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/0679e9ac](https://www.openstreetmap.org/overture/0679e9ac) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/5358a57f](https://www.openstreetmap.org/overture/5358a57f) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Microsoft ML Buildings)) |
| [overture/bdfb94cd](https://www.openstreetmap.org/overture/bdfb94cd) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Google Open Buildings)) |
| [overture/d63b90f4](https://www.openstreetmap.org/overture/d63b90f4) | Construcción detectada, sin identificar | 1 (Estimado; huella detectada por computadora (Microsoft ML Buildings)) |

## Pendientes de campo

- `tramos-10-11-12`: Falta el punto exacto donde termina cada tramo del edificio principal.
- `construcciones-sin-nombre`: Quedan construcciones pequeñas que sólo trae la detección automática; hay que ver en campo qué son.
- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.
- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.
