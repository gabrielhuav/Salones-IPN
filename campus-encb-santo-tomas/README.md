# ENCB Santo Tomás

Escuela Nacional de Ciencias Biológicas del IPN, Unidad Lázaro Cárdenas, en Prolongación de Carpio y Plan de Ayala, Casco de Santo Tomás, Ciudad de México. Son dos manzanas unidas por un puente peatonal. Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 124 zonas](../revision-100-zonas/ens/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. La estructura blanca de tubos, la entrada y los techos siguen fotos públicas y la vista satelital, con medidas estimadas.

## Qué es aproximado

- **Niveles.** Sólo constan los de los edificios 4, 6 y 37. Los demás son una estimación y falta verlos en sitio.
- **Fachadas.** No hallé fotografías exteriores utilizables: todas son genéricas.
- **Construcciones chicas** (2, 3, 13, 17, 20 a 24, 30, 31, 34, 35, 39, 43, 45, 46, 47 y 51): su huella sale del plano, con un error medio de 3 m. Algunas se corrieron para no quedar fuera del lindero.
- **Estacionamientos y sombrillas del plano.** El plano sólo pone una marca; el acomodo es supuesto. La marca 6 no se dibuja, porque cae sobre la huella del edificio 52.
- **Jardines.** El plano no los pinta; se supone suelo verde donde hay árboles.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py encb-santo-tomas
python3 casco-santo-tomas/encb_santo_tomas.py --copas
node generador-planteles/construir-maqueta.mjs encb-santo-tomas
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs encb-santo-tomas
node generador-planteles/documentar.mjs encb-santo-tomas
```
