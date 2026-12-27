// Comprueba el detalle propio de UPIBI (detalle.mjs) sobre maqueta.json: nada fuera del predio ni flotando, árboles fuera de canchas y construcciones,
// zonas-50.json completo y dentro del predio. Uso: node campus-upibi/verificar-detalle.mjs
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const leer = async f => JSON.parse(await fs.readFile(new URL(f, import.meta.url), 'utf8'));
const m = await leer('maqueta.json'), {zonas} = await leer('zonas-50.json'), piezas = m.entorno.piezas, predio = m.predio[0];
const dentro = ([x, z], a) => { let s = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, zi] = a[i], [xj, zj] = a[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) s = !s; } return s; };
const distancia = (p, a) => a.reduce((d, q, i) => { const b = a[(i + 1) % a.length], l = (b[0] - q[0]) ** 2 + (b[1] - q[1]) ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - q[0]) * (b[0] - q[0]) + (p[1] - q[1]) * (b[1] - q[1])) / l)) : 0; return Math.min(d, Math.hypot(p[0] - q[0] - t * (b[0] - q[0]), p[1] - q[1] - t * (b[1] - q[1]))); }, Infinity);
const huellas = m.edificios.flatMap(e => e.poligonos.map(q => ({...q, alto: e.pisos * m.alturaPiso})));
const macizo = p => huellas.some(q => dentro(p, q.exterior) && !q.interiores.some(h => dentro(p, h)));

// Las huellas mantienen sus IDs. La planta reúne las alas de Laboratorios y Aulas y el visor rotula una por grupo.
const ctx = {window: {}};
vm.runInNewContext(await fs.readFile(new URL('mapa.js', import.meta.url), 'utf8'), ctx);
const {contorno, elementos} = ctx.window.MAPA_IPN;
const proyectar = ([x, z]) => [300 + 0.4 * x, 135 + 0.4 * z];
const cubiertaPor = (p, poligono) => dentro(p, poligono) || distancia(p, poligono) < 1e-6;
const {vinculos} = await leer('correspondencia.json');
assert.equal(vinculos.length, 6);
assert.equal(m.edificios.filter(e => e.incluye).length, 11);
assert.equal(m.edificios.filter(e => e.rotuloCroquis).length, 6);
assert.equal(new Set(elementos.map(e => e.id)).size, 10);
assert.deepEqual(Array.from(contorno, p => [...p]), predio.map(proyectar));
for (const {id, etiqueta, poligono} of elementos) {
  assert(dentro(etiqueta, poligono), `${id}: rótulo fuera del polígono`);
  assert(poligono.every(p => cubiertaPor(p, contorno)), `${id}: fuera del croquis`);
}
for (const {id, nombre, osm, rotuloEn = osm[0], partes} of vinculos) {
  const lugar = elementos.find(e => e.id === id);
  assert(lugar?.nombre.endsWith(nombre), `${id}: revisar nombre en el croquis`);
  if (osm.length > 1) assert.equal(partes?.length, osm.length, `${id}: falta nombrar un cuerpo`);
  const alas = m.edificios.filter(e => e.incluye?.includes(id));
  assert.deepEqual(alas.map(e => e.id).sort(), osm.map(ref => 'osm-' + ref.replace('/', '-')).sort(), id);
  assert.deepEqual(alas.filter(e => e.rotuloCroquis).flatMap(e => e.osm), [rotuloEn], `${id}: rótulo único`);
  for (const e of alas) {
    assert.equal(e.corto, lugar.corto);
    const anillo = e.poligonos[0].exterior.map(proyectar);
    assert(anillo.every(p => cubiertaPor(p, lugar.poligono)), `${id}: falta parte de ${e.id} en el croquis`);
    if (e.rotuloCroquis) assert(dentro(lugar.etiqueta, anillo), `${id}: comprobar ala rotulada`);
  }
}

// Envolvente [x0, x1, y0, y1, z0, z1] de cada elemento.
const cajas = [];
for (const k of piezas) {
  const poner = (pts, y0, y1) => { assert(pts.flat().concat(y0, y1).every(Number.isFinite), `${k.nombre}: valores válidos`); for (const p of pts) assert(dentro(p, predio) || distancia(p, predio) < 0.05, `${k.nombre}: fuera del predio en ${p}`); assert(y0 > -0.021, `${k.nombre}: bajo el suelo`); const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]); cajas.push({n: k.nombre, b: [Math.min(...xs), Math.max(...xs), y0, y1, Math.min(...zs), Math.max(...zs)], c: pts}); };
  for (const [x, z, w, f, y, h, g = 0] of k.cajas ?? []) { assert(w > 0 && f > 0 && h > 0, `${k.nombre}: caja con medida nula`); const c = Math.cos(g), s = Math.sin(g); poner([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [x + a * w / 2 * c - b * f / 2 * s, z + a * w / 2 * s + b * f / 2 * c]), y, y + h); }
  for (const [x, z, a, b, y, h] of k.cilindros ?? []) { const r = Math.max(a, b) * 0.8; poner([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], y, y + h); }
  for (const [x, y, z, r, a = 1] of k.esferas ?? []) poner([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], y - r * a, y + r * a);
  for (const [a, b, c, d, e, f, g] of k.tubos ?? []) { const m = g / 2 * Math.hypot(d - a, f - c) / Math.hypot(d - a, e - b, f - c); poner([[a, c], [d, f]], Math.min(b, e) - m, Math.max(b, e) + m); }
  for (const l of k.losas ?? []) poner(l.p, l.y - 0.02, l.y);
  for (const c of k.caras ?? []) poner(c.map(p => [p[0], p[2]]), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[1])));
}
// Una pieza se apoya si toca el suelo, un volumen de edificio o, en cadena, otra pieza apoyada.
const H = 0.12, toca = (a, b) => a[0] <= b[1] + H && b[0] <= a[1] + H && a[2] <= b[3] + H && b[2] <= a[3] + H && a[4] <= b[5] + H && b[4] <= a[5] + H;
const contraEdificio = ({b, c}) => huellas.some(q => b[2] <= q.alto + H && (c.some(p => (dentro(p, q.exterior) && !q.interiores.some(h => dentro(p, h))) || distancia(p, q.exterior) < 0.2 || q.interiores.some(h => distancia(p, h) < 0.2))));
const cola = cajas.filter(k => (k.ok = k.b[2] <= 0.25 || contraEdificio(k))), sueltas = new Set(cajas.filter(k => !k.ok));
while (cola.length) { const a = cola.pop(); for (const k of sueltas) if (toca(a.b, k.b)) { sueltas.delete(k); cola.push(k); } }
assert.equal(sueltas.size, 0, `piezas flotando: ${[...sueltas].slice(0, 5).map(k => k.n + ' ' + k.b.map(v => v.toFixed(1))).join(' | ')}`);

// Anexos observados: ni sobre edificios, construcciones menores, canchas o andadores, ni atravesados por un árbol, un auto o una luminaria.
const muestras = a => a.flatMap((q, i) => { const b = a[(i + 1) % a.length], n = Math.ceil(Math.hypot(b[0] - q[0], b[1] - q[1])); return Array.from({length: n}, (_, k) => [q[0] + (b[0] - q[0]) * k / n, q[1] + (b[1] - q[1]) * k / n]); });
const seCruzan = (a, b) => muestras(a).some(p => dentro(p, b)) || muestras(b).some(p => dentro(p, a));
const ocupado = [...huellas.map(q => ['edificio', q.exterior]), ...piezas.filter(k => /^(Construcciones_menores_techo|Cubierta_|cancha_|pista_|estacionamiento_|plaza_andador_techado|plaza_terraza)/.test(k.nombre) && k.losas).flatMap(k => k.losas.map(l => [k.nombre, l.p]))];
for (const a of m.entorno.detallesZonas.anexosObservados) {
  for (const p of a.poligono) assert(dentro(p, predio), `${a.id}: fuera del predio`);
  for (const [n, q] of ocupado) assert(!seCruzan(a.poligono, q), `${a.id}: se encima con ${n}`);
  for (const c of m.caminos) for (let i = 1; i < c.puntos.length; i++) for (const p of muestras([c.puntos[i - 1], c.puntos[i]])) assert(!dentro(p, a.poligono) && distancia(p, a.poligono) > (c.tipo === 'servicio' ? 2.5 : 1.2), `${a.id}: lo cruza ${c.osm}`);
  const sueltos = [...m.entorno.arbolesObservados, ...m.entorno.vida.autos, ...(a.tipo === 'cubierta' ? [] : m.entorno.vida.personas), ...[...m.entorno.mobiliario.luminarias, ...m.entorno.mobiliario.bancas, ...m.entorno.mobiliario.botes].map(p => [p.x, p.z])];
  for (const p of sueltos) assert(!dentro(p, a.poligono), `${a.id}: algo atravesado en ${p.slice(0, 2)}`);
}

const deportivas = piezas.filter(k => /^(cancha_|pista_)/.test(k.nombre) && k.losas).flatMap(k => k.losas.map(l => l.p));
for (const p of m.entorno.arbolesObservados) { assert(dentro(p, predio) && !macizo(p), `árbol mal puesto en ${p}`); for (const a of deportivas) assert(!dentro(p, a) && distancia(p, a) >= p[2] * 0.98, `copa sobre cancha en ${p}`); }
for (const [x, z] of m.entorno.vida.autos) assert(dentro([x, z], predio) && !macizo([x, z]), `auto mal puesto en ${x},${z}`);
assert.equal(zonas.length, 50); assert.equal(new Set(zonas.map(z => z.id)).size, 50);
for (const z of zonas) assert(dentro(z.centro, predio) && z.observado && z.cambios && z.aproximado, `${z.id}: zona completa y dentro del predio`);
console.log(`ok: 6 edificios en 11 huellas, 10 destinos, 50 zonas, ${piezas.length} mallas y ${cajas.length} elementos dentro del predio y apoyados, ${m.entorno.arbolesObservados.length} árboles fuera de canchas y construcciones.`);
