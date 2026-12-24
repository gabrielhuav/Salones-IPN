# Generador de mapas móviles de planteles

Produce los mapas que la app Android muestra en las vistas Mapa, 2D y 3D para los siete planteles con croquis web: ESIME Azcapotzalco, Culhuacán, Ticomán y Zacatenco, UPIBI, UPIICSA y UPIITA. ESCOM no usa este generador: tiene su propio editor en [campus-escom](../campus-escom/README.md).

El resultado sigue el contrato de ESCOM: `georreferencia.json` con tres esquinas del plano, `plano_2d.png` y `plano_2d_sin_marca.png` con cámara ortográfica fija y fondo transparente, y un GLB con y sin el grupo `Marca_copyright_modelo`. Los volúmenes se nombran `Edificio_<id>` con el ID del croquis web. Ningún plantel generado tiene red peatonal ni galería de reconocimiento.

## Cómo se construye un plantel

| Paso | Comando o archivo | Resultado |
| --- | --- | --- |
| 1. Descargar OSM | `node generador-planteles/descargar-osm.mjs <slug>` | `campus-<slug>/osm.json`: contorno, huellas, superficies, caminos y árboles. |
| 2. Identificar | `campus-<slug>/correspondencia.json` | Qué huella de OSM corresponde a cada ID del croquis, con niveles y su evidencia. |
| 3. Construir | `node generador-planteles/construir-maqueta.mjs <slug>` | `maqueta.json` en metros locales y `georreferencia.json`. |
| 4. Exportar | `node generador-planteles/servidor.mjs` y el botón **Exportar GLB y PNG** | Las dos variantes del GLB y del PNG. |
| 5. Documentar | `node generador-planteles/documentar.mjs <slug>` | `campus-<slug>/MAPA_MOVIL.md`. |
| 6. Visor autónomo | `node generador-planteles/construir-visor.mjs` | `Visor_planteles_autonomo.html` con Three.js y las siete maquetas incrustadas. |
| 7. Verificar | `node verificar-planteles-ipn.mjs` | Contrato de georreferencia, PNG y GLB de los siete planteles, y visor autónomo al día. |

Los scripts de los pasos 1, 3 y 5 aceptan `todos` en lugar de un slug. El servidor escucha en `http://127.0.0.1:8796/` y sólo escribe los cuatro archivos exportados de un plantel registrado en [planteles.json](planteles.json). La versión servida carga Three.js desde `campus-escom/vendor/`.

## Ver las maquetas sin servidor

Abre el [visor autónomo](Visor_planteles_autonomo.html) desde una copia local y elige el plantel en la lista. Si abres `index.html` como archivo, la página redirige a ese visor: Chrome y Edge bloquean desde `file://` los módulos y los JSON que necesita la versión servida. En el visor autónomo, **Descargar GLB y PNG** baja los cuatro archivos para copiarlos a `campus-<slug>/`. Después de cambiar una maqueta hay que reconstruirlo (paso 6); el verificador avisa si quedó desactualizado.

## Convenciones

- **Coordenadas.** Proyección local equirectangular desde el centro del contorno: x al este y z al sur, en metros. Es afín en grados, así que las tres esquinas de `georreferencia.json` colocan el PNG sin deformación. El norte queda arriba del plano.
- **Encuadre.** El predio y las construcciones identificadas con 12 m de margen, en múltiplos de 5 m. 4 px/m, o menos si el lado mayor pasaría de 2400 px.
- **Identificación conservadora.** Sólo se asigna un ID del croquis con evidencia: un nombre de OSM coherente con la numeración del croquis, una forma inconfundible o una etiqueta explícita. Las demás huellas se dibujan como «Construcción sin identificar», con su nombre de OSM si lo tiene. Una huella sólo se reparte entre varios IDs con `recorteLat` y un corte visible en OSM, como el Edificio Z de Zacatenco.
- **Niveles.** Primero la evidencia del croquis o de sus fuentes, después `building:levels` de OSM. Sin datos: dos niveles, o uno si la construcción mide menos de 150 m². Entrepiso de 3.4 m.
- **Estilo.** Los colores, las franjas de ventanas y la marca repetida siguen el plano de ESCOM y el formato de Salones UAM. La marca usa el guinda del selector web del IPN.

## Integrar en la app

Gradle copia los archivos de cada `campus-<slug>/` a `assets/campus/<slug>/` (ver `app-kmp/androidApp/build.gradle.kts`). El enum `Unidad` de `Tema.kt` registra nombre, color, carpeta, centro y radio. El centro es el origen de `maqueta.json`; el radio, la distancia a la esquina más lejana del predio.

## Límites

La precisión de cada plano es la del trazado de OSM, sin contraste con imagen ni medidas de campo. Cambiar el contorno o el polígono de trabajo mueve el origen y el encuadre: hay que regenerar los cuatro archivos exportados y volver a verificar. Datos derivados de OpenStreetMap bajo ODbL 1.0, © colaboradores de OpenStreetMap.

## Referencia aérea

Con el servidor abierto, `/generador-planteles/muestreo-aereo.html?plantel=<slug>` consulta Esri World Imagery z19 en el navegador, corrige el desfase entre OSM y la imagen y calcula el tono de las azoteas, las copas de los árboles y las manchas de pasto y pavimento. `guardar()` en la consola escribe `campus-<slug>/referencia-aerea.json`; la imagen no se guarda. Después: `construir-maqueta.mjs`, exportar desde el visor, `documentar.mjs`, `construir-visor.mjs`, `sitio-web/construir.mjs` y los verificadores. Con esa referencia la maqueta sustituye los árboles ilustrativos por los observados. `calibrar()` muestra los colores medidos con los que se fijaron los umbrales.

## Planteles desde Overture Maps y el croquis oficial

ESIA Ticomán, EST, ENMyH y ENBA siguen esta ruta, útil cuando Overpass no está disponible o cuando OSM dibuja poco. Sus entradas de [planteles.json](planteles.json) llevan `overture` con la versión y la caja del recorte.

| Paso | Comando o archivo | Resultado |
| --- | --- | --- |
| 1. Descargar | `python3 generador-planteles/descargar-overture.py <slug>` (pyarrow y shapely) | `osm.json` con el mismo formato que Overpass, sólo del recorte de la escuela. |
| 2. Digitalizar | `campus-<slug>/croquis.json` | Edificios, superficies, objetos y árboles del croquis oficial, cada uno con su fuente, y los puntos de control contra las huellas. |
| 3. Convertir | `node generador-planteles/croquis-detalles.mjs <slug>` | `correspondencia.json`, `detalles-zonas.json` y `mapa.js`. |
| 4. Construir, exportar y documentar | Los pasos 3 a 6 de la primera tabla | Los mismos archivos que en los demás planteles. |
| 5. Revisar | `python3 generador-planteles/revisar-zonas.py <slug>` | `zonas.json`, la tabla de 50 zonas y su plano. |

Lo que no viene de un trazado de OSM se marca `aproximado` y lleva ≈ en el visor. Datos © colaboradores de OpenStreetMap, Overture Maps Foundation y Microsoft (ODbL 1.0) y Google Open Buildings (CC BY 4.0).

## Opciones por plantel

`opciones`, en la entrada de un plantel de [planteles.json](planteles.json), activa dos correcciones de la maqueta. Sin ella, la maqueta y sus exportaciones quedan como estaban.

| Opción | Sin ella | Con ella |
| --- | --- | --- |
| `banquetaExterior` | La banqueta de 1.8 m se traza hacia dentro y queda escondida en el edificio. | Rodea el edificio por fuera y se angosta o se corta ante el lindero, otra construcción, una cancha, la vialidad o un auto. |
| `pretilDentro` | El pretil vuela unos 30 cm sobre la fachada y desde el suelo se ve el cielo por la rendija. | Queda al paño del muro y con la cara de abajo cerrada. |

Para activarlas en otro plantel: agrega `"opciones": {"banquetaExterior": true, "pretilDentro": true}` a su entrada, ejecuta `construir-maqueta.mjs`, exporta los cuatro archivos, reconstruye el visor y el sitio y pasa los verificadores. ESIA Ticomán, EST, ENMyH y ENBA ya las usan.
