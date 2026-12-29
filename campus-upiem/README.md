# UPIEM · Instituto Politécnico Nacional

Mapa de la Unidad Profesional Interdisciplinaria de Energía y Movilidad, sobre la avenida Wilfrido Massieu.

La [revisión de 124 zonas](../revision-100-zonas/upm/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí salen el tono crema de los techos, los paneles solares y el muro con el nombre, con medidas estimadas.

## De dónde sale cada cosa

| Elemento | Fuente |
| --- | --- |
| Edificios, andadores, cajones, lindero y nueve árboles | [Planta de conjunto oficial](https://upiem.ipn.mx/assets/files/upiem/assets/img/plano-upiem.png) (RFI 09-17519-8, 6 526.56 m²). La lectura está en [plano-conjunto.json](plano-conjunto.json). |
| Posición y giro | Caminos de OpenStreetMap, comprobados contra huellas de Microsoft y Google. |
| Techos de lámina | [Diagnóstico ambiental de la escuela](https://www.dev.desarrolloweb.ipn.mx/assets/files/upiem/docs/comiteAmbiental/diagnostico-upiem.pdf). |
| Los demás árboles | Altura de dosel de 1 m de Meta y World Resources Institute, imagen del 10 de abril de 2020. |

## Qué es aproximado

- **Posición:** unos 2 m. Antes se estimaban 8 m; al compararla con las huellas de Microsoft y Google, ningún corrimiento ni giro coincide mejor que el actual. Las medidas internas tienen un error cercano a 0.2 m.
- **Fachadas:** ilustrativas. No se encontró ninguna foto de la escuela.
- **Niveles:** la planta no los da; se dibuja uno.

## Qué falta

- Fotos o una visita para confirmar fachadas y niveles.

## Archivos

- [Mapa web](index.html) · [Mapa móvil y lista de edificios](MAPA_MOVIL.md) · [Revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md)
- [Identificación](correspondencia.json) · [Extracto de OSM](osm.json) · [Límites de las zonas](zonas-50.json)
- [Detalle por piezas](detalle-50-zonas.json), que escribe [detalle-50-zonas.mjs](detalle-50-zonas.mjs) · [Árboles medidos](referencia-aerea.json)

Los archivos se regeneran con [generador-planteles](../generador-planteles/README.md), no a mano. Datos de OpenStreetMap, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap, leídos en Overture Maps 2026-12-16.0. Altura de dosel de Meta y World Resources Institute bajo CC BY 4.0. Google Maps se usó sólo para mirar: ninguna huella, medida ni nombre sale de ahí. No se guarda ninguna fotografía del IPN.
