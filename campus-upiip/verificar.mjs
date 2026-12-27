// Pruebas del mapa de la UPIIP. Uso: node campus-upiip/verificar.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from './trazo.mjs';
import {area, banda, bilineal, dentro, huellas, proyeccion, suavizar} from './geometria.mjs';
import {construirZonas} from './dividir-zonas.mjs';
import {georreferencia, tabla, visorAutonomo} from './construir.mjs';

const leer = p => fs.readFile(new URL(p, import.meta.url)), texto = async p => (await leer(p)).toString('utf8').replace(/\r\n/g, '\n');
const PRECISION = new Set(['medido', 'aproximado', 'ilustrativo']);

// Trazo: IDs únicos, precisión declarada y todo dentro del predio (con 3 m de holgura en el límite aproximado).
const piezas = [...T.EDIFICIOS, ...T.MENORES, ...T.SUPERFICIES, ...T.ANDADORES, T.VAGON, T.PATIO_REJA, T.FUTBOL7, T.SOFTBOL];
assert.equal(new Set(piezas.map(p => p.id)).size, piezas.length, 'IDs únicos');
for (const p of piezas) assert(PRECISION.has(p.precision), `${p.id}: falta la precisión`);
assert(Math.abs(area(T.PREDIO) - 146700) < 150, 'El predio cierra en 14.67 ha');
const separacion = p => (dentro(p, T.PREDIO) ? 0 : Math.min(...T.PREDIO.map((a, i) => { const b = T.PREDIO[(i + 1) % 4], l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2)); return Math.hypot(p[0] - a[0] - (b[0] - a[0]) * t, p[1] - a[1] - (b[1] - a[1]) * t); })));
for (const e of T.EDIFICIOS) { assert(e.zonaUso.length > 20, `${e.id}: nota de uso`); for (const p of huellas(e).flat()) assert(separacion(p) < 3, `${e.id}: fuera del predio en ${p}`); }
for (const s of [...T.SUPERFICIES, T.FUTBOL7]) for (const p of s.contorno) assert(separacion(p) < 3, `${s.id}: fuera del predio en ${p}`);
for (const s of T.SUPERFICIES) for (const [u0, u1, v0, v1] of s.tonos ?? []) {
  const esquinas = [s.contorno[0], s.contorno[1], s.contorno[2], s.contorno.at(-1)];
  for (const u of [u0, u1]) for (const v of [v0, v1]) assert(dentro(bilineal(esquinas, u, v), s.contorno), `${s.id}: paño fuera de la losa`);
}
// Los edificios no se enciman entre sí.
for (const [i, a] of T.EDIFICIOS.entries()) for (const b of T.EDIFICIOS.slice(i + 1)) for (const h of huellas(a)) for (const k of huellas(b)) assert(!h.some(p => dentro(p, k)) && !k.some(p => dentro(p, h)), `${a.id} y ${b.id} se enciman`);
// Coordenada publicada por la ASF: control independiente de la georreferencia.
assert(dentro(proyeccion(T.ORIGEN).aModelo([17.535333, -91.992250]), T.PREDIO), 'La coordenada de la ASF cae en el predio');

// Vegetación: ningún tronco dentro de un edificio ni fuera del predio.
const veg = JSON.parse(await texto('vegetacion.json')), hs = T.EDIFICIOS.flatMap(huellas);
for (const p of veg.arboles) { assert(separacion(p) < 1, `Árbol fuera del predio en ${p}`); assert(!hs.some(h => dentro(p, h)), `Árbol dentro de un edificio en ${p}`); }

// 50 zonas iguales, completas y al día.
const {zonas} = JSON.parse(await texto('zonas.json'));
assert.equal(zonas.length, 50); assert.equal(new Set(zonas.map(z => z.nombre)).size, 50, 'Nombres de zona únicos');
assert(Math.max(...zonas.map(z => z.m2)) - Math.min(...zonas.map(z => z.m2)) <= 2, 'Zonas de igual superficie');
assert(Math.abs(zonas.reduce((s, z) => s + area(z.contorno), 0) - area(T.PREDIO)) < 60, 'Las zonas cubren el predio');
for (const z of zonas) { assert(z.nombre && z.descripcion && PRECISION.has(z.precision), `${z.id}: ficha incompleta`); if (/^Sin (construcción|edificios)/.test(z.descripcion)) assert(!z.elementos.some(e => e.tipo === 'edificio'), `${z.id}: dice que no hay edificios y sí hay`); }
for (const e of T.EDIFICIOS) assert(zonas.some(z => z.elementos.some(x => x.id === e.id)), `${e.id} no aparece en ninguna zona`);
assert.deepEqual(JSON.parse(JSON.stringify(await construirZonas())), zonas, 'zonas.json al día (construir.mjs)');
assert((await texto('REVISION_50_ZONAS.md')).includes(tabla(zonas)), 'Tabla de revisión al día (construir.mjs)');

// Georreferencia, PNG y GLB.
const geo = JSON.parse(await texto('georreferencia.json')); assert.deepEqual(geo, JSON.parse(JSON.stringify(georreferencia())), 'georreferencia.json al día');
const [x, z] = proyeccion(T.ORIGEN).aModelo(geo.superiorDerecha); assert(Math.abs(x - T.PLANO.xMax) < 0.01 && Math.abs(z - T.PLANO.zMin) < 0.01, 'Esquinas reproducibles');
for (const f of ['plano_2d.png', 'plano_2d_sin_marca.png']) { const b = await leer(f); assert.equal(b.readUInt32BE(16), geo.ancho); assert.equal(b.readUInt32BE(20), geo.alto); assert.equal(b[25], 6, `${f}: RGBA`); }
const nodos = {};
for (const [f, marca] of [['UPIIP_Palenque_IPN.glb', true], ['UPIIP_Palenque_IPN_sin_marca.glb', false]]) {
  const b = await leer(f); assert.equal(b.toString('latin1', 0, 4), 'glTF'); assert.equal(b.readUInt32LE(8), b.length); assert(b.length < 9e6, `${f}: menos de 9 MB`);
  const g = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))), n = nodos[f] = new Set(g.nodes.map(q => q.name));
  assert(g.buffers.length === 1 && !g.buffers[0].uri && !(g.extensionsRequired?.length), `${f}: autónomo y sin extensiones obligatorias`);
  for (const e of T.EDIFICIOS) assert(n.has(`Edificio_${e.id}`), `${f}: Edificio_${e.id}`);
  assert.equal(n.has('Marca_copyright_modelo'), marca, `${f}: marca`); assert(!n.has('Ilustrativo') && !n.has('Contexto'), `${f}: sólo lo medido o aproximado`);
}

// Visor: copyright fijo y visor autónomo al día.
const html = await texto('index.html'), app = await texto('app.js'), autonomo = await texto('Visor_UPIIP_autonomo.html');
assert(html.includes('<div id="marca">copyright @gabrielhuav</div>') && !/\$\('marca'\)|getElementById\('marca'\)/.test(app), 'El aviso de copyright no se puede quitar');
assert(!/localStorage|sessionStorage|document\.cookie/.test(app), 'El visor no guarda nada');
assert.equal(autonomo, await visorAutonomo(zonas), 'Visor autónomo al día (construir.mjs)');
assert(!/<script[^>]+src=/.test(autonomo), 'Visor autónomo sin archivos externos');
// No se guardan imágenes aéreas: los únicos PNG son los planos.
assert.deepEqual((await fs.readdir(new URL('.', import.meta.url))).filter(f => /\.(png|jpe?g|webp|tiff?)$/i.test(f)).sort(), ['plano_2d.png', 'plano_2d_sin_marca.png']);
console.log(`UPIIP correcta: ${T.EDIFICIOS.length} edificios, 50 zonas de ${zonas[0].m2} m², ${veg.arboles.length} copas.`);
