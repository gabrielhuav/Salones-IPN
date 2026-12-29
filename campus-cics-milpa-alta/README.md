# CICS Unidad Milpa Alta

Maqueta 3D, plano 2D y croquis del Centro Interdisciplinario de Ciencias de la Salud, Unidad Milpa Alta.

> **Croquis ilustrativo.** La revisión del 27 de diciembre de 2026 confirmó que la distribución de los edificios y las canchas difiere de la imagen aérea. Los documentos identifican cinco edificios, pero no permiten asociar cada nombre con una cubierta. No uses el croquis para medir ni para trazar rutas.

La [revisión de 118 zonas](../revision-100-zonas/cma/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. El modelo sigue siendo un croquis ilustrativo: se corrigieron tonos, no lugares.

## Qué tiene fuente y qué no

| Tema | Con fuente | Aproximado o supuesto |
| --- | --- | --- |
| Edificios | Son cinco: Gobierno, Laboratorios, Clínicas, Metrología y Morfología. | Posición, tamaño, rumbo y niveles. Se dibujan planta baja y cuatro niveles, como en las fotos. |
| Fachadas | Paneles con nervios, ventanas de esquinas achaflanadas y columnas guinda o blancas, vistos en fotos oficiales. | Qué edificio tiene cada color de columna. |
| Exteriores | Puentes, explanada, fuente, asta, rampas, canchas con malla, cinco captadores de lluvia, lámparas solares, torre de telefonía, jardín etnobotánico y circuito biológico. | Lugar y medidas de cada uno. |
| Límite y vías | El punto del plantel (SIC, ficha 3581), el contorno de OSM y la vía de servicio poniente. | El rectángulo de 400 × 320 m sigue siendo de trabajo. No hay una barda documentada: la reja del frente poniente y sus dos puertas son aproximadas. |
| Arbolado y cubiertas | Bosque de pinos y cipreses. Hay 249 copas exteriores estimadas a partir de Esri y un tono de referencia para las azoteas. | Las hileras, la jardinería, las alturas y las especies individuales son ilustrativas. |

Cada pieza de `maqueta.json` lleva su `certeza`: **documentado**, **foto** o **ilustrativo**. Las fuentes completas están en [fuentes.json](fuentes.json) y el detalle por zona, en [REVISION_50_ZONAS_2026-12-24.md](REVISION_50_ZONAS_2026-12-24.md).

## Archivos

| Archivo | Contenido |
| --- | --- |
| `traza.json` | Edificios, módulos, puentes y escaleras. **Es el archivo que se corrige a mano.** |
| `zonas.json` | Texto de las 50 zonas. |
| `fuentes.json` | Título, enlace y aporte de cada fuente. |
| `osm.json`, `referencia-aerea.json` | Contorno y caminos de OSM, referencias de cubiertas, copas y contraste por zona. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Encuadre, revisión, discrepancias y límites de uso. |
| `construir.mjs` | Genera todo lo demás. |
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

- Qué volumen es cada edificio, su rumbo y sus niveles.
- Dónde están el Auditorio Dr. Luis López Antúnez, la biblioteca, el quirófano y el anfiteatro. Tienen fuente, pero no se sabe en qué edificio.
- Cuántas aulas prefabricadas siguen en pie.
- El perímetro oficial, la posición de los accesos y el plano conjunto necesarios para sustituir la traza ilustrativa.
