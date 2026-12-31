# carros/

Diseños de vehículos para mapas 3D hechos con three.js: los autos más vistos en México, taxis de varias épocas, trolebuses, micros, autobuses, motos, camiones y tráileres, y clásicos de la Ciudad de México. `node carros/verificar.mjs` dice cuántos van. La carpeta no depende de ningún campus: se copia completa a otro proyecto y sólo necesita `three`.

**Es la misma carpeta en Salones UAM y en Salones IPN.** Se cambia en uno y se copia completa al otro. Si las copias se separan, `node carros/verificar.mjs` avisa (ver abajo).

| Archivo | Qué hace |
|---|---|
| `catalogo-carros.js` | Todos los autos por clave (`d001`…), taxis (`taxi1`…, `tz01`…), pinturas y qué tan seguido sale cada uno |
| `catalogo-vehiculos.js` | Micros, trolebuses, autobuses, motos, camiones y tráileres (`v01`…) y qué circula por cada vía (`tipoEnVia`) |
| `autos-base.js`, `autos-clasicos.js`, `autos-recientes.js`, `vehiculos-pasaje.js`, `vehiculos-motos.js`, `vehiculos-carga.js` | Los datos: un renglón por diseño, con el vehículo original anotado al final |
| `autos-modernos.js` | Autos hechos mirando fotos reales: silueta, faros, parrilla y calaveras de cada uno. El comentario dice qué fotos se vieron. En `autos-recientes.js`, los renglones que empiezan con `sedan`, `hatch` o `suv` se hicieron igual |
| `autos-rehechos.js` | Autos que ya existían y se volvieron a dibujar mirando fotos reales. La clave y el lugar en el tráfico son los de siempre; su renglón manda sobre el original |
| `autos-servicio.js`, `servicio-dibujo.js` | Patrullas de la Ciudad de México y del Estado de México, CUSAEM, Guardia Nacional, ambulancias, bomberos, CFE y otros: sólo colores y equipo, sin escudos ni letreros |
| `mas-vistos.mjs`, `frecuencia.js` | Las listas de los más vistos en México (lugares 1 a 400), qué diseño cubre cada uno y qué parte del tráfico le toca (`partes()`) |
| `construir.js` | Convierte un renglón en medidas completas. Ahí están las familias por época y qué significa cada letra |
| `carros-dibujo.js`, `modernos-dibujo.js`, `antiguos-dibujo.js`, `vehiculos-dibujo.js`, `pasaje-dibujo.js`, `motos-dibujo.js`, `carga-dibujo.js`, `piezas.js` | Hacen la malla: una fina para de cerca y otra sencilla para de lejos |
| `flotilla.js` | Escoge el grupo de cada visita |
| `empaquetar.mjs` | Da los módulos listos para un mapa de un solo archivo. Un módulo nuevo se agrega a `MODULOS`: si falta, la construcción falla, porque el mapa no abriría. `paqueteCompleto(html)` lo revisa en el archivo ya hecho |
| `AUTOS_DE_REFERENCIA.md` | En qué vehículo real se inspira cada diseño (lo escribe `referencias.mjs`) |
| `ejemplo.html` | Ejemplo mínimo |

## Usarla

```js
import {tallerDeCarros} from './carros/carros-dibujo.js';
import {pinturaDe} from './carros/catalogo-carros.js';
import {tipoEnVia, VEHICULOS, pinturaDeVehiculo} from './carros/catalogo-vehiculos.js';
import {vehiculo} from './carros/vehiculos-dibujo.js';

const taller = tallerDeCarros(), id = tipoEnVia(Math.random(), 'avenida');           // 'central', 'avenida' o 'calle'
const malla = VEHICULOS[id] ? vehiculo(id, true) : taller.geometria(id, true);       // true: fina; false: sencilla
const auto = new THREE.InstancedMesh(malla, taller.mat, 1);                          // el color va por instancia
auto.setColorAt(0, new THREE.Color(VEHICULOS[id] ? pinturaDeVehiculo(id, .4) : pinturaDe(id, .4)));
```

- El frente mira a +z, el piso está en y = 0 y las medidas van en metros.
- Los tráileres son dos piezas (`VEHICULOS[id].partes`). En las motos, la pieza 1 es la moto estacionada, sin conductor.
- Lo pesado, los articulados, los trolebuses y los foráneos sólo salen con la vía `central` (`soloCentral`).

## Por qué no pesa

Cada visita usa un grupo de unos 180 diseños y sólo ésos se dibujan, cuando hacen falta; al recargar salen otros. Se ajusta antes de cargar los módulos: `globalThis.CARROS = {semilla: 7, autos: 130, motos: 14, pasaje: 14, pesados: 12}`.

## Qué tan seguido sale cada auto

- **Sólo circulan y se estacionan los autos de las listas de Gabriel** (lugares 1 a 400). Los demás dibujos se conservan con su clave, pero no salen. Taxis, servicio, motos, pasaje y carga van aparte.
- Mientras más arriba en la lista, más sale (`porLugar`). El peso de cada renglón se reparte entre sus versiones según el último año en que se hicieron (`porEdad`); si un diseño cubre dos renglones, suma los dos. No es un conteo de placas: es el orden de sus listas.
- Cada visita toma unos 130 autos. `muestra()` corrige el peso de cada uno para que el promedio de muchas visitas dé justo la parte que le toca; la prueba lo mide.
- Para cambiar el orden se edita la lista en `mas-vistos.mjs` y se corre; `frecuencia.js` no se toca a mano.

## Agregar o cambiar un diseño

1. Agrega el renglón al final de su archivo (la clave sale del orden: no metas renglones en medio) y anota al final `// Marca Modelo versión, años`. Si algo no está confirmado, agrega `(probable)`.
2. `node carros/laminas.mjs` hace la lámina para verlo (necesita `gl` y `@napi-rs/canvas`; el uso está en su encabezado).
   Un auto nuevo se hace mirando fotos reales de frente y de atrás (van anotadas en el renglón) y se compara la lámina con ellas; si no se parece, no entra.
3. `node carros/mas-vistos.mjs`, `node carros/referencias.mjs`, `node carros/huella.mjs` y `node carros/verificar.mjs`.
4. Copia la carpeta completa al otro repositorio y compara: `node carros/verificar.mjs ../otro-repo/carros`.

La prueba falla si un diseño no dice su vehículo original, si dos son iguales o casi iguales, si cambia sin querer alguno de los primeros (`ORIGINALES.json` guarda su huella; sólo se actualizó la de los que se rehicieron con fotos), si circula un auto que no está en las listas, si el promedio de las visitas no sigue el orden, si falta un auto de la lista o la versión que la lista describe, si aparece una marca fuera de los comentarios o si la carpeta cambió sin actualizar `HUELLA.json`.

## Reglas

- Formas propias. Nada de marcas, emblemas, nombres de empresa, placas ni modelos o planos de terceros. El vehículo real va sólo como nota en el código, en `AUTOS_DE_REFERENCIA.md` y en las láminas. `empaquetar.mjs` quita esas notas al publicar.
- Si un diseño se quita, su renglón queda como `0,  // retirado …`: así las claves de los demás no cambian.
- Los micros `v01` y `v02` llevan siempre sus colores.
