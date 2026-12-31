// Trolebús Línea 8 y Metro Politécnico, proyectados al marco de cada mapa. Fuentes y límites en trolebus.json y TROLEBUS.md.
import fs from 'node:fs/promises';
import {proyeccion, puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {distAnillo} from '../generador-planteles/entorno.mjs';
import {distSegmento} from '../generador-planteles/puertas-ipn.mjs';

export const LINEA = JSON.parse(await fs.readFile(new URL('trolebus.json', import.meta.url), 'utf8'));
const r2 = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 1e4) / 1e4, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const distLinea = (p, l) => l.length < 2 ? Infinity : Math.min(...l.slice(1).map((b, i) => distSegmento(p, l[i], b)));

/** Recorta una polilínea al rectángulo del plano; devuelve los pedazos que quedan dentro. */
function recortar(linea, {xMin, xMax, zMin, zMax}, k) {
  const caja = [[0, xMin + k, 1], [0, xMax - k, -1], [1, zMin + k, 1], [1, zMax - k, -1]], salida = []; let actual = null;
  for (let i = 1; i < linea.length; i++) {
    const a = linea[i - 1], b = linea[i]; let t0 = 0, t1 = 1;
    for (const [e, v, s] of caja) { const da = (a[e] - v) * s, db = (b[e] - v) * s; if (da < 0 && db < 0) { t0 = 2; break; } if (da < 0) t0 = Math.max(t0, da / (da - db)); if (db < 0) t1 = Math.min(t1, da / (da - db)); }
    if (t0 >= t1) { actual = null; continue; }
    const en = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (!actual || t0 > 0) salida.push(actual = [en(t0)]);
    actual.push(en(t1)); if (t1 < 1) actual = null;
  }
  return salida;
}

/**
 * Datos de transporte dentro de un mapa. `aModelo`: ([lat, lon]) → [x, z]; `plano`: encuadre en metros;
 * obstaculos: {edificios, rejas, caminos, puertas} en metros. Devuelve null si el recorrido no entra al mapa.
 */
export function transporte({aModelo, plano, edificios = [], rejas = [], caminos = [], puertas = [], unidades = 1}) {
  const eje = LINEA.linea.map(aModelo), tramos = recortar(eje, plano, 4).filter(l => l.slice(1).reduce((s, b, i) => s + dist(l[i], b), 0) > 25);
  const dentro = ([x, z], k) => x > plano.xMin + k && x < plano.xMax - k && z > plano.zMin + k && z < plano.zMax - k;
  if (!tramos.length) return null;
  const enEdificio = (p, r) => edificios.some(h => puntoEnAnillo(p, h) || distAnillo(p, h) < r), aReja = p => Math.min(Infinity, ...rejas.map(t => distLinea(p, t))), aPuerta = p => Math.min(Infinity, ...puertas.map(q => dist(q.centro, p)));
  /** Punto del recorrido más cercano, con su sentido. */
  const enRuta = p => { let m = null; for (const l of tramos) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = dist(a, b); if (L < 0.05) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = Math.max(0, Math.min(L, (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1])), q = [a[0] + u[0] * t, a[1] + u[1] * t], d = dist(p, q); if (!m || d < m.d) m = {d, q, u, der: [-u[1], u[0]]}; } return m; };
  const mirar = (de, a) => r4(Math.atan2(-(a[0] - de[0]), a[1] - de[1]));   // frente (−sen, cos) hacia la calle
  const paradas = [], buses = [], omitidas = [];
  for (const s of LINEA.paradas) {
    const p0 = aModelo(s.punto), e = aModelo(s.eje); if (!dentro(p0, 3.4) || !dentro(e, 4)) continue;
    const r = enRuta(e); if (r.d > 6) continue;
    // La parada va en la banqueta derecha. OSM a veces la pone sobre el carril: se corre hasta 5 m del eje, y se prueban lugares vecinos si estorba.
    const lado = (p0[0] - r.q[0]) * r.der[0] + (p0[1] - r.q[1]) * r.der[1]; let mejor = null;
    for (const base of [Math.min(Math.max(lado, 4.9), 9), 4.9, 4.6]) for (const s2 of [0, 4, -4, 8, -8, 13, -13]) {
      const p = [r.q[0] + r.u[0] * s2 + r.der[0] * base, r.q[1] + r.u[1] * s2 + r.der[1] * base], R = enRuta(p);
      if (mejor || !dentro(p, 3) || R.d < 4.4 || rejas.some(l => cruza(p, R.q, l)) || enEdificio(p, 2.4) || aPuerta(p) < 6.5 || [-2.2, 0, 2.2].some(k => aReja([p[0] + r.u[0] * k, p[1] + r.u[1] * k]) < 1.35)) continue;
      if (caminos.some(c => c.tipo !== 'avenida' && distLinea(p, c.puntos) < (c.tipo === 'servicio' ? 4.6 : 1.4))) continue;
      mejor = {p, r: R};
    }
    // Sin espacio para el parabús entre la calle y la reja: sólo la señal de parada, pegada a la guarnición.
    if (!mejor) for (const base of [4, 3.7, 4.3]) for (const s2 of [0, 3, -3, 6, -6, 10, -10, 15, -15]) {
      const p = [r.q[0] + r.u[0] * s2 + r.der[0] * base, r.q[1] + r.u[1] * s2 + r.der[1] * base], R = enRuta(p);
      if (mejor || !dentro(p, 1) || R.d < 3.6 || rejas.some(l => cruza(p, R.q, l)) || enEdificio(p, 0.6) || aPuerta(p) < 4.5 || aReja(p) < 0.4 || caminos.some(c => c.tipo !== 'avenida' && distLinea(p, c.puntos) < (c.tipo === 'servicio' ? 2.9 : 1.1))) continue;
      mejor = {p, r: R, senal: true};
    }
    if (!mejor) { omitidas.push(s.ref); continue; }
    paradas.push({ref: s.ref + (paradas.some(q => q.ref === s.ref) ? 'b' : ''), nombre: s.nombre, osm: s.osm, x: r2(mejor.p[0]), z: r2(mejor.p[1]), giro: mirar(mejor.p, mejor.r.q), ...(mejor.senal ? {senal: true} : {})});
    buses.push([r2(mejor.r.q[0]), r2(mejor.r.q[1]), r4(Math.atan2(mejor.r.u[1], mejor.r.u[0]))]);
  }
  // Unidades detenidas en paradas repartidas por el recorrido, siempre una frente al metro; caben completas en el mapa.
  const alMetro = paradas.findIndex(p => p.ref === '20'), caben = buses.filter(b => dentro(b, 8)), paso = Math.max(1, caben.length / unidades), elegidas = Array.from({length: Math.min(unidades, caben.length)}, (_, k) => caben[Math.floor((k + 0.5) * paso)]);
  if (alMetro >= 0 && !elegidas.includes(buses[alMetro])) elegidas.splice(elegidas.reduce((m, b, i) => (dist(b, buses[alMetro]) < dist(elegidas[m], buses[alMetro]) ? i : m), 0), 1, buses[alMetro]);
  // Postes de la línea aérea cada 38 m, a la derecha.
  const postes = [];
  for (const l of tramos) { let falta = 14; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = dist(a, b); if (L < 0.05) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let s = falta; for (; s < L; s += 38) {
    const q = [a[0] + u[0] * s, a[1] + u[1] * s], p = [q[0] - u[1] * 4.5, q[1] + u[0] * 4.5];
    if (!dentro(p, 1) || enRuta(p).d < 4 || enEdificio(p, 0.6) || aReja(p) < 0.45 || aPuerta(p) < 4.5 || paradas.some(k => dist([k.x, k.z], p) < 3.6) || caminos.some(c => c.tipo !== 'avenida' && distLinea(p, c.puntos) < (c.tipo === 'servicio' ? 2.9 : 1.4))) continue;
    postes.push([r2(p[0]), r2(p[1]), mirar(p, q)]);
  } falta = s - L; } }
  const M = LINEA.metro, est = M.estacion.esquinas.map(aModelo); let metro = null;
  if (est.every(p => dentro(p, 2))) {
    const c = [0, 1].map(k => est.reduce((s, p) => s + p[k], 0) / 4), crecer = est.map(p => { const d = dist(p, c); return [c[0] + (p[0] - c[0]) * (1 + 9 / d), c[1] + (p[1] - c[1]) * (1 + 9 / d)]; });
    const entradas = M.entradas.map(e => { const p = aModelo(e.punto), h = aModelo(e.hacia); return {id: e.id, nombre: e.nombre, osm: e.osm, x: r2(p[0]), z: r2(p[1]), giro: mirar(p, h)}; });
    const patio = ({x, z, giro}) => [[-7, -6], [7, -6], [7, 8], [-7, 8]].map(([u, v]) => [r2(x + u * Math.cos(giro) - v * Math.sin(giro)), r2(z + u * Math.sin(giro) + v * Math.cos(giro))]);
    // El Eje Central queda fuera de los predios y del plano: se pinta la franja de calle entre las dos avenidas para que nada flote.
    const cerca = [...est, ...entradas.flatMap(patio), ...tramos.flat().filter(p => dist(p, c) < 330 && dist(p, c) > 1)], corredor = casco(cerca.flatMap(p => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [p[0] + 9 * Math.cos(k * Math.PI / 4), p[1] + 9 * Math.sin(k * Math.PI / 4)])));
    // Esquinas en el orden que espera accesos-ipn.js: lado largo primero.
    metro = {nombre: M.nombre, estacion: est.map(p => p.map(r2)), corredor: corredor.map(([x, z]) => [Math.max(plano.xMin, Math.min(plano.xMax, x)), Math.max(plano.zMin, Math.min(plano.zMax, z))].map(r2)), suelo: [crecer.map(p => p.map(r2)), ...entradas.map(patio)], entradas,
      vias: M.vias.flatMap(v => recortar(v.puntos.map(aModelo), plano, 3)).map(v => v.map(p => p.map(r2))), nota: M.nota, fuente: 'OpenStreetMap way/217900648 y way/535042566, ODbL 1.0'};
  }
  return {nombre: LINEA.nombre, tramos: tramos.map(l => l.map(p => p.map(r2))), paradas, unidades: elegidas, postes, ...(omitidas.length ? {omitidas} : {}), ...(metro ? {metro} : {}),
    nota: 'Circuito oficial de la Línea 8 sobre calles de OpenStreetMap. Paradas con el número de OSM, corridas a la banqueta si caían en el carril. Unidades, parabuses, postes y cables ilustrativos.',
    fuente: 'Servicio de Transportes Eléctricos de la Ciudad de México, Línea 8; posiciones de OpenStreetMap, ODbL 1.0. Ver campus-zacatenco/TROLEBUS.md.'};
}

/** ¿El segmento ab cruza la polilínea? */
const cruza = (a, b, l) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return l.slice(1).some((d, i) => o(a, b, l[i]) !== o(a, b, d) && o(l[i], d, a) !== o(l[i], d, b)); };
/** Envolvente convexa. */
function casco(puntos) {
  const p = [...puntos].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const media = lista => { const r = []; for (const q of lista) { while (r.length > 1 && cruz(r.at(-2), r.at(-1), q) <= 0) r.pop(); r.push(q); } return r.slice(0, -1); };
  return [...media(p), ...media(p.reverse())];
}

/** Añade entorno.transporte a una maqueta del generador y despeja lo ilustrativo que quedaría sobre el recorrido. */
export function colocarTransporte(m) {
  const ent = m.entorno, {aModelo} = proyeccion(m.unidad.origen);
  const t = transporte({aModelo, plano: m.unidad.plano, edificios: m.edificios.flatMap(e => e.poligonos.map(p => p.exterior)), rejas: ent.barda?.tramos ?? [], caminos: m.caminos, puertas: ent.puertas ?? [], unidades: m.unidad.slug === 'zacatenco' ? 8 : 1});
  if (!t) return;
  ent.transporte = t;
  const estorba = (p, r) => t.tramos.some(l => distLinea(p, l) < 3.3 + r) || t.paradas.some(k => dist([k.x, k.z], p) < 2.5 + r)
    || (t.metro && [...t.metro.suelo].some(s => puntoEnAnillo(p, s)));
  for (const k of ['arbolesObservados', 'arbolesIlustrativos', 'arbolesCroquis', 'arbolesCotejo']) if (ent[k]) ent[k] = ent[k].filter(p => !estorba(p, 0.4));
  m.arboles = m.arboles.filter(p => !estorba(p, 0.4));
  if (ent.vida) { ent.vida.autos = ent.vida.autos.filter(p => !estorba(p, 1.2)); ent.vida.personas = ent.vida.personas.filter(p => !estorba(p, 0.2)); }
  if (ent.mobiliario) for (const k of ['luminarias', 'bancas', 'botes']) ent.mobiliario[k] = ent.mobiliario[k].filter(o => !estorba([o.x, o.z], 0.3));
}
