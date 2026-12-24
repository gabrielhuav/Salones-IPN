// Detalle arquitectónico de ESIME Azcapotzalco: naves con techo de diente de sierra, fachadas por edificio, anexos, reja y accesos.
// Sólo actúa si la maqueta trae `entorno.detalleEsimeAzcapotzalco` (campus-esime-azcapotzalco/detalle-maqueta.mjs); los demás planteles no cambian.
// Cada edificio conserva su grupo `Edificio_<id>` y su huella de OSM: aquí se sustituye el prisma genérico por volúmenes con relieve.
// La forma viene de la lámina oficial del IPN y de mirar Google Maps y Street View; las medidas salen de la huella y de conteos (módulos, pisos).
// Lo que no se pudo ver (caras ocultas por árboles, medidas verticales) está marcado como supuesto en REVISION_50_ZONAS_2026-12-24.md.
import * as THREE from 'three';

const C = {
  blanco: '#efece4', crema: '#cfc2a2', ladrillo: '#b4684f', guinda: '#7a2b2d', guindaClaro: '#9a3b38', techo: '#93493c', techoClaro: '#a56a58', lamina: '#a88478',
  concreto: '#cfcabd', concretoClaro: '#dedacf', gris: '#8f8f88', oscuro: '#3a3d40', vidrio: '#4d5f6d', aluminio: '#c9cccd', negro: '#26282a',
  reja: '#a02c2c', murete: '#e6e3da', domo: '#e8ebe9', equipo: '#c4c7c5', verde: '#3f6b43', verdeOscuro: '#2f5238', tronco: '#76583b', palma: '#5b7d3f',
  madera: '#8a6a4a', amarillo: '#d9a92c',
};

/** Acumulador de piezas con índice: una malla por nombre y color. */
class Lote {
  constructor() { this.m = new Map(); }
  de(nombre, color, extra) {
    const k = nombre + '|' + color;
    if (!this.m.has(k)) this.m.set(k, {nombre, color, extra, p: [], n: [], i: []});
    return this.m.get(k);
  }
  /** Cara plana de 3 o 4 vértices [x, y, z]; la normal sale del orden (antihorario visto desde fuera). */
  cara(d, v) {
    const [a, b, c] = v, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n) || 1; n = n.map(q => q / l);
    const b0 = d.p.length / 3;
    for (const q of v) { d.p.push(...q); d.n.push(...n); }
    d.i.push(b0, b0 + 1, b0 + 2); if (v.length === 4) d.i.push(b0, b0 + 2, b0 + 3);
  }
  /** Hexaedro: base [4 puntos] y tapa [4 puntos], ambos en el mismo sentido visto desde arriba (cualquiera: se orienta solo). */
  hexa(d, inf, sup) {
    const cx = [0, 1, 2].map(k => [...inf, ...sup].reduce((s, q) => s + q[k], 0) / 8);
    const pon = v => {
      const [a, b, c] = v, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const m = [0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / 4 - cx[k]);
      this.cara(d, n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0 ? v : [...v].reverse());
    };
    pon(sup); pon(inf);
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; pon([inf[k], inf[j], sup[j], sup[k]]); }
  }
  /** Caja en el marco local F: [u0, u1] × [v0, v1] × [y0, y1]. */
  caja(nombre, color, F, u0, u1, v0, v1, y0, y1, extra) {
    if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3 || y1 - y0 < 1e-3) return;
    const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => F.p(u, v));
    this.hexa(this.de(nombre, color, extra), q.map(([x, z]) => [x, y0, z]), q.map(([x, z]) => [x, y1, z]));
  }
  cilindro(nombre, color, x, z, r0, r1, y0, y1, lados = 10, extra) {
    const d = this.de(nombre, color, extra), a = k => k / lados * Math.PI * 2, b0 = d.p.length / 3, pend = (r0 - r1) / (y1 - y0 || 1);
    for (let k = 0; k <= lados; k++) { const c = Math.cos(a(k)), s = Math.sin(a(k)), l = Math.hypot(1, pend); d.p.push(x + c * r0, y0, z + s * r0, x + c * r1, y1, z + s * r1); d.n.push(c / l, pend / l, s / l, c / l, pend / l, s / l); }
    for (let k = 0; k < lados; k++) { const q = b0 + k * 2; d.i.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    const t0 = d.p.length / 3; d.p.push(x, y1, z); d.n.push(0, 1, 0);
    for (let k = 0; k <= lados; k++) { d.p.push(x + Math.cos(a(k)) * r1, y1, z + Math.sin(a(k)) * r1); d.n.push(0, 1, 0); }
    for (let k = 0; k < lados; k++) d.i.push(t0, t0 + k + 2, t0 + k + 1);
  }
  volcar(grupo, material) {
    for (const d of this.m.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3));
      g.setIndex(d.i);
      const m = new THREE.Mesh(g, material(d.color, d.extra ?? {}));
      m.name = d.nombre; m.castShadow = true; m.receiveShadow = true;
      grupo.add(m);
    }
    return grupo;
  }
}

const VIDRIO = {roughness: 0.3, metalness: 0.1};

function marco(anillo) {
  const ex = f => anillo.reduce((m, p) => (f(p) > f(m) ? p : m));
  const no = ex(p => -p[0] - p[1]), ne = ex(p => p[0] - p[1]), so = ex(p => p[1] - p[0]);
  const lu = Math.hypot(ne[0] - no[0], ne[1] - no[1]), lv = Math.hypot(so[0] - no[0], so[1] - no[1]);
  const U = [(ne[0] - no[0]) / lu, (ne[1] - no[1]) / lu], V = [(so[0] - no[0]) / lv, (so[1] - no[1]) / lv];
  return {lu, lv, U, V, p: (u, v) => [no[0] + U[0] * u + V[0] * v, no[1] + U[1] * u + V[1] * v]};
}
/** Marco girado un cuarto: su u corre a lo largo de la cara pedida y su v entra al edificio. Así una sola función dibuja cualquier fachada. */
function cara(F, lado, u0, u1, v0, v1) {
  const P = {N: (a, b) => F.p(u0 + a, v0 + b), S: (a, b) => F.p(u1 - a, v1 - b), E: (a, b) => F.p(u1 - b, v0 + a), O: (a, b) => F.p(u0 + b, v1 - a)}[lado];
  return {largo: lado === 'N' || lado === 'S' ? u1 - u0 : v1 - v0, p: P};
}

/**
 * Fachada con relieve. `tipo`:
 *  'cinta'  antepecho y dintel macizos con ventana corrida remetida; 'cortina' vidrio de piso a techo con montantes; 'ciega' muro liso.
 */
function fachada(L, f, y0, pisos, h, o) {
  const {tipo = 'cinta', muro = C.blanco, modulo = 1.6, eje = 5, columnas = null, saliente = 0.12, faldon = null, antepecho = 1.0, dintel = 0.65, hondo = 0.42, montante = C.oscuro, id = ''} = o, l = f.largo;
  if (tipo === 'ciega') { L.caja('Muro_' + id, muro, f, 0, l, 0, hondo, y0, y0 + pisos * h); return; }
  for (let k = 0; k < pisos; k++) {
    const b = y0 + k * h, ap = tipo === 'cortina' ? 0.25 : antepecho, dt = tipo === 'cortina' ? 0.35 : dintel;
    L.caja('Muro_' + id, muro, f, 0, l, 0, hondo, b, b + ap);
    L.caja('Muro_' + id, muro, f, 0, l, 0, hondo, b + h - dt, b + h);
    L.caja('Ventanas_' + id, C.vidrio, f, 0.3, l - 0.3, hondo - 0.1, hondo - 0.02, b + ap, b + h - dt, VIDRIO);
    // Montantes y travesaño de la cancelería.
    const n = Math.max(1, Math.round((l - 0.6) / modulo)), m = (l - 0.6) / n;
    for (let i = 0; i <= n; i++) L.caja('Montante_' + id, montante, f, 0.3 + i * m - 0.035, 0.3 + i * m + 0.035, hondo - 0.2, hondo - 0.08, b + ap, b + h - dt);
    L.caja('Travesano_' + id, montante, f, 0.3, l - 0.3, hondo - 0.17, hondo - 0.09, b + ap + (h - ap - dt) * 0.62, b + ap + (h - ap - dt) * 0.62 + 0.06);
    // Machones en los extremos: la ventana no llega a la esquina.
    for (const [a, c] of [[0, 0.3], [l - 0.3, l]]) L.caja('Muro_' + id, muro, f, a, c, 0, hondo, b + ap, b + h - dt);
    // Repisa que sombrea el antepecho.
    if (tipo === 'cinta') L.caja('Repisa_' + id, C.concretoClaro, f, 0.1, l - 0.1, -0.1, 0.02, b + ap - 0.08, b + ap);
    // Faldón metálico inclinado sobre cada ventana.
    if (faldon) {
      const nf = Math.max(1, Math.round(l / 4)), mf = l / nf, a = b + h - dt + 0.45, d = L.de('Faldones_' + id, faldon);
      for (let i = 0; i < nf; i++) {
        const q = (u, v, y) => { const [x, z] = f.p(u, v); return [x, y, z]; }, u0 = i * mf + 0.04, u1 = (i + 1) * mf - 0.04;
        L.hexa(d, [q(u0, 0.02, a - 0.08), q(u1, 0.02, a - 0.08), q(u1, -1.05, a - 0.75), q(u0, -1.05, a - 0.75)], [q(u0, 0.02, a), q(u1, 0.02, a), q(u1, -1.05, a - 0.67), q(u0, -1.05, a - 0.67)]);
      }
    }
  }
  if (columnas) {
    const n = Math.max(1, Math.round(l / eje)), m = l / n;
    for (let i = 0; i <= n; i++) { const c = Math.min(l - 0.2, Math.max(0.2, i * m)); L.caja('Columnas_' + id, columnas, f, c - 0.2, c + 0.2, -saliente, hondo * 0.6, y0, y0 + pisos * h); }
  }
}

/** Cuerpo de varios pisos con una fachada por cara, faldón de azotea y pretil. */
function cuerpo(L, F, u0, u1, v0, v1, o) {
  const {y0 = 0, pisos, h, caras, id, techo = C.techo, fascia = C.concretoClaro, vuelo = 0.18, pretil = 0.45, entrepiso = null, zocalo = true} = o, alto = y0 + pisos * h, g = 0.42;
  L.caja('Nucleo_' + id, C.oscuro, F, u0 + g, u1 - g, v0 + g, v1 - g, y0, alto - 0.05);
  for (const lado of 'NSEO') fachada(L, cara(F, lado, u0, u1, v0, v1), y0, pisos, h, {id, ...(caras[lado] ?? {tipo: 'ciega'})});
  L.caja('Techo_' + id, techo, F, u0 - vuelo, u1 + vuelo, v0 - vuelo, v1 + vuelo, alto, alto + 0.12);
  // Faldón perimetral (fascia) y pretil bajo.
  const aro = (nombre, color, s, gr, a, b) => {
    L.caja(nombre, color, F, u0 - s, u1 + s, v0 - s, v0 - s + gr, a, b); L.caja(nombre, color, F, u0 - s, u1 + s, v1 + s - gr, v1 + s, a, b);
    L.caja(nombre, color, F, u0 - s, u0 - s + gr, v0 - s + gr, v1 + s - gr, a, b); L.caja(nombre, color, F, u1 + s - gr, u1 + s, v0 - s + gr, v1 + s - gr, a, b);
  };
  aro('Fascia_' + id, fascia, vuelo + 0.06, 0.2, alto - 0.42, alto + pretil);
  if (entrepiso) for (let k = 1; k < pisos; k++) aro('Entrepiso_' + id, entrepiso, 0.12, 0.14, y0 + k * h - 0.18, y0 + k * h + 0.12);
  if (zocalo && y0 === 0) aro('Zocalo_' + id, '#a9a294', 0.05, 0.08, 0, 0.35);
  return alto + 0.12;
}

/** Nave con techo de diente de sierra: n módulos de norte a sur; cada uno sube al norte (vidrio) y baja al sur. */
function sierra(L, F, u0, u1, v0, v1, n, o) {
  const {id, bajo = 5.4, alto = 8.4, muro = C.crema, techo = C.techo, remate = C.guinda, columnasO = true, extractores = [], ultimoConNervios = false} = o, m = (v1 - v0) / n;
  const q = (u, v, y) => { const [x, z] = F.p(u, v); return [x, y, z]; };
  const W = L.de('Muro_nave_' + id, muro), T = L.de('Techo_sierra_' + id, techo), R = L.de('Remate_sierra_' + id, remate);
  for (let k = 0; k < n; k++) {
    const a = v0 + k * m, b = a + m;
    // Cuerpo del módulo (prisma trapezoidal) y su cubierta inclinada con un vuelo corto.
    L.hexa(W, [q(u0, a, 0), q(u1, a, 0), q(u1, b, 0), q(u0, b, 0)], [q(u0, a, alto), q(u1, a, alto), q(u1, b, bajo), q(u0, b, bajo)]);
    L.hexa(T, [q(u0 - 0.1, a - 0.35, alto + 0.06), q(u1 + 0.1, a - 0.35, alto + 0.06), q(u1 + 0.1, b, bajo + 0.0), q(u0 - 0.1, b, bajo + 0.0)],
      [q(u0 - 0.1, a - 0.35, alto + 0.22), q(u1 + 0.1, a - 0.35, alto + 0.22), q(u1 + 0.1, b, bajo + 0.16), q(u0 - 0.1, b, bajo + 0.16)]);
    // Remate metálico: sigue la pendiente en los dos costados y corona la cresta.
    for (const [ua, ub] of [[u0 - 0.2, u0 + 0.02], [u1 - 0.02, u1 + 0.2]]) L.hexa(R, [q(ua, a - 0.35, alto - 0.25), q(ub, a - 0.35, alto - 0.25), q(ub, b, bajo - 0.3), q(ua, b, bajo - 0.3)],
      [q(ua, a - 0.35, alto + 0.3), q(ub, a - 0.35, alto + 0.3), q(ub, b, bajo + 0.24), q(ua, b, bajo + 0.24)]);
    L.caja('Remate_sierra_' + id, remate, F, u0 - 0.2, u1 + 0.2, a - 0.42, a - 0.3, alto - 0.12, alto + 0.3);
    // Ventanal norte del diente, con montantes.
    const y0 = bajo + 0.35, y1 = alto - 0.2, l = u1 - u0;
    L.caja('Ventanas_sierra_' + id, C.vidrio, F, u0 + 0.4, u1 - 0.4, a - 0.09, a + 0.02, y0, y1, VIDRIO);
    const nm = Math.round((l - 0.8) / 2), mm = (l - 0.8) / nm;
    for (let i = 0; i <= nm; i++) L.caja('Montante_sierra_' + id, C.negro, F, u0 + 0.4 + i * mm - 0.04, u0 + 0.4 + i * mm + 0.04, a - 0.15, a - 0.05, y0, y1);
    L.caja('Montante_sierra_' + id, C.negro, F, u0 + 0.4, u1 - 0.4, a - 0.15, a - 0.05, (y0 + y1) / 2 - 0.03, (y0 + y1) / 2 + 0.03);
    // Canalón en el valle.
    if (k) L.caja('Canalon_' + id, C.gris, F, u0, u1, a - 0.62, a - 0.16, bajo + 0.1, bajo + 0.26);
    if (columnasO) L.caja('Columnas_nave_' + id, C.oscuro, F, u0 - 0.16, u0 + 0.1, a - 0.22, a + 0.22, 0, alto - 0.3);
    if (ultimoConNervios && k === n - 1) for (const t of [0.25, 0.5, 0.75]) {
      const u = u0 + l * t; L.hexa(R, [q(u - 0.12, a, alto + 0.1), q(u + 0.12, a, alto + 0.1), q(u + 0.12, b, bajo + 0.05), q(u - 0.12, b, bajo + 0.05)], [q(u - 0.12, a, alto + 0.42), q(u + 0.12, a, alto + 0.42), q(u + 0.12, b, bajo + 0.36), q(u - 0.12, b, bajo + 0.36)]);
    }
  }
  if (columnasO) L.caja('Columnas_nave_' + id, C.oscuro, F, u0 - 0.16, u0 + 0.1, v1 - 0.22, v1 + 0.1, 0, bajo - 0.3);
  L.caja('Zocalo_nave_' + id, '#8d8878', F, u0 - 0.06, u0 + 0.02, v0, v1, 0, 0.4);
  // Extractores de hongo sobre la pendiente.
  for (const [u, k, t] of extractores) {
    const y = alto + (bajo - alto) * t, [x, z] = F.p(u0 + (u1 - u0) * u, v0 + (k + t) * m);
    L.cilindro('Extractor_' + id, C.gris, x, z, 0.42, 0.42, y - 0.15, y + 1.25, 10); L.cilindro('Extractor_sombrero_' + id, C.oscuro, x, z, 0.95, 0.12, y + 1.2, y + 1.65, 12);
  }
}

/** Escalones frente a una puerta: ancho a lo largo de la cara. */
function escalones(L, f, u, ancho, n, id, h = 0.15) {
  for (let k = 0; k < n; k++) L.caja('Escalones_' + id, C.concretoClaro, f, u - ancho / 2, u + ancho / 2, -0.35 * (n - k) - 0.9, 0, k * h, (k + 1) * h);
}
const tinaco = (L, F, u, v, y, id, color = C.negro) => { const [x, z] = F.p(u, v); L.cilindro('Tinacos_' + id, color, x, z, 0.55, 0.55, y, y + 1.15, 12); L.cilindro('Tinacos_' + id, color, x, z, 0.55, 0.2, y + 1.15, y + 1.35, 12); };

const EDIFICIOS = {
  // Dos pisos blancos con faldones guinda; ventana corrida, puerta al oriente y testero sur con mural.
  'edificio-1'(L, F, h) {
    const id = 'edificio-1', v = {tipo: 'cinta', columnas: C.guinda, eje: 9.4, saliente: 0.1};
    const y = cuerpo(L, F, 0, F.lu, 0, F.lv, {id, pisos: 2, h, caras: {E: v, O: v, N: {tipo: 'ciega'}, S: {tipo: 'ciega'}}, fascia: C.guinda, entrepiso: C.guinda, vuelo: 0.55, pretil: 0.25});
    const e = cara(F, 'E', 0, F.lu, 0, F.lv);
    escalones(L, e, F.lv * 0.59, 6, 2, id);
    L.caja('Marquesina_' + id, C.guinda, e, F.lv * 0.59 - 3.4, F.lv * 0.59 + 3.4, -2.3, 0, 3.05, 3.3);
    // Azotea: dos cubos oscuros al norte y una hilera de domos claros al centro.
    for (const [u, w] of [[0.22, 9], [0.62, 9.5]]) { L.caja('Cubo_azotea_' + id, C.concreto, F, F.lu * u, F.lu * u + 3, w, w + 4, y, y + 0.7); L.caja('Domo_cubo_' + id, C.vidrio, F, F.lu * u + 0.25, F.lu * u + 2.75, w + 0.25, w + 3.75, y + 0.7, y + 0.85, VIDRIO); }
    for (let k = 0; k < 6; k++) L.caja('Domos_' + id, C.domo, F, 3 + k * 1.5, 4 + k * 1.5, F.lv * 0.56, F.lv * 0.56 + 1, y, y + 0.45);
    tinaco(L, F, 3, F.lv - 6, y, id); tinaco(L, F, 4.6, F.lv - 6, y, id);
    // Testero sur: panel claro con franjas guinda y verde (el mural no se reproduce).
    const s = cara(F, 'S', 0, F.lu, 0, F.lv);
    L.caja('Panel_mural_' + id, '#f6f4ee', s, 2.2, F.lu - 2.2, -0.08, 0.02, 1.2, 5.9); L.caja('Franja_mural_' + id, C.guinda, s, 2.2, F.lu - 2.2, -0.12, -0.06, 1.2, 1.75); L.caja('Franja_mural_verde_' + id, '#2e7a5b', s, 2.2, F.lu - 2.2, -0.12, -0.06, 5.35, 5.9);
  },
  // Nave poniente de 10 dientes y crujía de dos pisos al oriente, con campo de domos entre ambas.
  'edificio-2'(L, F, h) {
    const id = 'edificio-2', s = F.lu * 0.49;
    sierra(L, F, 0, s, 0, F.lv, 10, {id, extractores: [[0.3, 2, 0.5], [0.7, 6, 0.5]]});
    const y = cuerpo(L, F, s, F.lu, 0, F.lv, {id, pisos: 2, h, caras: {E: {tipo: 'cinta', columnas: C.concretoClaro, eje: 4.5, saliente: 0.5}, N: {tipo: 'cinta', modulo: 2}, S: {tipo: 'cinta', modulo: 2}, O: {tipo: 'ciega'}}, fascia: C.guinda, vuelo: 0.3});
    // Campo de domos en tresbolillo (unos claros y otros oscuros) e hilera de registros: conteo aproximado por módulo de la nave.
    let k = 0;
    for (let w = 3.5; w < F.lv - 3; w += 2.55) for (let c = 0; c < 4; c++, k++) {
      const u = s + 1.6 + c * 1.75 + ((Math.round(w / 2.55) % 2) ? 0.6 : 0), claro = k % 9 === 4 || k % 23 === 7;
      L.caja('Base_domo_' + id, C.concreto, F, u, u + 1.05, w, w + 1.05, y, y + 0.28); L.caja('Domos_' + id, claro ? C.domo : '#9aa3a6', F, u + 0.08, u + 0.97, w + 0.08, w + 0.97, y + 0.28, y + 0.46);
    }
    for (let w = 3; w < F.lv - 2; w += 3) L.caja('Registros_azotea_' + id, C.gris, F, s + 9.8, s + 10.5, w, w + 0.8, y, y + 0.4);
    // Dos cubos de luz sobre la crujía oriente.
    for (const t of [0.2, 0.84]) { const w = F.lv * t; L.caja('Cubo_azotea_' + id, C.concreto, F, F.lu - 7.6, F.lu - 4.2, w - 3.4, w + 3.4, y, y + 0.9); L.caja('Domo_cubo_' + id, C.vidrio, F, F.lu - 7.3, F.lu - 4.5, w - 3.1, w + 3.1, y + 0.9, y + 1.05, VIDRIO); }
    const e = cara(F, 'E', 0, F.lu, 0, F.lv); for (const t of [0.3, 0.72]) escalones(L, e, F.lv * t, 4, 2, id);
  },
  // Nave poniente de 10 dientes sobre la Cerrada de Cecati (muro de ladrillo vidriado) y crujía de dos pisos al estacionamiento.
  'edificio-3'(L, F, h) {
    const id = 'edificio-3', s = F.lu * 0.71;
    sierra(L, F, 0, s, 0, F.lv, 10, {id, extractores: [[0.12, 3, 0.35], [0.4, 6, 0.4], [0.62, 6, 0.55], [0.2, 7, 0.5], [0.55, 7, 0.45], [0.25, 9, 0.4]]});
    const y = cuerpo(L, F, s, F.lu, 0, F.lv, {id, pisos: 2, h, caras: {E: {tipo: 'cinta', columnas: C.concretoClaro, eje: 4.5, saliente: 0.5}, N: {tipo: 'cinta', modulo: 2}, S: {tipo: 'cinta', modulo: 2}, O: {tipo: 'ciega'}}, fascia: C.guinda, vuelo: 0.3});
    // Equipos al norte de la crujía.
    for (const [u, v, a, b, c] of [[5, 5.5, 3.2, 0.9, 0.7], [7.4, 13, 1.6, 2.4, 1.3], [5.2, 18, 1.4, 1.4, 1.1], [7, 18.2, 1.4, 1.4, 1.1]]) L.caja('Equipo_azotea_' + id, C.equipo, F, s + u - a / 2, s + u + a / 2, v - b / 2, v + b / 2, y, y + c);
    tinaco(L, F, s + 6, 21, y, id); tinaco(L, F, s + 7.5, 21, y, id, C.domo); tinaco(L, F, s + 4, F.lv * 0.66, y, id);
    L.caja('Junta_azotea_' + id, C.concreto, F, s + 0.4, F.lu - 0.4, F.lv * 0.5 - 0.1, F.lv * 0.5 + 0.1, y, y + 0.16);
    const e = cara(F, 'E', 0, F.lu, 0, F.lv); for (const t of [0.2, 0.62]) escalones(L, e, F.lv * t, 4, 2, id);
  },
  // Cuerpo de tres pisos con aletas verticales y, al norte, la biblioteca más baja con cancel de vidrio.
  'edificio-4'(L, F, h) {
    const id = 'edificio-4', n = F.lv * 0.2, v = {tipo: 'cortina', columnas: C.blanco, eje: 3.6, saliente: 0.55, modulo: 1.2};
    const y1 = cuerpo(L, F, 0, F.lu, 0, n, {id: id + '_biblioteca', pisos: 1, h: 4.4, caras: {N: {...v, eje: 4.8}, E: {...v, eje: 4.2}, O: {...v, eje: 4.2}, S: {tipo: 'ciega'}}, fascia: C.guinda, vuelo: 0.4});
    const y = cuerpo(L, F, 0, F.lu, n, F.lv, {id, pisos: 3, h, caras: {E: v, O: v, N: {tipo: 'ciega'}, S: {tipo: 'ciega'}}, fascia: C.guinda, vuelo: 0.3});
    L.caja('Equipo_azotea_' + id, C.equipo, F, 5, 7, 4, 5.6, y1, y1 + 0.9);
    // Tres hileras de condensadoras al centro de la azotea.
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) L.caja('Condensadoras_' + id, k % 3 ? C.equipo : C.gris, F, 4 + k * 1.35, 5 + k * 1.35, F.lv * 0.56 + r * 2.1, F.lv * 0.56 + r * 2.1 + 0.9, y, y + 0.95);
    tinaco(L, F, 4, F.lv - 5, y, id); tinaco(L, F, 5.6, F.lv - 5, y, id); tinaco(L, F, 7.2, F.lv - 5, y, id, C.domo);
    L.caja('Cubo_escalera_' + id, C.blanco, F, F.lu - 6, F.lu - 1.2, F.lv - 9, F.lv - 4.5, y, y + 2.5); L.caja('Techo_cubo_' + id, C.techo, F, F.lu - 6.2, F.lu - 1, F.lv - 9.2, F.lv - 4.3, y + 2.5, y + 2.65);
    escalones(L, cara(F, 'N', 0, F.lu, 0, F.lv), F.lu * 0.5, 5, 3, id);
  },
  // Nave de 8 dientes (siete a la vista y uno bajo árboles) y crujía de dos pisos al oriente.
  'edificio-5'(L, F, h) {
    const id = 'edificio-5', s = F.lu * 0.72;
    sierra(L, F, 0, s, 0, F.lv, 8, {id, ultimoConNervios: true, columnasO: true});
    const y = cuerpo(L, F, s, F.lu, 0, F.lv, {id, pisos: 2, h, caras: {E: {tipo: 'cinta', columnas: C.concretoClaro, eje: 4.5, saliente: 0.5}, N: {tipo: 'cinta', modulo: 2}, S: {tipo: 'ciega'}, O: {tipo: 'ciega'}}, fascia: C.guinda, vuelo: 0.3});
    L.caja('Cubo_azotea_' + id, C.concreto, F, s + 2, s + 5, F.lv * 0.8, F.lv * 0.8 + 3.4, y, y + 0.8);
    for (const t of [0.42, 0.52, 0.66]) L.caja('Equipo_azotea_' + id, C.equipo, F, s + 1.4, s + 2.5, F.lv * t, F.lv * t + 1.6, y, y + 0.8);
    escalones(L, cara(F, 'E', 0, F.lu, 0, F.lv), F.lv * 0.18, 4, 2, id);
  },
  // Dos pisos con faldón oscuro, pórtico al norte y el número pintado en el testero oriente.
  'edificio-6'(L, F, h) {
    const id = 'edificio-6', v = {tipo: 'cinta', columnas: C.guinda, eje: 4.8, saliente: 0.14};
    const y = cuerpo(L, F, 0, F.lu, 0, F.lv, {id, pisos: 2, h, caras: {N: v, S: v, E: {tipo: 'ciega'}, O: {tipo: 'ciega'}}, fascia: '#4a3a38', entrepiso: '#4a3a38', vuelo: 0.7, pretil: 0.3});
    const n = cara(F, 'N', 0, F.lu, 0, F.lv), l = F.lu;
    // Pórtico: columnas exentas y volado frente a la planta baja, desde el patio.
    L.caja('Portico_' + id, C.concretoClaro, n, 2, l - 3, -2.4, 0, h - 0.28, h - 0.02);
    for (let u = 2.3; u < l - 3; u += 4.8) L.caja('Columnas_portico_' + id, C.guinda, n, u - 0.15, u + 0.15, -2.3, -2.0, 0, h - 0.28);
    for (const [u, w] of [[8, 5], [24, 9], [41, 6]]) L.caja('Equipo_azotea_' + id, C.equipo, F, u, u + 2, w, w + 1.4, y, y + 0.8);
    tinaco(L, F, l * 0.8, 6, y, id); tinaco(L, F, l * 0.8 + 1.6, 6, y, id);
    return {rotulo: {texto: '6', lado: 'E', alto: 4.6, ancho: 3.2, color: '#26282a'}};
  },
  // Dos pisos con faldones blancos inclinados en ambas plantas y testero norte liso con recuadro.
  'edificio-8'(L, F, h) {
    const id = 'edificio-8', v = {tipo: 'cortina', faldon: '#f3f3ef', modulo: 1.5, columnas: C.aluminio, eje: 7.4, saliente: 0.02}, n = 6;
    L.caja('Muro_' + id, C.blanco, F, 0, F.lu, 0, n, 0, 2 * h);
    const y = cuerpo(L, F, 0, F.lu, n, F.lv, {id, pisos: 2, h, caras: {E: v, O: v, S: {tipo: 'ciega'}, N: {tipo: 'ciega'}}, fascia: C.concreto, vuelo: 0.1, pretil: 0.2});
    L.caja('Techo_' + id, C.techo, F, 0, F.lu, 0, n, 2 * h, 2 * h + 0.12);
    L.caja('Fascia_' + id, C.concreto, F, -0.12, F.lu + 0.12, -0.12, 0.08, 2 * h - 0.4, 2 * h + 0.3); for (const u of [-0.12, F.lu - 0.08]) L.caja('Fascia_' + id, C.concreto, F, u, u + 0.2, 0, n, 2 * h - 0.4, 2 * h + 0.3);
    // Registros en hileras y cuatro tinacos sobre la azotea.
    for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) L.caja('Registros_azotea_' + id, C.gris, F, 1.6 + k * 1.6, 2.4 + k * 1.6, 9 + r * 5.4, 9.8 + r * 5.4, y, y + 0.35);
    [C.negro, C.domo, C.domo, C.negro].forEach((c, k) => tinaco(L, F, 7 + k * 1.35, F.lv * 0.55, y, id, c));
    const e = cara(F, 'E', 0, n > 0 ? F.lu : 0, 0, F.lv);
    for (const [a, b, c, d] of [[0.9, n - 0.9, 1.5, 1.62], [0.9, n - 0.9, 5.6, 5.72], [0.9, 1.02, 1.5, 5.72], [n - 1.02, n - 0.9, 1.5, 5.72]]) L.caja('Recuadro_' + id, C.guinda, e, a, b, -0.06, 0.02, c, d);
    escalones(L, e, F.lv * 0.45, 4, 2, id);
    return {rotulo: {texto: 'IPN', lado: 'E', alto: 3.6, ancho: 3.4, color: C.guinda, en: n / 2}};
  },
  // Cuatro pisos de ventana corrida; azotea con trabes a la vista y núcleo de escalera al oriente.
  'edificio-10'(L, F, h) {
    const id = 'edificio-10', v = {tipo: 'cinta', antepecho: 1.1, dintel: 0.5, modulo: 1.5, columnas: C.concreto, eje: 4.1, saliente: 0.08};
    const y = cuerpo(L, F, 0, F.lu, 0, F.lv, {id, pisos: 4, h, caras: {E: v, O: v, N: {tipo: 'ciega'}, S: {tipo: 'ciega'}}, fascia: C.concreto, entrepiso: C.concreto, vuelo: 0.2, techo: '#6f6b60', pretil: 0.75});
    // Trabes transversales: la azotea se ve dividida en celdas.
    const n = 16; for (let k = 1; k < n; k++) L.caja('Trabes_azotea_' + id, C.concretoClaro, F, 0.1, F.lu - 0.1, F.lv * k / n - 0.18, F.lv * k / n + 0.18, y, y + 0.6);
    L.caja('Trabes_azotea_' + id, C.concretoClaro, F, F.lu * 0.76, F.lu * 0.76 + 0.3, 0.1, F.lv - 0.1, y, y + 0.6);
    // Núcleo de escalera: sobresale 3.4 m al oriente y sube sobre la azotea.
    const a = F.lv * 0.42, b = F.lv * 0.58, H = y + 2.6;
    L.caja('Nucleo_escalera_' + id, C.blanco, F, F.lu - 0.1, F.lu + 3.4, a, b, 0, H); L.caja('Nucleo_escalera_' + id, C.blanco, F, F.lu * 0.42, F.lu, a, b, y, H);
    L.caja('Techo_nucleo_' + id, C.techo, F, F.lu * 0.42 - 0.2, F.lu + 3.6, a - 0.2, b + 0.2, H, H + 0.18);
    const e = cara(F, 'E', 0, F.lu + 3.4, a, b), l = b - a;
    L.caja('Ventanas_nucleo_' + id, C.vidrio, e, l * 0.3, l * 0.7, -0.05, 0.03, 1, H - 0.8, VIDRIO); for (let k = 1; k < 5; k++) L.caja('Montante_' + id, C.negro, e, l * 0.3, l * 0.7, -0.1, -0.02, k * h - 0.08, k * h + 0.08);
    for (const t of [0.3, 0.433, 0.567, 0.7]) L.caja('Montante_' + id, C.negro, e, l * t - 0.04, l * t + 0.04, -0.1, -0.02, 1, H - 0.8);
    tinaco(L, F, F.lu * 0.55, F.lv * 0.47, H + 0.18, id); tinaco(L, F, F.lu * 0.7, F.lv * 0.47, H + 0.18, id);
  },
};

const ANEXOS = {
  prefabricada: {pisos: 1, h: 3, caras: {N: {tipo: 'cinta', modulo: 1.4, eje: 3.2, columnas: C.guinda}, S: {tipo: 'cinta', modulo: 1.4, eje: 3.2, columnas: C.guinda}}, fascia: C.guinda, vuelo: 0.4, pretil: 0.1},
  servicio: {pisos: 1, h: 3, caras: {N: {tipo: 'cinta', antepecho: 1.9, dintel: 0.4}, S: {tipo: 'cinta', antepecho: 1.9, dintel: 0.4}}, fascia: C.guinda, vuelo: 0.25, pretil: 0.25},
  decanato: {pisos: 1, h: 3.4, caras: {S: {tipo: 'cinta', modulo: 1.5}, O: {tipo: 'cinta', modulo: 1.5}}, fascia: C.blanco, vuelo: 0.35, pretil: 0.5},
  curvo: {pisos: 2, h: 3.4, caras: {E: {tipo: 'cinta', antepecho: 1.25, dintel: 0.5}, O: {tipo: 'cinta', antepecho: 1.25, dintel: 0.5}, N: {tipo: 'cortina', columnas: C.blanco, eje: 4.3}, S: {tipo: 'ciega'}}, fascia: C.concretoClaro, vuelo: 0.1, pretil: 0.7},
  'nave-baja': {pisos: 1, h: 4.6, caras: {N: {tipo: 'cinta', antepecho: 2.6, dintel: 0.5, modulo: 2}, S: {tipo: 'cinta', antepecho: 2.6, dintel: 0.5, modulo: 2}}, fascia: C.guinda, vuelo: 0.3, pretil: 0.15, techo: C.techoClaro},
};

function anexo(L, a, h) {
  const F = marco(a.poligono), id = 'anexo_' + a.id;
  if (a.estilo === 'lamina') {                              // nave de muro blanco con cubierta de lámina a dos aguas
    const q = (u, v, y) => { const [x, z] = F.p(u, v); return [x, y, z]; }, l = F.lv, w = F.lu, d = L.de('Techo_lamina_' + id, C.lamina), e = 3, c = 4.3;
    L.caja('Muro_' + id, C.blanco, F, 0, w, 0, l, 0, e);
    for (const [ua, ub] of [[-0.35, w / 2], [w + 0.35, w / 2]]) L.hexa(d, [q(ua, -0.3, e - 0.08), q(ub, -0.3, c - 0.12), q(ub, l + 0.3, c - 0.12), q(ua, l + 0.3, e - 0.08)], [q(ua, -0.3, e + 0.06), q(ub, -0.3, c), q(ub, l + 0.3, c), q(ua, l + 0.3, e + 0.06)]);
    const t = L.de('Muro_' + id, C.blanco); for (const v of [0, l - 0.2]) L.hexa(t, [q(0, v, e), q(w, v, e), q(w, v + 0.2, e), q(0, v + 0.2, e)], [q(w / 2 - 0.05, v, c - 0.1), q(w / 2 + 0.05, v, c - 0.1), q(w / 2 + 0.05, v + 0.2, c - 0.1), q(w / 2 - 0.05, v + 0.2, c - 0.1)]);
    for (let v = 1.2; v < l; v += 1.2) for (const s of [0, 1]) { const u = s ? w + 0.35 : -0.35; L.hexa(d, [q(u, v - 0.06, e + 0.02), q(w / 2, v - 0.06, c - 0.04), q(w / 2, v + 0.06, c - 0.04), q(u, v + 0.06, e + 0.02)], [q(u, v - 0.06, e + 0.12), q(w / 2, v - 0.06, c + 0.06), q(w / 2, v + 0.06, c + 0.06), q(u, v + 0.06, e + 0.12)]); }
    const f = cara(F, 'E', 0, w, 0, l); for (let u = 2; u < l - 3; u += 4) { L.caja('Ventanas_' + id, C.vidrio, f, u, u + 2, -0.05, 0.03, 1.1, 2.3, VIDRIO); L.caja('Montante_' + id, C.oscuro, f, u + 0.96, u + 1.04, -0.09, -0.02, 1.1, 2.3); }
    return;
  }
  const o = ANEXOS[a.estilo], y = cuerpo(L, F, 0, F.lu, 0, F.lv, {id, ...o, pisos: a.pisos ?? o.pisos});
  if (a.estilo === 'curvo') {                               // esquinas redondeadas de concreto claro
    for (const [u, v] of [[0.1, 0.1], [F.lu - 0.1, 0.1], [0.1, F.lv - 0.1], [F.lu - 0.1, F.lv - 0.1]]) { const [x, z] = F.p(u, v); L.cilindro('Esquinas_' + id, C.concretoClaro, x, z, 0.75, 0.75, 0, y + 0.6, 14); }
    L.caja('Equipo_azotea_' + id, C.equipo, F, F.lu * 0.4, F.lu * 0.4 + 2, 6, 7.6, y, y + 0.9);
  }
  if (a.estilo === 'prefabricada' && F.lu > 10) for (let u = 4; u < F.lu - 3; u += 8) L.caja('Equipo_azotea_' + id, C.equipo, F, u, u + 1.1, F.lv * 0.4, F.lv * 0.4 + 0.8, y, y + 0.6);
  if (a.id === 'subestacion') {
    L.caja('Patio_subestacion', C.concreto, F, 0.5, F.lu - 0.5, -5, -0.3, 0, 0.18);
    for (const u of [2.4, 6.4]) { L.caja('Transformador', '#7d8785', F, u, u + 1.9, -3.8, -2.3, 0.18, 1.9); for (const k of [0.4, 0.95, 1.5]) { const [x, z] = F.p(u + k, -3); L.cilindro('Aisladores', '#6b3a2c', x, z, 0.1, 0.07, 1.9, 2.45, 8); } }
    for (const [u0, u1, v0, v1] of [[0.4, F.lu - 0.4, -5.05, -4.97], [0.4, 0.48, -5, -0.3], [F.lu - 0.48, F.lu - 0.4, -5, -0.3]]) { L.caja('Malla_subestacion', '#a7adad', F, u0, u1, v0, v1, 1.95, 2.05); L.caja('Malla_subestacion', '#a7adad', F, u0, u1, v0, v1, 1.0, 1.06); }
    for (const [u, v] of [[0.44, -5], [3.7, -5], [7.3, -5], [F.lu - 0.44, -5]]) L.caja('Malla_subestacion', '#a7adad', F, u - 0.04, u + 0.04, v - 0.04, v + 0.04, 0, 2.1);
  }
}

/** Reja de barrotes sobre murete, entre dos puntos. Los barrotes son prismas de tres caras: ligeros y visibles por todos lados. */
function reja(L, a, b, alto = 2.35) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) return;
  const V = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], F = {p: (u, v) => [a[0] + V[0] * u - V[1] * v, a[1] + V[1] * u + V[0] * v]};
  L.caja('Barda_murete', C.murete, F, 0, l, -0.15, 0.15, 0, 0.45);
  for (const y of [0.55, alto - 0.35]) L.caja('Reja_travesanos', C.reja, F, 0, l, -0.03, 0.03, y, y + 0.06);
  const n = Math.max(1, Math.round(l / 0.32)), d = L.de('Reja_barrotes', C.reja), r = 0.045;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * l / n, pts = [[-r, 0.03], [r, 0.03], [0, 0.03 + r * 1.6]].map(([x, z]) => F.p(u + x, z)), c = F.p(u, 0.05), b0 = d.p.length / 3;
    for (const [x, z] of pts) { const m = Math.hypot(x - c[0], z - c[1]) || 1; d.p.push(x, 0.42, z, x, alto, z); d.n.push((x - c[0]) / m, 0, (z - c[1]) / m, (x - c[0]) / m, 0, (z - c[1]) / m); }
    for (let j = 0; j < 3; j++) { const p = b0 + j * 2, q = b0 + (j + 1) % 3 * 2; d.i.push(p, q, p + 1, p + 1, q, q + 1); }
  }
  const np = Math.max(1, Math.round(l / 3)); for (let k = 0; k <= np; k++) { const u = Math.min(l - 0.06, Math.max(0.06, k * l / np)); L.caja('Reja_postes', C.guinda, F, u - 0.06, u + 0.06, -0.06, 0.06, 0, alto + 0.12); }
}

/** Parte una polilínea en tramos según una función de tipo evaluada en el punto medio de trozos de ~2 m. */
function trocear(tramo, tipoDe) {
  const salida = [];
  for (let i = 1; i < tramo.length; i++) {
    const a = tramo[i - 1], b = tramo[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2));
    let ini = 0, t0 = null; const P = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (let k = 0; k <= n; k++) { const t = k < n ? tipoDe(P(k + 0.5)) : null; if (t !== t0) { if (t0 && k > ini) salida.push({tipo: t0, a: P(ini), b: P(k)}); ini = k; t0 = t; } }
  }
  return salida;
}

function texto(lineas, {ancho = 1024, alto = 256, fondo = null, color = '#7a2b2d', peso = 'bold', colores = null} = {}) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto;
  const g = c.getContext('2d'); if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, ancho, alto); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const h = alto / (lineas.length + 0.4);
  lineas.forEach((t, k) => { g.font = `${peso} ${Math.round(h * (lineas.length > 1 ? 0.66 : 0.95))}px "Segoe UI",Arial,sans-serif`; g.fillStyle = colores?.[k] ?? color; g.fillText(t, ancho / 2, h * (k + 0.7), ancho * 0.94); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Rótulo plano vertical en (x, y, z) que mira hacia (nx, nz). */
function rotulo(nombre, tex, ancho, alto, [x, z], y, [nx, nz], transparente = true) {
  const g = new THREE.PlaneGeometry(ancho, alto); g.rotateY(Math.atan2(nx, nz)); g.translate(x, y, z);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: tex, transparent: transparente, roughness: 0.7, side: THREE.DoubleSide})); m.name = nombre; return m;
}

export function detallarEsimeAzcapotzalco(mundo, maqueta, {material}) {
  const D = maqueta.entorno?.detalleEsimeAzcapotzalco; if (!D) return;
  const h = maqueta.alturaPiso, porId = new Map(maqueta.edificios.map(e => [e.id, e]));

  // 1. Edificios: el prisma genérico se sustituye por volúmenes propios dentro del mismo grupo y la misma huella.
  for (const [id, dibujar] of Object.entries(EDIFICIOS)) {
    const e = porId.get(id), g = mundo.getObjectByName('Edificio_' + id); if (!e || !g) continue;
    g.clear();
    const F = marco(e.poligonos[0].exterior), L = new Lote(), r = dibujar(L, F, h)?.rotulo;
    L.volcar(g, material);
    if (r) { const f = cara(F, r.lado, 0, F.lu, 0, F.lv), n = {E: F.U, O: F.U.map(q => -q), S: F.V, N: F.V.map(q => -q)}[r.lado]; g.add(rotulo('Rotulo_' + id, texto([r.texto], {ancho: 256, alto: 192, color: r.color}), r.ancho, r.ancho * 0.75, f.p(r.en ?? f.largo / 2, -0.09), r.alto, n)); }
  }
  // Posgrado: conserva su patio de OSM; se le añaden faldones, columnas, barandal del patio y jardinera.
  {
    const e = porId.get('posgrado'), g = mundo.getObjectByName('Edificio_posgrado');
    if (e && g) {
      const F = marco(e.poligonos[0].exterior), P = marco(e.poligonos[0].interiores[0]), L = new Lote(), id = 'posgrado', a = e.pisos * h;
      const aro = (nombre, color, M, s, gr, y0, y1) => { const [u0, u1, v0, v1] = [-s, M.lu + s, -s, M.lv + s], g = Math.abs(gr); L.caja(nombre, color, M, u0, u1, v0, v0 + g, y0, y1); L.caja(nombre, color, M, u0, u1, v1 - g, v1, y0, y1); L.caja(nombre, color, M, u0, u0 + g, v0 + g, v1 - g, y0, y1); L.caja(nombre, color, M, u1 - g, u1, v0 + g, v1 - g, y0, y1); };
      aro('Fascia_' + id, C.guinda, F, 0.5, 0.55, a - 0.45, a + 0.1); aro('Entrepiso_' + id, C.guinda, F, 0.16, 0.2, h - 0.2, h + 0.15);
      for (const lado of 'NSEO') { const f = cara(F, lado, 0, F.lu, 0, F.lv), n = Math.round(f.largo / 4.6), m = f.largo / n; for (let k = 0; k <= n; k++) { const c = Math.min(f.largo - 0.2, Math.max(0.2, k * m)); L.caja('Columnas_' + id, C.concretoClaro, f, c - 0.18, c + 0.18, -0.32, 0.05, 0, a - 0.45); } }
      // Pasillo volado alrededor del patio.
      aro('Pasillo_patio_' + id, C.concretoClaro, P, 0.0, 1.3, h - 0.25, h - 0.02); aro('Barandal_patio_' + id, C.guinda, P, -1.24, 0.06, h + 0.85, h + 0.93); aro('Barandal_patio_' + id, C.guinda, P, -1.24, 0.06, h + 0.4, h + 0.45);
      for (const lado of 'NSEO') { const f = cara(P, lado, 1.24, P.lu - 1.24, 1.24, P.lv - 1.24), n = Math.round(f.largo / 1.2); for (let k = 0; k <= n; k++) L.caja('Barandal_patio_' + id, C.guinda, f, Math.min(f.largo - 0.05, k * f.largo / n), Math.min(f.largo, k * f.largo / n + 0.05), 0, 0.05, h - 0.02, h + 0.9); }
      for (const [u, v] of [[1.2, 1.2], [P.lu - 1.2, 1.2], [1.2, P.lv - 1.2], [P.lu - 1.2, P.lv - 1.2]]) L.caja('Columnas_patio_' + id, C.concreto, P, u - 0.15, u + 0.15, v - 0.15, v + 0.15, 0, h - 0.25);
      L.caja('Jardinera_patio_' + id, C.concreto, P, P.lu * 0.32, P.lu * 0.68, P.lv * 0.32, P.lv * 0.68, 0, 0.45); L.caja('Seto_patio_' + id, C.verde, P, P.lu * 0.34, P.lu * 0.66, P.lv * 0.34, P.lv * 0.66, 0.45, 0.8);
      for (const [u, v, x, y, z] of [[5, 5, 2.4, 1.6, 1], [22, 6, 3, 1.4, 0.8], [6, 25, 1.6, 2.2, 0.9]]) L.caja('Equipo_azotea_' + id, C.equipo, F, u, u + x, v, v + y, a, a + z);
      tinaco(L, F, 25, 26, a, id); tinaco(L, F, 26.6, 26, a, id);
      escalones(L, cara(F, 'S', 0, F.lu, 0, F.lv), F.lu * 0.55, 5, 3, id);
      L.volcar(g, material);
    }
  }

  // La nave norte (Esri) y los Laboratorios (OSM) toman la misma arquitectura ligera que se ve en la lámina.
  for (const [grupo, pol, extra] of [['Anexo_obs_nave-norte', maqueta.entorno.detallesZonas?.anexosObservados?.find(a => a.id === 'nave-norte')?.poligono, {}],
    ['Edificio_osm-way-352202060', porId.get('osm-way-352202060')?.poligonos[0].exterior, {techo: C.lamina}]]) {
    const g = mundo.getObjectByName(grupo); if (!g || !pol) continue;
    const L = new Lote(), F = marco(pol), id = grupo.replace(/^(Anexo_obs_|Edificio_)/, ''), y = cuerpo(L, F, 0, F.lu, 0, F.lv, {...ANEXOS.prefabricada, ...extra, id});
    for (let u = 1.2; u < F.lu - 1; u += 1.2) if (extra.techo) L.caja('Techo_costillas_' + id, C.lamina, F, u - 0.05, u + 0.05, -0.3, F.lv + 0.3, y, y + 0.07);
    for (let u = 5; u < F.lu - 3; u += 9) L.caja('Equipo_azotea_' + id, C.equipo, F, u, u + 1.1, F.lv * 0.55, F.lv * 0.55 + 0.8, y, y + 0.6);
    g.clear(); L.volcar(g, material);
  }

  // Asfalto en la vialidad y los estacionamientos (surface=asphalt en OSM y visible en la vista aérea).
  mundo.traverse(o => { if (o.isMesh && /^(estacionamiento_|Caminos_servicio$)/.test(o.name)) o.material = material('#85857f', {side: THREE.DoubleSide}); });

  // 2. Construcciones que OSM no traza.
  const ga = new THREE.Group(); ga.name = 'Construcciones_de_la_lamina'; ga.userData = {nota: D.nota};
  for (const a of D.anexos) { const g = new THREE.Group(), L = new Lote(); g.name = 'Anexo_' + a.id; g.userData = {id: a.id, nombre: a.nombre, fuente: a.fuente, posicion: a.posicion}; anexo(L, a, h); L.volcar(g, material); ga.add(g); }
  const dec = D.anexos.find(a => a.id === 'decanato');
  if (dec) { const F = marco(dec.poligono), f = cara(F, 'S', 0, F.lu, 0, F.lv); ga.add(rotulo('Rotulo_decanato', texto(['DECANATO'], {color: '#2f5a49', alto: 160}), 4.6, 0.72, f.p(F.lu / 2, -0.5), 3.45, F.V)); }
  mundo.add(ga);

  // 3. Exteriores.
  const gx = new THREE.Group(), X = new Lote(); gx.name = 'Exteriores_observados'; gx.userData = {nota: D.nota};
  // Patios enlosados con juntas y zona de motos.
  for (const s of D.plazas) {
    const F = marco(s.poligono), y = 0.115;
    const q = s.poligono.map(([x, z]) => [x, 0, z]), t = s.poligono.map(([x, z]) => [x, y, z]);
    X.hexa(X.de('Superficie_obs_plaza_' + s.id, s.color), q, t);
    if (s.tipo === 'losetas') {
      const nu = Math.round(F.lu / 2.4), nv = Math.round(F.lv / 2.4);
      for (let k = 1; k < nu; k++) X.caja('Juntas_loseta', '#a9a294', F, k * F.lu / nu - 0.03, k * F.lu / nu + 0.03, 0.2, F.lv - 0.2, y, y + 0.008);
      for (let k = 1; k < nv; k++) X.caja('Juntas_loseta', '#a9a294', F, 0.2, F.lu - 0.2, k * F.lv / nv - 0.03, k * F.lv / nv + 0.03, y, y + 0.008);
    } else {
      const TON = [C.negro, C.guinda, '#2c4a6e', '#55585a', '#8a2b26'];
      for (let r = 0, k = 0; r < 2; r++) for (let u = 1.2; u < F.lu - 1; u += 1.15, k++) {
        const v = r ? F.lv - 2.2 : 2.2; X.caja('Raya_moto', '#eceae2', F, u - 0.6, u - 0.54, v - 1.1, v + 1.1, y, y + 0.008);
        if ((k * 7) % 10 > 6) continue;
        X.caja('Moto_llantas', C.negro, F, u - 0.06, u + 0.06, v - 0.95, v - 0.4, y, y + 0.56); X.caja('Moto_llantas', C.negro, F, u - 0.06, u + 0.06, v + 0.4, v + 0.95, y, y + 0.56);
        X.caja('Moto_cuerpo', TON[k % 5], F, u - 0.13, u + 0.13, v - 0.5, v + 0.55, y + 0.4, y + 0.85); X.caja('Moto_asiento', C.negro, F, u - 0.12, u + 0.12, v - 0.1, v + 0.7, y + 0.85, y + 0.95); X.caja('Moto_manubrio', C.gris, F, u - 0.33, u + 0.33, v - 0.5, v - 0.42, y + 0.8, y + 1.08);
      }
    }
  }
  // Torre de agua cilíndrica de ladrillo.
  { const {punto: [x, z], radio: r, alto: a} = D.torre; X.cilindro('Torre_de_agua_base', C.concreto, x, z, r + 0.35, r + 0.35, 0, 0.5, 20); X.cilindro('Torre_de_agua', '#8c4a3a', x, z, r, r, 0.5, a, 24); for (const y of [a * 0.72, a - 0.35]) X.cilindro('Torre_de_agua_anillo', C.concreto, x, z, r + 0.12, r + 0.12, y, y + 0.35, 24); X.caja('Torre_de_agua_escala', C.gris, {p: (u, v) => [x + u, z + v]}, r - 0.02, r + 0.12, -0.25, 0.25, 0.5, a); }
  // Mesas con sombrilla del jardín central.
  for (const [x, z] of D.mesas) { X.cilindro('Mesa_poste', C.gris, x, z, 0.06, 0.06, 0, 2.5, 6); X.cilindro('Mesa_tablero', C.concretoClaro, x, z, 0.75, 0.75, 0.68, 0.76, 12); X.cilindro('Mesa_sombrilla', C.guindaClaro, x, z, 1.7, 0.08, 2.15, 2.75, 8); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; X.cilindro('Mesa_banco', C.concreto, x + Math.cos(a) * 1.25, z + Math.sin(a) * 1.25, 0.24, 0.24, 0, 0.45, 8); } }
  // Cipreses del estacionamiento de posgrado.
  for (const [x, z] of D.cipreses) { X.cilindro('Troncos_cipres', C.tronco, x, z, 0.16, 0.12, 0, 0.9, 6); X.cilindro('Copa_cipres', C.verdeOscuro, x, z, 0.75, 0.95, 0.7, 2.4, 9); X.cilindro('Copa_cipres', C.verdeOscuro, x, z, 0.95, 0.06, 2.4, 7.2, 9); }

  // Setos recortados y palmas (yucas y palmas abanico).
  for (const [x0, z0, x1, z1] of D.setos) { const l = Math.hypot(x1 - x0, z1 - z0), V = [(x1 - x0) / l, (z1 - z0) / l], F = {p: (u, v) => [x0 + V[0] * u - V[1] * v, z0 + V[1] * u + V[0] * v]}; X.caja('Setos_recortados', C.verde, F, 0, l, -0.4, 0.4, 0, 0.85); X.caja('Setos_tapa', '#4f7f4e', F, 0.06, l - 0.06, -0.34, 0.34, 0.85, 0.9); }
  D.palmas.forEach(([x, z], k) => {
    const t = 2.6 + (k * 7 % 5) * 0.5, d = X.de('Hojas_palma', k % 3 ? C.palma : '#4c7040'), n = 11; X.cilindro('Troncos_palma', C.tronco, x, z, 0.24, 0.17, 0, t, 8);
    for (let j = 0; j < n; j++) for (const [largo, sube, cae] of j % 2 ? [[1.9, 0.75, 0.2]] : [[1.5, 1.35, 1.0]]) {
      const a = j / n * Math.PI * 2 + k, c = Math.cos(a), s = Math.sin(a), w = 0.17, P = (r, y, e) => [x + c * r - s * e, t - 0.1 + y, z + s * r + c * e];
      X.hexa(d, [P(0.05, 0, -0.05), P(0.05, 0, 0.05), P(largo * 0.55, sube, w), P(largo * 0.55, sube, -w)], [P(0.05, 0.05, -0.05), P(0.05, 0.05, 0.05), P(largo * 0.55, sube + 0.04, w), P(largo * 0.55, sube + 0.04, -w)]);
      X.hexa(d, [P(largo * 0.55, sube, -w), P(largo * 0.55, sube, w), P(largo, cae + sube * 0.4, 0.03), P(largo, cae + sube * 0.4, -0.03)], [P(largo * 0.55, sube + 0.04, -w), P(largo * 0.55, sube + 0.04, w), P(largo, cae + sube * 0.4 + 0.04, 0.03), P(largo, cae + sube * 0.4 + 0.04, -0.03)]);
    }
  });

  // 4. Perímetro: reja roja y muro de ladrillo donde Street View los muestra; el resto conserva la barda aproximada.
  const b = maqueta.entorno.barda, gb = mundo.getObjectByName('Barda_perimetral');
  if (b && gb) {
    const [P1] = maqueta.predio, zs = D.perimetro.zLadrillo, B = new Lote(), xs = P1.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, zMax = Math.max(...P1.map(p => p[1]));
    const enP1 = ([x]) => x < 70 && b.accesos.length, tipoDe = ([x, z]) => {
      const principal = P1.some((p, i) => { const q = P1[(i + 1) % P1.length], l2 = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2, t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / l2)); return Math.hypot(x - p[0] - (q[0] - p[0]) * t, z - p[1] - (q[1] - p[1]) * t) < 0.3; });
      if (!principal) return x < 110 && z < D.perimetro.zPosgrado && z > -153 ? 'reja' : 'barda';   // predio de posgrado: sólo el frente de Granjas
      if (z > 100 && x < 32.5) return 'barda';                                                       // lindero sur
      return x < cx && z > zs[0] && z < zs[1] ? 'ladrillo' : 'reja';
    };
    const resto = [];
    for (const t of b.tramos) for (const s of trocear(t, tipoDe)) {
      if (s.tipo === 'reja') reja(B, s.a, s.b); else {
        const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), V = [(s.b[0] - s.a[0]) / l, (s.b[1] - s.a[1]) / l], F = {p: (u, v) => [s.a[0] + V[0] * u - V[1] * v, s.a[1] + V[1] * u + V[0] * v]};
        const lad = s.tipo === 'ladrillo', al = lad ? 2.2 : b.alto;
        B.caja(lad ? 'Barda_ladrillo' : 'Barda', lad ? C.crema : '#d8d2c4', F, 0, l, -0.13, 0.13, 0, al); B.caja('Barda_albardilla', lad ? '#a89b7c' : '#c9c2b2', F, 0, l, -0.19, 0.19, al, al + 0.1);
        const n = Math.max(1, Math.round(l / 4)); for (let k = 0; k <= n; k++) { const u = Math.min(l - 0.2, Math.max(0.2, k * l / n)); B.caja('Pilastras', lad ? '#5a5a55' : '#c9c2b2', F, u - 0.2, u + 0.2, -0.21, 0.21, 0, al + 0.06); }
        resto.push(s);
      }
    }
    gb.clear(); B.volcar(gb, material);
    gb.userData = {nota: 'Reja roja sobre murete y muro de ladrillo según Street View; lindero sur y predio de posgrado con barda aproximada.', fuente: D.perimetro.fuente, accesos: b.accesos};
    // Portones: dos hojas abiertas hacia dentro en los accesos vehiculares; pilares en el peatonal.
    const G = new Lote();
    for (const a of b.accesos) {
      const anillo = maqueta.predio[a.contorno]; let mejor = null;
      for (let i = 0; i < anillo.length; i++) { const p = anillo[i], q = anillo[(i + 1) % anillo.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = ((a.x - p[0]) * (q[0] - p[0]) + (a.z - p[1]) * (q[1] - p[1])) / l / l; if (t < -0.01 || t > 1.01) continue; const d = Math.hypot(a.x - p[0] - (q[0] - p[0]) * t, a.z - p[1] - (q[1] - p[1]) * t); if (!mejor || d < mejor.d) mejor = {d, V: [(q[0] - p[0]) / l, (q[1] - p[1]) / l]}; }
      const V = mejor.V; let N = [-V[1], V[0]];
      const c = [a.x + N[0] * 3, a.z + N[1] * 3]; let si = false; for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) { const [xi, zi] = anillo[i], [xj, zj] = anillo[j]; if ((zi > c[1]) !== (zj > c[1]) && c[0] < (xj - xi) * (c[1] - zi) / (zj - zi) + xi) si = !si; }
      if (!si) N = N.map(q => -q);
      const F = {p: (u, v) => [a.x + V[0] * u + N[0] * v, a.z + V[1] * u + N[1] * v]}, w = a.ancho / 2;
      for (const s of [-1, 1]) G.caja('Pilares_acceso', a.tipo === 'servicio' ? C.guinda : C.blanco, F, s * w - 0.2, s * w + 0.2, -0.2, 0.2, 0, 2.8);
      if (a.tipo === 'servicio') for (const s of [-1, 1]) {
        const u = s * (w - 0.12); G.caja('Porton_marco', C.guinda, F, u - 0.05, u + 0.05, 0.2, w * 0.95, 0.12, 0.24); G.caja('Porton_marco', C.guinda, F, u - 0.05, u + 0.05, 0.2, w * 0.95, 2.2, 2.32);
        for (let v = 0.25; v < w * 0.95; v += 0.22) G.caja('Porton_barrotes', C.reja, F, u - 0.025, u + 0.025, v, v + 0.05, 0.2, 2.25);
      } else {
        // Acceso principal: escalones, muro blanco abierto al centro, torniquetes y jardinera.
        for (let k = 0; k < 3; k++) G.caja('Escalones_acceso_principal', C.concretoClaro, F, -w + 0.3, w - 0.3, 1.2 + k * 0.4, 9.2, 0.1 + k * 0.0 + k * 0.12, 0.1 + (k + 1) * 0.12);
        const y = 0.46;
        for (const s of [-1, 1]) { const u0 = s < 0 ? -9 : 2.6, u1 = s < 0 ? -2.6 : 9; G.caja('Muro_acceso_principal', C.blanco, F, u0, u1, 7.6, 7.95, 0, 3.4); }
        G.caja('Losa_acceso_principal', C.blanco, F, -3.4, 3.4, 5.8, 8.9, 3.0, 3.35); for (const u of [-3.1, 3.1]) G.caja('Columnas_acceso_principal', C.guinda, F, u - 0.14, u + 0.14, 6, 6.28, 0, 3.0);
        for (let k = 0; k < 4; k++) { const u = -2 + k * 1.33; G.caja('Torniquetes', C.aluminio, F, u - 0.12, u + 0.12, 7.1, 8.3, y, y + 1); if (k < 3) G.caja('Torniquetes_brazo', C.gris, F, u + 0.12, u + 0.7, 7.66, 7.72, y + 0.8, y + 0.86); }
        G.caja('Jardinera_acceso', C.guinda, F, 3.9, 8.8, 5.4, 7.5, 0, 0.6); G.caja('Tierra_jardinera', '#6d5843', F, 4.05, 8.65, 5.55, 7.35, 0.6, 0.64);
        for (let k = 0; k < 9; k++) { const [x, z] = F.p(4.5 + k * 0.48, 6 + (k % 3) * 0.45); G.cilindro('Cactus', '#4f7a4b', x, z, 0.13, 0.11, 0.62, 1.7 + (k * 5 % 4) * 0.35, 7); }
        gx.add(rotulo('Rotulo_acceso_principal', texto(['ESIME AZCAPOTZALCO'], {ancho: 1024, alto: 128, color: C.guinda}), 5.6, 0.7, F.p(-5.8, 7.55), 2.5, N.map(q => -q)));
      }
    }
    // Letras blancas pintadas sobre la reja.
    for (const t of D.letrasReja) {
      let mejor = null; for (const tr of b.tramos) for (let i = 1; i < tr.length; i++) { const p = tr[i - 1], q = tr[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1) continue; const s = Math.max(0, Math.min(1, ((t.punto[0] - p[0]) * (q[0] - p[0]) + (t.punto[1] - p[1]) * (q[1] - p[1])) / l / l)), d = Math.hypot(t.punto[0] - p[0] - (q[0] - p[0]) * s, t.punto[1] - p[1] - (q[1] - p[1]) * s); if (!mejor || d < mejor.d) mejor = {d, V: [(q[0] - p[0]) / l, (q[1] - p[1]) / l], c: [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]}; }
      let n = [-mejor.V[1], mejor.V[0]]; const cz = [cx, 0]; if ((cz[0] - mejor.c[0]) * n[0] + (cz[1] - mejor.c[1]) * n[1] > 0) n = n.map(q => -q);
      const an = t.texto.length * 1.25; gx.add(rotulo('Letras_reja_' + t.texto, texto([t.texto], {ancho: t.texto.length * 128, alto: 144, color: '#f4f2ec'}), an, 1.45, [mejor.c[0] + n[0] * 0.12, mejor.c[1] + n[1] * 0.12], 1.35, n));
    }
    // Letrero grande sobre Granjas.
    { const {punto: [x, z], largo: l} = D.letrero, a = P1[2], q = P1[3], d = Math.hypot(q[0] - a[0], q[1] - a[1]), V = [(q[0] - a[0]) / d, (q[1] - a[1]) / d], n = [-V[1], V[0]], F = {p: (u, v) => [x + V[0] * u + n[0] * v, z + V[1] * u + n[1] * v]};
      G.caja('Letrero_panel', '#f5f4ef', F, -l / 2, l / 2, -0.08, 0.08, 2.75, 5.05); for (const u of [-l * 0.42, -l * 0.14, l * 0.14, l * 0.42]) G.caja('Letrero_postes', C.guinda, F, u - 0.09, u + 0.09, -0.2, -0.06, 0, 4.9);
      const nn = n[0] > 0 ? n : n.map(k => -k), t = texto(['INSTITUTO POLITÉCNICO NACIONAL', 'ESCUELA SUPERIOR DE INGENIERÍA', 'MECÁNICA Y ELÉCTRICA', 'UNIDAD PROFESIONAL AZCAPOTZALCO'], {alto: 290, colores: [C.guinda, '#2e7a5b', '#2e7a5b', '#2e7a5b']});
      gx.add(rotulo('Letrero_texto', t, l * 0.96, 2.1, [x + nn[0] * 0.11, z + nn[1] * 0.11], 3.9, nn)); }
    G.volcar(gx, material);
  }

  // 5. Cancha que OSM marca como cubierta (covered=yes): cubierta curva sobre columnas.
  const cub = maqueta.entorno.canchas?.find(c => c.osm === 'way/1295836671');
  if (cub) {
    const co = Math.cos(cub.angulo), si = Math.sin(cub.angulo), F = {p: (u, v) => [cub.centro[0] + u * co - v * si, cub.centro[1] + u * si + v * co]}, l = cub.largo / 2 + 0.6, w = cub.ancho / 2 + 0.6, n = 8, d = X.de('Cubierta_cancha', '#d9dcdb');
    const q = (u, v, y) => { const [x, z] = F.p(u, v); return [x, y, z]; }, Y = t => 7 + 2 * Math.sin(Math.PI * t);
    for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, a = -w + 2 * w * t0, b2 = -w + 2 * w * t1; X.hexa(d, [q(-l, a, Y(t0)), q(l, a, Y(t0)), q(l, b2, Y(t1)), q(-l, b2, Y(t1))], [q(-l, a, Y(t0) + 0.12), q(l, a, Y(t0) + 0.12), q(l, b2, Y(t1) + 0.12), q(-l, b2, Y(t1) + 0.12)]); }
    for (let i = 0; i <= 5; i++) { const u = -l + 0.2 + (2 * l - 0.4) * i / 5; for (const s of [-1, 1]) X.caja('Columnas_cubierta_cancha', C.guinda, F, u - 0.14, u + 0.14, s * w - (s > 0 ? 0.28 : 0), s * w + (s > 0 ? 0 : 0.28), 0, 7.12);
      for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, a = -w + 2 * w * t0, b2 = -w + 2 * w * t1; X.hexa(X.de('Arcos_cubierta_cancha', C.gris), [q(u - 0.08, a, Y(t0) - 0.22), q(u + 0.08, a, Y(t0) - 0.22), q(u + 0.08, b2, Y(t1) - 0.22), q(u - 0.08, b2, Y(t1) - 0.22)], [q(u - 0.08, a, Y(t0) + 0.02), q(u + 0.08, a, Y(t0) + 0.02), q(u + 0.08, b2, Y(t1) + 0.02), q(u - 0.08, b2, Y(t1) + 0.02)]); } }
  }
  // Brazo entre el poste y el tablero de cada canasta (el generador común los deja separados).
  for (const c of maqueta.entorno.canchas ?? []) if (/basket/.test(c.deporte || '') && c.rectangular) { const co = Math.cos(c.angulo), si = Math.sin(c.angulo), F = {p: (u, v) => [c.centro[0] + u * co - v * si, c.centro[1] + u * si + v * co]}, l = c.largo / 2 - 0.6; for (const s of [-1, 1]) { const a = s * (l - 0.22), b2 = s * (l + 1.0); X.caja('Brazos_canasta', C.gris, F, Math.min(a, b2), Math.max(a, b2), -0.05, 0.05, 3.5, 3.62); } }
  X.volcar(gx, material);
  mundo.add(gx);
}
