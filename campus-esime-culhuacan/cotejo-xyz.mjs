// Cotejo XYZ aplicado a la ESIME Culhuacán. Puntos: revision-100-zonas/ecu/hallazgos-xyz.md
import {correrZona, despejar, piezasZona} from '../generador-planteles/cotejo.mjs';
export const giro = 0.09;
const pasar = (t, de, tipo, a) => { const s = t[de][tipo]; delete t[de][tipo]; const d = (t[a] ??= {}); d[tipo] = d[tipo] ? (typeof s === 'string' ? d[tipo] + ';' + s : [...d[tipo], ...s]) : s; };
export function ajustar(m) {
  const d = m.entorno.detallePropio, z = n => piezasZona(m, n);
  d.materiales.agua.color = '#3b4631'; // alberca en verde olivo oscuro
  correrZona(m, 3, 12.5, 0); // jaula del vértice norte
  const k = z(23); delete k.vidrioAzul; delete k.blanco.v; delete k.vidrio; delete k.marco; delete k.celeste; // el quiosco azul pasa a ser quiosco pardo y lona azul
  const b = z(27); pasar(b, 'vidrio', 'p', 'oscuro'); // tragaluces oscuros de la Biblioteca
  for (const n of [38, 40, 42]) delete z(n).moto; // azoteas lisas, sin la fila de tinacos negros
  const g = z(16); delete g.domo; delete g.oscuro; g.concreto.b = g.concreto.b.split(';')[0]; g.blanco.b = g.blanco.b.split(';').slice(0, 4).join(';'); pasar(g, 'lamina', 'b', 'techoPardo');
  pasar(z(35), 'rojo', 'b', 'terracota'); pasar(z(17), 'celeste', 'p', 'gris');
  despejar(m, [[-128, 196], [-117, 196], [-117, 208], [-128, 208]]); despejar(m, [[100, 208], [111, 208], [109, 236], [98, 236]]); despejar(m, [[74, 204], [83, 204], [83, 219], [74, 219]]);
}
export const grupos = c => {
  const gym = c.ed('osm-way-174786400').centro, [pu, pv] = c.L(-122.6, 202.6), [ku, kv] = c.L(-40.8, 53.2), claro = [[-39.5, 7.4], [15, 13.2], [21.6, 13.8], [21, 28.8], [2, 29.8], [-18, 26.2], [-40.4, 24.8]];
  c.arboleda([[47, 14], [57, 18], [78, 52], [97, 92], [87, 92], [85, 66], [53, 62]], 7); c.arboleda([[-55, 107], [16, 113], [14, 131], [-58, 125]], 7); c.arboleda([[-20, 160], [14, 164], [13, 184], [-60, 180], [-60, 166]], 7.5); c.arboleda([[114, 203], [160, 210], [158, 238], [113, 236]], 7); c.arboleda([[-130, -232], [-116, -232], [-70, -192], [-84, -190]], 7);
  return [
    ['biblioteca-respiraderos', 'Respiraderos curvos blancos junto a los tragaluces oscuros de la Biblioteca', [...c.domos([[1.6, 50.4], [0.6, 60.4], [10.6, 57.4]], 7.55, 1), ...c.ductos([[[2.4, 52.4], [3.4, 60.8]], [[9.6, 60.6], [15.4, 61.2]]], 7.5, 1, 0.9)]],
    ['lona-azul', 'Lona azul rectangular al poniente de la Biblioteca', c.techo([-50.6, 49.6], 5, 7.6, 'azul', 2.7)],
    ['quiosco-pardo', 'Quiosco de techo pardo junto a la lona azul', [...[[-2, -2], [2, -2], [-2, 2], [2, 2]].flatMap(([a, b]) => c.bloque(c.mas([-40.8, 53.2], a, b), 0.12, 0.2, 0.2, 2.5, 'poste')), ['t', 'pardo', ku, kv, 2.6, 3.8, 0.2, 1.4, 8]]],
    ['andador-edificio-2', 'El andador techado de terracota llega hasta el Edificio 2', c.techo([-67.6, 143.7], 10.4, 4.2, 'tejaClara', 3.3)],
    ['gimnasio-domos', 'Retícula de domos del gimnasio, de ocho por ocho', c.rango(64, i => c.mas(gym, ((i % 8) - 3.5) * 3.45, (Math.floor(i / 8) - 3.5) * 3.3)).flatMap(p => c.domo(p, 9.9, 0.72))],
    ['modulos-sureste', 'Módulos blancos al sur del edificio de Gobierno', [...c.bloque([105.4, 222.4], 0.1, 6.4, 21.4, 2.8, 'muro'), ...c.bloque([105.4, 222.4], 2.9, 6.8, 22, 0.2, 'blanco'), ...c.rango(10, i => c.bloque(c.mas([105.4, 222.4], 0, (i - 4.5) * 2.1), 3.1, 6.8, 0.16, 0.06, 'gris')).flat(), ...c.bloque([78.6, 211.6], 0.1, 6, 11.4, 2.8, 'muro'), ...c.bloque([78.6, 211.6], 2.9, 6.4, 12, 0.2, 'blanco')]],
    ['antena-parabolica', 'Antena parabólica blanca grande junto al CELEX', [['t', 'poste', pu, pv, 3.6, 0.3, 0.3, 0.9, 10], ['t', 'blanco', pu, pv, 4.3, 0.8, 4.4, 1.3, 28], ['t', 'poste', pu, pv, 5.6, 0.12, 0.12, 1.6, 8]]],
    ['campo-seco', 'Cancha de pasto seco con líneas blancas', [...c.suelo(claro, 'pastoSeco', 0.13), ...c.linea([[-37, 9.6], [18.8, 15.4], [18.2, 26.6], [-37.8, 23], [-37, 9.6]], 'raya', 0.14, 0.15), ...[-0.5, 0, 0.5].flatMap(t => c.linea([[-9 + t * 28, 12.5 + t * 2.9], [-9.8 + t * 28, 24.8 + t * 1.8]], 'raya', 0.12, 0.15))]],
    ['bases-cafetales', 'Tres bases cuadradas de concreto junto a Cafetales', [[0.4, -96.4], [-0.3, -81.6], [9.6, -70.8]].flatMap(p => c.bloque(p, 0.1, 3.2, 3.2, 0.25, 'concretoClaro'))],
    ['plancha-cruz', 'Plancha en cruz de concreto claro', [...c.piso([25.2, -7], 4.4, 1.2, 'concretoClaro', 0.17), ...c.piso([25.2, -7], 1.2, 4.4, 'concretoClaro', 0.182)]],
  ];
};
