// Control independiente de la copia de Android y la que consume el navegador.
import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {proyeccion,puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {red,trazados} from './enlaces.mjs';
import {tramosReja} from '../campus-escom/reja-escom.js';
import {modelToGeo} from '../campus-escom/route-space.js';
import {distancia,interseccion,distanciaTramos,entorno,pares,pie} from './peatonal.mjs';
const leer=archivo=>fs.readFile(new URL(archivo,import.meta.url),'utf8');
const json=async archivo=>JSON.parse(await leer(archivo));
const r=await json('rutas.json'), m=await json('maqueta.json');
const ctx={window:{}};
for (const f of ['mapa.js','rutas.js','../mapas-ipn/ruta-peatonal.js']) vm.runInNewContext(await leer(f),ctx);
const {RUTAS_IPN,MAPA_IPN,rutaPeatonal}=ctx.window;
assert.deepEqual(JSON.parse(JSON.stringify(RUTAS_IPN)),r);
assert.equal(r.unidad,'zacatenco');
assert.equal(r.version,1);
assert.deepEqual(r.plano,m.unidad.plano);
const pr=proyeccion(m.unidad.origen);
const {analizar,puntos}=entorno(m);
const nodos=new Map(), claves=new Set();
const punto=id=>nodos.get(id);
for(const n of r.nodos){
  const p=[n.x,n.z];
  assert(!nodos.has(n.id) && !claves.has(p.join()),'Nodo repetido '+n.id);
  assert(n.nivel===0 && m.predio.some(a=>puntoEnAnillo(p,a)), 'Fuera del campus '+n.id);
  assert(distancia(p,pr.aModelo([n.lat,n.lon]))<.002,'Calibración '+n.id);
  nodos.set(n.id,p);
  claves.add(p.join());
}
const fuentes=new Map();
const muros=[];
for(const v of red.vias){
  const linea=v.nodos.map(n=>puntos.get(n));
  if(v.barrier==='fence'||v.barrier==='wall')muros.push(...pares(linea));
  if(['footway','pedestrian','path','steps','living_street'].includes(v.highway)
      && !['private','no'].includes(v.access) && v.foot!=='no')fuentes.set('way/'+v.id,{...v,puntos:linea});
}
for(const v of trazados(m.unidad.origen).enlaces) fuentes.set(v.osm,v);
const cercas=[], pasosENCB=[];
const escomGeo=await json('../campus-escom/georreferencia.json');
for (const tramo of tramosReja(await json('../campus-escom/campus_editado.json'))) {
  cercas.push(tramo.map(([x,z])=>{
    const {lat,lon}=modelToGeo(x,z,escomGeo);
    return pr.aModelo([lat,lon]);
  }));
}
for(const slug of ['encb-zacatenco','esime-zacatenco','esia-zacatenco','esfm','esiqie','esit','upiem']){
  const esc=await json('../campus-'+slug+'/maqueta.json');
  const aLocal=p=>pr.aModelo(proyeccion(esc.unidad.origen).aGrados(p));
  for(const t of esc.entorno.barda.tramos) cercas.push(t.map(aLocal));
  if(slug==='encb-zacatenco')for(const a of esc.entorno.barda.accesos){
    if(a.tipo==='peatonal')pasosENCB.push({p:aLocal([a.x,a.z]),r:a.ancho/2});
  }
}
const segmentos=[],unicos=new Set(),adj=new Map([...nodos.keys()].map(k=>[k,[]]));
for(const a of r.aristas) {
  const t=[punto(a.de),punto(a.a)], k=[a.de,a.a].sort().join('/');
  const f=fuentes.get(a.fuente);
  assert(f && t.every(Boolean) && a.de!==a.a && !unicos.has(k), 'Tramo sin fuente, inexistente o repetido '+k);
  unicos.add(k);
  assert(pares(f.puntos).some(s=>t.every(p=>distancia(p,pie(p,s))<.002)), 'Atajo ajeno al trazado '+k);
  const {error,cruce,control}=analizar(t,f);
  assert(!error, k+' atraviesa '+error);
  assert.equal(a.cruce,cruce,k);
  assert.equal(a.control,control,k);
  if(control==='node/10024836555')assert(a.metros<10,'El paso de Erro debe terminar al llegar a la acera');
  assert.equal(a.accesible,false);
  assert(a.metros>0 && Math.abs(a.metros-distancia(...t)*6371008.8/6378137)<.006,k);
  for(const s of cercas)assert(distanciaTramos(s,t)>.12,'Invade reja de escuela '+k);
  for(const s of muros){
    const p=interseccion(s,t);
    if(p)assert(pasosENCB.some(g=>distancia(g.p,p)<g.r),'Muro sin acceso '+k);
  }
  for(const s of segmentos){
    const p=interseccion(s,t);
    if(p)assert(s.some(v=>t.includes(v)),'Cruce sin nodo '+k+' en '+p);
  }
  segmentos.push(t);
  adj.get(a.de).push(a.a);
  adj.get(a.a).push(a.de);
}
const conectados=new Set([r.nodos[0].id]);
for(const n of conectados)for(const n2 of adj.get(n))conectados.add(n2);
assert.equal(conectados.size,nodos.size);
const ids=r.destinos.map(d=>d.id);
assert.deepEqual(ids,Array.from(MAPA_IPN.elementos,e=>e.id));
assert.equal(new Set(ids).size,49);
assert.equal(new Set(r.destinos.map(d=>d.nodo)).size,49);
assert(r.destinos.every(d=>nodos.has(d.nodo) && d.distanciaFachada<=65));
const sectores=await json('../generador-planteles/zonas-moviles.json');
for(const destino of r.destinos) {
  const llegada=punto(destino.nodo);
  const z=sectores.zacatenco.find(z=>z.poligonos.some(p=>puntoEnAnillo(llegada,p)));
  assert(z?.nombre.includes(destino.rotulo),'Falta el rótulo de llegada de '+destino.id);
}
let paresConRuta=0;
for (const [i,origen] of r.destinos.entries())for(const destino of r.destinos.slice(i+1)){
  const ruta=rutaPeatonal(r,origen.id,destino.id);
  assert(ruta?.metros>0,origen.id+' → '+destino.id);
  assert.equal(ruta.nodos[0].id,origen.nodo);
  assert.equal(ruta.nodos.at(-1).id,destino.nodo);
  assert.equal(ruta.nodos.length,ruta.aristas.length+1);
  paresConRuta++;
}
const escom=await json('../campus-escom/rutas.json');
const principal=escom.destinos.find(d=>d.id==='ACCESO_PRINCIPAL').nodo;
const {lat,lon}=escom.nodos.find(n=>n.id===principal);
assert(distancia(pr.aModelo([lat,lon]),punto(r.destinos.find(d=>d.id==='escom').nodo))<.2);
const controles={
 'direccion-general':['Corredor Computacional','Juan de Dios Bátiz'],
 'esia-zacatenco':['Juan de Dios Bátiz','Luis Enrique Erro'],
 'esime-zacatenco':['Paso inferior','Luis Enrique Erro'],
 'esfm':['Paso inferior'],'esiqie':['Paso inferior'],'esit':['Paso inferior'],
 'encb-zacatenco':['Corredor Computacional'],'upiem':['Corredor Computacional']
};
for(const [id,nombres] of Object.entries(controles)){
  const ida=rutaPeatonal(r,'escom',id), vuelta=rutaPeatonal(r,id,'escom');
  assert(Math.abs(ida.metros-vuelta.metros)<.01);
  for(const nombre of nombres)assert(ida.aristas.some(a=>a.cruce?.includes(nombre)),id+' necesita '+nombre);
  if(id==='direccion-general')assert(ida.aristas.some(a=>a.control==='node/10024836519') && ida.nodos.some(n=>distancia([n.x,n.z],puntos.get(4252987257))<.1));
  const sinSalida={...r,aristas:r.aristas.filter(a=>a.de!==ida.nodos[0].id && a.a!==ida.nodos[0].id)};
  assert.equal(rutaPeatonal(sinSalida,'escom',id),null,'No simular un atajo al faltar un acceso');
}
console.log('Zacatenco · '+nodos.size+' nodos conectados, '+segmentos.length+' tramos, '+ids.length+' destinos, '+paresConRuta+' pares comunicados.');
