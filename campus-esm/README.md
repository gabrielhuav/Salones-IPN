# ESM

Escuela Superior de Medicina del IPN, entre Plan de San Luis, Salvador Díaz Mirón, Avenida de los Maestros y Manuel Carpio, Casco de Santo Tomás, Ciudad de México. Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 133 zonas](../revision-100-zonas/eme/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. El muro inclinado de Gobierno, el auditorio y las azoteas siguen fotos públicas y la vista satelital, con medidas estimadas.

## Qué es aproximado

- **Aulas prefabricadas 61 y 72.** El croquis dibuja siete y nueve módulos sin rotular; la posición sale de ahí.
- **Fachadas** del Anexo Aulas, Bioterio, Cirugía, Talleres, Cafetería y módulos: no hallé foto exterior.
- **Cancha.** Microsoft detecta ahí una construcción. Falta confirmar si hoy tiene techumbre.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py esm
python3 casco-santo-tomas/esm.py --copas
node generador-planteles/construir-maqueta.mjs esm
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs esm
node generador-planteles/documentar.mjs esm
```
