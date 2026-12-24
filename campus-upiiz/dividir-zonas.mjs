// Divide el predio de un plantel en 50 zonas de igual superficie, todas dentro del contorno, y lista qué hay en cada una.
// Escribe campus-<slug>/zonas.json. No marca ninguna zona como revisada: eso lo registra quien la revisa.
// Uso: node campus-upiiz/dividir-zonas.mjs upiiz [--zonas 50] [--imprimir]
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {area, centroide, recortarZ, puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const girar = anillo => anillo.map(([x, z]) => [z, x]);
const recortar = (anillos, [x0, x1, z0, z1]) => anillos
  .map(a => recortarZ(a, z0, z1)).filter(a => a.length > 2)
  .map(a => girar(recortarZ(girar(a), x0, x1))).filter(a => a.length > 2);
const superficie = anillos => anillos.reduce((s, a) => s + area(a), 0);
const redondear = v => Math.round(v * 100) / 100;

/** ¿La forma es de una sola pieza? Se comprueba con una rejilla de 2 m. */
function unida(anillos) {
  const xs = anillos.flat().map(p => p[0]), zs = anillos.flat().map(p => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), P = 2;
  const n = Math.ceil((Math.max(...xs) - x0) / P), m = Math.ceil((Math.max(...zs) - z0) / P), libres = new Set();
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (anillos.some(a => puntoEnAnillo([x0 + (i + .5) * P, z0 + (j + .5) * P], a))) libres.add(j * n + i);
  const total = libres.size, cola = [libres.values().next().value]; let vistas = 0;
  libres.delete(cola[0]);
  while (cola.length) {
    const k = cola.pop(), i = k % n; vistas++;
    for (const q of [i ? k - 1 : -1, i < n - 1 ? k + 1 : -1, k - n, k + n]) if (libres.delete(q)) cola.push(q);
  }
  return vistas > 0.98 * total;
}

/**
 * Parte el predio en dos una y otra vez, siempre en proporción al número de zonas de cada lado, hasta tener `total` zonas de
 * igual superficie. Corta el lado más largo; si eso deja una zona en dos pedazos, prueba el otro sentido.
 */
export function dividir(predio, total = 50) {
  const caja = a => { const xs = a.flat().map(p => p[0]), zs = a.flat().map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; };
  const zonas = [];
  (function partir(anillos, n) {
    const [x0, x1, z0, z1] = caja(anillos);
    if (n === 1) { zonas.push({limites: [x0, x1, z0, z1], anillos, area: superficie(anillos)}); return; }
    const n1 = Math.floor(n / 2), meta = superficie(anillos) * n1 / n;
    const cortar = enX => {
      const lado = t => recortar(anillos, enX ? [x0, t, z0, z1] : [x0, x1, z0, t]);
      let a = enX ? x0 : z0, b = enX ? x1 : z1;
      for (let i = 0; i < 50; i++) { const t = (a + b) / 2; if (superficie(lado(t)) < meta) a = t; else b = t; }
      return [lado(a), recortar(anillos, enX ? [a, x1, z0, z1] : [x0, x1, a, z1])];
    };
    const largo = x1 - x0 >= z1 - z0, opciones = [largo, !largo].map(cortar);
    const [primera, segunda] = opciones.find(o => o.every(unida)) ?? opciones[0];
    partir(primera, n1); partir(segunda, n - n1);
  })(predio, total);
  return zonas.map((z, i) => ({id: `Z${String(i + 1).padStart(2, '0')}`, ...z}));
}

/** Elementos de la maqueta que caen en una zona, por superficie en común o por algún punto dentro. */
function contenido(maqueta, zona) {
  const [x0, x1, z0, z1] = zona.limites;
  const enZona = ([x, z]) => x >= x0 && x <= x1 && z >= z0 && z <= z1 && zona.anillos.some(a => puntoEnAnillo([x, z], a));
  // Superficie en común de unos 4 m² o más, contada en una rejilla de 1 m.
  const rejilla = []; for (let x = x0 + .5; x < x1; x++) for (let z = z0 + .5; z < z1; z++) if (enZona([x, z])) rejilla.push([x, z]);
  const comparte = poligonos => rejilla.filter(q => poligonos.some(p => puntoEnAnillo(q, p.exterior) && !(p.interiores ?? []).some(h => puntoEnAnillo(q, h)))).length >= 4;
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
    piezas: (maqueta.entorno?.arquitectura?.piezas ?? []).filter(p => p.id !== 'suelo-base' && p.tipo !== 'rotulo')
      .filter(p => (p.poligono ? comparte([{exterior: p.poligono, interiores: p.huecos}]) : p.eje ? cruza(p.eje) : p.p && enZona(p.p))).map(p => p.id),
    accesos: (maqueta.entorno?.barda?.accesos ?? []).filter(a => [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([u, v]) => enZona([a.x + u, a.z + v]))).map(a => a.tipo),
    arboles: arboles.filter(p => enZona(p)).length,
  };
}

export function zonasDe(maqueta, total = 50) {
  const zonas = dividir(maqueta.predio, total);
  return {
    plantel: maqueta.unidad.slug,
    metodo: 'El predio se parte en dos una y otra vez hasta tener zonas de igual superficie, todas de una pieza y dentro del contorno. Límites en metros locales (x al este, z al sur).',
    superficiePredio: redondear(superficie(maqueta.predio)),
    zonas: zonas.map(z => {
      const xs = z.anillos.flat().map(p => p[0]), zs = z.anillos.flat().map(p => p[1]);
      const [xMin, xMax, zMin, zMax] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)].map(redondear);
      return {id: z.id, limites: {xMin, xMax, zMin, zMax}, superficie: redondear(z.area), centro: centroide(z.anillos.reduce((a, b) => (area(b) > area(a) ? b : a))).map(redondear), poligonos: z.anillos.map(a => a.map(p => p.map(redondear))), contenido: contenido(maqueta, z)};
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
  else await fs.writeFile(path.join(carpeta, 'zonas.json'), JSON.stringify(salida, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]') + '\n', 'utf8');
  console.error(`${slug}: ${salida.zonas.length} zonas de ${redondear(salida.superficiePredio / total)} m² dentro del predio (${salida.superficiePredio} m²)`);
}
