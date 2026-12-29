// Detalle fino de la UPIBI: escribe detalle-50-zonas.json. Uso: node campus-upibi/detalle-50-zonas.mjs
// Los edificios, canchas y jardines se dibujan en detalle.mjs; aquí va lo que se agregó en la revisión de 100 zonas.
import {abrirObra} from '../generador-planteles/piezas-fachada.mjs';

const F = {S: 'Street View de Google Maps, avenida Acueducto, enero de 2025, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('upibi'), PI = Math.PI, g = Math.atan2(53.19, 65.02) + PI;
Object.assign(o.materiales, {
  muro: {nombre: 'Muro_blanco_acceso', color: '#e9e6df'}, remate: {nombre: 'Remate_muro', color: '#cfcabf'}, amarillo: {nombre: 'Pintura_amarilla', color: '#d9a531', sinSombra: true}, gris: {nombre: 'Paso_gris', color: '#b9b5ab', sinSombra: true},
  cipres: {nombre: 'Cipres', color: '#3f5a37'}, tronco: {nombre: 'Tronco_cipres', color: '#6b5443'},
});
// Acceso de avenida Acueducto: muros blancos con UPIBI IPN a los dos lados, paso peatonal y guarnición amarillos.
o.grupo('acceso-acueducto', {marco: [111.13, -283.8, g], clase: 'observado', fuente: [F.S, 'los muros reales son curvos; aquí son rectos', F.T], que: 'Muros blancos con UPIBI IPN a los lados de la entrada, paso peatonal y guarniciones amarillas'}, [
  ...[-1, 1].flatMap(s => [
    ['c', 'muro', s * 7, 0.42, 0, 5.4, 0.22, 2.1], ['c', 'remate', s * 7, 0.42, 2.1, 5.5, 0.3, 0.1], ['c', 'muro', s * 12.2, 0.42, 0, 5, 0.22, 1.35], ['c', 'remate', s * 12.2, 0.42, 1.35, 5.1, 0.3, 0.1],
    ['r', 'UPIBI', s * 7, 0.55, 1.45, 2.6, 0.62, PI / 2, '#6d1f36'], ['r', 'IPN', s * 7, 0.55, 0.75, 1.5, 0.62, PI / 2, '#6d1f36'],
    ['c', 'amarillo', s * 10, 2.3, 0, 11, 0.22, 0.17],
  ]),
  ...Array.from({length: 9}, (_, k) => ['c', k % 2 ? 'gris' : 'amarillo', -4 + k, 4.4, 0, 1, 3, 0.05]),
]);
// Cipreses en hilera junto a la reja de Acueducto.
{ const n = 7; o.grupo('cipreses-acueducto', {marco: [128.4, -265.2, g], clase: 'observado', fuente: [F.S, 'número y lugar aproximados', F.T], que: 'Hilera de cipreses junto a la reja de avenida Acueducto'}, Array.from({length: n}, (_, k) => [['t', 'tronco', -k * 3.2, 0, 0, 0.14, 0.12, 0.9, 6], ['t', 'cipres', -k * 3.2, 0, 0.7, 0.85, 0.95, 2.2, 8], ['t', 'cipres', -k * 3.2, 0, 2.9, 0.95, 0.1, 4.6 + (k % 3) * 0.7, 8]]).flat());
  o.despejar([[128, -265.4], [143.6, -252.6]], 1.6); }
await o.guardar('Detalle de la UPIBI: entrada de Acueducto con muros blancos, paso amarillo e hilera de cipreses.');
