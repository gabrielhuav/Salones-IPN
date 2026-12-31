// Cotejo XYZ aplicado a la UPIIP. Puntos: revision-100-zonas/upa/hallazgos-xyz.md
// Las funciones de c son las de generador-planteles/cotejo.mjs. Google Maps sólo se miró: lugar y medida van a ojo.
import {aplicarCotejo} from 'cotejo';
import {ANDADORES, EDIFICIOS, PREDIO} from 'trazo';
import {huellas} from 'geometria';

const COLORES = ['blanco', 'oscuro', 'gris', 'rojo', 'blanco', 'azul', 'gris'], FRANJA = ['rojo', 'verdeLona', 'azul', 'naranja', 'verdeLona', 'rojo', 'azul'];
const entre = ([a, b], [d, e], t) => [a + (d - a) * t, b + (e - b) * t];
/** Lugar de cada auto de cajas, [x, z, giro, 0, altura]. Los grupos «…-sencillos» los llevan; el visor los esconde y pone ahí los de carros/. */
export const AUTOS = [];
const grupos = c => {
  const coche = (h, g, x, eje, color) => { AUTOS.push([+x[0].toFixed(2), +x[1].toFixed(2), +(g + (eje === 'v' ? Math.PI / 2 : 0)).toFixed(3), 0, .16]); return h.auto(x, eje, color); };
  const autos = (p, q, n, eje, k = 0) => c.fila(p, q, n).flatMap((x, i) => ((i + k) % 6 === 4 ? [] : coche(c, 0, x, eje, COLORES[(i * 3 + k) % 7])));
  /** Celosía de colores a lo largo del alero norte, de p a q. */
  const celosia = (id, p, q, y) => { const g = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = c.con(g), n = Math.max(4, Math.round(l / 2.6)); return [`celosia-${id}`, 'Celosía de colores en el alero norte', c.rango(n, i => d.bloque(d.mas(entre(p, q, (i + 0.5) / n), 0, -0.75), y, l / n - 0.25, 1.3, 1.6, FRANJA[(i * 3) % 7])).flat(), g]; };
  const de = id => EDIFICIOS.find(e => e.id === id), n4 = c.con(-0.623), sur = c.con(0.236), cancha = c.con(0.38), f7 = c.con(0.4), h = c.con(0);
  const pista = (x, a, b) => [...cancha.borde(x, a, b, 'raya', 0.14, 0.17), ...cancha.piso(x, 0.14, b, 'raya', 0.17), ...[-1, 1].flatMap(s => cancha.borde(cancha.mas(x, s * (a / 2 - 2.9), 0), 5.8, 4.9, 'raya', 0.12, 0.17)), ...[-1, 1].flatMap(s => [...cancha.bloque(cancha.mas(x, s * (a / 2 + 0.7), 0), 0.1, 0.18, 0.18, 3.2, 'poste'), ...cancha.bloque(cancha.mas(x, s * (a / 2 + 0.4), 0), 2.7, 0.12, 1.8, 1.05, 'blanco')])];
  const letra = (q, k) => ({I: [[0, 0, 0.5, 3]], P: [[-0.8, 0, 0.5, 3], [0.1, -1.25, 1.4, 0.5], [0.1, 0, 1.4, 0.5], [0.8, -0.62, 0.5, 1.6]], N: [[-0.8, 0, 0.5, 3], [0.8, 0, 0.5, 3], [-0.35, -0.7, 0.5, 1], [0.05, 0, 0.5, 1], [0.4, 0.7, 0.5, 1]]}[k].flatMap(([a, b, w, l]) => h.bloque([q[0] + a, q[1] + b], 0.1, w, l, 0.35, 'blanco')));
  return [
    ['noreste-autos', 'Estacionamiento de grava al oriente de los edificios diagonales, con unos quince autos', [...c.suelo([[188, -124], [214, -120.6], [228, -114], [229, -92], [222, -90], [214, -105], [196, -112], [187, -114]], 'tierra', 0.16)]],
    ['noreste-sencillos', 'Los autos de ese estacionamiento', [...autos([192, -118.6], [212, -115.6], 9, 'v'), ...autos([225, -112], [225.6, -96], 7, 'u', 2), ...autos([213.6, -103], [215.4, -92], 4, 'u', 1)]],
    ['oriente-autos', 'Estacionamiento informal sobre tierra, junto a la carretera', [...c.suelo([[216, -78], [226, -78], [225, -20], [214, -20]], 'tierra', 0.15)]],
    ['oriente-sencillos', 'Los autos de ese estacionamiento', [...autos([222.6, -76], [221.4, -24], 15, 'u', 3)]],
    ['anular-secciones', 'Dos secciones trapezoidales terracota en la azotea del edificio anular', EDIFICIOS.find(e => e.id === 'edificio-anular').huecos.map(k => k.c).flatMap(([x, z], i) => { const g = Math.atan2(z - 36.4, x - 189.7), u = [Math.cos(g), Math.sin(g)], w = [-u[1], u[0]], P = (a, b) => [x + u[0] * a + w[0] * b, z + u[1] * a + w[1] * b], [f, b0, b1] = [3.4, 3.9, 5.2]; return c.suelo([P(-f, -b0), P(f, -b1), P(f, b1), P(-f, b0)], 'tejaClara', 4.6 + i * 0.001); })],
    ['anular-letras', 'Letras blancas IPN en el pasto interior', [...letra([183.6, 40.6], 'I'), ...letra([186.4, 41.6], 'P'), ...letra([189.8, 42.4], 'N')]],
    ...de('sur-1').tramos.map((t, i) => celosia(`s1-${i + 1}`, t[0], t[1], 5.2)), celosia('s2', ...de('sur-2').tramos[0].slice(0, 2), 5.2),
    celosia('nave-poniente', [-19.7, 87.4], [94, 87.4], 4.6), celosia('nave-oriente', [90.9, 98.6], [159.7, 98.7], 4.6), celosia('abanico-sur', [144.1, 57.7], [182.3, 73.9], 6), celosia('abanico-sur-2', [182.3, 73.9], [216.5, 78.3], 6),
    ['sur-junta', 'Junta gris diagonal entre los dos tramos de S1', [['k', 'gris', -57, 38.2, 7.12, -58, 55.7, 10.16, 9.5, 0.1]]],
    ['n4-equipos', 'Dos equipos blancos al norponiente de N4', [[97.6, -101.4], [109.6, -110.2]].flatMap(p => n4.bloque(n4.mas(p, 0, -1.2), 0.1, 5, 2, 2.4, 'blanco')), -0.623],
    ['futbol-porterias', 'Pasto gastado, dos porterías blancas y caseta blanca en la cancha de futbol', [...f7.porterias([-202.8, -160.2], 44, 5, 'v'), ...f7.suelo([[-204, -172], [-198, -169], [-203, -152], [-210, -155]], 'pastoSeco', 0.14), ...f7.caseta([-187.5, -139], 3.2, 2.6, {techo: 'blanco'})], 0.4],
    ['usos-multiples', 'Líneas y tableros de dos canchas en la plancha de usos múltiples', [...pista([-119.4, -172.2], 26, 14), ...pista([-112, -153.6], 26, 14)], 0.38],
    ['bosque-reticula', 'Estructura reticular entre los árboles', [...c.con(0.13).techo([-117, -14.6], 22, 6.6, 'gris', 1.2).slice(1), ...c.rango(7, i => c.con(0.13).bloque(c.con(0.13).mas([-117, -14.6], -10.8 + i * 3.6), 1.3, 0.25, 6.8, 0.2, 'blanco')).flat(), ...[-3.2, 0, 3.2].flatMap(v => c.con(0.13).bloque(c.con(0.13).mas([-117, -14.6], 0, v), 1.3, 21.8, 0.25, 0.2, 'blanco'))], 0.13],
    ['sur-cajones', 'Estacionamiento sur con cajones marcados y unos veinte autos', [...sur.cajones([40.4, 132.2], 28, {ocupa: 0}), ...sur.cajones([44, 150.6], 24, {ocupa: 0})], 0.236],
    ['sur-sencillos', 'Los autos de esos cajones', [...c.rango(28, i => i).filter(i => i < 6 || i % 5 === 2).flatMap(i => coche(sur, 0.236, sur.mas([40.4, 132.2], (i + 0.5) * 2.6), 'v', COLORES[(i * 3) % 7])), ...c.rango(24, i => i).filter(i => i < 8 || i % 6 === 1).flatMap(i => coche(sur, 0.236, sur.mas([44, 150.6], (i + 0.5) * 2.6), 'v', COLORES[(i * 3 + 1) % 7]))], 0.236],
    ['sur-maleza', 'Maleza sobre la losa del patio con reja', [[172, 119], [180, 125], [188, 118.6], [195, 127], [176, 129]].flatMap((p, i) => c.disco(p, 1.1 + (i % 3) * 0.4, 'seto', 0.1, 0.35))],
    ['bosque-denso', 'Selva más densa al poniente y al centro', c.arboleda([[-214, -66], [-150, -68], [-100, -84], [-56, -72], [-40, -44], [-60, -30], [-110, -40], [-180, -52], [-218, -56]], 7, 3)],
  ];
};
const m = {unidad: {slug: 'upiip'}, predio: [PREDIO], arboles: [], entorno: {}, caminos: ANDADORES.map(a => ({puntos: a.puntos})), edificios: EDIFICIOS.map(e => ({id: e.id, poligonos: huellas(e).map(exterior => ({exterior, interiores: []}))}))};
aplicarCotejo(m, {giro: 0, grupos});
export const COTEJO = {detalleFino: m.cotejo};
/** Copas [x, z, radio] que se suman a las de vegetacion.json. */
export const COPAS = m.entorno.arbolesCotejo ?? [];
