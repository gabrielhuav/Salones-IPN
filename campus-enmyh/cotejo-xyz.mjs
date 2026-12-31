// Cotejo XYZ aplicado a la ENMyH. Puntos: revision-100-zonas/emh/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.62;
export function ajustar(m) { quitarAutos(m, [[-47, 136], [-34, 128], [-18, 142], [-33, 163]]); }
export const grupos = c => {
  const k = c.ed('cafeteria'), [eu, ev] = c.L(-34.4, 142.6);
  const camioneta = (p, l = 4.9) => [...c.bloque(p, 0.45, 1.95, l, 1.6, 'blanco'), ...c.bloque(p, 1.2, 1.99, l * 0.8, 0.55, 'vidrio'), ...c.bloque(p, 0.12, 1.7, l * 0.86, 0.34, 'oscuro')];
  return [
    ['patio-sombrillas', 'Sombrillas terracota alrededor del patio pavimentado', c.sombrillas([[34.5, -1.2], [38.7, -0.5], [53.6, 11.2], [58.9, 15.2], [67.4, 30.6], [64.1, 34.8], [60.6, 40.6], [56.6, 45.9]], 1.3, 'tejaClara')],
    ['cafeteria-techos', 'Techos separados, claro y beige, en la cafetería', [...c.bloque(k.at(-0.55, 0), 3.44, k.L * 0.4, k.W * 0.92, 0.1, 'blanco'), ...c.bloque(k.at(0.24, 0.02), 3.44, k.L * 0.32, k.W * 0.92, 0.1, 'beige'), ...c.bloque(k.at(0.74, 0), 3.44, k.L * 0.2, k.W * 0.92, 0.1, 'crema')]],
    ['cafeteria-anexo', 'Construcción baja y clara al norte de la cafetería', c.caseta([64.6, 4.2], 6, 5, {techo: 'blanco', h: 2.7})],
    ['clinica-camionetas', 'Cuatro camionetas blancas en fila en la bahía de la clínica', [...camioneta([-31.8, 138.4]), ...camioneta([-29.1, 140.8]), ...camioneta([-26.4, 143.2]), ...camioneta([-23.4, 146.6], 7)]],
    ['clinica-emblema', 'Emblema circular pintado en el piso de la bahía', [['t', 'rayaAmarilla', eu, ev, 0.2, 2.2, 2.2, 0.015, 28], ['t', 'concreto', eu, ev, 0.216, 1.9, 1.9, 0.015, 28], ['t', 'raya', eu, ev, 0.232, 0.8, 0.8, 0.015, 20]]],
    ['clinica-techo', 'Techo claro grande junto a la clínica', c.techo([-37.4, 153.4], 9, 7.6, 'crema', 2.9)],
  ];
};
