# Generador de mapas móviles de planteles

Genera las vistas Mapa, 2D y 3D de 28 escuelas y el [plano general de Zacatenco](../campus-zacatenco/FUENTES.md). ESCOM, UPIIH, UPIIP y UPIIT tienen visores propios. La app y el sitio reúnen los 33 mapas.

El resultado sigue el contrato de ESCOM con `georreferencia.json` y tres esquinas del plano, `plano_2d.png` y `plano_2d_sin_marca.png` con cámara ortográfica fija y fondo transparente, y un GLB con y sin el grupo `Marca_copyright_modelo`. Los volúmenes se nombran `Edificio_<id>` con el ID del croquis web. El plano general de Zacatenco ofrece rutas exteriores aproximadas. Las escuelas del generador carecen de red peatonal propia y de galería de reconocimiento.

## Cómo se construye un plantel

| Paso | Comando o archivo | Resultado |
| --- | --- | --- |
| 1. Descargar OSM | `node generador-planteles/descargar-osm.mjs <slug>` | `campus-<slug>/osm.json`: contorno, huellas, superficies, caminos y árboles. |
| 2. Identificar | `campus-<slug>/correspondencia.json` | Qué huella de OSM corresponde a cada ID del croquis, con niveles y su evidencia. |
| 3. Construir | `node generador-planteles/construir-maqueta.mjs <slug>` | `maqueta.json` en metros locales y `georreferencia.json`. |
| 3b. Detalle propio (opcional) | `campus-<slug>/detalle.mjs` con `detallar(maqueta)` | Añade `entorno.piezas` (cajas, cilindros, tubos, esferas, losas y caras) que dibuja `piezasDeDetalle()` de `escena.js`. Con `fachadaPropia` un edificio conserva su volumen y toma la fachada de esas piezas. Hoy lo usa UPIBI. |
| 4. Exportar | `node generador-planteles/servidor.mjs` y el botón **Exportar GLB y PNG** | Las dos variantes del GLB y del PNG. |
| 5. Documentar | `node generador-planteles/documentar.mjs <slug>` | `campus-<slug>/MAPA_MOVIL.md`. |
| 6. Visor autónomo | `node generador-planteles/construir-visor.mjs` | `Visor_planteles_autonomo.html` con Three.js y las 29 maquetas incrustadas. |
| 7. Verificar | `node verificar-planteles-ipn.mjs` | Contrato de georreferencia, PNG y GLB de todos los planteles, y visor autónomo al día. |


Para Zacatenco usa primero `node campus-zacatenco/construir-croquis.mjs`, `node campus-zacatenco/generar-rutas.mjs` y `node generador-planteles/zonas.mjs zacatenco`. Exporta con Chrome y WebGL en `http://127.0.0.1:8796/generador-planteles/index.html?plantel=zacatenco` mediante el botón o `await generador.exportar()`. Comprueba siempre los archivos escritos. El verificador decodifica cada textura, rechaza imágenes vacías y comprueba la marca interior de los PNG. El exportador Node también comprueba el contenido antes de guardar.

Los scripts de los pasos 1, 3 y 5 aceptan `todos` en lugar de un slug. El servidor escucha en `http://127.0.0.1:8796/` y sólo escribe los cuatro archivos exportados de un plantel registrado en [planteles.json](planteles.json). La versión servida carga Three.js desde `campus-escom/vendor/`.

## Ver las maquetas sin servidor

Abre el [visor autónomo](Visor_planteles_autonomo.html) desde una copia local y elige el plantel en la lista. Si abres `index.html` como archivo, la página redirige a ese visor: Chrome y Edge bloquean desde `file://` los módulos y los JSON que necesita la versión servida. En el visor autónomo, **Descargar GLB y PNG** baja los cuatro archivos para copiarlos a `campus-<slug>/`. Después de cambiar una maqueta hay que reconstruirlo (paso 6); el verificador avisa si quedó desactualizado.

## Convenciones

- **Coordenadas.** Proyección local equirectangular desde el centro del contorno: x al este y z al sur, en metros. Es afín en grados, así que las tres esquinas de `georreferencia.json` colocan el PNG sin deformación. El norte queda arriba del plano.
- **Encuadre.** El predio y las construcciones identificadas con 12 m de margen, en múltiplos de 5 m. 4 px/m, o menos si el lado mayor pasaría de 2400 px.
- **Identificación conservadora.** Sólo se asigna un ID del croquis con evidencia: un nombre de OSM coherente con la numeración del croquis, una forma inconfundible o una etiqueta explícita. Las demás huellas se dibujan como «Construcción sin identificar», con su nombre de OSM si lo tiene. Una huella sólo se reparte entre varios IDs con `recorteLat` y un corte visible en OSM, como el Edificio Z de Zacatenco.
- **Niveles.** Primero la evidencia del croquis o de sus fuentes, después `building:levels` de OSM. Sin datos: dos niveles, o uno si la construcción mide menos de 150 m². Entrepiso de 3.4 m.
- **Estilo.** Los colores, las franjas de ventanas y la marca repetida siguen el plano de ESCOM y el formato de Salones UAM. La marca usa el guinda del selector web del IPN.

## Detalle propio de un plantel

Si existe `campus-<slug>/detalle-propio.mjs`, `construir-maqueta.mjs` llama a su función `detallar(maqueta)` al final. Ese archivo añade primitivas agrupadas por material en `entorno.detallePropio` y marca con `modeloPropio` los edificios que ya no usan la fachada genérica; `detallePropio()` las dibuja en `escena.js`. Los planteles sin ese archivo no cambian. Ejemplo: [UPIICSA](../campus-upiicsa/detalle-propio.mjs).

## Ajuste del entorno

Un plantel puede tener `campus-<slug>/detalle-maqueta.mjs`. Si existe, `construir-maqueta.mjs` llama a su función `ajustar()` después de calcular el entorno común; ahí se completan caminos, superficies, anexos y mobiliario, y el resultado queda en `maqueta.json`. La geometría correspondiente vive en un módulo de esta carpeta que `escena.js` llama sólo si la maqueta trae su clave. ESIME Azcapotzalco lo usa con `detalle-esime-azcapotzalco.js` y la clave `entorno.detalleEsimeAzcapotzalco`. Los demás planteles no cambian. El módulo se registra también en el `importmap` de `index.html`, porque el visor autónomo lo incrusta.

El visor muestra además un aviso fijo de copyright (`#aviso`) en todos los planteles.

## Arquitectura propia de un plantel

`campus-<slug>/arquitectura.json` es opcional. Si existe, [arquitectura.js](arquitectura.js) dibuja con forma propia los edificios que describe y añade las piezas del conjunto (pasos a cubierto, pavimentos, canchas, senderos, cajones y otras). Cada pieza declara su `certeza` y su `fuente`, que también viajan en el GLB como datos del grupo. Los edificios que no describe conservan el prisma genérico, y un plantel sin este archivo se construye igual que antes. ESIA Tecamachalco es el primero que lo usa.

## Si Overpass no responde

`python3 generador-planteles/descargar_overture.py <slug>` escribe el mismo `osm.json` desde Overture Maps, que redistribuye OpenStreetMap con sus identificadores y suma huellas de Google Open Buildings y Microsoft ML Buildings (ODbL 1.0). El plantel necesita `"centro": [lat, lon]` en [planteles.json](planteles.json). Esas huellas adicionales llevan el identificador `overture/…` y se revisan en `correspondencia.json`.


## Sin navegador

`exportar-nodo.mjs <slug>` exporta los GLB y los PNG desde la terminal, y dibuja las capturas de `campus-<slug>/vistas.json`. Necesita `gl` y `@napi-rs/canvas` fuera del repositorio (ver el encabezado del archivo).

## 50 zonas

`node generador-planteles/zonas.mjs <slug>` reparte el predio en 50 zonas de la misma superficie, todas dentro del contorno, y escribe `zonas-50.json` y `ZONAS_50.md` con lo que hay en cada una y su fuente. Con `--comprobar` sólo valida el reparto.

### Exploración en el visor 3D

Las [rutas del conjunto](../campus-zacatenco/RUTAS.md) determinan los rótulos de los sectores con llegadas. Al cambiar los destinos vuelve a generar el índice móvil y el autónomo para actualizar ambos selectores.

En **Explorar por zonas**, **Ver las 50 zonas** muestra los números sobre el modelo. Pulsa una zona o elige su número para acercarte. Las flechas recorren la lista y **Ver todo** vuelve a la vista inicial. Los enlaces admiten `?plantel=zacatenco&zona=todas` y `?plantel=esia-zacatenco&zona=Z34`. El número corresponde al mapa abierto. El plano general y cada escuela tienen su propio reparto.

[zonas-visor.mjs](zonas-visor.mjs) cruza la geometría vigente con las fichas de revisión. Cada ficha muestra los identificadores de las construcciones que tocan la zona. Una construcción puede ocupar varias zonas. La superficie se refiere al modelo y las copas estimadas sólo se cuentan cuando existen puntos de arbolado observado.

- Se usan los polígonos guardados o, en seis escuelas de Zacatenco, las diez franjas y sus cortes transversales. En CICS Milpa Alta se usa el rectángulo de trabajo de su registro.
- UPIICSA reparte el predio por cercanía a los centros de revisión. En UPIBI, UPIITA y ESIME Culhuacán se estiman límites con el mismo método a partir de los puntos de revisión, el centro de cada ficha o las piezas del grupo.
- En ESIME Zacatenco, al excluir la ESIT, Z05 perdió su superficie. Z04 y Z05 se reparten el último tramo de la primera fila dentro del límite actual. El resto de la retícula conserva su orden.
- En ESIME Azcapotzalco y ESIME Ticomán varias celdas históricas quedaban fuera. Las zonas de consulta V01 a V50 tienen igual superficie e indican las celdas Z que tocan. El edificio G de ESIME Ticomán y el CAE de UPIITA se muestran en el modelo fuera del contorno utilizado para las zonas.

El [control de zonas](control-zonas.js) proyecta los polígonos en una capa SVG separada de la escena que se exporta. El servidor local prepara las fichas en `zonas-visor.json?plantel=<slug>`. El autónomo incorpora las fichas y los scripts de rutas durante la construcción. Después de cambiar un registro, reconstruye el visor y pasa `node generador-planteles/verificar-zonas-visor.mjs --autonomo`. Sin ese argumento se comprueban las 1,450 zonas contra las maquetas y los registros de origen.

## Integrar en la app

Gradle copia los archivos de cada `campus-<slug>/` a `assets/campus/<slug>/` (ver `app-kmp/androidApp/build.gradle.kts`). El enum `Unidad` de `Tema.kt` registra nombre, color, carpeta, centro y radio. El centro es el origen de `maqueta.json`; el radio, la distancia a la esquina más lejana del predio.

`node generador-planteles/zonas-moviles.mjs` genera [zonas-moviles.json](zonas-moviles.json). El índice reúne 50 sectores de cada uno de los 33 mapas en metros del GLB, con su ID, nombre, punto de etiqueta y polígonos. Para las 29 maquetas comunes reutiliza el mismo catálogo del visor. Para ESCOM utiliza [los sectores del visor](../campus-escom/sectores-escom.js), para UPIIH los límites de cada ficha de la maqueta y para UPIIP y UPIIT los contornos guardados en sus registros. Se comprueba con `node generador-planteles/zonas-moviles.mjs --comprobar`.

## Rejas, puertas y vigilancia

Las 32 escuelas y el conjunto usan la reja de la foto «Rejas remodeladas» del IPN (28 de diciembre de 2026): postes guinda, murete blanco y las siglas IPN pintadas sobre los postes. Las medidas se estimaron en la foto.

- `accesos-ipn.js` dibuja reja, puertas, casetas, plumas, vigilantes, trolebús y Metro. Lo comparten el visor de planteles, ESCOM, UPIIH, UPIIP y UPIIT. Las piezas se repiten como nodos de una misma malla para que el GLB pese poco.
- `puertas-ipn.mjs` pone una puerta abierta en cada vano por donde ya pasaba un camino. No abre pasos nuevos ni mueve edificios. Las columnas y las hojas quedan fuera del paso de los caminos: si no caben, el vano se deja abierto sin hojas. Casetas, plumas y vigilantes sólo entran donde caben. Una puerta es `documentada` si su acceso tiene fuente; si no, `aproximada`.
- `revisar-puertas.mjs` comprueba que ninguna pieza atraviese otra. Con `--ajustar` anota los choques en `puertas-obstaculos.json`; después se repite `construir-maqueta.mjs`.

Las puertas abiertas no indican horarios y los vigilantes son figuras ilustrativas.

## Límites

La precisión de cada plano es la del trazado de OSM, sin contraste con imagen ni medidas de campo. Cambiar el contorno o el polígono de trabajo mueve el origen y el encuadre: hay que regenerar los cuatro archivos exportados y volver a verificar. Datos derivados de OpenStreetMap bajo ODbL 1.0, © colaboradores de OpenStreetMap.

## Arquitectura propia de un plantel

Un plantel puede tener `campus-<slug>/arquitectura.mjs`, que exporta `arquitectura(maqueta)`. `construir-maqueta.mjs` la llama al final y guarda lo que devuelve en `entorno.arquitectura`; `piezasPropias` en `escena.js` lo dibuja. Sin ese archivo, la maqueta sale idéntica a como salía. ESIME Ticomán es el primero que lo usa.

En `correspondencia.json`, un edificio acepta además:

- `"propio": true`: el generador no dibuja su caja, ventanas, accesos ni equipos; los pone `arquitectura.mjs`.
- `"poligono": [[x, z]…]`: huella aproximada para una construcción que OSM no traza. No cambia el encuadre y `MAPA_MOVIL.md` la marca como aproximada.

## Referencia aérea

Con el servidor abierto, `/generador-planteles/muestreo-aereo.html?plantel=<slug>` consulta Esri World Imagery de z17 a z19 en el navegador, corrige el desfase entre OSM y la imagen y calcula el tono de las azoteas, las copas de los árboles y las manchas de pasto y pavimento. `guardar()` en la consola escribe `campus-<slug>/referencia-aerea.json`; la imagen no se guarda. Después: `construir-maqueta.mjs`, exportar desde el visor, `documentar.mjs`, `construir-visor.mjs`, `sitio-web/construir.mjs` y los verificadores. Con esa referencia la maqueta sustituye los árboles ilustrativos por los observados. `calibrar()` muestra los colores medidos con los que se fijaron los umbrales.

## Detalle propio de un plantel

Si existe `campus-<slug>/detalle-propio.json`, `construir-maqueta.mjs` lo incluye en `maqueta.json` y `escena.js` dibuja un grupo por zona. Los planteles sin ese archivo no cambian. Hoy lo usa [ESIME Culhuacán](../campus-esime-culhuacan/REVISION_50_ZONAS_DETALLE.md).

| Campo | Uso |
| --- | --- |
| `materiales` | Nombre de malla, color y acabado de cada material. |
| `zonas` | Piezas por material (cajas, barras, cilindros, domos, follaje, cuadros y prismas) y rótulos. El formato está en el comentario de `detallePropio()` en `escena.js`. |
| `sustituye` | Construcciones y canchas cuyo acabado genérico se omite. El volumen `Edificio_<id>` se conserva. |
| `huellas` | Suelo ocupado: sin árboles, bancas, luminarias ni autos genéricos. Con tipo `juego` o `edificio`, la copa completa de los árboles queda fuera. |
| `accesos` | Aberturas de la barda que ningún camino de OSM marca. |

## Detalle propio de un plantel (opcional)

Si existe `campus-<slug>/detalle-50-zonas.mjs`, `construir-maqueta.mjs` llama a su función `aplicar(maqueta)` antes de guardar. Sin ese archivo, la salida del plantel no cambia. El módulo puede agregar:

- `edificio.cuerpo`: lista de volúmenes `{poligono, base, alto, azotea?, color?}` que sustituye al volumen genérico y sus ventanas.
- `entorno.zonas50`: zonas con nombre, condición (documentado, observado, derivado o ilustrativo), fuente y piezas. El formato está en el comentario de `zonas50()` en `escena.js`.
- `superficie.color`: tono propio de una superficie de OSM.

El primer plantel que lo usa es [UPIITA](../campus-upiita/DETALLE_50_ZONAS.md).

## Detalle por piezas (opcional)

Si existe `campus-<slug>/detalle-50-zonas.json`, `construir-maqueta.mjs` lo copia a `maqueta.detalleFino` y [detalle-fino.js](detalle-fino.js) lo dibuja. Un plantel sin ese archivo sale igual que antes. El archivo trae los materiales, los `claros` donde se retiran troncos, los `autos` y los `grupos` de piezas; cada grupo declara su clase (observado, analogía o ilustrativo), su fuente y sus zonas. Las construcciones de `cuerpoPropio` conservan su nodo `Edificio_<id>` y su huella, pero su volumen y fachada salen del detalle. El formato de las piezas está al inicio de `detalle-fino.js`. Primer uso: ESIME Zacatenco.

## Piezas propias de un plantel

`detalles-zonas.json` puede describir lo que las reglas generales no cubren. ESCA Tepepan lo usa; los demás planteles no cambian si no lo declaran.

- `piezas`: mallas de un color hechas con cajas, cilindros, prismas, planos y triángulos en metros del modelo. Con `edificio` entran en `Edificio_<id>`.
- `volumenPropio` en `correspondencia.json`: el edificio no recibe el volumen genérico, porque sus piezas lo dibujan.
- `bloqueos`: contornos donde no van árboles, mobiliario ni autos. `cajones`: cajones trazados para el plantel.
- `copasLibres` y `sinEquiposDeAzotea`: copas que no entran en edificios ni canchas, rayas claras y azoteas sin tinacos ilustrativos.
- `aviso`: texto que el visor 3D muestra al elegir el plantel.

## Planteles con generador propio

Un plantel sin huellas de OSM puede tener su propio `construir.mjs`. Se registra en `planteles.json` con `"propio": "campus-<slug>/construir.mjs"`, y `construir-maqueta.mjs todos` y `documentar.mjs todos` lo saltan. Su `maqueta.json` usa dos campos más, que dibuja `detalle-arquitectonico.js`:

- `edificios[].fachada` y `edificios[].base`: tipo de fachada (`paneles` o `modulo`) y altura de desplante.
- `arquitectura.grupos`: piezas sueltas con su nota, su fuente y su `certeza` (documentado, foto o ilustrativo).

El primero es [CICS Milpa Alta](../campus-cics-milpa-alta/README.md), con huellas de datos abiertos y exteriores aproximados.

## Planteles sin Overpass ni imagen aérea

ENCB Zacatenco, ESIA Zacatenco, ESIT, UPIEM, ESIQIE y ESFM se hicieron el 24 de diciembre de 2026 en una sesión sin acceso a Overpass ni a Esri. Cambian estos pasos:

| Paso | Comando | Resultado |
| --- | --- | --- |
| 1. Extraer | `node generador-planteles/extraer-osm-respaldo.mjs <slug> <paquete> <celda> …` | `osm.json` con los respaldos de OSM de Politécnico Open World y, si el plantel tiene `planoConjunto`, con las construcciones de su plano oficial (`plano-conjunto.json`). |
| 2. Descargar | `node generador-planteles/descargar-fuentes-abiertas.mjs <carpeta> <oeste,sur,este,norte>` | Overture Maps y altura de dosel de Meta/WRI en una carpeta de trabajo. Necesita `hyparquet` y `geotiff`, que el repositorio no instala. |
| 3. Completar | `node generador-planteles/aplicar-fuentes-abiertas.mjs <carpeta> <slug> …` | Añade a `osm.json` lo que falte, sin borrar nada, y escribe `referencia-aerea.json` con los árboles medidos. |
| 4. Croquis web | `node generador-planteles/croquis-desde-osm.mjs <slug>` | `mapa.js` e `index.html` a partir de la sección `croquis` de `correspondencia.json`. |
| 5. Revisar | `node generador-planteles/revisar-zonas.mjs <slug>` | `zonas-50.json` y la revisión: 50 zonas de la misma superficie, todas dentro del predio. Requiere `maqueta.json`. |
| 6. Detallar | `node campus-<slug>/detalle-50-zonas.mjs` | `detalle-50-zonas.json`. Después se repiten `construir-maqueta.mjs` y el paso 5. |

Los identificadores `overture/…` son huellas detectadas por computadora (Google Open Buildings o Microsoft ML Buildings) y pueden variar 1 o 2 m. Los tonos de azotea se anotan en `correspondencia.json`. El muestreo aéreo complementa los tonos de los planos.

### Detalle por piezas

[detalle-fino.js](detalle-fino.js) dibuja `detalle-50-zonas.json` y es el mismo archivo que usa el detalle de ESIME Zacatenco. [piezas-fachada.mjs](piezas-fachada.mjs) reúne las fachadas, cubiertas y equipos con que se escribe. Cada grupo declara su fuente y su clase: `observado`, `analogia` o `ilustrativo`. Un plantel sin ese archivo se dibuja como antes.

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

## Casco de Santo Tomás

ESCA, ENCB, ESM, ESEO, ESE y CICS toman su `osm.json` de Overture Maps, con `python3 generador-planteles/descargar_overture.py <slug>`. Su `correspondencia.json`, `huellas-plano.json`, `arquitectura.json` y `mapa.js` salen del script de cada escuela en [casco-santo-tomas](../casco-santo-tomas); no se editan a mano. Ahí mismo, `zonas.mjs` divide el predio en 50 partes de igual superficie. El estado de cada escuela está en [SANTO_TOMAS.md](../contexto-compartido/campus/SANTO_TOMAS.md).
