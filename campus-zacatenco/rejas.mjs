// Trazos compartidos entre el plano de conjunto y los recortes por escuela.
// Se proyectan desde lat/lon, nunca desde el PNG. Ver FUENTES.md.
import fs from 'node:fs/promises';
import {proyeccion, puntoEnAnillo, abrir} from '../generador-planteles/geometria.mjs';
import {distAnillo} from '../generador-planteles/entorno.mjs';
import {ORIGINAL as escom} from '../campus-escom/model-data.js';
import {modelToGeo} from '../campus-escom/route-space.js';

const datos = async f => JSON.parse(await fs.readFile(new URL(f, import.meta.url), 'utf8'));
const [osm, cercas, sedes] = await Promise.all(['osm.json','cerramientos.json','../generador-planteles/planteles.json'].map(datos));
const contorno = abrir(osm.contornos[0].puntos);
const [upiem, encb] = await Promise.all(['../campus-upiem/osm.json', '../campus-encb-zacatenco/maqueta.json'].map(datos));
const geoEscom = await datos('../campus-escom/georreferencia.json');
const cerrar = a => [...a, a[0]];
// Sólo los frentes exteriores. Los límites que separan escuelas dentro de la Zona Escolar quedan abiertos.
const frentes = {
  'esime-zacatenco': [[5,6,7]],
  'esia-zacatenco': [[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,0]],
  esfm: [[2,3,4,5,6,7,8]],
  esiqie: [[0,1,2,3]],
  esit: [[0,1],[3,0]],
  upiem: [cerrar(sedes.upiem.poligono.map((_,i)=>i))],
  'encb-zacatenco': [cerrar(sedes['encb-zacatenco'].poligono.map((_,i)=>i))],
};
const redondear = p => p.map(v => +v.toFixed(2));
const porSegmento = linea => linea.slice(1).map((b,i) => [linea[i], b]);

export function colocarRejas(m) {
  const {slug, origen} = m.unidad, general = slug === 'zacatenco';
  const {aModelo} = proyeccion(origen);
  const base = contorno.map(aModelo);
  const obstaculos = [];
  let perimetroEscom;
  const impedir = (puntos, ancho, cerrado = false) => {
    const xs = puntos.map(q=>q[0]), zs = puntos.map(q=>q[1]);
    obstaculos.push({puntos, ancho, cerrado, x0:Math.min(...xs)-ancho, x1:Math.max(...xs)+ancho,
      z0:Math.min(...zs)-ancho, z1:Math.max(...zs)+ancho});
  };
  // Se respeta el ancho completo del camino, con margen para el poste y los cruces oblicuos.
  const camino = (linea, tipo) => {
    const r = tipo === 'avenida' ? 5 : tipo === 'servicio' ? 4 : 2.15;
    for (const par of porSegmento(linea)) impedir(par, r);
  };
  for (const c of m.caminos) camino(c.puntos,c.tipo);
  if (general) {
    const proyectarEscom = ([u,v]) => {
      const {lat, lon} = modelToGeo((u-895)*escom.metersPerPixel, (v-390)*escom.metersPerPixel, geoEscom);
      return aModelo([lat,lon]);
    };
    for (const g of escom.gates) impedir([proyectarEscom(g.point)],g.id === 'GOBIERNO' ? 6 : 4);
    for (const w of escom.walkways) camino(w.map(proyectarEscom),'peatonal');
    // Los caminos de la planta de UPIEM y los vanos de ENCB no figuran todos en OSM.
    for (const e of upiem.elementos) if (e.osm.startsWith('plano/') && e.etiquetas.highway && e.etiquetas.area !== 'yes') {
      camino(e.puntos.map(aModelo), e.etiquetas.highway === 'service' ? 'servicio' : 'peatonal');
    }
    const {aGrados} = proyeccion(encb.unidad.origen);
    for (const a of encb.entorno.barda.accesos) impedir([aModelo(aGrados([a.x,a.z]))],a.ancho/2 + 0.6);
    perimetroEscom = cerrar(escom.site.map(proyectarEscom));
  }
  for (const e of osm.elementos) if (e.etiquetas.highway && e.puntos) {
    const h = e.etiquetas.highway;
    camino(e.puntos.map(aModelo), h.startsWith('tertiary') ? 'avenida' : h === 'service' ? 'servicio' : 'peatonal');
  }
  for (const e of cercas.elementos) if (e.punto) impedir([aModelo(e.punto)],5);
  for (const e of m.edificios) for (const p of e.poligonos) impedir(p.exterior,1,true);
  for (const a of m.entorno.barda?.accesos ?? []) impedir([[a.x,a.z]],a.ancho/2 + 0.6);
  // Frente de la explanada principal de ESIA sobre Bátiz. No se afirma un cruce peatonal de la avenida.
  impedir([aModelo([19.5038933,-99.1356885])], 6);
  const tramos = [];
  function agregar(linea, interior = false) {
    for (const [a,b] of porSegmento(linea)) {
      const [x,z] = a, dx = b[0]-x, dz = b[1]-z, n = Math.ceil(Math.hypot(dx,dz)*2);
      const cerca = obstaculos.filter(o=>o.x0<=Math.max(x,b[0]) && o.x1>=Math.min(x,b[0]) && o.z0<=Math.max(z,b[1]) && o.z1>=Math.min(z,b[1]));
      let inicio = null, fin;
      const guardar = () => {
        if (inicio && Math.hypot(inicio[0]-fin[0],inicio[1]-fin[1]) >= 1.5) tramos.push([redondear(inicio),redondear(fin)]);
        inicio = null;
      };
      for (let i=0; i<=n && n; i++) {
        const p = [x+dx*i/n,z+dz*i/n];
        if ((general && interior && (distAnillo(p,base)<5 || !puntoEnAnillo(p,base))) ||
            cerca.some(o=>p[0]>=o.x0 && p[0]<=o.x1 && p[1]>=o.z0 && p[1]<=o.z1 &&
              (distAnillo(p,o.puntos)<o.ancho || (o.cerrado && puntoEnAnillo(p,o.puntos))))) guardar();
        else { inicio ??= p; fin = p; }
      }
      guardar();
    }
  }
  if (general) {
    agregar(cerrar(base));
    for (const e of cercas.elementos) if (e.linea && e.tipo === 'fence') agregar(e.linea.map(aModelo), true);
    // Completar sólo los bordes interiores alejados de las cercas ya dibujadas.
    for (const t of tramos) impedir(t, 6);
    agregar(perimetroEscom, true);
    // Costados de la zona de gobierno por Bátiz y Luis Enrique Erro, al interior de las vialidades.
    // Costados norte de Bátiz y poniente de Erro, evitando ambas calzadas y el crucero.
    agregar([[-327,-373],[-231,-352],[13,-316],[80,-304],[94,-383],[108,-415],[128,-446],[168,-477],[267,-567]],true);
  }
  for (const [s,listas] of Object.entries(frentes)) if (general || s === slug) {
    for (const indices of listas) agregar(indices.map(i=>aModelo(sedes[s].poligono[i])),true);
  }
  m.entorno.barda = {alto:2.35, grueso:0.28, tramos, accesos:m.entorno.barda?.accesos ?? [],
    reja:{murete:0.48,colorMurete:'#c6beb0',color:'#741d3c',paneles:true},
    supuesto:'Frentes aproximados de Zacatenco. Se interrumpen en caminos, edificios y accesos cartografiados. Medidas ilustrativas, sin comprobación de campo.'};
}
