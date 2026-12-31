# ESIME Zacatenco (`EMZ`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **42 encuadres** (`M01–M42`) · **121/121 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **42 encuadres** (`S01–S42`) · **121/121 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-esime-zacatenco/plano_2d.png`

### Candidatas a mejora de detalle no estructural
1. **Edificio 4 (`S32`, `S33`):** los paneles solares se extienden hasta rebasar el módulo saliente norte (~mitad del edificio); faltan marquesina blanca continua en fachada sur, antena/tanque circular en techo este y terraza/anexo beige amplio con dos huecos arbolados.
2. **Edificio 2 (`S24`, `S25`, `S26`, `S31`):** patio continuo de terracota con pérgola acanalada y toldo curvo oscuro (`Huelum.org`), `Cafetería 1-2 ESIMEZ` con techo piramidal blanco al oeste y patio cuadrado de motivo radial al oriente, y antena parabólica blanca circular grande al remate del techo ancho de la espina central.
3. **DAE (`S36`, `S37`):** cubierta/pasillo angosto E-O gris/plateado al norte de DAE, dos tinacos/domos circulares blancos sobre el ala NE y dos marquesinas blancas rectangulares en el frente sur.
4. **Tramo claro en andador cubierto N-S (`S01`, `S08`, `S09`):** sección rectangular blanca/clara que interrumpe la cubierta terracota entre Edificio 5 y Edificio 4.
5. **Cruces y remates de andadores (`S09`, `S15`, `S16`, `S34`):** prolongación oeste del pasillo E-O en Edificio 4 (`+`), puente techado rojo entre edificio largo y avenida central, y terminación del corredor este poco después del cruce N-S.
6. **Callejón entre `Pesados 2` y bloque sur (`S29`, `S30`):** `Isla Ajedréz` (cuadro azul), cobertizos de servicio y dos tanques cilíndricos blancos.
7. **Módulos y edificios de borde (`S03–S06`, `S19–S23`, `S34–S35`, `S38–S39`):**
   - `Laboratorio Nacional en Telecomunicaciones...` (cuadrado rojo entre `Laboratorio de campos y ondas` y naves rojas).
   - 7–8 naves beige continuas en `Laboratorios Pesados 1` / `Laboratorios de Electrónica` (vs ~4–5 antes de pasar a rojizas en `plano_2d.png`).
   - Pabellón con tragaluz piramidal blanco y marcas cruciformes en plaza (`S23`).
   - 4–5 módulos pequeños de techo rojo a dos aguas entre `Edificio Z` y `ESIT`.
   - Edificio cuadrado sur con cubierta rojiza acanalada-reticular (`S34`, `S39`).

### Notas de alcance / etiquetas espurias de Google Maps
- En `M33/M40/S33/S40` Google Maps muestra una etiqueta errónea («Reclusorio Preventivo Varonil Norte») sobre un área interior del IPN; se ignora por completo.
- Contexto exterior (subestación `S.E. ESIME Zacatenco`, límite ESIT, caseta sur junto a `Jardín Norte` y plaza exterior oeste) queda documentado; no se mueven huellas ni linderos sin aprobación de Gabriel.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Los paneles llegan a media azotea (en el modelo ese edificio se llama Edificio 1), con tanque circular y antena al oriente. La marquesina sur y los dos huecos arbolados del anexo ya estaban. |
| 2 | Aplicado | Pérgola acanalada, toldo oscuro y patio de dibujo radial. El techo piramidal blanco y la antena parabólica ya estaban. |
| 3 | Aplicado | Cubierta angosta al norte de la DAE, dos domos blancos y dos marquesinas al sur, pegadas a la fachada para no salir del predio. |
| 4 | Aplicado | Tramo de cubierta blanca en el andador poniente. |
| 5 | Aplicado | El corredor del Edificio 1 sigue unos metros al oriente del cruce. Los puentes techados ya estaban. |
| 6 | Aplicado | Cobertizos y dos tanques blancos en el callejón. El cuadro azul de ajedrez ya estaba. |
| 7 | Aplicado en parte | Cubierta reticular de la Unidad de Informática y marcas en la plaza. El cuadro rojo del Laboratorio Nacional y las ocho naves beige ya estaban; los módulos rojos junto a la ESIT quedan fuera del predio. |
| Contexto | No se aplica | Etiqueta errónea de Google, subestación y plaza exterior: fuera del predio. |
