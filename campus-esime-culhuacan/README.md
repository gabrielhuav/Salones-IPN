# ESIME Culhuacán

Abrir [el visor de instalaciones](index.html) para ubicar los diez edificios numerados de la Escuela Superior de Ingeniería Mecánica y Eléctrica, Unidad Culhuacán. El directorio conserva la numeración y las siglas impresas en la lámina del IPN. Por ejemplo, el 3 corresponde a Informática y Comedor, el 8 agrupa Servicio Médico, Servicio Social y Observatorio, y el 10 corresponde a la biblioteca.

El [contraste de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md) relaciona los sectores con el pin de la escuela, fotos históricas y publicaciones del IPN. Las fichas de las canchas recogen su reubicación documentada en marzo de 2026.

La [revisión de 127 zonas](../revision-100-zonas/ecu/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Fuente y trazado

Instituto Politécnico Nacional, ESIME Unidad Culhuacán. *Instalaciones*. Lámina sin fecha impresa visible, consultada el 4 de diciembre de 2026. [Página institucional](https://www.esimecu.ipn.mx/conocenos/instalaciones.html) · [Croquis e índice de edificios](https://esimecu.ipn.mx/assets/files/esimecu/img/B-Conocenos/B4-Instalaciones/instalaciones.jpeg).

En [mapa.js](mapa.js), el eje X crece hacia la derecha y el eje Y hacia abajo. Para reproducir el encuadre se ajustó la lámina a 1024 unidades de ancho y se tomó un recorte de 810 × 345 con origen en (110, 220). El contorno sigue el borde dibujado de las instalaciones. Los polígonos de los edificios aproximan su proyección en la lámina, que muestra también las caras de algunos volúmenes.

Los dos patios, el andador, las dos jardineras y los dos sectores de canchas se distinguieron por el dibujo del suelo. Sus nombres describen su posición para orientar la lectura. Las diez extrusiones tienen ocho unidades gráficas de altura para facilitar la selección en relieve. La escala en metros, las alturas, el norte geográfico, las entradas habilitadas y los recorridos peatonales están pendientes de verificación.

## Mapa móvil

La app Android muestra este plantel en las vistas Mapa, 2D y 3D con huellas de OpenStreetMap y los identificadores de este croquis. [Fuentes, identificación y pendientes del mapa móvil](MAPA_MOVIL.md)

La maqueta tiene detalle propio por 50 zonas: fachadas, cubiertas, andadores techados, canchas, plaza y accesos. El [registro](REVISION_50_ZONAS_DETALLE.md) separa lo observado de lo aproximado y cita cada fuente.

Para cambiar una pieza se edita [detalle/](detalle/) y se ejecuta, en este orden:

```
node campus-esime-culhuacan/detalle/construir-detalle.mjs
node generador-planteles/construir-maqueta.mjs esime-culhuacan
```

Después se exporta como los demás planteles, según el [generador](../generador-planteles/README.md).
