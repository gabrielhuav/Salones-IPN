# ESIQIE · Instituto Politécnico Nacional

**Preparada, sin mapa todavía.** Faltan las huellas de sus edificios principales.

## Edificios según el [directorio oficial de 2026](https://www.ipn.mx/assets/files/esiqie/docs/conocenos/directorio/derectorio-esiqie/directorio-esiqie-2026-2-18052026-1.pdf)

| Edificio | Uso | Huella |
| --- | --- | --- |
| 6 | Laboratorios de Ingeniería Eléctrica y Electrónica, Electromagnetismo y Corrosión; Ciencias Básicas | Sí: way/293804730 |
| 7 | Aulas de profesores de Ingeniería Química Industrial | **Falta** |
| 8 | Laboratorio de Corrosión, aulas de Seis Sigma y Gas Natural | **Falta** |
| Z5 y Z6 | Laboratorios de química, polímeros, metalurgia y posgrado | Sí: tramo norte de way/293805608; falta el corte entre secciones |
| Metalurgia, CEPROMIM y Operaciones Unitarias | Laboratorios pesados. El directorio no dice en qué edificio están | **Falta** |

## Qué está listo

- Límites en [planteles-pendientes.json](../generador-planteles/planteles-pendientes.json): no se enciman con ESIME, ESIT, ESFM ni ESIA. Son de trabajo, no un lindero.
- [50 zonas](zonas-50.json) dentro del predio y [lista de revisión](REVISION_50_ZONAS_2026-12-24.md).
- [Identificación](correspondencia.json) de lo que ya tiene huella.

## Qué falta para dibujarla

Acceso a `overpass-api.de` y ejecutar `node generador-planteles/descargar-osm.mjs esiqie`. No se dibujaron copias de los edificios vecinos para rellenar los huecos.
