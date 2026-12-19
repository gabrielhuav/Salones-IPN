// Construye campus-<slug>/maqueta.json y campus-<slug>/georreferencia.json a partir de:
//   campus-<slug>/osm.json            extracto de OpenStreetMap (descargar-osm.mjs)
//   campus-<slug>/correspondencia.json identificación de cada huella con el inventario del croquis
// Uso: node generador-planteles/construir-maqueta.mjs <slug>   (o «todos»)
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {proyeccion, anillosDe, area, centroide, puntoEnAnillo, recortarZ, recortarPolilinea} from './geometria.mjs';
import {barda as calcularBarda, superficieEntre, arbolesIlustrativos, canchas as calcularCanchas, cajones as calcularCajones} from './entorno.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8'));

export const ALTURA_PISO = 3.4;           // entrepiso estimado, el mismo que ESCOM
export const ACENTO_IPN = '#741d3c';      // guinda del selector web de mapas del IPN
const MARGEN = 12;                        // metros alrededor del predio en el plano
const LADO_MAXIMO = 2400;                 // píxeles del lado mayor del PNG

const redondear = v => Math.round(v * 100) / 100;
const aModeloRedondeado = pr => p => pr.aModelo(p).map(redondear);

function clasificar(t) {
  if (t.building === 'roof') return {grupo: 'cubierta'};
  if (t.building || t['building:part']) return {grupo: 'edificio'};
  if (t.leisure === 'pitch') return {grupo: 'superficie', tipo: 'cancha'};
  if (t.leisure === 'track') return {grupo: 'superficie', tipo: 'pista'};
  if (t.leisure === 'swimming_pool') return {grupo: 'superficie', tipo: 'alberca'};
  if (['garden', 'park'].includes(t.leisure) || ['grass', 'meadow', 'village_green', 'recreation_ground', 'forest'].includes(t.landuse) ||
      ['grassland', 'scrub', 'wood'].includes(t.natural)) return {grupo: 'superficie', tipo: 'jardin'};
  if (['parking', 'bicycle_parking', 'motorcycle_parking'].includes(t.amenity)) return {grupo: 'superficie', tipo: 'estacionamiento'};
  if (t['area:highway'] || (t.highway && t.area === 'yes')) return {grupo: 'superficie', tipo: 'plaza'};
  if (['footway', 'pedestrian', 'path', 'steps', 'living_street'].includes(t.highway)) return {grupo: 'camino', tipo: 'peatonal'};
  if (t.highway === 'service') return {grupo: 'camino', tipo: 'servicio'};
  if (t.natural === 'tree_row') return {grupo: 'arboles'};
  return null;
}

function poligonosDe(elemento, aModelo) {
  const anillos = anillosDe(elemento);
  if (!anillos) return null;
  const interiores = anillos.interiores.map(a => a.map(aModelo));
  return anillos.exteriores.map(exterior => {
    const ext = exterior.map(aModelo);
    return {exterior: ext, interiores: interiores.filter(h => puntoEnAnillo(h[0], ext))};
  });
}

function nivelesOsm(t) {
  const n = Number.parseFloat(t['building:levels']);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

async function inventarioCroquis(slug) {
  const ctx = {window: {}};
  vm.runInNewContext(await fs.readFile(path.join(raiz, `campus-${slug}`, 'mapa.js'), 'utf8'), ctx);
  return ctx.window.MAPA_IPN;
}

export async function construir(slug) {
  const plantel = planteles[slug];
  if (!plantel) throw new Error(`Plantel desconocido: ${slug}`);
  const carpeta = path.join(raiz, `campus-${slug}`);
  const osm = JSON.parse(await fs.readFile(path.join(carpeta, 'osm.json'), 'utf8'));
  const corr = JSON.parse(await fs.readFile(path.join(carpeta, 'correspondencia.json'), 'utf8').catch(() => '{}'));
  const croquis = await inventarioCroquis(slug);
  const delCroquis = new Map(croquis.elementos.map(e => [e.id, e]));

  // Origen: centro del recuadro de los contornos, en grados.
  const todos = osm.contornos.flatMap(c => anillosDe(c)?.exteriores.flat() ?? []);
  const lats = todos.map(p => p[0]), lons = todos.map(p => p[1]);
  const origen = [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2].map(v => Number(v.toFixed(7)));
  const pr = proyeccion(origen);
  const aModelo = aModeloRedondeado(pr);
  const predio = osm.contornos.flatMap(c => anillosDe(c)?.exteriores ?? []).map(a => a.map(aModelo));
  const dentro = p => predio.some(a => puntoEnAnillo(p, a));

  const excluidos = new Map((corr.excluir ?? []).map(e => [e.osm, e.motivo]));
  const asignados = new Map();
  for (const e of corr.edificios ?? []) {
    if (!delCroquis.has(e.id) && !e.fueraDelCroquis) throw new Error(`${slug}: el croquis no tiene el id ${e.id}`);
    for (const id of e.osm) {
      // Una huella sólo puede repartirse entre varios IDs si cada parte declara su recorte.
      if (asignados.has(id) && !(e.recorteLat && asignados.get(id).recorteLat)) throw new Error(`${slug}: ${id} está asignado dos veces`);
      asignados.set(id, e);
    }
  }

  const porOsm = new Map(osm.elementos.map(e => [e.osm, e]));
  const edificios = [];
  const superficies = [];
  const caminos = [];
  const arboles = [];
  const caminosCompletos = [];

  for (const e of corr.edificios ?? []) {
    const poligonos = [];
    const niveles = [];
    for (const id of e.osm) {
      const fuente = porOsm.get(id);
      if (!fuente) throw new Error(`${slug}: ${id} no está en osm.json`);
      let partes = poligonosDe(fuente, aModelo) ?? [];
      if (e.recorteLat) {
        // [latitud sur, latitud norte] → franja de z en metros (z crece hacia el sur).
        const [latSur, latNorte] = e.recorteLat;
        const zMin = pr.aModelo([latNorte, origen[1]])[1], zMax = pr.aModelo([latSur, origen[1]])[1];
        partes = partes.map(p => ({exterior: recortarZ(p.exterior, zMin, zMax), interiores: []})).filter(p => p.exterior.length >= 3);
      }
      poligonos.push(...partes);
      niveles.push(nivelesOsm(fuente.etiquetas));
    }
    if (!poligonos.length) throw new Error(`${slug}: ${e.id} quedó sin huella`);
    const pisosOsm = niveles.find(n => n);
    const pisos = e.pisos ?? pisosOsm ?? 2;
    edificios.push({
      id: e.id,
      nombre: e.nombre ?? delCroquis.get(e.id)?.nombre ?? e.id,
      corto: e.corto ?? delCroquis.get(e.id)?.corto ?? '',
      tipo: e.tipo ?? 'edificio',
      identificado: true,
      osm: e.osm,
      pisos,
      pisosFuente: e.pisosFuente ?? (pisosOsm ? `building:levels=${pisosOsm} en OSM` : 'Estimado; sin dato de niveles'),
      ...(e.nota ? {nota: e.nota} : {}),
      ...(e.incluye ? {incluye: e.incluye} : {}),
      ...(e.recorteLat ? {recorteLat: e.recorteLat} : {}),
      poligonos,
    });
  }

  for (const elemento of osm.elementos) {
    if (asignados.has(elemento.osm) || excluidos.has(elemento.osm)) continue;
    if (elemento.punto) {
      const p = aModelo(elemento.punto);
      if (elemento.etiquetas.natural === 'tree' && dentro(p)) arboles.push(p);
      continue;
    }
    const clase = clasificar(elemento.etiquetas);
    if (!clase) continue;
    const t = elemento.etiquetas;
    if (clase.grupo === 'camino' || clase.grupo === 'arboles') {
      if (!elemento.puntos) continue;
      const puntos = elemento.puntos.map(aModelo);
      if (clase.grupo === 'arboles') {
        for (let i = 1; i < puntos.length; i++) {
          const [a, b] = [puntos[i - 1], puntos[i]];
          const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let d = 0; d < largo; d += 8) {
            const p = [redondear(a[0] + (b[0] - a[0]) * d / largo), redondear(a[1] + (b[1] - a[1]) * d / largo)];
            if (dentro(p)) arboles.push(p);
          }
        }
        continue;
      }
      caminosCompletos.push({tipo: clase.tipo, puntos});
      // Sólo lo que queda dentro del predio: el tramo se corta justo en el borde para que no sobresalga del suelo.
      for (const tramo of recortarPolilinea(puntos, predio)) caminos.push({tipo: clase.tipo, osm: elemento.osm, puntos: tramo});
      continue;
    }
    const poligonos = poligonosDe(elemento, aModelo);
    if (!poligonos) continue;
    const enPredio = poligonos.filter(p => dentro(centroide(p.exterior)));
    if (!enPredio.length) continue;
    if (clase.grupo === 'superficie') {
      const cesped = clase.tipo === 'cancha' && ['grass', 'artificial_turf'].includes(t.surface);
      const deporte = clase.tipo === 'cancha' && t.sport ? {deporte: t.sport} : {};
      superficies.push({tipo: clase.tipo, osm: elemento.osm, ...(cesped ? {cesped} : {}), ...deporte, poligonos: enPredio});
      continue;
    }
    // Construcciones de OSM sin identificar en el croquis: se dibujan, pero sin nombre del plantel.
    if (corr.soloIdentificados && clase.grupo === 'edificio') continue;
    const pisosOsm = nivelesOsm(t);
    // Sin dato de niveles: dos pisos estimados, o uno si la construcción mide menos de 150 m².
    const pisosEstimados = enPredio.reduce((s, p) => s + area(p.exterior), 0) < 150 ? 1 : 2;
    edificios.push({
      id: `osm-${elemento.osm.replace('/', '-')}`,
      nombre: t.name ? `${t.name} (nombre en OSM)` : 'Construcción sin identificar',
      corto: '',
      tipo: clase.grupo,
      identificado: false,
      osm: [elemento.osm],
      pisos: clase.grupo === 'cubierta' ? 1 : (pisosOsm ?? pisosEstimados),
      pisosFuente: clase.grupo === 'cubierta' ? 'Cubierta ligera' : (pisosOsm ? `building:levels=${pisosOsm} en OSM` : (pisosEstimados === 1 ? 'Estimado; construcción de menos de 150 m²' : 'Estimado; sin dato de niveles')),
      poligonos: enPredio,
    });
  }

  // Superficies que sólo trae el croquis, colocadas por su relación con dos huellas de OSM (entorno.mjs, superficieEntre).
  for (const sc of corr.superficiesDelCroquis?.lista ?? []) {
    const [a, b] = sc.entre.map(id => edificios.find(e => e.id === id));
    if (!a || !b) throw new Error(`${slug}: ${sc.id} cita un edificio que no está en la maqueta`);
    const poligono = superficieEntre(a, b, sc.tramo);
    if (poligono) superficies.push({tipo: sc.tipo, osm: `croquis/${sc.id}`, delCroquis: true, poligonos: [poligono]});
  }

  // Encuadre del plano: el predio y las construcciones identificadas, con margen, en múltiplos de 5 m.
  const puntosEncuadre = [...predio.flat(), ...edificios.filter(e => e.identificado).flatMap(e => e.poligonos.flatMap(p => p.exterior))];
  const xs = puntosEncuadre.map(p => p[0]), zs = puntosEncuadre.map(p => p[1]);
  const abajo = v => Math.floor(v / 5) * 5, arriba = v => Math.ceil(v / 5) * 5;
  const plano = {xMin: abajo(Math.min(...xs) - MARGEN), xMax: arriba(Math.max(...xs) + MARGEN), zMin: abajo(Math.min(...zs) - MARGEN), zMax: arriba(Math.max(...zs) + MARGEN)};
  const ladoMayor = Math.max(plano.xMax - plano.xMin, plano.zMax - plano.zMin);
  plano.pxPorMetro = [4, 3, 2].find(p => p * ladoMayor <= LADO_MAXIMO) ?? 1;
  const ancho = (plano.xMax - plano.xMin) * plano.pxPorMetro;
  const alto = (plano.zMax - plano.zMin) * plano.pxPorMetro;

  // Entorno derivado con reglas fijas (entorno.mjs): aproximaciones marcadas como tales.
  // Sin barda cuando el plantel no tiene contorno propio en OSM (polígono de trabajo dentro de una unidad abierta, como Zacatenco).
  const barda = plantel.sinBarda || plantel.poligono ? null : calcularBarda(predio, caminosCompletos);
  const ilustrativos = arbolesIlustrativos({predio, superficies, edificios, caminos, arbolesOsm: arboles, accesos: barda?.accesos ?? []});
  const entorno = {
    nota: 'Derivado de la geometría de OSM con reglas fijas, sin imagen aérea ni visita: la barda, los árboles ilustrativos, las líneas de juego y los cajones son aproximaciones.',
    barda,
    arbolesIlustrativos: ilustrativos,
    canchas: calcularCanchas(superficies),
    cajones: calcularCajones(superficies, edificios),
  };

  const maqueta = {
    version: 2,
    unidad: {nombre: plantel.nombre, titulo: croquis.titulo, slug, glb: plantel.glb, acento: ACENTO_IPN, origen, plano},
    alturaPiso: ALTURA_PISO,
    fuentes: {
      osm: {base: osm.baseOsm, licencia: osm.licencia},
      croquis: croquis.fuente,
      nota: 'Huellas, superficies y caminos derivados de OpenStreetMap (ODbL). Nombres e IDs del croquis del plantel. Alturas de un entrepiso estimado de 3.4 m. Sin levantamiento de campo.',
      ...(plantel.nota ? {predio: plantel.nota} : {}),
    },
    predio,
    edificios: edificios.sort((a, b) => Number(b.identificado) - Number(a.identificado) || a.id.localeCompare(b.id, 'es', {numeric: true})),
    superficies,
    caminos,
    arboles,
    entorno,
    excluidos: [...excluidos].map(([osmId, motivo]) => ({osm: osmId, motivo})),
  };

  const esquina = (x, z) => pr.aGrados([x, z]).map(v => Number(v.toFixed(10)));
  const georreferencia = {
    descripcion: `${plantel.nombre} · proyección local equirectangular desde el origen; geometría de OpenStreetMap, sin levantamiento.`,
    plano: 'plano_2d.png',
    ancho,
    alto,
    metrosPorUnidad: 1,
    superiorIzquierda: esquina(plano.xMin, plano.zMin),
    superiorDerecha: esquina(plano.xMax, plano.zMin),
    inferiorIzquierda: esquina(plano.xMin, plano.zMax),
    calibracion: {
      metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. Las huellas se proyectan desde OSM con la misma fórmula, así que el plano y el GLB coinciden con OSM por construcción.',
      origen,
      encuadre: plano,
      baseOsm: osm.baseOsm,
      independiente: false,
      incertidumbreAbsolutaMetros: null,
      advertencia: 'La exactitud depende del trazado de OSM, que no se contrastó con imagen ni con medidas de campo. No hereda la incertidumbre de ESCOM.',
    },
  };

  await fs.writeFile(path.join(carpeta, 'maqueta.json'), JSON.stringify(maqueta, null, 1) + '\n', 'utf8');
  await fs.writeFile(path.join(carpeta, 'georreferencia.json'), JSON.stringify(georreferencia, null, 2) + '\n', 'utf8');
  const identificados = edificios.filter(e => e.identificado).length;
  console.log(`${slug}: ${edificios.length} construcciones (${identificados} del croquis), ${superficies.length} superficies, ` +
    `${caminos.length} tramos, ${arboles.length} árboles OSM + ${ilustrativos.length} ilustrativos, ${barda?.accesos.length ?? 0} accesos, ` +
    `${entorno.cajones.reduce((n, c) => n + c.plazas.length, 0)} cajones · PNG ${ancho}×${alto} (${plano.pxPorMetro} px/m)`);
  return maqueta;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pedido = process.argv[2];
  if (!pedido) throw new Error('Indica un plantel o «todos».');
  for (const slug of pedido === 'todos' ? Object.keys(planteles) : [pedido]) await construir(slug);
}
