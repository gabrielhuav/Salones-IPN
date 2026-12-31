// Cotejo XYZ aplicado a la ENBA. Puntos: revision-100-zonas/eba/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.516;
export function ajustar(m) { quitarAutos(m, [[-26, 73], [-17, 59], [-9, 64], [-20, 86], [-26, 84]]); quitarAutos(m, [[-52, 61], [-46, 58], [-42, 66], [-48, 69]]); }
export const grupos = c => {
  const [u, v] = c.L(-23.4, 81.6), g = c.ed('gobierno');
  return [
    ['nave-crema', 'Nave larga de techo crema en el estacionamiento sureste', [...c.bloque([-18.6, 69.4], 0.1, 5.6, 11.4, 3, 'muroCrema'), ...c.bloque([-18.6, 69.4], 3.1, 6.4, 12.2, 0.2, 'crema'), ...c.bloque([-18.6, 69.4], 3.3, 0.3, 12.2, 0.08, 'gris'), ...c.bloque(c.mas([-18.6, 69.4], -2.82, 0), 0.1, 0.06, 3, 2.5, 'gris')]],
    ['caseta-piramidal', 'Caseta de techo piramidal terracota junto al callejón', [...c.bloque([-23.4, 81.6], 0.1, 2.6, 2.6, 2.5, 'muroCrema'), ['t', 'tejaClara', u, v, 2.6, 2.5, 0.15, 1.3, 8]]],
    ['cruz-poniente', 'Cruz blanca pintada en el estacionamiento poniente', [...c.con(giro + 0.6).piso([-47.2, 64], 4, 0.7, 'raya', 0.2)], giro + 0.6],
    ['cruz-poniente-2', 'Segundo trazo de la cruz', [...c.con(giro + 0.6).piso([-47.2, 64], 0.7, 4, 'raya', 0.215)], giro + 0.6],
    ['gobierno-equipos', 'Dos equipos blancos al centro del edificio de Gobierno', c.aires([g.at(0.28, -0.1), g.at(0.28, 0.25)], 6.92, 1.6, 1.3, 0.9)],
  ];
};
