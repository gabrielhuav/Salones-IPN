import {centroide} from '../generador-planteles/geometria.mjs';
import {trazados} from './enlaces.mjs';
import {ajustarAlturas} from './alturas.mjs';

// En el mapa de 1 px por metro se prioriza la lectura de las escuelas, oficinas y vías.
// Las fachadas de detalle y el mobiliario se consultan en el mapa de cada escuela.
export function detallar(m) {
  ajustarAlturas(m);
  m.caminos.push(...trazados(m.unidad.origen).enlaces);
  const ent = m.entorno;
  delete ent.mobiliario;
  delete ent.guarniciones;
  delete ent.banquetas;
  delete ent.vida;
  ent.azoteas = [];
  ent.entradas = [];
  for (const e of m.edificios) if (!e.identificado) e.fachadaPropia = true;
  const principales = new Set(['direccion-general','secretaria-academica','cenac','dae','escom','esime-zacatenco',
    'esia-zacatenco','encb-zacatenco','esit','esfm','esiqie','upiem','planetario','biblioteca-nacional',
    'centro-cultural','cenlex','cic','cidetec','servicio-medico','cnmn','administracion','innovacion','poi','deportes']);
  ent.rotulosPlano = m.edificios.filter(e=>principales.has(e.id)).map(e=>{
    const [x,z] = centroide(e.poligonos[0].exterior);
    return {id:e.id, texto:e.corto + (e.aproximado ? ' ≈' : ''), x:+x.toFixed(1), z:+z.toFixed(1)};
  });
  for (const [id,texto,osm] of [['estadio','Estadio','way/621732228'],['alberca','Alberca','way/293807733']]) {
    const [x,z] = centroide(m.superficies.find(p=>p.osm===osm).poligonos[0].exterior);
    ent.rotulosPlano.push({id,texto,x:+x.toFixed(1),z:+z.toFixed(1)});
  }
  ent.rotulosPlano.push(
    {id:'erro', texto:'Av. Luis Enrique Erro', x:52, z:68, giro:1.76},
    {id:'metro', texto:'Metro Politécnico', x:-950, z:120},
    {id:'batiz', texto:'Av. Juan de Dios Bátiz', x:-142, z:-310, giro:0.18}
  );
}
