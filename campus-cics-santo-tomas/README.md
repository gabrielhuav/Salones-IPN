# CICS Santo Tomás

Centro Interdisciplinario de Ciencias de la Salud del IPN, Unidad Santo Tomás, en Avenida de los Maestros y Calzada de los Gallos, Ciudad de México. Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 130 zonas](../revision-100-zonas/cst/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen la entrada, los techos con pliegues, los pasos techados, los patios y los tonos.

## Qué es aproximado

- **Contorno norte.** OSM deja fuera los edificios A, B y C; ese tramo sale del plano.
- **Niveles** de F, H, I, J y K: ninguna fuente los da.
- **Edificio J.** Su lugar exacto junto al lindero oriente queda por confirmar.
- **Jardines.** El plano no los pinta; se supone suelo verde donde hay árboles.
- **Fachadas**, salvo la del Edificio D y la del pórtico.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py cics-santo-tomas
python3 casco-santo-tomas/cics_santo_tomas.py --copas
node generador-planteles/construir-maqueta.mjs cics-santo-tomas
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs cics-santo-tomas
node generador-planteles/documentar.mjs cics-santo-tomas
```
