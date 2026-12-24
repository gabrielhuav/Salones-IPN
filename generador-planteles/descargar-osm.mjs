// Descarga de OpenStreetMap el contorno y los elementos de un plantel y los guarda en campus-<slug>/osm.json.
// Uso: node generador-planteles/descargar-osm.mjs <slug>   (o «todos»)
//      node generador-planteles/descargar-osm.mjs <slug> --archivo <exportación.osm> [--fecha AAAA-MM-DD]   (sin red)
// Los datos se distribuyen bajo ODbL 1.0 · © colaboradores de OpenStreetMap.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {consultarOverpass} from './osm.mjs';
import {leerArchivoOsm} from './osm-archivo.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8'));

const ETIQUETAS = ['name', 'short_name', 'ref', 'building', 'building:levels', 'height', 'roof:levels', 'roof:shape',
  'roof:colour', 'building:colour', 'leisure', 'landuse', 'amenity', 'highway', 'footway', 'area', 'sport', 'surface',
  'natural', 'parking', 'man_made', 'layer', 'covered', 'level', 'access', 'barrier', 'entrance', 'operator', 'university'];

const FILTROS = [
  'way["building"]', 'relation["building"]', 'way["building:part"]', 'way["leisure"]', 'relation["leisure"]',
  'way["landuse"]', 'way["amenity"]', 'relation["amenity"]', 'way["natural"]', 'way["man_made"]',
  'way["highway"~"footway|pedestrian|path|steps|service|living_street|corridor"]', 'way["area:highway"]',
  'node["natural"="tree"]',
];

// Objetos que el croquis incluye aunque OSM los deje fuera del contorno del plantel.
const adicionalesDe = plantel => (plantel.adicionales ?? []).map(a => `${a.split('/')[0]}(${a.split('/')[1]});`).join('');

function consultaDe(plantel) {
  if (plantel.areas) {
    const zonas = plantel.areas.map(a => `way(${a.split('/')[1]});`).join('');
    return `[out:json][timeout:120];(${zonas})->.zonas;.zonas out geom;.zonas map_to_area->.a;(` +
      FILTROS.map(f => `${f}(area.a);`).join('') + adicionalesDe(plantel) + ');out geom;';
  }
  const poly = plantel.poligono.map(([lat, lon]) => `${lat} ${lon}`).join(' ');
  return `[out:json][timeout:120];(` + FILTROS.map(f => `${f}(poly:"${poly}");`).join('') + adicionalesDe(plantel) + ');out geom;';
}

const punto = g => [Number(g.lat.toFixed(7)), Number(g.lon.toFixed(7))];

function compactar(elemento) {
  const etiquetas = Object.fromEntries(Object.entries(elemento.tags || {}).filter(([k]) => ETIQUETAS.includes(k)));
  const base = {osm: `${elemento.type}/${elemento.id}`, etiquetas};
  if (elemento.type === 'node') return {...base, punto: punto(elemento)};
  if (elemento.type === 'way') return {...base, puntos: elemento.geometry.map(punto)};
  // Multipolígono: se conservan los tramos de cada rol; el generador los une en anillos.
  return {...base, miembros: elemento.members.filter(m => m.geometry).map(m => ({rol: m.role || 'outer', puntos: m.geometry.map(punto)}))};
}

async function descargar(slug, {archivo, fecha} = {}) {
  const plantel = planteles[slug];
  if (!plantel) throw new Error(`Plantel desconocido: ${slug}`);
  const consulta = archivo ? null : consultaDe(plantel);
  const datos = archivo ? await leerArchivoOsm(archivo, plantel, FILTROS) : await consultarOverpass(consulta);
  const zonas = new Set(plantel.areas || []);
  const elementos = [];
  const vistos = new Set();
  const contornos = [];
  for (const e of datos.elements) {
    const id = `${e.type}/${e.id}`;
    if (vistos.has(id)) continue;
    vistos.add(id);
    if (zonas.has(id)) contornos.push(compactar(e));
    else elementos.push(compactar(e));
  }
  if (plantel.poligono) contornos.push({osm: null, etiquetas: {name: 'Polígono de trabajo'}, puntos: [...plantel.poligono, plantel.poligono[0]]});
  elementos.sort((a, b) => a.osm.localeCompare(b.osm, 'en', {numeric: true}));
  const salida = {
    plantel: slug,
    fuente: archivo ? 'OpenStreetMap, archivo exportado desde openstreetmap.org' : 'OpenStreetMap vía Overpass API',
    licencia: 'ODbL 1.0 · © colaboradores de OpenStreetMap · https://www.openstreetmap.org/copyright',
    baseOsm: datos.osm3s?.timestamp_osm_base ?? fecha ?? null,
    consulta,
    contornos,
    elementos,
  };
  const destino = path.join(raiz, `campus-${slug}`, 'osm.json');
  await fs.writeFile(destino, JSON.stringify(salida, null, 1) + '\n', 'utf8');
  console.log(`${slug}: ${contornos.length} contorno(s), ${elementos.length} elementos · base OSM ${salida.baseOsm}`);
}

const {values: opciones, positionals: pedidos} = parseArgs({allowPositionals: true, options: {archivo: {type: 'string'}, fecha: {type: 'string'}}});
if (opciones.archivo && (pedidos.length !== 1 || pedidos[0] === 'todos')) throw new Error('Con --archivo indica un solo plantel.');
if (!pedidos.length) throw new Error('Indica uno o más planteles, o «todos».');
const fallidos = [];
for (const slug of pedidos[0] === 'todos' ? Object.keys(planteles) : pedidos) {
  try {
    await descargar(slug, opciones);
  } catch (error) {
    // Un servidor saturado no debe impedir descargar los demás planteles; el extracto anterior se conserva.
    fallidos.push(slug);
    console.error(`${slug}: ${error.message.split('\n')[0]}`);
  }
}
if (fallidos.length) {
  console.error(`Sin actualizar: ${fallidos.join(', ')}`);
  process.exitCode = 1;
}
