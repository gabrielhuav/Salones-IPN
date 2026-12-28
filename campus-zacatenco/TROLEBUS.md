# Trolebús Línea 8 y Metro Politécnico

Petición de Gabriel del 28 de diciembre de 2026: en lugar de Metrobús, el trolebús con su ruta oficial, y la entrada al Metro Politécnico.

## Qué se dibuja

- **Trolebús Línea 8 · Circuito Politécnico**, del Servicio de Transportes Eléctricos de la Ciudad de México. Da la vuelta a Zacatenco y conecta con el Metro Politécnico. El conjunto muestra 41 de sus 46 paradas (tres quedan fuera del plano y dos no caben); cada escuela lleva sólo el tramo que cae en su mapa: ENCB, ESIA, ESIQIE, ESFM, UPIEM y ESCOM.
- **Metro Politécnico, Línea 5**, sólo en el conjunto: la estación en el camellón del Eje Central y sus dos entradas, Diana al oriente y Poniente 152 al poniente. El encuadre del conjunto se amplió al poniente para incluirla.
- El croquis web del conjunto marca la línea en azul, las paradas y la estación en amarillo. Son contexto: no son destinos de la [red peatonal](RUTAS.md).

Ninguna otra escuela del IPN tiene una parada de trolebús a menos de 175 m en el extracto de OSM, así que no se les añadió.

## Fuentes

| Dato | Fuente |
| --- | --- |
| Línea oficial | [Servicio de Transportes Eléctricos, Línea 8](https://www.ste.cdmx.gob.mx/linea-8). **La página se localizó, pero no se pudo leer** desde el equipo de trabajo; falta cotejarla. |
| Nombres y orden de las paradas | [mbus.mx](https://mbus.mx/cdmx/trolebus/linea-8/) y [Moovit](https://moovitapp.com/index/en/public_transit-line-l8-Ciudad_de_Mexico-822-10388-21543224-0), que coinciden con los números de parada de OSM |
| Longitud, avenidas y conexión con el Metro | [Diario CDMX](https://diariocdmx.net/cdmx/trolebus-linea-8-transporte-seguro-para-estudiantes-ipn/): unos 11 km; el trazo mide 10.8 km |
| Posición de paradas, calles, sentidos, estación y paso peatonal | [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, vía Overture Maps `2026-12-16.0` |
| Estación a nivel de calle y nombres de las salidas | [Politécnico metro station](https://en.wikipedia.org/wiki/Politécnico_metro_station) |

[trolebus.json](trolebus.json) guarda cada parada y calle con su identificador de OSM.

## Qué es aproximado

- El recorrido es el camino más corto por las calles de OSM que toca las paradas en orden y respeta los sentidos. El regreso desde Montevideo y el retorno junto a la Cerrada Manuel Stampa son deducidos.
- Las paradas que caían en el carril se corrieron a la banqueta. En la 5, la 6 y la 9 sólo cabe la señal. La 37 y la 38 se omiten: la reja queda pegada a la calle.
- Unidades, parabuses, postes y cables son ilustrativos. También la forma de la estación y de las entradas, que se ponen donde OSM empieza y termina el tramo subterráneo del paso «Transbordo Politécnico».

## Regenerar

[trolebus.mjs](trolebus.mjs) lleva la línea al marco de cada mapa. Lo usan `construir-maqueta.mjs`, `construir-croquis.mjs` y `campus-escom/build.mjs`.
