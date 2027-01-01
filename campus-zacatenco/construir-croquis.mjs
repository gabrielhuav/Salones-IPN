// Plano general de la Unidad Adolfo López Mateos. Las construcciones y el croquis comparten la misma geometría.
import fs from 'node:fs/promises';
import {construir} from '../generador-planteles/construir-maqueta.mjs';
import {centroide} from '../generador-planteles/geometria.mjs';

const leer = async f => JSON.parse(await fs.readFile(new URL(f, import.meta.url), 'utf8'));
const guardar = (f, t) => fs.writeFile(new URL(f, import.meta.url), t + '\n', 'utf8');
const slug = 'zacatenco', {nombre} = (await leer('../generador-planteles/planteles.json'))[slug];
const fuente = 'https://www.ipn.mx/assets/files/coplaneval/docs/dpo/diagnostico_de_infraestructura.pdf#page=9';
const titulo = 'Unidad Profesional Adolfo López Mateos';
const upiem = await leer('../campus-upiem/osm.json');
await guardar('huellas-plano.json', JSON.stringify({fuente: '../campus-upiem/plano-conjunto.json',
  elementos: upiem.elementos.filter(e => e.osm.startsWith('plano/') && e.etiquetas.building)}, null, 1));

// Número en el diagnóstico institucional, id local estable, huella, leyenda y referencia de orientación.
// Las ubicaciones deducidas del orden de las oficinas en la lámina llevan ≈.
const lugares = [
  [1, 'direccion-general', 364043377, 'Dir. General', 'Dirección General del IPN', 'En la zona de gobierno, al norte de la Secretaría Académica.'],
  [2, 'secretaria-academica', 94058803, 'DES · DEMS', 'Secretaría Académica · DES y DEMS', 'Av. Luis Enrique Erro. Dirección de Educación Superior en el primer piso y Dirección de Educación Media Superior en planta baja. La DAE está en otro edificio.', true],
  [3, 'innovacion', 94058805, 'SIIS', 'Secretaría de Innovación e Integración Social', 'Edificio al sur de la Secretaría Académica, próximo a Juan de Dios Bátiz.'],
  [4, 'gestion', 94058806, 'Gestión', 'Gestión Estratégica', 'Denominación del diagnóstico del IPN. Ubicación aproximada en la zona de gobierno.', true],
  [5, 'administracion', 94058802, 'Admón.', 'Secretaría de Administración', 'Al norte de la Dirección General. Ubicación aproximada.', true],
  [6, 'cenac', 94058801, 'CENAC', 'Centro Nacional de Cálculo · Edificio Inteligente', 'Coordinación General del CENAC y Dirección de Cómputo y Comunicaciones. Al poniente de la Secretaría Académica.'],
  [7, 'poi', 94058804, 'POI', 'Patronato de Obras e Instalaciones', 'Al norte del Edificio Inteligente, según el plano de conjunto. Confirma la oficina antes de acudir.', true],
  [9, 'dae', 293807729, 'DAE', 'Dirección de Administración Escolar', 'Av. Instituto Politécnico Nacional 1936, al oriente de ESIME. Para cambio de plantel consulta la convocatoria de la DAE. La DES está en la Secretaría Académica.'],
  [10, 'deportes', 293807734, 'Deportes', 'Dirección de Actividades Deportivas', 'Al sur de la Alberca Olímpica.'],
  [12, 'cocendi', 423031206, 'COCENDI', 'Coordinación de Centros de Desarrollo Infantil'],
  [13, 'esime-zacatenco', 293805619, 'ESIME', 'ESIME Zacatenco · Edificio 1'],
  [14, 'esia-zacatenco', 420417792, 'ESIA', 'ESIA Zacatenco · Edificios 10, 11 y 12'],
  [15, 'esit', 293806675, 'ESIT', 'Escuela Superior de Ingeniería Textil'],
  [16, 'esiqie', 293804731, 'ESIQIE', 'ESIQIE · Edificio 7'],
  [17, 'esfm', 293804733, 'ESFM', 'Escuela Superior de Física y Matemáticas · Edificio 9'],
  [18, 'escom', 753788859, 'ESCOM', 'Escuela Superior de Cómputo · Gobierno'],
  [19, 'encb-zacatenco', 1312941995, 'ENCB', 'ENCB Zacatenco · Edificio 15'],
  [20, 'upiem', 'plano/edificio-04', 'UPIEM', 'UPIEM · Gobierno', 'Posición estimada a partir de la planta de conjunto del IPN.', true],
  [21, 'cidetec', 293808589, 'CIDETEC', 'Centro de Innovación y Desarrollo Tecnológico en Cómputo'],
  [22, 'cic', 293808590, 'CIC', 'Centro de Investigación en Computación'],
  [23, 'cnmn', 293808382, 'CNMN', 'Centro de Nanociencias y Micro y Nanotecnologías'],
  [24, 'cenlex', 293807821, 'CENLEX', 'Centro de Lenguas Extranjeras Zacatenco'],
  [25, 'biblioteca-nacional', 293807730, 'BNCT', 'Biblioteca Nacional de Ciencia y Tecnología Víctor Bravo Ahuja'],
  [26, 'centro-cultural', 293807088, 'El Queso', 'Centro Cultural Jaime Torres Bodet · El Queso'],
  [28, 'cae-esia', 424472084, 'CAE', 'Centro de Apoyo a Estudiantes José Gómez Tagle Martínez'],
  [32, 'planetario', 293807823, 'Planetario', 'Planetario Luis Enrique Erro'],
  [36, 'servicio-medico', 293808122, 'Médico', 'Servicio Médico Central Zacatenco'],
  [46, 'burros', 293808191, 'Burros', 'Burros Blancos · instalaciones'],
  [47, 'cheyennes', 293808112, 'Cheyennes', 'Gimnasio de los Cheyennes'],
  [48, 'ciclopista', 293808377, 'Ciclopista', 'Ciclopista · edificio'],
  [49, 'dojo', 1355849196, 'Dojo', 'Dojo Zacatenco'],
  [52, 'gimnasio', 293807737, 'Gimnasio', 'Gimnasio Central'],
  [53, 'atletismo', 421189792, 'Atletismo', 'Gimnasio de Atletismo'],
  [null, 'tecnopoli', 293808383, 'Tecnópoli', 'Tecnópoli'],
  [null, 'laboratorios', 293804734, 'Pesados', 'ESIME · Laboratorios Pesados'],
  [null, 'edificio-z', 293805608, 'Z', 'Edificio Z · ESIME y ESIQIE'],
  ...[2,3,4,5,6,8].map((n,i) => [null, 'edificio-'+n, [293804631,293804632,293804633,293804634,293804730,293804732][i], String(n), (n < 6 ? 'ESIME' : 'ESIQIE') + ' · Edificio ' + n]),
];
const edificios = lugares.map(([numero, id, via, corto, nombre, nota, aproximado]) => ({
  id, osm: [typeof via === 'number' ? 'way/' + via : via], corto, nombre,
  ...(numero ? {numero} : {}), ...(aproximado ? {aproximado} : {}), ...(nota ? {nota} : {}),
}));
await guardar('correspondencia.json', JSON.stringify({
  fuente: 'Diagnóstico de infraestructura del IPN, pp. 9 y 10, directorio institucional y mapas de las ocho escuelas. Las ubicaciones aproximadas se señalan con ≈. Ver [fuentes y límites](FUENTES.md).',
  edificios, excluir: [{osm:'way/1361614228',motivo:'Parada del transporte público sobre el lindero.'}]
}, null, 2));
const m = await construir(slug, {inventario: {titulo, fuente, elementos: edificios}});
const {xMin,zMin} = m.unidad.plano;
const punto = ([x,z]) => [x-xMin,z-zMin].map(n=>+n.toFixed(1));
const elementos = [], fondo = [];
const zonas = new Map([
  [293807733, [37,'alberca','Alberca','Alberca Olímpica']],
  [1541838606, [41,'tiro','Tiro con arco','Campo de tiro con arco']],
  [168087244, [42,'beisbol','Béisbol','Campo de béisbol']],
  [293808378, [44,'tenis','Tenis','Canchas de tenis']],
  [293808106, [45,'futbol','Futbol rápido','Canchas de futbol rápido']],
  [621732228, [50,'estadio','Estadio','Estadio Wilfrido Massieu · cancha central']],
  [293807732, [null,'plaza-roja','Plaza Roja','Explanada del Centro Cultural']]
]);
for (const s of m.superficies) for (const p of s.poligonos) {
  const poligono = p.exterior.map(punto);
  const zona = zonas.get(Number(s.osm.split('/')[1]));
  if (zona) {
    const [n,id,corto,nombre] = zona;
    elementos.push({id,corto,nombre,tipo:'referencia',altura:0,poligono,etiqueta:punto(centroide(p.exterior)),detalle:n ? 'Referencia '+n+' del diagnóstico del IPN.' : 'Plaza del Centro Cultural Jaime Torres Bodet.'});
  } else fondo.push({tipo:s.tipo === 'plaza' ? 'andador' : s.tipo, poligono});
}
for (const c of m.caminos) {
  const r = c.tipo === 'avenida' ? 4.5 : c.tipo === 'servicio' ? 2.5 : 1.2;
  const borde = d => c.puntos.map(([x,z],i,a) => {
    const [u,v] = a[Math.max(i-1,0)], [w,t] = a[Math.min(i+1,a.length-1)];
    const k = d / (Math.hypot(w-u,t-v)||1);
    return punto([x-(t-v)*k,z+(w-u)*k]);
  });
  fondo.push({tipo:c.tipo==='peatonal'?'andador':'calle',poligono:[...borde(r),...borde(-r).reverse()]});
}
// Un lugar con varios cuerpos (Gobierno de ESCOM, cuatro alrededor de su patio) se elige por el contorno que los envuelve.
function envolvente(puntos) {
  const p=[...puntos].sort((a,b)=>a[0]-b[0]||a[1]-b[1]), cruz=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const media=l=>{const r=[];for(const q of l){while(r.length>1&&cruz(r.at(-2),r.at(-1),q)<=0)r.pop();r.push(q);}return r.slice(0,-1);};
  return [...media(p),...media(p.reverse())];
}
for (const e of m.edificios) for (const p of e.identificado && e.poligonos.length>1 ? [{exterior:envolvente(e.poligonos.flatMap(q=>q.exterior))}] : e.poligonos) {
  const poligono = p.exterior.map(punto);
  const ref = edificios.find(r=>r.id===e.id);
  if (!ref) { fondo.push({tipo:'edificio',poligono}); continue; }
  const detalle = [ref.numero ? 'N.º '+ref.numero+' del plano del IPN.' : 'Referencia de la unidad.',ref.nota,
    ref.aproximado ? 'Identificación aproximada.' : ''].filter(Boolean).join(' ');
  elementos.push({id:e.id,nombre:e.nombre,corto:e.corto+(ref.aproximado?' ≈':''),tipo:'edificio',altura:e.pisos*m.alturaPiso,detalle,poligono,etiqueta:punto(centroide(p.exterior))});
}
for (const [[x,z],[u,v]] of m.entorno.barda.tramos) {
  const k = 0.6 / Math.hypot(u-x, v-z), dx = (z-v)*k, dz = (u-x)*k;
  fondo.push({tipo:'reja', poligono:[[x+dx,z+dz],[u+dx,v+dz],[u-dx,v-dz],[x-dx,z-dz]].map(punto)});
}
// Línea 8 del Trolebús, sus paradas y la estación del Metro. Sólo contexto: no son destinos de la red peatonal.
const t = m.entorno.transporte, cuadro = (x,z,r) => [[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]].map(punto);
for (const l of t.tramos) fondo.push({tipo:'trolebus', poligono:[...l,...[...l].reverse()].map(punto)});
for (const p of t.paradas) fondo.push({tipo:'parada', poligono:cuadro(p.x,p.z,3.5), nombre:'Trolebús · '+p.nombre});
fondo.push({tipo:'metro', poligono:t.metro.estacion.map(punto), texto:'Metro Politécnico', encuadre:true});
for (const e of t.metro.entradas) fondo.push({tipo:'metro', poligono:cuadro(e.x,e.z,5), nombre:e.nombre, encuadre:true});
const mapa = {nombre,titulo,slug,fuente,atribucion:'© colaboradores de OpenStreetMap',urlAtribucion:'https://www.openstreetmap.org/copyright',
  descripcion:'De la Zona Escolar a ESCOM por la Unidad Adolfo López Mateos. Elige un lugar o acerca el plano. El signo ≈ indica una ubicación aproximada.',
  escalaRotulos:2.2,contorno:m.predio[0].map(punto),fondo,elementos};
await guardar('mapa.js','// Generado por construir-croquis.mjs.\nwindow.MAPA_IPN = '+JSON.stringify(mapa)+';');
console.log(elementos.length+' lugares, '+fondo.length+' elementos de fondo');
