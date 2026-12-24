// Lee un archivo .osm exportado desde openstreetmap.org y devuelve lo mismo que consultarOverpass():
// los elementos del plantel con su geometría. Sirve cuando la red no permite consultar Overpass.
// Los datos de OpenStreetMap se distribuyen bajo ODbL 1.0 · © colaboradores de OpenStreetMap.
import fs from 'node:fs/promises';
import {puntoEnAnillo, unirTramos, abrir, recortarPolilinea} from './geometria.mjs';

const ENTIDADES = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'"};
const texto = s => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (todo, e) => e[0] === '#'
  ? String.fromCodePoint(/^#x/i.test(e) ? Number.parseInt(e.slice(2), 16) : Number(e.slice(1)))
  : ENTIDADES[e] ?? todo);
const atributos = s => Object.fromEntries([...s.matchAll(/([\w:]+)=(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1], texto(m[2] ?? m[3])]));

/** Nodos, vías y relaciones del XML de OSM, sin geometría resuelta. */
export function leerXml(xml) {
  const objetos = {node: new Map(), way: new Map(), relation: new Map()};
  let actual = null;
  for (const [, cierre, nombre, resto, vacio] of xml.matchAll(/<(\/?)(\w+)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    if (cierre) { if (nombre === actual?.type) actual = null; continue; }
    const a = atributos(resto);
    if (objetos[nombre]) {
      const objeto = {type: nombre, id: Number(a.id), tags: {}, nd: [], members: []};
      if (nombre === 'node') { objeto.lat = Number(a.lat); objeto.lon = Number(a.lon); }
      if (a.visible !== 'false') objetos[nombre].set(objeto.id, objeto);
      actual = vacio ? null : objeto;
    } else if (actual && nombre === 'tag') actual.tags[a.k] = a.v;
    else if (actual && nombre === 'nd') actual.nd.push(Number(a.ref));
    else if (actual && nombre === 'member') actual.members.push({type: a.type, ref: Number(a.ref), role: a.role ?? ''});
  }
  return objetos;
}

/** Interpreta los filtros de descargar-osm.mjs: tipo["clave"], tipo["clave"="valor"] y tipo["clave"~"a|b"]. */
function filtro(expresion) {
  const m = expresion.match(/^(\w+)\["([^"]+)"(?:(=|~)"([^"]+)")?\]$/);
  if (!m) throw new Error(`Filtro de Overpass no reconocido: ${expresion}`);
  const [, tipo, clave, operador, valor] = m;
  const patron = operador === '~' ? new RegExp(valor) : null;
  return e => e.type === tipo && clave in e.tags && (!operador || (patron ? patron.test(e.tags[clave]) : e.tags[clave] === valor));
}

/**
 * Elementos del plantel en un archivo .osm: los que tienen algún vértice dentro del contorno o lo cruzan.
 */
export async function leerArchivoOsm(ruta, plantel, filtros) {
  const xml = await fs.readFile(ruta, 'utf8');
  const {node, way, relation} = leerXml(xml);
  if (!way.size) throw new Error(`${ruta}: no es una exportación .osm con vías`);
  const incompletas = new Set();
  const geometria = v => {
    const puntos = v.nd.map(id => node.get(id)).filter(Boolean).map(n => ({lat: n.lat, lon: n.lon}));
    if (puntos.length !== v.nd.length) incompletas.add(`way/${v.id}`);
    return puntos;
  };
  const conGeometria = e => {
    if (e.type === 'node') return {type: 'node', id: e.id, tags: e.tags, lat: e.lat, lon: e.lon};
    if (e.type === 'way') return {type: 'way', id: e.id, tags: e.tags, geometry: geometria(e)};
    const members = e.members.filter(m => m.type === 'way').map(m => {
      if (!way.has(m.ref)) { incompletas.add(`relation/${e.id}`); return null; }
      return {type: 'way', ref: m.ref, role: m.role, geometry: geometria(way.get(m.ref))};
    }).filter(Boolean);
    return {type: 'relation', id: e.id, tags: e.tags, members};
  };
  const buscar = clave => {
    const [tipo, id] = clave.split('/');
    const e = {node, way, relation}[tipo]?.get(Number(id));
    if (!e) throw new Error(`${ruta}: falta ${clave}; exporta un recuadro que contenga todo el predio`);
    return conGeometria(e);
  };

  const zonas = (plantel.areas ?? []).map(buscar);
  const par = g => [g.lat, g.lon];
  const contornos = plantel.areas ? zonas.map(z => abrir(z.geometry.map(par))) : [plantel.poligono];
  if (incompletas.size) throw new Error(`${ruta}: el contorno está cortado (${[...incompletas].join(', ')}); exporta un recuadro mayor`);
  const dentro = g => contornos.some(c => puntoEnAnillo(par(g), c));
  const cruza = geometria => recortarPolilinea(geometria.map(par), contornos, {decimales: 9}).length > 0;

  const pruebas = filtros.map(filtro);
  const elementos = new Map(zonas.map(z => [`${z.type}/${z.id}`, z]));
  for (const coleccion of [node, way, relation]) for (const e of coleccion.values()) {
    if (!pruebas.some(p => p(e))) continue;
    const g = conGeometria(e);
    const puntos = g.type === 'node' ? [g] : g.type === 'way' ? g.geometry : g.members.flatMap(m => m.geometry);
    // Un multipolígono que rodea el predio sin tocarlo también lo cubre, como en Overpass.
    const rodea = g.type === 'relation' && unirTramos(g.members.filter(m => m.role !== 'inner' && m.geometry.length).map(m => m.geometry.map(par)))
      .some(a => contornos.some(c => puntoEnAnillo(c[0], a)));
    if (puntos.some(dentro) || rodea || (g.type === 'way' && cruza(g.geometry))) elementos.set(`${g.type}/${g.id}`, g);
  }
  for (const a of plantel.adicionales ?? []) elementos.set(a, buscar(a));
  const cortados = [...incompletas].filter(id => elementos.has(id));
  if (cortados.length) console.warn(`Aviso: elementos cortados por el borde de la exportación: ${cortados.join(', ')}`);
  return {elements: [...elementos.values()], osm3s: {timestamp_osm_base: null}};
}
