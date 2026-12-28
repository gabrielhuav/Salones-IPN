// Prueba la capa de consulta sin regenerar ninguna maqueta ni exportación.
// node generador-planteles/verificar-zonas-visor.mjs [--autonomo]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {area, puntoEnAnillo} from './geometria.mjs';
import {zonasVisor} from './zonas-visor.mjs';
import {TOTAL} from './zonas.mjs';

const leer = ruta => fs.readFile(new URL(ruta, import.meta.url), 'utf8');
const slugs = Object.keys(JSON.parse(await leer('planteles.json')));
let incrustadas;
if (process.argv.includes('--autonomo')) {
  const html = await leer('Visor_planteles_autonomo.html');
  assert.doesNotMatch(html, /<script[^>]+src=/, 'Quedan scripts externos en el autónomo');
  incrustadas = JSON.parse(html.match(/window\.PLANTELES_EMBEBIDOS=(.*?);<\/script>/s)[1]).zonas;
  assert.deepEqual(Object.keys(incrustadas), slugs);
}

for (const slug of slugs) {
  const m = JSON.parse(await leer('../campus-' + slug + '/maqueta.json'));
  const datos = await zonasVisor(m), {zonas, externos} = datos;
  if (incrustadas) assert.deepEqual(incrustadas[slug], JSON.parse(JSON.stringify(datos)), slug + ': reconstruye el visor');
  const ids = new Set(m.edificios.map(e => e.id));
  assert.equal(zonas.length, TOTAL, slug);
  assert.equal(new Set(zonas.map(z => z.id)).size, TOTAL, slug);
  assert.deepEqual(new Set([...zonas.flatMap(z => z.edificios), ...externos]), ids, slug + ': cobertura de IDs');
  assert.deepEqual(externos, ({upiita: ['cae'], 'esime-ticoman': ['edificio-g']})[slug] ?? [], slug + ': revisar las huellas fuera del contorno');
  for (const z of zonas) {
    const nombre = slug + ' · ' + z.id;
    assert(z.poligonos.some(p => puntoEnAnillo(z.centro, p)), nombre + ': etiqueta fuera');
    assert(m.predio.some(p => puntoEnAnillo(z.centro, p)), nombre + ': centro fuera del predio');
    assert.equal(zonas.filter(f => f.poligonos.some(p => puntoEnAnillo(z.centro, p))).length, 1, nombre + ': zonas superpuestas');
    for (const p of z.poligonos) {
      assert(p.length >= 3 && area(p) > 0 && p.flat().every(Number.isFinite), nombre + ': polígono inválido');
      const xs = p.map(q => q[0]), zs = p.map(q => q[1]);
      const interior = (v, i) => Math.min(...v) + (Math.max(...v) - Math.min(...v)) * i / 9;
      for (let i = 1; i < 9; i++) for (let j = 1; j < 9; j++) {
        const q = [interior(xs, i), interior(zs, j)];
        if (puntoEnAnillo(q, p)) assert(m.predio.some(a => puntoEnAnillo(q, a)), nombre + ': zona fuera del predio');
      }
    }
  }
}
console.log(slugs.length + ' mapas, ' + slugs.length * TOTAL + ' zonas, etiquetas e identificadores verificados.');
