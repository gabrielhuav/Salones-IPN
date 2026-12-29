# Salones IPN

La revisión por zonas de las escuelas sigue la [guía para IAs](README%20for%20IAS/README.md).

1. Antes de cambiar una función presente en Salones UAM, leer [la memoria compartida](MEMORIA_COMPARTIDA.md) y describir el alcance en las dos apps.
2. Antes de editar ESCOM, leer [el README del plantel](campus-escom/README.md) y [sus fuentes](campus-escom/FUENTES.md). Para otras escuelas, leer sus fuentes, su registro por zonas y su `MAPA_MOVIL.md`. Sus mapas móviles se regeneran con [el generador](generador-planteles/README.md), no a mano, y se comprueban con `node verificar-planteles-ipn.mjs`.
3. Conservar los identificadores de edificios y destinos y los límites de las exportaciones. Si cambia la georreferencia, registrar la nueva calibración y validar PNG, GLB y rutas en conjunto.
4. Mantener los cambios ajenos. Actualizar esta documentación y las comprobaciones que correspondan cuando cambie el comportamiento.
5. Los mapas web se publican desde `docs/mapas/` (GitHub Pages, main:/docs). Si cambian `mapas-ipn/`, los `index.html`/`mapa.js` de un croquis o el visor de ESCOM, ejecutar `node sitio-web/construir.mjs` y `node sitio-web/verificar.mjs`. No mover ni renombrar `docs/privacidad.html`.
6. Para el [conjunto de Zacatenco](campus-zacatenco/FUENTES.md), regenerar las escuelas afectadas antes de `node campus-zacatenco/construir-croquis.mjs` y `node generador-planteles/zonas.mjs zacatenco`. Comprobar los vanos y volver a exportar el conjunto si cambian los frentes, la calibración o los accesos de una escuela.
7. Si cambian los accesos o los caminos de Zacatenco, seguir [RUTAS.md](campus-zacatenco/RUTAS.md). Regenerar la red con `node campus-zacatenco/generar-rutas.mjs`. Si cambian los sectores o las rutas, reconstruir el índice con `node generador-planteles/zonas-moviles.mjs` y comprobar las llegadas con `node campus-zacatenco/verificar-rutas.mjs`. Actualizar el visor común con `node generador-planteles/construir-visor.mjs`, comprobarlo con `node generador-planteles/verificar-zonas-visor.mjs --autonomo` y reconstruir el sitio.
