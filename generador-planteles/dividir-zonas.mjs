// Divide el predio de un plantel en 50 zonas de igual superficie, todas dentro del contorno, y lista qué hay en cada una.
// Escribe campus-<slug>/zonas.json. No marca ninguna zona como revisada: eso lo registra quien la revisa.
// Uso: node generador-planteles/dividir-zonas.mjs <slug> [--zonas 50] [--imprimir]
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {area, recortarZ, puntoEnAnillo} from './geometria.mjs';

const girar = anillo => anillo.map(([x, z]) => [z, x]);
const recortar = (anillos, [x0, x1, z0, z1]) => anillos
  .map(a => recortarZ(a, z0, z1)).filter(a => a.length > 2)
  .map(a => girar(recortarZ(girar(a), x0, x1))).filter(a => a.length > 2);
const superficie = anillos => anillos.reduce((s, a) => s + area(a), 0);
const redondear = v => Math.round(v * 100) / 100;

/** Valor de t en [a, b] donde la función creciente f alcanza la meta. */
function buscar(f, meta, a, b) {
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) < meta) a = m; else b = m; }
  return (a + b) / 2;
}

/**
 * Bandas de poniente a oriente apiladas de norte a sur; cada banda se corta en zonas de la misma superficie.
 * El número de zonas por banda es el que las deja más parecidas a un cuadrado.
 */
export function dividir(predio, total = 50) {
  const xs = predio.flat().map(p => p[0]), zs = predio.flat().map(p => p[1]);
  const [xMin, xMax, zMin, zMax] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const meta = superficie(predio) / total;
  const zonas = [];
  let z0 = zMin, faltan = total;
  while (faltan > 0) {
    const banda = z => superficie(recortar(predio, [xMin, xMax, z0, z]));
    let mejor = null;
    for (let n = 1; n <= faltan; n++) {
      const z1 = n === faltan ? zMax : buscar(banda, n * meta, z0, zMax);
      const desvio = Math.abs(Math.log((z1 - z0) ** 2 / meta));
      if (!mejor || desvio < mejor.desvio) mejor = {n, z1, desvio};
    }
    // Una última banda muy delgada se une a la anterior.
    const resto = faltan - mejor.n;
    if (resto && (zMax - mejor.z1) < (mejor.z1 - z0) / 2) mejor = {n: faltan, z1: zMax};
    let x0 = xMin;
    for (let k = 0; k < mejor.n; k++) {
      const x1 = k === mejor.n - 1 ? xMax : buscar(x => superficie(recortar(predio, [x0, x, z0, mejor.z1])), meta, x0, xMax);
      zonas.push({limites: [x0, x1, z0, mejor.z1], anillos: recortar(predio, [x0, x1, z0, mejor.z1])});
      x0 = x1;
    }
    z0 = mejor.z1;
    faltan -= mejor.n;
  }
  return zonas.map((z, i) => ({id: `Z${String(i + 1).padStart(2, '0')}`, ...z, area: superficie(z.anillos)}));
}

/** Elementos de la maqueta que caen en una zona, por superficie en común o por algún punto dentro. */
function contenido(maqueta, zona) {
  const [x0, x1, z0, z1] = zona.limites;
  const enZona = ([x, z]) => x >= x0 && x < x1 && z >= z0 && z < z1 && zona.anillos.some(a => puntoEnAnillo([x, z], a));
  const comparte = poligonos => superficie(recortar(poligonos.map(p => p.exterior), zona.limites)) >= 1;
  // Los caminos se muestrean cada metro para no perder tramos que cruzan sin vértices dentro.
  const cruza = puntos => puntos.some((p, i) => {
    if (!i) return enZona(p);
    const a = puntos[i - 1], n = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1])) || 1;
    return Array.from({length: n}, (_, k) => (k + 1) / n).some(t => enZona([a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t]));
  });
  const arboles = [...maqueta.arboles, ...(maqueta.entorno?.arbolesObservados ?? [])];
  return {
    edificios: maqueta.edificios.filter(e => comparte(e.poligonos)).map(e => e.id),
    superficies: maqueta.superficies.filter(s => comparte(s.poligonos)).map(s => ({tipo: s.tipo, osm: s.osm})),
    caminos: maqueta.caminos.filter(c => cruza(c.puntos)).map(c => ({tipo: c.tipo, osm: c.osm})),
    arboles: arboles.filter(p => enZona(p)).length,
  };
}

export function zonasDe(maqueta, total = 50) {
  const zonas = dividir(maqueta.predio, total);
  return {
    plantel: maqueta.unidad.slug,
    metodo: 'Bandas de norte a sur cortadas de poniente a oriente en zonas de igual superficie, recortadas al predio. Límites en metros locales (x al este, z al sur).',
    superficiePredio: redondear(superficie(maqueta.predio)),
    zonas: zonas.map(z => {
      const xs = z.anillos.flat().map(p => p[0]), zs = z.anillos.flat().map(p => p[1]);
      const [xMin, xMax, zMin, zMax] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)].map(redondear);
      return {id: z.id, limites: {xMin, xMax, zMin, zMax}, superficie: redondear(z.area), poligonos: z.anillos.map(a => a.map(p => p.map(redondear))), contenido: contenido(maqueta, z)};
    }),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const {values, positionals: [slug]} = parseArgs({allowPositionals: true, options: {zonas: {type: 'string', default: '50'}, imprimir: {type: 'boolean', default: false}}});
  if (!slug) throw new Error('Indica un plantel.');
  const total = Number(values.zonas);
  if (!Number.isInteger(total) || total < 1) throw new Error('--zonas debe ser un entero positivo.');
  const carpeta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', `campus-${slug}`);
  const salida = zonasDe(JSON.parse(await fs.readFile(path.join(carpeta, 'maqueta.json'), 'utf8')), total);
  if (values.imprimir) console.log(JSON.stringify(salida, null, 1));
  else await fs.writeFile(path.join(carpeta, 'zonas.json'), JSON.stringify(salida, null, 1) + '\n', 'utf8');
  console.error(`${slug}: ${salida.zonas.length} zonas de ${redondear(salida.superficiePredio / total)} m² dentro del predio (${salida.superficiePredio} m²)`);
}
