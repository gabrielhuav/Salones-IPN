# ESFM (`EFM`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **20 encuadres** (`M01–M20`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **20 encuadres** (`S01–S20`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias reales frente a `campus-esfm/plano_2d.png`

### Candidatas a mejora de detalle no estructural
1. **Andador rojo occidental (`S08`):** en satélite forma una **T** con brazo transversal únicamente hacia el este (sin brazo corto oeste).
2. **Andador rojo sur (`S09`):** existe un andador/techumbre rojo E-O continuo al sur del estacionamiento oeste unido al andador N-S.
3. **Edificio 9 y `Cafetería 9.4` (`S07`, `S10`):** hilera de pequeños volados/pórticos rojizos en la fachada sur del extremo oriente de `Edificio 9`; `Cafetería 9.4` tiene borde rojizo tanto al sur como al oeste, con patio pavimentado al oeste en vez de cajones.
4. **Biblioteca / bloque norte (`S11`, `S12`, `S14`):** se aprecian dos bloques rectangulares alineados N-S con cubierta interior roja elevada y perímetro beige separados por una franja clara (`plano_2d.png` dibuja sólo uno). *Confirmar si el bloque norte pertenece a ESFM o vecino antes de modificar huellas.*
5. **Estacionamiento oeste (`S01`, `S08`, `S09`, `S15–S17`):** cajones diagonales al norte, copas arbóreas más densas en islas interiores y banqueta recta al este; `Manuel de Anda y Barredo` es de doble cuerpo con camellón arbolado.
6. **Estacionamiento noreste (`S05`, `S06`, `S18`, `S19`):** área de terracería/pasto con árboles densos, cobertizo pequeño (`P`) y fila vertical de autos, sin el circuito pavimentado que aparece en `plano_2d.png`.
7. **`Física Avanzada` / `L10` (`S12`, `S13`):** conector más angosto hacia el anexo de domos, franja rojiza estrecha en el techo largo y losa/andador paralelo al este.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | El andador forma una T hacia el oriente; se quitó el brazo corto al poniente. |
| 2 | Ya estaba en otro mapa | El andador rojo al sur del estacionamiento queda fuera del predio de la ESFM y ya está dibujado en el mapa de la ESIQIE. |
| 3 | Aplicado | Se quitaron los cajones pintados al poniente de la cafetería. Los pórticos rojizos del Edificio 9 y la orilla roja al sur y al poniente ya estaban. |
| 4 | Resuelto sin mover nada | El bloque norte es la biblioteca de la ESFM y el bloque sur es la de la ESIQIE; cada uno está en su mapa, con la franja clara en medio. |
| 5 | Aplicado en parte | Cajones en diagonal y copas más densas en las islas. El camellón de Manuel de Anda y Barredo queda fuera del recorte. |
| 6 | Aplicado | El nororiente es ahora un patio de terracería con árboles, cobertizo y una fila de autos, sin cajones pintados. |
| 7 | No aplicado | La franja rojiza ya estaba. El conector angosto no se confirma: la línea oscura puede ser la sombra del cuerpo alto. El andador del oriente queda fuera del predio. |
