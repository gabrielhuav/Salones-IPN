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
const distAnillo = (p, a) => { let d = Infinity; for (let i = 0; i < a.length; i++) d = Math.min(d, distSeg(p, a[i], a[(i + 1) % a.length])); return d; };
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
export function barda(predio, caminos, {alto = 2.4, accesoServicio = 7, accesoPeatonal = 3.5} = {}) {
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

/** Árboles ilustrativos en los jardines de OSM: rejilla con desplazamiento, con distancias mínimas a lo construido. */
export function arbolesIlustrativos({predio, superficies, edificios, caminos, arbolesOsm, accesos = []}, {paso = 8.5, semilla = 20261219} = {}) {
  const azar = azarDe(semilla);
  const jardines = superficies.filter(s => s.tipo === 'jardin').flatMap(s => s.poligonos);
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
      for (let v = -r.ancho / 2 + 0.5; v + 5 <= r.ancho / 2 - 0.3; v += 16) { filas.push(v); if (v + 11 + 5 <= r.ancho / 2 - 0.3) filas.push(v + 11); }
      for (const v0 of filas) {
        for (let u = -r.largo / 2 + 1; u + 2.5 <= r.largo / 2 - 1; u += 2.5) {
          const esquinas = [[u, v0], [u + 2.5, v0], [u + 2.5, v0 + 5], [u, v0 + 5]].map(([a, b]) => aMundo(a, b));
          if (!esquinas.every(libre)) continue;
          plazas.push([...aMundo(u + 1.25, v0 + 2.5).map(r2), Math.round((r.angulo + Math.PI / 2) * 1e4) / 1e4]);
          for (const uu of [u, u + 2.5]) {
            const raya = [...aMundo(uu, v0), ...aMundo(uu, v0 + 5)].map(r2);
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
