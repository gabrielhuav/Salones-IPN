// Detalle fino del CICS Santo Tomás: escribe detalle-50-zonas.json. Uso: node campus-cics-santo-tomas/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/cics_santo_tomas.py.
import {abrirObra, cinta, ciego, dosAguas, techado, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos del CICS vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('cics-santo-tomas'), {ed} = o;
Object.assign(o.materiales, {muroCrema: {nombre: 'Muro_crema', color: '#e6dccb'}, guinda: {nombre: 'Herreria_guinda', color: '#7a2f41', roughness: 0.55}, techoF: {nombre: 'Cubierta_F_G', color: '#935e53'}, techoI: {nombre: 'Cubierta_I', color: '#957065'}, nervioI: {nombre: 'Cumbrera_oscura', color: '#6d4a42'}, emblemaClaro: {nombre: 'Emblema_piso', color: '#dfe5de', sinSombra: true}, emblemaVerde: {nombre: 'Emblema_piso_verde', color: '#7f9a8c', sinSombra: true}});
{ // Entrada: muro crema con las siglas en vertical y barras guinda entre ellas
  const M = [-54.1, 40.9, Math.atan2(18.2, -2.1)], v = 0.85, letras = (t, u) => [...t].map((c, i) => ['r', c, u, v + 0.24, 2.65 - i * (t.length > 3 ? 0.62 : 0.78), 0.62, 0.62, Math.PI / 2, '#5e1f33']);
  o.grupo('entrada-siglas', {marco: M, edificio: 'portico-acceso', clase: 'observado', fuente: [F.W, 'lugar aproximado', F.T], que: 'Muro de la entrada con IPN, CICS y UST en vertical, barras guinda y losa'}, [
    ...[0.9, 4.7, 8.5].map(u => ['c', 'muroCrema', u, v, 0, 1.6, 0.4, 3.5]), ['c', 'muroCrema', 10.9, v, 0, 0.7, 0.4, 3.5], ['c', 'muroCrema', 5.6, v, 0, 11.2, 0.42, 0.45],
    ['c', 'guinda', 1.95, v, 0.45, 0.14, 0.14, 2.9, [7, 0.28]], ['c', 'guinda', 5.75, v, 0.45, 0.14, 0.14, 2.9, [7, 0.28]], ['c', 'guinda', 9.45, v, 0.45, 0.14, 0.14, 2.9, [4, 0.28]],
    ['c', 'muroCrema', 9.1, v - 0.2, 3.5, 18.4, 1.3, 0.55], ['c', 'muroCrema', 18, v, 0, 0.6, 0.4, 3.5], ...letras('IPN', 0.9), ...letras('CICS', 4.7), ...letras('UST', 8.5)]);
}
const cubiertas = {'edificio-f': ['techoF', 'nervioI', 6, 'norte'], 'edificio-g': ['techoF', 'nervioI', 5, null], 'edificio-i': ['techoI', 'nervioI', 5, 'poniente']};
for (const [id, [techo, nervio, naves]] of Object.entries(cubiertas)) { // Techos de lámina con pliegues de poniente a oriente
  const e = ed[id], {M, L, W} = o.rect(e), H = e.pisos * N, m = {edificio: id, fuente: [F.V, 'planta de OpenStreetMap', F.T]};
  o.cuerpo(e, {...m, clase: 'analogia', que: 'Cuerpo de muros claros'}, {muro: 'muroCrema', pretil: 0});
  o.fachadas(e, {...m, clase: 'analogia', fuente: 'Fachada supuesta con ventana corrida, como en el resto del plantel', que: 'Ventana corrida entre antepechos claros'}, f => f.rumbo === 'oriente' ? ciego(f, {pisos: e.pisos, muro: 'muroCrema', marco: 'guinda'}) : cinta(f, {pisos: e.pisos, muro: 'panelBlanco', canto: 'guinda'}));
  o.grupo(`${id}-techo`, {...m, clase: 'observado', marco: M, que: `Techo rojizo con ${naves} pliegues de poniente a oriente`}, dosAguas({u0: 0.1, u1: L - 0.1, v0: 0, v1: W}, {bajo: H + 0.05, alto: H + 0.75, naves, techo, nervio, muro: 'muroCrema', paso: 4.4}));
}
{ const {M, L, W} = o.rect(ed['edificio-g']), y = 2 * N + 0.75;
  o.grupo('clinicas-ductos', {marco: M, edificio: 'edificio-g', clase: 'observado', fuente: [F.V, 'lugar y tamaño aproximados'], que: 'Ductos y equipos sobre las Clínicas'}, [['c', 'metal', L * 0.3, W * 0.5, y, L * 0.4, 0.6, 0.5], ['c', 'metal', L * 0.2, W * 0.35, y, 0.5, W * 0.4, 0.45, [4, L * 0.13]], ['c', 'panelBlanco', L * 0.16, W * 0.72, y - 0.3, 1.8, 1.4, 1.1, [5, L * 0.15]]]);
}
{ // Auditorio: alero blanco nervado hacia la plaza
  const {M, W} = o.rect(ed['edificio-h']);
  o.grupo('auditorio-alero', {marco: M, edificio: 'edificio-h', clase: 'observado', fuente: [F.V, F.T], que: 'Alero blanco con costillas al sur del Auditorio'}, [['p', 'panelBlanco', [[W, 3.7], [W + 2.9, 3], [W + 2.9, 3.16], [W, 3.86]], -2.6, 21.4], ['k', 'metal', -2.4, W, 3.9, -2.4, W + 2.9, 3.2, 0.12, 0.12, [9, 2.96]], ['t', 'posteBlanco', -2.4, W + 2.6, 0, 0.07, 0.07, 3.05, 8, [5, 5.9]]]);
}
// Emblemas redondos pintados en los dos patios
const aro = (x, z, r) => rango(25, i => [x + r * Math.cos(i * Math.PI / 12), z + r * Math.sin(i * Math.PI / 12)]);
o.grupo('patios-emblemas', {clase: 'observado', fuente: [F.V, 'no se copia el dibujo'], que: 'Emblema redondo pintado al centro de cada patio'}, [[-34.6, 45.8], [-7, 82.6]].flatMap(([x, z]) => [['s', 'emblemaVerde', aro(x, z, 2.7).slice(0, 24), 0.15, 0.01], ['w', 'emblemaClaro', aro(x, z, 2.7), 0.6, 0.165], ['s', 'emblemaClaro', aro(x, z, 0.8).slice(0, 24), 0.165, 0.01]]));
// Pasos techados rojos
const pasos = {'paso-norte': [[[-41, -40.6], [1.5, -36]], 2.4, 'al norte de los edificios D y E'], 'paso-canchas': [[[-8.5, -11.5], [-11.4, 11.8], [-13.6, 24], [-16.1, 41]], 1.6, 'entre la cancha y los edificios F, G y H']};
for (const [id, [pts, ancho, donde]] of Object.entries(pasos)) { o.grupo(id, {clase: 'observado', fuente: [F.V, 'trazo y medidas aproximados'], que: `Paso de techo rojo ${donde}`}, techado(pts, {ancho, y: 2.7, losa: 'tejaRoja', poste: 'guinda'})); o.despejar(pts, 2); }
await o.guardar('Detalle fino del CICS Santo Tomás. La planta sale de OpenStreetMap y del croquis oficial; entrada, techos, pasos y emblemas siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo.');
