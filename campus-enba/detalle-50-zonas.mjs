// Detalle fino de la ENBA: escribe detalle-50-zonas.json. Uso: node campus-enba/detalle-50-zonas.mjs
import {abrirObra, dosAguas, letrasBloque, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos de la ENBA vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', S: 'Street View de Google Maps, calzada Ticomán, mayo de 2026, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('enba'), {ed} = o, PI = Math.PI;
Object.assign(o.materiales, {
  techoRojo: {nombre: 'Cubierta_roja', color: '#8a3a3b'}, nervioRojo: {nombre: 'Nervadura_roja', color: '#6e2e30'}, marcoOscuro: {nombre: 'Canal_oscuro', color: '#4b3634'}, sierra: {nombre: 'Tragaluz_sierra', color: '#6f3a36'},
  trabe: {nombre: 'Trabe_concreto', color: '#b9b7b0'}, muroBlanco: {nombre: 'Muro_blanco', color: '#eeece6'}, guinda: {nombre: 'Remate_guinda', color: '#6d1f36'}, verdePunto: {nombre: 'Punto_de_reunion', color: '#3d6b57', sinSombra: true}, blancoPiso: {nombre: 'Pintura_blanca', color: '#dedfda', sinSombra: true},
});
{ // Biblioteca: cubierta roja a dos aguas al centro de la azotea
  const {M} = o.rect(ed.biblioteca), H = 3 * N, a = {u0: 9, u1: 30, v0: 7.4, v1: 24};
  o.grupo('biblioteca-cubierta', {marco: M, edificio: 'biblioteca', clase: 'observado', fuente: [F.V, F.T], que: 'Cubierta roja a dos aguas al centro de la azotea, con canal oscuro alrededor'}, [['c', 'marcoOscuro', 19.5, 15.7, H + 0.05, 23, 18.6, 0.08], ...dosAguas(a, {bajo: H + 0.12, alto: H + 1.2, techo: 'techoRojo', nervio: 'nervioRojo', muro: 'techoRojo', vuelo: 0.1, paso: 2.6}), ['c', 'panelBlanco', 5, 21, H + 0.05, 1.2, 1.2, 1, [2, 2.2, 1, 0, 2, 2.6]]]);
}
{ // Gobierno: tragaluces en sierra al centro
  const {M} = o.rect(ed.gobierno), H = 2 * N;
  o.grupo('gobierno-tragaluces', {marco: M, edificio: 'gobierno', clase: 'observado', fuente: [F.V, F.T], que: 'Tragaluces en sierra al centro de la azotea'}, [...rango(14, i => ['k', 'sierra', 17.4 + i * 1.2, 7.2, H + 0.1, 18.2 + i * 1.2, 7.2, H + 0.75, 4.8, 0.12]), ['c', 'vidrio', 18.25, 7.2, H + 0.05, 0.08, 4.7, 0.65, [14, 1.2]], ['c', 'marcoOscuro', 25.2, 7.2, H + 0.05, 17.2, 5.2, 0.05]]);
}
{ // Entrada: trabe con el nombre
  const M = [-55.4, 76.5, Math.atan2(35.1, 22.57)], s = {clase: 'observado', fuente: [F.S, F.W, F.T]};
  o.grupo('entrada-trabe', {...s, marco: M, que: 'Trabe de concreto con el nombre de la escuela sobre la entrada'}, [
    ['c', 'trabe', 0.6, 0, 3.05, 11, 0.7, 1.75], ['c', 'trabe', -4.7, 0, 0, 0.6, 0.7, 3.05], ['c', 'trabe', 5.9, 0, 0, 0.6, 0.7, 3.05], ['k', 'muroBlanco', 6, 0, 0, 8.4, -2, 0, 0.3, 3.9],
    ...['ESCUELA NACIONAL DE', 'BIBLIOTECONOMÍA', 'Y ARCHIVONOMÍA'].map((t, i) => ['r', t, 0, 0.38, 4.35 - i * 0.5, t.length * 0.37, 0.44, PI / 2, '#33363a']),
  ]);
}
{ // Muro blanco con siglas al norte de la entrada
  const M = [-59.32, 70.34, Math.atan2(-30.63, 12.03)];
  o.grupo('entrada-muro', {marco: M, clase: 'observado', fuente: [F.S, F.T], que: 'Muro blanco con remate guinda y las siglas IPN junto a la entrada'}, [['c', 'muroBlanco', 6.6, -0.4, 0, 12.6, 0.25, 3.2], ['c', 'guinda', 6.6, -0.4, 3.2, 12.7, 0.34, 0.16], ['c', 'guinda', 6.6, -0.54, 0, 12.6, 0.04, 0.35], ...letrasBloque('IPN', {u: 8.4, v: -0.56, y: 1.1, sentido: -1, alto: 1.3, ancho: 0.95, paso: 1.2, g: 0.24, fondo: 0.08, material: 'guinda'})]);
}
o.grupo('punto-reunion', {marco: [-43.4, 56, 1], clase: 'observado', fuente: [F.V, F.T], que: 'Cuadro verde de punto de reunión en el estacionamiento'}, [['c', 'verdePunto', 0, 0, 0.13, 5, 5, 0.02], ['c', 'blancoPiso', 0, 0, 0.15, 3.6, 0.6, 0.012], ['c', 'blancoPiso', 0, 0, 0.15, 0.6, 3.6, 0.012]]);
await o.guardar('Detalle de la ENBA: entrada con su trabe, cubierta roja de la Biblioteca, tragaluces de Gobierno y punto de reunión.');
