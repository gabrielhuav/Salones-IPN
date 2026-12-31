# UPIIH Hidalgo (`UPH`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **39 encuadres** (`M01–M39`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **39 encuadres** (`S01–S39`) · **130/130 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Restricción del plantel:** este registro es **exclusivamente de auditoría visual**. Google Maps **NO** se utiliza ni se propone como fuente de posiciones para `campus-upiih/maqueta.json` (respetando la regla de `verificar-campus-upiih.mjs`).
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias visuales observadas frente a `campus-upiih/plano_2d.png`
1. **Paneles y equipos de azotea (`S01–S03`, `S10–S12`, `S19`, `S31`, `S33`, `S37`):** `Edificio 2` muestra franjas claras/paneles en ambas alas (no sólo oeste); `Edificio 5` presenta 3 filas largas de paneles solares; `Lab. Ligeros` tiene un panel oscuro reticulado mayor y ~6 círculos blancos en el anexo sur; `Lab. Pesados` exhibe cubierta blanca a dos aguas al oeste, retícula 2×2 NE y ductos SE.
2. **Cafetería, velarias, pérgolas y kiosco (`S01–S02`, `S16–S19`, `S23–S25`):** doble velaria blanca curva entre la nave abovedada y Edificio 5; red continua de pérgolas café oscuro en «L» y en curva hacia el acceso E; kiosco cuadrado oscuro `La choza` entre Edificios 1 y 2.
3. **Seis cubiertas/canchas NE y glorieta (`S08`, `S13`):** en la matriz 3×2 la cubierta roja/naranja está en la esquina superior derecha (mitad rayada/sólida) y la inferior izquierda aparece rayada rojiza; el centro de la rotonda es tierra árida y `Parque Vehicular` tiene cubierta curva/arqueada.
4. **Anexos e invernaderos (`S16–S17`, `S20`, `S34`, `S36`):** anexo blanco grande junto al costado E de Edificio 1; al sur del edificio medio-oeste se distinguen 4 estructuras blancas/translúcidas (invernaderos arqueados E–O y cubierta rectangular).
5. **Estacionamiento sur y esquina SE (`S22–S29`):** se ven 5 cajones azules de accesibilidad al norte, flechas viales y luminarias; en la esquina SE hay una nave de lámina gris más amplia con cubierta curva blanca, cuadro óxido, patio con remolques y mini-glorieta exterior.
6. **Vegetación y suelo (`S10–S11`, `S14–S21`, `S26`, `S30–S38`):** el interior luce ocre/árido con matorral disperso (denso al norte y talud SE/canchas SO), y barda blanca continua al sur de las canchas.
7. **Nota de encuadre:** los pares `S04`/`S05`, `S06`/`S07`, `S14`/`S15`, `S16`/`S17` y `S24`/`S25` (y sus correspondientes `Mapa`) resultaron muy cercanos por la separación de columnas del borde; cobertura geométrica verificada al 100.0000 %.

## Aplicación al mapa (30 de diciembre de 2026)

Los hallazgos se quedan como registro. No se tocó ningún archivo de `campus-upiih/`.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | No aplicado | Las posiciones de este plantel salen de su propio trazo y su verificador no acepta Google como fuente. La maqueta queda igual. |
| 2 | No aplicado | Mismo motivo: velarias, pérgolas y kiosco esperan una fuente propia o una foto con permiso. |
| 3 | No aplicado | Mismo motivo. |
| 4 | No aplicado | Mismo motivo. |
| 5 | No aplicado | Mismo motivo. |
| 6 | No aplicado | Mismo motivo. |
| 7 | Sin cambio | Es una nota del encuadre. |
