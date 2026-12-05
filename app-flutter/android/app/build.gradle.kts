plugins {
    id("com.android.application")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

android {
    namespace = "ovh.gabrielhuav.salonesipn"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    defaultConfig {
        applicationId = "ovh.gabrielhuav.salonesipn"
        // You can update the following values to match your application needs.
        // For more information, see: https://flutter.dev/to/review-gradle-config.
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        // Uses the version code from pubspec.yaml. When using split APKs, 1000 * ABI_VERSION
        // is added automatically by Flutter. (https://developer.android.com/studio/build/configure-apk-splits#configure-APK-versions)
        // You can force using the value of versionCode by specifying the `-P force-version-code-ignoring-abi=true`
        // flag during build.
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }
}

kotlin {
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
    }
}

flutter {
    source = "../.."
}

// Antes de empaquetar Flutter, trae los archivos canónicos compartidos con KMP y el visor.
val copiarCampus by tasks.registering(Copy::class) {
    from(rootProject.file("../../campus-escom"))
    include(
        "ESCOM_IPN.glb",
        "ESCOM_IPN_sin_marca.glb",
        "plano_2d.png",
        "plano_2d_sin_marca.png",
        "georreferencia.json",
        "rutas.json",
    )
    rename("ESCOM_IPN\\.glb", "modelo.glb")
    rename("ESCOM_IPN_sin_marca\\.glb", "modelo_sin_marca.glb")
    into(rootProject.file("../assets/campus/escom"))
}
tasks.named("preBuild") { dependsOn(copiarCampus) }
tasks.matching { it.name.startsWith("compileFlutterBuild") }.configureEach { dependsOn(copiarCampus) }
