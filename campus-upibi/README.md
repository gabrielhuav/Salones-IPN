# UPIBI

Croquis de la Unidad Profesional Interdisciplinaria de Biotecnología del IPN, en avenida Acueducto s/n, Barrio La Laguna Ticomán, Gustavo A. Madero, Ciudad de México. Abrir [el visor](index.html) para seleccionar un lugar en planta o en relieve.

La [revisión de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md) permite buscar un aula, un servicio o un sector por edificio. Incluye la correspondencia entre los números para visitantes y las claves técnicas, los locales de planta baja identificados en el plano de Aulas y la comprobación de la ubicación de la biblioteca.

La [revisión de 124 zonas](../revision-100-zonas/upb/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Referencias del plano

| Clave | Lugar | Cómo reconocerlo |
| --- | --- | --- |
| 1 | Gobierno | Junto al estacionamiento norte. La biblioteca, Gestión Escolar, el consultorio médico y el auditorio están en planta baja. |
| 2 | Laboratorios de Ciencia Básica | Edificio alargado entre Gobierno y Aulas, con un patio en el extremo oriente. |
| 3 | Aulas 1 a 26 | Dos cuerpos con patios, paralelos a Laboratorios. |
| 4 | Planta Piloto | Nave al suroeste de Aulas. Alberga los laboratorios avanzados. |
| 5 | Aulas provisionales 27 a 32 | La clave pública agrupa los módulos de infraestructura 61 y 62. |
| 6 | Talleres y CAE | El plano de Talleres identifica al centro el CAE Carlos Casas Campillo. |
| A | Acceso vehicular | Entrada norte por avenida Acueducto. |
| B | Campo deportivo | Campo de futbol al norte de las canchas. |
| C | Canchas | Basquetbol, frontenis y voleibol al este de la pista. |
| D | Estacionamiento | Al oeste de Gobierno y Laboratorios. |

## Fuente y alcance

El [directorio de instalaciones de UPIBI](https://www.upibi.ipn.mx/conocenos/instalaciones.html) y el [plano de ubicación](https://upibi.ipn.mx/assets/files/upibi/assets/uploads/mapaubicacion_600x600_transformed_1.jpeg) identifican los edificios 1 a 6. En la lámina consultada el 27 de diciembre de 2026, Laboratorios y Aulas se extienden en paralelo. Las letras A–D son referencias propias del croquis web.

El [croquis](mapa.js) usa los contornos exteriores de la [maqueta](maqueta.json), con el norte arriba. Cada metro de la maqueta equivale a 0.4 unidades del marco de 600 × 270. El origen de la maqueta cae en (300, 135) del croquis. Las huellas y el predio proceden de [OpenStreetMap](osm.json), © colaboradores de OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). La [revisión por zonas](REVISION_50_ZONAS_DETALLE_2026-12-24.md) documenta los exteriores y el uso de Esri World Imagery.

El croquis reúne los cinco cuerpos de Laboratorios y los dos de Aulas en un polígono por edificio. La maqueta conserva los once identificadores de OSM asociados a los seis edificios y los patios interiores. El CIIEMAD aparece como referencia de fondo. Las alturas del relieve son esquemáticas. Falta confirmar en sitio los niveles de Talleres, los accesos y el reparto de las aulas provisionales entre los módulos 61 y 62.

## Comprobación

Después de regenerar la maqueta con `node generador-planteles/construir-maqueta.mjs upibi`, ejecutar `node campus-upibi/verificar-detalle.mjs`. Comprueba los diez destinos, la correspondencia de las alas y sus rótulos, el predio, el arbolado y el detalle de las 50 zonas.

## Mapa móvil

La app Android muestra este plantel en las vistas Mapa, 2D y 3D con huellas de OpenStreetMap y los identificadores de este croquis. [Fuentes, identificación y pendientes del mapa móvil](MAPA_MOVIL.md) · [Detalle por 50 zonas, fuentes y pendientes](REVISION_50_ZONAS_DETALLE_2026-12-24.md)
