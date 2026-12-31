# ESCOM (`ESC`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **24 encuadres** (`M01–M24`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **24 encuadres** (`S01–S24`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Ventana y márgenes:** `1707 × 906` px CSS, norte arriba, sin inclinación, `izq=126, arriba=80, der=114, abajo=112`, `zoom=21` (`Mapa`: `21z`, `Satélite`: `64m`).
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias reales frente a `campus-escom/plano_2d.png`

### Candidatas a mejora de detalle no estructural (sin mover edificios ni linderos)
1. **Paneles solares y ducto en Laboratorios (`S17`):** en satélite se observan **7 filas** de paneles solares y un equipo/ducto blanco grande inmediatamente al norte de ellas; `plano_2d.png` actualmente muestra **6 filas** y no incluye ese ducto blanco.
2. **Equipos en azoteas (`S08`, `S18`, `S19`, `S20`, `S23`, `S24`):** Gobierno (`S08`) presenta equipos HVAC, ductos y tragaluces/ventilas sobre la losa gris/beige; el Edificio 5 / Edificio de IA (`S18–S20`, `S23–S24`) presenta pequeños equipos blancos agrupados sobre la losa terracota.
3. **Canchas del norte (`S02`, `S05`):** la cancha superior es gris oscuro/carbón con llaves y círculo naranja/durazno; la inferior es gris-azulado claro/beige. (La copa de árbol que se asoma en satélite sobre la esquina de la cancha inferior no se mete al modelo por la regla vigente de mantener las canchas libres.)
4. **Área de sombrillas sureste (`S20`, `S23`):** en satélite forma una cuadrícula uniforme de **3 × 4 (12)** sombrillas/mesas circulares oscuras sobre concreto gris; en `plano_2d.png` se dibujan más rombos agrupados en dos bloques.
5. **Lote baldío sureste (`S20`, `S23`):** muestra superficie irregular de terracería con bordes de pasto, un contenedor/tráiler blanco largo con cobertizo azul pequeño al lado y una losa rectangular clara cerca de la barda sur.
6. **Zona de mesas norte (`S08`):** en satélite es un rectángulo cercado continuo de pasto verde con ~14–15 sombrillas/mesas en hileras junto al andador beige.
7. **Estacionamiento norte (`S10`):** se aprecia un techo metálico inclinado azulado/gris claro junto a la hilera de casetas blancas.

### Decisiones vigentes de Gabriel o elementos fuera de alcance (NO revertir)
- **Estacionamiento oriente (`S10`, `S15`, `S16`):** el satélite muestra cajones vacíos en amarillo e isletas geométricas; el modelo conserva los autos simulados llenos y el tráfico web configurable del PR #31–#33.
- **Explanada central (`S11`, `S14`):** conserva el diseño de `explanada-escom.js` (confirmado por fotos 2019–2026 y Gabriel en `FUENTES.md`).
- **Gobierno y patio (`S11`):** en satélite aparece como volumen cuadrado continuo con patio central y elemento circular blanco unido a CELEX. No se modifica su huella base ni la unión con Auditorio/CELEX sin aprobación explícita.
- **Entorno exterior (`S01–S07`, `S12–S13`, `S21–S22`, `S24`):** naves industriales oeste/noroeste, bodegas y cancha de pasto oriente, estructura larga del camellón y paso peatonal adicional al oeste de Edificio 5 en Av. Juan de Dios Bátiz quedan documentados como contexto; el recorte del PNG/GLB móvil mantiene sus límites originales (`X=[-150,155], Z=[-185,170]`).

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Son ocho filas, no siete: la primera, la segunda y la última son más cortas. Ducto blanco en L con sus equipos al norte y ventilas al poniente. |
| 2 | Aplicado | Equipos de Gobierno, Auditorio, Edificio 5 y del extremo sur de 1, 2, 3 y 4. Se quitaron los tinacos negros donde no se ven. |
| 3 | Ya estaba | Las canchas ya tenían esos tonos desde la revisión del 29 de diciembre. |
| 4 | Aplicado | Se contaron 15 sombrillas, no 12: hileras de seis, tres y seis. |
| 5 | Aplicado | Remolque blanco y cobertizo azul en el terreno. La losa ya estaba. |
| 6 | Sin cambio | El modelo ya tiene mesas en hileras sobre pasto. El andador que las cruza viene de OSM y es parte de las rutas de la app, así que se queda. |
| 7 | Aplicado | Lo azul junto a la techumbre blanca son cajones de accesibilidad pintados, no un techo. Se llevaron ahí los que estaban unos 25 m más al sur. |
