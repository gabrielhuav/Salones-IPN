# Salones IPN · guía para IAs

Lee antes [AGENTS.md](../AGENTS.md) y el README de la escuela que vayas a tocar. Esta guía explica cómo se revisan los mapas por zonas y se actualiza al terminar cada escuela.

## Orden y alcance

Pedido de Gabriel del 29 de diciembre de 2026.

1. **ESCOM primero.** Después, dos escuelas a la vez como máximo: el resto de Zacatenco, Santo Tomás, Ticomán y las demás.
2. **100 zonas base por escuela** y zonas más finas en lo importante: explanadas, entradas y fachadas principales.
3. Mirar **el satélite y Street View** de Google Maps en cada zona es lo más importante. Las fotos del sitio de la escuela y de los buscadores completan lo que Maps no alcanza.
4. Commit y push al cerrar cada escuela, en una rama con PR borrador. `main` publica en GitHub Pages, así que fusionar espera el sí de Gabriel.

## Qué se puede hacer con cada fuente

| Fuente | Uso |
|---|---|
| Google Maps, Street View y fotos de Google o Bing | Sólo mirar y anotar con palabras. No calcar, no medir coordenadas, no sacar texturas ni guardar capturas en el repositorio. |
| OpenStreetMap, Overture, planos oficiales, lo que ya está en el repositorio | Geometría, con su atribución en `FUENTES.md`. |
| Fotos de alumnos del corpus | Privadas. No se publican. |

Si una foto muestra algo que ninguna fuente de geometría sitúa, se dibuja como aproximado y se escribe así en `FUENTES.md`. Si no alcanza para dibujarlo, queda pendiente. Mover un edificio, un puente o un límite necesita la palabra de Gabriel: se junta la lista y se le pregunta una vez.

Si Google muestra una verificación de seguridad, se deja y se sigue con otras fuentes.

## Estados de una zona

- **Visible:** el rasgo principal se reconoce sin duda en la vista indicada.
- **Parcial:** se ve, pero lo tapan árboles, sombras o el borde de la toma.
- **Dudosa:** hay algo, y no se puede asegurar qué es o dónde termina.
- **Sin cobertura:** no se encontró una vista que la muestre.

Satélite y Street View se anotan por separado. No se da por vista una zona que no se abrió.

## Pasos por escuela

1. Leer sus fuentes, su registro anterior y sus pendientes.
2. Partir el predio en zonas de igual superficie y subdividir las importantes.
3. Recorrer las zonas en satélite y luego en Street View. Anotar vista, fecha de la imagen, estado y diferencia con el modelo. En lo importante (entrada, plaza, fachada principal, cafeterías, biblioteca y edificios que identifican a la escuela), acercarse al máximo y buscar fotos.
4. Corregir sólo lo que mejora. Conservar identificadores, georreferencia, barda y árboles ilustrativos.
5. Comparar antes y después con las mismas cámaras.
6. Actualizar `FUENTES.md`, el registro de zonas, `MEMORIA_COMPARTIDA.md` y esta guía.
7. Reconstruir el sitio y pasar las comprobaciones.

## Malla, registro y atlas

Todo está en `revision-100-zonas/`.

- `escuelas.json` guarda la carpeta de cada escuela y sus lugares importantes.
- `node revision-100-zonas/malla.mjs ESC` escribe `esc/malla.json`. Los cortes siguen el giro de los edificios.
- `esc/vistas.json` lista las vistas abiertas, con su centro y su fecha. Siete vistas de satélite de 127 m de alto cubren ESCOM.
- `esc/registro.csv` se escribe a mano, una fila por zona. Si no hubo vista de calle se anota `sin cobertura`.
- `node revision-100-zonas/registro.mjs ESC` arma `esc/index.html` y `esc/resumen.json`. Con `--comprobar` revisa que todo coincida.

`malla.mjs` lee el formato de ESCOM (`campus_editado.json`) y el de las demás escuelas (`maqueta.json`).

En las escuelas del generador, el registro se redacta por elementos. `notas.json` guarda lo que se vio de cada edificio, andador y superficie, y `node revision-100-zonas/redactar.mjs EQE` lo reparte en `registro.csv`. Lo particular de una zona va en `zonas`. El estado del suelo (visible o parcial) sale de la cobertura de árboles que ya trae el modelo. Bastan cuatro vistas de satélite de 253 m de alto por escuela; las zonas se comparan sobre esas vistas, no con una toma por zona.

Esas cuatro vistas no alcanzan para lo importante. Ahí se abre `https://www.google.com/maps/@LAT,LON,60m/data=!3m1!1e3`, que abarca 63 m y deja ver toldos, velarias, juntas del piso, domos y formas de techo que a 253 m parecen manchas. También se busca la escuela en Bing Imágenes, porque Google Imágenes suele pedir verificación, y se compara la foto con una captura del modelo desde el mismo punto. Las vistas y búsquedas se anotan en `vistas.json` (`satelite` y `fotos`). Ninguna imagen se guarda.

`resumen.json` separa las zonas corregidas en `corregidas_forma` (se añadió, quitó, abrió, movió o rehízo algo) y `corregidas_solo_tono`. Al informar hay que dar los dos números.

Los tonos de techo se ponen a ojo en `referencia-aerea.json` (`azoteas`) y el del asfalto en `correspondencia.json` (`tonos`, o `tonosSuperficies` para una superficie concreta). El visor aclara y satura: conviene elegir un tono más oscuro y apagado que el que se busca.

Para comparar, conviene recortar el plano con la malla al mismo encuadre que la vista de satélite y poner las dos imágenes una junto a otra. La cobertura de Street View se prueba con la dirección `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=GRADOS`. Si no hay foto, la página lo dice. Dentro de los planteles suele haber sólo esferas de usuarios, y su posición puede estar corrida.

## Exportar y ver ESCOM sin navegador

`campus-escom/exportar-nodo.mjs` ejecuta el visor en Node. Necesita una carpeta con los paquetes npm `gl` y `@napi-rs/canvas`, fuera del repositorio, y `xvfb-run` en Linux sin pantalla.

```sh
node campus-escom/build.mjs
export NODO_GL=/ruta/a/la/carpeta
xvfb-run -a node campus-escom/exportar-nodo.mjs
xvfb-run -a node campus-escom/exportar-nodo.mjs capturas vistas.json carpeta-de-salida
```

El primer comando con `xvfb-run` escribe los dos GLB, los dos planos, `campus_editado.json` y `rutas.json`. Con `--salida DIR` los deja en otra carpeta. El segundo toma capturas con las cámaras de `vistas.json`.

## Comprobaciones

```sh
node verificar-campus-escom.mjs
node verificar-planteles-ipn.mjs
node campus-zacatenco/verificar-rutas.mjs
node generador-planteles/zonas-moviles.mjs --comprobar
node generador-planteles/contraste-zonas.mjs --comprobar
node revision-100-zonas/registro.mjs ESC EQE EMZ EIT EFM EIA ENZ UPM ECS ENS EME EEO ESN CST ETI ETU EMH EBA EMT EAZ ECU UPB UPC UTA ETC TEP CMA UPG UPZ UPH UPA UTL --comprobar
node sitio-web/construir.mjs
node sitio-web/verificar.mjs
```

La lista completa está en [ci.yml](../.github/workflows/ci.yml).

## Avance

| Escuela | Estado | Registro |
|---|---|---|
| ESCOM | 130 zonas revisadas. Satélite: 91 visibles y 39 parciales. Street View y esferas: 18 visibles, 19 parciales y 93 sin cobertura. 14 zonas con pendientes. | [Atlas](../revision-100-zonas/esc/index.html) · [Fuentes](../campus-escom/FUENTES.md#revisión-de-100-zonas-29-de-diciembre-de-2026) |
| ESIQIE | 127 zonas. Satélite: 84 visibles y 43 parciales. Street View: sin cobertura. Fotos de Bing en lo importante. Sin pendientes. | [Atlas](../revision-100-zonas/eqe/index.html) |
| ESIME Zacatenco | 121 zonas. Satélite: 115 visibles y 6 parciales. Street View: 2 visibles y 3 parciales, desde la avenida IPN. Fotos de Bing en lo importante. 4 con pendientes. | [Atlas](../revision-100-zonas/emz/index.html) |
| ESIT Zacatenco | 139 zonas. Satélite: 126 visibles, 13 parciales. Street View: sin cobertura. 10 con pendientes. | [Atlas](../revision-100-zonas/eit/index.html) |
| ESFM Zacatenco | 124 zonas. Satélite: 86 visibles, 38 parciales. Street View: 3 visibles y 3 parciales. 5 con pendientes. | [Atlas](../revision-100-zonas/efm/index.html) |
| ESIA Zacatenco | 124 zonas. Satélite: 112 visibles, 12 parciales. Street View: 0 visibles y 5 parciales. 10 con pendientes. | [Atlas](../revision-100-zonas/eia/index.html) |
| ENCB Zacatenco | 124 zonas. Satélite: 121 visibles, 3 parciales. Street View: 3 visibles y 2 parciales. 10 con pendientes. | [Atlas](../revision-100-zonas/enz/index.html) |
| UPIEM | 124 zonas. Satélite: 117 visibles, 7 parciales. Street View: 3 visibles y 3 parciales. 0 con pendientes. | [Atlas](../revision-100-zonas/upm/index.html) |
| ESCA Santo Tomás | 148 zonas. Satélite: 126 visibles, 22 parciales. Street View: sin cobertura. 26 con pendientes. | [Atlas](../revision-100-zonas/ecs/index.html) |
| ENCB Santo Tomás | 124 zonas. Satélite: 98 visibles, 26 parciales. Street View: sin cobertura. 19 con pendientes. | [Atlas](../revision-100-zonas/ens/index.html) |
| ESM Santo Tomás | 133 zonas. Satélite: 102 visibles, 31 parciales. Street View: sin cobertura. 6 con pendientes. | [Atlas](../revision-100-zonas/eme/index.html) |
| ESEO Santo Tomás | 175 zonas. Satélite: 149 visibles, 26 parciales. Street View: sin cobertura. 24 con pendientes. | [Atlas](../revision-100-zonas/eeo/index.html) |
| ESE Santo Tomás | 127 zonas. Satélite: 102 visibles, 25 parciales. Street View: sin cobertura. 12 con pendientes. | [Atlas](../revision-100-zonas/esn/index.html) |
| CICS Santo Tomás | 130 zonas. Satélite: 123 visibles, 7 parciales. Street View: sin cobertura. 46 con pendientes. | [Atlas](../revision-100-zonas/cst/index.html) |
| ESIA Ticomán | 130 zonas. Satélite: 124 visibles, 6 parciales. Street View: 3 visibles y 2 parciales. 35 con pendientes. | [Atlas](../revision-100-zonas/eti/index.html) |
| EST Ticomán | 139 zonas. Satélite: 130 visibles, 9 parciales. Street View: 1 visibles y 0 parciales. 31 con pendientes. | [Atlas](../revision-100-zonas/etu/index.html) |
| ENMyH | 123 zonas. Satélite: 120 visibles, 3 parciales. Street View: 2 visibles y 3 parciales. 12 con pendientes. | [Atlas](../revision-100-zonas/emh/index.html) |
| ENBA | 130 zonas. Satélite: 128 visibles, 2 parciales. Street View: 11 visibles y 3 parciales. 17 con pendientes. | [Atlas](../revision-100-zonas/eba/index.html) |
| ESIME Ticomán | 133 zonas. Satélite: 129 visibles, 4 parciales. Street View: 1 visibles y 1 parciales. 29 con pendientes. | [Atlas](../revision-100-zonas/emt/index.html) |
| ESIME Azcapotzalco | 118 zonas. Satélite: 115 visibles, 3 parciales. Street View: 2 visibles y 4 parciales. 13 con pendientes. | [Atlas](../revision-100-zonas/eaz/index.html) |
| ESIME Culhuacán | 127 zonas. Satélite: 126 visibles, 1 parciales. Street View: 1 visibles y 4 parciales. 16 con pendientes. | [Atlas](../revision-100-zonas/ecu/index.html) |
| UPIBI | 124 zonas. Satélite: 123 visibles, 1 parciales. Street View: 1 visibles y 3 parciales. 11 con pendientes. | [Atlas](../revision-100-zonas/upb/index.html) |
| UPIICSA | 136 zonas. Satélite: 135 visibles, 1 parciales. Street View: 1 visibles y 6 parciales. 19 con pendientes. | [Atlas](../revision-100-zonas/upc/index.html) |
| UPIITA | 145 zonas. Satélite: 145 visibles, 0 parciales. Street View: sin cobertura. 96 con pendientes. | [Atlas](../revision-100-zonas/uta/index.html) |
| ESIA Tecamachalco | 130 zonas. Satélite: 110 visibles, 20 parciales. Street View: 4 visibles y 7 parciales. 11 con pendientes. | [Atlas](../revision-100-zonas/etc/index.html) |
| ESCA Tepepan | 135 zonas. Satélite: 119 visibles, 16 parciales. Street View: 4 visibles y 1 parciales. 31 con pendientes. | [Atlas](../revision-100-zonas/tep/index.html) |
| CICS Milpa Alta | 130 zonas. Satélite: 88 visibles, 42 parciales. Street View: sin cobertura. 65 con pendientes. | [Atlas](../revision-100-zonas/cma/index.html) |
| UPIIG Guanajuato | 118 zonas. Satélite: 118 visibles, 0 parciales. Street View: sin cobertura. 43 con pendientes. | [Atlas](../revision-100-zonas/upg/index.html) |
| UPIIZ Zacatecas | 124 zonas. Satélite: 124 visibles, 0 parciales. Street View: sin cobertura. 45 con pendientes. | [Atlas](../revision-100-zonas/upz/index.html) |
| UPIIH Hidalgo | 130 zonas. Satélite: 130 visibles, 0 parciales. Street View: sin cobertura. 22 con pendientes. | [Atlas](../revision-100-zonas/uph/index.html) |
| UPIIP Palenque | 127 zonas. Satélite: 104 visibles, 23 parciales. Street View: sin cobertura. 28 con pendientes. | [Atlas](../revision-100-zonas/upa/index.html) |
| UPIIT Tlaxcala | 157 zonas. Satélite: 157 visibles, 0 parciales. Street View: 0 visibles y 35 parciales. 98 con pendientes. | [Atlas](../revision-100-zonas/utl/index.html) |

### Calles y tráfico (ESCOM)

ESCOM tiene las calles de alrededor y su propia simulación. Las demás escuelas usan una más sencilla (ver abajo). Para llevar a otra las calles de alrededor:

1. Los ejes salen de OSM con un generador como `campus-escom/generar-calles.mjs`. Anchos y carriles se observan y se declaran aproximados.
2. Lo que cae en el plano va en la maqueta. Lo de fuera sólo en la vista, para que la calle no termine en seco.
3. Si una calle choca con la reja o un edificio, no se mueve la reja ni el edificio: se ajusta la calle, se anota y se pregunta.
4. La simulación no depende de three. `verificar-trafico.mjs` busca choques, rojos pasados, peatones atropellados y atascos. Conviene probar varias semillas antes de darla por buena.
5. Los autos en movimiento usan mallas instanciadas y sombra propia, porque recalcular las sombras del campus en cada cuadro es caro.
6. Los vehículos viven en su propia carpeta, [`carros/`](../carros/README.md), que no depende de ningún campus. **Es la misma carpeta en Salones IPN y en Salones UAM**: se cambia en uno, se copia completa al otro y `node carros/verificar.mjs ../otro-repo/carros` avisa si dejaron de ser iguales.. <!-- carros --> Hay **1359 diseños** (1141 autos y camionetas, 64 trolebuses, autobuses y micros, 61 motos, 49 camiones y 20 tráileres, más 24 patrullas, ambulancias y camionetas de servicio), además de 24 taxis y peseras de varias épocas y 5 patrullas con los colores de otra corporación, que son variantes y no se cuentan. Los de servicio ([`carros/autos-servicio.js`](../carros/autos-servicio.js)) siguen los colores de la policía de la Ciudad de México, la del Estado de México, CUSAEM, Guardia Nacional, bomberos, Cruz Roja, IMSS, CFE, Ángeles Verdes y Protección Civil, sin escudos, letreros ni números; salen poco y los pesados sólo pasan por la avenida grande. Cada uno parte de un vehículo real distinto. **Fase 10 de 10**: las listas de Gabriel con los 400 autos más vistos en México van en 399 de 399 renglones (el lugar 100 no venía); la tabla de qué diseño cubre cada lugar está en [`carros/AUTOS_DE_REFERENCIA.md`](../carros/AUTOS_DE_REFERENCIA.md#los-más-vistos-en-méxico-qué-diseño-cubre-cada-lugar-399-de-399) y ese orden manda en el tráfico: sólo circulan los autos de las listas y mientras más arriba, más salen (la regla está en [`carros/README.md`](../carros/README.md#qué-tan-seguido-sale-cada-auto)). Los que no están en ellas se conservan sin circular. 560 diseños se hicieron mirando fotos reales, que sólo se miran: no se calcan ni se guardan aquí. Se quitaron 34 clásicos casi iguales a otro. <!-- /carros --> Son formas propias, sin marca, emblema ni nombre comercial. El vehículo original (marca, modelo, versión y años) va **sólo como nota**, por indicación de Gabriel (30 y 31 dic 2026): en el comentario de su renglón, en las láminas y en la lista [AUTOS_DE_REFERENCIA.md](../carros/AUTOS_DE_REFERENCIA.md), que vale también para este README. Nunca en el mapa ni en sus textos. La prueba falla si falta una referencia, si dos diseños son casi iguales o si cambia alguno de los 250 primeros. Lo que no está confirmado dice «probable».
   - Colores: cada diseño puede salir en varios; sólo los taxis y los dos micros llevan siempre los suyos.
   - Vías: carga, tráileres, articulados, trolebuses del catálogo y foráneos sólo por el Eje Central, la avenida del Metro Politécnico; micros y autobuses urbanos, también por Bátiz; por la calle interna y el estacionamiento, sólo autos y motos. Lo decide `tipoEnVia` y lo revisa `verificar-trafico.mjs`.
   - Fluidez: cada diseño tiene una versión fina y otra sencilla. Los estacionados se juntan por zonas de 30 m en una sola malla sencilla, que de cerca se cambia por la fina: así muchos diseños cuestan casi lo mismo que los 14 primeros. Además, cada visita usa un grupo de unos 180 diseños (uno de cada tres autos es clásico) y sólo ésos se dibujan. Los tráileres son dos piezas que siguen el carril por separado.
   Al cambiar tipos o largos de autos hay que probar el tráfico con varias semillas: una fila puede quedarse sin turno aunque no haya choques.
7. Si piden llegar a una estación cercana, el camino sale de las vías peatonales de OSM y las construcciones de Overture Maps. Los negocios van con nombre genérico. Ese tramo va sólo en la vista, para que el plano y el GLB no crezcan.

### Tráfico en las demás escuelas

Las otras 31 escuelas y el plano general de Zacatenco usan los mismos vehículos de [`carros/`](../carros/README.md). Sólo existe en el visor web: ni el GLB, ni los planos, ni las apps cambian.

- [`generador-planteles/red-escuela.js`](../generador-planteles/red-escuela.js) arma la red con los caminos de servicio y avenidas que ya tiene `maqueta.json`, y mueve los autos. No depende de three.
- [`generador-planteles/trafico-escuela.js`](../generador-planteles/trafico-escuela.js) los dibuja y pone el selector **Tráfico** (sólo estacionados, poco, normal o mucho). Tapa los autos sencillos de la maqueta y los devuelve al exportar el plano.
- Autos genéricos: el 31 de diciembre de 2026 Gabriel pidió quitarlos de todos los campus. Se revisaron las 32 escuelas malla por malla en su visor. Seguían saliendo en ocho: ESCOM (camionetas blancas, se quitaron), ENMyH (camionetas de la clínica), UPIIP (tres estacionamientos) y, en sus filas de cajones, ENCB Santo Tomás, CICS Santo Tomás, ESCA Santo Tomás, ESIA Tecamachalco y UPIIG. Ahí el visor esconde los de cajas y pone en su lugar los de `carros/` (`autosDeCajas` y `datosDeMaqueta` en `generador-planteles/red-escuela.js`). Siguen como dibujo de la maqueta las motos estacionadas de ESIME Azcapotzalco y ESIME Culhuacán y los camiones y autobuses estacionados de UPIICSA, UPIIH y CICS Milpa Alta. El GLB, el plano 2D y las apps los conservan hasta que se vuelvan a exportar.
- UPIIH, UPIIP y UPIIT dicen por dónde se circula en su `trafico.js`: pasillos del estacionamiento, carretera 199 y calles vecinas.
- Los sentidos son supuestos: cada camino se recorre en los dos. ENBA y ESIT no tienen caminos para autos en su maqueta y sólo muestran estacionados. No se inventaron calles.
- Un auto estacionado que la maqueta dibujaba a media vía no se muestra. En el plano general se ocupan dos de cada cinco cajones.
- En Hidalgo, Palenque, Tlaxcala, Guanajuato y Zacatecas no salen taxis, patrullas ni micros del Valle de México.
- `node generador-planteles/verificar-trafico-escuelas.mjs [slug]` busca autos que atraviesen edificios, se encimen o se atoren. Lo corre `verificar-planteles-ipn.mjs`, que también revisa que cada visor lleve completa la carpeta `carros/`: si falta un archivo, el mapa 3D no abre.
- Para verlo sin navegador: `VISTAS=vistas.json NODO_GL=… xvfb-run -a node generador-planteles/exportar-nodo.mjs <slug> capturas <carpeta>`.

### Pendientes de ESCOM

- El muro blanco entre la cafetería y la multicancha no se dibuja.
- La reja de la avenida ya va unos 10 m adentro, con la palabra de Gabriel. Falta confirmar su trazo entre la puerta cerrada y las esquinas.
- La ruta al Metro sale por el acceso de la cafetería. Falta confirmar en qué horario abre.
- El acceso vehicular del lado de Gobierno parece ser la puerta del Corredor Computacional.
- Falta situar el elevador del patio, confirmar la techumbre del acceso y el tamaño del estacionamiento norte.

Resuelto con la palabra de Gabriel el 29 de diciembre de 2026: el puente del Edificio 1 a Laboratorios sale de la unión con el Edificio 3, la cafetería es la casa en L de techo rojizo junto a la multicancha y las letras de la explanada dicen #ESCOM33. En 2027 dirán #ESCOM34: basta cambiar `NUMERO_LETRAS` en `campus-escom/zonas-escom.js`, correr `node campus-escom/build.mjs` y exportar de nuevo.

### Pendientes de ESIQIE y ESIME Zacatenco

- ESIME: el letrero ESIME y las letras #YO ❤ ESIME se ven en fotos, pero falta saber en qué jardín están.
- ESIME: hay techos claros pequeños entre Pesados 1 y 2, y una torre gris junto a la caseta de la avenida. No se dibujan.
- ESIME: un letrero de la avenida llama Puerta 5 a la entrada de autos.
- Street View no entra a las calles interiores de Zacatenco.

### Pendientes de ESIT y ESFM

- ESIT: una superficie gris al sur de la biblioteca puede ser un patio, y la cubierta del patio norte no tiene medida.
- ESIT: la posición de cada aula externa sigue siendo aproximada.
- ESIT: el muro con el nombre queda detrás del aula E-28 del croquis; falta confirmar el lugar de esa aula.
- ESFM: al oriente de los laboratorios hay una franja de concreto sin identificar.
- ESFM: el estacionamiento poniente parece seguir hacia el norte, bajo los árboles.

### Pendientes de ESIA, ENCB y UPIEM

- ESIA: el ala oriente de Gobierno y el auditorio tienen largo estimado. Falta confirmar su planta.
- ENCB: se quitaron con el sí de Gabriel dos construcciones junto a los edificios 14 y 15 (`overture/87e5141e` y `overture/49b6c9a2`); eran un jardín de piso rojizo.
- ENCB: en fotos se ve una escalera curva de color coral; falta saber en qué ala del edificio Farmacia está.
- UPIEM: no hay fotos de las fachadas de los módulos.

### Pendientes de ESCA y ENCB Santo Tomás

- ESCA: la entrada de vidrio y las cubiertas escalonadas del Edificio H, los domos del auditorio y el busto junto al Edificio C no tienen medida ni lugar exacto.
- ESCA: falta confirmar la altura de las dos torres de escalera junto a A y B, y el lugar de la caseta redonda.
- ENCB: en una foto los edificios 4 y 6 parecen tener dos niveles y no tres; el cuerpo circular del patio parece un quiosco bajo.
- ENCB: falta medir la rampa diagonal del patio y el muro curvo del edificio 12, y saber qué es la losa clara junto a Ferrocarril de Cuernavaca.

### Pendientes de ESM y ESEO

- ESM: el plano dibuja siete aulas prefabricadas 61 y en satélite se cuentan cuatro o cinco; Cirugía parece tener techo liso.
- ESEO: la cancha chica se ve con borde rojizo y la cubierta de la Biblioteca no se distingue desde arriba.
- ESEO: el mural se dibuja sólo con manchas de color, para no copiar la obra.

### Pendientes de ESE y CICS Santo Tomás

- ESE: la foto de Gobierno hace pensar en dos niveles altos; el modelo tiene tres.
- ESE: el Auditorio tiene techo en abanico y se dibuja como rectángulo.
- ESE: el lugar de la fuente y de las rampas es estimado.
- CICS: faltan las viseras blancas del edificio I y la franja roja al poniente de la cancha.
- CICS: las fachadas de F, G, H, I y J siguen siendo supuestas; no hay fotos.
- Las barras al norponiente del CICS quedan fuera del predio dibujado; falta saber de qué escuela son.

### Pendientes de Ticomán

- ESIA: fachadas de Posgrado y de atrás de Gobierno, mural del Museo, altura exacta de la torre de agua y uso de cinco construcciones chicas.
- ENMyH: uso de los seis módulos blancos junto a la cafetería, contorno de la cafetería y patio de Gobierno, que se marca sobre la azotea.
- ENBA: fachada de Aulas, con foto sólo parcial.
- EST: fachada del Edificio B, largo exacto de los patios del Edificio A, uso del piso terracota y de cuatro construcciones junto al lindero, y trazo del paso techado de la entrada.
- ESIME: puerta peatonal de calzada Ticomán (la tapa un arbusto), fachadas de C, F, G y H, cuál edificio lleva la línea verde, uso de tres módulos blancos y del terreno rojizo junto a la cancha, y las piezas sueltas alrededor del 727. Sus edificios se dibujan en `campus-esime-ticoman/arquitectura.mjs`; `detalle-50-zonas.mjs` sólo agrega letrero, sombras, pisos y casetas.

### Pendientes de ESIME Azcapotzalco y Culhuacán

- ESIME Azcapotzalco: la construcción `osm-way-353889874`, al sur del Edificio 1, no se ve bajo los árboles y sólo la marca OpenStreetMap; la base de la torre se ve unos 10 m más al sur; falta confirmar dónde están las letras del jardín y de quién son las construcciones al sur de posgrado.
- ESIME Culhuacán: fachadas norte y oriente de Gobierno, lugar exacto de las letras de la plaza y uso de cuatro construcciones chicas.
- Azcapotzalco se dibuja en `generador-planteles/detalle-esime-azcapotzalco.js`, que reemplaza el grupo de cada edificio: en su `detalle-50-zonas.mjs` las piezas no llevan `edificio`. Culhuacán se dibuja desde `campus-esime-culhuacan/detalle/` (correr `construir-detalle.mjs` antes de la maqueta).

### Pendientes de UPIBI y UPIICSA

- UPIBI: la curva de los muros blancos de la entrada, el número de cipreses y las fachadas del CIIEMAD, sin foto.
- UPIBI: las rayas amarillas del estacionamiento norte y el uso de las construcciones chicas del CIIEMAD.
- UPIICSA: la explanada exterior de avenida Té y su barandal rojo quedan fuera del predio y no se dibujaron.
- UPIICSA: el alto de los dientes de la cubierta de Laboratorios Pesados y las marcas de la cancha de futbol rápido, tapada por árboles.

### Pendientes de UPIITA y ESIA Tecamachalco

- UPIITA: las fachadas de Aulas 1 a 4 y Laboratorios 1, sin foto; en cuál testero de Laboratorios Pesados está el nombre, y los cajones diagonales del estacionamiento sur.
- UPIITA: el cuerpo oriente de Gobierno se ve más corto que la huella de OpenStreetMap; no se movió.
- ESIA Tecamachalco: los equipos de la azotea de Laboratorios, el color del techo del CAE y el uso de las construcciones chicas.

### Pendientes de ESCA Tepepan y CICS Milpa Alta

- ESCA Tepepan: lugar exacto de los contravientos en equis, puntas del cascarón de la cafetería y uso de la cubierta poniente.
- CICS Milpa Alta: reacomodado con su sí el 29 dic 2026. Edificios con huellas de Google Open Buildings v3, un conjunto de datos abierto distinto de Google Maps; exteriores a ojo. Falta confirmar en el plantel los nombres, la fuente, el asta, la escalinata y las letras CICS.

### Pendientes de UPIIG y UPIIZ

- UPIIG: confirmar en sitio los nombres tomados de rótulos públicos, los de la nave 2, la barra al oriente del canal y la del extremo nororiente; fachadas de aulas, laboratorios y Gobierno.
- UPIIZ: si las bandas oscuras de los laboratorios ligeros son paneles o tragaluces, alturas de la entrada y fachadas de Gobierno y laboratorios.

### Pendientes de UPIIH, UPIIP y UPIIT

- UPIIH: andador techado, kiosco y cajones azules, vistos en el satélite. El plantel no acepta a Google como fuente de posiciones y se respeta: hace falta otra fuente.
- UPIIP: fachadas del conjunto sur, sin foto; siguen marcadas como supuestas.
- UPIIT: contorno del edificio nororiente, alturas, y la huella de Gobierno, que sale unos 7 m al oriente de la imagen.
- Estos tres planteles tienen motor propio: `malla.mjs` los lee con `modelo(carpeta)`, que da la misma forma que `maqueta.json`.

## Cotejo XYZ con Microsoft Edge y Google Maps a zoom 21 (30 de diciembre de 2026)

Portado de Salones UAM (`docs/revision-2500/azc/cotejo_xyz.py` y `streetview_barrido.py`) sobre las mallas de `revision-100-zonas/<cod>/malla.json` (4,206 zonas en 32 escuelas):

- **`revision-100-zonas/geometria_xyz.py`**: triangulación pura en Python (polígonos simples convexos y cóncavos), recorte exacto en Web Mercator, proyección afín `georreferencia.json` (`< 1e-6 px`), teselas `z=21`, agrupación de huecos y cálculo de rejilla mínima (`--planear`).
- **`revision-100-zonas/cotejo_xyz.py`**: genera/verifica `zonas-xyz.csv` y `encuadres-xyz.csv` (capas `Mapa` y `Satélite`, ventana `1707×906`, márgenes `126,80,114,112`, sin guardar imágenes de Maps en el repositorio).
  - `python -B revision-100-zonas/cotejo_xyz.py --todas` verifica las 32 escuelas.
  - `python -B revision-100-zonas/cotejo_xyz.py --escuela ESC --planear` calcula los encuadres necesarios.
  - `python -B revision-100-zonas/cotejo_xyz.py --escuela ESC --avance` reporta cobertura y huecos exactos en m².

### Fase 1 completada (100.0000 % en `Mapa` y `Satélite`)

| Escuela | Código | `Mapa` | `Satélite` | Zonas | Cobertura | Hallazgos |
|---|---|---:|---:|---:|---|---|
| ESCOM | `ESC` | 24 | 24 | 130 | **100.0000 %** | `revision-100-zonas/esc/hallazgos-xyz.md` |
| ESIME Zacatenco | `EMZ` | 42 | 42 | 121 | **100.0000 %** | `revision-100-zonas/emz/hallazgos-xyz.md` |
| ESIQIE | `EQE` | 25 | 25 | 127 | **100.0000 %** | `revision-100-zonas/eqe/hallazgos-xyz.md` |
| ESIT | `EIT` | 6 | 6 | 139 | **100.0000 %** | `revision-100-zonas/eit/hallazgos-xyz.md` |
| ESFM | `EFM` | 20 | 20 | 124 | **100.0000 %** | `revision-100-zonas/efm/hallazgos-xyz.md` |
| ESIA Zacatenco | `EIA` | 37 | 37 | 124 | **100.0000 %** | `revision-100-zonas/eia/hallazgos-xyz.md` |
| ENCB Zacatenco | `ENZ` | 34 | 34 | 124 | **100.0000 %** | `revision-100-zonas/enz/hallazgos-xyz.md` |
| UPIEM | `UPM` | 3 | 3 | 124 | **100.0000 %** | `revision-100-zonas/upm/hallazgos-xyz.md` |

Las **32 escuelas de nivel superior (4,206 zonas)** quedaron verificadas al **100.0000 %** en `Mapa` y `Satélite` (**947 encuadres `Mapa` + 947 `Satélite` = 1,894 capturas reales en Microsoft Edge**, 0 CAPTCHAs y 0 imágenes de Google Maps guardadas en el repositorio).

### Fase 2A completada · Casco de Santo Tomás (100.0000 % en `Mapa` y `Satélite`)

| Escuela | Código | `Mapa` | `Satélite` | Zonas | Cobertura | Hallazgos |
|---|---|---:|---:|---:|---|---|
| CICS Santo Tomás | `CST` | 11 | 11 | 130 | **100.0000 %** | `revision-100-zonas/cst/hallazgos-xyz.md` |
| ESCA Santo Tomás | `ECS` | 17 | 17 | 148 | **100.0000 %** | `revision-100-zonas/ecs/hallazgos-xyz.md` |
| ESEO Santo Tomás | `EEO` | 6 | 6 | 175 | **100.0000 %** | `revision-100-zonas/eeo/hallazgos-xyz.md` |
| ESM Santo Tomás | `EME` | 16 | 16 | 133 | **100.0000 %** | `revision-100-zonas/eme/hallazgos-xyz.md` |
| ENCB Santo Tomás | `ENS` | 25 | 25 | 124 | **100.0000 %** | `revision-100-zonas/ens/hallazgos-xyz.md` |
| ESE Santo Tomás | `ESN` | 13 | 13 | 127 | **100.0000 %** | `revision-100-zonas/esn/hallazgos-xyz.md` |

### Fase 2B completada · Zona de Ticomán (100.0000 % en `Mapa` y `Satélite`)

| Escuela | Código | `Mapa` | `Satélite` | Zonas | Cobertura | Hallazgos |
|---|---|---:|---:|---:|---|---|
| ENBA Ticomán | `EBA` | 11 | 11 | 130 | **100.0000 %** | `revision-100-zonas/eba/hallazgos-xyz.md` |
| ENMyH Ticomán | `EMH` | 26 | 26 | 123 | **100.0000 %** | `revision-100-zonas/emh/hallazgos-xyz.md` |
| ESIME Ticomán | `EMT` | 32 | 32 | 133 | **100.0000 %** | `revision-100-zonas/emt/hallazgos-xyz.md` |
| ESIA Ticomán | `ETI` | 24 | 24 | 130 | **100.0000 %** | `revision-100-zonas/eti/hallazgos-xyz.md` |
| EST Ticomán | `ETU` | 24 | 24 | 139 | **100.0000 %** | `revision-100-zonas/etu/hallazgos-xyz.md` |

### Fase 3A completada · 7 planteles CDMX y Edomex (100.0000 % en `Mapa` y `Satélite`)

| Escuela | Código | `Mapa` | `Satélite` | Zonas | Cobertura | Hallazgos |
|---|---|---:|---:|---:|---|---|
| ESIME Azcapotzalco | `EAZ` | 23 | 23 | 118 | **100.0000 %** | `revision-100-zonas/eaz/hallazgos-xyz.md` |
| ESIME Culhuacán | `ECU` | 37 | 37 | 127 | **100.0000 %** | `revision-100-zonas/ecu/hallazgos-xyz.md` |
| ESIA Tecamachalco | `ETC` | 22 | 22 | 130 | **100.0000 %** | `revision-100-zonas/etc/hallazgos-xyz.md` |
| ESCA Tepepan | `TEP` | 28 | 28 | 135 | **100.0000 %** | `revision-100-zonas/tep/hallazgos-xyz.md` |
| UPIITA | `UTA` | 23 | 23 | 145 | **100.0000 %** | `revision-100-zonas/uta/hallazgos-xyz.md` |
| UPIICSA | `UPC` | 46 | 46 | 136 | **100.0000 %** | `revision-100-zonas/upc/hallazgos-xyz.md` |
| UPIBI | `UPB` | 55 | 55 | 124 | **100.0000 %** | `revision-100-zonas/upb/hallazgos-xyz.md` |

### Fase 3B completada · 6 planteles foráneos y CICS Milpa Alta (100.0000 % en `Mapa` y `Satélite`)

| Escuela | Código | `Mapa` | `Satélite` | Zonas | Cobertura | Hallazgos |
|---|---|---:|---:|---:|---|---|
| UPIIT Tlaxcala | `UTL` | 12 | 12 | 157 | **100.0000 %** | `revision-100-zonas/utl/hallazgos-xyz.md` |
| UPIIH Hidalgo (sólo auditoría visual) | `UPH` | 39 | 39 | 130 | **100.0000 %** | `revision-100-zonas/uph/hallazgos-xyz.md` |
| UPIIP Palenque | `UPA` | 55 | 55 | 127 | **100.0000 %** | `revision-100-zonas/upa/hallazgos-xyz.md` |
| UPIIZ Zacatecas | `UPZ` | 64 | 64 | 124 | **100.0000 %** | `revision-100-zonas/upz/hallazgos-xyz.md` |
| UPIIG Guanajuato | `UPG` | 76 | 76 | 118 | **100.0000 %** | `revision-100-zonas/upg/hallazgos-xyz.md` |
| CICS Milpa Alta | `CMA` | 71 | 71 | 130 | **100.0000 %** | `revision-100-zonas/cma/hallazgos-xyz.md` |

## Cotejo XYZ aplicado a los mapas · 30 de diciembre de 2026

Petición de Gabriel: aplicar a los mapas lo que salió en su cotejo XYZ y dejar una sola versión publicada del IPN. Aprobó también los cambios de contorno que estén en el cotejo (nave oriente de la ESIT y CICS Milpa Alta), cada uno en su propio commit y sólo si la evidencia alcanza.

- **Regla para quien siga:** antes de añadir algo, vuelve a mirar el punto en el satélite; si el objeto ya está, anótalo como «ya estaba». Lo que el cotejo escribió como duda y sigue sin verse claro, no se dibuja.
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

## Estado ESCOM · revisión corpus 10 fases y Google Maps (31 dic 2026)

- **Corpus estudiantil (`C:\dev\corpus-campus\escom\revisar.html`):** se revisaron las **10/10 fases (`196/196` fotos)** sin copiar ninguna imagen al repositorio. Incluye: `laboratorios` (23), `edificio_2` (25), `gobierno`+`biblioteca` (24), `edificio_1` (16), `edificio_3`+`edificio_4` (17), `edificio_5` (9), `auditorio`+`cafeteria`+`otro` (18), `entrenamiento-escom-dia` lotes A y B (42) y `escom_teoria_20261022`+`letras_escom_adicionales` (22).
- **Enlaces de Google Maps y foto del sótano revisados (sólo observados, sin guardar imágenes en el repo):**
  - `https://maps.app.goo.gl/f2m3TjKwjoKXcQAs9` — **Cancha hundida**: cancha verde a `y = -.9`, camino rojo sólo por el lado del Edificio 5 y al mismo nivel, escalinata con barandal al norte y talud de pasto (`subsuelo-escom.js` y `multicancha()` en `detalle-exteriores.js`).
  - `https://maps.app.goo.gl/tGfs4R9uzdBy8N427` — **Galería exterior ESCOM**: confirmación visual de la reja perimetral oscura con murete y siglas `IPN`, fachadas con paneles claros y detalles guinda, y estacionamiento superficial con cajones azules.
  - `https://maps.app.goo.gl/6KL7LWrT8bETqXLh7` — **Alebrije de 5 cabezas**: bajo el pórtico norte del **Edificio 4** (`[1.2, 26.6]`, lugar marcado por Gabriel), sin pedestal, con la mesa de ping-pong al norte (`patios()` en `detalle-exteriores.js`).
  - `https://maps.app.goo.gl/DkUzq8hkPSiwFBUa7` — **Mirador interior de Laboratorios hacia el asta bandera**: vano rectangular amplio abierto sin vidrios, antepecho sólido gris-beige con letrero `RUTA DE EVACUACION ->`, muros laterales interiores vino/guinda con pasamanos de madera natural, bocina en jamba izquierda, dintel oscuro y loseta beige/terracota (`detalle-edificios.js`, `interioresLab()`).
  - **Estacionamiento subterráneo bajo Edificio 4** (foto de Antonio Martínez, feb 2022, y corpus): sótano real a `y = -2.6`, con rampa desde la calle, columnas blancas de base amarilla, cajones y portón de malla **`FAVOR DE MANTENER LA PUERTA CERRADA`** hacia el patio curvo bardeado (`subterraneo()` en `detalle-exteriores.js`). Ya no existe `PASOS[4]`: la PB del Edificio 4 es normal.
- **Nuevo perímetro de rejas reales (`campus-escom/reja-escom.js`, sin modificar `ORIGINAL.site`):** se eliminó la barda azul sobre el lado oriente de `EST_E`, se trazó la reja interna que separa ESCOM de `EST_E`, las rejas norte y sur del camino al subterráneo (con 2 accesos peatonales), la separación poniente y oriente del estacionamiento de tierra exterior (con acceso vehicular oriente de ~7.4 m reconocido como `servicio` en `generar-accesos.mjs`) y la barda sur continua (con 2 accesos peatonales). Se retiró la antigua malla baja amarilla de Fase 2 en `EST_E`.
- **Ramas:** `main` contiene esta versión de ESCOM y la reconstrucción de `docs/mapas/` (GitHub Pages). `release/0.2.0` / app Android y compilación del AAB firmado para Play Store quedan pendientes hasta la aprobación final de Gabriel.

### Comprobaciones con Node 20 y rejas nuevas

- Con Node 20, `node --experimental-detect-module verificar-campus-escom.mjs` pasa del import de `carros/`, pero la prueba de `carros/` y `verificar-planteles-ipn.mjs` piden `registerHooks` (Node 22). El CI usa Node 22.
- El CI de `main` falló en 581782f porque `verificar-trafico.mjs` esperaba la puerta vehicular de la barda oriente, que ya no existe, y la P05 en la cafetería. Las dos pruebas ya no dependen de esa puerta ni del número.
- ~~Las rejas nuevas cortaban la red de Zacatenco~~ **Resuelto (31 dic 2026):** no se abrió ninguna reja. Los recorridos pasan por las puertas P04, P06 y P07 de ESCOM y rodean la esquina suroriente (`campus-zacatenco/enlaces.mjs`). Los 49 destinos siguen comunicados; sólo CIC, CIDETEC y COCENDI quedan 4 m más lejos desde ESCOM.

### ESCOM dentro del mapa completo de Zacatenco (31 dic 2026)

- El plano general ya no dibuja una ESCOM aparte: toma la de `campus-escom`, con el CIC y el camino al Metro. `campus-zacatenco/escom.mjs` lleva huellas, pisos, jardines, andadores, reja y puertas; `generar-escom-3d.mjs` aligera el 3D y lo guarda en `escom-detallada.json`; `generador-planteles/escuela-detallada.js` lo dibuja.
- **Después de cada cambio en ESCOM, un solo comando:** `NODO_GL=/carpeta/con/gl node campus-zacatenco/actualizar-escom.mjs`. El CI avisa, sin fallar, si falta correrlo.
- Se quedan sólo en el mapa de ESCOM: salones por dentro, personas y muebles chicos.
- En Pages, ese 3D va en `modelos/escom-detallada.json` y sólo baja al abrir Zacatenco. Si no llega, se ve la versión sencilla.
- **Nota para las apps (no se tocaron):** al empaquetar de nuevo tomarán `Zacatenco_IPN.glb` (pasa de 16 a 28 MB), el plano, `maqueta.json` y `rutas.json`. `escom` y `cic` conservan su identificador. Los demás edificios de ESCOM cambian de `osm-way-…` a `escom-1` … `escom-5`, `escom-laboratorios`, `escom-auditorio`, `escom-cafeteria` y `escom-barra-de-cafe`. Conviene probar el GLB en un teléfono.

### Fases hechas · CIC, camino a Metro Politécnico e interiores conectados

- **Video recorrido completo ESCOM:** `https://www.youtube.com/watch?v=GvpDno0XRAg` (*Recorrido de ESCOM IPN | El ultimo |*).
- **Video camino Metro Politécnico → ESCOM:** `https://www.youtube.com/watch?v=LXvXCkf7pTA` (*De Metro Poli a ESCOM*; el **CIC** sale en **1:01–1:03**; en **1:20–1:25** ya se ven el **Edificio 5**, su rampa y la multicancha, dentro de la ESCOM).
- **Pendientes explícitos de Gabriel:**
  1. ~~Rehacer el **CIC** y el camino al Metro~~ **Hecho (Fase 1, 31 dic 2026)** en `campus-escom/cic-escom.js`: dos alas rosadas de tres niveles con vestíbulo de cristal, estacionamiento con techumbres azules y andador techado. En ESCOM sólo existe en el visor web; en Zacatenco sí entra al GLB y al plano. Falta ver el costado sur y el frente oriente del CIC.
  2. ~~**Edificio 5** visto desde el CIC~~ **Hecho (Fase 2, 31 dic 2026)**: `banda5`, `fachada5` y `bandera` en `detalle-edificios.js`; rampa, adoquín y cajón en `frenteSur5()` de `detalle-exteriores.js`. Falta que Gabriel confirme el sentido y el tamaño de la bandera y el lugar de la rampa y el cajón.
  3. ~~**Todos los edificios de ESCOM accesibles por dentro y conectados**~~ **Hecho (Fase 3, 31 dic 2026)**: `interiores-escom.js` calcula las plantas, `detalle-edificios.js` las dibuja (sí entran al GLB) y `por-dentro.js` las recorre en el visor. La red por niveles va en `plantas-interiores.js`; `rutas.json` no cambia. Comprobar con `node campus-escom/verificar-interiores.mjs`. Medidas, puertas y mobiliario son aproximados y falta que Gabriel los confirme.
  4. ~~Andador, bocas a la calle, estacionamiento oriente, subterráneo, cancha, pórticos y alebrije~~ **Hecho (Fase 4, 31 dic 2026)**. Los puentes del Edificio 5 al 3 y al 4 también están, confirmados por Gabriel: `bridges` 4 y 5 de `model-data.js`, con `descubierto` porque en P2 no llevan techo.

#### Para no romper la Fase 4

- Lo que está bajo el terreno sale de `campus-escom/subsuelo-escom.js`. Si se agrega un suelo plano nuevo, `perforarSuelos()` (`app.js`) lo abre sólo si es `ShapeGeometry`; las losas y cajas deben evitar `enHueco()`.
- Una boca nueva a la calle interna se agrega en `BOCAS` (`trazo-calles.js`): abre sola banqueta, guarnición y pasto.
- Las aristas `'p'` de `ARISTAS` (`interiores-escom.js`) son cabezales abiertos; los dibuja `portico()`.
- Los autos en ángulo o de sótano se agregan en `taller.cajones`; `y` da la cota.


