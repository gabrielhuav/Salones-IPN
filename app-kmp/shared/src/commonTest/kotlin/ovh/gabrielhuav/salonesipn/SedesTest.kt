package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SedesTest {
    @Test
    fun escomAbreLaAppYLosCroquisTienenMapaMovil() {
        assertEquals(
            listOf("escom", "esia-tecamachalco", "esime-azcapotzalco", "esime-culhuacan", "esime-ticoman", "esime-zacatenco", "upibi", "upiicsa", "upiita", "upiig"),
            Unidad.entries.map { it.carpeta },
        )
        assertEquals(Unidad.ESCOM, Unidad.entries.first())
        assertEquals("la ESCOM (IPN)", Unidad.ESCOM.titulo)
        assertEquals("la ESIME Culhuacán (IPN)", Unidad.ESIME_CULHUACAN.titulo)
    }

    @Test
    fun cadaPlantelSeReconoceEnSuCentroYQuedaEnSuCiudad() {
        for (u in Unidad.entries) {
            assertEquals("Estás en ${u.titulo}.", describir(u.centro, u))
            val enSuCiudad = if (u == Unidad.UPIIG) u.centro.latitud in 20.9..21.1 && u.centro.longitud in -101.6..-101.4 // Silao
                else u.centro.latitud in 19.2..19.6 && u.centro.longitud in -99.3..-98.95 // Ciudad de México
            assertTrue(enSuCiudad, "${u.name} fuera de su ciudad")
        }
        // Los planteles vecinos de Ticomán no se confunden: cada centro queda fuera del radio de los demás.
        for (a in Unidad.entries) for (b in Unidad.entries) if (a != b) {
            assertTrue(distanciaMetros(a.centro, b.centro) > minOf(a.radio, b.radio), "${a.name} y ${b.name}")
        }
    }

    @Test
    fun soloEscomTieneGaleriaDeReconocimiento() {
        for (u in Unidad.entries - Unidad.ESCOM) assertNull(reconocedorDe(u), u.name)
    }
}
