# ENMyH · Fuentes y seguimiento

El [README](README.md#fuentes) identifica el plano y las fotos oficiales, las huellas de Overture Maps y el contraste con Google Open Buildings. La [revisión del 24 de diciembre](REVISION_50_ZONAS_2026-12-24.md) documenta la versión inicial de las 50 zonas.

## Seguimiento del 27 de diciembre de 2026

Se completó el [muestreo de Esri World Imagery z19](referencia-aerea.json) (Esri, Vantor, Earthstar Geographics y GIS User Community). El [generador](../generador-planteles/muestreo-aereo.js) aplicó un desfase de 6.5 m al este y 3 m al norte sólo al consultar la imagen. Las huellas y la georreferencia se conservan.

- **Arbolado y suelo.** De 174 copas estimadas, la [maqueta](maqueta.json) conserva 159 en 38 de las [50 zonas](../generador-planteles/CONTRASTE_POR_ZONA.md#enmyh). Sustituyen a los 49 árboles ilustrativos del README. Los 34 árboles de OSM se cuentan aparte. Se estimaron 18 áreas de pasto y 25 de pavimento.
- **Azoteas.** Se obtuvo un tono para 17 de las 24 construcciones. Quedaron sin muestra fiable el Almacén, el Aula 30, el Bioterio, el área de bombas, las dos casetas y Mantenimiento.
- **Pendientes de campo.** En Z04 se detectaron ocho copas, pasto y pavimento. Falta comprobar si hay construcciones bajo el arbolado. En Z14–Z15 sigue por confirmar la posible techumbre de 415 m² detectada por Microsoft y si la cancha es de tenis (OSM) o de basquetbol (plano oficial).

El alta en Android ya se completó. El [mapa móvil](MAPA_MOVIL.md) ofrece Mapa, 2D y 3D, sin rutas ni reconocimiento.
