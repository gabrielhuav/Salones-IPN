# A pie por Zacatenco

[Probar ESCOM → Dirección General](https://gabrielhuav.github.io/Salones-IPN/mapas/zacatenco/?origen=escom&destino=direccion-general) · [Plano general](index.html) · [Fuentes de la maqueta](FUENTES.md)

En la web elige el origen y el destino y pulsa **Trazar ruta**. El visor conserva el recorrido al pasar al 3D y volver. En [Android](../app-kmp/README.md) pulsa **Ruta** desde una de las ocho escuelas o desde el conjunto. En ESCOM elige **Zacatenco** para salir de la red interior. Puedes volver a la escuela después del recorrido.

La red enlaza los 49 destinos del plano general. Cada llegada señala un andador, una explanada o un acceso exterior. Algunas referencias quedan a varias decenas de metros del punto de llegada. Por ejemplo, la ruta a UPIEM termina en el acceso sur. Los horarios y el estado de los portones, las rampas y los pasos inferiores requieren una visita. Comprueba la señalización en sitio. La red no garantiza accesibilidad para silla de ruedas.

## Ejemplos desde el acceso principal de ESCOM

| Destino | Distancia aproximada | Referencias del recorrido |
| --- | ---: | --- |
| Dirección General | 1 114 m | Corredor Computacional, paso de Bátiz junto a Luis Enrique Erro y acceso a la zona de gobierno |
| CENAC | 1 193 m | Bátiz y entrada del Edificio Inteligente |
| ESIA Zacatenco | 1 083 m | Cruces de Luis Enrique Erro y Bátiz, llegada frente al edificio 11 |
| ESIME Zacatenco | 1 947 m | Luis Enrique Erro y paso inferior de Manuel de Anda y Barredo |
| Dirección de Administración Escolar | 2 368 m | Paso inferior y andadores hacia Av. IPN |

## Trazado y límites

- El [extracto de Overpass](red-osm.json) contiene la consulta y la fecha de base del 27 de diciembre de 2026. Datos de © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL 1.0. La [red derivada](rutas.json) conserva la atribución y se distribuye bajo la misma licencia.
- Se usan caminos peatonales de la componente conectada con el [acceso principal de ESCOM](https://www.openstreetmap.org/node/9552465401). Se descartan áreas, tramos de acceso prohibido o privado y segmentos que entran en los edificios o chocan con las rejas del conjunto. Un cruce a nivel de dos andadores de ESCOM se divide en un nodo común. Tampoco se cruza la cancha hundida ni la rampa del subterráneo.
- Otros tres enlaces siguen la reja real de ESCOM: dos pasan por sus puertas P06 y P04–P07 y uno rodea la esquina suroriente. Se calculan con las puertas de `campus-escom`. No abren vanos ni afirman horarios.
- Los [11 enlaces complementarios](enlaces.mjs) aproximan las aceras de Bátiz y Erro, las entradas de gobierno, Innovación, Secretaría Académica, Gestión y ESIA, la continuidad al norte de ENCB y el acceso sur de UPIEM. Se contrastaron con los planos escolares y la referencia aérea [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) a z18, de Esri, Vantor, Earthstar Geographics y GIS User Community. No se distribuyen imágenes. Las coordenadas de los enlaces son estimaciones.
- El [cruce de Bátiz con Erro](https://www.openstreetmap.org/way/1094546100) tiene pasos en los cuatro lados. Para Dirección General se usan los nodos 10024836519 y 10024836518 y el [acceso de gobierno](https://www.openstreetmap.org/node/4252987257). En el extremo sur de Erro se estima el borde de la acera a partir de la semianchura opuesta. Los ocho pasos inferiores de Manuel de Anda y Barredo corresponden a las vías 421189780 a 421189787 con túnel y nivel negativo en OSM.
- La ruta a ENCB alcanza el edificio 15 por el paso norte de la vía 1224936581, junto al nodo 12152928609. Queda al oeste del marcador norte del croquis y su apertura está pendiente de verificación. La entrada principal de Massieu se identifica con el pórtico curvo en el mapa de la escuela.
- Se conservan el identificador de cada destino y la calibración del conjunto. El cálculo busca la distancia más corta sobre los tramos disponibles, en ambos sentidos. Si queda aislado el origen, no se dibuja una línea directa. Las coordenadas del plano y las geográficas viajan juntas en cada nodo.

## Regeneración y pruebas

Usar el extracto versionado para reproducir la red sin conexión. Sólo para actualizar la consulta, ejecutar `node campus-zacatenco/descargar-red.mjs` y revisar las vías y los nodos de [enlaces.mjs](enlaces.mjs) antes de reconstruir la maqueta. Si cambia algún trazado, seguir también los pasos de [exportación del conjunto](FUENTES.md).

```powershell
node campus-zacatenco/generar-rutas.mjs
node generador-planteles/zonas-moviles.mjs
node campus-zacatenco/generar-rutas.mjs --comprobar
node campus-zacatenco/verificar-rutas.mjs
```

El generador produce [rutas.json](rutas.json) para Android y [rutas.js](rutas.js) para los visores, incluida la apertura local sin servidor. El verificador contrasta ambas copias, los tramos originales y sus cruces, las rejas escolares, los vanos de ENCB, las proyecciones y los 1 176 pares de destinos. Después de cambiar la red, reconstruir el [visor autónomo](../generador-planteles/README.md) y el [sitio](../sitio-web/README.md).
