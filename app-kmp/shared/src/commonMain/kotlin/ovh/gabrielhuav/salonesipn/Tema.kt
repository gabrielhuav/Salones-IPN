package ovh.gabrielhuav.salonesipn

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.unit.dp

/** Guinda del selector web de mapas del IPN, para los planteles cuyo color propio aún no se documenta. */
private val GUINDA_IPN = Color(0xFF741D3C)

/**
 * Planteles con mapa móvil. Cada entrada enlaza su color, centro y carpeta de assets canónicos.
 * El radio sirve como indicación aproximada si el mapa no tiene un perímetro para comprobar.
 * Los planteles tras ESCOM salen de generador-planteles/: su centro es el origen de su maqueta.json
 * y su radio, la distancia a la esquina más lejana de su predio en OSM.
 */
enum class Unidad(
    val nombre: String, val color: Color, val carpeta: String?, val centro: Ubicacion, val radio: Double,
) {
    ESCOM("ESCOM", Color(0xFF006699), "escom", Ubicacion(19.504703, -99.146719), 250.0),
    ESIA_TECAMACHALCO("ESIA Tecamachalco", GUINDA_IPN, "esia-tecamachalco", Ubicacion(19.430089, -99.231772), 190.0),
    ESIME_AZCAPOTZALCO("ESIME Azcapotzalco", GUINDA_IPN, "esime-azcapotzalco", Ubicacion(19.489207, -99.174238), 240.0),
    ESIME_CULHUACAN("ESIME Culhuacán", GUINDA_IPN, "esime-culhuacan", Ubicacion(19.330562, -99.111726), 300.0),
    ESIME_TICOMAN("ESIME Ticomán", GUINDA_IPN, "esime-ticoman", Ubicacion(19.509443, -99.133717), 190.0),
    ESIME_ZACATENCO("ESIME Zacatenco", GUINDA_IPN, "esime-zacatenco", Ubicacion(19.498650, -99.134165), 270.0),
    UPIBI("UPIBI", GUINDA_IPN, "upibi", Ubicacion(19.514412, -99.128179), 320.0),
    UPIICSA("UPIICSA", GUINDA_IPN, "upiicsa", Ubicacion(19.395522, -99.092214), 340.0),
    UPIITA("UPIITA", GUINDA_IPN, "upiita", Ubicacion(19.511165, -99.126100), 190.0),
    UPIIG("UPIIG Guanajuato", GUINDA_IPN, "upiig", Ubicacion(21.014140, -101.502624), 440.0);

    val titulo: String get() = "la $nombre (IPN)"
}

/**
 * Colores de la app a partir del color de la unidad. En modo claro se usa el color tal cual;
 * en oscuro, una versión más clara sobre fondos oscuros para que se lea bien.
 */
fun esquemaDeColor(unidad: Unidad, oscuro: Boolean): ColorScheme {
    val c = unidad.color
    return if (oscuro) {
        darkColorScheme(
            primary = lerp(c, Color.White, 0.35f),
            onPrimary = Color.Black,
            primaryContainer = lerp(c, Color.Black, 0.55f),
            onPrimaryContainer = lerp(c, Color.White, 0.8f),
            secondaryContainer = lerp(c, Color.Black, 0.65f),
            onSecondaryContainer = lerp(c, Color.White, 0.85f),
        )
    } else {
        lightColorScheme(
            primary = c,
            onPrimary = Color.White,
            primaryContainer = lerp(c, Color.White, 0.82f),
            onPrimaryContainer = lerp(c, Color.Black, 0.55f),
            secondaryContainer = lerp(c, Color.White, 0.75f),
            onSecondaryContainer = lerp(c, Color.Black, 0.6f),
        )
    }
}

/** Botón «Tema ▾»: modo claro u oscuro, color de una unidad y día o noche en el campus. */
@Composable
fun MenuTema(
    unidad: Unidad,
    oscuro: Boolean,
    iluminacion: Iluminacion,
    onUnidad: (Unidad) -> Unit,
    onOscuro: (Boolean) -> Unit,
    onIluminacion: (Iluminacion) -> Unit,
) {
    Box {
        var abierto by remember { mutableStateOf(false) }
        TextButton(onClick = { abierto = true }) { Text("Tema ▾") }
        DropdownMenu(abierto, onDismissRequest = { abierto = false }) {
            fun marca(si: Boolean) = if (si) "✓  " else "     "
            DropdownMenuItem(text = { Text(marca(!oscuro) + "Claro") }, onClick = { onOscuro(false); abierto = false })
            DropdownMenuItem(text = { Text(marca(oscuro) + "Oscuro") }, onClick = { onOscuro(true); abierto = false })
            HorizontalDivider()
            Unidad.entries.forEach { u ->
                DropdownMenuItem(
                    text = { Text(marca(u == unidad) + u.nombre) },
                    leadingIcon = { Box(Modifier.size(16.dp).background(u.color, CircleShape)) },
                    onClick = { onUnidad(u); abierto = false },
                )
            }
            HorizontalDivider()
            Iluminacion.entries.forEach { i ->
                DropdownMenuItem(text = { Text(marca(i == iluminacion) + i.nombre) }, onClick = { onIluminacion(i); abierto = false })
            }
        }
    }
}
