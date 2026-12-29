// Ejes de las calles que rodean a ESCOM, en X/Z del modelo. build.mjs escribe con esto calles-escom.js.
// Sale de campus-zacatenco/red-osm.json (OpenStreetMap, ODbL 1.0) con la calibración de georreferencia.json: ninguna calle se trazó sobre imágenes.
import fs from 'node:fs/promises';

/** [nombre, puntos por los que pasa]: cada punto se ajusta al nodo de OSM más cercano y se sigue la calle entre ellos. */
const EJES = {
  oriente: [[-278, -86.4], [-181.6, -122.2], [-47.3, -184.3], [104.6, -112.6], [154.5, -81.1], [291.1, -43.1]],       // Av. Mendizábal → Av. Juan de Dios Bátiz
  poniente: [[289.6, -59.8], [161.5, -95.2], [48.2, -176.2], [-4.6, -203.1], [-84.4, -208.3], [-230.3, -145.8]],       // Av. Bátiz → Av. Mendizábal
  mendizabalOriente: [[-47.3, -184.3], [-4.6, -203.1], [49, -226.7]],
  mendizabalPoniente: [[32.6, -261.7], [-45.8, -226.1], [-84.4, -208.3]],
  retornoPoniente: [[60.1, -147.1], [70.1, -161.7]],
  retornoOriente: [[154.5, -81.1], [161.5, -95.2]],
  corredor: [[154.5, -81.1], [146, -66.6], [119, -7.8], [39, 160.6], [31.6, 175.7], [-1.9, 160], [-133.1, 100.3], [-178.4, 185.7]], // Corredor Computacional IPN
};
// La punta norte de la reja del modelo cae sobre la calzada de OSM. La reja no se mueve: es la calle la que se abre ahí hacia el camellón.
const NODOS_PUNTA = [[-22.28, -179.88], [27.35, -166.5]], DESVIO = [3.9, -183.6];
export const conDesvio = l => { const i = l.findIndex((p, k) => k && NODOS_PUNTA.every((q, j) => Math.hypot(l[k - 1 + j][0] - q[0], l[k - 1 + j][1] - q[1]) < .1)); return i > 0 ? [...l.slice(0, i), DESVIO, ...l.slice(i)] : l; };
/** Superficies vecinas de OSM (campus-zacatenco/osm.json): canchas y estacionamiento de pasto al oriente, y lugar de motos junto al estacionamiento. */
const SUPERFICIES = {'way/293808669': 'cancha', 'way/293808670': 'cancha', 'way/552987135': 'cancha', 'way/424472060': 'pasto', 'way/1301458236': 'motos'};
const VIAL = /^(primary|secondary|tertiary|residential|unclassified|service|living_street|trunk)(_link)?$/;

export async function callesEscom() {
  const lee = async p => JSON.parse(await fs.readFile(new URL(p, import.meta.url), 'utf8'));
  const geo = await lee('./georreferencia.json'), osm = await lee('../campus-zacatenco/red-osm.json');
  const [[xe, xn], [ze, zn], [ce, cn]] = geo.calibracion.matrizAfinEsteNorte, o = geo.calibracion.origen, R = 6378137, rad = Math.PI / 180, D = xe * zn - xn * ze;
  const M = ([lat, lon]) => { const e = (lon - o[1]) * rad * R * Math.cos(o[0] * rad) - ce, n = (lat - o[0]) * rad * R - cn; return [(e * zn - n * ze) / D, (n * xe - e * xn) / D].map(v => Math.round(v * 100) / 100); };
  const P = {}, red = {}, d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
  for (const v of osm.vias) { if (!VIAL.test(v.highway || '')) continue;
    v.nodos.forEach((n, i) => { P[n] ??= M(osm.nodos[n].p); red[n] ??= []; if (i) { red[n].push(v.nodos[i - 1]); red[v.nodos[i - 1]].push(n); } }); }
  const cerca = q => Object.keys(P).reduce((m, n) => { const e = Math.hypot(P[n][0] - q[0], P[n][1] - q[1]); return e < m[1] ? [n, e] : m; }, [null, Infinity]);
  const camino = (a, b) => { const D2 = {[a]: 0}, de = {}, cola = new Set([a]);
    while (cola.size) { const u = [...cola].reduce((x, y) => D2[x] <= D2[y] ? x : y); cola.delete(u); if (u === b) break; for (const w of red[u].map(String)) { const e = D2[u] + d(u, w); if (e < (D2[w] ?? Infinity)) { D2[w] = e; de[w] = u; cola.add(w); } } }
    const l = [b]; while (l[0] !== a) { if (!de[l[0]]) throw Error('Calle cortada'); l.unshift(de[l[0]]); } return l; };
  const salida = {};
  for (const [nombre, puntos] of Object.entries(EJES)) {
    const ns = puntos.map(q => { const [n, e] = cerca(q); if (e > 1.5) throw Error(`${nombre}: no hay nodo de OSM en ${q}`); return n; });
    salida[nombre] = ns.slice(1).reduce((l, n, i) => [...l, ...camino(ns[i], n).slice(1)], [ns[0]]).map(n => P[n]);
  }
  salida.oriente = conDesvio(salida.oriente);
  const superficies = (await lee('../campus-zacatenco/osm.json')).elementos.filter(e => SUPERFICIES[e.osm]).map(e => ({osm: e.osm, tipo: SUPERFICIES[e.osm], puntos: e.puntos.slice(0, -1).map(M)}));
  if (superficies.length !== Object.keys(SUPERFICIES).length) throw Error('Faltan superficies de OSM');
  return {calles: salida, superficies};
}
