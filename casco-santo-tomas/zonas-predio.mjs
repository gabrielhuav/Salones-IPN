// Divide un predio en N zonas de igual superficie, todas dentro del lindero.
// La cuadrícula de 5 × 10 sobre el recuadro deja zonas fuera del predio cuando el terreno es irregular;
// aquí se corta el polígono en mitades sucesivas, siempre a lo largo de su lado mayor.
// Sirve en unidades del croquis (mapa.js) y en metros (maqueta.json). Sin dependencias.
import {area, centroide} from '../generador-planteles/geometria.mjs';

/** Parte del anillo con coordenada `eje` menor o igual que `corte` (lado = 1) o mayor o igual (lado = −1). */
function semiplano(anillo, eje, corte, lado) {
  const salida = [];
  const d = p => (corte - p[eje]) * lado;
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length];
    const da = d(a), db = d(b);
    if (da >= 0) salida.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
      const t = da / (da - db);
      salida.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return salida;
}

function partir(anillo, n) {
  if (n === 1) return [anillo];
  const lado = eje => Math.max(...anillo.map(p => p[eje])) - Math.min(...anillo.map(p => p[eje]));
  const eje = lado(0) >= lado(1) ? 0 : 1;
  const n1 = Math.floor(n / 2);
  const meta = area(anillo) * n1 / n;
  let bajo = Math.min(...anillo.map(p => p[eje])), alto = Math.max(...anillo.map(p => p[eje]));
  for (let i = 0; i < 60; i++) {
    const medio = (bajo + alto) / 2;
    if (area(semiplano(anillo, eje, medio, 1)) < meta) bajo = medio; else alto = medio;
  }
  return [...partir(semiplano(anillo, eje, alto, 1), n1), ...partir(semiplano(anillo, eje, alto, -1), n - n1)];
}

/** predios: anillos separados del plantel. Reparte las N zonas según la superficie de cada uno. */
export function dividirPredio(predios, n = 50) {
  const total = predios.reduce((s, a) => s + area(a), 0);
  const cuotas = predios.map(a => n * area(a) / total);
  const cupo = cuotas.map(c => Math.max(1, Math.floor(c)));
  const orden = cuotas.map((c, i) => [c - Math.floor(c), i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; cupo.reduce((s, c) => s + c, 0) < n; i++) cupo[orden[i % orden.length][1]]++;
  const zonas = predios.flatMap((anillo, predio) => partir(anillo, cupo[predio]).map(z => ({predio, anillo: z, area: area(z), centro: centroide(z)})));
  // Numeración de lectura: por franjas de arriba abajo y de izquierda a derecha.
  const franja = Math.sqrt(total / n);
  zonas.sort((a, b) => a.predio - b.predio || Math.floor(a.centro[1] / franja) - Math.floor(b.centro[1] / franja) || a.centro[0] - b.centro[0]);
  return zonas.map((z, i) => ({id: 'Z' + String(i + 1).padStart(2, '0'), ...z}));
}
