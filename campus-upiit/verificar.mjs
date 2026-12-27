// Pruebas del mapa de la UPIIT. Uso: node campus-upiit/verificar.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from './trazo.mjs';
import {area, banda, dentro, distancia, entre, proyeccion} from './geometria.mjs';
import {ojoLibre} from './miradas.mjs';
import {ELEMENTOS} from './dividir-zonas.mjs';
import {derivados, tabla, visorAutonomo} from './construir.mjs';

const leer = p => fs.readFile(new URL(p, import.meta.url)), texto = async p => (await leer(p)).toString('utf8').replace(/\r\n/g, '\n'), J = async p => JSON.parse(await texto(p)), igual = o => JSON.parse(JSON.stringify(o));
const PRECISION = new Set(['dato', 'aproximado', 'ilustrativo']);
const aLinea = (p, a, b) => { const l = distancia(a, b) || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)); return distancia(p, entre(a, b, t)); };
const fuera = p => (dentro(p, T.PREDIO) ? 0 : Math.min(...T.PREDIO.map((a, i) => aLinea(p, a, T.PREDIO[(i + 1) % T.PREDIO.length]))));

// El trazo coincide con las bases abiertas guardadas en osm.json.
const osm = await J('osm.json'), pr = proyeccion(T.ORIGEN), por = new Map(osm.elementos.map(e => [e.osm, e])), cerca = (a, b, m, n) => { assert.equal(a.length, b.length, `${n}: número de vértices`); const k = b.findIndex(q => distancia(q, a[0]) < m); assert(k >= 0, `${n}: primer vértice`); a.forEach((p, i) => assert(distancia(p, b[(i + k) % b.length]) < m, `${n}: vértice ${i}`)); };
const local = e => e.puntos.map(pr.aModelo);
cerca(T.CONTORNO_OSM, local(osm.contornos[0]).slice(0, -1), 0.1, 'Contorno de OSM');
for (const e of T.EDIFICIOS) {
  const h = e.osm.startsWith('way/') ? por.get(e.osm) : osm.elementos.find(o => o.etiquetas.source === 'Google Open Buildings' && distancia(pr.aModelo(o.puntos[0]), e.contorno[0]) < 0.1);
  assert(h, `${e.id}: su huella está en osm.json`); cerca(e.contorno, local(h).slice(0, -1), 0.1, e.id);
}
cerca([...T.CALLE.puntos].sort((a, b) => a[0] - b[0]), local(por.get(T.CALLE.osm)).sort((a, b) => a[0] - b[0]), 0.1, 'Acceso vehicular');

// Todo declara su certeza y queda dentro del predio. La caseta y el acceso cruzan el lindero en la puerta.
const piezas = [...T.EDIFICIOS, ...T.SUPERFICIES, T.CALLE, T.DOMO, T.AGORA, T.CASETA];
assert.equal(new Set(piezas.map(p => p.id)).size, piezas.length, 'IDs únicos');
for (const p of piezas) { assert(PRECISION.has(p.precision), `${p.id}: falta la precisión`); assert((p.nota ?? p.uso ?? p.osm)?.length > 5, `${p.id}: falta la nota`); }
for (const e of ELEMENTOS) for (const p of e.p) assert(fuera(p) < ({caseta: 3, 'acceso-vehicular': 5}[e.id] ?? 0.3), `${e.id}: ${fuera(p).toFixed(2)} m fuera del predio`);
for (const [i, a] of T.EDIFICIOS.entries()) for (const b of T.EDIFICIOS.slice(i + 1)) assert(!a.contorno.some(p => dentro(p, b.contorno)) && !b.contorno.some(p => dentro(p, a.contorno)), `${a.id} y ${b.id} se enciman`);
assert(dentro(T.DOMO.centro, T.EDIFICIOS[0].contorno) && T.EDIFICIOS[0].contorno.every((a, i, c) => aLinea(T.DOMO.centro, a, c[(i + 1) % c.length]) > T.DOMO.radio + 1), 'El domo cabe en la azotea');
const base = T.EDIFICIOS.find(e => e.id === 'oriente');
assert(base.plataforma && ELEMENTOS.find(e => e.id === 'agora').p.every(p => dentro(p, base.contorno)), 'Las gradas se apoyan en la huella oriente');
const gobierno = T.EDIFICIOS.find(e => e.id === 'gobierno');
assert(gobierno.cubiertaClara.every(p => dentro(p, gobierno.contorno)), 'Cubierta dentro de Gobierno');
const patio = T.SUPERFICIES.find(s => s.id === 'patio-poniente');
assert(patio.franjas.flat().every(p => dentro(p, patio.contorno)), 'Franjas de piso dentro del patio');
// Cajones: sobre el estacionamiento, sin tocar edificios ni la calle interior.
const est = T.SUPERFICIES.find(s => s.id === 'estacionamiento').contorno, calle = banda(T.CALLE.puntos, T.CALLE.ancho);
for (const f of T.CAJONES) { const l = distancia(f.a, f.b), u = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l], w = [-u[1] * f.lado, u[0] * f.lado]; for (let i = 0; i < Math.floor(l / 2.5); i++) for (const d of [0.6, 2.4, 4.2]) { const p = [f.a[0] + u[0] * 2.5 * (i + 0.5) + w[0] * d, f.a[1] + u[1] * 2.5 * (i + 0.5) + w[1] * d]; assert(dentro(p, est), `Cajón fuera del estacionamiento en ${p}`); assert(!dentro(p, calle), `Cajón sobre la calle en ${p}`); assert(!T.EDIFICIOS.some(e => dentro(p, e.contorno)), `Cajón dentro de un edificio en ${p}`); } }

// 50 zonas iguales que cubren el predio, y derivados al día.
const d = igual(await derivados()), {zonas} = await J('zonas.json'); assert.deepEqual(zonas, d.zonas.zonas, 'zonas.json al día (construir.mjs)');
assert.deepEqual(await J('contexto.json'), d.contexto, 'contexto.json al día'); const geo = await J('georreferencia.json'); assert.deepEqual(geo, d.geo, 'georreferencia.json al día');
assert.equal(zonas.length, 50); assert.equal(new Set(zonas.map(z => z.nombre)).size, 50, 'Nombres de zona únicos');
assert(Math.max(...zonas.map(z => z.m2)) - Math.min(...zonas.map(z => z.m2)) <= 2, 'Zonas de igual superficie');
assert(Math.abs(zonas.reduce((s, z) => s + area(z.contorno), 0) - area(T.PREDIO)) < 60, 'Las zonas cubren el predio');
for (const z of zonas) { assert(z.nombre && z.descripcion && z.falta, `${z.id}: ficha incompleta`); for (const p of z.contorno) assert(fuera(p) < 0.15, `${z.id} sale del predio`); assert(dentro(z.centro, z.contorno), `${z.id}: centro fuera`); }
for (const e of piezas) assert(zonas.some(z => z.elementos.some(x => x.id === e.id)), `${e.id} no aparece en ninguna zona`);
assert((await texto('REVISION_50_ZONAS.md')).includes(tabla(zonas)), 'Tabla de revisión al día');
for (const [c, t] of [['huella', 'Con huella'], ['nombrada', 'Lugar aproximado'], ['sin-dato', 'Sin dato']]) assert(new RegExp(`\\| ${t} \\| [^|]+ \\| ${zonas.filter(z => z.clase === c).length} \\|`).test(await texto('REVISION_50_ZONAS.md')), `Conteo de «${t}» al día`);

// Cámaras a pie: dentro del predio, fuera de edificios y copas.
const {copas} = await J('vegetacion.json');
for (const z of zonas) assert(ojoLibre(z.aPie.ojo, copas, 0.9), `${z.id}: la vista a pie queda dentro de algo`);
// El punto de la escuela en Overture cae en el Edificio de Gobierno, y ningún vecino tapa la fuente.
const ipn = osm.elementos.find(e => e.etiquetas.lugar === 'IPN'); assert(dentro(pr.aModelo(ipn.puntos[0]), T.EDIFICIOS[0].contorno), 'El punto del IPN cae en Gobierno');
const ctx = await J('contexto.json'); assert(ctx.cruces.length && ctx.rejas.length && ctx.fuentes.every(f => !ctx.vecinos.some(v => dentro(f, v))), 'Entorno: cruces, rejas y fuente libre');

// PNG y GLB.
const [x, z] = pr.aModelo(geo.superiorDerecha); assert(Math.abs(x - T.PLANO.xMax) < 0.01 && Math.abs(z - T.PLANO.zMin) < 0.01, 'Esquinas reproducibles');
for (const f of ['plano_2d.png', 'plano_2d_sin_marca.png']) { const b = await leer(f); assert.equal(b.readUInt32BE(16), geo.ancho); assert.equal(b.readUInt32BE(20), geo.alto); assert.equal(b[25], 6, `${f}: RGBA`); }
for (const [f, marca] of [['UPIIT_Tlaxcala_IPN.glb', true], ['UPIIT_Tlaxcala_IPN_sin_marca.glb', false]]) {
  const b = await leer(f); assert.equal(b.toString('latin1', 0, 4), 'glTF'); assert.equal(b.readUInt32LE(8), b.length); assert(b.length < 9e6, `${f}: menos de 9 MB`);
  const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), n = new Set(g.nodes.map(q => q.name)); assert(g.buffers.length === 1 && !g.buffers[0].uri && !g.extensionsRequired?.length, `${f}: autónomo`);
  for (const e of T.EDIFICIOS) { assert(n.has(`Edificio_${e.id}`), `${f}: Edificio_${e.id}`); assert.equal(g.nodes.find(q => q.name === `Fachada_${e.id}`)?.extras?.precision, 'aproximado', `${f}: fachada de ${e.id} marcada`); }
  assert(n.has('Agora') && ![...n].some(q => q?.startsWith('cubierta_oriente')), 'Ágora al aire libre');
  assert.equal(n.has('Marca_copyright_modelo'), marca, `${f}: marca`); assert(!n.has('Ilustrativo') && !n.has('Contexto'), `${f}: sin ilustrativos`);
  // Nada bajo el suelo ni por encima de lo previsto.
  const pos = g.nodes.filter(q => q.mesh !== undefined && !/copyright/i.test(q.name)).flatMap(q => g.meshes[q.mesh].primitives.map(p => g.accessors[p.attributes.POSITION])); assert(Math.min(...pos.map(a => a.min[1])) > -0.8 && Math.max(...pos.map(a => a.max[1])) < 16, `${f}: alturas razonables`);
}

// Las puertas llegan al piso.
assert(/caja\(L, 'gradaClara', F, s - a - 0\.25, s \+ a \+ 0\.25, 0, 0\.12/.test(await texto('escena.js')), 'Umbral de las puertas a ras de piso');

// Visor: copyright fijo, sin guardar nada y copia autónoma al día.
const html = await texto('index.html'), app = await texto('app.js'), autonomo = await texto('Visor_UPIIT_autonomo.html');
assert(html.includes('<div id="marca">copyright @gabrielhuav</div>') && !/\$\('marca'\)|getElementById\('marca'\)/.test(app), 'El aviso de copyright no se puede quitar');
assert(!/localStorage|sessionStorage|document\.cookie/.test(app), 'El visor no guarda nada'); const {geo: _, ...datos} = await derivados();
assert.equal(autonomo, await visorAutonomo(datos), 'Visor autónomo al día (construir.mjs)'); assert(!/<script[^>]+src=/.test(autonomo), 'Visor autónomo sin archivos externos');
assert.deepEqual((await fs.readdir(new URL('.', import.meta.url))).filter(f => /\.(png|jpe?g|webp|tiff?)$/i.test(f)).sort(), ['plano_2d.png', 'plano_2d_sin_marca.png'], 'Sin imágenes aéreas ni fotos');
console.log(`UPIIT correcta: ${T.EDIFICIOS.length} construcciones, 50 zonas de ${zonas[0].m2} m².`);
