# CICS Unidad Milpa Alta

Maqueta 3D, plano 2D y croquis del Centro Interdisciplinario de Ciencias de la Salud, Unidad Milpa Alta.

> **Edificios en su lugar, exteriores aproximados.** Desde el 29 de diciembre de 2026 los cinco edificios y seis construcciones bajas usan las huellas de [Google Open Buildings v3](https://sites.research.google/gr/open-buildings/) (CC BY 4.0). Patios, canchas, estacionamientos y jardines están colocados a ojo. No uses el croquis para medir ni para trazar rutas.

La [revisión por zonas](../revision-100-zonas/cma/registro.csv) comparó el modelo con la vista satelital de Google Maps, sólo para mirar. De ahí sale qué nombre lleva cada edificio, leído en los rótulos públicos del mapa.

## Qué tiene fuente y qué no

| Tema | Con fuente | Aproximado o supuesto |
| --- | --- | --- |
| Edificios | Son cinco: Gobierno, Laboratorios, Clínicas, Metrología y Morfología. Su huella es de datos abiertos y coincide con las cinco cubiertas vistas en Esri. | Niveles: se dibujan planta baja y cuatro, como en las fotos. El nombre de cada huella falta confirmarlo en el plantel. |
| Fachadas | Paneles con nervios, ventanas de esquinas achaflanadas y columnas guinda o blancas, vistos en fotos oficiales. | Qué edificio tiene cada color de columna. |
| Exteriores | Pasos entre edificios, explanada, asta con cuatro pedestales, rampas, canchas con malla, cinco captadores de lluvia, lámparas solares, torre de telefonía, jardín etnobotánico y veredas de terracería. | Lugar y medidas de casi todos. Los pasos entre edificios sí tienen huella. |
| Límite y vías | El contorno de OSM, la carretera de entrada y su ramal. | El rectángulo de 350 × 356 m es de trabajo. No hay una barda documentada: la reja del frente poniente y su puerta son aproximadas. |
| Arbolado y cubiertas | Bosque de pinos y cipreses. Hay 532 copas estimadas a partir de Esri y un tono de referencia para las azoteas. | Las arboledas entre edificios, la jardinería, las alturas y las especies son ilustrativas. |

Cada pieza de `maqueta.json` lleva su `certeza`: **documentado**, **foto** o **ilustrativo**. Las fuentes completas están en [fuentes.json](fuentes.json) y el detalle por zona, en [REVISION_50_ZONAS_2026-12-24.md](REVISION_50_ZONAS_2026-12-24.md).

## Archivos

| Archivo | Contenido |
| --- | --- |
| `traza.json` | Nombres, pasos, escaleras y huella de cada edificio. **Es el archivo que se corrige a mano.** |
| `huellas-google.json` | Huellas de Google Open Buildings v3, recortadas a la escuela. |
| `zonas.json` | Texto de las 50 zonas. Lo genera `construir.mjs`. |
| `fuentes.json` | Título, enlace y aporte de cada fuente. |
| `osm.json`, `referencia-aerea.json` | Contorno y caminos de OSM, referencias de cubiertas, copas y contraste por zona. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Encuadre, revisión, discrepancias y límites de uso. |
| `construir.mjs` | Genera todo lo demás. |
| `cotejo-xyz.mjs` | Lo que Gabriel anotó en su cotejo XYZ; lo aplica `construir.mjs`. |
| `verificar-traza.mjs` | Revisa que nada flote y que no haya árboles sobre canchas, calles ni edificios. |
| `maqueta.json`, `georreferencia.json`, `correspondencia.json`, `mapa.js` | Generados. |
| `CICS_Milpa_Alta_IPN.glb`, `plano_2d.png` | Exportados con la marca «copyright @gabrielhuav» y en variante sin marca. |

## Regenerar

```
node campus-cics-milpa-alta/construir.mjs
node generador-planteles/servidor.mjs          # abrir el visor, elegir CICS Milpa Alta y pulsar «Exportar GLB y PNG»
node generador-planteles/construir-visor.mjs
node sitio-web/construir.mjs
node verificar-planteles-ipn.mjs
node sitio-web/verificar.mjs
```

## Actualizar las referencias

1. `node generador-planteles/descargar-osm.mjs cics-milpa-alta` actualiza `osm.json`. Si aparecen huellas, contrástalas con los documentos antes de asociar identificadores.
2. Con el servidor local, abre [el muestreo del CICS a z18](http://127.0.0.1:8796/generador-planteles/muestreo-aereo.html?plantel=cics-milpa-alta&z=18). Revisa que las cubiertas coincidan con las ventanas de lectura de [muestreo.mjs](muestreo.mjs). Si la imagen cambió, corrige esas ventanas.
3. Una vez cargado el mosaico, ejecuta en la consola `(await import('../campus-cics-milpa-alta/muestreo.mjs')).medir()`. Revisa las cinco muestras, las 50 zonas y las copas. Sólo después ejecuta `await guardar()`. El ajuste automático genérico compararía la imagen con edificios de posición hipotética.
4. Ejecuta los pasos de «Regenerar».

## Pendiente de confirmar

- El nombre de cada edificio y sus niveles, en el plantel.
- Dónde están el Auditorio Dr. Luis López Antúnez, el anfiteatro, el bioterio, el taller mecánico, las aulas prefabricadas, el cuarto de bombas y la planta de emergencia. Tienen fuente, pero no lugar, y ya no se dibujan.
- Lugar real de la escalinata con muro de piedra y la torre de telefonía. Se ven en fotos o memorias y se dibujan donde parece probable.
- Lugar de la fuente, de las letras CICS en seto y del circuito biológico. Tienen fuente, pero el satélite no los muestra donde se dibujaban: desde el cotejo XYZ del 30 de diciembre de 2026 ya no se dibujan.
- Contorno de patios, canchas y estacionamientos, y el perímetro oficial.
