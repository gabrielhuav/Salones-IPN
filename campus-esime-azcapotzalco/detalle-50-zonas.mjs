// Detalle fino de la ESIME Azcapotzalco: escribe detalle-50-zonas.json. Uso: node campus-esime-azcapotzalco/detalle-50-zonas.mjs
// Edificios, anexos y acceso se dibujan en generador-planteles/detalle-esime-azcapotzalco.js; aquí va lo que se agregó en la revisión de 100 zonas.
import {abrirObra, aMundo, letrasBloque, rango} from '../generador-planteles/piezas-fachada.mjs';

const F = {V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', W: 'Fotos de la escuela vistas en Bing Imágenes, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('esime-azcapotzalco'), {ed} = o, PI = Math.PI;
Object.assign(o.materiales, {
  lavanda: {nombre: 'Piso_lavanda', color: '#8b8aa3', sinSombra: true}, letra: {nombre: 'Letras_blancas', color: '#f1f0ec'}, corazon: {nombre: 'Corazon_rojo', color: '#b3262b'}, base: {nombre: 'Base_letras', color: '#a9a49a'},
  muralFondo: {nombre: 'Mural_fondo', color: '#8a4a3a'}, muralOcre: {nombre: 'Mural_ocre', color: '#c08f45'}, muralAzul: {nombre: 'Mural_azul', color: '#4a7686'}, muralClaro: {nombre: 'Mural_claro', color: '#d3c6ab'}, amarillo: {nombre: 'Pintura_amarilla', color: '#c9a23c', sinSombra: true},
});

// Andadores color lavanda del patio norponiente
o.grupo('andadores-lavanda', {clase: 'observado', fuente: [F.V, F.T], que: 'Andadores color lavanda alrededor del patio, junto a la torre'}, [
  ['w', 'lavanda', [[-95, -122.6], [-83, -124.2], [-75.4, -123.4]], 2.4, 0.13], ['w', 'lavanda', [[-75.4, -127.6], [-75.6, -104.4]], 2.3, 0.135], ['w', 'lavanda', [[-74.6, -103.4], [-60.4, -101.9]], 2.6, 0.13],
]);
{ // Letras de la escuela frente a la plaza del Edificio 1
  const {M} = o.rect(ed['edificio-1']), h = 1.7;
  o.grupo('letras-esime', {marco: M, clase: 'observado', fuente: [F.W, 'lugar aproximado: la foto sólo muestra las palmas y el Edificio 1 detrás', F.T], que: 'Letras blancas ESIME con un corazón rojo en el jardín del Edificio 1'}, [
    ['c', 'base', 25.4, 27, 0, 12.4, 1.1, 0.35], ...letrasBloque('ESIME', {eje: 'u', u: 21.6, v: 27, y: 0.35, alto: h, ancho: 1.15, paso: 1.75, material: 'letra'}),
  ]);
  const pts = rango(24, i => { const a = i * PI / 12; return [0.055 * 16 * Math.sin(a) ** 3, 1.35 + 0.055 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
  o.grupo('letras-corazon', {marco: [...aMundo(M, 20, 27), M[2] + PI / 2], clase: 'observado', fuente: [F.W, F.T], que: 'Corazón rojo junto a las letras'}, [['p', 'corazon', pts, -0.2, 0.2]]);
  o.despejar([[38, -88], [40, -100]], 2.4);
}
{ // Mural del costado norte del Edificio 10
  const {M, L, W} = o.rect(ed['edificio-10']), u = L + 0.3, m = W / 2;
  o.grupo('edificio-10-mural', {marco: M, clase: 'observado', fuente: [F.W, 'sin copiar el mural: sólo manchas de color', F.T], que: 'Mural de colores en el costado norte del Edificio 10'}, [
    ['c', 'muralFondo', u, m, 0, 0.3, W - 1.6, 12.6], ['c', 'muralOcre', u + 0.14, m - 1.6, 1.2, 0.08, 3.4, 3.2], ['c', 'muralAzul', u + 0.14, m + 2, 3.6, 0.08, 3, 4.6], ['c', 'muralClaro', u + 0.14, m - 1.2, 5.6, 0.08, 2.6, 5], ['c', 'muralOcre', u + 0.14, m + 1.8, 9.2, 0.08, 3.6, 2.4], ['c', 'muralAzul', u + 0.14, m - 2.9, 9.6, 0.08, 1.8, 2],
  ]);
  o.grupo('edificio-10-cruce', {marco: M, clase: 'observado', fuente: [F.W, F.T], que: 'Franjas amarillas del cruce frente al mural'}, [['c', 'amarillo', L + 6.2, -1.2, 0.13, 3, 0.5, 0.012, [1, 0, 1, 0, 9, 1.4]]]);
}
await o.guardar('Detalle de la ESIME Azcapotzalco: andadores lavanda, letras de la escuela, mural del Edificio 10 y cruce amarillo.');
