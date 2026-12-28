# UPIIP Palenque · Mapa 3D

Maqueta de la Unidad Profesional Interdisciplinaria de Ingeniería, campus Palenque (IPN, Chiapas). Es un trazo propio, no un plano oficial.

- **Abrir:** [Visor_UPIIP_autonomo.html](Visor_UPIIP_autonomo.html) con doble clic, sin servidor.
- **Revisión:** [tabla de las 50 zonas](REVISION_50_ZONAS.md) · [fuentes y dudas](FUENTES.md) · [archivos para la app](MAPA_MOVIL.md).

El visor recorre las 50 zonas, separa por color lo medido de lo aproximado y permite ocultar lo ilustrativo. El aviso de copyright es fijo.

En **Explorar por zonas**, elige **Ver las 50 zonas** y toca un sector o usa las flechas. [Abrir Z03](Visor_UPIIP_autonomo.html?zona=Z03). Los límites de cada zona proceden de `zonas.json` y se muestran sólo en el visor.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `trazo.mjs` | Contornos, alturas y precisión de cada pieza. **Es lo que se edita.** |
| `fichas-zonas.mjs` | Nombre y descripción de cada zona. |
| `vegetacion.json` | Árboles, bosque y tierra derivados de la imagen. |
| `escena.js`, `app.js`, `index.html` | Escena Three.js y visor. |
| `zonas.json`, `georreferencia.json`, `Visor_UPIIP_autonomo.html` | Generados por `construir.mjs`. |
| `UPIIP_Palenque_IPN*.glb`, `plano_2d*.png` | Generados por `exportar.mjs`, con y sin marca. |

## Regenerar

```bash
node campus-upiip/construir.mjs     # zonas, georreferencia, tabla y visor autónomo
node campus-upiip/exportar.mjs      # GLB y PNG; necesita Playwright
node campus-upiip/verificar.mjs     # pruebas
node sitio-web/construir.mjs        # copia publicada
```

Para poner el nombre oficial de un edificio basta cambiar su `nombre` en `trazo.mjs`; el `id` no se toca.

Usa Three.js, los efectos de luz y las texturas de `campus-escom/`.
