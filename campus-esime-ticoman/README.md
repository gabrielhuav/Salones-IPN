# ESIME Ticomán

Croquis de la Escuela Superior de Ingeniería Mecánica y Eléctrica, Unidad Ticomán, en avenida Ticomán 600, San José Ticomán, Gustavo A. Madero, Ciudad de México. Abrir [index.html](index.html) para consultar cada lugar en planta o en relieve.

La [revisión de 133 zonas](../revision-100-zonas/emt/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Fuentes

El Instituto Politécnico Nacional publica el plano de la unidad en su sección Instalaciones. De ahí salen los nombres y el lugar de cada edificio. Consulta del 24 de diciembre de 2026. [Página institucional](https://www.esimetic.ipn.mx/conocenos/instalaciones.html) · [Plano de la ESIME Ticomán, JPG](https://www.esimetic.ipn.mx/assets/files/esimetic/img/conocenos/Instalaciones/planouesimetic.jpg).

Los contornos son los de la maqueta 3D: OpenStreetMap (© colaboradores de OpenStreetMap, ODbL 1.0) para los ocho edificios grandes, y una aproximación a partir del plano para el resto.

## Cómo leer el croquis

El norte queda hacia arriba, igual que en la maqueta 3D y en la app. El plano del IPN se publica al revés, con el sur arriba. Cada metro equivale a 4 unidades: `x = (X + 170) · 4` y `y = (Z + 195) · 4`, donde X y Z son los metros del modelo. Por eso el croquis y `plano_2d.png` coinciden. Las alturas del relieve son esquemáticas.

## Qué cambió el 24 de diciembre de 2026

El croquis anterior seguía una lámina que el IPN ya sustituyó. El plano actual pone varias letras en otro lugar.

| Lugar | Antes | Ahora |
| --- | --- | --- |
| Biblioteca | Dentro del Edificio B | Edificio propio en forma de cruz, al oriente del A |
| Posgrado (`posgrado`) | En el edificio en forma de cruz | Edificio D, al sur |
| Edificio D | Bloque aparte de Posgrado | Es el mismo edificio que Posgrado |
| Edificio A | En la fila de D y Cafetería | Gobierno, entre el hangar y la Biblioteca |
| Edificio B | Junto al acceso | Entre el A y el C |
| Edificio C | Tres cuerpos: C-1, C-2 y C-3 | Un solo edificio, gemelo del D |
| Cafetería | Entre A y D | Junto al estacionamiento chico |
| Hangar | Dos naves | Una sola nave, con plataforma al norte |
| Acceso | Junto al B | Sobre Calzada Ticomán, junto al estacionamiento |

Se agregan E, F, G, H, Laboratorios Ligeros, Salón de los espejos, Fomento Deportivo, las canchas, las plazas y los dos aviones.

## Falta confirmar

- **Oficinas por piso.** El plano actual no las trae. Las fichas de la lámina anterior no se pasaron al croquis, porque sus letras señalaban otros edificios. Siguen en el [contraste de 100 zonas](CONTRASTE_MAPS_100_ZONAS.md).
- **Contornos aproximados:** F, G, H, Salón de los espejos, Fomento Deportivo y Cafetería. La Cafetería es la menos segura.
- **Puertas, interiores y linderos.**

## Maqueta 3D

La maqueta usa el mismo plano del IPN. El croquis usa las mismas huellas y los mismos identificadores.

- [Registro de las 50 zonas](REVISION_50_ZONAS_2026-12-24.md): qué había, qué cambió, de dónde sale y qué falta comprobar.
- `arquitectura.mjs`: fachadas, techos, aeronaves, plazas y reja. `trazo.mjs`: las herramientas de dibujo que usa.
- `capturas-2026-12-24/`: vistas de antes y después.

## Mapa móvil

La app Android muestra este plantel en las vistas Mapa, 2D y 3D con huellas de OpenStreetMap y los identificadores de este croquis. [Fuentes, identificación y pendientes del mapa móvil](MAPA_MOVIL.md)
