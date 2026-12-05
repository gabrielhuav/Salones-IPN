package ovh.gabrielhuav.salonesipn

import kotlin.math.PI
import kotlin.math.asin
import kotlin.math.cos
import kotlin.math.ln
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

/** Un punto del mapa, en grados. */
data class Ubicacion(val latitud: Double, val longitud: Double)

/** Distancia en metros entre dos puntos (fórmula del haversine). */
fun distanciaMetros(a: Ubicacion, b: Ubicacion): Double {
    fun rad(grados: Double) = grados * PI / 180
    val dLat = rad(b.latitud - a.latitud)
    val dLon = rad(b.longitud - a.longitud)
    val h = sin(dLat / 2).pow(2) + cos(rad(a.latitud)) * cos(rad(b.latitud)) * sin(dLon / 2).pow(2)
    return 2 * 6_371_000.0 * asin(sqrt(h))
}

/** Dice si el punto está en la unidad (por omisión, ESCOM) o a cuántos kilómetros queda. */
fun describir(yo: Ubicacion, sede: Unidad = Unidad.ESCOM): String {
    val metros = distanciaMetros(yo, sede.centro)
    if (metros <= sede.radio) return "Estás en ${sede.titulo}."
    val km = (metros / 100).roundToInt() / 10.0
    return "Estás a $km km de ${sede.titulo}."
}

/** Un proveedor de mapas: nombre, plantilla de teselas, crédito y el zoom más alto que tiene. Ninguno pide API key. */
data class Proveedor(val nombre: String, val teselas: String, val credito: String, val zoomMaximo: Int = 19)

private const val ARCGIS = "https://server.arcgisonline.com/ArcGIS/rest/services/"

/**
 * Los mismos que en Flutter (lib/main.dart). Si uno no carga, se elige otro en el menú «Mapa».
 * CARTO ya pide API key y Google no permite usar sus teselas así: por eso no están.
 */
val PROVEEDORES = listOf(
    Proveedor("OpenStreetMap", "https://tile.openstreetmap.org/{z}/{x}/{y}.png", "© OpenStreetMap contributors"),
    Proveedor("OSM Humanitario", "https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png", "© OpenStreetMap · HOT"),
    Proveedor("CyclOSM", "https://a.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png", "© OpenStreetMap · CyclOSM", 18),
    Proveedor("OpenTopoMap", "https://a.tile.opentopomap.org/{z}/{x}/{y}.png", "© OpenStreetMap · OpenTopoMap", 17),
    Proveedor("Esri calles", ARCGIS + "World_Street_Map/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri", 18),
    Proveedor("Esri satélite", ARCGIS + "World_Imagery/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri"),
    Proveedor("Esri topográfico", ARCGIS + "World_Topo_Map/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri", 18),
    Proveedor("Esri gris claro", ARCGIS + "Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri", 16),
    Proveedor("Esri gris oscuro", ARCGIS + "Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", "Tiles © Esri", 16),
)

/** Acercamiento del mapa: en 17 se distinguen los edificios del campus. */
const val ZOOM = 17

/**
 * Posición del lugar en teselas (cuadros de 256 px) con la proyección de todos los mapas web.
 * La parte entera dice qué tesela; la fracción, en qué parte de ella cae el punto.
 */
fun posicionEnTeselas(lugar: Ubicacion, zoom: Int = ZOOM): Pair<Double, Double> {
    val n = 2.0.pow(zoom)
    val x = (lugar.longitud + 180) / 360 * n
    val latRad = lugar.latitud * PI / 180
    val y = (1 - ln(tan(latRad) + 1 / cos(latRad)) / PI) / 2 * n
    return x to y
}

/** Dirección de una tesela de un proveedor. */
fun urlTesela(proveedor: Proveedor, x: Int, y: Int, zoom: Int = ZOOM): String =
    proveedor.teselas.replace("{z}", "$zoom").replace("{x}", "$x").replace("{y}", "$y")
