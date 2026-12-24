// Completa campus-<slug>/osm.json con lo que trae Overture Maps y escribe campus-<slug>/referencia-aerea.json con el arbolado
// medido por Meta y WRI. Sólo añade: ningún elemento que ya esté en osm.json se borra ni cambia de geometría.
// Uso: node generador-planteles/aplicar-fuentes-abiertas.mjs <carpeta de descargar-fuentes-abiertas.mjs> <slug> [<slug> …]
//   way/… y relation/…    objetos de OpenStreetMap leídos en Overture: conservan su identificador.
//   overture/xxxxxxxx     huellas detectadas por computadora (Google Open Buildings o Microsoft ML Buildings) donde OSM no traza
//                         nada. Entran si miden 40 m² o más, o si correspondencia.json las cita. No se usan en planteles con planta oficial.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, puntoEnAnillo, area, centroide, abrir} from './geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '..');
const leer = async ruta => JSON.parse(await fs.readFile(ruta, 'utf8'));
const [carpeta, ...slugs] = process.argv.slice(2);
if (!slugs.length) throw new Error('Uso: aplicar-fuentes-abiertas.mjs <carpeta> <slug> [<slug> …]');
const planteles = await leer(path.join(aqui, 'planteles.json')), {overture} = await leer(path.join(carpeta, 'fuentes.json'));
const [edificios, suelo, usos, infra] = await Promise.all(['building', 'land', 'land_use', 'infrastructure'].map(t => leer(path.join(carpeta, `ov_${t}.json`))));
const dosel = await leer(path.join(carpeta, 'dosel.json')), bin = await fs.readFile(path.join(carpeta, 'dosel.bin'));
const alturas = new Float32Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));

const r7 = v => Number(v.toFixed(7)), aPunto = ([lon, lat]) => [r7(lat), r7(lon)];
const deOsm = f => { for (const s of f.sources) { const m = s.dataset === 'OpenStreetMap' && /^([nwr])(\d+)@/.exec(s.record_id ?? ''); if (m) return {n: 'node', w: 'way', r: 'relation'}[m[1]] + '/' + m[2]; } return null; };
/** Etiquetas de OSM equivalentes a la clase de Overture; null si la maqueta no la usa. */
const etiquetas = f => ({tree: {natural: 'tree'}, tree_row: {natural: 'tree_row'}, grass: {landuse: 'grass'}, garden: {leisure: 'garden'}, forest: {landuse: 'forest'}, pitch: {leisure: 'pitch'},
  plaza: {highway: 'pedestrian', area: 'yes'}, pedestrian: {highway: 'pedestrian', area: 'yes'}, parking: {amenity: 'parking'}}[f.class] ?? null);
const geometrias = g => (g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : null);

for (const slug of slugs) {
  const plantel = planteles[slug], dir = path.join(raiz, `campus-${slug}`), osm = await leer(path.join(dir, 'osm.json')), corr = await leer(path.join(dir, 'correspondencia.json')).catch(() => ({}));
  const poli = plantel.poligono, dentro = p => puntoEnAnillo(p, poli), citados = new Set((corr.edificios ?? []).flatMap(e => e.osm)), excluidos = new Set((corr.excluir ?? []).map(e => e.osm));
  const lats = poli.map(p => p[0]), lons = poli.map(p => p[1]), origen = [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2].map(r7), pr = proyeccion(origen), centro = a => pr.aGrados(centroide(a.map(p => pr.aModelo(p)))); // en metros: en grados las huellas pequeñas pierden precisión
  const previos = new Map(osm.elementos.map(e => [e.osm, e])), nuevos = [];
  const poner = (id, tags, f) => {
    const g = f.geometry, partes = geometrias(g);
    if (g.type === 'Point') return nuevos.push({osm: id, etiquetas: tags, punto: aPunto(g.coordinates)});
    if (g.type === 'LineString') return nuevos.push({osm: id, etiquetas: tags, puntos: g.coordinates.map(aPunto)});
    if (partes.length === 1 && partes[0].length === 1) return nuevos.push({osm: id, etiquetas: tags, puntos: partes[0][0].map(aPunto)});
    nuevos.push({osm: id, etiquetas: tags, miembros: partes.flatMap(p => p.map((a, i) => ({rol: i ? 'inner' : 'outer', puntos: a.map(aPunto)})))});
  };
  // 1) Construcciones trazadas en OSM y, después, huellas detectadas que no se encimen con ellas.
  const huellas = osm.elementos.filter(e => e.etiquetas.building && e.puntos).map(e => abrir(e.puntos).map(p => pr.aModelo(p)));
  const deTrazo = [], deteccion = [];
  for (const f of edificios) { const id = deOsm(f); (id ? deTrazo : deteccion).push([id ?? 'overture/' + f.id.slice(0, 8), f]); }
  for (const [id, f] of deTrazo) {
    const anillos = geometrias(f.geometry).map(p => p[0].map(aPunto)), tags = {building: 'yes', ...(f.num_floors ? {'building:levels': String(f.num_floors)} : {}), ...(f.names?.primary ? {name: f.names.primary} : {})};
    if (previos.has(id)) { const e = previos.get(id); for (const [k, v] of Object.entries(tags)) e.etiquetas[k] ??= v; continue; }
    if (excluidos.has(id) || !(citados.has(id) || anillos.some(a => dentro(centro(abrir(a)))))) continue;
    poner(id, tags, f); huellas.push(...anillos.map(a => abrir(a).map(p => pr.aModelo(p))));
  }
  if (!plantel.planoConjunto) for (const [id, f] of deteccion) {
    if (excluidos.has(id) || previos.has(id)) continue;
    for (const p of geometrias(f.geometry)) {
      const a = abrir(p[0].map(aPunto)), m = a.map(q => pr.aModelo(q)), m2 = Math.abs(area(m));
      if (!citados.has(id) && (m2 < 40 || !dentro(centro(a)))) continue;
      const xs = m.map(q => q[0]), zs = m.map(q => q[1]); let n = 0, tapado = 0;
      for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x++) for (let z = Math.min(...zs) + 0.5; z < Math.max(...zs); z++) if (puntoEnAnillo([x, z], m)) { n++; if (huellas.some(h => puntoEnAnillo([x, z], h))) tapado++; }
      if (!citados.has(id) && tapado > n * 0.15) continue;
      nuevos.push({osm: id, etiquetas: {building: 'yes', source: f.sources[0].dataset}, puntos: p[0].map(aPunto)});
    }
  }
  // 2) Suelo, estacionamientos y árboles de OSM.
  for (const f of [...suelo, ...usos, ...infra]) {
    const id = deOsm(f), tags = etiquetas(f), partes = geometrias(f.geometry);
    if (!id || !tags || previos.has(id) || excluidos.has(id) || nuevos.some(e => e.osm === id)) continue;
    if (tags.amenity && !partes) continue; // un estacionamiento marcado con un punto no tiene forma
    const ok = f.geometry.type === 'Point' ? dentro(aPunto(f.geometry.coordinates)) : f.geometry.type === 'LineString' ? f.geometry.coordinates.some(p => dentro(aPunto(p))) : partes.some(p => dentro(centro(abrir(p[0].map(aPunto)))));
    if (ok) poner(id, {...tags, ...(f.names?.primary ? {name: f.names.primary} : {})}, f);
  }
  osm.elementos.push(...nuevos);
  osm.elementos.sort((a, b) => a.osm.localeCompare(b.osm, 'en', {numeric: true}));
  if (!osm.fuente.includes('Overture')) osm.fuente = `${osm.fuente}; completado con Overture Maps ${overture} (OpenStreetMap${plantel.planoConjunto ? '' : ', Google Open Buildings y Microsoft ML Buildings'})`;
  await fs.writeFile(path.join(dir, 'osm.json'), JSON.stringify(osm, null, 1) + '\n', 'utf8');

  // 3) Arbolado: máximos de la altura de dosel. Radio según la altura, recortado a la copa que de verdad aparece alrededor.
  const R = 20037508.342789244, {ancho, alto, x0, y0, celda} = dosel, metro = celda * Math.cos(origen[0] * Math.PI / 180);
  const aRaster = ([lat, lon]) => [(lon * R / 180 - x0) / celda, (y0 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * R / Math.PI) / celda];
  const lugar = (i, j) => { const lon = (x0 + (i + 0.5) * celda) * 180 / R, lat = (2 * Math.atan(Math.exp((y0 - (j + 0.5) * celda) * Math.PI / R)) - Math.PI / 2) * 180 / Math.PI; return [lat, lon]; };
  const H = (i, j) => (i < 0 || j < 0 || i >= ancho || j >= alto ? 0 : alturas[j * ancho + i]);
  const [i0, j0] = aRaster([Math.max(...lats), Math.min(...lons)]).map(Math.floor), [i1, j1] = aRaster([Math.min(...lats), Math.max(...lons)]).map(Math.ceil), cand = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const h = H(i, j); if (h < 3) continue;
    const p = lugar(i, j); if (!dentro(p)) continue;
    let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) s += H(i + a, j + b) * (a || b ? 1 : 2);
    let r = Math.min(5.5, 1.7 + h * 0.27), n = 0, t = 0; const k = Math.ceil(r / metro);
    for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.hypot(a, b) * metro <= r) { t++; if (H(i + a, j + b) > 2) n++; }
    cand.push([...pr.aModelo(p), Math.max(1.5, r * Math.sqrt(n / t)), h, s / 10]);
  }
  cand.sort((a, b) => b[4] - a[4] || a[0] - b[0]);
  const copas = [], r1 = v => Math.round(v * 10) / 10;
  for (const [x, z, r, h] of cand) {
    if (huellas.some(a => puntoEnAnillo([x, z], a))) continue;
    if (copas.every(q => Math.hypot(q[0] - x, q[1] - z) > (q[2] + r) * 0.85)) copas.push([x, z, r, h]);
  }
  await fs.writeFile(path.join(dir, 'referencia-aerea.json'), JSON.stringify({
    fuente: 'Altura de dosel de 1 m de Meta y World Resources Institute (High Resolution Canopy Height Maps, imagen del 10 de abril de 2020, CC BY 4.0)',
    resumen: `Las ${copas.length} copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0), con imagen del 10 de abril de 2020. Marcan masas arboladas reales; cada tronco es una estimación. No se muestreó Esri World Imagery: los tonos de azotea son aproximados.`,
    fuenteCopas: 'altura de dosel de Meta/WRI, 1 m',
    notaEntorno: 'Derivado de OpenStreetMap, de los planos oficiales del IPN y de la altura de dosel de Meta/WRI, sin visita: las líneas de juego, los cajones y las superficies añadidas a mano son aproximaciones.',
    azoteas: Object.fromEntries([...(corr.edificios ?? []).filter(e => e.azotea).map(e => [e.id, e.azotea]), ...nuevos.filter(e => e.osm.startsWith('overture/') && !citados.has(e.osm)).map(e => [`osm-${e.osm.replace('/', '-')}`, '#c9c1b2'])]),
    copas: copas.map(c => c.map(r1)), pasto: [], pavimento: [],
  }).replaceAll('],[', '],\n[') + '\n', 'utf8');
  const cuenta = {}; for (const e of nuevos) { const c = e.osm.split('/')[0]; cuenta[c] = (cuenta[c] ?? 0) + 1; }
  console.log(`${slug}: ${nuevos.length} elementos nuevos ${JSON.stringify(cuenta)} · ${copas.length} copas`);
}
