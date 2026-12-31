# ENCB Zacatenco (`ENZ`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **34 encuadres** (`M01–M34`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **34 encuadres** (`S01–S34`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-encb-zacatenco/plano_2d.png`

### Candidatas a mejora de detalle no estructural
1. **Cancha de usos múltiples NO (`S01`, `S04`, `S06`, `S07`):** en satélite aparecen dos estructuras lineales acanaladas orientadas SO-NE separadas por un sendero estrecho en lugar de una losa rectangular azul/celeste. *Confirmar antes de cambiar la cancha.*
2. **Edificio de Ingeniería Bioquímica (`S06–S10`):** dos tanques blancos horizontales en esquina SO, equipos/casetas más densos en azotea, 2 aleros claros en muro sur y **5 estructuras circulares blancas** tipo domo/tanque al sur; pequeña estructura cuadrada blanca en esquina NE.
3. **Vialidad interna este y cobertizo (`S07–S09`):** calle pavimentada recta ESE desde fachada este de Bioquímica que gira 90° al SSO, más cobertizo oscuro/azulado al norte de ella.
4. **Edificio oriental grande (`S15`, `S17`, `S18`):** patio/tragaluz central entre dos alas, dos cuerpos cilíndricos opuestos (NO y SE) y franja oscura perimetral en norte y oeste.
5. **Invernaderos/módulos blancos (`S10`, `S15`) y edificio oeste (`S11`, `S13`, `S14`):** cubiertas blancas a dos aguas bien definidas; edificio largo blanco a dos aguas en límite oeste.
6. **Alas sur y remates (`S23`, `S26`, `S28`):** torre ovalada saliente con domo oscuro al este del bloque sur, **tambor/volumen circular** en esquina oeste del edificio suroeste sobre C. Manuel Luis Stampa, y pabellón blanco a cuatro aguas al sur.
7. **Explanada, jardín este y acceso sur (`S27–S31`, `S33`):**
   - Monumento/estructura cuadrada central en la explanada gris (`S27`).
   - **4 palapas cafés en arreglo 2×2** y techo rectangular blanco a dos aguas al este (`S27`, `S30`).
   - Gran **cubierta curva blanca en media luna** en el acceso principal sur (`S30`).
   - Glorieta circular con 4 quioscos, caseta clara y ~2 quioscos rojizos junto a las sombrillas blancas (`S28–S29`).
   - Caseta beige en esquina SO de la salida del estacionamiento a Av. Wilfrido Massieu (`S33`) y losa gris al norte del camellón central (`S31`).
8. **Explanada/losa central y pastizal (`S19`, `S21`, `S22`):** cancha dividida marcada en blanco, cerca con postes, anillo circular de tierra y recinto rectangular cercado.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado sin mover el contorno | En satélite no hay losa azul: se ve tierra y pasto entre dos gradas. Cambia el piso y se añade el sendero; las gradas y el contorno de OSM se quedan. |
| 2 | Aplicado | Tanques blancos, azotea con más equipos, dos aleros, cinco domos blancos y caseta. Los domos sustituyen a cuatro anexos de una imagen anterior. |
| 3 | Aplicado en parte | Cobertizo azulado al norte de la calle interior. La calle ya estaba. |
| 4 | Ya estaba | Patio central y cuerpos cilíndricos ya estaban. La franja oscura es la sombra del edificio. |
| 5 | Aplicado | Nave blanca larga a dos aguas en el límite poniente. Los módulos blancos ya estaban. |
| 6 | Ya estaba | Torre ovalada con domo, tambor de la esquina y pabellón claro ya estaban. |
| 7 | Aplicado | Monumento en la explanada, cuatro palapas cafés, glorieta con quioscos, caseta clara, quioscos rojizos y losa del camellón. La cubierta en media luna y la caseta de salida ya estaban. |
| 8 | Aplicado | Canchas marcadas en blanco, anillo de tierra y cerca de postes. |
