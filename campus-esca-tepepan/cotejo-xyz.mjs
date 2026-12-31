// Cotejo XYZ aplicado a la ESCA Tepepan. Puntos: revision-100-zonas/tep/hallazgos-xyz.md
import {despejar} from '../generador-planteles/cotejo.mjs';
export const giro = 0.21;
export function ajustar(m) {
  const d = m.entorno.detallesZonas, viejo = ([x, z]) => x > -37 && x < 17 && z > 22 && z < 66, p = n => d.piezas.find(q => q.nombre === n);
  d.piezas = d.piezas.filter(q => !/^(Cascaron_cafeteria|Nervios_cafeteria|Carriles_alberca|Corcheras_alberca)$/.test(q.nombre)); // el auditorio lleva techo plegado; la alberca no tiene carriles
  for (const q of d.piezas) if (/refabricadas/.test(q.nombre)) { if (q.prismas) q.prismas = q.prismas.filter(a => !viejo(a.p[0])); if (q.cajas) q.cajas = q.cajas.filter(a => !viejo(a)); }
  p('Agua_alberca').color = '#2c4a3c'; p('Anden_alberca').color = '#b27c69';
  p('Cubiertas_9db3ba').color = p('Cubiertas_8ba6ae').color = '#f1efe8'; p('Cubiertas_c98a78').color = '#8d7565'; // cubierta diagonal: tramos blancos y uno café
  despejar(m, [[-37, 20], [18, 32], [15, 46], [-14, 40], [-18, 56], [-38, 52]]);
}
export const grupos = c => {
  const e = c.ed('gobierno'), b = c.ed('edificio-b'), k = c.ed('edificio-c'), g2 = giro + Math.PI / 2, w = c.con(g2), [pu, pv] = w.L(-94.2, -26.2);
  const n = 12, z = c.rango(n + 1, i => [pv - 16 + i * 32 / n, i % 2 ? 9.4 : 6.1]), pliegue = [['p', 'rojo', [...z, ...[...z].reverse().map(([v, y]) => [v, y - 0.22])], pu - 9, pu + 9]];
  const filo = z.slice(1).map(([v, y], i) => ['k', 'tejaClara', pu - 9.02, z[i][0], z[i][1] - 0.1, pu - 9.02, v, y - 0.1, 0.12, 0.3]).concat(z.slice(1).map(([v, y], i) => ['k', 'tejaClara', pu + 9.02, z[i][0], z[i][1] - 0.1, pu + 9.02, v, y - 0.1, 0.12, 0.3]));
  const pretil = q => [...[-1, 1].flatMap(a => c.bloque(q.at(a, 0, -a * 0.6), 13.6, 0.24, q.W * 0.55, 0.7, 'blanco')), ...c.bloque(q.at(0, -0.36), 13.68, q.L * 0.94, 2.2, 0.12, 'pardo'), ...c.rango(30, i => c.bloque(q.at(-0.92 + i * 0.0634, -0.36), 13.8, 0.2, 2.2, 0.08, 'rojo')).flat()];
  const mod = ([x, y], l, a) => [...c.bloque([x, y], 0.12, l - 0.6, a - 0.6, 2.7, 'muro'), ...c.bloque([x, y], 2.82, l, a, 0.18, 'blanco'), ...c.bloque([x, y], 3, 0.14, a, 0.05, 'gris'), ['q', 'oscuro', ...(([u, v]) => [u, v + a / 2 - 0.27])(c.L(x, y)), 0.12, 1, 2.05, 1]];
  c.arboleda([[-62, -84], [6, -68], [0, -38], [-62, -52]], 7.5, 3.2); c.arboleda([[-214, -30], [-152, -14], [-156, 6], [-216, -4]], 7.5, 3.2); c.arboleda([[-20, 44], [12, 50], [10, 74], [-24, 66]], 7.5, 3.1);
  return [
    ['auditorio-pliegues', 'Techo plegado de terracota con seis picos por lado', [...pliegue, ...filo], g2],
    ['auditorio-fuente', 'Fuente con jardinera al norte del auditorio', [...c.disco([-93, -42.6], 2.2, 'concretoClaro', 0.12, 0.5), ...c.disco([-93, -42.6], 1.8, 'agua', 0.63)]],
    ['gobierno-domo', 'Domo circular oscuro en la azotea de Gobierno', (([u, v]) => [['t', 'equipo', u, v, 7.65, 2, 2, 0.35, 20], ['t', 'oscuro', u, v, 8, 1.8, 0.7, 0.8, 20]])(c.L(...e.at(-0.42, 0.05)))],
    ['edificio-b-azotea', 'Pretil blanco y franja norte acanalada en el Edificio B', pretil(b)],
    ['edificio-c-azotea', 'Pretil blanco y franja norte acanalada en el Edificio C', pretil(k)],
    ['modulos-blancos', 'Módulos grandes de techo blanco alineados junto al carril', [...[[-26, 27.2], [-14.4, 29.8], [-2.8, 32.2], [8.4, 34.8]].flatMap(p => mod(p, 10.8, 10.4)), ...mod([-28.6, 47], 10.8, 12)]],
    ['cancha-porterias', 'Porterías blancas en el campo de futbol', c.con(0.25).porterias([96.3, 42.9], 105, 7.3), 0.25],
    ['cancha-tierra', 'Pasto gastado frente a las porterías', [[48, 31, 5], [144.6, 54.8, 5], [97, 43.6, 4]].flatMap(([x, y, r]) => c.disco([x, y], r, 'pastoSeco', 0.13))],
  ];
};
