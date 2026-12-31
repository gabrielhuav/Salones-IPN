// Cotejo XYZ aplicado a la ESIME Azcapotzalco. Puntos: revision-100-zonas/eaz/hallazgos-xyz.md
import {despejar, inclinarCajones} from '../generador-planteles/cotejo.mjs';
export const giro = 0.133;
export function ajustar(m) { inclinarCajones(m, /^way\/479146994$/, -0.12); despejar(m, [[-139, 60], [-128, 60], [-129, 78], [-141, 78]]); despejar(m, [[-124, 22], [-104, 24], [-105, 32], [-125, 30]]); }
export const grupos = c => {
  const e2 = c.ed('edificio-2'), e3 = c.ed('edificio-3'), e4 = c.ed('edificio-4'), med = c.ed('osm-way-353889874');
  c.arboleda([[-25, -137], [60, -146], [56, -100], [36, -100], [36, -132], [10, -133], [-5, -118], [-25, -112]]); c.arboleda([[48, -50], [57, -50], [47, 50], [40, 50]], 5.5, 2.8); c.arboleda([[-5, 108], [33, 112], [32, 130], [-8, 122]]);
  c.arboleda([[108, -178], [150, -180], [140, -140], [106, -138]]);
  return [
    ['subdireccion-anexos', 'Anexo rojo y techo claro pegados al lado poniente de Subdirección', [...c.bloque([-133.4, 72], 0.1, 5.4, 10, 3, 'muroCrema'), ...c.bloque([-133.4, 72], 3.1, 5.8, 10.4, 0.16, 'rojo'), ...c.techo([-131.4, 63], 5, 4.6, 'blanco', 2.7)]],
    ['nave-central-domo', 'Domo blanco en la punta norte de la nave central', c.domo(e2.at(0.42, -0.94), 7.05, 1.4)],
    ['nave-poniente-tinacos', 'Tinacos en la franja nororiente de la nave poniente', c.tinacos(c.fila(e3.at(0.8, -0.9), e3.at(0.8, -0.62), 7), 7.15, 'tinacoNegro')],
    ['medio-oriente-respiraderos', 'Respiraderos en la azotea del edificio medio del oriente', c.fila(med.at(0, -0.6), med.at(0, 0.6), 5).flatMap(p => c.bloque(p, 6.86, 0.9, 0.9, 0.6, 'equipo'))],
    ['subdireccion-equipos', 'Fila doble de equipos al sur de Subdirección', c.fila(e4.at(-0.4, 0.62), e4.at(0.4, 0.62), 6).flatMap(p => [...c.bloque(p, 10.35, 0.7, 0.9, 0.7, 'equipo'), ...c.bloque(c.mas(p, 0, 1.6), 10.35, 0.7, 0.9, 0.7, 'equipo')])],
    ['acceso-emblema', 'Emblema circular pintado en el acceso norte', [...c.disco([-55.5, -94.5], 2.7, 'rayaAmarilla', 0.19), ...c.disco([-55.5, -94.5], 2.4, 'asfalto', 0.2), ...c.disco([-55.5, -94.5], 1, 'raya', 0.21)]],
    ['plaza-mastil', 'Mástil alto en la plaza del acceso norte', [...c.bloque([-79.6, -127.2], 0.1, 1, 1, 0.5, 'concreto'), ...c.bloque([-79.6, -127.2], 0.6, 0.18, 0.18, 13, 'poste')]],
    ['patio-contenedores', 'Contenedores y tanque en el patio al sur de la nave poniente', [...c.bloque([-121, 26], 0.15, 6, 2.4, 2.5, 'azulClaro'), ...c.bloque([-113.6, 27], 0.15, 6, 2.4, 2.5, 'gris'), ...c.tanque([-108.6, 26.4], [-105.4, 26.8], 0.9)]],
    ['sur-franja', 'Franja clara a lo largo del lindero sur', c.senda([[-30, 114.6], [22, 121.5]], 2.2, 'concretoClaro', 0.17)],
  ];
};
