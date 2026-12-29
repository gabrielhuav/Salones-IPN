# CICS Milpa Alta en Android y la web

El mapa presenta la arquitectura de los cinco edificios documentados y siete módulos de servicio. **La distribución es ilustrativa.** Al contrastarla con Esri el 27 de diciembre de 2026 se vieron diferencias de más de 100 m entre sectores del esquema y las construcciones visibles. No hay rutas ni asignación fiable de un nombre a cada huella.

## Qué se pudo corregir

- El tramo poniente de la [vía de servicio de OpenStreetMap](https://www.openstreetmap.org/way/861038641) se dibuja desde el margen del área de trabajo hasta el talud de la plataforma. El eje de 65,6 m se conserva en el croquis, la maqueta y las exportaciones. El ancho de 5 m es aproximado. El dato no indica si la vía es de acceso público.
- En [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) se estimaron 1 330 copas candidatas. Se usaron 249 en el bosque exterior, dentro del contorno OSM y sin invadir caminos, cubiertas, zonas deportivas, estacionamiento ni piezas del esquema. Las otras 134 copas corresponden a jardinería, hileras y árboles ilustrativos. No representan un censo.
- Para los cinco edificios principales se usa el tono común `#a88981`. Se calculó la mediana de cada canal en cinco ventanas de azotea, dejando fuera los cuatro píxeles perimetrales. La mediana de las cinco muestras evita asociar un color individual con un edificio aún sin identificar.

## Qué permanece esquemático

El [contorno de OSM](https://www.openstreetmap.org/way/673034514) rebasa el recorte al norte, al oeste y al sur. En el sureste, cinco celdas del rectángulo de trabajo quedan enteramente fuera del contorno. La consulta de Overpass del 27 de diciembre no devolvió huellas de edificios. El [registro por zonas](REVISION_50_ZONAS_2026-12-24.md) separa la superficie dentro del contorno, el porcentaje de verde y las referencias observadas de la descripción del esquema.

En la imagen se distinguen tres cuerpos próximos unidos por pasos, otro separado al sur y una cubierta rectangular al poniente. Esta última llega hasta unos 7 m más al norte del límite del PNG. Las canchas visibles quedan al norte del esquema. Por eso se mantienen las posiciones ilustrativas y sus identificadores hasta contar con una correspondencia fiable y revisar el encuadre, los puentes, las escaleras, las terrazas y los accesos en conjunto.

| Referencia visual | x en metros | z en metros | Mediana |
| --- | ---: | ---: | --- |
| Poniente | −158 a −127 | −182 a −132 | `#a69170` |
| Centro | −79 a −49 | −140 a −107 | `#a28d6c` |
| Noreste | −28 a 2 | −164 a −132 | `#a08f6e` |
| Sureste del grupo | −55 a −25 | −89 a −57 | `#a28e6d` |
| Sur | −84 a −54 | 64 a 96 | `#a6916f` |

El 29 de diciembre de 2026 los rótulos de Google Maps, consultados sólo para mirar, dieron nombre a esas cubiertas: poniente es Gobierno; centro, Clínicas; noreste, Laboratorios; sureste, Morfología, y sur, Metrología. La biblioteca y los quirófanos son construcciones bajas al oriente de Morfología. El modelo no se ha reacomodado.

## Encuadre y reproducción

Se conserva el origen `[19.0791722, -98.9584185]`, con x al este y z al sur. El plano cubre x de −215 a 215 m y z de −175 a 175 m a 4 px/m, en 1 720 × 1 400 px. Las tres esquinas y la calibración de [georreferencia.json](georreferencia.json) no cambiaron. No se ha medido el error absoluto en campo.

El contraste se hizo a z18, columnas 59011–59014 y filas 116913–116916 de Web Mercator, a unos 0,56 m/px. Se usó desplazamiento cero. [muestreo.mjs](muestreo.mjs) calcula el porcentaje de posiciones con predominio de verde en una cuadrícula de 1 m. La vegetación seca, las sombras y el paralaje de los techos limitan esa interpretación. La fecha de toma de la imagen se desconoce. Se guardan [datos derivados](referencia-aerea.json), sin teselas ni fotografías.

El [generador del plantel](construir.mjs) conserva los IDs de los edificios al generar el croquis y la maqueta. El [procedimiento de exportación](README.md#regenerar) produce `CICS_Milpa_Alta_IPN.glb`, `plano_2d.png` y sus variantes sin marca. La app carga el GLB con marca, las dos variantes del plano y la georreferencia.

Fuentes cartográficas de Esri, Vantor, Earthstar Geographics y GIS User Community, y datos © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL 1.0. El [inventario de fuentes](fuentes.json) documenta también fotografías y memorias institucionales.
