// Detalle fino de la UPIIZ: escribe detalle-50-zonas.json. Uso: node campus-upiiz/detalle-50-zonas.mjs
// Todo se comparó con la vista satelital de Google Maps y con una foto publicada, sólo para mirar. Medidas y lugares estimados.
import {abrirObra} from '../generador-planteles/piezas-fachada.mjs';

const F = {V: 'vista satelital de Google Maps, 2026, sólo para mirar', B: 'foto publicada de un edificio de aulas, hallada en Bing Imágenes, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('upiiz'), PI = Math.PI;
Object.assign(o.materiales, {
  rosa: {nombre: 'Aplanado_rosa', color: '#c9a89b'}, rosaBorde: {nombre: 'Pretil_rosa', color: '#d6bcb1'}, hueco: {nombre: 'Corredor_sombra', color: '#5b4a45'}, barandal: {nombre: 'Barandal_blanco', color: '#ecebe6'}, ventana: {nombre: 'Ventana_corrida', color: '#52616b', roughness: 0.3},
  barro: {nombre: 'Azotea_barro', color: '#ad5a3f'}, techoPaso: {nombre: 'Techo_andador_barro', color: '#a5624c'}, techoClaro: {nombre: 'Techo_andador_claro', color: '#cbc7c1'}, piso: {nombre: 'Adoquin_andador', color: '#a68d84', sinSombra: true}, columna: {nombre: 'Columna_andador', color: '#d3bcb1'},
  panel: {nombre: 'Banda_oscura_techo', color: '#454248', roughness: 0.5}, diente: {nombre: 'Tragaluz_blanco', color: '#f3f1ec'}, techoBlanco: {nombre: 'Techo_blanco', color: '#ebe9e4'}, techoGris: {nombre: 'Techo_gris', color: '#97918b'},
  concreto: {nombre: 'Concreto_acceso', color: '#b3aca3'}, loseta: {nombre: 'plaza_adoquin_acceso', color: '#a9978d', sinSombra: true}, lona: {nombre: 'Cubierta_acceso', color: '#d5d3ce'},
});
const rep = (n, f) => Array.from({length: n}, (_, i) => f(i));

// Aulas 1 y 2: tres niveles de aplanado rosa, corredor abierto con barandal blanco al sur y remates curvos en las puntas (foto).
for (const [id, z0] of [['aulas-1', -64.2], ['aulas-2', -105.5]]) {
  const M = [-109, z0, Math.atan2(1.1, 73)], L = 73, H = 10.2, W = 14.6;
  o.grupo(`${id}-corredor`, {marco: M, edificio: id, clase: 'observado', fuente: [F.B, F.V, F.T], que: 'Corredores abiertos con barandal blanco, columnas y antepechos rosas al sur'}, [
    ...rep(3, k => ['c', 'hueco', L / 2, 0.14, k * 3.4 + 0.5, L - 3, 0.18, 2.4]), ...rep(4, k => ['c', 'rosa', L / 2, 0.26, k === 3 ? H - 0.75 : Math.max(0, k * 3.4 - 0.1), L, 0.4, k === 3 ? 1.3 : 0.75]),
    ['c', 'rosa', 2.2, 0.3, 0, 0.55, 0.45, H, [18, (L - 4.4) / 17]], ...rep(3, k => ['c', 'barandal', L / 2, 0.42, k * 3.4 + 1, L - 3.4, 0.07, 0.08, [1, 0, 3, 0.26]]),
  ]);
  o.grupo(`${id}-puntas`, {marco: M, edificio: id, clase: 'observado', fuente: [F.B, F.V, F.T], que: 'Puntas curvas de tres niveles con huecos y barandal'}, [-0.3, L + 0.3].flatMap(u => [
    ...rep(4, k => ['t', 'rosa', u, -1.7, k === 3 ? H - 0.8 : Math.max(0, k * 3.4 - 0.05), 2.5, 2.5, k === 3 ? 1.35 : 1, 20]), ['t', 'hueco', u, -1.7, 0.4, 1.7, 1.7, H - 0.8, 14], ...rep(3, k => ['t', 'barandal', u, -1.7, k * 3.4 + 1.2, 2.45, 2.45, 0.07, 20]),
  ]));
  o.grupo(`${id}-norte`, {marco: M, edificio: id, clase: 'analogia', fuente: [F.B, 'la foto muestra el muro corto con ventanas angostas; el muro norte es supuesto', F.T], que: 'Muro norte rosa con ventanas corridas angostas'}, [
    ['c', 'rosa', L / 2 - 0.2, -W - 0.12, 0, L - 3.4, 0.24, H + 0.5], ...rep(3, k => ['c', 'ventana', 6.2, -W - 0.28, k * 3.4 + 1.8, 5, 0.1, 0.9, [10, (L - 12) / 9]]), ...[1.2, L - 1.9].map(u => ['c', 'rosa', u, -W / 2 - 2, 0, 0.3, W - 5.5, H + 0.5]),
  ]);
}
// Andadores techados: losa color barro sobre columnas (vista). El del norte alterna tramos claros.
const paso = (id, a, b, ancho, que, claros = []) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = [...a, Math.atan2(b[1] - a[1], b[0] - a[0])], n = Math.max(1, Math.round(L / 6));
  const tr = []; let u = 0; for (const [c, d] of claros) { if (c > u) tr.push([u, c, 'techoPaso']); tr.push([c, d, 'techoClaro']); u = d; } if (u < L) tr.push([u, L, 'techoPaso']);
  o.grupo(id, {marco: M, clase: 'observado', fuente: [F.V, 'altura y columnas supuestas', F.T], que}, [['c', 'piso', L / 2, 0, 0.1, L, ancho - 0.4, 0.08], ...tr.map(([c, d, m]) => ['c', m, (c + d) / 2, 0, 2.85, d - c, ancho, 0.24]), ...[-1, 1].map(s => ['c', 'columna', L / n / 2, s * (ancho / 2 - 0.4), 0, 0.35, 0.35, 2.85, [n, L / n]])]); };
paso('andador-aulas-2', [-100, -93.4], [-14.6, -92.4], 4.6, 'Andador techado al sur de Aulas 2');
paso('andador-aulas-1', [-100, -53.8], [-14.6, -53], 4.6, 'Andador techado al sur de Aulas 1');
paso('andador-enlace', [-17, -114.6], [-17, -94.7], 4.6, 'Andador techado que une Aulas 2 con el paso norte');
paso('andador-norte', [-19.3, -117], [104, -117], 4.6, 'Andador techado norte, con tramos de color barro y claros', [[74, 88], [99, 113]]);
for (const [k, [x, z, d]] of [[-96, -104, 8.6], [-43, -103.4, 8.6], [-96, -62.4, 6.6], [-43, -61.6, 6.6]].entries()) paso(`andador-ramal-${k + 1}`, [x, z], [x, z + d], 3.6, 'Ramal techado entre el edificio y el andador');
// Gobierno: equipos y ductos sobre la azotea, y esquina sur abierta con vigas sobre la plaza.
{ const g = Math.atan2(-78.4 + 111.4, -175 + 204.7), M = [-204.7, -111.4, g];
  o.grupo('gobierno-azotea', {marco: M, edificio: 'gobierno', clase: 'observado', fuente: [F.V, F.T], que: 'Hileras de ductos, dos casetas y un hueco oscuro en la azotea'}, [
    ...rep(3, k => ['c', 'panel', 27 - 0, -14 - k * 9, 7.1, 0.5, 6.5, 0.5]), ['c', 'techoGris', 14, -23, 7.1, 7, 5, 1.4], ['c', 'techoGris', 24, -20, 7.1, 6, 5, 1.6], ['c', 'panel', 20, -13, 7.1, 5, 6, 0.25],
  ]); }
{ const V = [-175, -78.4], a = [-190.5, -95.6], b = [-159.5, -97.8], T = t => [a, b].map(q => [V[0] + (q[0] - V[0]) * t, V[1] + (q[1] - V[1]) * t]);
  o.grupo('gobierno-esquina', {edificio: 'gobierno', clase: 'observado', fuente: [F.V, 'altura supuesta', F.T], que: 'Esquina sur con vigas claras sobre fondo oscuro'}, [['s', 'panel', [V, a, b], 6.95, 0.14], ...[0.25, 0.45, 0.65, 0.85, 1].map(t => { const [p, q] = T(t); return ['k', 'techoClaro', p[0], p[1], 7.3, q[0], q[1], 7.3, 0.4, 0.35]; }), ...[a, b].map(q => ['k', 'techoClaro', V[0], V[1], 7.35, q[0], q[1], 7.35, 0.5, 0.4])]); }
// Laboratorios Ligeros: azotea color barro con catorce bandas oscuras y un paso cruzado; techo blanco entre los dos.
for (const [id, x0, x1, z0, z1] of [['ligeros-1', 76, 109.8, -90, -47.6], ['ligeros-2', 126.8, 159.5, -89.5, -47.7]]) o.grupo(`${id}-azotea`, {marco: [x0, z0, 0], edificio: id, clase: 'observado', fuente: [F.V, 'pueden ser paneles solares o tragaluces', F.T], que: 'Bandas oscuras en hilera sobre la azotea color barro'},
  [['c', 'panel', (x1 - x0) / 2, 4, 7.3, x1 - x0 - 6, 1.7, 0.22, [1, 0, 1, 0, 14, 2.65]], ['c', 'barro', id === 'ligeros-1' ? x1 - x0 - 7 : 7, 20, 7.3, 13, 4, 0.9]]);
o.grupo('ligeros-union', {marco: [118.3, -55, 0], clase: 'observado', fuente: [F.V, 'altura supuesta', F.T], que: 'Techo blanco y paso color barro entre los dos laboratorios ligeros'}, [['c', 'techoBlanco', 0, 0, 5.4, 17, 20, 0.3], ...[-1, 1].flatMap(a => [-1, 1].map(b => ['c', 'columna', a * 7.6, b * 9, 0, 0.5, 0.5, 5.4])), ['c', 'barro', 0, -15, 3.6, 17, 6, 0.4], ['c', 'barro', 0, -21, 0, 8, 6, 8]]);
// Pesados I: siete tragaluces blancos inclinados. Pesados II: mitad blanca y franja gris en L.
o.grupo('pesados-1-azotea', {marco: [73.9, -39, 0], edificio: 'pesados-1', clase: 'observado', fuente: [F.V, F.T], que: 'Siete tragaluces blancos a todo lo ancho'}, rep(7, k => ['p', 'diente', [[5 + k * 6.4, 7.5], [5 + k * 6.4, 9.1], [9.9 + k * 6.4, 7.6], [9.9 + k * 6.4, 7.5]], 2.6, 36.8]));
o.grupo('pesados-2-azotea', {marco: [125.8, -25.7, 0], edificio: 'pesados-2', clase: 'observado', fuente: [F.V, F.T], que: 'Franja gris en L al norte y al poniente, y caseta color barro'}, [['c', 'techoGris', 5.2, 19.6, 7.45, 9.4, 38, 0.2], ['c', 'techoGris', 22, 6, 7.45, 25, 10.5, 0.2], ['c', 'barro', 22, 8.6, 7.45, 14, 4.6, 1.3]]);
// Entrada principal: plaza de adoquín, escalinata y cubiertas claras quebradas.
o.grupo('entrada', {marco: [21, -36, 0], clase: 'observado', fuente: [F.V, 'alturas y pendiente supuestas', F.T], que: 'Entrada con plaza de adoquín, cubiertas quebradas claras y escalinata'}, [
  ['s', 'loseta', [[-28, -4], [29, -4], [29, 10], [-28, 6]], 0.08, 0.05], ...rep(6, k => ['p', 'lona', [[-2.6 - (k % 2) * 1.2, 3.4 + (k % 2) * 1.1], [3.2, 4.4 - (k % 2) * 0.8], [3.2, 4.2 - (k % 2) * 0.8], [-2.6 - (k % 2) * 1.2, 3.2 + (k % 2) * 1.1]], -25 + k * 8.4, -16.8 + k * 8.4]), ['c', 'columna', -20.8, 0, 0, 0.35, 0.35, 3.6, [6, 8.4]],
  ...rep(8, k => ['c', 'concreto', 0, 11.4 + k * 0.4, 0, 9, 0.4, 1.3 - k * 0.16]),
]);
await o.guardar('Detalle de la UPIIZ: aulas rosas con corredores y puntas curvas, andadores techados, azoteas y entrada.');
