# ENBA · Fuentes y seguimiento

El [README](README.md#fuentes) documenta el croquis y las fotos oficiales, las huellas de Overture Maps y el contraste con Google Open Buildings. La [revisión del 24 de diciembre](REVISION_50_ZONAS_2026-12-24.md) conserva los resultados iniciales por zona.

## Seguimiento del 27 de diciembre de 2026

La [referencia aérea](referencia-aerea.json) procede de Esri World Imagery z19 (Esri, Vantor, Earthstar Geographics y GIS User Community). El [muestreo](../generador-planteles/muestreo-aereo.js) desplazó la consulta 0.5 m al este y 1.5 m al norte. Se conservaron las huellas, el encuadre y la georreferencia.

- **Arbolado.** Los centros de las 20 copas estimadas se distribuyen en 15 de las [50 zonas](zonas.json). Tras aplicar las separaciones del generador, la [maqueta](maqueta.json) representa 19 árboles en 14 zonas, en sustitución de los 14 del croquis. En Z15 se conservó una de dos copas. Un centro pasó de Z39 a Z40 y otro de Z46 a Z47.
- **Azoteas.** Se estimaron los tonos de Gobierno, Aulas, Biblioteca y Almacén. Siguen sin tono fiable el Salón de deporte (Z14–Z15) y la caseta de vigilancia (Z48–Z49).
- **Suelo y pendientes.** Se estimaron dos áreas de pasto y seis de pavimento. En Z30 se detectaron pavimento y una copa. Falta comprobar si hay construcciones bajo la vegetación, verificar las detecciones omitidas en Z05 y Z24 e identificar el objeto de Z29. Siguen pendientes las mediciones de campo de la revisión inicial.

El muestreo y el alta en la app ya se completaron. [Android incluye ENBA](../app-kmp/androidApp/build.gradle.kts) con Mapa, 2D y 3D, sin rutas ni reconocimiento.
