// La ESCOM del plano general. Huellas, pisos, superficies, andadores, reja y puertas salen de campus-escom con su propia
// georreferencia; aquí no se vuelve a trazar nada. El detalle en 3D lo arma generar-escom-3d.mjs con las mismas coordenadas.
import {readFileSync} from 'node:fs';
import {proyeccion, puntoEnAnillo, centroide} from '../generador-planteles/geometria.mjs';
import {distAnillo} from '../generador-planteles/entorno.mjs';
import {distSegmento} from '../generador-planteles/puertas-ipn.mjs';
import {modelToGeo} from '../campus-escom/route-space.js';
import {tramosReja} from '../campus-escom/reja-escom.js';
import {PUERTAS} from '../campus-escom/accesos-escom.js';
import {CAMINO} from '../campus-escom/calles-escom.js';

const leer = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const r2 = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 1e4) / 1e4;
export const FUENTE = 'campus-escom (campus_editado.json y georreferencia.json)';
/** Marco del CIC en campus-escom/cic-escom.js: u a lo largo de las alas y v hacia el sur. */
const cic = (u, v) => [-103.2 + .8987 * u - .4384 * v, 135.41 + .4384 * u + .8987 * v];
const CIC = [[-46, -16], [57, -16], [57, 64], [36, 64], [36, 74], [-4, 74], [-4, 85], [-46, 85]].map(q => cic(...q));
/** Ids del conjunto. Gobierno conserva «escom», que es el destino del plano, de las rutas y de la app. */
export const ID = {GOB: 'escom', 1: 'escom-1', 2: 'escom-2', 3: 'escom-3', 4: 'escom-4', 5: 'escom-5', LAB: 'escom-laboratorios', AUD: 'escom-auditorio', CAF: 'escom-cafeteria', CAFE: 'escom-barra-de-cafe'};

/** Transformación afín de los metros de ESCOM a los del conjunto: [x, z] → [x, z]. `m`: [xx, xz, x0, zx, zz, z0]. */
export function aConjunto(origen) {
  const geo = leer('../campus-escom/georreferencia.json'), {aModelo} = proyeccion(origen);
  const en = (x, z) => { const {lat, lon} = modelToGeo(x, z, geo); return aModelo([lat, lon]); };
  // Con puntos lejanos el redondeo de modelToGeo no pesa.
  const k = 1000, o = en(0, 0), u = en(k, 0), v = en(0, k), m = [(u[0] - o[0]) / k, (v[0] - o[0]) / k, o[0], (u[1] - o[1]) / k, (v[1] - o[1]) / k, o[1]];
  const f = ([x, z]) => [m[0] * x + m[1] * z + m[2], m[3] * x + m[4] * z + m[5]];
  f.m = m; f.giro = Math.atan2(m[3], m[0]);
  return f;
}

/** Todo lo que el conjunto necesita de ESCOM, ya en sus metros. */
export function trazoEscom(origen) {
  const E = leer('../campus-escom/campus_editado.json'), a = aConjunto(origen), S = E.metersPerPixel;
  const px = ([u, v], dx = 0, dz = 0) => a([(u - 895) * S + dx, (v - 390) * S + dz]).map(r2), poligono = l => ({exterior: l.map(q => px(q)), interiores: []});
  const gira = ([x, z]) => { const c = Math.cos(a.giro), s = Math.sin(a.giro); return [r4(x * c - z * s), r4(x * s + z * c)]; };
  const sitio = E.site.map(q => px(q)), zonaCic = CIC.map(q => a(q).map(r2)), andador = CAMINO.andador.map(q => a(q).map(r2));
  // Gobierno tiene cuatro cuerpos alrededor de su patio: cada uno es una parte de la misma construcción.
  const edificios = E.buildings.map(b => ({id: ID[b.id], clave: b.id, nombre: b.id === 'GOB' ? undefined : 'ESCOM · ' + b.name, pisos: b.floors,
    poligonos: b.polygons.map(p => ({exterior: p.map(q => px(q, b.offsetX || 0, b.offsetZ || 0)), interiores: []}))}));
  if (edificios.some(e => !e.id)) throw Error('ESCOM tiene un edificio nuevo: dale un id en campus-zacatenco/escom.mjs');
  const superficie = (tipo, id, l) => ({tipo, osm: 'escom/' + id, propia: true, poligonos: [poligono(l)]});
  return {
    sitio, zonaCic, andador, edificios,
    /** Dentro de lo que ESCOM dibuja con su propio detalle: el predio, el CIC con su estacionamiento y el andador al Metro. */
    cubre: (p, k = 0) => puntoEnAnillo(p, sitio) || puntoEnAnillo(p, zonaCic) || (k > 0 && (distAnillo(p, sitio) < k || distAnillo(p, zonaCic) < k)) || andador.slice(1).some((b, i) => distSegmento(p, andador[i], b) < 4 + k),
    enPredio: (p, k = 0) => puntoEnAnillo(p, sitio) || (k > 0 && distAnillo(p, sitio) < k),
    superficies: [
      ...E.lawns.map((l, i) => superficie('jardin', 'jardin-' + (i + 1), l)),
      ...E.studyAreas.map(q => superficie('jardin', 'estudio-' + q.id, q.polygon)),
      ...E.parkingPolygons.map(q => superficie('estacionamiento', q.id, q.polygon)),
      ...E.plazas.map(q => superficie('plaza', q.id, q.polygon)),
      ...E.courts.map((l, i) => superficie('cancha', 'cancha-' + (i + 1), l)),
    ],
    caminos: [...E.walkways.map((l, i) => ({tipo: 'peatonal', osm: 'escom/andador-' + (i + 1), propia: true, puntos: l.map(q => px(q))})),
      {tipo: 'peatonal', osm: 'escom/andador-al-metro', propia: true, puntos: andador}],
    rejas: tramosReja(E).map(t => t.map(q => a(q).map(r2))),
    puertas: PUERTAS.map(p => ({...p, id: 'ESCOM-' + p.id, centro: a(p.centro).map(r2), a: a(p.a).map(r2), b: a(p.b).map(r2), dentro: gira(p.dentro),
      ...(p.caseta ? {caseta: [p.caseta].flat().map(c => { const [x, z] = a([c.x, c.z]).map(r2); return {...c, x, z, giro: r4(c.giro + a.giro)}; })} : {}),
      ...(p.pluma ? {pluma: (([x, z]) => ({...p.pluma, x, z, giro: r4(p.pluma.giro + a.giro)}))(a([p.pluma.x, p.pluma.z]).map(r2))} : {}),
      vigilantes: (p.vigilantes ?? []).map(([x, z, g]) => [...a([x, z]).map(r2), r4(g + a.giro)])})),
  };
}

/** Cambia en la maqueta la ESCOM de OpenStreetMap por la de campus-escom. Se llama antes de colocar las rejas. */
export function integrarEscom(m) {
  const t = trazoEscom(m.unidad.origen), detalle = leer('escom-detallada.json');
  const vieja = m.edificios.find(e => e.id === 'escom');
  m.edificios = m.edificios.filter(e => e.id !== 'escom' && !t.enPredio(centroide(e.poligonos[0].exterior)));
  const nuevos = t.edificios.map(({clave, ...e}) => ({...(clave === 'GOB' ? vieja : {corto: '', tipo: 'edificio', identificado: false, osm: []}), ...e, nombre: e.nombre ?? vieja.nombre,
    pisosFuente: 'Inventario de ESCOM · ' + FUENTE, fuenteHuella: FUENTE, propia: true}));
  m.edificios.push(...nuevos);
  m.edificios.find(e => e.id === 'cic').propia = true;
  m.edificios.sort((a, b) => Number(b.identificado) - Number(a.identificado) || a.id.localeCompare(b.id, 'es', {numeric: true}));
  const fuera = new Set(m.superficies.filter(s => s.poligonos.every(p => t.cubre(centroide(p.exterior)))).map(s => s.osm));
  m.superficies = [...m.superficies.filter(s => !fuera.has(s.osm)), ...t.superficies];
  // Los andadores de OSM dentro de ESCOM ceden a los suyos. Los carriles se conservan para el tráfico, sin dibujarse dos veces.
  const caminos = [];
  for (const c of m.caminos) {
    const partes = partir(c.puntos, p => t.cubre(p, c.tipo === 'servicio' ? 9 : 2));
    for (const [puntos, dentro] of partes) if (!dentro) caminos.push({...c, puntos}); else if (c.tipo !== 'peatonal') caminos.push({...c, propia: true, puntos});
  }
  m.caminos = [...caminos, ...t.caminos];
  m.arboles = m.arboles.filter(p => !t.cubre(p, 1));
  const e = m.entorno;
  e.arbolesObservados = e.arbolesObservados.filter(p => !t.cubre(p, 1.5));
  e.canchas = e.canchas.filter(c => !fuera.has(c.osm));
  e.cajones = [...e.cajones.filter(c => !fuera.has(c.osm)).map(c => ({...c, plazas: c.plazas.filter(p => !t.cubre(p))})), {osm: 'escom/estacionamientos', propia: true, ocupacion: .8, rayas: [], plazas: detalle.plazas}];
  e.escuelaDetallada = {archivo: 'escom-detallada.json', nota: detalle.nota, sinDetalle: detalle.sinDetalle, huecos: detalle.huecos};
  return t;
}

/** Donde ESCOM dibuja su calle, el conjunto conserva sus carriles para el tráfico y la línea del Trolebús, sin otra capa de asfalto. */
export function despejarCalles(m) {
  const {calles} = leer('escom-detallada.json'), enCalle = ([x, z]) => [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([i, j]) => calles[Math.floor((z + j) / 2)]?.some(([a, b]) => (x + i) / 2 >= a && (x + i) / 2 < b + 1));
  m.caminos = m.caminos.flatMap(c => c.tipo === 'avenida' && !c.propia ? partir(c.puntos, enCalle).map(([puntos, dentro]) => ({...c, ...(dentro ? {propia: true} : {}), puntos})) : [c]);
  const t = m.entorno.transporte; if (t) t.asfalto = t.tramos.flatMap(l => partir(l, enCalle).filter(([, d]) => !d).map(([p]) => p));
}

/** Parte una polilínea donde entra o sale de `dentro`: [[puntos, dentro?]…]. */
function partir(l, dentro) {
  const q = [l[0]], salida = []; for (let i = 1; i < l.length; i++) { const n = Math.ceil(Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) / 1.5); for (let k = 1; k <= n; k++) q.push([0, 1].map(j => r2(l[i - 1][j] + (l[i][j] - l[i - 1][j]) * k / n))); q.at(-1).vertice = true; }
  let tramo = [q[0]], en = dentro(q[0]);
  for (const p of q.slice(1)) { const d = dentro(p); if (d !== en) { tramo.push(p); salida.push([tramo, en]); tramo = [p]; en = d; } else if (p.vertice) tramo.push(p); }
  if (tramo.at(-1) !== q.at(-1)) tramo.push(q.at(-1)); if (tramo.length > 1) salida.push([tramo, en]);
  return salida.length === 1 ? [[l, salida[0][1]]] : salida.map(([t, d]) => [t.map(p => [p[0], p[1]]), d]);
}
