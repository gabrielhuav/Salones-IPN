// Regenera los derivados de la UPIIT: contexto.json, zonas.json, georreferencia.json, la tabla de revisión y Visor_UPIIT_autonomo.html.
// Uso: node campus-upiit/construir.mjs     El GLB y los PNG salen de exportar-nodo.mjs.
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {importaciones} from '../carros/empaquetar.mjs';
import * as T from './trazo.mjs';
import {area, centroide, dentro, distancia, entre, proyeccion} from './geometria.mjs';
import {construirZonas} from './dividir-zonas.mjs';
import {mirada} from './miradas.mjs';

const leer = p => fs.readFile(new URL(p, import.meta.url), 'utf8');
const escribir = (p, t) => fs.writeFile(new URL(p, import.meta.url), t, 'utf8');
const uri = t => 'data:text/javascript;base64,' + Buffer.from(t.replace(/\r\n/g, '\n')).toString('base64');
const red = v => Math.round(v * 10) / 10;

export function georreferencia(osm) {
  const pr = proyeccion(T.ORIGEN), {xMin, xMax, zMin, zMax, pxPorMetro} = T.PLANO, g = (x, z) => pr.aGrados([x, z]).map(v => +v.toFixed(10));
  return {descripcion: `${T.NOMBRE} · proyección local equirectangular desde el origen; geometría de OpenStreetMap y Google Open Buildings, sin levantamiento.`, plano: 'plano_2d.png', ancho: (xMax - xMin) * pxPorMetro, alto: (zMax - zMin) * pxPorMetro, metrosPorUnidad: 1,
    superiorIzquierda: g(xMin, zMin), superiorDerecha: g(xMax, zMin), inferiorIzquierda: g(xMin, zMax),
    calibracion: {metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. Las huellas se proyectan con la misma fórmula, así que el plano y el GLB coinciden con los datos por construcción.', origen: T.ORIGEN, encuadre: T.PLANO, base: osm.fuente, independiente: false, incertidumbreAbsolutaMetros: null, advertencia: 'La exactitud depende del trazado de las bases abiertas. No se contrastó con imagen aérea ni con medidas de campo.'}};
}

/** Calles, vecinos, áreas verdes y copas de alrededor. Sólo para el visor. */
export function contexto(osm, veg) {
  const pr = proyeccion(T.ORIGEN), P = e => e.puntos.map(p => pr.aModelo(p).map(red)), cerca = p => p.some(q => Math.hypot(q[0] + 20, q[1]) < 190);
  const ANCHO = {primary: 7.5, tertiary: 7, residential: 6.5, unclassified: 6, service: 4.5}, propios = new Set([...T.EDIFICIOS.map(e => e.osm), T.CALLE.osm]);
  const calles = [], verdes = [], camellones = [], vecinos = [], estacionamientos = [], cruces = [], semaforos = [], rejas = [], fuentes = [], orden = {undefined: 0, 'Google Open Buildings': 1, 'Microsoft ML Buildings': 2};
  const puntos = [];
  for (const e of osm.elementos) {
    const p = P(e), t = e.etiquetas; if (!cerca(p) || propios.has(e.osm)) continue;
    if (ANCHO[t.highway]) calles.push({ancho: ANCHO[t.highway], nombre: t.name && t.name !== '.' ? t.name : '', puntos: p});
    else if (t.infra === 'parking' || (t.amenity === 'parking' && p.length > 3)) estacionamientos.push(p.slice(0, -1));
    else if (t.infra) puntos.push([t.infra, p[0]]);
    else if (t.leisure === 'garden') camellones.push(p.slice(0, -1));
    else if (t.leisure === 'park' || t.amenity === 'grave_yard') verdes.push(p.slice(0, -1));
  }
  for (const e of osm.elementos.filter(e => e.etiquetas.building).sort((a, b) => orden[a.etiquetas.source] - orden[b.etiquetas.source])) {
    const p = P(e).slice(0, -1); if (!cerca(p) || propios.has(e.osm) || p.filter(q => dentro(q, T.PREDIO)).length || area(p) < 12) continue;
    if (vecinos.some(v => dentro(centroide(p), v) || dentro(centroide(v), p) || p.some(q => dentro(q, v)))) continue;
    vecinos.push(p);
  }
  // Una «construcción» con la fuente pública dentro es una mancha de pavimento, no un edificio.
  for (const [k, q] of puntos) if (k === 'fountain') { const i = vecinos.findIndex(v => dentro(q, v)); if (i >= 0) vecinos.splice(i, 1); }
  // Cruces y rejas toman el giro y el ancho de la calle que pasa por su punto.
  for (const [clase, q] of puntos) {
    if (clase === 'traffic_signals') { semaforos.push(q); continue; } if (clase === 'fountain') { fuentes.push(q); continue; }
    let m = null; for (const c of calles) c.puntos.slice(1).forEach((b, i) => { const a = c.puntos[i], l = distancia(a, b) || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l)), d = distancia(q, entre(a, b, t)); if (!m || d < m.d) m = {d, ancho: c.ancho, giro: +Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(3)}; });
    if (m && m.d < 1) (clase === 'crossing' ? cruces : clase === 'gate' ? rejas : []).push({punto: q, giro: m.giro, ancho: m.ancho});
  }
  // Un tronco no puede caer en el arroyo, en un edificio ni en el predio.
  const enCalle = q => !camellones.some(c => dentro(q, c)) && calles.some(c => c.puntos.some((a, i) => { const b = c.puntos[i + 1]; if (!b) return false; const l = distancia(a, b) || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l)); return distancia(q, entre(a, b, t)) < c.ancho / 2 + 0.4; }));
  const copas = veg.copas.filter(q => !dentro(q, T.PREDIO) && !enCalle(q) && !vecinos.some(v => dentro(q, v)));
  return {nota: 'Derivado de osm.json y vegetacion.json. Sólo lo usa el visor; no se exporta.', calles, camellones, verdes, estacionamientos, cruces, semaforos, rejas, fuentes, vecinos, copas};
}

const num = n => n.toLocaleString('es-MX');
const DE = {gobierno: 'OSM; IPN; Esri', norte: 'OSM', oriente: 'Google; Esri', 'menor-noreste': 'Google', 'patio-poniente': 'Microsoft; Esri', explanada: 'IPN', 'patio-maniobras': 'IPN', estacionamiento: 'IPN', 'acceso-vehicular': 'OSM', caseta: 'IPN', agora: 'IPN; Esri', domo: 'IPN'};
/** Clase de una zona: 'huella' si tiene un edificio o el acceso trazado en una base abierta; 'nombrada' si sólo hay espacios que una fuente nombra; 'sin-dato' si nada más se conoce el lindero. */
// Una pieza cuenta para la clase si ocupa al menos 20 m² de la zona: una esquina de 4 m² no la vuelve «con huella».
export const MINIMO_M2 = 20;
export const clase = z => { const e = z.elementos.filter(q => q.m2 >= MINIMO_M2); return e.some(q => q.precision === 'dato') ? 'huella' : e.length ? 'nombrada' : 'sin-dato'; };
export const CLASES = {huella: 'Con huella', nombrada: 'Lugar aproximado', 'sin-dato': 'Sin dato'};
export function tabla(zonas) {
  return ['| Zona | Qué hay | Qué se modeló | Fuente | Certeza | Qué falta |', '| --- | --- | --- | --- | --- | --- |', ...zonas.map(z => {
    const m = z.elementos.map(e => `${e.nombre}${e.precision === 'aproximado' ? ' ≈' : ''} ${num(e.m2)} m²`); if (z.copas) m.push(`${z.copas} copas`); if (z.sinCobertura_m2 > 20) m.push(`suelo sin confirmar ${num(z.sinCobertura_m2)} m²`);
    const f = [...new Set(z.elementos.flatMap(e => DE[e.id].split('; ')))]; if (z.copas) f.push('Meta/WRI');
    return `| ${z.id} | **${z.nombre}.** ${z.descripcion} | ${m.join('; ')} | ${f.join(', ') || 'OSM (lindero)'} | ${CLASES[clase(z)]} | ${z.falta} |`;
  })].join('\n');
}

export async function visorAutonomo(datos) {
  const html = await leer('index.html'), mapa = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, imports = {};
  for (const [nombre, ruta] of Object.entries(mapa)) imports[nombre] = uri((await leer(ruta)).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/, "'texture-utils'"));
  imports['texture-utils'] = uri(await leer('../campus-escom/vendor/TextureUtils.js')); Object.assign(imports, importaciones(uri)); // carros/
  const texturas = {}; for (const t of ['asfalto', 'concreto']) texturas[t] = 'data:image/jpeg;base64,' + (await fs.readFile(new URL(`../campus-escom/texturas/${t}.jpg`, import.meta.url))).toString('base64');
  const app = (await leer('app.js')).replace(/\r\n/g, '\n'), J = o => JSON.stringify(o).replaceAll('<', '\\u003c');
  const salida = html.replace(/\r\n/g, '\n').replace(/<!-- Abierto como archivo[\s\S]*?<\/script>\n/, () => '').replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({imports})}</script>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};window.UPIIT_EMBEBIDO=${J(datos)};</script>\n<script type="module">${app}</script>`);
  if (salida.includes('data-solo-servido') || salida.includes('src="app.js"')) throw new Error('El visor autónomo conserva piezas del visor servido');
  return salida;
}
export async function derivados() {
  const osm = JSON.parse(await leer('osm.json')), vegetacion = JSON.parse(await leer('vegetacion.json')), zonas = (await construirZonas()).map(z => ({...z, clase: clase(z), aPie: mirada(z, vegetacion.copas)}));
  return {vegetacion, contexto: contexto(osm, vegetacion), zonas: {nota: '50 zonas de igual superficie dentro del predio. m2 son metros cuadrados en planta dentro de la zona. aPie es la cámara a nivel de piso.', zonas}, geo: georreferencia(osm)};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const {geo, ...datos} = await derivados(), lista = (n, l) => `  "${n}": [\n${l.map(x => '    ' + JSON.stringify(x)).join(',\n')}\n  ]`;
  await escribir('zonas.json', `{\n  "nota": ${JSON.stringify(datos.zonas.nota)},\n${lista('zonas', datos.zonas.zonas)}\n}\n`);
  await escribir('contexto.json', `{\n  "nota": ${JSON.stringify(datos.contexto.nota)},\n${['calles', 'camellones', 'verdes', 'estacionamientos', 'cruces', 'semaforos', 'rejas', 'fuentes', 'vecinos', 'copas'].map(k => lista(k, datos.contexto[k])).join(',\n')}\n}\n`);
  await escribir('georreferencia.json', JSON.stringify(geo, null, 2) + '\n');
  const v = await visorAutonomo(datos); await escribir('Visor_UPIIT_autonomo.html', v);
  const rev = await leer('REVISION_50_ZONAS.md').catch(() => null);
  if (rev) await escribir('REVISION_50_ZONAS.md', rev.replace(/<!-- tabla -->[\s\S]*<!-- \/tabla -->/, () => `<!-- tabla -->\n${tabla(datos.zonas.zonas)}\n<!-- /tabla -->`));
  const c = datos.zonas.zonas.reduce((s, z) => ({...s, [z.clase]: (s[z.clase] ?? 0) + 1}), {});
  console.log(`50 zonas ${JSON.stringify(c)}, ${datos.contexto.vecinos.length} vecinos, visor ${(v.length / 1e6).toFixed(1)} MB.`);
}
