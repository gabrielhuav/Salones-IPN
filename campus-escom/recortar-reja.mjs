import {proyeccion} from '../generador-planteles/geometria.mjs';
import {red} from '../campus-zacatenco/enlaces.mjs';
import {distancia, distanciaTramos, pares} from '../campus-zacatenco/peatonal.mjs';
import {modelToGeo} from './route-space.js';

// Usar el extracto OSM original, independiente de la maqueta y del grafo
// resultantes. La proyección afín de ESCOM lleva el lindero al mismo marco.
export function recortesReja(anillo,geo) {
  const {aModelo} = proyeccion(geo.calibracion.origen);
  const proyectar = ([x,z]) => {
    const {lat,lon} = modelToGeo(x,z,geo);
    return aModelo([lat,lon]);
  };
  const permitido = v => !['private','no'].includes(v.access) && v.foot!=='no';
  const caminos = red.vias
    .filter(v=>['footway','pedestrian','path','steps','living_street'].includes(v.highway)
      && v.area!=='yes' && permitido(v))
    .flatMap(v=>pares(v.nodos.map(id=>red.nodos[id])).filter(t=>t.every(permitido)))
    .map(t=>t.map(n=>aModelo(n.p)));
  // Mismo retiro de los caminos peatonales que en rejas.mjs, con 2 cm para
  // el redondeo de las coordenadas. Comprobar el segmento entero cubre también
  // las banquetas que discurren casi paralelas al perímetro.
  const margen = 2.15 + .02;
  return anillo.map((a,i)=>{
    const b = anillo[(i+1)%anillo.length], lado = [a,b].map(proyectar);
    const cerca = caminos.filter(t=>distanciaTramos(lado,t)<margen);
    if (!cerca.length) return [];
    const largo = distancia(a,b), n = Math.ceil(largo*2), cortes = [];
    const punto = j => lado[0].map((v,k)=>v+(lado[1][k]-v)*j/n);
    for (let j=0;j<n;j++) {
      const paso = [punto(j),punto(j+1)];
      if (!cerca.some(t=>distanciaTramos(paso,t)<margen)) continue;
      if (cortes.at(-1)?.[1]!==j) cortes.push([j,j]);
      cortes.at(-1)[1] = j+1;
    }
    return cortes.map(par=>par.map(j=>+(j*largo/n).toFixed(4)));
  });
}
