# UPIIT · archivos para la app

La app incluye los archivos con marca. Las dos versiones conservan el mismo encuadre y georreferencia.

| Archivo | Contenido |
| --- | --- |
| `UPIIT_Tlaxcala_IPN.glb` / `_sin_marca.glb` | Maqueta en metros, norte hacia −Z. Cada construcción es `Edificio_<id>`. Sin autos, personas ni alrededores. |
| `plano_2d.png` / `_sin_marca.png` | Planta de 1590 × 1260 px, 6 px por metro, fondo transparente. |
| `georreferencia.json` | Tres esquinas del plano en latitud y longitud. |

- **IDs:** `gobierno`, `norte`, `oriente`, `menor-noreste`. La plataforma del ágora conserva el ID `oriente` de la huella original.
- **Rutas y cámara:** sin red peatonal ni galería de reconocimiento.
- **Precisión:** la de OpenStreetMap y Google Open Buildings, sin medidas de campo.
