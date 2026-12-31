// Cotejo XYZ aplicado al CICS Milpa Alta. Puntos: revision-100-zonas/cma/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';
export const giro = 0;
const caja = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
/** Aquí los árboles son piezas de la arquitectura: copa y tronco se quitan juntos. */
const despejar = (m, poligono) => { for (const g of m.arquitectura.grupos) for (const p of g.piezas) if (/^(Follaje|Tronco)/.test(p.n)) p.d = p.d.filter(k => !puntoEnAnillo([k[0], k[1]], poligono)); };
export function ajustar(m) {
  const lotes = /estacionamiento-(docentes|alumnos|metrologia)$/;
  m.entorno.cajones = m.entorno.cajones.filter(k => !lotes.test(k.osm)); // sus cajones se vuelven a dibujar como se ven
  for (const s of m.superficies) if (lotes.test(s.osm)) quitarAutos(m, s.poligonos[0].exterior);
  for (const q of [caja(-172, -152, -162, -42), caja(-162, -82, -153, -40), caja(-80, 50, -69, 69), caja(-50, 48, 22, 97), caja(62, -118, 94, -62), caja(-124, -32, -56, -22), caja(94, -178, 124, -122)]) despejar(m, q);
  for (const g of m.arquitectura.grupos) g.piezas = g.piezas.filter(p => p.d.length);
}
export const grupos = c => {
  const q = c.ed('quirofanos'), o = c.ed('construccion-oriente'), w = c.ed('sanitarios'), y = 3.42;
  const dosAguas = (e, mat, alto) => { const u = e.centro[0], v = e.centro[1]; return [['p', mat, [[v - e.W / 2 - 0.2, y], [v, y + alto], [v + e.W / 2 + 0.2, y]], u - e.L / 2 - 0.2, u + e.L / 2 + 0.2]]; };
  const limas = (e, f) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => c.linea([e.at(a * 0.97, b * 0.97), e.at(0, b * f)], 'crema', 0.22, y + 0.06));
  const anillo = (p, r, n = 24) => c.senda(c.rango(n + 1, i => [p[0] + Math.cos(i * 2 * Math.PI / n) * r, p[1] + Math.sin(i * 2 * Math.PI / n) * r]), 0.9, 'concretoClaro', 0.17);
  const inclinado = (p, g) => { c.autos.push([...p, g, (Math.abs(Math.round(p[0] * 7 + p[1] * 3)) * 3 + 1) % 10]); return []; };
  return [
    ['quirofanos-techo', 'Tragaluz largo y limatesas en el techo de Quirófanos', [...c.tragaluz(q.at(0, -0.12), y + 0.05, 1.5, 18, 'oscuro'), ...c.linea([q.at(-0.97, -0.97), q.at(0, -0.7), q.at(0.97, -0.97)], 'crema', 0.22, y + 0.06), ...c.linea([q.at(-0.97, 0.5), q.at(0, 0.28), q.at(0.97, 0.5)], 'crema', 0.22, y + 0.06)]],
    ['quirofanos-anexo', 'Anexo de techo rojo en la punta sur de Quirófanos', [...c.bloque(q.at(0, 0.75), y, 17.6, 9.4, 0.2, 'rojo'), ...[-0.55, 0.2].flatMap(a => c.bloque(q.at(a, 0.62), y + 0.2, 1.6, 2.6, 0.06, 'beige'))]],
    ['modulos-techo', 'Sanitarios a dos aguas y limatesas en la construcción de al lado', [...dosAguas(w, 'tejaClara', 0.9), ...limas(o, 0.35)]],
    ['biblioteca-andador', 'Andador recto al norte de la Biblioteca y caseta junto a él', [...c.piso([120.5, -36], 3.4, 19, 'concreto', 0.15), ...c.caseta([113.5, -42], 2.8, 2.8, {techo: 'tejaClara', h: 2.3})]],
    ['laboratorios-equipos', 'Cinco equipos blancos junto al muro oriente de Laboratorios', c.fila([61.2, -112.5], [61.2, -101], 5).flatMap(p => c.bloque(p, 0.1, 1.7, 1.2, 1.5, 'blanco'))],
    ['canchas-techo', 'Techo blanco entre las canchas', c.techo([76.9, -139.5], 3.8, 7, 'blanco', 4.1)],
    ['techos-menores', 'Techos chicos en jardines: dos junto a Quirófanos y tres en los prados del poniente', [...c.techo([53, 18], 3.8, 9, 'gris', 2.5), ...c.caseta([64, 14.5], 5.6, 4, {techo: 'tejaClara', h: 2.4}), ...[[-97, -29], [-60, -29], [-135, 11]].flatMap(p => c.techo(p, 4, 2.6, 'tejaClara', 2.3))]],
    ['metrologia-circulo', 'Círculo blanco y losa rectangular al norte de Metrología', [...anillo([-8.6, 90], 6.5), ...c.con(0.12).piso([-74, 59.5], 6.5, 12, 'concretoClaro', 0.15)]],
    ['etnobotanico-senderos', 'Senderos curvos y anillo alrededor de la palapa', [...c.senda([[-25.5, -3], [-25.8, 6], [-25, 13], [-26.6, 19], [-29.4, 23.6]], 1.4, 'tierraRoja', 0.15), ...c.senda(c.rango(25, i => [-31 + Math.cos(i * Math.PI / 12) * 4.5, 28 + Math.sin(i * Math.PI / 12) * 4.5]), 1, 'tierraRoja', 0.16), ...c.senda([[-33, 32], [-34, 37.6]], 1.4, 'tierraRoja', 0.15)]],
    ['carretera-bahias', 'Bahías a los dos lados de la carretera, con autos al poniente y autobuses al oriente', [...c.suelo([[-165.8, -150], [-163.2, -150], [-166.6, -44], [-169.2, -44]], 'asfalto', 0.13), ...c.suelo([[-160.4, -80], [-156.6, -80], [-157.6, -42], [-161.6, -42]], 'asfalto', 0.13), ...c.autobus([-159, -69], 'v'), ...c.autobus([-159.4, -52], 'v'), ...c.rango(14, i => i).flatMap(i => (i % 5 === 3 ? [] : inclinado([+(-164.6 - (i * 7.4) * 0.0318).toFixed(2), -146 + i * 7.4], 1.602)))]],
    ['carretera-cruce', 'Paso peatonal al sur y parada de autobús', [...c.rango(7, i => c.piso([-166.3, 27.5 + i], 4.6, 0.5, 'raya', 0.17)).flat(), ...c.techo([-160.5, 30], 2.2, 5, 'gris', 2.4)]],
    ['docentes-cajones', 'Cajones de Docentes: seis blancos, nueve con franja amarilla y tres azules, casi vacíos', [...c.cajones([-147, -131.4], 5, {ocupa: 0.5}), ...c.cajones([-134, -131.4], 5, {mat: 'rayaAmarilla', ocupa: 0}), ...c.rango(5, i => c.linea([[-133.6 + i * 2.6, -129.2], [-131.8 + i * 2.6, -133.6]], 'rayaAmarilla', 0.16)).flat(), ...c.cajones([-121, -131.4], 3, {ocupa: 0.4}), ...c.cajones([-124, -120.6], 3, {azules: 3})]],
    ['docentes-arboles', 'Árboles en la bahía de Docentes', c.arboles([[-145.5, -119, 3], [-139.5, -118.5, 3.2], [-133.5, -119.5, 2.8], [-129, -118, 2.4]])],
    ['alumnos-cajones', 'Alumnos: tres filas de cajones de norte a sur con camellón arbolado', [...c.cajones([22.4, -168.5], 9, {eje: 'v', ocupa: 0.9}), ...c.cajones([30.6, -168.5], 12, {eje: 'v', ocupa: 0.8}), ...c.cajones([43.6, -168.5], 12, {eje: 'v', ocupa: 0.8}), ...c.piso([36.6, -152], 4.4, 33, 'tierra', 0.15), ...c.techo([22, -139.6], 4.3, 9, 'azulClaro', 2.6)]],
    ['alumnos-arboles', 'Árboles del camellón de Alumnos', c.arboles([[36.4, -165, 2.8], [36.8, -159, 3], [36.4, -152.6, 3], [36.8, -146, 2.6], [51.5, -163, 2.4], [52, -155, 2.6], [51.6, -147, 2.6], [52, -139.5, 2.4]])],
    ['alumnos-recuadro', 'Recuadro amarillo a la salida de Alumnos', [...c.piso([37, -129.5], 7, 5, 'asfalto', 0.14), ...c.borde([37, -129.5], 7, 5, 'rayaAmarilla', 0.3, 0.17), ...c.rango(5, i => c.linea([[33.8 + i * 1.2, -127.2], [35.4 + i * 1.2, -131.8]], 'rayaAmarilla', 0.22)).flat()]],
    ['metrologia-autos', 'Terracería y trece autos sueltos al norte de Metrología', [...c.senda([[-49, 49], [-32, 63], [-18.5, 72.4], [-5.3, 76.5], [6, 72.5], [13, 66]], 3.6, 'tierra', 0.14), ...[[-43.4, 60], [-43.4, 63], [-43.4, 66], [-43.4, 69]].flatMap(p => inclinado(p, 0)), ...[[-27.4, 68.2], [-24.6, 70.8], [-21.6, 74.2], [-18.6, 77], [-15.8, 80.2]].flatMap((p, i) => inclinado(p, i < 2 ? 0.75 : -0.8)), ...[[-30.5, 92], [-25.8, 91.4], [-23, 91.4], [-18.6, 92]].flatMap(p => inclinado(p, 1.5))]],
    ['poniente-bosque', 'Bosque entre la carretera y la explanada, donde estaban las letras', c.arboleda([[-152, -63], [-111, -63], [-111, -40], [-152, -40]], 6.8, 3.1)],
    ['prados-secos', 'Pasto seco en el prado de Laboratorios y en el del poniente', [...c.suelo([[65, -115], [90, -115], [90, -63], [68, -63]], 'pastoSeco', 0.13), ...c.suelo([[-124, -31], [-100, -31], [-90, -35], [-58, -39], [-56, -23], [-124, -23]], 'pastoSeco', 0.12)]],
    ['norte-terraceria', 'Explanada de terracería y zanja junto a las canchas', [...c.suelo([[98, -177], [124, -177], [122, -152], [115, -130], [98, -126]], 'tierra', 0.13), ...c.linea([[91.6, -101], [91, -84], [91.4, -68]], 'pardo', 0.7, 0.16)]],
  ];
};
