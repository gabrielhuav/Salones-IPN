import 'package:flutter_test/flutter_test.dart';

import 'package:salones_ipn/campus.dart';
import 'package:salones_ipn/tema.dart';

void main() {
  test('ESCOM es el plantel móvil y conserva los nombres de sus archivos', () {
    expect(Unidad.values, [Unidad.escom]);
    const sede = Unidad.escom;
    expect(planoDe(sede), 'assets/campus/escom/plano_2d.png');
    expect(planoDe(sede, conMarca: false), 'assets/campus/escom/plano_2d_sin_marca.png');
    expect(modeloDe(sede), 'assets/campus/escom/modelo.glb');
    expect(modeloDe(sede, conMarca: false), 'assets/campus/escom/modelo_sin_marca.glb');
    expect(georreferenciaDe(sede), 'assets/campus/escom/georreferencia.json');
    expect(redDe(sede), 'assets/campus/escom/rutas.json');
  });

  test('inicio de una instalación nueva en ESCOM', () {
    const tema = AjustesTema(oscuro: false);
    expect(tema.sede, Unidad.escom);
    expect(tema.unidad, Unidad.escom);
  });
}
