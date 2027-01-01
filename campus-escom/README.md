# ESCOM · IPN · maqueta editable

Esta carpeta contiene la maqueta que utiliza Salones IPN. Abre el [visor autónomo](Visor_ESCOM_autonomo.html) en tu navegador. Si quieres guardar las ediciones en esta carpeta, abre `Abrir_visor.cmd` en Windows o ejecuta `node server.mjs` y visita [el visor local](http://127.0.0.1:8782/Visor_ESCOM_autonomo.html).

## Cotejo de diciembre de 2026

El [registro de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md) relaciona las aulas y servicios con las siete láminas del IPN y distingue los dos pines que el SIC enlaza en Google Maps.

## Calles, autos y tráfico (29 de diciembre)

El visor ya dibuja la Av. Juan de Dios Bátiz y el Corredor Computacional, con autos genéricos sin marca y tráfico que se configura. [Fuentes y límites](FUENTES.md#calles-autos-y-tráfico-29-de-diciembre-de-2026).

En **Tráfico**, arriba del panel, se elige el nivel (apagado, bajo, medio o alto) y qué tan lleno está el estacionamiento, y se encienden o apagan motos, entradas y salidas del estacionamiento, semáforos y peatones. **Ver avenida** y **Ver calle interna** acercan la cámara. El movimiento es ilustrativo y sólo existe en el visor web; las calles y los autos estacionados sí van en el GLB y en el plano 2D.

En **Transporte** se ajusta cada cuánto pasan el trolebús y el Metro, y se elige una **ruta a pie al Metro** desde cualquier destino de ESCOM. El mapa llega a la estación por el andador del CIC. Ese tramo sólo está en el visor web.

| Archivo | Qué hace |
|---|---|
| `generar-calles.mjs` → `calles-escom.js` | Ejes de las calles y superficies vecinas, de OpenStreetMap. Lo ejecuta `build.mjs` |
| `trazo-calles.js` | Anchos, carriles y lugares de la avenida |
| `vialidades-escom.js` | Dibujo de calzadas, rayas, camellón y banquetas |
| [`../carros/`](../carros/README.md) | Los mil diseños de vehículos, su dibujo, en qué vehículo real se inspira cada uno y sus pruebas. Carpeta compartida con Salones UAM |
| `trafico-escom.js` | Simulación, sin three |
| `trafico-visor.js` | Dibujo del tráfico y controles |
| `cic-escom.js` | CIC, su estacionamiento y el andador techado. Sólo en el visor |
| `entorno-metro.js` | CIDETEC, gasolinera, agencias y calles hasta el Metro, y la línea de la ruta |
| `trenes-metro.js`, `transporte-visor.js` | Movimiento y dibujo de los trenes |
| `entorno-overture.json` | Huellas y calles vecinas, recorte de Overture Maps |
| `interiores-escom.js`, `generar-interiores.mjs` → `plantas-interiores.js` | Plantas por nivel: muros, puertas, mesas, escaleras y red interior. Lo ejecuta `build.mjs` |
| `subsuelo-escom.js` | Cotas y huecos bajo el terreno: sótano del Edificio 4, rampa, patio vehicular y cancha hundida |
| `por-dentro.js` | Visor: corte por nivel, entrar a un edificio y caminar entre dos lugares |
| `verificar-interiores.mjs` | Prueba que se llega a cada pasillo y nivel, que ningún pasillo cruza un muro y que las plantas están al día |
| `verificar-trafico.mjs` | Pruebas: choques, rojos, peatones y controles |

`node campus-escom/exportar-nodo.mjs medir` da el costo del tráfico por nivel.

## Explanada (29 de diciembre)

La plaza entre Gobierno y Laboratorios se rehízo con fotos de 2019 a 2026 y el satélite. [Qué se vio y qué es aproximado](FUENTES.md#explanada-29-de-diciembre-de-2026). El código está en [explanada-escom.js](explanada-escom.js) y usa un marco propio: `a` son metros a lo largo del frente de LAB, de poniente a oriente, y `d` metros desde ese frente hacia Gobierno.

## Revisión de 100 zonas (29 de diciembre)

[Atlas por zonas](../revision-100-zonas/esc/index.html), con lo que se vio en cada una y lo que falta confirmar. Se abre desde el repositorio, sin servidor.

## Detalle por 50 zonas (24 de diciembre)

[Qué cambió en cada zona, con qué evidencia y de qué fuente](REVISION_DETALLE_50_ZONAS_2026-12-24.md). El detalle está en `taller-zonas.js`, `detalle-edificios.js`, `detalle-exteriores.js` y `zonas-escom.js`.

En **Recorrido de 50 zonas** elige **Ver las 50 zonas** y pulsa un sector, o usa la lista y las flechas. El visor encuadra la zona y muestra su fuente. **Ver detalle** recupera el encuadre original de la revisión, a nivel del suelo o de la azotea. **Volver al sector** recupera el contorno y **Ver todo** vuelve al campus.

Los contornos aproximados se calculan por proximidad a los 50 centros documentados, dentro del predio. Cada sector puede incluir partes de varios edificios. `node build.mjs` regenera `sectores-escom.js`, comprueba que los 50 sectores cubren el predio e incluye el [control de zonas](../generador-planteles/control-zonas.js) en el visor autónomo. La capa SVG sólo aparece en el visor y queda fuera de los modelos, planos y rutas.

## Archivos compartidos con la app

| Archivo | Uso |
|---|---|
| `campus_editado.json` | Estado editable, geometría, niveles, posiciones y bandera `showCopyright` |
| `ESCOM_IPN.glb` | Maqueta 3D exportada (~25,2 MB, con interiores) con el detalle de las 50 zonas, reja guinda con las siglas IPN, puertas con vigilantes, trolebús, azoteas observadas, equipos/paneles solares de `LAB`, arbolado/setos, autos, personas y marca azul integrada en `Marca_copyright_modelo` |
| `ESCOM_IPN_sin_marca.glb` | Mismo campus (~25,1 MB) sin el grupo de copyright |
| `plano_2d.png` | Vista superior transparente con marca, 1220×1420 (incluye las capas observadas y vida del campus) |
| `plano_2d_sin_marca.png` | Mismo encuadre y resolución, sin marca |
| `georreferencia.json` | Tres esquinas lat/lon y metadatos de calibración |
| `rutas.json` | Red peatonal PB: 176 nodos, 233 tramos, 19 destinos |

Guardar cambios valida la red y guarda los seis assets y rutas. El HTML portátil incorpora datos base y dependencias; por HTTP carga el JSON guardado. Fuera del servidor, los botones descargan archivos en lugar de escribir la carpeta. `node build.mjs` reconstruye el HTML con el estado de rutas vigente; **no** exporta GLB/PNG. Para exportarlos sin navegador se usa `exportar-nodo.mjs`, explicado en la [guía para IAs](../README%20for%20IAS/README.md#exportar-y-ver-escom-sin-navegador).

## Herramientas

- Edificio: escogerlo o tocarlo, consultar su plano oficial, cambiar niveles/desplazamiento.
- Acomodar el campus: mover/girar bandera, rótulo, árboles y estacionamientos; dibujar estacionamientos nuevos; deshacer/rehacer.
- Red peatonal: ver nodos y aristas, añadir/mover/unir, dividir tramos, cambiar tipos y asignar destinos. Guardar rechaza aristas que corten cuerpos cerrados fuera de las franjas PB explícitas, destinos ausentes y redes desconectadas.
- Copyright con casilla persistente `showCopyright` y texto repetido azul `#006699`, tomado como aproximación digital de la identidad visual de ESCOM. Las variantes sin marca se regeneran siempre, aunque la casilla esté activada.

El terreno usa X/Z, altura Y, metros aproximados. Los puntos del JSON conservan la convención del editor: `x=px−895`, `z=py−390`. Plano: X=[−150,155], Z=[−185,170], 4 px/m. El norte lo determina la georreferencia. No cambiar los límites ni la resolución sin recalibrar.

## Cobertura y precisión

Edificios 1–5 y LAB: PB + P1 + P2 **documentados** por siete planos oficiales de 2022. Gobierno: PB/P1 con patio abierto y biblioteca integrada. Auditorio, cafetería y barra de café incluidos. Las alturas de entrepiso, fachadas, puentes, jardines, mobiliario y límite del predio son interpretaciones aproximadas. Los diez edificios se abren por dentro: salones, pasillos, escaleras, puentes y el paso de Laboratorios entre 3 y 4, confirmado por Gabriel. El orden de los salones sale de los planos; medidas, puertas y mobiliario son aproximados. El estacionamiento bajo el Edificio 4 se recorre con medidas aproximadas; el sótano del Edificio 5 y las instalaciones ocultas no se modelan. En el visor, «Por dentro» quita el techo por nivel, entra a un edificio o camina entre dos lugares. Los nombres de espacios de 2022 no garantizan su uso actual.

Ocho esquinas OSM/imagen Esri: RMS interno **0,816 m**, máximo en `georreferencia.json`. Es un ajuste entre referencias, no precisión absoluta independiente. Incertidumbre orientativa **5–12 m**, no medida en campo. [Fuentes, discrepancias y límites](FUENTES.md), [referencias visuales](referencias.html).

La red es un **borrador de circulación PB**, no una red de evacuación ni una certificación accesible. `accesible=false` hasta revisión de campo. Los accesos Principal y Gobierno se contrastaron con imagen/OSM y fotos; la apertura actual del acceso de cafetería está pendiente. Biblioteca, Gestión y Servicios de Salud comparten el acceso exterior de Gobierno, no una ruta interior en `rutas.json`. Los niveles altos sólo existen en la red interior del visor.

## Comprobación y regeneración

El [recorrido general de Zacatenco](../campus-zacatenco/RUTAS.md) enlaza con el destino `ACCESO_PRINCIPAL` de ESCOM en el sector 17. En los costados donde la banqueta y los andadores se acercan al lindero se abre la reja. En el lado de Gobierno y en la esquina de la cafetería, donde la banqueta corre sobre el lindero, la reja va remetida unos 3 m. Los vanos llevan puerta y vigilante ilustrativos: no acreditan horarios ni aperturas. `generar-accesos.mjs` los calcula junto con la [Línea 8 del Trolebús](../campus-zacatenco/TROLEBUS.md) y `build.mjs` los guarda en `accesos-escom.js`.

Si se actualiza el extracto peatonal de Zacatenco, ejecutar `node campus-escom/build.mjs` desde la raíz. El proceso recalcula [los recortes de la reja](recortes-reja.js) y reconstruye el visor autónomo. Si los recortes cambian, volver a exportar las dos variantes del GLB y del PNG con **Guardar cambios**, comprobarlas con `node verificar-campus-escom.mjs` y seguir la [regeneración del conjunto](../campus-zacatenco/FUENTES.md) y [su red](../campus-zacatenco/RUTAS.md).

El mapa completo de Zacatenco copia ESCOM de esta carpeta. Después de cualquier cambio aquí, ejecutar `node campus-zacatenco/actualizar-escom.mjs` ([cómo](../campus-zacatenco/FUENTES.md#escom-dentro-del-conjunto)).

`node ../verificar-campus-escom.mjs` verifica contrato, niveles, exportaciones, georreferencia, calibración, grafo y casos inválidos. `node generar-rutas.mjs` calcula la red inicial sin guardar; `--write` reemplaza `rutas.json`, por lo que sólo debe usarse para regenerar la base, no sobre ediciones del usuario. Las desviaciones alrededor de edificios se calculan en el generador; revisar recorridos reales antes de uso en navegación.

Salones IPN usa `escom` como identificador estable del plantel. Conserva los nombres e IDs al editar la maqueta. Las instalaciones móviles reciben los cambios al recompilar y reinstalar.

## Revisión peatonal del 21 octubre

[Decisiones, pasos PB, puertas, distancias y verificación](RUTAS.md). Se preservan los 19 IDs de destino y todos los X/Z. Acceso principal → Edificio 5: **182,69 m** frente a **353,56 m** del JSON previo (los 443 m observados en móvil no corresponden a ese par de nodos en el archivo respaldado). Puertas aproximadas junto al acceso de referencia; comprobación de campo pendiente. Los puentes P1/P2 permanecen visuales: no se simulan como conexiones PB.

El pasillo interior de Laboratorios conecta 3 y 4: **56,44 m** entre sus destinos, frente a 74,53 m por el exterior. Se conservan el destino LAB, los demás IDs y X/Z. Su existencia está confirmada por Gabriel; eje y ancho se representan de forma aproximada.

## Revisión visual del 29 de noviembre

Se detallaron nueve zonas fotográficas, entre ellas la plataforma de mástiles de Laboratorios, tres frentes de aulas, los puentes altos, la cancha verde, las mesas del sector sur, el exterior de Gobierno y Auditorio y el marco del acceso principal. La red PB y las huellas se mantienen. [Cambios, fuentes y límites por zona](FUENTES.md#segunda-revisión-visual--29-de-noviembre-de-2026).
