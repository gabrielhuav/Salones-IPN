# UPIIP Palenque (`UPA`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **55 encuadres** (`M01–M55`) · **127/127 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **55 encuadres** (`S01–S55`) · **127/127 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-upiip/plano_2d.png`
1. **Dos estacionamientos de terracería no mapeados (`S13`, `S14`, `S54`):** al este de los edificios diagonales NE hay un estacionamiento de grava con ~17–18 vehículos, y al oeste del acceso junto a la carretera 199 (junto al techo estriado) otro estacionamiento informal con ~15 autos; `plano_2d.png` muestra ambas áreas como pasto/verde.
2. **Edificio circular (`S27`, `S28`, `S37`, `S38`):** exhibe dos secciones trapezoidales rojizas/terracota en la azotea, letras blancas en el césped interior (`IPN` legible en SO) y rampas/andadores curvos exteriores al SE, frente a los 2 volúmenes grises y jardín liso de `plano_2d.png`.
3. **Celosías, pérgolas y puentes (`S12–S18`, `S25`, `S26`, `S30`, `S31`, `S34–S43`, `S54`):** las naves sur y edificios curvos presentan franjas norte policromáticas/celosías inclinadas y junta gris diagonal; el edificio NE tiene 2 equipos blancos NO y extremo reticulado/pergolado; cruza un puente peatonal techado sobre la carretera federal 199.
4. **Canchas y campo de béisbol (`S01`, `S02`, `S07–S10`):** la cancha de fútbol es pasto desgastado con 2 porterías blancas y caseta blanca SE; la plancha de usos múltiples muestra líneas de dos canchas (básquet con tableros); el campo de béisbol no presenta diamante naranja ni curva semicircular marcados.
5. **Bosque oeste, estacionamiento sur y selva (`S21`, `S22`, `S39`, `S40`, `S44–S53`):** en el bosque oeste hay una estructura reticular (~12 claros) conectada por sendero; al sur del edificio curvo SE aparecen estructura oxidada naranja y losa con maleza; el estacionamiento sur tiene cajones marcados (~20 autos) y la selva perimetral es mucho más densa que en `plano_2d.png`.
6. **Cobertura vectorial en `Mapa` (`M01–M35`):** Google Maps carece de calles/huellas vectoriales en el interior rural del predio (solo renderiza pin IMSS, `UPIIP` en `M36`, acceso/edificios en `M36–M42`, `M46–M49`, `M54–M55` y la carretera federal 199).

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Estacionamiento de grava al oriente de los edificios diagonales y autos sobre la franja de tierra junto a la carretera 199. |
| 2 | Aplicado | Dos secciones terracota en la azotea del edificio anular y letras IPN en el pasto. Los andadores curvos del suroriente ya estaban. |
| 3 | Aplicado en parte | Celosía de colores al norte de las naves del sur y del edificio curvo, junta gris en S1 y dos equipos en N4. La pérgola de N5 ya estaba. El puente peatonal techado cruza la carretera fuera del predio y no se dibuja. |
| 4 | Aplicado | Porterías, pasto gastado y caseta en la cancha de futbol; líneas y tableros de dos canchas; el campo de beisbol queda sin diamante ni curva naranja. |
| 5 | Aplicado | Estructura reticular con doce claros, maleza en la losa, cajones con unos veinte autos en el sur y selva más densa. La pieza oxidada naranja es el vagón del Metro, que ya estaba. |
| 6 | Sin cambio | Es una nota sobre lo que Google dibuja en Mapa. |
