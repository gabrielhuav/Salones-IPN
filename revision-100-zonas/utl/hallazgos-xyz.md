# UPIIT Tlaxcala (`UTL`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **12 encuadres** (`M01–M12`) · **157/157 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **12 encuadres** (`S01–S12`) · **157/157 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-upiit/plano_2d.png`
1. **Explanada SE vs acceso vehicular y cajones (`S04`, `S05`, `S08`, `S09`, `S12`):** donde `plano_2d.png` dibuja una vialidad diagonal con líneas discontinuas, caseta roja y cajones de estacionamiento (incluidos 2 azules), en satélite toda esa zona es una explanada peatonal continua con retícula de concreto y muros/casetas blancos bajos junto a Av. Guillermo Valle.
2. **Torre cilíndrica SE (`S07`, `S08`):** en el costado SE del techo principal (junto a la escalinata curva) sobresale una torre/volumen cilíndrico blanco alto que en `plano_2d.png` aparece como un círculo oscuro plano.
3. **Marquesina oscura y esquina SO curva (`S07`, `S08`, `S12`):** una franja rectangular oscura (marquesina/andador o sombra recta) sale de la fachada sur hacia la explanada; en la esquina Justo Sierra/Guillermo Valle existe un remate curvo blanco con pavimento terracota en lugar de una esquina recta beige.
4. **Jardines y palmeras (`S03–S09`, `S11`, `S12`):** faltan en `plano_2d.png` el jardín poligonal de pasto entre la fachada curva terracota y el edificio principal, la hilera continua de palmeras y árboles grandes sobre Av. Guillermo Valle y la vegetación puntual junto a Justo Sierra.
5. **Equipos menores y teatro (`S04`, `S05`, `S07`):** registro/equipo café en la esquina SE del techo terracota y unidades menores en el alero gris del edificio principal; gradas del teatro al aire libre algo más amplias.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | La zona suroriente es ahora una explanada peatonal con retícula y casetas blancas bajas, sin cajones ni raya central. La rampa de acceso se queda, en concreto, porque está en OpenStreetMap y también se ve en satélite. La caseta guinda de la puerta es la misma de los demás planteles. |
| 2 | Aplicado | La torre cilíndrica lleva borde blanco ancho y es más alta; antes parecía un círculo oscuro. |
| 3 | Aplicado | Marquesina oscura al sur y remate curvo blanco con piso terracota en la esquina de Justo Sierra. |
| 4 | Aplicado | Jardín de pasto con bordo blanco, hilera de palmeras y árboles junto a las dos avenidas. |
| 5 | Aplicado | Registro café en el techo terracota, equipos en el alero gris y gradas más amplias en el ágora. |
