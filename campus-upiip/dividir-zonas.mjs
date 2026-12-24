// Divide el predio en 50 zonas de igual superficie, todas dentro del contorno: 10 franjas de poniente a oriente, 5 zonas por franja.
// Lista qué elementos del trazo caen en cada una. Las escribe construir.mjs; ejecutado solo, las imprime.
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import * as T from './trazo.mjs';
import {area, banda, centroide, dentro, huellas, recortarCaja, suavizar} from './geometria.mjs';
import {FICHAS} from './fichas-zonas.mjs';

const red = v => Math.round(v * 10) / 10;
function buscar(f, meta, a, b) { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) < meta) a = m; else b = m; } return (a + b) / 2; }

export function dividir(predio, columnas = 10, filas = 5) {
  const xs = predio.map(p => p[0]), [x0, x1] = [Math.min(...xs), Math.max(...xs)], total = area(predio), G = 1e4;
  const cx = [x0, ...Array.from({length: columnas - 1}, (_, i) => buscar(x => area(recortarCaja(predio, [x0, x, -G, G])), total * (i + 1) / columnas, x0, x1)), x1], zonas = [];
  // Los cortes entre filas siguen el sesgo del predio: cada franja se corta donde junta su quinta parte.
  for (let f = 0; f < filas; f++) for (let c = 0; c < columnas; c++) {
    const tira = recortarCaja(predio, [cx[c], cx[c + 1], -G, G]), zs = tira.map(p => p[1]), [z0, z1] = [Math.min(...zs), Math.max(...zs)], a = area(tira);
    const corte = k => (k === 0 ? z0 : k === filas ? z1 : buscar(z => area(recortarCaja(tira, [-G, G, z0, z])), a * k / filas, z0, z1));
    zonas.push({id: `Z${String(f * columnas + c + 1).padStart(2, '0')}`, fila: f + 1, columna: c + 1, contorno: recortarCaja(tira, [-G, G, corte(f), corte(f + 1)])});
  }
  return zonas;
}

/** Superficie común entre un polígono y una zona convexa. */
function comun(p, zona) {
  let r = p; const c = centroide(zona);
  for (let i = 0; i < zona.length && r.length > 2; i++) {
    const [a, b] = [zona[i], zona[(i + 1) % zona.length]], lado = q => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), s = Math.sign(lado(c)), n = [];
    for (let j = 0; j < r.length; j++) { const [p1, p2] = [r[j], r[(j + 1) % r.length]], [d1, d2] = [s * lado(p1), s * lado(p2)]; if (d1 >= 0) n.push(p1); if (d1 * d2 < 0) { const t = d1 / (d1 - d2); n.push([p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t]); } }
    r = n;
  }
  return r.length > 2 ? area(r) : 0;
}

export async function construirZonas() {
  const veg = JSON.parse(await fs.readFile(new URL('./vegetacion.json', import.meta.url), 'utf8'));
  const vagon = (() => { const {centro: [x, z], largo: l, ancho: a} = T.VAGON; return [[x - l / 2, z - a / 2], [x + l / 2, z - a / 2], [x + l / 2, z + a / 2], [x - l / 2, z + a / 2]]; })();
  const elementos = [
    ...T.EDIFICIOS.map(e => ({id: e.id, nombre: e.nombre, tipo: 'edificio', precision: e.precision, p: huellas(e)})),
    {id: T.VAGON.id, nombre: T.VAGON.nombre, tipo: 'singular', precision: T.VAGON.precision, p: [vagon]},
    ...T.MENORES.map(e => ({id: e.id, nombre: e.nombre, tipo: 'menor', precision: e.precision, p: [e.contorno]})),
    {id: 'patio-reja', nombre: T.PATIO_REJA.nombre, tipo: 'menor', precision: T.PATIO_REJA.precision, p: [T.PATIO_REJA.contorno]},
    {id: T.FUTBOL7.id, nombre: T.FUTBOL7.nombre, tipo: 'cancha', precision: 'medido', p: [T.FUTBOL7.contorno]},
    {id: T.SOFTBOL.id, nombre: T.SOFTBOL.nombre, tipo: 'cancha', precision: 'medido', p: [[T.SOFTBOL.home, ...T.SOFTBOL.jardin]]},
    ...T.SUPERFICIES.map(e => ({id: e.id, nombre: e.nombre, tipo: e.tipo === 'concreto' ? 'superficie' : 'cancha', precision: e.precision, p: [e.contorno]})),
    ...T.ANDADORES.map(e => { const s = suavizar(e.puntos, 6), b = banda(s, e.ancho), n = s.length; return {id: e.id, nombre: e.nombre, tipo: 'andador', precision: e.precision, p: Array.from({length: n - 1}, (_, i) => [b[i], b[i + 1], b[2 * n - 2 - i], b[2 * n - 1 - i]])}; }),
    {id: 'acceso', nombre: 'Acceso principal', tipo: 'acceso', precision: T.ACCESO.precision, p: [(([x, z], a) => [[x - 3, z - a], [x + 0.3, z - a], [x + 0.3, z + a], [x - 3, z + a]])(T.ACCESO.centro, T.ACCESO.ancho / 2)]},
  ];
  const contorno = a => a.map(p => p.map(red));
  return dividir(T.PREDIO).map(z => {
    const elem = elementos.map(e => ({id: e.id, nombre: e.nombre, tipo: e.tipo, precision: e.precision, m2: Math.round(e.p.reduce((s, p) => s + comun(p, z.contorno), 0))})).filter(e => e.m2 >= 6).sort((a, b) => b.m2 - a.m2);
    const arboles = veg.arboles.filter(p => dentro(p, z.contorno)).length, S = area(z.contorno), ficha = FICHAS[z.id];
    const suma = t => elem.filter(e => t.includes(e.tipo)).reduce((s, e) => s + e.m2, 0);
    return {id: z.id, nombre: ficha?.[0] ?? '', descripcion: ficha?.[1] ?? '', precision: ficha?.[2] ?? '', fila: z.fila, columna: z.columna, m2: Math.round(S), centro: centroide(z.contorno).map(red), contorno: contorno(z.contorno), arboles, construido_m2: suma(['edificio', 'menor', 'singular']), elementos: elem};
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const z of await construirZonas()) console.log(z.id, z.m2, 'copas', z.arboles, 'centro', z.centro.join(), z.elementos.map(e => `${e.id}:${e.m2}`).join(' '));
