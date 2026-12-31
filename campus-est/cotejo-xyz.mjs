// Cotejo XYZ aplicado a la EST. Puntos: revision-100-zonas/etu/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.54;
export function ajustar(m) { quitarAutos(m, [[12, 67], [25, 67], [25, 80], [12, 80]]); }
export const grupos = c => {
  const b = c.ed('edificio-b'), arco = p => [...c.techo(p, 7, 1.6, 'blanco', 2.2)];
  const [ku, kv] = c.L(18.4, 73.5);
  return [
    ['gobierno-equipos', 'Cuatro equipos blancos en fila junto al patio del edificio cuadrado', c.fila([-15.8, 39.5], [-18.8, 44.6], 4).flatMap(p => c.bloque(p, 6.92, 1.5, 1.1, 1, 'equipo'))],
    ['edificio-b-equipos', 'Equipos en la azotea del Edificio B', c.aires([b.at(-0.35, 0.1), b.at(-0.25, 0.1), b.at(0.62, -0.1)], 13.7, 1.8, 1.4, 1)],
    ['bancas-campo', 'Dos bancas techadas blancas en las orillas del campo de pasto', [...arco([90, -121]), ...arco([62, -35])]],
    ['quiosco', 'Quiosco de techo piramidal entre los árboles', [...[[-3, -3], [3, -3], [-3, 3], [3, 3]].flatMap(([p, q]) => c.bloque(c.mas([18.4, 73.5], p, q), 0.1, 0.25, 0.25, 2.6, 'poste')), ['t', 'gris', ku, kv, 2.7, 5, 0.3, 1.7, 8]]],
    ['patio-norte', 'Remolque claro y cobertizo rojizo en el patio al norte de las canchas', [...c.bloque([37, -172], 0.55, 7, 2.4, 2.4, 'crema'), ...c.bloque([37, -172], 0.1, 5.2, 1.6, 0.5, 'oscuro'), ...c.techo([57, -160], 4, 3, 'rojo', 2.5)]],
  ];
};
