// Divide el predio en 50 zonas de igual superficie, todas dentro del contorno: 10 franjas de poniente a oriente y 5 zonas por franja.
// Los cortes van alineados con el bulevar. Lista qué cae en cada zona. Las escribe construir.mjs; ejecutado solo, las imprime.
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import * as T from './trazo.mjs';
import {area, banda, dentro, recortar} from './geometria.mjs';
import {FICHAS} from './fichas-zonas.mjs';

const red = v => Math.round(v * 10) / 10;
// Dirección del lindero del bulevar: del vértice sur (−73.3, 93.4) al (93.0, −13.1).
const [A, B] = [T.PREDIO[1], T.PREDIO[3]], l = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
const girar = ([x, z]) => [x * U[0] + z * U[1], -x * U[1] + z * U[0]], volver = ([u, v]) => [u * U[0] - v * U[1], u * U[1] + v * U[0]];

/** Corta un anillo en n partes de igual superficie, perpendiculares al eje. */
function partir(anillo, eje, n) {
  const v = anillo.map(p => p[eje]), S = area(anillo), r = []; let resto = anillo;
  for (let k = 1; k < n; k++) {
    let [a, b] = [Math.min(...v), Math.max(...v)];
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (area(recortar(anillo, eje, m, -1)) < S * k / n) a = m; else b = m; }
    r.push(recortar(resto, eje, a, -1)); resto = recortar(resto, eje, a, 1);
  }
  return [...r, resto];
}
export function dividir(predio = T.PREDIO, columnas = 10, filas = 5) {
  return partir(predio.map(girar), 0, columnas).flatMap((franja, c) => partir(franja, 1, filas).map((z, f) => ({id: `Z${String(c * filas + f + 1).padStart(2, '0')}`, franja: c + 1, fila: f + 1, contorno: z.map(volver)})));
}

const circulo = ([x, z], r) => Array.from({length: 32}, (_, i) => [x + r * Math.cos(i / 16 * Math.PI), z + r * Math.sin(i / 16 * Math.PI)]);
export const cajaGirada = ([x, z], a, b, g) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * Math.cos(g) - v * Math.sin(g), z + u * Math.sin(g) + v * Math.cos(g)]);
/** Piezas del trazo con su contorno. Las de arriba tapan a las de abajo al medir. */
export const ELEMENTOS = [
  {...T.AGORA, tipo: 'plaza', p: circulo(T.AGORA.centro, T.AGORA.radio)},
  ...T.EDIFICIOS.map(e => ({...e, tipo: e.plataforma ? 'plaza' : 'edificio', p: e.contorno})),
  {...T.CASETA, tipo: 'menor', p: cajaGirada(T.CASETA.centro, 5, 2.2, T.CASETA.giro)},
  {...T.CALLE, tipo: 'camino', p: banda(T.CALLE.puntos, T.CALLE.ancho)},
  ...T.SUPERFICIES.map(e => ({...e, tipo: 'superficie', p: e.contorno})),
];

export async function construirZonas() {
  const {copas} = JSON.parse(await fs.readFile(new URL('./vegetacion.json', import.meta.url), 'utf8')), PASO = 0.25;
  return dividir().map(z => {
    const xs = z.contorno.map(p => p[0]), zs = z.contorno.map(p => p[1]), cuenta = new Map(); let n = 0, libre = 0, sx = 0, sz = 0;
    for (let x = Math.min(...xs) + PASO / 2; x < Math.max(...xs); x += PASO) for (let y = Math.min(...zs) + PASO / 2; y < Math.max(...zs); y += PASO) {
      if (!dentro([x, y], z.contorno)) continue;
      n++; sx += x; sz += y;
      const e = ELEMENTOS.find(q => dentro([x, y], q.p)); if (e) cuenta.set(e.id, (cuenta.get(e.id) ?? 0) + 1); else libre++;
      if (Math.hypot(x - T.DOMO.centro[0], y - T.DOMO.centro[1]) < T.DOMO.radio) cuenta.set('domo', (cuenta.get('domo') ?? 0) + 1);
    }
    const S = area(z.contorno), m2 = k => Math.round(k / n * S), base = new Map([...ELEMENTOS, T.DOMO].map(e => [e.id, e]));
    const elementos = [...cuenta].map(([id, k]) => ({id, nombre: base.get(id).nombre, tipo: base.get(id).tipo ?? 'domo', precision: base.get(id).precision, m2: m2(k)})).filter(e => e.m2 >= 3).sort((a, b) => b.m2 - a.m2);
    const ficha = FICHAS[z.id] ?? ['', ''];
    return {id: z.id, nombre: ficha[0], descripcion: ficha[1], falta: ficha[2] ?? '', franja: z.franja, fila: z.fila, m2: Math.round(S), centro: [red(sx / n), red(sz / n)], contorno: z.contorno.map(p => p.map(red)), copas: copas.filter(p => dentro(p, z.contorno)).length,
      sinCobertura_m2: m2(libre), construido_m2: elementos.filter(e => e.tipo === 'edificio').reduce((s, e) => s + e.m2, 0), elementos};
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { console.log('predio', area(T.PREDIO).toFixed(0), 'contorno OSM', area(T.CONTORNO_OSM).toFixed(0)); for (const z of await construirZonas()) console.log(z.id, z.m2, 'copas', z.copas, 'centro', z.centro.join(), 'sin cobertura', z.sinCobertura_m2, z.elementos.map(e => `${e.id}:${e.m2}`).join(' ')); }
