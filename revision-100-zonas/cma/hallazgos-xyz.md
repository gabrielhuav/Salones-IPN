# CICS Milpa Alta (`CMA`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **71 encuadres** (`M01–M71`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **71 encuadres** (`S01–S71`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-cics-milpa-alta/plano_2d.png`
1. **Patios centrales, celosías y bóvedas (`S01`, `S06`, `S08`, `S10`, `S13–S15`, `S19`, `S20`, `S26`, `S31`):** `Edificio de Gobierno` presenta 5 celosías N–S al norte y 9 bóvedas/tragaluces blancos al sur; `Laboratorios`, `Clínicas`, `Morfología`, `Metrología` y el edificio sur (`S31`) tienen patios/cubos de luz centrales abiertos y celosías blancas al sur; `Quirófanos` consta de dos cuerpos a cuatro aguas con tragaluz longitudinal y anexo rojo; `Biblioteca` tiene azotea terracota plana con andador recto norte; entre `Clínicas` y `Morfología` corren pasillos cubiertos rojizos.
2. **Estructuras menores y anillo blanco (`S02`, `S04`, `S07`, `S11–S14`, `S18`, `S23`, `S24`, `S26`, `S33`, `S36`, `S50–S53`, `S56`, `S64`, `S66`, `S68`, `S69`):** anillo circular blanco al norte de `Quirófanos`; `Sanitarios` a dos aguas entre árboles; techumbre blanca entre las canchas roja y verde; plaza con asta y 4 pedestales (sin la fuente azul del plano); `Jardín etnobotánico` con senderos curvos y caseta terracota; círculo blanco y losa rectangular al norte de `Metrología`; módulos/techumbres menores en jardines y bosque.
3. **Estacionamientos y `Carr. A CICS-UMA` (`S01`, `S03`, `S08`, `S09`, `S16–S18`, `S23`, `S33–S38`, `S45–S51`, `S63–S66`, `S68`):** `Carr. A CICS-UMA` corre N–S por el poniente con bahías, cruces peatonales y paradas de autobús; `Estacionamiento de Docentes` es una bahía curva arbolada; `Estacionamiento de Alumnos` tiene acceso con recuadro amarillo; se observan estacionamientos informales sobre terracería al norte de `Metrología` (~12–13 autos) y bajo árboles al oeste de las canchas.
4. **Canchas y entorno (`S03–S05`, `S21–S25`, `S27–S30`, `S37–S42`, `S54–S62`, `S65–S67`, `S70`, `S71`):** las canchas roja (básquet) y verde (fútbol sintético) coinciden en ubicación, con explanada de terracería/zanja al norte; el entorno real es bosque denso de pinos y pastizal seco con veredas de terracería.
5. **Revisión pendiente con Gabriel:** el rectángulo rojo grande en la zona centro-sur de `plano_2d.png`, el letrero vegetal `CICS` y la orientación del camino vehicular respecto a `Carr. A CICS-UMA` no coinciden con la vista satelital real (`campus-cics-milpa-alta` fue reacomodado el 29 dic 2026 con Open Buildings v3 y conserva huellas sin mover en este cotejo).

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Gobierno: cuatro tragaluces entre cinco celosías al norte y nueve bóvedas blancas al sur. Patio de luz en Morfología, que faltaba. Quirófanos con tragaluz largo y limatesas. Andador al norte de la Biblioteca y pasillos cubiertos rojizos entre Clínicas, Laboratorios y Morfología. Las celosías blancas del sur ya estaban. |
| 2 | Aplicado | La plaza queda con el asta al centro y cuatro pedestales, sin la fuente azul. Sanitarios a dos aguas, techo blanco entre canchas, senderos y palapa chica en el Jardín etnobotánico, círculo y losa al norte de Metrología, y techos menores. El anillo blanco ya estaba. |
| 3 | Aplicado en parte | Bahías con autos y autobuses, un segundo cruce y una parada; Docentes, Alumnos y su recuadro amarillo, y trece autos sobre terracería al norte de Metrología. La bahía curva y los autos bajo los árboles, al norte, quedan casi fuera del rectángulo de trabajo. |
| 4 | Aplicado | Terracería y zanja junto a las canchas y pasto seco en dos prados. Las canchas y el bosque ya coincidían. |
| 5 | Aplicado | Quirófanos y la construcción de al lado llevan techo terracota pardo como los demás; el rojo queda sólo en el anexo del sur. Se quitaron las letras CICS (ahí hay bosque) y el circuito pavimentado del oriente (no existe en el satélite); en su lugar van el bosque y las veredas de tierra que sí se ven. La carretera ya coincide con el satélite y con OpenStreetMap: no cambia. Antes y después en `letras_y_circuito_antes_despues.jpg`. |
