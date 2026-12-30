# UPIIG Guanajuato

Mapa de la Unidad Profesional Interdisciplinaria de Ingeniería, Campus Guanajuato, del IPN, en Av. Mineral de Valenciana 200, Fracc. Industrial Puerto Interior, Silao de la Victoria. Abre [el croquis](index.html) para buscar un lugar en planta o en relieve, o [el visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

| Archivo | Contenido |
| --- | --- |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, qué es aproximado y qué falta. |
| [ZONAS_50.md](ZONAS_50.md) | Las 50 zonas: qué hay, su fuente y si es exacto o aproximado. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [arquitectura.json](arquitectura.json) | Edificios y piezas con forma propia, cada una con su certeza y su fuente. |
| [observar.py](observar.py) y [preparar.py](preparar.py) | Reproducen las medidas y los datos. |

La [revisión de 118 zonas](../revision-100-zonas/upg/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py upiig 2026-12-16.0     # osm.json
python3 campus-upiig/observar.py                                         # observado.json
python3 campus-upiig/preparar.py
node generador-planteles/construir-maqueta.mjs upiig
node generador-planteles/zonas.mjs upiig
NODO_GL=<carpeta> xvfb-run -a node generador-planteles/exportar-nodo.mjs upiig   # o el botón Exportar del visor
node generador-planteles/documentar.mjs upiig
node generador-planteles/construir-visor.mjs && node sitio-web/construir.mjs
node verificar-planteles-ipn.mjs && node sitio-web/verificar.mjs
```

Con un plano oficial o una visita: cambiar `ident` y `pistas` en `preparar.py` y repetir desde ahí.
