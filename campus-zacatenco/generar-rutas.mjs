import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {proyeccion,puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {red,trazados} from './enlaces.mjs';
import {entorno,distancia,pares,pie,interseccion} from './peatonal.mjs';

const dir = f=>new URL(f,import.meta.url);
const leer = f=>fs.readFile(dir(f),'utf8');
const m=JSON.parse(await leer('maqueta.json'));
const {aGrados}=proyeccion(m.unidad.origen);
const {analizar,puntos}=entorno(m);
const {enlaces}=trazados(m.unidad.origen);
const ctx={window:{}};
vm.runInNewContext(await leer('mapa.js'),ctx);
const {elementos}=ctx.window.MAPA_IPN;
const plano=m.unidad.plano;
const clave=p=>p.join(',');
const aristas=new Map(), pasos=new Set(), incidentes=new Map();
const omitidos=new Set();
function insertar(p,q,via) {
  if(distancia(p,q)<.05) return;
  const {error,...extra}=analizar([p,q],via);
  if(error){
    if(via.osm || error.includes(' · ')) omitidos.add((via.osm??'')+' '+error);
    return;
  }
  const id=[clave(p),clave(q)].sort().join('/');
  if(aristas.has(id))return;
  const tramo={p,q,fuente:via.osm||'way/'+via.id,...extra};
  aristas.set(id,tramo);
  for (const a of [p,q]) {
    const k=clave(a);
    if(!incidentes.has(k))incidentes.set(k,[]);
    incidentes.get(k).push(tramo);
  }
}
// Intersección a nivel del andador de ESCOM con la banqueta en el lado occidental.
const crucesLocales = new Map();
for (const [a,b] of [[1046692220,1527944156]]) {
  const segmentos = id=>pares(red.vias.find(v=>v.id===id).nodos.map(n=>puntos.get(n)));
  for(const l of segmentos(a))for(const s of segmentos(b)){
    const cruce=interseccion(l,s);
    if(cruce)for(const t of [l,s])crucesLocales.set(clave(t),cruce.map(v=>+v.toFixed(3)));
  }
}
const permitido = e=>!['no','private'].includes(e.access) && e.foot!=='no';
for(const via of red.vias) {
  if(!['footway','pedestrian','path','steps','living_street'].includes(via.highway) ||
      via.area==='yes' || !permitido(via)) continue;
  for (const [a,b] of pares(via.nodos)) {
    if(!permitido(red.nodos[a]) || !permitido(red.nodos[b]))continue;
    const t=[puntos.get(a),puntos.get(b)];
    if(!t.every(p=>m.predio.some(poly=>puntoEnAnillo(p,poly))))continue;
    // En Erro, el primer vértice de la acera se encuentra a 172 m del eje.
    // Delimitar el paso con la semianchura de la calzada del lado opuesto.
    if (via.id===1094546102 && a===10024836555 && b===11002390617) {
      const fraccion=distancia(t[0],puntos.get(10024831762))/distancia(...t);
      const borde=t[0].map((x,i)=>+(x+(t[1][i]-x)*fraccion).toFixed(3));
      insertar(t[0],borde,via);
      insertar(borde,t[1],via);
      continue;
    }
    const cruce=crucesLocales.get(clave(t));
    if(cruce) {
      insertar(t[0],cruce,via);
      insertar(cruce,t[1],via);
    } else insertar(...t,via);
  }
}
for (const via of enlaces) for (const t of pares(via.puntos)) insertar(...t,via);
if(process.argv.includes('--diagnostico'))console.log([...omitidos]);
for(const [id,n] of Object.entries(red.nodos)) if(n.barrier==='gate')pasos.add(clave(puntos.get(+id)));

// Sólo se publica la componente del acceso principal de ESCOM.
// Los destinos se sitúan sobre su andador, no dentro del edificio.
for(const id of [12152928669,12152928609,12152928610]) pasos.add(clave(puntos.get(id))); // Vanos peatonales de ENCB.
const inicio=clave(puntos.get(9552465401)), conectados=new Set([inicio]);
for (const k of conectados) for (const t of incidentes.get(k)??[]) {
  conectados.add(clave(t.p)); conectados.add(clave(t.q));
}
const tramos=[...aristas.values()].filter(t=>conectados.has(clave(t.p)));
const accesos={escom:'ESCOM · Acceso principal', upiem:'UPIEM · Acceso sur', esit:'ESIT · Acceso oriente',
  'esia-zacatenco':'ESIA Zacatenco · Frente al edificio 11',esfm:'ESFM · Edificio 9'};
const fijos = {escom:9552465401,'direccion-general':4213263577,upiem:[-323.16,464.51],
  'esia-zacatenco':4252987190, cenac:[-205,-423],innovacion:[18,-330],
  'secretaria-academica':[44,-475]};
// Proyección de la entrada del croquis de ESIT al andador oriental.
const planoEsit=JSON.parse(await leer('../campus-esit/osm.json'));
const puertaEsit=planoEsit.elementos.find(e=>e.osm==='plano/acceso-principal').puntos[0];
const accesoEsit=proyeccion(m.unidad.origen).aModelo(puertaEsit);
const paradas=new Map();
for (const e of elementos) {
  const poligono=e.poligono.map(([x,z])=>[x+plano.xMin,z+plano.zMin]);
  const lados=pares([...poligono,poligono[0]]);
  let dist=Infinity, mejor;
  const fijo=typeof fijos[e.id]==='number'?puntos.get(fijos[e.id]):fijos[e.id];
  function candidato(t,p,d) {
    if (d>=dist || (fijo && distancia(fijo,p)>.01)) return;
    dist=d; mejor={t,p};
  }
  for(const t of tramos) {
    if(t.cruce)continue;
    if(e.id==='esit'){
      if(t.fuente==='way/293890223'){
        const p=pie(accesoEsit,[t.p,t.q]);
        candidato(t,p,distancia(p,accesoEsit));
      }
      continue;
    }
    for(const v of poligono) {
      const p=pie(v,[t.p,t.q]);
      candidato(t,p,distancia(p,v));
    }
    for(const p of [t.p,t.q])for(const lado of lados)candidato(t,p,distancia(p,pie(p,lado)));
  }
  if(!mejor){console.error('Sin conexión para '+e.id,fijo);continue;}
  const {t}=mejor;
  const p=[t.p,t.q,...t.paradas??[]].find(v=>distancia(v,mejor.p)<.6) ?? mejor.p.map(x=>+x.toFixed(3));
  (t.paradas??=[]).push(p);
  if(process.argv.includes('--diagnostico'))console.log(e.id,Math.round(dist),p,t.fuente);
  const rotulo=e.id==='direccion-general'?'Dirección General':e.id.startsWith('edificio-')?'Edificio '+e.corto:e.corto;
  paradas.set(e.id,{p,nombre:accesos[e.id]??e.nombre,rotulo,distanciaFachada:Math.round(dist)});
}
const nodos=[],tabla=new Map(),lineas=[];
function nodo(p) {
  const k=clave(p);
  if(!tabla.has(k)) {
    const [lat,lon]=aGrados(p).map(x=>+x.toFixed(8));
    const n={id:'z'+(nodos.length+1),x:p[0],z:p[1],lat,lon,nivel:0,tipo:pasos.has(k)?'acceso':'cruce'};
    tabla.set(k,n);nodos.push(n);
  }
  return tabla.get(k);
}
for(const {p,q,fuente,paradas=[],...extra} of tramos) {
  const lista=[p,...paradas,q].sort((a,b)=>distancia(p,a)-distancia(p,b));
  for (const [a,b] of pares(lista)) {
    if (clave(a)===clave(b))continue;
    lineas.push({de:nodo(a).id,a:nodo(b).id,metros:+(distancia(a,b)*6371008.8/6378137).toFixed(2),
      tipo:'exterior',accesible:false,fuente,...extra});
  }
}
const destinos=[...paradas].map(([id,{p,...d}])=>{
  const n=nodo(p);
  if(n.tipo!=='acceso')n.tipo='referencia';
  return {id,nodo:n.id,...d};
});
console.log(nodos.length,'nodos,',lineas.length,'tramos,',destinos.length,'destinos.');
assert.equal(destinos.length,elementos.length);
assert([...paradas.values()].every(d=>d.distanciaFachada<=65),'Destino demasiado alejado de su referencia');
const datos={version:1,unidad:'zacatenco',plano,nodos,aristas:lineas,destinos};
const json=JSON.stringify(datos).replaceAll('},{','},\n{');
for(const [archivo,contenido] of [['rutas.json',json+'\n'],['rutas.js','window.RUTAS_IPN = '+json+';\n']]) {
  if(process.argv.includes('--comprobar'))assert((await leer(archivo)).replaceAll('\r\n','\n')===contenido,archivo+' desactualizado');
  else await fs.writeFile(dir(archivo),contenido);
}
