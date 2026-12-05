package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull

class ReconocedorTest {
    @Test
    fun escomUsaLaGaleriaYElObjetivoDelPlantel() {
        val reconocedor = assertNotNull(reconocedorDe(Unidad.ESCOM))
        assertEquals("escom", reconocedor.prefijo)
        assertEquals("laboratorios", reconocedor.objetivo)
    }

    @Test
    fun escomMuestraLaMascotaDelIpn() {
        assertEquals("burrito.png", mascotaDe(Unidad.ESCOM))
    }
}
