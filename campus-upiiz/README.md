# UPIIZ

Plano 2D, maqueta 3D y croquis web de la Unidad Profesional Interdisciplinaria de Ingeniería, Campus Zacatecas, del IPN. Calle Circuito del Gato 202, Ciudad Administrativa, 98160 Zacatecas, Zac.

**Las 50 zonas se compararon con satélite a 10 m por píxel, no con imagen aérea.** Las fachadas y varias alturas son aproximadas. [FUENTES.md](FUENTES.md) separa lo que tiene fuente de lo que se supuso.

| Archivo | Contenido |
| --- | --- |
| [index.html](index.html) y `mapa.js` | Croquis web con planta y relieve |
| `UPIIZ_IPN.glb`, `plano_2d.png` y sus versiones `_sin_marca` | Exportaciones |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Construcciones, niveles y pendientes |
| [REVISION_50_ZONAS_2026-12-24.md](REVISION_50_ZONAS_2026-12-24.md) | Registro de cada zona |
| `osm.json`, `satelite.json` | Datos de entrada |
| `correspondencia.json`, `referencia-aerea.json`, `arquitectura.json`, `zonas.json` | Datos derivados |

## Cómo se genera

```bash
python3 campus-upiiz/preparar.py                          # correspondencia, tonos, piezas y croquis
node generador-planteles/construir-maqueta.mjs upiiz      # maqueta y georreferencia
node campus-upiiz/dividir-zonas.mjs upiiz                 # 50 zonas de igual superficie
python3 campus-upiiz/registro_zonas.py                    # registro y mapa de zonas
node generador-planteles/documentar.mjs upiiz
node generador-planteles/construir-visor.mjs
node sitio-web/construir.mjs
```

Los GLB y los PNG se exportan como explica [el generador](../generador-planteles/README.md). `leer_satelite.py` vuelve a leer las imágenes de satélite y escribe `satelite.json`; necesita NumPy y Requests.

## Qué falta

- Contrastar las 50 zonas con imagen aérea de alta resolución.
- Ver el croquis oficial y las fotografías del IPN para nombres, puertas y fachadas.
- Confirmar en visita niveles, desniveles y las 12 construcciones sin nombre.
- Añadir el plantel a la app Android.
