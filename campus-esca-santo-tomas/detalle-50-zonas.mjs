// Detalle fino de la ESCA Santo Tomás: escribe detalle-50-zonas.json. Uso: node campus-esca-santo-tomas/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/esca_santo_tomas.py.
import {abrirObra, cinta, torreEscalera, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {B: 'Fotos de la ESCA Santo Tomás vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', O: 'OpenStreetMap (planta)', T: 'medidas estimadas'};
const o = await abrirObra('esca-santo-tomas'), {ed, base} = o;
o.materiales.rojoCurva = {nombre: 'Cubierta_curva_roja', color: '#94554a'};

{ // Edificio C: tres niveles blancos con ventana corrida oscura, aleros y el nombre de la escuela
  const e = ed['edificio-c'], H = 3 * N, m = {clase: 'observado', fuente: [F.B, F.V, F.O]};
  o.cuerpo(e, {...m, que: 'Cuerpo de tres niveles, frente recto y curva al oriente'}, {alto: H, muro: 'panelBlanco', pretil: 0.9, remate: 'panelBlanco'});
  o.fachadas(e, {...m, que: 'Antepechos blancos, ventana corrida oscura y aleros blancos en cada piso'}, f => [...cinta(f, {pisos: 3, vano: 5, mod: 3, muro: 'panelBlanco', travesano: 0, columna: 0.2}), ...(f.L > 6 ? [['c', 'panelBlanco', (f.u0 + f.u1) / 2, f.v + f.d * 0.5, N - 0.18, f.L, 1, 0.18, [1, 0, 3, N]]] : [])]);
  const c = e.poligonos[1].exterior; o.grupo('edificio-c-curva-techo', {edificio: e.id, clase: 'observado', fuente: [F.V, F.O], que: 'Cubierta roja en la curva que une C con A y B'}, [['s', 'rojoCurva', c, H + 0.06, 0.05]]);
  // Marco del frente sur: u de poniente a oriente, v hacia el estacionamiento
  const [a, b] = [e.poligonos[0].exterior[2], e.poligonos[0].exterior[3]], M = [...a, Math.atan2(b[1] - a[1], b[0] - a[0])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = {marco: M, edificio: e.id, clase: 'observado'};
  o.grupo('edificio-c-nombre', {...g, fuente: [F.B, 'lugar estimado'], que: 'Nombre de la escuela en el antepecho y las siglas IPN arriba'}, [['r', 'ESCUELA SUPERIOR DE COMERCIO Y ADMINISTRACIÓN', L * 0.62, 1.12, 2 * N + 0.12, 21, 0.85, Math.PI / 2, '#2c2c2e'], ['r', 'I P N', L * 0.62, 0.3, H + 0.05, 5, 0.8, Math.PI / 2, '#2c2c2e']]);
  // Torre de escalera de la entrada, donde Overture detecta un cuerpo saliente, y otra en la unión con la curva
  const q = base.edificios.find(x => /18cf3a9a/.test(x.id)), cen = q.poligonos[0].exterior.reduce((s, p, _, l) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length], [0, 0]), u1 = (cen[0] - M[0]) * Math.cos(M[2]) + (cen[1] - M[1]) * Math.sin(M[2]);
  o.propios.add(q.id);
  o.grupo('torre-entrada', {...g, edificio: q.id, fuente: [F.B, F.V, F.T], que: 'Escalera abierta entre dos muros morados inclinados, con emblema dorado'}, [...torreEscalera({u: u1}), ['t', 'dorado', u1 - 3.95, 2.3, 3 * N - 1.3, 0.05, 0.05, 0.01, 6], ['c', 'dorado', u1 - 3.85, 2.3, 3 * N - 1.1, 0.12, 1.5, 1.9]]);
  o.grupo('torre-oriente', {...g, fuente: [F.V, F.B, F.T], que: 'Segunda escalera entre muros morados, en la unión con la curva'}, torreEscalera({u: L - 2.5, ancho: 5}));
  o.grupo('seto-frente', {...g, fuente: [F.B, F.V, F.T], que: 'Seto alto recortado frente a la planta baja'}, [['c', 'seto', (u1 + L) / 2 - 1, 3.4, 0, L - u1 - 16, 2, 3.4], ['t', 'seto', u1 + 6.4, 5.2, 0, 0.8, 0.5, 1.3, 8, [9, (L - u1 - 18) / 8]]]);
  for (const u of rango(8, i => u1 + 5 + i * 6)) { const x = M[0] + u * Math.cos(M[2]) - 3.4 * Math.sin(M[2]), z = M[1] + u * Math.sin(M[2]) + 3.4 * Math.cos(M[2]); o.claros.push([x - 3, z - 2.4, x + 3, z + 2.4]); }
}
for (const [id, vecino] of [['cuerpo-b-a', 'edificio-a'], ['cuerpo-patio', 'edificio-b']]) { // Torres de escalera pegadas al poniente de A y B, con el muro inclinado hacia el sur
  const e = ed[id], R = o.rect(e), g = {marco: R.M, edificio: id, clase: 'observado', fuente: [F.V, F.B, F.T]}; let {M, L, W} = R; if (Math.abs(M[2]) < Math.PI / 4) { M = [M[0] + L * Math.cos(M[2]), M[1] + L * Math.sin(M[2]), M[2] + Math.PI / 2]; [L, W] = [W, L]; } // u hacia el sur
  o.propios.add(id);
  const H = 3 * N + 1; o.grupo(`${id}-escalera`, {...g, marco: M, que: `Torre de escalera de muros morados junto al ${ed[vecino].nombre}`}, [['c', 'muroMorado', 0.3, W / 2, 0, 0.5, W, H], ['p', 'muroMorado', [[0, 0], [W, 0], [W, H], [0, H]], L - 1.6, L - 1.1], ['c', 'tejaRoja', (L - 1.2) / 2, W / 2, H, L - 0.8, W + 0.3, 0.2], ...rango(3, k => ['c', 'panelBlanco', (L - 1.2) / 2, W / 2, (k + 1) * N - 0.2, L - 1.8, W, 0.2]), ...rango(3, k => ['c', 'panelBlanco', (L - 1.2) / 2, 0.1, k * N + 0.05, L - 1.8, 0.1, 1]), ...rango(3, k => ['k', 'panelBlanco', 1, W / 2, k * N + 0.1, L - 2.2, W / 2, (k + 1) * N - 0.1, 0.25, W * 0.4])]);
}
{ // Biblioteca y auditorio: tragaluces redondos sobre la azotea
  const {M, L, W} = o.rect(ed.biblioteca), y = 4.4 + 0.1; o.grupo('biblioteca-tragaluces', {marco: M, edificio: 'biblioteca', clase: 'observado', fuente: [F.V, 'número y lugar aproximados'], que: 'Tragaluces blancos sobre la azotea roja'}, [['t', 'panelBlanco', L * 0.18, W * 0.22, y, 0.5, 0.35, 0.35, 10, [4, L * 0.21, 1, 0, 3, W * 0.28]]]);
}
{ // Arbolado denso entre el estacionamiento y la calle Manuel Carpio
  const S = []; for (let i = 0; i < 13; i++) { const x = -73 + i * 5.6, z = 78.6 + (x + 73) * 0.127 + (i % 2 ? 1.6 : -1.2), h = 4.4 + (i * 5 % 4) * 0.6; if (Math.abs(x - 6) < 7) continue; S.push(['t', 'tronco', x, z, 0, 0.24, 0.16, h, 7], ['t', 'follaje', x, z, h - 1.4, 2.2, 3.5, 1.9, 8], ['t', 'follaje', x, z, h + 0.5, 3.5, 1.3, 2.4, 8]); }
  o.materiales.follaje = {nombre: 'Copas', color: '#4d7a44'};
  o.grupo('arboleda-carpio', {clase: 'observado', fuente: [F.V, 'árboles repartidos a modo de ilustración'], que: 'Masa de árboles entre el estacionamiento y la calle Manuel Carpio'}, S);
}
{ // Acceso: caseta redonda blanca con franja guinda y emblema, y cubiertas ligeras a los lados
  const G = [-85.6, 76.2, 0.16], m = {marco: G, clase: 'observado', fuente: [F.B, 'lugar y tamaño estimados'], que: 'Caseta redonda blanca con franja guinda, emblema y cubiertas ligeras'};
  o.grupo('acceso-caseta-redonda', m, [['t', 'panelBlanco', 0, 0, 0, 1.7, 1.7, 2.9, 24], ['t', 'cejaRoja', 0, 0, 2.9, 1.9, 1.9, 0.75, 24], ['r', 'ESCA', 0, 1.95, 2.98, 2.2, 0.55, Math.PI / 2, '#ffffff'], ['c', 'panelBlanco', 0, 1.7, 1, 0.9, 0.1, 1.2], ['c', 'emblema', 0, 1.76, 1.15, 0.6, 0.06, 0.8]]);
  o.despejar([[-85.6, 76.2], [-85.5, 76.2]], 3);
}
await o.guardar('Detalle fino de la ESCA Santo Tomás. La planta sale de OpenStreetMap y Overture; fachada, torres de escalera y entrada siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo.');
