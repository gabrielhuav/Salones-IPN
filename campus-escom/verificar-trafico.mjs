// Pruebas del tráfico de ESCOM sin navegador: sin choques, sin pasarse el rojo, sin atropellos y con los controles obedecidos.
// La ejecuta verificar-campus-escom.mjs.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {ORIGINAL} from './model-data.js';
import {BASE_ROUTES} from './route-data.js';
import {PUERTAS, TRANSPORTE, METRO} from './accesos-escom.js';
import {tramosReja} from './reja-escom.js';
import {CATALOGO, MEZCLA, MEZCLA_AVENIDA, PINTURAS, pinturaDe} from './catalogo-carros.js';

// Los módulos usan los nombres planos del importmap: aquí se encadenan como data: URI, igual que en el visor autónomo.
const lee = p => fs.readFile(new URL(p, import.meta.url), 'utf8'), uri = s => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const calles = uri(await lee('./calles-escom.js')), trazo = uri((await lee('./trazo-calles.js')).replace("'calles-escom'", `'${calles}'`));
const {crearSimulacion, TRAMOS, NIVELES, PEATONES, ALTOS, luz} = await import(uri((await lee('./trafico-escom.js')).replace("'trazo-calles'", `'${trazo}'`)));
const {callesEscom} = await import('./generar-calles.mjs'), {CALLES, SUPERFICIES, CAMINO, ENTORNO} = await import(calles), origen = await callesEscom();
assert.deepEqual({calles: CALLES, superficies: SUPERFICIES, camino: CAMINO, entorno: ENTORNO}, origen, 'calles-escom.js no corresponde a OpenStreetMap: ejecuta build.mjs');

const catalogo = new URL('./catalogo-carros.js', import.meta.url).href, {VEHICULOS, tipoEnVia, motoAlAzar, esMoto, esPesado, largoDeTipo, pinturaDeVehiculo} = await import(uri((await lee('./catalogo-vehiculos.js')).replace("'catalogo-carros'", `'${catalogo}'`)));
const W = v => v.tipo === 'trolebus' ? 2.5 : v.moto ? .7 : VEHICULOS[v.tipo]?.ancho ?? 1.78;
const esquinas = ({v, p, L = v.L}) => { const c = Math.sin(p.giro), d = Math.cos(p.giro), l = L / 2 - .1, w = W(v) / 2 - .06; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [p.x + c * l * i + d * w * j, p.z + d * l * i - c * w * j]); };
/** Las piezas de un tráiler se revisan una por una: cada una sigue la curva por su cuenta. */
const piezas = (sim, v) => VEHICULOS[v.tipo]?.partes.length > 1 ? VEHICULOS[v.tipo].partes.map(([c, L]) => ({v, L, p: sim.posePieza(v, c, L)})) : [{v, p: sim.pose(v)}];
function encimados(a, b) { const P = esquinas(a), Q = esquinas(b); for (const g of [a.p.giro, a.p.giro + Math.PI / 2, b.p.giro, b.p.giro + Math.PI / 2]) { const r = l => { const v = l.map(q => q[0] * Math.sin(g) + q[1] * Math.cos(g)); return [Math.min(...v), Math.max(...v)]; }, [m, n] = r(P), [o, q] = r(Q); if (n < o || q < m) return false; } return true; }

// Ningún carril roza la reja ni un edificio.
const M = ([u, v]) => [(u - 895) * ORIGINAL.metersPerPixel, (v - 390) * ORIGINAL.metersPerPixel], aSeg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const muros = [...tramosReja(ORIGINAL), ...ORIGINAL.buildings.flatMap(b => b.polygons.flatMap(p => p.map((q, i) => [M(q), M(p[(i + 1) % p.length])])))];
for (const [id, t] of Object.entries(TRAMOS)) for (let s = 0; s <= t.largo; s += 1) { const p = t.c.en(s), d = Math.min(...muros.map(([a, b]) => aSeg(p, a, b))); assert(d > (/T$/.test(id) ? 1.4 : 1.1), `El carril ${id} pasa a ${d.toFixed(2)} m de una reja o edificio en ${p.slice(0, 2).map(n => n.toFixed(1))}`); }
assert(PUERTAS.some(p => p.tipo === 'vehicular' && Math.hypot(p.centro[0] - 109.8, p.centro[1] + 11.8) < 1), 'La reja se abre en la entrada al estacionamiento');

// Cajones libres de muestra a los dos lados del circuito.
const cajones = ORIGINAL.parkingStalls.EST_E.map(r => r.map(M)).filter((_, i) => i % 5 === 0).map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return {x: (a[0] + b[0]) / 2 - u[1] * 1.3, z: (a[1] + b[1]) / 2 + u[0] * 1.3, dx: u[0], dz: u[1]}; });
const nueva = () => crearSimulacion({cajones, rutas: BASE_ROUTES, camino: CAMINO.puntos, paradas: TRANSPORTE.paradas, tipoDe: tipoEnVia, motoDe: motoAlAzar, esMoto, largoDe: largoDeTipo});
const promedio = {}, vistos = {entra: 0, sale: 0, cruces: 0, moto: 0, trolebus: 0, micro: 0, autobus: 0, carga: 0, trailer: 0};
for (const nivel of ['bajo', 'medio', 'alto']) {
  const sim = nueva(); sim.ajustar({nivel, nivelPeatones: nivel}); assert(sim.lugares.length > 3); assert.equal(sim.gente.length, PEATONES[nivel]);
  let suma = 0, n = 0; const quieto = new Map(), antes = new Map();
  for (let k = 0; k < 20 * 240; k++) {
    sim.avanzar(.05);
    for (const v of sim.vehiculos) { const id = v.ruta[v.i], frente = v.s + v.L / 2, a = antes.get(v.n); if (a && a[0] === id) for (const l of ALTOS) if (l.id === id && a[1] <= l.s && frente > l.s && 'AB'.includes(l.control)) assert(luz(l.control, l.fase, sim.tiempo) !== 'rojo' || luz(l.control, l.fase, sim.tiempo - 1.5) !== 'rojo', `Se pasó el rojo en ${id}`); antes.set(v.n, [id, frente]); }
    if (k % 5) continue;
    suma += sim.vehiculos.length; n++; const lista = sim.vehiculos.flatMap(v => piezas(sim, v));
    for (const {v, p} of lista) { assert([p.x, p.y, p.z, p.giro, p.escala].every(Number.isFinite)); vistos[VEHICULOS[v.tipo]?.clase ?? v.tipo]++; vistos[v.estado]++; if (esPesado(v.tipo)) assert(/^L[1-4]$/.test(v.ruta[v.i]), `Un pesado circula por ${v.ruta[v.i]}`); if (['micro', 'autobus'].includes(VEHICULOS[v.tipo]?.clase)) assert(!/^(C|P|MO|MP|L5)/.test(v.ruta[v.i]), `Un autobús circula por ${v.ruta[v.i]}`); if (v.estado === 'rueda' && v.v < .2) { quieto.set(v.n, (quieto.get(v.n) || 0) + .25); assert(quieto.get(v.n) < 150, `Atasco en ${v.ruta[v.i]}`); } else quieto.delete(v.n); }
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (lista[i].v !== lista[j].v && Math.hypot(lista[i].p.x - lista[j].p.x, lista[i].p.z - lista[j].p.z) < 16) assert(!encimados(lista[i], lista[j]), `Choque ${lista[i].v.ruta[lista[i].v.i]} / ${lista[j].v.ruta[lista[j].v.i]} en nivel ${nivel}`);
    for (const g of sim.gente) if (g.cruzando) { vistos.cruces++; for (const o of lista) { if (Math.hypot(o.p.x - g.x, o.p.z - g.z) > 8) continue; const e = esquinas(o); let dentro = false; for (let i = 0, j = 3; i < 4; j = i++) if ((e[i][1] > g.z) !== (e[j][1] > g.z) && g.x < (e[j][0] - e[i][0]) * (g.z - e[i][1]) / (e[j][1] - e[i][1]) + e[i][0]) dentro = !dentro; assert(!dentro, 'Un vehículo pasa sobre un peatón'); } }
  }
  promedio[nivel] = +(suma / n).toFixed(1);
}
assert(promedio.bajo > 12 && promedio.medio > promedio.bajo * 1.5 && promedio.alto > promedio.medio * 1.15, 'Cada nivel debe traer más vehículos: ' + JSON.stringify(promedio));
for (const [k, v] of Object.entries(vistos)) if (['entra', 'sale', 'cruces', 'moto', 'trolebus', 'micro', 'autobus', 'carga', 'trailer'].includes(k)) assert(v > 0, 'Nunca se vio: ' + k);
const sim = nueva(); sim.ajustar({nivel: 'medio'}); sim.ajustar({motos: false, trolebus: false, maniobras: false}); sim.preparar(40); assert(sim.vehiculos.length > 10 && sim.vehiculos.every(v => !esMoto(v.tipo) && v.tipo !== 'trolebus' && !v.ruta.includes('PL')), 'Las casillas quitan motos, trolebús y maniobras');
sim.ajustar({nivel: 'apagado', peatones: false}); sim.preparar(20); assert.equal(sim.vehiculos.length, 0); assert.equal(sim.gente.length, 0); assert.equal(NIVELES.apagado, null); sim.ajustar({nivel: 'bajo'}); assert(sim.vehiculos.length > 5, 'Al volver a encenderlo la calle no empieza vacía');
// ── Autos ── 220 diseños y cinco taxis, todos distintos, con medidas creíbles, sin marcas y con geometría válida.
{ const l = Object.values(CATALOGO), propios = l.filter(e => !e.taxi), forma = ({nombre, peso, ...e}) => JSON.stringify(e); assert(propios.length === 220 && l.length === 225, 'Diseños de auto: ' + propios.length); assert.equal(new Set(propios.map(forma)).size, propios.length, 'Hay diseños repetidos'); assert.equal(new Set(l.map(e => e.nombre)).size, l.length);
  for (const e of l) { const [cb, ct, cf, cp] = e.cabina; assert(e.largo > 3.3 && e.largo < 6 && e.ancho > 1.45 && e.ancho < 2.1 && e.alto > 1.2 && e.alto < 2.65 && cb < ct && ct < cf && cf < cp && e.ejes[0] - e.rueda > -e.largo / 2 && e.ejes[1] + e.rueda < e.largo / 2, 'Medidas de ' + e.nombre); }
  const fuente = (await Promise.all(['catalogo-carros', 'carros-escom', 'catalogo-vehiculos', 'vehiculos-escom', 'trafico-visor'].map(f => lee(`./${f}.js`)))).join('\n').replace(/\/\/.*$/gm, ''); assert(!/tsuru|sentra|\bversa\b|jetta|ibiza|\bpolo\b|\bgolf\b|\bmini\b|aveo|\bspark\b|\bmarch\b|nissan|italika|bajaj|vespa|kawasaki|harley|yamaha|kenworth|freightliner|scania|\bvolvo\b|\bhino\b|isuzu|marcopolo|caretta|blue bird|\bmack\b|\bdina\b|volkswagen|vocho|\bcombi\b|\bversa\b|chevrolet|toyota|honda|mazda|\bkia\b|hyundai|\bseat\b|renault|peugeot|\bfiat\b|\bjeep\b|\bdodge\b|\bbmw\b|\baudi\b|mercedes|\btesla\b|\bford\b/i.test(fuente), 'Los vehículos van sin marca ni nombre comercial, salvo en los comentarios');
  for (const id in CATALOGO) { const n = new Set(Array.from({length: 400}, (_, i) => pinturaDe(id, (i + .5) / 400))).size; assert(CATALOGO[id].taxi ? n === 1 : n === PINTURAS.length, `Colores de ${id}: ${n}`); }
  const fichas = new Map((await lee('./AUTOS_DE_REFERENCIA.md')).split('\n').map(r => r.split('|').map(x => x.trim())).filter(r => r.length > 4 && (CATALOGO[r[1]] || VEHICULOS[r[1]])).map(r => [r[1], r])); const nota = new Map((await Promise.all(['catalogo-carros', 'catalogo-vehiculos'].map(f => lee(`./${f}.js`)))).flatMap(s => [...s.matchAll(/^  \['([^']+)', '.*\],   \/\/ (.+)$/gm)].map(m => [m[1], m[2].trim()]))); assert.equal(nota.size, 250, 'Cada diseño lleva en el código la nota de su vehículo de referencia');
  for (const [id, e] of Object.entries({...CATALOGO, ...VEHICULOS})) { const r = fichas.get(id); assert(r && r[2] === e.nombre && r[3].length > 5, 'Falta el vehículo de referencia de ' + id); if (!e.taxi) assert.equal(r[3], nota.get(e.nombre), 'La nota del código no coincide con la lista: ' + id); }
  for (const m of [MEZCLA, MEZCLA_AVENIDA]) assert(Math.abs(m.reduce((s, p) => s + p[1], 0) - 1) < 1e-9 && m.length === l.length && Math.max(...m.map(p => p[1])) < .08, 'Ningún diseño domina la calle');
  const tres = new URL('./vendor/three.module.js', import.meta.url).href, tallerUrl = uri((await lee('./carros-escom.js')).replace("'three'", `'${tres}'`).replace("'catalogo-carros'", `'${catalogo}'`)), {tallerDeCarros} = await import(tallerUrl), taller = tallerDeCarros();
  for (const id in CATALOGO) for (const fino of [true, false]) { const g = taller.geometria(id, fino), a = g.attributes, n = g.index.count / 3, c = g.boundingSphere; assert(n > 380 && n < (fino ? 3700 : 750) && [...a.position.array, ...a.normal.array].every(Number.isFinite) && c.radius < 3.7, `Geometría de ${id}: ${n}`); assert(a.acabado.count === a.position.count); }
  // Los 30 de trabajo: micros, autobuses, motos, carga y tráileres.
  const v = Object.entries(VEHICULOS), cuantos = c => v.filter(([, e]) => e.clase === c).length; assert.deepEqual([v.length, cuantos('micro'), cuantos('autobus'), cuantos('moto'), cuantos('carga'), cuantos('trailer')], [30, 2, 6, 8, 8, 6]); assert.equal(new Set(v.map(([, e]) => e.nombre)).size, 30);
  const {vehiculo} = await import(uri((await lee('./vehiculos-escom.js')).replace("'carros-escom'", `'${tallerUrl}'`).replace("'catalogo-vehiculos'", `'${uri((await lee('./catalogo-vehiculos.js')).replace("'catalogo-carros'", `'${catalogo}'`))}'`)));
  for (const [id, e] of v) { const tonos = parte => new Set(Array.from({length: 200}, (_, i) => pinturaDeVehiculo(id, (i + .5) / 200, parte))).size; assert(e.clase === 'micro' ? tonos(0) === 1 : tonos(0) >= 8 && e.partes.every((_, k) => tonos(k) >= 4), 'Colores de ' + id); assert(e.largo > 1.7 && e.largo < 20.5 && e.ancho <= 2.6 && (e.alto ?? e.H ?? 1.5) < 4.2, 'Medidas de ' + id);
    e.partes.forEach(([, largo], parte) => { for (const fino of [true, false]) { const g = vehiculo(id, fino, parte), p = g.attributes.position, n = g.index.count / 3; let a = 0, b = 0, piso = 9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getZ(i)); b = Math.max(b, p.getZ(i)); piso = Math.min(piso, p.getY(i)); } assert([...p.array, ...g.attributes.normal.array].every(Number.isFinite) && n < (fino ? 3600 : 1300) && b < largo / 2 + .45 && a > -largo / 2 - .45 && piso > -.03, `Geometría de ${id}: ${n} triángulos, de ${a.toFixed(2)} a ${b.toFixed(2)}, piso ${piso.toFixed(2)}`); } }); } }
// ── Camino al Metro ── continuo, por fuera de las construcciones y de la puerta de la cafetería a la entrada de la estación.
{ const p = CAMINO.puntos, largo = p.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - p[i][0], b[1] - p[i][1]), 0), puerta = PUERTAS.find(q => q.id === 'P05').centro, fin = METRO.entradas.find(e => e.id === 'oriente');
  assert(largo > 380 && largo < 560, 'Largo del camino al Metro: ' + largo); assert(Math.hypot(p[0][0] - puerta[0], p[0][1] - puerta[1]) < 6 && Math.hypot(p.at(-1)[0] - fin.x, p.at(-1)[1] - fin.z) < 1, 'El camino une el acceso de la cafetería con la entrada del Metro');
  const cerca = (q, e) => { let v = false, d = Infinity; e.puntos.forEach((a, i) => { const b = e.puntos.at(i - 1); if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) v = !v; d = Math.min(d, aSeg(q, a, b)); }); return v ? -d : d; };
  for (let i = 1; i < p.length; i++) for (let k = 0; k <= 20; k++) { const q = [0, 1].map(j => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * k / 20); for (const e of ENTORNO) assert(cerca(q, e) > .5, `El andador choca con ${e.id} en ${q}`); }
  assert(!/g500|ford|lincoln|bbva|oxxo|pemex/i.test(JSON.stringify(ENTORNO) + await lee('./entorno-metro.js') + await lee('./entorno-overture.json')), 'Las construcciones vecinas van sin marcas'); }
// ── Trenes ── paran en los dos andenes, no se alcanzan y se quitan al final de la vía.
{ const accesos = uri(await lee('./accesos-escom.js')), {crearTrenes, VAGONES, PASO} = await import(uri((await lee('./trenes-metro.js')).replace("'accesos-escom'", `'${accesos}'`).replace("'calles-escom'", `'${calles}'`).replace("'trazo-calles'", `'${trazo}'`)));
  for (const cada of [60, 90, 300]) { const m = crearTrenes(), parados = [0, 0]; m.ajustar(cada); let max = 0;
    for (let k = 0; k < 12000; k++) { m.avanzar(.1); if (k === 6000) m.mandar(); max = Math.max(max, m.trenes.length); for (const i of [0, 1]) { const l = m.trenes.filter(t => t.via === i).sort((a, b) => b.s - a.s); if (l.some(t => t.fase === 1)) parados[i]++; for (let j = 1; j < l.length; j++) assert(l[j - 1].s - l[j].s > VAGONES * PASO, 'Dos trenes se enciman'); assert(m.proximo(i) >= 0 && m.proximo(i) < cada + 90); } if (k % 50 === 0) m.vagones((x, z, g, s) => assert([x, z, g, s].every(Number.isFinite))); }
    assert(parados[0] > 200 && parados[1] > 200 && max <= 6, 'Los trenes paran en los dos andenes'); m.quitar(); assert.equal(m.trenes.length, 0); } }
// ── Trolebús ── circula aunque el tráfico esté apagado y avisa cuánto falta.
{ const s = nueva(); s.ajustar({nivel: 'apagado', cadaTrole: 40}); s.preparar(60); assert(s.vehiculos.length > 0 && s.vehiculos.every(v => v.tipo === 'trolebus')); const p = TRANSPORTE.paradas.find(q => q.ref === '24'), t = s.proximoTrolebus('ET', p.x, p.z); assert(t >= 0 && t < 140, 'Próximo trolebús: ' + t); s.mandarTrolebus(); s.ajustar({trolebus: false}); assert.equal(s.vehiculos.length, 0); }
export const trafico = {promedioVehiculos: promedio};
