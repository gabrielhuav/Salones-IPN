package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

/** Pruebas de la parte que no depende del teléfono. Tarea: `:shared:testAndroidHostTest`. */
class UbicacionTest {
    @Test
    fun enElCentroDeLaEscomDiceQueEstasEnLaEscom() {
        assertEquals("Estás en la ESCOM (IPN).", describir(Unidad.ESCOM.centro))
    }

    @Test
    fun lejosDeLaEscomDiceAcuantosKilometrosQueda() {
        val zocalo = Ubicacion(19.4326, -99.1332)
        assertTrue(describir(zocalo).startsWith("Estás a "))
        assertTrue(describir(zocalo).endsWith(" km de la ESCOM (IPN)."))
    }

    @Test
    fun laEscomCaeEnSuTeselaDelZoom17() {
        val (x, y) = posicionEnTeselas(Unidad.ESCOM.centro)
        assertEquals(29437, x.toInt())
        assertEquals(58293, y.toInt())
    }

    @Test
    fun laDireccionDeLaTeselaLlevaZoomXyY() {
        assertEquals(
            "https://tile.openstreetmap.org/17/1/2.png",
            urlTesela(PROVEEDORES.first { it.nombre == "OpenStreetMap" }, x = 1, y = 2),
        )
    }
}
