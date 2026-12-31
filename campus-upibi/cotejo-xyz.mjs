// Cotejo XYZ aplicado a la UPIBI. Puntos: revision-100-zonas/upb/hallazgos-xyz.md
export const giro = 0.674;
export function ajustar(m) {
  const p = m.entorno.piezas, l = p.find(q => q.nombre === 'Lineas_cancha_detalle'), f = p.find(q => q.nombre === 'cancha_futbol');
  l.caras = l.caras.filter(c => c[0][2] > 60); // el campo norte no tiene líneas pintadas; las canchas del sureste sí
  f.color = '#9aa56c'; f.nota += ' Cotejo XYZ: pastizal desgastado, sin líneas.';
}
export const grupos = c => {
  const p = c.ed('osm-way-424229299').centro, mancha = (x, z, r, n = 11) => c.rango(n, i => { const t = i * 2 * Math.PI / n, k = r * (0.72 + 0.28 * Math.abs(Math.sin(i * 2.3 + x))); return [x + Math.cos(t) * k, z + Math.sin(t) * k * 0.7]; });
  c.arboleda([[154, 80], [172, 86], [128, 172], [112, 196], [108, 188], [130, 134]], 6.5, 3); c.arboleda([[0, 247], [58, 245], [46, 288], [30, 286]], 7, 3); c.arboleda([[100, -262], [150, -238], [176, -210], [160, -200], [150, -222], [96, -252]], 8, 2.6);
  return [
    ['pesados-cumbrera', 'Cumbrera elevada con tragaluz a lo largo de Laboratorios pesados', [...c.bloque(c.mas(p, -1.5, 0), 9.6, 3.4, 52, 1.3, 'rojo'), ...c.bloque(c.mas(p, -1.5, 0), 10.9, 2.2, 50, 0.12, 'vidrio')]],
    ['camellon-norte', 'Camellón verde entre el estacionamiento y la plancha de concreto', c.senda([[0.5, -183], [18, -169]], 2, 'pasto', 0.2)],
    ['campo-tierra', 'Manchas de tierra en el campo norte', [[136, 24, 11], [103, -18, 6], [96, 14, 7], [158, 30, 6], [112, -36, 5]].flatMap(([x, z, r]) => c.suelo(mancha(x, z, r), 'pastoSeco', 0.125)).concat(c.suelo(mancha(136, 24, 6), 'tierra', 0.14), c.suelo(mancha(103, -18, 3), 'tierra', 0.14))],
    ['patio-bancas', 'Seis bancas cuadradas en el patio de las canchas', [[127, 98], [131.5, 98], [136, 98], [127, 102.4], [131.5, 102.4], [136, 102.4]].flatMap(q => c.bloque(q, 0.18, 1.7, 1.7, 0.45, 'concreto'))],
    ['techito-pista', 'Techito blanco junto a la pista', c.techo([75.4, 114], 2.8, 2.8, 'blanco', 2.4)],
  ];
};
