// Detalle fino de la UPIIG: escribe detalle-50-zonas.json. Uso: node campus-upiig/detalle-50-zonas.mjs
// Todo se comparó con la vista satelital de Google Maps y con dos fotos de prensa, sólo para mirar. Medidas y lugares estimados.
import {abrirObra} from '../generador-planteles/piezas-fachada.mjs';

const F = {V: 'vista satelital de Google Maps, 2026, sólo para mirar', B: 'fotos publicadas de la fachada, halladas en Bing Imágenes, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('upiig'), PI = Math.PI;
Object.assign(o.materiales, {
  precolado: {nombre: 'Precolado_claro', color: '#dcd9d2'}, junta: {nombre: 'Precolado_junta', color: '#c3bfb6'}, cristal: {nombre: 'Pano_oscuro', color: '#2c363d', roughness: 0.2}, letras: {nombre: 'Letras_blancas', color: '#f3f2ee'},
  base: {nombre: 'Base_adoquin', color: '#a9a6a0', sinSombra: true}, campo: {nombre: 'plaza_campo_pasto', color: '#86a35f', sinSombra: true}, avion: {nombre: 'Avion_blanco', color: '#eceae6', roughness: 0.4}, avionOscuro: {nombre: 'Avion_gris', color: '#4b5666', roughness: 0.5},
  cipres: {nombre: 'Cipres', color: '#4b6a3c'}, tronco: {nombre: 'Tronco_cipres', color: '#6b5443'}, lona: {nombre: 'Lona_blanca', color: '#f1efe9'}, poste: {nombre: 'Poste_metal', color: '#b9bcbd', roughness: 0.5}, tanque: {nombre: 'Techo_bajo', color: '#9b9690'},
});

// Polifuncional: marco claro con tres paños altos de cristal a cada lado y cuerpo saliente con tres ventanas corridas.
{ const M = [-145.3, -15.9, Math.atan2(-50.3, 5)], H = 13.4;
  const pano = (u, w) => [['c', 'cristal', u, 0.3, 0.7, w, 0.14, 11.5], ...[1, 2].map(k => ['c', 'junta', u, 0.4, 0.7 + k * 3.8, w, 0.06, 0.12]), ...[-1, 1].map(s => ['c', 'junta', u + s * w / 6, 0.4, 0.7, 0.08, 0.06, 11.5])];
  o.grupo('polifuncional-oriente-fachada', {marco: M, edificio: 'polifuncional', clase: 'observado', fuente: [F.B, F.T], que: 'Fachada de paneles claros con tres paños altos de cristal oscuro a cada lado'}, [
    ['c', 'precolado', 25.2, 0.12, 0, 50.6, 0.26, H + 0.6], ...[3.9, 9.9, 15.9, 31.4, 37.6, 43.8].flatMap(u => pano(u, 4.7)),
  ]);
  o.grupo('polifuncional-saliente', {marco: M, edificio: 'polifuncional-oriente', clase: 'observado', fuente: [F.B, F.T], que: 'Cuerpo saliente claro, más alto que la fachada, con tres ventanas corridas'}, [
    ['c', 'precolado', 23, 3.4, 0, 8.7, 6.6, 14.6], ...[2.3, 6.6, 11.6].map(y => ['c', 'cristal', 23, 6.72, y, 8.9, 0.14, 1]), ...[2.3, 6.6, 11.6].map(y => ['c', 'cristal', 18.6, 4.6, y, 0.12, 4.2, 1]), ['c', 'junta', 23, 6.74, 5.3, 8.7, 0.05, 0.06],
    ['r', 'IPN', 23, 6.85, 9.6, 1.5, 1, PI / 2, '#6d1f36'],
  ]); }
// Letras UPIIG sobre el pasto, frente al Polifuncional.
{ const M = [-132, -26.5, -0.76]; o.grupo('letras-upiig', {marco: M, clase: 'observado', fuente: [F.B, F.V, F.T], que: 'Letras blancas UPIIG sobre base de adoquín frente al Polifuncional'}, [
    ['c', 'base', 0, 0, 0.05, 10.4, 2, 0.12],
    // Cada letra es un juego de barras [centro u, base, ancho, alto].
    ...[[-4.6, 0.17, 0.4, 1.9], [-3.4, 0.17, 0.4, 1.9], [-4, 0.17, 1.5, 0.4], [-2.4, 0.17, 0.4, 1.9], [-1.3, 0.95, 0.4, 1.12], [-1.8, 1.67, 1.4, 0.4], [-1.8, 0.85, 1.4, 0.36], [-0.2, 0.17, 0.42, 1.9], [0.9, 0.17, 0.42, 1.9],
      [2.4, 0.17, 0.4, 1.9], [3.2, 1.67, 1.9, 0.4], [3.2, 0.17, 1.9, 0.4], [4, 0.17, 0.4, 1.1], [3.6, 0.97, 1.1, 0.34]].map(([u, y, a, h]) => ['c', 'letras', u, 0, y, a, 0.36, h]),
  ]); o.despejar([[-137, -21.5], [-127, -31.5]], 2); }
// Aviones escuela sobre el pasto, al oriente de las naves. Forma simplificada.
function avion(id, x, z, giro, L, A, mat, que) {
  const r = L * 0.045; o.grupo(id, {marco: [x, z, giro], clase: 'observado', fuente: [F.V, 'forma simplificada; no se identificó el modelo', F.T], que}, [
    ['c', mat, 0, 0, 1, L * 0.72, r * 2, r * 2], ['c', mat, L * 0.42, 0, 1.15, L * 0.14, r * 1.4, r * 1.4], ['c', mat, -L * 0.42, 0, 1.3, L * 0.16, r * 1.1, r * 1.1], ['c', 'cristal', L * 0.33, 0, 1 + r * 1.4, L * 0.06, r * 2.05, r * 0.5],
    ['s', mat, [[L * 0.1, 0], [-L * 0.02, A / 2], [-L * 0.1, A / 2], [-L * 0.1, -A / 2], [-L * 0.02, -A / 2]], 1.15, 0.18], ['s', mat, [[-L * 0.4, 0], [-L * 0.44, A * 0.17], [-L * 0.5, A * 0.17], [-L * 0.5, -A * 0.17], [-L * 0.44, -A * 0.17]], 1.6 + r, 0.12],
    ['c', mat, -L * 0.46, 0, 1.3 + r, L * 0.08, 0.16, L * 0.15], ['c', 'poste', L * 0.3, 0, 0, 0.2, 0.2, 1], ['c', 'poste', -L * 0.03, 0, 0, 0.2, 2.6, 1],
  ]); }
avion('avion-norte', 166.5, -94, -0.85, 15, 14, 'avion', 'Avión blanco chico sobre el pasto');
avion('avion-centro', 164.5, -72, 0.2, 20, 22, 'avionOscuro', 'Avión gris azulado con alas rectas');
avion('avion-sur', 183, -39, -0.5, 15, 13, 'avion', 'Avión blanco junto al estacionamiento');
avion('avion-hangar', 134.5, -56.5, 1.5, 9, 12, 'avion', 'Avioneta blanca frente a la nave de lona');
// Pista de tierra con campo de pasto al centro, al sur del campus.
{ const g = Math.atan2(152, -14) - PI / 2, a = 30, b = 66, R = 24, p = []; for (const [sx, sz, t0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 3 * PI / 2]]) for (let k = 0; k <= 6; k++) { const t = t0 + k * PI / 12; p.push([sx * (a - R) + R * Math.cos(t), sz * (b - R) + R * Math.sin(t)]); }
  o.grupo('campo-pista', {marco: [-229, 159, g], clase: 'observado', fuente: [F.V, F.T], que: 'Campo de pasto dentro de una pista de tierra, con dos porterías'}, [['s', 'campo', p, 0.06, 0.02],
    ...[-1, 1].flatMap(s => [...[-1, 1].map(q => ['c', 'lona', q * 3.66, s * 52, 0, 0.12, 0.12, 2.44]), ['c', 'lona', 0, s * 52, 2.44, 7.44, 0.12, 0.12]])]); }
// Hileras de árboles de copa en punta a los dos lados del canal.
for (const [n, d] of [['poniente', -12], ['oriente', 11.5]]) { const N = 15, x0 = -51.4 + d, z0 = -72, dz = -8.4, dx = 8.4 * 41 / 298, x1 = x0 + 0 + (66.3 + 72) * 36.6 / 293.3;
  o.grupo('hilera-canal-' + n, {clase: 'observado', fuente: [F.V, 'número y especie aproximados', F.T], que: 'Hilera de árboles de copa en punta junto al canal'}, Array.from({length: N}, (_, k) => { const x = x1 + k * dx, z = z0 + k * dz, h = 6.6 + (k * 7 % 5) * 0.35; return [['t', 'tronco', x, z, 0, 0.18, 0.14, 1.2, 6], ['t', 'cipres', x, z, 0.9, 1.9, 0.12, h, 8]]; }).flat());
  o.despejar([[x1, z0], [x1 + 14 * dx, z0 + 14 * dz]], 2.6); }
// Velaria al sur de la biblioteca y dos lonas en el jardín central.
o.grupo('velaria', {marco: [-207, -183, 0.12], clase: 'observado', fuente: [F.V, 'rotulada como velaria en el mapa', F.T], que: 'Velaria blanca sobre cuatro postes'}, [['t', 'lona', 0, 0, 3.4, 9, 0.5, 2.9, 4], ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => ['t', 'poste', a * 8.6, b * 8.6, 0, 0.14, 0.12, 3.5, 8])]);
o.grupo('lonas-jardin', {marco: [48.2, -162, 0.14], clase: 'observado', fuente: [F.V, F.T], que: 'Dos lonas blancas en el jardín central'}, [-7.4, 7.4].flatMap(u => [['c', 'lona', u, 0, 2.7, 6.4, 5, 0.14], ...[-1, 1].flatMap(a => [-1, 1].map(b => ['c', 'poste', u + a * 2.9, b * 2.2, 0, 0.1, 0.1, 2.7]))]));
await o.guardar('Detalle de la UPIIG: fachada del Polifuncional, letras, aviones, campo con pista, hileras del canal y lonas.');
