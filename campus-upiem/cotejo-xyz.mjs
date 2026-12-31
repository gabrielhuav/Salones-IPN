// Cotejo XYZ aplicado a la UPIEM. Puntos: revision-100-zonas/upm/hallazgos-xyz.md
import {quitarAutos, quitarGrupos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.434;
export function ajustar(m) { quitarGrupos(m, /^edificio-63-paneles$/); quitarAutos(m, [[-22, 24], [16, 41], [10, 53], [-28, 36]]); }
export const grupos = c => {
  const s = c.ed('edificio-60');
  return [
    ['paneles-63', 'Paneles solares que ocupan casi todo el ancho en el extremo poniente del Edificio 63', c.paneles(c.ed('edificio-63').at(-1, 0, 5.6, -2.55), 3.62, 6.6, 4, 1.7, 1.35)],
    ['remates-rojizos', 'Franja rojiza en el extremo poniente de las naves de aulas', ['edificio-61', 'edificio-62', 'edificio-63', 'edificio-64', 'edificio-65', 'edificio-66'].flatMap(id => { const e = c.ed(id); return c.bloque(e.at(-1, 0, 0.7), 3.3, 1.5, e.W - 0.3, 0.55, 'rojo'); })],
    ['cajon-azul', 'Cajón azul de accesibilidad al norte del estacionamiento poniente', [...c.piso([-21.6, -20], 4.4, 2.8, 'cajonAzul', 0.16), ...c.borde([-21.6, -20], 4.4, 2.8, 'raya', 0.12, 0.18)]],
    ['cajones-sur', 'Fila seguida de cajones blancos frente a la fachada sur', c.cajones(s.at(-1, 1, 5, 5.2), 11, {paso: 2.55, largo: 5, ocupa: 0.6})],
    ['terraza-oriente', 'Dos cubiertas blancas enmarcadas por techos rojizos junto a la cafetería', [...c.techo([34.6, -15.6], 6.4, 3.6, 'blanco', 2.9), ...c.techo([31.6, -9.4], 5.4, 3.2, 'blanco', 2.9), ...c.techo([33.2, -12.5], 7, 1.6, 'rojo', 2.7), ...c.techo([37.6, -13.2], 1.4, 6, 'rojo', 2.75)]],
    ['azotea-67', 'Equipo blanco grande sobre la azotea del bloque oriente', c.bloque(c.ed('edificio-67').at(0.35, 0.1), 3.6, 5.6, 3.2, 1, 'blanco')],
  ];
};
