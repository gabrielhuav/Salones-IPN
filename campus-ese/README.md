# ESE

Escuela Superior de Economía del IPN, en Plan de Agua Prieta, Casco de Santo Tomás, Ciudad de México. Incluye su Sección de Posgrado (Edificio J). Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 127 zonas](../revision-100-zonas/esn/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen la fachada de Gobierno, Posgrado, las canchas y los tonos.

## Qué es aproximado

- **Contorno norte.** OSM no incluye Posgrado en el predio; ese tramo sale del plano.
- **Techumbre de las canchas.** El contraste del 27 de diciembre mostró las canchas abiertas. Se retiró la cubierta supuesta.
- **Fachadas** de Almacenes, Cafetería, Usos Múltiples, Auditorio y módulos: no hallé foto exterior.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py ese
python3 casco-santo-tomas/ese.py --copas
node generador-planteles/construir-maqueta.mjs ese
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs ese
node generador-planteles/documentar.mjs ese
```
