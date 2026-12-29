# UPIIT Tlaxcala · Mapa 3D (borrador)

Maqueta de la Unidad Profesional Interdisciplinaria de Ingeniería, campus Tlaxcala, del IPN. Muestra la **sede de Guillermo Valle**, en uso en 2026. No es un plano oficial.

La UPIIT construye otra sede en Contla y dejará ésta al mudarse. Falta decidir cuál debe quedar en el mapa.

- **Abrir:** [Visor_UPIIT_autonomo.html](Visor_UPIIT_autonomo.html) con doble clic, sin servidor.
- **Revisión:** [tabla de las 50 zonas](REVISION_50_ZONAS.md) · [fuentes y dudas](FUENTES.md) · [comparación con la UAM](COMPARACION_UAM.md) · [archivos para la app](MAPA_MOVIL.md).

En **Explorar por zonas**, elige **Ver las 50 zonas** y toca un sector o usa las flechas. [Abrir Z20](Visor_UPIIT_autonomo.html?zona=Z20). **Ver a pie** cambia la cámara de la zona seleccionada. El visor usa los límites de `zonas.json` sobre la maqueta de Guillermo Valle.

La [revisión de 157 zonas](../revision-100-zonas/utl/registro.csv) del 29 de diciembre de 2026 comparó el modelo con la vista satelital de Google Maps y con Street View donde lo hay, sólo para mirar. De ahí y de fotos publicadas salió la fachada actual, con medidas estimadas a ojo.

## Qué tan seguro es

| Clase | Qué significa | En el mapa |
| --- | --- | --- |
| Dato | Contorno de una base abierta | Predio, tres edificaciones, acceso vehicular y árboles |
| Aproximado (≈) | Una fuente lo nombra, pero no dice dónde está o cómo es | Explanada, patios, estacionamiento, domo, ágora y plataforma oriente, caseta y lindero |
| Ilustrativo | No sale de ninguna fuente | Autos, personas, bancas y luminarias; se pueden ocultar |

**Las alturas son estimadas y las fachadas siguen fotos sólo de forma aproximada.** El visor las pinta en naranja con «Colores por precisión».

## Archivos

| Archivo | Contenido |
| --- | --- |
| `trazo.mjs` | Contornos, niveles y precisión de cada pieza. **Es lo que se edita.** |
| `fichas-zonas.mjs` | Nombre, descripción y pendiente de cada zona. |
| `osm.json`, `vegetacion.json` | Datos abiertos que baja `descargar.py`. |
| `inventario.json` | Espacios que nombran las fuentes del IPN. |
| `miradas.mjs` | Cámara a nivel de piso de cada zona. |
| `escena.js`, `app.js`, `index.html` | Escena Three.js y visor. |
| `zonas.json`, `contexto.json`, `georreferencia.json`, `Visor_UPIIT_autonomo.html` | Generados por `construir.mjs`. |
| `UPIIT_Tlaxcala_IPN*.glb`, `plano_2d*.png` | Generados por `exportar-nodo.mjs`, con y sin marca. |

## Regenerar

```bash
python3 campus-upiit/descargar.py          # sólo si cambian los datos abiertos
node campus-upiit/construir.mjs            # zonas, contexto, georreferencia, tabla y visor autónomo
UPIIT_NODO=/carpeta xvfb-run -a node campus-upiit/exportar-nodo.mjs   # GLB y PNG
node campus-upiit/verificar.mjs            # pruebas
node sitio-web/construir.mjs               # copia publicada
```

El visor y las utilerías de escena parten de `campus-upiip/`; la exportación, de `campus-upiih/`. Usa Three.js, los efectos de luz y las texturas de `campus-escom/`.
