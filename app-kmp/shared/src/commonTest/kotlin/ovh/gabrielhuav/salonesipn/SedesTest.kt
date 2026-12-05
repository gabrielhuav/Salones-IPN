package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals

class SedesTest {
    @Test
    fun escomEsElPlantelConMapaMovilInicial() {
        assertEquals(listOf("escom"), Unidad.entries.map { it.carpeta })
        assertEquals("la ESCOM (IPN)", Unidad.ESCOM.titulo)
    }
}
