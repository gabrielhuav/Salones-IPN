# Siete planteles · segunda revisión · 19 diciembre 2026

Gabriel pidió cambios grandes: los siete planteles se veían muy lejos de la realidad junto a ESCOM. La imagen aérea de Esri y OpenStreetMap (Overpass, teselas y API) siguieron bloqueados en la red del entorno de trabajo, así que esta ronda trabaja con lo que ya está en el repositorio (`osm.json`, `correspondencia.json`, el croquis `mapa.js` y la capa de vista de ESCOM). Ninguna huella, ID, nivel, encuadre del PNG ni georreferencia cambió.

## Qué cambió

| Cambio | Dónde | De dónde sale | Exactitud |
| --- | --- | --- | --- |
| Fachadas con ventanas en paños y parteluz cada 1.8 m, zócalo de 0.6 m y pretil con albardilla de 0.7 m en la azotea | Todas las construcciones (`escena.js`) | Regla fija, como en ESCOM | Estilo, no levantamiento |
| Barda perimetral de 2.4 m con pilastras cada 4 m | Seis planteles (no Zacatenco) | Contorno del predio de OSM. Se abre donde un camino de OSM cruza el contorno o, si es de servicio, llega a menos de 3 m (`entorno.mjs`, `barda`) | Aproximación. Zacatenco no lleva barda: su polígono es de trabajo dentro de la Unidad Adolfo López Mateos, sin contorno propio |
| Árboles ilustrativos | UPIBI (84), UPIICSA (109, además de sus 182 de OSM), UPIITA (147), Zacatenco (80) | Rejilla de 8.5 m con desplazamiento dentro de los jardines de OSM o del croquis, a más de 3.5 m de las construcciones y lejos de caminos, canchas y accesos (`arbolesIlustrativos`) | Ilustrativos: dan la idea de un jardín arbolado, no son un inventario. Grupo propio `Vegetacion_ilustrativa` |
| Jardines entre los pabellones de aulas | ESIME Zacatenco (6) | El croquis de ESIME los dibuja entre los edificios 1 a 5. Se colocan por su relación con las huellas de OSM (entre qué edificios y en qué parte del largo), no por coordenadas del croquis, que es esquemático (`superficiesDelCroquis` en `correspondencia.json`) | Aproximación |
| Líneas de juego, porterías, aros y redes | 12 canchas con deporte en OSM | Rectángulo mínimo de cada cancha y medidas reglamentarias escaladas a ese rectángulo | Aproximación |
| Rayas de cajón | 2 141 cajones en cinco planteles | Filas de 5 m con pasillo de 6 m a lo largo del lado mayor de cada estacionamiento de OSM | Ilustrativo: no es un conteo de plazas |
| Cielo, sol, niebla, texturas de pasto, concreto y asfalto, vidrio que refleja el cielo | Visor (`generador.js`) | `efectos.js` de ESCOM y `acabado-planteles.js`, copia de `acabado-vista.js` | Sólo vista |
| Autos en dos tercios de los cajones y personas en los andadores | Visor (`vida-planteles.js`) | Decorativos y deterministas | Sólo vista |

La capa de vista (cielo, acabados, autos y personas) no entra al GLB ni al plano 2D: el PNG se dibuja con colores planos y la luz de referencia, como en ESCOM. La barda, los árboles, los jardines, las líneas de juego y las rayas sí entran al GLB y al PNG, cada uno en su grupo (`Barda_perimetral`, `Vegetacion_ilustrativa`, `Lineas_de_juego`, `Cajones_estacionamiento`), para poder ocultarlos o quitarlos.

Para quitar la barda de un plantel basta con `"sinBarda": true` en `planteles.json` y volver a construir y exportar.

## Comprobación

- `verificar-planteles-ipn.mjs`, `verificar-campus-escom.mjs` y `sitio-web/verificar.mjs` en verde.
- `georreferencia.json` idéntica en los siete; PNG del mismo tamaño.
- Visor autónomo y copia publicada (`docs/mapas/modelos/`) abiertos como archivo, sin errores de consola y con las texturas incrustadas.

## Pendiente

- **Imagen aérea.** Lo que de verdad acerca los planteles a la realidad (dónde hay pasto, árboles reales, estacionamientos y plazas que OSM no trae) necesita la imagen de Esri. Sigue bloqueada.
- **Confirmar con Gabriel** la barda y los árboles ilustrativos: son aproximaciones.
- **Huellas encimadas de OSM**, sin tocar: Culhuacán (laboratorios ligeros y pesados, unos 58 m²) y UPIITA (unos 32 m²).
- La mayor parte del suelo de ESIME Azcapotzalco, Culhuacán y Ticomán sigue como suelo sin clasificar: OSM no dice si es pasto, plaza o estacionamiento.
