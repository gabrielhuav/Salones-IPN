// piezas.js · Telas (mallas con color y acabado por vértice) y figuras con que se arman todos los vehículos. Sólo necesita three.
// Un vértice lleva `acabado`: 1 = pintura (la instancia pone el color), 2 = vidrio, 3 = pintura de color fijo, 0 = llantas, luces, parrilla y juntas.
import * as THREE from 'three';

export const C = {llanta: '#17181a', rin: '#b9bec3', acero: '#43474b', vidrio: '#33424a', techo: '#16181a', rinOscuro: '#3a3e43', plastico: '#202326', vestidura: '#3a3e41', junta: '#2a2d30', faro: '#eef3f6', faroAro: '#8d959b', calavera: '#a3141c', direccional: '#d9822b',
  placa: '#e9ebe8', placaBorde: '#6d7376', cromo: '#a9b0b5', caja: '#2a2c2f', copete: '#f4f1e6', bajo: '#121314'};

export const interpolar = (l, z) => { if (z <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (z <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0] || 1); } return l.at(-1)[1]; };
export const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Acumula triángulos y suaviza las normales salvo en las aristas marcadas (más de `arista` grados). */
const tintes = new Map(), tinte = c => { let k = tintes.get(c); if (!k) { k = new THREE.Color(c); tintes.set(c, k = {r: k.r, g: k.g, b: k.b, id: tintes.size}); } return k; };
export class Tela {
  constructor(arista = 38) { this.p = []; this.c = []; this.limite = Math.cos(arista * Math.PI / 180); }
  /** Cambia el color de la pintura sin tono propio según dónde quede cada cara. */
teñir(f) { const blanco = tinte('#ffffff'), p = this.p; for (let i = 0; i < p.length; i += 3) { const par = p[i] === p[i + 3] && p[i + 2] === p[i + 4], v = par ? [p[i], p[i + 1], p[i + 2], p[i + 5]] : [p[i], p[i + 1], p[i + 2]]; if (this.c[i] === blanco) { const t = f(...[0, 1, 2].map(k => v.reduce((s, q) => s + q[k], 0) / v.length)); if (t) { const k = tinte(t); for (let j = i; j < i + (par ? 6 : 3); j++) this.c[j] = k; } } if (par) i += 3; } }
  tri(a, b, c, color) { this.p.push(a, b, c); const k = tinte(color ?? '#ffffff'); this.c.push(k, k, k); }
  cuad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  caja(x0, x1, y0, y1, z0, z1, color) {
    const q = (...i) => i.map(k => [k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0]);
    for (const i of [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]]) this.cuad(...q(...i), color);
  }
  geometria() {
    const n = this.p.length, t = n / 3, un = new Float64Array(t * 3), area = new Float64Array(t * 3), esq = new Int32Array(n), lugares = new Map(), vecinos = [], pos = [], nor = [], col = [], idx = [], vistos = new Map();
    for (let f = 0; f < t; f++) { const [a, b, c] = [this.p[f * 3], this.p[f * 3 + 1], this.p[f * 3 + 2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); area.set([x, y, z], f * 3); if (l > 1e-6) un.set([x / l, y / l, z / l], f * 3); }
    // Esquinas iguales a medio milímetro comparten normal si sus caras no hacen arista.
    for (let i = 0; i < n; i++) { const [x, y, z] = this.p[i], k = (Math.round(x * 2000) + 16384) + (Math.round(y * 2000) + 4096) * 32768 + (Math.round(z * 2000) + 16384) * 32768 * 16384; let e = lugares.get(k); if (e === undefined) { lugares.set(k, e = vecinos.length); vecinos.push([]); } vecinos[e].push(Math.floor(i / 3)); esq[i] = e; }
    for (let i = 0; i < n; i++) {
      const f = Math.floor(i / 3) * 3, ux = un[f], uy = un[f + 1], uz = un[f + 2]; if (!ux && !uy && !uz) continue;
      let x = 0, y = 0, z = 0; for (const g of vecinos[esq[i]]) if (un[g * 3] * ux + un[g * 3 + 1] * uy + un[g * 3 + 2] * uz > this.limite) { x += area[g * 3]; y += area[g * 3 + 1]; z += area[g * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const c = this.c[i], k = ((esq[i] * 101 + Math.round(x * 50) + 50) * 101 + Math.round(y * 50) + 50) * 101 + Math.round(z * 50) + 50 + '|' + c.id; let j = vistos.get(k);
      if (j === undefined) { j = pos.length / 3; vistos.set(k, j); const p = this.p[i]; pos.push(p[0], p[1], p[2]); nor.push(x, y, z); col.push(c.r, c.g, c.b); } idx.push(j);
    }
    return {pos, nor, col, idx};
  }
}

/** Une las partes en una geometría con color por vértice y el atributo `acabado` (1 pintura, 2 vidrio, 0 lo demás). Un tono fijo en la pintura (taxi, techo negro) no se tiñe. */
export function unirPartes(P, V, R) {
  const pos = [], nor = [], col = [], aca = [], idx = [], c = new THREE.Color(C.vidrio);
  for (const [tela, n] of [[P, 1], [V, 2], [R, 0]]) { const g = tela.geometria(), b = pos.length / 3;
    for (let i = 0; i < g.pos.length; i += 3) { const blanco = g.col[i] > .999 && g.col[i + 1] > .999 && g.col[i + 2] > .999; pos.push(g.pos[i], g.pos[i + 1], g.pos[i + 2]); nor.push(g.nor[i], g.nor[i + 1], g.nor[i + 2]); if (n === 2) col.push(c.r, c.g, c.b); else col.push(g.col[i], g.col[i + 1], g.col[i + 2]); aca.push(n === 2 ? 2 : blanco ? 1 : n ? 3 : 0); }
    for (const k of g.idx) idx.push(b + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('acabado', new THREE.Float32BufferAttribute(aca, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}

export const NEGRO = '#1b1d1f', VERDE = '#1f7a4a', CLARO = '#5fae3e', mez = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, AMBAR = '#e08a1e', LONA = '#191b1d', TELA = '#2b3444', CUERO = '#1d1e20', MADERA = '#8a6a48';
export const suma = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), norma = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Telas de una pieza y las figuras con que se arma. */
export class Pieza {
  constructor(fino) { this.f = fino; this.P = new Tela(42); this.V = new Tela(34); this.R = new Tela(36); }
  cerrar() { return unirPartes(this.P, this.V, this.R); }
  /** Cilindro o cono entre dos puntos. */
  tubo(T, a, b, r0, r1 = r0, color = null, lados = 8, tapas = true) {
    const n = this.f ? lados : Math.max(4, Math.ceil(lados / 2)), d = norma(suma(b, a, -1)), u = norma(cruz(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cruz(d, u), p = (c, r, k) => { const t = k / n * TAU; return c.map((q, i) => q + (u[i] * Math.cos(t) + v[i] * Math.sin(t)) * r); };
    for (let k = 0; k < n; k++) { T.cuad(p(a, r0, k), p(a, r0, k + 1), p(b, r1, k + 1), p(b, r1, k), color); if (tapas) { T.tri(p(a, r0, k + 1), p(a, r0, k), a, color); T.tri(p(b, r1, k), p(b, r1, k + 1), b, color); } }
  }
  /** Elipsoide de radios [x, y, z]. */
  bulto(T, c, r, color = null, nu = 10, nv = 6) {
    if (!this.f) { nu = Math.max(6, nu >> 1); nv = 4; } const p = (i, j) => { const a = i / nu * TAU, b = j / nv * Math.PI; return [c[0] + r[0] * Math.sin(b) * Math.cos(a), c[1] - r[1] * Math.cos(b), c[2] + r[2] * Math.sin(b) * Math.sin(a)]; };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)]; if (j) T.tri(q[0], q[1], q[3], color); if (j < nv - 1) T.tri(q[1], q[2], q[3], color); if (!j) T.tri(q[0], q[1], q[2], color); }
  }
  /** Superficie de revolución alrededor de un eje inclinado: [avance, radio]. */
  torno(T, a, b, perfil, color, lados = 14) { const L = Math.hypot(...suma(b, a, -1)), d = norma(suma(b, a, -1)); for (let i = 1; i < perfil.length; i++) this.tubo(T, suma(a, d, perfil[i - 1][0] * L), suma(a, d, perfil[i][0] * L), perfil[i - 1][1], perfil[i][1], typeof color === 'function' ? color(i) : color, lados, false); }
  caja(T, x0, x1, y0, y1, z0, z1, color = null) { T.caja(x0, x1, y0, y1, z0, z1, color); }
  /** Cara para los dos lados, dada para +x. */
  par(T, q, color = null) { const cara = l => l[3] ? T.cuad(...l, color) : T.tri(...l, color); cara(q); cara(q.map(([x, y, z]) => [-x, y, z]).reverse()); }

  /** Rueda de camión: el rin de los ejes dobles va hundido; el delantero, salido. */
  rueda(z, xo, r, an, doble = false, color = '#c9ced1') {
    const n = this.f ? 18 : 8; for (const s of [1, -1]) { const X = s * xo, p = (k, rr, x) => { const a = k / n * TAU; return [x, r + Math.sin(a) * rr, z + Math.cos(a) * rr]; }, cara = (a, b, c, d, col) => this.R.cuad(...(s > 0 ? [a, b, c, d] : [d, c, b, a]), col), tri = (a, b, c, col) => this.R.tri(...(s > 0 ? [a, b, c] : [c, b, a]), col), hondo = s * (doble ? -.14 : .015);
      for (let k = 0; k < n; k++) { cara(p(k + 1, r, X - s * an), p(k, r, X - s * an), p(k, r, X), p(k + 1, r, X), C.llanta); cara(p(k + 1, r, X), p(k, r, X), p(k, r * .62, X), p(k + 1, r * .62, X), C.llanta);
        if (!this.f) { tri(p(k + 1, r * .62, X), p(k, r * .62, X), [X + hondo, r, z], color); continue; }
        cara(p(k + 1, r * .62, X), p(k, r * .62, X), p(k, r * .5, X + hondo), p(k + 1, r * .5, X + hondo), color); cara(p(k + 1, r * .5, X + hondo), p(k, r * .5, X + hondo), p(k, r * .33, X + hondo), p(k + 1, r * .33, X + hondo), k % 3 === 1 ? '#34383b' : color); cara(p(k + 1, r * .33, X + hondo), p(k, r * .33, X + hondo), p(k, r * .2, X + hondo + s * .05), p(k + 1, r * .2, X + hondo + s * .05), color); tri(p(k + 1, r * .2, X + hondo + s * .05), p(k, r * .2, X + hondo + s * .05), [X + hondo + s * .06, r, z], '#7d8488'); } }
  }

  /**
   * Casco: caja de carrocería con frente y cola curvos, inclinables, y techo de orilla redonda.
   * z0 cola, z1 frente, A semiancho, A1 semiancho al frente, y0..y1, y1f alto al frente, r orilla, comba (frente) y combaR (cola) en planta, cae/caeR: [[y, retroceso]…].
   */
  casco({z0, z1, A, A1 = A, y0, y1, y1f = y1, r = .1, comba = .1, combaR = .05, cae = [[0, 0]], caeR = [[0, 0]], tumba = 0, color = null, techo = color, T = this.P, lomo = .02}) {
    const f = this.f, us = f ? [-1, -.86, -.55, 0, .55, .86, 1] : [-1, 0, 1], alt = y => (y - y0) / (y1 - y0), ancho = y => A - tumba * Math.max(0, alt(y) - .35) / .65, yF = y => y0 + (y - y0) * (y1f - y0) / (y1 - y0);
    const delante = (u, y, d = 0, m = 0) => [u * (ancho(y) - m - (A - A1)), yF(y), z1 - interpolar(cae, y) - comba * Math.abs(u) ** 3 - m * .9 + d], atras = (u, y, d = 0, m = 0) => [u * (ancho(y) - m), y, z0 + interpolar(caeR, y) + combaR * Math.abs(u) ** 3 + m * .9 - d];
    const lado = (s, z, y, d = 0) => { const a = atras(1, y), b = delante(1, y); z = Math.max(a[2] + .02, Math.min(b[2] - .04, z)); const t = (z - a[2]) / (b[2] - a[2]); return [s * (mez(a[0], b[0], t) + d), mez(a[1], b[1], t), z]; };
    const yk = mez(y0, y1, .35), ys = [...new Set([y0, ...(tumba ? [yk] : []), ...cae.map(q => q[0]), ...caeR.map(q => q[0]), y1 - r])].filter(y => y >= y0 && y <= y1 - r + 1e-6).sort((a, b) => a - b), filas = [...ys.map(y => [y, 0]), ...(f ? [[y1 - r * .3, r * .3]] : []), [y1, r]];
    const n = us.length, alza = j => (p, i) => j === filas.length - 1 ? [p[0], p[1] + lomo * (1 - us[i] * us[i]), p[2]] : p, D = filas.map(([y, m], j) => us.map(u => delante(u, y, 0, m)).map(alza(j))), B = filas.map(([y, m], j) => us.map(u => atras(u, y, 0, m)).map(alza(j)));
    for (let j = 1; j < filas.length; j++) { const c = j >= filas.length - (f ? 2 : 1) ? techo : color; for (let i = 1; i < n; i++) { T.cuad(D[j - 1][i - 1], D[j - 1][i], D[j][i], D[j][i - 1], c); T.cuad(B[j - 1][i], B[j - 1][i - 1], B[j][i - 1], B[j][i], c); }
      T.cuad(D[j - 1][n - 1], B[j - 1][n - 1], B[j][n - 1], D[j][n - 1], c); T.cuad(B[j - 1][0], D[j - 1][0], D[j][0], B[j][0], c); }
    const l = filas.length - 1; for (let i = 1; i < n; i++) T.cuad(D[l][i - 1], D[l][i], B[l][i], B[l][i - 1], techo);
    const bordes = [...cae, ...(tumba ? [[yk, 0]] : [])].sort((a, b) => a[0] - b[0]);
    // Paños sobre el frente (u de −1 a 1), la cola y los costados.
    const malla = (punto, a0, a1, b0, b1, na, quiebres, col, TT, voltea) => { const bs = [b0, ...quiebres.map(q => q[0]).filter(y => y > b0 + .01 && y < b1 - .01), b1]; for (let i = 0; i < na; i++) for (let j = 1; j < bs.length; j++) { const [p, q, v, w] = [mez(a0, a1, i / na), mez(a0, a1, (i + 1) / na), bs[j - 1], bs[j]], c = [punto(p, v), punto(q, v), punto(q, w), punto(p, w)]; TT.cuad(...(voltea ? c.reverse() : c), col); } };
    return {delante, atras, lado, ancho,
      enFrente: (TT, u0, u1, a, b, col = null, d = .012) => malla((u, y) => delante(u, y, d), u0, u1, a, b, f ? Math.max(1, Math.round((u1 - u0) / .28)) : Math.max(1, Math.round((u1 - u0) / .9)), cae, col, TT, false),
      enCola: (TT, u0, u1, a, b, col = null, d = .012) => malla((u, y) => atras(u, y, d), u0, u1, a, b, f ? Math.max(1, Math.round((u1 - u0) / .4)) : 1, caeR, col, TT, true),
      /** lados: 0 los dos, 1 izquierdo (+x), −1 derecho. */
      enLado: (TT, za, zb, a, b, col = null, d = .012, lados = 0) => { for (const s of lados ? [lados] : [1, -1]) malla((z, y) => lado(s, z, y, d), Math.min(za, zb), Math.max(za, zb), a, b, 1, bordes, col, TT, s > 0); },
      /** Polígono de cuatro esquinas [z, y] en los dos costados. */
      cuatro: (TT, pts, col = null, d = .014, lados = 0) => { for (const s of lados ? [lados] : [1, -1]) { const q = pts.map(([z, y]) => lado(s, z, y, d)), [a, b, c] = q, nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]); TT.cuad(...(nx * s > 0 ? q : q.reverse()), col); } }};
  }
  /** Hueco oscuro de la rueda sobre un costado plano. */
  arco(k, z, r, y0, color = '#0f1011') { const n = this.f ? 9 : 4, R = r * 1.2, a0 = Math.asin(Math.max(-1, (y0 - r) / R)); for (let i = 0; i < n; i++) { const p = i => { const a = mez(a0, Math.PI - a0, i / n); return [z + Math.cos(a) * R, r + Math.sin(a) * R]; }, [a, b] = [p(i), p(i + 1)]; for (const s of [1, -1]) { const q = [[z, y0], a, b].map(([zz, y]) => k.lado(s, zz, Math.max(y0, y), .018)); this.R.tri(...(s > 0 ? q.reverse() : q), color); } } }
  /** Salpicadera de media caña entre x0 y x1. */
  salpicadera(T, z, r, x0, x1, color = null, a0 = -.1, a1 = Math.PI * .97) { const n = this.f ? 8 : 4, R = r * 1.24, p = (i, q, x) => { const a = mez(a0, a1, i / n); return [x, r + Math.sin(a) * q, z + Math.cos(a) * q]; }; for (let i = 0; i < n; i++) { this.par(T, [p(i, R, x0), p(i, R, x1 - .05), p(i + 1, R, x1 - .05), p(i + 1, R, x0)], color); this.par(T, [p(i, R, x1 - .05), p(i, R - .05, x1), p(i + 1, R - .05, x1), p(i + 1, R, x1 - .05)], color); this.par(T, [p(i, R - .05, x1), p(i, R - .13, x1), p(i + 1, R - .13, x1), p(i + 1, R - .05, x1)], color); this.par(T, [p(i, R - .13, x1), p(i, R - .1, x0), p(i + 1, R - .1, x0), p(i + 1, R - .13, x1)], '#0f1011'); } }
  espejo(x, y, z, alto = .42) { for (const s of [1, -1]) { this.tubo(this.R, [s * (x - .1), y + .05, z - .05], [s * (x + .2), y + .05, z], .018, .018, C.plastico, 5); this.caja(this.R, s * (x + .2) - .09, s * (x + .2) + .09, y - alto / 2, y + alto / 2, z - .04, z + .05, C.plastico); if (this.f) this.caja(this.R, s * (x + .2) - .075, s * (x + .2) + .075, y - alto / 2 + .02, y + alto / 2 - .02, z - .05, z - .04, C.cromo); } }
}
