import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:latlong2/latlong.dart';

import 'package:salones_ipn/campus.dart';
import 'package:salones_ipn/ubicacion.dart';

/// Lee la georreferencia canónica que comparten las dos variantes.
void main() {
  final json = File('../campus-escom/georreferencia.json').readAsStringSync();

  test('lee el tamaño y las tres esquinas', () {
    final geo = leerGeorreferencia(json);
    expect(geo.ancho, 1220);
    expect(geo.alto, 1420);
    expect(geo.superiorIzquierda.latitude, 19.5064146426);
    expect(geo.inferiorIzquierda.longitude, -99.1481660085);
  });

  test('sin una esquina avisa cuál falta', () {
    expect(
      () => leerGeorreferencia('{"ancho": 1, "alto": 1}'),
      throwsA(isA<StateError>().having((e) => e.message, 'message', 'Falta superiorIzquierda en georreferencia.json')),
    );
  });

  test('el norte de la maqueta de ESCOM sigue casi el eje -z', () {
    final (x, z) = norteEnModelo(leerGeorreferencia(json));
    expect(z, lessThan(-0.99));
    expect(x.abs(), lessThan(0.03));
  });

  test('el centro del plano cae sobre ESCOM', () {
    final geo = leerGeorreferencia(json);
    final c = geo.inferiorDerecha;
    final centro = LatLng(
      (geo.superiorIzquierda.latitude + c.latitude) / 2,
      (geo.superiorIzquierda.longitude + c.longitude) / 2,
    );
    expect(describir(centro), 'Estás en la ESCOM (IPN).');
  });
}
