// Cotejo XYZ aplicado a la ESM. Puntos: revision-100-zonas/eme/hallazgos-xyz.md
import {despejar, tono} from '../generador-planteles/cotejo.mjs';
export const giro = 0.225;
export function ajustar(m) { tono(m, /^(plano\/cancha|cancha.*-piso)$/, '#aeb0ab'); despejar(m, [[42, -87], [57, -83.5], [54.5, -74], [39.6, -77.4]]); }
export const grupos = c => {
  const g = c.con(0.225 + Math.PI / 4), T = 13.76, lab = c.ed('070'), pos = c.ed('071'), gob = c.ed('004');
  return [
    ['acopio', 'Centro de acopio de techo gris azulado junto a Manuel Carpio', c.caseta([48.4, -80.6], 11, 7, {techo: 'azulClaro', h: 3, aguas: 0.7})],
    ['gobierno-tragaluz', 'Tragaluz grande de vidrio en forma de rombo, dentro del cuerpo curvo', [...g.bloque([-46.7, 16.8], 14.3, 10.6, 10.6, 0.5, 'blanco'), ...g.bloque([-46.7, 16.8], 14.8, 9.8, 9.8, 0.16, 'vidrio'), ...g.rango(5, i => g.bloque(g.mas([-46.7, 16.8], (i - 2) * 2), 14.96, 0.16, 9.8, 0.12, 'blanco')).flat(), ...g.rango(5, i => g.bloque(g.mas([-46.7, 16.8], 0, (i - 2) * 2), 14.96, 9.8, 0.16, 0.12, 'blanco')).flat()], 0.225 + Math.PI / 4],
    ['gobierno-nervaduras', 'Sección con nervaduras de norte a sur al oriente del edificio y franja blanca escalonada en la fachada sur', [...c.rango(8, i => c.bloque(gob.at(0.5, 0.62, i * 1.5), T, 0.3, 11, 0.35, 'crema')).flat(), ...[[-0.45, 0], [0.1, 0.9], [0.65, 1.8]].flatMap(([a, d]) => c.bloque(gob.at(a, 1, 0, 0.6 + d * 0.2), 3.4 + d, 13, 1, 0.5, 'blanco'))]],
    ['azoteas-equipos', 'Más casetas y equipos de aire en las azoteas', [...c.rango(7, i => c.aire(lab.at(-0.75 + i * 0.24, -0.62 + (i % 2) * 0.12), T, 2, 1.5, 1.1)).flat(), ...c.rango(4, i => c.aire(pos.at(-0.6 + i * 0.32, -0.5), T, 2, 1.5, 1.1)).flat(), ...c.bloque(lab.at(0.45, -0.45), T, 4.4, 3, 2.2, 'muro'), ...c.bloque(pos.at(-0.55, 0.45), T, 3.6, 2.8, 2.2, 'muro')]],
    ['cubierta-sur', 'Cubierta café rojiza sobre los autos, al oriente de las aulas prefabricadas del sur', c.techo([52.4, 67], 20, 4.8, 'rojo', 2.7)],
  ];
};
