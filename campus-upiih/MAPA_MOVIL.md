# UPIIH · mapa móvil

Los archivos siguen el contrato de los demás planteles, pero UPIIH todavía no está en la app. Integrarla requiere agregar el plantel al selector, copiar los recursos y ampliar la comprobación de los ocho planteles en `.github/workflows/ci.yml`.

| Archivo | Contenido |
| --- | --- |
| [maqueta.json](maqueta.json) | Construcciones, superficies, elementos lineales y zonas en metros locales (x al este, z al sur). |
| [georreferencia.json](georreferencia.json) | Esquinas de `plano_2d.png` (1600 × 1180 px, 4 px/m). |
| `UPIIH_IPN.glb` y `UPIIH_IPN_sin_marca.glb` | Modelo 3D con y sin marca. |
| `plano_2d.png` y `plano_2d_sin_marca.png` | Plano 2D con y sin marca. |

- **Origen:** 20.1125, -98.8455. **Encuadre:** x de -170 a 230 m y z de -115 a 180 m.
- **Identificadores:** `Edificio_1` a `Edificio_8` conservan los números del croquis del IPN.
- **Sin rutas ni cámara:** no hay red peatonal ni galería de reconocimiento.
- **Precisión:** 2.58 m de error interno. Ver [fuentes](FUENTES.md).
