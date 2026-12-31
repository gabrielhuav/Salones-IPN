// verificar.mjs · Prueba de la carpeta: node carros/verificar.mjs [ruta de la otra copia]. No necesita instalar nada: usa el three.js que ya trae el mapa.
// Revisa que los diseños sean distintos, que estén los autos de las listas de los más vistos en México, que cada uno diga en qué vehículo real se inspira, que los 250 primeros no cambien, medidas, geometría, colores, mezcla y qué circula por cada vía.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), tres = process.env.THREE_JS || ['../campus/vendor/three.module.min.js', '../campus-escom/vendor/three.module.js'].map(r => path.join(aqui, r)).find(existsSync); assert(tres, 'Falta three.js: pásalo en THREE_JS');
registerHooks({resolve: (n, c, s) => n === 'three' ? {url: pathToFileURL(tres).href, format: 'module', shortCircuit: true} : s(n, c)});
const m = await import('./muestrario.mjs'), {CATALOGO, VEHICULOS, CUANTOS, ANOTADOS, geometriaDe, notaCompleta, pinturaDeTipo} = m, {MEZCLA, MEZCLA_AVENIDA} = await import('./catalogo-carros.js'), {tipoEnVia, soloCentral, esPesado, esMoto, enUso, MOTOS, motoAlAzar} = await import('./catalogo-vehiculos.js'), {huella} = await import('./huella.mjs');
const ids = m.todos(), libre = id => !!(CATALOGO[id]?.taxi || CATALOGO[id]?.variante), propios = ids.filter(id => !libre(id)), dato = m.datoDe, {cobertura, frecuencia, ultimoAño, HASTA} = await import('./mas-vistos.mjs');

// ── Cuántos y con qué referencia ──
const autosHoy = CUANTOS.base + CUANTOS.clasicos + CUANTOS.recientes + CUANTOS.modernos; assert.equal(propios.length, autosHoy + CUANTOS.servicio + Object.keys(VEHICULOS).length, 'Diseños: ' + propios.length); assert(propios.length >= 950); assert.equal(ANOTADOS.carros, autosHoy, 'Cada auto lleva su nota en el código'); assert.equal(ANOTADOS.servicio, ids.filter(id => /^s/.test(id)).length, 'Cada vehículo de servicio lleva su nota en el código'); assert.equal(ANOTADOS.vehiculos, Object.keys(VEHICULOS).length, 'Cada micro, moto y camión lleva su nota en el código');
const lista = new Map(fs.readFileSync(path.join(aqui, 'AUTOS_DE_REFERENCIA.md'), 'utf8').split('\n').map(r => r.split('|').map(x => x.trim())).filter(r => r.length > 5 && dato(r[1])).map(r => [r[1], r])), AÑOS = /(\b(19|20)\d\d\b|años (treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|dos mil))/, vistas = new Map();
for (const id of ids) {
  const nota = notaCompleta(id), r = lista.get(id); assert(nota && nota.length > 8 && AÑOS.test(nota) && /^\S+ \S/.test(nota.split(/,| \(/)[0].trim()), `${id} no dice marca, modelo y años del vehículo original: ${nota}`);
  assert(r && r[2] === dato(id).nombre && `${r[3]}, ${r[4]}` === m.notaDe(id).join(', '), `AUTOS_DE_REFERENCIA.md no coincide en ${id}; corre: node carros/referencias.mjs`);
  if (!libre(id)) { assert(!vistas.has(nota), `${id} y ${vistas.get(nota)} dicen inspirarse en el mismo vehículo: ${nota}`); vistas.set(nota, id); } }
assert.equal(lista.size, ids.length, 'La lista de referencia trae renglones de más');

// ── Las listas de los más vistos ── cada modelo de cada renglón tiene su diseño, los hechos con fotos dicen cuáles se miraron y frecuencia.js está al día.
const cubren = cobertura(), sinHacer = cubren.filter(r => r.lugar <= HASTA).flatMap(r => r.modelos.filter(x => !x.disenos.length).map(x => `${r.lugar} ${x.nombre}`)); assert.equal(cubren.length, 399); assert.equal(sinHacer.length, 0, 'Faltan de la lista: ' + sinHacer.join(', ')); assert.equal(fs.readFileSync(path.join(aqui, 'frecuencia.js'), 'utf8'), frecuencia(), 'frecuencia.js no está al día: node carros/mas-vistos.mjs');
for (const r of fs.readFileSync(path.join(aqui, 'autos-modernos.js'), 'utf8').split('\n').filter(r => /^ {2}'/.test(r))) assert(/ \| [^|]+\.(jpe?g|png|JPG)/.test(r), 'Falta la foto consultada: ' + r.slice(-120));

// ── Sin marcas fuera de los comentarios ──
const MARCAS = new RegExp('\\b(' + [...new Set([...vistas.keys()].map(n => n.split(' ')[0].toLowerCase().replace(/[^a-záéíóúëö-]/g, '')))].filter(p => p.length > 2 && !['camión', 'trolebús', 'autobús', 'microbús', 'metrobús', 'foráneo', 'rural', 'ram', 'transporte', 'pierce', 'man', 'eagle', 'triumph'].includes(p)).join('|') + '|vocho|tsuru|kenworth|marcopolo|turib[uú]s|combi t1|mustang|impala|datsun)\\b', 'i');
for (const f of fs.readdirSync(aqui).filter(f => f.endsWith('.js'))) { const limpio = fs.readFileSync(path.join(aqui, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,])\/\/.*$/gm, ''), x = MARCAS.exec(limpio); assert(!x, `${f} trae una marca fuera de los comentarios: ${x?.[0]}`); }

// ── Los 250 primeros siguen iguales ──
const firma = g => { const c = createHash('sha1'); for (const k of ['position', 'color', 'acabado']) if (g.attributes[k]) c.update(Buffer.from(Float32Array.from(g.attributes[k].array, v => Math.round(v * 1e4) / 1e4).buffer)); c.update(String(g.index.count)); return c.digest('hex').slice(0, 10); };
const originales = JSON.parse(fs.readFileSync(path.join(aqui, 'ORIGINALES.json'), 'utf8')); assert.equal(Object.keys(originales).length, 255); for (const [id, f] of Object.entries(originales)) { const partes = VEHICULOS[id]?.partes ?? [0]; assert.deepEqual(partes.flatMap((_, k) => [firma(geometriaDe(id, true, k)), firma(geometriaDe(id, false, k))]), f, `Cambió el diseño original ${id}`); }

// ── Medidas, geometría y colores ──
const triangulos = {fino: 0, sencillo: 0}; for (const id of ids) {
  const e = dato(id), auto = !!CATALOGO[id];
  if (auto) { const [a, b, c, d] = e.cabina; assert(e.largo > 2.2 && e.largo < 6.45 && e.ancho > 1.25 && e.ancho < 2.15 && e.alto > 1.05 && e.alto < 2.72 && a < b && b < c && c < d && e.ejes[0] - e.rueda > -e.largo / 2 - .02 && e.ejes[1] + e.rueda < e.largo / 2 + .02, 'Medidas de ' + id); }
  else assert(e.largo > 1.4 && e.largo < 21.5 && e.ancho <= 2.6 && (e.H ?? 1.5) <= 4.3, 'Medidas de ' + id);
  const partes = VEHICULOS[id]?.partes ?? [[0, e.largo]], n = esMoto(id) ? 2 : partes.length; for (let k = 0; k < n; k++) for (const fino of [true, false]) { const g = geometriaDe(id, fino, k), p = g.attributes.position, t = g.index.count / 3, L = (partes[k] ?? partes[0])[1] / 2; let a = 0, b = 0, piso = 9, ancho = 0; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getZ(i)); b = Math.max(b, p.getZ(i)); piso = Math.min(piso, p.getY(i)); ancho = Math.max(ancho, Math.abs(p.getX(i))); }
    assert([...p.array, ...g.attributes.normal.array].every(Number.isFinite), 'Geometría inválida: ' + id); const tope = fino ? (e.servicio ? 3950 : auto ? 3750 : 3700) : (auto ? 960 : 1450); assert(t > 200 && t < tope, `${id}: ${t} triángulos (${fino ? 'fino' : 'sencillo'})`); assert(b < L + .75 && a > -L - .75 && piso > -.05 && ancho < e.ancho / 2 + .45, `${id} se sale de sus medidas: ${a.toFixed(2)} a ${b.toFixed(2)}, piso ${piso.toFixed(2)}, ancho ${ancho.toFixed(2)}, largo ${(L * 2).toFixed(2)}`); triangulos[fino ? 'fino' : 'sencillo'] += t / n; }
  const tonos = new Set(Array.from({length: 300}, (_, i) => pinturaDeTipo(id, (i + .5) / 300))).size; if (CATALOGO[id]?.taxi || dato(id).fijo) assert.equal(tonos, 1, 'Color fijo de ' + id); else assert(tonos >= 2, 'Varios colores de ' + id); if (auto && !e.taxi && !e.fijo) assert(tonos >= 8, 'Varios colores de ' + id); }
assert(VEHICULOS.v01.fijo && VEHICULOS.v02.fijo, 'Los dos micros de las fotos conservan sus colores');

// ── Ninguno igual ni casi igual ── se compara la forma vista de lado, de frente y de atrás.
const CLASE = c => { const [r, g, b] = c, l = (r + g + b) / 3; return r > .35 && g < .2 && b < .2 ? 3 : l > .55 ? 2 : l < .08 ? 1 : 4; };
function rasgos(id) { const v = new Float32Array(24 + 3 * 8 * 6 * 5), partes = VEHICULOS[id]?.partes ?? [[0, 0]], e = dato(id), L = e.largo, H = e.alto ?? e.H ?? 1.8, W = e.ancho; partes.forEach(([dz], k) => { const g = geometriaDe(id, true, k), p = g.attributes.position, col = g.attributes.color, ac = g.attributes.acabado, ix = g.index.array;
  for (let i = 0; i < ix.length; i += 3) { const q = [ix[i], ix[i + 1], ix[i + 2]], P = q.map(j => [p.getX(j), p.getY(j), p.getZ(j) + dz]), u = P[1].map((x, j) => x - P[0][j]), w = P[2].map((x, j) => x - P[0][j]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], c = [0, 1, 2].map(j => (P[0][j] + P[1][j] + P[2][j]) / 3), a = ac.getX(q[0]), clase = a > .5 && a < 1.5 ? 0 : a > 1.5 && a < 2.5 ? 1 : CLASE([col.getX(q[0]), col.getY(q[0]), col.getZ(q[0])]);
    for (const [x, y, z] of P) { const t = Math.max(0, Math.min(23, Math.floor((z / L + .5) * 24))); v[t] = Math.max(v[t], y); }
    const vista = (cara, area, s, t) => { if (area <= 0) return; const i0 = Math.max(0, Math.min(7, Math.floor(s * 8))), j0 = Math.max(0, Math.min(5, Math.floor(t * 6))); v[24 + ((cara * 8 + i0) * 6 + j0) * 5 + clase] += area / 2; }; vista(0, n[0], c[2] / L + .5, c[1] / H); vista(1, n[2], c[0] / W + .5, c[1] / H); vista(2, -n[2], c[0] / W + .5, c[1] / H); } }); return {v, m: [L, W, H]}; }
const F = propios.map(rasgos), parecido = (a, b) => { let d = 2 * Math.abs(a.m[0] - b.m[0]) + 3 * Math.abs(a.m[1] - b.m[1]) + 3 * Math.abs(a.m[2] - b.m[2]); for (let i = 0; i < 24; i++) d += Math.abs(a.v[i] - b.v[i]) * .25; for (let i = 24; i < a.v.length; i += 6) { if (d > 1.4) return 9; for (let k = i; k < i + 6; k++) d += Math.abs(a.v[k] - b.v[k]) * .5; } return d; };
const cerca = []; for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { if (Math.abs(F[i].m[0] - F[j].m[0]) > 1) continue; const d = parecido(F[i], F[j]); if (d < 1.4) cerca.push([d, propios[i], propios[j]]); } cerca.sort((a, b) => a[0] - b[0]);
if (process.env.PARECIDOS) for (const [d, a, b] of cerca.slice(0, +process.env.PARECIDOS)) console.log(d.toFixed(2), a, notaCompleta(a), '|', b, notaCompleta(b));
const LIMITE = .62, iguales = cerca.filter(c => c[0] < LIMITE && !(originales[c[1]] && originales[c[2]])); assert.equal(iguales.length, 0, 'Diseños casi iguales: ' + iguales.map(c => c.join(' ')).join('; '));

// ── Qué circula ── dominan los autos de hoy y los de la lista; los anteriores a 1970 casi no salen; lo pesado y lo largo sólo por la avenida grande.
for (const x of [MEZCLA, MEZCLA_AVENIDA]) assert(Math.abs(x.reduce((s, p) => s + p[1], 0) - 1) < 1e-9 && Math.max(...x.map(p => p[1])) < .08, 'Ningún diseño domina la calle');
const año = new Map(ids.map(id => [id, ultimoAño(notaCompleta(id))])), enLista = new Set(cubren.flatMap(r => r.modelos.flatMap(x => x.disenos))), cuenta = {}; for (const via of ['central', 'avenida', 'calle']) { const c = {hoy: 0, noventas: 0, setentas: 0, antiguos: 0, deLista: 0}; let otros = 0; const N = 20000; for (let i = 0; i < N; i++) { const t = tipoEnVia((i + .5) / N, via); assert(dato(t), 'No existe ' + t); if (via !== 'central') assert(!soloCentral(t) && !esPesado(t), `${t} no debe circular por ${via}`); if (via === 'calle') assert(CATALOGO[t], `${t} no debe circular por una calle`); if (!CATALOGO[t]) { otros++; continue; } const y = año.get(t); c[y >= 2004 ? 'hoy' : y >= 1990 ? 'noventas' : y >= 1970 ? 'setentas' : 'antiguos']++; if (enLista.has(CATALOGO[t].de ?? t)) c.deLista++; }
  const n = N - otros; cuenta[via] = Object.fromEntries([...Object.entries(c).map(([k, v]) => [k, +(v / n).toFixed(3)]), ['otros', +(otros / N).toFixed(2)]]); assert(c.hoy / n > .8 && c.antiguos / n < .01 && c.setentas / n < .08 && c.deLista / n > .75, 'Dominan los de hoy en ' + via + ': ' + JSON.stringify(cuenta[via])); }
for (let i = 0; i < 500; i++) assert(esMoto(motoAlAzar(i / 500))); assert(enUso().length < 200, 'Cada visita usa un grupo, no todos'); for (const id of ['v01', 'v02']) assert(enUso().includes(id), 'Los micros de las fotos siempre salen');
const {escoger} = await import('./flotilla.js'), salidos = new Set(), todosW = propios.filter(id => CATALOGO[id]).map(id => [id, 1]); for (let s = 1; s < 80; s++) for (const [id] of escoger(todosW, 130, 1, s)) salidos.add(id); assert(salidos.size > todosW.length * .97, 'Con las visitas van saliendo todos');

// ── Una sola fuente ── la huella dice si alguien cambió la carpeta sin actualizarla, y compara con la copia del otro proyecto.
const actual = huella(aqui), guardada = JSON.parse(fs.readFileSync(path.join(aqui, 'HUELLA.json'), 'utf8')).huella; assert.equal(actual, guardada, 'La carpeta carros/ cambió: corre node carros/huella.mjs y copia la carpeta completa al otro proyecto');
const otra = process.argv[2]; if (otra) assert.equal(huella(path.resolve(otra)), actual, `carros/ no es igual en ${otra}: copia la carpeta completa`);
console.log(JSON.stringify({diseños: propios.length, autos: CUANTOS, vehiculos: Object.keys(VEHICULOS).length, librea: ids.length - propios.length, triangulosPromedio: {fino: Math.round(triangulos.fino / ids.length), sencillo: Math.round(triangulos.sencillo / ids.length)}, mezcla: cuenta, enUso: enUso().length, masParecidos: cerca.slice(0, 3).map(c => [+c[0].toFixed(2), c[1], c[2]]), huella: actual}));
