// Comprueba el detalle propio de ESIME Azcapotzalco sobre el GLB exportado (sin marca) y su maqueta.json:
//   · nada flota: toda pieza se apoya en el suelo o toca, en cadena, a otra que sí;
//   · árboles y palmas dentro del predio, fuera de construcciones y estacionamientos, y sin copas sobre las canchas;
//   · los anexos no pisan edificios de OSM ni otros anexos y quedan dentro del predio;
//   · cada edificio conserva su huella de OSM (tolerancia para volados y para el núcleo de escalera del 10);
//   · el aviso de copyright fijo está en el visor, además de la marca integrada.
// Uso: node campus-esime-azcapotzalco/verificar-detalle.mjs [ruta del GLB]
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const aqui = new URL('./', import.meta.url);
const maqueta = JSON.parse(await fs.readFile(new URL('maqueta.json', aqui), 'utf8'));
const glb = await fs.readFile(process.argv[2] ?? new URL('ESIME_Azcapotzalco_IPN_sin_marca.glb', aqui));
const largo = glb.readUInt32LE(12), j = JSON.parse(glb.toString('utf8', 20, 20 + largo)), bin = glb.subarray(28 + largo);
const D = maqueta.entorno.detalleEsimeAzcapotzalco, predio = maqueta.predio;
assert(D, 'maqueta.json trae el detalle propio');

const leer = k => { const a = j.accessors[k], v = j.bufferViews[a.bufferView], n = {SCALAR: 1, VEC2: 2, VEC3: 3}[a.type], T = {5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}[a.componentType]; const o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0); return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + a.count * n * T.BYTES_PER_ELEMENT)); };
for (const n of j.nodes) assert(!n.translation && !n.rotation && !n.scale && !n.matrix, `${n.name}: coordenadas de mundo`);

// ── Piezas: componentes conexas por vértices coincidentes, con su caja ──
const piezas = [];
for (const n of j.nodes) if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
  const P = leer(p.attributes.POSITION), I = p.indices !== undefined ? leer(p.indices) : Uint32Array.from({length: P.length / 3}, (_, k) => k);
  const clave = new Map(), rep = new Uint32Array(P.length / 3), padre = [];
  for (let k = 0; k < rep.length; k++) { const c = `${Math.round(P[k * 3] * 500)},${Math.round(P[k * 3 + 1] * 500)},${Math.round(P[k * 3 + 2] * 500)}`; if (!clave.has(c)) { clave.set(c, padre.length); padre.push(padre.length); } rep[k] = clave.get(c); }
  const raiz = a => { while (padre[a] !== a) a = padre[a] = padre[padre[a]]; return a; };
  for (let k = 0; k < I.length; k += 3) { const a = raiz(rep[I[k]]); for (const q of [1, 2]) padre[raiz(rep[I[k + q]])] = a; }
  const cajas = new Map();
  for (let k = 0; k < rep.length; k++) { const r = raiz(rep[k]); let c = cajas.get(r); if (!c) cajas.set(r, c = {n: n.name, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9]}); for (let q = 0; q < 3; q++) { const v = P[k * 3 + q]; if (v < c.a[q]) c.a[q] = v; if (v > c.b[q]) c.b[q] = v; } }
  piezas.push(...cajas.values());
}
// Inundación desde el suelo con una rejilla de 6 m. Holgura: 6 cm.
const E = 0.06, rejilla = new Map(), celda = 6, celdas = c => { const s = []; for (let x = Math.floor((c.a[0] - E) / celda); x <= Math.floor((c.b[0] + E) / celda); x++) for (let z = Math.floor((c.a[2] - E) / celda); z <= Math.floor((c.b[2] + E) / celda); z++) s.push(x + ':' + z); return s; };
const chicas = piezas.filter(c => !(c.b[1] < 0.2 && (c.b[0] - c.a[0] > 40 || c.b[2] - c.a[2] > 40)));
for (const c of chicas) for (const k of celdas(c)) (rejilla.get(k) ?? rejilla.set(k, []).get(k)).push(c);
const cola = chicas.filter(c => c.a[1] <= 0.2); for (const c of cola) c.ok = true;
while (cola.length) { const c = cola.pop(); for (const k of celdas(c)) for (const o of rejilla.get(k)) if (!o.ok && [0, 1, 2].every(q => o.a[q] <= c.b[q] + E && o.b[q] >= c.a[q] - E)) { o.ok = true; cola.push(o); } }
const sueltas = chicas.filter(c => !c.ok), resumen = {};
for (const c of sueltas) resumen[c.n] = (resumen[c.n] ?? 0) + 1;
if (sueltas.length) console.table(sueltas.slice(0, 20).map(c => ({pieza: c.n, x: c.a[0].toFixed(1), y: c.a[1].toFixed(2), z: c.a[2].toFixed(1)})));
assert.equal(sueltas.length, 0, 'Piezas flotantes: ' + JSON.stringify(resumen));

// ── Vegetación ──
const dist = (p, a) => { let d = 1e9; for (let i = 0; i < a.length; i++) { const [ax, az] = a[i], [bx, bz] = a[(i + 1) % a.length], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(p[0] - ax - dx * t, p[1] - az - dz * t)); } return d; };
const en = (p, a) => puntoEnAnillo(p, a), canchas = maqueta.superficies.filter(s => s.tipo === 'cancha').flatMap(s => s.poligonos.map(p => p.exterior));
const huellas = [...maqueta.edificios.map(e => [e.id, e.poligonos[0].exterior]), ...D.anexos.map(a => [a.id, a.poligono]), ...maqueta.entorno.detallesZonas.anexosObservados.map(a => [a.id, a.poligono])];
const arboles = maqueta.entorno.arbolesObservados, plantas = [...arboles.map(([x, z]) => [x, z]), ...D.palmas, ...D.cipreses];
for (const p of plantas) {
  assert(predio.some(a => en(p, a)), `planta fuera del predio en ${p}`);
  for (const [id, a] of huellas) if (id !== 'posgrado' || !en(p, maqueta.edificios.find(e => e.id === id).poligonos[0].interiores[0])) assert(!en(p, a), `planta dentro de ${id} en ${p}`);
  assert(!canchas.some(a => en(p, a)), `planta en una cancha en ${p}`);
}
// La copa se mide en el GLB, con su contorno irregular ya aplicado.
let copas = 0;
for (const c of piezas.filter(c => /^(Copas_|Copa_|Hojas_palma)/.test(c.n))) { copas++; const x = (c.a[0] + c.b[0]) / 2, z = (c.a[2] + c.b[2]) / 2, r = Math.max(c.b[0] - c.a[0], c.b[2] - c.a[2]) / 2; for (const a of canchas) assert(!en([x, z], a) && dist([x, z], a) > r - 0.05, `copa sobre una cancha en ${x.toFixed(1)}, ${z.toFixed(1)}`); }

// ── Anexos ──
const cruzan = (a, b) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); for (let i = 0; i < a.length; i++) for (let k = 0; k < b.length; k++) { const [p, q, r, t] = [a[i], a[(i + 1) % a.length], b[k], b[(k + 1) % b.length]]; if (s(p, q, r) * s(p, q, t) < 0 && s(r, t, p) * s(r, t, q) < 0) return true; } return en(a[0], b) || en(b[0], a); };
for (const a of D.anexos) {
  assert(a.fuente && a.posicion, `${a.id}: fuente y criterio de posición`);
  assert(a.poligono.every(p => predio.some(q => en(p, q))), `${a.id} dentro del predio`);
  for (const [id, h] of huellas) if (id !== a.id && !(/^aulas-c/.test(a.id) && /^(aulas-c|nave-norte)/.test(id))) assert(!cruzan(a.poligono, h), `${a.id} pisa ${id}`);
}

// ── Huellas de OSM ──
const porNombre = new Map(j.nodes.map((n, k) => [n.name, k]));
for (const e of maqueta.edificios) {
  const nodo = j.nodes[porNombre.get('Edificio_' + e.id)], tol = e.id === 'edificio-10' ? 3.8 : 1.6; let a = [1e9, 1e9], b = [-1e9, -1e9];
  const ver = k => { const n = j.nodes[k]; if (n.mesh !== undefined && !/^(Escalones|Marquesina|Portico|Columnas_portico)/.test(n.name)) for (const p of j.meshes[n.mesh].primitives) { const q = j.accessors[p.attributes.POSITION]; a = [Math.min(a[0], q.min[0]), Math.min(a[1], q.min[2])]; b = [Math.max(b[0], q.max[0]), Math.max(b[1], q.max[2])]; } (n.children ?? []).forEach(ver); }; ver(porNombre.get('Edificio_' + e.id));
  assert(nodo, e.id); const xs = e.poligonos[0].exterior.map(p => p[0]), zs = e.poligonos[0].exterior.map(p => p[1]);
  const dif = [Math.min(...xs) - a[0], b[0] - Math.max(...xs), Math.min(...zs) - a[1], b[1] - Math.max(...zs)];
  assert(dif.every(d => d > -0.6 && d < tol), `${e.id}: se aparta de su huella ${dif.map(d => d.toFixed(2))}`);
}

// ── Aviso fijo ──
const visor = await fs.readFile(new URL('../generador-planteles/index.html', aqui), 'utf8');
assert.match(visor, /<p id="aviso">.*copyright @gabrielhuav<\/span><\/p>/, 'El visor lleva el aviso fijo sobre la vista');
assert.doesNotMatch(visor.match(/#aviso\{[^}]*\}/)?.[0] ?? 'display:none', /display:none|visibility:hidden|opacity:0[;}]/, 'El aviso no se oculta');

let tri = 0; for (const n of j.nodes) if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) tri += j.accessors[p.indices ?? p.attributes.POSITION].count / 3;
const tipos = new Set(j.nodes.filter(n => n.mesh !== undefined).map(n => (n.name ?? '').replace(/_?(anexo_|edificio-|osm-|way|posgrado).*$/, '').replace(/[\d.]+/g, '#')));
console.log(`ok: ${piezas.length} piezas apoyadas, ${plantas.length} plantas y ${copas} copas en regla, ${D.anexos.length} anexos, ${Math.round(tri)} triángulos, ${tipos.size} tipos de pieza.`);
