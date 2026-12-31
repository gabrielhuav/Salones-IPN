// Cotejo XYZ aplicado a la ESIT. Puntos: revision-100-zonas/eit/hallazgos-xyz.md
export const giro = 0.2;
export const grupos = c => [
  ['patio-norte', 'Patio de maniobras del lado norte con tres camionetas blancas', [...c.piso([11, -50], 17, 6.4, 'concreto', 0.13), ...(c.autos.push(...[7.4, 10.4, 13.4].map((x, i) => [x, -50.6 + i * 0.6, 1.77, 0])), [])]],
  ['azotea-gris', 'Losa gris con equipos al sur de la franja plana, junto al edificio principal', [...c.bloque([10.1, 17.2], 4.32, 8, 12, 0.08, 'gris'), ...c.aires([[9, 15], [12, 20]], 4.42, 1.5, 1.2)]],
  ['bloque-poniente', 'Bloque claro angosto entre las naves y las aulas externas', c.caseta([-35.4, 26.4], 2.2, 7, {h: 2.5})],
  ['receso-nororiente', 'Patio angosto de concreto y malla donde la nave oriente empieza más al sur que las naves rojas', [...c.piso([30.8, -33.2], 11, 4.2, 'concreto', 0.13), ...c.linea([[25.9, -36.3], [36.6, -34.1], [35.8, -30]], 'poste', 0.08, 1.9), ...c.fila([25.9, -36.3], [36.6, -34.1], 5).flatMap(p => c.bloque(p, 0.1, 0.08, 0.08, 1.9, 'poste'))]],
];
