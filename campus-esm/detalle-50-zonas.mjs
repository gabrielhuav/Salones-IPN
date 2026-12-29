// Detalle fino de la ESM: escribe detalle-50-zonas.json. Uso: node campus-esm/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/esm.py.
import {abrirObra, aLocal, dosAguas, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {B: 'Fotos de la ESM vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('esm'), {ed} = o;
o.materiales.navAlta = {nombre: 'Cubierta_nave_viva', color: '#a5463c'};
o.materiales.nervioOscuro = {nombre: 'Nervadura_oscura', color: '#6b382f'};
{ // Gobierno: muro blanco inclinado sobre la entrada, con el nombre y el emblema
  const [a, b] = [[-63.7, 2.1], [-71.5, 35.7]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = [...a, Math.atan2(b[1] - a[1], b[0] - a[0])], H = 4 * N, m = {marco: M, edificio: '004', clase: 'observado', fuente: [F.B, F.T]};
  o.grupo('gobierno-muro-inclinado', {...m, que: 'Muro blanco ciego que se inclina hacia afuera, encima de la entrada'}, [['p', 'panelBlanco', [[0, 3.3], [0.5, 3.3], [2.3, H + 0.8], [0, H + 0.8]], 0, L]]);
  const inc = Math.atan2(1.8, H - 2.5), v = y => 0.5 + (y - 3.3) * Math.tan(inc) + 0.12;
  o.grupo('gobierno-nombre', {...m, que: 'Nombre de la escuela en letras doradas y emblema redondo'}, [['r', 'ESCUELA SUPERIOR', L * 0.55, v(7.4), 6.4, 11, 1, Math.PI / 2, '#8a6a2c'], ['r', 'DE', L * 0.55, v(6.1), 5.2, 1.6, 0.9, Math.PI / 2, '#8a6a2c'], ['r', 'MEDICINA', L * 0.55, v(5), 4, 6.4, 1, Math.PI / 2, '#8a6a2c'], ['r', 'IPN', L * 0.2, v(5), 4, 2.4, 1, Math.PI / 2, '#8a6a2c'],
    ...rango(9, k => { const t = -1 + (k + 0.5) * 2 / 9, y = 11.1 + t * 2; return ['c', 'lamaGris', L * 0.2, v(y) - 0.05, y - 0.23, 4 * Math.sqrt(1 - t * t), 0.12, 0.46]; })]);
  o.grupo('gobierno-entrada', {...m, que: 'Planta baja remetida con cancel oscuro, marco cobrizo y columnas blancas'}, [['c', 'vidrio', L / 2, 0.12, 0.1, L - 2, 0.14, 2.9], ['c', 'rojoAcero', L * 0.5 - 4, 0.24, 0, 0.35, 0.25, 3.1, [2, 8]], ['c', 'rojoAcero', L * 0.5, 0.24, 2.75, 8.3, 0.25, 0.35], ['c', 'acero', 1.2, 0.2, 0.1, 0.08, 0.1, 2.9, [Math.floor(L / 1.6), 1.6]], ['c', 'posteBlanco', L * 0.5 - 6, 2.4, 0, 0.45, 0.45, 3.1, [3, 6]], ['c', 'panelBlanco', L * 0.5, 1.7, 3.05, 17, 3.4, 0.28]]);
  o.grupo('gobierno-domos', {edificio: '004', clase: 'observado', fuente: [F.V, F.T], marco: [-44.4, 15.5, 0.23], que: 'Tragaluz de vidrio y pérgola sobre la azotea'}, [['t', 'domo', -1, 0, H + 0.1, 5.6, 0.3, 1.5, 4], ['c', 'panelBlanco', 19, 0, H + 0.1, 9.5, 0.3, 0.7, [1, 0, 1, 0, 8, 1.1]]]);
}
{ // Auditorio: cubierta roja en abanico con nervaduras
  const e = ed['008'], c = [-4.4, 5], P = e.poligonos[0].exterior, H = 2 * N, m = {edificio: e.id, clase: 'observado', fuente: [F.V, 'planta de OpenStreetMap']};
  o.cuerpo(e, {...m, que: 'Cuerpo en abanico'}, {alto: H, muro: 'panelBlanco', pretil: 0.4, remate: 'rojoNervio'});
  const arco = [[-20.6, -21.2], [-12.3, -23.5], [-3.9, -25.8], [4.6, -28.1], [13.2, -30.3], [15.8, -25.5], [20.2, -21.9]];
  o.grupo('auditorio-nervaduras', {...m, que: 'Nervaduras rojas que se abren desde la entrada'}, arco.map(p => ['k', 'nervioOscuro', ...c, H + 0.1, ...p, H + 0.1, 0.5, 0.75]));
  o.fachadas(e, {...m, clase: 'analogia', que: 'Muros claros con puertas de vidrio al poniente'}, f => f.rumbo === 'poniente' && f.L > 8 ? [['c', 'vidrio', (f.u0 + f.u1) / 2, f.v + f.d * 0.1, 0.1, f.L - 1, 0.14, 2.7]] : []);
}
{ // Bioterio: nave central roja más alta
  const e = ed['009'], R = o.rect(e), M = [66, 9.6, Math.atan2(39.8, -8.8)]; o.grupo('bioterio-nave', {marco: [...[69.4, -11.6], M[2]], edificio: e.id, clase: 'observado', fuente: [F.V, F.T], que: 'Nave central más alta, de lámina roja'}, dosAguas({u0: 0, u1: 27, v0: -1, v1: 8}, {bajo: 5.2, alto: 6.4, techo: 'navAlta', muro: 'muro', nervio: 'rojoNervio', paso: 2.4}));
  o.grupo('bioterio-nave-muros', {marco: [69.4, -11.6, M[2]], edificio: e.id, clase: 'analogia', fuente: [F.V], que: 'Muros de la nave central'}, [['c', 'muro', 13.5, 3.5, 4.5, 26.6, 8.6, 0.75]]);
}
o.grupo('posgrado-paneles', {marco: [4, 39.5, 0.23], edificio: '071', clase: 'observado', fuente: [F.V, F.T], que: 'Rejilla metálica y equipos sobre la azotea'}, [['c', 'lamaGris', 2.4, 0, 4 * N + 0.9, 5, 9, 0.12], ['c', 'acero', 0, -4.3, 4 * N, 0.14, 0.14, 0.9, [2, 4.8, 1, 0, 2, 8.6]], ['c', 'metal', -8, -8, 4 * N, 2.2, 1.6, 1.3, [3, 3.6]], ['c', 'metal', 10, 2, 4 * N, 1.8, 2.4, 1.4, [2, 3]]]);
await o.guardar('Detalle fino de la ESM. La planta sale de OpenStreetMap, Overture y el plano oficial; el muro inclinado, la cubierta del auditorio y las azoteas siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo.');
