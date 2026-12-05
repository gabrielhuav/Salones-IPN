# Salones IPN en Flutter

Implementación de referencia para Android e iOS. Incluye ubicación, mapas con proveedores de teselas, plano 2D, maqueta 3D y rutas peatonales de ESCOM. El tema y la iluminación elegidos se conservan al cerrar la app.

## Ejecutar

```sh
flutter pub get
flutter test
flutter run
```

La primera vez, la app pide permiso de ubicación. Para simularlo en el emulador, configura la ubicación cerca de ESCOM en las opciones de localización. Al elegir **Ruta**, se puede partir de la ubicación actual o de un origen seleccionado en el campus.

Gradle en Android y la fase de compilación de Xcode en iOS toman los planos, modelos, georreferencia y rutas de [la carpeta canónica de ESCOM](../campus-escom/). El plano y el modelo tienen variantes con y sin marca de agua. El modo desarrollador permite elegirlas desde **Ajustes**.

Los siete croquis adicionales se consultan en el [visor web del IPN](../mapas-ipn/index.html). La distribución futura en Android se prepara desde [Kotlin Multiplatform](../app-kmp/). Para desarrollar Flutter, usa la compilación de depuración. El artefacto de distribución requeriría su propia configuración de firma.
