// Escena Three.js de la UPIIT a partir de trazo.mjs, vegetacion.json y contexto.json.
// `mundo` es lo que se exporta (GLB y plano); `ilustrativo` y `contexto` sólo se ven en el visor.
// Las utilerías Lote, marco, caja y rotuloPlano vienen de campus-upiip/escena.js.
import * as THREE from 'three';
import {dibujarReja, dibujarPuertas} from 'accesos-ipn';
import {construirDetalleFino} from 'detalle-fino';
import {COTEJO, COPAS} from 'cotejo-xyz';
import {PREDIO, EDIFICIOS, SUPERFICIES, CALLE, CAJONES, DOMO, AGORA, CASETA, PUERTA, LUMINARIAS, VOLUMENES, ANEXO} from 'trazo';
import {banda, centroide, dentro, distancia, ensanchar, enPolilinea, entre, largo, mezcla} from 'geometria';

export const ACENTO = '#741d3c';
const MATERIALES = {
  blanco: ['#f0eee9', {}], blancoSombra: ['#dedbd4', {}], crema: ['#dfe0d3', {}], techoGris: ['#77746f', {}], techoRojizo: ['#a8674f', {}], cristalVerde: ['#2f6a70', {roughness: 0.2, metalness: 0.2}], cristalOscuro: ['#34414a', {roughness: 0.25}], escalon: ['#c3b7a8', {}], escalonOscuro: ['#a3907f', {}],
  azotea: ['#dcd6c8', {}], azoteaJunta: ['#c6bfae', {}], pretil: ['#eeece7', {}], remate: ['#f4f2ee', {}],
  muro: ['#e6e3dd', {}], muroClaro: ['#f0eee9', {}], muroJunta: ['#cfcbc3', {}], columna: ['#f3f1ec', {}], zocalo: ['#d5d1c9', {}],
  vidrio: ['#48626e', {roughness: 0.18, metalness: 0.25}], cancel: ['#4a4f52', {roughness: 0.5, metalness: 0.4}], persiana: ['#b8b0a0', {roughness: 0.7}], puerta: ['#2f3b42', {roughness: 0.4}],
  guinda: ['#741d3c', {roughness: 0.6}], acero: ['#8b9296', {roughness: 0.45, metalness: 0.55}], domo: ['#a9c6cf', {roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.62}],
  lamina: ['#e6e7e3', {roughness: 0.55, metalness: 0.1}], laminaCosta: ['#cdd0cc', {roughness: 0.6}], panel: ['#ece9df', {}], panelJunta: ['#c4bfb1', {}],
  sinConfirmar: ['#b7aa98', {}], concreto: ['#b9ae9f', {}], explanada: ['#bfb3a4', {}], junta: ['#a3988a', {}], asfalto: ['#77777a', {}], guarnicion: ['#dad5c9', {}], raya: ['#f4f2ea', {}], azul: ['#2d63a8', {}],
  grada: ['#cfc6b4', {}], gradaClara: ['#e2dccf', {}], barda: ['#cbc2b1', {}], reja: ['#5b6266', {roughness: 0.5, metalness: 0.4}],
  tronco: ['#75593d', {}], copa: ['#ffffff', {vertexColors: true, roughness: 1}], letra: ['#fbf8f0', {}],
  entorno: ['#c7c3b2', {}], calle: ['#8a8a8b', {}], banqueta: ['#d6d1c5', {}], vecino: ['#d2cdc2', {}], vecinoTecho: ['#dedad0', {}], verde: ['#9fb07c', {}],
  llanta: ['#1d1e20', {}], cristal: ['#26303a', {roughness: 0.25}], auto1: ['#e9e9e6', {roughness: 0.4}], auto2: ['#8f959b', {roughness: 0.4, metalness: 0.3}], auto3: ['#7a1f24', {roughness: 0.4}], auto4: ['#1d2a44', {roughness: 0.4}],
  piel: ['#a9775a', {}], ropa1: ['#3d4a5c', {}], ropa2: ['#741d3c', {}], ropa3: ['#c9c5bb', {}], ropa4: ['#2f4f46', {}], madera: ['#8a6a4a', {}], luz: ['#f4f2e2', {}],
};
const cache = new Map();
export function material(clave) {
  if (!cache.has(clave)) {
    const [color, extra] = MATERIALES[clave], m = new THREE.MeshStandardMaterial({color, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, ...extra});
    if (m.transparent) m.depthWrite = false;
    m.name = clave; cache.set(clave, m);
  }
  return cache.get(clave);
}
const DELGADAS = new Set(['cancel', 'laminaCosta', 'reja', 'muroJunta', 'panelJunta', 'azoteaJunta', 'junta']);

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

const nuevo = nombre => { const g = new THREE.Group(); g.name = nombre; return g; };
const conDatos = (g, o, extra = {}) => { g.userData = {id: o.id, nombre: o.nombre, precision: o.precision, ...(o.nota ? {nota: o.nota} : {}), ...extra}; return g; };
/** Tramos de la recta eje = c que quedan dentro de un polígono cualquiera, también cóncavo. */
function tramos(a, eje, c) {
  const o = 1 - eje, r = [];
  a.forEach((p, i) => { const q = a[(i + 1) % a.length]; if ((p[eje] > c) !== (q[eje] > c)) r.push(p[o] + (q[o] - p[o]) * (c - p[eje]) / (q[eje] - p[eje])); });
  r.sort((x, y) => x - y); return Array.from({length: r.length >> 1}, (_, i) => [r[2 * i], r[2 * i + 1]]);
}
/** Juntas cada `paso` metros, en dos direcciones, a ras de una superficie. */
function juntas(L, k, a, paso, y, ancho = 0.07) {
  for (const eje of [0, 1]) { const v = a.map(p => p[eje]); for (let c = Math.ceil(Math.min(...v) / paso) * paso; c < Math.max(...v); c += paso) for (const [s, t] of tramos(a, eje, c + 0.001)) { if (t - s < 0.3) continue; const P = w => (eje ? [w, c] : [c, w]); L.prisma(k, banda([P(s + 0.05), P(t - 0.05)], ancho), y, y + 0.012, {sinLados: true}); } }
}
/** Marco de un lado con la normal hacia fuera del polígono, aunque sea cóncavo. */
function lado(a, i) {
  const p = a[i], q = a[(i + 1) % a.length], F = marco(p, q, centroide(a)), m = F.en(F.l / 2, 0, 0.2);
  if (dentro([m[0], m[2]], a)) { const n = [-F.n[0], -F.n[1]]; F.n = n; F.en = (s, y, d = 0) => [p[0] + F.u[0] * s + n[0] * d, y, p[1] + F.u[1] * s + n[1] * d]; }
  return F;
}

// ─────────────────────────────── Edificios ───────────────────────────────

/** Puerta de dos hojas: umbral, marco y cancel por delante del zócalo, para que llegue al piso. */
function hueco(L, F, s, ancho, alto) {
  const a = ancho / 2;
  caja(L, 'gradaClara', F, s - a - 0.25, s + a + 0.25, 0, 0.12, 0, 0.95); caja(L, 'puerta', F, s - a, s + a, 0.12, alto, -0.3, 0.09);
  for (const [u, v] of [[s - a - 0.12, s - a], [s + a, s + a + 0.12]]) caja(L, 'remate', F, u, v, 0.12, alto + 0.12, -0.1, 0.16);
  caja(L, 'remate', F, s - a, s + a, alto, alto + 0.12, -0.1, 0.16);
  for (const u of [-a + 0.12, 0.1]) caja(L, 'vidrio', F, s + u, s + u + a - 0.22, 0.95, alto - 0.15, 0.09, 0.11);
  caja(L, 'cancel', F, s - 0.02, s + 0.02, 0.12, alto, 0.09, 0.13); for (const u of [-0.16, 0.1]) caja(L, 'acero', F, s + u, s + u + 0.06, 0.95, 1.35, 0.11, 0.17);
}
/** Fachada supuesta de un lado: zócalo, columnas, cancelería por nivel, franjas de entrepiso y pretil. */
function fachada(L, F, e, i) {
  const cristal = e.id === 'gobierno' ? 'cristalVerde' : 'vidrio', curvo = e.id === 'gobierno' && i < 7;   // frente curvo de cristal verde (Street View)
  const H = e.niveles * e.entrepiso, n = reparto(F.l, 5.4), m = F.l / n, corto = F.l < 4.2 || (e.id === 'gobierno' && i > 7);   // al oriente y al norte, muros blancos casi ciegos (fotos)
  caja(L, 'zocalo', F, 0, F.l, 0, 0.45, -0.35, 0.06);
  if (corto) { caja(L, 'muroClaro', F, 0, F.l, 0.45, H, -0.35, 0); for (let y = 1.4; y < H; y += 1.4) caja(L, 'muroJunta', F, 0, F.l, y, y + 0.04, 0, 0.012); }
  else for (let p = 0; p < e.niveles; p++) {
    const y = p * e.entrepiso, techo = y + e.entrepiso;
    caja(L, cristal, F, 0.05, F.l - 0.05, y + 0.45, techo - 0.7, -0.35, -0.27);
    caja(L, p ? 'muroClaro' : 'muro', F, 0, F.l, y + (p ? 0 : 0.45), y + 1.05, -0.35, 0);
    caja(L, 'muroClaro', F, 0, F.l, techo - 0.7, techo, -0.35, 0.02);
    if (p) caja(L, 'muroJunta', F, 0, F.l, y - 0.03, y + 0.03, 0, 0.05);
    for (let k = 0; k < n; k++) {
      const s0 = k * m + 0.22, s1 = (k + 1) * m - 0.22, ciego = !curvo && n > 2 && (k + i + p) % 5 === 4;
      if (ciego) { caja(L, 'muro', F, s0, s1, y + 1.05, techo - 0.7, -0.35, -0.08); for (let v = y + 1.35; v < techo - 0.8; v += 0.32) caja(L, 'persiana', F, s0 + 0.35, s1 - 0.35, v, v + 0.12, -0.08, 0.02); continue; }
      const c = reparto(s1 - s0, 1.3);
      for (let j = 1; j < c; j++) { const s = mezcla(s0, s1, j / c); caja(L, 'cancel', F, s - 0.03, s + 0.03, y + 1.05, techo - 0.7, -0.27, -0.19); }
      caja(L, 'cancel', F, s0, s1, y + 2.35, y + 2.42, -0.27, -0.18); caja(L, 'remate', F, s0, s1, y + 1.03, y + 1.11, -0.27, 0.07);
      if (!p && (k + i) % 4 === 1) { const s = (s0 + s1) / 2; hueco(L, F, s, 1.7, 2.35); }
    }
  }
  if (!corto) for (let k = 0; k <= n; k++) { const s = Math.min(F.l - 0.4, Math.max(0, k * m - 0.2)); caja(L, 'columna', F, s, s + 0.4, 0, H, -0.35, 0.24); }
}
/** Módulo ligero supuesto: tableros con juntas, ventanas altas y puertas. */
function fachadaLigera(L, F, e) {
  const H = e.niveles * e.entrepiso - 0.12, n = reparto(F.l, 3), m = F.l / n;
  caja(L, 'panel', F, 0, F.l, 0.12, H, -0.12, 0);
  for (let k = 0; k <= n; k++) { const s = Math.min(F.l - 0.08, k * m); caja(L, 'panelJunta', F, s, s + 0.08, 0.12, H, 0, 0.03); }
  if (F.l < 3.4) return;
  for (let k = 0; k < n; k++) { const c = (k + 0.5) * m; if (k % 3 === 1) caja(L, 'puerta', F, c - 0.5, c + 0.5, 0.12, 2.3, 0, 0.04); else { caja(L, 'vidrio', F, c - 0.95, c + 0.95, 1.2, 2.3, 0, 0.03); caja(L, 'cancel', F, c - 0.03, c + 0.03, 1.2, 2.3, 0.03, 0.05); caja(L, 'cancel', F, c - 1, c + 1, 1.12, 1.2, 0, 0.07); } }
}

function edificio(e) {
  const g = conDatos(nuevo(`Edificio_${e.id}`), e, {niveles: e.niveles, nivelesFuente: e.nivelesFuente, alturaSupuesta: +(e.niveles * e.entrepiso + e.pretil).toFixed(1), uso: e.uso, huella: e.osm});
  const H = e.niveles * e.entrepiso, a = e.contorno, F = new Lote(), T = new Lote();
  if (e.plataforma) {
    const base = nuevo(`Fachada_${e.id}`);
    base.userData = {precision: 'aproximado', nota: e.uso};
    F.prisma('concreto', a, 0, H);
    g.add(F.a(base, `plataforma_${e.id}`));
    return g;
  }
  a.forEach((_, i) => (e.ligera ? fachadaLigera : fachada)(F, lado(a, i), e, i));
  if (e.ligera) {
    T.prisma('laminaCosta', ensanchar(a, 0.45), H - 0.12, H + 0.12, {tapa: 'lamina', sinBase: false});
    const b = ensanchar(a, 0.4), xs = b.map(p => p[0]);
    for (let x = Math.min(...xs) + 0.5; x < Math.max(...xs); x += 0.9) for (const [s, t] of tramos(b, 0, x)) T.barra('laminaCosta', [x, H + 0.13, s], [x, H + 0.13, t], 0.07);
  } else {
    T.prisma(e.cubiertaClara ? 'techoGris' : 'azotea', ensanchar(a, -0.3), H - 0.25, H, {sinLados: true});
    if (e.cubiertaClara) { T.prisma('blanco', e.cubiertaClara, H - 0.25, VOLUMENES.sala.alto, {tapa: 'crema'}); T.prisma('blancoSombra', ensanchar(e.cubiertaClara, 0.15), VOLUMENES.sala.alto - 0.5, VOLUMENES.sala.alto - 0.35, {sinBase: false}); }
    else juntas(T, 'azoteaJunta', ensanchar(a, -0.5), 6, H + 0.005);
    a.forEach((_, i) => { const m = lado(a, i); caja(T, 'pretil', m, 0, m.l, H, H + e.pretil, -0.28, 0.02); caja(T, 'remate', m, -0.04, m.l + 0.04, H + e.pretil, H + e.pretil + 0.1, -0.34, 0.08); });
  }
  const fachadas = nuevo(`Fachada_${e.id}`); fachadas.userData = {precision: 'aproximado', nota: e.id === 'gobierno' ? 'Muros blancos y cristal verde según fotos publicadas y Street View; módulo y alturas estimados.' : 'Fachada y altura supuestas: no se revisaron fotos.'};
  g.add(F.a(fachadas, `fachada_${e.id}`)); T.a(g, `cubierta_${e.id}`);
  if (e.id === 'gobierno') g.add(cuerpos(H), puerta(a, H), escalinata());
  return g;
}

const circulo = ([cx, cz], r, n = 32) => Array.from({length: n}, (_, i) => [cx + r * Math.cos(i / n * 2 * Math.PI), cz + r * Math.sin(i / n * 2 * Math.PI)]);
/** Torre rectangular, cilindro con domo, chimenea y muro inclinado: los cuerpos blancos que sobresalen de la azotea. */
function cuerpos(H) {
  const L = new Lote(), g = conDatos(nuevo('Domo'), DOMO), {torre, cilindro: c, chimenea: q} = VOLUMENES, N = 28, M = 5;
  L.prisma('blanco', torre.contorno, H - 0.25, torre.alto, {tapa: 'crema'}); L.prisma('blancoSombra', ensanchar(torre.contorno, 0.12), torre.alto - 0.45, torre.alto - 0.3, {sinBase: false});
  L.prisma('blanco', circulo(c.centro, c.radio), H - 0.25, c.alto);
  const P = (i, j) => { const a = i / N * 2 * Math.PI, f = j / M * Math.PI / 2, r = c.radio * 0.93 * Math.cos(f); return [c.centro[0] + r * Math.cos(a), c.alto + 2.1 * Math.sin(f), c.centro[1] + r * Math.sin(a)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) L.quad('blanco', P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1));
  // Chimenea de boca inclinada, hueca por arriba.
  const [x, z] = q.centro, Q = (i, r, y) => { const a = i / N * 2 * Math.PI; return [x + r * Math.cos(a), y + Math.cos(a - 0.8) * 1.1, z + r * Math.sin(a)]; }, B = (i, r) => { const a = i / N * 2 * Math.PI; return [x + r * Math.cos(a), H - 0.25, z + r * Math.sin(a)]; };
  for (let i = 0; i < N; i++) { L.quad('blanco', B(i, q.radio), B(i + 1, q.radio), Q(i + 1, q.radio, q.alto - 1.1), Q(i, q.radio, q.alto - 1.1)); L.quad('blancoSombra', Q(i, q.radio, q.alto - 1.1), Q(i + 1, q.radio, q.alto - 1.1), Q(i + 1, q.radio - 1, q.alto - 1.1), Q(i, q.radio - 1, q.alto - 1.1)); }
  L.prisma('cristalOscuro', circulo(q.centro, q.radio - 1, N), H, q.alto - 2.6, {sinLados: true});
  // Muro bajo que va del cilindro hacia la explanada oriente.
  L.hexa('blanco', [[-23.4, H, -15.6], [-10.6, H, -5.8], [-13.6, H, -1.6], [-26.4, H, -10.6]], [[-23.4, H + 4.6, -15.6], [-10.6, H + 1.4, -5.8], [-13.6, H + 1.4, -1.6], [-26.4, H + 4.6, -10.6]]);
  return L.a(g, 'cuerpos');
}
/** Franjas curvas de la escalinata, al ras: el desnivel real no se midió. */
function escalinata() {
  const L = new Lote(), {centro, r0, r1, a0, a1, franjas} = VOLUMENES.escalinata, g = nuevo('Escalinata'), p = (r1 - r0) / franjas;
  g.userData = {id: 'escalinata', nombre: 'Escalinata curva', precision: 'aproximado', nota: 'Se ve en la vista satelital y en Street View. Se dibuja al ras: falta medir el desnivel.'};
  for (let k = 0; k < franjas; k++) L.sector(k < 2 || k % 2 ? 'escalonOscuro' : 'escalon', centro, r0 + p * k, r0 + p * (k + 1), a0, a1, 0.135, 20);
  return L.a(g, 'escalinata', {sombra: false});
}
/** Edificio nororiente: techo rojizo con tragaluz y frente blanco con ventanas corridas. */
function anexo() {
  const L = new Lote(), g = conDatos(nuevo('Edificio_nororiente'), ANEXO), a = ANEXO.contorno, H = ANEXO.alto;
  L.prisma('muroClaro', a, 0, H, {tapa: 'techoRojizo'}); L.prisma('blancoSombra', ANEXO.tragaluz, H, H + 0.5); L.prisma('cristalOscuro', ensanchar(ANEXO.tragaluz, -0.5), H + 0.5, H + 0.62);
  a.forEach((_, i) => { const F = lado(a, i), blanco = i >= 2 && i <= 4; caja(L, blanco ? 'blanco' : 'techoRojizo', F, 0, F.l, H, H + 0.7, -0.3, 0.03);
    if (blanco) { for (const y of [0.9, 3.6]) { caja(L, 'cristalOscuro', F, 0.25, F.l - 0.25, y, y + 1.6, -0.02, 0.04); for (let k = 1; k < reparto(F.l, 1.6); k++) { const s = F.l * k / reparto(F.l, 1.6); caja(L, 'blancoSombra', F, s - 0.05, s + 0.05, y, y + 1.6, 0.04, 0.08); } } caja(L, 'blanco', F, -0.05, F.l + 0.05, 2.7, 3.3, 0, 0.9); } });
  return L.a(g, 'nororiente');
}
function puerta(a, H) {
  const L = new Lote(), F = lado(a, PUERTA.lado), g = nuevo('Puerta_gobierno'), c = F.l / 2; g.userData = {id: 'puerta', nombre: 'Puerta principal', precision: 'aproximado', nota: 'Lugar y forma supuestos.'};
  caja(L, 'muroClaro', F, c - 4.4, c + 4.4, 3.3, 3.75, -0.1, 3.6); caja(L, 'guinda', F, c - 4.45, c + 4.45, 3.2, 3.95, 3.6, 3.75);
  for (const s of [c - 4, c + 3.65]) caja(L, 'columna', F, s, s + 0.35, 0, 3.3, 3, 3.35);
  caja(L, 'gradaClara', F, c - 4.4, c + 4.4, 0, 0.13, 0, 4.2); caja(L, 'vidrio', F, c - 2.6, c + 2.6, 0.13, 3.1, 0.24, 0.3);
  for (let k = 0; k <= 4; k++) { const s = c - 2.6 + 1.3 * k; caja(L, 'cancel', F, s - 0.04, s + 0.04, 0.13, 3.1, 0.3, 0.37); } caja(L, 'cancel', F, c - 2.6, c + 2.6, 2.3, 2.38, 0.3, 0.37);
  L.a(g, 'puerta');
  const q = F.en(c, 3.575, 3.77); g.add(rotuloPlano(['UPIIT · CAMPUS TLAXCALA'], 7.6, 0.62, q, Math.atan2(F.n[0], F.n[1]), {nombre: 'Letrero_puerta'}));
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

// ─────────────────────────────── Obra exterior ───────────────────────────────

function suelo() {
  const L = new Lote(), g = nuevo('Suelo'); g.userData = {id: 'suelo', nombre: 'Terreno sin cobertura confirmada', precision: 'aproximado', nota: 'Las fuentes no dicen si es pasto, tierra o pavimento.'};
  L.prisma('sinConfirmar', PREDIO, -0.35, 0); return L.a(g, 'suelo', {sombra: false});
}
function obraExterior() {
  const g = nuevo('Obra_exterior');
  for (const s of SUPERFICIES) {
    const L = new Lote(), k = s.id === 'explanada' ? 'explanada' : 'concreto';
    L.prisma('guarnicion', s.contorno, 0, s.y, {tapa: k}); juntas(L, 'junta', s.contorno, s.id === 'explanada' ? 3 : 5, s.y);
    for (const franja of s.franjas ?? []) L.prisma('raya', franja, s.y, s.y + 0.02);
    if (s.cajones) for (const f of CAJONES) {
      const l = distancia(f.a, f.b), n = Math.floor(l / 2.5), u = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l], w = [-u[1] * f.lado, u[0] * f.lado], P = (i, d) => [f.a[0] + u[0] * 2.5 * i + w[0] * d, f.a[1] + u[1] * 2.5 * i + w[1] * d];
      for (let i = 0; i <= n; i++) L.prisma('raya', banda([P(i, 0), P(i, 4.8)], 0.1), s.y, s.y + 0.012, {sinLados: true});
      for (let i = 0; i < (f.discapacidad ?? 0); i++) L.prisma('azul', [P(i + 0.1, 0.4), P(i + 0.9, 0.4), P(i + 0.9, 4.4), P(i + 0.1, 4.4)], s.y, s.y + 0.008, {sinLados: true});
    }
    if (s.cajones) {
      // Guarnición en el borde, salvo hacia el patio y en el cruce con la calle interior; un tope por cajón.
      const via = banda(CALLE.puntos, CALLE.ancho + 1), c = s.contorno;
      c.forEach((a, i) => { if (!i) return; const b = c[(i + 1) % c.length], n = reparto(distancia(a, b), 1.5); for (let k = 0; k < n; k++) { const [p, q] = [entre(a, b, k / n), entre(a, b, (k + 1) / n)]; if (!dentro(entre(p, q, 0.5), via)) L.prisma('guarnicion', banda([p, q], 0.18), 0, s.y + 0.14); } });
      for (const f of CAJONES) { const l = distancia(f.a, f.b), u = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l], w = [-u[1] * f.lado, u[0] * f.lado], P = (i, d) => [f.a[0] + u[0] * 2.5 * i + w[0] * d, f.a[1] + u[1] * 2.5 * i + w[1] * d]; for (let i = 0; i < Math.floor(l / 2.5); i++) L.prisma('guarnicion', banda([P(i + 0.16, 0.45), P(i + 0.84, 0.45)], 0.16), s.y, s.y + 0.12); }
    }
    g.add(conDatos(L.a(nuevo(`Superficie_${s.id}`), s.id, {sombra: false}), s));
  }
  const L = new Lote(), p = CALLE.puntos, y = 0.11;
  L.prisma('gradaClara', banda(p, CALLE.ancho), 0, y); // rampa de concreto, sin raya central: así se ve en satélite
  g.add(conDatos(L.a(nuevo('Acceso_vehicular'), 'acceso', {sombra: false}), CALLE));
  return g;
}
function agora() {
  const L = new Lote(), g = conDatos(nuevo('Agora'), AGORA), [cx, cz] = AGORA.centro, R = AGORA.radio, r0 = R - 6.3, a0 = -0.25, a1 = a0 + Math.PI, N = 28;
  L.prisma('gradaClara', Array.from({length: 48}, (_, i) => [cx + R * Math.cos(i / 24 * Math.PI), cz + R * Math.sin(i / 24 * Math.PI)]), 0, 0.16);
  // La forma y la orientación siguen la vista aérea. Número de gradas y medidas aproximados.
  for (let k = 0; k < 7; k++) for (let i = 0; i < N; i++) {
    const [s, t] = [mezcla(a0, a1, i / N), mezcla(a0, a1, (i + 1) / N)], [r, q] = [r0 + 0.9 * k, r0 + 0.9 * (k + 1)], P = (rr, an, yy) => [cx + rr * Math.cos(an), yy, cz + rr * Math.sin(an)], h = 0.16 + 0.3 * (k + 1);
    L.hexa(k % 2 ? 'gradaClara' : 'grada', [P(r, s, 0), P(q, s, 0), P(q, t, 0), P(r, t, 0)], [P(r, s, h), P(q, s, h), P(q, t, h), P(r, t, h)]);
  }
  return L.a(g, 'agora');
}
/** Punto del lindero más cercano a p: [distancia recorrida, punto, dirección]. */
function enLindero(p) {
  let r = null, d0 = 0;
  PREDIO.forEach((a, i) => { const b = PREDIO[(i + 1) % PREDIO.length], l = distancia(a, b), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l)), q = entre(a, b, t), d = distancia(p, q); if (!r || d < r.d) r = {d, s: d0 + t * l, q}; d0 += l; });
  return r;
}
/** Street View muestra aquí la reja en blanco con las siglas en rojo, al revés que en los demás planteles: se intercambian los colores. */
function rejaBlanca(g) {
  const hechas = new Map(), rojo = new THREE.Color('#c3262f'), claro = new THREE.Color('#eeece7'), sombra = new THREE.Color('#d8d5ce'), base = new THREE.Color('#8f877c');
  g.traverse(m => { if (!m.isMesh) return; const pie = /murete/.test(m.name);
    if (!hechas.has(m.geometry)) { const q = m.geometry.clone(), c = q.getAttribute('color'); for (let i = 0; i < c.count; i++) { const [x, y] = [c.getX(i), c.getY(i)], k = pie ? base : x > y * 2.2 ? (x < 0.12 ? sombra : claro) : rojo; c.setXYZ(i, k.r, k.g, k.b); } hechas.set(m.geometry, q); }
    m.geometry = hechas.get(m.geometry); });
  return g;
}
/** Reja con siglas sobre el lindero, abierta en la entrada principal y en el acceso vehicular. */
function barda() {
  const g = nuevo('Lindero'); g.userData = {id: 'lindero', nombre: 'Lindero', precision: 'aproximado', nota: 'Sigue el contorno de OSM. Reja según la foto del IPN de 2026; su continuidad en este predio es supuesta.'};
  const total = PREDIO.reduce((t, a, i) => t + distancia(a, PREDIO[(i + 1) % PREDIO.length]), 0), auto = enLindero(CALLE.puntos[0]).s;
  const punto = s => { let d = ((s % total) + total) % total; for (let i = 0; ; i++) { const a = PREDIO[i], b = PREDIO[(i + 1) % PREDIO.length], l = distancia(a, b); if (d <= l) return entre(a, b, d / l); d -= l; } };
  const cortes = [[enLindero(CASETA.centro).s, 4.95], [auto, 4]].sort((p, q) => p[0] - q[0]), esquinas = []; { let d = 0; PREDIO.forEach((a, i) => { esquinas.push([d, a]); d += distancia(a, PREDIO[(i + 1) % PREDIO.length]); }); }
  const tramos = cortes.map(([s, w], i) => { const s0 = s + w, [t, v] = cortes[(i + 1) % cortes.length], s1 = t - v + (i === cortes.length - 1 ? total : 0); return [punto(s0), ...[0, total].flatMap(k => esquinas.map(([d, p]) => [d + k, p])).filter(([d]) => d > s0 + 0.05 && d < s1 - 0.05).sort((p, q) => p[0] - q[0]).map(q => q[1]), punto(s1)]; });
  g.add(rejaBlanca(dibujarReja(tramos, {recintos: [PREDIO]})));
  // Acceso vehicular de OSM: hojas abatibles, caseta compacta, pluma y vigilante; todo ilustrativo.
  const a = punto(auto - 4), b = punto(auto + 4), c = entre(a, b, 0.5), k = centroide(PREDIO), m = Math.hypot(k[0] - c[0], k[1] - c[1]), l = distancia(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  let n = [-u[1], u[0]]; if (n[0] * (k[0] - c[0]) + n[1] * (k[1] - c[1]) < 0) n = n.map(v => -v);
  const P = (s, t) => [c[0] + u[0] * s + n[0] * t, c[1] + u[1] * s + n[1] * t], fuera = Math.atan2(n[0], -n[1]), [x, z] = P(-6, 3), [px, pz] = P(-3.4, 5);
  g.add(dibujarPuertas([{id: 'Vehicular', a, b, dentro: n, tipo: 'vehicular', certeza: 'aproximada', hojas: 'abatible', caseta: {x, z, giro: fuera, lado: 1.8}, pluma: {x: px, z: pz, giro: Math.atan2(u[1], u[0]), largo: 6}, vigilantes: [[...P(3.3, -0.8), fuera + 0.2]]}]));
  return g;
}
function caseta() {
  const L = new Lote(), g = conDatos(nuevo('Caseta'), CASETA), {centro: [cx, cz], giro} = CASETA, c = Math.cos(giro), s = Math.sin(giro);
  const P = (u, y, v) => [cx + u * c - v * s, y, cz + u * s + v * c], B = (k, u0, u1, y0, y1, v0, v1) => L.hexa(k, [P(u0, y0, v0), P(u1, y0, v0), P(u1, y0, v1), P(u0, y0, v1)], [P(u0, y1, v0), P(u1, y1, v0), P(u1, y1, v1), P(u0, y1, v1)]);
  B('gradaClara', -5, 5, 0, 0.13, -2.2, 2.2); B('muroClaro', 1.4, 4.6, 0.13, 2.7, -1.5, 1.4); B('vidrio', 1.35, 4.65, 1.1, 2.1, -1.2, 1.1); B('puerta', 1.33, 1.42, 0.13, 2.25, -0.5, 0.45);
  for (const u of [-4.7, 0.6]) for (const v of [-1.7, 1.5]) B('columna', u, u + 0.28, 0, 3.1, v, v + 0.28);
  B('muroClaro', -5.1, 5.1, 3.1, 3.4, -2.3, 2.2); B('guinda', -5.15, 5.15, 3.0, 3.55, 2.2, 2.32);
  // Puerta peatonal abierta entre las columnas del pórtico, con un vigilante en el paso y otro ante la caseta.
  const plano = (u, v) => { const [x, , z] = P(u, 0, v); return [x, z]; };
  g.add(dibujarPuertas([{id: 'Principal', a: plano(-4.42, 1.6), b: plano(0.6, 1.6), dentro: [s, -c], tipo: 'peatonal', certeza: 'aproximada', columnas: false, hojas: 'abatible', caseta: null, vigilantes: [[...plano(-3.7, 2.7), giro + 0.2], [...plano(2.6, 2.9), giro]]}]));
  L.a(g, 'caseta'); g.add(rotuloPlano(['IPN · UPIIT'], 5, 0.44, P(0, 3.275, 2.34), -giro, {nombre: 'Letrero_caseta'}));
  return g;
}

// ─────────────────────────────── Arbolado ───────────────────────────────

function azar(semilla) { let s = semilla >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const esfera = detalle => {
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.getAttribute('position'), v = [], idx = [], ya = new Map();
  for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)], k = c.map(n => n.toFixed(3)).join(); if (!ya.has(k)) { ya.set(k, v.length); v.push(c); } idx.push(ya.get(k)); }
  return {v, idx};
};

const BOLA = esfera(1), VERDES = ['#4d6b39', '#587742', '#435f34', '#63824a', '#6d8a50'].map(c => new THREE.Color(c));
/** Copas [x, z, radio, altura] con la altura medida por Meta/WRI. */
export function arbolado(copas, nombre = 'Arbolado') {
  const g = nuevo(nombre), A = azar(29960), pos = [], nor = [], col = [], idx = [], T = new Lote();
  for (const [x, z, r, alto] of copas) {
    const tono = VERDES[Math.floor(A() * VERDES.length)], ry = Math.min(alto * 0.4, r * 1.15);
    const bola = (cx, cy, cz, rx, h) => { const base = pos.length / 3, w = A() * 6.28, [c, s] = [Math.cos(w), Math.sin(w)]; for (const [vx, vy, vz] of BOLA.v) { const k = 0.9 + A() * 0.18, px = (vx * c - vz * s) * rx * k, py = vy * h * k, pz = (vx * s + vz * c) * rx * k; pos.push(cx + px, cy + py, cz + pz); const n = [px / rx, py / h + 0.25, pz / rx], l = Math.hypot(...n); nor.push(n[0] / l, n[1] / l, n[2] / l); const f = 0.72 + 0.34 * (vy * 0.5 + 0.5) + A() * 0.08; col.push(tono.r * f, tono.g * f, tono.b * f); } for (const i of BOLA.idx) idx.push(base + i); };
    bola(x, alto - ry, z, r, ry); const a = A() * 6.28; bola(x + Math.cos(a) * r * 0.45, alto - ry * 1.5, z + Math.sin(a) * r * 0.45, r * 0.68, ry * 0.7);
    const t = 0.12 + r * 0.035; T.hexa('tronco', [[x - t, 0, z - t], [x + t, 0, z - t], [x + t, 0, z + t], [x - t, 0, z + t]], [[x - t * 0.6, alto - ry, z - t * 0.6], [x + t * 0.6, alto - ry, z - t * 0.6], [x + t * 0.6, alto - ry, z + t * 0.6], [x - t * 0.6, alto - ry, z + t * 0.6]]);
  }
  if (pos.length) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); b.setIndex(idx); const m = new THREE.Mesh(b, material('copa')); m.name = `Copas_${nombre}`; m.castShadow = m.receiveShadow = true; g.add(m); T.a(g, nombre); }
  g.userData = {id: 'arbolado', nombre: 'Arbolado', precision: 'dato', nota: 'Copas y alturas de Meta/WRI, imagen del 3 feb 2019. El tronco individual es una estimación.', arboles: copas.length};
  return g;
}

// ─────────────────────────────── Marca, ilustrativos y contexto ───────────────────────────────

function marca() {
  const g = nuevo('Marca_copyright_modelo'); g.userData = {texto: 'copyright @gabrielhuav', color: ACENTO};
  const cv = document.createElement('canvas'); cv.width = 1536; cv.height = 192; const c = cv.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 112px sans-serif'; c.lineWidth = 9; c.strokeStyle = '#fff8e9'; c.strokeText('copyright @gabrielhuav', 768, 96, 1470); c.fillStyle = ACENTO; c.fillText('copyright @gabrielhuav', 768, 96, 1470);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: 0.9, toneMapped: false, side: THREE.DoubleSide, depthWrite: false, name: 'marca'});
  [[-104, 8, 46, -1.0], [-33, 53, 40, 0.569], [-76, -36, 30, 0.569], [12, -14, 26, 0.569], [12, 27, 26, 0.569]].forEach(([x, z, w, giro], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), mat); m.name = `Copyright_integrado_${i}`; m.rotation.set(-Math.PI / 2, 0, giro); m.position.set(x, 0.24, z); m.renderOrder = 5; g.add(m); });
  return g;
}

function persona(L, [x, z], h, giro, ropa) {
  const c = Math.cos(giro), s = Math.sin(giro), P = (u, y, v = 0) => [x + u * c - v * s, y, z + u * s + v * c];
  for (const d of [-1, 1]) { L.barra('ropa1', P(d * 0.09, 0.1, d * 0.1), P(d * 0.08, h * 0.5, 0), 0.14); L.barra(ropa, P(d * 0.21, h * 0.81), P(d * 0.25, h * 0.5, d * -0.08), 0.09); }
  L.hexa(ropa, [P(-0.15, h * 0.48, -0.09), P(0.15, h * 0.48, -0.09), P(0.15, h * 0.48, 0.09), P(-0.15, h * 0.48, 0.09)], [P(-0.2, h * 0.84, -0.11), P(0.2, h * 0.84, -0.11), P(0.2, h * 0.84, 0.11), P(-0.2, h * 0.84, 0.11)]);
  L.barra('piel', P(0, h * 0.84), P(0, h * 0.88), 0.09); L.barra('piel', P(0, h * 0.87), P(0, h), 0.19); L.barra('llanta', P(0, h * 0.96), P(0, h + 0.02), 0.2);
}
/** Enciende luminarias, halos y ventanas: n va de 0 (día) a 1 (noche). Ilustrativo. */
export function iluminar(ilustrativo, n) {
  for (const [k, color, fuerza] of [['luz', '#ffe2a8', 2.2], ['vidrio', '#ffd99a', 0.22]]) { const m = material(k); m.emissive.set(n ? color : '#000000'); m.emissiveIntensity = n ? n * fuerza : 1; }
  const h = ilustrativo.getObjectByName('Halos'); h.visible = n > 0.05; for (const q of h.children) q.material.opacity = n * 0.32;
}
/** `ojos`: cámaras a pie, para no poner a nadie justo delante. Autos, personas, bancas y luminarias: no salen de ninguna fuente. Sólo en el visor. */
export function construirIlustrativo(ojos = []) {
  const g = nuevo('Ilustrativo'), L = new Lote(), A = azar(1936); g.userData = {id: 'ilustrativo', nombre: 'Elementos ilustrativos', precision: 'ilustrativo'};
  const auto = (x, z, giro, k) => { const c = Math.cos(giro), s = Math.sin(giro), P = (u, y, v) => [x + u * c - v * s, y, z + u * s + v * c], B = (m, u0, u1, y0, y1, w, w2 = w) => L.hexa(m, [P(u0, y0, -w), P(u1, y0, -w), P(u1, y0, w), P(u0, y0, w)], [P(u0 + (w2 < w ? 0.35 : 0), y1, -w2), P(u1 - (w2 < w ? 0.35 : 0), y1, -w2), P(u1 - (w2 < w ? 0.35 : 0), y1, w2), P(u0 + (w2 < w ? 0.35 : 0), y1, w2)]); const B2 = (m, u0, u1, y0, y1, v) => L.hexa(m, [P(u0, y0, v - 0.18), P(u1, y0, v - 0.18), P(u1, y0, v + 0.18), P(u0, y0, v + 0.18)], [P(u0, y1, v - 0.18), P(u1, y1, v - 0.18), P(u1, y1, v + 0.18), P(u0, y1, v + 0.18)]); B(k, -2.1, 2.1, 0.32, 0.98, 0.88); B('cristal', -1.35, 0.95, 0.98, 1.5, 0.8, 0.66); for (const v of [-0.6, 0.6]) { B2('luz', 2.1, 2.13, 0.66, 0.82, v); B2('auto3', -2.13, -2.1, 0.68, 0.84, v); }
    for (const u of [-1.32, 1.32]) for (const lado of [-1, 1]) { const N = 12, Q = (i, r, v) => { const t = i / N * 2 * Math.PI; return P(u + r * Math.cos(t), 0.42 + r * Math.sin(t), v * lado); }; for (let i = 0; i < N; i++) { L.quad('llanta', Q(i, 0.32, 0.72), Q(i + 1, 0.32, 0.72), Q(i + 1, 0.32, 0.91), Q(i, 0.32, 0.91)); L.tri('llanta', Q(i, 0.32, 0.91), Q(i + 1, 0.32, 0.91), P(u, 0.42, 0.91 * lado)); L.tri('acero', Q(i, 0.17, 0.92), Q(i + 1, 0.17, 0.92), P(u, 0.42, 0.92 * lado)); } } };
  for (const f of CAJONES) { const l = distancia(f.a, f.b), n = Math.floor(l / 2.5), u = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l], w = [-u[1] * f.lado, u[0] * f.lado]; for (let i = f.discapacidad ?? 0; i < n; i++) if (A() < 0.62) auto(f.a[0] + u[0] * 2.5 * (i + 0.5) + w[0] * 2.4, f.a[1] + u[1] * 2.5 * (i + 0.5) + w[1] * 2.4, Math.atan2(w[1], w[0]), `auto${1 + Math.floor(A() * 4)}`); }
  const libre = p => dentro(p, PREDIO) && !EDIFICIOS.some(e => dentro(p, ensanchar(e.contorno, 1))) && distancia(p, AGORA.centro) > AGORA.radio + 1 && distancia(p, CASETA.centro) > 6;
  for (const [s, n] of [[SUPERFICIES[1], 26], [SUPERFICIES[2], 14], [SUPERFICIES[0], 10]]) { const xs = s.contorno.map(p => p[0]), zs = s.contorno.map(p => p[1]); for (let i = 0, k = 0; k < n && i < 900; i++) { const p = [mezcla(Math.min(...xs), Math.max(...xs), A()), mezcla(Math.min(...zs), Math.max(...zs), A())]; if (!dentro(p, s.contorno) || !libre(p) || ojos.some(o => distancia(p, o) < 5)) continue; k++; const h = 1.55 + A() * 0.25; persona(L, p, h, A() * 6.28, `ropa${1 + Math.floor(A() * 4)}`); } }
  for (const [x, z] of [[-58, 34], [-46, 42], [-38, 62], [-24, 46], [-10, 38]]) { if (!libre([x, z])) continue; for (const d of [-0.7, 0.7]) L.barra('gradaClara', [x + d, 0.1, z], [x + d, 0.5, z], 0.28); L.barra('madera', [x - 1, 0.55, z], [x + 1, 0.55, z], 0.12); L.barra('madera', [x - 1, 0.55, z + 0.18], [x + 1, 0.55, z + 0.18], 0.12); }
  for (const [x, z] of LUMINARIAS) { if (!libre([x, z])) continue; L.barra('cancel', [x, 0, z], [x, 5.4, z], 0.12); L.barra('cancel', [x - 0.9, 5.4, z], [x + 0.9, 5.4, z], 0.08); for (const d of [-0.9, 0.9]) L.barra('luz', [x + d - 0.25, 5.36, z], [x + d + 0.25, 5.36, z], 0.16); }
  // Charcos de luz para la noche; app.js los enciende según la hora.
  const halo = new THREE.CircleGeometry(7, 32), c = halo.getAttribute('position'), color = []; for (let i = 0; i < c.count; i++) { const k = i ? 0 : 1; color.push(k, k * 0.86, k * 0.6); }
  halo.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); halo.rotateX(-Math.PI / 2);
  const luz = nuevo('Halos'), m = new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, name: 'halo'});
  for (const p of LUMINARIAS) if (libre(p)) { const q = new THREE.Mesh(halo, m); q.position.set(p[0], 0.2, p[1]); luz.add(q); } luz.visible = false; g.add(luz);
  return L.a(g, 'ilustrativo');
}

/** Alrededores: calles y construcciones vecinas de osm.json. Las alturas son supuestas. Sólo en el visor. */
export function construirContexto(ctx) {
  const g = nuevo('Contexto'), L = new Lote(), A = azar(119); g.userData = {id: 'contexto', nombre: 'Alrededores'};
  const E = 420; L.prisma('entorno', [[-E, -E], [E, -E], [E, E], [-E, E]], -0.6, -0.12, {sinLados: true});
  for (const p of ctx.verdes) L.prisma('verde', p, -0.12, -0.07, {sinLados: true});
  for (const c of ctx.calles) L.prisma('banqueta', banda(c.puntos, c.ancho + 3), -0.12, -0.05, {sinLados: true});
  for (const c of ctx.calles) L.prisma('calle', banda(c.puntos, c.ancho), -0.12, -0.02, {sinLados: true});
  for (const p of ctx.estacionamientos) L.prisma('calle', p, -0.12, -0.04, {sinLados: true});
  // Rayas de carril en las avenidas y cruces peatonales de OSM, sobre la calle más cercana.
  for (const c of ctx.calles.filter(c => c.ancho >= 7)) { const t = largo(c.puntos); for (let d = 1; d < t - 2; d += 6) L.prisma('raya', banda([enPolilinea(c.puntos, d / t), enPolilinea(c.puntos, (d + 2.4) / t)], 0.12), -0.02, -0.008, {sinLados: true}); }
  for (const {punto: [x, z], giro, ancho} of ctx.cruces) for (let u = -ancho / 2 + 0.4; u < ancho / 2 - 0.3; u += 0.9) { const C = Math.cos(giro), S = Math.sin(giro), P = (a, b) => [x + a * C - b * S, z + a * S + b * C]; L.prisma('raya', [P(-1.6, u), P(1.6, u), P(1.6, u + 0.45), P(-1.6, u + 0.45)], -0.02, -0.004, {sinLados: true}); }
  for (const [x, z] of ctx.semaforos) { L.barra('cancel', [x, -0.1, z], [x, 4.6, z], 0.14); L.barra('cancel', [x, 3.5, z], [x, 4.6, z], 0.34); ['auto3', 'luz', 'verde'].forEach((k, i) => L.barra(k, [x - 0.19, 4.35 - i * 0.33, z], [x + 0.19, 4.35 - i * 0.33, z], 0.2)); }
  for (const {punto: [x, z], giro, ancho} of ctx.rejas) { const C = Math.cos(giro), S = Math.sin(giro), P = (b, y) => [x - b * S, y, z + b * C], h = ancho / 2; for (const b of [-h, h]) L.barra('barda', P(b, -0.1), P(b, 2.4), 0.35); for (const y of [0.2, 2.1]) L.barra('reja', P(-h, y), P(h, y), 0.07); for (let b = -h + 0.2; b < h; b += 0.25) L.barra('reja', P(b, 0.2), P(b, 2.1), 0.04); }
  for (const [x, z] of ctx.fuentes) { L.prisma('concreto', Array.from({length: 32}, (_, i) => [x + 4 * Math.cos(i / 16 * Math.PI), z + 4 * Math.sin(i / 16 * Math.PI)]), -0.1, 0.04); for (let i = 0; i < 8; i++) L.barra('domo', [x + 2.4 * Math.cos(i / 4 * Math.PI), 0.04, z + 2.4 * Math.sin(i / 4 * Math.PI)], [x + 2.4 * Math.cos(i / 4 * Math.PI), 1.5, z + 2.4 * Math.sin(i / 4 * Math.PI)], 0.1); }
  for (const p of ctx.camellones) L.prisma('guarnicion', p, -0.1, 0.12, {tapa: 'verde'});
  for (const p of ctx.vecinos) L.prisma('vecino', p, -0.1, 3.2 + Math.floor(A() * 2.4) * 2.6, {tapa: 'vecinoTecho'});
  L.a(g, 'contexto'); g.add(arbolado(ctx.copas, 'Arbolado_alrededor'));
  return g;
}

export function construirMundo(vegetacion) {
  const g = nuevo('UPIIT_Tlaxcala'), ed = nuevo('Edificios'); g.userData = {plantel: 'UPIIT', sede: 'Guillermo Valle', unidades: 'metros', nota: 'Huellas de OpenStreetMap y Google Open Buildings (ODbL). Fachadas y alturas supuestas.'};
  for (const e of EDIFICIOS) ed.add(edificio(e));
  ed.add(anexo());
  g.add(suelo(), obraExterior(), agora(), barda(), caseta(), ed, arbolado(vegetacion.copas.filter(([x, z]) => dentro([x, z], PREDIO) && !EDIFICIOS.some(e => dentro([x, z], ensanchar(e.contorno, 1))))), marca());
  g.add(arbolado(COPAS, 'Arbolado_cotejo')); construirDetalleFino(COTEJO, g); // cotejo XYZ de Gabriel, 30 dic 2026
  return g;
}
export const alturaRotulo = e => e.niveles * e.entrepiso + e.pretil + 2.5;
