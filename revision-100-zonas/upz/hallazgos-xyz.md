# UPIIZ Zacatecas (`UPZ`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **64 encuadres** (`M01–M64`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **64 encuadres** (`S01–S64`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-upiiz/plano_2d.png`
1. **Cancha de basquetbol/usos múltiples faltante (`S18`, `S19`, `S36`, `S37`):** inmediatamente al oeste de la cancha verde de fútbol sintético existe una cancha rectangular de concreto gris con líneas marcadas y tableros/aros que no aparece en `plano_2d.png`.
2. **Estacionamientos informales en terracería (`S02`, `S14–S16`, `S19`, `S20`, `S24`, `S31`, `S32`, `S45`, `S50`, `S56–S59`):** además del estacionamiento formal SE (mucho más lleno en satélite, con camellón de matorral y grava al este), existen estacionamientos activos de terracería al norte/NO (~30–35 autos), entre la cancha verde y el edificio trapezoidal oeste, y una doble fila al este de las naves con paneles solares.
3. **Azoteas, velarias, atrios y equipos (`S11–S15`, `S19–S23`, `S32`, `S33`, `S43`, `S44`):** atrio acristalado, 2 carpas blancas y 2 velarias beige en el bloque norte; cubierta blanca rectangular de dos paños entre las naves de paneles solares; edificio sur de la plaza con marquesina translúcida y escalinatas a `Tiro la Esperanza`; `Lab. de Bioingeniería` con sobretecho central claro y casetas menores anexas.
4. **Casetas, obra y mobiliario menor (`S10`, `S25`, `S31`, `S32`, `S40`, `S51`, `S58`, `S59`):** estructura alargada con losa/nervaduras descubiertas al SO de `S10`, caseta blanca al sur de `Bioingeniería` (`S51`), caseta terracota en esquina SO del estacionamiento principal y pórtico blanco sobre `Blvd. El Bote`.
5. **Vegetación y vialidades (`S01–S64`):** frente al fondo ocre liso de `plano_2d.png`, las laderas presentan matorral semiárido denso, árboles grandes en el perímetro y `Av. Tiro la Esperanza` / `Blvd. El Bote` con camellones e isla triangular.
6. **Nota de encuadre:** `M64`/`S64` comparten exactamente la misma coordenada que `M63`/`S63` (`22.7814079, -102.6128635`); cobertura geométrica verificada al 100.0000 %.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Cancha gris de basquetbol con rayas y tableros, sobre la plancha que ya se dibujaba lisa. |
| 2 | Aplicado | Tres zonas de autos sobre terracería, doble fila al oriente de las naves, estacionamiento formal casi lleno, matorral en el camellón y grava al oriente. |
| 3 | Aplicado | Atrio acristalado, dos carpas blancas y dos velarias beige en el bloque norte; junta en la cubierta blanca de Ligeros y sobretecho claro en Bioingeniería. La marquesina y las escalinatas ya estaban. |
| 4 | Aplicado | Tramo del andador norte con nervaduras descubiertas y caseta terracota en el acceso. La caseta blanca y el módulo de la entrada ya estaban. |
| 5 | Aplicado en parte | Matorral en las laderas y árboles grandes en el perímetro. Los camellones de las avenidas y la isla triangular quedan fuera del predio. |
| 6 | Sin cambio | Es una nota del encuadre. |
