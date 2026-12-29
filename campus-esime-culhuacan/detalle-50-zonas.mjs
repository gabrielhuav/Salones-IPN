// Detalle fino de la ESIME Culhuacán: escribe detalle-50-zonas.json. Uso: node campus-esime-culhuacan/detalle-50-zonas.mjs
// El resto del plantel se dibuja desde campus-esime-culhuacan/detalle/; aquí va lo que se agregó en la revisión de 100 zonas.
import {abrirObra, letrasBloque} from '../generador-planteles/piezas-fachada.mjs';

const o = await abrirObra('esime-culhuacan');
Object.assign(o.materiales, {acero: {nombre: 'Letras_metalicas', color: '#b4bbc0', roughness: 0.35, metalness: 0.5}, base: {nombre: 'Base_letras', color: '#a9a49a'}});
o.grupo('letras-esime', {marco: [58.5, 203.4, -0.55], clase: 'observado', fuente: ['Foto de la plaza vista en Bing Imágenes, sólo para mirar', 'lugar y medidas estimadas'], que: 'Letras metálicas ESIME en la plaza cívica, frente a Gobierno'}, [
  ['c', 'base', 4.9, 0, 0.1, 12.2, 1.3, 0.12], ...letrasBloque('ESIME', {eje: 'u', u: 0, v: 0, y: 0.2, alto: 2.4, ancho: 1.6, paso: 2.3, g: 0.45, fondo: 0.6, material: 'acero'}),
]);
o.despejar([[57, 204.5], [67, 198.5]], 2.4);
await o.guardar('Detalle de la ESIME Culhuacán: letras metálicas de la plaza cívica.');
