# ESIME Azcapotzalco · Revisión por 50 zonas · 23 de diciembre de 2026

División sistemática del predio en **50 zonas (5x10)** contrastadas contra **Esri World Imagery z19** (Esri, Maxar, Earthstar Geographics; teselas `x 117708–117713`, `y 233194–233199`, consulta del `2026-12-23`). Las teselas y láminas de inspección se conservaron fuera del repositorio.

- **Encuadre del predio (m):** `x [-158.3, 158.3]`, `z [-172.4, 172.4]`.
- **Desfase OSM ↔ imagen aplicado:** `[0.5, 0]` m.
- **Zonas con ajustes o detalles añadidos:** 21 / 50.
- **Zonas con alertas automáticas de densidad/azotea:** 13 / 50.
- **Contrato:** georreferencia, IDs de edificios, límites de PNG y dimensiones sin cambios.

| Zona | Límites x/z (m) | Predio | Copas Esri | Copas modelo | Edificios | Estado / cambio aplicado |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `Z01` | `[-158.3, -95.0] × [-172.4, -138.0]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z02` | `[-95.0, -31.7] × [-172.4, -138.0]` | 0.6% | 0.0% | 0 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z03` | `[-31.7, 31.7] × [-172.4, -138.0]` | 17.3% | 19.1% | 1 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z04` | `[31.7, 95.0] × [-172.4, -138.0]` | 17.6% | 21.9% | 2 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z05` | `[95.0, 158.3] × [-172.4, -138.0]` | 64.2% | 40.4% | 12 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z06` | `[-158.3, -95.0] × [-138.0, -103.5]` | 30.7% | 34.7% | 4 | — | Anexo observado `nave-norte`: Construcción rectangular terracota al norte de edificio-3 no trazada en OSM. |
| `Z07` | `[-95.0, -31.7] × [-138.0, -103.5]` | 86.9% | 29.8% | 13 | — | Anexo observado `nave-norte`: Construcción rectangular terracota al norte de edificio-3 no trazada en OSM. |
| `Z08` | `[-31.7, 31.7] × [-138.0, -103.5]` | 100.0% | 38.1% | 13 | `edificio-1` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z09` | `[31.7, 95.0] × [-138.0, -103.5]` | 55.1% | 54.9% | 12 | `edificio-1` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z10` | `[95.0, 158.3] × [-138.0, -103.5]` | 77.8% | 40.4% | 9 | `posgrado` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z11` | `[-158.3, -95.0] × [-103.5, -69.0]` | 59.9% | 24.6% | 3 | `edificio-3`, `osm-way-352202060` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z12` | `[-95.0, -31.7] × [-103.5, -69.0]` | 100.0% | 14.8% | 4 | `edificio-2`, `edificio-3`, `osm-way-352202060` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z13` | `[-31.7, 31.7] × [-103.5, -69.0]` | 100.0% | 33.0% | 5 | `edificio-1`, `edificio-2` | Equipo de azotea `edificio-2`: aire |
| `Z14` | `[31.7, 95.0] × [-103.5, -69.0]` | 55.3% | 56.1% | 16 | `edificio-1` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z15` | `[95.0, 158.3] × [-103.5, -69.0]` | 63.6% | 38.7% | 8 | `posgrado` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z16` | `[-158.3, -95.0] × [-69.0, -34.5]` | 67.1% | 58.0% | 4 | `edificio-3` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z17` | `[-95.0, -31.7] × [-69.0, -34.5]` | 100.0% | 10.9% | 0 | `edificio-2`, `edificio-3` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z18` | `[-31.7, 31.7] × [-69.0, -34.5]` | 100.0% | 55.0% | 13 | `edificio-2`, `osm-way-353889874` | Equipo de azotea `edificio-2`: aire Seto bajo observado (`Setos_observados`). |
| `Z19` | `[31.7, 95.0] × [-69.0, -34.5]` | 55.5% | 44.4% | 9 | — | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z20` | `[95.0, 158.3] × [-69.0, -34.5]` | 49.6% | 19.3% | 3 | — | Superficie observada `patio-oriente`: Explanada pavimentada del predio anexo oriente. Anexo observado `cubierta-oriente`: Cubierta ligera clara en el predio anexo oriente. Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z21` | `[-158.3, -95.0] × [-34.5, -0.0]` | 74.3% | 43.6% | 3 | `edificio-3` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z22` | `[-95.0, -31.7] × [-34.5, -0.0]` | 100.0% | 12.5% | 1 | `edificio-2`, `edificio-3` | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z23` | `[-31.7, 31.7] × [-34.5, -0.0]` | 100.0% | 45.0% | 13 | `edificio-2`, `edificio-8`, `osm-way-353889874` | Equipo de azotea `edificio-2`: aire Seto bajo observado (`Setos_observados`). |
| `Z24` | `[31.7, 95.0] × [-34.5, -0.0]` | 55.7% | 24.8% | 7 | — | Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z25` | `[95.0, 158.3] × [-34.5, -0.0]` | 35.5% | 21.8% | 3 | — | Superficie observada `patio-oriente`: Explanada pavimentada del predio anexo oriente. Anexo observado `cubierta-oriente`: Cubierta ligera clara en el predio anexo oriente. Claro aplicado para evitar copas sobre pavimento/canchas/explanada. |
| `Z26` | `[-158.3, -95.0] × [0.0, 34.5]` | 81.2% | 18.5% | 6 | `edificio-3` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z27` | `[-95.0, -31.7] × [0.0, 34.5]` | 100.0% | 41.1% | 17 | `edificio-2`, `edificio-3`, `edificio-5` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z28` | `[-31.7, 31.7] × [0.0, 34.5]` | 100.0% | 30.0% | 10 | `edificio-2`, `edificio-5`, `edificio-8` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z29` | `[31.7, 95.0] × [0.0, 34.5]` | 55.7% | 27.7% | 6 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z30` | `[95.0, 158.3] × [0.0, 34.5]` | 21.5% | 38.5% | 3 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z31` | `[-158.3, -95.0] × [34.5, 69.0]` | 88.4% | 38.8% | 13 | `edificio-4` | Seto bajo observado (`Setos_observados`). |
| `Z32` | `[-95.0, -31.7] × [34.5, 69.0]` | 100.0% | 24.8% | 2 | `edificio-5`, `edificio-10` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z33` | `[-31.7, 31.7] × [34.5, 69.0]` | 100.0% | 42.9% | 19 | `edificio-5` | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z34` | `[31.7, 95.0] × [34.5, 69.0]` | 56.1% | 57.0% | 16 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z35` | `[95.0, 158.3] × [34.5, 69.0]` | 7.2% | 33.3% | 1 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z36` | `[-158.3, -95.0] × [69.0, 103.5]` | 95.6% | 29.8% | 10 | `edificio-4` | Seto bajo observado (`Setos_observados`). |
| `Z37` | `[-95.0, -31.7] × [69.0, 103.5]` | 100.0% | 22.3% | 0 | `edificio-5`, `edificio-6`, `edificio-10` | Tono de azotea recuperado para `edificio-6`: `#b77960`. |
| `Z38` | `[-31.7, 31.7] × [69.0, 103.5]` | 100.0% | 39.2% | 9 | `edificio-5`, `edificio-6` | Tono de azotea recuperado para `edificio-6`: `#b77960`. |
| `Z39` | `[31.7, 95.0] × [69.0, 103.5]` | 48.2% | 31.7% | 8 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z40` | `[95.0, 158.3] × [69.0, 103.5]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z41` | `[-158.3, -95.0] × [103.5, 138.0]` | 24.3% | 9.1% | 1 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z42` | `[-95.0, -31.7] × [103.5, 138.0]` | 47.1% | 37.5% | 5 | `edificio-5`, `edificio-6`, `edificio-10` | Tono de azotea recuperado para `edificio-6`: `#b77960`. |
| `Z43` | `[-31.7, 31.7] × [103.5, 138.0]` | 69.9% | 60.6% | 15 | `edificio-5`, `edificio-6` | Tono de azotea recuperado para `edificio-6`: `#b77960`. |
| `Z44` | `[31.7, 95.0] × [103.5, 138.0]` | 34.0% | 41.6% | 7 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z45` | `[95.0, 158.3] × [103.5, 138.0]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z46` | `[-158.3, -95.0] × [138.0, 172.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z47` | `[-95.0, -31.7] × [138.0, 172.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z48` | `[-31.7, 31.7] × [138.0, 172.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |
| `Z49` | `[31.7, 95.0] × [138.0, 172.4]` | 22.6% | 38.2% | 4 | — | Contrastada en Esri z19; sin discrepancias que requieran cambio. |
| `Z50` | `[95.0, 158.3] × [138.0, 172.4]` | 0.0% | 0.0% | 0 | — | Fuera del predio; sin cambios. |

## Alcance y límites

- Todas las coordenadas están en metros del modelo (`x` al este, `z` al sur) con lectura aproximada de ±1.5–3 m sobre Esri z19.
- No se guardaron ni redistribuyeron teselas ni capturas de Esri.
- Las geometrías añadidas son observaciones visuales aproximadas, sin levantamiento de campo.
