// Arma campus-<slug>/osm.json sin Overpass, con los respaldos de OpenStreetMap que ya guarda Politécnico Open World.
// Uso: node generador-planteles/extraer-osm-respaldo.mjs <slug> <outer_buildings_pack.json> <celda.json> [<celda.json> …]
//   outer_buildings_pack.json  PolitecnicoOpenWorld/app/src/main/assets/CONFIG/ (rama main): sólo construcciones.
//   celda.json                 v1/celdas/<a>_<b>.json de la rama datos-calles: sólo caminos.
// El respaldo no trae jardines, canchas, estacionamientos ni árboles, y las construcciones terminan cerca de -99.135:
// cuando Overpass esté disponible, descargar-osm.mjs da un extracto más completo.
// Datos ODbL 1.0 · © colaboradores de OpenStreetMap.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {puntoEnAnillo} from './geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const [slug, paquete, ...celdas] = process.argv.slice(2);
if (!slug || !paquete || !celdas.length) throw new Error('Uso: extraer-osm-respaldo.mjs <slug> <paquete> <celda> [<celda> …]');
const leer = async ruta => JSON.parse(await fs.readFile(ruta, 'utf8'));
const plantel = (await leer(path.join(aqui, 'planteles.json')))[slug];
if (!plantel?.poligono) throw new Error(`${slug}: el respaldo sólo sirve para planteles con polígono de trabajo`);

const CAMINOS = /^(footway|pedestrian|path|steps|service|living_street|corridor)$/;
const redondear = ([lat, lon]) => [Number(lat.toFixed(7)), Number(lon.toFixed(7))];
const dentro = p => puntoEnAnillo(p, plantel.poligono);
const elementos = [], vistos = new Set();
const agregar = (id, etiquetas, puntos) => { if (!vistos.has(id)) { vistos.add(id); elementos.push({osm: `way/${id}`, etiquetas, puntos: puntos.map(redondear)}); } };

for (const w of (await leer(paquete)).ways) if (w.pts.some(dentro)) agregar(w.id, w.tags, w.pts);
let baseCaminos = null;
for (const ruta of celdas) {
  const datos = await leer(ruta), nodos = new Map();
  baseCaminos ??= datos.osm3s?.timestamp_osm_base ?? null;
  for (const e of datos.elements) if (e.type === 'node') nodos.set(e.id, [e.lat, e.lon]);
  for (const e of datos.elements) {
    if (e.type !== 'way' || !CAMINOS.test(e.tags?.highway ?? '')) continue;
    const puntos = e.nodes.map(n => nodos.get(n)).filter(Boolean);
    if (puntos.length > 1 && puntos.some(dentro)) agregar(e.id, {highway: e.tags.highway}, puntos);
  }
}
elementos.sort((a, b) => a.osm.localeCompare(b.osm, 'en', {numeric: true}));

// Planta de conjunto oficial (campus-<slug>/plano-conjunto.json): construcciones, andadores, superficies y árboles que OSM no traza.
let fuente = 'OpenStreetMap, por los respaldos de Politécnico Open World (construcciones al 2026-12-05; caminos al 2026-12-04)';
if (plantel.planoConjunto) {
  const plano = await leer(path.join(raiz, `campus-${slug}`, plantel.planoConjunto));
  const {ancla, metrosPorPixel: k, giroGrados} = plano.ajuste;
  const c = Math.cos(giroGrados * Math.PI / 180), s = Math.sin(giroGrados * Math.PI / 180);
  const porGrado = Math.PI * 6378137 / 180, cosLat = Math.cos(ancla.latLon[0] * Math.PI / 180);
  const aGrados = ([px, py]) => {
    const u = (px - ancla.pixel[0]) * k, v = (py - ancla.pixel[1]) * k; // u a la derecha del plano, v hacia abajo
    const este = u * c - v * s, sur = u * s + v * c;
    return redondear([ancla.latLon[0] - sur / porGrado, ancla.latLon[1] + este / (porGrado * cosLat)]);
  };
  for (const e of plano.elementos) elementos.push({osm: `plano/${e.id}`, etiquetas: e.etiquetas,
    ...(e.punto ? {punto: aGrados(e.punto)} : {puntos: (e.cerrado === false ? e.puntos : [...e.puntos, e.puntos[0]]).map(aGrados)})});
  fuente += ` y ${plano.fuente}`;
}

await fs.writeFile(path.join(raiz, `campus-${slug}`, 'osm.json'), JSON.stringify({
  plantel: slug,
  fuente,
  licencia: 'ODbL 1.0 · © colaboradores de OpenStreetMap · https://www.openstreetmap.org/copyright',
  baseOsm: '2026-12-05T00:52:59Z',
  consulta: 'Respaldos de gabrielhuav/PolitecnicoOpenWorld: main:PolitecnicoOpenWorld/app/src/main/assets/CONFIG/outer_buildings_pack.json (commit 60660008) y datos-calles:v1/celdas (generado 2026-12-04T07:16:07Z).',
  contornos: [{osm: null, etiquetas: {name: 'Polígono de trabajo'}, puntos: [...plantel.poligono, plantel.poligono[0]]}],
  elementos,
}, null, 1) + '\n', 'utf8');
console.log(`${slug}: ${elementos.length} elementos`);
