// Comprueba lo propio de ESCA Tepepan: 50 zonas dentro del predio, nada flotando y nada sobre canchas, alberca ni edificios.
// Uso: node campus-esca-tepepan/verificar.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {area, centroide, puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const leer = n => JSON.parse(fs.readFileSync(new URL(n, import.meta.url), 'utf8'));
const m = leer('maqueta.json'), d = leer('detalles-zonas.json'), {zonas, objetos} = leer('zonas.json');
const predio = m.predio[0], ent = m.entorno;
const seg = ([x, z], [ax, az], [bx, bz]) => { const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); };
const dist = (p, a) => Math.min(...a.map((q, i) => seg(p, q, a[(i + 1) % a.length])));
const dentro = (p, a, holgura = 0.15) => puntoEnAnillo(p, a) || dist(p, a) < holgura;

// 1. Zonas
assert.equal(zonas.length, 50, '50 zonas');
assert(Math.abs(zonas.reduce((s, z) => s + area(z.poligono), 0) - area(predio)) < 5, 'las zonas cubren el predio');
for (const z of zonas) {
  assert(z.poligono.every(p => dentro(p, predio)), `${z.id} dentro del predio`);
  assert(Math.abs(area(z.poligono) - area(predio) / 50) < 3, `${z.id}: superficie`);
  assert(z.objetos.length > 0, `${z.id}: sin elementos`);
}
for (const o of objetos) assert(o.fuente && /OSM|IPN|ESRI|ILUST/.test(o.fuente), `${o.id}: fuente`);

// 2. Nada sobre canchas, alberca, edificios ni construcciones ligeras
const canchas = m.superficies.filter(s => s.tipo === 'cancha').flatMap(s => s.poligonos.map(p => p.exterior));
const edificios = m.edificios.flatMap(e => e.poligonos.map(p => p.exterior));
const macizos = m.edificios.filter(e => e.tipo !== 'cubierta').flatMap(e => e.poligonos.map(p => p.exterior));
const libres = [...canchas, ...edificios, ...d.bloqueos];
let copas = 0;
for (const [x, z, r] of ent.arbolesObservados) {
  assert(!libres.some(a => puntoEnAnillo([x, z], a)), `tronco en ${x}, ${z}`);
  for (const a of [...canchas, ...macizos]) if (dist([x, z], a) < r - 0.25 && r > 1.5) copas++;
}
assert.equal(copas, 0, 'copas dentro de edificios o canchas');
const esquinas = ([x, z, giro], l, w) => [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 0]].map(([a, b]) => [x + a * l * Math.cos(giro) - b * w * Math.sin(giro), z + a * l * Math.sin(giro) + b * w * Math.cos(giro)]);
for (const a of ent.vida.autos) for (const p of esquinas(a, 2.15, 0.89)) { assert(!libres.some(q => puntoEnAnillo(p, q)), `auto en ${a}`); assert(puntoEnAnillo(p, predio), `auto fuera del predio en ${a}`); }
for (const [n, lista] of [['luminaria', ent.mobiliario.luminarias], ['banca', ent.mobiliario.bancas], ['bote', ent.mobiliario.botes], ['caseta', ent.puertas.map(p => p.caseta).filter(Boolean)]]) for (const p of lista) assert(!libres.some(q => puntoEnAnillo([p.x, p.z], q)), `${n} en ${p.x}, ${p.z}`);
for (const [x, z] of ent.arbolesObservados) assert(!ent.vida.autos.some(a => Math.hypot(a[0] - x, a[1] - z) < 1.4), `árbol sobre un auto en ${x}, ${z}`);

// 3. Nada flotando: cada figura toca el suelo o toca otra que llega al suelo (cajas envolventes con 12 cm de tolerancia)
const T = 0.12, figuras = [];
const caja = (g, pts, y0, y1) => figuras.push({g, x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), z0: Math.min(...pts.map(p => p[1])), z1: Math.max(...pts.map(p => p[1])), y0, y1});
for (const p of d.piezas) {
  for (const [x, z, a, f, b, h, giro] of p.cajas ?? []) caja(p.nombre, esquinas([x, z, giro], a / 2, f / 2), b, b + h);
  for (const [x, z, r, b, h] of p.cilindros ?? []) caja(p.nombre, [[x - r, z - r], [x + r, z + r]], b, b + h);
  for (const q of p.prismas ?? []) caja(p.nombre, q.p, q.base, q.base + q.alto);
  for (const q of p.planos ?? []) { assert(q.y < 0.3, `${p.nombre}: piso a ${q.y} m`); caja(p.nombre, q.p, q.y, q.y); }
  for (let i = 0; i < (p.triangulos ?? []).length; i += 9) { const t = p.triangulos.slice(i, i + 9); caja(p.nombre, [[t[0], t[2]], [t[3], t[5]], [t[6], t[8]]], Math.min(t[1], t[4], t[7]), Math.max(t[1], t[4], t[7])); }
}
for (const f of figuras) for (const c of [[f.x0, f.z0], [f.x1, f.z1]]) assert(c[0] > m.unidad.plano.xMin && c[0] < m.unidad.plano.xMax && c[1] > m.unidad.plano.zMin && c[1] < m.unidad.plano.zMax, `${f.g} fuera del plano`);
const apoyadas = new Set(figuras.filter(f => f.y0 < 0.3)), cola = [...apoyadas];
const pendientes = new Set(figuras.filter(f => !apoyadas.has(f)));
while (cola.length) { const f = cola.pop(); for (const q of pendientes) if (q.x0 <= f.x1 + T && q.x1 >= f.x0 - T && q.z0 <= f.z1 + T && q.z1 >= f.z0 - T && q.y0 <= f.y1 + T && q.y1 >= f.y0 - T) { pendientes.delete(q); cola.push(q); } }
assert.equal(pendientes.size, 0, 'flotando: ' + [...new Set([...pendientes].map(f => f.g))].join(', '));

// 4. Piezas dentro del predio (los aleros pueden asomar 1 m)
const fuera = new Set();
for (const p of d.piezas) for (const q of [...(p.prismas ?? []), ...(p.planos ?? [])]) if (q.p.some(v => !dentro(v, predio, 1))) fuera.add(`${p.nombre} ${centroide(q.p).map(Math.round)}`);
assert.equal(fuera.size, 0, 'fuera del predio: ' + [...fuera].join('; '));
console.log(`ok: 50 zonas de ${Math.round(area(predio) / 50)} m², ${figuras.length} figuras apoyadas, ${ent.arbolesObservados.length} árboles y ${ent.vida.autos.length} autos libres de canchas y edificios.`);
