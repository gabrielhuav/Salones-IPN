# ESEO

Escuela Superior de Enfermería y Obstetricia del IPN, en Prolongación de Carpio y Plan de Ayala, Casco de Santo Tomás, Ciudad de México. Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

La [revisión de 175 zonas](../revision-100-zonas/eeo/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. La fachada, la azotea con pista y el nombre siguen fotos públicas y la vista satelital, con medidas estimadas.

## Qué es aproximado

- **Niveles de Gobierno.** Los cuatro niveles se dedujeron de la superficie construida del plano. Los de Aulas sí están documentados.
- **Fachadas de Aulas, Gobierno y Auditorio.** No hallé foto exterior. Las del gimnasio, cuadrilátero, kiosco, cafetería, mantenimiento, caseta y CAE siguen las fotos oficiales.
- **Dos construcciones junto a la cancha.** Las detectó Google y el plano no las trae; quedan sin identificar.
- **Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.

## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py eseo
python3 casco-santo-tomas/eseo.py --copas
node generador-planteles/construir-maqueta.mjs eseo
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs eseo
node generador-planteles/documentar.mjs eseo
```
