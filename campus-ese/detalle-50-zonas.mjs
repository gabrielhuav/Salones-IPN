// Detalle fino de la ESE: escribe detalle-50-zonas.json. Uso: node campus-ese/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/ese.py.
import {abrirObra, cinta, franjas, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos de ese.ipn.mx vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('ese'), {ed} = o;
Object.assign(o.materiales, {blancoTirol: {nombre: 'Muro_blanco_tirol', color: '#ece8df'}, guinda: {nombre: 'Zoclo_guinda', color: '#7a2f41'}, vanoOscuro: {nombre: 'Vano_oscuro', color: '#39424a', roughness: 0.35}, letraDorada: {nombre: 'Letra_dorada', color: '#a8873f'}, aguaAzul: {nombre: 'Agua_fuente', color: '#2f86c8', roughness: 0.25, sinSombra: true}, rampaAzul: {nombre: 'Rampa_azul', color: '#3f8fd0', sinSombra: true}, amarillo: {nombre: 'Murete_amarillo', color: '#e0c02f'}, cantera: {nombre: 'Cantera_gris', color: '#9b978e'}, llaveRoja: {nombre: 'Zona_roja_cancha', color: '#97483f', sinSombra: true}, pinturaBlanca: {nombre: 'Pintura_piso', color: '#dfe3dc', sinSombra: true}, pinturaGris: {nombre: 'Pintura_piso_gris', color: '#8fa39b', sinSombra: true}});
const zoclo = f => ['c', 'guinda', (f.u0 + f.u1) / 2, f.v + f.d * 0.07, 0, f.u1 - f.u0, 0.16, 0.9];
const tri = (v, y, w, h) => ['p', 'vanoOscuro', [[v, y], [v + w, y], [v + w / 2, y + h]], 0.02, 0.1];
{ // Gobierno: muro blanco liso con vanos triangulares, puerta de vidrio y nombre dorado al oriente
  const e = ed['edificio-a'], m = {edificio: e.id, clase: 'observado', fuente: [F.W, 'planta de OpenStreetMap', F.T]}, H = e.pisos * N;
  const NE = [50.1, 57.6], SE = [48.6, 70.7], SO = [0.8, 65.1], g = Math.atan2(SE[1] - SO[1], SE[0] - SO[0]), W = Math.hypot(SE[0] - NE[0], SE[1] - NE[1]), L = Math.hypot(SE[0] - SO[0], SE[1] - SO[1]);
  o.cuerpo(e, {...m, que: 'Cuerpo de muros blancos'}, {muro: 'blancoTirol', pretil: 0.6, remate: 'blancoTirol'});
  o.fachadas(e, {...m, clase: 'analogia', que: 'Zoclo guinda y ventana corrida al norte'}, f => f.rumbo === 'norte' ? [zoclo(f), ...cinta(f, {y0: N, pisos: e.pisos - 1, muro: 'blancoTirol', canto: 'blancoTirol'})] : f.rumbo === 'poniente' ? [zoclo(f)] : []);
  o.grupo('gobierno-oriente', {...m, marco: [...NE, g], fuente: [F.W, 'lado estimado por la foto y el satélite', F.T], que: 'Fachada principal: puerta de vidrio, vanos triangulares y nombre dorado'}, [
    ['c', 'guinda', 0.07, 1.5, 0, 0.16, 3, 0.9], ['c', 'guinda', 0.07, 11, 0, 0.16, W - 8.8 + 0.1, 0.9],
    ['c', 'vanoOscuro', 0.06, 5.9, 0.1, 0.12, 5.4, 2.9], ['c', 'acero', 0.15, 3.3, 0.1, 0.1, 0.1, 2.9, [1, 0, 1, 0, 5, 1.3]], ['c', 'acero', 0.15, 5.9, 2.2, 0.1, 5.4, 0.1],
    tri(9.3, 0.9, 1.9, 2.6), tri(11.1, 0.9, 1.9, 2.6), tri(10.1, 5.3, 1.9, 2.2),
    ['r', 'INSTITUTO POLITECNICO NACIONAL', 0.12, 5.6, 5.7, 7.2, 0.55, 0, '#a8873f'], ['r', 'ESCUELA SUPERIOR DE ECONOMIA', 0.12, 5.6, 4.9, 6.8, 0.55, 0, '#a8873f'],
    ['c', 'concreto', 0.9, 5.9, 0, 1.8, 6.4, 0.12]]);
  o.grupo('gobierno-sur', {...m, clase: 'analogia', marco: [...SE, g + Math.PI / 2], fuente: [F.W, 'la foto sólo muestra el extremo oriente; el resto se repite', F.T], que: 'Vanos triangulares del costado sur y zoclo guinda'}, [['c', 'guinda', 0.07, L / 2, 0, 0.16, L, 0.9], ...rango(7, i => [tri(0.8 + i * 6.7, 0.9, 1.9, 2.6), tri(2.6 + i * 6.7, 0.9, 1.9, 2.6), tri(1.7 + i * 6.7, 5.3, 1.9, 2.2)]).flat()]);
  o.grupo('gobierno-aleros', {...m, clase: 'observado', marco: [...SO, g], fuente: [F.V, F.T], que: 'Dos aleros blancos inclinados al sur'}, [[0.4, 13.5], [32, 37.5]].map(([a, b]) => ['p', 'panelBlanco', [[0.05, 5], [2.6, 4.1], [2.6, 4.3], [0.05, 5.2]], a, b]));
  o.grupo('gobierno-fuente', {...m, marco: [54.4, 60.4, g], fuente: [F.W, 'lugar estimado'], que: 'Fuente redonda con copa de cantera y agua azul'}, [['t', 'cantera', 0, 0, 0, 1.75, 1.75, 0.5, 20], ['t', 'aguaAzul', 0, 0, 0.5, 1.45, 1.45, 0.03, 20], ['t', 'cantera', 0, 0, 0.5, 0.35, 0.22, 0.7, 10], ['t', 'cantera', 0, 0, 1.2, 0.3, 0.55, 0.9, 12]]);
  o.grupo('gobierno-rampa', {...m, marco: [...NE, g], fuente: [F.W, 'lugar estimado'], que: 'Rampa pintada de azul hacia la puerta'}, [['s', 'rampaAzul', [[1.8, 8], [6, 8], [6, 9.5], [1.8, 9.5]], 0.15, 0.03]]);
  o.despejar([[52, 58], [54, 68]], 2.2);
}
{ // Auditorio: remate blanco en arco hacia Gobierno
  const e = ed['edificio-h'], {M, W} = o.rect(e), y = 2 * N, r = W / 2;
  o.grupo('auditorio-arco', {marco: M, edificio: e.id, clase: 'observado', fuente: [F.W, F.V, F.T], que: 'Remate blanco en arco del Auditorio'}, [['p', 'panelBlanco', [[0, y - 0.1], ...rango(9, k => { const a = Math.PI * (1 - k / 8); return [r + r * Math.cos(a), y + 1.9 * Math.sin(a) + 0.1]; }), [W, y - 0.1]], 0.1, 3.2]]);
}
{ // Posgrado: paneles blancos lisos con ventanas corridas y rampa de barandal azul
  const e = ed['edificio-j'], m = {edificio: e.id, clase: 'observado', fuente: [F.W, F.T]};
  o.cuerpo(e, {...m, que: 'Cuerpo de paneles blancos'}, {muro: 'panelBlanco', pretil: 0.8, remate: 'panelBlanco'});
  o.fachadas(e, {...m, que: 'Ventanas corridas entre paneles blancos y juntas de los testeros'}, f => {
    const u = (f.u0 + f.u1) / 2, l = f.u1 - f.u0, j = rango(6, k => ['c', 'junta', u, f.v + f.d * 0.03, 1.7 + k * 1.7, l - 0.2, 0.06, 0.05]);
    return f.L < 20 ? [...j, ['c', 'junta', f.u0 + l / 3, f.v + f.d * 0.03, 0, 0.05, 0.06, 10.2, [2, l / 3]]] : franjas({...f, u0: f.u0 + 3, u1: f.u1 - 3}, {pisos: 3, muro: 'panelBlanco'});
  });
  const {M, W} = o.rect(e);
  o.grupo('posgrado-rampa', {...m, marco: M, fuente: [F.W, 'lugar estimado'], que: 'Rampa con murete amarillo y barandal azul'}, [['s', 'concreto', [[6, W + 0.3], [18, W + 0.3], [18, W + 2.3], [6, W + 2.3]], 0, 0.45], ['c', 'amarillo', 12, W + 2.4, 0, 12.2, 0.2, 0.55], ['t', 'azulAcero', 6, W + 2.4, 0.5, 0.04, 0.04, 1, 6, [9, 1.5]], ['c', 'azulAcero', 12, W + 2.4, 1, 12, 0.06, 0.06, [1, 0, 2, 0.45]], ['r', 'SEPI ESE', 12, W + 0.4, 3.1, 4, 0.6, Math.PI / 2, '#3a3d40']]);
}
{ // Canchas: zonas rojas, franja entre las dos y borde
  const M = [-40.1, -50.51, Math.atan2(1.85, 13.96)], B = 24.72, k = (u, v) => ['s', 'llaveRoja', [[u - 2.45, v], [u + 2.45, v], [u + 2.45, v - 5.8], [u - 2.45, v - 5.8]], 0.149, 0.012];
  o.grupo('canchas-rojo', {marco: M, edificio: 'edificio-i', clase: 'observado', fuente: [F.V, F.T], que: 'Zonas rojas de tiro, franja entre canchas y borde rojo'}, [k(7, -0.6), k(7, -B + 6.4), k(22, -0.6), k(22, -B + 6.4), ['w', 'llaveRoja', [[14.5, 0.2], [14.5, -B - 0.2]], 0.8, 0.15], ['w', 'llaveRoja', [[-0.6, 0.6], [29.6, 0.6], [29.6, -B - 0.6], [-0.6, -B - 0.6], [-0.6, 0.6]], 1.1, 0.14]]);
}
// Estacionamiento de Gobierno: cuatro cuadros pintados con cruz
o.grupo('estacionamiento-marcas', {clase: 'observado', fuente: [F.V, 'lugar y medidas estimados'], que: 'Cuatro cuadros pintados en el asfalto, cada uno con una cruz'}, [[-34.2, 60.1], [-17.1, 62.9], [-30, 76.6], [-13.8, 79.2]].flatMap(([x, z]) => { const p = (a, b, c, d) => [[x + a, z + b], [x + c, z + b], [x + c, z + d], [x + a, z + d]]; return [['s', 'pinturaBlanca', p(-1.7, -1.7, 1.7, 1.7), 0.155, 0.01], ['s', 'pinturaGris', p(-1.4, -1.4, 1.4, 1.4), 0.17, 0.01], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ['s', 'pinturaBlanca', p(i * 0.75 - 0.4, j * 0.75 - 0.4, i * 0.75 + 0.4, j * 0.75 + 0.4), 0.185, 0.01])]; }));
await o.guardar('Detalle fino de la ESE. La planta sale de OpenStreetMap y del plano oficial; fachadas, fuente, canchas y pintura siguen fotos públicas y la vista satelital, con medidas y lugares estimados. Sin levantamiento de campo.');
