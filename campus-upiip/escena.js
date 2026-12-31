// Escena Three.js de la UPIIP Palenque a partir de trazo.mjs y vegetacion.json.
// `mundo` es lo que se exporta (GLB y plano); `ilustrativo` y `contexto` sólo se ven en el visor.
import * as THREE from 'three';
import {dibujarReja, dibujarPuertas} from 'accesos-ipn';
import {construirDetalleFino} from 'detalle-fino';
import {COTEJO, COPAS} from 'cotejo-xyz';
import {PREDIO, EDIFICIOS, MENORES, VAGON, PATIO_REJA, SUPERFICIES, FUTBOL7, SOFTBOL, ANDADORES, ACCESO, CONTEXTO} from 'trazo';
import {area, banda, bilineal, centroide, dentro, distancia, ensanchar, enPolilinea, entre, huellas, largo, mezcla, recortar, suavizar} from 'geometria';

export const ACENTO = '#741d3c';
const PISO = 3.7, LAMINA = 0.26;

const MATERIALES = {
  cubierta: ['#f3f3ef', {roughness: 0.55, metalness: 0.08}], costilla: ['#dcddd9', {roughness: 0.6}], canto: ['#e4e4df', {roughness: 0.7}],
  terracota: ['#bd6f52', {}], terracotaClaro: ['#cb8768', {}], terracotaJunta: ['#9c563d', {}],
  concreto: ['#c9c5bb', {}], concretoClaro: ['#dedace', {}], concretoOscuro: ['#a9a59b', {}],
  supuesto: ['#cdbfae', {}], supuestoClaro: ['#ddd3c5', {}], supuestoJunta: ['#ab9d8b', {}],
  vidrio: ['#3f5a6b', {roughness: 0.16, metalness: 0.25}], vidrioClaro: ['#8aa7b2', {roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.62}],
  cancel: ['#4a4f52', {roughness: 0.5, metalness: 0.4}], puerta: ['#2f3b42', {roughness: 0.4}],
  acero: ['#8b9296', {roughness: 0.45, metalness: 0.55}], aceroRojo: ['#8f2f27', {roughness: 0.55, metalness: 0.2}], policarbonato: ['#e6ebeb', {roughness: 0.3, transparent: true, opacity: 0.58}],
  barandal: ['#d5d8d8', {roughness: 0.4, metalness: 0.4}], cortina: ['#8c9498', {roughness: 0.6, metalness: 0.3}],
  pasto: ['#8b9a5e', {}], tierra: ['#b3a272', {}], bosque: ['#5d6f45', {}], andador: ['#ddd6c4', {}], junta: ['#bdb6a4', {}], losa: ['#d9d2c0', {}], losaAzotea: ['#e2ddd0', {}], losaAzotea2: ['#d2ccbe', {}],
  pastoCancha: ['#7c9654', {}], arcilla: ['#b98a5c', {}], linea: ['#f6f4ec', {}],
  naranja: ['#e8651d', {roughness: 0.5}], naranjaClaro: ['#f08a45', {roughness: 0.5}], techoVagon: ['#c9ccca', {roughness: 0.5}], negro: ['#2b2c2d', {}], riel: ['#7c6f66', {roughness: 0.5, metalness: 0.5}], durmiente: ['#8d8375', {}],
  reja: ['#7c1f2c', {roughness: 0.5, metalness: 0.2}], malla: ['#aeb6b4', {transparent: true, opacity: 0.32}], sinIdentificar: ['#b9b4a6', {}],
  tronco: ['#75593d', {}], copa: ['#ffffff', {vertexColors: true, roughness: 1}],
  asfalto: ['#6b6b69', {}], raya: ['#f1efe6', {}], rayaAmarilla: ['#e0b43a', {}], acotamiento: ['#a59c89', {}], entorno: ['#6f8054', {}],
  madera: ['#8a6a4a', {}], luz: ['#f4f2e2', {}],
};
const cache = new Map();
export function material(clave) {
  if (!cache.has(clave)) {
    const [color, extra] = MATERIALES[clave];
    const m = new THREE.MeshStandardMaterial({color, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, ...extra});
    if (m.transparent) m.depthWrite = false;
    m.name = clave;
    cache.set(clave, m);
  }
  return cache.get(clave);
}

const DELGADAS = new Set(['cancel', 'costilla', 'reja', 'barandal', 'terracotaJunta', 'supuestoJunta', 'losaAzotea2']);

/** Acumula caras por material y las convierte en una malla por material. */
class Lote {
  constructor() { this.m = new Map(); }
  buf(k) { if (!this.m.has(k)) this.m.set(k, {pos: [], nor: []}); return this.m.get(k); }
  tri(k, a, b, c) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    const B = this.buf(k); B.pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) B.nor.push(n[0] / l, n[1] / l, n[2] / l);
  }
  quad(k, a, b, c, d) { this.tri(k, a, b, c); this.tri(k, a, c, d); }
  /** Hexaedro: cuatro puntos de abajo y sus cuatro de arriba, en el mismo orden. Las caras se orientan hacia fuera. */
  hexa(k, b, t) {
    const c = [0, 1, 2].map(i => [...b, ...t].reduce((s, p) => s + p[i], 0) / 8);
    const cara = q => {
      const m = [0, 1, 2].map(i => q.reduce((s, p) => s + p[i], 0) / 4), u = q[1].map((v, i) => v - q[0][i]), w = q[2].map((v, i) => v - q[0][i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (n.reduce((s, v, i) => s + v * (m[i] - c[i]), 0) < 0) q = [...q].reverse();
      this.quad(k, ...q);
    };
    // Piezas delgadas: se omiten los dos extremos, que no se ven.
    if (!DELGADAS.has(k)) { cara(b); cara(t); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; cara([b[i], b[j], t[j], t[i]]); }
  }
  /** Barra de sección cuadrada entre dos puntos. */
  barra(k, p, q, g = 0.1) {
    const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d); if (l < 1e-6) return;
    const u = d.map(v => v / l), r = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let s = [u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]]; const ls = Math.hypot(...s); s = s.map(v => v / ls * g / 2);
    let w = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]]; const lw = Math.hypot(...w); w = w.map(v => v / lw * g / 2);
    const e = c => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => c.map((v, i) => v + a * s[i] + b * w[i]));
    this.hexa(k, e(p), e(q));
  }
  /** Prisma vertical de un polígono, con huecos opcionales y tapa de otro material. */
  prisma(k, exterior, y0, y1, {huecos = [], tapa = k, sinLados = false, sinBase = true} = {}) {
    const v = a => a.map(([x, z]) => new THREE.Vector2(x, z));
    let e = v(exterior), hs = huecos.map(v);
    if (THREE.ShapeUtils.isClockWise(e)) e = e.reverse();
    hs = hs.map(h => (THREE.ShapeUtils.isClockWise(h) ? h : h.reverse()));
    const todos = [e, ...hs].flat();
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(e, hs)) {
      const P = (i, y) => [todos[i].x, y, todos[i].y];
      this.tri(tapa, P(a, y1), P(c, y1), P(b, y1));
      if (!sinBase) this.tri(k, P(a, y0), P(b, y0), P(c, y0));
    }
    if (sinLados || y1 - y0 < 1e-4) return;
    for (const anillo of [e, ...hs]) for (let i = 0; i < anillo.length; i++) {
      const p = anillo[i], q = anillo[(i + 1) % anillo.length];
      this.quad(k, [q.x, y0, q.y], [p.x, y0, p.y], [p.x, y1, p.y], [q.x, y1, q.y]);
    }
  }
  /** Disco o anillo plano. */
  sector(k, [cx, cz], r0, r1, a0, a1, y, n = 24) {
    for (let i = 0; i < n; i++) {
      const s = mezcla(a0, a1, i / n), t = mezcla(a0, a1, (i + 1) / n), P = (r, a) => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
      this.quad(k, P(r0, s), P(r0, t), P(r1, t), P(r1, s));
    }
  }
  a(grupo, sufijo, {sombra = true, recibe = true} = {}) {
    for (const [k, {pos, nor}] of this.m) {
      const g = new THREE.BufferGeometry(), uv = new Float32Array(pos.length / 3 * 2);
      // UV en metros: horizontal en plantas y a lo largo del muro en caras verticales. Sólo las usa el visor.
      for (let i = 0; i < pos.length / 3; i++) { const alto = Math.abs(nor[i * 3 + 1]) < 0.5; uv[i * 2] = (alto ? pos[i * 3] + pos[i * 3 + 2] : pos[i * 3]) / 6; uv[i * 2 + 1] = (alto ? pos[i * 3 + 1] : pos[i * 3 + 2]) / 6; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const m = new THREE.Mesh(g, material(k));
      m.name = `${k}_${sufijo}`; m.castShadow = sombra && !material(k).transparent; m.receiveShadow = recibe;
      grupo.add(m);
    }
    return grupo;
  }
}

/** Marco de una fachada: s a lo largo de p→q, d hacia fuera (lado contrario a `centro`). */
function marco(p, q, centro) {
  const l = distancia(p, q), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  let n = [-u[1], u[0]];
  const m = entre(p, q, 0.5);
  if ((m[0] - centro[0]) * n[0] + (m[1] - centro[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return {l, u, n, en: (s, y, d = 0) => [p[0] + u[0] * s + n[0] * d, y, p[1] + u[1] * s + n[1] * d]};
}
/** Caja en un marco. y1 puede ser función de s (muros con remate inclinado); `lean(y)` desplaza hacia fuera según la altura. */
function caja(L, k, F, s0, s1, y0, y1, d0, d1, lean = null) {
  const alto = typeof y1 === 'function' ? y1 : () => y1, e = y => (lean ? lean(y) : 0);
  const P = (s, y, d) => F.en(s, y, d + e(y));
  const [a, b] = [alto(s0), alto(s1)];
  L.hexa(k, [P(s0, y0, d0), P(s1, y0, d0), P(s1, y0, d1), P(s0, y0, d1)], [P(s0, a, d0), P(s1, b, d0), P(s1, b, d1), P(s0, a, d1)]);
}
const reparto = (l, paso) => Math.max(1, Math.round(l / paso));

// ─────────────────────────────── Fachadas ───────────────────────────────

/** Alero bajo: marcos de concreto aparente, cancelería y puertas (fotos del conjunto norte). */
function fachadaCristal(L, F, techo, niveles, pal, desde = 0) {
  const n = reparto(F.l, 7.2), m = F.l / n, tope = s => (typeof techo === 'function' ? techo(s) : techo) - LAMINA;
  const plano = Math.min(tope(0), tope(F.l), tope(F.l / 2));
  caja(L, 'vidrio', F, 0.05, F.l - 0.05, desde + 0.15, s => tope(s) - 0.1, -0.5, -0.42);
  caja(L, pal.estructura, F, 0, F.l, desde + 0, desde + 0.5, -0.42, 0.05);
  for (let p = 1; p < niveles; p++) {
    caja(L, pal.estructura, F, 0, F.l, p * PISO - 0.3, p * PISO + 0.28, -0.42, 0.42);
    // Barandal del pasillo de planta alta.
    for (const y of [0.55, 0.8, 1.05]) L.barra('barandal', F.en(0.2, p * PISO + y, 0.32), F.en(F.l - 0.2, p * PISO + y, 0.32), 0.045);
  }
  caja(L, pal.estructura, F, 0, F.l, plano - 0.5, tope, -0.42, 0.12);
  for (let i = 0; i <= n; i++) { const s = Math.min(F.l - 0.45, Math.max(0, i * m - 0.22)); caja(L, pal.estructura, F, s, s + 0.45, 0, tope, -0.42, 0.38); }
  for (let i = 0; i < n; i++) {
    const s0 = i * m + 0.24, s1 = (i + 1) * m - 0.24, k = reparto(s1 - s0, 1.7);
    for (let j = 1; j < k; j++) { const s = mezcla(s0, s1, j / k); caja(L, 'cancel', F, s - 0.035, s + 0.035, 0.5, plano - 0.5, -0.42, -0.34); }
    for (let p = 0; p < niveles; p++) caja(L, 'cancel', F, s0, s1, p * PISO + 2.45, p * PISO + 2.53, -0.42, -0.34);
    if (i % 2 === 0) {
      const c = mezcla(s0, s1, 0.5 / k * (k > 2 ? 3 : 1));
      for (let p = 0; p < niveles; p++) { caja(L, 'puerta', F, c - 0.6, c + 0.6, p * PISO + (p ? 0.28 : 0.02), p * PISO + 2.45, -0.42, -0.3); caja(L, 'cancel', F, c - 0.03, c + 0.03, p * PISO + (p ? 0.28 : 0.05), p * PISO + 2.4, -0.3, -0.26); }
    }
  }
}

/** Alero alto: celosía color terracota; vanos grandes abajo y tableros que se abren hacia el pie (fotos del conjunto norte). */
function fachadaCelosia(L, F, techo, pal, {abre = 0.95} = {}) {
  const tope = s => (typeof techo === 'function' ? techo(s) : techo) - LAMINA, H = Math.min(tope(0), tope(F.l));
  const lean = y => abre * Math.max(0, 1 - y / H) ** 1.35;
  caja(L, 'vidrio', F, 0.05, F.l - 0.05, 0.1, s => tope(s) - 0.05, -0.6, -0.5);
  const filas = [[0, 0.45], [2.95, 3.95], [5.15, 5.6], [6.75, 7.2], [8.2, H]];
  for (const [a, b] of filas) if (a < H - 0.2) caja(L, a === 2.95 ? pal.claro : pal.muro, F, 0, F.l, a, b >= H ? tope : b, -0.5, 0.02, b >= H ? null : lean);
  const n = reparto(F.l, 1.85), m = F.l / n;
  for (let i = 0; i <= n; i++) {
    const s = Math.min(F.l - 0.4, Math.max(0, i * m - 0.2)), ancho = i % 4 === 0 ? 0.55 : 0.34;
    // Cada montante va en dos tramos para seguir la curva del tablero.
    const e = i % 4 === 0 ? 0.22 : 0.1, a = Math.min(F.l, s + ancho);
    for (const [y0, y1] of [[0, 2.95], [2.95, 5.4]]) L.hexa(pal.muro, [F.en(s, y0, -0.5), F.en(a, y0, -0.5), F.en(a, y0, lean(y0) + e), F.en(s, y0, lean(y0) + e)], [F.en(s, y1, -0.5), F.en(a, y1, -0.5), F.en(a, y1, lean(y1) + e), F.en(s, y1, lean(y1) + e)]);
    L.hexa(pal.muro, [F.en(s, 5.4, -0.5), F.en(a, 5.4, -0.5), F.en(a, 5.4, lean(5.4) + e), F.en(s, 5.4, lean(5.4) + e)], [F.en(s, tope(s), -0.5), F.en(a, tope(a), -0.5), F.en(a, tope(a), e), F.en(s, tope(s), e)]);
    if (i < n) for (const y of [1.7, 4.5, 6.1, 7.7]) if (y < H) caja(L, 'cancel', F, i * m + 0.18, (i + 1) * m - 0.18, y, y + 0.06, -0.5, -0.4);
  }
}

/** Testero cerrado con juntas de cimbra y una ranura vertical (fotos). */
function testero(L, F, techo, pal, ranura = 0.55) {
  const tope = s => techo(s) - LAMINA, s0 = F.l * ranura - 0.55, s1 = s0 + 1.1;
  caja(L, pal.muro, F, 0, s0, 0, tope, -0.35, 0);
  caja(L, pal.muro, F, s1, F.l, 0, tope, -0.35, 0);
  caja(L, 'vidrio', F, s0, s1, 0.1, s => tope(s) - 0.05, -0.3, -0.22);
  caja(L, pal.muro, F, s0, s1, Math.min(tope(s0), tope(s1)) - 1.1, tope, -0.35, 0);
  caja(L, 'puerta', F, s0 + 0.05, s1 - 0.05, 0.05, 2.35, -0.22, -0.14);
  const alto = Math.min(tope(0), tope(F.l));
  for (let y = 1.25; y < alto - 0.3; y += 1.25) for (const [a, b] of [[0, s0], [s1, F.l]]) caja(L, pal.junta, F, a, b, y, y + 0.05, 0, 0.012);
}

// ─────────────────────────────── Edificios ───────────────────────────────

const NORTE = {muro: 'terracota', claro: 'terracotaClaro', junta: 'terracotaJunta', estructura: 'concreto'};
const SUPUESTA = {muro: 'supuesto', claro: 'supuestoClaro', junta: 'supuestoJunta', estructura: 'concretoClaro'};

function grupoEdificio(e) {
  const g = new THREE.Group();
  g.name = `Edificio_${e.id}`;
  g.userData = {id: e.id, nombre: e.nombre, precision: e.precision, niveles: e.niveles, alturaEstimada: e.alto, fachadaDeFotos: !!e.fotos};
  return g;
}

/** Cubierta de lámina de un agua sobre un cuadrilátero, con costillas, cantos y canalón. */
function cubiertaCuadrilatero(L, q, h, {costillas = true} = {}) {
  const P = (u, v, dy = 0) => { const [x, z] = bilineal(q, u, v); return [x, h(v) + dy, z]; };
  L.hexa('cubierta', [P(0, 0, -LAMINA), P(1, 0, -LAMINA), P(1, 1, -LAMINA), P(0, 1, -LAMINA)], [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]);
  const l = (distancia(q[0], q[1]) + distancia(q[3], q[2])) / 2;
  if (costillas) { const n = reparto(l, 1.05); for (let i = 1; i < n; i++) L.barra('costilla', P(i / n, 0.004, 0.02), P(i / n, 0.996, 0.02), 0.07); }
  for (const [a, b] of [[[0, 0], [1, 0]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[0, 1], [0, 0]]]) L.barra('canto', P(...a, -0.1), P(...b, -0.1), 0.3);
  L.barra('acero', P(0.003, -0.012, -0.22), P(0.997, -0.012, -0.22), 0.22);
}

function edificioBarra(e) {
  const L = new Lote(), g = grupoEdificio(e), pal = e.fotos ? NORTE : SUPUESTA;
  const h = v => mezcla(e.bajo, e.alto, v), toca = p => e.tramos.concat(e.enlace ? [e.enlace] : []);
  for (const q of e.tramos) {
    const [A, B, C, D] = q, l = distancia(A, B), w = distancia(entre(A, B, 0.5), entre(D, C, 0.5)), c = centroide(q);
    // Un extremo que toca otro tramo o el enlace no lleva volado ni testero.
    const unido = (p, r) => toca().some(o => o !== q && [0, 1, 2, 3].some(i => distancia(entre(o[i], o[(i + 1) % 4], 0.5), entre(p, r, 0.5)) < 3));
    const [ini, fin] = [unido(A, D), unido(B, C)], v0 = 1.5 / w, v1 = 1 - 1.9 / w, u0 = ini ? 0.001 : 0.7 / l, u1 = fin ? 0.999 : 1 - 0.7 / l;
    const E = (u, v) => bilineal(q, u, v), [a, b, cc, d] = [E(u0, v0), E(u1, v0), E(u1, v1), E(u0, v1)];
    L.prisma('concretoClaro', ensanchar([a, b, cc, d], 0.9), 0, 0.12);
    fachadaCristal(L, marco(a, b, c), h(v0), e.niveles, pal);
    fachadaCelosia(L, marco(d, cc, c), h(v1), pal, {abre: e.celosia === 'inclinada' ? 0.25 : 0.95});
    if (!ini) testero(L, marco(a, d, c), s => h(mezcla(v0, v1, s / distancia(a, d))), pal);
    if (!fin) testero(L, marco(b, cc, c), s => h(mezcla(v0, v1, s / distancia(b, cc))), pal);
    // Entrepisos, para que el volumen no quede hueco por dentro.
    for (let p = 1; p < e.niveles; p++) L.prisma('concreto', [a, b, cc, d], p * PISO - 0.2, p * PISO, {sinBase: false});
    cubiertaCuadrilatero(L, q, h);
    if (e.celosia === 'inclinada') {
      // Aletas de acero rojo inclinadas que bajan del alero al piso.
      const F = marco(d, cc, c), n = reparto(F.l, 1.6), Y = h(v1) - 0.5;
      for (let i = 0; i <= n; i++) { const s = mezcla(0.1, F.l - 0.1, i / n); L.hexa('aceroRojo', [F.en(s - 0.06, 0, 3.0), F.en(s + 0.06, 0, 3.0), F.en(s + 0.06, 0, 3.7), F.en(s - 0.06, 0, 3.7)], [F.en(s - 0.06, Y, 0.75), F.en(s + 0.06, Y, 0.75), F.en(s + 0.06, Y, 1.2), F.en(s - 0.06, Y, 1.2)]); }
      for (const t of [0.3, 0.62, 0.95]) { const y = Y * t, x = mezcla(3.3, 0.95, t); L.barra('aceroRojo', F.en(0.1, y, x), F.en(F.l - 0.1, y, x), 0.12); }
    }
  }
  if (e.enlace) {
    const q = e.enlace, c = centroide(q), y = e.bajo - 0.5;
    L.prisma('concretoClaro', ensanchar(q, 0.3), 0, 0.12);
    L.prisma('concreto', ensanchar(q, -0.4), PISO - 0.2, PISO, {sinBase: false});
    // Dos lados dan al exterior: el de los aleros bajos y el de los altos.
    for (let i = 0; i < 4; i++) {
      const p = q[i], r = q[(i + 1) % 4], junto = e.tramos.some(t => [0, 1, 2, 3].some(k => distancia(entre(t[k], t[(k + 1) % 4], 0.5), entre(p, r, 0.5)) < 3));
      if (junto) continue;
      const F = marco(p, r, c), n = reparto(F.l, 1.5);
      caja(L, 'vidrioClaro', F, 0, F.l, 0.12, y, -0.5, -0.45);
      for (let k = 0; k <= n; k++) { const s = Math.min(F.l - 0.08, k * F.l / n); caja(L, 'cancel', F, s, s + 0.08, 0.12, y, -0.45, -0.33); }
      for (const z of [2.5, PISO, 5.4]) caja(L, 'cancel', F, 0, F.l, z, z + 0.08, -0.45, -0.33);
      caja(L, 'puerta', F, F.l / 2 - 0.9, F.l / 2 + 0.9, 0.12, 2.5, -0.42, -0.3);
    }
    const P = (u, v, dy = 0) => { const [x, z] = bilineal(q, u, v); return [x, y + dy, z]; };
    L.hexa('vidrioClaro', [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], [P(0, 0, 0.12), P(1, 0, 0.12), P(1, 1, 0.12), P(0, 1, 0.12)]);
    for (let k = 0; k <= 8; k++) L.barra('acero', P(0, k / 8, 0.16), P(1, k / 8, 0.16), 0.09);
    for (const u of [0, 0.5, 1]) L.barra('acero', P(u, 0, 0.1), P(u, 1, 0.1), 0.16);
  }
  return L.a(g, e.id);
}

/** Cubierta reglada entre dos curvas, con flecha al centro. */
function cubiertaReglada(L, p0, p1, y0, y1, flecha, n = 30, m = 8, clave = 'cubierta') {
  const P = (u, v, dy = 0) => { const [x, z] = entre(enPolilinea(p0, u), enPolilinea(p1, u), v); return [x, mezcla(y0, y1, v) + flecha * 4 * v * (1 - v) + dy, z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [a, b, c, d] = [i / n, (i + 1) / n, j / m, (j + 1) / m];
    L.quad(clave, P(a, c), P(a, d), P(b, d), P(b, c));
    L.quad(clave, P(a, c, -LAMINA), P(b, c, -LAMINA), P(b, d, -LAMINA), P(a, d, -LAMINA));
  }
  for (let i = 0; i < n; i++) for (const v of [0, 1]) L.barra('canto', P(i / n, v, -0.1), P((i + 1) / n, v, -0.1), 0.34);
  for (let j = 0; j < m; j++) for (const u of [0, 1]) L.barra('canto', P(u, j / m, -0.1), P(u, (j + 1) / m, -0.1), 0.34);
  for (let i = 1; i < n * 1.4; i++) { const u = i / (n * 1.4); for (let j = 0; j < m; j++) L.barra('costilla', P(u, j / m, 0.03), P(u, (j + 1) / m, 0.03), 0.07); }
  return P;
}

function abanicoNorte(e) {
  const L = new Lote(), g = grupoEdificio(e), curva = suavizar(e.curva, 4), frente = suavizar(e.frente, 5), porche = suavizar(e.porche, 5);
  const P = cubiertaReglada(L, curva, frente, e.bajo, e.alto, 1.5);
  const Q = (u, v) => { const [x, , z] = P(u, v); return [x, z]; }, techo = (u, v) => P(u, v)[1] - LAMINA, c = Q(0.5, 0.5);
  const contorno = [...Array.from({length: 25}, (_, i) => Q(0.02 + i * 0.04, 0.05)), ...Array.from({length: 25}, (_, i) => Q(0.98 - i * 0.04, 0.94))];
  L.prisma('concretoClaro', ensanchar(contorno, 0.8), 0, 0.12);
  // Muro curvo terracota con montantes y ranuras.
  const n = 24;
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [0.02 + 0.96 * i / n, 0.02 + 0.96 * (i + 1) / n], F = marco(Q(u0, 0.05), Q(u1, 0.05), c), t = s => techo(mezcla(u0, u1, s / F.l), 0.05);
    if (i % 4 === 2) { caja(L, 'vidrio', F, 0, F.l, 0.6, t, -0.4, -0.3); caja(L, 'terracota', F, 0, F.l, 0, 0.9, -0.4, 0); caja(L, 'terracota', F, 0, F.l, 3.4, 4.2, -0.4, 0); caja(L, 'terracota', F, 0, F.l, 7.2, t, -0.4, 0); }
    else caja(L, 'terracota', F, 0, F.l, 0, t, -0.4, 0);
    caja(L, 'terracotaClaro', F, -0.12, 0.12, 0, t(0), 0, 0.28);
    for (let y = 1.3; y < 8; y += 1.3) if (i % 4 !== 2) caja(L, 'terracotaJunta', F, 0, F.l, y, y + 0.05, 0, 0.012);
  }
  // Costados.
  for (const u of [0.02, 0.98]) for (let j = 0; j < 8; j++) {
    const [v0, v1] = [0.05 + 0.89 * j / 8, 0.05 + 0.89 * (j + 1) / 8], F = marco(Q(u, v0), Q(u, v1), c), t = s => techo(u, mezcla(v0, v1, s / F.l));
    caja(L, 'terracota', F, 0, F.l, 0, t, -0.4, 0);
    for (let y = 1.3; y < 8; y += 1.3) caja(L, 'terracotaJunta', F, 0, F.l, y, y + 0.05, 0, 0.012);
    if (j === 4) { caja(L, 'puerta', F, F.l / 2 - 0.9, F.l / 2 + 0.9, 0.12, 2.5, 0, 0.05); }
    if (j === 2 || j === 6) caja(L, 'vidrio', F, F.l / 2 - 0.35, F.l / 2 + 0.35, 1, 6.6, 0, 0.03);
  }
  L.prisma('concreto', contorno, 4.1, 4.35, {sinBase: false});
  // Frente acristalado bajo el porche.
  const mf = 14;
  for (let i = 0; i < mf; i++) {
    const [u0, u1] = [0.02 + 0.96 * i / mf, 0.02 + 0.96 * (i + 1) / mf], F = marco(Q(u0, 0.94), Q(u1, 0.94), c), t = s => techo(mezcla(u0, u1, s / F.l), 0.94);
    caja(L, 'vidrio', F, 0, F.l, 0.12, t, -0.3, -0.22);
    caja(L, 'concreto', F, -0.2, 0.2, 0, t(0), -0.3, 0.3);
    for (const y of [2.6, 4.1, 6.4]) caja(L, y === 4.1 ? 'concreto' : 'cancel', F, 0, F.l, y, y + (y === 4.1 ? 0.45 : 0.08), -0.24, -0.1);
    caja(L, 'cancel', F, F.l / 2 - 0.04, F.l / 2 + 0.04, 0.12, t(F.l / 2), -0.24, -0.14);
    if (i % 3 === 1) caja(L, 'puerta', F, F.l / 2 - 0.9, F.l / 2 + 0.9, 0.12, 2.6, -0.22, -0.12);
  }
  // Porche: armaduras en abanico, paneles en diente de sierra y aletas terracota inclinadas.
  const N = 14, arma = i => { const u = i / N, a = enPolilinea(frente, u), b = enPolilinea(porche, u); return {a, b, l: distancia(a, b), S: t => { const [x, z] = entre(a, b, t); return [x, mezcla(9.4, 7.4, t), z]; }, I: t => { const [x, z] = entre(a, b, t); return [x, mezcla(8.1, 6.3, t), z]; }}; };
  const T = Array.from({length: N + 1}, (_, i) => arma(i));
  T.forEach(({a, b, S, I, l}, i) => {
    const m = Math.max(2, Math.round(l / 2.4));
    L.barra('acero', S(0), S(1), 0.2); L.barra('acero', I(0), I(1), 0.18);
    for (let j = 0; j < m; j++) { L.barra('acero', I(j / m), S((j + 0.5) / m), 0.1); L.barra('acero', S((j + 0.5) / m), I((j + 1) / m), 0.1); }
    const u = l ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [0.7, 0.7], w = [-u[1] * 0.17, u[0] * 0.17];
    const pt = (d, y, s) => [b[0] + u[0] * d + w[0] * s, y, b[1] + u[1] * d + w[1] * s];
    L.hexa('terracota', [pt(-1.1, 0, 1), pt(0.9, 0, 1), pt(0.9, 0, -1), pt(-1.1, 0, -1)], [pt(-0.5, 7.5, 1), pt(0.35, 7.5, 1), pt(0.35, 7.5, -1), pt(-0.5, 7.5, -1)]);
    if (i < N) { const o = T[i + 1]; L.quad('policarbonato', S(0.02), S(0.98), o.I(0.98), o.I(0.02)); }
  });
  L.prisma('losa', [...frente, ...[...porche].reverse()], 0, 0.14);
  // Remate curvo que baja del frente al andador por el poniente.
  const r = suavizar([[159.5, -20], [167.4, -15.4], [174, -8.6], [178.8, -1.5]], 5);
  for (let i = 0; i < r.length - 1; i++) { const F = marco(r[i], r[i + 1], [190, -35]), t = k => mezcla(8.6, 3.2, k / (r.length - 1)); caja(L, 'terracota', F, 0, F.l, 0, s => mezcla(t(i), t(i + 1), s / F.l), -0.2, 0.2); }
  return L.a(g, e.id);
}

function abanicoSur(e) {
  const L = new Lote(), g = grupoEdificio(e), a = suavizar(e.concava, 4), b = suavizar(e.convexa, 4), pal = SUPUESTA;
  const P = cubiertaReglada(L, a, b, e.alto, e.bajo, 0.7);
  const Q = (u, v) => { const [x, , z] = P(u, v); return [x, z]; }, techo = (u, v) => P(u, v)[1] - LAMINA, c = Q(0.5, 0.5), n = 10;
  const contorno = [...Array.from({length: 25}, (_, i) => Q(0.03 + i * 0.94 / 24, 0.07)), ...Array.from({length: 25}, (_, i) => Q(0.97 - i * 0.94 / 24, 0.93))];
  L.prisma('concretoClaro', ensanchar(contorno, 0.8), 0, 0.12);
  L.prisma('concreto', contorno, 4, 4.25, {sinBase: false});
  for (const v of [0.07, 0.93]) for (let i = 0; i < n; i++) {
    const [u0, u1] = [0.03 + 0.94 * i / n, 0.03 + 0.94 * (i + 1) / n], F = marco(Q(u0, v), Q(u1, v), c), t = s => techo(mezcla(u0, u1, s / F.l), v) + LAMINA;
    if (v < 0.5) fachadaCristal(L, F, t, 2, pal); else fachadaCelosia(L, F, t, pal, {abre: 0.5});
  }
  for (const u of [0.03, 0.97]) { const F = marco(Q(u, 0.07), Q(u, 0.93), c); testero(L, F, s => techo(u, mezcla(0.07, 0.93, s / F.l)) + LAMINA, pal); }
  // Aleta poniente con vano triangular que se ve en la imagen.
  for (let k = 0; k < 10; k++) { const [v0, v1] = [0.24 + k * 0.05, 0.29 + k * 0.05], w = v => 0.018 + 0.05 * Math.min((v - 0.2) / 0.2, (0.78 - v) / 0.4, 1); L.quad('vidrio', P(0.016, v0, 0.1), P(w(v0), v0, 0.1), P(w(v1), v1, 0.1), P(0.016, v1, 0.1)); }
  return L.a(g, e.id);
}

function edificioAnular(e) {
  const L = new Lote(), g = grupoEdificio(e), [cx, cz] = e.centro, {radio: R, patio: r, alto: H} = e, T = Math.PI * 2;
  const en = (rr, a, y) => [cx + rr * Math.cos(a), y, cz + rr * Math.sin(a)], aro = (rr, n = 96) => Array.from({length: n}, (_, i) => [cx + rr * Math.cos(i / n * T), cz + rr * Math.sin(i / n * T)]);
  // Hueco: rectángulo alineado con el radio que pasa por su centro.
  const huecos = e.huecos.map(({c, a, f}) => { const t = Math.atan2(c[1] - cz, c[0] - cx), u = [Math.cos(t), Math.sin(t)], w = [-u[1], u[0]]; const p = (i, j) => [c[0] + u[0] * i * f / 2 + w[0] * j * a / 2, c[1] + u[1] * i * f / 2 + w[1] * j * a / 2]; return {u, w, a, f, c, anillo: [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)]}; });
  L.prisma('concretoClaro', aro(R - 0.2), 0, 0.12, {huecos: [aro(r + 0.2)]});
  L.prisma('concreto', aro(R), H - 0.42, H, {huecos: [aro(r), ...huecos.map(h => h.anillo)], tapa: 'losaAzotea', sinBase: false});
  // Juntas radiales y una junta media en la azotea.
  const libre = p => !huecos.some(h => dentro(p, h.anillo));
  for (let i = 0; i < 36; i++) { const a = i / 36 * T, k = 9; for (let j = 0; j < k; j++) { const [r0, r1] = [mezcla(r + 0.5, R - 0.5, j / k), mezcla(r + 0.5, R - 0.5, (j + 1) / k)], p = en(r0, a, H + 0.012), q = en(r1, a, H + 0.012); if (libre([p[0], p[2]]) && libre([q[0], q[2]])) L.barra('losaAzotea2', p, q, 0.05); } }
  for (let i = 0; i < 96; i++) { const p = en((R + r) / 2, i / 96 * T, H + 0.012), q = en((R + r) / 2, (i + 1) / 96 * T, H + 0.012); if (libre([p[0], p[2]]) && libre([q[0], q[2]])) L.barra('losaAzotea2', p, q, 0.05); }
  // Fachadas remetidas, columnas y muros radiales.
  const n = 48;
  for (const [rf, rc, fuera] of [[R - 2, R - 0.55, 1], [r + 1.8, r + 0.5, -1]]) for (let i = 0; i < n; i++) {
    const a0 = i / n * T, a1 = (i + 1) / n * T, p = en(rf, a0, 0), q = en(rf, a1, 0), centro = fuera > 0 ? [cx, cz] : [cx + 2 * rf * Math.cos((a0 + a1) / 2), cz + 2 * rf * Math.sin((a0 + a1) / 2)];
    const F = marco([p[0], p[2]], [q[0], q[2]], centro), macizo = i % 8 === 0;
    caja(L, macizo ? 'terracota' : 'vidrio', F, 0, F.l, 0.12, H - 0.42, -0.1, 0);
    if (!macizo) { caja(L, 'concreto', F, 0, F.l, 0.12, 0.55, 0, 0.08); caja(L, 'cancel', F, F.l / 2 - 0.03, F.l / 2 + 0.03, 0.55, H - 0.42, 0, 0.06); caja(L, 'cancel', F, 0, F.l, 2.2, 2.28, 0, 0.06); if (i % 8 === 4) caja(L, 'puerta', F, F.l / 2 - 0.7, F.l / 2 + 0.7, 0.12, 2.25, 0.02, 0.1); }
    if (i % 2 === 0) { const [x, , z] = en(rc, a0, 0); L.prisma('concreto', Array.from({length: 10}, (_, k) => [x + 0.22 * Math.cos(k / 10 * T), z + 0.22 * Math.sin(k / 10 * T)]), 0.1, H - 0.4); }
  }
  // Barandales de la azotea transitable, en los dos bordes y alrededor de los huecos.
  const baranda = (p, q) => { for (const y of [0.4, 0.7, 1.05]) L.barra('barandal', [p[0], H + y, p[1]], [q[0], H + y, q[1]], 0.05); L.barra('barandal', [p[0], H, p[1]], [p[0], H + 1.05, p[1]], 0.06); };
  for (const [rr, k] of [[R - 0.25, 72], [r + 0.25, 40]]) for (let i = 0; i < k; i++) { const p = en(rr, i / k * T, 0), q = en(rr, (i + 1) / k * T, 0); if (libre([p[0], p[2]])) baranda([p[0], p[2]], [q[0], q[2]]); }
  for (const h of huecos) {
    const [p0, p1, p2, p3] = h.anillo; baranda(p0, p1); baranda(p1, p2); baranda(p3, p0);
    // Escalera recta dentro del hueco, a lo largo del lado tangencial.
    const pasos = 20, ancho = Math.min(2.4, h.f - 1);
    for (let i = 0; i < pasos; i++) { const t0 = -h.a / 2 + 0.3 + i * (h.a - 1) / pasos, t1 = t0 + (h.a - 1) / pasos, y = H * (1 - (pasos - 1 - i) / pasos) * 1; const P = (s, t, yy) => [h.c[0] + h.u[0] * s + h.w[0] * t, yy, h.c[1] + h.u[1] * s + h.w[1] * t]; L.hexa('concretoClaro', [P(-ancho / 2, t0, Math.max(0, y - 0.4)), P(ancho / 2, t0, Math.max(0, y - 0.4)), P(ancho / 2, t1, Math.max(0, y - 0.4)), P(-ancho / 2, t1, Math.max(0, y - 0.4))], [P(-ancho / 2, t0, y), P(ancho / 2, t0, y), P(ancho / 2, t1, y), P(-ancho / 2, t1, y)]); }
  }
  return L.a(g, e.id);
}

/** Nave: cubierta de un agua sobre un contorno cualquiera; fachadas supuestas y sobrias. */
function edificioNave(e) {
  const L = new Lote(), g = grupoEdificio(e), pal = SUPUESTA, c = e.contorno, zs = c.map(p => p[1]), [z0, z1] = [Math.min(...zs), Math.max(...zs)];
  const h = z => mezcla(e.alto, e.bajo, (z - z0) / (z1 - z0)), cuerpo = ensanchar(c, -0.8), centro = centroide(c);
  const plano = THREE.ShapeUtils.triangulateShape(c.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const t of plano) for (const dy of [0, -LAMINA]) L.tri('cubierta', ...t.map(i => [c[i][0], h(c[i][1]) + dy, c[i][1]]));
  c.forEach((p, i) => { const q = c[(i + 1) % c.length]; L.barra('canto', [p[0], h(p[1]) - 0.12, p[1]], [q[0], h(q[1]) - 0.12, q[1]], 0.32); });
  const xs = c.map(p => p[0]);
  for (let x = Math.min(...xs) + 1.1; x < Math.max(...xs) - 0.3; x += 1.1) { const r = recortar(recortar(c, 0, x - 0.02, 1), 0, x + 0.02, -1); if (r.length < 3) continue; const z = r.map(p => p[1]), [a, b] = [Math.min(...z) + 0.1, Math.max(...z) - 0.1]; L.barra('costilla', [x, h(a) + 0.02, a], [x, h(b) + 0.02, b], 0.07); }
  L.prisma('concretoClaro', ensanchar(cuerpo, 0.7), 0, 0.12);
  cuerpo.forEach((p, i) => {
    const q = cuerpo[(i + 1) % cuerpo.length], F = marco(p, q, entre(p, q, 0.5).map((v, k) => v + (centro[k] - v) * 0.02)), t = s => h(entre(p, q, s / F.l)[1]) - LAMINA;
    // El lado de dentro se decide con el polígono, porque el contorno no es convexo.
    const m = F.en(F.l / 2, 0, 0.3); if (dentro([m[0], m[2]], cuerpo)) { F.n = [-F.n[0], -F.n[1]]; F.en = (s, y, d = 0) => [p[0] + F.u[0] * s + F.n[0] * d, y, p[1] + F.u[1] * s + F.n[1] * d]; }
    const bajo = Math.min(t(0), t(F.l)), zoc = Math.min(2.6, bajo * 0.55), v0 = zoc, v1 = bajo - 0.9;
    caja(L, pal.muro, F, 0, F.l, 0, zoc, -0.3, 0);
    caja(L, 'vidrio', F, 0.1, F.l - 0.1, v0, v1, -0.28, -0.2);
    caja(L, pal.claro, F, 0, F.l, v1, t, -0.3, 0);
    const n = reparto(F.l, 6), w = F.l / n;
    for (let k = 0; k <= n; k++) { const s = Math.min(F.l - 0.4, Math.max(0, k * w - 0.2)); caja(L, pal.estructura, F, s, s + 0.4, 0, t, -0.2, 0.16); }
    for (let k = 0; k < n; k++) for (let j = 1; j < 4; j++) { const s = k * w + w * j / 4; caja(L, 'cancel', F, s - 0.03, s + 0.03, v0, v1, -0.2, -0.12); }
    if (F.l > 14) for (let k = 1; k < n; k += e.id.startsWith('nave') ? 4 : 3) {
      const s = k * w + w / 2, a = e.id.startsWith('nave') ? 1.9 : 0.9, y = e.id.startsWith('nave') ? 4 : 2.3;
      caja(L, e.id.startsWith('nave') ? 'cortina' : 'puerta', F, s - a, s + a, 0.05, Math.min(y, v1), -0.05, 0.06);
      if (e.id.startsWith('nave')) for (let yy = 0.4; yy < Math.min(y, v1); yy += 0.4) caja(L, 'cancel', F, s - a, s + a, yy, yy + 0.03, 0.06, 0.08);
    }
  });
  return L.a(g, e.id);
}
const FORMAS = {barra: edificioBarra, 'abanico-norte': abanicoNorte, 'abanico-sur': abanicoSur, anillo: edificioAnular, nave: edificioNave};

// ─────────────────────────────── Obra exterior ───────────────────────────────

const conDatos = (g, o) => { g.name = g.name || o.id; g.userData = {id: o.id, nombre: o.nombre, precision: o.precision, ...(o.nota ? {nota: o.nota} : {})}; return g; };
const nuevo = nombre => { const g = new THREE.Group(); g.name = nombre; return g; };

/** Redondea un anillo cortando esquinas (Chaikin). */
function redondear(a, veces = 2) { for (let k = 0; k < veces; k++) a = a.flatMap((p, i) => { const q = a[(i + 1) % a.length]; return [entre(p, q, 0.25), entre(p, q, 0.75)]; }); return a; }

function suelo(vegetacion) {
  const g = nuevo('Suelo');
  const L = new Lote();
  L.prisma('pasto', PREDIO, -0.4, 0);
  for (const p of vegetacion.bosque) L.prisma('bosque', redondear(p.exterior), 0, 0.035, {huecos: p.interiores.map(h => redondear(h)), sinLados: true});
  for (const p of vegetacion.tierra) L.prisma('tierra', redondear(p.exterior), 0, 0.07, {huecos: p.interiores.map(h => redondear(h)), sinLados: true});
  return L.a(g, 'suelo', {sombra: false});
}

export const lineaAndador = a => suavizar(a.puntos, 6);

function obraExterior() {
  const g = nuevo('Obra_exterior');
  for (const s of SUPERFICIES) {
    const L = new Lote(), h = nuevo(`Superficie_${s.id}`), y = s.tipo === 'cancha-concreto' ? 0.16 : 0.14;
    L.prisma('losa', s.contorno, 0, y);
    // Cambios de tono vistos en la imagen aérea. Sin desniveles, cajones ni líneas deportivas inferidos.
    for (const [u0, u1, v0, v1, tono] of s.tonos ?? []) {
      const esquinas = [s.contorno[0], s.contorno[1], s.contorno[2], s.contorno.at(-1)];
      const p = (u, v) => bilineal(esquinas, u, v);
      L.prisma(tono, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], y, y + 0.006, {sinLados: true});
    }
    // Juntas de colado cada 5 m, recortadas al contorno.
    const xs = s.contorno.map(p => p[0]), zs = s.contorno.map(p => p[1]);
    for (const [eje, v, otro] of [[0, xs, 1], [1, zs, 0]]) for (let c = Math.ceil(Math.min(...v) / 5) * 5; c < Math.max(...v); c += 5) {
      const r = recortar(recortar(s.contorno, eje, c - 0.03, 1), eje, c + 0.03, -1); if (r.length < 3) continue;
      const w = r.map(p => p[otro]), [a, b] = [Math.min(...w), Math.max(...w)], P = t => (eje === 0 ? [c, t] : [t, c]);
      if (dentro(P((a + b) / 2), s.contorno)) L.prisma('junta', banda([P(a), P(b)], 0.08), y, y + 0.012, {sinLados: true});
    }
    g.add(conDatos(L.a(h, s.id, {sombra: false}), s));
  }
  for (const a of ANDADORES) {
    const L = new Lote(), h = nuevo(`Andador_${a.id}`), p = lineaAndador(a), k = a.tierra ? 'tierra' : 'andador', y = a.puente ? 0.5 : a.tierra ? 0.085 : 0.115;
    const b = banda(p, a.ancho), n = p.length;
    for (let i = 0; i < n - 1; i++) { const [c, d, e, f] = [b[i], b[i + 1], b[2 * n - 2 - i], b[2 * n - 1 - i]]; L.quad(k, [c[0], y, c[1]], [d[0], y, d[1]], [e[0], y, e[1]], [f[0], y, f[1]]); if (!a.tierra) for (const [u, v] of [[c, d], [f, e]]) L.quad(k, [u[0], 0, u[1]], [v[0], 0, v[1]], [v[0], y, v[1]], [u[0], y, u[1]]); }
    if (!a.tierra) { const t = largo(p), m = Math.floor(t / Math.max(2.4, a.ancho * 0.75)); for (let i = 1; i < m; i++) { const [q, r] = [enPolilinea(p, i / m - 0.0005), enPolilinea(p, i / m + 0.0005)], l = distancia(q, r) || 1, w = [-(r[1] - q[1]) / l * a.ancho / 2, (r[0] - q[0]) / l * a.ancho / 2]; L.prisma('junta', banda([[q[0] + w[0], q[1] + w[1]], [q[0] - w[0], q[1] - w[1]]], 0.07), y, y + 0.012, {sinLados: true}); } }
    if (a.puente) for (const lado of [b.slice(0, n), b.slice(n)]) for (let i = 0; i < lado.length - 1; i++) for (let j = 0; j < 4; j++) {
      const [q, r] = [entre(lado[i], lado[i + 1], j / 4), entre(lado[i], lado[i + 1], (j + 1) / 4)];
      for (const yy of [0.4, 0.75, 1.1]) L.barra('barandal', [q[0], y + yy, q[1]], [r[0], y + yy, r[1]], 0.06);
      L.barra('barandal', [q[0], y, q[1]], [q[0], y + 1.1, q[1]], 0.07);
    }
    g.add(conDatos(L.a(h, a.id, {sombra: !!a.puente}), a));
  }
  return g;
}

function canchas() {
  const g = nuevo('Canchas');
  const f = new Lote();
  f.prisma('pastoCancha', FUTBOL7.contorno, 0, 0.09, {sinLados: true});
  // Franjas de corte, sólo como textura del pasto.
  for (let i = 0; i < 10; i += 2) { const q = FUTBOL7.contorno, P = (u, v) => bilineal(q, v, u); f.prisma('pasto', [P(i / 10, 0), P(i / 10, 1), P((i + 1) / 10, 1), P((i + 1) / 10, 0)], 0, 0.1, {sinLados: true}); }
  g.add(conDatos(f.a(nuevo('Cancha_futbol-7'), 'futbol-7', {sombra: false}), FUTBOL7));
  const s = new Lote(), {home, izquierda, derecha, jardin, cuadro, pista} = SOFTBOL, campo = [home, ...jardin];
  s.prisma('pasto', campo, 0, 0.09, {sinLados: true}); // en satélite no hay diamante ni curva de arcilla: sólo pasto gastado
  s.prisma('pastoCancha', ensanchar(campo, -pista), 0, 0.11, {sinLados: true});
  s.prisma('tierra', redondear(cuadro), 0, 0.13, {sinLados: true});
  g.add(conDatos(s.a(nuevo('Cancha_softbol'), 'softbol', {sombra: false}), SOFTBOL));
  return g;
}

function vagonMetro() {
  const L = new Lote(), g = nuevo('Vagon_metro'), {centro: [cx, cz], largo: l, ancho: a, alto: h, giro, via} = VAGON;
  const c = Math.cos(giro), s = Math.sin(giro), P = (x, y, z) => [cx + x * c - z * s, y, cz + x * s + z * c];
  const B = (k, x0, x1, y0, y1, z0, z1) => L.hexa(k, [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]);
  B('acotamiento', -via / 2, via / 2, 0, 0.14, -1.9, 1.9);
  for (let x = -via / 2 + 0.4; x < via / 2; x += 0.8) B('durmiente', x - 0.12, x + 0.12, 0.14, 0.24, -1.3, 1.3);
  for (const z of [-0.72, 0.72]) B('riel', -via / 2, via / 2, 0.24, 0.4, z - 0.05, z + 0.05);
  for (const x of [-l * 0.31, l * 0.31]) { B('negro', x - 1.5, x + 1.5, 0.45, 0.95, -0.95, 0.95); for (const w of [-0.95, 0.95]) for (const z of [-0.78, 0.78]) B('negro', x + w - 0.42, x + w + 0.42, 0.4, 1.2, z - 0.12, z + 0.12); }
  B('naranja', -l / 2, l / 2, 1.05, 3.35, -a / 2, a / 2);
  B('techoVagon', -l / 2 + 0.1, l / 2 - 0.1, 3.35, h, -a / 2 + 0.25, a / 2 - 0.25);
  for (const z of [-1, 1]) {
    const f = z * a / 2, dz = z * 0.03, [z0, z1] = [Math.min(f, f + dz), Math.max(f, f + dz)];
    for (let i = 0; i < 4; i++) { const x = -l / 2 + l * (i + 0.5) / 4; B('naranjaClaro', x - 0.72, x + 0.72, 1.15, 3.1, z0, z1); for (const w of [-0.36, 0.36]) B('vidrio', x + w - 0.26, x + w + 0.26, 1.95, 2.85, z0 - 0.015, z1 + 0.015); }
    for (let i = 0; i < 3; i++) { const x = -l / 2 + l * (i + 1) / 4; B('vidrio', x - 0.95, x + 0.95, 1.95, 2.85, z0, z1); }
  }
  for (const x of [-1, 1]) { const f = x * l / 2; for (const z of [-0.8, 0.8]) B('vidrio', Math.min(f, f + x * 0.03), Math.max(f, f + x * 0.03), 1.95, 2.95, z - 0.36, z + 0.36); }
  return conDatos(L.a(g, 'vagon'), VAGON);
}

function menores() {
  const g = nuevo('Construcciones_menores');
  for (const m of MENORES) { const L = new Lote(); if (m.id === 'equipo-central') L.prisma('sinIdentificar', m.contorno, 0, m.alto); else { L.prisma('losa', m.contorno, 0, 0.16); const [a, b, c, d] = m.contorno, n = 6; for (let i = 0; i <= n; i++) for (const [p, q] of [[a, b], [d, c]]) { const r = entre(p, q, i / n); L.barra('acero', [r[0], 0, r[1]], [r[0], m.alto, r[1]], 0.12); } for (let i = 0; i <= n; i++) { const [p, q] = [entre(a, b, i / n), entre(d, c, i / n)]; L.barra('acero', [p[0], m.alto, p[1]], [q[0], m.alto, q[1]], 0.1); } for (const [p, q] of [[a, b], [d, c]]) L.barra('acero', [p[0], m.alto, p[1]], [q[0], m.alto, q[1]], 0.12); } g.add(conDatos(L.a(nuevo(`Menor_${m.id}`), m.id), m)); }
  const L = new Lote(), c = PATIO_REJA.contorno;
  L.prisma('losa', c, 0, 0.1, {sinLados: true});
  c.forEach((p, i) => { const q = c[(i + 1) % c.length], n = reparto(distancia(p, q), 2.6); L.quad('malla', [p[0], 0.1, p[1]], [q[0], 0.1, q[1]], [q[0], 2.3, q[1]], [p[0], 2.3, p[1]]); for (let k = 0; k < n; k++) { const r = entre(p, q, k / n); L.barra('acero', [r[0], 0, r[1]], [r[0], 2.35, r[1]], 0.09); } L.barra('acero', [p[0], 2.3, p[1]], [q[0], 2.3, q[1]], 0.06); });
  g.add(conDatos(L.a(nuevo('Patio_reja'), 'patio-reja'), PATIO_REJA));
  return g;
}

/** Rótulo plano con letras; `cara` orienta la normal en planta. */
function rotuloPlano(lineas, ancho, alto, [x, y, z], giroY, {fondo = null, color = '#f7f4ee', nombre = 'Rotulo'} = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * alto / ancho);
  const c = cv.getContext('2d');
  if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, cv.width, cv.height); }
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const h = cv.height / lineas.length;
  lineas.forEach((t, i) => { let k = h * 0.72; c.font = `bold ${k}px "Segoe UI",Arial,sans-serif`; const w = c.measureText(t).width; if (w > 960) { k *= 960 / w; c.font = `bold ${k}px "Segoe UI",Arial,sans-serif`; } c.fillText(t, 512, h * (i + 0.53)); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshStandardMaterial({map: tex, transparent: !fondo, roughness: 0.8, name: `letras_${nombre}`}));
  m.position.set(x, y, z); m.rotation.y = giroY; m.name = nombre;
  return m;
}

function acceso() {
  const L = new Lote(), g = nuevo('Acceso_principal'), [cx, cz] = ACCESO.centro, a = ACCESO.ancho / 2;
  const [no, ne, se] = [PREDIO[0], PREDIO[1], PREDIO[2]], lado = z => mezcla(ne[0], se[0], (z - ne[1]) / (se[1] - ne[1]));
  const B = (k, x0, x1, y0, y1, z0, z1) => L.hexa(k, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]);
  // Pórtico con letrero, caseta y portones.
  for (const z of [cz - a, cz - 1.2, cz + a - 0.8]) B('concreto', cx - 0.5, cx + 0.5, 0, 5.6, z, z + 0.8);
  B('terracota', cx - 0.65, cx + 0.65, 4.4, 6.2, cz - a, cz + a);
  B('concretoClaro', cx - 5, cx - 0.9, 0, 0.15, cz - 3.4, cz + 1.8);
  B('concretoClaro', cx - 4.4, cx - 1.2, 0.15, 2.9, cz - 2.9, cz + 1.2); B('vidrio', cx - 4.45, cx - 1.15, 1.1, 2.2, cz - 2.5, cz + 0.8); B('canto', cx - 4.9, cx - 0.7, 2.9, 3.15, cz - 3.4, cz + 1.7);
  B('losa', cx - 1, cx + 14, 0, 0.12, cz - a - 1, cz + a + 1);
  // Reja guinda con siglas sobre la carretera y dos portones abiertos, cada uno con su hoja recogida hacia afuera del pórtico.
  g.add(dibujarReja([[[lado(ne[1]), ne[1]], [lado(cz - a), cz - a - 0.15]], [[lado(cz + a), cz + a + 0.15], [lado(se[1]), se[1]]]], {recintos: [PREDIO]}));
  const puerta = (id, z0, z1, lados, resto) => ({id, a: [cx, z0], b: [cx, z1], dentro: [-1, 0], tipo: 'vehicular', certeza: 'aproximada', columnas: false, hojas: 'corrediza', retiro: 0.62, lados, caseta: null, ...resto});
  g.add(dibujarPuertas([
    puerta('Salida', cz - a + 0.8, cz - 1.2, [1], {vigilantes: [[cx + 0.2, cz - 2, -Math.PI / 2]], pluma: {x: cx - 5.4, z: cz - 3.9, giro: -Math.PI / 2, largo: 5}}),
    puerta('Entrada', cz - 0.4, cz + a - 0.8, [-1], {vigilantes: [[cx - 2.4, cz + 2.4, 0]], pluma: {x: cx - 5.4, z: cz + 2.3, giro: Math.PI / 2, largo: 6}}),
  ]));
  // Malla ciclónica del noreste.
  const p0 = entre(no, ne, 0.7), nm = 28;
  L.quad('malla', [p0[0], 0, p0[1]], [ne[0], 0, ne[1]], [ne[0], 2.1, ne[1]], [p0[0], 2.1, p0[1]]);
  for (let i = 0; i <= nm; i++) { const r = entre(p0, ne, i / nm); L.barra('acero', [r[0], 0, r[1]], [r[0], 2.2, r[1]], 0.08); }
  L.a(g, 'acceso');
  g.add(rotuloPlano(['INSTITUTO POLITÉCNICO NACIONAL', 'UPIIP PALENQUE'], 17.5, 1.7, [cx + 0.68, 5.3, cz], Math.PI / 2, {nombre: 'Letrero_acceso'}));
  g.add(rotuloPlano(['UPIIP PALENQUE'], 9, 1.3, [cx - 0.68, 5.3, cz], -Math.PI / 2, {nombre: 'Letrero_acceso_interior'}));
  g.userData = {id: 'acceso', nombre: 'Acceso principal', precision: ACCESO.precision};
  return g;
}

/** Límite aproximado: mojoneras y línea a ras de suelo donde no se ve reja. */
function limite() {
  const L = new Lote(), g = nuevo('Limite_aproximado');
  for (const [p, q] of [[PREDIO[0], entre(PREDIO[0], PREDIO[1], 0.7)], [PREDIO[2], PREDIO[3]], [PREDIO[3], PREDIO[0]]]) { const n = Math.round(distancia(p, q) / 6); for (let i = 0; i < n; i++) { L.prisma('linea', banda([entre(p, q, i / n), entre(p, q, (i + 0.55) / n)], 0.5), 0, 0.1); } }
  g.userData = {id: 'limite', nombre: 'Límite del predio', precision: 'aproximado'};
  return L.a(g, 'limite', {sombra: false});
}

// ─────────────────────────────── Arbolado ───────────────────────────────

function azar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const esfera = detalle => {
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.getAttribute('position'), v = [], idx = [], ya = new Map();
  for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)], k = c.map(n => n.toFixed(3)).join(); if (!ya.has(k)) { ya.set(k, v.length); v.push(c); } idx.push(ya.get(k)); }
  return {v, idx};
};
const BOLA = esfera(1), BOLA_LIGERA = esfera(0);
const VERDES = ['#4d6b39', '#587742', '#435f34', '#63824a', '#3d5730', '#6d8a50'].map(c => new THREE.Color(c));

/** `ligero` da el arbolado del GLB: copas de 20 caras y troncos sólo fuera del bosque. */
export function arbolado(vegetacion, ligero = false) {
  const B = ligero ? BOLA_LIGERA : BOLA, g = nuevo('Arbolado'), azar1 = azar(29960), enBosque = p => vegetacion.bosque.some(b => dentro(p, b.exterior));
  const partes = new Map();
  for (const [x, z, r] of vegetacion.arboles) {
    const clave = `${x < 0 ? 'poniente' : 'oriente'}_${z < 0 ? 'norte' : 'sur'}`;
    if (!partes.has(clave)) partes.set(clave, {pos: [], nor: [], col: [], idx: [], T: new Lote()});
    const {pos, nor, col, idx, T} = partes.get(clave), bosque = enBosque([x, z]), alto = (bosque ? 6 : 3.6) + r * (bosque ? 1.5 : 1.25) + azar1() * 2.2, tono = VERDES[Math.floor(azar1() * VERDES.length)];
    const bola = (cx, cy, cz, rx, ry) => {
      const base = pos.length / 3, giro = azar1() * 6.28, [c, s] = [Math.cos(giro), Math.sin(giro)];
      for (const [vx, vy, vz] of B.v) { const k = 0.91 + azar1() * 0.17, px = (vx * c - vz * s) * rx * k, py = vy * ry * k, pz = (vx * s + vz * c) * rx * k; pos.push(cx + px, cy + py, cz + pz); const n = [px / rx, py / ry + 0.25, pz / rx], l = Math.hypot(...n); nor.push(n[0] / l, n[1] / l, n[2] / l); const f = 0.72 + 0.34 * (vy * 0.5 + 0.5) + azar1() * 0.08; col.push(tono.r * f, tono.g * f, tono.b * f); }
      for (const i of B.idx) idx.push(base + i);
    };
    const ry = Math.max(1.5, r * (bosque ? 1.05 : 0.9));
    bola(x, alto - ry, z, r, ry);
    // Dentro del bosque, una segunda masa baja: desde el campus no se ven los troncos.
    if (bosque && !ligero) bola(x + (azar1() - 0.5) * r, alto * 0.34, z + (azar1() - 0.5) * r, r * 0.95, alto * 0.36);
    if (!bosque) { const a = azar1() * 6.28; bola(x + Math.cos(a) * r * 0.45, alto - ry * 1.5, z + Math.sin(a) * r * 0.45, r * 0.68, ry * 0.7); }
    const t = 0.12 + r * 0.035; if (!ligero || !bosque) T.hexa('tronco', [[x - t, 0, z - t], [x + t, 0, z - t], [x + t, 0, z + t], [x - t, 0, z + t]], [[x - t * 0.6, alto - ry, z - t * 0.6], [x + t * 0.6, alto - ry, z - t * 0.6], [x + t * 0.6, alto - ry, z + t * 0.6], [x - t * 0.6, alto - ry, z + t * 0.6]]);
  }
  for (const [clave, {pos, nor, col, idx, T}] of partes) {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); b.setIndex(idx);
    const m = new THREE.Mesh(b, material('copa')); m.name = `Copas_${clave}`; m.castShadow = m.receiveShadow = true; g.add(m);
    T.a(g, clave);
  }
  g.userData = {id: 'arbolado', nombre: 'Arbolado', precision: 'aproximado', arboles: vegetacion.arboles.length};
  return g;
}

// ─────────────────────────────── Marca, ilustrativos y contexto ───────────────────────────────

/** Marca integrada en el suelo libre de obra; así viaja con el GLB y el plano. */
function marca() {
  const g = nuevo('Marca_copyright_modelo'); g.userData = {texto: 'copyright @gabrielhuav', color: ACENTO};
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 192; const c = cv.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 112px sans-serif'; c.lineWidth = 9; c.strokeStyle = '#fff8e9'; c.strokeText('copyright @gabrielhuav', 768, 96, 1470); c.fillStyle = ACENTO; c.fillText('copyright @gabrielhuav', 768, 96, 1470);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, name: 'marca'});
  [[136, 24, 42, 0], [-158, -97, 62, 0], [92, 149, 84, -0.236], [-62, -165, 54, -0.18], [22, -109, 34, -0.12], [20, -25, 60, 0.05]].forEach(([x, z, w, giro], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), mat); m.name = `Copyright_integrado_${i}`; m.rotation.set(-Math.PI / 2, 0, giro); m.position.set(x, 0.24, z); m.renderOrder = 5; g.add(m); });
  return g;
}

/** Lo que no se ve en las fuentes: líneas de juego, porterías, bancas, luminarias y personas. Sólo en el visor. */
export function construirIlustrativo({autosSencillos = true} = {}) {
  const g = nuevo('Ilustrativo'), L = new Lote(), A = azar(76), q = FUTBOL7.contorno, P = (u, v) => bilineal(q, v, u), y = 0.14;
  const linea = (p, r, w = 0.12) => L.prisma('linea', banda([p, r], w), y, y + 0.01, {sinLados: true});
  const rect = (u0, u1, v0, v1) => { linea(P(u0, v0), P(u1, v0)); linea(P(u1, v0), P(u1, v1)); linea(P(u1, v1), P(u0, v1)); linea(P(u0, v1), P(u0, v0)); };
  rect(0.04, 0.96, 0.07, 0.93); linea(P(0.5, 0.07), P(0.5, 0.93)); rect(0.04, 0.2, 0.25, 0.75); rect(0.8, 0.96, 0.25, 0.75);
  const c = P(0.5, 0.5); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, b = (i + 1) / 32 * 6.2832; linea([c[0] + 4 * Math.cos(a), c[1] + 4 * Math.sin(a)], [c[0] + 4 * Math.cos(b), c[1] + 4 * Math.sin(b)]); }
  for (const u of [0.04, 0.96]) { const [a, b] = [P(u, 0.41), P(u, 0.59)]; L.barra('linea', [a[0], 0, a[1]], [a[0], 2, a[1]], 0.12); L.barra('linea', [b[0], 0, b[1]], [b[0], 2, b[1]], 0.12); L.barra('linea', [a[0], 2, a[1]], [b[0], 2, b[1]], 0.12); }
  // Softbol: líneas de foul, bases y respaldo.
  const {home, izquierda, derecha} = SOFTBOL, ui = entre(home, izquierda, 18.3 / distancia(home, izquierda)), ud = entre(home, derecha, 18.3 / distancia(home, derecha)), dos = [ui[0] + ud[0] - home[0], ui[1] + ud[1] - home[1]];
  linea(home, izquierda); linea(home, derecha);
  for (const b of [home, ui, ud, dos]) L.prisma('linea', [[b[0] - 0.3, b[1]], [b[0], b[1] - 0.3], [b[0] + 0.3, b[1]], [b[0], b[1] + 0.3]], 0, y + 0.06);
  const r = [[-179, -158], [-174.4, -163], [-168, -162.4], [-163.6, -157]]; for (let i = 0; i < 3; i++) { L.quad('malla', [r[i][0], 0, r[i][1]], [r[i + 1][0], 0, r[i + 1][1]], [r[i + 1][0], 4, r[i + 1][1]], [r[i][0], 4, r[i][1]]); }
  for (const p of r) L.barra('acero', [p[0], 0, p[1]], [p[0], 4, p[1]], 0.12);
  // Luminarias y bancas junto a andadores.
  const obst = p => EDIFICIOS.some(e => huellas(e).some(h => dentro(p, h)));
  for (const a of ANDADORES) {
    if (a.tierra || a.puente || a.ancho < 2.9 || a.precision !== 'medido') continue;
    const p = lineaAndador(a), t = largo(p), n = Math.floor(t / 24);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, m = enPolilinea(p, u), o = enPolilinea(p, Math.min(1, u + 0.004)), l = distancia(m, o) || 1, w = [-(o[1] - m[1]) / l, (o[0] - m[0]) / l], lado = i % 2 ? 1 : -1, b = [m[0] + w[0] * lado * (a.ancho / 2 + 0.8), m[1] + w[1] * lado * (a.ancho / 2 + 0.8)];
      if (obst(b)) continue;
      L.barra('cancel', [b[0], 0, b[1]], [b[0], 4.6, b[1]], 0.11); L.barra('luz', [b[0], 4.55, b[1]], [b[0] - w[0] * lado * 0.9, 4.7, b[1] - w[1] * lado * 0.9], 0.16);
      if (i % 2) { const s = [m[0] - w[0] * lado * (a.ancho / 2 + 1), m[1] - w[1] * lado * (a.ancho / 2 + 1)], d = [(o[0] - m[0]) / l * 0.9, (o[1] - m[1]) / l * 0.9]; if (!obst(s)) { L.barra('madera', [s[0] - d[0], 0.48, s[1] - d[1]], [s[0] + d[0], 0.48, s[1] + d[1]], 0.34); for (const k of [-0.7, 0.7]) L.barra('cancel', [s[0] + d[0] * k, 0, s[1] + d[1] * k], [s[0] + d[0] * k, 0.4, s[1] + d[1] * k], 0.12); } }
    }
  }
  // Autos: la explanada sur se usa de estacionamiento. Número y lugar ilustrativos.
  const sur = SUPERFICIES.find(s => s.id === 'explanada-sur').contorno, S = [sur[0], sur[1], sur[2], sur.at(-1)], PINTURA = ['techoVagon', 'negro', 'aceroRojo', 'acero', 'linea', 'vidrio'], autos = [];
  for (const v of [0.24, 0.72]) for (let i = 0; i < 16; i++) {
    if (A() < 0.2) continue;
    const m = bilineal(S, 0.05 + i * 0.058, v), o = bilineal(S, 0.05 + i * 0.058, v + 0.05), l = distancia(m, o) || 1, f = [(o[0] - m[0]) / l, (o[1] - m[1]) / l], caja = (a, b, w) => [[a, -w], [b, -w], [b, w], [a, w]].map(([s, t]) => [m[0] + f[0] * s - f[1] * t, m[1] + f[1] * s + f[0] * t]), c = PINTURA[Math.floor(A() * PINTURA.length)];
    autos.push([m[0], m[1], Math.atan2(f[1], f[0]), 0, 0.13]); if (!autosSencillos) continue; // el visor pone en su lugar los de carros/
    L.prisma(c, caja(-2.1, 2.1, 0.88), 0.4, 0.95); L.prisma('vidrio', caja(-1.3, 0.9, 0.78), 0.95, 1.45); L.prisma(c, caja(-1.2, 0.8, 0.76), 1.45, 1.5); for (const e of [-1.35, 1.35]) L.prisma('negro', caja(e - 0.32, e + 0.32, 0.9), 0.16, 0.6);
  }
  L.a(g, 'ilustrativo');
  // Personas para dar escala.
  const ropa = ['#741d3c', '#2f4d6b', '#d9d4c7', '#4b6b4d', '#b58a3c', '#6b5b7b'], rutas = ANDADORES.filter(a => !a.tierra && a.ancho >= 3), geo = new THREE.CapsuleGeometry(0.2, 0.75, 3, 8), cab = new THREE.SphereGeometry(0.13, 10, 8), pier = new THREE.CapsuleGeometry(0.14, 0.6, 2, 6);
  const N = 46, cuerpo = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness: 0.9}), N), cabeza = new THREE.InstancedMesh(cab, new THREE.MeshStandardMaterial({color: '#a9744f', roughness: 0.9}), N), pierna = new THREE.InstancedMesh(pier, new THREE.MeshStandardMaterial({color: '#39404a', roughness: 0.9}), N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const a = rutas[Math.floor(A() * rutas.length)], m = enPolilinea(lineaAndador(a), 0.05 + A() * 0.9), x = m[0] + (A() - 0.5) * a.ancho * 0.6, z = m[1] + (A() - 0.5) * a.ancho * 0.6, b = a.puente ? 0.5 : 0.12; cuerpo.setMatrixAt(i, M.makeTranslation(x, b + 1.15, z)); cuerpo.setColorAt(i, new THREE.Color(ropa[Math.floor(A() * ropa.length)])); cabeza.setMatrixAt(i, M.makeTranslation(x, b + 1.72, z)); pierna.setMatrixAt(i, M.makeTranslation(x, b + 0.44, z)); }
  for (const m of [cuerpo, cabeza, pierna]) { m.castShadow = true; m.frustumCulled = false; g.add(m); }
  g.userData = {precision: 'ilustrativo', autos};
  return g;
}

/** Carreteras y terreno alrededor. No es parte del plantel. */
export function construirContexto() {
  const g = nuevo('Contexto'), L = new Lote(), R = 4200;
  L.prisma('entorno', [[-R, -R], [R, -R], [R, R], [-R, R]], -0.6, -0.06, {huecos: [PREDIO], sinLados: true});
  CONTEXTO.forEach((c, i) => {
    const p = suavizar(c.puntos, 6), y = -0.02 + i * 0.012;
    const cinta = (k, w, yy, q = p) => { const b = banda(q, w), n = q.length; for (let j = 0; j < n - 1; j++) L.quad(k, ...[b[j], b[j + 1], b[2 * n - 2 - j], b[2 * n - 1 - j]].map(([x, z]) => [x, yy, z])); };
    cinta('acotamiento', c.ancho + 5, y - 0.02); cinta('asfalto', c.ancho, y + 0.02);
    const t = largo(p); for (let s = 0; s < t; s += 9) cinta(i ? 'raya' : 'rayaAmarilla', 0.22, y + 0.045, [enPolilinea(p, s / t), enPolilinea(p, Math.min(1, (s + 4.5) / t))]);
    for (const lado of [-1, 1]) { const b = banda(p, c.ancho - 1.2), n = p.length, q = lado < 0 ? b.slice(0, n) : b.slice(n); cinta('raya', 0.16, y + 0.045, q); }
  });
  L.a(g, 'contexto', {sombra: false});
  // Masa forestal de los alrededores: se ve en la imagen, pero cada copa es ilustrativa.
  const A = azar(199), vias = CONTEXTO.map(c => banda(suavizar(c.puntos, 6), c.ancho + 16)), claros = [[[-40, -330], [250, -330], [250, -165], [20, -205]], ensanchar(PREDIO, 3)], sitio = [];
  for (let i = 0; i < 30000 && sitio.length < 5200; i++) {
    const p = [-390 + A() * 800, -350 + A() * 740], lejos = Math.max(-240 - p[0], p[0] - 250, -200 - p[1], p[1] - 215, 0);
    if (A() < lejos / 190 || vias.some(v => dentro(p, v)) || claros.some(v => dentro(p, v)) || (p[0] > 255 && A() > 0.45)) continue; sitio.push(p);
  }
  const bola = new THREE.IcosahedronGeometry(1, 1), q = bola.getAttribute('position'), I = new THREE.InstancedMesh(bola, new THREE.MeshStandardMaterial({roughness: 1}), sitio.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < q.count; i++) { const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)], k = 1 + 0.16 * Math.sin(x * 7 + z * 5) * Math.cos(y * 6 - x * 4); q.setXYZ(i, x * k, y * k, z * k); }
  sitio.forEach(([x, z], i) => { const r = 3.2 + A() * 2.6, h = 4 + A() * 3; M.compose(new THREE.Vector3(x, h * 0.8, z), Q.setFromEuler(E.set(0, A() * 6.28, 0)), new THREE.Vector3(r, h, r)); I.setMatrixAt(i, M); I.setColorAt(i, VERDES[Math.floor(A() * VERDES.length)].clone().multiplyScalar(0.95)); });
  I.frustumCulled = false; I.receiveShadow = true; I.name = 'Bosque_alrededor'; g.add(I);
  return g;
}

export function construirMundo(vegetacion) {
  const mundo = nuevo('UPIIP_Palenque');
  mundo.userData = {titulo: 'UPIIP Palenque, IPN', autor: 'copyright @gabrielhuav', aviso: 'Contornos medidos en imagen satelital; alturas, usos, fachadas del conjunto sur y límite del predio son aproximados.'};
  mundo.add(suelo(vegetacion), obraExterior(), canchas());
  const ed = nuevo('Edificios'); for (const e of EDIFICIOS) ed.add(FORMAS[e.forma](e));
  mundo.add(ed, vagonMetro(), menores(), acceso(), limite(), arbolado({...vegetacion, arboles: [...vegetacion.arboles, ...COPAS]}), marca());
  construirDetalleFino(COTEJO, mundo); // cotejo XYZ de Gabriel, 30 dic 2026
  return mundo;
}

/** Alto de la cubierta para colocar rótulos. */
export const alturaRotulo = e => e.alto + (e.forma === 'abanico-norte' ? 3 : 2);
