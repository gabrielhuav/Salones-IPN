# UPIICSA · Revisión por 50 zonas · 23 de diciembre de 2026

División sistemática del predio en **50 zonas (10x5)** contrastadas contra **Esri World Imagery z19** (Esri, Maxar, Earthstar Geographics; teselas `x 117825–117835`, `y 233338–233344`, consulta del `2026-12-23`). Las teselas y láminas de inspección se conservaron fuera del repositorio.

- **Encuadre del predio (m):** `x [-309.6, 309.6]`, `z [-201.9, 201.9]`.
- **Desfase OSM ↔ imagen aplicado:** `[-1, 2]` m.
- **Zonas con ajustes o detalles añadidos:** 20 / 50.
- **Zonas con alertas automáticas de densidad/azotea:** 2 / 50.
- **Contrato:** georreferencia, IDs de edificios, límites de PNG y dimensiones sin cambios.

| Zona | Límites x/z (m) | Predio | Copas Esri | Copas modelo | Edificios | Estado / cambio aplicado |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `Z01` | `[-309.6, -247.7] × [-201.9, -121.2]` | 64.8% | 44.8% | 23 | `graduados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z02` | `[-247.7, -185.7] × [-201.9, -121.2]` | 90.6% | 29.5% | 17 | `graduados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z03` | `[-185.7, -123.8] × [-201.9, -121.2]` | 79.7% | 36.9% | 18 | `basicas`, `ligeros`, `osm-way-461008117` | Tono de azotea recuperado para `osm-way-461008117`: `#695c55`. |
| `Z04` | `[-123.8, -61.9] × [-201.9, -121.2]` | 68.2% | 38.0% | 14 | `basicas`, `ligeros`, `osm-way-461008115`, `osm-way-461008116` (+1) | Tono de azotea recuperado para `osm-way-461008115`: `#56453a`. Tono de azotea recuperado para `osm-way-461008116`: `#674a31`. Tono de azotea recuperado para `osm-way-461008117`: `#695c55`. |
| `Z05` | `[-61.9, -0.0] × [-201.9, -121.2]` | 55.9% | 31.1% | 11 | `sociales`, `osm-way-461008115` | Tono de azotea recuperado para `osm-way-461008115`: `#56453a`. |
| `Z06` | `[-0.0, 61.9] × [-201.9, -121.2]` | 42.6% | 21.7% | 3 | `sociales` | Equipo de azotea `sociales`: aire |
| `Z07` | `[61.9, 123.8] × [-201.9, -121.2]` | 29.8% | 37.4% | 9 | `sociales` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z08` | `[123.8, 185.7] × [-201.9, -121.2]` | 18.0% | 38.6% | 4 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z09` | `[185.7, 247.6] × [-201.9, -121.2]` | 6.2% | 41.9% | 4 | `gimnasio` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z10` | `[247.6, 309.6] × [-201.9, -121.2]` | 0.0% | 0.0% | 0 | `gimnasio` | Fuera del predio; sin cambios. |
| `Z11` | `[-309.6, -247.7] × [-121.2, -40.4]` | 14.7% | 36.4% | 5 | `graduados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z12` | `[-247.7, -185.7] × [-121.2, -40.4]` | 32.3% | 20.1% | 6 | `graduados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z13` | `[-185.7, -123.8] × [-121.2, -40.4]` | 61.5% | 15.7% | 5 | `basicas` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z14` | `[-123.8, -61.9] × [-121.2, -40.4]` | 96.0% | 44.7% | 32 | `basicas`, `osm-way-461008115`, `osm-way-461008116` | Tono de azotea recuperado para `osm-way-461008115`: `#56453a`. Tono de azotea recuperado para `osm-way-461008116`: `#674a31`. |
| `Z15` | `[-61.9, -0.0] × [-121.2, -40.4]` | 100.0% | 51.5% | 26 | `gobierno`, `sociales`, `osm-way-461008114`, `osm-way-461008115` | Equipo de azotea `gobierno`: aire Tono de azotea recuperado para `osm-way-461008114`: `#625d4c`. Tono de azotea recuperado para `osm-way-461008115`: `#56453a`. |
| `Z16` | `[-0.0, 61.9] × [-121.2, -40.4]` | 100.0% | 26.7% | 20 | `culturales`, `sociales`, `osm-way-461008110`, `osm-way-461008113` (+1) | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. Tono de azotea recuperado para `osm-way-461008110`: `#8e654c`. Tono de azotea recuperado para `osm-way-461008113`: `#7b5540`. Tono de azotea recuperado para `osm-way-461008114`: `#625d4c`. |
| `Z17` | `[61.9, 123.8] × [-121.2, -40.4]` | 100.0% | 33.2% | 19 | `culturales`, `sociales`, `osm-way-461008110`, `osm-way-461008111` (+1) | Tono de azotea recuperado para `osm-way-461008110`: `#8e654c`. Tono de azotea recuperado para `osm-way-461008111`: `#6a523f`. Tono de azotea recuperado para `osm-way-461008113`: `#7b5540`. |
| `Z18` | `[123.8, 185.7] × [-121.2, -40.4]` | 100.0% | 47.1% | 37 | `culturales`, `osm-way-461008109`, `osm-way-461008111`, `osm-way-461008112` | Tono de azotea recuperado para `osm-way-461008109`: `#654e3e`. Tono de azotea recuperado para `osm-way-461008111`: `#6a523f`. Tono de azotea recuperado para `osm-way-461008112`: `#6b4e3b`. |
| `Z19` | `[185.7, 247.6] × [-121.2, -40.4]` | 100.0% | 24.9% | 12 | `gimnasio`, `osm-way-461171583` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z20` | `[247.6, 309.6] × [-121.2, -40.4]` | 79.0% | 39.4% | 25 | `gimnasio`, `osm-way-1309500417` | Tono de azotea recuperado para `osm-way-1309500417`: `#919f9b`. |
| `Z21` | `[-309.6, -247.7] × [-40.4, 40.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z22` | `[-247.7, -185.7] × [-40.4, 40.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z23` | `[-185.7, -123.8] × [-40.4, 40.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z24` | `[-123.8, -61.9] × [-40.4, 40.4]` | 7.7% | 76.0% | 4 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z25` | `[-61.9, -0.0] × [-40.4, 40.4]` | 50.8% | 45.4% | 20 | `gobierno` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z26` | `[-0.0, 61.9] × [-40.4, 40.4]` | 85.8% | 23.1% | 20 | `culturales` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z27` | `[61.9, 123.8] × [-40.4, 40.4]` | 100.0% | 25.1% | 12 | `culturales`, `ingenieria` | Equipo de azotea `culturales`: aire |
| `Z28` | `[123.8, 185.7] × [-40.4, 40.4]` | 100.0% | 34.0% | 27 | `culturales`, `ingenieria`, `osm-way-461008108`, `osm-way-461008109` | Tono de azotea recuperado para `osm-way-461008108`: `#875139`. Tono de azotea recuperado para `osm-way-461008109`: `#654e3e`. |
| `Z29` | `[185.7, 247.6] × [-40.4, 40.4]` | 100.0% | 45.0% | 15 | `ingenieria`, `pesados`, `osm-way-461008107`, `osm-way-461008108` | Tono de azotea recuperado para `osm-way-461008107`: `#6e4a3b`. Tono de azotea recuperado para `osm-way-461008108`: `#875139`. |
| `Z30` | `[247.6, 309.6] × [-40.4, 40.4]` | 75.3% | 35.3% | 20 | `pesados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z31` | `[-309.6, -247.7] × [40.4, 121.2]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z32` | `[-247.7, -185.7] × [40.4, 121.2]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z33` | `[-185.7, -123.8] × [40.4, 121.2]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z34` | `[-123.8, -61.9] × [40.4, 121.2]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z35` | `[-61.9, -0.0] × [40.4, 121.2]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z36` | `[-0.0, 61.9] × [40.4, 121.2]` | 12.3% | 14.4% | 1 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z37` | `[61.9, 123.8] × [40.4, 121.2]` | 65.1% | 29.6% | 12 | `ingenieria` | Seto bajo observado (`Setos_observados`). |
| `Z38` | `[123.8, 185.7] × [40.4, 121.2]` | 99.4% | 35.7% | 24 | `ingenieria` | Seto bajo observado (`Setos_observados`). |
| `Z39` | `[185.7, 247.6] × [40.4, 121.2]` | 100.0% | 42.3% | 14 | `ingenieria`, `pesados`, `osm-way-461008105`, `osm-way-461008106` (+1) | Seto bajo observado (`Setos_observados`). Tono de azotea recuperado para `osm-way-461008105`: `#6c4838`. Tono de azotea recuperado para `osm-way-461008106`: `#724d3c`. Tono de azotea recuperado para `osm-way-461008107`: `#6e4a3b`. |
| `Z40` | `[247.6, 309.6] × [40.4, 121.2]` | 74.6% | 25.6% | 9 | `pesados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z41` | `[-309.6, -247.7] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z42` | `[-247.7, -185.7] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z43` | `[-185.7, -123.8] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z44` | `[-123.8, -61.9] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z45` | `[-61.9, -0.0] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z46` | `[-0.0, 61.9] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z47` | `[61.9, 123.8] × [121.2, 201.9]` | 0.0% | 0.0% | 0 | — | Seto bajo observado (`Setos_observados`). |
| `Z48` | `[123.8, 185.7] × [121.2, 201.9]` | 18.4% | 39.5% | 6 | — | Seto bajo observado (`Setos_observados`). |
| `Z49` | `[185.7, 247.6] × [121.2, 201.9]` | 72.4% | 44.4% | 14 | `pesados`, `osm-way-461008105` | Seto bajo observado (`Setos_observados`). Tono de azotea recuperado para `osm-way-461008105`: `#6c4838`. |
| `Z50` | `[247.6, 309.6] × [121.2, 201.9]` | 27.0% | 18.3% | 3 | `pesados` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |

## Alcance y límites

- Todas las coordenadas están en metros del modelo (`x` al este, `z` al sur) con lectura aproximada de ±1.5–3 m sobre Esri z19.
- No se guardaron ni redistribuyeron teselas ni capturas de Esri.
- Las geometrías añadidas son observaciones visuales aproximadas, sin levantamiento de campo.
