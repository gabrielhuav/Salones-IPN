# CICS Unidad Milpa Alta

Maqueta 3D, plano 2D y croquis del Centro Interdisciplinario de Ciencias de la Salud, Unidad Milpa Alta.

> **Posiciones aproximadas.** No hay un plano público del plantel. Los nombres de los cinco edificios y el equipamiento tienen fuente. La posición, las medidas, el rumbo y qué volumen es cada edificio están por confirmar. No uses este mapa para medir ni para trazar rutas.

## Qué tiene fuente y qué no

| Tema | Con fuente | Aproximado o supuesto |
| --- | --- | --- |
| Edificios | Son cinco: Gobierno, Laboratorios, Clínicas, Metrología y Morfología. | Posición, tamaño, rumbo y niveles. Se dibujan planta baja y cuatro niveles, como en las fotos. |
| Fachadas | Paneles con nervios, ventanas de esquinas achaflanadas y columnas guinda o blancas, vistos en fotos oficiales. | Qué edificio tiene cada color de columna. |
| Exteriores | Puentes, explanada, fuente, asta, rampas, canchas con malla, cinco captadores de lluvia, lámparas solares, torre de telefonía, jardín etnobotánico y circuito biológico. | Lugar y medidas de cada uno. |
| Límite | El punto del plantel (SIC, ficha 3581). | El rectángulo de 400 × 320 m es de trabajo, no el lindero. No se dibuja barda porque no hay fuente. |
| Arbolado | Bosque de pinos y cipreses. | Cada árbol es ilustrativo: no hay conteo. |

Cada pieza de `maqueta.json` lleva su `certeza`: **documentado**, **foto** o **ilustrativo**. Las fuentes completas están en [fuentes.json](fuentes.json) y el detalle por zona, en [REVISION_50_ZONAS_2026-12-24.md](REVISION_50_ZONAS_2026-12-24.md).

## Archivos

| Archivo | Contenido |
| --- | --- |
| `traza.json` | Edificios, módulos, puentes y escaleras. **Es el archivo que se corrige a mano.** |
| `zonas.json` | Texto de las 50 zonas. |
| `fuentes.json` | Título, enlace y aporte de cada fuente. |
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

## Cuando se abran los dominios

| Dominio | Qué cambia |
| --- | --- |
| `overpass-api.de` o `api.openstreetmap.org` | Contorno real (way/673034514), huellas, rumbo, calles y canchas. |
| `server.arcgisonline.com` | Árboles, pasto, pavimento y tono de azoteas, como en los otros planteles. |

1. `node generador-planteles/descargar-osm.mjs cics-milpa-alta` guarda `osm.json`.
2. Se pasan las huellas a `traza.json` (`centro`, `largo`, `ancho` y `giro` de cada edificio) y se ajusta el terreno en `construir.mjs`.
3. Con imagen aérea, `muestreo-aereo.html` da los árboles y los tonos. Sólo se guardan datos derivados.
4. Se corren los comandos de «Regenerar».

## Pendiente de confirmar

- Qué volumen es cada edificio, su rumbo y sus niveles.
- Dónde están el Auditorio Dr. Luis López Antúnez, la biblioteca, el quirófano y el anfiteatro. Tienen fuente, pero no se sabe en qué edificio.
- Cuántas aulas prefabricadas siguen en pie.
- La app Android todavía no incluye este plantel.
