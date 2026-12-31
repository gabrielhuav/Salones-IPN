# UPIEM (`UPM`) · Hallazgos del cotejo XYZ a zoom 21 (Microsoft Edge + Google Maps)

- **Fecha:** 2026-12-30
- **Cobertura geométrica verificada (`cotejo_xyz.py`):**
  - `Mapa`: **3 encuadres** (`M01–M03`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
  - `Satélite`: **3 encuadres** (`S01–S03`) · **124/124 completas** · 0 parciales · 0 pendientes · **100.0000 % del predio**
- **Imágenes:** consultadas sólo para observar y anotar; ninguna imagen de Google Maps se guardó en el repositorio.

## Diferencias reales frente a `campus-upiem/plano_2d.png`

### Candidatas a mejora de detalle no estructural
1. **Paneles solares en la nave larga norte del bloque sur (`S02`):** matriz mucho más grande, ocupando casi todo el ancho en el extremo oeste (en `plano_2d.png` aparece como parche pequeño centrado).
2. **Remates oeste de las tres naves largas del sur (`S02`):** presentan franjas/marquesinas rojizas oscuras en sus extremos oeste (en `plano_2d.png` son beige planos).
3. **Estacionamiento oeste (`S02`):** cajón azul de accesibilidad pintado al norte del acceso frente al bloque sur de `Baños 2`.
4. **Estacionamiento sur sobre Av. Wilfrido Massieu (`S03`):** fila continua de al menos 10 cajones blancos perpendiculares a lo largo de la fachada sur hasta `Baños 1` (en `plano_2d.png` sólo hay 4).
5. **Terraza/anexo este bajo «Palapas» (`S02`):** varios segmentos de techo rojizo/terracota enmarcando dos volúmenes/patios rectangulares blancos.
6. **Equipo de azotea (`S01`):** estructura blanca rectangular prominente sobre la azotea del bloque este frente a `Baños 2`.

### Notas de la capa Mapa
- `M01–M03`: Google Maps omite las tres naves largas del sur y el polígono de `Baños 1`, dibuja el acceso sur como brazo cerrado e incluye un bloque inclinado aislado cerca de «Palapas» que no existe en satélite (`S01/S02`).

## Aplicación al mapa (30 de diciembre de 2026)

Cada punto se volvió a mirar en el satélite de Google Maps antes de tocar el modelo. Google sólo se miró: lugar y tamaño van a ojo.

| Punto | Resultado | Detalle |
|---|---|---|
| 1 | Aplicado | Paneles casi de todo el ancho en el extremo poniente del Edificio 63. |
| 2 | Aplicado | Franja rojiza en el extremo poniente de las seis naves de aulas. |
| 3 | Aplicado | Cajón azul de accesibilidad al norte del estacionamiento. |
| 4 | Aplicado | Fila de once cajones blancos a lo largo de la fachada sur. |
| 5 | Aplicado | Dos cubiertas blancas enmarcadas por techos rojizos. |
| 6 | Aplicado | Equipo blanco grande sobre la azotea del bloque oriente. |
