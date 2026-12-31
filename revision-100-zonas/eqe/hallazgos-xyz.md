# ESIQIE (`EQE`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **25 encuadres** (`M01–M25`) · **127/127 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **25 encuadres** (`S01–S25`) · **127/127 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias reales frente a `campus-esiqie/plano_2d.png`

### Candidatas a mejora de detalle no estructural
1. **Saliente noroeste del Edificio 7 (`S15`):** en satélite se ven dos salientes cuadradas con borde blanco en su cara norte; en `plano_2d.png` sólo aparece la noreste.
2. **Edificio largo N-S de laboratorios (`S14`, `S19`, `S22`):** cubierta dividida en franja longitudinal rojiza oeste y losa gris/café este con pretil blanco escalonado y pequeño bloque anexo hacia el oeste.
3. **Anexo sur del Edificio 8 (`S10`, `S23`):** gran vacío/patio rectangular oscuro en su mitad este y franja gris metálica al norte / café al sur.
4. **`Cafetería ESIQIE 7` (`S11`):** esquina suroeste ochavada, techo rojo con volado claro y patio de concreto reticulado al norte/oeste.
5. **`BBVA Edificio 7 P` (`S18`):** rectángulo rojo más ancho con marco/pretil blanco grueso en U al oeste y equipos en azotea.
6. **Estacionamientos oeste y pasillo en L (`S01`, `S08`, `S09`, `S16`, `S17`, `S24`):** cajones en diagonal con árboles en camellones interiores, pasillo rojo que gira en L junto a `Manuel de Anda y Barredo`, parada/estructura gris al sur del pasillo oeste (`S17`) y franja divisoria gris E-O en estacionamiento medio-oeste (`S16`).
7. **Nave café claro del noreste (`S13`, `S20`):** línea/sombra central marcada en cada claro acanalado.

### Fuera de recorte / requiere aprobación
- **Contexto colindante ESFM / Biblioteca (`S03–S06`, `S12`):** `Cafe del 9` con 7 toldos rojos, `Cafetería 9.4` gris claro con bordes rojos y corte claro entre el bloque norte y la Biblioteca (`ESFM`).
- **Zona sureste fuera de recorte (`S19–S21`):** gran nave industrial roja en diente de sierra, edificio largo N-S y estacionamiento de autobuses al este quedan fuera del encuadre de `plano_2d.png`.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Ya estaba | El modelo ya trae las dos salientes cuadradas del Edificio 7 (núcleos norte), con su borde claro. |
| 2 | Aplicado | Franja rojiza al poniente del Edificio Z y equipos sobre la losa gris. No se añadió otro bloque: el saliente al poniente ya está. |
| 3 | Aplicado | Los anexos sur de los edificios 7 y 8 llevan ahora sus dos patios hundidos. |
| 4 | Aplicado | Volado claro alrededor del techo rojo. La esquina ochavada y el patio de concreto ya estaban. |
| 5 | Aplicado | Marco blanco grueso al poniente, equipos y domo en la azotea. |
| 6 | Aplicado | Cajones en diagonal, árboles en las islas, vuelta en L del paso techado, losa y cubierta gris junto a la parada y franja de concreto entre los dos estacionamientos. Se quitó el techo rojo del ramal poniente del Edificio 7: en satélite es una franja de concreto. |
| 7 | Aplicado | Línea al centro de cada claro de la cubierta de los laboratorios pesados. |
| Contexto | No se aplica aquí | Lo de la ESFM se ve en su propio mapa; la nave roja, el edificio largo del sureste y los autobuses quedan fuera del predio de la ESIQIE. |
