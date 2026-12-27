# UPIIT · Comparación con la UAM Azcapotzalco

Referencia: rama del PR #25 de `navegacion-uam-equipo-00`, carpeta `campus/`, consultada el 24 de diciembre de 2026. Se leyeron su README, la revisión de 50 zonas, el visor y los datos, y se miraron sus láminas de comparación.

**Resultado:** UPIIT ya se recorre igual, pero no tiene el mismo detalle. La UAM se modeló con fotos, imagen aérea y recorridos de 360°. La UPIIT se modeló con contornos abiertos y se contrastó con la vista aérea de Esri el 27 de diciembre.

| Aspecto | UAM Azcapotzalco | UPIIT | Estado |
| --- | --- | --- | --- |
| Zonas | 50 lugares, cada uno con un detalle propio | 50 partes iguales del predio, con ficha y fuente | Distinto criterio |
| Vista a nivel de piso | Cámaras de detalle por lugar | Botón «Ver a pie» en las 50 zonas | Corregido |
| Noche | Luminarias y ventanas encendidas | Luminarias y ventanas, ilustrativas | Corregido |
| Buscar un lugar | Listas de sectores e interiores | Buscador de zonas y lugares | Corregido |
| Guardar imagen | Sí | Sí, con el aviso de copyright | Corregido |
| Puertas, repisones, guarniciones y topes | Sí | Sí, supuestos | Corregido |
| Entorno | Calles, banquetas y llegadas | Calles, dos cruces, semáforo, rejas, fuente y estacionamientos de OSM | Corregido |
| Fachadas | Según fotos | Supuestas | Falta fuente |
| Alturas y niveles | Según fotos | Dos niveles por la página del IPN en Gobierno; metros y demás edificios, supuestos | Falta fuente |
| Jardines, pavimentos y mobiliario | Observados | Patio poniente y ágora contrastados, resto por confirmar | Falta fuente |
| Interiores | 13 vistas | Ninguno | Falta plano |
| Red peatonal | 129 nodos y 109 destinos | Ninguna: no se sabe dónde están las puertas | Falta visita o plano |
| Edición dentro del visor | Sí | No; se edita `trazo.mjs` | Fuera del encargo |

## Tamaño del modelo

| Modelo | Piezas con nombre | Triángulos | GLB |
| --- | ---: | ---: | ---: |
| UAM Azcapotzalco | 18 474 | 622 767 | 12.3 MB |
| UAM Lerma | 7 065 | 222 623 | 6.3 MB |
| UPIIT | 108 | 50 162 | 2.7 MB |

Las piezas no se comparan directo: UPIIT une las de un mismo material. Los triángulos sí muestran la diferencia. No conviene igualarla con adornos inventados.

## Qué se corrigió

- **Puertas que flotaban.** El zócalo tapaba su parte baja. Ahora llegan al piso, con umbral y marco. El error sólo se veía a nivel de piso.
- **Una mancha tomada por edificio.** En el parque vecino, una huella automática cubría la fuente pública. Se quitó.
- **Identificación de Gobierno.** El punto de la escuela en Overture Maps cae dentro de la huella mayor. Apoya la identificación, sin confirmarla.

## Qué falta y de dónde saldría

1. **Fotos de fachadas:** upiit.ipn.mx o una visita. Es lo que más acercaría el mapa al de la UAM.
2. **Imagen aérea fechada.** Esri permitió revisar patio poniente, cubierta y gradas. Quedan por confirmar jardines, estacionamiento, domo y aulas de 2024.
3. **Plano de la escuela:** puertas, interiores y red peatonal.
