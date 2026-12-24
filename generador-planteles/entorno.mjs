// Elementos del entorno que se derivan de la geometría de OSM con reglas fijas (sin imagen aérea ni medidas de campo).
// Todo lo que sale de aquí es una aproximación y queda marcado como tal en maqueta.json:
//   · barda: sigue el contorno del predio; se abre donde un camino de OSM cruza el contorno.
//   · arbolesIlustrativos: reparto regular dentro de los jardines de OSM, lejos de construcciones, caminos y canchas.
//   · canchas: rectángulo mínimo de cada cancha y su deporte de OSM, para dibujar las líneas de juego.
//   · cajones: filas de cajones dentro de cada estacionamiento, a lo largo de su lado mayor.
// Uso: desde construir-maqueta.mjs. Funciones puras, deterministas (misma entrada, misma salida).
import {puntoEnAnillo, rectanguloMinimo, area} from './geometria.mjs';

const r2 = v => Math.round(v * 100) / 100;

/** Distancia de un punto a un segmento. */
function distSeg([px, pz], [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}
export const distAnillo = (p, a) => { let d = Infinity; for (let i = 0; i < a.length; i++) d = Math.min(d, distSeg(p, a[i], a[(i + 1) % a.length])); return d; };
const distPolilinea = (p, l) => { let d = Infinity; for (let i = 1; i < l.length; i++) d = Math.min(d, distSeg(p, l[i - 1], l[i])); return d; };

/** Posición (metros recorridos) de la proyección de p sobre el anillo, y su distancia. */
function sobreAnillo(p, anillo) {
  let mejor = {d: Infinity, s: 0}, s = 0;
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = distSeg(p, a, b);
    if (d < mejor.d) {
      const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l))) : 0;
      mejor = {d, s: s + t * l};
    }
    s += l;
  }
  return {...mejor, perimetro: s};
}

/** Punto del anillo a s metros del primer vértice. */
function puntoEn(anillo, s) {
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l) return [a[0] + (b[0] - a[0]) * s / (l || 1), a[1] + (b[1] - a[1]) * s / (l || 1)];
    s -= l;
  }
  return anillo[0];
}

/** Tramo del anillo entre s0 y s1 (s1 > s0, puede pasar de un perímetro). */
function tramoAnillo(anillo, s0, s1, perimetro) {
  const pts = [puntoEn(anillo, s0 % perimetro)];
  let s = 0;
  const vertices = [];
  for (let i = 0; i < anillo.length; i++) {
    vertices.push(s);
    const a = anillo[i], b = anillo[(i + 1) % anillo.length];
    s += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  for (const base of [0, perimetro]) for (let i = 0; i < anillo.length; i++) {
    const sv = vertices[i] + base;
    if (sv > s0 + 1e-6 && sv < s1 - 1e-6) pts.push(anillo[i]);
  }
  pts.push(puntoEn(anillo, s1 % perimetro));
  return pts.map(p => p.map(r2));
}

/**
 * Barda sobre el contorno del predio. caminos: [{tipo, puntos}] sin recortar (en metros).
 * Un acceso es un punto donde un camino cruza el contorno o termina a menos de 3 m de él.
 */
export function barda(predio, caminos, {alto = 2.4, accesoServicio = 7, accesoPeatonal = 3.5, extras = []} = {}) {
  const tramos = [], accesos = [];
  for (const [k, anillo] of predio.entries()) {
    const cortes = [];
    for (const c of caminos) {
      const ancho = c.tipo === 'servicio' ? accesoServicio : accesoPeatonal;
      const pts = c.puntos;
      // Un camino que sólo corre pegado al contorno no es un acceso: tiene que salir del predio más de 3 m.
      const sale = pts.some(q => !puntoEnAnillo(q, anillo) && distAnillo(q, anillo) > 3);
      const entra = pts.some(q => puntoEnAnillo(q, anillo) && distAnillo(q, anillo) > 3);
      if (!(sale && entra) && c.tipo !== 'servicio') continue;
      // Cruces de cada segmento con cada arista del contorno.
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        for (let j = 0; j < anillo.length; j++) {
          const p = anillo[j], q = anillo[(j + 1) % anillo.length];
          const dx = b[0] - a[0], dz = b[1] - a[1], ex = q[0] - p[0], ez = q[1] - p[1], den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-12) continue;
          const t = ((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / den, u = ((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / den;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) cortes.push({p: [a[0] + dx * t, a[1] + dz * t], ancho, tipo: c.tipo});
        }
      }
      // Extremos de un camino de servicio a menos de 3 m del contorno (llega a la barda): también son accesos.
      if (c.tipo === 'servicio' && entra) for (const extremo of [pts[0], pts[pts.length - 1]]) {
        if (distAnillo(extremo, anillo) < 3) cortes.push({p: extremo, ancho, tipo: c.tipo});
      }
    }
    // Accesos que no salen de un camino de OSM (p. ej. del croquis georreferenciado de UPIITA).
    for (const x of extras) if (distAnillo(x.p, anillo) < 6) cortes.push(x);
    const perimetro = sobreAnillo(anillo[0], anillo).perimetro;
    // Se agrupan los cortes cercanos (menos de 6 m) en un solo acceso, con el ancho mayor.
    const enS = cortes.map(c => ({...c, s: sobreAnillo(c.p, anillo).s})).sort((a, b) => a.s - b.s);
    const grupos = [];
    for (const c of enS) {
      const g = grupos[grupos.length - 1];
      if (g && c.s - g.s1 < 12) { g.s1 = c.s; g.ancho = Math.max(g.ancho, c.ancho); if (c.tipo === 'servicio') g.tipo = 'servicio'; }
      else grupos.push({s0: c.s, s1: c.s, ancho: c.ancho, tipo: c.tipo});
    }
    if (grupos.length > 1) {
      const a = grupos[0], z = grupos[grupos.length - 1];
      if (a.s0 + perimetro - z.s1 < 12) { z.s1 = a.s1 + perimetro; z.ancho = Math.max(z.ancho, a.ancho); grupos.shift(); }
    }
    const huecos = grupos.map(g => ({ini: (g.s0 + g.s1) / 2 - Math.max(g.ancho, g.s1 - g.s0 + 2) / 2, fin: (g.s0 + g.s1) / 2 + Math.max(g.ancho, g.s1 - g.s0 + 2) / 2, tipo: g.tipo}));
    for (const h of huecos) {
      const centro = puntoEn(anillo, (((h.ini + h.fin) / 2) % perimetro + perimetro) % perimetro);
      accesos.push({x: r2(centro[0]), z: r2(centro[1]), ancho: r2(h.fin - h.ini), tipo: h.tipo, contorno: k});
    }
    if (!huecos.length) { tramos.push([...anillo, anillo[0]].map(p => p.map(r2))); continue; }
    huecos.sort((a, b) => a.ini - b.ini);
    for (let i = 0; i < huecos.length; i++) {
      const s0 = huecos[i].fin, s1 = (huecos[i + 1]?.ini ?? huecos[0].ini + perimetro);
      if (s1 - s0 > 0.8) tramos.push(tramoAnillo(anillo, s0, s1, perimetro));
    }
  }
  return {
    alto, grueso: 0.25, tramos, accesos,
    supuesto: 'Aproximación: sigue el contorno del predio de OSM, con 2.4 m de alto estimados. Se abre donde un camino de OSM cruza el contorno o llega a menos de 3 m. Sin imagen aérea ni visita.',
  };
}

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/**
 * Copas observadas en la imagen aérea (referencia-aerea.json) → árboles [x, z, radio] o [x, z, radio, altura medida]. La copa puede cubrir un camino o un cajón,
 * pero el tronco no: se corre hasta 3 m al punto libre más cercano y, si no hay, el árbol se omite.
 */
export function arbolesObservados(copas, {predio, superficies, edificios, caminos, arbolesOsm = [], accesos = [], plazas = [], claros = [], anexos = [], copasLibres = false}) {
  const huellas = [...edificios, ...anexos].flatMap(e => (e.poligonos ?? [{exterior: e.poligono}]).map(p => ({a: p.exterior, m: e.tipo === 'cubierta' ? 0.6 : 2.4})));
  const juego = superficies.filter(s => ['cancha', 'pista', 'alberca'].includes(s.tipo)).flatMap(s => (s.poligonos ?? [{exterior: s.poligono}]).map(p => p.exterior));
  const enClaro = p => claros.some(c => p[0] >= Math.min(c[0], c[2]) && p[0] <= Math.max(c[0], c[2]) && p[1] >= Math.min(c[1], c[3]) && p[1] <= Math.max(c[1], c[3]));
  const caja = a => { const xs = a.map(p => p[0]), zs = a.map(p => p[1]); return [Math.min(...xs) - 6, Math.max(...xs) + 6, Math.min(...zs) - 6, Math.max(...zs) + 6]; };
  const cerca = (p, c) => p[0] > c[0] && p[0] < c[1] && p[1] > c[2] && p[1] < c[3];
  const H = huellas.map(h => ({...h, c: caja(h.a)})), J = juego.map(a => ({a, c: caja(a)})), C = caminos.map(k => ({...k, c: caja(k.puntos)}));
  const centro = q => (Array.isArray(q) ? q : [q.x, q.z]);
  const P = plazas.map(centro).filter(q => Number.isFinite(q[0]) && Number.isFinite(q[1]));
  const lista = [];
  const libre = p => predio.some(a => puntoEnAnillo(p, a)) && !predio.some(a => distAnillo(p, a) < 0.8)
    && !enClaro(p)
    && !H.some(h => cerca(p, h.c) && (puntoEnAnillo(p, h.a) || distAnillo(p, h.a) < h.m))
    && !J.some(h => cerca(p, h.c) && (puntoEnAnillo(p, h.a) || distAnillo(p, h.a) < 0.6))
    && !C.some(k => cerca(p, k.c) && distPolilinea(p, k.puntos) < (k.tipo === 'servicio' ? 2.9 : 1.6))
    && !P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.2)
    && !accesos.some(a => Math.hypot(a.x - p[0], a.z - p[1]) < 5)
    && !arbolesOsm.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3.5)
    && !lista.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3);
  for (const [x, z, r, altura] of copas) {
    if (enClaro([x, z])) continue;
    let hallado = null;
    for (const d of [0, 1, 2, 3]) { for (let k = 0; k < (d ? 8 : 1) && !hallado; k++) { const p = [x + d * Math.cos(k * Math.PI / 4), z + d * Math.sin(k * Math.PI / 4)]; if (libre(p)) hallado = p; } if (hallado) break; }
    // copasLibres: la copa se achica para no entrar en construcciones ni canchas.
    const holgura = a => Math.max(1.5, Math.min(r, ...a.filter(h => cerca(hallado, h.c)).map(h => distAnillo(hallado, h.a) + 0.2)));
    if (hallado) lista.push([...hallado.map(r2), copasLibres ? r2(holgura([...H, ...J])) : r, ...(altura ? [altura] : [])]);
  }
  return lista;
}

/** Árboles ilustrativos en los jardines de OSM: rejilla con desplazamiento, con distancias mínimas a lo construido. */
export function arbolesIlustrativos({predio, superficies, edificios, caminos, arbolesOsm, accesos = []}, {paso = 8.5, semilla = 20261219} = {}) {
  const azar = azarDe(semilla);
  const jardines = superficies.filter(s => s.tipo === 'jardin' && !s.sinArboles).flatMap(s => s.poligonos);
  const duras = superficies.filter(s => s.tipo !== 'jardin').flatMap(s => s.poligonos.map(p => p.exterior));
  const huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  const lista = [];
  for (const j of jardines) {
    const xs = j.exterior.map(p => p[0]), zs = j.exterior.map(p => p[1]);
    for (let x = Math.min(...xs) + paso / 2; x < Math.max(...xs); x += paso) {
      for (let z = Math.min(...zs) + paso / 2; z < Math.max(...zs); z += paso) {
        const p = [x + (azar() - 0.5) * paso * 0.6, z + (azar() - 0.5) * paso * 0.6];
        if (!puntoEnAnillo(p, j.exterior) || (j.interiores || []).some(h => puntoEnAnillo(p, h))) continue;
        if (distAnillo(p, j.exterior) < 1.5) continue;
        if (!predio.some(a => puntoEnAnillo(p, a)) || predio.some(a => distAnillo(p, a) < 3)) continue;
        if (huellas.some(h => puntoEnAnillo(p, h) || distAnillo(p, h) < 3.5)) continue;
        if (duras.some(h => puntoEnAnillo(p, h) || distAnillo(p, h) < 1.5)) continue;
        if (caminos.some(c => distPolilinea(p, c.puntos) < (c.tipo === 'servicio' ? 4.5 : 2.6))) continue;
        if (arbolesOsm.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6)) continue;
        if (accesos.some(a => Math.hypot(a.x - p[0], a.z - p[1]) < 8)) continue;
        lista.push(p.map(r2));
      }
    }
  }
  return lista;
}

/** Rectángulo mínimo con centro: {centro, largo, ancho, angulo (rad, del eje largo con +x)}. */
function rectangulo(anillo) {
  const r = rectanguloMinimo(anillo);
  const ang = r.angulo * Math.PI / 180, c = Math.cos(ang), s = Math.sin(ang);
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
  for (const [x, z] of anillo) {
    const u = x * c + z * s, v = -x * s + z * c;
    minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v);
  }
  const cu = (minU + maxU) / 2, cv = (minV + maxV) / 2, lu = maxU - minU, lv = maxV - minV;
  const centro = [cu * c - cv * s, cu * s + cv * c];
  return lu >= lv ? {centro, largo: lu, ancho: lv, angulo: ang} : {centro, largo: lv, ancho: lu, angulo: ang + Math.PI / 2};
}

/** Líneas de juego: rectángulo de cada cancha y su deporte. */
export function canchas(superficies) {
  return superficies.filter(s => s.tipo === 'cancha').flatMap(s => s.poligonos.map(p => {
    const r = rectangulo(p.exterior);
    // Sólo si la cancha se parece a su rectángulo: una forma irregular recibe sólo su contorno.
    const lleno = area(p.exterior) / (r.largo * r.ancho);
    return {osm: s.osm, deporte: s.deporte ?? null, rectangular: lleno > 0.85, centro: r.centro.map(r2), largo: r2(r.largo), ancho: r2(r.ancho), angulo: Math.round(r.angulo * 1e4) / 1e4};
  }));
}

/**
 * Cajones de estacionamiento: a lo largo del lado mayor, módulos de 16 m (fila de 5 m, pasillo de 6 m, fila de 5 m).
 * Devuelve rayas [[x1, z1, x2, z2]] y cajones [[x, z, angulo]]; sólo los que caben completos dentro del polígono.
 */
export function cajones(superficies, edificios) {
  const huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  const salida = [];
  for (const s of superficies.filter(x => x.tipo === 'estacionamiento')) {
    for (const p of s.poligonos) {
      if (area(p.exterior) < 120) continue;
      const r = rectangulo(p.exterior);
      const c = Math.cos(r.angulo), sn = Math.sin(r.angulo);
      const aMundo = (u, v) => [r.centro[0] + u * c - v * sn, r.centro[1] + u * sn + v * c];
      const libre = q => puntoEnAnillo(q, p.exterior) && !(p.interiores || []).some(h => puntoEnAnillo(q, h)) && !huellas.some(h => puntoEnAnillo(q, h));
      const rayas = [], plazas = [];
      const filas = [];
      // Dato del croquis: una isla entre pasillos lleva dos filas espalda con espalda; una franja, una sola. Del fondo que quepa.
      const util = s.isla || s.fila ? Math.min(r.ancho, area(p.exterior) / r.largo) : r.ancho;
      const fondo = s.isla ? Math.min(5, util / 2 - 0.1) : s.fila ? Math.min(5, util - 0.2) : 5;
      if (s.isla) filas.push(-fondo, 0);
      else if (s.fila) filas.push(-fondo / 2);
      else for (let v = -r.ancho / 2 + 0.5; v + 5 <= r.ancho / 2 - 0.3; v += 16) { filas.push(v); if (v + 11 + 5 <= r.ancho / 2 - 0.3) filas.push(v + 11); }
      for (const v0 of filas) {
        for (let u = -r.largo / 2 + 1; u + 2.5 <= r.largo / 2 - 1; u += 2.5) {
          const esquinas = [[u, v0], [u + 2.5, v0], [u + 2.5, v0 + fondo], [u, v0 + fondo]].map(([a, b]) => aMundo(a, b));
          if (!esquinas.every(libre)) continue;
          plazas.push([...aMundo(u + 1.25, v0 + fondo / 2).map(r2), Math.round((r.angulo + Math.PI / 2) * 1e4) / 1e4]);
          for (const uu of [u, u + 2.5]) {
            const raya = [...aMundo(uu, v0), ...aMundo(uu, v0 + fondo)].map(r2);
            if (!rayas.some(x => Math.abs(x[0] - raya[0]) < 0.05 && Math.abs(x[1] - raya[1]) < 0.05)) rayas.push(raya);
          }
        }
      }
      if (plazas.length) salida.push({osm: s.osm, rayas, plazas});
    }
  }
  return salida;
}

/** Casco convexo (cadena monótona). */
function casco(puntos) {
  const p = [...puntos].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bajo = [], alto = [];
  for (const q of p) { while (bajo.length >= 2 && cruz(bajo[bajo.length - 2], bajo[bajo.length - 1], q) <= 0) bajo.pop(); bajo.push(q); }
  for (const q of p.reverse()) { while (alto.length >= 2 && cruz(alto[alto.length - 2], alto[alto.length - 1], q) <= 0) alto.pop(); alto.push(q); }
  return [...bajo.slice(0, -1), ...alto.slice(0, -1)];
}

/**
 * Superficie del croquis colocada por relación: entre dos edificios casi paralelos, en un tramo [t0, t1] del largo del primero.
 * El ancho va de la fachada de A que mira a B hasta la de B que mira a A, con 2 m de holgura en cada lado.
 */
export function superficieEntre(a, b, [t0, t1]) {
  const ptsA = a.poligonos.flatMap(p => p.exterior), ptsB = b.poligonos.flatMap(p => p.exterior);
  const r = rectangulo(casco(ptsA));
  const c = Math.cos(r.angulo), s = Math.sin(r.angulo);
  const U = ([x, z]) => x * c + z * s, V = ([x, z]) => -x * s + z * c;
  const uA = ptsA.map(U), vA = ptsA.map(V), vB = ptsB.map(V);
  const u0 = Math.min(...uA), u1 = Math.max(...uA);
  const haciaB = vB.reduce((x, y) => x + y, 0) / vB.length > vA.reduce((x, y) => x + y, 0) / vA.length;
  const v0 = haciaB ? Math.max(...vA) + 2 : Math.max(...vB) + 2, v1 = haciaB ? Math.min(...vB) - 2 : Math.min(...vA) - 2;
  if (v1 - v0 < 3) return null;
  // El tramo se mide desde el extremo poniente (x menor) del edificio A.
  const [ua, ub] = c >= 0 ? [u0 + (u1 - u0) * t0, u0 + (u1 - u0) * t1] : [u1 - (u1 - u0) * t1, u1 - (u1 - u0) * t0];
  const W = (u, v) => [r2(u * c - v * s), r2(u * s + v * c)];
  return {exterior: [W(ua, v0), W(ub, v0), W(ub, v1), W(ua, v1)], interiores: []};
}

// ───────────── Tercera ronda: entradas, banquetas, mobiliario, casetas, azoteas, autos y personas ─────────────
// Mismo criterio: reglas fijas sobre la geometría de OSM; nada de esto es levantamiento. Cada grupo lleva su nota en maqueta.json.

const dentroDeAlguno = (p, anillos) => anillos.some(a => puntoEnAnillo(p, a));
function normalHaciaFuera(a, b, anillo) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l;
  const m = [(a[0] + b[0]) / 2 + nx * 0.3, (a[1] + b[1]) / 2 + nz * 0.3];
  if (puntoEnAnillo(m, anillo)) { nx = -nx; nz = -nz; }
  return [nx, nz];
}

/** Entradas: donde un andador peatonal de OSM termina a menos de 2.5 m de una fachada. Máximo tres por construcción. */
export function entradas(edificios, caminos) {
  const salida = [];
  for (const e of edificios) {
    if (e.tipo === 'cubierta') continue;
    const anillos = e.poligonos.map(p => p.exterior);
    const propias = [];
    for (const c of caminos.filter(c => c.tipo === 'peatonal')) {
      for (const q of [c.puntos[0], c.puntos[c.puntos.length - 1]]) {
        for (const anillo of anillos) {
          let mejor = null;
          for (let i = 0; i < anillo.length; i++) {
            const a = anillo[i], b = anillo[(i + 1) % anillo.length], d = distSeg(q, a, b);
            if (d < 2.5 && (!mejor || d < mejor.d)) mejor = {d, a, b};
          }
          if (!mejor) continue;
          const {a, b} = mejor, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (l < 4) continue;
          const t = Math.max(2 / l, Math.min(1 - 2 / l, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l)));
          const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          if (propias.some(o => Math.hypot(o.x - p[0], o.z - p[1]) < 10)) continue;
          const [nx, nz] = normalHaciaFuera(a, b, anillo);
          propias.push({id: e.id, x: r2(p[0]), z: r2(p[1]), nx: r2(nx), nz: r2(nz), giro: Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 1e4) / 1e4});
        }
      }
    }
    salida.push(...propias.slice(0, 3));
  }
  return salida;
}

/** Puntos a lo largo de una polilínea cada `paso` m, desplazados `lado` m a la izquierda. */
function aLoLargo(puntos, paso, lado, inicio = paso / 2) {
  const res = [];
  let resto = inicio;
  for (let i = 1; i < puntos.length; i++) {
    const [ax, az] = puntos[i - 1], [bx, bz] = puntos[i], l = Math.hypot(bx - ax, bz - az);
    if (l < 0.01) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l;
    let d = resto;
    for (; d <= l; d += paso) res.push({x: ax + ux * d - uz * lado, z: az + uz * d + ux * lado, giro: Math.atan2(uz, ux)});
    resto = d - l;
  }
  return res;
}

/**
 * Mobiliario ilustrativo: luminarias cada 24 m a un lado de los caminos, bancas cada 36 m del otro lado de los andadores
 * (con bote de basura junto a una de cada dos) y dos bancas a los lados de cada entrada.
 */
export function mobiliario({predio, edificios, superficies, caminos, entradas: ents = [], barda = null}) {
  const huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  const duras = superficies.filter(s => ['cancha', 'pista', 'alberca', 'estacionamiento'].includes(s.tipo)).flatMap(s => s.poligonos.map(p => p.exterior));
  const deportes = superficies.filter(s => ['cancha', 'pista', 'alberca'].includes(s.tipo)).flatMap(s => s.poligonos.map(p => p.exterior));
  // Las luminarias sí pueden ir dentro de un estacionamiento; bancas y botes no.
  const libreLuz = p => dentroDeAlguno([p.x, p.z], predio) && !predio.some(a => distAnillo([p.x, p.z], a) < 1.5) &&
    !huellas.some(h => puntoEnAnillo([p.x, p.z], h) || distAnillo([p.x, p.z], h) < 1.5) && !deportes.some(h => puntoEnAnillo([p.x, p.z], h)) &&
    !caminos.some(c => distPolilinea([p.x, p.z], c.puntos) < (c.tipo === 'servicio' ? 3.2 : 1.4));
  const libre = (p, margen) => dentroDeAlguno([p.x, p.z], predio) && !predio.some(a => distAnillo([p.x, p.z], a) < 1.5) &&
    !huellas.some(h => puntoEnAnillo([p.x, p.z], h) || distAnillo([p.x, p.z], h) < margen) && !duras.some(h => puntoEnAnillo([p.x, p.z], h)) &&
    !caminos.some(c => distPolilinea([p.x, p.z], c.puntos) < (c.tipo === 'servicio' ? 3.2 : 1.4));
  const lejos = (lista, p, d) => !lista.some(q => Math.hypot(q.x - p.x, q.z - p.z) < d);
  const luminarias = [], bancas = [], botes = [];
  for (const c of caminos) {
    const lado = c.tipo === 'servicio' ? 3.4 : 1.7;
    for (const p of aLoLargo(c.puntos, 24, lado)) if (libreLuz(p) && lejos(luminarias, p, 14)) luminarias.push(p);
    if (c.tipo !== 'peatonal') continue;
    let k = 0;
    for (const p of aLoLargo(c.puntos, 36, -1.8, 18)) {
      if (!libre(p, 2) || !lejos(bancas, p, 12) || !lejos(luminarias, p, 3)) continue;
      bancas.push(p);
      if (k++ % 2 === 0) { const b = {x: p.x + Math.cos(p.giro) * 1.6, z: p.z + Math.sin(p.giro) * 1.6, giro: p.giro}; if (libre(b, 1.5)) botes.push(b); }
    }
  }
  for (const e of ents) {
    const gx = Math.cos(e.giro), gz = Math.sin(e.giro);
    for (const s of [-1, 1]) {
      const p = {x: e.x + e.nx * 3.2 + gx * s * 3.2, z: e.z + e.nz * 3.2 + gz * s * 3.2, giro: e.giro};
      if (libre(p, 1.2) && lejos(bancas, p, 2)) bancas.push(p);
    }
  }
  const red = p => ({x: r2(p.x), z: r2(p.z), giro: Math.round(p.giro * 1e4) / 1e4});
  return {luminarias: luminarias.map(red), bancas: bancas.map(red), botes: botes.map(red)};
}

/** Caseta de vigilancia y pluma en cada acceso vehicular de la barda, del lado de dentro. */
export function casetas(barda, predio, edificios, superficies = []) {
  if (!barda) return [];
  const huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  const duras = superficies.filter(s => s.tipo !== 'jardin').flatMap(s => s.poligonos.map(p => p.exterior));
  const salida = [];
  for (const a of barda.accesos.filter(a => a.tipo === 'servicio')) {
    const anillo = predio[a.contorno];
    const {s} = sobreAnillo([a.x, a.z], anillo);
    const p0 = puntoEn(anillo, s), p1 = puntoEn(anillo, (s + 1) % sobreAnillo(anillo[0], anillo).perimetro);
    const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, ux = (p1[0] - p0[0]) / l, uz = (p1[1] - p0[1]) / l;
    let nx = -uz, nz = ux;
    if (!puntoEnAnillo([a.x + nx * 3, a.z + nz * 3], anillo)) { nx = -nx; nz = -nz; }
    const lado = a.ancho / 2 + 2.2;
    const c = [a.x + nx * 3.5 + ux * lado, a.z + nz * 3.5 + uz * lado];
    if (huellas.some(h => puntoEnAnillo(c, h) || distAnillo(c, h) < 2) || duras.some(h => puntoEnAnillo(c, h) || distAnillo(c, h) < 1.5)) continue;
    salida.push({x: r2(c[0]), z: r2(c[1]), giro: Math.round(Math.atan2(uz, ux) * 1e4) / 1e4,
      pluma: {x: r2(a.x + nx * 2.5 + ux * (a.ancho / 2 - 0.3)), z: r2(a.z + nz * 2.5 + uz * (a.ancho / 2 - 0.3)), largo: r2(a.ancho - 0.8)}});
  }
  return salida;
}

/** Tinacos y cubo de escalera ilustrativos sobre las azoteas: dentro de la huella, a más de 1.5 m del borde. */
export function azoteas(edificios) {
  const salida = [];
  for (const e of edificios) {
    if (e.tipo === 'cubierta') continue;
    const anillo = e.poligonos.reduce((m, p) => (area(p.exterior) > area(m) ? p.exterior : m), e.poligonos[0].exterior);
    const sup = area(anillo);
    if (sup < 150) continue;
    const r = rectangulo(anillo), c = Math.cos(r.angulo), s = Math.sin(r.angulo);
    const W = (u, v) => [r.centro[0] + u * c - v * s, r.centro[1] + u * s + v * c];
    const ok = q => puntoEnAnillo(q, anillo) && distAnillo(q, anillo) > 1.8;
    const tinacos = [], n = Math.max(1, Math.min(6, Math.round(sup / 500)));
    // Fila de tinacos cerca de un extremo del eje largo; si no caben, cerca del centro.
    for (const base of [r.largo * 0.32, -r.largo * 0.32, 0]) {
      for (let k = 0; k < n && tinacos.length < n; k++) {
        const q = W(base + (k - (n - 1) / 2) * 1.9, r.ancho * 0.18);
        if (ok(q) && !tinacos.some(t => Math.hypot(t[0] - q[0], t[1] - q[1]) < 1.6)) tinacos.push(q);
      }
      if (tinacos.length) break;
    }
    const escalera = sup >= 400 ? [W(-r.largo * 0.32, -r.ancho * 0.15), W(r.largo * 0.32, -r.ancho * 0.15), W(0, 0)].find(ok) : null;
    salida.push({id: e.id, tinacos: tinacos.map(q => q.map(r2)), ...(escalera ? {escalera: escalera.map(r2), giro: Math.round(r.angulo * 1e4) / 1e4} : {})});
  }
  return salida;
}

/** Guarniciones: el borde de cada estacionamiento y los dos lados de cada camino de servicio (polilíneas a ±2.6 m). */
export function guarniciones(superficies, caminos, predio) {
  const bordes = superficies.filter(s => s.tipo === 'estacionamiento').flatMap(s => s.poligonos.map(p => [...p.exterior, p.exterior[0]].map(q => q.map(r2))));
  const desplazar = (pts, d) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [r2(p[0] - (b[1] - a[1]) / l * d), r2(p[1] + (b[0] - a[0]) / l * d)];
  });
  const viales = [];
  for (const c of caminos.filter(c => c.tipo === 'servicio')) for (const d of [-2.6, 2.6]) {
    const linea = desplazar(c.puntos, d).filter(q => dentroDeAlguno(q, predio));
    if (linea.length > 1) viales.push(linea);
  }
  return {estacionamientos: bordes, viales, ejes: caminos.filter(c => c.tipo === 'servicio').map(c => c.puntos)};
}

/** Autos en dos tercios de los cajones y personas en los andadores: decorativos y deterministas, no son un conteo. */
export function vida({entorno, caminos, edificios}) {
  const azar = azarDe(20261219);
  const autos = [];
  const casetas = entorno.casetas ?? [];
  for (const c of entorno.cajones ?? []) for (const [x, z, ang] of c.plazas) {
    if (azar() > 0.66) continue;
    if (casetas.some(k => Math.hypot(k.x - x, k.z - z) < 4 || Math.hypot(k.pluma.x - x, k.pluma.z - z) < 4)) continue;
    autos.push([x, z, Math.round((ang + (azar() < 0.5 ? Math.PI : 0) + (azar() - 0.5) * 0.06) * 1e4) / 1e4, Math.floor(azar() * 10)]);
  }
  const huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  const personas = [];
  for (const c of caminos.filter(c => c.tipo === 'peatonal')) {
    for (const p of aLoLargo(c.puntos, 11 + azar() * 8, (azar() - 0.5) * 1.4, azar() * 10)) {
      if (huellas.some(h => puntoEnAnillo([p.x, p.z], h)) || azar() < 0.35) continue;
      personas.push([r2(p.x), r2(p.z), Math.round(azar() * 62832) / 1e4, Math.floor(azar() * 100)]);
      if (personas.length >= 160) break;
    }
  }
  for (const e of entorno.entradas ?? []) personas.push([r2(e.x + e.nx * 2.2), r2(e.z + e.nz * 2.2), Math.round(azar() * 62832) / 1e4, Math.floor(azar() * 100)]);
  return {autos, personas};
}

/** Punto medio entre las fachadas más cercanas de dos construcciones (para el asta bandera de UPIICSA). */
export function puntoEntre(a, b) {
  let mejor = null;
  for (const pa of a.poligonos.flatMap(p => p.exterior)) for (const pb of b.poligonos.flatMap(p => p.exterior)) {
    const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    if (!mejor || d < mejor.d) mejor = {d, p: [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]};
  }
  return mejor.p.map(r2);
}

/** Testeros (muros de los extremos del eje largo) de una construcción: aristas casi perpendiculares al eje en sus extremos. */
export function testeros(e) {
  const pts = e.poligonos.flatMap(p => p.exterior);
  const r = rectangulo(casco(pts)), c = Math.cos(r.angulo), s = Math.sin(r.angulo);
  const U = ([x, z]) => x * c + z * s;
  const us = pts.map(U), u0 = Math.min(...us), u1 = Math.max(...us);
  const lista = [];
  for (const p of e.poligonos) {
    const a = p.exterior;
    for (let i = 0; i < a.length; i++) {
      const p1 = a[i], p2 = a[(i + 1) % a.length], l = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      if (l < 4) continue;
      const cosEje = Math.abs(((p2[0] - p1[0]) * c + (p2[1] - p1[1]) * s) / l);
      const um = (U(p1) + U(p2)) / 2;
      if (cosEje < 0.25 && (um - u0 < 2.5 || u1 - um < 2.5)) lista.push({a: p1.map(r2), b: p2.map(r2), extremo: um - u0 < 2.5 ? 'inicio' : 'fin'});
    }
  }
  return lista;
}

/**
 * Banquetas por fuera de cada construcción (opción banquetaExterior de planteles.json). Cada muestra del contorno avanza hacia
 * fuera hasta el ancho pedido o hasta topar con el lindero, otra construcción, una cancha, la vialidad o un auto.
 * Devuelve por construcción tramos de parejas [punto al pie del muro, punto exterior].
 */
export function banquetas({edificios, predio, superficies, caminos, autos = [], accesos = [], ancho = 1.8}) {
  const anillos = edificios.map(e => e.poligonos.map(p => p.exterior)), canchas = superficies.filter(s => ['cancha', 'pista'].includes(s.tipo)).flatMap(s => s.poligonos.map(p => p.exterior));
  const viales = caminos.filter(c => c.tipo === 'servicio').map(c => c.puntos);
  const enAuto = p => autos.some(([x, z, giro]) => { const dx = p[0] - x, dz = p[1] - z, c = Math.cos(giro), s = Math.sin(giro), u = dx * c - dz * s, v = dx * s + dz * c; return Math.max(Math.abs(u), Math.abs(v)) < 2.6 && Math.min(Math.abs(u), Math.abs(v)) < 1.2; });
  const libre = (p, i) => predio.some(a => puntoEnAnillo(p, a) && distAnillo(p, a) > 0.35) && !dentroDeAlguno(p, anillos[i])
    && !anillos.some((l, k) => k !== i && l.some(a => puntoEnAnillo(p, a) || distAnillo(p, a) < 0.05))
    && !canchas.some(a => puntoEnAnillo(p, a) || distAnillo(p, a) < 0.3) && !viales.some(l => distPolilinea(p, l) < 2.7)
    && !accesos.some(a => Math.hypot(p[0] - a.x, p[1] - a.z) < a.ancho / 2 + 0.3) && !enAuto(p);
  return edificios.map((e, i) => {
    if (e.tipo === 'cubierta') return null;
    const tramos = [];
    for (const a of anillos[i]) {
      const n = a.length, normales = a.map((p, k) => normalHaciaFuera(p, a[(k + 1) % n], a)), muestras = [];
      for (let k = 0; k < n; k++) {
        const p = a[k], q = a[(k + 1) % n], largo = Math.hypot(q[0] - p[0], q[1] - p[1]), previa = normales[(k - 1 + n) % n], propia = normales[k];
        // Esquina a inglete: la banqueta conserva su ancho en los dos lados.
        const bx = previa[0] + propia[0], bz = previa[1] + propia[1], m = Math.hypot(bx, bz) || 1, coseno = Math.max(0.5, (bx * propia[0] + bz * propia[1]) / m);
        muestras.push([p, [bx / m, bz / m], ancho / coseno]);
        const pasos = Math.max(1, Math.round(largo / 1.2));
        for (let j = 1; j < pasos; j++) muestras.push([[p[0] + (q[0] - p[0]) * j / pasos, p[1] + (q[1] - p[1]) * j / pasos], propia, ancho]);
      }
      const parejas = muestras.map(([p, u, tope]) => {
        let d = 0;
        for (let t = 0.1; t <= tope + 1e-6; t += 0.1) { if (!libre([p[0] + u[0] * t, p[1] + u[1] * t], i)) break; d = t; }
        if (d > tope - 0.11 && libre([p[0] + u[0] * tope, p[1] + u[1] * tope], i)) d = tope;
        return d >= 0.5 ? [p.map(r2), [r2(p[0] + u[0] * d), r2(p[1] + u[1] * d)]] : null;
      });
      // Se recorre el anillo desde un hueco para no partir un tramo en dos.
      const hueco = parejas.indexOf(null), orden = hueco < 0 ? [...parejas, parejas[0]] : [...parejas.slice(hueco), ...parejas.slice(0, hueco)];
      let actual = [];
      for (const m of [...orden, null]) if (m) actual.push(m); else { if (actual.length > 1) tramos.push(actual); actual = []; }
    }
    return tramos.length ? {edificio: e.id, tramos} : null;
  }).filter(Boolean);
}
