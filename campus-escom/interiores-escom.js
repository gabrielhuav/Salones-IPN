// interiores-escom.js · Plantas por nivel de los edificios de ESCOM: pasillos, muros, puertas y escaleras, y la red que los une.
// Módulo puro (sin three): lo usan el dibujo (detalle-edificios.js), generar-interiores.mjs y verificar-interiores.mjs.
// Fuentes: planos oficiales ESCOM 2022 (orden de salones, escaleras, elevadores, sanitarios y el pasillo de Laboratorios). Son esquemas
// sin cotas: anchos, fondos, puertas y remates entre cuerpos son aproximados. No es un levantamiento ni una red de evacuación.

// Reparto por nivel leído en cada plano: [ancho relativo, tipo, rótulo PB, rótulo P1, rótulo P2]; empieza en el extremo norte.
const S = 145;
export const AULAS = {
  1: [[93, 'aula', '1001', '1101', '1201'], [S, 'aula', '1002', '1102', '1202'], [S, 'aula', '1003', '1103', '1203'], [S, 'aula', '1004', '1104', '1204'], [55, 'escalera'], [S, 'aula', '1005', '1105', '1205'], [S, 'aula', '1006', '1106', '1206'], [S, 'aula', '1007', '1107', '1207'], [34, 'wc']],
  2: [[93, 'aula', '2001', '2101', '2201'], [S, 'aula', '2002', '2102', '2202'], [S, 'aula', '2003', '2103', '2203'], [S, 'aula', '2004', '2104', '2204'], [55, 'escalera'], [S, 'aula', '2005', '2105', '2205'], [S, 'aula', '2006', '2106', '2206'], [S, 'aula', '2007', '2107', '2207'], [34, 'wc']],
  3: [[93, 'aula', '1008', '1108', '1208'], [S, 'aula', '1009', '1109', '1209'], [S, 'aula', '1010', '1110', '1210'], [S, 'aula', '1011', '1111', '1211'], [55, 'escalera'], [S, 'aula', '1012', '1112', '1212'], [S, 'aula', '1013', '1113', '1213'], [S, 'aula', '1014', '1114', '1214'], [34, 'wc']],
  4: [[176, 'aula', '2008', '2108', '2208'], [175, 'aula', '2009', '2109', '2209'], [175, 'aula', '2010', '2110', '2210'], [55, 'escalera'], [S, 'aula', '2011', '2111', '2211'], [S, 'aula', '', '2112', '2212'], [S, 'aula', '2012', '2113', '2213'], [34, 'wc']],
  LABP: [[46, 'aula', 'MINIROBÓTICA', 'SALA TT', 'SALA TT'], [222, 'aula', 'ELECTRÓNICA', 'ISC', 'SALA TT'], [266, 'aula', 'ELECTRÓNICA', 'ISC', 'SALA TT'], [266, 'aula', 'DIGITALES', 'CIC', 'CUBÍCULOS']],
  LABO: [[266, 'aula', 'FÍSICA', 'SALA ETO', 'FORM. BÁSICA'], [133, 'aula', 'SINDICATO', 'CUBÍCULOS', 'SALA TT'], [133, 'aula', 'LAB.', 'CUBÍCULOS', 'SALA TT'], [266, 'aula', 'DIGITALES', 'LAB.', 'CUBÍCULOS']],
};
// Tratamiento de cada arista de la huella: p pórtico (cabezal abierto con columnas y antepechos), g galería abierta, g5 bandas anchas de concreto (Edificio 5), v ventana corrida, m muro ciego de paneles, i interior (sin fachada).
export const ARISTAS = {
  1: {0: 'm', 1: 'm', 2: 'g', 3: 'p', 4: 'p', 5: 'p', 6: 'm', 7: 'm', 8: 'm', 9: 'm', 10: 'm', 11: 'v', 12: 'm'},
  2: {0: 'm', 1: 'm', 2: 'g', 3: 'p', 4: 'p', 5: 'p', 11: 'v', 12: 'm'}, 3: {0: 'p', 1: 'p', 2: 'g', 3: 'm', 6: 'v'}, 4: {0: 'p', 1: 'p', 2: 'g', 7: 'v', 8: 'v'}, LAB: {1: 'g', 4: 'g'},
  5: {0: 'g5', 3: 'g5', 5: 'g5', 6: 'g5', 7: 'g5', 8: 'm', 9: 'g5'},
};
export const HUECO = {g: 2, g5: 2.3, v: .32, m: .14, p: .14, i: .02};
// Pasos peatonales de planta baja que ya reconoce la red (PEDESTRIAN_PASSAGES en route-space.js): se abren en el cuerpo del edificio.
// Eje A–B y ancho libre en metros del modelo; el eje es aproximado y falta medirlo en campo.
export const PASOS = {
  2: {a: [54, -21.45], b: [26, -21.6], ancho: 5, zona: ['18', 'Paso_bajo_Edificio_2'], rotulos: ['EXPLANADA', 'ACCESO PRINCIPAL']},

  LAB: {a: [-44, 36.1], b: [-13, 46.9], ancho: 2.9, zona: ['31', 'Paso_interior_Laboratorios'], rotulos: ['PASO A EDIFICIO 3', 'PASO A EDIFICIO 4']},
};
/** Pasillo transversal de Laboratorios (franja «Usted está aquí» del plano), en los tres niveles. */
export const PASO_LAB = {a: [-24.0, -4.25], b: [2.5, 10.75], ancho: 3.6};
// Junta Laboratorios–Edificio 5: cada cuerpo cede 1,25 m en planta baja (paso «junta_lab_5»).
export const JUNTA_PB = {LAB: [2, 3], 5: [0]};
export const PUERTA = 1; // ancho libre (m)

const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** Normal exterior de la arista i de un polígono. */
export function normalFuera(p, i) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.sign(area(p)); return [(b[1] - a[1]) / l * s, -(b[0] - a[0]) / l * s]; }
const casiRecta = (p, i) => { const n = p.length, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = c[0] - b[0], z2 = c[1] - b[1]; return Math.abs(x1 * z2 - z1 * x2) < .35 * Math.hypot(x1, z1) * Math.hypot(x2, z2); };
/** Polígono con cada arista recorrida hacia dentro; las muescas abren la caja de escalera. */
export function recorrer(p, dist, muescas = {}) {
  const n = p.length, recta = p.map((a, i) => { const [nx, nz] = normalFuera(p, i), d = dist(i), b = p[(i + 1) % n]; return [[a[0] - nx * d, a[1] - nz * d], [b[0] - nx * d, b[1] - nz * d]]; });
  const cruce = ([a, b], [c, d]) => { const x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = d[0] - c[0], z2 = d[1] - c[1], k = x1 * z2 - z1 * x2; if (Math.abs(k) < 1e-3 * Math.hypot(x1, z1) * Math.hypot(x2, z2)) return b; const t = ((c[0] - a[0]) * z2 - (c[1] - a[1]) * x2) / k; return [a[0] + x1 * t, a[1] + z1 * t]; };
  const sal = [];
  for (let i = 0; i < n; i++) {
    const q = cruce(recta[(i + n - 1) % n], recta[i]); if (Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) > 4 || Math.abs(dist((i + n - 1) % n) - dist(i)) > .5 && casiRecta(p, i)) sal.push(recta[(i + n - 1) % n][1], recta[i][0]); else sal.push(q);
    const m = muescas[i]; if (!m) continue;
    const [a, b] = recta[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, [nx, nz] = normalFuera(p, i), en = (t, f) => [p[i][0] + ux * t - nx * (dist(i) + f), p[i][1] + uz * t - nz * (dist(i) + f)];
    sal.push(en(m.desde, 0), en(m.desde, m.fondo), en(m.hasta, m.fondo), en(m.hasta, 0));
  }
  return sal;
}
/** Resta huecos [[x0, x1]…] a un tramo. */
export const restar = (a, c, huecos) => huecos.reduce((l, h) => l.flatMap(([p, q]) => h[1] <= p || h[0] >= q ? [[p, q]] : [[p, h[0]], [h[1], q]].filter(t => t[1] - t[0] > .25)), [[a, c]]);
/** Reparto de una galería: tramos con inicio y fin en metros desde el origen local de la arista. */
export function reparto(clave, L, voltear) { const t = AULAS[clave], total = t.reduce((s, r) => s + r[0], 0); let x = 0; return t.map(r => { const a = x / total * L; x += r[0]; const c = x / total * L; return {tipo: r[1], rotulos: r.slice(2), a: voltear ? L - c : a, b: voltear ? L - a : c}; }); }
/** Marco de una arista visto desde fuera: origen, sentido (x local), normal exterior y si el plano, que empieza al norte, va al revés. */
export function ladoDe(p, i) {
  const nf = normalFuera(p, i), a = p[i], c = p[(i + 1) % p.length], directo = -(c[1] - a[1]) * nf[0] + (c[0] - a[0]) * nf[1] >= 0, ini = directo ? a : c, fin = directo ? c : a, L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(fin[0] - ini[0]) / L, (fin[1] - ini[1]) / L];
  return {nf, a, c, ini, fin, L, u, directo, voltear: ini[1] > fin[1], en: (x, d) => [ini[0] + u[0] * x - nf[0] * d, ini[1] + u[1] * x - nf[1] * d]};
}
/** Centros (x local) de las puertas de una galería de aulas en un nivel; `pasos` son los huecos que ya la cruzan. */
export function puertasDeGaleria(tramos, voltear, pasos) {
  const cabe = (x, m) => pasos.every(q => x + m < q[0] || x - m > q[1]);
  return tramos.map(t => t.tipo === 'escalera' ? null : t.tipo === 'wc' ? (cabe((t.a + t.b) / 2, .5) ? (t.a + t.b) / 2 : null) : [voltear ? t.b - 1.1 : t.a + 1.1, voltear ? t.a + 1.1 : t.b - 1.1].find(x => cabe(x, 1.1)) ?? null);
}
/** Lo mismo para el Edificio 5: seis salones por lado en el cuerpo largo. */
export function puertasDe5(p0, p1) { const w = p1 - p0, n = Math.max(1, Math.floor(w / 6.8)); return w > 3.5 ? Array.from({length: n}, (_, m) => p0 + (m + .22) * w / n) : []; }

const dentroDe = (x, z, p) => { let v = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; };
export const aTramo = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const masCerca = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [a[0] + dx * t, a[1] + dz * t]; };
const medio = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const red2 = q => q.map(n => +n.toFixed(2));

/** Pasillos, escaleras interiores y tabiques propios de cada edificio. `e(id, poligono, arista)` da el marco de esa arista. */
function disposicion(data, X, Z) {
  const huella = Object.fromEntries(data.buildings.map(b => [b.id, b.polygons.map(p => p.map(q => [X(q[0]), Z(q[1])]))])), lado = (id, i, j = 0) => ladoDe(huella[id][j], i);
  const galerias = [], pasillos = [], escaleras = [], tabiques = [];
  const galeria = (id, i, niveles = [0, 1, 2], d = HUECO[ARISTAS[id][i]] / 2) => { const l = lado(id, i), m = d; galerias.push({id, arista: i, niveles, a: l.en(m, d), b: l.en(l.L - m, d), ancho: HUECO[ARISTAS[id][i]]}); return l; };
  const pasillo = (id, nombre, puntos, ancho, niveles = [0, 1, 2], mas = {}) => pasillos.push({id, nombre, puntos, ancho, niveles, ...mas});
  // Alas de aulas: la galería de 1 sigue en 3 y la de 2 en 4 por el cuerpo que las une.
  for (const id of ['1', '2', '3', '4']) galeria(id, 2);
  const punta = (id, i, norte, d = 1, x = .4) => { const l = lado(id, i); return l.en(norte === !l.voltear ? x : l.L - x, d); };
  for (const [n, s] of [['1', '3'], ['2', '4']]) pasillo([n, s], `Unión de los edificios ${n} y ${s}`, [punta(n, 2, false), punta(s, 2, true)], 1.8);
  // Cabezales norte de 3 y 4: pórticos abiertos de piso a techo de cada nivel (foto de Gabriel, 31 dic 2026, y corpus), unidos al corredor.
  for (const [n, s] of [['1', '3'], ['2', '4']]) { const q = lado(s, 0), w = lado(s, 1).L / 2, norte = q.ini[1] < q.fin[1], m = {3: 3.9, 4: 1.7}[s], r = x => norte ? x : q.L - x; pasillo([s, n], 'Pórtico norte del Edificio ' + s, [q.en(norte ? -m : q.L + m, w), q.en(norte ? q.L + .6 : -.6, w)], w * 2 + .7); pasillo([s, n], 'Frente del corredor en el pórtico ' + s, [q.en(r(.6 - m), w * 2 + .2), q.en(r(q.L - .6), w * 2 - .1)], 1.8, [0, 1, 2], {libre: true}); const x = q.L / 2; pasillo([s, n], 'Del pórtico al corredor del Edificio ' + s, [q.en(x, w), q.en(x, w * 2 + 1)], 1.8, [0, 1, 2], {libre: true}); }
  for (const id of ['1', '2']) pasillo(id, 'Acceso al extremo norte del Edificio ' + id, [punta(id, 2, true), punta(id, 2, true, 1, -1.8)], 1.3, [0, 1, 2], {libre: true});
  // Laboratorios: pasillo transversal, vestíbulo abierto a la explanada con la escalera, y salida de las dos galerías hacia el Edificio 5.
  galeria('LAB', 1); galeria('LAB', 4);
  const eje = PASO_LAB, l = Math.hypot(eje.b[0] - eje.a[0], eje.b[1] - eje.a[1]), u = [(eje.b[0] - eje.a[0]) / l, (eje.b[1] - eje.a[1]) / l], v = [-u[1], u[0]], enLab = (x, d) => [eje.a[0] + u[0] * x + v[0] * d, eje.a[1] + u[1] * x + v[1] * d];
  pasillo('LAB', 'Pasillo transversal de Laboratorios', [enLab(2.2, 0), enLab(l - 1.7, 0)], eje.ancho, [0, 1, 2], {vista: true});
  pasillo('LAB', 'Vestíbulo de Laboratorios', [enLab(16.5, 0), enLab(16.5, -7.6)], 3.6, [0, 1, 2]);
  escaleras.push({id: 'LAB', nombre: 'Escalera de Laboratorios', boca: enLab(12.8, -eje.ancho / 2), u, n: [-v[0], -v[1]], ancho: 3.2, fondo: 4.6});
  pasillo('LAB', 'Paso interior entre los edificios 3 y 4', [medio(PASOS.LAB.a, PASOS.LAB.b, .06), medio(PASOS.LAB.a, PASOS.LAB.b, .94)], PASOS.LAB.ancho, [0], {dibujado: true});
  // Edificio 5: cabezal norte (junto a Laboratorios) y cabezal sur, cada uno con escalera, elevador y sanitarios, según el plano.
  const n5 = galeria('5', 0, [1, 2]); for (const i of [3, 5, 6, 7, 9]) galeria('5', i);
  const s5 = lado('5', 6), punto5 = (q, m) => { const r = [q[0] - m.ini[0], q[1] - m.ini[1]]; return [r[0] * m.u[0] + r[1] * m.u[1], -(r[0] * m.nf[0] + r[1] * m.nf[1])]; };
  for (const [i, lab, nom] of [[9, 1, 'poniente'], [3, 4, 'oriente']]) {
    const q = punta('5', i, true, 1.15), [x, d] = punto5(q, n5), arriba = n5.en(x, 1.15), fin = punta('LAB', lab, false);
    pasillo('5', `Pasillo norte ${nom}`, [q, n5.en(x, .2)], 1.9);
    pasillo(['5', 'LAB'], `Unión de Laboratorios y el Edificio 5, ${nom}`, [fin, n5.en(punto5(fin, n5)[0], 1.0)], 1.8, [0, 1, 2]);
  }
  const xo = punto5(punta('5', 9, true, 1.15), n5)[0], xe = punto5(punta('5', 3, true, 1.15), n5)[0];
  pasillo('5', 'Vestíbulo norte del Edificio 5', [n5.en(Math.min(xo, xe) + .5, 8.1), n5.en(Math.max(xo, xe) - .5, 8.1)], 2.5);
  // Llegada de los puentes a 3 y 4 por los costados del cabezal, a la altura del vestíbulo.
  for (const r of data.bridges.filter(r => r.descubierto)) { const q = [X(r.a[0]), Z(r.a[1])], x = punto5(q, n5)[0], o = Math.abs(x - xo) < Math.abs(x - xe) ? xo : xe; pasillo('5', 'Llegada del puente del Edificio 5, ' + (o === xo ? 'poniente' : 'oriente'), [q, n5.en(o, 8.1)], 2.5, [1, 2]); }
  const nucleos = data.liftCores.map(c => [X(c[0]), Z(c[1])]), cn = punto5(nucleos[0], n5)[0], cs = punto5(nucleos[1], s5)[0];
  escaleras.push({id: '5', nombre: 'Escalera norte del Edificio 5', boca: n5.en(cn - 4, 6.85), u: n5.u, n: n5.nf, ancho: 3.2, fondo: 4.45});
  pasillo('5', 'Vestíbulo sur del Edificio 5', [s5.en(cs - 3, 2.8), s5.en(cs + 6, 2.8)], 2.5, [0, 1, 2]);
  escaleras.push({id: '5', nombre: 'Escalera sur del Edificio 5', boca: s5.en(cs + 4, 4.1), u: s5.u, n: [-s5.nf[0], -s5.nf[1]], ancho: 3.2, fondo: 4.6});
  { const o = punta('5', 9, false, 1.15), g = lado('5', 9), sur = g.voltear ? [-g.u[0], -g.u[1]] : g.u, b = [o[0] + sur[0] * 2.1, o[1] + sur[1] * 2.1], w = lado('5', 7), [x] = punto5(b, w); pasillo('5', 'Pasillo sur poniente', [o, b, w.en(x, 1.15)], 1.8);
    const o2 = punta('5', 3, false, 1.15), w2 = lado('5', 5), x2 = w2.voltear ? w2.L - 2.6 : 2.6; pasillo('5', 'Pasillo sur oriente', [o2, w2.en(x2, 1.15)], 1.7); }
  // Gobierno: corredor alrededor del patio en los dos niveles; PB con entradas por la explanada y por el vestíbulo; P1 con escalera y puente.
  const anillo = huella.GOB.map((p, j) => { const q = ladoDe(p, 2); return [q.en(-1.5, 1.5), q.en(q.L + 1.5, 1.5)]; });
  anillo.forEach((s, j) => pasillo('GOB', 'Corredor del patio de Gobierno', s, 2.2, [0, 1], {centro: medio(medio(huella.GOB[0][3], huella.GOB[2][3]), medio(huella.GOB[1][3], huella.GOB[3][3]))}));
  const f = ladoDe(huella.GOB[2], 0), aFrente = q => { const r = [q[0] - f.ini[0], q[1] - f.ini[1]]; return [r[0] * f.u[0] + r[1] * f.u[1], -(r[0] * f.nf[0] + r[1] * f.nf[1])]; }, ring = aFrente(medio(...anillo[2])), extremos = anillo[2].map(q => aFrente(q)[0]).sort((a, b) => a - b);
  const oeste = f.fin[0] < f.ini[0], xw = m => oeste ? f.L - m : m; // m metros desde la esquina poniente
  pasillo('GOB', 'Entrada de Gobierno por la explanada', [f.en(xw(9.6), 1), f.en(xw(12.2), ring[1])], 2, [0]);
  pasillo('GOB', 'Paso al puente en P1', [f.en(xw(1.9), .3), f.en(xw(12), ring[1])], 1.9, [1]);
  escaleras.push({id: 'GOB', nombre: 'Escalera de la explanada a P1', recta: true, boca: f.en(xw(f.L * .51), .1), u: f.u, n: [-f.nf[0], -f.nf[1]], ancho: 3.8, fondo: 6.1});
  pasillo('GOB', 'Llegada de la escalera de Gobierno', [f.en(xw(f.L * .51), 6.4), f.en(xw(f.L * .51), ring[1] - .6)], 3.8, [1]);
  const vest = ladoDe(huella.GOB[0], 0), c0 = Math.round(vest.L / 6.1), xv = (4 + .5) * vest.L / c0; pasillo('GOB', 'Vestíbulo de Gobierno', [vest.en(xv, 1), vest.en(xv, aprof(vest, anillo[0]))], 2, [0], {libre: true});
  // Tabiques: entre salones, entre las dos crujías de Laboratorios y del Edificio 5 y entre oficinas.
  const tabique = (id, a, b, niveles = [0, 1, 2]) => tabiques.push({id, a, b, niveles});
  for (const id of ['1', '2', '3', '4']) { const g = lado(id, 2), r = reparto(id, g.L, g.voltear), es = r.find(t => t.tipo === 'escalera'), xs = [...new Set(r.flatMap(t => [t.a, t.b]).map(x => +x.toFixed(3)))]; for (const x of xs) if (Math.abs(x - es.a) > .01 && Math.abs(x - es.b) > .01) tabique(id, g.en(x, 2.02), g.en(x, 26)); tabique(id, g.en((es.a + es.b) / 2, 6.62), g.en((es.a + es.b) / 2, 26)); }
  const pl = huella.LAB[0], cl = [medio(pl[1], pl[5]), medio(pl[2], pl[4])], p5 = huella['5'][0], c5 = [medio(p5[10], p5[3]), medio(p5[9], p5[4])];
  const alarga = ([a, b], m, n) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / d, z = (b[1] - a[1]) / d; return [[a[0] - x * m, a[1] - z * m], [b[0] + x * n, b[1] + z * n]]; };
  tabique('LAB', ...cl); for (const [i, k] of [[1, 'LABP'], [4, 'LABO']]) { const g = lado('LAB', i), w = Math.min(...[.25, .75].map(t => aTramo(...g.en(g.L * t, 0), ...cl))); for (const t of reparto(k, g.L, g.voltear)) { const x = g.voltear ? t.a : t.b; if (x > 1 && x < g.L - 1 && aTramo(...g.en(x, 5), PASO_LAB.a, PASO_LAB.b) > 4.5) tabique('LAB', g.en(x, 2.02), g.en(x, w)); } }
  const c5l = alarga(c5, 3, 0); tabique('5', ...c5l); tabique('5', lado('5', 9).en(lado('5', 9).voltear ? 0 : lado('5', 9).L, 2.32), lado('5', 3).en(lado('5', 3).voltear ? 0 : lado('5', 3).L, 2.32));
  for (const i of [9, 3]) { const g = lado('5', i), w = aTramo(...g.en(g.L / 2, 0), ...c5); for (let m = 1; m < 6; m++) tabique('5', g.en(g.L * m / 6, 2.32), g.en(g.L * m / 6, w)); }
  tabique('5', s5.en(3.5, 9.2), s5.en(s5.L - 3.5, 9.2)); tabique('5', s5.en(cs + .5, 9.2), s5.en(cs + .5, 17));
  huella.GOB.forEach((p, j) => { const g = ladoDe(p, 0), modulos = {0: [[.36, .7], [.22, .42, .62, .8]], 1: [[], [.25, .37, .49, .61, .73]], 2: [[.7], [.3, .7]], 3: [[.36, .6], [.27, .42, .55, .68]]}[j]; modulos.forEach((m, k) => m.forEach(t => tabique('GOB', g.en(g.L * t, k ? j === 2 ? 1.57 : .34 : 1.57), g.en(g.L * t, 14), [k]))); });
  return {huella, galerias, pasillos, escaleras, tabiques};
}
const aprof = (l, [a, b]) => { const m = medio(a, b); return -((m[0] - l.ini[0]) * l.nf[0] + (m[1] - l.ini[1]) * l.nf[1]); };

/** Rectángulo de una escalera, con `m` metros de margen. */
export const cajaEscalera = (e, m = 0) => [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([s, f]) => { const x = s * (e.ancho / 2 + m), d = f ? e.fondo + m : -m; return [e.boca[0] + e.u[0] * x + e.n[0] * d, e.boca[1] + e.u[1] * x + e.n[1] * d]; });

/** Tramos [x0, x1] de la arista a–c que un pasillo cruza en un nivel. */
export function cortesDe(pasillos, id, nivel, a, c) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(L / .05), l = []; let ini = null;
  const mios = pasillos.filter(p => p.niveles.includes(nivel) && (Array.isArray(p.id) ? p.id : [p.id]).includes(id));
  for (let i = 0; i <= n; i++) { const [x, z] = medio(a, c, Math.min(i + .5, n) / n), ok = i < n && mios.some(p => p.puntos.slice(1).some((q, j) => aTramo(x, z, p.puntos[j], q) < p.ancho / 2)); if (ok && ini === null) ini = i; if (!ok && ini !== null) { l.push([ini * L / n, i * L / n]); ini = null; } }
  return l;
}

/** Calcula las plantas de todos los niveles. */
export function plantasInteriores(data) {
  const k = data.metersPerPixel, X = v => (v - 895) * k, Z = v => (v - 390) * k, D = disposicion(data, X, Z), lista = id => Array.isArray(id) ? id : [id], edificios = {}, avisos = [];
  for (const b of data.buildings) {
    if (!ARISTAS[b.id] && b.id !== 'GOB') continue;
    const polis = D.huella[b.id], niveles = [];
    for (let nivel = 0; nivel < b.floors; nivel++) {
      const mios = D.pasillos.filter(p => lista(p.id).includes(b.id) && p.niveles.includes(nivel)), franjas = mios.flatMap(p => p.puntos.slice(1).map((q, i) => ({a: p.puntos[i], b: q, r: p.ancho / 2, p})));
      const sotano = nivel === 0 && PASOS[b.id] && b.id !== 'LAB' ? PASOS[b.id] : null; if (sotano) franjas.push({a: sotano.a, b: sotano.b, r: sotano.ancho / 2, p: {cerrado: !!sotano.sotano, paso: true}});
      const cajas = D.escaleras.filter(e => e.id === b.id), huecos = cajas.map(e => cajaEscalera(e, .07));
      const libre = (x, z, sin) => franjas.some(f => f !== sin && f.p !== sin?.p && aTramo(x, z, f.a, f.b) < f.r) || sin && franjas.some(f => f !== sin && f.p === sin.p && aTramo(x, z, f.a, f.b) < f.r - .02) || huecos.some(h => dentroDe(x, z, h));
      const plantas = polis.map((p, j) => plantaDe(b.id, p, j, nivel)), enPlanta = (x, z) => plantas.some(q => dentroDe(x, z, q));
      const muros = [];
      /** Deja del segmento a–b los trozos que cumplen `vale`. */
      const trozos = (a, c, vale) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / .05)), l = []; let ini = null; for (let i = 0; i <= n; i++) { const ok = i < n && vale(...medio(a, c, (i + .5) / n)); if (ok && ini === null) ini = i; if (!ok && ini !== null) { if ((i - ini) / n * L > .35) l.push([medio(a, c, ini / n), medio(a, c, i / n)]); ini = null; } } return l; };
      const muro = (a, c, clase, vale, mas) => { for (const [p, q] of trozos(a, c, vale)) muros.push({a: p, b: q, clase, puertas: [], ...mas}); };
      // Bordes de la planta: galería (la dibuja su fachada), fachada o retorno interior.
      const lados = polis.flatMap((p, j) => p.map((_, i) => ({...ladoDe(p, i), i, j, tipo: ARISTAS[b.id]?.[i] || 'm'})));
      plantas.forEach((q, j) => q.forEach((a, i) => {
        const c = q[(i + 1) % q.length]; if (Math.hypot(c[0] - a[0], c[1] - a[1]) < .3) return;
        const m = medio(a, c), dir = [(c[0] - a[0]), (c[1] - a[1])], ll = Math.hypot(...dir), par = l => Math.abs(dir[0] * l.u[1] - dir[1] * l.u[0]) / ll < .05, fondo = l => -((m[0] - l.ini[0]) * l.nf[0] + (m[1] - l.ini[1]) * l.nf[1]), alcance = l => { const x = (m[0] - l.ini[0]) * l.u[0] + (m[1] - l.ini[1]) * l.u[1]; return x > -.5 && x < l.L + .5; };
        if (nivel === 0 && lados.some(l => (JUNTA_PB[b.id] || []).includes(l.i) && par(l) && alcance(l) && Math.abs(fondo(l) - 1.25) < .12)) { muro(a, c, 'crema', (x, z) => !libre(x, z)); return; }
        const g = b.id === 'GOB' ? null : lados.find(l => l.tipo[0] === 'g' && par(l) && alcance(l) && Math.abs(fondo(l) - HUECO[l.tipo]) < .12);
        if (g) { muro(a, c, 'galeria', (x, z) => !libre(x, z), {arista: g.i}); return; }
        const f = b.id === 'GOB' ? lados.filter(l => l.j === j && l.i % 2 === 0 && par(l) && fondo(l) > -.05 && fondo(l) < 1.7).map(l => ({patio: l.i === 2}))[0] : lados.find(l => par(l) && alcance(l) && fondo(l) > -.05 && fondo(l) < (b.id === 'LAB' && l.i === 6 ? 2.3 : 1.3));
        if (f) { muro(a, c, f.patio ? 'patio' : 'fachada', (x, z) => !libre(x, z)); return; }
        if (b.id === 'GOB') { if (lados.some(l => l.j === j && l.i === 1 && par(l) && Math.abs(fondo(l)) < .1)) muro(a, c, 'crema', (x, z) => !libre(x, z)); return; }
        muro(a, c, 'crema', (x, z) => !libre(x, z));
      }));
      // Costados de los pasillos.
      for (const s of franjas) { if (s.p.libre) continue; const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, r = s.r + .07; const lejos = m => !s.p.centro || Math.hypot((s.a[0] + s.b[0]) / 2 - uz * m - s.p.centro[0], (s.a[1] + s.b[1]) / 2 + ux * m - s.p.centro[1]) > Math.hypot((s.a[0] + s.b[0]) / 2 - s.p.centro[0], (s.a[1] + s.b[1]) / 2 - s.p.centro[1]); for (const m of [-1, 1].filter(lejos)) muro([s.a[0] - ux * r - uz * r * m, s.a[1] - uz * r + ux * r * m], [s.b[0] + ux * r - uz * r * m, s.b[1] + uz * r + ux * r * m], 'malva', (x, z) => enPlanta(x, z) && !libre(x, z, s), s.p.cerrado ? {ciego: true} : {}); }
      // Tres costados de cada caja de escalera.
      for (const e of cajas) { const c = cajaEscalera(e, .07); if (e.recta) { const cl = nivel ? 'baranda' : 'crema'; muro(c[0], c[3], cl, enPlanta); muro(c[1], c[2], cl, enPlanta); if (nivel === 0) muro(c[3], c[2], 'crema', enPlanta); continue; } muro(c[0], c[3], 'malva', enPlanta); muro(c[1], c[2], 'malva', enPlanta); if (e.id !== 'LAB') muro(c[3], c[2], 'malva', enPlanta); }
      for (const t of D.tabiques) if (t.id === b.id && t.niveles.includes(nivel)) { let fuera = false; muro(t.a, t.b, 'crema', (x, z) => { if (!enPlanta(x, z) && !libre(x, z)) fuera = true; return !fuera && enPlanta(x, z) && !libre(x, z); }); }
      if (nivel === 0) for (const m of muros) if (m.clase === 'patio') { const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]); if (L > 4) m.puertas.push(L / 2); }
      // Puertas que dibuja la fachada de galería.
      for (const m of muros) if (m.clase === 'galeria') { const l = lados.find(q => q.i === m.arista), pos = q => (q[0] - l.ini[0]) * l.u[0] + (q[1] - l.ini[1]) * l.u[1]; let [x0, x1] = [pos(m.a), pos(m.b)]; if (x0 > x1) { [x0, x1] = [x1, x0]; [m.a, m.b] = [m.b, m.a]; } m.x0 = x0; m.x1 = x1; }
      for (const l of lados.filter(l => l.tipo[0] === 'g')) {
        const w = muros.filter(m => m.clase === 'galeria' && m.arista === l.i); if (!w.length) continue;
        if (l.tipo === 'g5' && nivel === 0 && (JUNTA_PB[b.id] || []).includes(l.i)) continue;
        const clave = b.id === 'LAB' ? (l.i === 1 ? 'LABP' : 'LABO') : b.id, cortes = restar(-1, l.L + 1, w.map(m => [m.x0, m.x1])), xs = l.tipo === 'g5' ? puertasDe5(Math.min(...w.map(m => m.x0)), Math.max(...w.map(m => m.x1))) : puertasDeGaleria(reparto(clave, l.L, l.voltear), l.voltear, cortes);
        for (const x of xs) { const m = x === null ? null : w.find(m => x - .55 > m.x0 && x + .55 < m.x1); if (m) { m.puertas.push(x - m.x0); m.puertas.sort((a, c) => a - c); } }
      }
      abrirPuertas(b, nivel, {plantas, polis, muros, franjas, huecos, cajas, enPlanta, galerias: D.galerias.filter(g => g.id === b.id && g.niveles.includes(nivel))}, avisos);
      // Las hojas abren hacia el cuarto: `lado` dice a qué costado del muro (sentido a→b) queda el pasillo.
      for (const m of muros) if (m.puertas.length && m.clase !== 'galeria') { const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), nx = -(m.b[1] - m.a[1]) / L * .6, nz = (m.b[0] - m.a[0]) / L * .6, [x, z] = medio(m.a, m.b, m.puertas[0] / L), es = s => franjas.some(f => aTramo(x + nx * s, z + nz * s, f.a, f.b) < f.r); m.lado = es(-1) && !es(1) ? -1 : 1; }
      niveles.push({plantas: plantas.map(q => q.map(red2)), muros: muros.map(m => ({...m, a: red2(m.a), b: red2(m.b), puertas: m.puertas.map(t => +t.toFixed(2))})), mesas: mobiliario(b, nivel, {plantas, muros, franjas, huecos, D, lados})});
    }
    edificios[b.id] = {niveles, escaleras: D.escaleras.filter(e => e.id === b.id)};
  }
  return {edificios, pasillos: D.pasillos.map(p => ({...p, puntos: p.puntos.map(red2)})), red: redInterior(data, D, X, Z), avisos};

  function plantaDe(id, p, j, nivel) {
    if (id === 'GOB') return recorrer(p, i => i === 0 ? (j === 2 ? 1.55 : nivel ? .32 : 1.5) : i === 2 ? .3 : 0);
    const l = i => Math.hypot(p[(i + 1) % p.length][0] - p[i][0], p[(i + 1) % p.length][1] - p[i][1]), tipo = i => id === 'LAB' && i === 6 ? 'f' : ARISTAS[id][i] || (l(i) < 1 ? 'i' : 'm'), junta = nivel === 0 ? JUNTA_PB[id] || [] : [];
    return recorrer(p, i => tipo(i) === 'f' ? 2.12 : junta.includes(i) ? 1.25 : HUECO[tipo(i)] ?? .14, muescasDe(id, p));
  }
}
/** Cajas de escalera de las alas de aulas, abiertas a la galería. */
export function muescasDe(id, p) {
  if (!AULAS[id]) return {}; const l = ladoDe(p, 2), t = reparto(id, l.L, l.voltear).find(t => t.tipo === 'escalera');
  return {2: l.directo ? {desde: t.a, hasta: t.b, fondo: 4.6} : {desde: l.L - t.b, hasta: l.L - t.a, fondo: 4.6}};
}

const E = .2; // lado de la celda (m)
/** Celdas transitables de un nivel y cuáles se alcanzan desde los pasillos. */
export function recorrible({polis, plantas, muros, franjas, huecos, galerias}) {
  const todo = polis.flat(), x0 = Math.min(...todo.map(q => q[0])) - 1, z0 = Math.min(...todo.map(q => q[1])) - 1, W = Math.ceil((Math.max(...todo.map(q => q[0])) + 1 - x0) / E), H = Math.ceil((Math.max(...todo.map(q => q[1])) + 1 - z0) / E), c = new Int32Array(W * H).fill(-1);
  const centro = n => [x0 + (n % W + .5) * E, z0 + (Math.floor(n / W) + .5) * E], celda = (x, z) => { const i = Math.floor((x - x0) / E), j = Math.floor((z - z0) / E); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const deGaleria = galerias.map(g => ({a: g.a, b: g.b, r: g.ancho / 2})), pasos = franjas.filter(f => !f.p.cerrado);
  for (let n = 0; n < c.length; n++) { const [x, z] = centro(n); if ((plantas.some(q => dentroDe(x, z, q)) || deGaleria.some(g => aTramo(x, z, g.a, g.b) < g.r) || pasos.some(g => aTramo(x, z, g.a, g.b) < g.r)) && !huecos.some(h => dentroDe(x, z, h)) && !franjas.some(f => f.p.cerrado && aTramo(x, z, f.a, f.b) < f.r)) c[n] = 0; }
  for (const m of muros) {
    const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), i0 = Math.min(m.a[0], m.b[0]) - .3, i1 = Math.max(m.a[0], m.b[0]) + .3, j0 = Math.min(m.a[1], m.b[1]) - .3, j1 = Math.max(m.a[1], m.b[1]) + .3;
    for (let x = i0; x <= i1; x += E) for (let z = j0; z <= j1; z += E) { const n = celda(x, z); if (n < 0 || c[n]) continue; const q = centro(n), t = ((q[0] - m.a[0]) * (m.b[0] - m.a[0]) + (q[1] - m.a[1]) * (m.b[1] - m.a[1])) / (L || 1); if (aTramo(...q, m.a, m.b) < .15 && !m.puertas.some(p => Math.abs(p - t) < PUERTA / 2 - .1)) c[n] = -1; }
  }
  const inunda = (semillas, marca) => { const pila = semillas.filter(n => n >= 0 && c[n] === 0); for (const n of pila) c[n] = marca; let cuenta = 0; while (pila.length) { const n = pila.pop(); cuenta++; for (const m of [n - 1, n + 1, n - W, n + W]) if (c[m] === 0) { c[m] = marca; pila.push(m); } } return cuenta; };
  const semillas = [...deGaleria, ...pasos].flatMap(g => Array.from({length: 21}, (_, i) => celda(...medio(g.a, g.b, i / 20))));
  inunda(semillas, 1); return {c, centro, celda, inunda};
}
/** Abre una puerta en cada cuarto que no se alcance desde un pasillo. */
function abrirPuertas(b, nivel, t, avisos) {
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    const r = recorrible(t); let abierta = false, marca = 2;
    for (let n = 0; n < r.c.length && !abierta; n++) if (r.c[n] === 0) {
      const este = marca++, celdas = r.inunda([n], este); if (celdas * E * E < 2.5) continue;
      let mejor = null; const valor = (x, z) => r.c[r.celda(x, z)];
      for (const m of t.muros) { if (['fachada', 'galeria', 'baranda'].includes(m.clase) || m.ciego) continue; const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]), nx = -(m.b[1] - m.a[1]) / L * .5, nz = (m.b[0] - m.a[0]) / L * .5; let ini = null;
        for (let s = .75; s <= L - .55; s += .1) { const [x, z] = medio(m.a, m.b, s / L), p = valor(x + nx, z + nz), q = valor(x - nx, z - nz), ok = s <= L - .75 && (p === este && q === 1 || q === este && p === 1) && m.puertas.every(d => Math.abs(d - s) > 1.3); if (ok && ini === null) ini = s; if (!ok && ini !== null || ok && s + .1 > L - .75) { const nota = Math.min(s - ini, 3) + (m.clase === 'malva' || m.clase === 'patio' ? 5 : 0); if (!mejor || nota > mejor.nota) mejor = {m, s: (ini + s) / 2, nota}; ini = null; } } }
      if (mejor) { mejor.m.puertas.push(mejor.s); mejor.m.puertas.sort((a, c) => a - c); abierta = true; } else if (celdas * E * E > 5 && !avisos.some(a => a.n === n && a.id === b.id && a.nivel === nivel)) avisos.push({id: b.id, nivel, n, centro: red2(r.centro(n)), m2: +(celdas * E * E).toFixed(1)});
    }
    if (!abierta) return;
  }
}
/** Mesas de los salones: [x, z, giro, largo]. Van de frente al muro del pizarrón y nunca sobre un muro, un pasillo o una escalera. */
function mobiliario(b, nivel, {plantas, muros, franjas, huecos, lados}) {
  const sal = [];
  const despejado = (x, z, r) => plantas.some(q => dentroDe(x, z, q)) && muros.every(m => aTramo(x, z, m.a, m.b) > r) && franjas.every(f => aTramo(x, z, f.a, f.b) > f.r + r) && !huecos.some(h => dentroDe(x, z, h));
  // Gobierno: mesas de la biblioteca y de las oficinas, entre la fachada y el corredor del patio.
  if (b.id === 'GOB') { for (const l of lados.filter(l => l.i === 0)) for (const d of nivel ? [4.6] : [3.6, 6.6]) for (let x = 3; x < l.L - 2; x += 3.1) { const q = l.en(x, d); if (despejado(...q, 1.1)) sal.push([...red2(q), +(-Math.atan2(l.u[1], l.u[0])).toFixed(3), 1.7]); } return sal; }
  for (const l of lados) {
    if (l.tipo[0] !== 'g' || b.id === '5' && ![3, 9].includes(l.i)) continue; const R = HUECO[l.tipo], clave = b.id === 'LAB' ? (l.i === 1 ? 'LABP' : 'LABO') : b.id;
    const tramos = b.id === '5' ? Array.from({length: 6}, (_, m) => ({tipo: 'aula', a: m * l.L / 6, b: (m + 1) * l.L / 6})) : reparto(clave, l.L, l.voltear), giro = -Math.atan2(l.u[1], l.u[0]);
    for (const t of tramos) { if (t.tipo !== 'aula') continue; const w = t.b - t.a, largo = Math.min(1.9, (w - 1.6) / 2); if (largo < .7) continue; const cols = w > 9 ? 4 : 2; for (let f = 0; f < 3; f++) for (let c = 0; c < cols; c++) { const x = t.a + w * (c + .5) / cols, q = l.en(x, R + 3 + f * 1.9); if (despejado(...q, .95)) sal.push([...red2(q), +giro.toFixed(3), +largo.toFixed(2)]); } }
  }
  return sal;
}

/** Red de pasillos, escaleras y puentes con sus niveles. Sólo para el visor y las comprobaciones: rutas.json sigue siendo de planta baja. */
function redInterior(data, D, X, Z) {
  const nodos = [], tramos = [], lista = id => Array.isArray(id) ? id : [id], ejes = [];
  const nodo = (q, nivel, id) => { const ya = nodos.findIndex(n => n.nivel === nivel && Math.hypot(n.x - q[0], n.z - q[1]) < .15); if (ya >= 0) { for (const e of id) if (!nodos[ya].edificios.includes(e)) nodos[ya].edificios.push(e); return ya; } nodos.push({x: +q[0].toFixed(2), z: +q[1].toFixed(2), nivel, edificios: [...id]}); return nodos.length - 1; };
  for (const g of D.galerias) for (const k of g.niveles) ejes.push({a: g.a, b: g.b, r: g.ancho / 2, k, id: [g.id], tipo: 'pasillo'});
  for (const p of D.pasillos) for (const k of p.niveles) p.puntos.slice(1).forEach((q, i) => ejes.push({a: p.puntos[i], b: q, r: p.ancho / 2, k, id: lista(p.id), tipo: 'pasillo'}));
  for (const r of data.bridges) for (const k of [1, 2]) ejes.push({a: [X(r.a[0]), Z(r.a[1])], b: [X(r.b[0]), Z(r.b[1])], r: r.width / 2, k, id: [], tipo: 'puente'});
  for (const e of ejes) e.cortes = [0, 1];
  const t = (q, e) => { const dx = e.b[0] - e.a[0], dz = e.b[1] - e.a[1]; return Math.max(0, Math.min(1, ((q[0] - e.a[0]) * dx + (q[1] - e.a[1]) * dz) / (dx * dx + dz * dz))); }, uniones = [];
  // Dos ejes se unen por sus puntos más próximos cuando sus anchos se tocan.
  for (let i = 0; i < ejes.length; i++) for (let j = i + 1; j < ejes.length; j++) { const e = ejes[i], f = ejes[j]; if (e.k !== f.k) continue; let m = null; const prueba = (p, q) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!m || d < m.d) m = {d, p, q}; };
    for (const q of [f.a, f.b]) prueba(masCerca(...q, e.a, e.b), q); for (const p of [e.a, e.b]) prueba(p, masCerca(...p, f.a, f.b));
    const x1 = e.b[0] - e.a[0], z1 = e.b[1] - e.a[1], x2 = f.b[0] - f.a[0], z2 = f.b[1] - f.a[1], det = x1 * z2 - z1 * x2; if (Math.abs(det) > 1e-6) { const u = ((f.a[0] - e.a[0]) * z2 - (f.a[1] - e.a[1]) * x2) / det, w = ((f.a[0] - e.a[0]) * z1 - (f.a[1] - e.a[1]) * x1) / det; if (u >= 0 && u <= 1 && w >= 0 && w <= 1) { const c = medio(e.a, e.b, u); m = {d: 0, p: c, q: c}; } }
    if (m.d < e.r + f.r - .5) { e.cortes.push(t(m.p, e)); f.cortes.push(t(m.q, f)); uniones.push([m.p, m.q, e, f]); } }
  const bocas = [...D.escaleras.map(e => ({...e, niveles: e.recta ? 2 : 3}))];
  for (const id of ['1', '2', '3', '4']) { const l = ladoDe(D.huella[id][0], 2), s = reparto(id, l.L, l.voltear).find(t => t.tipo === 'escalera'), x = (s.a + s.b) / 2; bocas.push({id, nombre: 'Escalera del Edificio ' + id, boca: l.en(x, 2), n: [-l.nf[0], -l.nf[1]], niveles: 3}); }
  const llegadas = [];
  for (const b of bocas) for (let k = 0; k < b.niveles; k++) { const q = b.recta && k ? [b.boca[0] + b.n[0] * b.fondo, b.boca[1] + b.n[1] * b.fondo] : b.boca; let m = null; for (const e of ejes) if (e.k === k && e.tipo === 'pasillo') { const p = masCerca(...q, e.a, e.b), d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!m || d < m.d) m = {d, p, e}; } if (b.recta && !k) m = null; if (m) m.e.cortes.push(t(m.p, m.e)); llegadas.push({b, k, q, m}); }
  const une = (a, b, tipo, mas = {}) => { if (a === b || tramos.some(s => s.de === a && s.a === b || s.de === b && s.a === a)) return; const p = nodos[a], q = nodos[b], alto = Math.abs(p.nivel - q.nivel) * data.storeyHeight; tramos.push({de: a, a: b, tipo, metros: +(Math.hypot(p.x - q.x, p.z - q.z) + alto * 2).toFixed(2), ...mas}); };
  for (const e of ejes) { const c = [...new Set(e.cortes.map(x => +x.toFixed(4)))].sort((a, b) => a - b).map(x => nodo(medio(e.a, e.b, x), e.k, e.id)); c.slice(1).forEach((n, i) => une(c[i], n, e.tipo)); }
  for (const [p, q, e, f] of uniones) une(nodo(p, e.k, e.id), nodo(q, f.k, f.id), e.tipo === 'puente' || f.tipo === 'puente' ? 'puente' : 'pasillo');
  let previo = null; for (const {b, k, q, m} of llegadas) { const n = nodo(q, k, [b.id]); if (m) une(n, nodo(m.p, k, m.e.id), 'pasillo'); if (k) { const ux = -b.n[1], uz = b.n[0], m = (b.recta ? 0 : 1) * .8, en = (s, f, alto) => [+(b.boca[0] + ux * s * m + b.n[0] * f).toFixed(2), +(b.boca[1] + uz * s * m + b.n[1] * f).toFixed(2), +(k - 1 + alto).toFixed(2)]; une(previo, n, 'escalera', {nombre: b.nombre, ...(b.recta ? {} : {puntos: [en(1, .1, 0), en(1, 3.1, .5), en(1, 3.8, .5), en(-1, 3.8, .5), en(-1, 3.1, .5), en(-1, .1, 1)]})}); } previo = n; }
  // Edificios de una sola planta: un punto dentro, unido luego a su entrada en la red de planta baja.
  const sueltos = []; { const a = ladoDe(D.huella.AUD[0], 1), c = ladoDe(D.huella.CAF[0], 1), q = ladoDe(D.huella.CAFE[0], 0); for (const [id, p] of [['AUD', a.en(1.9, 5.6)], ['CAF', c.en(c.L / 2, 2.6)], ['CAFE', medio(medio(...[0, 2].map(i => D.huella.CAFE[0][i])), q.en(q.L / 2, 0), 0)]]) sueltos.push([nodo(p, 0, [id]), id]); }
  return {nodos, tramos, sueltos, entradas: llegadas.filter(l => l.b.recta && !l.k).map(l => nodo(l.q, 0, [l.b.id])).concat(D.pasillos.filter(p => p.nombre.startsWith('Entrada de Gob')).map(p => nodo(p.puntos[0], 0, [p.id])))};
}

/** Une la red interior con la peatonal de planta baja. Devuelve nodos {x, z, nivel, edificios} y tramos {de, a, metros, tipo, puntos?}. */
export function caminosInteriores({red}, rutas) {
  const nodos = red.nodos.map(n => ({...n})), tramos = [...red.tramos], por = new Map(), base = [];
  for (const n of rutas.nodos) { por.set(n.id, nodos.length); nodos.push({x: n.x, z: n.z, nivel: 0, edificios: [], id: n.id}); }
  const une = (a, b, tipo) => tramos.push({de: a, a: b, tipo, metros: +Math.hypot(nodos[a].x - nodos[b].x, nodos[a].z - nodos[b].z).toFixed(2)}), cerca = (i, max) => { let m = null; for (const n of rutas.nodos) { const d = Math.hypot(n.x - nodos[i].x, n.z - nodos[i].z); if (d < max && (!m || d < m.d)) m = {d, i: por.get(n.id)}; } return m; };
  for (const e of rutas.aristas) { base.push([por.get(e.de), por.get(e.a)]); une(por.get(e.de), por.get(e.a), 'exterior'); }
  for (const t of red.tramos) { const a = nodos[t.de], b = nodos[t.a]; if (a.nivel || b.nivel || t.tipo !== 'pasillo') continue; const dx = b.x - a.x, dz = b.z - a.z;
    for (const [i, j] of base) { const c = nodos[i], d = nodos[j], ex = d.x - c.x, ez = d.z - c.z, det = dx * ez - dz * ex; if (Math.abs(det) < 1e-6) continue; const s = ((c.x - a.x) * ez - (c.z - a.z) * ex) / det, u = ((c.x - a.x) * dz - (c.z - a.z) * dx) / det; if (s < 0 || s > 1 || u < 0 || u > 1) continue; const n = nodos.push({x: +(a.x + dx * s).toFixed(2), z: +(a.z + dz * s).toFixed(2), nivel: 0, edificios: []}) - 1; for (const q of [t.de, t.a]) une(n, q, 'pasillo'); for (const q of [i, j]) une(n, q, 'exterior'); } }
  for (const i of red.entradas) { const m = cerca(i, 16); if (m) une(i, m.i, 'exterior'); }
  for (const [i, id] of red.sueltos) une(i, por.get(rutas.destinos.find(d => d.id === id).nodo), 'pasillo');
  return {nodos, tramos};
}
/** Camino más corto entre dos nodos; `vale` permite excluir tramos. */
export function caminoInterior({nodos, tramos}, de, a, vale = () => true) {
  const vecinos = nodos.map(() => []); for (const t of tramos) if (vale(t)) { vecinos[t.de].push([t.a, t]); vecinos[t.a].push([t.de, t]); }
  const D = new Map([[de, 0]]), prev = new Map(), cola = new Set([de]);
  while (cola.size) { let u = null; for (const k of cola) if (u === null || D.get(k) < D.get(u)) u = k; cola.delete(u); if (u === a) break; for (const [v, t] of vecinos[u]) { const d = D.get(u) + t.metros; if (d < (D.get(v) ?? Infinity)) { D.set(v, d); prev.set(v, [u, t]); cola.add(v); } } }
  if (!D.has(a)) return null; const pasos = []; for (let n = a; n !== de;) { const [u, t] = prev.get(n); pasos.unshift({de: u, a: n, t}); n = u; } return {metros: D.get(a), pasos};
}
