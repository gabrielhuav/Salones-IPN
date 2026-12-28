import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.gradle.api.tasks.testing.Test

plugins {
    alias(libs.plugins.kotlin.multiplatform)
    alias(libs.plugins.android.kmp.library)
    alias(libs.plugins.compose.multiplatform)
    alias(libs.plugins.kotlin.compose)
}

// Al editar una red canónica se vuelven a ejecutar las pruebas aunque no cambie el código.
tasks.withType<Test>().configureEach {
    val zonas = rootProject.file("../generador-planteles/zonas-moviles.json")
    inputs.file(zonas).withPropertyName("zonasMoviles")
    systemProperty("zonas.moviles", zonas.absolutePath)
    for (sede in listOf("escom", "zacatenco")) {
        val red = rootProject.file("../campus-$sede/rutas.json")
        inputs.file(red).withPropertyName("rutas_$sede")
        systemProperty("rutas.$sede", red.absolutePath)
    }
}

kotlin {
    android {
        namespace = "ovh.gabrielhuav.salonesipn.shared"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // Pruebas que corren en la JVM de la computadora (sin emulador).
        // Tarea de Gradle: :shared:testAndroidHostTest
        withHostTestBuilder {}

        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_11)
        }
    }

    // Solo Apple Silicon: `iosX64` (simulador en Mac Intel) ya no lo publica Compose 1.11.
    listOf(
        iosArm64(),          // iPhone real
        iosSimulatorArm64(), // simulador en Mac con Apple Silicon
    ).forEach { target ->
        target.binaries.framework {
            // En Swift se importa como `import Shared`.
            baseName = "Shared"
            isStatic = true
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation(libs.kotlinx.serialization.json)
            implementation(libs.compose.runtime)
            implementation(libs.compose.foundation)
            implementation(libs.compose.ui)
            implementation(libs.compose.material3)
        }
        // Solo Android: el modelo 3D (Campus3D.android.kt).
        androidMain.dependencies {
            implementation(libs.filament.android)
            implementation(libs.filament.gltfio)
            implementation(libs.filament.utils)
        }
        // Pruebas de la lógica compartida (Ubicacion.kt): las mismas para Android e iOS.
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}
