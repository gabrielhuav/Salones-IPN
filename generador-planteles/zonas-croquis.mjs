// Revisión por 50 zonas de un plantel que todavía sólo tiene croquis (mapa.js con `predios`).
// Escribe campus-<slug>/zonas.json y campus-<slug>/REVISION_50_ZONAS.md.
// Uso: node generador-planteles/zonas-croquis.mjs <slug> [<slug> …] [--comprobar]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {area, puntoEnAnillo} from './geometria.mjs';
import {dividirPredio} from './zonas-predio.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const comprobar = process.argv.includes('--comprobar');
const slugs = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!slugs.length) throw new Error('Indica uno o más planteles.');
const ORDEN = ['edificio', 'referencia', 'andador', 'estacionamiento', 'jardin'];
const pct = v => `${Math.round(v * 100)} %`;

for (const slug of slugs) {
  const carpeta = path.join(raiz, `campus-${slug}`);
  const ctx = {window: {}};
  vm.runInNewContext(await fs.readFile(path.join(carpeta, 'mapa.js'), 'utf8'), ctx);
  const mapa = ctx.window.MAPA_IPN;
  const zonas = dividirPredio(mapa.predios, 50);
  const superficie = mapa.predios.reduce((s, a) => s + area(a), 0);
  assert.equal(zonas.length, 50, `${slug}: debe haber 50 zonas`);
  assert.ok(Math.abs(zonas.reduce((s, z) => s + z.area, 0) - superficie) < superficie * 1e-6, `${slug}: las zonas no suman el predio`);
  const paso = Math.sqrt(superficie / 50) / 40;
  const visitados = new Set();
  const salida = zonas.map(z => {
    const xs = z.anillo.map(p => p[0]), ys = z.anillo.map(p => p[1]);
    const cuenta = new Map();
    let n = 0, cubiertos = 0;
    for (let x = Math.min(...xs) + paso / 2; x < Math.max(...xs); x += paso) for (let y = Math.min(...ys) + paso / 2; y < Math.max(...ys); y += paso) {
      if (!puntoEnAnillo([x, y], z.anillo)) continue;
      n++;
      const dentro = mapa.elementos.filter(e => puntoEnAnillo([x, y], e.poligono));
      if (dentro.length) cubiertos++;
      for (const e of dentro) cuenta.set(e, (cuenta.get(e) ?? 0) + 1);
    }
    // Un elemento menor que la malla (un acceso, una caseta) cuenta si su centro cae en la zona.
    for (const e of mapa.elementos) if (!cuenta.has(e) && puntoEnAnillo(e.etiqueta, z.anillo)) cuenta.set(e, 0);
    const elementos = [...cuenta].filter(([e, c]) => c / n >= 0.01 || puntoEnAnillo(e.etiqueta, z.anillo))
      .sort(([a, ca], [b, cb]) => ORDEN.indexOf(a.tipo) - ORDEN.indexOf(b.tipo) || cb - ca).map(([e, c]) => ({id: e.id, parte: Number((c / n).toFixed(2))}));
    for (const e of elementos) visitados.add(e.id);
    const de = elementos.map(({id}) => mapa.elementos.find(e => e.id === id));
    const pendientes = [
      ...de.filter(e => e.identificado === false).map(e => `uso de «${e.nombre}»`),
      ...de.filter(e => e.tipo === 'edificio' && e.niveles === null).map(e => `niveles de «${e.corto || e.nombre}»`),
    ];
    const edificado = de.filter(e => e.tipo === 'edificio').reduce((s, e) => s + cuenta.get(e) / n, 0);
    return {id: z.id, predio: z.predio + 1, poligono: z.anillo.map(p => p.map(v => Number(v.toFixed(1)))), edificado: Number(Math.min(1, edificado).toFixed(2)), sinDibujar: Number((1 - cubiertos / n).toFixed(2)), elementos, pendientes};
  });
  const fuera = mapa.elementos.filter(e => !visitados.has(e.id)).map(e => e.id);
  const json = JSON.stringify({plantel: slug, unidades: mapa.metrosPorUnidad ? `croquis; ${mapa.metrosPorUnidad} m por unidad` : 'croquis, sin escala métrica', superficiePorZona: Number((superficie / 50).toFixed(1)), fueraDelPredio: fuera, zonas: salida}, null, 1) + '\n';
  const nombre = id => { const e = mapa.elementos.find(x => x.id === id); return e.nombre; };
  const nota = await fs.readFile(path.join(carpeta, 'zonas-notas.json'), 'utf8').then(JSON.parse, () => ({}));
  const conPendiente = salida.filter(z => z.pendientes.length).length;
  const md = `# ${mapa.nombre} · Revisión por 50 zonas

El predio se dividió en 50 zonas de igual superficie, todas dentro del lindero dibujado. Cada una se contrastó con el [plano oficial](${mapa.fuente}) y con el directorio de la escuela. Falta contrastarlas con OpenStreetMap e imagen aérea.

- **Zonas con pendientes:** ${conPendiente} de 50.
- **Tamaño de cada zona:** ${mapa.metrosPorUnidad ? `unos ${Math.round(superficie / 50 * mapa.metrosPorUnidad ** 2)} m²` : 'un cincuentavo del predio; el plano no trae escala'}.
- **Vecinos y elementos fuera del predio:** ${fuera.length ? fuera.map(nombre).join('; ') : 'ninguno'}.
- **Polígonos y proporciones:** [zonas.json](zonas.json).
${(nota.hallazgos ?? []).map(h => `- **${h.titulo}:** ${h.texto}\n`).join('')}
| Zona | Edificado | Sin dibujar | Qué hay | Pendiente |
| --- | ---: | ---: | --- | --- |
${salida.map(z => `| ${z.id} | ${pct(z.edificado)} | ${pct(z.sinDibujar)} | ${z.elementos.length ? [...new Set(z.elementos.map(e => nombre(e.id)))].join('; ') : 'Suelo sin detalle en el plano'} | ${[...z.pendientes, ...(nota.zonas?.[z.id] ? [nota.zonas[z.id]] : [])].join('; ') || '—'} |`).join('\n')}

«Edificado» es la parte de la zona cubierta por edificios. «Sin dibujar» es suelo que el plano oficial deja en blanco. Se regenera con \`node generador-planteles/zonas-croquis.mjs ${slug}\`.
`;
  for (const [archivo, texto] of [['zonas.json', json], ['REVISION_50_ZONAS.md', md]]) {
    const destino = path.join(carpeta, archivo);
    if (comprobar) assert.equal((await fs.readFile(destino, 'utf8')).replace(/\r\n/g, '\n'), texto, `${slug}: ${archivo} no corresponde a mapa.js; vuelve a generarlo`);
    else await fs.writeFile(destino, texto, 'utf8');
  }
  console.log(`${slug}: 50 zonas, ${conPendiente} con pendientes, ${mapa.elementos.length} elementos (${fuera.length} fuera del predio)`);
}
