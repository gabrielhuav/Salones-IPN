// Modelo local en metros. No se crean enlaces de proximidad entre componentes.
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {red,trazados} from './enlaces.mjs';
export const distancia = (a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
export const pares = a => a.slice(1).map((p,i)=>[a[i],p]);
export const pie = (p,[a,b])=>{
  const u=b[0]-a[0],v=b[1]-a[1];
  const t=Math.min(1,Math.max(0,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v || 1)));
  return [a[0]+t*u,a[1]+t*v];
};
const orientacion = (a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function interseccion([a,b],[c,d]) {
  const t=orientacion(c,d,a),u=orientacion(c,d,b);
  if (t*u>0 || t===u || orientacion(a,b,c)*orientacion(a,b,d)>0) return null;
  return a.map((v,i)=>v+(b[i]-v)*t/(t-u));
}
const separacion = (p,t)=>distancia(p,pie(p,t));
export const distanciaTramos = (s,t)=>interseccion(s,t) ? 0 : Math.min(...s.map(p=>separacion(p,t)),...t.map(p=>separacion(p,s)));
const caja = l=>[0,1].map(k=>[Math.min(...l.map(p=>p[k])),Math.max(...l.map(p=>p[k]))]);
const cerca = (a,b,r=0)=>a.every(([x,y],i)=>x<=b[i][1]+r && y>=b[i][0]-r);
export function entorno(m) {
  const {puntos} = trazados(m.unidad.origen);
  const fachadas=m.edificios.flatMap(e=>e.poligonos.map(({exterior:p})=>({id:e.id,p,lim:caja(p),l:pares([...p,p[0]])})));
  // Cancha hundida y rampa del subterráneo de ESCOM: no se caminan en línea recta.
  const huecos=(m.entorno.escuelaDetallada?.huecos ?? []).map(p=>({p,lim:caja(p),l:pares([...p,p[0]])}));
  const rejas=m.entorno.barda.tramos.map(t=>({t,lim:caja(t)}));
  const pasos = [], avenidas = [];
  for(const [id,n] of Object.entries(red.nodos)) if(n.highway==='crossing') pasos.push({id:+id,p:puntos.get(+id)});
  for(const via of red.vias) {
    if(!/^(primary|secondary|tertiary|unclassified)(_link)?$/.test(via.highway)) continue;
    for(const t of pares(via.nodos.map(n=>puntos.get(n)))) avenidas.push({t,lim:caja(t),nombre:via.name||'Vialidad',via:via.id});
  }
  function analizar(t,via) {
    const limite=caja(t);
    const prohibido = error=>({error});
    for(const r of rejas) if(cerca(limite,r.lim,.2) && distanciaTramos(t,r.t)<.2) return prohibido('reja');
    for(const h of huecos) if(cerca(limite,h.lim) && (t.some(p=>puntoEnAnillo(p,h.p)) || h.l.some(s=>interseccion(t,s)))) return prohibido('hueco');
    for(const f of fachadas) if(cerca(limite,f.lim)) {
      if (t.some(p=>puntoEnAnillo(p,f.p)&&f.l.every(a=>separacion(p,a)>.001))
       || f.l.some(s=>{const p=interseccion(t,s);return p && t.every(a=>distancia(a,p)>.005);})
       || puntoEnAnillo(t[0].map((x,k)=>(x+t[1][k])/2),f.p)) return prohibido(f.id);
    }
    let cruce, control;
    for(const a of avenidas) if(cerca(limite,a.lim)) {
      const p=interseccion(t,a.t);
      if(!p) continue;
      if (via.id===1361618653 && distancia(p,puntos.get(9533291200))<.02) continue; // fin del paso 1263587807
      const paso=pasos.find(o=>distancia(p,o.p)<.05);
      if(paso) control='node/'+paso.id;
      else if(via.footway==='crossing' || (via.tunnel==='yes' && Number(via.layer)<0)) control='way/'+via.id;
      else return prohibido(a.nombre+' · '+via.id+' en '+p.map(Math.round));
      cruce=via.tunnel==='yes' ? 'Paso inferior de '+a.nombre : a.nombre;
    }
    return cruce ? {cruce,control} : {};
  }
  return {analizar,puntos,fachadas};
}
