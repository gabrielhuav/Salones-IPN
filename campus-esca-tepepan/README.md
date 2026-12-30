# ESCA Tepepan

Mapa de la Escuela Superior de Comercio y Administración, Unidad Tepepan, del IPN, en Periférico Sur 4863, Xochimilco, Ciudad de México. Abrir [el croquis](index.html) o la maqueta 3D desde el [visor de planteles](../generador-planteles/Visor_planteles_autonomo.html).

La [revisión por 50 zonas](REVISION_50_ZONAS_2026-12-24.md) dice qué se dibujó en cada parte del predio, con qué fuente y qué falta. Las fuentes y sus licencias están en [FUENTES.md](FUENTES.md).

La [revisión de 135 zonas](../revision-100-zonas/tep/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar.

## Referencias del plano

| Clave | Lugar | Cómo reconocerlo |
| --- | --- | --- |
| G | Edificio de Gobierno | Dos niveles acristalados con faldón rojo, frente a la Plaza Cívica. |
| A | Edificio A | Cuatro niveles, al sur de la cafetería. |
| B | Edificio B | Cuatro niveles, al centro, con una escalera metálica al sur. |
| C | Edificio C | Cuatro niveles, al nororiente, junto al andador a Periférico. |
| Caf | Cafetería | Cascarón rojo plegado sobre un cuerpo acristalado. |
| Gim | Gimnasio | Nave con bóveda y tragaluces, junto a la alberca. |
| 1 a 3 | Accesos | Periférico Sur, Salubridad y Av. Arenal. |

## Qué es aproximado

- **Alturas.** Los niveles de Gobierno, A, B, C y la cafetería salen de fuentes del IPN. La altura de cada entrepiso, 3.4 m, es estimada. La del gimnasio y la del cascarón también.
- **Fachadas.** Las bandas de ventana, los muros ciegos y la planta baja remetida siguen las fotografías oficiales. El número de módulos y las puertas son supuestos.
- **Construcciones ligeras.** Aulas prefabricadas, casetas y cubiertas se situaron a ojo sobre la imagen aérea. Las que no tienen nombre publicado se describen por su aspecto.
- **Equipamiento.** Cajones, autos, personas, luminarias, bancas y barda son ilustrativos.

## Cómo se genera

```
node campus-esca-tepepan/construir-detalles.mjs
node generador-planteles/construir-maqueta.mjs esca-tepepan
node campus-esca-tepepan/verificar.mjs
```

`construir-detalles.mjs` escribe el croquis, las piezas propias, las zonas y su documento. Después se exportan el GLB y el plano como en los demás planteles, según el [README del generador](../generador-planteles/README.md).
