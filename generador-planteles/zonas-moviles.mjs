// Índice local de Android. Coordenadas [x, z] en metros del GLB de cada sede.
// node generador-planteles/zonas-moviles.mjs [--comprobar]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {SECTORES} from '../campus-escom/sectores-escom.js';
import {ZONAS_ESCOM} from '../campus-escom/zonas-escom.js';
import {area, puntoEnAnillo} from './geometria.mjs';
import {TOTAL} from './zonas.mjs';
import {zonasVisor} from './zonas-visor.mjs';

const salida = new URL('zonas-moviles.json', import.meta.url);
const leer = async ruta => JSON.parse(await fs.readFile(new URL(ruta, import.meta.url), 'utf8'));
const redondear = punto => punto.map(n => +n.toFixed(4));

async function zonasDe(slug) {
  if (slug === 'escom') return ZONAS_ESCOM.map(z => ({
    ...z, centro: SECTORES[z.id].rotulo, poligonos: SECTORES[z.id].poligonos,
  }));
  const carpeta = '../campus-' + slug + '/';
  if (slug === 'upiip' || slug === 'upiit') {
    const {zonas} = await leer(carpeta + 'zonas.json');
    return zonas.map(z => ({...z, poligonos: [z.contorno]}));
  }
  const maqueta = await leer(carpeta + 'maqueta.json');
  if (slug === 'upiih') return maqueta.zonas.map(f => {
    const [a, b, c, d] = f.limites;
    return {...f, centro: [(a + c) / 2, (b + d) / 2], poligonos: [[[a, b], [c, b], [c, d], [a, d]]]};
  });
  return (await zonasVisor(maqueta)).zonas;
}

const slugs = ['escom', 'upiih', 'upiip', 'upiit', ...Object.keys(await leer('planteles.json'))].sort();
assert.equal(new Set(slugs).size, 33);
const registros = [];
for (const slug of slugs) {
  const fichas = await zonasDe(slug);
  assert.equal(fichas.length, TOTAL, slug);
  assert.equal(new Set(fichas.map(f => f.id)).size, TOTAL, slug);
  const zonas = fichas.map(f => {
    const id = f.id, nombre = f.titulo ?? f.nombre;
    assert(id && nombre && nombre.trim(), slug + ' · zona sin nombre');
    const centro = redondear(f.centro), poligonos = f.poligonos.map(p => p.map(redondear));
    assert(poligonos.some(p => puntoEnAnillo(centro, p)), slug + ' · ' + id + ' centro fuera de zona');
    for (const p of poligonos) {
      assert(p.length >= 3 && area(p) > 0 && p.every(q => q.length === 2 && q.every(Number.isFinite)), slug + ' · ' + id);
    }
    return JSON.stringify({id, nombre, centro, poligonos});
  });
  registros.push('  ' + JSON.stringify(slug) + ': [\n    ' + zonas.join(',\n    ') + '\n  ]');
}
const texto = '{\n' + registros.join(',\n') + '\n}\n';
if (process.argv.includes('--comprobar')) {
  const anterior = await fs.readFile(salida, 'utf8');
  assert(anterior.replaceAll('\r\n', '\n') === texto, 'Regenera con node generador-planteles/zonas-moviles.mjs');
} else await fs.writeFile(salida, texto);
console.log('zonas-moviles.json · ' + slugs.length + ' mapas, ' + TOTAL * slugs.length + ' zonas en metros del modelo.');
