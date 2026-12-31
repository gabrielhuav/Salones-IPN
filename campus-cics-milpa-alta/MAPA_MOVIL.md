# CICS Milpa Alta en Android y la web

El mapa muestra los cinco edificios documentados y seis construcciones bajas en su lugar, con huellas de datos abiertos. Los exteriores son aproximados. No hay rutas.

## De dónde sale cada cosa

- **Huellas.** [Google Open Buildings v3](https://sites.research.google/gr/open-buildings/), celda S2 85d, CC BY 4.0: [huellas-google.json](huellas-google.json). La confianza de los cinco edificios va de 0,93 a 0,95. El dato no trae nombres.
- **Nombres.** Rótulos públicos de Google Maps, consultados sólo para leer. Falta confirmarlos en el plantel.
- **Contraste.** El centro de las cinco cubiertas vistas en [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) el 27 de diciembre cae dentro de las cinco huellas. `verificar-traza.mjs` lo comprueba.
- **Vías.** La carretera de entrada ([673035268](https://www.openstreetmap.org/way/673035268)) y su ramal ([861038641](https://www.openstreetmap.org/way/861038641)) son de OpenStreetMap. Ancho aproximado.
- **Copas.** Las del bosque salen de Esri; las arboledas entre edificios son ilustrativas.
- **A ojo.** Explanada, patios, canchas, estacionamientos, jardín etnobotánico y veredas de terracería.

## Cubiertas vistas en Esri

Coordenadas desde el origen anterior, `[19.0791722, -98.9584185]`.

| Referencia visual | x en metros | z en metros | Mediana |
| --- | ---: | ---: | --- |
| Poniente | −158 a −127 | −182 a −132 | `#a69170` |
| Centro | −79 a −49 | −140 a −107 | `#a28d6c` |
| Noreste | −28 a 2 | −164 a −132 | `#a08f6e` |
| Sureste del grupo | −55 a −25 | −89 a −57 | `#a28e6d` |
| Sur | −84 a −54 | 64 a 96 | `#a6916f` |

## Encuadre y reproducción

El origen pasó a `[19.0795675, -98.9588938]`, 50 m al poniente y 44 m al norte del anterior, para que quepan los cinco edificios. x va al este y z al sur. El plano cubre x de −190 a 190 m y z de −193 a 193 m a 4 px/m, en 1 520 × 1 544 px. No se ha medido el error absoluto en campo.

El contraste se hizo a z18, columnas 59011–59014 y filas 116913–116916 de Web Mercator, a unos 0,56 m/px. Se usó desplazamiento cero. [muestreo.mjs](muestreo.mjs) calcula el porcentaje de posiciones con predominio de verde en una cuadrícula de 1 m. La vegetación seca, las sombras y el paralaje de los techos limitan esa interpretación. La fecha de toma de la imagen se desconoce. Se guardan [datos derivados](referencia-aerea.json), sin teselas ni fotografías.

El [generador del plantel](construir.mjs) conserva los IDs de los edificios al generar el croquis y la maqueta. El [procedimiento de exportación](README.md#regenerar) produce `CICS_Milpa_Alta_IPN.glb`, `plano_2d.png` y sus variantes sin marca. La app carga el GLB con marca, las dos variantes del plano y la georreferencia.

Fuentes cartográficas de Esri, Vantor, Earthstar Geographics y GIS User Community, y datos © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL 1.0. El [inventario de fuentes](fuentes.json) documenta también fotografías y memorias institucionales.
