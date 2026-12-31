// Cotejo XYZ aplicado a la ESFM. Puntos: revision-100-zonas/efm/hallazgos-xyz.md
import {inclinarCajones, quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.18;
const PATIO = [[70.6, -34], [84, -34.4], [153.4, -20.6], [155.4, -9], [147.6, 6.4], [90, -4], [74, -9]];
export function ajustar(m) {
  inclinarCajones(m, /^croquis\/estacionamiento-9-/, -0.5);
  m.entorno.cajones = m.entorno.cajones.filter(q => q.osm !== 'croquis/estacionamiento-norte'); // el nororiente es un patio de tierra con árboles, sin cajones pintados
  quitarAutos(m, PATIO);
}
export const grupos = c => [
  ['patio-nororiente', 'Patio de terracería con árboles al nororiente, cobertizo chico y fila de autos', [...c.suelo(PATIO, 'tierra', 0.2), ...c.techo([82, -30], 5, 3.4, 'gris', 2.5), ...c.autosEn(c.fila([147, -17], [144.6, -2], 6), 'u')]],
  ['arboles-poniente', 'Copas más densas en las islas del estacionamiento poniente', c.arboles([[-150, -39.4], [-143.6, -38.4], [-137.4, -37.2], [-131, -36], [-125, -34.6], [-152.6, -23.4], [-141, -21.6], [-128.4, -19.4], [-150, -9.6], [-139, -7.4]].map(p => [...p, 2.9]))],
];
