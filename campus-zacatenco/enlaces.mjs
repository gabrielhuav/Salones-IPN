// Puntos en metros del conjunto. Los enteros son nodos OSM y los pares son
// vértices de enlace estimados sobre los recorridos descritos en RUTAS.md.
import fs from 'node:fs';
import {proyeccion,centroide} from '../generador-planteles/geometria.mjs';
import {trazoEscom} from './escom.mjs';
export const red = JSON.parse(fs.readFileSync(new URL('red-osm.json',import.meta.url),'utf8'));
export function trazados(origen) {
  const {aModelo} = proyeccion(origen);
  const puntos = new Map(Object.entries(red.nodos).map(([id,n])=>[+id,aModelo(n.p).map(v=>+v.toFixed(2))]));
  const enlaces = [];
  function via(id,...trazo) {
    const linea = trazo.map(p=>Array.isArray(p) ? p : puntos.get(p));
    if (linea.some(p=>!p)) throw Error('Falta nodo de '+id);
    enlaces.push({osm:'enlace/'+id,tipo:'peatonal',puntos:linea});
  }
  // Acera sur hasta el extremo SO del paso OSM 1094546100.
  via('batiz-sur',9530958707,[-312,-317],[-201,-297],[-31,-267],[35,-255],10024831805);
  // Entre el cruce NO y la entrada del Edificio Inteligente / zona de gobierno.
  via('batiz-norte',10024836517,[69,-296],[12,-306],[-105,-327],[-226,-348],8675001337,[-226,-370],[-211,-411],[-205,-423]);
  via('innovacion',[12,-306],8219534717,[18,-330]);
  // Banqueta poniente de Erro. El portón y el extremo del andador no coinciden exactamente.
  via('erro-poniente',10024836517,[88,-299],[103,-380],[113,-409],[129,-438],[162,-468],4252987257,4252987247);
  via('secretaria-academica',8777317651,[44,-475]);
  // El camino a Gestión llega al sur del cuerpo. Continuación de la vereda junto a Dirección.
  via('gestion',4213263548,[-7,-600],[-53,-604],[-65,-630],4213267745);
  // Acera del lado de ESIA. Los ramales terminan en las puertas cartografiadas, no en la calzada.
  via('batiz-esia',10024831814,[185,-273],[254,-258],[324,-244],[429,-226],[525,-207],[580,-196]);
  via('esia',[254,-258],8219238641,[252,-270],[228,-276],[207,-282],4252987192);
  via('esia-principal',[324,-244],8219238640,8204955182);
  via('encb-norte',9530958722,4238774721);
  // Pórtico sur de UPIEM según plano/andador-acceso.
  via('upiem',10024836548,[-342,455],[-326,465],[-323.16,464.51],[-316.59,450.33],[-309.25,450.79]);
  // ESCOM: la reja de su propio mapa corta tres andadores de OSM. El recorrido pasa por las puertas que Gabriel marcó ahí; no se abre ningún vano.
  const escom=trazoEscom(origen), lejos=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const puerta=id=>{const g=escom.puertas.find(p=>p.id==='ESCOM-'+id);if(!g)throw Error('ESCOM ya no tiene la puerta '+id);return [2.2,-2.2].map(d=>g.centro.map((v,i)=>+(v+g.dentro[i]*d).toFixed(2)));};
  const porPuerta=(id,nombre,dentro,...fuera)=>{const [a,b]=puerta(nombre);via(id,dentro,a,b,...fuera);enlaces.at(-1).propia=true;};
  porPuerta('escom-sur-poniente','P06',9770768975,11308876531);
  porPuerta('escom-sur-oriente','P07',[...puerta('P04')[0]],10024831774);
  enlaces.at(-1).puntos.splice(0,1,puntos.get(9875094794),...puerta('P04'));
  // La esquina suroriente de la reja llega al filo de la banqueta: se rodea por fuera.
  const filo=puntos.get(11359538877), c=centroide(escom.sitio), esquina=escom.rejas.flat().reduce((m,p)=>lejos(p,filo)<lejos(m,filo)?p:m);
  const k=lejos(esquina,c), giro=g=>{const u=(esquina[0]-c[0])/k,v=(esquina[1]-c[1])/k;return [esquina[0]+2.4*(u*Math.cos(g)-v*Math.sin(g)),esquina[1]+2.4*(u*Math.sin(g)+v*Math.cos(g))].map(x=>+x.toFixed(2));};
  via('escom-esquina',11359571347,giro(-1),giro(0),giro(1),11359538878);enlaces.at(-1).propia=true;
  return {puntos,enlaces};
}
