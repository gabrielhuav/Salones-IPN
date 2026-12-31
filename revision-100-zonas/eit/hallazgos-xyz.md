# ESIT (`EIT`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **6 encuadres** (`M01–M06`) · **139/139 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **6 encuadres** (`S01–S06`) · **139/139 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias reales frente a `campus-esit/plano_2d.png`

### Candidatas a mejora de detalle no estructural / para revisión
1. **Diente de sierra sur (`S03–S06`):** en satélite las dos columnas paralelas de techos rojos en diente de sierra continúan hasta el extremo sur; en `plano_2d.png` la mitad sur se ve como cubiertas planas lisas con retícula blanca.
2. **Nave plana este, extremo norte (`S01`, `S02`):** en satélite inicia varias crujías más al sur que los techos rojos (dejando un receso noreste). *Ajuste estructural: requiere aprobación de Gabriel antes de recortar la huella.*
3. **Patio norte (`S01`, `S02`):** patio abierto con 3 autos blancos estacionados y pequeño módulo claro, sin la losa gris continua ni la caseta cuadrada roja de `plano_2d.png`.
4. **Borde sur y anexos oeste (`S01`, `S02`, `S05`, `S06`):** bloques rectangulares horizontales continuos pegados al lindero sur (en vez de módulos cuadrados sueltos) y pequeño bloque claro entre nave principal y anexos oeste.
5. **Franja exterior este (`S05`, `S06`):** los 4 módulos pequeños de techo rojo en columna dibujados dentro del perímetro verde en `plano_2d.png` no aparecen ahí en satélite (sólo franja verde estrecha, barda y estacionamiento exterior en batería).

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | La cubierta en diente de sierra sigue hasta el extremo sur en las dos columnas de naves. Queda plana la franja junto al edificio principal, con un tramo gris, como en satélite. |
| 2 | Aplicado en su propio cambio | El edificio principal empieza unos 4.5 m más al sur: en satélite el receso equivale a poco más de una crujía. Antes y después en `revision-100-zonas/eit/nave_oriente_antes_despues.jpg`. |
| 3 | Aplicado | Patio de concreto con tres camionetas blancas. La cubierta del lado norte se redujo al módulo claro que se ve. El cuarto rojo se queda: viene del croquis oficial y en satélite hay un techo rojo en ese lugar. |
| 4 | Aplicado en parte | Bloque claro entre las naves y las aulas externas. Las aulas del sur ya se leen como bloques seguidos; conservan la numeración del croquis oficial. |
| 5 | No aplicado | Los cuatro módulos son las aulas E-25 a E-28 del croquis oficial 2026-2, y la E-28 sale en el recorrido 360 de la escuela. En satélite esa franja está tapada por árboles, así que no alcanza para quitarlas. |
