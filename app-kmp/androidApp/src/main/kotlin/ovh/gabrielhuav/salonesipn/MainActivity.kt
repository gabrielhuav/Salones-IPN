package ovh.gabrielhuav.salonesipn

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.net.http.HttpResponseCache
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority

class MainActivity : ComponentActivity() {

    // Lo que lee la pantalla compartida: cuando cambia, Compose la vuelve a dibujar.
    private var ubicacion by mutableStateOf<Ubicacion?>(null)
    private var mensaje by mutableStateOf("Buscando tu ubicación…")

    private val pedirPermiso =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { permisos ->
            if (permisos.isEmpty()) {
                // Petición cancelada (p. ej. se giró el teléfono con el diálogo abierto): no es un «no».
                return@registerForActivityResult
            }
            if (permisos.values.any { it }) {
                ubicar()
            } else {
                mensaje = "Sin permiso de ubicación: el mapa muestra el plantel elegido."
            }
        }

    private val reconocimiento = ReconocimientoAndroid(this)

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        if (HttpResponseCache.getInstalled() == null) {
            runCatching { HttpResponseCache.install(cacheDir.resolve("teselas-http"), 32L * 1024 * 1024) }
        }
        Preferencias.iniciar(this) // el tema y la unidad que se eligieron la última vez
        // `App()` es la pantalla compartida de `:shared` (commonMain): la misma que ve iOS.
        // Prototipo 3: la red de caminos de cada campus que la tenga (campus*/rutas.json, copiada por Gradle).
        val redes = Unidad.entries.mapNotNull { u ->
            u.carpeta?.let { c -> runCatching { assets.open("campus/$c/rutas.json").use { it.readBytes().decodeToString() } }.getOrNull() }
                ?.let { u to it }
        }.toMap()
        setContent {
            App(
                ubicacion, mensaje, onUbicar = { pedirUbicacion() }, redes = redes,
                cargarZonas = { assets.open("zonas-moviles.json").bufferedReader().use { it.readText() } },
                onReconocer = reconocimiento.abrir, reconocido = reconocimiento.resultado,
            )
        }
        if (savedInstanceState == null) reconocimiento.iniciarDemo()
        when {
            tienePermiso() -> ubicar()
            // Al girar, Android recrea la actividad; el diálogo sigue abierto y no se pide dos veces.
            savedInstanceState == null -> pedirUbicacion()
        }
    }

    private fun tienePermiso() =
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun pedirUbicacion() {
        pedirPermiso.launch(
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION),
        )
    }

    @SuppressLint("MissingPermission") // solo se llama después de conceder el permiso
    private fun ubicar() {
        val cliente = LocationServices.getFusedLocationProviderClient(this)
        cliente.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null)
            .addOnSuccessListener { lugar ->
                if (lugar != null) {
                    mostrar(lugar.latitude, lugar.longitude)
                } else {
                    // Sin lectura nueva (pasa en el emulador): se usa la última conocida.
                    cliente.lastLocation.addOnSuccessListener { ultima ->
                        if (ultima != null) mostrar(ultima.latitude, ultima.longitude) else sinUbicacion()
                    }
                }
            }
            .addOnFailureListener { sinUbicacion() }
    }

    private fun mostrar(latitud: Double, longitud: Double) {
        val yo = Ubicacion(latitud, longitud)
        ubicacion = yo
        mensaje = describir(yo)
    }

    private fun sinUbicacion() {
        mensaje = "No se pudo leer la ubicación: el mapa muestra el plantel elegido. En el emulador, fíjala en ⋯ → Location."
    }
}
