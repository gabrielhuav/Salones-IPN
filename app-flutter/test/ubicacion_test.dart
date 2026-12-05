import 'package:flutter_test/flutter_test.dart';
import 'package:latlong2/latlong.dart';

import 'package:salones_ipn/tema.dart';
import 'package:salones_ipn/ubicacion.dart';

/// Pruebas de la parte que no depende del teléfono: describir dónde estás.
void main() {
  test('en el centro de ESCOM dice que estás en el plantel', () {
    expect(describir(Unidad.escom.centro), 'Estás en la ESCOM (IPN).');
  });

  test('lejos de ESCOM dice a cuántos kilómetros queda', () {
    const zocalo = LatLng(19.4326, -99.1332);
    expect(describir(zocalo), startsWith('Estás a '));
    expect(describir(zocalo), endsWith(' km de la ESCOM (IPN).'));
  });
}
