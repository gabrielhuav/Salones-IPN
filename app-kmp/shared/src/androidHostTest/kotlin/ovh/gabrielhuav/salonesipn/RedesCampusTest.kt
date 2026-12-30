package ovh.gabrielhuav.salonesipn

import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

/** Usa las mismas redes que empaqueta Android, sin copias auxiliares de los grafos. */
class RedesCampusTest {
    private fun leer(sede: Unidad): Red {
        val archivo = checkNotNull(System.getProperty("rutas.${sede.carpeta}"))
        return leerRed(File(archivo).readText())
    }

    @Test
    fun cadaModeloTieneCincuentaZonasConNombresQueSePuedenQuitar() {
        val archivo = checkNotNull(System.getProperty("zonas.moviles"))
        val catalogo = leerZonas(File(archivo).readText())
        assertEquals(Unidad.entries.mapNotNull { it.carpeta }.toSet(), catalogo.keys)
        for ((sede, zonas) in catalogo) {
            assertEquals(50, filtrarZonas(zonas, "todas").size, sede)
            assertTrue(filtrarZonas(zonas, "").isEmpty(), sede)
            for (z in zonas) {
                assertEquals(z, filtrarZonas(zonas, z.id).single(), sede)
                assertTrue(z.id.isNotBlank() && z.nombre.isNotBlank(), sede)
                assertTrue(z.poligonos.isNotEmpty() && z.poligonos.all { it.size >= 3 }, z.etiqueta)
            }
        }
    }

    @Test
    fun escomMantieneLosDestinosYLosTrayectosDeControlAlOfrecerZacatenco() {
        val opciones = planosDeRuta(Unidad.ESCOM, leer(Unidad.ESCOM), leer(Unidad.ZACATENCO))
        assertEquals(listOf(Unidad.ESCOM, Unidad.ZACATENCO), opciones.map { it.sede })
        val local = opciones.first()
        assertEquals(
            setOf("1", "2", "3", "4", "5", "LAB", "GOB", "AUD", "CAF", "CAFE", "EXPLANADA", "PATIO_O",
                "PATIO_E", "ACCESO_PRINCIPAL", "ACCESO_GOBIERNO", "ACCESO_CAFETERIA", "BIBLIOTECA", "GESTION", "MEDICO"),
            local.lugares.map { it.id }.toSet(),
        )
        fun trayecto(de: String, a: String) = assertNotNull(
            local.trazar(local.origenes.single { it.id == de }, local.lugares.single { it.id == a }, null)
        ).first
        assertEquals(182.69, trayecto("ACCESO_PRINCIPAL", "5").metros, 0.01)
        assertEquals(56.44, trayecto("3", "4").metros, 0.01)
    }

    @Test
    fun escomYUpiemUsanLosAccesosDelPlanoYNoElCentroDeUnEdificio() {
        val escom = leer(Unidad.ESCOM)
        val acceso = escom.destinos.single { it.id == "ACCESO_PRINCIPAL" }
        val plano = planosDeRuta(Unidad.ESCOM, escom, leer(Unidad.ZACATENCO)).last()
        val desde = assertNotNull(plano.desdeInicial)
        val upiem = plano.lugares.single { it.id == "upiem" }
        val ruta = assertNotNull(plano.trazar(desde, upiem, null)).first
        assertTrue(distanciaMetros(escom.nodos.getValue(acceso.nodo).lugar, ruta.puntos.first()) < 1)
        // Primer punto del andador de acceso en la planta oficial de UPIEM.
        assertTrue(distanciaMetros(Ubicacion(19.497731, -99.143287), ruta.puntos.last()) < 2)
        assertTrue(assertNotNull(upiem.distanciaFachada) > 20)
    }

    @Test
    fun lasOchoEscuelasEnlazanAlConjuntoYLasOficinasEnLasTresVistas() {
        val red = leer(Unidad.ZACATENCO)
        val escuelas = setOf(
            Unidad.ESCOM, Unidad.ENCB_ZACATENCO, Unidad.ESIA_ZACATENCO, Unidad.ESIME_ZACATENCO,
            Unidad.ESFM, Unidad.ESIQIE, Unidad.ESIT, Unidad.UPIEM,
        )
        for (sede in Unidad.entries - Unidad.ZACATENCO) {
            val opcion = planosDeRuta(sede, null, red).singleOrNull()
            assertEquals(sede in escuelas, opcion != null, sede.nombre)
            if (opcion == null) continue
            val desde = assertNotNull(opcion.desdeInicial)
            assertEquals(sede.carpeta, desde.id)
            assertEquals(Unidad.ZACATENCO, opcion.sede)
            val destinos = listOf("direccion-general", "cenac", "upiem") - desde.id
            for (id in destinos) {
                val hasta = opcion.lugares.single { it.id == id }
                val ruta = assertNotNull(opcion.trazar(desde, hasta, null), "${sede.nombre} → $id").first
                assertTrue(ruta.metros > 0 && ruta.puntos.size >= 2)
                assertEquals(ruta.puntos.size, ruta.enModelo.size)
                assertEquals(red.nodos.getValue(desde.nodo).lugar, ruta.puntos.first())
                assertEquals(red.nodos.getValue(hasta.nodo).lugar, ruta.puntos.last())
            }
        }
    }
}
