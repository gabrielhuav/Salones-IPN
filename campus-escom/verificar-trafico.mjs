// Pruebas del tráfico de ESCOM sin navegador: sin choques, sin pasarse el rojo, sin atropellos y con los controles obedecidos.
// La ejecuta verificar-campus-escom.mjs.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {ORIGINAL} from './model-data.js';
import {BASE_ROUTES} from './route-data.js';
import {PUERTAS, TRANSPORTE} from './accesos-escom.js';
import {tramosReja} from './reja-escom.js';

// Los módulos usan los nombres planos del importmap: aquí se encadenan como data: URI, igual que en el visor autónomo.
const lee = p => fs.readFile(new URL(p, import.meta.url), 'utf8'), uri = s => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');
const calles = uri(await lee('./calles-escom.js')), trazo = uri((await lee('./trazo-calles.js')).replace("'calles-escom'", `'${calles}'`));
const {crearSimulacion, TRAMOS, NIVELES, PEATONES, ALTOS, luz} = await import(uri((await lee('./trafico-escom.js')).replace("'trazo-calles'", `'${trazo}'`)));
const {callesEscom} = await import('./generar-calles.mjs'), {CALLES, SUPERFICIES} = await import(calles), origen = await callesEscom();
assert.deepEqual({calles: CALLES, superficies: SUPERFICIES}, origen, 'calles-escom.js no corresponde a OpenStreetMap: ejecuta build.mjs');

const ANCHO = {moto: .7, trolebus: 2.5}, W = v => ANCHO[v.tipo] ?? 1.78;
const esquinas = ({v, p}) => { const c = Math.sin(p.giro), d = Math.cos(p.giro), l = v.L / 2 - .1, w = W(v) / 2 - .06; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [p.x + c * l * i + d * w * j, p.z + d * l * i - c * w * j]); };
function encimados(a, b) { const P = esquinas(a), Q = esquinas(b); for (const g of [a.p.giro, a.p.giro + Math.PI / 2, b.p.giro, b.p.giro + Math.PI / 2]) { const r = l => { const v = l.map(q => q[0] * Math.sin(g) + q[1] * Math.cos(g)); return [Math.min(...v), Math.max(...v)]; }, [m, n] = r(P), [o, q] = r(Q); if (n < o || q < m) return false; } return true; }

// Ningún carril roza la reja ni un edificio.
const M = ([u, v]) => [(u - 895) * ORIGINAL.metersPerPixel, (v - 390) * ORIGINAL.metersPerPixel], aSeg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
const muros = [...tramosReja(ORIGINAL), ...ORIGINAL.buildings.flatMap(b => b.polygons.flatMap(p => p.map((q, i) => [M(q), M(p[(i + 1) % p.length])])))];
for (const [id, t] of Object.entries(TRAMOS)) for (let s = 0; s <= t.largo; s += 1) { const p = t.c.en(s), d = Math.min(...muros.map(([a, b]) => aSeg(p, a, b))); assert(d > (/T$/.test(id) ? 1.4 : 1.1), `El carril ${id} pasa a ${d.toFixed(2)} m de una reja o edificio en ${p.slice(0, 2).map(n => n.toFixed(1))}`); }
assert(PUERTAS.some(p => p.tipo === 'vehicular' && Math.hypot(p.centro[0] - 109.8, p.centro[1] + 11.8) < 1), 'La reja se abre en la entrada al estacionamiento');

// Cajones libres de muestra a los dos lados del circuito.
const cajones = ORIGINAL.parkingStalls.EST_E.map(r => r.map(M)).filter((_, i) => i % 5 === 0).map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return {x: (a[0] + b[0]) / 2 - u[1] * 1.3, z: (a[1] + b[1]) / 2 + u[0] * 1.3, dx: u[0], dz: u[1]}; });
const tipos = ['sedan', 'hatchback', 'suv', 'pickup', 'van', 'taxi'], nueva = () => crearSimulacion({cajones, rutas: BASE_ROUTES, paradas: TRANSPORTE.paradas, tipoDe: u => tipos[Math.floor(u * 6)]});
const promedio = {}, vistos = {entra: 0, sale: 0, cruces: 0, moto: 0, trolebus: 0};
for (const nivel of ['bajo', 'medio', 'alto']) {
  const sim = nueva(); sim.ajustar({nivel, nivelPeatones: nivel}); assert(sim.lugares.length > 3); assert.equal(sim.gente.length, PEATONES[nivel]);
  let suma = 0, n = 0; const quieto = new Map(), antes = new Map();
  for (let k = 0; k < 20 * 240; k++) {
    sim.avanzar(.05);
    for (const v of sim.vehiculos) { const id = v.ruta[v.i], frente = v.s + v.L / 2, a = antes.get(v.n); if (a && a[0] === id) for (const l of ALTOS) if (l.id === id && a[1] <= l.s && frente > l.s && 'AB'.includes(l.control)) assert(luz(l.control, l.fase, sim.tiempo) !== 'rojo' || luz(l.control, l.fase, sim.tiempo - 1.5) !== 'rojo', `Se pasó el rojo en ${id}`); antes.set(v.n, [id, frente]); }
    if (k % 5) continue;
    suma += sim.vehiculos.length; n++; const lista = sim.vehiculos.map(v => ({v, p: sim.pose(v)}));
    for (const {v, p} of lista) { assert([p.x, p.y, p.z, p.giro, p.escala].every(Number.isFinite)); vistos[v.tipo]++; vistos[v.estado]++; if (v.estado === 'rueda' && v.v < .2) { quieto.set(v.n, (quieto.get(v.n) || 0) + .25); assert(quieto.get(v.n) < 150, `Atasco en ${v.ruta[v.i]}`); } else quieto.delete(v.n); }
    for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) if (Math.hypot(lista[i].p.x - lista[j].p.x, lista[i].p.z - lista[j].p.z) < 13) assert(!encimados(lista[i], lista[j]), `Choque ${lista[i].v.ruta[lista[i].v.i]} / ${lista[j].v.ruta[lista[j].v.i]} en nivel ${nivel}`);
    for (const g of sim.gente) if (g.cruzando) { vistos.cruces++; for (const o of lista) { if (Math.hypot(o.p.x - g.x, o.p.z - g.z) > 8) continue; const e = esquinas(o); let dentro = false; for (let i = 0, j = 3; i < 4; j = i++) if ((e[i][1] > g.z) !== (e[j][1] > g.z) && g.x < (e[j][0] - e[i][0]) * (g.z - e[i][1]) / (e[j][1] - e[i][1]) + e[i][0]) dentro = !dentro; assert(!dentro, 'Un vehículo pasa sobre un peatón'); } }
  }
  promedio[nivel] = +(suma / n).toFixed(1);
}
assert(promedio.bajo > 12 && promedio.medio > promedio.bajo * 1.5 && promedio.alto > promedio.medio * 1.15, 'Cada nivel debe traer más vehículos: ' + JSON.stringify(promedio));
for (const [k, v] of Object.entries(vistos)) if (['entra', 'sale', 'cruces', 'moto', 'trolebus'].includes(k)) assert(v > 0, 'Nunca se vio: ' + k);
const sim = nueva(); sim.ajustar({nivel: 'medio'}); sim.ajustar({motos: false, trolebus: false, maniobras: false}); sim.preparar(40); assert(sim.vehiculos.length > 10 && sim.vehiculos.every(v => v.tipo !== 'moto' && v.tipo !== 'trolebus' && !v.ruta.includes('PL')), 'Las casillas quitan motos, trolebús y maniobras');
sim.ajustar({nivel: 'apagado', peatones: false}); sim.preparar(20); assert.equal(sim.vehiculos.length, 0); assert.equal(sim.gente.length, 0); assert.equal(NIVELES.apagado, null); sim.ajustar({nivel: 'bajo'}); assert(sim.vehiculos.length > 5, 'Al volver a encenderlo la calle no empieza vacía');
export const trafico = {promedioVehiculos: promedio};
