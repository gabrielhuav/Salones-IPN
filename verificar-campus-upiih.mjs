// Comprueba el mapa de UPIIH (campus-upiih/): ajuste, 50 zonas, fuentes, GLB, planos y visor.
// Uso: node verificar-campus-upiih.mjs
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';
import {area as areaAnillo, proyeccion, puntoEnAnillo} from './generador-planteles/geometria.mjs';
import {ajustarCroquis, rectificarFoto} from './campus-upiih/georreferenciar.mjs';
import {componer} from './campus-upiih/construir-maqueta.mjs';
import {armarVisor} from './campus-upiih/construir-visor.mjs';

const raiz = new URL('./campus-upiih/', import.meta.url);
const leer = nombre => fs.readFile(new URL(nombre, raiz));
const texto = async nombre => (await leer(nombre)).toString('utf8').replace(/\r\n/g, '\n');
const json = async nombre => JSON.parse(await texto(nombre));
const [maqueta, geo, control] = await Promise.all(['maqueta.json', 'georreferencia.json', 'control.json'].map(json));
const cerca = (a, b, tolerancia, que) => assert(Math.abs(a - b) <= tolerancia, `${que}: ${a} ≠ ${b}`);

// Archivos generados al día con el levantamiento.
for (const [nombre, contenido] of Object.entries((await componer()).archivos)) assert.equal(await texto(nombre), contenido, `${nombre} no está al día: node campus-upiih/construir-maqueta.mjs`);
const visor = await texto('Visor_UPIIH_autonomo.html');
assert.equal(visor, await armarVisor(), 'El visor autónomo no está al día: node campus-upiih/construir-visor.mjs');

// Colocación: ocho centros de OSM, error interno y esquinas del plano.
const croquis = ajustarCroquis(control), foto = rectificarFoto(control);
assert.equal(croquis.residuos.length, 8, 'Ocho puntos de control');
assert(croquis.rms < 3 && Math.max(...croquis.residuos.map(r => r.error)) < 4, `Croquis a metros: ${croquis.rms.toFixed(2)} m`);
assert(foto.rmsPx * croquis.escala < 4, 'Foto aérea a croquis');
const pr = proyeccion(maqueta.unidad.origen), {xMin, xMax, zMin, zMax, pxPorMetro} = maqueta.unidad.plano;
for (const [esquina, m] of [['superiorIzquierda', [xMin, zMin]], ['superiorDerecha', [xMax, zMin]], ['inferiorIzquierda', [xMin, zMax]]]) { const p = pr.aModelo(geo[esquina]); cerca(p[0], m[0], 0.01, esquina); cerca(p[1], m[1], 0.01, esquina); }
for (const r of croquis.residuos) {
  const e = maqueta.edificios.find(q => q.id === r.id), osm = pr.aModelo(control.osm.puntos.find(p => p.id === r.id).grados);
  assert(e.poligonos.some(p => puntoEnAnillo(osm, p.exterior)), `Edificio ${r.id}: el centro de OSM cae fuera de su huella`);
}

// Procedencia: todo elemento dice su fuente, su evidencia y su certeza.
const elementos = [...maqueta.edificios, ...maqueta.superficies, ...maqueta.lineas, ...maqueta.isletas], ids = elementos.map(e => e.id);
assert.equal(new Set(ids).size, ids.length, 'IDs únicos');
for (const e of elementos) {
  assert(maqueta.certezas[e.certeza], `${e.id}: certeza`);
  assert(e.fuentes?.length && e.fuentes.every(f => maqueta.fuentes[f]), `${e.id}: fuentes`);
  assert(e.evidencia?.length > 10 && e.nombre, `${e.id}: evidencia y nombre`);
}
for (const f of Object.values(maqueta.fuentes)) assert(/^https:\/\//.test(f.url) && f.titulo && f.uso, 'Ficha de la fuente');
assert(!Object.values(maqueta.fuentes).some(f => /google/i.test(f.url + f.titulo)), 'Google Maps no es fuente del modelo');
assert(!/[ÃÂ]/.test(JSON.stringify(maqueta)), 'Texto UTF-8');

// Geometría dentro del encuadre, y cada construcción en su sitio.
const dentro = ([x, z]) => x >= xMin && x <= xMax && z >= zMin && z <= zMax;
const {huellas} = await json('contraste-osm.json');
const contorno = id => huellas.find(h => h.id === id).grados.map(g => pr.aModelo(g));
const predio = contorno('campus');
cerca(areaAnillo(predio) / 1e4, 60.91, .02, 'Superficie aproximada del contorno OSM en ha');
for (const objeto of [...control.osm.puntos, ...control.osm.sinCroquis]) {
  const huella = huellas.find(h => h.id === objeto.id);
  assert.equal(huella.way, objeto.way);
  if (objeto.id !== 'campus') assert(puntoEnAnillo(pr.aModelo(objeto.grados), contorno(objeto.id)), objeto.id + ' fuera de la huella de OSM');
}
const cafeteria = maqueta.fuera.find(o => o.id === 'cafeteria-upiih');
assert(cafeteria.huella.length >= 3 && cafeteria.huella.every(p => !dentro(p)), 'La cafetería UPIIH está fuera del encuadre');
const losa = maqueta.superficies.find(s => s.id === 'losa-deportiva');
for (const cancha of maqueta.superficies.filter(s => s.tipo === 'cancha')) {
  assert(cancha.poligono.every(p => puntoEnAnillo(p, losa.poligono)), 'Cancha fuera de la losa');
}
for (const e of maqueta.edificios) {
  assert(Number.isInteger(e.pisos) && e.pisos >= 1 && e.alto > 2, `${e.id}: niveles y altura`);
  assert(e.poligonos.every(p => p.exterior.length >= 3 && p.exterior.every(dentro)), `${e.id}: huella dentro del plano`);
  for (const {exterior} of e.poligonos) {
    assert(exterior.every(p => puntoEnAnillo(p, predio)), e.id + ' fuera del contorno de OSM');
    assert(!maqueta.luminarias.some(l => puntoEnAnillo(l.p, exterior)), e.id + ' contiene una luminaria');
    for (const otro of maqueta.edificios) if (otro !== e) {
      assert(!otro.poligonos.some(q => q.exterior.some(p => puntoEnAnillo(p, exterior))), e.id + ' se solapa con ' + otro.id);
    }
  }
}
for (const s of maqueta.superficies) assert(s.poligono.length >= 3 && s.poligono.every(dentro), `${s.id}: superficie dentro del plano`);
const enEdificio = p => maqueta.edificios.some(e => e.tipo !== 'arcotecho' && e.tipo !== 'velaria' && e.poligonos.some(q => puntoEnAnillo(p, q.exterior)));
for (const [grupo, lista] of [['matorral', maqueta.matorral], ['autos', maqueta.autos], ['personas', maqueta.personas]]) for (const p of lista) assert(!enEdificio(p), `${grupo}: ${p} queda dentro de un edificio`);

// Cincuenta zonas que cubren el ámbito sin huecos ni traslapes, cada una con su trabajo.
const [[ax0, az0], , [ax1, az1]] = maqueta.ambito, area = ([a, b, c, d]) => (c - a) * (d - b);
assert.equal(maqueta.zonas.length, 50, 'Cincuenta zonas');
cerca(maqueta.zonas.reduce((s, z) => s + area(z.limites), 0), area([ax0, az0, ax1, az1]), 0.01, 'Las zonas cubren el ámbito');
maqueta.zonas.forEach((z, i) => {
  assert.equal(z.id, 'Z' + String(i + 1).padStart(2, '0'));
  assert(z.limites[0] >= ax0 && z.limites[1] >= az0 && z.limites[2] <= ax1 && z.limites[3] <= az1, `${z.id}: dentro del ámbito`);
  for (const o of maqueta.zonas.slice(i + 1)) assert(z.limites[0] >= o.limites[2] || o.limites[0] >= z.limites[2] || z.limites[1] >= o.limites[3] || o.limites[1] >= z.limites[3], `${z.id} y ${o.id} se traslapan`);
  assert(z.nombre && z.trabajo.length > 40, `${z.id}: nombre y trabajo`);
  assert(z.elementos.every(id => ids.includes(id)), `${z.id}: elementos conocidos`);
  assert(z.elementos.length + z.cuenta.matorral > 0, `${z.id}: zona vacía`);
});
assert.equal(new Set(maqueta.zonas.map(z => z.nombre)).size, 50, 'Nombres de zona distintos');
// Las zonas de puro monte pueden compartir descripción; donde hay algo documentado, el trabajo se describe aparte.
const conObra = maqueta.zonas.filter(z => z.elementos.length);
assert.equal(new Set(conObra.map(z => z.trabajo)).size, conObra.length, 'Trabajo descrito zona por zona');
for (const e of maqueta.edificios) assert(maqueta.zonas.some(z => z.elementos.includes(e.id)), `${e.id}: sin zona`);

// GLB con y sin marca: mismos edificios, límites válidos y contorno en lo aproximado.
async function glb(nombre) {
  const b = await leer(nombre), largo = b.readUInt32LE(12);
  assert(b.toString('latin1', 0, 4) === 'glTF' && b.readUInt32LE(4) === 2 && b.readUInt32LE(8) === b.length, `${nombre}: cabecera`);
  const g = JSON.parse(b.toString('utf8', 20, 20 + largo)), nombres = new Set(g.nodes.map(n => n.name));
  assert(g.buffers.length === 1 && !g.buffers[0].uri && (g.images ?? []).every(i => i.bufferView !== undefined), `${nombre}: todo incrustado`);
  for (const e of maqueta.edificios) assert(nombres.has('Edificio_' + e.id), `${nombre}: falta Edificio_${e.id}`);
  assert(nombres.has('Contorno_de_lo_aproximado'), `${nombre}: falta el aviso de lo aproximado`);
  const min = [Infinity, Infinity, Infinity], max = min.map(v => -v);
  for (const m of g.meshes) for (const p of m.primitives) { const a = g.accessors[p.attributes.POSITION]; a.min.forEach((v, k) => { min[k] = Math.min(min[k], v); }); a.max.forEach((v, k) => { max[k] = Math.max(max[k], v); }); }
  return {nombres, min, max, triangulos: g.meshes.flatMap(m => m.primitives).reduce((s, p) => s + (g.accessors[p.indices ?? p.attributes.POSITION].count) / 3, 0), megas: b.length / 1e6};
}
const [con, sin] = await Promise.all([glb('UPIIH_IPN.glb'), glb('UPIIH_IPN_sin_marca.glb')]);
const marcas = g => [...g.nombres].filter(n => n === 'Marca_copyright_modelo' || n.startsWith('Copyright_integrado_')).length;
assert(marcas(con) > 1 && marcas(sin) === 0, 'La marca sólo está en el GLB con marca');
assert.equal(con.nombres.size - marcas(con), sin.nombres.size, 'Los dos GLB tienen los mismos elementos');
assert(con.megas < 8, 'Peso del GLB');

// Planos: tamaño de la georreferencia y margen transparente, como en los demás planteles.
async function png(nombre) {
  const b = await leer(nombre); let i = 8, ancho, alto; const datos = [];
  assert.equal(b.toString('latin1', 1, 4), 'PNG', `${nombre}: firma`);
  while (i < b.length) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), c = b.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { ancho = c.readUInt32BE(0); alto = c.readUInt32BE(4); assert(c[8] === 8 && c[9] === 6 && c[12] === 0, `${nombre}: RGBA de 8 bits`); } if (t === 'IDAT') datos.push(c); i += 12 + n; }
  // El primer píxel no depende del filtro de su fila, así que su alfa se lee directo.
  const crudo = inflateSync(Buffer.concat(datos)); assert.equal(crudo.length, (ancho * 4 + 1) * alto, `${nombre}: datos completos`);
  assert.equal(crudo[4], 0, `${nombre}: esquina transparente`);
  return [ancho, alto];
}
for (const n of ['plano_2d.png', 'plano_2d_sin_marca.png']) assert.deepEqual(await png(n), [geo.ancho, geo.alto], `${n}: tamaño`);
assert.deepEqual([geo.ancho, geo.alto], [(xMax - xMin) * pxPorMetro, (zMax - zMin) * pxPorMetro], 'Escala del plano');

// Visor autónomo: se abre como archivo y conserva el aviso.
const importes = Object.values(JSON.parse(visor.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports);
assert(importes.every(u => u.startsWith('data:text/javascript;base64,')) && !/<script[^>]+src=/.test(visor), 'Visor autónomo: todo incrustado');
assert(visor.includes('<div id="watermark">copyright @gabrielhuav</div>'), 'Visor: aviso de copyright');

const cuenta = c => elementos.filter(e => e.certeza === c).length;
console.log(`upiih: ${maqueta.edificios.length} construcciones, ${maqueta.zonas.length} zonas, croquis ±${croquis.rms.toFixed(1)} m; elementos A ${cuenta('A')}, B ${cuenta('B')}, C ${cuenta('C')}; ${Math.round(con.triangulos)} triángulos, ${con.megas.toFixed(1)} MB. Correcto.`);
