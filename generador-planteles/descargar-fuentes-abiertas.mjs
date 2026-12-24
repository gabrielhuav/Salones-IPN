// Descarga a una carpeta de trabajo (fuera del repositorio) dos fuentes abiertas que no dependen de Overpass ni de Esri:
//   Overture Maps      edificios, suelo e infraestructura. Trae los objetos de OpenStreetMap con su identificador y, donde OSM no
//                      traza nada, huellas de Google Open Buildings y Microsoft ML Buildings (ODbL 1.0).
//   Meta y WRI         altura de dosel de 1 m, High Resolution Canopy Height Maps (CC BY 4.0).
// Uso: node generador-planteles/descargar-fuentes-abiertas.mjs <carpeta> <oeste,sur,este,norte> [versión de Overture]
// Necesita dos paquetes de npm que el repositorio no instala: hyparquet (lee Parquet) y geotiff (lee la altura de dosel).
// aplicar-fuentes-abiertas.mjs pasa el resultado a cada plantel.
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import {parquetMetadataAsync, parquetReadObjects} from 'hyparquet';
import {fromUrl} from 'geotiff';

const [carpeta, recuadro, version = '2026-12-16.0'] = process.argv.slice(2);
if (!recuadro) throw new Error('Uso: descargar-fuentes-abiertas.mjs <carpeta> <oeste,sur,este,norte> [versión]');
const [oeste, sur, este, norte] = recuadro.split(',').map(Number);
const OVERTURE = 'https://overturemaps-us-west-2.s3.amazonaws.com/';
const DOSEL = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/';
const pedir = async (url, headers = {}) => { for (let i = 0; ; i++) { try { const r = await fetch(url, {headers}); if (!r.ok) throw new Error(`${r.status} ${url}`); return r; } catch (e) { if (i > 3) throw e; await new Promise(s => setTimeout(s, 500 * 2 ** i)); } } };
await fs.mkdir(carpeta, {recursive: true});

// ---------- Overture: sólo se leen los grupos de filas cuyo recuadro toca la zona ----------
const compressors = {ZSTD: d => new Uint8Array(zlib.zstdDecompressSync(d))};
for (const [tema, tipo] of [['buildings', 'building'], ['base', 'land'], ['base', 'land_use'], ['base', 'infrastructure']]) {
  const archivos = []; let sigue = '';
  do {
    const x = await (await pedir(`${OVERTURE}?list-type=2&prefix=${encodeURIComponent(`release/${version}/theme=${tema}/type=${tipo}/`)}${sigue ? '&continuation-token=' + encodeURIComponent(sigue) : ''}`)).text();
    for (const m of x.matchAll(/<Key>([^<]+\.parquet)<\/Key>.*?<Size>(\d+)<\/Size>/g)) archivos.push([m[1], Number(m[2])]);
    sigue = x.match(/<NextContinuationToken>([^<]+)/)?.[1];
  } while (sigue);
  const filas = []; let i = 0;
  const leer = async ([clave, largo]) => {
    const file = {byteLength: largo, slice: async (a, b = largo) => (await pedir(OVERTURE + clave, {Range: `bytes=${a}-${b - 1}`})).arrayBuffer()};
    const metadata = await parquetMetadataAsync(file, {initialFetchSize: 600000}); let desde = 0;
    for (const g of metadata.row_groups) {
      const n = Number(g.num_rows), [x0, x1, y0, y1] = ['xmin', 'xmax', 'ymin', 'ymax'].map(c => g.columns.find(q => q.meta_data.path_in_schema.join('.') === 'bbox.' + c)?.meta_data.statistics);
      if (!x0 || (x0.min_value <= este && x1.max_value >= oeste && y0.min_value <= norte && y1.max_value >= sur)) {
        for (const f of await parquetReadObjects({file, metadata, rowStart: desde, rowEnd: desde + n, compressors})) if (f.bbox.xmin <= este && f.bbox.xmax >= oeste && f.bbox.ymin <= norte && f.bbox.ymax >= sur) filas.push(f);
      }
      desde += n;
    }
  };
  await Promise.all(Array.from({length: 14}, async () => { while (i < archivos.length) await leer(archivos[i++]); }));
  await fs.writeFile(path.join(carpeta, `ov_${tipo}.json`), JSON.stringify(filas, (k, v) => typeof v === 'bigint' ? Number(v) : v instanceof Uint8Array ? Buffer.from(v).toString('hex') : v));
  console.log(`${tipo}: ${filas.length} objetos`);
}

// ---------- Altura de dosel: teselas de nivel 9 en Web Mercator; se guarda el recorte de la zona ----------
const R = 20037508.342789244, mx = lon => lon * R / 180, my = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * R / Math.PI;
const celda = 2 * R / 512 / 65536;
const clave = (cx, cy) => Array.from({length: 9}, (_, k) => (cx >> (8 - k) & 1) + 2 * (cy >> (8 - k) & 1)).join('');
const col = x => Math.floor((x + R) / celda), fila = y => Math.floor((R - y) / celda);
const [c0, c1, f0, f1] = [col(mx(oeste)), col(mx(este)) + 1, fila(my(norte)), fila(my(sur)) + 1], ancho = c1 - c0, alto = f1 - f0, alturas = new Float32Array(ancho * alto);
for (let cy = Math.floor(f0 / 65536); cy <= Math.floor((f1 - 1) / 65536); cy++) for (let cx = Math.floor(c0 / 65536); cx <= Math.floor((c1 - 1) / 65536); cx++) {
  const img = await (await fromUrl(`${DOSEL}${clave(cx, cy)}.tif`)).getImage(), X = cx * 65536, Y = cy * 65536;
  const v = [Math.max(0, c0 - X), Math.max(0, f0 - Y), Math.min(65536, c1 - X), Math.min(65536, f1 - Y)], [banda] = await img.readRasters({window: v, samples: [0]}), w = v[2] - v[0];
  for (let j = 0; j < v[3] - v[1]; j++) for (let i = 0; i < w; i++) alturas[(j + v[1] + Y - f0) * ancho + i + v[0] + X - c0] = banda[j * w + i];
}
await fs.writeFile(path.join(carpeta, 'dosel.bin'), Buffer.from(alturas.buffer));
await fs.writeFile(path.join(carpeta, 'dosel.json'), JSON.stringify({ancho, alto, x0: c0 * celda - R, y0: R - f0 * celda, celda}));
await fs.writeFile(path.join(carpeta, 'fuentes.json'), JSON.stringify({overture: version, recuadro: [oeste, sur, este, norte]}));
console.log(`dosel: ${ancho} × ${alto}`);
