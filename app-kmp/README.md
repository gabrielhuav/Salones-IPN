# Salones IPN en Kotlin Multiplatform

Esta implementación comparte la pantalla de búsqueda, las rutas, las preferencias y el tema entre Android e iOS. En Android, **Tema ▾** permite elegir entre 32 planteles y **Zacatenco · Plano general**. Los 33 mapas cuentan con GPS, mapa, plano 2D y vista 3D de Filament. Hay rutas peatonales en ESCOM y en el plano general de Zacatenco. El reconocimiento experimental con cámara sigue disponible en ESCOM en la variante de depuración. El mapa y el visor 3D de iOS siguen en desarrollo.

El plano general muestra la Unidad Profesional Adolfo López Mateos. Pulsa **IPN** para centrar el conjunto o **Ubicarme** para acercarte a tu posición. El GPS conserva el mapa elegido, aunque estés dentro de una escuela que tenga plano propio. El aviso de ubicación del conjunto usa un radio aproximado de 1 100 m desde el centro.

## Recorrer Zacatenco

1. Pulsa **Ruta** en Mapa, 2D o 3D. En ESCOM selecciona **Zacatenco** para salir de la red local. En ENCB Zacatenco, ESFM, ESIA Zacatenco, ESIME Zacatenco, ESIQIE, ESIT y UPIEM se abre directamente el selector del conjunto.
2. Elige **Desde** y **Hasta** por nombre o código. Si abriste el selector desde una escuela, aparece como origen y puedes cambiarla. Al abrir **Ruta** en el plano general eliges ambos puntos.
3. Pulsa **Trazar**. Puedes cambiar de vista sin perder el recorrido. **Volver a…** cierra el recorrido y recupera el mapa de la escuela. Si ya estabas en el plano general, pulsa **Quitar ruta**. La sede guardada sólo cambia al confirmar **Ir** en **Tema ▾**.

Los trayectos del conjunto son orientativos. Confirma en sitio los accesos y cruces. La accesibilidad y los horarios de apertura están pendientes de verificación. El GPS muestra tu posición, pero el recorrido comienza en un punto que eliges del catálogo. Si ese punto o la llegada quedan a más de 20 m de la referencia del plano, el selector muestra la separación estimada. Los tramos consecutivos que cruzan la misma vialidad cuentan como un cruce. Consulta las [fuentes de Zacatenco](../campus-zacatenco/FUENTES.md).

## Explorar las zonas en 3D

Abre **Zonas ▾** en la tarjeta de la vista 3D. Elige **Ver las 50 zonas** o selecciona una zona por número y nombre. La tarjeta identifica el sector resaltado. Puedes inclinar, desplazar y acercar el modelo. Al acercarte se distinguen los números que se encimaban en la vista general. **Quitar zonas** retira la capa y mantiene el recorrido.

El [índice de zonas](../generador-planteles/zonas-moviles.json) incluye 1 650 sectores aproximados en las coordenadas de los 33 modelos. Gradle lo copia directamente a `assets/zonas-moviles.json`, aparte de los archivos de campus. Para comprobar que corresponde a los registros de las escuelas, ejecuta `node generador-planteles/zonas-moviles.mjs --comprobar` desde la raíz del repositorio.

## Compilar en Android

Abre `app-kmp/` en Android Studio y selecciona el módulo `androidApp`. Desde esta carpeta puedes ejecutar las pruebas y compilar un APK.

```powershell
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleDebug
```

El APK queda en `androidApp/build/outputs/apk/debug/androidApp-debug.apk`. La compilación inicial usa el identificador `ovh.gabrielhuav.salonesipn` y la versión `0.1.0` (1). Para instalar una variante de prueba junto a Salones IPN, añade `-PsalonesPrueba=true`. Esa variante se llama **Salones IPN Prueba** y usa `ovh.gabrielhuav.salonesipn.prueba`.

Gradle copia 134 archivos desde `campus-*/`. Cada mapa aporta el GLB con marca, los dos planos PNG y la georreferencia. [ESCOM](../campus-escom/rutas.json) y [Zacatenco](../campus-zacatenco/rutas.json) añaden sus respectivas redes peatonales. No se empaqueta `modelo_sin_marca.glb` porque `Campus3D.android.kt` oculta las piezas `Copyright_integrado_*` por capa en modo desarrollador. Sus visores web se abren desde el [selector de mapas del IPN](../mapas-ipn/index.html).

## Probar el reconocimiento en ESCOM

Abre **Reconocer edificio** en la vista Mapa o 2D. El selector ofrece **Actual**, **Maestro confirmado** y **Combinado experimental**. Actual se usa al abrir por primera vez y la aplicación recuerda la opción elegida. La cámara sugiere un edificio y requiere confirmar el destino antes de iniciar una ruta.

El reconocimiento se ejecuta en el teléfono. Las galerías incluidas contienen vectores numéricos, no las fotos originales. Si la cámara no está disponible, la opción **Ruta** permite elegir un destino manualmente.

## iOS

Abre `iosApp/iosApp.xcodeproj` en una Mac con Xcode y selección de equipo de desarrollo propia. El identificador es `ovh.gabrielhuav.salonesipn`. La implementación base presenta la interfaz compartida y guarda las preferencias. La ubicación, el dibujo del mapa 2D y el visor 3D se integran por plataforma.
