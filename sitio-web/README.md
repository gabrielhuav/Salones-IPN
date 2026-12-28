# Salones IPN en GitHub Pages

GitHub Pages publica `main:/docs`. La [portada](https://gabrielhuav.github.io/Salones-IPN/) y el [selector de mapas](https://gabrielhuav.github.io/Salones-IPN/mapas/) siguen la presentación de [Salones UAM en gh-pages](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/cc5ef09a362e8b7e04e3fe22c766c01f2a0bde51) con la identidad del IPN, sus 32 escuelas y el plano general de Zacatenco. La política de privacidad continúa en `docs/privacidad.html`. Google Play y la app enlazan esa dirección.

| Comando | Resultado |
| --- | --- |
| `node sitio-web/construir.mjs` | Vacía y reescribe sólo `docs/mapas/`. |
| `node sitio-web/verificar.mjs` | Comprueba portadas, tiendas, selectores, avisos fijos y archivos publicados. Exige que el sitio reconstruido coincida byte a byte con `docs/mapas/`. |
| `node sitio-web/servir.mjs` | Sirve [la portada local](http://127.0.0.1:8793/Salones-IPN/) con la misma ruta base que Pages. |

## Portadas y tiendas

- Edita la página principal en [docs/index.html](../docs/index.html). Las dos portadas comparten [estilo.css](../docs/estilo.css) y respetan el modo claro u oscuro del dispositivo. Los distintivos de [tiendas](../docs/tiendas/) son los mismos SVG en español de México del [sitio de Salones UAM](https://github.com/gabrielhuav/navegacion-uam-equipo-00/tree/cc5ef09a362e8b7e04e3fe22c766c01f2a0bde51/tiendas).
- La portada y el selector apuntan a [Google Play](https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salonesipn) con el identificador de IPN. El 27 de diciembre de 2026 la ficha aún devolvía HTTP 404. La [consulta de Apple México](https://itunes.apple.com/lookup?bundleId=ovh.gabrielhuav.salonesipn&country=mx) no devolvió una ficha pública. Por ello el enlace de App Store abre [la búsqueda de Salones IPN](https://apps.apple.com/mx/iphone/search?term=Salones%20IPN). Cuando exista una ficha de iOS, sustituye la búsqueda en las dos portadas y en `verificar.mjs`.
- El selector se edita en [mapas-ipn/index.html](../mapas-ipn/index.html). Cada tarjeta abre un croquis o el visor propio de la escuela. Los croquis también enlazan su maqueta mediante `modelos/?plantel=<slug>`. El filtro admite nombres y lugares de las tarjetas, con o sin acento. Si JavaScript está desactivado, los enlaces siguen visibles.

## Navegación y visores

El constructor toma los croquis de [planteles.json](../generador-planteles/planteles.json) y añade los cuatro visores propios. Al incorporar un croquis, añade la tarjeta y la entrada en [mapas-ipn/visor.js](../mapas-ipn/visor.js) para conservar la navegación local. Los selectores de todos los visores publicados incluyen también el plano general.

- `mapas/escom/` publica el visor autónomo de ESCOM con aviso fijo, sin casilla de copyright, con enlace de regreso y con las fuentes de la escuela. La georreferencia y la red viajan incrustadas. Después de cambiar `campus-escom/app.js`, ejecuta `node campus-escom/build.mjs`.
- `mapas/upiih/`, `mapas/upiip/` y `mapas/upiit/` usan los visores autónomos de cada plantel. Los tres incrustan [el control de zonas](../generador-planteles/control-zonas.js) y [el recorrido](../mapas-ipn/zonas-propias.js). Admiten `?zona=todas` y `?zona=Z01` a `?zona=Z50`. Si cambian los módulos compartidos, reconstruye los tres visores.
- `mapas/<slug>/` publica el `index.html` y el `mapa.js` de cada croquis, con los estilos y el visor común en `mapas/comun/`. Para el plano de Zacatenco, `fondo` describe polígonos de contexto sin interacción ni rótulos. `escalaRotulos` divide el tamaño base del texto. En mapas con fondo se puede ampliar hasta 20 veces y arrastrar con el dedo o el ratón.
- En [Zacatenco](../campus-zacatenco/index.html) se puede trazar una ruta peatonal entre dos destinos de la red. El croquis carga `rutas.js` también sin servidor. [El cálculo](../mapas-ipn/ruta-peatonal.js) minimiza la suma de metros entre nodos conectados. Planta y Relieve marcan en naranja los cruces registrados. Confirma en sitio los pasos y accesos. Para abrir un recorrido concreto añade `?origen=escom&destino=direccion-general` al enlace del croquis. El verificador compara la red con `campus-zacatenco/rutas.json` y prueba las ocho escuelas.
- `mapas/modelos/` publica [el visor del generador](../generador-planteles/Visor_planteles_autonomo.html) sin exportación ni casilla de marca. El enlace «Ver croquis» sigue al modelo activo. Tras modificar la maqueta o el código del generador, ejecuta `node generador-planteles/construir-visor.mjs`.

No se publican GLB sueltos ni variantes sin marca. Antes de publicar, reconstruye el sitio y ejecuta el verificador. Comprueba en el navegador las dos portadas, el cambio de plantel, el regreso del modelo 3D al croquis y la política de privacidad. GitHub Pages despliega el sitio al integrar los archivos en `main`.
