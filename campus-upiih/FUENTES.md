# UPIIH · fuentes

Consulta del 23 y 24 de diciembre de 2026. Las fotos y el croquis del IPN no se copian al repositorio.

| Clave | Fuente | Qué aporta | Qué no aporta |
| --- | --- | --- | --- |
| F1 | [Programa Interno de Protección Civil 2024-2025, CECyT 16 «Hidalgo», IPN](https://www.test.desarrolloweb.ipn.mx/assets/files/cecyt16/docs/2024/Proteccion%20Civil/programa-interno-pc-2024-25.pdf) | Croquis del conjunto (fig. 5.1), niveles y uso de cada edificio (tabla 1), foto aérea oblicua (fig. 3.2) y fotos a nivel de calle (figs. 3.3 a 3.12) | Medidas, cotas del terreno y lindero del predio |
| F2 | OpenStreetMap, © sus colaboradores, [ODbL 1.0](https://www.openstreetmap.org/copyright). Centros de 13 objetos vistos en [sus fichas de Mapcarta](https://mapcarta.com/W731794876) | Coordenadas de los ocho edificios, el arcotecho, las canchas y la Cafetería UPIIH; algunas alturas | Huellas: la ficha sólo da el centro |
| F3 | [La Jornada, 13 de julio de 2021](https://www.jornada.com.mx/notas/2021/07/13/estados/desde-hace-2-anos-el-ipn-pachuca-sufre-robos-de-equipo-especializado/) | Predio de 60 ha, barda inconclusa en esa fecha, paneles solares retirados del Edificio 5 | Planos |

## Lo que no se usó

- **Google Maps.** Sus condiciones no permiten calcarlo. Las figuras 1.1 y 3.1 del documento del IPN son capturas de Google Maps y tampoco se usaron.
- **Esri World Imagery, Overpass, la API de OpenStreetMap y el sitio de la UPIIH.** No se pudieron consultar desde el entorno de trabajo.

## Cómo se colocó el conjunto

1. El croquis se llevó a metros con una escala y un desplazamiento, sin giro, ajustados a los centros de los ocho edificios en OpenStreetMap. Error medio cuadrático: 2.58 m. El mayor es de 3.23 m, en el Edificio 2.
2. La foto aérea oblicua se rectificó sobre el croquis con 19 puntos. Error medio cuadrático: 3.1 m. Sirvió para lo que el croquis no dibuja.
3. El proceso está en [georreferenciar.mjs](georreferenciar.mjs) y los puntos en [control.json](control.json).

Son errores internos del ajuste. La exactitud absoluta depende de OpenStreetMap y no se contrastó con imagen aérea ni en campo.

## Pendientes

- Lindero del predio de 60 ha. El modelo sólo cubre lo construido.
- Huella de la Cafetería UPIIH, a unos 410 m al noreste. Queda fuera del modelo; `maqueta.json` guarda su centro.
- Desniveles. El terreno se dibuja plano, aunque las fotos muestran terrazas.
- Posición y tamaño del taller de ISISA, las casetas, la velaria y la vigilancia.
- Arbolado real y tono de azoteas. El matorral es ilustrativo.
- Visita de campo para confirmar accesos, niveles y nombres.
