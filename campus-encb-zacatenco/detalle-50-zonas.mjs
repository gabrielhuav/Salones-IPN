// Detalle fino de la ENCB Zacatenco: escribe detalle-50-zonas.json. Uso: node campus-encb-zacatenco/detalle-50-zonas.mjs
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {abrirObra, cinta, ciego, toldos, prefabricado, tramoCorto, cafeteria, palapa, pasosTechados, cuatroAguas, intervalos, franjas, rango, aLocal, aMundo, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  C: 'Croquis oficial de la ENCB (agosto de 2026)', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', O: 'OpenStreetMap (planta y niveles)', B: 'Foto de obra del comunicado 191 de 2019 del IPN (estructura de acero rojiza)', J: 'La Jornada, 1 de octubre de 2016 (dos niveles, elevador y cuarto de máquinas)', S: 'no se encontró foto de la fachada terminada', G: 'Fotos de la ENCB Zacatenco vistas en Bing Imágenes, sólo para mirar', T: 'medidas estimadas',
};
const o = await abrirObra('encb-zacatenco'), {ed, base} = o;

for (const id of ['edificio-14', 'edificio-15']) { // Gemelos: dos barras paralelas de tres niveles, patio abierto al centro y una torre redondeada en cada extremo
  const e = ed[id], p = e.poligonos[0].exterior, a = p[0], z = p.at(-1), g = Math.atan2(z[1] - a[1], z[0] - a[0]), M = [...a, g], H = 3 * N, m = {marco: M, edificio: id, clase: 'observado', fuente: [F.V, F.G, F.O]};
  const caja = (u0, u1, v0, v1) => ({exterior: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(q => aMundo(M, ...q)), interiores: []}), x = {...e, poligonos: [caja(0, 58.2, 0, 15.8), caja(-7.9, 49.5, 26.6, 42.9)]};
  o.cuerpo(x, {...m, que: 'Dos barras paralelas de tres niveles con patio abierto entre ellas'}, {alto: H, muro: 'concretoClaro', pretil: 0.7});
  o.fachadas(x, {...m, que: 'Muros claros con ventanas corridas remetidas y testeros lisos'}, f => franjas(f, {pisos: 3, vano: f.L < 18 ? 40 : 7.2, ...(f.L < 18 ? {alto: 0.02} : {})}));
  const r = 5.4, vc = 21.2, S = [], torre = (c0, c1, techo, domo) => {
    const q = [...rango(13, i => { const t = Math.PI / 2 + Math.PI * i / 12; return [c0 + r * Math.cos(t), vc + r * Math.sin(t)]; }), ...rango(13, i => { const t = -Math.PI / 2 + Math.PI * i / 12; return [c1 + r * Math.cos(t), vc + r * Math.sin(t)]; })];
    S.push(['s', 'concretoClaro', q, 0, H + 0.9], ['s', techo, q.map(([u, v]) => [(u - (c0 + c1) / 2) * 0.95 + (c0 + c1) / 2, (v - vc) * 0.93 + vc]), H + 0.9, 0.06], ['t', 'vidrio', domo, vc, H + 0.95, 2.5, 2.1, 0.55, 16], ['t', 'vidrio', domo, vc, H + 1.5, 2.1, 0.7, 0.6, 16]);
    const s0 = domo === c0 ? Math.PI : 0; // ventanillas verticales en el lado curvo que da hacia fuera
    for (const t of [-0.9, -0.45, 0, 0.45, 0.9]) for (let f = 0; f < 3; f++) { const [w, A] = [0.055, s0 + t], P = (k, R) => [domo + R * Math.cos(A + k), vc + R * Math.sin(A + k)]; S.push(['s', 'vidrio', [P(-w, r), P(w, r), P(w, r + 0.1), P(-w, r + 0.1)], f * N + 0.9, 1.7]); }
  };
  torre(-1.9, 5.1, id === 'edificio-14' ? 'tejaRoja' : 'rosaTecho', -1.9); torre(45.4, 52.4, id === 'edificio-14' ? 'laminaCrema' : 'rosaTecho', 52.4);
  o.grupo(`${id}-torres`, {...m, que: 'Torres de planta redondeada en los extremos del patio, con domo de vidrio y ventanillas'}, S);
  o.grupo(`${id}-patio`, {...m, fuente: [F.V, F.T], que: 'Patio de concreto abierto con pasillos en cada nivel del lado sur'}, [['s', 'pisoPatio', [[10.5, 15.8], [40, 15.8], [40, 26.6], [10.5, 26.6]], 0.05, 0.06], ['c', 'concreto', 25.2, 25.4, N - 0.15, 29.4, 2.4, 0.2, [1, 0, 2, N]], ['c', 'concretoClaro', 25.2, 24.25, N + 0.05, 29.4, 0.12, 0.95, [1, 0, 2, N]], ['t', 'concreto', 11.5, 24.5, 0, 0.18, 0.18, 2 * N, 8, [5, 6.8]]]);
  for (const u of [14, 20, 26, 32, 37]) { const q = aMundo(M, u, 21.2); o.claros.push([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5]); }
  if (id === 'edificio-14') {
    cuatroAguas(o, `${id}-carpa`, M, {u: 25.4, v: 18.9, lado: 4.6, y: 3, alto: 0.9, mat: 'carpa'}, {...m, fuente: [F.V, F.T], que: 'Carpa blanca en el patio'});
    o.grupo(`${id}-sombrillas`, {...m, fuente: [F.V, F.T], que: 'Sombrillas claras en el patio'}, [[17.8, 22.6], [29.3, 22.6]].flatMap(([u, v]) => palapa(u, v, {r: 1.5, techo: 'toldo'})));
    o.grupo(`${id}-techo-rojizo`, {...m, fuente: [F.V, F.T], que: 'Tramo de azotea más rojizo al oriente'}, [['s', 'tejaRoja', [[34, 5], [57, 5], [57, 15.3], [34, 15.3]], H + 0.05, 0.05]]);
  }
  o.entradas(e, {...m, clase: 'ilustrativo', que: 'Entrada donde llega el andador'}, {marco: 'lamaGris'});
  o.grupo(`${id}-equipo`, {...m, clase: 'observado', fuente: [F.V, F.T], que: 'Equipos y ductos repartidos en las azoteas'}, [['c', 'remate', 12, 6, H + 0.05, 1.8, 1.4, 1, [4, 11.5]], ['c', 'lamaGris', 20, 9, H + 0.05, 2.4, 1, 0.8, [3, 9]], ['c', 'remate', 3, 31, H + 0.05, 1.6, 1.2, 0.9, [5, 10]], ['t', 'metal', 18, 36, H, 0.22, 0.22, 1.6, 8, [6, 4.6]]]);
}
{ // Farmacia y Fisiología: concreto claro, ventanas remetidas y esquina redondeada y ciega con el nombre
  const e = ed['edificio-7'], m = {clase: 'observado', fuente: [F.G, F.V, F.O]}, H = 3 * N, q = e.poligonos[0].exterior.slice(), k = 6, V = q[k], un = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const w = un(V, q[k - 1]), s = un(V, q[k + 1]), r = 7, C = [V[0] + r * (w[0] + s[0]), V[1] + r * (w[1] + s[1])], arco = rango(9, i => { const t = Math.PI / 2 * i / 8; return [C[0] - r * (s[0] * Math.cos(t) + w[0] * Math.sin(t)), C[1] - r * (s[1] * Math.cos(t) + w[1] * Math.sin(t))]; });
  const x = {...e, poligonos: [{exterior: [...q.slice(0, k), ...arco, ...q.slice(k + 1)], interiores: []}]};
  o.cuerpo(x, {...m, que: 'Edificio de cuatro alas y tres niveles, con la esquina surponiente redondeada'}, {alto: H, muro: 'concretoClaro', pretil: 0.7});
  o.fachadas(x, {...m, que: 'Muros de concreto claro con ventanas corridas remetidas'}, f => franjas(f, {pisos: 3}));
  const n = un([0, 0], [-(s[0] + w[0]), -(s[1] + w[1])]), G = [C[0] + n[0] * (r + 0.02), C[1] + n[1] * (r + 0.02), Math.atan2(-n[0], n[1])]; // +v mira hacia fuera
  o.grupo('edificio-7-esquina', {marco: G, edificio: e.id, clase: 'observado', fuente: [F.G, F.V, F.T], que: 'Esquina ciega con el nombre Farmacia, ocho ventanas redondas y borde curvo en la azotea'}, [['r', 'FARMACIA', 0, 0.14, H - 4.4, 5, 1, Math.PI / 2, '#3a3a3a'], ...rango(4, i => -1.65 + i * 1.1).flatMap(u => [[H - 1.6], [1.5]].map(([y]) => ['c', 'negro', u, -0.05 - u * u * 0.07, y, 0.46, 0.3, 0.46]))]);
  o.grupo('edificio-7-equipo', {marco: [...C, 0], edificio: e.id, clase: 'observado', fuente: [F.V, F.T], que: 'Disco alto en la azotea de la esquina'}, [['t', 'rosaTecho', 0, 0, H + 0.05, 6.6, 6.6, 0.35, 28]]);
  o.entradas(e, {...m, clase: 'ilustrativo', que: 'Entrada donde llega el andador'}, {marco: 'lamaGris'}); o.equipo(e, {alto: H, extractores: 10});
}
{ // Ingeniería Bioquímica: dos niveles; la nota de prensa menciona cuarto de máquinas, vapor y gases
  const e = ed['edificio-33'], m = {clase: 'ilustrativo', fuente: [F.O, F.J, F.S]}, H = 2 * N;
  o.cuerpo(e, {...m, que: 'Edificio de dos niveles de laboratorios y plantas piloto'}, {alto: H, muro: 'panelBlanco'});
  o.fachadas(e, {...m, que: 'Ventana corrida, antepechos claros y toldos al sur'}, f => [...cinta(f, {pisos: 2, vano: 6, mod: 5, muro: 'panelBlanco'}), ...(f.rumbo === 'sur' && f.L > 9 ? toldos(f, {pisos: 2, vano: 6}) : [])], {corto: tramoCorto({pisos: 2, muro: 'panelBlanco'})});
  o.entradas(e, {...m, que: 'Entrada donde llega el andador'}); o.equipo(e, {alto: H, extractores: 10});
  const {M, L, W} = o.rect(e); o.grupo('edificio-33-maquinas', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.J, 'posición supuesta'], que: 'Equipos de vapor, vacío y aire en la azotea'}, [['c', 'lamaGris', L * 0.42, W * 0.35, H, 2.6, 1.6, 1.7, [4, 3.6]], ['t', 'metal', L * 0.42, W * 0.6, H, 0.3, 0.3, 3, 8, [2, 3.6]], ['k', 'metal', L * 0.4, W * 0.48, H + 0.4, L * 0.72, W * 0.48, H + 0.4, 0.35, 0.35]]);
}
{ // Servicios 8 a 13: locales con puerta hacia el patio
  const e = ed['servicios-8-13'], m = {clase: 'ilustrativo', fuente: [F.C, F.O, F.S]};
  o.cuerpo(e, {...m, que: 'Bloque bajo de servicios'}, {alto: 3.6, muro: 'blockCrema', pretil: 0.35});
  o.fachadas(e, {...m, que: 'Muro de block con puertas metálicas y ventila alta por local'}, f => { const n = Math.max(1, Math.round(f.L / 5)), b = f.L / n; return [...ciego(f, {piso: 3.6, muro: 'blockCrema', marco: 'lamaGris'}), ['c', 'puerta', f.u0 + b * 0.35, f.v + f.d * 0.1, 0.05, 1.8, 0.08, 2.3, [n, b]], ['c', 'vidrio', f.u0 + b * 0.75, f.v + f.d * 0.1, 1.9, b * 0.3, 0.08, 0.7, [n, b]]]; });
  o.equipo(e, {alto: 3.6, extractores: 2});
}
cafeteria(o, ed['cafeteria-3'], {clase: 'ilustrativo', fuente: [F.C, F.O, F.S]}, {mesas: 3});
for (const e of base.edificios.filter(x => /^(aula-|cae-19|sseis-20|aulas-21)/.test(x.id))) { // Aulas provisionales
  const R = o.rect(e), fr = o.frente(R), aulas = e.id.startsWith('aulas-21') ? 3 : 1; o.propios.add(e.id);
  o.grupo(`${e.id}-modulo`, {marco: R.M, edificio: e.id, clase: 'analogia', fuente: [F.C, F.O, 'el croquis las llama provisionales; la forma sigue la de las aulas externas de la ESIT'], que: 'Módulo provisional de un nivel con techo de lámina'}, [...prefabricado(R, {aulas, frente: fr, marco: 'lamaGris', zocalo: 'concreto'}), ...rango(aulas, i => ['r', aulas > 1 ? String(21 + i) : (e.nombre.match(/^\d+/)?.[0] ?? e.corto), R.L * (i + 0.82) / aulas, fr > 0 ? R.W + 0.12 : -0.12, 2.25, 0.9, 0.45, fr * Math.PI / 2, '#ffffff', '#2c6b3f'])]);
}
for (const id of ['palapas-4', 'palapas-5']) { // Sombrillas con mesa, una por huella
  const e = ed[id], p = e.poligonos.map(q => { const a = q.exterior; return [a.reduce((s, x) => s + x[0], 0) / a.length, a.reduce((s, x) => s + x[1], 0) / a.length]; }); o.propios.add(id);
  o.grupo(`${id}-mesas`, {edificio: id, clase: 'observado', fuente: [F.C, F.O], que: 'Palapas con mesa y bancos en cada huella de OSM'}, p.flatMap(([x, z]) => palapa(x, z, {r: 1.8, techo: id === 'palapas-5' ? 'carpa' : 'toldo'}))); for (const [x, z] of p) o.despejar([[x, z], [x + 0.1, z]], 1.8);
}
{ // Entrada: cubierta ondulada con banda dorada, columnas gruesas, muro curvo con el nombre y piso de losetas
  const e = ed['portico-entrada'], a = e.poligonos[0].exterior, c = [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length], G = [...c, 0.43], p = a.map(q => aLocal(G, q)), m = {marco: G, edificio: e.id, clase: 'observado', fuente: [F.G, F.V, F.O, F.T]}; o.propios.add(e.id);
  o.grupo('portico-entrada-cubierta', {...m, que: 'Cubierta ondulada con banda dorada y plafón claro sobre columnas redondas'}, [['s', 'dorado', p, 3.7, 1.15], ['s', 'plafon', p.map(([u, v]) => [u * 0.96, v * 0.94]), 3.6, 0.1], ['s', 'concreto', p.map(([u, v]) => [u * 0.96, v * 0.92]), 4.85, 0.05], ...[[-11, -0.6], [-3.6, -1.6], [4, -1.4], [11, 1.2]].map(([u, v]) => ['t', 'concreto', u, v, 0, 0.62, 0.62, 3.65, 18])]);
  const arco = rango(9, i => { const t = (i / 8 - 0.5) * 0.9; return [11 * Math.sin(t), -3.2 + 11 * (1 - Math.cos(t))]; });
  o.grupo('portico-entrada-muro', {...m, que: 'Muro curvo claro con el nombre de la escuela en letras doradas y emblema'}, [...arco.slice(1).map((q, i) => ['k', 'blockCrema', ...arco[i], 0, ...q, 0, 0.35, 2.5]), ['r', 'ESCUELA NACIONAL DE', 0.8, -2.92, 1.75, 4.6, 0.42, Math.PI / 2, '#8a6d2a'], ['r', 'CIENCIAS BIOLÓGICAS', 0.8, -2.92, 1.25, 4.6, 0.42, Math.PI / 2, '#8a6d2a'], ['c', 'emblema', -2.5, -2.85, 1.15, 0.75, 0.08, 1]]);
  o.despejar([c, [c[0] + 0.1, c[1]]], 8);
  const P = [-48.5, 133, 0.43], u0 = -12, u1 = 11, v0 = -4.5, v1 = 7.5;
  o.grupo('entrada-losetas', {marco: P, clase: 'observado', fuente: [F.G, F.V, F.T], que: 'Piso de losetas claras con líneas rojas detrás de la entrada'}, [['s', 'losetaClara', [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0.05, 0.07], ['c', 'juntaRoja', u0 + 1.9, (v0 + v1) / 2, 0.08, 0.22, v1 - v0, 0.05, [6, 3.84]], ['c', 'juntaRoja', (u0 + u1) / 2, v0 + 2, 0.08, u1 - u0, 0.22, 0.05, [1, 0, 1, 0, 3, 4]]]);
  // Escultura verde sobre base clara: volumen simplificado, sólo como referencia del lugar
  o.grupo('entrada-escultura', {marco: [-56, 131.5, 0.43], clase: 'observado', fuente: [F.G, F.V, 'lugar estimado; volumen simplificado'], que: 'Escultura verde sobre una base con barandal blanco'}, [['c', 'concreto', 0, 0, 0.1, 3.4, 2.4, 0.5], ['k', 'blanco', -1.7, 1.2, 1.4, 1.7, 1.2, 1.4, 0.06, 0.06], ['k', 'blanco', -1.7, -1.2, 1.4, 1.7, -1.2, 1.4, 0.06, 0.06], ['c', 'blanco', -1.7, 1.2, 0.6, 0.06, 0.06, 0.85, [5, 0.85, 1, 0, 2, -2.4]], ['t', 'emblema', 0, 0, 0.6, 0.42, 0.3, 3, 10], ['k', 'emblema', 0, 0, 3.2, 1.5, 0, 4.6, 0.4, 0.4], ['k', 'emblema', 0, 0, 3, -1.2, 0, 4.2, 0.4, 0.4], ['t', 'emblema', 1.5, 0, 4.5, 0.3, 0.6, 0.8, 10], ['t', 'emblema', -1.2, 0, 4.1, 0.3, 0.55, 0.8, 10], ['t', 'emblema', 0, 0, 3.6, 0.3, 0.5, 1.8, 10]]);
  o.grupo('entrada-cipreses', {clase: 'observado', fuente: ['Street View de Wilfrido Massieu, enero de 2025, sólo para mirar', 'lugar estimado'], que: 'Tres cipreses y jardinera con placa junto a la entrada'}, [['t', 'tronco', -49, 153, 0, 0.12, 0.1, 0.7, 6, [3, 2.2, 1, 0, 1, 0]], ['t', 'seto', -49, 153, 0.5, 0.75, 0.12, 5.6, 9, [3, 2.2, 1, 0, 1, 0]], ['c', 'concreto', -42.5, 156, 0, 4, 1.8, 0.45], ['t', 'concreto', -43.6, 156, 0.45, 0.5, 0.3, 0.5, 6, [3, 0.9]], ['c', 'panelBlanco', -41, 156.3, 0.45, 0.9, 0.12, 0.8]]);
}
{ // Plaza: retícula de losas de concreto, recortada a la plaza de OSM
  const q = base.superficies.find(s => s.osm === 'way/1312941990')?.poligonos[0].exterior;
  if (q) { const M = [q[0][0], q[0][1], -1.12], L = q.map(p => aLocal(M, p)), T = L.map(([u, v]) => [v, u]), s = [], rec = (P, f) => { const vs = P.map(x => x[1]), a = Math.min(...vs), b = Math.max(...vs); for (let k = a + 2.5; k < b; k += 5) for (const [i, j] of intervalos(P, k)) s.push(f(i, j, k)); };
    rec(L, (i, j, k) => ['c', 'losetaClara', (i + j) / 2, k, 0.1, j - i, 0.12, 0.06]); rec(T, (i, j, k) => ['c', 'losetaClara', k, (i + j) / 2, 0.1, 0.12, j - i, 0.06]);
    o.grupo('plaza-reticula', {marco: M, clase: 'observado', fuente: [F.G, F.V, 'separación estimada'], que: 'Retícula clara en el piso de la plaza'}, s); }
}
{ // Terreno del oriente: matorral cerrado donde sólo había pasto
  const zona = [[86, -96], [150, -70], [126, -2], [104, 2], [58, -20], [68, -46]], ocupa = (x, z) => base.edificios.some(e => e.poligonos.some(p => puntoEnAnillo([x, z], p.exterior))) || base.caminos.some(c => c.puntos.some((b, i) => { if (!i) return false; const a = c.puntos[i - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l))); return Math.hypot(x - a[0] - t * (b[0] - a[0]), z - a[1] - t * (b[1] - a[1])) < 4; })), s = [];
  for (let i = 0, x = 58; x < 152; x += 5.2) for (let z = -96; z < 4; z += 5.2, i++) { const az = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, dx = (az(1) - 0.5) * 6, dz = (az(2) - 0.5) * 6, q = [x + dx, z + dz], h = 1.4 + az(3) * 2.6; if (puntoEnAnillo(q, zona) && base.predio.some(a => puntoEnAnillo(q, a)) && !ocupa(...q)) s.push(['t', 'seto', ...q, 0, 1.8 + az(4) * 1.6, 0.9, h, 7]); }
  o.grupo('matorral-oriente', {clase: 'observado', fuente: [F.V, 'arbustos repartidos a modo de ilustración; no son posiciones reales'], que: 'Vegetación densa del terreno oriente'}, s);
}
{ // Gradas a los dos lados de la cancha
  const e = ed.gradas, cancha = base.superficies.find(s => s.tipo === 'cancha')?.poligonos[0].exterior, cc = cancha && [cancha.reduce((s, p) => s + p[0], 0) / cancha.length, cancha.reduce((s, p) => s + p[1], 0) / cancha.length]; o.propios.add(e.id);
  e.poligonos.forEach((q, i) => { const R = o.rect(q.exterior), dentro = cc ? Math.sign(aLocal(R.M, cc)[1] - R.W / 2) : 1, n = Math.max(3, Math.round(R.W / 0.9)), t = R.W / n; o.grupo(`gradas-${i + 1}`, {marco: R.M, edificio: e.id, clase: 'analogia', fuente: [F.O, F.C, 'escalones supuestos'], que: 'Grada de concreto que sube al alejarse de la cancha'}, rango(n, k => ['c', k % 2 ? 'concreto' : 'remate', R.L / 2, dentro > 0 ? R.W - t * (k + 0.5) : t * (k + 0.5), 0, R.L, t, 0.42 * (k + 1)])); });
}
{ // Plancha 18: cubierta ligera sobre columnas
  const e = ed['plancha-18'], {M, L, W} = o.rect(e), n = Math.max(2, Math.round(L / 6)); o.propios.add(e.id);
  o.grupo('plancha-18-cubierta', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.V, F.C, F.O, 'postes supuestos'], que: 'Plancha con cubierta roja sobre postes'}, [['c', 'concreto', L / 2, W / 2, 0, L, W, 0.15], ['c', 'losaRoja', L / 2, W / 2, 3.4, L + 0.6, W + 0.6, 0.12], ['t', 'metal', 0.4, 0.4, 0.15, 0.09, 0.09, 3.25, 8, [n, (L - 0.8) / (n - 1), 1, 0, 3, (W - 0.8) / 2]], ['c', 'lamaGris', L / 2, 0.4, 3.2, L, 0.12, 0.2, [1, 0, 1, 0, 3, (W - 0.8) / 2]]]);
}
// Los dos andadores techados que salen de la entrada: el largo junto a los edificios 15, 14 y 33 y el que va al edificio 7.
pasosTechados(o, ['way/424472065', 'way/424472073'], [], [F.V, F.O], {clase: 'observado'});
o.andadores({ancho: 2.8});
await o.guardar('Detalle fino de la ENCB Zacatenco por 50 zonas. Planta, niveles, plazas y bardas de OpenStreetMap; usos del croquis oficial. Las fachadas de los edificios 7, 14 y 15 y la entrada siguen fotos; las demás son ilustrativas. Sin levantamiento de campo.');
