# Salones IPN en Kotlin Multiplatform

Esta implementación comparte la pantalla de búsqueda, las rutas, las preferencias y el tema entre Android e iOS. En Android, ESCOM cuenta con GPS, mapa, plano 2D, vista 3D de Filament, rutas peatonales y reconocimiento experimental de edificios con cámara. Los otros 31 planteles de nivel superior del IPN tienen GPS, mapa, plano 2D y vista 3D; se eligen en **Tema ▾**. En iOS se conserva la pantalla multiplataforma de partida. El mapa y el visor 3D de iOS siguen en desarrollo.

## Compilar en Android

Abre `app-kmp/` en Android Studio y selecciona el módulo `androidApp`. Desde esta carpeta puedes ejecutar las pruebas y compilar un APK.

```powershell
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug
```

El APK queda en `androidApp/build/outputs/apk/debug/androidApp-debug.apk`. La compilación inicial usa el identificador `ovh.gabrielhuav.salonesipn` y la versión `0.2.0` (2). Para instalar una variante de prueba junto a Salones IPN, añade `-PsalonesPrueba=true`. Esa variante se llama **Salones IPN Prueba** y usa `ovh.gabrielhuav.salonesipn.prueba`.

Gradle toma el modelo GLB con marca, los dos planos PNG, la georreferencia y la red peatonal de [`campus-escom/`](../campus-escom/README.md), y los mismos archivos (sin `rutas.json`) de los otros 31 planteles (`campus-*/`). No se empaqueta `modelo_sin_marca.glb` porque `Campus3D.android.kt` oculta las piezas `Copyright_integrado_*` por capa en modo desarrollador. Sus visores web se abren desde el [selector de mapas del IPN](../mapas-ipn/index.html).

## Probar el reconocimiento en ESCOM

Abre **Reconocer edificio** en la vista Mapa o 2D. El selector ofrece **Actual**, **Maestro confirmado** y **Combinado experimental**. Actual se usa al abrir por primera vez y la aplicación recuerda la opción elegida. La cámara sugiere un edificio y requiere confirmar el destino antes de iniciar una ruta.

El reconocimiento se ejecuta en el teléfono. Las galerías incluidas contienen vectores numéricos, no las fotos originales. Si la cámara no está disponible, la opción **Ruta** permite elegir un destino manualmente.

## iOS

Abre `iosApp/iosApp.xcodeproj` en una Mac con Xcode y selección de equipo de desarrollo propia. El identificador es `ovh.gabrielhuav.salonesipn`. La implementación base presenta la interfaz compartida y guarda las preferencias. La ubicación, el dibujo del mapa 2D y el visor 3D se integran por plataforma.
