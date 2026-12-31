// Cotejo XYZ aplicado a la ENCB Santo Tomás. Puntos: revision-100-zonas/ens/hallazgos-xyz.md
export const giro = 0.14;
export const grupos = c => {
  const T = 6.85, m = c.ed('edificio-40'), z = c.ed('edificio-41'), f = c.ed('edificio-15'), i = c.ed('edificio-32');
  const cuatro = p => c.aires([[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3]].map(([u, v]) => c.mas(p, u, v)), T, 2.1, 1.6, 1.1);
  return [
    ['oriente-equipos', 'Grupos de cuatro equipos blancos y una unidad larga en Microbiología y en Botánica y Zoología', [...[[-0.62, 0.3], [0.05, 0.35], [0.55, -0.35]].flatMap(p => cuatro(m.at(...p))), ...[[-0.6, -0.3], [0, 0.3], [0.62, 0.05]].flatMap(p => cuatro(z.at(...p))), ...c.bloque(m.at(0.1, -0.5), T, 11, 1.3, 1, 'blanco'), ...c.bloque(z.at(0.1, -0.5), T, 9, 1.3, 1, 'blanco')]],
    ['oriente-alero', 'Alero acanalado en la fachada sur de Microbiología', [...c.techo(m.at(0, 1, 0, 0.6), 13, 2.6, 'gris', 3), ...c.rango(12, k => c.bloque(m.at(0, 1, (k - 5.5) * 1.08, 0.6), 3.25, 0.12, 2.6, 0.08, 'blanco')).flat()]],
    ['vegetal-tanques', 'Nueve tanques blancos en la esquina nororiente de Protección Vegetal', c.rango(9, k => c.tinaco(f.at(0.42, -0.93, (k % 3) * 1.9 - 1.9, Math.floor(k / 3) * 1.9), 10.25, 'blanco', 0.7)).flat()],
    ['ventilas-32', 'Ventilas claras en el edificio paralelo a la vía', c.rango(6, k => c.domo([-70 + k * 5.1, -40.6 - k * 4], T, 0.6)).flat()],
  ];
};
