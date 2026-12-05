/// Ubicación del teléfono y distancia al campus seleccionado.
library;

import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';

import 'tema.dart';

/// Resultado de pedir la ubicación: el punto (o null si no hay) y el texto que ve el usuario.
class Ubicacion {
  const Ubicacion(this.punto, this.mensaje);

  final LatLng? punto;
  final String mensaje;
}

/// Pide permiso, lee la ubicación del teléfono y la describe.
Future<Ubicacion> obtenerUbicacion() async {
  if (!await Geolocator.isLocationServiceEnabled()) {
    return const Ubicacion(null, 'Activa la ubicación del teléfono y vuelve a intentar.');
  }
  var permiso = await Geolocator.checkPermission();
  if (permiso == LocationPermission.denied) {
    permiso = await Geolocator.requestPermission();
  }
  if (permiso == LocationPermission.denied || permiso == LocationPermission.deniedForever) {
    return const Ubicacion(null, 'Sin permiso de ubicación. El mapa muestra el plantel.');
  }
  try {
    final posicion = await Geolocator.getCurrentPosition(
      locationSettings: _ajustes(),
    ).catchError((_) async => (await Geolocator.getLastKnownPosition())!);
    final punto = LatLng(posicion.latitude, posicion.longitude);
    return Ubicacion(punto, describir(punto));
  } catch (e) {
    debugPrint('Ubicación: $e');
    return const Ubicacion(null, 'No se pudo leer la ubicación. El mapa muestra el plantel.');
  }
}

/// En Android se lee el GPS del sistema (LocationManager). Con el proveedor de Google,
/// geolocator abre el diálogo «Location Accuracy» y, si el usuario dice que no, falla.
LocationSettings _ajustes() {
  if (defaultTargetPlatform == TargetPlatform.android) {
    return AndroidSettings(forceLocationManager: true, timeLimit: const Duration(seconds: 15));
  }
  return const LocationSettings(timeLimit: Duration(seconds: 15));
}

/// Dice si el punto está en el plantel o a cuántos kilómetros queda.
String describir(LatLng punto, [Unidad sede = Unidad.escom]) {
  final metros = const Distance().distance(sede.centro, punto);
  if (metros <= sede.radio) return 'Estás en ${sede.titulo}.';
  return 'Estás a ${(metros / 1000).toStringAsFixed(1)} km de ${sede.titulo}.';
}
