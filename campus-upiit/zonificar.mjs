// Divide el predio de un plantel en 50 zonas de la misma superficie, todas dentro del contorno.
// Uso: node campus-upiit/zonificar.mjs           lee campus-upiit/osm.json y escribe campus-upiit/zonas-50.json
//      node campus-upiit/zonificar.mjs <slug> --probar   sólo comprueba el cálculo con otro plantel; no escribe nada
// La cuadrícula normal (5×10 sobre el encuadre) deja zonas fuera del predio cuando el terreno es irregular o está girado.
// Aquí se corta el contorno en franjas de igual superficie, alineadas con el predio, y cada franja en celdas iguales.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, anillosDe, area, centroide, rectanguloMinimo, puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const argumentos = process.argv.slice(2);
const probar = argumentos.includes('--probar');
const slug = argumentos.find(a => !a.startsWith('--')) ?? 'upiit';
if (slug !== 'upiit' && !probar) throw new Error('Para otro plantel usa --probar: este script sólo escribe en campus-upiit.');

const TOTAL = 50;
const redondear = v => Math.round(v * 100) / 100;

/** Conserva la parte del anillo con signo·(coordenada − corte) ≥ 0. */
function medioPlano(anillo, eje, corte, signo) {
  const salida = [];
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length];
    const da = signo * (a[eje] - corte), db = signo * (b[eje] - corte);
    if (da >= 0) salida.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); salida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return salida;
}

/** Parte un anillo en n piezas de igual superficie con cortes perpendiculares al eje. */
function partir(anillo, eje, n) {
  const total = area(anillo), valores = anillo.map(p => p[eje]), piezas = [];
  let resto = anillo;
  for (let k = 1; k < n; k++) {
    let a = Math.min(...valores), b = Math.max(...valores);
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (area(medioPlano(anillo, eje, m, -1)) < total * k / n) a = m; else b = m; }
    piezas.push(medioPlano(resto, eje, a, -1));
    resto = medioPlano(resto, eje, a, 1);
  }
  return [...piezas, resto];
}

const ruta = path.join(aqui, '..', `campus-${slug}`, 'osm.json');
const osm = JSON.parse(await fs.readFile(ruta, 'utf8').catch(() => {
  throw new Error(`Falta ${path.relative(process.cwd(), ruta)}: primero hay que descargar el contorno real (README.md, «Cómo seguir»).`);
}));
const anillos = osm.contornos.flatMap(c => anillosDe(c)?.exteriores ?? []);
if (anillos.length !== 1) throw new Error(`${slug}: se esperaba un solo contorno y hay ${anillos.length}.`);
const lats = anillos[0].map(p => p[0]), lons = anillos[0].map(p => p[1]);
const origen = [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2].map(v => Number(v.toFixed(7)));
const pr = proyeccion(origen);
const predio = anillos[0].map(pr.aModelo);

// Se gira el predio para que sus lados mayores queden alineados con los cortes.
const rect = rectanguloMinimo(predio), ang = rect.angulo * Math.PI / 180, c = Math.cos(ang), s = Math.sin(ang);
const girado = predio.map(([x, z]) => [x * c + z * s, -x * s + z * c]);
const volver = ([u, v]) => [redondear(u * c - v * s), redondear(u * s + v * c)];
const largo = e => Math.max(...girado.map(p => p[e])) - Math.min(...girado.map(p => p[e]));
const mayor = largo(0) >= largo(1) ? 0 : 1;

const zonas = partir(girado, 1 - mayor, 5).flatMap(franja => partir(franja, mayor, 10)).map((pieza, i) => {
  const poligono = pieza.map(volver);
  return {id: `Z${String(i + 1).padStart(2, '0')}`, superficieM2: redondear(area(pieza)), centro: centroide(poligono).map(redondear), poligono};
});

const superficie = area(predio), esperada = superficie / TOTAL;
if (zonas.length !== TOTAL) throw new Error(`Salieron ${zonas.length} zonas.`);
for (const z of zonas) {
  if (Math.abs(z.superficieM2 - esperada) > esperada * 0.01) throw new Error(`${z.id}: ${z.superficieM2} m² no coincide con ${esperada} m².`);
  // Puntos interiores de la zona: ninguno puede caer fuera del predio.
  const xs = z.poligono.map(p => p[0]), zs = z.poligono.map(p => p[1]);
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
    const p = [Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 12, Math.min(...zs) + (Math.max(...zs) - Math.min(...zs)) * j / 12];
    if (puntoEnAnillo(p, z.poligono) && !puntoEnAnillo(p, predio)) throw new Error(`${z.id} sale del predio.`);
  }
}
if (!probar) await fs.writeFile(path.join(aqui, 'zonas-50.json'), JSON.stringify({plantel: slug, baseOsm: osm.baseOsm, licencia: osm.licencia, origen,
  nota: 'x al este y z al sur, en metros, con el mismo origen que maqueta.json.', superficiePredioM2: redondear(superficie), zonas}, null, 1) + '\n', 'utf8');
console.log(`${slug}: 50 zonas de ${redondear(esperada)} m² dentro de un predio de ${redondear(superficie)} m²${probar ? ' (prueba, sin escribir)' : ''}`);
