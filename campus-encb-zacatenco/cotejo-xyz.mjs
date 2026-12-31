// Cotejo XYZ aplicado a la ENCB Zacatenco. Puntos: revision-100-zonas/enz/hallazgos-xyz.md
import {despejar, quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.433;
const NAVE = [[-75.5, -78], [-67, -74], [-83, -43], [-91.5, -47]];
export function ajustar(m) {
  despejar(m, NAVE);
  const z = m.entorno.detallesZonas; // cuatro anexos de una imagen anterior: hoy son los cinco domos blancos, más al oriente
  z.anexosObservados = z.anexosObservados.filter(({poligono: [[x, y]]}) => !(x > 24 && x < 40 && y > -88 && y < -70));
  quitarAutos(m, [[42, 118], [52, 122.6], [49, 129], [39, 124]]);
}
export const grupos = c => {
  const b = c.ed('edificio-33'), T = 6.85;
  return [
    ['cancha-tierra', 'La cancha del norponiente se ve de tierra y pasto entre las dos gradas, con un sendero', [...c.suelo([[-16.6, -170.1], [-31.3, -141.9], [-12.2, -133.2], [1.1, -161.8]], 'pastoSeco', 0.2), ...c.senda([[-7, -166], [-15, -152], [-21, -138]], 2.2, 'tierra', 0.22)]],
    ['bioquimica-azotea', 'Azotea de Ingeniería Bioquímica con más equipos y casetas', [...c.rango(4, j => c.rango(8, i => c.aire(b.at((i - 3.5) / 4.3, (j - 1.5) / 2.1), T, 1.7, 1.3, 1)).flat()).flat(), ...[[-0.35, -0.75], [0.62, -0.72]].flatMap(([p, q]) => c.bloque(b.at(p, q), T, 4.2, 3.2, 2.3, 'blanco'))]],
    ['bioquimica-tanques', 'Dos tanques blancos acostados en la esquina surponiente', [0, 3].flatMap(d => c.tanque(b.at(-1, 1, 3 + d, 2), b.at(-1, 1, 3 + d, 7), 1.1))],
    ['bioquimica-sur', 'Aleros claros, cinco domos blancos al sur y caseta al nororiente', [...[0.25, 0.62].flatMap(a => c.techo(b.at(a, 1, 0, 1.4), 5, 2.4, 'blanco', 2.8)), ...[[58, -84], [53, -85], [47.6, -87.4], [53.6, -80], [50.6, -81.6]].flatMap(p => [...c.disco(p, 1.7, 'blanco', 0.1, 1.9), ...c.domo(p, 2, 1.7, 'blanco')]), ...c.caseta(b.at(1, -1, 2, 6), 2.6, 2.6)]],
    ['cobertizo-oriente', 'Cobertizo azulado al norte de la calle interior', c.techo([106, -116], 5, 4, 'azulClaro', 2.6)],
    ['nave-blanca', 'Nave blanca larga a dos aguas junto al límite poniente', c.caseta([-79.3, -60.5], 7.6, 30, {h: 3.2, aguas: 1.1})],
    ['explanada-monumento', 'Base cuadrada con monumento al centro de la explanada', [...c.borde([-48.6, 91], 5.6, 5.6, 'concretoClaro', 0.6, 0.18), ...c.bloque([-48.6, 91], 0.1, 2.2, 2.2, 0.9, 'muro'), ...c.bloque([-48.6, 91], 1, 0.8, 0.8, 2.6, 'oscuro')]],
    ['explanada-cancha', 'Dos canchas marcadas en blanco en la parte norte de la explanada', [...[-4.2, 4.2].flatMap(d => { const p = c.mas([-39.4, 41.4], d); return [...c.borde(p, 7.6, 13.4, 'raya', 0.14, 0.2), ...c.bloque(p, 0.2, 7.6, 0.14, 0.012, 'raya')]; })]],
    ['anillo-tierra', 'Anillo circular de tierra en el pasto', [...c.disco([-77, 40], 4.4, 'tierra', 0.17), ...c.disco([-77, 40], 3, 'pasto', 0.19), ...c.disco([-77, 40], 1, 'tierra', 0.21)]],
    ['cerca-pasto', 'Cerca de postes del recinto de pasto', c.cerca([[-41, 24], [-35, -2], [-56, -10]])],
    ['palapas-explanada', 'Cuatro palapas cafés en arreglo de dos por dos', [[-21, 107.6], [-13.6, 109.6], [-24, 115], [-15.6, 114.6]].flatMap(p => c.palapa(p, 1.9))],
    ['glorieta', 'Glorieta con cuatro quioscos, caseta clara y dos quioscos rojizos', [...c.disco([-134, 101], 4.6, 'concretoClaro', 0.16), ...c.disco([-134, 101], 1.6, 'pasto', 0.18), ...[[-137, 98.6], [-131, 98.8], [-137, 103.6], [-131.2, 103.6]].flatMap(p => c.palapa(p, 1.3)), ...c.caseta([-129, 111], 3.4, 2.8), ...c.sombrillas([[-112, 123], [-94, 127.4]], 2, 'rojo')]],
    ['camellon', 'Losa gris al norte del camellón del estacionamiento', c.piso([45.6, 123.4], 9, 5, 'concreto', 0.18)],
  ];
};
