# Salones IPN · guía para IAs

Lee antes [AGENTS.md](../AGENTS.md) y el README de la escuela que vayas a tocar. Esta guía explica cómo se revisan los mapas por zonas y se actualiza al terminar cada escuela.

## Orden y alcance

Pedido de Gabriel del 29 de diciembre de 2026.

1. **ESCOM primero.** Después, dos escuelas a la vez como máximo: el resto de Zacatenco, Santo Tomás, Ticomán y las demás.
2. **100 zonas base por escuela** y zonas más finas en lo importante: explanadas, entradas y fachadas principales.
3. Mirar **el satélite y Street View** de Google Maps en cada zona es lo más importante. Las fotos del sitio de la escuela y de los buscadores completan lo que Maps no alcanza.
4. Commit y push al cerrar cada escuela, en una rama con PR borrador. `main` publica en GitHub Pages, así que fusionar espera el sí de Gabriel.

## Qué se puede hacer con cada fuente

| Fuente | Uso |
|---|---|
| Google Maps, Street View y fotos de Google o Bing | Sólo mirar y anotar con palabras. No calcar, no medir coordenadas, no sacar texturas ni guardar capturas en el repositorio. |
| OpenStreetMap, Overture, planos oficiales, lo que ya está en el repositorio | Geometría, con su atribución en `FUENTES.md`. |
| Fotos de alumnos del corpus | Privadas. No se publican. |

Si una foto muestra algo que ninguna fuente de geometría sitúa, se dibuja como aproximado y se escribe así en `FUENTES.md`. Si no alcanza para dibujarlo, queda pendiente. Mover un edificio, un puente o un límite necesita la palabra de Gabriel: se junta la lista y se le pregunta una vez.

Si Google muestra una verificación de seguridad, se deja y se sigue con otras fuentes.

## Estados de una zona

- **Visible:** el rasgo principal se reconoce sin duda en la vista indicada.
- **Parcial:** se ve, pero lo tapan árboles, sombras o el borde de la toma.
- **Dudosa:** hay algo, y no se puede asegurar qué es o dónde termina.
- **Sin cobertura:** no se encontró una vista que la muestre.

Satélite y Street View se anotan por separado. No se da por vista una zona que no se abrió.

## Pasos por escuela

1. Leer sus fuentes, su registro anterior y sus pendientes.
2. Partir el predio en zonas de igual superficie y subdividir las importantes.
3. Recorrer las zonas en satélite y luego en Street View. Anotar vista, fecha de la imagen, estado y diferencia con el modelo.
4. Corregir sólo lo que mejora. Conservar identificadores, georreferencia, barda y árboles ilustrativos.
5. Comparar antes y después con las mismas cámaras.
6. Actualizar `FUENTES.md`, el registro de zonas, `MEMORIA_COMPARTIDA.md` y esta guía.
7. Reconstruir el sitio y pasar las comprobaciones.

## Exportar y ver ESCOM sin navegador

`campus-escom/exportar-nodo.mjs` ejecuta el visor en Node. Necesita una carpeta con los paquetes npm `gl` y `@napi-rs/canvas`, fuera del repositorio, y `xvfb-run` en Linux sin pantalla.

```sh
node campus-escom/build.mjs
export NODO_GL=/ruta/a/la/carpeta
xvfb-run -a node campus-escom/exportar-nodo.mjs
xvfb-run -a node campus-escom/exportar-nodo.mjs capturas vistas.json carpeta-de-salida
```

El primer comando con `xvfb-run` escribe los dos GLB, los dos planos, `campus_editado.json` y `rutas.json`. Con `--salida DIR` los deja en otra carpeta. El segundo toma capturas con las cámaras de `vistas.json`.

## Comprobaciones

```sh
node verificar-campus-escom.mjs
node verificar-planteles-ipn.mjs
node campus-zacatenco/verificar-rutas.mjs
node generador-planteles/zonas-moviles.mjs --comprobar
node generador-planteles/contraste-zonas.mjs --comprobar
node sitio-web/construir.mjs
node sitio-web/verificar.mjs
```

La lista completa está en [ci.yml](../.github/workflows/ci.yml).

## Avance

| Escuela | Estado | Registro |
|---|---|---|
| ESCOM | Explanada rehecha. Falta el recorrido por zonas. | [Fuentes](../campus-escom/FUENTES.md#explanada-29-de-diciembre-de-2026) |
