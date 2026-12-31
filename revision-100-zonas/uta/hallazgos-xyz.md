# UPIITA (`UTA`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **23 encuadres** (`M01–M23`) · **145/145 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **23 encuadres** (`S01–S23`) · **145/145 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-upiita/plano_2d.png`
1. **Edificio del patio central (`S12`, `S13`):** los 3 bloques oscuros (paneles/equipos) se ubican sobre la azotea al NE del patio y no dentro de él, con un bastidor/ducto alargado al SE y jardineras circulares pequeñas en el patio sombreado.
2. **Azotea de `tianguis UPIITA` (`S09`) y Laboratorio de pesados (`S10`, `S11`):** en `tianguis UPIITA` hay 4 domos/cilindros blancos en las esquinas rodeando el patio central con cruz blanca; en el Lab. de pesados sobresalen un gran tragaluz gris rectangular, 5 ventilas y 4 mástiles altos con sombra marcada.
3. **Franja oriente junto a Av. Acueducto (`S10–S12`):** donde `plano_2d.png` dibuja área verde continua aparecen una vía curva pavimentada, una marca «X» blanca al norte, cajones diagonales vacíos al SE y un techo crema estrecho paralelo a la avenida.
4. **Explanada de tierra y parking NO (`S01`, `S07`):** parking vacío con líneas desgastadas y una amplia explanada de tierra entre el estacionamiento y `Aulas 4` (en vez de césped continuo con árboles).
5. **Cafetería y punta sur (`S21`, `S22`):** el tramo SE de `Cafetería UPIITA` se ve descubierto/con estructura metálica, y no se aprecia la cancha naranja dibujada en la punta sur del plano (bajo sombra solo pavimento/tierra).
6. **Equipos de azotea y pasto SE (`S02`, `S06`, `S08`, `S09`, `S14`, `S18`):** `Aulas 1` tiene cubierta acanalada marcada; `Aulas 3`, `Aulas 4` y `Central` presentan mayor densidad de HVAC/ductos; el área entre `SAE-UPIITA` y el edificio principal se observa con pasto seco y registros cuadrados.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Jardineras circulares chicas en el patio sombreado. Los paneles ya estaban sobre la azotea, al nororiente del patio. |
| 2 | Aplicado | Cuatro domos en las esquinas del patio del tianguis; tragaluz gris, cinco ventilas y cuatro mástiles en Laboratorios Pesados. |
| 3 | Aplicado | Vía curva, marca X blanca, cajones diagonales vacíos y techo crema junto a Av. Acueducto. |
| 4 | Aplicado | Estacionamiento norponiente vacío y explanada de tierra hacia Aulas 4. |
| 5 | Aplicado en parte | Estructura metálica en el tramo suroriente de la Cafetería. Lo que parecía cancha naranja en la punta sur es un edificio de OpenStreetMap (way/766165690, «Open Source UPIITA-IPN»), así que se queda. |
| 6 | Aplicado | Cubierta acanalada en Aulas 1, más equipos y ductos en Aulas 3, Aulas 4 y Laboratorios, y pasto seco con registros junto a SAE. |
