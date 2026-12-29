# ESCA Santo Tomás

Escuela Superior de Comercio y Administración del IPN, Unidad Santo Tomás, en Prolongación de Carpio, Casco de Santo Tomás, Ciudad de México. Incluye los edificios G y H de Posgrado. Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 148 zonas](../revision-100-zonas/ecs/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. La fachada del Edificio C, las torres de escalera, el nombre y la entrada siguen fotos públicas, con medidas estimadas.

## Qué es aproximado

- **Pasillos techados, jardines, plaza cívica y casetas.** La lámina está en perspectiva: se respeta su orden y se acomodan entre las huellas de OSM.
- **Contorno poniente.** OSM no incluye el Edificio H en el predio; ese tramo se trazó alrededor de su huella.
- **Frente sur.** OSM lleva el predio más al sur que la lámina. Las construcciones que ahí detectan Google y Microsoft quedan sin identificar.
- **Alturas** del Auditorio y de los cuerpos bajos: se leen en la lámina.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py esca-santo-tomas
python3 casco-santo-tomas/esca_santo_tomas.py --copas
node generador-planteles/construir-maqueta.mjs esca-santo-tomas
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs esca-santo-tomas
node generador-planteles/documentar.mjs esca-santo-tomas
```
