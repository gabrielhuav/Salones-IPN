package ovh.gabrielhuav.salonesipn

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExtendedFloatingActionButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

private data class Recorrido(val sede: Unidad, val ruta: Ruta)

/**
 * Mapa centrado en `centro`, con las teselas del proveedor elegido (índice en PROVEEDORES)
 * y el plano 2D del campus encima. Sin teselas queda solo el plano, como el «Plano superior» del editor web.
 * El punto azul marca `marcador` (tu ubicación), esté o no en el centro.
 * Cada vez que `centrar` cambia, el mapa vuelve al centro y al zoom inicial.
 */
@Composable
expect fun Mapa(centro: Ubicacion, marcador: Ubicacion?, proveedor: Int, centrar: Int, conTeselas: Boolean, noche: Boolean, sede: Unidad, conMarca: Boolean, ruta: Ruta? = null, modifier: Modifier = Modifier)

/**
 * Pantalla de los prototipos 2 (el campus) y 3 (rutas), la misma en Android y en iOS, y la misma que la de Flutter:
 * el campus a pantalla completa (Mapa, 2D o 3D), una tarjeta con el mensaje y el menú «Mapa»,
 * y los botones «IPN» y «Ubicarme» (en 3D, «Inclinar» o «Desde arriba»). Sigue el formato de Salones UAM:
 * la tarjeta se titula «Campus IPN» y el mensaje de ubicación nombra el plantel activo.
 * Con «Tema ▾» se elige modo claro u oscuro, el color del plantel
 * y si el campus se ve de día o de noche (por defecto, según la hora del teléfono).
 * «Tema ▾» permite guardar otro plantel. Una ruta en el plano general de Zacatenco
 * sólo cambia el plano mientras se muestra el recorrido. La cámara sigue en ESCOM.
 */
@Composable
fun App(
    ubicacion: Ubicacion?, mensaje: String, onUbicar: () -> Unit = {}, redes: Map<Unidad, String> = emptyMap(),
    // Experimento: reconocer el edificio con la cámara en los campus con galería (por ahora sólo Android).
    onReconocer: ((Unidad) -> Unit)? = null, reconocido: Reconocido? = null,
    cargarZonas: (() -> String)? = null,
) {
    val sistemaOscuro = isSystemInDarkTheme()
    // Lo último que se eligió en «Tema ▾»; la primera vez, claro u oscuro como el teléfono.
    var oscuro by rememberSaveable { mutableStateOf(Preferencias.leer("oscuro")?.toBoolean() ?: sistemaOscuro) }
    var unidad by rememberSaveable { mutableStateOf(Preferencias.leerEnum("unidad", Unidad.ESCOM)) }
    var iluminacion by rememberSaveable { mutableStateOf(Preferencias.leerEnum("iluminacion", Iluminacion.AUTOMATICA)) }
    // La unidad cuyo campus se ve; puede ser otra que la del color (se pregunta al cambiar de unidad).
    var sedeElegida by rememberSaveable { mutableStateOf(Preferencias.leerEnum("sede", Unidad.ESCOM)) }
    var preguntar by remember { mutableStateOf<Unidad?>(null) }
    // Configuración: el modo desarrollador permite quitar la marca de agua del plano, del 3D y de la app.
    var desarrollador by rememberSaveable { mutableStateOf(Preferencias.leer("desarrollador")?.toBoolean() ?: false) }
    var marcaPedida by rememberSaveable { mutableStateOf(Preferencias.leer("marca")?.toBoolean() ?: true) }
    var configurando by remember { mutableStateOf(false) }
    val conMarca = !desarrollador || marcaPedida
    // El plano general tiene su propio sistema X/Z. No mezclarlo con la red de una escuela.
    var recorrido by remember { mutableStateOf<Recorrido?>(null) }
    val sede = recorrido?.sede ?: sedeElegida
    val ruta = recorrido?.ruta
    val conjunto by produceState<Red?>(null, redes) {
        value = withContext(Dispatchers.Default) {
            redes[Unidad.ZACATENCO]?.let { runCatching { leerRed(it) }.getOrNull() }
        }
    }
    val local = remember(redes, sedeElegida) {
        if (sedeElegida == Unidad.ZACATENCO) null
        else redes[sedeElegida]?.let { runCatching { leerRed(it) }.getOrNull() }
    }
    val red = if (sede == Unidad.ZACATENCO) conjunto else local
    val planos = remember(sedeElegida, local, conjunto) { planosDeRuta(sedeElegida, local, conjunto) }
    var eligiendoRuta by remember { mutableStateOf(false) }
    var rutaTexto by remember { mutableStateOf("") }
    // Lo que sugirió la cámara: abre «Ruta» con ese destino ya elegido para que el usuario lo confirme.
    var sugerido by remember { mutableStateOf<Destino?>(null) }
    LaunchedEffect(reconocido) {
        val r = reconocido ?: return@LaunchedEffect
        sugerido = red?.destinos?.find { it.id == r.destino }
        if (reconocedorDe(sede) != null && sugerido != null) eligiendoRuta = true
    }
    var hora by remember { mutableStateOf(horaLocal()) }
    LaunchedEffect(Unit) {
        while (true) { // revisa la hora cada minuto: al dar las 19:00 el campus se hace de noche
            delay(60_000)
            hora = horaLocal()
        }
    }
    val noche = when (iluminacion) {
        Iluminacion.AUTOMATICA -> esDeNoche(hora)
        Iluminacion.DIA -> false
        Iluminacion.NOCHE -> true
    }
    MaterialTheme(colorScheme = esquemaDeColor(unidad, oscuro)) {
        var proveedorGuardado by rememberSaveable { mutableStateOf(0) }
        val proveedor = proveedorGuardado.takeIf { it in PROVEEDORES.indices } ?: 0
        var centrar by rememberSaveable { mutableStateOf(0) }
        var vista by rememberSaveable { mutableStateOf(Vista.MAPA) }
        var centradoEnCampus by rememberSaveable { mutableStateOf(false) } // «IPN» centra el plantel; «Ubicarme», a ti
        var inclinada by rememberSaveable { mutableStateOf(false) }
        // Cada modelo 3D se carga la primera vez que se pide y ya no se libera: sólo se oculta y deja de dibujarse.
        val con3D = remember { mutableStateListOf<Unidad>() }
        if (vista == Vista.TRES_D && sede.carpeta != null && sede !in con3D) con3D.add(sede)
        val catalogo by produceState<Map<String, List<Zona3D>>>(emptyMap(), con3D.isNotEmpty()) {
            if (con3D.isNotEmpty() && cargarZonas != null) {
                value = withContext(Dispatchers.Default) { leerZonas(cargarZonas()) }
            }
        }
        var zona by rememberSaveable(sede) { mutableStateOf("") }
        val zonas = catalogo[sede.carpeta].orEmpty()
        val visibles = remember(zonas, zona) { filtrarZonas(zonas, zona) }
        Box(Modifier.fillMaxSize()) {
            con3D.forEach { s ->
                key(s) {
                    Campus3D(s, visible = vista == Vista.TRES_D && s == sede, inclinada, noche, conMarca,
                        ruta.takeIf { s == sede }, if (s == sede) visibles else emptyList(), Modifier.fillMaxSize())
                }
            }
            if (vista == Vista.TRES_D && sede.carpeta == null) EnDesarrollo(sede, Modifier.fillMaxSize())
            if (vista != Vista.TRES_D) {
                val centro = if (centradoEnCampus || ubicacion == null) sede.centro else ubicacion
                Mapa(centro, ubicacion, proveedor, centrar, conTeselas = vista == Vista.MAPA, noche, sede, conMarca, ruta, Modifier.fillMaxSize())
            }

            Card(Modifier.safeDrawingPadding().padding(12.dp).widthIn(max = 480.dp).fillMaxWidth()) {
                Row(Modifier.padding(start = 16.dp, end = 4.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Campus IPN", style = MaterialTheme.typography.titleLarge)
                        Text(ubicacion?.let {
                            when (red?.ubicacionDentroDelPerimetro(it)) {
                                true -> "Tu ubicación está dentro de ${sede.titulo}."
                                false -> "Tu ubicación está fuera de ${sede.titulo}."
                                null -> describir(it, sede)
                            }
                        } ?: mensaje, style = MaterialTheme.typography.bodyMedium)
                        if (vista == Vista.TRES_D && visibles.isNotEmpty()) {
                            Text(visibles.singleOrNull()?.etiqueta ?: "${visibles.size} zonas · ${sede.nombre}",
                                style = MaterialTheme.typography.labelLarge)
                        }
                        if (rutaTexto.isNotEmpty()) {
                            Text(rutaTexto, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
                        }
                        // Mapa real con el plano encima, solo el plano, o el modelo 3D.
                        SingleChoiceSegmentedButtonRow(Modifier.padding(top = 8.dp)) {
                            Vista.entries.forEachIndexed { i, v ->
                                SegmentedButton(
                                    selected = vista == v,
                                    onClick = { vista = v },
                                    shape = SegmentedButtonDefaults.itemShape(i, Vista.entries.size),
                                ) { Text(v.nombre) }
                            }
                        }
                    }
                    // Tema arriba; si un proveedor no carga, se elige otro abajo.
                    Column(horizontalAlignment = Alignment.End) {
                        // Cada elección se guarda: al volver a abrir la app sigue igual.
                        MenuTema(
                            unidad, oscuro, iluminacion,
                            onUnidad = {
                                unidad = it
                                Preferencias.guardar("unidad", it.name)
                                if (it != sede || it != sedeElegida) preguntar = it
                            },
                            onOscuro = { oscuro = it; Preferencias.guardar("oscuro", it.toString()) },
                            onIluminacion = { iluminacion = it; Preferencias.guardar("iluminacion", it.name) },
                        )
                        TextButton(onClick = { configurando = true }) { Text("⚙ Ajustes") }
                        if (vista == Vista.TRES_D && zonas.isNotEmpty()) MenuZonas(zonas, zona) { zona = it }
                        Box {
                            var abierto by remember { mutableStateOf(false) }
                            TextButton(onClick = { abierto = true }) { Text("Mapa ▾") }
                            DropdownMenu(abierto, onDismissRequest = { abierto = false }) {
                                PROVEEDORES.forEachIndexed { i, p ->
                                    DropdownMenuItem(
                                        text = { Text((if (i == proveedor) "✓  " else "     ") + p.nombre) },
                                        onClick = { proveedorGuardado = i; abierto = false },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Marca de agua temporal: el autor del proyecto (se quita en Ajustes → modo desarrollador).
            if (conMarca) Text(
                "© @gabrielhuav",
                Modifier.align(Alignment.BottomStart).safeDrawingPadding().padding(start = 8.dp, bottom = 40.dp),
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.55f),
                style = MaterialTheme.typography.labelMedium,
            )

            Column(
                Modifier.align(Alignment.BottomEnd)
                    .safeDrawingPadding()
                    .padding(16.dp)
                    .padding(bottom = if (vista == Vista.MAPA) 20.dp else 0.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.End,
            ) {
                if (planos.isNotEmpty() && (vista != Vista.TRES_D || sede.carpeta != null)) {
                    ExtendedFloatingActionButton(onClick = {
                        rutaTexto = ""
                        if (ruta == null) {
                            sugerido = null
                            eligiendoRuta = true
                        } else {
                            recorrido = null
                            if (sede != sedeElegida) {
                                centradoEnCampus = true
                                centrar++
                            }
                        }
                    }) {
                        Text(when {
                            ruta == null -> "Ruta"
                            sede != sedeElegida -> "Volver a ${sedeElegida.nombre}"
                            else -> "Quitar ruta"
                        })
                    }
                }
                if (vista == Vista.TRES_D) {
                    ExtendedFloatingActionButton(onClick = { inclinada = !inclinada }) {
                        Text(if (inclinada) "Desde arriba" else "Inclinar")
                    }
                } else {
                    if (reconocedorDe(sede) != null && red != null && onReconocer != null) {
                        ExtendedFloatingActionButton(onClick = { onReconocer(sede) }) { Text("Reconocer edificio") }
                    }
                    ExtendedFloatingActionButton(onClick = { centradoEnCampus = true; centrar++ }) { Text("IPN") }
                    ExtendedFloatingActionButton(onClick = { centradoEnCampus = false; centrar++; onUbicar() }) { Text("Ubicarme") }
                }
            }

            if (eligiendoRuta && planos.isNotEmpty()) {
                ElegirRuta(
                    planos, conUbicacion = ubicacion != null, onCerrar = { eligiendoRuta = false }, sugerido = sugerido,
                ) { plano, desde, hasta ->
                    eligiendoRuta = false
                    val calculada = plano.trazar(desde, hasta, ubicacion)
                    recorrido = calculada?.let { Recorrido(plano.sede, it.first) }
                    rutaTexto = calculada?.let { (r, porAcceso) ->
                        buildString {
                            if (plano.general) {
                                append("Zacatenco · ${hasta.nombre}\n")
                                append("≈ ${r.metros.toInt()} m · ${r.minutos} min a pie\n")
                                if (r.cruces.isEmpty()) append("Confirma los accesos.")
                                else {
                                    append(if (r.cruces.size == 1) "1 cruce" else "${r.cruces.size} cruces")
                                    append(" por confirmar · ${r.cruces.joinToString(" · ")}")
                                }
                                return@buildString
                            }
                            if (r.metros < 0.5) append("Ya estás en el punto de llegada.")
                            else append("Ruta a ${hasta.nombre} · ${r.metros.toInt()} m · ${r.minutos} min a pie")
                            if (porAcceso) {
                                val puerta = plano.red.destinos.find { it.id == r.inicioAcceso }?.nombre
                                append("\nInicio en ${puerta ?: "el acceso más cercano"}.")
                            }
                            if (r.incluyeEscaleras) append("\nEl recorrido incluye escaleras.")
                            hasta.nivel?.let { append("\nLa línea llega a la entrada del edificio ${hasta.edificio}. El destino está en ${nombrePiso(it)}.") }
                            hasta.referencia?.let { append("\n$it") }
                        }
                    } ?: if (desde == null) "No se pudo trazar desde tu ubicación. Elige un acceso como origen."
                         else "No hay camino hacia ${hasta.nombre}."
                    centradoEnCampus = true
                    centrar++
                }
            }

            if (configurando) {
                Configuracion(
                    desarrollador, marcaPedida,
                    onDesarrollador = { desarrollador = it; Preferencias.guardar("desarrollador", it.toString()) },
                    onMarca = { marcaPedida = it; Preferencias.guardar("marca", it.toString()) },
                    onCerrar = { configurando = false },
                )
            }

            // Al cambiar de unidad en «Tema ▾»: ¿ir también a su campus?
            preguntar?.let { u ->
                AlertDialog(
                    onDismissRequest = { preguntar = null },
                    title = { Text("¿Ir a ${u.titulo}?") },
                    text = {
                        Text(if (u.carpeta != null) "El mapa, el plano 2D y el modelo 3D cambian a ese plantel."
                             else "Su croquis todavía está en desarrollo: el mapa irá al plantel y marcará dónde está.")
                    },
                    confirmButton = {
                        TextButton(onClick = {
                            sedeElegida = u
                            recorrido = null
                            rutaTexto = ""
                            Preferencias.guardar("sede", u.name)
                            centradoEnCampus = true
                            centrar++
                            preguntar = null
                        }) { Text("Ir") }
                    },
                    dismissButton = { TextButton(onClick = { preguntar = null }) { Text("Sólo el color") } },
                )
            }
        }
    }
}

/** En lugar del 3D, mientras la unidad no tiene croquis: un cuadro de su color con «En desarrollo…». */
@Composable
private fun EnDesarrollo(sede: Unidad, modifier: Modifier = Modifier) {
    Box(modifier.background(MaterialTheme.colorScheme.surfaceContainer), contentAlignment = Alignment.Center) {
        Box(
            Modifier.size(220.dp).background(sede.color.copy(alpha = 0.18f)).border(3.dp, sede.color),
            contentAlignment = Alignment.Center,
        ) {
            Text("En desarrollo…", color = sede.color, style = MaterialTheme.typography.titleLarge)
        }
    }
}
