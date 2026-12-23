# Siete planteles · revisión sin imagen aérea · 17 diciembre 2026

La imagen aérea de Esri estuvo bloqueada en esta ronda y Overpass tampoco respondió desde el entorno de trabajo. Esta revisión usa sólo lo que ya está en el repositorio: `osm.json`, `correspondencia.json` y `maqueta.json` de cada plantel. Ninguna huella, ID, nivel, encuadre del PNG ni georreferencia cambió.

## Qué se revisó

Una auditoría geométrica de cada `maqueta.json` en una rejilla de 0.5 m:

- construcciones, superficies y caminos que salen del contorno del predio;
- huellas que se enciman entre sí.

## Qué se corrigió

| Problema | Planteles | Corrección |
| --- | --- | --- |
| Caminos que sobresalían del suelo del predio. El generador conservaba un segmento entero si su punto medio caía dentro, aunque medio segmento quedara fuera. | ESIME Azcapotzalco, Ticomán y Zacatenco, UPIBI, UPIITA | `recortarPolilinea` (geometria.mjs) corta cada segmento justo en el borde. Ya no sobresalen, y los tramos que antes se perdían ahora llegan hasta el borde (Zacatenco: 3 065 → 3 189 m de camino dentro del predio). |
| Construcciones del croquis que OSM deja fuera del contorno quedaban sobre el vacío. | ESIME Zacatenco (DAE, 23 m² fuera), UPIITA (CAE, 169 m² fuera) | escena.js añade un suelo propio de 2 m alrededor (`Suelo_anexo_<id>`) a la altura del suelo del predio. La huella no se mueve. |

ESIME Culhuacán y UPIICSA no cambian: sus caminos ya quedaban dentro.

## Comprobación

- `maqueta.json`: sólo cambia `caminos`. `georreferencia.json` es idéntica.
- PNG del mismo tamaño. GLB con los mismos nodos más `Caminos_peatonal` (Azcapotzalco, que antes no tenía tramos peatonales dentro) o `Suelo_anexo_<id>` (Zacatenco, UPIITA).
- `verificar-planteles-ipn.mjs`, `verificar-campus-escom.mjs` y `sitio-web/verificar.mjs` en verde. Visor autónomo reconstruido.

## Pendiente (depende de la imagen aérea o de Gabriel)

- **Árboles.** Seis planteles no tienen ningún árbol: OSM no los registra. Ponerlos sin imagen sería inventar.
- **Barda perimetral.** No se dibujó. El contorno de OSM serviría de trazo, como en ESCOM, pero falta confirmar que cada plantel tiene barda y dónde están los accesos.
- **Huellas encimadas** (datos de OSM, no se tocaron): ESIME Culhuacán, Laboratorios ligeros × Laboratorios pesados (unos 58 m²); UPIITA, construcción sin identificar × Open Source UPIITA (unos 32 m²).
- **Caminos de servicio junto al borde.** Su eje queda dentro, pero la cinta de 5 m sobresale hasta 2.5 m en tramos paralelos al contorno (Zacatenco, UPIITA).
- **Huellas, alturas, estacionamientos y canchas** sin contraste con imagen ni medidas de campo, como dice el README.
