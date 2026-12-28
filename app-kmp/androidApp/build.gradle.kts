import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import java.util.Properties

plugins {
    // AGP 9 trae Kotlin integrado: NO se aplica `org.jetbrains.kotlin.android`.
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

// Configuración local: las contraseñas y la llave nunca se versionan.
val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.isFile) {
        keystorePropertiesFile.inputStream().use { load(it) }
    }
}
val salonesPrueba = providers.gradleProperty("salonesPrueba").map(String::toBoolean).getOrElse(false)

android {
    namespace = "ovh.gabrielhuav.salonesipn"
    compileSdk = libs.versions.android.compileSdk.get().toInt()

    defaultConfig {
        applicationId = "ovh.gabrielhuav.salonesipn"
        minSdk = libs.versions.android.minSdk.get().toInt()
        targetSdk = libs.versions.android.targetSdk.get().toInt()
        versionCode = 1
        versionName = "0.1.0"
        manifestPlaceholders["appLabel"] = "Salones IPN"
    }

    buildTypes.getByName("debug") {
        if (salonesPrueba) {
            applicationIdSuffix = ".prueba"
            versionNameSuffix = "-prueba"
            manifestPlaceholders["appLabel"] = "Salones IPN Prueba"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    buildFeatures {
        compose = true
    }

    if (keystorePropertiesFile.isFile) {
        signingConfigs {
            create("release") {
                fun required(name: String): String =
                    keystoreProperties.getProperty(name)?.takeIf { it.isNotBlank() }
                        ?: error("Falta $name en keystore.properties")
                storeFile = file(required("storeFile"))
                storePassword = required("storePassword")
                keyAlias = required("keyAlias")
                keyPassword = required("keyPassword")
            }
        }
        buildTypes.getByName("release") {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_11)
    }
}

// El visor edita el mapa canónico en campus-<plantel> del repositorio.
// Gradle empaqueta sus planos, modelos, georreferencia y rutas bajo assets/campus/<plantel>.
abstract class CopiarCampus : DefaultTask() {
    @get:InputFiles
    abstract val archivos: ConfigurableFileCollection

    @get:InputFile
    abstract val zonas: RegularFileProperty

    @get:OutputDirectory
    abstract val destino: DirectoryProperty

    @TaskAction
    fun copiar() {
        val raiz = destino.get().asFile.resolve("campus")
        zonas.get().asFile.copyTo(destino.get().file("zonas-moviles.json").asFile, overwrite = true)
        raiz.deleteRecursively()
        archivos.forEach { f ->
            val carpeta = f.parentFile.name.removePrefix("campus-")
            val nombre = when {
                f.name.endsWith("_sin_marca.glb") -> "modelo_sin_marca.glb"
                f.extension == "glb" -> "modelo.glb"
                else -> f.name
            }
            f.copyTo(raiz.resolve("$carpeta/$nombre").also { it.parentFile.mkdirs() })
        }
    }
}

val copiarCampus = tasks.register<CopiarCampus>("copiarCampus") {
    zonas.set(rootProject.file("../generador-planteles/zonas-moviles.json"))
    // Los 32 planteles de nivel superior del IPN y el plano general de Zacatenco.
    // No se copia modelo_sin_marca.glb: Campus3D.android.kt oculta Copyright_integrado_* por capa en modelo.glb.
    listOf(
        "campus-escom" to "ESCOM_IPN.glb",
        "campus-cics-milpa-alta" to "CICS_Milpa_Alta_IPN.glb",
        "campus-cics-santo-tomas" to "CICS_Santo_Tomas_IPN.glb",
        "campus-enba" to "ENBA_IPN.glb",
        "campus-encb-santo-tomas" to "ENCB_Santo_Tomas_IPN.glb",
        "campus-encb-zacatenco" to "ENCB_Zacatenco_IPN.glb",
        "campus-enmyh" to "ENMyH_IPN.glb",
        "campus-esca-santo-tomas" to "ESCA_Santo_Tomas_IPN.glb",
        "campus-esca-tepepan" to "ESCA_Tepepan_IPN.glb",
        "campus-ese" to "ESE_IPN.glb",
        "campus-eseo" to "ESEO_IPN.glb",
        "campus-esfm" to "ESFM_IPN.glb",
        "campus-esia-tecamachalco" to "ESIA_Tecamachalco_IPN.glb",
        "campus-esia-ticoman" to "ESIA_Ticoman_IPN.glb",
        "campus-esia-zacatenco" to "ESIA_Zacatenco_IPN.glb",
        "campus-esime-azcapotzalco" to "ESIME_Azcapotzalco_IPN.glb",
        "campus-esime-culhuacan" to "ESIME_Culhuacan_IPN.glb",
        "campus-esime-ticoman" to "ESIME_Ticoman_IPN.glb",
        "campus-esime-zacatenco" to "ESIME_Zacatenco_IPN.glb",
        "campus-esiqie" to "ESIQIE_IPN.glb",
        "campus-esit" to "ESIT_IPN.glb",
        "campus-esm" to "ESM_IPN.glb",
        "campus-est" to "EST_IPN.glb",
        "campus-upibi" to "UPIBI_IPN.glb",
        "campus-upiicsa" to "UPIICSA_IPN.glb",
        "campus-upiig" to "UPIIG_IPN.glb",
        "campus-upiih" to "UPIIH_IPN.glb",
        "campus-upiip" to "UPIIP_Palenque_IPN.glb",
        "campus-upiit" to "UPIIT_Tlaxcala_IPN.glb",
        "campus-upiita" to "UPIITA_IPN.glb",
        "campus-upiiz" to "UPIIZ_IPN.glb",
        "campus-upiem" to "UPIEM_IPN.glb",
        "campus-zacatenco" to "Zacatenco_IPN.glb",
    ).forEach { (carpeta, glb) ->
        val recursos = buildList {
            addAll(listOf(glb, "plano_2d.png", "plano_2d_sin_marca.png", "georreferencia.json"))
            if (carpeta == "campus-escom" || carpeta == "campus-zacatenco") add("rutas.json")
        }
        archivos.from(recursos.map { rootProject.file("../$carpeta/$it") })
    }
}

androidComponents {
    onVariants { variante ->
        variante.sources.assets?.addGeneratedSourceDirectory(copiarCampus, CopiarCampus::destino)
    }
}

dependencies {
    implementation(project(":shared"))
    implementation(libs.androidx.activity.compose)
    // Location trae Fragment 1.1.0 de forma transitiva; Activity Result requiere >= 1.3.0.
    implementation("androidx.fragment:fragment:1.8.9")
    implementation(libs.play.services.location)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    // Reconocimiento experimental de edificios, sólo en la variante de depuración.
    debugImplementation(libs.camera.camera2)
    debugImplementation(libs.camera.lifecycle)
    debugImplementation(libs.camera.view)
    debugImplementation(libs.litert)
}
