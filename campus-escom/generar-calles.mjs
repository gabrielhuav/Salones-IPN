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
  corredor: [[154.5, -81.1], [146, -66.6], [119, -7.8], [39, 160.6], [31.6, 175.7], [-1.9, 160], [-133.1, 100.3], [-178.4, 185.7], [-219.7, 261.9], [-257.2, 329.2]], // Corredor Computacional IPN y Cerrada Venus, hasta el Eje Central
  cardenasNorte: [[-100.5, 806.1], [-162, 639.9], [-236.9, 436.9], [-278.2, 319.8], [-349.6, 129], [-377.3, 55.7]],     // Av. Lázaro Cárdenas (Eje Central), calzada oriente
  cardenasSur: [[-380.2, 230.9], [-300.6, 453.9], [-262.9, 555.6], [-195, 738.3], [-164.3, 821.2]],                     // calzada poniente
  cardenasLateral: [[-109.5, 733.6], [-162.3, 588.8], [-222.5, 422.7], [-257.2, 329.2], [-318.4, 161.4], [-337.4, 109.3]],
};
/** Superficies vecinas de OSM (campus-zacatenco/osm.json): canchas y estacionamiento de pasto al oriente, y lugar de motos junto al estacionamiento. */
const SUPERFICIES = {'way/293808669': 'cancha', 'way/293808670': 'cancha', 'way/552987135': 'cancha', 'way/424472060': 'pasto', 'way/1301458236': 'motos'};
const VIAL = /^(primary|secondary|tertiary|residential|unclassified|service|living_street|trunk)(_link)?$/;

/** Construcciones que se dibujan con nombre genérico: gasolinera y agencias, sin marcas. */
const TIPOS = {w853013296: 'gasolinera', w853013295: 'gasolinera', w293808590: 'cic', w293808589: 'cidetec', w423031206: 'cendi'}, AGENCIAS = [[-221, 314], [-205, 380]];
/** Andador de OSM way/1063749090 que rodea al CIC, banqueta oriente del Eje Central y entrada oriente del Metro Politécnico; más las construcciones de alrededor. */
async function caminoAlMetro({osm, M, lateral, lee}) {
  const via = id => osm.vias.find(v => v.id === id).nodos.map(n => M(osm.nodos[n].p)), r = p => p.map(v => Math.round(v * 100) / 100), andador = via(1063749090);
  const i = andador.findIndex(p => Math.hypot(p[0] + 116.1, p[1] - 103) < 1.5), g = andador.length - 2; if (i < 0 || osm.nodos[osm.vias.find(v => v.id === 1063749090).nodos[g]].barrier !== 'gate') throw Error('Cambió el andador al Metro en OSM');
  // El último tramo de OSM termina en el eje de la calle: aquí se cruza Cerrada Venus y se sigue por la banqueta, a 4,3 m del eje de la lateral.
  const banqueta = []; for (let k = lateral.length - 1; k > 0; k--) { const [a, b] = [lateral[k], lateral[k - 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (const t of [0, l]) { const p = [a[0] + u[0] * t - u[1] * 4.3, a[1] + u[1] * t + u[0] * 4.3]; if (p[1] > 340 && p[1] < 412) banqueta.push(r(p)); } }
  const puerta = andador[g], fin = andador.at(-1), k = .82, orilla = r([puerta[0] + (fin[0] - puerta[0]) * k, puerta[1] + (fin[1] - puerta[1]) * k]);
  const transbordo = via(535042569), puntos = [...andador.slice(i, -1), orilla, [-252.8, 326.5], ...banqueta, ...transbordo.slice(-4)].map(r).filter((p, j, l) => !j || Math.hypot(p[0] - l[j - 1][0], p[1] - l[j - 1][1]) > .4);
  const [dato, zac] = [await lee('./entorno-overture.json'), await lee('../campus-zacatenco/maqueta.json')], area = l => Math.abs(l.reduce((s, a, j) => { const b = l[(j + 1) % l.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  // Cruces de calle del recorrido: Cerrada Venus y Calle Diana, a 5 m a cada lado de su eje.
  const cruces = [[orilla, [-252.8, 326.5]]], cal = dato.vias.map(v => ({id: v.id, tipo: v.tipo, puntos: v.puntos.map(M)})), diana = cal.find(v => v.id === 'w679271123' && v.puntos.some(p => p[0] < -200)).puntos;
  for (let n = 1; n < puntos.length; n++) for (let q = 1; q < diana.length; q++) { const [a, b, c, e] = [puntos[n - 1], puntos[n], diana[q - 1], diana[q]], dx = b[0] - a[0], dz = b[1] - a[1], ex = e[0] - c[0], ez = e[1] - c[1], den = dx * ez - dz * ex, t = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / den, u = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / den; if (!(t > 0 && t < 1 && u > 0 && u < 1) || cruces.length > 1) continue;
    const l = Math.hypot(dx, dz), en = m => r([a[0] + dx * m, a[1] + dz * m]); cruces.push([en(Math.max(.01, t - 5 / l)), en(t + 5 / l)]); puntos.splice(n, 0, ...cruces[1]); n += 2; }
  if (cruces.length !== 2) throw Error('El camino al Metro debe cruzar Venus y Diana');
  const rieles = [...(await lee('../campus-zacatenco/trolebus.json')).metro.vias.map(v => v.puntos.map(M)), ...cal.filter(v => v.tipo === 'riel').map(v => v.puntos)], aRiel = p => Math.min(...rieles.flatMap(l => l.slice(1).map((b, i) => { const a = l[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); })));
  const entorno = dato.edificios.map(e => { const p = e.puntos.map(M), c = [0, 1].map(j => p.reduce((s, q) => s + q[j], 0) / p.length), z = zac.edificios.find(q => q.osm.includes('way/' + e.id.slice(1))), A = area(p);
    const tipo = TIPOS[e.id] ?? (AGENCIAS.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 25 && A > 900) ? 'agencia' : A > 700 ? 'nave' : 'casa');
    return {id: e.id, tipo, alto: z ? z.pisos * 3.4 + .6 : tipo === 'gasolinera' ? 5.4 : tipo === 'agencia' || tipo === 'nave' ? 8 : A < 60 ? 2.8 : 5.2, puntos: p, c, A}; })
    .filter(e => !['w217900648', '76F2GV22+9J65', '76F2GV22+9J8H'].includes(e.id) && /* la estación y su entrada las dibuja accesos-ipn.js */ e.A > 12 && aRiel(e.c) > 9 && e.c[0] > -345 && e.c[0] < 22 && e.c[1] > 78 && e.c[1] < 600 && !(e.c[1] < 100 && e.c[0] > -160)).map(({c, A, ...e}) => e);
  return {camino: {puntos, cruces, calles: cal, andador: andador.slice(0, -1), osm: ['way/1063749090', 'way/535042569']}, entorno};
}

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
  const superficies = (await lee('../campus-zacatenco/osm.json')).elementos.filter(e => SUPERFICIES[e.osm]).map(e => ({osm: e.osm, tipo: SUPERFICIES[e.osm], puntos: e.puntos.slice(0, -1).map(M)}));
  if (superficies.length !== Object.keys(SUPERFICIES).length) throw Error('Faltan superficies de OSM');
  return {calles: salida, superficies, ...await caminoAlMetro({osm, M, lateral: salida.cardenasLateral, lee})};
}
