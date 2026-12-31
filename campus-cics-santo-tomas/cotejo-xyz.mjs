// Cotejo XYZ aplicado al CICS Santo Tomás. Puntos: revision-100-zonas/cst/hallazgos-xyz.md
export const giro = 0.12;
export const grupos = c => {
  const b = c.ed('edificio-b');
  return [
    ['azotea-b', 'Tres claraboyas blancas al sur de la azotea gris y dos toldos claros en el patio', [...[-0.55, 0, 0.55].flatMap(a => c.tragaluz(b.at(a, 0.35), 10.25, 3.4, 1, 'domo')), ...c.techo([11, -73.8], 5, 3.4, 'blanco', 2.8), ...c.techo([18, -73], 5, 3.4, 'crema', 2.8)]],
    ['cancha-toldo', 'Cubierta blanca acanalada en el borde norte de la cancha chica', [...c.techo([-34.2, 44.6], 21, 2.8, 'blanco', 3), ...c.rango(12, i => c.bloque(c.mas([-34.2, 44.6], (i - 5.5) * 1.7), 3.25, 0.12, 2.8, 0.07, 'gris')).flat()]],
    ['sur-pergolas', 'Pérgolas claras sobre los autos del sur y sombrillas entre los edificios I y J', [...[[-39, 80.6], [4.8, 83.4]].flatMap(p => c.rango(9, i => c.bloque(c.mas(p, (i - 4) * 1.5), 2.8, 0.16, 5, 0.14, 'crema')).flat().concat(c.rango(3, i => c.bloque(c.mas(p, 0, (i - 1) * 2.2), 2.7, 12.4, 0.16, 0.12, 'crema')).flat(), [[-6, -2.3], [6, -2.3], [-6, 2.3], [6, 2.3]].flatMap(q => c.bloque(c.mas(p, ...q), 0.1, 0.14, 0.14, 2.7, 'poste')))), ...c.sombrillas([[18.4, 58], [17.8, 64], [17, 70]], 1.3, 'blanco')]],
    ['vegetacion', 'Hilera más tupida hacia la avenida y junto a la pista del oriente', c.arboles([...[-39, -27, -12, 2, 13, 27, 36, 63, 74].map((z, i) => [-45 - (z + 44) * 0.11 + 2.6, z, 2.6 + (i % 3) * 0.3]), ...[-10, 0, 8, 22, 34, 44].map(z => [46.8 - (z + 34) * 0.113 - 1.6, z, 1.9])])],
  ];
};
