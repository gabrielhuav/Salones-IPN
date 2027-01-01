# Zacatenco · Unidad Profesional Adolfo López Mateos

El [plano general](index.html) abarca la Zona Escolar, la zona de gobierno, los espacios culturales y deportivos, ENCB, UPIEM y el sector de ESCOM. Se puede abrir una escuela por separado. El conjunto tiene 49 lugares seleccionables y usa cuerpos simplificados para que las referencias se lean a la escala de la unidad. ESCOM, el CIC y el camino al Metro son la excepción: vienen con el detalle del [mapa de ESCOM](../campus-escom/README.md). Los ocho mapas de escuela conservan fachadas, escalas e identificadores propios.

## Fuentes y alcance · consulta del 27 de diciembre de 2026

- El [diagnóstico de infraestructura del IPN, pp. 9 y 10](https://www.ipn.mx/assets/files/coplaneval/docs/dpo/diagnostico_de_infraestructura.pdf#page=9) aporta la numeración y posición relativa de las dependencias. Se cruzó con los nombres de OSM y las fuentes escolares. La [correspondencia](correspondencia.json) conserva la distinción entre una huella reconocida y una posición inferida (≈). Las huellas sin correspondencia se dibujan como fondo. No se calcaron planos comerciales.
- La zona de gobierno junto a Luis Enrique Erro incluye la Dirección General y el Edificio Inteligente del CENAC. El CIC y el CIDETEC son edificios distintos, más cerca de ESCOM. Ver el [directorio del IPN](https://www.ipn.mx/directorio-funcionarios.html).
- En la Secretaría Académica se ubican la [Dirección de Educación Superior](https://www.ipn.mx/des/) y la [Dirección de Educación Media Superior](https://www.ipn.mx/dems/dems-inicio.html). La [Dirección de Administración Escolar](https://www.ipn.mx/dae/conocenos/directorio.html) está en Av. Instituto Politécnico Nacional 1936. Para trámites de cambio de plantel hay que revisar la convocatoria vigente. La vista no asigna una ventanilla ni supone en cuál se atendió una solicitud pasada.
- Los [datos de OpenStreetMap](osm.json) se extrajeron usando [way/81453020](https://www.openstreetmap.org/way/81453020), también para los ejes de Juan de Dios Bátiz y Luis Enrique Erro. Los [cierres y puntos de barrera](cerramientos.json) incluyen la consulta de Overpass. © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0. Las 18 huellas adicionales de UPIEM proceden de su [planta de conjunto](../campus-upiem/plano-conjunto.json).
- La [referencia aérea](referencia-aerea.json) usa [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) a z17 (Esri, Vantor, Earthstar Geographics y GIS User Community). Se conservaron tonos y copas grandes para la escala de un píxel por metro. El arbolado, los niveles y las fachadas son estimaciones. No se distribuyen las imágenes de referencia.

## Rejas, andadores y accesos

En la [vista de calle junto al Planetario](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=19.4964,-99.14052&heading=85&pitch=0&fov=85) se aprecia un murete claro, postes guinda y barrotes verticales con dos largueros. Se consultó el aspecto de la reja en la toma de junio de 2021. También se revisó la [fotografía del acceso de Wilfrido Massieu](https://oncenoticias.digital/agenda-ipn/gaceta-politecnica-celebra-60-anos/279793/). Desde el 28 de diciembre de 2026 el acabado sigue la foto «Rejas remodeladas» que envió Gabriel: postes guinda, murete blanco y las siglas IPN pintadas sobre los postes. El murete de 0.55 m y los 3 m de alto se estimaron en esa foto.

[rejas.mjs](rejas.mjs) proyecta los frentes seleccionados en cada mapa. En ESIME, ESIT, ESFM y ESIQIE se dejan abiertas las divisiones interiores de trabajo. Se usan el frente de la explanada de ESIA, los siete vanos de ENCB y la planta de UPIEM. La reja y las puertas de ESCOM son las de su propio mapa, colocadas con su georreferencia por [escom.mjs](escom.mjs). El conjunto omite tramos cerca de los pasos, las construcciones y otras cercas. Hay sectores donde sólo se conoce el lindero. La continuidad de la reja, los anchos y la apertura diaria necesitan revisión en campo.

Cada vano por donde pasa un camino lleva su [puerta y su vigilancia](../generador-planteles/README.md#rejas-puertas-y-vigilancia). El [trolebús y el Metro](TROLEBUS.md) tienen su propia ficha.

La [red peatonal del conjunto](RUTAS.md) comunica las ocho escuelas con las oficinas y los espacios de servicio. Las rutas llegan a referencias exteriores. Se usaron pasos y accesos cartografiados y enlaces aproximados. La accesibilidad y los horarios requieren verificación presencial. Los [niveles de edificios compartidos](alturas.mjs) se cotejan por huella con el inventario de cada escuela.

## ESCOM dentro del conjunto

Nada de ESCOM se traza aquí. [escom.mjs](escom.mjs) proyecta las huellas, los pisos, las superficies, la reja y las puertas de `campus-escom`. [generar-escom-3d.mjs](generar-escom-3d.mjs) toma su GLB y sus módulos de calles, CIC y andador, quita lo que no se distingue a esta escala y escribe [escom-detallada.json](escom-detallada.json). [verificar-escom.mjs](verificar-escom.mjs) revisa que coincidan y que no haya edificios, árboles ni autos repetidos. Los salones por dentro, las personas y los muebles chicos se ven sólo en el mapa de ESCOM.

Después de cambiar ESCOM basta un comando, que ejecuta los pasos de abajo:

```powershell
$env:NODO_GL = 'C:\carpeta\con\gl'
node campus-zacatenco/actualizar-escom.mjs
```

`gl` y `@napi-rs/canvas` se instalan fuera del repositorio (ver `generador-planteles/exportar-nodo.mjs`). Sin ellos, usar `--sin-exportar` y guardar el GLB y los PNG desde Chrome como en el paso 4.

## Regeneración desde la raíz

1. Actualizar las maquetas escolares afectadas, incluida ENCB si cambian sus pasos. Ver el [generador](../generador-planteles/README.md).
2. Ejecutar `node campus-zacatenco/construir-croquis.mjs`. Genera las huellas complementarias y la correspondencia, construye la maqueta y escribe el croquis desde las mismas coordenadas. Si cambiaron los tonos de azotea de una escuela, ejecutar antes `node campus-zacatenco/tonos-escuelas.mjs`.
3. Ejecutar `node campus-zacatenco/generar-rutas.mjs` y actualizar los sectores con `node generador-planteles/zonas.mjs zacatenco`, `node generador-planteles/contraste-zonas.mjs` y `node generador-planteles/zonas-moviles.mjs`. Validar con `node campus-zacatenco/verificar-rutas.mjs`. Consultar las [50 zonas](ZONAS_50.md) y los [límites de exportación](MAPA_MOVIL.md).
4. Con `node generador-planteles/servidor.mjs`, exportar en Chrome con WebGL las dos variantes de GLB y PNG del conjunto y de las escuelas que cambiaron. Ejecutar `node generador-planteles/documentar.mjs todos`, `node generador-planteles/construir-visor.mjs` y `node verificar-planteles-ipn.mjs`.
5. Regenerar y verificar el sitio con `node sitio-web/construir.mjs` y `node sitio-web/verificar.mjs`.
