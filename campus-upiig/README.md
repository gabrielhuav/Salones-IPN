# UPIIG · Unidad Profesional Interdisciplinaria de Ingeniería, Campus Guanajuato

**Estado (24 dic 2026): preparado, sin mapa.** Falta la geometría: contorno del predio y huellas de los edificios. No se dibujó nada aproximado, porque las fuentes consultadas nombran los edificios pero no dicen dónde están ni cuánto miden. Mientras no exista `osm.json`, este plantel no se registra en `generador-planteles/planteles.json` ni aparece en la app o en la web.

- [Fuentes y edificios documentados](FUENTES.md)
- `correspondencia.json`: los edificios con fuente, todavía sin huella asignada.
- `mapa.js`: ficha del plantel, sin elementos hasta tener su posición.

## Cómo se completa

1. Registrar el plantel en `generador-planteles/planteles.json`:

   ```json
   "upiig": {"nombre": "UPIIG Guanajuato", "glb": "UPIIG_IPN.glb", "areas": ["way/704571934"]}
   ```

2. `node generador-planteles/descargar-osm.mjs upiig` (necesita acceso a Overpass).
3. Asignar en `correspondencia.json` cada huella que se identifique con evidencia.
4. `node generador-planteles/construir-maqueta.mjs upiig` y, con acceso a Esri, el muestreo aéreo.
5. `node generador-planteles/zonas.mjs upiig`: reparte el predio en 50 zonas de igual superficie, todas dentro del contorno, y escribe `ZONAS_50.md` con lo que hay en cada una y su fuente.
6. Exportar GLB y PNG, documentar, reconstruir el visor y pasar los verificadores, como en [el generador](../generador-planteles/README.md).
