// modelo.js · Maqueta 3D de la UPIIH a partir de maqueta.json.
// Suelo X/Z en metros, altura Y; +X al este y −Z al norte, como en los demás planteles.
// Cada malla lleva userData.certeza (A, B, C o D) para que el visor pueda colorearla; los nodos «Edificio_<id>» conservan los IDs.
import * as THREE from 'three';

// Color, clase de acabado de la vista (acabado-planteles.js) y propiedades del material.
const MAT = {
  suelo: ['#a89f7c', 'pasto'], tierra: ['#b59f80', 'concreto'], terraceria: ['#c2ad8d', 'concreto'], pasto: ['#8fa06a', 'pasto'],
  pavimento: ['#a9aba6', 'asfalto'], azul: ['#8fb0b4', 'asfalto'], andador: ['#cfcdc4', 'concreto'], franja: ['#a06a62', 'concreto'], concreto: ['#c8c5ba', 'concreto'],
  tezontle: ['#99665b', 'piedra'], guarnicion: ['#dcdad2', 'concreto'], amarillo: ['#e2b23c', 'pintura'], raya: ['#f1f0ea', 'pintura'],
  blanco: ['#eeece6', 'concreto'], panel: ['#e4e2db', 'concreto'], junta: ['#b9b6ad', 'pintura'], juntaPiso: ['#8f918d', 'pintura'], interior: ['#d6d1c4', 'concreto'], piso: ['#bdb9ae', 'concreto'],
  vidrio: ['#33424d', 'vidrio', {roughness: 0.3}], hueco: ['#2b2f33', 'pintura'], puerta: ['#b5723c', 'pintura'], cancel: ['#43494e', 'metal'],
  // Tonos aproximados de las zonas despejadas de las cubiertas en F4.
  azoteaAulas: ['#9a7e6e', 'terracota'], azoteaClara: ['#9d897b', 'terracota'],
  azoteaLab: ['#946248', 'terracota'], azoteaCafe: ['#887465', 'terracota'],
  guinda: ['#8b3a45', 'terracota'], gris: ['#9b9c98', 'concreto'], claro: ['#d9d6cd', 'concreto'], lamina: ['#e6e8e8', 'pintura', {roughness: 0.55, metalness: 0.1}],
  laminaInt: ['#a9aaa7', 'pintura', {roughness: 0.6}], membrana: ['#f7f6f1', 'pintura', {roughness: 0.7}], block: ['#a8a59c', 'concreto'], azulPorton: ['#2359b8', 'pintura'], persiana: ['#6d7072', 'metal'],
  acero: ['#8a9095', 'metal'], celda: ['#22364f', 'pintura', {roughness: 0.25, metalness: 0.4}], lampara: ['#f3f2ea', 'pintura'], malla: ['#3d8b55', 'pintura'], reja: ['#f2f1ec', 'pintura'],
  cancha: ['#9fb4ae', 'pintura'], linea: ['#f6f4ec', 'pintura'], tronco: ['#76583b', 'follaje'], hoja: ['#5f8350', 'copa'], hojaOscura: ['#476a43', 'copa'], seca: ['#8a8a5a', 'copa'], maguey: ['#7f9c8c', 'copa'],
  verdeSenal: ['#0c8a4b', 'pintura'], aviso: ['#f0a020', 'pintura'], tinaco: ['#2a2b2d', 'pintura'], llanta: ['#1b1c1e', 'pintura'], bus: ['#e8b13a', 'pintura'], letra: ['#fbfbf8', 'pintura'],
};
export const COLOR_CERTEZA = {A: '#1f7a63', B: '#3f7fbf', C: '#e39a22', D: '#b4b1a8'};

/** Tono del suelo neutro que rodea la maqueta en la vista: monte seco, no representa el terreno real. */
export const COLOR_ENTORNO = '#f4ecc6';

const cacheMat = new Map();
function material(nombre) {
  if (!cacheMat.has(nombre)) {
    const [color, clase, extra = {}] = MAT[nombre];
    const m = new THREE.MeshStandardMaterial({color, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, ...extra});
    m.name = nombre; m.userData.clase = clase;
    cacheMat.set(nombre, m);
  }
  return cacheMat.get(nombre);
}
/** Materiales en uso con su clase de acabado, para vestirlos en el visor. */
export const materiales = () => [...cacheMat.values()];

function azarDe(s) { s >>>= 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function dentro([x, z], a) { let si = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, zi] = a[i], [xj, zj] = a[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) si = !si; } return si; }

/** Acumula triángulos por material y los entrega como una malla por material: pocos nodos y archivos ligeros. */
class Lote {
  constructor(nombre, certeza, datos = {}) { this.nombre = nombre; this.certeza = certeza; this.datos = datos; this.m = new Map(); }
  tri(mat, a, b, c) {
    if (!this.m.has(mat)) this.m.set(mat, {p: [], n: []});
    const g = this.m.get(mat), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    g.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) g.n.push(n[0] / l, n[1] / l, n[2] / l);
  }
  quad(mat, a, b, c, d) { this.tri(mat, a, b, c); this.tri(mat, a, c, d); }
  /** Caja centrada en (x, z), con giro alrededor de Y. `tapa` cambia el material de la cara superior. */
  caja(mat, x, z, ancho, fondo, y0, alto, giro = 0, tapa = mat) {
    const c = Math.cos(giro), s = Math.sin(giro), w = ancho / 2, d = fondo / 2, y1 = y0 + alto;
    const P = (u, v, y) => [x + u * c - v * s, y, z + u * s + v * c];
    this.quad(tapa, P(-w, d, y1), P(w, d, y1), P(w, -d, y1), P(-w, -d, y1));
    this.quad(mat, P(-w, d, y0), P(w, d, y0), P(w, d, y1), P(-w, d, y1));
    this.quad(mat, P(w, -d, y0), P(-w, -d, y0), P(-w, -d, y1), P(w, -d, y1));
    this.quad(mat, P(w, d, y0), P(w, -d, y0), P(w, -d, y1), P(w, d, y1));
    this.quad(mat, P(-w, -d, y0), P(-w, d, y0), P(-w, d, y1), P(-w, -d, y1));
    if (y0 > 0.3) this.quad(mat, P(-w, -d, y0), P(w, -d, y0), P(w, d, y0), P(-w, d, y0));
  }
  /** Caja por sus límites x0–x1, z0–z1. */
  bloque(mat, x0, x1, z0, z1, y0, y1, tapa = mat) { this.caja(mat, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y0, y1 - y0, 0, tapa); }
  cilindro(mat, x, z, r, y0, alto, lados = 8, r1 = r) {
    for (let i = 0; i < lados; i++) {
      const a = i / lados * Math.PI * 2, b = (i + 1) / lados * Math.PI * 2, P = (t, q, y) => [x + Math.cos(t) * q, y, z + Math.sin(t) * q];
      this.quad(mat, P(b, r, y0), P(a, r, y0), P(a, r1, y0 + alto), P(b, r1, y0 + alto));
      if (r1 > 0.01) this.tri(mat, [x, y0 + alto, z], P(b, r1, y0 + alto), P(a, r1, y0 + alto));
    }
  }
  /** Losa horizontal de un polígono con huecos. */
  losa(mat, exterior, y, huecos = []) {
    const V = p => p.map(([x, z]) => new THREE.Vector2(x, z)), c = V(exterior), h = huecos.map(V);
    if (THREE.ShapeUtils.isClockWise(c)) c.reverse();
    h.forEach(q => { if (!THREE.ShapeUtils.isClockWise(q)) q.reverse(); });
    const pts = [...c, ...h.flat()], P = i => [pts[i].x, y, pts[i].y];
    for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(c, h)) this.tri(mat, P(a), P(d), P(b));
  }
  /** Muro vertical por el contorno de un anillo. */
  contorno(mat, anillo, y0, y1) { for (let i = 0; i < anillo.length; i++) { const [ax, az] = anillo[i], [bx, bz] = anillo[(i + 1) % anillo.length]; this.quad(mat, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]); } }
  /** Muro con grueso sobre una polilínea. */
  muro(mat, puntos, grueso, y0, alto, tapa = mat) { for (let i = 1; i < puntos.length; i++) { const [ax, az] = puntos[i - 1], [bx, bz] = puntos[i], l = Math.hypot(bx - ax, bz - az); if (l > 0.05) this.caja(mat, (ax + bx) / 2, (az + bz) / 2, l + grueso, grueso, y0, alto, Math.atan2(bz - az, bx - ax), tapa); } }
  cinta(mat, puntos, ancho, y) {
    for (let i = 1; i < puntos.length; i++) { const [ax, az] = puntos[i - 1], [bx, bz] = puntos[i], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l * ancho / 2, nz = (bx - ax) / l * ancho / 2; this.quad(mat, [ax + nx, y, az + nz], [bx + nx, y, bz + nz], [bx - nx, y, bz - nz], [ax - nx, y, az - nz]); }
    for (const [x, z] of puntos.slice(1, -1)) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, b = (k + 1) / 8 * Math.PI * 2, r = ancho / 2; this.tri(mat, [x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r]); }
  }
  grupo() {
    const g = new THREE.Group(); g.name = this.nombre; g.userData = {certeza: this.certeza, ...this.datos};
    for (const [mat, {p, n}] of this.m) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      const malla = new THREE.Mesh(geo, material(mat)); malla.name = `${this.nombre}_${mat}`; malla.castShadow = malla.receiveShadow = true; malla.userData = {certeza: this.certeza};
      g.add(malla);
    }
    return g;
  }
}

const caja2 = a => { const xs = a.map(p => p[0]), zs = a.map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; };

/** Franja de ventanas con montantes sobre un muro recto, a `sep` metros hacia fuera (nx, nz). */
function ventanaCorrida(L, a, b, [nx, nz], y0, y1, modulo = 1.6, sep = 0.05) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.6) return;
  const P = (t, y, s = sep) => [a[0] + (b[0] - a[0]) * t + nx * s, y, a[1] + (b[1] - a[1]) * t + nz * s];
  L.quad('vidrio', P(0, y0), P(1, y0), P(1, y1), P(0, y1));
  const n = Math.max(1, Math.round(l / modulo)), d = 0.03 / l;
  for (let i = 0; i <= n; i++) { const t = Math.min(1 - d, Math.max(d, i / n)); L.quad('cancel', P(t - d, y0, sep + 0.03), P(t + d, y0, sep + 0.03), P(t + d, y1, sep + 0.03), P(t - d, y1, sep + 0.03)); }
}

/** Cubierta plana con pretil blanco y albardilla. */
function cubierta(L, anillo, y, color, alto = 0.75) {
  L.losa(color, anillo, y + 0.02);
  L.muro('blanco', [...anillo, anillo[0]], 0.26, y, alto);
}

/** Bloque de aulas: galería con antepechos y puertas al sur, franjas de ventana entre faldones inclinados al norte, testeros ciegos y cubo central. */
function aulas(L, e) {
  const an = e.poligonos[0].exterior, [x0, x1, zCubo, zS] = caja2(an), zN = an[0][1], hp = e.alto / e.pisos, H = e.alto, largo = x1 - x0;
  const xc0 = an[4][0], xc1 = an[6][0], xr0 = an[1][0], xr1 = an[8][0], zR = an[2][1];
  const zG = zS - 2.1, zV = zN + 0.55, t = 0.35; // muro de salones, plano de ventana norte y grueso de testero
  L.losa('piso', [[x0, zN], [x1, zN], [x1, zS], [x0, zS]], 0.16);
  // Testeros ciegos de panel blanco con juntas.
  for (const [xa, xb, fuera] of [[x0, x0 + t, -1], [x1 - t, x1, 1]]) {
    L.bloque('blanco', xa, xb, zN, zS, 0, H + 0.75);
    const xj = fuera < 0 ? x0 - 0.02 : x1 + 0.02;
    for (let i = 1; i < e.pisos + 1; i++) L.bloque('junta', xj - 0.015, xj + 0.015, zN, zS, i * hp - 0.02, i * hp + 0.02);
    for (let k = 1; k < 4; k++) { const z = zN + (zS - zN) * k / 4; L.bloque('junta', xj - 0.015, xj + 0.015, z - 0.02, z + 0.02, 0.2, H + 0.7); }
  }
  // Paso central abierto: se ve oscuro en las fotos, en todos los niveles.
  const pA = x0 + largo * 0.435, pB = x0 + largo * 0.51;
  const puertas = [0.04, 0.1, 0.2, 0.31, 0.395, 0.54, 0.645, 0.73, 0.845, 0.965];
  for (let i = 0; i < e.pisos; i++) {
    const y = i * hp + (i ? 0 : 0.16), yt = (i + 1) * hp;
    if (i) L.bloque('piso', x0 + t, x1 - t, zV, zS - 0.12, i * hp - 0.22, i * hp);
    // Muro sur de los salones, retrasado tras la galería.
    for (const [a, b] of [[x0 + t, pA], [pB, x1 - t]]) {
      L.quad('interior', [a, y, zG], [b, y, zG], [b, yt - 0.2, zG], [a, yt - 0.2, zG]);
      let ini = a;
      const cortes = puertas.map(p => x0 + largo * p).filter(p => p > a && p < b);
      for (const p of [...cortes, b]) {
        const fin = p === b ? b : p - 0.75;
        if (fin - ini > 1) ventanaCorrida(L, [ini + 0.25, zG], [fin - 0.1, zG], [0, 1], y + 1.55, y + 2.35, 1.5);
        if (p !== b) { L.quad('puerta', [p - 0.5, y, zG + 0.06], [p + 0.5, y, zG + 0.06], [p + 0.5, y + 2.2, zG + 0.06], [p - 0.5, y + 2.2, zG + 0.06]); ini = p + 0.65; }
      }
    }
    L.quad('hueco', [pA, y, zG - 0.6], [pB, y, zG - 0.6], [pB, yt - 0.2, zG - 0.6], [pA, yt - 0.2, zG - 0.6]);
    for (const x of [pA, pB]) L.quad('interior', [x, y, zG - 0.6], [x, y, zG], [x, yt - 0.2, zG], [x, yt - 0.2, zG - 0.6]);
    // Antepecho sur: corrido en niveles altos; en planta baja sólo en la mitad oriente, como en la fig. 3.3.
    if (i) L.bloque('blanco', x0 + t, x1 - t, zS - 0.16, zS, i * hp - 0.42, i * hp + 0.98); else L.bloque('blanco', pB + 1.5, x1 - t, zS - 0.16, zS, 0.1, 1.0);
    if (i) for (let x = x0 + 5.2; x < x1 - 2; x += 5.2) L.quad('junta', [x - 0.02, i * hp - 0.42, zS + 0.015], [x + 0.02, i * hp - 0.42, zS + 0.015], [x + 0.02, i * hp + 0.98, zS + 0.015], [x - 0.02, i * hp + 0.98, zS + 0.015]);
    // Fachada norte: franja de ventana y faldón inclinado que sobresale hacia abajo.
    for (const [a, b] of [[x0 + t, xr0], [xr0, xc0], [xc1, xr1], [xr1, x1 - t]]) {
      const rem = a === xr0 || b === xr1, zv = rem ? zR + 0.55 : zV, zf = rem ? zR : zN, m0 = a === x0 + t ? 2.4 : 0, m1 = b === x1 - t ? 2.4 : 0;
      L.quad('blanco', [b, y - (i ? 0.2 : 0.16), zv], [a, y - (i ? 0.2 : 0.16), zv], [a, yt, zv], [b, yt, zv]);
      ventanaCorrida(L, [b - m1, zv], [a + m0, zv], [0, -1], i * hp + 1.05, i * hp + 2.15, 1.45);
      const yb = i ? i * hp - 0.55 : 0, yc = i * hp + 0.98;
      L.quad('panel', [b, yb, zf], [a, yb, zf], [a, yc, zv - 0.03], [b, yc, zv - 0.03]);
      if (i) L.quad('panel', [a, yb, zf], [b, yb, zf], [b, yb, zv], [a, yb, zv]);
      for (const x of [a, b]) L.tri('panel', [x, yb, zf], [x, yc, zv - 0.03], [x, yb, zv]);
    }
  }
  // Faldón de azotea en ambos frentes y cubo de escaleras.
  L.bloque('blanco', x0, x1, zS - 0.2, zS, H - 0.42, H + 0.75);
  for (const [a, b, z] of [[x0, xr0, zN], [xr0, xc0, zR], [xc1, xr1, zR], [xr1, x1, zN]]) L.bloque('blanco', a, b, z, z + 0.3, H - 0.55, H + 0.75);
  L.losa('blanco', [[x0, zN], [x1, zN], [x1, zS], [x0, zS]], H - 0.02);
  L.losa(e.techo, [[x0 + 0.3, zN + 0.3], [x1 - 0.3, zN + 0.3], [x1 - 0.3, zS - 0.2], [x0 + 0.3, zS - 0.2]], H + 0.06);
  L.bloque('blanco', xc0, xc1, zCubo, zR + 1, 0, H + 2.4, e.techo);
  for (let i = 0; i < e.pisos; i++) ventanaCorrida(L, [xc1 - 1.2, zCubo], [xc0 + 1.2, zCubo], [0, -1], i * hp + 0.7, i * hp + 2.5, 1.2);
  L.bloque('blanco', xc0 + 0.6, xc1 - 0.6, zR + 1, zR + 4, H + 0.05, H + 2.1);
  // Banqueta, escalones del pórtico sur y rampa con barandal (figs. 3.7 y texto).
  L.bloque('concreto', x0 - 0.8, x1 + 0.8, zS, zS + 1.5, 0, 0.16);
  const xm = (pA + pB) / 2;
  L.bloque('concreto', xm - 5, xm + 5, zS + 1.5, zS + 1.9, 0, 0.1);
  for (const dz of [0.25, 1.35]) L.bloque('acero', pB + 2, pB + 7, zS + dz - 0.03, zS + dz + 0.03, 1.0, 1.06);
  for (let k = 0; k < 4; k++) for (const dz of [0.25, 1.35]) L.bloque('acero', pB + 2 + k * 1.66, pB + 2.06 + k * 1.66, zS + dz - 0.03, zS + dz + 0.03, 0.16, 1.0);
  // Paneles solares observados sobre el Edificio 2.
  for (const [a, b] of e.paneles ?? []) for (let f = 0; f < 3; f++) {
    const z = zN + 2.3 + f * 2.5;
    for (let x = a + 1; x + 2 < b; x += 2.15) { L.quad('celda', [x, H + 0.35, z + 0.9], [x + 2, H + 0.35, z + 0.9], [x + 2, H + 1.0, z - 0.75], [x, H + 1.0, z - 0.75]); L.bloque('acero', x + 0.95, x + 1.05, z - 0.7, z - 0.6, H + 0.05, H + 0.95); }
  }
  // Registros de azotea.
  for (const p of [0.18, 0.72]) L.bloque('claro', x0 + largo * p, x0 + largo * p + 2.4, zS - 4.4, zS - 3, H + 0.05, H + 0.7);
}

/** Muros de dos niveles con dos franjas de ventana por lado. */
function cuerpoLaboratorio(L, anillo, H, {ciegos = [], y = [[1.5, 2.35], [5.0, 6.3]]} = {}) {
  L.contorno('blanco', anillo, 0, H);
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    if (dentro([(a[0] + b[0]) / 2 + n[0] * 0.2, (a[1] + b[1]) / 2 + n[1] * 0.2], anillo)) n = [-n[0], -n[1]];
    // Juntas horizontales entre franjas de panel.
    for (const h of [H / 2 - 0.1]) L.quad('junta', [a[0] + n[0] * 0.03, h, a[1] + n[1] * 0.03], [b[0] + n[0] * 0.03, h, b[1] + n[1] * 0.03], [b[0] + n[0] * 0.03, h + 0.05, b[1] + n[1] * 0.03], [a[0] + n[0] * 0.03, h + 0.05, a[1] + n[1] * 0.03]);
    if (l < 5 || ciegos.includes(i)) continue;
    const m = Math.min(2.4, l * 0.14) / l, p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (const [y0, y1] of y) ventanaCorrida(L, p(m), p(1 - m), n, y0, y1, 1.35);
  }
}

function pesados(L, e) {
  const an = e.poligonos[0].exterior, H = e.alto, [x0, x1, z0, z1] = caja2(an), [px0, px1, pz0, pz1] = caja2(e.portico);
  cuerpoLaboratorio(L, an, H, {ciegos: [1, 2]});
  cubierta(L, an, H, e.techo);
  // Pórtico de esquina: pilar, dos trabes altas, celosía de trabes y cancel de vidrio retrasado (fig. 3.8).
  L.losa('concreto', e.portico, 0.16);
  L.bloque('blanco', px1 - 1.7, px1, pz0, pz0 + 1.7, 0, H + 0.75);
  L.bloque('blanco', px0, px1, pz0, pz0 + 0.7, H - 1.7, H + 0.75); L.bloque('blanco', px1 - 0.7, px1, pz0, pz1, H - 1.7, H + 0.75);
  for (let x = px0 + 1.4; x < px1 - 1.8; x += 1.5) L.bloque('blanco', x, x + 0.22, pz0 + 0.7, pz1, H - 0.7, H - 0.1);
  L.quad('vidrio', [px0 + 0.06, 0.16, pz1], [px0 + 0.06, 0.16, pz0], [px0 + 0.06, 3.3, pz0], [px0 + 0.06, 3.3, pz1]);
  ventanaCorrida(L, [px0 + 0.4, pz1], [px1 - 0.4, pz1], [0, -1], 0.16, 3.3, 1.5, 0.07);
  for (let x = px0 + 1; x < px1 - 1.4; x += 2) ventanaCorrida(L, [x, pz1], [x + 1, pz1], [0, -1], 4.4, 6.9, 1.2, 0.07);
  for (let z = pz0 + 1; z < pz1 - 1.4; z += 2) ventanaCorrida(L, [px0, z], [px0, z + 1], [1, 0], 4.4, 6.9, 1.2, 0.07);
  // Cubierta: lucernarios en hileras y cuerpos bajos vistos en la foto aérea.
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = x0 + 7 + i * 8.6, z = z0 + 13 + j * 12; if (x + 5 > px0 && z < pz1 + 3) continue; L.bloque('claro', x, x + 5.6, z, z + 2.2, H, H + 0.7); L.quad('vidrio', [x + 0.2, H + 0.72, z + 2], [x + 5.4, H + 0.72, z + 2], [x + 5.4, H + 0.72, z + 0.2], [x + 0.2, H + 0.72, z + 0.2]); }
  L.bloque('claro', x0 + 4, x0 + 13, z0 + 3, z0 + 8, H, H + 1.6); L.bloque('claro', x0 + 17, x0 + 23, z0 + 3.5, z0 + 7.5, H, H + 1.2);
}

function ligeros(L, e) {
  const an = e.poligonos[0].exterior, H = e.alto, [x0, x1, z0, z1] = caja2(an);
  cuerpoLaboratorio(L, an, H, {y: [[1.3, 2.5], [4.9, 6.2]]});
  cubierta(L, an, H, e.techo);
  // Cuerpo central claro sobre la cubierta (foto aérea).
  const cx = (x0 + x1) / 2 + 2, cz = (z0 + z1) / 2;
  L.bloque('blanco', cx - 7, cx + 7, cz - 8, cz + 8, H, H + 1.5, 'gris');
  L.quad('vidrio', [cx - 6, H + 1.53, cz + 3], [cx + 6, H + 1.53, cz + 3], [cx + 6, H + 1.53, cz - 3], [cx - 6, H + 1.53, cz - 3]);
  for (const [dx, dz] of [[-11, -9], [-10, 10], [10, -12]]) L.bloque('claro', cx + dx - 1.2, cx + dx + 1.2, cz + dz - 1, cz + dz + 1, H, H + 0.9);
  // Pérgola oriente: columnas redondas, trabe longitudinal y trabes transversales cada 1.6 m (fig. 3.10).
  const [px0, px1, pz0, pz1] = caja2(e.pergola), xc = px1 - 1.1, n = 6;
  L.losa('andador', e.pergola, 0.12);
  for (let i = 0; i < n; i++) L.cilindro('blanco', xc, pz0 + 1 + (pz1 - pz0 - 2) * i / (n - 1), 0.42, 0, H - 0.5, 14);
  L.bloque('blanco', xc - 0.3, xc + 0.3, pz0, pz1, H - 0.5, H + 0.15);
  for (let z = pz0 + 0.5; z < pz1; z += 1.6) L.bloque('blanco', px0, px1 + 0.3, z - 0.13, z + 0.13, H + 0.15, H + 0.65);
  // Acceso acristalado bajo la pérgola.
  const zm = (pz0 + pz1) / 2; ventanaCorrida(L, [px0, zm + 4], [px0, zm - 4], [1, 0], 0.12, 3.2, 1.3, 0.09);
}

function cafeteria(L, e) {
  const an = e.poligonos[0].exterior, H = e.alto, [x0, x1, z0, z1] = caja2(an);
  L.contorno('blanco', an, 0, H); cubierta(L, an, H, e.techo, 0.6);
  // Fachada oriente: diez paños altos, planta baja con acceso y losa volada que forma antepecho (fig. 3.9).
  ventanaCorrida(L, [x1, z1 - 5.4], [x1, z0 + 0.8], [1, 0], 4.3, 5.9, 0.95); ventanaCorrida(L, [x1, z1 - 0.7], [x1, z1 - 4.4], [1, 0], 4.0, 6.1, 1.8);
  ventanaCorrida(L, [x1, z1 - 1], [x1, z1 - 6], [1, 0], 1.2, 2.5, 0.95); ventanaCorrida(L, [x1, z0 + 6.5], [x1, z0 + 1], [1, 0], 1.2, 2.5, 0.95);
  L.quad('hueco', [x1 + 0.06, 0.1, z0 + 9], [x1 + 0.06, 0.1, z0 + 7], [x1 + 0.06, 2.5, z0 + 7], [x1 + 0.06, 2.5, z0 + 9]);
  L.bloque('blanco', x1, x1 + 1.8, z0 - 0.4, z1 - 4.2, 3.0, 4.0);
  for (const z of [z0 + 0.2, z0 + 6.7, z1 - 4.8]) L.bloque('blanco', x1 + 1.3, x1 + 1.7, z - 0.2, z + 0.2, 0, 3);
  ventanaCorrida(L, [x0 + 0.8, z0], [x1 - 0.8, z0], [0, -1], 4.3, 5.7, 1.2); ventanaCorrida(L, [x0 + 1, z0], [x1 - 1, z0], [0, -1], 1.2, 2.4, 1.2);
  ventanaCorrida(L, [x0, z0 + 1], [x0, an[5][1] - 1], [-1, 0], 4.3, 5.7, 1.2);
  L.cilindro('tinaco', x0 + 3, z0 + 3, 0.65, H + 0.3, 1.4, 12); L.bloque('claro', x0 + 2, x0 + 4, z0 + 2, z0 + 4, H, H + 0.3);
}

function arcotecho(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), arranque = 3.1, flecha = e.alto - arranque, n = 14, cx = (x0 + x1) / 2, w = (x1 - x0) / 2;
  const P = (i, dy = 0) => { const a = Math.PI * i / n; return [cx - Math.cos(a) * w, arranque + Math.pow(Math.sin(a), 0.8) * flecha + dy]; };
  for (let i = 0; i < n; i++) {
    const [xa, ya] = P(i), [xb, yb] = P(i + 1);
    L.quad('lamina', [xa, ya + 0.08, z1], [xb, yb + 0.08, z1], [xb, yb + 0.08, z0], [xa, ya + 0.08, z0]);
    L.quad('laminaInt', [xa, ya, z0], [xb, yb, z0], [xb, yb, z1], [xa, ya, z1]);
    for (const z of [z0, z1]) L.quad('blanco', [xa, ya - 0.1, z], [xb, yb - 0.1, z], [xb, yb + 0.14, z], [xa, ya + 0.14, z]);
  }
  for (const x of [x0, x1]) {
    L.bloque('blanco', x - 0.18, x + 0.18, z0, z1, arranque - 0.45, arranque);
    for (let k = 0; k < 6; k++) { const z = z0 + 0.25 + (z1 - z0 - 0.5) * k / 5; L.bloque('blanco', x - 0.22, x + 0.22, z - 0.22, z + 0.22, 0, arranque - 0.45); }
  }
}

function velaria(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), nx = 16, nz = 10, borde = 2.7, W = x1 - x0, D = z1 - z0;
  const picos = [[x0 + W * 0.28, z0 + D * 0.5], [x0 + W * 0.72, z0 + D * 0.5]];
  const h = (x, z) => { const d = Math.min(...picos.map(p => Math.hypot((x - p[0]) / (W * 0.28), (z - p[1]) / (D * 0.55)))); return borde + (e.alto - borde) * Math.exp(-2.1 * d); };
  const P = (i, j) => { const u = i / nx, v = j / nz, x = x0 + W * u, z = z0 + D * v; // los bordes se curvan hacia dentro entre mástiles
    const cx = Math.sin(Math.PI * ((u * 2) % 1)) * 0.9 * (v < 0.5 ? 1 - 2 * v : -(2 * v - 1)), cz = Math.sin(Math.PI * v) * 1.0 * (u < 0.5 ? 1 - 2 * u : -(2 * u - 1)); return [x + cz, h(x, z), z + cx]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) L.quad('membrana', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j));
  for (const p of picos) L.cilindro('blanco', p[0], p[1], 0.12, 0, e.alto - 0.1, 8);
  for (const x of [x0, x0 + W / 2, x1]) for (const z of [z0, z1]) L.cilindro('blanco', x, z, 0.08, 0, borde, 6);
  for (const [dx, dz] of [[0.2, 0.25], [0.5, 0.25], [0.8, 0.25], [0.2, 0.75], [0.5, 0.75], [0.8, 0.75]]) { const x = x0 + W * dx, z = z0 + D * dz; L.bloque('blanco', x - 0.9, x + 0.9, z - 0.4, z + 0.4, 0.68, 0.76); for (const s of [-0.75, 0.75]) L.bloque('blanco', x - 0.9, x + 0.9, z + s - 0.15, z + s + 0.15, 0.4, 0.46); L.bloque('acero', x - 0.05, x + 0.05, z - 0.05, z + 0.05, 0, 0.68); }
}

function casetas(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), enX = x1 - x0 > z1 - z0, largo = enX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(largo / 6)), m = largo / n, H = e.alto;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = enX ? [x0 + i * m + 0.12, x0 + (i + 1) * m - 0.12, z0, z1] : [x0, x1, z0 + i * m + 0.12, z0 + (i + 1) * m - 0.12];
    L.bloque('panel', a, b, c, d, 0.2, H); L.bloque('acero', a - 0.06, b + 0.06, c - 0.06, d + 0.06, H, H + 0.12, 'claro'); L.bloque('acero', a, b, c, d, 0, 0.2);
    if (enX) { L.quad('puerta', [a + 0.7, 0.2, d + 0.03], [a + 1.6, 0.2, d + 0.03], [a + 1.6, 2.25, d + 0.03], [a + 0.7, 2.25, d + 0.03]); ventanaCorrida(L, [a + 2.4, d], [b - 0.7, d], [0, 1], 1.1, 2.1, 1); ventanaCorrida(L, [b - 1, c], [a + 1, c], [0, -1], 1.2, 2.1, 1); }
    else { L.quad('puerta', [a - 0.03, 0.2, c + 0.7], [a - 0.03, 0.2, c + 1.6], [a - 0.03, 2.25, c + 1.6], [a - 0.03, 2.25, c + 0.7]); ventanaCorrida(L, [a, c + 2.4], [a, d - 0.7], [-1, 0], 1.1, 2.1, 1); ventanaCorrida(L, [b, d - 1], [b, c + 1], [1, 0], 1.2, 2.1, 1); }
  }
}

function taller(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), alero = 4.6, f = e.alto - alero, n = 12, cz = (z0 + z1) / 2, w = (z1 - z0) / 2;
  L.contorno('block', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, alero);
  // Hiladas del block y bóveda de lámina (fig. 3.11).
  for (let y = 0.8; y < alero; y += 0.8) L.contorno('junta', [[x0 - 0.02, z0 - 0.02], [x1 + 0.02, z0 - 0.02], [x1 + 0.02, z1 + 0.02], [x0 - 0.02, z1 + 0.02]], y, y + 0.03);
  const P = i => { const a = Math.PI * i / n; return [cz - Math.cos(a) * (w + 0.25), alero + Math.sin(a) * f]; };
  for (let i = 0; i < n; i++) { const [za, ya] = P(i), [zb, yb] = P(i + 1); L.quad('lamina', [x0 - 0.3, ya, za], [x1 + 0.3, ya, za], [x1 + 0.3, yb, zb], [x0 - 0.3, yb, zb]); for (const x of [x0, x1]) L.quad('laminaInt', [x, alero, za], [x, alero, zb], [x, yb, zb], [x, ya, za]); }
  // Portón azul, persiana y ventanas altas del testero.
  L.quad('azulPorton', [x0 + 6.5, 0, z0 - 0.06], [x0 + 9.2, 0, z0 - 0.06], [x0 + 9.2, 3.3, z0 - 0.06], [x0 + 6.5, 3.3, z0 - 0.06]);
  L.quad('persiana', [x0 + 2, 0, z0 - 0.06], [x0 + 5, 0, z0 - 0.06], [x0 + 5, 3.3, z0 - 0.06], [x0 + 2, 3.3, z0 - 0.06]);
  for (let k = 0; k < 3; k++) { const z = z0 + 1.6 + k * (z1 - z0 - 2) / 3; ventanaCorrida(L, [x0, z], [x0, z + 2.6], [-1, 0], 3.5, 4.2, 1.3); }
  L.muro('amarillo', [[x0 - 1, z0 - 1], [x1, z0 - 1]], 0.15, 0, 0.15);
}

function vigilancia(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), H = e.alto;
  L.contorno('blanco', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, H); L.bloque('blanco', x0 - 0.8, x1 + 0.8, z0 - 0.6, z1 + 2.4, H, H + 0.35);
  ventanaCorrida(L, [x0 + 0.4, z1], [x1 - 0.4, z1], [0, 1], 1, 2.2, 1.2); ventanaCorrida(L, [x1, z1 - 0.4], [x1, z0 + 0.4], [1, 0], 1, 2.2, 1.2);
  for (const x of [x0 - 0.5, x1 + 0.5]) L.cilindro('blanco', x, z1 + 2, 0.12, 0, H, 8);
}

// Sólo se ven láminas en planta. Dejar abiertos los lados evita atribuirles puertas o usos.
function cubiertaLigera(L, e) {
  const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior), h = e.alto;
  const nx = Math.ceil((x1 - x0) / 7), nz = Math.ceil((z1 - z0) / 7);
  for (let j = 0; j <= nz; j++) {
    const z = z0 + .35 + (z1 - z0 - .7) * j / nz;
    L.bloque('acero', x0, x1, z - .09, z + .09, h - .33, h - .12);
    for (let i = 0; i <= nx; i++) {
      const x = x0 + .35 + (x1 - x0 - .7) * i / nx;
      L.bloque('acero', x - .09, x + .09, z - .09, z + .09, 0, h - .33);
    }
  }
  L.bloque('laminaInt', x0, x1, z0, z1, h - .12, h, e.techo);
  for (let z = z0 + .8; z < z1; z += 1.25) L.bloque('laminaInt', x0, x1, z - .035, z + .035, h, h + .04);
}

const CONSTRUIR = {aulas, pesados, ligeros, cafeteria, arcotecho, velaria, casetas, taller, vigilancia, cubierta: cubiertaLigera};

/** Contorno ámbar punteado: marca en el propio mapa lo que está aproximado (certeza C). */
function contornoAproximado(L, anillo, margen = 0.9) {
  const [x0, x1, z0, z1] = caja2(anillo), a = [[x0 - margen, z0 - margen], [x1 + margen, z0 - margen], [x1 + margen, z1 + margen], [x0 - margen, z1 + margen]];
  for (let i = 0; i < 4; i++) { const p = a[i], q = a[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(l / 1.8)); for (let k = 0; k < n; k += 1) { const t0 = k / n, t1 = (k + 0.6) / n; L.cinta('aviso', [[p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0], [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1]], 0.5, 0.2); } }
}

/** Retícula de franjas rojas del pavimento, recortada al polígono. */
function reticula(L, a, y, paso = 3.6, mat = 'franja', ancho = 0.16) {
  const [x0, x1, z0, z1] = caja2(a);
  const tramos = (fijo, enX) => { // intersecciones de la recta con el anillo
    const c = [];
    for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], [p0, p1, q0, q1] = enX ? [p[0], p[1], q[0], q[1]] : [p[1], p[0], q[1], q[0]]; if ((p0 > fijo) !== (q0 > fijo)) c.push(p1 + (q1 - p1) * (fijo - p0) / (q0 - p0)); }
    return c.sort((m, n) => m - n);
  };
  for (let x = Math.ceil(x0 / paso) * paso; x < x1; x += paso) { const c = tramos(x, true); for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > 0.5) L.cinta(mat, [[x, c[i]], [x, c[i + 1]]], ancho, y); }
  for (let z = Math.ceil(z0 / paso) * paso; z < z1; z += paso) { const c = tramos(z, false); for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > 0.5) L.cinta(mat, [[c[i], z], [c[i + 1], z]], ancho, y); }
}

const CAPA = {estacionamiento: 0.05, azul: 0.065, pasto: 0.035, terraceria: 0.045, concreto: 0.09, andador: 0.1, tezontle: 0.13, jardinera: 0.45, cancha: 0.1};
const COLOR_SUP = {estacionamiento: 'pavimento', azul: 'azul', pasto: 'pasto', terraceria: 'terraceria', concreto: 'concreto', andador: 'andador', tezontle: 'tezontle', jardinera: 'tezontle', cancha: 'cancha'};

function superficie(s, m) {
  const L = new Lote(`Superficie_${s.id}`, s.certeza, {nombre: s.nombre, fuentes: s.fuentes}), y = CAPA[s.tipo];
  L.losa(COLOR_SUP[s.tipo], s.poligono, y);
  if (s.tipo === 'estacionamiento') reticula(L, s.poligono, y + 0.006, 6, 'juntaPiso', 0.07); // juntas de las losas de concreto
  if (y >= 0.09) L.contorno(s.tipo === 'jardinera' ? 'blanco' : 'guarnicion', s.poligono, 0, y);
  if (s.tipo === 'andador') {
    if (s.id === 'plaza-circular') { // franjas radiales y anillos, como en la fig. 3.6
      const c = s.poligono.reduce((t, p) => [t[0] + p[0] / s.poligono.length, t[1] + p[1] / s.poligono.length], [0, 0]), R = Math.hypot(s.poligono[0][0] - c[0], s.poligono[0][1] - c[1]), r = R * 40 / 59;
      for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; L.cinta('franja', [[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]], 0.2, y + 0.012); }
      const anillo = q => Array.from({length: 49}, (_, k) => [c[0] + Math.cos(k / 48 * Math.PI * 2) * q, c[1] + Math.sin(k / 48 * Math.PI * 2) * q]);
      L.cinta('franja', anillo((R + r) / 2), 0.2, y + 0.012); L.muro('blanco', anillo(R - 0.15), 0.22, 0, 0.42); L.muro('blanco', anillo(r + 0.05), 0.2, 0, 0.28);
    } else reticula(L, s.poligono, y + 0.012);
  }
  if (s.tipo === 'tezontle' && s.id !== 'tezontle-plaza') L.muro('guarnicion', [...s.poligono, s.poligono[0]], 0.15, 0, 0.2);
  if (s.tipo === 'cancha') {
    const [cx, cz] = s.centro, [w, l] = s.medidas, yl = y + 0.012, W = w / 2 - 0.4, D = l / 2 - 0.4, seg = (...p) => L.cinta('linea', p.map(([u, v]) => [cx + u, cz + v]), 0.08, yl);
    seg([-W, -D], [W, -D], [W, D], [-W, D], [-W, -D]); seg([-W, 0], [W, 0]);
    const arco = (u, v, r, a0, a1, n = 24) => seg(...Array.from({length: n + 1}, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [u + Math.cos(a) * r, v + Math.sin(a) * r]; }));
    arco(0, 0, 1.8, 0, Math.PI * 2);
    for (const q of [-1, 1]) {
      seg([-2.45, q * D], [-2.45, q * (D - 5.8)], [2.45, q * (D - 5.8)], [2.45, q * D]); arco(0, q * (D - 5.8), 1.8, q > 0 ? Math.PI : 0, q > 0 ? Math.PI * 2 : Math.PI, 12); arco(0, q * (D - 1.6), 6.4, q > 0 ? Math.PI * 1.03 : 0.03 * Math.PI, q > 0 ? Math.PI * 1.97 : Math.PI * 0.97, 20);
      L.bloque('acero', cx - 0.09, cx + 0.09, cz + q * (D + 0.9) - 0.09, cz + q * (D + 0.9) + 0.09, 0, 3.5); L.bloque('acero', cx - 0.06, cx + 0.06, cz + Math.min(q * (D + 0.9), q * (D - 0.2)), cz + Math.max(q * (D + 0.9), q * (D - 0.2)), 3.3, 3.42);
      L.bloque('letra', cx - 0.9, cx + 0.9, cz + q * (D - 0.2) - 0.03, cz + q * (D - 0.2) + 0.03, 2.9, 3.95); L.bloque('aviso', cx - 0.23, cx + 0.23, cz + q * (D - 0.5) - 0.23, cz + q * (D - 0.5) + 0.23, 3.03, 3.07);
    }
  }
  return L.grupo();
}

function lineal(l) {
  const L = new Lote(`Lineal_${l.id}`, l.certeza, {nombre: l.nombre, fuentes: l.fuentes}), p = l.puntos;
  if (l.tipo === 'vereda') { L.cinta('tierra', p, l.ancho, 0.03); return L.grupo(); }
  if (l.tipo === 'banca') { L.muro('blanco', p, l.grueso, 0.32, 0.16); for (let k = 0; k <= 8; k++) L.caja('blanco', p[0][0], p[0][1] + (p[1][1] - p[0][1]) * k / 8, 0.4, 0.35, 0, 0.32); return L.grupo(); }
  if (l.tipo === 'muro') { // muro de contención con topes amarillos en las puntas (fig. 3.2)
    L.muro('blanco', p, l.grueso, 0, l.alto);
    if (l.id !== 'muro-sur') for (const [x, z] of p) L.muro('amarillo', [[x - 0.2, z - 2.6], [x - 0.2, z + 2.6]], 0.2, 0, 0.17);
    return L.grupo();
  }
  if (l.tipo === 'barda') { L.muro('blanco', p, l.grueso, 0, l.alto); return L.grupo(); }
  for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i], d = Math.hypot(bx - ax, bz - az), g = Math.atan2(bz - az, bx - ax), P = t => [ax + (bx - ax) * t, az + (bz - az) * t];
    if (l.tipo === 'malla') {
      const n = Math.max(1, Math.round(d / 3)); L.quad('malla', [ax, 0.08, az], [bx, 0.08, bz], [bx, l.alto - 0.1, bz], [ax, l.alto - 0.1, az]);
      for (let k = 0; k <= n; k++) L.cilindro('acero', ...P(k / n), 0.05, 0, l.alto, 5);
    } else { // reja o portón de barrotes blancos; la reja va sobre rodapié de concreto
      const base = l.tipo === 'reja' ? 0.7 : 0.12, n = Math.round(d / 0.32);
      if (l.tipo === 'reja') L.muro('concreto', [[ax, az], [bx, bz]], 0.25, 0, base);
      for (const h of [base + 0.15, l.alto - 0.3]) L.muro('reja', [[ax, az], [bx, bz]], 0.05, h, 0.07);
      for (let k = 0; k <= n; k++) { const [x, z] = P(k / n); L.quad('reja', [x - Math.cos(g) * 0.06, base, z - Math.sin(g) * 0.06], [x + Math.cos(g) * 0.06, base, z + Math.sin(g) * 0.06], [x + Math.cos(g) * 0.06, l.alto, z + Math.sin(g) * 0.06], [x - Math.cos(g) * 0.06, l.alto, z - Math.sin(g) * 0.06]); }
      for (let k = 0; k <= Math.round(d / 4); k++) { const [x, z] = P(k / Math.max(1, Math.round(d / 4))); L.caja('reja', x, z, 0.18, 0.18, 0, l.alto + 0.1, g); }
    }
  }
  return L.grupo();
}

/** Copa facetada de pocas caras. */
const ICO = (() => { const g = new THREE.IcosahedronGeometry(1, 0).getAttribute('position'); return Array.from({length: g.count}, (_, i) => [g.getX(i), g.getY(i), g.getZ(i)]); })();
function copa(L, mat, x, y, z, rx, ry, azar) {
  const giro = azar() * 6.28, c = Math.cos(giro), s = Math.sin(giro), b = new Map(), V = v => { const k = v.map(n => n.toFixed(2)).join(); if (!b.has(k)) b.set(k, 0.8 + azar() * 0.4); const q = b.get(k); return [x + (v[0] * c - v[2] * s) * rx * q, y + v[1] * ry * q, z + (v[0] * s + v[2] * c) * rx * q]; };
  for (let i = 0; i < ICO.length; i += 3) L.tri(mat, V(ICO[i]), V(ICO[i + 1]), V(ICO[i + 2]));
}
function maguey(L, x, z, r, azar, mat = 'maguey') {
  const n = 9; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + azar() * 0.3, c = Math.cos(a), s = Math.sin(a), h = r * (0.6 + azar() * 0.6); L.tri(mat, [x - s * r * 0.18, 0.1, z + c * r * 0.18], [x + s * r * 0.18, 0.1, z - c * r * 0.18], [x + c * r, 0.1 + h, z + s * r]); }
}

/** Mata baja: abanico de hojas triangulares que se abren desde el pie. */
function mata(L, mat, x, z, r, azar) {
  const n = 9; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + azar() * 0.5, c = Math.cos(a), s = Math.sin(a), h = r * (0.7 + azar() * 0.8), d = r * (0.35 + azar() * 0.75), w = r * 0.3; L.tri(mat, [x + c * r * 0.1 - s * w * 0.5, 0, z + s * r * 0.1 + c * w * 0.5], [x + c * d + s * w, h, z + s * d - c * w], [x + c * d - s * w, h * 0.8, z + s * d + c * w]); }
}

function vegetacion(m) {
  const T = new Lote('Vegetacion_por_foto', 'C', {nota: 'Tipo de planta visto en las fotos; posición estimada.'}), M = new Lote('Matorral_ilustrativo', 'D', {nota: 'Reparto por regla: no es un inventario.'}), azar = azarDe(4711);
  for (const [x, z] of m.plantas.cipres) { T.cilindro('tronco', x, z, 0.1, 0, 0.8, 5); const h = 3.4 + azar() * 1.8; T.cilindro('hojaOscura', x, z, 0.5, 0.5, h * 0.55, 7, 0.55); T.cilindro('hojaOscura', x, z, 0.55, 0.5 + h * 0.55, h * 0.45, 7, 0.02); }
  for (const [x, z] of m.plantas.jovenes) {
    T.cilindro('tronco', x, z, .07, 0, 1.5, 6);
    copa(T, azar() < .5 ? 'hoja' : 'hojaOscura', x, 1.9, z, .86, 1.1, azar);
  }
  for (const [x, z] of m.plantas.arbolito) { const h = 1.5 + azar() * 0.9; T.cilindro('tronco', x, z, 0.06, 0, h, 5); copa(T, 'hoja', x, h + 0.35, z, 0.6 + azar() * 0.3, 0.6 + azar() * 0.3, azar); copa(T, 'hojaOscura', x + 0.25, h + 0.8, z - 0.15, 0.45, 0.5, azar); T.cilindro('franja', x, z, 0.5, 0.1, 0.12, 6); }
  for (const [x, z] of m.plantas.yuca) { const h = 1.5 + azar() * 1.1; T.cilindro('tronco', x, z, 0.2, 0, h, 7, 0.15); copa(T, 'hojaOscura', x, h + 0.35, z, 0.6, 0.65, azar); }
  for (const [x, z] of m.plantas.agave) maguey(T, x, z, 0.9, azar);
  for (const [x, z, r, especie] of m.matorral) {
    if (especie === 'maguey') maguey(M, x, z, r * 1.1, azar);
    else if (especie === 'nopal') { for (let k = 0; k < 3; k++) { const a = azar() * 6.28, c = Math.cos(a) * r * 0.6, s = Math.sin(a) * r * 0.6, y = k * r * 0.55; M.quad('hoja', [x - c, y, z - s], [x + c, y, z + s], [x + c * 0.7, y + r * 1.1, z + s * 0.7], [x - c * 0.7, y + r * 1.1, z - s * 0.7]); } }
    else mata(M, azar() < 0.45 ? 'seca' : azar() < 0.5 ? 'hoja' : 'hojaOscura', x, z, r, azar);
  }
  return [T.grupo(), M.grupo()];
}

function mobiliario(m) {
  const grupos = [];
  for (const [cert, lista] of [['B', m.luminarias.filter(l => l.certeza === 'B')], ['C', m.luminarias.filter(l => l.certeza === 'C')]]) {
    const L = new Lote(`Luminarias_solares_${cert}`, cert, {nota: cert === 'B' ? 'Posición leída en la foto aérea.' : 'Tipo visto en las fotos; separación estimada.'});
    for (const {p: [x, z]} of lista) { // poste, brazo con lámpara, gabinete y panel inclinado (figs. 3.3 a 3.8)
      L.cilindro('acero', x, z, 0.09, 0, 6.4, 6, 0.06); L.bloque('acero', x - 1.5, x, z - 0.04, z + 0.04, 5.8, 5.88); L.bloque('lampara', x - 2.0, x - 1.4, z - 0.14, z + 0.14, 5.78, 5.9);
      L.bloque('lampara', x - 0.2, x + 0.2, z - 0.16, z + 0.16, 5.95, 6.35); L.quad('celda', [x - 0.7, 6.5, z + 0.5], [x + 0.7, 6.5, z + 0.5], [x + 0.7, 6.95, z - 0.45], [x - 0.7, 6.95, z - 0.45]);
    }
    grupos.push(L.grupo());
  }
  // Isletas con guarnición amarilla y jardineras.
  for (const i of m.isletas) { const L = new Lote(`Isleta_${i.id}`, i.certeza, {fuentes: i.fuentes}); L.losa('andador', i.poligono, 0.15); L.muro('amarillo', [...i.poligono, i.poligono[0]], 0.18, 0, 0.17); reticula(L, i.poligono, 0.162); const az = azarDe(9);
    for (const [x, z] of i.jardineras) { L.bloque('blanco', x - 2.4, x + 2.4, z - 0.9, z + 0.9, 0.1, 0.55, 'tezontle'); for (const d of [-1.4, 0, 1.4]) copa(L, 'hoja', x + d, 1.1, z, 0.6, 0.6, az); } grupos.push(L.grupo()); }
  // Señales del plan de evacuación: círculo pintado y poste con placa.
  const S = new Lote('Senales_de_evacuacion', 'B', {nota: 'Puntos de reunión, puesto de mando y primeros auxilios del croquis.'});
  for (const {p: [x, z], tipo} of m.senales) {
    S.cilindro('acero', x, z, 0.05, 0, 2.6, 6); S.bloque('verdeSenal', x - 0.45, x + 0.45, z - 0.03, z + 0.03, 1.8, 2.7);
    S.bloque('letra', x - 0.3, x + 0.3, z + 0.031, z + 0.04, 2.2, 2.3); S.bloque('letra', x - 0.05, x + 0.05, z + 0.031, z + 0.04, 1.95, 2.55);
    if (tipo === 'reunion') { const c = Array.from({length: 25}, (_, k) => [x + Math.cos(k / 24 * 6.2832) * 1.8, z + 0 + Math.sin(k / 24 * 6.2832) * 1.8]); S.losa('verdeSenal', c.slice(0, 24), 0.115); S.cinta('letra', c, 0.18, 0.125); for (const [a, b] of [[1, 0], [0, 1]]) S.cinta('letra', [[x - a * 1.1, z - b * 1.1], [x + a * 1.1, z + b * 1.1]], 0.3, 0.125); }
  }
  grupos.push(S.grupo());
  const T = new Lote('Letras_de_la_plaza', m.letrero.certeza, {nota: 'Volumen de las letras vistas en las fotos; el texto no se distingue.'});
  for (const [r, [x, z, w]] of m.letrero.renglones.entries()) { const n = r ? 9 : 5; for (let k = 0; k < n; k++) T.bloque(r && k > 4 ? 'verdeSenal' : 'letra', x + w * (k / n), x + w * ((k + 0.72) / n), z - 0.15, z + 0.15, 0.13, r ? 1.15 : 1.0); }
  grupos.push(T.grupo());
  return grupos;
}

function estacionamiento(m) {
  const R = new Lote('Rayas_de_cajones', 'B', {nota: m.cajones.nota}), A = new Lote('Autos_ilustrativos', 'D'), B = new Lote('Camiones', 'C', {nota: m.camiones.evidencia}), Z = new Lote('Cruce_de_cebra', 'B'), G = new Lote('Guarnicion_amarilla', 'B', {nota: 'Guarnición amarilla del andador frontal (fig. 3.3).'});
  const {modulo, fondo, desplome} = m.cajones;
  for (const f of m.cajones.filas) for (let x = f.x0; x <= f.x1 + 0.01; x += modulo) R.cinta('raya', [[x, f.z], [x + f.s * desplome, f.z + f.s * fondo]], 0.12, 0.062);
  const COL = [['blanco'], ['claro'], ['acero'], ['tinaco'], ['celda'], ['guinda'], ['gris'], ['blanco'], ['azulPorton'], ['persiana']];
  for (const [x, z, giro, k] of m.autos) {
    const c = Math.cos(giro), s = Math.sin(giro);
    A.caja(COL[k][0], x, z, 4.2, 1.75, 0.35, 0.6, giro); A.caja('vidrio', x - c * 0.2, z - s * 0.2, 2.3, 1.55, 0.95, 0.48, giro, COL[k][0]);
    for (const d of [-1.3, 1.3]) A.caja('llanta', x + c * d, z + s * d, 0.64, 1.8, 0.05, 0.6, giro);
  }
  for (const [i, [x, z]] of m.camiones.puntos.entries()) { const g = Math.PI / 2, col = i === 1 ? 'blanco' : 'bus'; B.caja(col, x, z, 9.5, 2.5, 0.55, 2.3, g, 'blanco'); B.caja('vidrio', x, z, 8.6, 2.56, 1.7, 0.85, g); for (const d of [-3, 3]) B.caja('llanta', x, z + d, 0.95, 2.6, 0.06, 0.95, g); }
  const [a, b] = [m.cebra.a, m.cebra.b], n = 12; for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * (k + 0.5) / n; Z.bloque('raya', x - 1.1, x + 1.1, a[1] - 0.28, a[1] + 0.28, 0.06, 0.075); }
  const an = m.superficies.find(s => s.id === 'andador-frontal').poligono, y0 = Math.max(...an.map(p => p[1])), xs = an.map(p => p[0]); G.muro('amarillo', [[Math.min(...xs), y0], [Math.max(...xs), y0]], 0.18, 0, 0.17);
  return [R, A, B, Z, G].map(l => l.grupo());
}

function personas(m) {
  const L = new Lote('Personas_ilustrativas', 'D'), ropa = ['guinda', 'gris', 'celda', 'blanco', 'persiana', 'azulPorton'], pant = ['tinaco', 'celda', 'persiana'];
  for (const [x, z, g, k] of m.personas) { const h = 1.55 + (k % 10) * 0.03; L.caja(pant[k % 3], x, z, 0.32, 0.2, 0.1, h * 0.47, g); L.caja(ropa[k % 6], x, z, 0.44, 0.25, 0.1 + h * 0.47, h * 0.36, g); L.caja('terraceria', x, z, 0.19, 0.2, 0.1 + h * 0.84, h * 0.15, g); }
  return L.grupo();
}

/** Marca repartida en filas sobre el recorte, como en los demás planteles. */
function marca(m, altura) {
  const g = new THREE.Group(); g.name = 'Marca_copyright_modelo'; g.userData = {texto: 'copyright @gabrielhuav', color: m.unidad.acento};
  const lienzo = document.createElement('canvas'); lienzo.width = 1536; lienzo.height = 192;
  const c = lienzo.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 112px sans-serif'; c.lineWidth = 9;
  c.strokeStyle = '#fff8e9'; c.strokeText('copyright @gabrielhuav', 768, 96, 1470); c.fillStyle = m.unidad.acento; c.fillText('copyright @gabrielhuav', 768, 96, 1470);
  const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: 0.84, toneMapped: false, side: THREE.DoubleSide, depthWrite: false});
  const [x0, x1, z0, z1] = caja2(m.ambito), cx = (x0 + x1) / 2, W = x1 - x0, D = z1 - z0, paneles = [];
  for (const f of [0.28, 0.5, 0.72]) paneles.push([cx, z0 + D * f, 170]);
  for (let i = 0; i < 9; i++) { const z = z0 + D * (i + 0.5) / 9; for (let k = 0; k < 4; k++) paneles.push([x0 + W * (k + 0.5) / 4, z, 76]); }
  paneles.forEach(([x, z, w], i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), mat); q.name = `Copyright_integrado_${i}`; q.rotation.x = -Math.PI / 2; q.position.set(x, altura, z); q.renderOrder = 5; g.add(q); });
  return g;
}

/** Construye el plantel completo: es lo que se exporta a GLB y al plano 2D. */
export function construirMundo(m) {
  const mundo = new THREE.Group(); mundo.name = 'Plantel_upiih';
  const suelo = new Lote('Suelo_recorte', 'D', {nota: 'Recorte de trabajo; no es el lindero del predio de 60 ha. Terreno plano: faltan las cotas.'}); suelo.losa('suelo', m.ambito, 0); mundo.add(suelo.grupo());
  const sup = new THREE.Group(); sup.name = 'Superficies'; for (const s of m.superficies) sup.add(superficie(s, m)); mundo.add(sup);
  const eds = new THREE.Group(); eds.name = 'Edificios';
  const aviso = new Lote('Contorno_de_lo_aproximado', 'C', {nota: 'Contorno ámbar: construcción con posición o tamaño estimados.'});
  for (const e of m.edificios) {
    const L = new Lote(`Edificio_${e.id}`, e.certeza, {id: e.id, nombre: e.nombre, pisos: e.pisos, fuentes: e.fuentes, evidencia: e.evidencia});
    CONSTRUIR[e.tipo](L, e); eds.add(L.grupo());
    if (e.certeza === 'C') contornoAproximado(aviso, e.poligonos[0].exterior);
  }
  mundo.add(eds, aviso.grupo());
  const lin = new THREE.Group(); lin.name = 'Muros_mallas_y_veredas'; for (const l of m.lineas) lin.add(lineal(l)); mundo.add(lin);
  mundo.add(...estacionamiento(m), ...mobiliario(m), ...vegetacion(m), personas(m), marca(m, Math.max(...m.edificios.map(e => e.alto)) + 5));
  return mundo;
}

/** Rótulos del visor: «≈» delante de lo que no está documentado del todo. */
export function rotulos(m) {
  return m.edificios.filter(e => e.corto).map(e => { const [x0, x1, z0, z1] = caja2(e.poligonos[0].exterior); return {id: e.id, texto: (e.certeza === 'C' ? '≈ ' : '') + e.corto, nombre: e.nombre, certeza: e.certeza, posicion: new THREE.Vector3((x0 + x1) / 2, e.alto + 1.5, (z0 + z1) / 2)}; });
}

/** Rejilla de las 50 zonas: sólo vista, no se exporta. */
export function rejillaZonas(m) {
  const g = new THREE.Group(); g.name = 'Rejilla_de_zonas';
  const pts = []; for (const z of m.zonas) { const [x0, z0, x1, z1] = z.limites, y = 0.6; pts.push(x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: '#741d3c'}))); return g;
}
