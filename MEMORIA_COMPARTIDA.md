# Memoria compartida de Salones UAM y Salones IPN

Esta memoria registra las decisiones de funcionalidad y diseño que las dos apps deben compartir. Salones IPN y Salones UAM conservan por separado sus planteles, identificadores de app, datos y entregas. Cada repositorio enlaza esta memoria para dar continuidad a las revisiones sin depender del historial de una conversación.

## Funcionalidades y comportamiento común

| Funcionalidad | Comportamiento que comparten |
| --- | --- |
| Pantalla principal | Una sola pantalla con el campus a pantalla completa. La tarjeta se titula «Campus &lt;institución&gt;» y contiene el mensaje de ubicación, Mapa/2D/3D, **Tema ▾**, **⚙ Ajustes** y **Mapa ▾**. En Mapa y 2D, los botones flotantes son **Ruta**, **Reconocer edificio** si la sede tiene galería, la sigla de la institución para centrar la sede y **Ubicarme**. En 3D quedan **Ruta** e **Inclinar** o **Desde arriba**. El mensaje de ubicación nombra la sede activa. |
| Ubicación y selección de sede | El usuario elige plantel y vista. El GPS requiere permiso y la vista puede abrirse en el centro del plantel. Navegar por una sede no cambia por sí solo el plantel guardado. |
| Mapa, 2D y 3D | Los planos y los modelos de una sede se exportan de la maqueta canónica. El mapa georreferenciado, el plano y la vista 3D conservan el mismo encuadre de referencia. |
| Tema y noche | Los controles permiten cambiar entre modos diurno y nocturno. Cada institución tiene su identidad. Al trasladar efectos entre web y móvil se documenta cuál visor los implementa. |
| Rutas | El buscador usa destinos e identificadores del grafo de la sede activa. La red publicada distingue el acceso al edificio del trayecto interior aproximado. Se documentan por plantel el alcance y los recorridos por verificar. |
| Reconocimiento | La cámara compara galerías por sede y puede rechazar una predicción con poca confianza. Sólo ofrece recorrer un destino cuando existe en la red canónica. Los modelos y galerías mantienen su procedencia y las evaluaciones indican su población y sus límites. |
| Edición y fuentes | Por plantel se conservan el inventario de fuentes, la georreferencia, los identificadores y las versiones de los GLB y PNG. Revisar primero [el método de construcción](contexto-compartido/campus/METODO_CONSTRUCCION.md). |

## Datos y distribución por app

| App | Alcance de la separación |
| --- | --- |
| Salones UAM | Cinco unidades UAM. Rutas de Azcapotzalco y modelo, datos y galerías que utiliza la app UAM. Se mantiene la identidad de producción `ovh.gabrielhuav.salones`. |
| Salones IPN | 32 escuelas y un plano general de Zacatenco en Android y en la web. Los 33 mapas tienen sectores en 3D. Zacatenco ofrece rutas exteriores y ESCOM conserva la red de planta baja y la cámara de desarrollo. Identificador propio `ovh.gabrielhuav.salonesipn`. |

Cada app compila sus recursos locales. Compartir la memoria y la lógica de navegación no introduce una dependencia en tiempo de ejecución entre los repositorios.

## Diferencias vigentes entre las apps

La revisión del 16 de diciembre de 2026 comparó Salones UAM 0.6.0 (11), en la rama `chore/separar-salones-ipn` (`7f2970a`), con Salones IPN 0.1.0 (1). Las dos apps Android comparten pantalla, controles, rutas, vista 3D y flujo de reconocimiento. Las diferencias siguientes son intencionales mientras no se registre otra decisión.

| Punto | Salones UAM | Salones IPN | Decisión |
| --- | --- | --- | --- |
| Título y centrado | «Campus UAM» y botón «UAM». | «Campus IPN» y botón «IPN» desde esta revisión, en KMP y Flutter. Antes decía «ESCOM · IPN» y «Campus» en KMP, y «Campus ESCOM» y «ESCOM» en Flutter. | Formato común. |
| Fondos de mapa | Nueve fondos, cinco de Esri, incluido el satélite. | Cuatro fondos de OpenStreetMap: OSM, OSM Humanitario, CyclOSM y OpenTopoMap. | IPN los conserva en su distribución de Google Play. UAM decide en su repositorio. |
| Crédito y caché de teselas | Crédito como texto, sin caché HTTP. | Crédito enlazado a la licencia del fondo y caché HTTP de 32 MB. En la vista Mapa, los botones suben 20 dp para no tapar el crédito. | Pendiente de proponer en un PR de Salones UAM. |
| Privacidad | La app no enlaza su política publicada. | **⚙ Ajustes** enlaza la política de privacidad. | Pendiente de proponer en un PR de Salones UAM. |
| Cámara | Incluida en la versión de producción. | Sólo en la variante de depuración. La versión de Google Play no pide permiso de cámara. | IPN la mantiene así hasta validar el reconocimiento de ESCOM en campo. |
| Galerías | La opción predeterminada se llama «Actual (0.5.0)» y las notas citan la prueba de Azcapotzalco. | La opción predeterminada se llama «Actual» y las notas resumen la evaluación de ESCOM. | Cada sede describe su propia evaluación. |
| Identidad | Cinco unidades con su color, UAMito e ícono predeterminado de Android. | ESCOM `#006699`, burro blanco del IPN e ícono propio. Los otros siete planteles usan el guinda `#741D3C` del selector web mientras no se documente el color de cada escuela. | Particular de cada app. |
| Sedes sin red peatonal | Cuajimalpa, Iztapalapa, Lerma y Xochimilco tienen Mapa, 2D y 3D sin rutas; sus maquetas se modelaron a mano en su editor. | Los siete planteles distintos de ESCOM tienen Mapa, 2D y 3D sin rutas. Sus maquetas salen de huellas de OSM con [generador-planteles](generador-planteles/README.md) y conservan los IDs del croquis web. | Mismo comportamiento en la app: sin red no hay botón **Ruta**. El generador desde OSM puede servir a UAM para un borrador, sin sustituir su método de modelado. |

### Mapas generados desde OpenStreetMap (16 de diciembre de 2026)

Salones IPN genera los mapas móviles de siete planteles a partir de huellas de OSM. El generador conserva el contrato de ESCOM: tres esquinas en `georreferencia.json`, PNG con y sin marca y GLB con y sin el grupo `Marca_copyright_modelo`. Sólo asigna un ID del croquis con evidencia (nombre de OSM coherente, forma inconfundible o etiqueta explícita); las demás huellas se dibujan sin nombre del plantel. La precisión es la del trazado de OSM, sin contraste de campo. Ver la ficha `MAPA_MOVIL.md` de cada plantel. La implementación Flutter de Salones IPN todavía sólo empaqueta ESCOM.

## Cómo actualizar esta memoria

1. Si un cambio modifica el comportamiento común, registrar la decisión aquí e indicar en los PR de ambas apps qué se trasladó, qué dato es particular de una sede y qué pruebas se ejecutaron.
2. Si el cambio sólo afecta un plantel, registrar fuentes, geometría, rutas y pendientes de campo en la carpeta del plantel.
3. En cada entrega, comprobar instalación, selección de sede, mapa y rutas disponibles. En cambios de cámara, comprobar permiso, ausencia de coincidencia y apertura de destinos válidos. Al cambiar recursos, verificar sus huellas, sus IDs y el archivo que se empacó. Si se mueven galerías auditadas, mover también su regla de `.gitattributes` y comprobar que Git guarda los mismos bytes.

## Arranque de la separación

La base de código y cartografía corresponde al commit `be57da299208cd365de152937f0089ee619a7092` de [Salones UAM](https://github.com/gabrielhuav/navegacion-uam-equipo-00), que integró el PR #23. La separación conserva esa procedencia y usa [un plan de traslado con dos entregas](docs/SEPARACION_SALONES_UAM_IPN.md).

## ESCOM · capa de vista y mapas en GitHub Pages · 16 de diciembre de 2026

Rama `feature/escom-realismo`, desde `main`. Se trasladó a ESCOM la «capa de vista» de Salones UAM (rama `feature/azc-realismo`, `campus/`): `efectos.js`, `efectos-solar.js`, add-ons de three r160, `lotes-vista.js`, `acabado-vista.js`, `vida-vista.js`, `fachadas-vista.js` y `gente-vista.js`, con texturas CC0 de ambientCG. Todo cuelga de `scene` o se inyecta por sombreador; nada entra a `world`. Autos y personas tienen casilla en «Capas». Ajuste propio de ESCOM: exposición/ambiente de día .8/.72 (AZC .8/.62) y sol calculado en 19.5047, −99.1467.

- **Evidencia.** Una exportación completa («Guardar cambios») con el código nuevo, hecha en el mismo equipo, es idéntica byte a byte a la exportación del código anterior en los seis archivos: los dos GLB, los dos PNG, `campus_editado.json` y `rutas.json`. La app móvil no cambia. `verificar-campus-escom.mjs` pasa.
- **Publicación.** `sitio-web/` arma `docs/mapas/` (Pages ya publica `main:/docs`; no se cambió su configuración ni `docs/privacidad.html`). ESCOM se publica con el aviso fijo (`copyrightLocked()` en `app.js`, como en UAM) y los siete croquis SVG con un aviso fijo en guinda IPN, decisión de Gabriel del 16 dic 2026. `docs/index.html` es la portada mínima que aprobó.
- **Pendientes.** Fases 2–4 del método de UAM sin hacer en ESCOM: `referencia-aerea.js` sólo es un esqueleto sin datos (azoteas y copas no se muestrearon de Esri), no hubo revisión por franjas ni lista de diferencias de huellas. El arbolado sale del verde del modelo, no de la imagen. No se probaron el editor de rutas ni la selección por clic con la capa activa. En la vista previa local ESCOM pide por `http:` tres JSON que no se publican (404 sólo en local).

## ESCOM · referencia aérea, franjas y huellas · 17 de diciembre de 2026

Fases 2 a 4 hechas en `feature/escom-referencia-aerea`. `muestreo-aereo.html` adaptado a ESCOM (+x ≈ este, +z ≈ sur) generó `referencia-aerea.js` desde Esri World Imagery z19: tono de azotea de 9 edificios (CAFE queda con el tono por defecto, bajo una copa) y 437 puntos de copa. La revisión por franjas la hice a mano, sin subagentes, y quedó en `referencia-zona-1/2/3.js`: 3 hileras, 2 árboles, 2 claros y 1 seto. La lista de huellas no pide mover nada; detalle y pendientes en `campus-escom/REVISION_AEREA_2026-12-17.md`. **Evidencia:** exportación completa idéntica byte a byte a la referencia del código anterior (dos GLB, dos PNG, JSON y rutas); visor autónomo sin errores de consola.

## Cambio de plantel en la web y la app · 17 de diciembre de 2026

Petición de Gabriel: poder cambiar de unidad desde cualquier unidad, en la web y en la app. Web: selector «Cambiar de plantel» en ESCOM y en los siete croquis, enlace «Ver en 3D» y las maquetas 3D de los siete planteles publicadas en `mapas/modelos/` con la marca fija y sin exportación. App: se integró la rama `mapas-planteles-ipn` (ocho planteles en «Tema ▾», con el aviso «¿Ir a…?» del formato de Salones UAM). Para Salones UAM sería el mismo comportamiento: un selector de unidad en cada visor web publicado.

## Revisión por zonas de todas las unidades · ESCOM · 17 de diciembre de 2026

Rama `revision-zonas-2026-12-17`, desde `main` `28d49b6`. Encargo de Gabriel: revisión por zonas con capturas antes y después; IPN primero. ESCOM: el arbolado poniente se veía ralo porque 167 de los 437 puntos de copa observados en Esri caían sobre el suelo sin pavimentar del predio y se descartaban. Ahora el arbolado (sólo vista) también se planta ahí: 104 → 369 árboles. Exportación completa idéntica byte a byte a la referencia del código anterior; comprobadores en verde; visor autónomo sin errores. Detalle en `campus-escom/REVISION_AEREA_2026-12-17.md`. Herramienta de capturas: un gancho servido sólo en local (no se versiona), como el parche `?camara=` de Salones UAM.

ESCOM, segundo lote (observaciones de Gabriel): las bancas tienen apoyos (antes flotaban), se añadió `Barda_perimetral` sobre el contorno del predio con vanos en los accesos, la explanada ya llena el hueco entre edificios (agrandarla implicaría moverlos: decisión de Gabriel) y lo que «flota» sobre los techos es la marca copyright, que se conserva. GLB y plano cambian sólo por esas altas; detalle en `campus-escom/REVISION_AEREA_2026-12-17.md`.

## Referencia aérea de los siete planteles · 23 de diciembre de 2026

Continúa el PR #4 (sesión en la nube, sin acceso a Esri ni a OSM). `generador-planteles/muestreo-aereo.js` deriva de Esri World Imagery z19 el arbolado, el pasto, el pavimento y el tono de azotea. Desfase OSM–imagen corregido por contraste de aristas: de 0.5 m (Azcapotzalco, Culhuacán) a 5.4 m (UPIBI). Las huellas y la georreferencia no se movieron.

- **Arbolado observado:** Azcapotzalco 310, Culhuacán 528, Ticomán 333, Zacatenco 773, UPIBI 446, UPIICSA 491 (más 182 de OSM) y UPIITA 86. Sustituye a los árboles ilustrativos. Los troncos se apartan de construcciones, caminos y cajones.
- **Entra al GLB y al plano 2D,** así que la app también lo muestra. Copas en mallas indexadas para contener el peso (GLB de 2.3 a 7.7 MB).
- **Es una estimación:** la sombra densa puede ocultar árboles, y pasto seco y tierra se confunden. Sin visita de campo.
- **Visto en la imagen y pendiente:** construcciones que OSM no traza (sur de los Laboratorios Pesados de Zacatenco, norte de Azcapotzalco, centro de Culhuacán), los aviones de ESIME Ticomán y las canchas de UPIBI.

## Rotación de pantalla en el visor 3D (Android) · 23 de diciembre de 2026

En pruebas físicas en Xiaomi `24049RN28L` (Android 16) con `Salones IPN Prueba 0.2.0-prueba` (`4ec46cc`), al girar la pantalla en vista 3D pasados más de 1.5 s sin tocarla, `TextureView` estiraba el último cuadro renderizado al nuevo tamaño porque `onSizeChanged` en `Campus3D.android.kt` no llamaba a `visor[0]?.avisarCambio()` y el bucle `Choreographer` omitía `render()` aunque `ModelViewer` ya había actualizado viewport, cámara y `SwapChain`. Se corrigió llamando a `visor[0]?.avisarCambio()` dentro de `onSizeChanged` y se verificó en el mismo dispositivo (vertical ↔ horizontal sin distorsión). **Alcance en Salones UAM:** pendiente de aplicar el mismo ajuste de una línea en su `Campus3D.android.kt` si comparte el mismo bucle `dibujarHasta` con Filament.

## Revisión por 50 zonas de las ocho escuelas · 23 de diciembre de 2026

Petición de Gabriel: dividir cada una de las ocho escuelas en **50 zonas** (`400 zonas` en total), mejorar detalles con base en **Esri World Imagery z19** (sin guardar teselas ni capturas en el repositorio) y publicar en GitHub Pages (`main:/docs`). Resumen en [generador-planteles/REVISION_50_ZONAS_2026-12-23.md](generador-planteles/REVISION_50_ZONAS_2026-12-23.md) y registros `campus-<slug>/REVISION_50_ZONAS_2026-12-23.md`.

- **ESCOM (`campus-escom/`):** sólo capa de vista (`fachadas-vista.js` con nuevo tipo `panel` y equipos observados en `LAB`, `1`–`5`, `GOB` y `AUD`, más ajustes en `referencia-zona-1/2/3.js`). GLB, PNG, `campus_editado.json`, `georreferencia.json` y `rutas.json` idénticos.
- **Siete planteles generados:** nuevos `detalles-zonas.json` y recuperación de 20 tonos `sinTono` en `referencia-aerea.json`. Destacan **6 aviones** en ESIME Ticomán (`Aviones_exhibicion`), **7 canchas deportivas** y campo noreste en UPIBI, nave **Pesados II** con rótulo + 6 módulos norte + paneles solares en `edificio-1` + 4 pasos centrales en ESIME Zacatenco, 8 cubiertas blancas en ESIME Culhuacán, nave norte/cubierta oriente en ESIME Azcapotzalco y paneles solares en `eg`/`a2` en UPIITA. `escena.js` y `construir-maqueta.mjs` incorporan estos detalles; `acabado-planteles.js` y `generador.js` aplican el mapa cenital de azoteas en la vista web manteniendo los PNG planos sin inyección.
- **Publicación y alcance en Salones UAM:** `docs/mapas/` actualizado (Pages publica `main:/docs`; `docs/privacidad.html` sin cambios). Los datos son específicos del IPN; el tipo `panel` en `fachadas-vista.js` y el mapa de azoteas en `generador.js` son reutilizables en Salones UAM si se requiere.

## Unificación de ESCOM entre la app Android y GitHub Pages · 23 de diciembre de 2026

Petición de Gabriel: que los ocho planteles coincidan entre la app Android y GitHub Pages. Los siete planteles generados ya compartían el mismo contenido en sus GLB, PNG y visores web; en **ESCOM** faltaba trasladar los detalles de la capa de vista a las exportaciones móviles.

- **Horneado glTF 2.0 estándar (`campus-escom/app.js`, `architecture.js`, `vida-vista.js`):** al exportar `ESCOM_IPN.glb` / `ESCOM_IPN_sin_marca.glb` se aplican los tonos de azotea observados (`AZOTEAS`, misma regla de luminosidad que `acabado-vista.js`) y se hornean los `InstancedMesh` de `fachadas-vista.js` (remates, albardillas, equipos, domos, cubo de `GOB` y **6 filas de paneles solares** en `LAB`), `vida-vista.js` (arbolado y setos observados con `referencia-aerea.js` y `referencia-zona-1/2/3.js`, copas indexadas de icosaedro nivel 0, más autos estacionados) y `gente-vista.js` (personas) dentro del grupo `Detalles_observados_ESCOM`, como mallas indexadas con colores por vértice (sin `EXT_mesh_gpu_instancing`, para que Filament los pinte correctamente). En `plano_2d.png` / `plano_2d_sin_marca.png` (`1220×1420`) se dibujan esas mismas capas manteniendo la luz plana y la transparencia.
- **Correcciones detectadas en la validación visual:** se reubicaron dentro del polígono `data.site` dos setos poniente y un extremo de hilera (`referencia-zona-1.js`) y un árbol sureste (`referencia-zona-3.js`) que quedaban fuera de la barda perimetral; además se ajustaron las coordenadas de `OBSERVADO` en `fachadas-vista.js` (`LAB` 6 paneles solares al oriente de los lucernarios, `1` y `GOB`) para que ninguna pieza se omita silenciosamente.
- **Evidencia:** `ESCOM_IPN.glb` **4.02 MB** (`4 015 308` bytes; sin marca `3.90 MB`), BBox global exacto `[-150, 155] × [-185, 170]`, `extensionsUsed: ['KHR_materials_unlit']`. Todos los verificadores y los 41 assets en APK/AAB comprobados byte a byte.
- **Alcance en Salones UAM:** la unificación aplica a ESCOM en Salones IPN. En Salones UAM, la capa de vista de Azcapotzalco sigue siendo sólo web salvo que en su repositorio decidan adoptar el mismo horneado de `InstancedMesh` y tonos `AZOTEAS`.

## UPIBI · detalle por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: que los planteles del IPN tengan el detalle de los de la UAM, revisados por 50 zonas. En UPIBI faltaba arquitectura por edificio. Registro completo en [campus-upibi/REVISION_50_ZONAS_DETALLE_2026-12-24.md](campus-upibi/REVISION_50_ZONAS_DETALLE_2026-12-24.md).

- **Cómo:** `campus-upibi/detalle.mjs` añade `entorno.piezas` a la maqueta y `piezasDeDetalle()` de `escena.js` las dibuja. El mecanismo es genérico: otro plantel puede tener su propio `detalle.mjs`. Los otros seis planteles generados conservan `maqueta.json` y plano idénticos.
- **Qué cambió:** fachadas y azoteas de los seis edificios y del CIIEMAD, patios interiores, andadores techados, patio de mesas, 140 cajones, canchas y pista en su sitio, construcciones menores, muros interiores y arbolado corregido. Huellas, IDs, límites del plano y georreferencia no cambian.
- **Regla nueva:** ninguna copa sobre canchas o construcciones y ninguna pieza sin apoyo; lo comprueba `campus-upibi/verificar-detalle.mjs`.
- **Pendiente de Gabriel:** asignar los IDs del croquis a las huellas, corregir el octágono del Edificio 2 en el croquis y mover tres anexos corridos.
- **Visto de paso:** `rayas()` de `escena.js` orienta las caras hacia abajo y las líneas de cancha se ven oscuras en los demás planteles. No se tocó.

## Detalle propio por plantel en el generador · 24 de diciembre de 2026

Petición de Gabriel: que cada plantel del IPN tenga el nivel de detalle de los modelos de la UAM, revisado en 50 zonas. UPIICSA estrena un mecanismo opcional del generador: `campus-<slug>/detalle-propio.mjs` deja primitivas en `entorno.detallePropio` y `escena.js` las dibuja. Sin ese archivo, las maquetas salen idénticas (comprobado en los otros seis planteles). Registro en [campus-upiicsa/REVISION_50_ZONAS_2026-12-24.md](campus-upiicsa/REVISION_50_ZONAS_2026-12-24.md).

- **App y web:** el detalle entra al GLB y al PNG, así que la app Android también lo muestra. GLB de UPIICSA: de 7.7 a 10.0 MB. Falta probarlo en teléfono.
- **Google Maps no se usa como fuente** de las maquetas; sus condiciones no lo permiten. Sí Esri, OSM, planos del IPN y fotos con licencia libre.
- **Alcance en Salones UAM:** sin cambios; aquel repositorio modela cada campus con su propio código.

## Detalle por 50 zonas de UPIITA · 24 de diciembre de 2026

- UPIITA estrena `campus-upiita/detalle-50-zonas.mjs`: fachada propia por edificio, pasillos, escaleras, azoteas, patios, accesos y estacionamiento. El registro por zona, con lo observado y lo ilustrativo, está en [DETALLE_50_ZONAS.md](campus-upiita/DETALLE_50_ZONAS.md).
- El generador sólo llama a ese archivo si existe, así que los demás planteles salen igual.
- **Alcance en Salones UAM:** ninguno. La app de Android del IPN toma la maqueta nueva desde los archivos del repositorio.

## Detalle por piezas en ESIME Zacatenco · 24 de diciembre de 2026

Petición de Gabriel: que los planteles del IPN tengan el detalle de los de la UAM. ESIME Zacatenco estrena `generador-planteles/detalle-fino.js`, que dibuja piezas parametrizadas desde `campus-esime-zacatenco/detalle-50-zonas.json`. Los demás planteles generados no cambian. Registro, fuentes y pendientes en [DETALLE_50_ZONAS_2026-12-24.md](campus-esime-zacatenco/DETALLE_50_ZONAS_2026-12-24.md). La georreferencia, el encuadre y los identificadores se conservan; se agregan `pesados-1` y `udi`. **Alcance en Salones UAM:** ninguno; el formato es reutilizable si se quiere detallar una maqueta generada desde OSM.

## ESIME Azcapotzalco al detalle de las unidades UAM · 24 de diciembre de 2026

Petición de Gabriel: que cada campus del IPN tenga el detalle de los de la UAM, con mejoras muy visibles y revisión en 50 zonas. Rama `detalle/esime-azcapotzalco`. Registro por zona en [campus-esime-azcapotzalco/REVISION_50_ZONAS_2026-12-24.md](campus-esime-azcapotzalco/REVISION_50_ZONAS_2026-12-24.md).

- **Qué cambió.** Volúmenes, cubiertas y fachadas propias en los edificios 1 a 6, 8 y 10; once construcciones que OSM no traza; reja, accesos, andadores, patios y cancha cubierta. El GLB pasa de 49,028 a 117,821 triángulos (Lerma tiene 117,843). IDs, huellas, georreferencia y encuadre sin cambios.
- **Regla de fuentes.** Google Maps y Street View sólo se consultaron a la vista. Las posiciones salen de OSM, de los datos ya derivados de Esri y de relaciones entre huellas.
- **Código común.** `construir-maqueta.mjs` y `escena.js` aceptan un detalle por plantel opcional; el visor muestra un aviso fijo de copyright en todos.
- **Alcance en Salones UAM.** Los datos son de este plantel. La comprobación de piezas flotantes de `verificar-detalle.mjs` puede servir en Salones UAM si allí se decide usarla.

## Detalle de ESCOM por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel (23 dic): igualar el detalle de los campus del IPN con el de la UAM, 50 zonas por campus. Rama `detalle/escom`. [Registro por zona](campus-escom/REVISION_DETALLE_50_ZONAS_2026-12-24.md).

- **Decisión:** las 50 zonas son lugares del plantel, no celdas; el detalle entra en `world`, así que viaja en el GLB y en el plano 2D (Android incluido), y cada grupo `Zona50_NN_…` lleva evidencia y fuente. Huellas, IDs, rutas, georreferencia y límites del PNG sin cambios.
- **Corrección:** troncos y copas fuera de las tres canchas y de los edificios (visor, GLB y plano).
- **Evidencia:** GLB de 4,0 a 14,3 MB y de unos 128 000 a unos 310 000 triángulos con la capa horneada; mallas de `world` de 4 700 a 2 300. Verificadores de ESCOM y del sitio en verde. **Sin probar en un teléfono:** revisar tiempo de carga y memoria antes de publicar en tiendas.
- **Supuestos y pendientes:** en el registro (puentes 1 y 2, andador norte, estacionamiento oriente, color de azoteas).
- **Alcance en Salones UAM:** `taller-zonas.js` y la regla de árboles fuera de canchas son reutilizables; no se tocó su repositorio.

## UPIIH · mapa 3D nuevo en 50 zonas · 24 de diciembre de 2026

Rama `detalle/upiih`. Petición de Gabriel: agregar las escuelas del IPN que faltan, con 50 zonas por campus. UPIIH tiene carpeta, visor y comprobador propios (`verificar-campus-upiih.mjs`) y no pasa por `generador-planteles/`, porque Esri y OSM no estaban disponibles.

- **Base:** croquis y fotos del Programa Interno de Protección Civil del CECyT 16, ajustados a los centros de ocho edificios en OSM. Error interno de 2.58 m. Google Maps no se usó.
- **Certeza a la vista:** cada elemento lleva fuente, evidencia y una letra (A documentado, B parcial, C aproximado, D ilustrativo). Lo C se dibuja con contorno ámbar punteado. Es reutilizable en Salones UAM para sedes sin levantamiento.
- **Sitio:** `sitio-web/` acepta planteles de tipo `visor`, con su propio visor 3D autónomo.
- **Pendiente:** contraste con Esri y OSM, lindero del predio, desniveles, Cafetería UPIIH, selector de ESCOM e integración en la app. Ver `campus-upiih/FUENTES.md`.

## UPIIP Palenque · mapa nuevo por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: mapas de las escuelas que faltan, al detalle de la UAM y por 50 zonas. `campus-upiip/` tiene escena y visor propios porque OSM no traza el campus: el trazo se midió sobre Esri World Imagery (sin guardar imágenes) y cada pieza declara si es medida, aproximada o ilustrativa. `sitio-web/` admite el tipo `visor` para planteles con visor autónomo propio. Pendiente: nombres oficiales de los edificios, límite del predio y alta en la app. Ver [FUENTES.md](campus-upiip/FUENTES.md).

## CICS Milpa Alta · plantel nuevo con traza aproximada · 24 de diciembre de 2026

- **Alcance.** Maqueta 3D, plano 2D y croquis en [campus-cics-milpa-alta](campus-cics-milpa-alta/README.md), revisados por 50 zonas. La app Android todavía no lo incluye.
- **Sin OSM ni Esri.** Esos dominios estaban bloqueados. Los nombres y el equipamiento salen de memorias y páginas oficiales. Posición, medidas y rumbo son aproximados, y así se marca en los datos, el documento y el visor.
- **Generador.** `planteles.json` admite `propio` y `escena.js` dibuja `fachada`, `base` y `arquitectura` con `detalle-arquitectonico.js`. Los otros planteles no cambian.
- **Hallazgo por revisar.** Las rayas de canchas y cajones de los otros siete planteles se dibujan de espaldas y se ven oscuras. `escena.js` ya acepta `haciaArriba`; falta activarlo y volver a exportarlos.

## ESIA Tecamachalco: plantel nuevo por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: hacer las escuelas del IPN que faltan con el detalle de los mapas de la UAM y revisarlas por 50 zonas. Rama `esia-tecamachalco-50-zonas`, desde `main` `fcbbbf8`. Registro en [campus-esia-tecamachalco/REVISION_50_ZONAS_2026-12-24.md](campus-esia-tecamachalco/REVISION_50_ZONAS_2026-12-24.md) y fuentes en [campus-esia-tecamachalco/FUENTES.md](campus-esia-tecamachalco/FUENTES.md).

- **Noveno plantel del IPN:** croquis web, plano 2D, GLB, visor 3D y sede en la app con Mapa, 2D y 3D, sin rutas. 19 construcciones, 16 con nombre, y 45 piezas de explanada, jardines, canchas y estacionamientos.
- **Generador:** `arquitectura.json` es un archivo opcional por plantel. Describe edificios con forma propia y piezas del conjunto, cada una con su certeza y su fuente; `arquitectura.js` las construye. Los otros siete planteles no lo tienen y su maqueta no cambia.
- **Datos sin Overpass ni Esri:** `descargar_overture.py` lee OSM desde Overture Maps, y la altura del arbolado sale del mapa de dosel de Meta y WRI.
- **Alcance en Salones UAM:** el formato de `arquitectura.json` y las dos fuentes abiertas sirven para sus planteles. Los datos son específicos del IPN.

## UPIIZ Zacatecas · plantel nuevo por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: mapas de las escuelas del IPN que faltaban, con el detalle de los de la UAM y revisión por 50 zonas.

- **Datos (`campus-upiiz/`):** geometría de OpenStreetMap y huellas de Google Open Buildings y Microsoft, leídas de Overture Maps 2026-12-16.0. Fuente y licencia de cada huella en [FUENTES.md](campus-upiiz/FUENTES.md).
- **Revisión:** las 50 zonas se compararon con dos fechas de Sentinel-2 a 10 m por píxel. Falta contrastarlas con imagen aérea de alta resolución y con el croquis oficial.
- **Generador:** se tomaron sin cambios los archivos de la rama de ESIA Tecamachalco (PR 16) que admiten huellas de Overture y `arquitectura.json`. `documentar.mjs` acepta además `documento` en `correspondencia.json`, para textos propios del plantel; sin esa clave escribe lo mismo que antes.
- **Verificador:** un plantel puede tener cero árboles cuando su referencia declara la lista de copas vacía.
- **Alcance en Salones UAM:** ninguno. La app Android de Salones IPN todavía no incluye este plantel.

## Escuelas de Zacatenco · 24 de diciembre de 2026

Petición de Gabriel: sumar las demás escuelas de la Unidad Adolfo López Mateos con 50 zonas cada una. Rama `detalle/zacatenco-escuelas`.

- **Mapas nuevos:** ENCB Zacatenco, ESIA Zacatenco, ESIQIE, ESFM, ESIT y UPIEM, con maqueta, GLB, PNG, croquis web, revisión por 50 zonas y detalle por piezas. Fuentes: OpenStreetMap (respaldos de Politécnico Open World y Overture Maps), planos y fotos oficiales del IPN, y altura de dosel de Meta/WRI.
- **Analogías:** los edificios 6 a 9 y el resto del Z siguen a los 1 a 5 y Z de ESIME, de la misma planta. Falta confirmar sus niveles en campo.
- **Límite por decidir:** el polígono de trabajo de ESIME Zacatenco cruza la mitad sur del edificio de la ESIT (unos 3 970 m²). ESIME no dibuja ese edificio, así que no está repetido.
- **Alcance:** no entran todavía a la app ni a la portada del sitio. Al fusionar sí aparecerían en `mapas/modelos/`. Los siete planteles anteriores no cambian. No aplica a Salones UAM.

## Escuelas de la zona de Ticomán · 24 de diciembre de 2026

Petición de Gabriel: hacer las escuelas del IPN que faltan y revisar cada una en 50 zonas con el detalle de Salones UAM. Se agregan **ESIA Ticomán, EST, ENMyH y ENBA** al croquis web y al visor de maquetas.

- **Fuentes:** Overture Maps `2026-12-16.0` (OSM y Microsoft), Google Open Buildings v3 para contrastar y el croquis oficial de cada escuela. No se guarda ninguna imagen.
- **Zonas:** 50 de igual área por predio, todas adentro, con tabla de fuente, contraste, cambio y pendiente en `REVISION_50_ZONAS_2026-12-24.md`.
- **Pendiente:** el muestreo aéreo del arbolado y las azoteas, y el alta de las cuatro escuelas en el enum `Unidad` de la app. Salones UAM no cambia.

## UPIIG Guanajuato: plantel nuevo por 50 zonas · 24 de diciembre de 2026

Petición de Gabriel: hacer las escuelas del IPN que faltan con el detalle de los mapas de la UAM, en 50 zonas. Rama `detalle/upiig`, desde `main` `fcbbbf8`. Fuentes y límites en [campus-upiig/FUENTES.md](campus-upiig/FUENTES.md).

- **Plantel nuevo:** croquis web, plano 2D, GLB, visor 3D y sede en la app con Mapa, 2D y 3D, sin rutas. 34 construcciones; tres edificios con nombre (Biblioteca, Cafetería y Polifuncional) y el resto sin identificar, con una pista de su uso.
- **50 zonas dentro del predio:** `zonas.mjs` reparte el contorno, no su recuadro, en 50 zonas de igual superficie y anota qué hay en cada una y con qué fuente. Sirve para cualquier plantel generado.
- **Alturas abiertas:** Google Open Buildings 2.5D Temporal da alturas y volúmenes que faltan en las huellas; aquí apareció la biblioteca triangular.
- **Generador:** usa `arquitectura.js` y `descargar_overture.py` del PR 16 sin cambios. `exportar-nodo.mjs` exporta sin navegador.
- **Alcance en Salones UAM:** `zonas.mjs` y la capa de alturas sirven para sus planteles generados.

## Publicación de todas las escuelas superiores del IPN · 24 de diciembre de 2026

- **Integrado:** escuelas de Zacatenco, Ticomán y Santo Tomás, UPIIG y los ajustes de ESCOM (puentes 1 y 2), Culhuacán, Ticomán, Zacatenco (UDI y límite con ESIT) y UPIBI (tres anexos).
- **`fachada` en `correspondencia.json`:** si es texto (`paneles`, `modulo`) la dibuja `edificioDetallado` (CICS Milpa Alta); si es objeto, `cuerpoConFachada` (Santo Tomás).
- **`opciones`:** `banquetaExterior` y `pretilDentro` quedan activas también en los cuatro ESIME, UPIBI, UPIICSA y UPIITA, con GLB y planos exportados de nuevo.
- **App Android:** incluye ESCOM, ESIA Tecamachalco, los cuatro ESIME, UPIBI, UPIICSA, UPIITA y UPIIG. Las demás escuelas sólo están en la web.
- **Alcance en Salones UAM:** ninguno.

## Integración de los 32 planteles del IPN en la app Android · 24 de diciembre de 2026

Petición de Gabriel: incorporar en la app móvil los 22 planteles que faltaban tras la publicación de las 32 escuelas superiores del IPN en GitHub Pages (`351de39`).

- **App Android (`app-kmp`):** `Unidad` (`Tema.kt`), `copiarCampus` (`androidApp/build.gradle.kts`), `SedesTest.kt` y `.github/workflows/ci.yml` incluyen ahora los **32 planteles** (sólo ESCOM mantiene rutas y reconocimiento).
- **Optimización de tamaño para Google Play:** se dejó de empaquetar `modelo_sin_marca.glb` en `app-kmp` (**−188 MB** sin comprimir) porque `Campus3D.android.kt` abre únicamente `modelo.glb` y oculta `Copyright_integrado_*` con `setLayerMask` en modo desarrollador. Los **129 assets** resultantes (`modelo.glb`, `plano_2d.png`, `plano_2d_sin_marca.png`, `georreferencia.json` × 32 + `escom/rutas.json`) mantienen intactas todas las funciones.
- **Alcance en Salones UAM:** la misma eliminación de `modelo_sin_marca.glb` del empaquetado de `CopiarCampus` aplica si su `Campus3D.android.kt` ya oculta la marca por capa en Filament.

## Revisión de los 32 planteles y mapa general de Zacatenco · 27 de diciembre de 2026

- [Registro y pendientes por plantel](generador-planteles/REVISION_50_ZONAS_2026-12-27.md). Los pendientes históricos de alta de escuelas, muestreo de Ticomán y recorte de ESIT se sustituyen por ese registro.
- [Zacatenco](campus-zacatenco/FUENTES.md) se puede consultar completo o por escuela. En el conjunto se distinguen la Dirección General, el CENAC, la Secretaría Académica y la DAE. Los ocho modelos de escuela conservan su escala y su calibración. Los tramos de reja guinda se interrumpen en los pasos identificados. La apertura y las medidas requieren visita.
- El verificador de mapas comprueba las texturas de ambas variantes y las marcas interiores de los planos. El exportador Node comprueba los archivos antes de escribir. Para la publicación se exportó con Chrome y WebGL.
- La app incluye 133 archivos de campus. Sólo ESCOM aporta rutas. La portada y el catálogo de GitHub Pages siguen la estructura de Salones UAM. El enlace de Apple abre una búsqueda hasta disponer de una ficha verificable.
- **Alcance en Salones UAM.** Se usó como referencia de portada, navegación y presentación. Los cambios de catálogo, modelo, comprobaciones y Android se limitan a IPN.

## Andadores de Zacatenco y consulta de sectores en 3D · 27 de diciembre de 2026

- **Salones IPN.** La [red peatonal de Zacatenco](campus-zacatenco/RUTAS.md) comunica 49 destinos, incluidas las ocho escuelas. La web, el visor 3D autónomo y Android leen la misma red. El acceso principal de ESCOM coincide con su red local. Se conservan los 19 destinos de planta baja. La ruta general se elige a mano entre puntos exteriores y no da por abierto un portón.
- En Mapa, 2D y 3D de Android se conserva el trayecto. La vista general se puede cerrar para volver a la escuela de origen. La compilación incluye 134 archivos de campus y un [índice común de 1 650 sectores](generador-planteles/zonas-moviles.json). El selector de zonas en 3D usa los mismos polígonos que los visores web. Los sectores son referencias de orientación, con límites aproximados cuando se deducen del registro.
- **Salones UAM.** Se mantiene la búsqueda por identificadores, el cambio de vista y el cálculo local de rutas. No se modificaron los datos, la aplicación ni el sitio de UAM. Los cruces, las referencias de llegada y la división por sectores de este cambio se limitan al IPN.

## Rejas con siglas, puertas, trolebús y Metro · 28 de diciembre de 2026

Petición de Gabriel: que las rejas de todas las escuelas del IPN se vean como en su foto, sumar las puertas con vigilantes, cambiar Metrobús por trolebús en su ruta oficial y poner la entrada al Metro Politécnico.

- **Rejas.** Los 33 mapas usan la reja guinda con murete blanco y las siglas IPN. CICS Milpa Alta no tenía; lleva una aproximada en su frente poniente. [Criterio](generador-planteles/README.md#rejas-puertas-y-vigilancia).
- **Puertas y vigilancia.** Cada vano por donde pasa un camino tiene puerta abierta y vigilancia ilustrativa. No se movió ningún edificio ni se cerró una ruta.
- **Transporte.** [Trolebús Línea 8 y Metro Politécnico](campus-zacatenco/TROLEBUS.md) en el conjunto, y el tramo que corresponde en ENCB, ESIA, ESIQIE, ESFM, UPIEM y ESCOM. Falta cotejar la página oficial del STE, que no se pudo abrir.
- **Peso.** Los 33 GLB con marca pasan de 217.9 a 208.8 MB. El conjunto de Zacatenco queda en 16.1 MB, con más dibujos (794 → 1753); falta medirlo en un teléfono.
- **Alcance en Salones UAM:** ninguno.

## Revisión por 100 zonas y explanada de ESCOM · 29 de diciembre de 2026

Petición de Gabriel: revisar cada escuela del IPN en 100 zonas, con más zonas donde importa, mirando el satélite y Street View de Google Maps. ESCOM va primero y su explanada se rehace.

- **Método.** Está en la [guía para IAs](README%20for%20IAS/README.md), que se actualiza con cada escuela.
- **Explanada de ESCOM.** Plataforma, asta, letras, piso, árboles y fachada de Laboratorios según fotos de 2019 a 2026. [Fuentes y límites](campus-escom/FUENTES.md#explanada-29-de-diciembre-de-2026).
- **Zonas de ESCOM.** [130 zonas](revision-100-zonas/esc/registro.csv) comparadas con el satélite y con lo que Street View alcanza. Cambian canchas, estacionamiento, jardines, sombrillas, azoteas y terreno sureste. La ruta del acceso principal al Edificio 5 pasa de 169,25 a 182,69 m porque rodea la plataforma.
- **ESIQIE y ESIME Zacatenco.** 127 y 121 zonas. Se techan de rojo los andadores que unen los edificios, sobre su trazo de OSM. Cambian los tonos de azoteas y naves, las cafeterías y el asfalto. No se movió ningún edificio. El mapa general de Zacatenco toma los tonos de azotea corregidos con `campus-zacatenco/tonos-escuelas.mjs`; los andadores techados nuevos sólo están en los mapas de cada escuela.
- **ESIT y ESFM.** 139 y 124 zonas. Techos rojos en las aulas externas de la ESIT, azoteas gris rosado en la ESFM, andador techado hasta la avenida y asfalto en sus estacionamientos.
- **ESIA, ENCB y UPIEM.** 124 zonas cada una. En la ESIA cambian techos, naves, explanada, canchas y estacionamientos, y se añaden la terraza de la biblioteca y el ala oriente de Gobierno, de largo estimado. En la ENCB, los dos andadores techados y la plaza de asfalto. En la UPIEM, los techos crema, los paneles y el muro con el nombre.
- **Segunda pasada a ESIQIE y ESIME Zacatenco.** Vistas de 63 m y fotos de Bing. En la ESIME se rehicieron las cafeterías 2 y 3, los seis módulos del patio norte y el patio del Edificio 1, con su monolito. En la ESIQIE, los testeros, las cafeterías y la biblioteca. Los techos de lámina y los andadores rojos ya no salen con textura de tabique (`acabado-planteles.js`).
- **Segunda pasada en ESIT, ESFM, ESIA, ENCB y UPIEM.** Con fotos vistas en Bing y el satélite a 63 m. ESIT: muro con el nombre, rampa y corredor del norte. ESFM: testeros con emblema, laboratorios con toldos y cafetería 9. ESIA: persianas pardas, testero oriente, patios de Gobierno y Gestión Escolar, canchas con sus colores. ENCB: patio abierto y torres en los edificios 14 y 15, Farmacia de concreto claro con esquina redondeada, entrada con banda dorada y retícula de la plaza. UPIEM: cipreses y letrero. No se movió ni se quitó ningún edificio.
- **ESCA Santo Tomás (100 zonas).** Fachada, torres de escalera y entrada van en `campus-esca-santo-tomas/detalle-50-zonas.mjs`; `abrirObra` lee `zonas.json` donde no hay `zonas-50.json`. El plano sigue en `casco-santo-tomas/esca_santo_tomas.py`.
- **ENCB Santo Tomás (100 zonas).** `celosiaTubos` dibuja el refuerzo blanco de Gobierno y del edificio 15; la entrada y los techos van en `campus-encb-santo-tomas/detalle-50-zonas.mjs`.
- **ESM y ESEO (100 zonas).** El detalle va en `campus-esm/detalle-50-zonas.mjs` y `campus-eseo/detalle-50-zonas.mjs`; `precolados` dibuja la fachada de columnas y antepechos inclinados. El mural de la ESEO es sólo color.
- **ESE y CICS Santo Tomás.** 127 y 130 zonas. ESE: Gobierno con vanos triangulares, nombre y fuente, Posgrado con rampa, canchas azules con rojo. CICS: entrada con siglas, techos con pliegues, pasos techados rojos y patios con emblema. En `escena.js`, un edificio con cuerpo propio ya no dibuja además su fachada anterior: se volvieron a exportar ESCA, ESM y ESEO.
- **Ticomán, revisión por zonas (29 dic 2026).** ESIA en 130 zonas y EST en 139, en la rama `revision/santo-tomas` (PR 29), sin publicar. `piezas-fachada.mjs` acepta zonas con `poligono`, `poligonos` o `contorno` y trae `letrasBloque`; `croquis.json` acepta `tonos` y `tonosSuperficies`; `notas.json` acepta `calle` para lo visto en Street View.
- **ENMyH y ENBA (29 dic 2026).** 123 y 130 zonas en la misma rama, sin publicar.
- **ESIME Ticomán, revisión por zonas (29 dic 2026).** 133 zonas (código EMT), en la misma rama, sin publicar. Las plazas entre B y C y entre D y E se rehicieron con la vista satelital; edificios y aeronaves siguen en `arquitectura.mjs` y lo nuevo en `detalle-50-zonas.mjs`.
- **ESIME Azcapotzalco y Culhuacán, revisión por zonas (29 dic 2026).** 118 y 127 zonas (códigos EAZ y ECU), en la rama `revision/santo-tomas`, sin publicar. Se rehicieron la entrada y el patio de la torre de Azcapotzalco, y la fachada de Gobierno de Culhuacán.
- **Revisión de UPIBI y UPIICSA, 29 de diciembre de 2026.** UPB (124 zonas): entrada de Acueducto, Planta Piloto con franjas claras, tonos de pista, canchas y matorral. UPC (136 zonas): cubiertas de Culturales, Gimnasio y Pesados, andadores rojos y canchas. `piezas-fachada.mjs` ahora acepta un `zonas-50.json` sin franjas.
- **Revisión de UPIITA y ESIA Tecamachalco, 29 de diciembre de 2026.** UTA (145 zonas): patio de Gobierno, estacionamiento sin cubiertas, Laboratorios Pesados en terracota, patio central y andadores techados; todo en `campus-upiita/detalle-50-zonas.mjs`. ETC (130 zonas): tonos en `arquitectura.json` y `preparar.py`, y piezas nuevas en `detalle-50-zonas.mjs`.
- **ESCA Tepepan y CICS Milpa Alta (29 dic 2026).** 135 y 118 zonas. Tepepan: techos rosado pardo, plaza de adoquín gris, equis blancas en las fachadas sur, canchas y alberca. CICS: sólo tonos; ya se sabe cuál edificio es cuál en la vista satelital, pero moverlos espera la palabra de Gabriel.
- **UPIIG y UPIIZ (29 dic 2026).** 118 y 124 zonas. UPIIG: fachada del Polifuncional, letras, aviones, campo con pista, estacionamientos llenos y nueve nombres de rótulos públicos por confirmar. UPIIZ: aulas rosas con corredores, techos color barro, andadores techados, tragaluces y entrada.
- **UPIIH, UPIIP y UPIIT.** Revisadas por zonas el 29 dic 2026 (130, 127 y 157). `campus-upiip/exportar-nodo.mjs` exporta sin navegador, igual que en UPIIT.
- **CICS Milpa Alta reacomodado (29 dic 2026).** Los cinco edificios y seis construcciones bajas usan huellas de Google Open Buildings v3 (`huellas-google.json`, CC BY 4.0). Cambió el origen y el encuadre del plano. `zonas.json` ahora lo genera `construir.mjs`.
- **Mil diseños de carros (31 dic 2026).** Pedido de Gabriel, con clásicos de la Ciudad de México. Los 250 anteriores no cambiaron. Medido en ESCOM, nivel alto, contra `a63a984`: 1,255 llamadas de dibujo (antes 1,258), 528 mil triángulos (antes 523 mil) y el mismo tiempo por cuadro. Sólo cambia el visor web: los GLB, los planos y la app quedan igual. Para regresar: `a63a984`.
- **ESCOM, calles, autos y tráfico (29 dic 2026).** Av. Bátiz y Corredor Computacional desde OSM, vehículos sin marca (desde el 31 dic son mil diseños en la carpeta `carros/`, igual a la de Salones UAM; el vehículo real de cada uno, sólo como nota, en `carros/AUTOS_DE_REFERENCIA.md`) y tráfico configurable como en UAM Azcapotzalco, sólo en el visor web. La reja se abre en la entrada al estacionamiento; no se movió ningún edificio. Con el sí de Gabriel, la reja de la avenida va unos 10 m adentro y el visor llega al Metro Politécnico por el andador del CIC, con ruta a pie, trolebús y trenes ajustables. Estacionamiento con tres niveles. [Fuentes y límites](campus-escom/FUENTES.md#calles-autos-y-tráfico-29-de-diciembre-de-2026).
- **Exportación.** `campus-escom/exportar-nodo.mjs` genera los GLB, los planos y capturas sin navegador.
- **Apps.** Android toma los mismos archivos. No se probó en teléfono.
- **Alcance en Salones UAM:** ninguno. De ahí sólo se tomó el método.

## Metodología XYZ + Edge + Google Maps (Fase 1: 32 bases + ESCOM y Zacatenco) · 30 de diciembre de 2026

Petición de Gabriel: implementar en Salones IPN la nueva metodología de revisión por zonas XYZ con Google Maps y Microsoft Edge de Salones UAM (`navegacion-uam-equipo-00`, rama `trabajo/revision-2500-zonas`) y dejar todo verificado para la app móvil (manteniendo los carros/tráfico animados de ESCOM sólo en web).

- **Herramientas portadas (`revision-100-zonas/`):** `geometria_xyz.py` (triangulación pura para polígonos convexos y cóncavos, recorte exacto en Mercator web, teselas `z=21`, huecos y plan de rejilla) y `cotejo_xyz.py` (soportando las 32 escuelas: `maqueta.json`, `campus_editado.json` y `trazo.mjs` de UPIIP/UPIIT).
- **Auditoría de texturas/copyright sobre `f5a79b1`:** 0 de los 32 `.glb` y `Zacatenco_IPN.glb` tienen texturas vacías (`nonTrans == 0`), y 0 de los 32 `plano_2d.png` perdieron las marcas interiores.
- **Fase 1 al 100.0000 % (`Mapa` y `Satélite`, zoom 21, `1707×906`, sin guardar imágenes de Maps en el repo):** **382 capturas** reales en Microsoft Edge (perfil efímero por escuela, 0 bloqueos/CAPTCHAs) para `ESC` (48), `EMZ` (84), `EQE` (50), `EIT` (12), `EFM` (40), `EIA` (74), `ENZ` (68) y `UPM` (6), con `encuadres-xyz.csv`, `zonas-xyz.csv` y `hallazgos-xyz.md` por escuela. Las otras 24 escuelas ya tienen su `zonas-xyz.csv` base validado (4,206 zonas totales).
- **Hallazgos sin modificar huellas base:** registrados en `hallazgos-xyz.md` de cada escuela; no se revirtió ningún cambio aprobado de PRs #26–#33 (explanada de ESCOM, estacionamiento lleno, rejas IPN, Trolebús/Metro, tráfico web sólo en navegador).
- **Alcance en Salones UAM:** ninguno (no se modificó su repositorio). `geometria_xyz.py` y `cotejo_xyz.py` generalizan su cotejo XYZ a polígonos cóncavos y múltiples estados.

## Cotejo XYZ completado en las 32 escuelas del IPN · 30 de diciembre de 2026

Se cerró el cotejo XYZ con Microsoft Edge y Google Maps a zoom 21 (`1707×906`, márgenes `126,80,114,112`) sobre las mallas existentes de `revision-100-zonas/`:

- **Cobertura total:** **32/32 escuelas** · **4,206/4,206 zonas completas** (`0` parciales, `0` pendientes, **100.0000 %** tanto en `Mapa` como en `Satélite`) · **947 encuadres `Mapa` + 947 `Satélite` = 1,894 capturas** (0 CAPTCHAs/bloqueos, 0 imágenes de Google Maps guardadas en el repositorio).
  - Fase 1 (ESCOM y Zacatenco, 8 escuelas): `ESC`, `EMZ`, `EQE`, `EIT`, `EFM`, `EIA`, `ENZ`, `UPM` (`382` capturas).
  - Fase 2A (Santo Tomás, 6 escuelas): `CST`, `ECS`, `EEO`, `EME`, `ENS`, `ESN` (`176` capturas; `EME S01` recapturada).
  - Fase 2B (Ticomán, 5 escuelas): `EBA`, `EMH`, `EMT`, `ETI`, `ETU` (`234` capturas).
  - Fase 3A (CDMX y Edomex, 7 escuelas): `EAZ`, `ECU`, `ETC`, `TEP`, `UTA`, `UPC`, `UPB` (`468` capturas).
  - Fase 3B (foráneas y CICS Milpa Alta, 6 escuelas): `UTL`, `UPH` (`39×2`, incluyendo cierre del microhueco de `0.03 m²`), `UPA`, `UPZ`, `UPG`, `CMA` (`634` capturas).
- **Límites respetados:** `UPH` (`campus-upiih`) conserva las notas de Google Maps estrictamente como auditoría visual en `revision-100-zonas/uph/` sin modificar `campus-upiih/maqueta.json`. No se movió ningún edificio, puente ni lindero; se mantuvieron intactos los cambios de PRs #26–#33 (con el tráfico animado de ESCOM sólo en web) y `docs/privacidad.html`.
- **App Android (`app-kmp`, `release/0.2.0`):** los recursos móviles no cambiaron respecto a la compilación verificada en Fase 1 (`androidApp-debug.apk` de `183.35 MB` y `androidApp-release.aab` sin firmar de `122.19 MB`, **134/134** activos coincidentes byte a byte; falta `app-kmp/keystore.properties` para firmar el AAB de Play Store).
- **Alcance en Salones UAM:** ninguno (no se modificó su repositorio; `geometria_xyz.py` y `cotejo_xyz.py` siguen siendo reutilizables en ambos proyectos).

## Cotejo XYZ aplicado a los mapas · 30 de diciembre de 2026

Petición de Gabriel: aplicar a los mapas lo que salió en su cotejo XYZ y dejar una sola versión publicada del IPN. Aprobó también los cambios de contorno que estén en el cotejo (nave oriente de la ESIT y CICS Milpa Alta), cada uno en su propio commit y sólo si la evidencia alcanza.

- **Registro por punto:** cada `revision-100-zonas/<cod>/hallazgos-xyz.md` lleva al final la tabla «Aplicación al mapa», con lo aplicado, lo que ya estaba y lo que no se aplicó y por qué.
- **Dónde están las piezas:** `campus-<slug>/cotejo-xyz.mjs`. Exporta `giro`, `ajustar(m)` (quita o corrige algo de la maqueta) y `grupos(c)` (piezas nuevas). Las funciones están en `generador-planteles/cotejo.mjs`; `construir-maqueta.mjs` las aplica y las escribe en `maqueta.cotejo`. Los árboles van aparte en `entorno.arbolesCotejo`, porque `arbolesObservados` sólo lleva copas medidas. ESCOM usa su propio código: `campus-escom/fachadas-vista.js` y `detalle-exteriores.js`.
- **Regenerar una escuela:** `detalle-50-zonas.mjs` → `construir-maqueta.mjs <slug>` → `exportar-nodo.mjs <slug>` → `documentar.mjs <slug>`; al final `construir-visor.mjs`, `contraste-zonas.mjs` y `sitio-web/construir.mjs`. Si cambia un contorno, también `revision-100-zonas/malla.mjs <COD>`.
- **Google Maps sólo se miró:** lugar, tamaño y altura de estas piezas van a ojo. No se guardó ninguna imagen ni se calcó nada.
- **ESIT, cambio de contorno:** el edificio principal empieza unos 4.5 m más al sur y la cubierta norte se reduce a un módulo. Antes y después en `revision-100-zonas/eit/nave_oriente_antes_despues.jpg`.
- **CICS Milpa Alta, cambio aparte:** los edificios no se movieron. Se quitaron las letras CICS, el circuito biológico pavimentado y la fuente, porque el satélite no los muestra donde se dibujaban; quedan en `traza.json` como documentados sin lugar conocido. El techo rojo grande de Quirófanos pasa a terracota pardo con un anexo rojo al sur. Antes y después en `revision-100-zonas/cma/letras_y_circuito_antes_despues.jpg`. Este plantel tiene constructor propio y también aplica `cotejo-xyz.mjs`.
- **UPIIP y UPIIT:** tienen motor propio. Su `cotejo-xyz.mjs` usa las mismas funciones y `escena.js` dibuja el resultado con `detalle-fino.js`. En la UPIIT el estacionamiento supuesto pasó a explanada peatonal y ya no hay cajones.
- **UPIIH, sin cambios:** su verificador no acepta Google como fuente de posiciones. Los seis puntos quedan sólo como registro en `revision-100-zonas/uph/hallazgos-xyz.md`.
- **Índice de sectores:** `generador-planteles/zonas-moviles.json` se regeneró. Cambian sectores de la ESIME Culhuacán, el CICS Milpa Alta y la UPIIT; la app lo lee al compilar.
- **App móvil (`app-kmp`, `app-flutter`, `release/0.2.0`):** no se tocó. Al empaquetar de nuevo los GLB, los PNG y las maquetas, la app tomará estos cambios; los identificadores de edificios no cambian.
- **Para regresar:** `1a8b5fb` es el último commit sin nada de esto.

## Interiores de ESCOM (31 dic 2026)

- **Alcance:** sólo ESCOM, en Salones IPN. Los diez edificios se abren por dentro en el GLB y el visor gana «Por dentro» (`campus-escom/por-dentro.js`). No aplica a Salones UAM.
- **Rutas:** `rutas.json` no cambia. La red por niveles vive en `campus-escom/plantas-interiores.js` y sólo la usa el visor.
- **App móvil:** no se tocó. Tomará el GLB nuevo, más pesado, al empaquetar de nuevo.

## ESCOM: subterráneo, cancha y pórticos (31 dic 2026)

- **Alcance:** sólo ESCOM, en Salones IPN. No aplica a Salones UAM.
- **Rutas:** `rutas.json` pasa de 234 a 233 tramos. Se quitó `n66`–`n141` y se movieron `n33`, `n34` y `n35`. Nodos, destinos, límites y georreferencia conservan sus identificadores y valores.
- **Por dentro:** el visor agrega «Estacionamiento subterráneo» como lugar.
- **Puentes:** el Edificio 5 se une al 3 y al 4 en P1 y P2. No cambian `rutas.json`.

## ESCOM nueva en el mapa completo de Zacatenco (31 dic 2026)

- **Petición de Gabriel:** lo nuevo de ESCOM no se veía en el mapa completo. Ahora el conjunto toma ESCOM, el CIC y el camino al Metro de `campus-escom`, en el 3D, el plano, el croquis, el GLB y las rutas.
- **Siguiente cambio:** `NODO_GL=/carpeta/con/gl node campus-zacatenco/actualizar-escom.mjs`. Detalles en [FUENTES.md](campus-zacatenco/FUENTES.md).
- **Rutas:** no se abrió ninguna reja; los recorridos pasan por las puertas reales.
- **App móvil:** no se tocó. Nota en `README for IAS`.
- **Para regresar:** `b10bcab` es el último commit sin esto.
