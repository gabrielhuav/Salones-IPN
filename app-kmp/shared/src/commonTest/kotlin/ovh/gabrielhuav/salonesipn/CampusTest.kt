package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

/** La lectura de campus/georreferencia.json, la misma que hace Flutter. */
class CampusTest {
    private val json = """
        {
          "plano": "plano_2d.png",
          "ancho": 1220,
          "alto": 1420,
          "superiorIzquierda": [19.5064146426, -99.1481937559],
          "superiorDerecha": [19.5063422988, -99.1452255478],
          "inferiorIzquierda": [19.5031912619, -99.1481660085]
        }
    """

    @Test
    fun leeElTamanoYLasTresEsquinas() {
        val geo = leerGeorreferencia(json)
        assertEquals(1220, geo.ancho)
        assertEquals(1420, geo.alto)
        assertEquals(Ubicacion(19.5064146426, -99.1481937559), geo.superiorIzquierda)
        assertEquals(Ubicacion(19.5063422988, -99.1452255478), geo.superiorDerecha)
        assertEquals(Ubicacion(19.5031912619, -99.1481660085), geo.inferiorIzquierda)
    }

    @Test
    fun sinUnaEsquinaAvisaCualFalta() {
        val error = assertFailsWith<IllegalStateException> { leerGeorreferencia("""{"ancho": 1, "alto": 1}""") }
        assertEquals("Falta superiorIzquierda en georreferencia.json", error.message)
    }

    @Test
    fun elNorteDelModeloEsCasiMenosZ() {
        // En el plano de ESCOM el norte queda casi alineado con el eje -Z.
        val (x, z) = norteEnModelo(leerGeorreferencia(json))
        assertTrue(z < -0.99, "z = $z")
        assertTrue(x in 0.0..0.02, "x = $x")
    }

    @Test
    fun elPlanoCaeSobreLaEscom() {
        val geo = leerGeorreferencia(json)
        val centro = Ubicacion(
            (geo.superiorDerecha.latitud + geo.inferiorIzquierda.latitud) / 2,
            (geo.superiorDerecha.longitud + geo.inferiorIzquierda.longitud) / 2,
        )
        assertEquals("Estás en la ESCOM (IPN).", describir(centro))
    }
}

/** Día o noche según la hora del teléfono. */
class IluminacionTest {
    @Test
    fun deSieteASieteEsDeDia() {
        assertEquals(false, esDeNoche(7))
        assertEquals(false, esDeNoche(13))
        assertEquals(false, esDeNoche(18))
    }

    @Test
    fun desdeLasDiecinueveYAntesDeLasSieteEsDeNoche() {
        assertEquals(true, esDeNoche(19))
        assertEquals(true, esDeNoche(23))
        assertEquals(true, esDeNoche(0))
        assertEquals(true, esDeNoche(6))
    }
}
