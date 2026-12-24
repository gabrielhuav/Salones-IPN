# Revisión por 50 zonas de las ocho escuelas del IPN · 23 de diciembre de 2026

Se revisaron **400 zonas** (50 por cada una de las 8 escuelas) usando **Esri World Imagery z19** (Esri, Maxar, Earthstar Geographics; consulta del `2026-12-23`). Ninguna imagen ni tesela de Esri se guardó en el repositorio. Se conservaron los IDs de edificios y destinos, `georreferencia.json`, encuadres y dimensiones de los PNG.

| Plantel | Cuadrícula | Zonas con ajuste | Detalles incorporados | GLB con marca | Registro completo |
| --- | --- | ---: | --- | --- | --- |
| ESCOM · IPN | `5x10` | 23/50 | azoteas, equipos/paneles LAB, arbolado, setos, autos y personas (web y GLB/PNG) | 4.02 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-escom/REVISION_50_ZONAS_2026-12-23.md) |
| ESIME Azcapotzalco | `5x10` | 21/50 | 2 anexos, 1 sup., 3 eq., 0 hitos, 2 setos, 2 claros | 2.36 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-esime-azcapotzalco/REVISION_50_ZONAS_2026-12-23.md) |
| ESIME Culhuacán | `5x10` | 16/50 | 8 anexos, 1 sup., 0 eq., 0 hitos, 2 setos, 2 claros | 3.94 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-esime-culhuacan/REVISION_50_ZONAS_2026-12-23.md) |
| ESIME Ticomán | `5x10` | 13/50 | 1 anexos, 2 sup., 0 eq., 6 hitos, 0 setos, 5 claros | 3.22 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-esime-ticoman/REVISION_50_ZONAS_2026-12-23.md) |
| ESIME Zacatenco | `5x10` | 14/50 | 9 anexos, 5 sup., 1 eq., 0 hitos, 2 setos, 2 claros | 4.90 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-esime-zacatenco/REVISION_50_ZONAS_2026-12-23.md) |
| UPIBI | `5x10` | 12/50 | 3 anexos, 8 sup., 0 eq., 0 hitos, 1 setos, 1 claros | 3.09 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-upibi/REVISION_50_ZONAS_2026-12-23.md) |
| UPIICSA | `10x5` | 20/50 | 0 anexos, 0 sup., 3 eq., 0 hitos, 1 setos, 1 claros | 7.65 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-upiicsa/REVISION_50_ZONAS_2026-12-23.md) |
| UPIITA | `10x5` | 23/50 | 2 anexos, 1 sup., 3 eq., 0 hitos, 1 setos, 1 claros | 2.77 MB | [REVISION_50_ZONAS_2026-12-23.md](../campus-upiita/REVISION_50_ZONAS_2026-12-23.md) |

## Mejoras destacadas

- **ESCOM (`campus-escom/`):** arreglo fotovoltaico de 6 filas sobre `LAB` (nuevo tipo `panel` en `fachadas-vista.js`, al oriente de los lucernarios), equipos/registros/domos/cubo en `1`, `2`, `3`, `4`, `5`, `GOB` y `AUD`, más hileras, claros y setos en `referencia-zona-1/2/3.js` (todos estrictamente dentro de `data.site`). Desde la unificación del 23 dic 2026, estos detalles, las azoteas observadas, el arbolado, los autos y las personas se hornean también en `ESCOM_IPN.glb` / `_sin_marca.glb` (`4.02 MB` / `3.90 MB`) y en `plano_2d.png` / `_sin_marca.png` para coincidir con GitHub Pages.
- **ESIME Azcapotzalco:** tono de azotea recuperado de `edificio-6` (`#b77960`), nave norte no trazada en OSM, cubierta oriente, explanada oriente, equipos sobre `edificio-2`, setos y claros.
- **ESIME Culhuacán:** tono de azotea recuperado de `edificio-10` (`#9f8572`), 8 cubiertas/naves blancas no trazadas en OSM (3 poniente, 3 centrales, 2 suroriente), explanada sur, setos y claros.
- **ESIME Ticomán:** **6 aeronaves** exhibidas en plataforma y jardines (`Aviones_exhibicion`, con franja guinda IPN), cancha exterior suroeste, plataforma central y nave blanca arqueada oriente.
- **ESIME Zacatenco:** nave sur de **Laboratorios Pesados II** (`pesados-2`) con costillas y rótulo `PESADOS II`, anexo central y sur terracota, 6 módulos/carpas blancas en patio norte, paneles solares en `edificio-1`, y los cuatro pasos centrales (`paso-central-1..4`).
- **UPIBI:** **7 canchas deportivas** al oriente de la pista (3 básquetbol, 2 tenis, 2 voleibol) + campo deportivo noreste, 3 anexos/cubiertas observados, seto y claro.
- **UPIICSA:** recuperación de 14 tonos de azotea/pasillos techados (`sinTono` → 0), equipos de azotea en `gobierno`, `culturales` y `sociales`, y claro en explanada del asta bandera.
- **UPIITA:** tonos recuperados en `bicicletas`, `cae`, `cafeteria` y `osm-way-167558024`, paneles solares en `eg` y `a2`, anexo noroeste y cubierta norte del estacionamiento, patio empedrado central, seto y claro.
- **Generador y visor web:** `escena.js` renderiza los nuevos grupos (`Setos_observados`, `Superficies_observadas`, `Anexos_observados`, `Equipos_azotea_observados`, `Aviones_exhibicion` y `Rotulo_extra_*`); `acabado-planteles.js` y `generador.js` incorporan el mapa cenital de azoteas en la vista web manteniendo los PNG planos sin inyección.

## Publicación y verificación

- `docs/mapas/` (GitHub Pages desde `main:/docs`) reconstruido y verificado con `node sitio-web/verificar.mjs`.
- `node verificar-campus-escom.mjs` y `node verificar-planteles-ipn.mjs` en verde.
