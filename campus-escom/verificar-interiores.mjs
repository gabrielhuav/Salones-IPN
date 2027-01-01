// Comprueba los interiores de ESCOM: cada cuarto y cada nivel se alcanza, y los edificios están unidos. Ejecutar: node verificar-interiores.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ORIGINAL} from './model-data.js';
import {INTERIORES} from './plantas-interiores.js';
import {plantasInteriores, caminosInteriores, caminoInterior, aTramo} from './interiores-escom.js';

const nuevo = plantasInteriores(ORIGINAL), rutas = JSON.parse(readFileSync(new URL('./rutas.json', import.meta.url), 'utf8'));
assert.deepEqual(INTERIORES, JSON.parse(JSON.stringify(nuevo)), 'plantas-interiores.js no está al día: ejecuta node build.mjs');
assert.deepEqual(nuevo.avisos, [], 'Hay cuartos sin puerta');

const G = caminosInteriores(INTERIORES, rutas), en = (id, k) => G.nodos.flatMap((n, i) => n.nivel === k && n.edificios.includes(id) ? [i] : []);
const principal = G.nodos.findIndex(n => n.id === rutas.destinos.find(d => d.id === 'ACCESO_PRINCIPAL').nodo), sal = {};
for (const b of ORIGINAL.buildings) for (let k = 0; k < b.floors; k++) {
  const l = en(b.id, k); assert(l.length, `Sin pasillo en ${b.id}, nivel ${k}`);
  for (const n of l) assert(caminoInterior(G, principal, n), `No se llega a ${b.id}, nivel ${k} (${G.nodos[n].x}, ${G.nodos[n].z})`);
  sal[b.id + ' ' + ['PB', 'P1', 'P2'][k]] = Math.round(Math.min(...l.slice(0, 1).map(n => caminoInterior(G, principal, n).metros)));
}
// Uniones en el mismo nivel, sin escaleras ni pasar por el exterior.
const llano = t => t.tipo === 'pasillo' || t.tipo === 'puente', unidos = (a, b, k) => caminoInterior(G, en(a, k)[0], en(b, k)[0], llano);
for (const k of [1, 2]) for (const [a, b] of [['1', '3'], ['2', '4'], ['1', 'LAB'], ['LAB', '2'], ['LAB', '5'], ['3', '4']]) assert(unidos(a, b, k), `${a} y ${b} no están unidos en P${k}`);
for (const k of [1, 2]) for (const b of ['3', '4']) { const r = unidos('5', b, k), cerca = Math.min(...en('5', k).flatMap(i => en(b, k).map(j => Math.hypot(G.nodos[i].x - G.nodos[j].x, G.nodos[i].z - G.nodos[j].z)))); assert(r && cerca < 15 && G.tramos.some(t => t.tipo === 'puente' && [t.de, t.a].some(i => G.nodos[i].edificios.includes('5')) && G.nodos[t.de].nivel === k), `Falta el puente del Edificio 5 al ${b} en P${k}`); }
assert(unidos('GOB', '1', 1), 'El puente une Gobierno y el Edificio 1 en P1');
for (const [a, b] of [['1', '3'], ['2', '4'], ['LAB', '5']]) assert(unidos(a, b, 0), `${a} y ${b} no están unidos en PB`);
// Escaleras: cada edificio de varios niveles sube por dentro.
for (const b of ORIGINAL.buildings.filter(b => b.floors > 1)) for (let k = 1; k < b.floors; k++) assert(G.tramos.some(t => t.tipo === 'escalera' && G.nodos[t.a].nivel === k && G.nodos[t.a].edificios.includes(b.id)), `Falta escalera a P${k} en ${b.id}`);
// Ningún pasillo atraviesa un muro.
const cruza = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }, choques = [];
for (const t of INTERIORES.red.tramos) { const a = INTERIORES.red.nodos[t.de], b = INTERIORES.red.nodos[t.a]; if (a.nivel !== b.nivel) continue; for (const [id, e] of Object.entries(INTERIORES.edificios)) for (const m of e.niveles[a.nivel]?.muros || []) if (cruza([a.x, a.z], [b.x, b.z], m.a, m.b)) choques.push([id, a.nivel, t.tipo, m.clase, a.x, a.z, b.x, b.z]); }
assert.deepEqual(choques, [], 'Un pasillo cruza un muro');
// Las puertas quedan dentro de su muro y no se enciman.
let puertas = 0; for (const e of Object.values(INTERIORES.edificios)) for (const n of e.niveles) for (const m of n.muros) { const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]); m.puertas.forEach((p, i) => { puertas++; assert(p > .5 && p < L - .5, 'Puerta fuera del muro'); if (i) assert(p - m.puertas[i - 1] > 1, 'Puertas encimadas'); }); }
console.log(JSON.stringify({ok: true, puertas, mesas: Object.values(INTERIORES.edificios).flatMap(e => e.niveles).reduce((s, n) => s + n.mesas.length, 0), nodos: INTERIORES.red.nodos.length, tramos: INTERIORES.red.tramos.length, metrosDesdeAccesoPrincipal: sal}));
