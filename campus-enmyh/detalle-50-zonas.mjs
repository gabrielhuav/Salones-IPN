// Detalle fino de la ENMyH: escribe detalle-50-zonas.json. Uso: node campus-enmyh/detalle-50-zonas.mjs
import {abrirObra, aMundo, cuatroAguas, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos de la ENMyH vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', S: 'Street View de Google Maps, avenida Guillermo Massieu, enero de 2025, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('enmyh'), {ed} = o, PI = Math.PI;
Object.assign(o.materiales, {
  beige: {nombre: 'Concreto_beige', color: '#cdc2ad'}, beigeSombra: {nombre: 'Concreto_junta', color: '#a79b88'}, morado: {nombre: 'Planta_baja_morada', color: '#4d3f86'}, azoteaRoja: {nombre: 'Azotea_roja', color: '#8d4244'}, juntaTecho: {nombre: 'Junta_azotea', color: '#594541'},
  cumbrera: {nombre: 'Cumbrera', color: '#6d5650'}, techoBib: {nombre: 'Cubierta_biblioteca', color: '#8c746d'}, muroBlanco: {nombre: 'Muro_blanco', color: '#eeece6'}, moduloTecho: {nombre: 'Techo_modulo', color: '#e4dfd2'}, laminaClara: {nombre: 'Lamina_clara', color: '#d6cdb8'}, laminaBlanca: {nombre: 'Lamina_blanca', color: '#dcdcd8'},
  dorado: {nombre: 'Emblema_dorado', color: '#a78c4a', roughness: 0.5}, verdePunto: {nombre: 'Punto_de_reunion', color: '#3d6b57', sinSombra: true},
});
{ // Edificio A: bandas voladas de concreto, planta baja morada y dos torres redondas al norte
  const e = ed['edificio-a'], {M, poli} = o.rect(e), H = 3 * N, m = {edificio: e.id, marco: M, clase: 'observado', fuente: [F.W, F.V, 'huella de OpenStreetMap', F.T]};
  o.cuerpo(e, {...m, marco: undefined, que: 'Cuerpo de tres niveles de concreto beige'}, {muro: 'beige', remate: 'beige', pretil: 0.4});
  const L = (a, b) => (b[0] - a[0]), norte = [[2, 2.4], [93.6, 1.4]], sur = [[2, 14.2], [93, 16.75]], s = [];
  for (const [[a, b], d] of [[norte, -1], [sur, 1]]) {
    const v = u => a[1] + (b[1] - a[1]) * (u - a[0]) / L(a, b), k = (mat, dv, y, h, g) => ['k', mat, a[0], a[1] + d * dv, y, b[0], b[1] + d * dv, y, g, h];
    s.push(k('morado', 0.25, 0.1, N - 0.9, 0.3), k('vidrio', 0.42, 0.9, 1.2, 0.1));
    for (const y of [N, 2 * N]) s.push(k('vidrio', 0.3, y + 0.8, N - 1.5, 0.3), k('beige', 1, y - 0.55, 1.45, 1.9), k('beigeSombra', 1.96, y - 0.55, 0.12, 0.06));
    s.push(k('beige', 1, H - 0.6, 1.3, 1.9), k('beigeSombra', 1.96, H - 0.6, 0.12, 0.06));
    for (let u = 5.5; u < 92; u += 5.4) s.push(['c', 'beigeSombra', u, v(u) + d * 0.75, 0, 0.45, 1.1, H - 0.5]);
  }
  o.grupo('edificio-a-bandas', {...m, que: 'Bandas voladas, ventanas remetidas y planta baja morada'}, s);
  const torre = u => [['t', 'beige', u, -1.2, 0, 2.3, 2.3, H + 1.4, 20], ...[N, 2 * N].flatMap(y => [['t', 'beige', u, -1.2, y - 1.1, 2.3, 3.7, 0.7, 24], ['t', 'beige', u, -1.2, y - 0.4, 3.7, 3.7, 1.3, 24]]), ['t', 'beige', u, -1.2, H - 0.9, 2.3, 3.4, 0.7, 24], ['t', 'beige', u, -1.2, H - 0.2, 3.4, 3.4, 1.1, 24]];
  o.grupo('edificio-a-torres', {...m, que: 'Dos torres redondas con platos volados al norte'}, [26.6, 70].flatMap(torre));
  const E = poli.filter(p => p[0] > 50), borde = [[49.4, 1.2], ...poli.filter(p => p[0] > 50).sort((a, b) => a[0] - b[0]).filter(p => p[1] < 8), ...E.sort((a, b) => b[0] - a[0]).filter(p => p[1] >= 8), [49.4, 16.5]];
  o.grupo('edificio-a-azotea', {...m, fuente: [F.V, F.T], que: 'Mitad oriente de la azotea en rojo y junta entre las dos mitades'}, [['s', 'azoteaRoja', borde, H + 0.06, 0.04], ['c', 'juntaTecho', 49.4, 8.8, H + 0.05, 0.35, 15.2, 0.3], ['c', 'panelBlanco', 4.5, 7, H + 0.05, 1, 2.4, 0.9], ['c', 'panelBlanco', 47, 6, H + 0.05, 1.2, 1.2, 0.8], ['c', 'panelBlanco', 60, 8, H + 0.05, 1.6, 1.6, 0.7, [2, 14]]]);
}
{ // Biblioteca: cubierta baja de cuatro aguas
  const {M, L, W} = o.rect(ed.biblioteca), H = N + 0.55, c = [L / 2, W / 2], q = 8.6, esq = [[-q, -q], [q, -q], [q, q], [-q, q]].map(([a, b]) => [c[0] + a, c[1] + b]);
  o.grupo('biblioteca-cubierta', {marco: M, edificio: 'biblioteca', clase: 'observado', fuente: [F.V, F.T], que: 'Cubierta baja de cuatro aguas al centro'}, [['c', 'cumbrera', ...c, H - 0.45, 2 * q + 0.7, 2 * q + 0.7, 0.35], ...esq.map(p => ['k', 'cumbrera', ...p, H, ...c, H + 1.75, 0.35, 0.2])]);
  const g = M[2] + PI / 4, C = aMundo(M, ...c);
  o.grupo('biblioteca-faldones', {marco: [...C, g], edificio: 'biblioteca', clase: 'observado', fuente: [F.V, F.T], que: 'Faldones de la cubierta'}, [['t', 'techoBib', 0, 0, H - 0.1, q * Math.SQRT2, 0.05, 1.8, 4]]);
}
{ // Gimnasio: extractores en cuadrícula y juntas entre pliegues
  const {M, W} = o.rect(ed.gimnasio), H = 2 * N + 0.06;
  o.grupo('gimnasio-techo', {marco: M, edificio: 'gimnasio', clase: 'observado', fuente: [F.V, F.T], que: 'Cinco pliegues con extractores en cuadrícula'}, [['c', 'cumbrera', 6.6, W / 2, H, 0.35, W - 1.4, 0.4, [4, 6.45]], ...rango(3, k => ['c', 'negro', 8.6 + 6.45 * k, 5, H, 0.55, 0.55, 0.4, [3, 1.75, 1, 0, 5, 3.2]])]);
}
{ // Gobierno: patio al centro (se dibuja como hueco oscuro) y techo rojo del ala norte
  const {M} = o.rect(ed.gobierno), H = 2 * N;
  o.grupo('gobierno-azotea', {marco: M, edificio: 'gobierno', clase: 'observado', fuente: [F.V, F.T, 'el patio se marca sobre la azotea'], que: 'Patio cuadrado y parte roja de la azotea'}, [['c', 'juntaTecho', 15.8, 15.2, H + 0.05, 6.6, 6.2, 0.05], ['k', 'remate', 12.4, 12, H + 0.05, 19.2, 12, H + 0.05, 0.25, 0.5], ['k', 'remate', 12.4, 18.4, H + 0.05, 19.2, 18.4, H + 0.05, 0.25, 0.5], ['k', 'remate', 12.4, 12, H + 0.05, 12.4, 18.4, H + 0.05, 0.25, 0.5], ['k', 'remate', 19.2, 12, H + 0.05, 19.2, 18.4, H + 0.05, 0.25, 0.5], ['c', 'azoteaRoja', 7.6, 4, H + 0.05, 12.6, 6.6, 0.06]]);
}
{ // Seis módulos blancos entre la cafetería y el Edificio A
  const M = [65.2, 46.3, ed['edificio-a'] ? o.rect(ed['edificio-a']).M[2] : 0.64], celdas = [[0, 0], [0, -9.2], [0, -18.2], [9.4, -5.8], [9.4, -14.8], [9.4, -23.9]];
  o.grupo('modulos-blancos', {marco: M, clase: 'observado', fuente: [F.V, 'uso por confirmar', F.T], que: 'Módulos blancos de un nivel entre la cafetería y el Edificio A'}, celdas.flatMap(([u, v]) => [['c', 'muroBlanco', u, v, 0, 8.2, 8, 2.8], ['c', 'moduloTecho', u, v, 2.8, 8.6, 8.4, 0.22], ['c', 'vidrio', u, v - 4.02, 1, 6, 0.08, 1.1], ['c', 'vidrio', u, v + 4.02, 1, 6, 0.08, 1.1], ['c', 'puerta', u - 4.12, v, 0.05, 0.06, 1, 2.1]]));
  for (const [u, v] of celdas) { const a = aMundo(M, u - 4, v), b = aMundo(M, u + 4, v); o.despejar([a, b], 4); }
}
{ // Entrada: muro blanco con el nombre
  const M = [-88.5, 160.2, Math.atan2(57.64, 78.85)];
  o.grupo('entrada-muro', {marco: M, clase: 'observado', fuente: [F.S, F.W, 'lugar aproximado', F.T], que: 'Muro blanco con el nombre de la escuela junto a la entrada'}, [['c', 'muroBlanco', -7.4, 0.45, 0, 7.6, 0.35, 2.7], ['r', 'ESCUELA NACIONAL DE', -8.1, 0.65, 1.95, 4.8, 0.36, PI / 2, '#3a3030'], ['r', 'MEDICINA Y HOMEOPATÍA', -8.1, 0.65, 1.5, 5.2, 0.36, PI / 2, '#3a3030'], ['c', 'dorado', -4.7, 0.66, 1.05, 0.9, 0.06, 1.2]]);
}
await o.guardar('Detalle de la ENMyH: Edificio A con bandas y torres redondas, Biblioteca, Gimnasio, módulos blancos y entrada.');
