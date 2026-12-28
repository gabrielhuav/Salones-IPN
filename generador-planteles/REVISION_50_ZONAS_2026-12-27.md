# Revisión de los mapas del IPN · 27 de diciembre de 2026

Los 32 planteles y el plano general de Zacatenco se pueden consultar en la app y en el sitio. Esta revisión complementa los registros por zonas de cada escuela. Los enlaces de la primera columna llevan al registro utilizado. Cada mapa conserva los límites y los identificadores anteriores. El conjunto se calibró aparte.

[Contraste de 1,050 zonas en 21 mapas](CONTRASTE_POR_ZONA.md) · [Fuentes del conjunto](../campus-zacatenco/FUENTES.md) · [Reproducción y exportación](README.md)

## Método y límites

- Se contrastaron datos de [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) (Esri, Vantor, Earthstar Geographics y GIS User Community) con los planos escolares y las huellas abiertas. Se guardan muestras, sin distribuir fotos ni teselas. La fecha de consulta no equivale a fecha de vuelo.
- En los sectores con altura de dosel de Meta y WRI se conservaron los centros y alturas. En las cuatro escuelas de Ticomán que carecían de muestreo se sustituyó la vegetación de relleno. Los acabados con lectura ambigua mantienen la referencia previa. Los inmuebles sin respaldo conservan su forma o identificación aproximada.
- [El contraste reproducible](contraste-zonas.mjs) usa polígonos o cortes en metros locales. Las escuelas con fichas por piezas, grupos del GLB, centros sin perímetro o coordenadas propias mantienen sus índices específicos. Un centro de cubierta se cuenta una vez. Las rejas sobre un borde pueden caer fuera de las celdas por redondeo. Los mapas de escuela y el general se solapan, por lo que no deben sumarse como un inventario de la unidad.
- Se regeneraron los modelos y planos con Chrome WebGL. Los 18 mapas con texturas transparentes sumaban 252 imágenes vacías entre ambas variantes. El control actual decodifica cada textura y verifica también que haya marca en el interior del PNG. La app permite trazar rutas interiores en ESCOM y [rutas exteriores en Zacatenco](../campus-zacatenco/RUTAS.md). Los 33 mapas permiten consultar los sectores en la vista 3D.

## Cambios y comprobaciones de campo

| Mapa y registro por zonas | Resultado y límites |
| --- | --- |
| [Zacatenco · Plano general](../campus-zacatenco/ZONAS_50.md) | Vista general de las ocho escuelas, la zona de gobierno y los espacios deportivos y culturales. Red peatonal de 49 destinos con cruces y accesos. Pendientes de campo las aperturas y la accesibilidad. |
| [ESCOM](../campus-escom/REVISION_DETALLE_50_ZONAS_2026-12-24.md) | Reja guinda con murete y vanos, correcciones de pavimentos y conservación de rutas y puentes. Las dimensiones y la continuidad de la reja son aproximadas. |
| [ESIME Zacatenco](../campus-esime-zacatenco/DETALLE_50_ZONAS_2026-12-24.md) | Se abrió el paso de Pesados I y se apartaron la señal y los autos. La UDI y el recorte con ESIT ya están incluidos. Faltan las aulas modulares. |
| [ESIA Zacatenco](../campus-esia-zacatenco/REVISION_50_ZONAS_2026-12-24.md) | Frentes con huecos en caminos y en la explanada de Bátiz, zona 45. El contorno de 10, 11 y 12 sigue agrupado. |
| [ESIQIE](../campus-esiqie/REVISION_50_ZONAS_2026-12-24.md) | Reja al poniente. Se mantienen los andadores compartidos. Falta precisar los niveles de los edificios 6 a 8 y el uso del norte del Z. |
| [ESIT](../campus-esit/REVISION_50_ZONAS_2026-12-24.md) | Reja en los frentes del jardín, conservando el acceso oriental. Resuelto el recorte con ESIME. Faltan la escalera exterior norte y dos cubiertas menores. |
| [ESFM](../campus-esfm/REVISION_50_ZONAS_2026-12-24.md) | Frentes de Bátiz con pasos libres y reja sobre murete. Se conservan las conexiones hacia la zona escolar. Faltan niveles del 9 y usos de laboratorios. |
| [ENCB Zacatenco](../campus-encb-zacatenco/REVISION_50_ZONAS_2026-12-24.md) | Siete pasos calculados sobre el contorno, también en el conjunto. Falta confirmar el cuarto de máquinas 32 y la cancha 35. |
| [UPIEM](../campus-upiem/REVISION_50_ZONAS_2026-12-24.md) | Dieciocho huellas de la planta y huecos en andadores y maniobras sobre Wilfrido Massieu. Falta posición de la cisterna 46. |
| [ENBA](../campus-enba/REVISION_50_ZONAS_2026-12-24.md) | Cuatro tonos de azotea y 19 copas filtradas. Quedan la cisterna, el alzado de B y la orientación de la zona deportiva. |
| [ENMyH](../campus-enmyh/REVISION_50_ZONAS_2026-12-24.md) | Diecisiete tonos y 159 copas filtradas. La cubierta y el uso de la cancha requieren comprobación. |
| [EST](../campus-est/REVISION_50_ZONAS_2026-12-24.md) | Cinco tonos y 181 copas filtradas. Se mantiene la explanada abierta según la imagen consultada. Falta verificar la actualización del techado y los usos al sur. |
| [ESIA Ticomán](../campus-esia-ticoman/REVISION_50_ZONAS_2026-12-24.md) | Once tonos y 226 copas filtradas. Pendientes el mural del museo, los arcos verdes y el alzado de posgrado. |
| [ESIME Ticomán](../campus-esime-ticoman/REVISION_50_ZONAS_2026-12-24.md) | Se recuperaron los tonos de Cafetería, G, Fomento Deportivo y Salón de Espejos. Se conservan los seis aviones. La escala de las piezas de exhibición es aproximada. |
| [UPIBI](../campus-upibi/REVISION_50_ZONAS_DETALLE_2026-12-24.md) | Once huellas asociadas a los seis edificios sin cambiar los identificadores. Se ajustó el croquis a la planta y se centró un rótulo por edificio. Faltan niveles de Talleres y distribución de las aulas provisionales. |
| [UPIITA](../campus-upiita/DETALLE_50_ZONAS.md) | Contraste del tono de diez cubiertas con la muestra anterior. Se identificó el taller Baja SAE de Z08 con la guía y OSM, conservando su ID. La altura de los remates es estimada. |
| [ESIME Azcapotzalco](../campus-esime-azcapotzalco/REVISION_50_ZONAS_2026-12-24.md) | Se conservan el anexo oriente, la cubierta norte y las piezas de las 50 zonas. Gimnasio aproximado en Z36 y Z41. Faltan medidas y confirmar las prefabricadas. |
| [ESIME Culhuacán](../campus-esime-culhuacan/REVISION_50_ZONAS_DETALLE.md) | Se vinculó Gobierno (1 del croquis, código 004) a su huella y se conservaron las ocho cubiertas claras. La numeración de los cuerpos sin correspondencia firme requiere visita. |
| [UPIICSA](../campus-upiicsa/REVISION_50_ZONAS_2026-12-24.md) | Se conserva la división por áreas del predio y sus piezas propias. Se aclaran el norte hacia Canela y el uso del óvalo para futbol americano. Falta verificar alturas y usos internos. |
| [ESE](../campus-ese/REVISION_50_ZONAS.md) | La imagen muestra las canchas y sus líneas. Se retira la cubierta supuesta de I manteniendo el identificador y ambas superficies. Falta verificar si existe una obra posterior. |
| [ESEO](../campus-eseo/REVISION_50_ZONAS.md) | Se contrastaron suelo y azoteas con las huellas y los árboles de dosel. La Sala de Audiovisual 090 forma parte de Aulas 050, segundo piso, según la Memoria 2022. |
| [ESM](../campus-esm/REVISION_50_ZONAS.md) | Se actualizaron tonos y suelo. Quedan sin identificación firme los anexos 009 y el cuerpo de maestros. |
| [ENCB Santo Tomás](../campus-encb-santo-tomas/REVISION_50_ZONAS.md) | Tonos y suelo contrastados, con copas filtradas. Pendiente la asignación de los cuerpos secundarios 32 y 42. |
| [ESCA Santo Tomás](../campus-esca-santo-tomas/REVISION_50_ZONAS.md) | Se actualizó el contraste aéreo y se conservó la correspondencia de las huellas respaldadas por el plano. Falta identificar los anexos sin nombre. |
| [CICS Santo Tomás](../campus-cics-santo-tomas/REVISION_50_ZONAS.md) | Tonos de cubierta, suelo y arbolado revisados con la planta. La lectura de alturas y accesos requiere visita. |
| [ESCA Tepepan](../campus-esca-tepepan/REVISION_50_ZONAS_2026-12-24.md) | Se restauró la marca dentro del predio. La prueba compara directamente ambos planos. Las prefabricadas siguen aproximadas. Se deben comprobar los desfases de la barda norte (4 m) y del andador A–B (3 m), los salones y las mesas. |
| [CICS Milpa Alta](../campus-cics-milpa-alta/REVISION_50_ZONAS_2026-12-24.md) | Camino poniente y tonos de cubierta, con 249 árboles estimados. El extracto no aporta huellas suficientes. Se conserva la planta esquemática sin ampliar el encuadre ni inventar una barda. |
| [ESIA Tecamachalco](../campus-esia-tecamachalco/REVISION_50_ZONAS_2026-12-24.md) | Acabados contrastados con la muestra aérea y el contorno existente. La biblioteca ocupa el sur del Edificio 3. Sólo falta ubicar la separación interior en Z39, Z40, Z44 y Z45. |
| [UPIIG Guanajuato](../campus-upiig/ZONAS_50.md) | Suelo y tonos contrastados con huellas y alturas abiertas. Pendientes las asignaciones de Gobierno, Pesados y Posgrado, entre otras. |
| [UPIIZ Zacatecas](../campus-upiiz/REVISION_50_ZONAS_2026-12-24.md) | Contraste de tonos con Sentinel y Esri. Se mantiene el predio sin copas altas detectadas. Falta verificar Biblioteca, Posgrado y las canchas restantes. |
| [UPIIH](../campus-upiih/REVISION_50_ZONAS.md) | Se contrastaron las cubiertas con el extracto de OSM. El límite anterior deja fuera la cafetería externa. Las alturas necesitan visita. |
| [UPIIP](../campus-upiip/REVISION_50_ZONAS.md) | Se ajustaron los tonos de dos losas y se corrigieron las fichas que no coincidían con las huellas. Persisten usos y dimensiones por confirmar. |
| [UPIIT](../campus-upiit/REVISION_50_ZONAS.md) | Se actualizaron trazos, fichas y el visor. El ágora al este conserva una posición aproximada según la imagen aérea. |
