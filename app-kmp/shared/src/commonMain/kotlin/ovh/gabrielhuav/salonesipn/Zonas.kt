package ovh.gabrielhuav.salonesipn

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.double
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

/** Centro del rótulo y contornos en metros X/Z del modelo de la sede. */
data class Zona3D(
    val id: String,
    val nombre: String,
    val centro: Pair<Double, Double>,
    val poligonos: List<List<Pair<Double, Double>>>,
) {
    val etiqueta get() = "$id · $nombre"
}

internal fun leerZonas(json: String): Map<String, List<Zona3D>> {
    fun JsonElement.punto() = jsonArray.let { it[0].jsonPrimitive.double to it[1].jsonPrimitive.double }
    return Json.parseToJsonElement(json).jsonObject.mapValues { (_, zonas) ->
        zonas.jsonArray.map { elemento ->
            val z = elemento.jsonObject
            Zona3D(
                z.getValue("id").jsonPrimitive.content,
                z.getValue("nombre").jsonPrimitive.content,
                z.getValue("centro").punto(),
                z.getValue("poligonos").jsonArray.map { p -> p.jsonArray.map { it.punto() } },
            )
        }
    }
}

internal fun filtrarZonas(zonas: List<Zona3D>, id: String) =
    if (id == "todas") zonas else zonas.filter { it.id == id }

@Composable
internal fun MenuZonas(zonas: List<Zona3D>, elegida: String, onElegir: (String) -> Unit) {
    Box {
        var abierto by remember { mutableStateOf(false) }
        fun elegir(id: String) {
            onElegir(id)
            abierto = false
        }
        TextButton(onClick = { abierto = true }) { Text("Zonas ▾") }
        DropdownMenu(abierto, onDismissRequest = { abierto = false },
            modifier = Modifier.widthIn(max = 320.dp).heightIn(max = 420.dp)) {
            DropdownMenuItem(text = { Text("Ver las ${zonas.size} zonas") }, onClick = { elegir("todas") })
            DropdownMenuItem(text = { Text("Quitar zonas") }, enabled = elegida.isNotEmpty(), onClick = { elegir("") })
            HorizontalDivider()
            zonas.forEach { z ->
                DropdownMenuItem(
                    text = { Text((if (z.id == elegida) "✓  " else "") + z.etiqueta) },
                    onClick = { elegir(z.id) },
                )
            }
        }
    }
}
