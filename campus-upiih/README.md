# UPIIH · mapa 3D del Campus Hidalgo

Mapa de la Unidad Profesional Interdisciplinaria de Ingeniería Campus Hidalgo (UPIIH), en San Agustín Tlaxiaca. Comparte el conjunto con el CECyT 16 «Hidalgo». El modelo se divide en 50 zonas y cada elemento indica su fuente y su certeza.

Para verlo, abre [Visor_UPIIH_autonomo.html](Visor_UPIIH_autonomo.html). No necesita servidor.

En **Explorar por zonas**, elige **Ver las 50 zonas** y toca un sector o usa las flechas. La rejilla de 10 × 5 cubre el conjunto construido. [Abrir Z01](Visor_UPIIH_autonomo.html?zona=Z01). La capa es sólo del visor y conserva las fichas de fuentes y certeza.

La [revisión de 130 zonas](../revision-100-zonas/uph/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. El modelo sólo cambió de aspecto: las posiciones siguen saliendo del croquis y de fuentes abiertas.

## Qué contiene

- Veintinueve construcciones y cubiertas. A las catorce cubiertas situadas en Esri se suman los ocho edificios del croquis, el arcotecho, la velaria, tres grupos de casetas, el taller de ISISA y la vigilancia.
- Plazas, andadores, jardineras de tezontle, estacionamiento, dos canchas, muros, mallas y reja guinda con las siglas IPN, con portón, pluma y vigilantes ilustrativos.
- Matorral, autos y personas ilustrativos, que se pueden ocultar.
- Vista 3D y planta, ficha por zona y por edificio, hora del día y color por certeza.

## Qué tan seguro es

| Letra | Significado | Elementos |
| --- | --- | ---: |
| A | Documentado en el croquis y las fotos del IPN | 35 |
| B | Posición documentada, con medidas o detalle estimados | 25 |
| C | Existe, pero su posición o tamaño están estimados | 30 |
| D | Ilustrativo, sin fuente propia | Matorral, autos y personas |

Las construcciones C llevan un contorno ámbar punteado en el modelo y el signo ≈ en su nombre. El detalle está en la [revisión de las 50 zonas](REVISION_50_ZONAS.md) y en las [fuentes](FUENTES.md).

## Cómo se modifica

1. Edita [levantamiento.mjs](levantamiento.mjs) (inventario en píxeles del croquis) o [zonas.mjs](zonas.mjs) (trabajo por zona). [control.json](control.json) guarda los puntos de ajuste.
2. Ejecuta desde la raíz del repositorio:

```sh
node campus-upiih/construir-maqueta.mjs
node campus-upiih/construir-visor.mjs
```

3. Exporta los GLB y los planos. Hay dos formas:
   - Con navegador: `node campus-upiih/servidor.mjs`, abre `http://127.0.0.1:8797/campus-upiih/` y pulsa **Exportar GLB y PNG**.
   - Sin navegador: `UPIIH_NODO=<carpeta> xvfb-run -a node campus-upiih/exportar-nodo.mjs`, donde la carpeta contiene los paquetes `gl` y `@napi-rs/canvas`.
4. Comprueba el resultado con `node verificar-campus-upiih.mjs`, y con `node sitio-web/construir.mjs` y `node sitio-web/verificar.mjs` si cambió el visor.

`exportar-nodo.mjs capturas <carpeta>` dibuja las vistas de [vistas.json](vistas.json).

El croquis ajustado sigue siendo la base de este visor propio. El contraste del 27 de diciembre con Esri y las [huellas de OSM](contraste-osm.json) se documenta en [FUENTES.md](FUENTES.md). Se conserva la calibración original.
