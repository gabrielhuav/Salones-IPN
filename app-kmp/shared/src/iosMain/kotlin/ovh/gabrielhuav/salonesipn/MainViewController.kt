package ovh.gabrielhuav.salonesipn

import androidx.compose.ui.window.ComposeUIViewController

/**
 * Lo que llama Swift (`MainViewControllerKt.MainViewController()`) para meter Compose en la app iOS.
 * En este prototipo, iOS todavía no pide la ubicación: el mapa muestra la ESCOM.
 */
fun MainViewController() = ComposeUIViewController {
    App(ubicacion = null, mensaje = "ESCOM · vista preliminar para iOS.")
}
