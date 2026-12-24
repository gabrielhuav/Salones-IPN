# ESCA Santo Tomás

Escuela Superior de Comercio y Administración, Unidad Santo Tomás, en Prolongación de Carpio, Unidad Profesional Lázaro Cárdenas, Casco de Santo Tomás, Miguel Hidalgo, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve.

**Estado:** croquis e inventario listos. El mapa móvil 3D (GLB, planos PNG y georreferencia) está pendiente de las huellas de OpenStreetMap y de la imagen aérea.

## Fuentes

- [Instalaciones de la ESCA Santo Tomás](https://www.escasto.ipn.mx/conocenos/instalaciones.html): plano de zonificación en perspectiva, foto de cada edificio y directorio por piso.
- [Memoria del programa de licenciatura, CGFIE](https://www.siie.cgfie.ipn.mx/_documents/pdf_programas/EscaST.pdf): 74 aulas de licenciatura, 20 de posgrado, cinco auditorios, aforos y áreas deportivas.
- [Guía CDMX del IPN, campus Santo Tomás](https://www.dev.desarrolloweb.ipn.mx/assets/files/riv/docs/2025/MapaIPN/unidades-ipn-cdmx-ipn.pdf): posición de la escuela entre calles y vecinos.

Consulta del 24 de diciembre de 2026. Las láminas y fotos no se guardan en el repositorio.

## Cómo leer el croquis

- La lámina es una vista en perspectiva sin escala. El suelo se llevó a planta con las cuatro esquinas del predio y la proporción de la cancha, supuesta de 28 × 15 m.
- La lámina no respeta un solo punto de fuga, así que los cuerpos rectos se dibujan en ángulo recto. Es un supuesto. Las posiciones relativas sí salen de la lámina.
- El sur queda abajo. Se deduce del domicilio sobre Prolongación de Carpio y del mapa general del campus; la lámina no trae norte.
- Las alturas distinguen volúmenes; no son medidas.

## Inventario de edificios

17 volúmenes: 10 con nombre o número oficial y 7 sin identificar.

| ID | Nombre | Niveles | Origen de los niveles |
| --- | --- | ---: | --- |
| `edificio-a` | Edificio A | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA. |
| `edificio-b` | Edificio B | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA. |
| `edificio-c` | Edificio C, Gobierno | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA. |
| `edificio-d` | Edificio D | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA. |
| `edificio-e` | Edificio E | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA. |
| `edificio-f` | Edificio F | 3 | Planta baja y dos pisos. Directorio de instalaciones de la ESCA. |
| `edificio-g` | Edificio G, Posgrado | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA. |
| `edificio-h` | Edificio H, Posgrado | 4 | Planta baja y tres pisos. Directorio de instalaciones de la ESCA. |
| `auditorio` | Auditorio Principal Armando Cuspinera | 2 | Altura dibujada en la lámina; por confirmar. |
| `biblioteca` | Biblioteca | 1 | Un nivel dibujado en la lámina. |
| `cuerpo-d` | Cuerpo bajo junto a D (sin identificar) | 1 | Un nivel dibujado en la lámina. |
| `cuerpo-patio` | Cuerpo bajo del patio D y B (sin identificar) | 1 | Un nivel dibujado en la lámina. |
| `cuerpo-b-a` | Cuerpo entre A y B (sin identificar) | 1 | Altura dibujada en la lámina; por confirmar. |
| `caseta-1` | Caseta 1 (sin identificar) | 1 | Un nivel dibujado en la lámina. |
| `caseta-2` | Caseta 2 (sin identificar) | 1 | Un nivel dibujado en la lámina. |
| `caseta-3` | Caseta 3 (sin identificar) | 1 | Un nivel dibujado en la lámina. |
| `caseta-4` | Caseta 4 (sin identificar) | 1 | Un nivel dibujado en la lámina. |

Los usos por piso y los rasgos de fachada que servirán para la maqueta están en el campo `detalle` de [mapa.js](mapa.js).

## Revisión por 50 zonas

[Registro de las 50 zonas](REVISION_50_ZONAS.md): qué hay en cada una, cuánto está edificado y qué falta.

## Por confirmar

- La memoria del programa cuenta siete edificios, de la A a la G; la página de instalaciones ya incluye el H.
- La memoria ubica una alberca detrás de F y G que la lámina no dibuja.
- Medidas reales, altura del Auditorio y uso de tres cuerpos sin letra.
