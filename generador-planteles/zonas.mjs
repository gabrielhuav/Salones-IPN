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
const cortar = (anillos, eje, c, signo) => anillos.map(a => recortar(a, eje, c, signo)).filter(a => a.length > 2 && area(a) > 1e-6);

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
  const lado = (eje, p = predio.flat().map(q => q[0] * eje[0] + q[1] * eje[1])) => Math.max(...p) - Math.min(...p);
  const filas = Math.max(1, Math.min(total, Math.round(Math.sqrt(total * lado(w) / lado(u)))));
  const pesos = Array.from({length: filas}, (_, i) => Math.floor((i + 1) * total / filas) - Math.floor(i * total / filas));
  // De norte a sur y, en cada franja, de poniente a oriente.
  return franjas(predio, w, pesos).flatMap((franja, i) => franjas(franja, u, Array(pesos[i]).fill(1)))
    .map((poligonos, i) => ({id: `Z${String(i + 1).padStart(2, '0')}`, poligonos}));
}

/** ¿Se tocan dos polígonos? Vértices contenidos o aristas que se cruzan. */
function tocan(a, b) {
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

export function inventariar(maqueta) {
  const arboles = maqueta.entorno?.arbolesObservados?.length ? {fuente: 'Esri World Imagery (estimado)', puntos: maqueta.entorno.arbolesObservados} :
    {fuente: 'OSM', puntos: maqueta.arboles ?? []};
  const punto = a => Array.isArray(a) ? a : a.punto ?? [a.x, a.z];
  return dividir(maqueta.predio).map(z => {
    const enZona = pol => z.poligonos.some(p => tocan(p, pol));
    const edificios = maqueta.edificios.filter(e => e.poligonos.some(p => enZona(p.exterior)));
    return {
      id: z.id,
      superficie: Math.round(suma(z.poligonos)),
      centro: centroide(z.poligonos.reduce((a, b) => area(b) > area(a) ? b : a)).map(r2),
      poligonos: z.poligonos.map(p => p.map(q => q.map(r2))),
      edificios: edificios.map(e => ({id: e.id, nombre: e.nombre, identificado: e.identificado, osm: e.osm, pisos: e.pisos, pisosFuente: e.pisosFuente})),
      superficies: maqueta.superficies.filter(s => s.poligonos.some(p => enZona(p.exterior))).map(s => ({tipo: s.tipo, osm: s.osm})),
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

function tabla(maqueta, zonas, medidas) {
  const celda = t => String(t).replaceAll('|', '\\|'), lista = a => [...new Set(a)].join(', ');
  const contar = a => Object.entries(a.reduce((n, s) => ({...n, [s.tipo]: (n[s.tipo] ?? 0) + 1}), {})).map(([k, v]) => v > 1 ? `${k} ×${v}` : k).join(', ');
  return [`# ${maqueta.unidad.nombre} · 50 zonas`, '',
    `El predio (${medidas.superficie} m²) se reparte en 50 zonas de unos ${medidas.porZona} m², todas dentro del contorno, numeradas de norte a sur y de poniente a oriente. Se genera con \`node generador-planteles/zonas.mjs ${maqueta.unidad.slug}\`.`, '',
    'Las huellas son las que traza OpenStreetMap, sin medidas de campo. Las alturas son aproximadas en todas las zonas (entrepiso supuesto de 3.4 m). Una celda vacía significa que la fuente no traza nada ahí, no que el lugar esté vacío.', '',
    '| Zona | Qué hay | Fuente de la huella | Niveles | Superficies | Caminos | Árboles |', '| --- | --- | --- | --- | --- | ---: | ---: |',
    ...zonas.map(z => `| \`${z.id}\` | ${celda(lista(z.edificios.map(e => e.nombre + (e.identificado || /sin identificar/i.test(e.nombre) ? '' : ' (sin identificar)'))) || '—')} | ${celda(lista(z.edificios.flatMap(e => e.osm).concat(z.superficies.map(s => s.osm)).filter(Boolean)) || '—')} | ${celda(lista(z.edificios.map(e => `${e.pisos} (${e.pisosFuente})`)) || '—')} | ${contar(z.superficies) || '—'} | ${z.caminos} | ${z.arboles} |`), '',
    `Árboles: ${zonas[0].fuenteArboles}.`, ''].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2];
  if (!slug) throw new Error('Indica un plantel.');
  const carpeta = path.join(raiz, `campus-${slug}`), maqueta = JSON.parse(await fs.readFile(path.join(carpeta, 'maqueta.json'), 'utf8'));
  const zonas = inventariar(maqueta), medidas = comprobar(maqueta, zonas);
  if (!process.argv.includes('--comprobar')) {
    await fs.writeFile(path.join(carpeta, 'zonas-50.json'), JSON.stringify({plantel: slug, ...medidas, zonas}, null, 1) + '\n', 'utf8');
    await fs.writeFile(path.join(carpeta, 'ZONAS_50.md'), tabla(maqueta, zonas, medidas), 'utf8');
  }
  console.log(`${slug}: 50 zonas de ~${medidas.porZona} m² dentro del predio; ${zonas.filter(z => z.edificios.length).length} con construcciones, ${zonas.filter(z => z.poligonos.length > 1).length} en más de una pieza`);
}
