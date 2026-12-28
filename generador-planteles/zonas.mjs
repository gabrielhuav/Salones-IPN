// Divide el predio de un plantel en 50 zonas de la misma superficie, todas dentro del contorno, y anota qué hay en cada una.
// La cuadrícula 5×10 de la revisión del 23 dic 2026 dejaba zonas fuera del predio; aquí se reparte el polígono, no su recuadro.
// Uso: node generador-planteles/zonas.mjs <slug> [--comprobar]
//   Lee campus-<slug>/maqueta.json y escribe zonas-50.json y ZONAS_50.md. Con --comprobar no escribe nada.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {area, centroide, puntoEnAnillo, rectanguloMinimo} from './geometria.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TOTAL = 50;
const r2 = v => Math.round(v * 100) / 100;

/** Recorte de un anillo al semiplano eje·p ≤ c. */
function recortar(anillo, eje, c, signo) {
  const d = p => signo * (p[0] * eje[0] + p[1] * eje[1] - c), salida = [];
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], da = d(a), db = d(b);
    if (da <= 0) salida.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); salida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return salida;
}
const suma = anillos => anillos.reduce((s, a) => s + area(a), 0);
export const cortar = (anillos, eje, c, signo) => anillos.map(a => recortar(a, eje, c, signo)).filter(a => a.length > 2 && area(a) > 1e-6);

/** Voronoi en metros del modelo. Conserva las fichas y recorta cada región al predio. */
export function porCentros(predio, fichas) {
  return fichas.map(f => {
    const [x, z] = f.centro;
    let poligonos = predio;
    for (const otra of fichas) {
      if (otra === f) continue;
      const [u, v] = otra.centro, dx = u - x, dz = v - z;
      if (Math.hypot(dx, dz) < 1e-6) throw new Error(`Centros repetidos en ${f.id} y ${otra.id}`);
      poligonos = cortar(poligonos, [dx, dz], ((x + u) * dx + (z + v) * dz) / 2, 1);
    }
    return {...f, poligonos};
  });
}

/** Reparte los anillos en franjas perpendiculares al eje cuya superficie es proporcional a cada peso. */
function franjas(anillos, eje, pesos) {
  const total = suma(anillos), peso = pesos.reduce((s, p) => s + p, 0), partes = [];
  let resto = anillos;
  for (const p of pesos.slice(0, -1)) {
    const meta = total * p / peso, v = resto.flat().map(q => q[0] * eje[0] + q[1] * eje[1]);
    let lo = Math.min(...v), hi = Math.max(...v);
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (suma(cortar(resto, eje, m, 1)) < meta) lo = m; else hi = m; }
    partes.push(cortar(resto, eje, hi, 1));
    resto = cortar(resto, eje, hi, -1);
  }
  return [...partes, resto];
}

export function dividir(predio, total = TOTAL) {
  // Con varios contornos, la orientación sale del mayor.
  const mayor = predio.reduce((a, b) => area(b) > area(a) ? b : a), {angulo} = rectanguloMinimo(mayor);
  const t = (((angulo % 90) + 135) % 90 - 45) * Math.PI / 180;   // giro mínimo respecto del norte: -45° a 45°
  const u = [Math.cos(t), Math.sin(t)], w = [-Math.sin(t), Math.cos(t)];
  // Franjas de norte a sur y, en cada una, zonas de poniente a oriente. Se elige la combinación de franjas con las zonas más compactas.
  const cortes = Array.from({length: total + 1}, (_, n) => n === 0 ? null : n === total ? predio : franjas(predio, w, [n, total - n])[0]);
  const entre = (a, b) => { if (!a) return cortes[b]; const c = Math.max(...cortes[a].flat().map(q => q[0] * w[0] + q[1] * w[1])); return cortar(cortes[b], w, c, -1); };
  // Perímetro² / superficie, relativo a un cuadrado; los puentes sin ancho entre pedazos separados también cuentan.
  const compacta = anillos => { const l = anillos.reduce((t, a) => t + a.reduce((n, q, i) => n + Math.hypot(a[(i + 1) % a.length][0] - q[0], a[(i + 1) % a.length][1] - q[1]), 0), 0); return l * l / (16 * suma(anillos)); };
  const MAX = Math.ceil(Math.sqrt(total) * 2.2), costo = [0], mejor = [null];
  for (let b = 1; b <= total; b++) {
    costo[b] = Infinity;
    for (let a = Math.max(0, b - MAX); a < b; a++) {
      const celdas = franjas(entre(a, b), u, Array(b - a).fill(1)), c = costo[a] + celdas.reduce((t, z) => t + compacta(z) ** 2, 0);
      if (c < costo[b]) { costo[b] = c; mejor[b] = {a, celdas}; }
    }
  }
  const zonas = [];
  for (let b = total; b; b = mejor[b].a) zonas.unshift(...mejor[b].celdas);
  return zonas
    .map((poligonos, i) => ({id: `Z${String(i + 1).padStart(2, '0')}`, poligonos}));
}

/** ¿Se tocan dos polígonos? Vértices contenidos o aristas que se cruzan. */
export function tocan(a, b) {
  if (a.some(p => puntoEnAnillo(p, b)) || b.some(p => puntoEnAnillo(p, a))) return true;
  return cruzan(cerrada(a), cerrada(b));
}
const cerrada = a => [...a, a[0]];
const lado3 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function cruzan(l1, l2) {
  for (let i = 1; i < l1.length; i++) for (let j = 1; j < l2.length; j++) {
    const [a, b, c, d] = [l1[i - 1], l1[i], l2[j - 1], l2[j]];
    if (lado3(a, b, c) * lado3(a, b, d) < 0 && lado3(c, d, a) * lado3(c, d, b) < 0) return true;
  }
  return false;
}

const OMITIR = ['personas', 'rotulo', 'cajones', 'faroles', 'macetas'];
/** Anillos que ocupa una pieza de arquitectura.json (ver arquitectura.js), para saber qué zonas toca. */
function contornoPieza(p) {
  if (p.poligono) return p.poligono;
  if (!p.p) return null;
  const m = (p.medidas?.[0] ?? p.lado ?? 2) / 2, [x, z] = p.p;
  return [[x - m, z - m], [x + m, z - m], [x + m, z + m], [x - m, z + m]];
}

export function inventariar(maqueta, pistas = {}) {
  const observados = maqueta.entorno?.arbolesObservados;
  const arboles = observados?.length ? {fuente: maqueta.entorno.fuenteCopas ?? 'Esri World Imagery (estimado)', puntos: observados} : {fuente: 'OSM', puntos: maqueta.arboles ?? []};
  const punto = a => Array.isArray(a) ? a : a.punto ?? [a.x, a.z];
  const piezas = (maqueta.entorno?.arquitectura?.piezas ?? []).filter(p => !OMITIR.includes(p.tipo) && p.certeza !== 'decorativo').map(p => ({p, c: contornoPieza(p)})).filter(q => q.c);
  const extra = (maqueta.entorno?.detallesZonas?.superficiesExtra ?? []).map(x => ({tipo: x.tipo, osm: `zona/${x.id}`, poligonos: [{exterior: x.poligono}]})), superficies = [...maqueta.superficies, ...extra];
  return dividir(maqueta.predio).map(z => {
    const enZona = pol => z.poligonos.some(p => tocan(p, pol));
    const edificios = maqueta.edificios.filter(e => e.poligonos.some(p => enZona(p.exterior)));
    return {
      id: z.id,
      superficie: Math.round(suma(z.poligonos)),
      centro: centroide(z.poligonos.reduce((a, b) => area(b) > area(a) ? b : a)).map(r2),
      poligonos: z.poligonos.map(p => p.map(q => q.map(r2))),
      edificios: edificios.map(e => ({id: e.id, nombre: e.nombre, identificado: e.identificado, osm: e.osm, pisos: e.pisos, pisosFuente: e.pisosFuente, ...(pistas[e.id] ? {pista: pistas[e.id]} : {})})),
      superficies: superficies.filter(s => s.poligonos.some(p => enZona(p.exterior))).map(s => ({tipo: s.tipo, osm: s.osm})),
      piezas: piezas.filter(q => enZona(q.c)).map(({p}) => ({id: p.id, certeza: p.certeza, fuente: p.fuente})),
      caminos: maqueta.caminos.filter(c => c.puntos.some(q => z.poligonos.some(p => puntoEnAnillo(q, p))) || z.poligonos.some(p => cruzan(cerrada(p), c.puntos))).length,
      arboles: arboles.puntos.filter(a => z.poligonos.some(p => puntoEnAnillo(punto(a), p))).length,
      fuenteArboles: arboles.fuente,
    };
  });
}

/** Comprueba el reparto: 50 zonas, misma superficie y ninguna fuera del predio. */
export function comprobar(maqueta, zonas) {
  const total = suma(maqueta.predio), meta = total / TOTAL;
  if (zonas.length !== TOTAL) throw new Error(`Son ${zonas.length} zonas, no ${TOTAL}`);
  let fuera = 0;
  for (const z of zonas) {
    if (Math.abs(z.superficie - meta) > 1 + meta * .005) throw new Error(`${z.id}: ${z.superficie} m², se esperaban ${Math.round(meta)}`);
    for (const p of z.poligonos) {
      // Muestreo interior: cada punto de la zona tiene que caer en el predio.
      const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
        const q = [x0 + (x1 - x0) * i / 12, z0 + (z1 - z0) * j / 12];
        if (puntoEnAnillo(q, p) && !maqueta.predio.some(a => puntoEnAnillo(q, a))) fuera++;
      }
    }
  }
  if (fuera) throw new Error(`${fuera} puntos de zona fuera del predio`);
  const suman = zonas.reduce((s, z) => s + z.superficie, 0);
  if (Math.abs(suman - total) > TOTAL) throw new Error(`Las zonas suman ${suman} m² y el predio mide ${Math.round(total)} m²`);
  return {superficie: Math.round(total), porZona: Math.round(meta)};
}

const FUENTES = [['derivado/', 'huella y altura satelital'], ['overture/', 'huella abierta'], ['way/', 'OSM'], ['relation/', 'OSM'], ['croquis/', 'croquis']];
const origen = id => (FUENTES.find(([k]) => id.startsWith(k)) ?? [0, id])[1];
const CERTEZA = {huella: 'huella', plano: 'plano', satelite: 'satélite a 10 m', foto: 'foto', aproximado: 'aproximado'};
const lista = a => [...new Set(a)].join('; ');
/** Primera frase de la pista y su «posible…», si lo tiene. */
const resumir = p => `${p.split(/[,;.] /)[0].replace(/\.$/, '')} sin identificar${p.match(/Posible ([^.]+)/) ? ` (posible ${p.match(/Posible ([^.]+)/)[1]})` : ''}`;
/** Qué hay, de dónde sale y qué tan firme es, en palabras. */
export function describir(z) {
  const nombres = new Set(); let menores = 0;
  for (const e of z.edificios) { if (/^Construcción menor/.test(e.pista ?? '')) menores++; else nombres.add(e.identificado ? `**${e.nombre}**` : e.pista ? resumir(e.pista) : e.nombre); }
  const grupos = new Map(); for (const p of z.piezas) { const t = p.id.replace(/(-\d+)+$/, '').replaceAll('-', ' '); if (!/ (fondo|tono)$/.test(t) && !grupos.has(t)) grupos.set(t, p.certeza); }
  const canchas = z.superficies.filter(s => s.tipo === 'cancha').length;
  const que = [...nombres, ...(menores ? [menores === 1 ? '1 construcción menor' : `${menores} construcciones menores`] : []), ...grupos.keys(), ...(canchas ? [canchas === 1 ? 'cancha' : `${canchas} canchas`] : []), ...(z.caminos ? ['calles'] : []), ...(z.arboles ? [z.arboles === 1 ? '1 árbol' : `${z.arboles} árboles`] : [])].join('; ');
  const fuente = [...z.edificios.flatMap(e => e.osm.map(origen)), ...(canchas ? ['huella abierta'] : []), ...[...grupos.values()].filter(c => c !== 'aproximado').map(c => CERTEZA[c] ?? c), ...(z.caminos ? ['OSM'] : []), ...(z.arboles ? ['dosel'] : [])];
  const firme = z.edificios.length ? (z.edificios.some(e => !e.identificado) ? 'Planta por fuente; uso, altura y fachada aproximados' : 'Planta por fuente; altura y fachada aproximadas')
    : grupos.size ? ([...grupos.values()].every(c => c === 'huella') ? 'Trazo por fuente' : 'Bordes aproximados') : canchas ? 'Trazo por fuente; deporte supuesto' : z.caminos ? 'Calles por fuente' : z.arboles ? 'Árboles estimados' : 'Sin trazos en las fuentes';
  return {que: que ? que.replace(/^(\**)(.)/, (_, a, b) => a + b.toUpperCase()) : 'Área abierta', fuente: lista(fuente) || '—', firme};
}

function tabla(maqueta, zonas, medidas) {
  const celda = t => String(t).replaceAll('|', '\\|');
  return [`# ${maqueta.unidad.nombre} · 50 zonas`, '',
    `El predio (${medidas.superficie} m²) se reparte en 50 zonas de unos ${medidas.porZona} m², todas dentro del contorno, numeradas de norte a sur y de poniente a oriente. Se genera con \`node generador-planteles/zonas.mjs ${maqueta.unidad.slug}\`.`, '',
    maqueta.unidad.slug === 'zacatenco' ? '**Fuentes.** Las huellas abiertas y las vías son de OpenStreetMap. La planta de UPIEM aporta los elementos plano/. Las copas se estiman con Esri World Imagery. Ver [fuentes](FUENTES.md).' : '**Fuentes.** Huella abierta: Google Open Buildings o Microsoft ML Buildings. Huella: trazo de OSM o huella abierta. Satélite: Sentinel-2. Dosel: altura de copas. Una construcción menor mide 100 m² o menos.', '',
    'Todas las alturas son aproximadas y nada se midió en campo. «Área abierta» significa que las fuentes no trazan nada ahí, no que el lugar esté vacío.', '',
    '| Zona | Qué hay | Fuente | Exacto o aproximado |', '| --- | --- | --- | --- |',
    ...zonas.map(z => { const d = describir(z); return `| \`${z.id}\` | ${celda(d.que)} | ${celda(d.fuente)} | ${d.firme} |`; }), '',
    `Árboles: ${zonas[0].fuenteArboles}. El detalle por elemento está en [zonas-50.json](zonas-50.json).`, ''].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2];
  if (!slug) throw new Error('Indica un plantel.');
  const carpeta = path.join(raiz, `campus-${slug}`), maqueta = JSON.parse(await fs.readFile(path.join(carpeta, 'maqueta.json'), 'utf8'));
  const {pistas} = JSON.parse(await fs.readFile(path.join(carpeta, 'correspondencia.json'), 'utf8').catch(() => '{}'));
  const zonas = inventariar(maqueta, pistas), medidas = comprobar(maqueta, zonas);
  if (!process.argv.includes('--comprobar')) {
    await fs.writeFile(path.join(carpeta, 'zonas-50.json'), JSON.stringify({plantel: slug, ...medidas, zonas}, null, 1) + '\n', 'utf8');
    await fs.writeFile(path.join(carpeta, 'ZONAS_50.md'), tabla(maqueta, zonas, medidas), 'utf8');
  }
  console.log(`${slug}: 50 zonas de ~${medidas.porZona} m² dentro del predio; ${zonas.filter(z => z.edificios.length).length} con construcciones, ${zonas.filter(z => z.poligonos.length > 1).length} en más de una pieza`);
}
