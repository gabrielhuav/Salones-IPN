package ovh.gabrielhuav.salonesipn

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SedesTest {
    @Test
    fun escomAbreLaAppYLosCroquisTienenMapaMovil() {
        assertEquals(
            listOf(
                "escom",
                "cics-milpa-alta",
                "cics-santo-tomas",
                "enba",
                "encb-santo-tomas",
                "encb-zacatenco",
                "enmyh",
                "esca-santo-tomas",
                "esca-tepepan",
                "ese",
                "eseo",
                "esfm",
                "esia-tecamachalco",
                "esia-ticoman",
                "esia-zacatenco",
                "esime-azcapotzalco",
                "esime-culhuacan",
                "esime-ticoman",
                "esime-zacatenco",
                "esiqie",
                "esit",
                "esm",
                "est",
                "upibi",
                "upiem",
                "upiicsa",
                "upiig",
                "upiih",
                "upiip",
                "upiit",
                "upiita",
                "upiiz",
                "zacatenco",
            ),
            Unidad.entries.map { it.carpeta },
        )
        assertEquals(Unidad.ESCOM, Unidad.entries.first())
        assertEquals("la ESCOM (IPN)", Unidad.ESCOM.titulo)
        assertEquals("el CICS Milpa Alta (IPN)", Unidad.CICS_MILPA_ALTA.titulo)
        assertEquals("la ESIME Culhuacán (IPN)", Unidad.ESIME_CULHUACAN.titulo)
    }

    @Test
    fun cadaPlantelSeReconoceEnSuCentroYQuedaEnSuCiudad() {
        for (u in Unidad.entries) {
            assertEquals("Estás en ${u.titulo}.", describir(u.centro, u))
            val enSuCiudad = when (u) {
                Unidad.UPIIG -> u.centro.latitud in 20.9..21.1 && u.centro.longitud in -101.6..-101.4 // Silao
                Unidad.UPIIH -> u.centro.latitud in 20.0..20.2 && u.centro.longitud in -98.95..-98.70 // Hidalgo
                Unidad.UPIIP -> u.centro.latitud in 17.4..17.65 && u.centro.longitud in -92.1..-91.85 // Palenque
                Unidad.UPIIT -> u.centro.latitud in 19.2..19.45 && u.centro.longitud in -98.35..-98.10 // Tlaxcala
                Unidad.UPIIZ -> u.centro.latitud in 22.65..22.9 && u.centro.longitud in -102.75..-102.50 // Zacatecas
                else -> u.centro.latitud in 19.0..19.6 && u.centro.longitud in -99.35..-98.90 // CDMX y zona metropolitana
            }
            assertTrue(enSuCiudad, "${u.name} fuera de su ciudad")
        }
        // Los centros vecinos están separados por más del menor de sus radios.
        for (a in Unidad.entries) for (b in Unidad.entries) if (a != b) {
            assertTrue(distanciaMetros(a.centro, b.centro) > minOf(a.radio, b.radio), "${a.name} y ${b.name}")
        }
    }

    @Test
    fun zacatencoSoloSeUsaAlElegirElPlanoGeneral() {
        val conjunto = Unidad.ZACATENCO
        assertEquals("Zacatenco · Plano general", conjunto.nombre)
        assertEquals("Estás en la ESCOM (IPN).", describir(Unidad.ESCOM.centro))
        for (escuela in listOf(
            Unidad.ESCOM, Unidad.ENCB_ZACATENCO, Unidad.ESIA_ZACATENCO, Unidad.ESIME_ZACATENCO,
            Unidad.ESFM, Unidad.ESIQIE, Unidad.ESIT, Unidad.UPIEM,
        )) {
            assertEquals("Estás en ${escuela.titulo}.", describir(escuela.centro, escuela))
            assertEquals("Estás en la Unidad Zacatenco (IPN).", describir(escuela.centro, conjunto))
            assertEquals(17f, zoomInicial(escuela, escuela.centro))
            assertEquals(17f, zoomInicial(conjunto, escuela.centro))
        }
        assertEquals(14.5f, zoomInicial(conjunto, conjunto.centro))
    }

    @Test
    fun soloEscomTieneGaleriaDeReconocimiento() {
        for (u in Unidad.entries - Unidad.ESCOM) assertNull(reconocedorDe(u), u.name)
    }
}
