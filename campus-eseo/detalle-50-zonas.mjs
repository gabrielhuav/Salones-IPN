// Detalle fino de la ESEO: escribe detalle-50-zonas.json. Uso: node campus-eseo/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/eseo.py.
import {abrirObra, precolados, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {B: 'Fotos de la ESEO vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('eseo'), {ed} = o, H = 4 * N;
Object.assign(o.materiales, {azoteaPista: {nombre: 'Azotea_beige', color: '#a89a90', sinSombra: true}, pista: {nombre: 'Pista_azotea', color: '#7f8576', sinSombra: true}, muralA: {nombre: 'Mural_amarillo', color: '#e2b93b'}, muralB: {nombre: 'Mural_turquesa', color: '#3f9fb0'}, muralC: {nombre: 'Mural_rosa', color: '#cf6a78'}, muralD: {nombre: 'Mural_azul', color: '#33507f'}, muralE: {nombre: 'Mural_naranja', color: '#d98146'}});
for (const id of ['060', '050']) { // Gobierno y Aulas: precolado gris con columnas salientes y antepechos inclinados
  const e = ed[id], m = {clase: 'observado', fuente: [F.B, 'planta de OpenStreetMap y del plano oficial', F.T]};
  o.cuerpo(e, {...m, que: 'Cuerpo de cuatro niveles'}, {alto: H, muro: 'precoladoGris', pretil: 0.7, remate: 'precoladoGris'});
  o.fachadas(e, {...m, que: 'Columnas anchas, antepechos inclinados y ventana oscura al fondo'}, f => f.rumbo === 'norte' && id === '050' || f.L < 16 ? [] : precolados(f, {pisos: 4}));
}
{ // Nombre en lo alto y mural del testero poniente (sólo manchas de color: no copia la obra)
  const a = [-30.7, 24.3], b = [-0.1, 29.2], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  o.grupo('gobierno-nombre', {marco: [...a, Math.atan2(b[1] - a[1], b[0] - a[0])], edificio: '060', clase: 'observado', fuente: [F.B, 'lugar estimado'], que: 'Nombre de la escuela en lo alto de la fachada'}, [['c', 'precoladoGris', L / 2, 0.5, H - 0.3, L, 0.9, 1.1], ['r', 'ESCUELA SUPERIOR DE ENFERMERIA Y OBSTETRICIA', L / 2, 1, H - 0.1, 22, 0.75, Math.PI / 2, '#3a3d40']]);
  const c = [-28.5, 10.5], l = Math.hypot(a[0] - c[0], a[1] - c[1]), C = 'ABACDEABDCEBAADECBABCDEA', nu = 6, w = l / nu;
  o.grupo('gobierno-mural', {marco: [...c, Math.atan2(a[1] - c[1], a[0] - c[0])], edificio: '060', clase: 'observado', fuente: [F.B, 'sólo manchas de color; no copia la obra'], que: 'Mural de colores en el muro poniente'}, [...C].map((k, i) => { const x = i % nu, y = Math.floor(i / nu), h = H / 4; return ['p', `mural${k}`, [[0.05, y * h], [0.14, y * h], [0.14, (y + 1) * h], [0.05, (y + 1) * h]], x * w, (x + 1) * w]; }));
}
{ // Azotea de Aulas: pista para trotar al norte, tejado rojo al centro
  const O = z => z <= -2.9 ? 14.5 - 7.2 * (z + 53.5) / 50.6 : 7.3 - 5.3 * (z + 2.9) / 16.6, E = z => z <= -0.4 ? 32 - 7.1 * (z + 51.1) / 50.7 : 24.9 - 5.2 * (z + 0.4) / 16.6, m = {edificio: '050', clase: 'observado', fuente: [F.V, F.T]};
  const p = [[O(-50) + 3.4, -50], [E(-48) - 3.4, -47.6], [E(-14) - 3.2, -13.4], [O(-14) + 3.2, -15.6]];
  o.grupo('aulas-pista', {...m, que: 'Pista para trotar sobre la azotea'}, [['s', 'azoteaPista', [[O(-52.6) + 0.4, -52.9], [E(-50.6) - 0.4, -50.4], [E(-8.6) - 0.4, -8.6], [O(-10.4) + 0.4, -10.6]], H + 0.06, 0.05], ['w', 'pista', [...p, p[0]], 1.7, H + 0.13]]);
  o.grupo('aulas-tejado', {...m, que: 'Tejado rojo con franjas claras entre los dos cuerpos'}, [['s', 'tejaRoja', [[O(-9.6) + 0.4, -10], [E(-8) - 0.4, -7.9], [E(9) - 0.4, 9.6], [O(9) + 0.4, 7.2]], H + 0.06, 0.45], ...[-4, 2, 6].map(z => ['k', 'panelBlanco', O(z) + 1, z - 0.8, H + 0.55, E(z) - 1, z + 1.2, H + 0.55, 0.5, 0.12])]);
}
o.grupo('jardin-palmeras', {clase: 'observado', fuente: [F.B, F.V, 'lugar aproximado'], que: 'Palmeras frente a Gobierno'}, [[-25, 31.5], [-18, 33], [-11, 34]].flatMap(([x, z], i) => [['t', 'tronco', x, z, 0, 0.24, 0.17, 5.4 + i * 0.4, 8], ...rango(8, k => { const g = k * Math.PI / 4, y = 5.4 + i * 0.4; return ['k', 'seto', x, z, y, x + 1.9 * Math.cos(g), z + 1.9 * Math.sin(g), y - 0.35 + (k % 2) * 0.8, 0.5, 0.08]; })]));
o.despejar([[-25, 31.5], [-11, 34]], 2.4);
await o.guardar('Detalle fino de la ESEO. La planta sale de OpenStreetMap y del plano oficial; la fachada, el mural y la azotea siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo.');
