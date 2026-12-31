// Cotejo XYZ aplicado a la ESIA Ticomán. Puntos: revision-100-zonas/eti/hallazgos-xyz.md
export const giro = 0.527;
/** Arcos verdes de jardinera sobre el andador, con la forma de `andador-arcos`. */
const arcos = (c, p, q) => {
  const g = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.floor(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.2) + 1, [u, v] = c.con(g).L(...p), r = [n, 3.2];
  const tramo = (a, b) => ['k', 'seto', u, v + a[0], a[1], u, v + b[0], b[1], 0.3, 0.3, r];
  return [[['c', 'seto', u, v - 1.5, 0, 0.3, 0.3, 2.1, [n, 3.2, 1, 0, 2, 3]], tramo([-1.5, 2], [-0.82, 2.75]), tramo([-0.82, 2.75], [0.83, 2.75]), tramo([0.83, 2.75], [1.5, 2])], g];
};
export const grupos = c => {
  const a = c.ed('aulas'), [a1, g1] = arcos(c, [110.5, 130.5], [134.5, 164]), [a2, g2] = arcos(c, [137.5, 166.5], [151.6, 177.7]);
  return [
    ['arcos-sur', 'Los arcos verdes siguen por el andador hasta el sur', a1, g1],
    ['arcos-sureste', 'Último tramo de arcos, hacia el oriente', a2, g2],
    ['aulas-tragaluz-so', 'Tragaluz del lado suroeste de Aulas', c.tragaluz(a.at(0.2, 0.42), 13.66, 5, 1.1)],
    ['explanada-orilla', 'Andador claro curvo en la orilla nororiente de la explanada', c.senda([[20, -38], [34, -24], [42, -8], [46, 8]], 2.2, 'concretoClaro', 0.17)],
    ['caseta-explanada', 'Caseta crema junto a la explanada', c.caseta([17, -24], 5, 4, {techo: 'crema', h: 2.7})],
  ];
};
