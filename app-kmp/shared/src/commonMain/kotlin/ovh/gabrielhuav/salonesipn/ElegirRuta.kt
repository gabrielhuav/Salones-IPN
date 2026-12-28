package ovh.gabrielhuav.salonesipn

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

/** Los lugares del plano general son referencias exteriores. Sólo la red local ofrece origen GPS. */
internal class PlanoRuta(val sede: Unidad, val red: Red, val desdeInicial: Destino? = null) {
    val general = sede == Unidad.ZACATENCO
    val lugares = red.destinos.sortedBy { it.nombre }
    val origenes = if (general) lugares else lugares.filter { it.edificio == null }

    fun trazar(desde: Destino?, hasta: Destino, ubicacion: Ubicacion?): Pair<Ruta, Boolean>? =
        when {
            desde != null -> red.rutaMasCorta(desde.nodo, hasta.nodo)?.let { it to false }
            !general && ubicacion != null -> red.rutaDesde(ubicacion, hasta)
            else -> null
        }
}

/** Una escuela sólo enlaza al conjunto si éste tiene un destino con su mismo identificador. */
internal fun planosDeRuta(sede: Unidad, local: Red?, conjunto: Red?): List<PlanoRuta> = buildList {
    if (sede != Unidad.ZACATENCO && local != null) add(PlanoRuta(sede, local))
    if (conjunto != null) {
        val escuela = conjunto.destinos.find { it.id == sede.carpeta }
        if (sede == Unidad.ZACATENCO || escuela != null) add(PlanoRuta(Unidad.ZACATENCO, conjunto, escuela))
    }
}

/** Al alternar entre ESCOM y Zacatenco cada plano conserva sus propios extremos. */
@Composable
internal fun ElegirRuta(
    planos: List<PlanoRuta>, conUbicacion: Boolean, onCerrar: () -> Unit,
    sugerido: Destino? = null,
    onTrazar: (plano: PlanoRuta, desde: Destino?, hasta: Destino) -> Unit,
) {
    var indice by remember { mutableStateOf(0) }
    val seleccion = remember { mutableStateMapOf<Unidad, Pair<Destino?, Destino?>>() }
    val plano = planos[indice]
    val (desde, hasta) = seleccion[plano.sede] ?: (plano.desdeInicial to sugerido)
    val gps = conUbicacion && !plano.general
    val alternar = planos.size > 1 && sugerido == null
    AlertDialog(
        onDismissRequest = onCerrar,
        title = { Text(if (alternar) "Ruta" else if (plano.general) "Ruta en Zacatenco" else "Ruta en ${plano.sede.titulo}") },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState())) {
                if (alternar) {
                    SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
                        planos.forEachIndexed { i, opcion ->
                            SegmentedButton(
                                selected = i == indice,
                                onClick = { indice = i },
                                shape = SegmentedButtonDefaults.itemShape(i, planos.size),
                            ) { Text(if (opcion.general) "Zacatenco" else opcion.sede.nombre) }
                        }
                    }
                    Spacer(Modifier.height(12.dp))
                }
                val aviso = when {
                    plano.general -> "Ruta orientativa en el plano general. Confirma en sitio los accesos y cruces. La accesibilidad está por verificar."
                    sugerido != null -> "La cámara sugiere ${sugerido.nombre}. Confirma el destino y el origen."
                    else -> null
                }
                if (aviso != null) {
                    Text(aviso, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                    Spacer(Modifier.height(12.dp))
                }
                Text("Desde", style = MaterialTheme.typography.labelLarge)
                Selector(desde?.nombre ?: if (gps) "Mi ubicación" else "Elige un lugar", plano.origenes,
                         primera = if (gps) "Mi ubicación" else null, buscar = plano.general) {
                    seleccion[plano.sede] = it to hasta
                }
                if (plano.general) DistanciaReferencia(desde)
                Spacer(Modifier.height(12.dp))
                Text("Hasta", style = MaterialTheme.typography.labelLarge)
                Selector(hasta?.nombre ?: "Elige tu destino", plano.lugares,
                         buscar = plano.general || plano.origenes.size != plano.lugares.size) {
                    seleccion[plano.sede] = desde to it
                }
                if (plano.general) DistanciaReferencia(hasta) else hasta?.let { destino ->
                    destino.nivel?.let { Text("Edificio ${destino.edificio} · ${nombrePiso(it)}", style = MaterialTheme.typography.bodyMedium) }
                }
            }
        },
        confirmButton = {
            TextButton(
                enabled = hasta != null && (desde != null || gps) && desde != hasta,
                onClick = { if (hasta != null) onTrazar(plano, desde, hasta) },
            ) { Text("Trazar") }
        },
        dismissButton = { TextButton(onClick = onCerrar) { Text("Cancelar") } },
    )
}

@Composable
private fun DistanciaReferencia(destino: Destino?) {
    destino?.distanciaFachada?.takeIf { it > 20 }?.let {
        Text("El punto del recorrido queda a unos $it m de la referencia del plano.", style = MaterialTheme.typography.bodySmall)
    }
}

/** Un botón con lo elegido; al tocarlo, la lista de lugares (y, si se pasa, una primera opción que vale null). */
@Composable
private fun Selector(texto: String, lugares: List<Destino>, primera: String? = null, buscar: Boolean = false, onElegir: (Destino?) -> Unit) {
    var abierto by remember { mutableStateOf(false) }
    var consulta by remember { mutableStateOf("") }
    Box {
        OutlinedButton(onClick = { consulta = ""; abierto = true }, modifier = Modifier.fillMaxWidth()) { Text(texto + "  ▾") }
        DropdownMenu(abierto, onDismissRequest = { abierto = false }) {
            if (buscar) {
                OutlinedTextField(
                    consulta, onValueChange = { consulta = it }, label = { Text("Nombre o código") }, singleLine = true,
                    modifier = Modifier.padding(horizontal = 12.dp).padding(bottom = 8.dp),
                )
            }
            primera?.let { DropdownMenuItem(text = { Text(it) }, onClick = { onElegir(null); abierto = false }) }
            val coincidencias = lugares.filter { consulta.isBlank() || coincide(it, consulta) }
            if (coincidencias.isEmpty()) Text("Sin coincidencias", Modifier.padding(12.dp))
            coincidencias.forEach { l ->
                DropdownMenuItem(text = { Text(l.nombre) }, onClick = { onElegir(l); abierto = false })
            }
        }
    }
}

internal fun nombrePiso(nivel: Int): String = if (nivel == 0) "planta baja" else "piso $nivel"

internal fun coincide(destino: Destino, consulta: String): Boolean {
    val texto = normalizarBusqueda("${destino.nombre} ${destino.id}")
    return consulta.trim().split(Regex("\\s+")).all { normalizarBusqueda(it) in texto }
}

private fun normalizarBusqueda(texto: String): String = texto.lowercase()
    .replace('á', 'a').replace('é', 'e').replace('í', 'i').replace('ó', 'o').replace('ú', 'u').replace("-", "")
