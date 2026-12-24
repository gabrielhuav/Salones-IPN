# Salones IPN

App para orientarse en planteles del IPN. ESCOM tiene mapa georreferenciado, plano 2D, modelo 3D y rutas peatonales en planta baja. ESIME Azcapotzalco, Culhuacán, Ticomán y Zacatenco, UPIBI, UPIICSA, UPIITA y UPIIG Guanajuato tienen mapa, plano 2D y modelo 3D. La app puede mostrar tu ubicación por GPS y guardar tus preferencias de visualización.

## Qué incluye

| Dónde | Planteles y funciones |
| --- | --- |
| Android para Google Play | **ESCOM** con plano 2D, modelo 3D y rutas. **ESIME Azcapotzalco, Culhuacán, Ticomán y Zacatenco**, **UPIBI**, **UPIICSA**, **UPIITA** y **UPIIG Guanajuato** con plano 2D y modelo 3D. GPS y mapas de OpenStreetMap, OSM Humanitario, CyclOSM y OpenTopoMap. |
| Android de desarrollo | Interfaz de ESCOM y reconocimiento experimental con cámara y las galerías **Actual**, **Maestro confirmado** y **Combinado experimental**. |
| Visores web | **ESCOM**, **ESCA Tepepan**, **ESIA Tecamachalco**, **ESIME Azcapotzalco, Culhuacán, Ticomán y Zacatenco**, **UPIBI**, **UPIICSA**, **UPIITA**, **UPIIZ Zacatecas** y **UPIIG Guanajuato**. Los croquis adicionales ofrecen planta y relieve. **[UPIIT Tlaxcala](campus-upiit/README.md)** (sede de Guillermo Valle) tiene maqueta 3D con recorrido de 50 zonas; aún no está en la app. **[UPIIH](campus-upiih/README.md)** tiene mapa 3D en 50 zonas; todavía no está en la app. **[UPIIP Palenque](campus-upiip/README.md)** tiene maqueta 3D con recorrido de 50 zonas; aún no está en la app. También **ESIA Ticomán**, **EST**, **ENMyH**, **ENBA**, **ENCB Zacatenco**, **ESIA Zacatenco**, **ESIQIE**, **ESFM**, **ESIT** y **UPIEM**, y, en Santo Tomás, **ESCA**, **ENCB**, **ESM**, **ESEO**, **ESE** y **CICS**, que todavía no están en la app. |

Abre el [selector de mapas del IPN](mapas-ipn/index.html) desde una copia local. Para ESCOM también puedes abrir el [visor autónomo de ESCOM](campus-escom/Visor_ESCOM_autonomo.html). La documentación de cada plantel indica el alcance de su croquis y las fuentes consultadas. [Mapa, fuentes y red de ESCOM](campus-escom/README.md)

Los mapas web están publicados en [gabrielhuav.github.io/Salones-IPN/mapas](https://gabrielhuav.github.io/Salones-IPN/mapas/) con el aviso «copyright @gabrielhuav» fijo. La copia publicada vive en `docs/mapas/` y se genera con [sitio-web](sitio-web/README.md).

Los mapas móviles de los otros trece planteles se generan con huellas de OpenStreetMap y los identificadores de cada croquis. Cada plantel registra su identificación y sus pendientes en `MAPA_MOVIL.md`, por ejemplo el de [ESIME Zacatenco](campus-esime-zacatenco/MAPA_MOVIL.md). Para ver sus maquetas 3D en el navegador abre el [visor autónomo de los trece planteles](generador-planteles/Visor_planteles_autonomo.html). [Generador de mapas móviles](generador-planteles/README.md)

## Probar la app Android

Abre [`app-kmp/`](app-kmp/README.md) en Android Studio y ejecuta el módulo `androidApp`. También puedes compilar desde la terminal de esa carpeta:

```powershell
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug
```

El APK queda en `app-kmp/androidApp/build/outputs/apk/debug/androidApp-debug.apk`. Salones IPN usa el identificador `ovh.gabrielhuav.salonesipn`, de modo que puede coexistir en el teléfono con Salones UAM. Kotlin Multiplatform es la base de la app Android. El visor de iOS queda como parte del prototipo. [`app-flutter/`](app-flutter/README.md) conserva la implementación de referencia de mapa, ubicación y rutas.

La [política de privacidad](https://gabrielhuav.github.io/Salones-IPN/privacidad.html) describe el uso de ubicación y mapas en la distribución de Google Play.

## Mapas, reconocimiento y diseño

- [Contrato y cobertura de rutas de ESCOM](campus-escom/RUTAS.md) y [registro de 100 zonas](campus-escom/CONTRASTE_MAPS_100_ZONAS.md).
- [Evolución de la maqueta de ESCOM](docs/EVOLUCION_ESCOM.md), [comparativa de Zacatenco y UPIICSA](docs/capturas/comparativa-diciembre/zacatenco-upiicsa-antes-despues.jpg) y [los siete croquis en relieve](docs/capturas/comparativa-diciembre/ipn-siete-croquis-nuevos.jpg).
- [Reconocimiento de edificios y evaluación experimental](entrenamiento/README.md).
- [Memoria de funcionalidades y diseño compartida con Salones UAM](MEMORIA_COMPARTIDA.md) y [procedimiento de separación](docs/SEPARACION_SALONES_UAM_IPN.md).

La maqueta de ESCOM conserva los identificadores, la georreferencia y la red del [PR #23 del repositorio original](https://github.com/gabrielhuav/navegacion-uam-equipo-00/pull/23). Los datos derivados de OpenStreetMap conservan su atribución en la documentación de cada plantel. [Licencia del software](LICENSE)
