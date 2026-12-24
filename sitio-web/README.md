# Mapas web en GitHub Pages

GitHub Pages publica `docs/` de la rama `main` en <https://gabrielhuav.github.io/Salones-IPN/>. Los mapas quedan en <https://gabrielhuav.github.io/Salones-IPN/mapas/>. No cambies la configuración de Pages: `docs/privacidad.html` es la política enlazada desde Google Play y su dirección no puede cambiar.

| Comando | Qué hace |
| --- | --- |
| `node sitio-web/construir.mjs` | Vacía y reescribe `docs/mapas/`. No toca nada más de `docs/`. |
| `node sitio-web/verificar.mjs` | Construye en una carpeta temporal y exige el aviso fijo, los archivos esperados y que `docs/mapas/` versionado sea idéntico. Lo corre la CI. |
| `node sitio-web/servir.mjs` | Sirve `docs/` en <http://127.0.0.1:8793/Salones-IPN/mapas/> con las mismas rutas que el sitio publicado. |

## Qué se publica

- `mapas/index.html`: la portada de [mapas-ipn](../mapas-ipn/index.html) con enlaces `<slug>/`.
- `mapas/escom/index.html`: [el visor autónomo de ESCOM](../campus-escom/Visor_ESCOM_autonomo.html) con tres cambios: `<html lang="es" data-copyright="fijo">`, sin la casilla del copyright y con el enlace «← Planteles del IPN». No lleva JSON: fuera de `http:` el visor usa la georreferencia y las rutas incrustadas.
- `mapas/upiit/index.html`: [el visor autónomo de UPIIT](../campus-upiit/Visor_UPIIT_autonomo.html) con el enlace de regreso. Tras editar `campus-upiit/`, ejecuta `node campus-upiit/construir.mjs` antes de construir el sitio.
- `mapas/upiip/index.html`: [el visor autónomo de UPIIP](../campus-upiip/Visor_UPIIP_autonomo.html) con el enlace de regreso. Tras editar `campus-upiip/`, ejecuta `node campus-upiip/construir.mjs` antes de construir el sitio.
- `mapas/<plantel>/`: `index.html` y `mapa.js` de los croquis SVG, con el visor común en `mapas/comun/`.
- `mapas/upiih/`: `Visor_UPIIH_autonomo.html` con aviso fijo, sin exportación y con enlace de regreso.

- `mapas/<plantel>/`: `index.html` y `mapa.js` de los trece croquis SVG, con el visor común en `mapas/comun/`.

No se publican GLB ni archivos `*_sin_marca`. El aviso de ESCOM vive en `campus-escom/app.js` (`copyrightLocked()`); después de tocar `app.js` hay que ejecutar `node campus-escom/build.mjs` y volver a construir el sitio. Los croquis SVG muestran el aviso desde `mapas-ipn/visor.js`.

## Publicar

1. `node sitio-web/construir.mjs` y `node sitio-web/verificar.mjs`.
2. Revisa con `node sitio-web/servir.mjs` todos los planteles y `privacidad.html`.

2. Revisa con `node sitio-web/servir.mjs` los catorce planteles y `privacidad.html`.
3. Confirma `docs/mapas/` y abre un PR hacia `main`. Publicar es que llegue a `main`; GitHub Pages despliega solo.
4. Tras el despliegue, comprueba la página pública, el aviso fijo, la consola y que `privacidad.html` siga respondiendo igual.

## Navegación entre planteles

Cada mapa publicado tiene «Cambiar de plantel»: en ESCOM está en su panel (`campus-escom/index.html`) y en los croquis, en el encabezado (`mapas-ipn/visor.js`, que también enlaza «Ver en 3D»). `mapas/modelos/` publica `generador-planteles/Visor_planteles_autonomo.html` con `data-copyright="fijo"`, sin exportación ni casilla de marca, y acepta `?plantel=<slug>`. El constructor cambia las rutas locales por las publicadas y el verificador falla si queda alguna.
