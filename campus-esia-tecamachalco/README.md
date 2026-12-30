# ESIA Tecamachalco

Mapa de la Escuela Superior de Ingeniería y Arquitectura, Unidad Tecamachalco, del IPN, en avenida Fuente de los Leones 28, Naucalpan, Estado de México. Abre [el croquis](index.html) para buscar un lugar en planta o en relieve, o [el visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

| Archivo | Contenido |
| --- | --- |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato y qué se dejó fuera. |
| [REVISION_50_ZONAS_2026-12-24.md](REVISION_50_ZONAS_2026-12-24.md) | Registro por zona: qué hay, qué se hizo, con qué fuente y qué falta. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [arquitectura.json](arquitectura.json) | Edificios y piezas con forma propia, cada una con su certeza y su fuente. |
| [preparar.py](preparar.py) y [registro_zonas.py](registro_zonas.py) | Reproducen los datos y el registro. |

La [revisión de 130 zonas](../revision-100-zonas/etc/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py esia-tecamachalco   # osm.json
python3 campus-esia-tecamachalco/preparar.py
node generador-planteles/construir-maqueta.mjs esia-tecamachalco
node generador-planteles/servidor.mjs                                 # Exportar GLB y PNG desde el visor
python3 campus-esia-tecamachalco/preparar.py                          # cuenta los árboles ya colocados por zona
python3 campus-esia-tecamachalco/registro_zonas.py
node generador-planteles/documentar.mjs esia-tecamachalco
node generador-planteles/construir-visor.mjs && node sitio-web/construir.mjs
node verificar-planteles-ipn.mjs && node sitio-web/verificar.mjs
```
