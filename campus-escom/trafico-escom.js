// trafico-escom.js · Simulación del tráfico y los peatones alrededor de ESCOM. Sin three: trafico-visor.js la dibuja y verificar-campus-escom.mjs la prueba.
// Es ilustrativa: no reproduce aforos, horarios ni tiempos reales de semáforo. Las calles, los sentidos y los dos semáforos salen de OpenStreetMap.
// Cada vehículo sigue una lista de tramos; guarda distancia con el de adelante (modelo IDM), se detiene en rojo, cede el paso y respeta el cruce peatonal.
import {EJE, ORIENTE as O, PONIENTE as P, INTERNA, AVANCE as A, ENTRADA, COTA, curva, suavizar} from 'trazo-calles';

/** Vehículos por minuto de cada nivel: [avenida, por carril; calles que se cruzan; calle interna; estacionamiento]. */
export const NIVELES = {apagado: null, bajo: [4.5, 1.8, 1, 1.2], medio: [9, 3.4, 1.8, 2], alto: [13, 4.4, 2.4, 2.6]};
export const PEATONES = {bajo: 26, medio: 52, alto: 96};
export const CUPO = {vehiculos: 170, peatones: 96};
const LARGO = {trolebus: 12};
const CICLO = 62;
/** Segundos entre trolebuses de cada sentido. Ilustrativo: no hay horario oficial en el modelo. */
export const PASO_TROLEBUS = {min: 30, max: 180, inicial: 60};

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const pto = p => [p[0], p[1]];
/** Curva de vuelta entre dos posiciones con rumbo [x, z, ux, uz]. */
function vuelta(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * .42, p1 = [a[0] + a[2] * l, a[1] + a[3] * l], p2 = [b[0] - b[2] * l, b[1] - b[3] * l]; return Array.from({length: 13}, (_, i) => { const t = i / 12, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * b[k]); }); }
const inverso = p => [p[0], p[1], -p[2], -p[3]];

// ───── Tramos ─────
const {oriente: o, poniente: w, mendizabalOriente: mo, mendizabalPoniente: mp, corredor: c} = EJE;
const sEnt = c.cerca(...ENTRADA[0]), esquina = c.cerca(31.65, 175.74), sA = mo.cerca(-4.6, -203.07);
const dc = s => s < esquina - 14 ? INTERNA.carril : s > esquina ? 1.4 : INTERNA.carril - .2 * (s - esquina + 14) / 14;
const interna = (s0, s1, lado) => { const n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / 2.5)); return Array.from({length: n + 1}, (_, i) => { const s = s0 + (s1 - s0) * i / n; return pto(c.en(s, lado * dc(s))); }); };
const ent = curva(ENTRADA), en = (s, lado) => ent.en(s, lado * 1.65), sc = A.corredorO - 10, sm = A.corredorO + 13;
const TRAMOS = {};
const tramo = (id, puntos, v, siguiente, extra = {}) => { const k = curva(puntos); TRAMOS[id] = {id, c: k, largo: k.largo, v, siguiente, y: () => COTA.rueda, ...extra}; };
tramo('E1a', o.paralela(O.carril[0], 0, sc), 13.5, ['E1b', 'CSg']); tramo('E1b', o.paralela(O.carril[0], sc, sm), 13.5, ['E1c']); tramo('E1c', o.paralela(O.carril[0], sm), 13.5, []);
tramo('E2a', o.paralela(O.carril[1], 0, A.glorietaO - 8), 14, ['E2b', 'MO']); tramo('E2b', o.paralela(O.carril[1], A.glorietaO - 8), 14, []);
tramo('ET', o.paralela(O.trole), 10.5, []);
tramo('MO', [...vuelta(o.en(A.glorietaO - 8, O.carril[1]), mo.en(14, -2.3)), ...mo.paralela(-2.3, 14).slice(1)], 12, []);
tramo('W1a', w.paralela(P.carril[0], 0, A.semaforoB + 9), 13.5, ['W1b']); tramo('W1b', w.paralela(P.carril[0], A.semaforoB + 9), 13.5, []);
tramo('W2', w.paralela(P.carril[1]), 14, []); tramo('WT', w.paralela(P.trole), 10.5, []);
tramo('MP', [...mp.paralela(2.2, 0, mp.largo - 13), ...vuelta(mp.en(mp.largo - 13, 2.2), w.en(A.semaforoB + 9, P.carril[0])).slice(1)], 12, ['W1b']);
tramo('CSg', vuelta(o.en(sc, O.carril[0]), c.en(17, INTERNA.carril)), 5, ['CSa']);
tramo('CSa', interna(17, sEnt - 8, 1), 8, ['CSb', 'PI']); tramo('CSb', interna(sEnt - 8, sEnt + 9, 1), 8, ['CSc']); tramo('CSc', interna(sEnt + 9, c.largo - 11, 1), 8, []);
tramo('CNa', interna(c.largo - 11, sEnt + 10, -1), 8, ['CNb', 'PIn']); tramo('CNb', interna(sEnt + 10, sEnt - 10, -1), 8, ['CNc']); tramo('CNc', interna(sEnt - 10, 11, -1), 8, ['CNg']);
tramo('CNg', vuelta(inverso(c.en(11, -INTERNA.carril)), o.en(sm, O.carril[0])), 5, ['E1c']);
const rampa = (de, a) => (s, L) => de + (a - de) * Math.min(1, s / L);
tramo('PI', vuelta(c.en(sEnt - 8, INTERNA.carril), en(5, 1)), 4, ['PL'], {y: rampa(COTA.rueda, .12)});
tramo('PIn', vuelta(inverso(c.en(sEnt + 10, -INTERNA.carril)), en(5, 1)), 4, ['PL'], {y: rampa(COTA.rueda, .12)});
// Circuito del estacionamiento por los carriles de OSM, en un solo sentido: baja junto al Edificio 4 y sube por el lado de la reja.
const patio = suavizar([pto(en(5, 1)), pto(en(14.5, 1)), [73.4, -27.4], [59.6, 1.6], [46.5, 30], [34.6, 56.2], [36.4, 61], [57.9, 70.2], [62.4, 69.2], [75.6, 43.1], [88.7, 14.1], [101.2, -12.6], pto(en(9, -1)), pto(en(5, -1))], 3);
tramo('PL', patio, 4.2, ['POd', 'POi'], {y: (s, L) => COTA.cajon + .005 - .12 * Math.max(0, 1 - Math.min(s, L - s) / 4)});
// Eje Central, a los lados del Metro: sólo de paso.
const {cardenasNorte: cn, cardenasSur: cs, cardenasLateral: cl} = EJE;
for (const [id, eje, d, v] of [['L1', cn, 1.9, 14], ['L2', cn, -1.9, 15], ['L3', cs, 2.2, 14], ['L4', cs, -2.2, 15], ['L5', cl, 0, 9]]) tramo(id, eje.paralela(d), v, []);
const salida = inverso(en(5, -1));
tramo('POd', vuelta(salida, c.en(sEnt + 9, INTERNA.carril)), 4, ['CSc'], {y: rampa(.12, COTA.rueda)}); tramo('POi', vuelta(salida, inverso(c.en(sEnt - 10, -INTERNA.carril))), 4, ['CNc'], {y: rampa(.12, COTA.rueda)});
/** Metros que tardan en separarse dos ramales que nacen del mismo tramo: hasta ahí se estorban. */
const HERMANOS = {}; for (const t of Object.values(TRAMOS)) for (const a of t.siguiente) for (const b of t.siguiente) if (a !== b) { let s = 0; const A = TRAMOS[a], B = TRAMOS[b]; while (s < Math.min(A.largo, B.largo)) { const p = A.c.en(s), q = B.c.en(B.c.cerca(p[0], p[1])); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) break; s += .5; } (HERMANOS[a] ??= []).push([b, s]); }
export {TRAMOS};

/** Rutas: [tramos, índice de la tasa en NIVELES, peso, sólo con maniobras]. */
const RUTAS = [
  [['E1a', 'E1b', 'E1c'], 0, 1], [['E2a', 'E2b'], 0, 1], [['W1a', 'W1b'], 0, 1], [['W2'], 0, 1],
  [['L1'], 0, .9], [['L2'], 0, .9], [['L3'], 0, .8], [['L4'], 0, .8], [['L5'], 1, 1],
  [['E2a', 'MO'], 1, 1], [['MP', 'W1b'], 1, 1], [['E1a', 'CSg', 'CSa', 'CSb', 'CSc'], 2, 1], [['CNa', 'CNb', 'CNc', 'CNg', 'E1c'], 2, 1],
  [['E1a', 'CSg', 'CSa', 'PI', 'PL', 'POi', 'CNc', 'CNg', 'E1c'], 3, .4, true], [['CNa', 'PIn', 'PL', 'POd', 'CSc'], 3, .3, true], [['CNa', 'PIn', 'PL', 'POi', 'CNc', 'CNg', 'E1c'], 3, .3, true],
];
/** Vía de cada ruta: por el Eje Central (la avenida del Metro) pasan también los pesados; por Bátiz, micros y autobuses; por las demás, sólo autos y motos. */
const viaDe = ruta => /^L[1-4]$/.test(ruta[0]) ? 'central' : ['E1c', 'E2b', 'W1b', 'W2'].includes(ruta.at(-1)) && /^(E1a|E2a|W1a|W2)$/.test(ruta[0]) && !ruta.includes('PL') ? 'avenida' : 'calle';
const en1 = (id, [x, z]) => TRAMOS[id].c.cerca(x, z);
/** Líneas de alto fijas: semáforos y cruce peatonal. */
export const ALTOS = [
  ...['W1a', 'W2', 'WT'].flatMap((id, i) => { const d = [...P.carril, P.trole][i]; return [[id, en1(id, w.en(A.semaforoA - 9.6, d)), 'A', 0], [id, en1(id, w.en(A.semaforoB - 25.6, d)), 'B', 0], [id, en1(id, w.en(A.pasoP - 4.4, d)), 'P', 0]]; }),
  ['MO', en1('MO', mo.en(sA - 15.6, -2.3)), 'A', 1], ['MP', en1('MP', mp.en(mp.largo - 15.6, 2.2)), 'B', 1],
  ['E1a', en1('E1a', o.en(A.pasoO - 4.4, O.carril[0])), 'O', 0], ['E2b', en1('E2b', o.en(A.pasoO - 4.4, O.carril[1])), 'O', 0], ['ET', en1('ET', o.en(A.pasoO - 4.4, O.trole)), 'O', 0],
].map(([id, s, control, fase]) => ({id, s, control, fase}));
/** Cruce de Mendizábal con Bátiz: nadie entra mientras lo ocupe quien viene por la otra calle, aunque tenga verde. */
const CAJA = [['MO', en1('MO', mo.en(sA, -2.3))], ['W1a', en1('W1a', w.en(A.semaforoA, P.carril[0]))], ['W2', en1('W2', w.en(A.semaforoA, P.carril[1]))], ['WT', en1('WT', w.en(A.semaforoA, P.trole))]].map(([id, m]) => [id, m, ALTOS.find(a => a.id === id && a.control === 'A').s]);
const LIBRE_A = Object.fromEntries(CAJA.map(([id, m]) => [id, m + 15]));
const cruzaTrole = [en1('ET', o.en(A.corredorO - 7, O.trole)), en1('ET', o.en(A.corredorO + 8, O.trole))];
/** Ceda el paso al final de un tramo cuando se sigue por otro: [tramo, siguiente, [[tramo con prioridad, desde, hasta, segundos de antelación]…]]. Infinity = hasta el final. */
const CEDAS = [
  ['E1a', 'CSg', [['ET', cruzaTrole[0] - 8, cruzaTrole[0] + 12, 3.5]]],
  ['CNc', 'CNg', [['E1b', 0, Infinity, 0], ['E1a', TRAMOS.E1a.largo, Infinity, 4.6, 'E1b'], ['E1c', 0, 5, 0], ['ET', cruzaTrole[1] - 8, cruzaTrole[1] + 12, 6]]],
  ['CNa', 'PIn', [['CSb', 0, Infinity, 0], ['CSa', TRAMOS.CSa.largo, Infinity, 4.5], ['PI', 0, Infinity, 0], ['PL', 0, 5, 0], ['POd', 0, Infinity, 0], ['POi', 0, Infinity, 0]]],
  ['CSa', 'PI', [['PIn', 0, Infinity, 0], ['PL', 0, 4, 0]]],
  ['CSa', 'CSb', [['PIn', 0, Infinity, 0], ['POi', 0, Infinity, 0]]],
  ['PL', 'POd', [['CSb', 0, Infinity, 0], ['CSa', TRAMOS.CSa.largo, Infinity, 4, 'CSb'], ['CSc', 0, 5, 0], ['PIn', 0, Infinity, 0]]],
  ['PL', 'POi', [['CSb', 0, Infinity, 0], ['CSa', TRAMOS.CSa.largo, Infinity, 5], ['CNb', 0, Infinity, 0], ['CNa', TRAMOS.CNa.largo, Infinity, 7, 'CNb'], ['CNc', 0, 5, 0], ['PIn', 0, Infinity, 0], ['CNa', TRAMOS.CNa.largo, Infinity, 2, 'PIn'], ['PI', 0, 6, 0]]],
];
const cedaDe = new Map(CEDAS.map(([a, b, l]) => [a + '>' + b, l]));
export const SEMAFOROS = [
  {id: 'A', fase: 0, en: w.en(A.semaforoA - 9.2, P.guarnicion + .9)}, {id: 'A', fase: 1, en: mo.en(sA - 15.2, 5.6)},
  {id: 'B', fase: 0, en: w.en(A.semaforoB - 25.2, P.guarnicion + .9)}, {id: 'B', fase: 1, en: mp.en(mp.largo - 15.2, 5.8)},
];
/** Color de un semáforo en el segundo t: fase 0 es la avenida y fase 1 la calle que cruza. */
export function luz(id, fase, t) { const u = (t + (id === 'B' ? CICLO - 7 : 0)) % CICLO; return fase === 0 ? (u < 34 ? 'verde' : u < 37.5 ? 'amarillo' : 'rojo') : (u < 40 ? 'rojo' : u < 55 ? 'verde' : u < 58.5 ? 'amarillo' : 'rojo'); }

// ───── Red de peatones ─────
/** Une la red peatonal del campus con las banquetas y el cruce de la avenida. rutas: {nodos, aristas} de route-data. */
function redPeatonal(rutas, camino) {
  const nodos = [], pasos = [], vecinos = [], mapa = new Map(), nodo = (x, z, y) => { nodos.push([x, z, y]); vecinos.push([]); return nodos.length - 1; };
  const unir = (a, b, cruce = null) => { const l = Math.hypot(nodos[a][0] - nodos[b][0], nodos[a][1] - nodos[b][1]); pasos.push({a, b, l, cruce}); vecinos[a].push([b, l, cruce]); vecinos[b].push([a, l, cruce]); };
  for (const a of rutas.aristas) { if (a.tipo !== 'exterior') continue; const par = [a.de, a.a].map(id => { if (!mapa.has(id)) { const n = rutas.nodos.find(n => n.id === id); mapa.set(id, nodo(n.x, n.z, .32)); } return mapa.get(id); }); unir(...par); }
  const campus = nodos.length, linea = (eje, d, s0, s1, y) => { const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 9)); let u = null, l = []; for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, p = eje.en(s, typeof d === 'function' ? d(s) : d), k = nodo(p[0], p[1], y); if (u !== null) unir(u, k); u = k; l.push(k); } return l; };
  const cerca = (x, z, lista) => lista.reduce((m, k) => { const e = Math.hypot(nodos[k][0] - x, nodos[k][1] - z); return e < m[1] ? [k, e] : m; }, [null, Infinity]);
  const sur1 = linea(o, 6, A.glorietaO + 40, A.pasoO, COTA.banqueta), sur2 = linea(o, 6, A.pasoO, A.corredorO - 13, COTA.banqueta), nor1 = linea(w, 6.2, 128, A.pasoP, COTA.banqueta), nor2 = linea(w, 6.2, A.pasoP, A.retornoP - 8, COTA.banqueta);
  unir(sur1.at(-1), sur2[0]); unir(nor1.at(-1), nor2[0]);
  const a = nodo(...pto(o.en(A.pasoO, O.camellon)), .13), b = nodo(...pto(w.en(A.pasoP, P.camellon)), .13); unir(sur2[0], a, 'O'); unir(a, b); unir(b, nor2[0], 'P');
  const banqueta = linea(c, s => INTERNA.media + 1, 14, sEnt - 6, COTA.banqueta); unir(sur2.at(-1), banqueta[0]);
  // Puertas junto a la calle interna: el nodo del campus más cercano a la banqueta.
  for (const [x, z] of [[140.06, -68.12]]) { const [k, e] = cerca(x, z, Array.from({length: campus}, (_, i) => i)), [q] = cerca(x, z, banqueta); if (e < 6) unir(k, q); }
  // Andador al Metro: sale por el acceso de la cafetería y llega a la entrada oriente de la estación.
  const metro = []; if (camino.length) { let u = cerca(...camino[0], Array.from({length: campus}, (_, i) => i))[0]; camino.forEach(([x, z], i) => { const a = i ? camino[i - 1] : [x, z], n = Math.max(1, Math.ceil(Math.hypot(x - a[0], z - a[1]) / 12)); for (let k = 1; k <= n; k++) { const v = nodo(a[0] + (x - a[0]) * k / n, a[1] + (z - a[1]) * k / n, .15); unir(u, v); u = v; metro.push(v); } }); }
  const avenida = [...(metro.length ? [metro.at(-1), metro.at(-1), metro.at(-1), metro[Math.floor(metro.length / 2)]] : []), sur1[0], sur1[Math.floor(sur1.length / 2)], sur2.at(-2), nor1[0], nor2.at(-1), nor2[2], banqueta.at(-1)];
  const interior = Array.from({length: campus}, (_, i) => i).filter(k => { const v = new Set([k]), cola = [k]; while (cola.length && v.size < 40) for (const [n] of vecinos[cola.pop()]) if (n < campus && !v.has(n)) { v.add(n); cola.push(n); } return v.size >= 40; });
  return {nodos, vecinos, avenida, interior};
}
function caminoMinimo(red, de, a) {
  const D = new Map([[de, 0]]), prev = new Map(), cola = new Set([de]);
  while (cola.size) { let u = null; for (const k of cola) if (u === null || D.get(k) < D.get(u)) u = k; cola.delete(u); if (u === a) break; for (const [v, l] of red.vecinos[u]) { const e = D.get(u) + l; if (e < (D.get(v) ?? Infinity)) { D.set(v, e); prev.set(v, u); cola.add(v); } } }
  if (de !== a && !prev.has(a)) return null; const l = [a]; while (l[0] !== de) l.unshift(prev.get(l[0])); return l;
}

/**
 * cajones: lugares libres del estacionamiento [{x, z, dx, dz}] (rumbo del cajón). tipoDe(u, via): diseño que circula por esa vía ('central', 'avenida' o 'calle'); motoDe(u): diseño de moto; esMoto(tipo); largoDe(tipo): largo en metros.
 * paradas: [{x, z}] del trolebús. rutas: red peatonal del campus.
 */
export function crearSimulacion({cajones = [], tipoDe = () => 'sedan', motoDe = () => 'moto', esMoto = t => t === 'moto', largoDe = () => 4.5, paradas = [], rutas = null, camino = [], semilla = 20261229} = {}) {
  const azar = azarDe(semilla), ajustes = {nivel: 'bajo', motos: true, maniobras: true, peatones: true, nivelPeatones: 'bajo', trolebus: true, cadaTrole: PASO_TROLEBUS.inicial};
  const enTramo = Object.fromEntries(Object.keys(TRAMOS).map(k => [k, []])), vehiculos = [], gente = [], cruce = {O: {dentro: 0, espera: 0, desde: -99}, P: {dentro: 0, espera: 0, desde: -99}};
  let t = 0, numero = 0; const fuentes = RUTAS.map(() => azar() * 6), sigTrole = {ET: 4, WT: 30};
  // Cajones donde se puede maniobrar: la curva sale del carril y entra de frente.
  const lugares = cajones.map(q => { const L = TRAMOS.PL, s = L.c.cerca(q.x, q.z), p = L.c.en(s), d = Math.hypot(q.x - p[0], q.z - p[1]); if (d < 3 || d > 8.5 || s < 14 || s > L.largo - 14) return null;
    const s0 = s - 6.6, a = L.c.en(s0), n = [(q.x - p[0]) / d, (q.z - p[1]) / d], k = Math.sign(q.dx * n[0] + q.dz * n[1]) || 1, b = [q.x, q.z, q.dx * k, q.dz * k]; if (Math.abs(q.dx * n[0] + q.dz * n[1]) < .8) return null;
    return {s: s0, c: curva(vuelta(a, b)), libre: true}; }).filter(Boolean);
  const trole = {}; for (const id of ['ET', 'WT']) trole[id] = paradas.map(p => { const s = TRAMOS[id].c.cerca(p.x, p.z), q = TRAMOS[id].c.en(s); return Math.hypot(q[0] - p.x, q[1] - p.z) < 5 ? s : null; }).filter(s => s !== null).sort((a, b) => a - b);

  function nacer(ruta, tipo, v0) {
    const id = ruta[0], L = LARGO[tipo] ?? largoDe(tipo) ?? 4.6, ultimo = enTramo[id].reduce((m, v) => Math.min(m, v.s - v.L / 2), Infinity);
    if (vehiculos.length >= CUPO.vehiculos || ultimo < L + 7) return null;
    const v = {n: ++numero, tipo, L, ruta, i: 0, s: L / 2, v: Math.min(v0, ultimo < 40 ? 7 : v0), deseo: (.9 + azar() * .18) * (L > 8 && tipo !== 'trolebus' ? .82 : 1), tono: azar(), moto: esMoto(tipo), lado: esMoto(tipo) ? (azar() - .5) * 1.1 : (azar() - .5) * (L > 6 ? .04 : .24), edad: 0, estado: 'rueda', parada: 0, u: 0};
    if (ruta.includes('PL') && azar() < .75) { const l = lugares.filter(q => q.libre); if (l.length) { v.lugar = l[Math.floor(azar() * l.length)]; v.lugar.libre = false; } }
    vehiculos.push(v); enTramo[id].push(v); return v;
  }
  const quitar = v => { const l = enTramo[v.ruta[v.i]], k = l.indexOf(v); if (k >= 0) l.splice(k, 1); };
  function borrar(v) { quitar(v); if (v.lugar) v.lugar.libre = true; vehiculos.splice(vehiculos.indexOf(v), 1); }
  /** ¿Hay alguien con prioridad ocupando o por llegar? */
  function ocupado(lista, yo) {
    for (const [id, desde, hasta, seg, sigue] of lista) for (const q of enTramo[id]) { if (q === yo || (sigue && q.ruta[q.i + 1] !== sigue)) continue; if (q.s + q.L / 2 > desde - Math.max(q.v, q.tipo === 'trolebus' ? 4 : 0) * seg - (seg ? 4 : 0) && q.s - q.L / 2 < hasta) return true; }
    return false;
  }
  function frenada(v, gap, vl) { const s = Math.max(gap, .1), q = 2 + Math.max(0, v.v * 1.25 + v.v * (v.v - vl) / (2 * Math.sqrt(1.7 * 2.3))); return (q / s) ** 2; }

  function mover(v, dt) {
    v.edad += dt; let tr = TRAMOS[v.ruta[v.i]];
    if (v.estado === 'entra') { v.u += Math.min(2.2, .8 + v.u * .4, .5 + (v.lugar.c.largo - v.u) * .7) * dt; v.v = 1.6; if (v.u > 5.5 && enTramo.PL.includes(v)) quitar(v); if (v.u >= v.lugar.c.largo - .02) { v.u = v.lugar.c.largo; v.estado = 'quieto'; v.hasta = t + 25 + azar() * 60; v.v = 0; } return; }
    if (v.estado === 'quieto') { if (t > v.hasta && !enTramo.PL.some(q => q.s > v.lugar.s - 16 && q.s < v.lugar.s + 11)) { v.estado = 'sale'; v.s = v.lugar.s; enTramo.PL.push(v); } return; }
    if (v.estado === 'sale') { v.u -= Math.min(1.7, .6 + (v.lugar.c.largo - v.u) * .5, .4 + v.u * .7) * dt; v.v = 0; if (v.u <= .02) { v.u = 0; v.estado = 'rueda'; v.lugar.libre = true; v.lugar = null; } return; }
    // Velocidad deseada: la del tramo y la del siguiente si viene una vuelta.
    let v0 = tr.v * v.deseo * (v.tipo === 'trolebus' ? .92 : 1); { let d = tr.largo - v.s; for (let k = v.i + 1; k < v.ruta.length && d < 60; k++) { const n = TRAMOS[v.ruta[k]]; v0 = Math.min(v0, Math.sqrt(n.v * n.v * v.deseo * v.deseo + 2 * 1.6 * Math.max(0, d))); d += n.largo; } }
    let inter = 0; const frente = v.s + v.L / 2, alto = (g, forzoso) => { if (g > -1.2 && (forzoso || v.v * v.v / (2 * Math.max(g, .1)) < 4.6)) inter = Math.max(inter, frenada(v, g + 1.2, 0)); };
    // El de adelante, en este tramo o en los que siguen.
    for (const [r, s] of HERMANOS[v.ruta[v.i]] || []) for (const q of enTramo[r]) if (q.s > v.s && q.s - q.L / 2 < s) inter = Math.max(inter, frenada(v, q.s - q.L / 2 - frente, q.v));
    { let base = 0; for (let k = v.i; k < v.ruta.length && base - frente < 60; k++) {
      const id = v.ruta[k]; let l = null; for (const q of enTramo[id]) if (q !== v && (k > v.i || q.s > v.s || (q.s === v.s && q.n < v.n)) && (!l || q.s < l.s)) l = q;
      if (l) { inter = Math.max(inter, frenada(v, base + l.s - l.L / 2 - frente, l.v)); break; }
      base += TRAMOS[id].largo;
      // La cola de quien ya tomó otro ramal todavía estorba en la bifurcación.
      for (const [r, s] of HERMANOS[v.ruta[k + 1]] || []) for (const q of enTramo[r]) if (q.s - q.L / 2 < s) inter = Math.max(inter, frenada(v, base + q.s - q.L / 2 - frente, q.v));
    } }
    // Quien va por la avenida abre lugar al que ya sale de la calle interna.
    if (v.ruta[v.i] === 'E1a' || v.ruta[v.i] === 'E1b') { const falta = tr.largo - v.s + (v.ruta[v.i] === 'E1a' ? (v.ruta[v.i + 1] === 'E1b' ? TRAMOS.E1b.largo : NaN) : 0); for (const q of enTramo.CNg) { const g = falta - (TRAMOS.CNg.largo - q.s) - (v.L + q.L) / 2; if (g > 0 && g < 60) inter = Math.max(inter, frenada(v, g, q.v)); } }
    // Cortesía: si el primero de la fila lleva más de medio minuto detenido para salir de la calle interna, el siguiente de la avenida le da el paso.
    if (v.ruta[v.i] === 'E1a' && v.ruta[v.i + 1] === 'E1b' && enTramo.CNc.some(q => q.aguarda > 35 && TRAMOS.CNc.largo - q.s < 9)) alto(tr.largo - 7 - frente, false);
    // Semáforos y cruce peatonal.
    { let base = 0; for (let k = v.i; k < v.ruta.length && base - frente < 60; k++) { const id = v.ruta[k];
      for (const a of ALTOS) { if (a.id !== id) continue; const g = base + a.s - frente; if (g < -1.2 || g > 60) continue; const cr = cruce[a.control];
        if (cr) { if (cr.dentro || (cr.espera && t - cr.desde > 9)) alto(g, cr.dentro > 0 && g > 0); } else { const c = a.control === 'A' && CAJA.some(([q, m, linea]) => (q === 'MO') === (a.fase === 0) && enTramo[q].some(x => x.s + x.L / 2 > linea + 1 && x.s - x.L / 2 < m + (q === 'MO' ? 6.5 : 15))) ? 'rojo' : luz(a.control, a.fase, t); if (c === 'rojo') alto(g, g > 0);
          // No se entra al cruce si del otro lado no hay lugar para salir de él.
          else if (a.control === 'A' && a.fase === 0 && g > 0 && enTramo[id].some(q => q !== v && q.s > a.s + q.L / 2 && q.s - q.L / 2 < LIBRE_A[id] + v.L + 1.5 && q.v < 2.5)) alto(g, false); else if (c === 'amarillo') alto(g, false); } }
      base += TRAMOS[id].largo; } }
    // Ceda el paso al final de los próximos dos tramos.
    { let base = tr.largo; for (let k = v.i; k < Math.min(v.i + 2, v.ruta.length - 1); k++) { const l = cedaDe.get(v.ruta[k] + '>' + v.ruta[k + 1]), g = base - frente; if (l && g > -.6 && g < 30 && ocupado(l, v)) alto(g - .4, true); base += TRAMOS[v.ruta[k + 1]].largo; } }
    v.aguarda = v.ruta[v.i] === 'CNc' ? (v.aguarda ?? 0) + (v.v < .5 ? dt : 0) : 0;
    // Paradas del trolebús.
    if (v.tipo === 'trolebus') { const l = trole[v.ruta[0]], s = l[v.parada]; if (s !== undefined) { const g = s + 4 - frente; if (g < -6) v.parada++; else { if (g < 60) alto(g, true); if (v.v < .15 && g < 2) { v.espera = (v.espera ?? 0) + dt; if (v.espera > 9) { v.espera = 0; v.parada++; } } } } }
    if (v.lugar && v.ruta[v.i] === 'PL') { const g = v.lugar.s - v.s; if (g < 14) v0 = Math.min(v0, Math.max(1.4, Math.sqrt(2 + 2 * Math.max(0, g)))); if (g <= .15) { v.s = v.lugar.s; v.estado = 'entra'; v.u = 0; return; } }
    const a = Math.max(-7, 1.7 * (1 - (v.v / Math.max(.5, v0)) ** 4 - inter)); v.v = Math.max(0, v.v + a * dt); v.s += v.v * dt;
    if (v.L > 8 && v.i === v.ruta.length - 1 && v.tipo !== 'trolebus' && v.s + v.L / 2 > tr.largo) { borrar(v); return; }
    while (v.s > tr.largo) { if (v.i === v.ruta.length - 1) { borrar(v); return; } quitar(v); v.s -= tr.largo; v.i++; tr = TRAMOS[v.ruta[v.i]]; enTramo[v.ruta[v.i]].push(v); }
  }

  // ── Peatones ──
  const red = rutas ? redPeatonal(rutas, camino) : null, elegir = l => l[Math.floor(azar() * l.length)];
  function pasear(g) { const deAvenida = g.avenida ? azar() < .7 : azar() < .08; for (let k = 0; k < 4; k++) { const l = caminoMinimo(red, g.nodo, elegir(deAvenida ? red.avenida : red.interior)); if (l && l.length > 1) { g.camino = l; g.k = 0; g.s = 0; return; } } g.camino = null; g.pausa = 3; }
  function nuevoPeaton() { const avenida = gente.length % 3 === 0, nodo = elegir(avenida ? red.avenida : red.interior), [x, z, y] = red.nodos[nodo]; gente.push({n: gente.length, avenida, nodo, x, z, y, giro: azar() * 6.28, v: 1.05 + azar() * .4, lado: (azar() - .5) * .7, tonos: [azar(), azar(), azar(), azar()], alto: .93 + azar() * .13, paso: azar() * 6, pausa: 0, andando: 1, camino: null}); pasear(gente.at(-1)); }
  /** Un peatón entra a la calzada sólo si nadie viene encima. Cruzan en grupo: después de 9 s los demás esperan a que pasen los autos. */
  function puedeCruzar(id) { const cr = cruce[id]; if (cr.dentro) return t - cr.inicio < 9; if (t - cr.desde < 6) return false; for (const a of ALTOS) if (a.control === id) for (const v of enTramo[a.id]) { const g = a.s - v.s - v.L / 2; if (g < -v.L - 9 || g > 34 || (v.v < .3 && g > -1.3)) continue; if (g < .5 && g > -v.L - 8) return false; if (v.v > .8 && g < v.v * v.v / 4 + 5) return false; } return true; }
  function caminar(g, dt) {
    if (g.pausa > 0) { g.pausa -= dt; g.andando = 0; return; } if (!g.camino) { pasear(g); return; }
    const a = red.nodos[g.camino[g.k]], b = red.nodos[g.camino[g.k + 1]], paso = red.vecinos[g.camino[g.k]].find(q => q[0] === g.camino[g.k + 1]), [, l, cr] = paso;
    if (cr && g.s === 0 && !g.cruzando) { if (!puedeCruzar(cr)) { if (!g.espera) { g.espera = cr; cruce[cr].espera++; } g.andando = 0; return; } if (g.espera) { cruce[g.espera].espera--; g.espera = null; } g.cruzando = cr; if (!cruce[cr].dentro++) cruce[cr].inicio = t; }
    g.s += g.v * (cr ? 1.15 : 1) * dt; g.andando = 1; g.paso += g.v * dt * 4.4;
    const f = Math.min(1, g.s / l), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, k = 1 - Math.exp(-dt * 3.2), qx = a[0] + (b[0] - a[0]) * f - uz * g.lado, qz = a[1] + (b[1] - a[1]) * f + ux * g.lado;
    g.x += (qx - g.x) * k; g.z += (qz - g.z) * k; g.y = cr ? COTA.rueda : a[2] + (b[2] - a[2]) * f; const d = Math.atan2(Math.sin(Math.atan2(ux, uz) - g.giro), Math.cos(Math.atan2(ux, uz) - g.giro)); g.giro += d * k * 1.4;
    if (g.s >= l) { if (g.cruzando) { const q = cruce[g.cruzando]; if (--q.dentro === 0) q.desde = t; g.cruzando = null; } g.s = 0; g.k++; g.nodo = g.camino[g.k]; if (g.k >= g.camino.length - 1) { g.camino = null; g.pausa = 2 + azar() * 9; } }
  }

  function avanzar(dt) {
    t += dt; const tasa = NIVELES[ajustes.nivel];
    if (tasa) {
      RUTAS.forEach(([ruta, k, peso, maniobra], i) => { if (maniobra && !ajustes.maniobras) return; fuentes[i] -= dt; if (fuentes[i] > 0) return; const tipo = ajustes.motos && !maniobra && azar() < .13 ? motoDe(azar()) : tipoDe(azar(), viaDe(ruta)); if (nacer(ruta, tipo, TRAMOS[ruta[0]].v * .85)) fuentes[i] = (.35 + azar() * 1.3) * 60 / (tasa[k] * peso); else fuentes[i] = 1; });
    }
    if (ajustes.trolebus) for (const id of ['ET', 'WT']) if (trole[id].length && (sigTrole[id] -= dt) <= 0) { sigTrole[id] = nacer([id], 'trolebus', 8) ? ajustes.cadaTrole * (.92 + azar() * .16) : 3; }
    for (const v of [...vehiculos]) mover(v, dt);
    if (red && ajustes.peatones) { const n = PEATONES[ajustes.nivelPeatones]; while (gente.length < n) nuevoPeaton(); for (const g of gente) caminar(g, dt); }
  }
  function soltar(g) { if (g.cruzando) cruce[g.cruzando].dentro--; if (g.espera) cruce[g.espera].espera--; }
  /** Posición y rumbo de un vehículo: se apoya en sus dos ejes para que gire como un auto. */
  const p1 = [0, 0], p2 = [0, 0];
  function sobre(v, ds, q) { let i = v.i, s = v.s + ds; while (s < 0 && i > 0) s += TRAMOS[v.ruta[--i]].largo; while (s > TRAMOS[v.ruta[i]].largo && i < v.ruta.length - 1) s -= TRAMOS[v.ruta[i++]].largo; const r = TRAMOS[v.ruta[i]].c.en(s, v.lado); q[0] = r[0]; q[1] = r[1]; }
  function pose(v, salida = {}) {
    const e = v.L * .29, tr = TRAMOS[v.ruta[v.i]];
    if (v.estado === 'rueda') { sobre(v, -e, p1); sobre(v, e, p2); salida.y = tr.y(Math.max(0, v.s), tr.largo); }
    else { const k = v.lugar.c, r = s => s < 0 ? TRAMOS.PL.c.en(v.lugar.s + s) : k.en(Math.min(s, k.largo)), f = r(v.u + e > k.largo ? k.largo : v.u + e), a = r(v.u - e); if (v.u + e > k.largo) { const d = v.u + e - k.largo; f[0] += f[2] * d; f[1] += f[3] * d; } p1[0] = a[0]; p1[1] = a[1]; p2[0] = f[0]; p2[1] = f[1]; salida.y = COTA.cajon; }
    salida.x = (p1[0] + p2[0]) / 2; salida.z = (p1[1] + p2[1]) / 2; salida.giro = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]);
    // Aparece y se va en unos metros, al final de las calles dibujadas.
    // Los largos crecen desde que asoma la punta y se encogen antes de que ella pase el final.
    const medio = v.L > 8 && v.tipo !== 'trolebus' ? v.L / 2 : 0, resta = v.i === v.ruta.length - 1 ? tr.largo - v.s - medio : Infinity; salida.escala = Math.max(.02, Math.min(1, v.i ? 1 : (v.s - medio) / 9, resta / 9)); return salida;
  }
  /** Posición y rumbo de una pieza de un vehículo articulado: `centro` respecto al del vehículo y `largo`. Cada pieza sigue el carril por su cuenta. */
  const entera = {};
  function posePieza(v, centro, largo, salida = {}) {
    pose(v, entera); sobre(v, centro - largo * .3, p1); sobre(v, centro + largo * .3, p2); const e = entera.escala;
    salida.x = entera.x + ((p1[0] + p2[0]) / 2 - entera.x) * e; salida.z = entera.z + ((p1[1] + p2[1]) / 2 - entera.z) * e; salida.y = entera.y; salida.giro = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]); salida.escala = e; return salida;
  }
  return {
    avanzar, pose, posePieza, vehiculos, gente, lugares, cruce, get tiempo() { return t; }, ajustes,
    /** Cambia los controles. Al subir de nivel se simula un rato para que la calle no empiece vacía. */
    ajustar(cambios) {
      const antes = ajustes.nivel; Object.assign(ajustes, cambios);
      const sobra = v => (!NIVELES[ajustes.nivel] && v.tipo !== 'trolebus') || (!ajustes.motos && v.moto) || (!ajustes.trolebus && v.tipo === 'trolebus') || (!ajustes.maniobras && v.ruta.includes('PL')); for (const v of vehiculos.filter(sobra)) borrar(v);
      if (red) { const n = ajustes.peatones ? PEATONES[ajustes.nivelPeatones] : 0; while (gente.length > n) soltar(gente.pop()); }
      if ('cadaTrole' in cambios) for (const id in sigTrole) sigTrole[id] = Math.min(sigTrole[id], ajustes.cadaTrole);
      if ((NIVELES[ajustes.nivel] && antes === 'apagado') || (!vehiculos.length && (NIVELES[ajustes.nivel] || ajustes.trolebus))) this.preparar(75);
    },
    /** Manda un trolebús en cada sentido. */
    mandarTrolebus() { sigTrole.ET = 0; sigTrole.WT = Math.min(sigTrole.WT, 6); },
    /** Segundos aproximados para el próximo trolebús en la parada cercana a (x, z); 0 = está ahí. sentido: 'ET' o 'WT'. */
    proximoTrolebus(id, x, z) {
      const s = TRAMOS[id].c.cerca(x, z), l = trole[id], v0 = 9, falta = de => Math.max(0, (s - de) / v0) + 9 * l.filter(p => p > de && p < s - 3).length;
      const r = enTramo[id].map(v => v.s - v.L / 2 > s + 2 ? null : v.v < .3 && Math.abs(v.s - s) < 12 ? 0 : v.s > s ? null : falta(v.s)).filter(n => n !== null);
      return r.length ? Math.min(...r) : ajustes.trolebus ? Math.max(0, sigTrole[id]) + falta(0) : null;
    },
    preparar(segundos) { for (let k = 0; k < segundos * 8; k++) avanzar(.125); },
  };
}
