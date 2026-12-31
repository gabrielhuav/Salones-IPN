# UPIIG Guanajuato (`UPG`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **76 encuadres** (`M01–M76`) · **118/118 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **76 encuadres** (`S01–S76`) · **118/118 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias principales frente a `campus-upiig/plano_2d.png`
1. **Aeronaves y anexos de `SEIF`/hangar (`S31`, `S32`, `S37`, `S38`, `S47`, `S48`):** frente a las **3 aeronaves** de `plano_2d.png`, en satélite se observan **5** (faltan la bimotor blanca frente a la puerta sur del hangar y el fuselaje pequeño oscuro a su costado este); la nave `SEIF` tiene anexos norte inmediatos (techo metálico gris acanalado y bloque terracota) y la gran cubierta adyacente tiene 5 crujías escalonadas (`S30`).
2. **Velarias, Biblioteca y Cafetería (`S01`, `S02`, `S09–S12`, `S23`, `S26–S28`):** faltan en `plano_2d.png` la velaria blanca rectangular al sur de Biblioteca (con 2 carpas), las 2 velarias blancas de `Pastitos 1` y las 2 lonas beige de `Velaria de la UPIIG`; `Biblioteca` tiene azotea terracota y tragaluz oscuro grande; `Cafetería UPIIG` presenta retículo 4×4 de 16 tragaluces, terraza gris y 2 velarias triangulares al sur.
3. **Equipos de azotea y bodegas (`S12–S15`, `S21–S23`, `S25`, `S28–S30`, `S32`, `S37`, `S40–S42`, `S45`, `S60`):** `Santuario de San David` tiene 5 domos blancos; `Aulas 1` tiene ductos en «L»; `Aulas 2/3/4/6`, `Humanidades`, `Gobierno` y `Gimnasio` (con techumbre blanca oeste) exhiben equipos HVAC/ductos no detallados; `Aulas Cristo Rey` es compartimentada en cuadrícula; entre `Aulas 3` y `4` hay bodega de lámina clara.
4. **Estacionamientos y motos (`S20`, `S32`, `S37`, `S39`, `S45`, `S47–S50`, `S55`, `S60`, `S61`, `S63`, `S64`):** 3 columnas llenas al este de `Aulas 6`; 2 filas centrales de motos al sur de `Lab. Pesados 1`; estacionamiento principal sur con 3 filas continuas hasta `Mina de Calderones`; estacionamientos informales sobre pasto/tierra (este del canal y junto al andador sur); estacionamiento junto al gimnasio con 4 filas, techumbre blanca norte y retorno radial SE.
5. **Canchas, pista y casetas (`S43`, `S44`, `S57`, `S59`, `S64–S69`, `S72–S75`):** pista de tierra/arcilla rojiza con guarniciones, 2 fosas de concreto (N y S) y campo marcado con porterías/bancas; caseta beige NO junto a las canchas de básquet y densa hilera de árboles entre ambas; caseta técnica de concreto al SO de la pista; cancha delineada en pasto al SO de los edificios (`S43–S44`, `S57`).
6. **Canal central y vegetación (`S03–S08`, `S13`, `S24`, `S29`, `S40`, `S55–S60`):** el canal central es de concreto angosto con puente peatonal y cipreses cónicos alineados; el baldío oriente y las hileras perimetrales son mucho más densos que en `plano_2d.png`.

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Fuselaje chico oscuro al costado del hangar; la avioneta blanca de la puerta sur ya estaba, así que son cinco. SEIF lleva techo gris acanalado, bloque terracota y cinco crujías escalonadas. |
| 2 | Aplicado | Velaria blanca rectangular con dos carpas beige, tragaluz oscuro en la Biblioteca, y Cafetería con dieciséis tragaluces, terraza gris y dos velarias. Las dos velarias de Pastitos 1 ya estaban. |
| 3 | Aplicado | Cinco domos en el Polifuncional («Santuario de San David» en Google), ductos en L en Aulas 1, equipos en Aulas 2, 3 y 4, Posgrado, Humanidades, Gobierno y Gimnasio, cuadrícula en Aulas Cristo Rey y techumbre blanca al poniente del Gimnasio. La bodega clara ya estaba. |
| 4 | Aplicado | Cuarta columna de autos en Posgrado, dos filas de motos, tres filas en el estacionamiento del sur, autos sobre pasto junto al canal y más filas con techumbre junto al Gimnasio. |
| 5 | Aplicado | Guarnición, rayas y bancas en el campo; dos fosas de concreto, caseta técnica, caseta beige, árboles entre las canchas y cancha en el pasto. |
| 6 | Aplicado | Fondo angosto de concreto en el canal, puente peatonal y más vegetación en el baldío oriente. Los cipreses en hilera ya estaban. |
