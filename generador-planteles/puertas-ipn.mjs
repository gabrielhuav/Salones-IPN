// Coloca puertas, casetas y vigilantes en los vanos de la reja de una maqueta. Los dibuja accesos-ipn.js.
// Cada puerta cierra un vano que ya existía: no abre pasos nuevos ni mueve edificios. Lo que no tiene fuente queda como aproximado.
import {puntoEnAnillo} from './geometria.mjs';
import {distAnillo} from './entorno.mjs';

const r2 = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 1e4) / 1e4;
export const REJA_IPN = {estilo: 'ipn', murete: 0.55, color: '#75242b', colorMurete: '#e8e6df',
  fuente: 'Foto «Rejas remodeladas» del IPN enviada por Gabriel el 28 de diciembre de 2026; medidas estimadas en la foto.'};
export const ALTO_REJA = 3;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function distSegmento(p, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz, t = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q)) : 0; return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }
const distLinea = (p, l) => Math.min(...l.slice(1).map((b, i) => distSegmento(p, l[i], b)));

/** Extremos de la reja a los dos lados del acceso; si falta alguno, un vano propio sobre la dirección del lindero. */
function vano(acceso, puntas, linderos) {
  const c = [acceso.x, acceso.z], R = acceso.ancho / 2 + 4.5, cerca = puntas.filter(p => dist(p, c) < R);
  let mejor = null;
  for (let i = 0; i < cerca.length; i++) for (let j = i + 1; j < cerca.length; j++) {
    const [p, q] = [cerca[i], cerca[j]], l = dist(p, q); if (l < 1.6 || l > acceso.ancho + 7) continue;
    const u = [p[0] - c[0], p[1] - c[1]], v = [q[0] - c[0], q[1] - c[1]]; if (u[0] * v[0] + u[1] * v[1] > 0) continue;
    const costo = dist([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c) + l * 0.2; if (!mejor || costo < mejor.costo) mejor = {costo, a: p, b: q};
  }
  if (mejor) return {a: mejor.a, b: mejor.b, enReja: true};
  let lado = null;
  for (const l of linderos) for (let i = 1; i < l.length; i++) { const d = distSegmento(c, l[i - 1], l[i]) - Math.min(1, dist(l[i - 1], l[i]) * 0.02); if (dist(l[i - 1], l[i]) > 0.5 && (!lado || d < lado.d)) lado = {d, p: l[i - 1], q: l[i]}; }
  if (!lado) return null;
  const l = dist(lado.p, lado.q), u = [(lado.q[0] - lado.p[0]) / l, (lado.q[1] - lado.p[1]) / l], w = acceso.ancho / 2;
  return {a: [c[0] - u[0] * w, c[1] - u[1] * w], b: [c[0] + u[0] * w, c[1] + u[1] * w], enReja: false};
}

/**
 * Añade entorno.puertas. Usa barda.accesos (generador) o barda.cruces (campus-zacatenco/rejas.mjs).
 * opciones: {recintos: polígonos que quedan dentro de la reja, propias: [{x, z, …ajustes}] para accesos con pórtico propio,
 *  soloVehicular: casetas sólo en los pasos vehiculares, para el plano general,
 *  obstaculos: puntos ocupados por piezas propias del plantel y accesos que ya tienen caseta (puertas-obstaculos.json, lo escribe revisar-puertas.mjs)}
 */
export function colocarPuertas(m, {recintos = m.predio, propias = [], soloVehicular = false, obstaculos: {ocupado = [], casetaPropia = []} = {}} = {}) {
  const ent = m.entorno, b = ent.barda, {xMin, xMax, zMin, zMax} = m.unidad.plano;
  const puntas = [...b.tramos, ...(b.muros ?? [])].flatMap(t => [t[0], t.at(-1)]), linderos = [...b.tramos, ...(b.muros ?? []), ...m.predio.map(a => [...a, a[0]])];
  const muros = m.edificios.flatMap(e => e.poligonos.map(p => p.exterior)), canchas = m.superficies.filter(s => ['cancha', 'pista', 'alberca'].includes(s.tipo)).flatMap(s => s.poligonos.map(p => p.exterior));
  const autos = ent.vida?.autos ?? [], arboles = [...(ent.arbolesObservados ?? []), ...(ent.arbolesCotejo ?? []), ...(m.arboles ?? []), ...(ent.arbolesIlustrativos ?? []), ...(ent.arbolesCroquis ?? [])];
  const cortos = [...(ent.mobiliario?.luminarias ?? []), ...(ent.mobiliario?.bancas ?? []), ...(ent.mobiliario?.botes ?? [])].map(o => [o.x, o.z]);
  const rejas = [...b.tramos, ...(b.muros ?? [])], puertas = [], vistas = new Set(), previas = [...(ent.casetas ?? [])];
  const enPlano = ([x, z], k) => x > xMin + k && x < xMax - k && z > zMin + k && z < zMax - k;
  /** ¿Cabe un objeto de radio r sin tocar edificios, canchas, autos, árboles, mobiliario, reja ni el carril de un camino? */
  const libre = (p, r, {caminos = true, reja = 0.3} = {}) => enPlano(p, r + 0.3) && !ocupado.some(o => dist(o, p) < r + 0.25)
    && !muros.some(h => puntoEnAnillo(p, h) || distAnillo(p, h) < r + 0.3) && !canchas.some(h => puntoEnAnillo(p, h) || distAnillo(p, h) < r)
    && !autos.some(a => dist(a, p) < r + 2.5) && !arboles.some(a => dist(a, p) < r + 0.5) && !cortos.some(a => dist(a, p) < r + 0.8)
    && !rejas.some(t => distLinea(p, t) < r + reja) && (!caminos || !m.caminos.some(c => distLinea(p, c.puntos) < r + (c.tipo === 'avenida' ? 4.7 : c.tipo === 'servicio' ? 2.6 : 1.25)));
  // ¿El punto queda en el paso de un camino? Ni columnas ni hojas pueden plantarse ahí.
  const enPaso = (p, k = 0) => m.caminos.some(c => distLinea(p, c.puntos) < (c.tipo === 'avenida' ? 4.5 : c.tipo === 'servicio' ? 2.5 : 1.2) * 0.8 + k);
  for (const acceso of b.cruces ?? b.accesos ?? []) {
    const v = vano(acceso, puntas, linderos); if (!v) continue;
    let {a, b: q} = v;
    // Vano sin reja a los lados: se prueba otro ancho hasta que las columnas libren todos los caminos.
    if (!v.enReja && (enPaso(a, 0.25) || enPaso(q, 0.25))) for (const f of [1.25, 1.5, 0.85, 1.8, 2.2]) {
      const [c, n] = [[(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], [(q[0] - a[0]) / 2 * f, (q[1] - a[1]) / 2 * f]], [d, e] = [[c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]]];
      if (!enPaso(d, 0.25) && !enPaso(e, 0.25)) { a = d; q = e; break; }
    }
    const firmes = [!enPaso(a), !enPaso(q)], ancho = dist(a, q), clave = [a, q].map(p => p.map(n => n.toFixed(1)).join()).sort().join(); if (ancho < 1.6 || vistas.has(clave)) continue; vistas.add(clave);
    const c = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], u = [(q[0] - a[0]) / ancho, (q[1] - a[1]) / ancho];
    if (puertas.some(p => dist(p.centro, c) < 3)) continue;
    // Hacia dentro: el lado que queda en más recintos; si empata, el de más construcciones cerca.
    let n = [-u[1], u[0]]; const cuenta = s => recintos.filter(r => puntoEnAnillo([c[0] + n[0] * s, c[1] + n[1] * s], r)).length, peso = s => muros.reduce((k, h) => k + 1 / (15 + distAnillo([c[0] + n[0] * s, c[1] + n[1] * s], h)), 0);
    const d = cuenta(3) - cuenta(-3); if (d < 0 || (d === 0 && peso(8) < peso(-8))) n = n.map(k => -k);
    const P = (s, t) => [c[0] + u[0] * s + n[0] * t, c[1] + u[1] * s + n[1] * t], w = ancho / 2, propia = propias.find(p => dist([p.x, p.z], c) < (p.radio ?? 5));
    const giroFuera = Math.atan2(n[0], -n[1]);                 // frente hacia la calle: (−sen, cos) = −n
    const servicio = acceso.tipo === 'servicio', largoHoja = Math.min((ancho - 0.5) / 2, 4);
    // Hojas abatibles si su barrido queda libre; si no, corredizas; si tampoco, se dejan sólo las columnas.
    const lados = [-1, 1].filter((s, i) => firmes[i]), cabe = f => lados.length && [0.1, 0.3, 0.5, 0.75, 1].every(k => lados.every(s => !enPaso(f(s, k)) && !ocupado.some(o => dist(o, f(s, k)) < 0.35) && (k < 0.5 || libre(f(s, k), 0.12, {caminos: false, reja: -1}))));
    const hojas = propia?.hojas !== undefined ? propia.hojas : cabe((s, k) => P(s * (w - 0.17 * k * largoHoja), 0.27 + k * largoHoja)) ? 'abatible' : cabe((s, k) => P(s * (w + k * largoHoja), 0.45)) ? 'corrediza' : null;
    // Caseta: la que ya tenía el plantel junto a este acceso o, si cabe, una compacta a un lado por dentro.
    let caseta = null, pluma = null;
    const k = previas.findIndex(x => Math.hypot(x.x - c[0], x.z - c[1]) < w + 11);
    const yaTiene = casetaPropia.some(o => dist(o, c) < 4);
    if (k >= 0 && (yaTiene || ocupado.some(o => dist(o, [previas[k].x, previas[k].z]) < 1.7))) previas.splice(k, 1);
    else if (k >= 0) { const [x] = previas.splice(k, 1); caseta = {x: x.x, z: x.z, giro: r4(giroFuera), lado: 2.6}; }
    else if (propia?.caseta !== null && !yaTiene && (servicio || !soloVehicular)) for (const lado of servicio ? [2.2, 1.8] : [1.8]) {
      for (const t of [2.4, 3.2, 4.4, 6, 8]) { for (const s of [1, -1]) for (const e of [1, 2, 3.4, 5]) { const p = P(s * (w + lado / 2 + e), t + lado / 2); if (!caseta && libre(p, lado / 2 + 0.35)) caseta = {x: r2(p[0]), z: r2(p[1]), giro: r4(giroFuera), lado}; } if (caseta) break; }
      if (caseta) break;
    }
    if (servicio && !propia?.sinPluma) {
      const s = caseta ? Math.sign((caseta.x - c[0]) * u[0] + (caseta.z - c[1]) * u[1]) || 1 : 1, p = P(s * (w - 0.45), Math.min(5, largoHoja + 1.2));
      if (libre(p, 0.2, {caminos: false})) pluma = {x: r2(p[0]), z: r2(p[1]), giro: r4(Math.atan2(-s * u[1], -s * u[0])), largo: r2(Math.min(6, ancho - 1.2))};
    }
    // Vigilantes: uno en el paso y, en los vehiculares, otro junto a la caseta. Nunca en medio del camino.
    const vigilantes = [], mirar = (p, g) => vigilantes.push([r2(p[0]), r2(p[1]), r4(g)]);
    for (const [s, t, g] of [[w - 0.62, -0.75, 0.25], [-(w - 0.62), -0.75, -0.25], [w - 0.7, 1.1, 0.25], [-(w - 0.7), 1.1, -0.25]]) { const p = P(s, t); if (!vigilantes.length && libre(p, 0.25, {caminos: false})) mirar(p, giroFuera + g); }
    if (caseta && (servicio || !vigilantes.length)) { const f = [-Math.sin(caseta.giro), Math.cos(caseta.giro)], l = [Math.cos(caseta.giro), Math.sin(caseta.giro)], h = caseta.lado / 2 + 0.75; for (const [i, j] of [[0.4, h], [h, 0], [-h, 0], [0.4, -h]]) { const p = [caseta.x + l[0] * i + f[0] * j, caseta.z + l[1] * i + f[1] * j]; if (vigilantes.length < 2 && !vigilantes.some(x => dist(x, p) < 0.8) && libre(p, 0.25, {caminos: false})) { mirar(p, giroFuera); break; } } }
    puertas.push({id: `P${String(puertas.length + 1).padStart(2, '0')}`, centro: c.map(r2), a: a.map(r2), b: q.map(r2), dentro: n.map(r4), tipo: servicio ? 'vehicular' : 'peatonal', hojas, ...(propia?.columnas === false || !lados.length ? {columnas: false} : lados.length < 2 ? {columnas: firmes, lados: lados.map(s => -s)} : {}),
      caseta, pluma, vigilantes, certeza: acceso.fuente ? 'documentada' : 'aproximada', fuente: acceso.fuente ?? 'Vano donde un camino de OSM o del croquis cruza la reja. Hojas, caseta y vigilantes ilustrativos.'});
  }
  // Casetas previas lejos de cualquier vano: se conservan con el mismo aspecto.
  for (const c of previas) puertas.push({id: `C${String(puertas.length + 1).padStart(2, '0')}`, centro: [c.x, c.z], a: [c.x, c.z], b: [c.x, c.z], dentro: [0, 1], tipo: 'caseta', hojas: null, columnas: false, caseta: {x: c.x, z: c.z, giro: c.giro, lado: 2.6}, pluma: null, vigilantes: [], certeza: 'aproximada'});
  ent.puertas = puertas;
  // Personas y autos ilustrativos que quedarían dentro de una caseta, una hoja o una columna.
  const choca = ([x, z], r) => puertas.some(p => dist(p.centro, [x, z]) < 14 && ((p.caseta && dist([p.caseta.x, p.caseta.z], [x, z]) < p.caseta.lado / 2 + 0.5 + r) || p.vigilantes.some(v => dist(v, [x, z]) < 0.6 + r) || [p.a, p.b].some(q => dist(q, [x, z]) < 0.6 + r)));
  if (ent.vida) { ent.vida.personas = ent.vida.personas.filter(p => !choca(p, 0)); ent.vida.autos = ent.vida.autos.filter(p => !choca(p, 1.9)); }
  if (ent.mobiliario) for (const k of ['luminarias', 'bancas', 'botes']) ent.mobiliario[k] = ent.mobiliario[k].filter(o => !choca([o.x, o.z], 0.4));
  delete ent.casetas;
  return puertas;
}
