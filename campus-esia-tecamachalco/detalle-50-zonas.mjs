// Detalle fino de la ESIA Tecamachalco: escribe detalle-50-zonas.json. Uso: node campus-esia-tecamachalco/detalle-50-zonas.mjs
// Los edificios y pisos se dibujan desde arquitectura.json (preparar.py); aquí va lo que se agregó en la revisión de 100 zonas.
import {abrirObra} from '../generador-planteles/piezas-fachada.mjs';

const V = 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T = 'medidas y lugar estimados';
const o = await abrirObra('esia-tecamachalco');
Object.assign(o.materiales, {
  hueco: {nombre: 'Cubo_de_luz', color: '#39342f', roughness: 0.6}, marcoHueco: {nombre: 'Borde_cubo_de_luz', color: '#8f4a37'}, tronco: {nombre: 'Tronco', color: '#6b5443'}, copa: {nombre: 'Copa_recortada', color: '#47703a'}, cajete: {nombre: 'Cajete', color: '#5d4d40', sinSombra: true},
});
const H = 7.75;
o.grupo('gobierno-cubos-de-luz', {marco: [-54, 23.4, -0.194], edificio: 'gobierno', clase: 'observado', fuente: [V, T], que: 'Dos cubos de luz oscuros en la azotea de Gobierno, con un volumen rojizo entre los dos'}, [
  ...[-3.9, 3.6].flatMap(v => [['c', 'marcoHueco', 0, v, H, 6.2, 4.6, 0.5], ['c', 'hueco', 0, v, H + 0.5, 5.4, 3.8, 0.04]]), ['c', 'marcoHueco', 0, -0.1, H, 6.2, 2.9, 0.9],
]);
{ // Hilera de árboles recortados en la explanada
  const p = [[-13.4, -0.6], [-12.6, 4.4], [-12, 9.4], [-11.4, 14], [-10.8, 18.6]];
  o.grupo('explanada-arboles', {clase: 'observado', fuente: [V, T], que: 'Hilera de cinco árboles chicos de copa redonda en la explanada, frente al Edificio 2'}, p.flatMap(([x, z]) => [['t', 'cajete', x, z, 0.1, 0.9, 0.9, 0.06, 12], ['t', 'tronco', x, z, 0.1, 0.12, 0.1, 1.9, 6], ['t', 'copa', x, z, 1.7, 0.75, 1.25, 0.9, 9], ['t', 'copa', x, z, 2.6, 1.25, 0.55, 1.1, 9]]));
}
await o.guardar('Detalle de la ESIA Tecamachalco: cubos de luz de Gobierno e hilera de árboles de la explanada.');
