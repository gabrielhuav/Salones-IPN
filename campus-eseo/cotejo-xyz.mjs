// Cotejo XYZ aplicado a la ESEO. Puntos: revision-100-zonas/eeo/hallazgos-xyz.md
import {quitarGrupos, tono} from '../generador-planteles/cotejo.mjs';
export const giro = 0.15;
export function ajustar(m) { quitarGrupos(m, /^aulas-tejado$/); tono(m, /^(plano\/035|futbol-piso)$/, '#8b949c'); tono(m, /^(plano\/037|voleibol-piso)$/, '#7e90ac'); }
export const grupos = c => {
  const hex = ([x, z], r) => { const [u, v] = c.L(x, z); return [['t', 'crema', u, v, 13.78, r + 0.35, r + 0.35, 0.18, 6], ['t', 'tejaClara', u, v, 13.96, r, 0.5, 1.5, 6]]; };
  return [
    ['tejados-hexagonales', 'Tres techos hexagonales naranjas en cruz sobre una terraza clara, entre los dos cuerpos', [...c.bloque([17, -1.2], 13.66, 13.8, 15.4, 0.12, 'crema'), ...hex([13.6, -5.4], 3.8), ...hex([20.8, -4.4], 3.8), ...hex([16.2, 2.6], 4.2), ...c.bloque([16.9, -2], 13.78, 4, 6, 0.7, 'tejaClara')]],
    ['anexo-techos', 'Techos chicos, uno claro y uno rojizo, junto a la Puerta 6', [...c.bloque([7.6, -45], 3.62, 5.2, 5, 0.14, 'crema'), ...c.bloque([7, -39.4], 3.62, 3.4, 3.6, 0.14, 'rojo')]],
    ['pergola-acceso', 'Pérgola de retícula en el acceso, entre el ala roja y el bloque central', [...c.techo([-6, 33.4], 0.2, 0.2, 'poste', 3), ...c.rango(7, i => c.bloque(c.mas([-6, 33.4], (i - 3) * 1.6), 3.1, 0.14, 8, 0.22, 'oscuro')).flat(), ...c.rango(6, i => c.bloque(c.mas([-6, 33.4], 0, (i - 2.5) * 1.6), 3.1, 9.8, 0.14, 0.2, 'oscuro')).flat(), ...[[-4.7, -3.8], [4.7, -3.8], [-4.7, 3.8], [4.7, 3.8]].flatMap(p => c.bloque(c.mas([-6, 33.4], ...p), 0.1, 0.2, 0.2, 3, 'poste'))]],
    ['autos-segunda-fila', 'Segunda fila de autos en el estacionamiento del frente', c.autosEn(c.fila([-5, 49.2], [11.4, 51.7], 6))],
    ['techo-oxidado', 'Techo chico oxidado al sur del auditorio', c.techo([27.4, 45.6], 6.6, 7.6, 'rojo', 2.9)],
    ['cancha-orilla', 'Orilla naranja en la cancha del centro', c.borde([40.6, -10.8], 17, 11.4, 'naranja', 0.8, 0.2)],
  ];
};
