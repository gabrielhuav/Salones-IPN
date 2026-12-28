// Fuente complementaria de nodos compartidos, accesos y cruces. La maqueta sólo conserva geometrías.
import fs from 'node:fs/promises';
import {consultarOverpass} from '../generador-planteles/osm.mjs';
const caja = '(19.4939,-99.1498,19.5100,-99.1306)';
const consulta = '[out:json][timeout:90];(way["highway"]'+caja+';node["highway"~"crossing|traffic_signals|elevator"]'+caja+';node["entrance"]'+caja+';node["barrier"]'+caja+';way["barrier"]'+caja+';);out geom;';
const raw = process.argv[2] ? JSON.parse(await fs.readFile(process.argv[2],'utf8')) : await consultarOverpass(consulta);
if (raw.consulta && raw.consulta !== consulta) throw Error('Extracto de otra consulta');
const nodos = {}, vias = [];
for (const e of raw.elements) {
  if (e.type === 'node') {
    const {highway,barrier,entrance,foot,access,crossing} = e.tags;
    nodos[e.id] = {p:[e.lat,e.lon], highway,barrier,entrance,foot,access,crossing};
  } else if (e.type === 'way') {
    const {highway,footway,name,access,foot,barrier,area,layer,tunnel,bridge} = e.tags;
    if (!barrier && !/^(footway|pedestrian|path|steps|unclassified|living_street|tertiary|primary|secondary|service)(_link)?$/.test(highway)) continue;
    vias.push({id:e.id,highway,footway,name,access,foot,barrier,area,layer,tunnel,bridge,nodos:e.nodes});
    for (const [k,id] of e.nodes.entries()) nodos[id] ??= {p:[e.geometry[k].lat,e.geometry[k].lon]};
  }
}
const origen = {consulta,base:raw.osm3s.timestamp_osm_base,licencia:'© colaboradores de OpenStreetMap, ODbL 1.0 · https://www.openstreetmap.org/copyright'};
await fs.writeFile(new URL('red-osm.json',import.meta.url),JSON.stringify({...origen,nodos,vias}).replaceAll('},"','},\n"').replaceAll('},{"id":','},\n{"id":')+'\n');
