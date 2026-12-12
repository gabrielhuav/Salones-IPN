package ovh.gabrielhuav.salonesipn

import android.app.Activity
import android.content.Intent
import android.content.pm.ApplicationInfo
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

internal class ReconocimientoAndroid(private val actividad: ComponentActivity) {
    var resultado by mutableStateOf<Reconocido?>(null)
        private set

    private val reconocer = actividad.registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val datos = r.data ?: return@registerForActivityResult
        if (r.resultCode != Activity.RESULT_OK) return@registerForActivityResult
        resultado = Reconocido(
            datos.getStringExtra("clase") ?: return@registerForActivityResult,
            datos.getStringExtra("destino") ?: return@registerForActivityResult,
            datos.getFloatExtra("puntaje", 0f),
            System.currentTimeMillis(),
        )
    }

    val abrir: (Unidad) -> Unit = { sede ->
        reconocer.launch(Intent(actividad, ReconocerActivity::class.java).putExtra("sede", sede.name))
    }

    // adb shell am start -n ovh.gabrielhuav.salonesipn/.MainActivity --ez demo_reconocer true --es demo_sede ESCOM
    fun iniciarDemo() {
        val solicitud = actividad.intent
        val depurable = (actividad.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        if (!depurable || !solicitud.getBooleanExtra("demo_reconocer", false)) return
        reconocer.launch(
            Intent(actividad, ReconocerActivity::class.java)
                .putExtra("demo", true)
                .putExtra("sede", solicitud.getStringExtra("demo_sede") ?: Unidad.ESCOM.name),
        )
    }
}
