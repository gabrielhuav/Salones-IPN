// UPIITA · detalle propio de las 50 zonas (registro en DETALLE_50_ZONAS.md).
// construir-maqueta.mjs llama a aplicar(maqueta) antes de escribir maqueta.json. No cambia huellas, IDs, niveles, georreferencia ni encuadre.
//
// Ejes: el plantel está girado 43.3° respecto del norte, así que todo se escribe en (u, v): u corre a lo largo de los edificios
// (hacia el sureste) y v hacia la calle (suroeste). Cada edificio usa el ángulo de su arista más larga en OSM.
//
// Condición de cada zona: «documentado» (guía del IPN, OSM u otra fuente citada), «observado» (imagen aérea de la revisión del 23 dic),
// «derivado» (se deduce de esas geometrías) e «ilustrativo» (forma supuesta, sin foto ni medida).
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const r2 = v => Math.round(v * 100) / 100;
const GIRO = 43.3 * Math.PI / 180;
const aMundo = (u, v, g = GIRO) => [r2(u * Math.cos(g) - v * Math.sin(g)), r2(u * Math.sin(g) + v * Math.cos(g))];
const aEjes = ([x, z], g = GIRO) => [x * Math.cos(g) + z * Math.sin(g), -x * Math.sin(g) + z * Math.cos(g)];
const PISO = 3.4;

const MATERIALES = {
  muro: {color: '#eee6d7'}, muro_claro: {color: '#f4efe4'}, muro_sombra: {color: '#d9cfbd'}, concreto: {color: '#c9c4b8'}, concreto_oscuro: {color: '#a39e92'},
  losa: {color: '#dcd5c6'}, columna: {color: '#e2dacb'}, ladrillo: {color: '#b0664b'}, guinda: {color: '#741d3c', roughness: 0.6}, gris: {color: '#7d858b', roughness: 0.6},
  lamina: {color: '#b9c0c4', roughness: 0.45, metalness: 0.35}, lamina_oscura: {color: '#5b656d', roughness: 0.5, metalness: 0.3}, panel: {color: '#cfd6da', roughness: 0.55, metalness: 0.15},
  vidrio: {color: '#3f5566', roughness: 0.2, metalness: 0.1, sombra: false}, vidrio_claro: {color: '#7f9bab', roughness: 0.15, metalness: 0.1, sombra: false},
  marco: {color: '#e7e9ea', roughness: 0.5}, marco_oscuro: {color: '#3b4349', roughness: 0.5}, baranda: {color: '#5f6a70', roughness: 0.5, metalness: 0.3},
  puerta: {color: '#5a2233', roughness: 0.6, sombra: false}, puerta_gris: {color: '#66707a', roughness: 0.6, sombra: false},
  junta: {color: '#aaa394', sombra: false}, junta_clara: {color: '#cbc4b5', sombra: false}, imper: {color: '#756d67', sombra: false},
  adoquin: {color: '#cdb9a0', sombra: false}, adoquin_b: {color: '#bfa88c', sombra: false}, andador: {color: '#e3dccb', sombra: false}, explanada: {color: '#d8d0bf', sombra: false},
  asfalto: {color: '#8f9089', sombra: false}, raya: {color: '#f2efe4', sombra: false}, amarillo: {color: '#e0b43a', roughness: 0.7}, azul: {color: '#2f63a8', roughness: 0.7, sombra: false},
  verde: {color: '#3f7a4c', roughness: 0.7}, rojo: {color: '#b8322a', roughness: 0.6}, madera: {color: '#8a6a4a'}, tinaco: {color: '#2a2b2d'}, negro: {color: '#24272a', roughness: 0.8},
  mata: {color: '#5a8a4c'}, mata_oscura: {color: '#456f3d'}, tierra: {color: '#9a8263', sombra: false}, toldo: {color: '#c9d3d8', roughness: 0.5}, domo: {color: '#dfe9ee', roughness: 0.25},
  terracota: {color: '#bb7a60'}, franja_clara: {color: '#dcc6b6'}, empedrado: {color: '#77706a', sombra: false}, empedrado_b: {color: '#6b645f', sombra: false}, techo_gris: {color: '#96918a', roughness: 0.7}, techo_crema: {color: '#d3cab9'}, verdeazul: {color: '#2f8587', roughness: 0.7},
};

/* ───────── Piezas ───────── */
class Zona {
  constructor(id, nombre, datos) { Object.assign(this, {id, nombre, ...datos}); this.conjuntos = []; this.rotulos = []; this.usar(GIRO); }
  /** Cambia de ejes (giro) y, si se da, cuelga las piezas del grupo Edificio_<id>. */
  usar(giro, edificio) {
    this.giro = giro;
    this.actual = this.conjuntos.find(c => c.giro === giro && c.edificio === edificio);
    if (!this.actual) this.conjuntos.push(this.actual = {giro, ...(edificio ? {edificio} : {}), piezas: {}});
    return this;
  }
  mete(mat, tipo, nums) {
    if (!MATERIALES[mat]) throw new Error(`Material desconocido: ${mat}`);
    if (!nums.every(Number.isFinite)) throw new Error(`Zona ${this.id}: pieza inválida ${mat} ${tipo} ${nums}`);
    ((this.actual.piezas[mat] ??= {})[tipo] ??= []).push(nums.map(r2).join(','));
  }
  caja(mat, u0, u1, v0, v1, y0, y1) { this.mete(mat, 'caja', [(u0 + u1) / 2, (v0 + v1) / 2, Math.abs(u1 - u0), Math.abs(v1 - v0), y0, y1 - y0]); }
  tapa(mat, u0, u1, v0, v1, y) { this.mete(mat, 'tapa', [(u0 + u1) / 2, (v0 + v1) / 2, Math.abs(u1 - u0), Math.abs(v1 - v0), y]); }
  placa(mat, u, v, ancho, y0, y1, lado) { this.mete(mat, 'placa', [u, v, ancho, y0, y1 - y0, lado]); }
  cil(mat, u, v, r, y0, y1) { this.mete(mat, 'cil', [u, v, r, y0, y1 - y0]); }
  mata(mat, u, v, y, r, h) { this.mete(mat, 'mata', [u, v, y, r, h]); }
  cara(mat, ...p) { this.mete(mat, 'cara', p.flat()); }
  rotulo(texto, u, v, y, ancho, alto, lado, {color = '#741d3c', fondo = null} = {}) { this.rotulos.push({texto, u: r2(u), v: r2(v), y: r2(y), ancho, alto, lado, giro: this.giro, color, ...(fondo ? {fondo} : {})}); }
}

/** Marco de una fachada: `a` corre a lo largo del muro y `d` sale hacia fuera. lado 0..3 = +v, −v, +u, −u. */
function frente(z, lado, w) {
  const s = lado % 2 ? -1 : 1, enV = lado < 2;
  return {
    lado, z,
    caja: (m, a0, a1, d0, d1, y0, y1) => (enV ? z.caja(m, a0, a1, w + s * d0, w + s * d1, y0, y1) : z.caja(m, w + s * d0, w + s * d1, a0, a1, y0, y1)),
    placa: (m, a0, a1, d, y0, y1) => (enV ? z.placa(m, (a0 + a1) / 2, w + s * d, Math.abs(a1 - a0), y0, y1, lado) : z.placa(m, w + s * d, (a0 + a1) / 2, Math.abs(a1 - a0), y0, y1, lado)),
    tapa: (m, a0, a1, d0, d1, y) => (enV ? z.tapa(m, a0, a1, w + s * d0, w + s * d1, y) : z.tapa(m, w + s * d0, w + s * d1, a0, a1, y)),
    cil: (m, a, d, r, y0, y1) => (enV ? z.cil(m, a, w + s * d, r, y0, y1) : z.cil(m, w + s * d, a, r, y0, y1)),
    mata: (m, a, d, y, r, h) => (enV ? z.mata(m, a, w + s * d, y, r, h) : z.mata(m, w + s * d, a, y, r, h)),
    cara: (m, ...p) => z.cara(m, ...p.map(([a, y, d]) => (enV ? [a, y, w + s * d] : [w + s * d, y, a]))),
    rotulo: (t, a, d, y, an, al, o) => (enV ? z.rotulo(t, a, w + s * d, y, an, al, lado, o) : z.rotulo(t, w + s * d, a, y, an, al, lado, o)),
  };
}
const reparte = (a0, a1, paso) => { const n = Math.max(1, Math.round((a1 - a0) / paso)), m = (a1 - a0) / n; return Array.from({length: n}, (_, i) => [a0 + i * m, a0 + (i + 1) * m]); };

/** Crujía de ventanas: antepecho, vidrio con parteluces, repisa, columnas y canto de losa por nivel. */
function ventanas(F, a0, a1, {pisos, crujia = 3.4, hojas = 2, base = 1.0, alto = 2.5, antepecho = null, marco = 'marco', columna = 'columna', saliente = 0.3, parasol = null, desde = 0, vidrio = 'vidrio'}) {
  const tramos = reparte(a0, a1, crujia), H = pisos * PISO;
  for (const [i, [b0, b1]] of tramos.entries()) {
    for (let p = desde; p < pisos; p++) {
      const y = p * PISO, c0 = b0 + 0.28, c1 = b1 - 0.28;
      F.placa(vidrio, c0, c1, 0.03, y + base, y + alto);
      for (let k = 1; k < hojas; k++) { const a = c0 + (c1 - c0) * k / hojas; F.caja(marco, a - 0.04, a + 0.04, 0, 0.08, y + base, y + alto); }
      F.caja(marco, c0, c1, 0, 0.08, y + alto - 0.55, y + alto - 0.48);
      F.caja('losa', c0 - 0.08, c1 + 0.08, 0, 0.16, y + base - 0.1, y + base);
      if (antepecho) F.placa(antepecho, c0, c1, 0.03, y + (p ? 0.24 : 0.6), y + base - 0.1);
      if (parasol === 'horizontal') for (const h of [0.02, 0.42]) F.caja('lamina', c0, c1, 0.1, 0.62, y + alto + h - 0.42, y + alto + h - 0.36);
    }
    if (columna) F.caja(columna, b0 - 0.2, b0 + 0.2, 0, saliente, 0, H);
    if (parasol === 'vertical') for (let k = 1; k < 3; k++) { const a = b0 + (b1 - b0) * k / 3; F.caja('losa', a - 0.05, a + 0.05, 0.05, saliente + 0.18, PISO * Math.max(desde, 0) + 0.9, H - 0.5); }
    if (columna && i === tramos.length - 1) F.caja(columna, b1 - 0.2, b1 + 0.2, 0, saliente, 0, H);
  }
  for (let p = Math.max(1, desde); p <= pisos; p++) F.caja('losa', a0 - 0.2, a1 + 0.2, 0, 0.2, p * PISO - 0.2, p * PISO + (p === pisos ? 0 : 0.18));
  if (!desde) F.caja('concreto', a0 - 0.2, a1 + 0.2, 0, 0.1, 0.15, 0.6);
  return tramos;
}

/** Baranda de `alto` 1.05: pasamanos, dos travesaños y postes. */
function baranda(F, a0, a1, d, y, paso = 1.7) {
  F.caja('baranda', a0, a1, d - 0.03, d + 0.03, y + 1.0, y + 1.06);
  for (const h of [0.42, 0.72]) F.caja('baranda', a0, a1, d - 0.015, d + 0.015, y + h, y + h + 0.03);
  for (const [b0] of [...reparte(a0, a1, paso), [a1]]) F.caja('baranda', b0 - 0.025, b0 + 0.025, d - 0.025, d + 0.025, y, y + 1.0);
}

/** Pretil perimetral de una azotea rectangular con albardilla. */
function pretil(z, u0, u1, v0, v1, y, h = 0.8) {
  for (const [a, b, c, d] of [[u0, u1, v0, v0 + 0.2], [u0, u1, v1 - 0.2, v1], [u0, u0 + 0.2, v0 + 0.2, v1 - 0.2], [u1 - 0.2, u1, v0 + 0.2, v1 - 0.2]]) z.caja('muro_claro', a, b, c, d, y, y + h);
  for (const [a, b, c, d] of [[u0 - 0.06, u1 + 0.06, v0 - 0.06, v0 + 0.26], [u0 - 0.06, u1 + 0.06, v1 - 0.26, v1 + 0.06], [u0 - 0.06, u0 + 0.26, v0 + 0.2, v1 - 0.2], [u1 - 0.26, u1 + 0.06, v0 + 0.2, v1 - 0.2]]) z.caja('losa', a, b, c, d, y + h, y + h + 0.08);
}
/** Juntas del impermeabilizante y bajadas de agua. */
function juntasAzotea(z, u0, u1, v0, v1, y, paso = 6) {
  for (const [a] of reparte(u0, u1, paso).slice(1)) z.tapa('imper', a - 0.06, a + 0.06, v0 + 0.3, v1 - 0.3, y + 0.03);
  z.tapa('imper', u0 + 0.3, u1 - 0.3, (v0 + v1) / 2 - 0.06, (v0 + v1) / 2 + 0.06, y + 0.035);
  for (const [a, b] of reparte(u0, u1, paso * 2)) z.cil('negro', (a + b) / 2, v1 - 0.9, 0.16, y, y + 0.06);
}
function tinacos(z, u, v, y, n, enU = true) {
  const L = n * 1.7;
  z.caja('concreto', u - (enU ? 0.85 : 0.9), u - (enU ? 0.85 : 0.9) + (enU ? L : 1.8), v - 0.9, v - 0.9 + (enU ? 1.8 : L), y, y + 0.45);
  for (let k = 0; k < n; k++) { const a = enU ? u + k * 1.7 : u, b = enU ? v : v + k * 1.7; z.cil('tinaco', a, b, 0.62, y + 0.45, y + 1.75); z.cil('tinaco', a, b, 0.28, y + 1.75, y + 1.95); }
}
function aire(z, u, v, y, a = 1.8, f = 1.2, h = 1.1) {
  z.caja('panel', u - a / 2, u + a / 2, v - f / 2, v + f / 2, y + 0.18, y + h); z.cil('lamina_oscura', u, v, Math.min(a, f) * 0.34, y + h, y + h + 0.06);
  for (const s of [-1, 1]) z.caja('concreto_oscuro', u + s * a * 0.35 - 0.1, u + s * a * 0.35 + 0.1, v - f / 2, v + f / 2, y, y + 0.18);
}
function domo(z, u, v, y, a = 1.6) { z.caja('losa', u - a / 2, u + a / 2, v - a / 2, v + a / 2, y, y + 0.35); z.mata('domo', u, v, y + 0.2, a * 0.46, 0.7); }
function cuboEscalera(z, u0, u1, v0, v1, y, lado) {
  z.caja('muro', u0, u1, v0, v1, y, y + 2.5); z.caja('losa', u0 - 0.25, u1 + 0.25, v0 - 0.25, v1 + 0.25, y + 2.5, y + 2.66);
  const F = frente(z, lado, [v1, v0, u1, u0][lado]), a = lado < 2 ? (u0 + u1) / 2 : (v0 + v1) / 2;
  F.placa('puerta_gris', a - 0.5, a + 0.5, 0.03, y + 0.05, y + 2.1);
}
function banca(z, u, v, enU = true) {
  const a = enU ? 0.95 : 0.25, b = enU ? 0.25 : 0.95;
  z.caja('concreto', u - a, u + a, v - b, v + b, 0.42, 0.52);
  for (const s of [-1, 1]) z.caja('concreto_oscuro', u + (enU ? s * 0.7 - 0.1 : -0.2), u + (enU ? s * 0.7 + 0.1 : 0.2), v + (enU ? -0.2 : s * 0.7 - 0.1), v + (enU ? 0.2 : s * 0.7 + 0.1), 0, 0.42);
}
function mesa(z, u, v, sombrilla = null) {
  z.cil('concreto', u, v, 0.55, 0.72, 0.8); z.cil('concreto_oscuro', u, v, 0.14, 0, 0.72);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) z.cil('concreto', u + a * 0.95, v + b * 0.95, 0.2, 0, 0.45);
  if (sombrilla) {
    z.cil('baranda', u, v, 0.04, 0.8, 2.5);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, b = a + Math.PI / 3; z.cara(k % 2 ? sombrilla : 'marco', [u, 2.75, v], [u + 1.5 * Math.cos(b), 2.25, v + 1.5 * Math.sin(b)], [u + 1.5 * Math.cos(a), 2.25, v + 1.5 * Math.sin(a)], [u, 2.75, v]); }
  }
}
function jardinera(z, u0, u1, v0, v1, paso = 1.3) {
  z.caja('concreto', u0, u1, v0, v1, 0, 0.45); z.tapa('tierra', u0 + 0.12, u1 - 0.12, v0 + 0.12, v1 - 0.12, 0.47);
  const enU = u1 - u0 > v1 - v0, r = Math.min(u1 - u0, v1 - v0) * 0.42;
  for (const [i, [a, b]] of reparte(enU ? u0 : v0, enU ? u1 : v1, paso).entries()) { const c = (a + b) / 2; z.mata(i % 2 ? 'mata' : 'mata_oscura', enU ? c : (u0 + u1) / 2, enU ? (v0 + v1) / 2 : c, 0.4, r * (0.85 + (i % 3) * 0.1), 0.8 + (i % 3) * 0.18); }
}
function luminariaBaja(z, u, v) { z.cil('baranda', u, v, 0.06, 0, 3.6); z.cil('marco', u, v, 0.22, 3.6, 3.85); z.cil('baranda', u, v, 0.26, 3.85, 3.92); }
function andador(z, u0, u1, v0, v1, {mat = 'andador', y = 0.155, paso = 2.4, borde = true} = {}) {
  z.tapa(mat, u0, u1, v0, v1, y);
  const enU = u1 - u0 > v1 - v0;
  for (const [a] of reparte(enU ? u0 : v0, enU ? u1 : v1, paso).slice(1)) enU ? z.tapa('junta', a - 0.03, a + 0.03, v0, v1, y + 0.012) : z.tapa('junta', u0, u1, a - 0.03, a + 0.03, y + 0.012);
  if (borde) for (const s of [0, 1]) enU ? z.tapa('junta_clara', u0, u1, s ? v1 - 0.18 : v0, s ? v1 : v0 + 0.18, y + 0.016) : z.tapa('junta_clara', s ? u1 - 0.18 : u0, s ? u1 : u0 + 0.18, v0, v1, y + 0.016);
}
function bicicleta(z, u, v) {
  for (const s of [-0.52, 0.52]) z.caja('negro', u - 0.025, u + 0.025, v + s - 0.33, v + s + 0.33, 0.02, 0.68);
  z.caja('rojo', u - 0.02, u + 0.02, v - 0.5, v + 0.45, 0.5, 0.58); z.caja('negro', u - 0.22, u + 0.22, v + 0.42, v + 0.48, 0.98, 1.02); z.caja('rojo', u - 0.02, u + 0.02, v + 0.41, v + 0.47, 0.55, 0.98); z.caja('negro', u - 0.06, u + 0.06, v - 0.35, v - 0.1, 0.88, 0.94); z.caja('rojo', u - 0.02, u + 0.02, v - 0.26, v - 0.2, 0.55, 0.9);
}

/** Andador con cubierta gris curva entre dos puntos (u, v): vista satelital de diciembre de 2026; alto, postes y curva aproximados. */
function techado(z, [ua, va], [ub, vb], ancho = 4.2, h = 2.75) {
  const L = Math.hypot(ub - ua, vb - va), e = [(ub - ua) / L, (vb - va) / L], n = [-e[1], e[0]], N = 6, P = (s, k) => { const t = Math.PI * k / N; return [ua + e[0] * s - n[0] * Math.cos(t) * ancho / 2, h + Math.sin(t) * ancho * 0.16, va + e[1] * s - n[1] * Math.cos(t) * ancho / 2]; };
  for (let k = 0; k < N; k++) z.cara('techo_gris', P(0, k), P(L, k), P(L, k + 1), P(0, k + 1));
  for (const s of [...reparte(0.2, L - 0.2, 4.5).map(q => q[0]), L - 0.2]) for (const d of [-1, 1]) { const u = ua + e[0] * s + n[0] * d * (ancho / 2 - 0.15), v = va + e[1] * s + n[1] * d * (ancho / 2 - 0.15); z.cil('baranda', u, v, 0.08, 0, h + 0.04); }
  z.cara('empedrado', ...[[0, -1], [L, -1], [L, 1], [0, 1]].map(([s, d]) => [ua + e[0] * s + n[0] * d * ancho / 2, 0.16, va + e[1] * s + n[1] * d * ancho / 2]));
}

/* ───────── Aulas 1 a 4: mismo tipo (barra de 3 niveles, pasillo hacia el patio y retorno con escalera) ───────── */
/**
 * s = +1 si la fachada de ventanas mira a +v; el pasillo queda del lado contrario, que es el del retorno de la huella de OSM.
 * r = extremo del retorno (+1 en u1, −1 en u0). La muesca de la huella queda en el extremo opuesto.
 */
const AULAS = {
  a1: {s: 1, r: 1, muro: 'muro', acento: 'guinda', parasol: 'vertical'},
  a2: {s: -1, r: 1, muro: 'muro', acento: 'ladrillo', parasol: 'horizontal'},
  a3: {s: 1, r: 1, muro: 'muro', acento: 'gris', parasol: 'horizontal'},
  a4: {s: -1, r: 1, muro: 'muro', acento: 'ladrillo', parasol: 'vertical'},
};
const PASILLO = 2.4;

function ejesDe(e) {
  // Ángulo de la arista más larga, llevado al mismo cuadrante que GIRO, y límites de la huella en esos ejes.
  const a = e.poligonos[0].exterior; let mejor = 0, g = GIRO;
  for (let i = 0; i < a.length; i++) {
    const p = a[i], q = a[(i + 1) % a.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l > mejor) { mejor = l; let t = Math.atan2(q[1] - p[1], q[0] - p[0]); while (t > GIRO + Math.PI / 4) t -= Math.PI / 2; while (t < GIRO - Math.PI / 4) t += Math.PI / 2; g = t; }
  }
  const giro = Math.round(g * 1e5) / 1e5, uv = a.map(p => aEjes(p, giro));
  return {giro, uv, u0: Math.min(...uv.map(p => p[0])), u1: Math.max(...uv.map(p => p[0])), v0: Math.min(...uv.map(p => p[1])), v1: Math.max(...uv.map(p => p[1]))};
}
const poligono = (u0, u1, v0, v1, giro) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => aMundo(u, v, giro));

function aulas(e, zonas, {vMuro, vPasillo, uRet, vRet, uMuesca, vMuesca, corto}) {
  // vMuro: fachada de ventanas · vPasillo: borde del pasillo · uRet..u1 y vRet: retorno · uMuesca, vMuesca: muesca del extremo.
  const {giro, u0, u1} = ejesDe(e), c = AULAS[e.id], H = e.pisos * PISO, s = c.s;
  const ord = (a, b) => [Math.min(a, b), Math.max(a, b)];
  const vInt = vPasillo + s * PASILLO, uEsc = uRet + 5.2;               // muro interior del pasillo; la escalera ocupa los primeros 5.2 m del retorno
  const [b0, b1] = ord(vInt, vMuro), [n0, n1] = ord(vInt, vMuesca), [t0, t1] = ord(vInt, vRet), [e0, e1] = ord(vPasillo, vRet);
  e.cuerpo = [
    {poligono: poligono(uMuesca, u1, b0, b1, giro), base: 0, alto: H, azotea: true},
    {poligono: poligono(u0, uMuesca, n0, n1, giro), base: 0, alto: H, azotea: true},
    {poligono: poligono(uEsc, u1, t0, t1, giro), base: 0, alto: H, azotea: true},
    // Losa de azotea sobre pasillo y escalera.
    {poligono: poligono(u0, uEsc, ...ord(vPasillo, vInt), giro), base: H - 0.3, alto: 0.3, azotea: true},
    {poligono: poligono(uRet, uEsc, e0, e1, giro), base: H - 0.3, alto: 0.3, azotea: true},
  ];
  const V = zonas.ventanas.usar(giro, e.id), P = zonas.pasillo.usar(giro, e.id), R = zonas.retorno.usar(giro, e.id), A = zonas.azotea.usar(giro, e.id);
  const ladoV = s > 0 ? 0 : 1, ladoP = s > 0 ? 1 : 0;

  // Fachada de ventanas.
  const FV = frente(V, ladoV, vMuro);
  ventanas(FV, uMuesca + 0.25, u1 - 0.25, {pisos: e.pisos, crujia: 3.55, antepecho: c.acento, parasol: c.parasol, hojas: 3});
  for (const u of [uMuesca + (u1 - uMuesca) * 0.33, uMuesca + (u1 - uMuesca) * 0.67]) { FV.caja('gris', u - 0.06, u + 0.06, 0.16, 0.42, 0.3, H - 0.05); }
  // Muesca: cubo de celosía en el extremo de la huella.
  const FM = frente(V, ladoV, vMuesca);
  for (let y = 1; y < H - 0.5; y += 0.55) FM.caja('losa', u0 + 0.5, uMuesca - 0.4, 0, 0.1, y, y + 0.22);
  FM.placa('vidrio', u0 + 0.5, uMuesca - 0.4, 0.02, 0.9, H - 0.5);
  // Testeros: juntas, zócalo y clave del edificio.
  for (const [lado, w, a, b] of [[3, u0, n0, n1], [2, u1, Math.min(t0, b0), Math.max(t1, b1)]]) {
    const F = frente(V, lado, w);
    F.caja('concreto', a, b, 0, 0.1, 0.15, 0.6);
    for (let p = 1; p < e.pisos; p++) F.caja('losa', a, b, 0, 0.1, p * PISO - 0.18, p * PISO + 0.18);
    for (const [q] of reparte(a, b, 2.8).slice(1)) F.placa('junta_clara', q - 0.03, q + 0.03, 0.02, 0.6, H);
    F.placa(c.acento, b - 0.9 - 2.6, b - 0.9, 0.03, PISO * 2 + 0.3, H - 0.3);
    F.rotulo(corto, b - 0.9 - 1.3, 0.06, PISO * 2.5, 2.2, 1.7, {color: '#fffaf0'});
  }

  // Pasillos abiertos con columnas, baranda, puertas y ventana alta: siete locales por nivel en la guía (x00–x06, x10–x16, x20–x26).
  const FP = frente(P, ladoP, vPasillo), FI = frente(P, ladoP, vInt), uFin = uRet;
  P.caja('concreto', u0, uFin, ...ord(vPasillo, vInt), 0, 0.17);
  for (const [i, [q]] of [...reparte(u0 + 0.2, uFin - 0.2, 3.55), [uFin - 0.2]].entries()) { FP.caja('columna', q - 0.18, q + 0.18, -0.4, -0.04, 0, H - 0.3); if (i % 5 === 2) FP.caja('gris', q + 0.2, q + 0.3, -0.2, -0.1, 0.2, H); }
  for (let p = 0; p < e.pisos; p++) {
    const y = p * PISO, piso = y + (p ? 0 : 0.17);
    if (p) { P.caja('losa', u0, uFin, ...ord(vPasillo, vInt), y - 0.28, y); baranda(FP, u0 + 0.1, uFin - 0.1, -0.22, y); FP.caja('losa', u0, uFin, -0.02, 0.06, y - 0.36, y + 0.14); }
    const locales = reparte(u0 + 0.4, u1 - 0.4, (u1 - u0 - 0.8) / 7);
    for (const [q0, q1] of locales) {
      if (q0 + 1.6 > uFin + 5) continue;
      FI.placa('puerta', q0 + 0.5, q0 + 1.5, 0.05, piso, piso + 2.15); FI.caja('marco', q0 + 0.42, q0 + 1.58, 0, 0.07, piso + 2.15, piso + 2.23);
      for (const g of [q0 + 0.42, q0 + 1.5]) FI.caja('marco', g, g + 0.08, 0, 0.07, piso, piso + 2.15);
      const v0 = q0 + 2.1, v1 = Math.min(q1 - 0.3, uFin + 5);
      if (v1 - v0 > 1) { FI.placa('vidrio_claro', v0, v1, 0.03, y + 1.5, y + 2.55); FI.caja('marco', v0, v1, 0, 0.06, y + 1.42, y + 1.5); for (const [k] of reparte(v0, v1, 1.3).slice(1)) FI.caja('marco', k - 0.03, k + 0.03, 0, 0.06, y + 1.5, y + 2.55); }
      FI.placa(c.acento, q0 + 1.62, q0 + 1.95, 0.05, piso + 1.45, piso + 1.75);
    }
  }

  // Retorno: escalera abierta de dos tramos por nivel y sanitarios con ventana alta (uso ilustrativo).
  const g0 = Math.min(vInt, vRet), g1 = Math.max(vInt, vRet), haciaRet = Math.sign(vRet - vInt);
  const v1 = vInt + haciaRet * (PASILLO + 0.2), v2 = vRet - haciaRet * 1.5, largo = Math.abs(v2 - v1), n = 10;
  R.caja('concreto', uRet, uEsc, g0, g1, 0, 0.17);
  for (let p = 0; p < e.pisos; p++) {
    const y = p * PISO;
    if (p) { R.caja('losa', uRet, uEsc, ...ord(vInt, v1), y - 0.28, y); }
    if (p < e.pisos - 1) {
      const m = y + PISO / 2, h = PISO / 2 / n;
      for (let k = 0; k < n; k++) {
        const q0 = v1 + haciaRet * largo * k / n, q1 = v1 + haciaRet * largo * (k + 1) / n;
        R.caja('concreto', uRet + 0.35, uRet + 2.45, ...ord(q0, q1), Math.max(0.17, y + h * k - 0.12), y + h * (k + 1));
        R.caja('concreto', uRet + 2.75, uEsc - 0.35, ...ord(q0, q1), m + h * (n - 1 - k) - 0.12, m + h * (n - k));
      }
      R.caja('losa', uRet, uEsc, ...ord(v2, vRet), m - 0.22, m);
      // Baranda central inclinada de cada tramo.
      for (const [u, ya, yb] of [[uRet + 2.5, y, m], [uRet + 2.7, m + PISO / 2, m]]) for (const d of [0.55, 1.0]) R.cara('baranda', [u, ya + d, v1], [u, yb + d, v2], [u, yb + d + 0.06, v2], [u, ya + d + 0.06, v1]);
    }
  }
  const FE = frente(R, haciaRet > 0 ? 0 : 1, vRet), FL = frente(R, 3, uRet);
  for (const q of [uRet + 0.18, uEsc - 0.18]) FE.caja('columna', q - 0.18, q + 0.18, -0.4, 0, 0, H - 0.3);
  for (let y = 0.9; y < H - 0.6; y += 0.5) FE.caja('losa', uRet + 0.36, uEsc - 0.36, -0.16, -0.04, y, y + 0.16);
  for (let p = 1; p < e.pisos; p++) baranda(FL, ...ord(v1, v2), -0.1, p * PISO - PISO / 2 + 0.05, 1.6);
  FL.caja('columna', ...ord(vPasillo - haciaRet * 0.02, vPasillo - haciaRet * -0.36), -0.36, 0, 0, H - 0.3);
  const FS = frente(R, haciaRet > 0 ? 0 : 1, vRet);
  for (let p = 0; p < e.pisos; p++) for (const [q0, q1] of reparte(uEsc + 0.6, u1 - 0.6, 1.5)) { FS.placa('vidrio_claro', q0 + 0.15, q1 - 0.15, 0.03, p * PISO + 1.9, p * PISO + 2.6); FS.caja('marco', q0 + 0.1, q1 - 0.1, 0, 0.08, p * PISO + 1.82, p * PISO + 1.9); }
  for (let p = 1; p < e.pisos; p++) FS.caja('losa', uEsc, u1, 0, 0.12, p * PISO - 0.18, p * PISO + 0.18);
  FS.caja('concreto', uEsc, u1, 0, 0.1, 0.15, 0.6);
  FS.placa(c.acento, u1 - 0.75, u1 - 0.2, 0.03, 0.6, H);
  // Rampa corta con pasamanos hacia el pasillo de planta baja.
  FP.cara('concreto', [uRet - 4.2, 0.17, 0], [uRet - 4.2, 0.02, 1.9], [uRet - 2.6, 0.02, 1.9], [uRet - 2.6, 0.17, 0]);
  for (const q of [uRet - 4.25, uRet - 2.55]) { FP.cara('amarillo', [q, 0.9, 0], [q, 0.9, 1.9], [q, 0.96, 1.9], [q, 0.96, 0]); for (const d of [0.1, 1.8]) FP.caja('amarillo', q - 0.03, q + 0.03, d - 0.03, d + 0.03, 0, 0.92); }

  // Azotea: pretil por cuerpo, juntas, cubo de escalera, tinacos, extractores y equipos.
  const [r0, r1] = ord(vPasillo, vMuro);
  pretil(A, uMuesca, u1, r0, r1, H); juntasAzotea(A, uMuesca, u1, r0, r1, H);
  const [m0, m1] = ord(vPasillo, vMuesca); pretil(A, u0, uMuesca, m0, m1, H);
  pretil(A, uRet, u1, ...ord(vRet, vPasillo), H);
  cuboEscalera(A, uRet + 0.6, uEsc - 0.2, ...ord(vPasillo - haciaRet * 1.2, vRet - haciaRet * 1.4), H, 3);
  return {giro, u0, u1, r0, r1, H, A, uRet, uEsc, ord};
}

/* ───────── Arbolado ───────── */
/**
 * Porcentaje de copa por zona que midió la revisión del 23 dic (REVISION_50_ZONAS_2026-12-23.md, columna «Copas Esri»), en su rejilla de 10 × 5.
 * El modelo sólo tenía las copas grandes que se pudieron separar una por una (95 en la referencia, 78 dibujadas).
 */
const COPA_ESRI = [3.6, 14.3, 18.2, 15.1, 23.1, 8.3, 11.1, 0, 0, 0, 1.8, 10.1, 25.4, 35.7, 26.6, 43.4, 20.6, 17.7, 4.1, 8.5, 0, 42.4, 31.3, 29.7, 31.1, 26, 10.9, 14.9, 14.7, 12.1,
  0, 0, 0, 33.7, 24.6, 8.6, 0.8, 24.3, 36.5, 0, 0, 0, 0, 0, 53.3, 32.1, 19.4, 34.6, 0, 0];
const FACTOR_COPA = 0.6;   // la clase «copa» de la imagen también recoge setos y pasto oscuro: se completa sólo hasta el 60 %

/** Árboles ilustrativos: cuántos sale de la cobertura observada por zona; el lugar de cada uno es supuesto (pasto libre de piezas). */
function completarArbolado(maqueta, zonas) {
  const ent = maqueta.entorno, W = 33.38, D = 49.84, x0 = -166.9, z0 = -124.6;
  const huellas = [...maqueta.edificios.map(e => e.poligonos[0].exterior), ...ent.detallesZonas.anexosObservados.map(a => a.poligono)];
  const verdes = [...maqueta.superficies.filter(s => s.tipo === 'jardin').flatMap(s => s.poligonos), ...ent.sueloObservado.pasto];
  const duros = maqueta.superficies.filter(s => s.tipo !== 'jardin').flatMap(s => s.poligonos.map(p => p.exterior));
  const seg = ([px, pz], [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const borde = (p, a) => Math.min(...a.map((q, i) => seg(p, q, a[(i + 1) % a.length])));
  // Piezas exteriores de las zonas: rectángulos en ejes del plantel.
  const piezas = zonas.flatMap(z => z.conjuntos.filter(c => !c.edificio && Math.abs(c.giro - GIRO) < 0.03).flatMap(c => Object.entries(c.piezas).flatMap(([m, t]) => Object.entries(t).flatMap(([k, l]) => l.map(x => x.split(',').map(Number)).map(n =>
    k === 'caja' || k === 'tapa' ? [n[0], n[1], n[2] / 2, n[3] / 2] : k === 'cil' || k === 'mata' ? [n[0], n[1], 0.6, 0.6] : null).filter(Boolean)))));
  let s = 5024; const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, nuevos = [], todos = ent.arbolesObservados.map(p => [p[0], p[1], p[2]]);
  const libre = p => {
    if (!verdes.some(g => puntoEnAnillo(p, g.exterior) && !(g.interiores ?? []).some(h => puntoEnAnillo(p, h)))) return false;
    if (duros.some(a => puntoEnAnillo(p, a) || borde(p, a) < 1.2) || !maqueta.predio.some(a => puntoEnAnillo(p, a) && borde(p, a) > 1.6)) return false;
    if (huellas.some(a => puntoEnAnillo(p, a) || borde(p, a) < 5) || maqueta.caminos.some(c => c.puntos.some((q, k) => k && seg(p, c.puntos[k - 1], q) < 3.4))) return false;
    if (todos.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 4.2) || ent.barda.accesos.some(a => Math.hypot(a.x - p[0], a.z - p[1]) < 6)) return false;
    const [u, v] = aEjes(p); if (u > 25 && u < 33 && v > -58 && v < 24) return false;   // corredor Gobierno–Aulas
    if (u > -13 && u < 14 && v > -57 && v < -3) return false;   // paso central: que no tape escaleras ni accesos
    return !piezas.some(q => Math.abs(u - q[0]) < q[2] + 0.7 && Math.abs(v - q[1]) < q[3] + 0.7) && !ent.mobiliario.luminarias.some(l => Math.hypot(l.x - p[0], l.z - p[1]) < 2.5);
  };
  for (let n = 0; n < 50; n++) {
    if (!COPA_ESRI[n]) continue;
    const ax = x0 + (n % 10) * W, az = z0 + Math.floor(n / 10) * D; let suelo = 0;
    for (let i = 0; i < 16; i++) for (let k = 0; k < 24; k++) { const p = [ax + (i + 0.5) * W / 16, az + (k + 0.5) * D / 24]; if (maqueta.predio.some(a => puntoEnAnillo(p, a)) && !huellas.some(a => puntoEnAnillo(p, a))) suelo += W * D / 384; }
    let falta = suelo * COPA_ESRI[n] / 100 * FACTOR_COPA - todos.filter(t => t[0] >= ax && t[0] < ax + W && t[1] >= az && t[1] < az + D).reduce((m, t) => m + 2.6 * t[2] ** 2, 0);
    for (let k = 0; k < 900 && falta > 12; k++) { const p = [r2(ax + azar() * W), r2(az + azar() * D)]; if (libre(p)) { nuevos.push(p); todos.push([...p, 2.7]); falta -= 20; } }
  }
  return nuevos;
}

/* ───────── Aplicación ───────── */
export function aplicar(maqueta) {
  const porId = id => maqueta.edificios.find(e => e.id === id);
  const ent = maqueta.entorno, zonas = [];
  const GUIA = 'Guía de instalaciones UPIITA (IPN, 2022)', OSM = 'OpenStreetMap', AEREA = 'referencia-aerea.json (Esri World Imagery, revisión del 23 dic 2026)';
  const zona = (id, nombre, limites, condicion, fuente, cambio, falta) => { const z = new Zona(String(id).padStart(2, '0'), nombre, {limites, condicion, fuente, cambio, falta}); zonas.push(z); return z; };

  // El tronco de una copa observada es una estimación: tres quedaban en medio de la entrada peatonal de OSM y se corren al borde (2.5 a 4 m).
  for (const [de, a] of [[[81.0, 59.0], [83.1, 56.6]], [[78.4, 51.8], [75.9, 51.7]], [[78.1, 63.2], [74.5, 65.0]]]) {
    const t = ent.arbolesObservados.find(p => { const [u, v] = aEjes(p); return Math.hypot(u - de[0], v - de[1]) < 0.4; });
    if (t) [t[0], t[1]] = aMundo(...a);
  }

  /* 01–10 · Entrada y explanada */
  const z01 = zona(1, 'Entrada peatonal', [74, 85, 58, 67], 'documentado + ilustrativo', `${OSM} way/1429060882 «Entrada peatonal»; ${GUIA}, símbolo 10`, 'La barda se abre donde OSM y la guía sitúan la entrada; pórtico con cubierta, rejas, torniquetes y rótulo UPIITA.', 'Foto del pórtico real, número de puertas y torniquetes.');
  {
    for (const u of [76.1, 82.6]) z01.caja('muro_claro', u - 0.45, u + 0.45, 61.8, 66.6, 0, 3.7);
    z01.caja('guinda', 75.2, 83.5, 61.2, 67.0, 3.7, 4.15); z01.caja('muro_claro', 75.0, 83.7, 61.0, 67.2, 4.15, 4.32);
    z01.rotulo('UPIITA · IPN', 79.35, 67.03, 3.92, 5.6, 0.42, 0, {color: '#fffaf0'}); z01.rotulo('UPIITA · IPN', 79.35, 61.17, 3.92, 5.6, 0.42, 1, {color: '#fffaf0'});
    for (const u of [77.7, 78.9, 80.1, 81.3]) { z01.caja('lamina', u - 0.12, u + 0.12, 63.6, 64.8, 0.13, 1.1); if (u < 81) for (const a of [0, 1]) z01.caja('lamina_oscura', u + 0.15, u + 0.6, 64.1 + a * 0.15, 64.15 + a * 0.15, 0.55 + a * 0.3, 0.6 + a * 0.3); }
    for (let u = 76.7; u < 82; u += 0.22) if (u < 77.4 || u > 81.5) z01.caja('baranda', u - 0.02, u + 0.02, 66.2, 66.26, 0.1, 2.6);
    z01.caja('baranda', 76.55, 77.45, 66.18, 66.28, 2.55, 2.65); z01.caja('baranda', 81.45, 82.15, 66.18, 66.28, 2.55, 2.65);
    andador(z01, 76.5, 82.1, 52, 66.6, {paso: 1.8});
    for (const [q0, q1] of reparte(76.7, 81.9, 1.3)) z01.tapa('amarillo', q0 + 0.1, q1 - 0.1, 61.0, 61.35, 0.18);
  }
  const z02 = zona(2, 'Vigilancia y rampa de entrada', [82, 89, 55, 66], 'documentado + ilustrativo', `${GUIA}, símbolo de vigilancia; memoria UPIITA 2023, p. 33 (rampas en la entrada principal)`, 'Caseta de vigilancia con ventanilla y rampa con pasamanos junto al acceso.', 'Posición exacta de la caseta y de la rampa.');
  {
    z02.caja('muro_claro', 83.9, 86.9, 58.6, 61.2, 0, 2.7); z02.caja('guinda', 83.5, 87.3, 58.2, 61.6, 2.7, 2.95);
    const F = frente(z02, 3, 83.9); F.placa('vidrio_claro', 59.0, 60.8, 0.03, 1.05, 2.2); F.caja('losa', 58.9, 60.9, 0, 0.35, 0.95, 1.05); F.rotulo('VIGILANCIA', 59.9, 0.05, 2.45, 1.9, 0.32, {color: '#741d3c'});
    const G = frente(z02, 1, 58.6); G.placa('puerta_gris', 85.4, 86.3, 0.03, 0.1, 2.15); G.placa('vidrio_claro', 84.2, 85.1, 0.03, 1.05, 2.1);
    // Rampa al costado del andador: sube a un descanso de 25 cm a la altura de los torniquetes.
    z02.cara('concreto', [80.7, 0.17, 53.6], [82.0, 0.17, 53.6], [82.0, 0.42, 57.0], [80.7, 0.42, 57.0]); z02.caja('concreto', 80.7, 82.0, 57.0, 58.6, 0.1, 0.42);
    for (const u of [80.7, 82.0]) { z02.cara('amarillo', [u, 1.02, 53.6], [u, 1.27, 57.0], [u, 1.33, 57.0], [u, 1.08, 53.6]); z02.cara('concreto_oscuro', [u, 0.1, 53.6], [u, 0.1, 57], [u, 0.42, 57], [u, 0.17, 53.6]); for (const [v, y] of [[53.7, 1.05], [55.3, 1.17], [56.95, 1.3]]) z02.caja('amarillo', u - 0.03, u + 0.03, v - 0.03, v + 0.03, 0.1, y); }
    z02.tapa('azul', 80.85, 81.85, 52.4, 53.3, 0.185);
  }
  const z03 = zona(3, 'Explanada de llegada', [35, 82, 41, 55], 'observado + ilustrativo', `${AEREA}: pavimento continuo entre la entrada y Gobierno`, 'Piso de losas con juntas, punto de reunión, dos módulos largos de techo claro, mesas, bancas, luminarias bajas, jardineras y tablero de avisos.', 'Despiece real del piso y mobiliario.');
  {
    z03.tapa('explanada', 35.5, 81.5, 24.2, 53.8, 0.12);
    for (const [a] of reparte(35.5, 81.5, 4.6).slice(1)) z03.tapa('junta', a - 0.05, a + 0.05, 24.2, 53.8, 0.135);
    for (const [a] of reparte(24.2, 53.8, 4.9).slice(1)) z03.tapa('junta', 35.5, 81.5, a - 0.05, a + 0.05, 0.135);
    // Módulos largos de techo claro (CAE, SAE e IEEE según los rótulos del mapa) y mesas a un lado: vista satelital, diciembre de 2026. Muros supuestos.
    for (const [a, b, c, d, lado] of [[41, 66, 33.6, 39.8, 0], [48, 77.6, 23.4, 29.4, 1]]) {
      z03.caja('muro_claro', a, b, c, d, 0, 2.8); z03.caja('techo_crema', a - 0.3, b + 0.3, c - 0.3, d + 0.3, 2.8, 2.98); const F = frente(z03, lado, lado ? c : d);
      for (const [i, [q0, q1]] of reparte(a + 0.3, b - 0.3, 3.4).entries()) { F.placa(i % 2 ? 'puerta_gris' : 'puerta', q0 + 0.3, q0 + 1.2, 0.04, 0.1, 2.15); F.placa('vidrio_claro', q0 + 1.5, q1 - 0.3, 0.04, 1.0, 2.15); F.caja('marco', q0 + 1.45, q1 - 0.25, 0, 0.08, 0.92, 1.0); }
    }
    for (const [u, v] of [[42, 22.4], [45, 25.6], [42, 28.6], [45.4, 21], [44.8, 30]]) mesa(z03, u, v);
    z03.tapa('verdeazul', 47.6, 50.8, 46.4, 49.6, 0.145); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) z03.cara('raya', [49.2 + i * 0.3, 0.16, 48 + j * 0.3], [49.2 + i * 1.3 - j * 0.45, 0.16, 48 + j * 1.3 + i * 0.45], [49.2 + i * 1.3 + j * 0.45, 0.16, 48 + j * 1.3 - i * 0.45], [49.2 + i * 0.3, 0.16, 48 + j * 0.3]);
    for (const u of [42, 50, 58]) { jardinera(z03, u - 2.2, u + 2.2, 51.3, 52.7); banca(z03, u, 45.6); }
    for (const u of [46, 54, 62, 70]) luminariaBaja(z03, u, 44.8);
    z03.caja('madera', 72.8, 76.2, 44.0, 44.12, 0.9, 2.3); z03.caja('vidrio_claro', 72.95, 76.05, 44.12, 44.16, 1.0, 2.2); for (const u of [72.9, 76.1]) z03.caja('baranda', u - 0.05, u + 0.05, 44.0, 44.1, 0, 2.5); z03.caja('guinda', 72.6, 76.4, 43.7, 44.5, 2.5, 2.6);
  }
  const z04 = zona(4, 'Jardín frente a Gobierno', [37, 91, 4, 23], 'documentado + ilustrativo', `${OSM} way/495296018 (césped)`, 'Seto junto a la banqueta, arbustos y asta bandera; la vista satelital muestra pasto sin senderos.', 'Confirmar si hay asta y por dónde cruzan los senderos.');
  {
        for (const [a, b] of [[40.6, 78.2]]) for (const v of [5.0]) for (const [i, [q0, q1]] of reparte(a, b, 1.5).entries()) z04.mata(i % 2 ? 'mata' : 'mata_oscura', (q0 + q1) / 2, v, 0.02, 0.82, 1.0 + (i % 3) * 0.1);
    for (const [u, v] of [[45, 12], [48.5, 15], [53, 10.5], [68, 14], [72.5, 9.5], [75, 16], [86.5, 10], [88.5, 17]]) { z04.mata('mata', u, v, 0.02, 1.1, 1.5); z04.mata('mata_oscura', u + 1.1, v + 0.7, 0.02, 0.7, 0.9); }
    z04.caja('concreto', 66.6, 69.4, 17.2, 20.0, 0, 0.3); z04.caja('concreto', 67.2, 68.8, 17.8, 19.4, 0.3, 0.6); z04.cil('marco', 68, 18.6, 0.08, 0.6, 12.6);
    for (const [m, a, b] of [['verde', 68.1, 69.1], ['marco', 69.1, 70.1], ['rojo', 70.1, 71.1]]) z04.caja(m, a, b, 18.58, 18.62, 10.7, 12.4);
  }
  const z05 = zona(5, 'Cafetería: fachadas', [57, 77, 53, 66], 'documentado + ilustrativo', `${OSM} way/167558026; ${GUIA}, símbolo 8`, 'Ventanal con barra de atención, toldo, puerta y rótulo en lugar de ventanas genéricas.', 'Foto de la barra y del acceso.');
  const z06 = zona(6, 'Cafetería: terraza y azotea', [57, 77, 47, 64], 'ilustrativo', 'Sin foto; uso de cafetería en la guía', 'Mesas con sombrilla frente al local; campana de cocina, tanque de gas y tinaco en la azotea.', 'Número y lugar de las mesas; equipos de cocina.');
  {
    const e = porId('cafeteria'), {giro, u0, u1, v0, v1} = ejesDe(e), H = 3.6; e.cuerpo = [{poligono: poligono(u0, u1, v0, v1, giro), base: 0, alto: H, azotea: true}];
    z05.usar(giro, 'cafeteria');
    const F = frente(z05, 1, v0); ventanas(F, u0 + 0.3, u0 + 9.8, {pisos: 1, crujia: 2.4, hojas: 2, base: 0.95, alto: 2.45, saliente: 0.15});
    F.placa('puerta', u0 + 10.4, u0 + 12.2, 0.04, 0.12, 2.3); F.caja('marco', u0 + 11.27, u0 + 11.33, 0, 0.08, 0.12, 2.3);
    F.placa('vidrio_claro', u0 + 12.7, u1 - 0.5, 0.03, 1.1, 2.3); F.caja('concreto', u0 + 12.6, u1 - 0.4, 0, 0.5, 1.0, 1.1);
    F.cara('guinda', [u0, 3.0, 0.02], [u1, 3.0, 0.02], [u1, 2.55, 2.1], [u0, 2.55, 2.1]); for (const [a] of reparte(u0, u1, 1.7).slice(1)) F.cara('marco', [a - 0.35, 3.02, 0.03], [a + 0.35, 3.02, 0.03], [a + 0.35, 2.57, 2.11], [a - 0.35, 2.57, 2.11]);
    F.rotulo('CAFETERÍA', (u0 + u1) / 2, 0.08, 3.9, 4.6, 0.5);
    for (const [lado, w, a, b] of [[2, u1, v0, v1], [3, u0, v0, v1], [0, v1, u0, u1]]) { const G = frente(z05, lado, w); G.caja('concreto', a, b, 0, 0.08, 0.1, 0.55); for (const [q0, q1] of reparte(a + 0.8, b - 0.8, 3)) { G.placa('vidrio', q0 + 0.4, q1 - 0.4, 0.03, 1.7, 2.5); G.caja('marco', q0 + 0.35, q1 - 0.35, 0, 0.08, 1.62, 1.7); } }
    const G = frente(z05, 2, u1); G.placa('puerta_gris', v1 - 2.2, v1 - 1.1, 0.05, 0.1, 2.2);
    z06.usar(giro, 'cafeteria'); pretil(z06, u0, u1, v0, v1, H, 0.6); juntasAzotea(z06, u0, u1, v0, v1, H, 5);
    z06.caja('lamina', u1 - 4.4, u1 - 2.8, v1 - 3, v1 - 1.6, H, H + 1.3); z06.cil('lamina', u1 - 3.6, v1 - 2.3, 0.3, H + 1.3, H + 2.6); z06.cil('lamina_oscura', u1 - 3.6, v1 - 2.3, 0.45, H + 2.6, H + 2.75);
    tinacos(z06, u0 + 2.2, v1 - 2.2, H, 1); z06.caja('marco', u0 + 5.4, u0 + 7.6, v1 - 2.6, v1 - 1.7, H + 0.3, H + 1.1); for (const s of [5.7, 7.2]) z06.caja('concreto_oscuro', u0 + s, u0 + s + 0.2, v1 - 2.6, v1 - 1.7, H, H + 0.3); domo(z06, u0 + 11.5, v0 + 3, H);
    z06.usar(GIRO); for (const [i, u] of [59.6, 63.2, 66.8, 70.4].entries()) mesa(z06, u, 50.9, i % 2 ? 'guinda' : 'verde');
  }
  const z07 = zona(7, 'Asociaciones y Open Source', [42, 57, 57, 64.5], 'documentado + ilustrativo', `${OSM} way/167558024 y way/766165690 «Open Source UPIITA-IPN»; ${GUIA}, anexos 01–16`, 'Las dos huellas ya no se enciman: el cuerpo largo termina donde empieza Open Source. Cinco locales con puerta, ventana y cubierta de lámina.', 'Qué asociación ocupa cada local.');
  {
    const largo = porId('osm-way-167558024'), os = porId('osm-way-766165690'), a = ejesDe(largo), b = ejesDe(os);
    b.giro = a.giro; Object.assign(b, (() => { const uv = os.poligonos[0].exterior.map(p => aEjes(p, a.giro)); return {u0: Math.min(...uv.map(p => p[0])), u1: Math.max(...uv.map(p => p[0]))}; })());
    const H = 3.0; largo.cuerpo = [{poligono: poligono(a.u0, b.u0 - 0.02, a.v0, a.v1, a.giro), base: 0, alto: H, azotea: true}]; os.cuerpo = [{poligono: poligono(b.u0, b.u1, a.v0, a.v1, a.giro), base: 0, alto: H + 0.35, azotea: true}];
    for (const [id, q0, q1, alto] of [['osm-way-167558024', a.u0, b.u0, H], ['osm-way-766165690', b.u0, b.u1, H + 0.35]]) {
      z07.usar(a.giro, id); const F = frente(z07, 1, a.v0);
      for (const [i, [s0, s1]] of reparte(q0, q1, id.endsWith('690') ? 4.5 : 2.6).entries()) {
        F.placa(['puerta', 'puerta_gris'][i % 2], s0 + 0.3, s0 + 1.2, 0.04, 0.1, 2.15); F.placa('vidrio_claro', s0 + 1.4, s1 - 0.25, 0.03, 1.05, 2.15); F.caja('marco', s0 + 1.35, s1 - 0.2, 0, 0.08, 0.97, 1.05); F.caja('columna', s0 - 0.08, s0 + 0.08, 0, 0.12, 0, alto);
      }
      F.caja('concreto', q0, q1, 0, 1.2, 0, 0.16); F.cara('lamina', [q0, alto - 0.1, 0], [q1, alto - 0.1, 0], [q1, alto - 0.45, 1.5], [q0, alto - 0.45, 1.5]);
      for (const [s0] of reparte(q0, q1, 0.8).slice(1)) z07.caja('lamina_oscura', s0 - 0.03, s0 + 0.03, a.v0 + 0.1, a.v1 - 0.1, alto, alto + 0.05);
      if (id.endsWith('690')) F.rotulo('OPEN SOURCE', (q0 + q1) / 2, 0.06, 2.6, 3.4, 0.42);
    }
    z07.usar(a.giro); for (const u of [44, 48.5]) banca(z07, u, a.v0 - 2.4);
  }
  const z08 = zona(8, 'Taller Baja SAE', [65, 81, 30, 42], 'documentado + ilustrativo', `${OSM} way/1429062168 (building «Baja SAE»); ${GUIA}, anexos 05 y 06 «Asociación SAE-Minibaja»`, 'Nave ligera con techo a dos aguas, dos cortinas metálicas y un minibaja esquemático al frente.', 'Forma del techo y colores del taller.');
  {
    const e = porId('osm-way-1429062168'), {giro, u0, u1, v0, v1} = ejesDe(e), H = 3.2, vm = (v0 + v1) / 2; e.cuerpo = [{poligono: poligono(u0, u1, v0, v1, giro), base: 0, alto: H, color: '#cfd3d2'}];
    z08.usar(giro, e.id);
    z08.cara('lamina', [u0 - 0.4, H - 0.05, v0 - 0.4], [u1 + 0.4, H - 0.05, v0 - 0.4], [u1 + 0.4, H + 1.3, vm], [u0 - 0.4, H + 1.3, vm]); z08.cara('lamina', [u0 - 0.4, H + 1.3, vm], [u1 + 0.4, H + 1.3, vm], [u1 + 0.4, H - 0.05, v1 + 0.4], [u0 - 0.4, H - 0.05, v1 + 0.4]);
    for (const u of [u0, u1]) z08.cara('panel', [u, H, v0], [u, H, v1], [u, H + 1.28, vm], [u, H, v0]);
    for (const [q] of reparte(u0, u1, 1.5).slice(1)) for (const s of [-1, 1]) { const b = s < 0 ? v0 - 0.4 : v1 + 0.4; z08.cara('lamina_oscura', [q - 0.04, H - 0.02, b], [q + 0.04, H - 0.02, b], [q + 0.04, H + 1.33, vm], [q - 0.04, H + 1.33, vm]); }
    const F = frente(z08, 0, v1); for (const q of [u0 + 1, u0 + 5.6]) { F.placa('lamina_oscura', q, q + 3.8, 0.04, 0.05, 2.7); for (let y = 0.35; y < 2.7; y += 0.3) F.caja('lamina', q, q + 3.8, 0.02, 0.07, y, y + 0.04); F.caja('guinda', q - 0.1, q + 3.9, 0, 0.14, 2.7, 2.85); }
    F.placa('puerta_gris', u1 - 1.8, u1 - 0.8, 0.04, 0.05, 2.1); F.rotulo('BAJA SAE', u0 + 5.2, 0.08, 3.02, 2.6, 0.32);
    // Minibaja: chasis tubular, asiento y cuatro llantas.
    z08.usar(GIRO); const u = 71.2, v = 42.6;
    for (const [a, b] of [[-0.95, -0.62], [-0.95, 0.62], [0.95, -0.62], [0.95, 0.62]]) z08.caja('negro', u + a - 0.28, u + a + 0.28, v + b - 0.13, v + b + 0.13, 0.13, 0.69);
    for (const a of [-0.95, 0.95]) z08.caja('gris', u + a - 0.05, u + a + 0.05, v - 0.62, v + 0.62, 0.36, 0.46);
    z08.caja('rojo', u - 1.0, u + 1.1, v - 0.34, v + 0.34, 0.42, 0.62); z08.caja('negro', u - 0.45, u + 0.1, v - 0.25, v + 0.25, 0.62, 1.05);
    for (const s of [-0.34, 0.34]) { z08.caja('rojo', u - 0.6, u - 0.54, v + s - 0.03, v + s + 0.03, 0.6, 1.55); z08.caja('rojo', u + 0.35, u + 0.41, v + s - 0.03, v + s + 0.03, 0.6, 1.5); z08.caja('rojo', u - 0.6, u + 0.41, v + s - 0.03, v + s + 0.03, 1.5, 1.56); }
    for (const a of [-0.57, 0.38]) z08.caja('rojo', u + a - 0.03, u + a + 0.03, v - 0.34, v + 0.34, 1.5, 1.56);
  }
  const z09 = zona(9, 'Estacionamiento de bicicletas', [86, 106.5, -1.5, 18.5], 'documentado + ilustrativo', `${OSM} way/1429061433; ${GUIA}, símbolo de bicicletas`, 'Armadura bajo la cubierta, bastidores, bicicletas y piso con pasillo.', 'Tipo de bastidor y capacidad.');
  {
    // Huella trapezoidal: filas de bastidores paralelas al lado largo, sólo dentro del polígono.
    const e = porId('bicicletas'), pol = e.poligonos[0].exterior, en = (u, v) => puntoEnAnillo(aMundo(u, v), pol);
    for (const v of [4.5, 9.5, 14.5]) for (let u = 88; u < 105; u += 0.95) if (en(u, v - 1) && en(u, v + 1) && en(u - 0.4, v) && en(u + 0.4, v)) { z09.caja('baranda', u - 0.03, u + 0.03, v - 0.4, v - 0.34, 0.1, 0.85); z09.caja('baranda', u - 0.03, u + 0.03, v + 0.34, v + 0.4, 0.1, 0.85); z09.caja('baranda', u - 0.03, u + 0.03, v - 0.4, v + 0.4, 0.8, 0.86); if (Math.round(u * 7 + v * 3) % 3) bicicleta(z09, u + 0.28, v); }
    for (let u = 89; u < 106; u += 4) for (const v of [2, 7, 12, 17]) if (en(u - 0.3, v) && en(u + 0.3, v) && en(u, v - 0.4) && en(u, v + 0.4)) { z09.caja('baranda', u - 0.09, u + 0.09, v - 0.09, v + 0.09, 0, 3.2); z09.caja('lamina_oscura', u - 1.2, u + 1.2, v - 0.05, v + 0.05, 3.02, 3.2); }
    z09.caja('guinda', 86.4, 86.55, 12.2, 14.6, 1.7, 2.3); for (const v of [12.3, 14.5]) z09.caja('baranda', 86.43, 86.52, v - 0.05, v + 0.05, 0, 1.7); z09.rotulo('BICICLETAS', 86.38, 13.4, 2.0, 2.2, 0.4, 3, {color: '#fffaf0'});
  }
  const z10 = zona(10, 'Borde sur: descanso y barda', [84, 111, 20, 66], 'documentado + ilustrativo', `${GUIA}, símbolos «Punto de reunión» y «Área de fumar»; memoria UPIITA 2023, pp. 25 y 59 (contenedores de madera y colectores de colillas)`, 'Mesas entre los árboles, área de fumar con colector, contenedores de madera para reciclaje y sendero.', 'Lugar exacto de cada servicio en el plano de la guía.');
  {
    andador(z10, 84.4, 86.6, 24, 52); for (const [u, v] of [[91, 30], [96, 34], [91.5, 39], [98, 44], [92, 47.5]]) mesa(z10, u, v);
    for (const [u, v] of [[88.6, 27], [88.6, 36], [88.6, 45]]) banca(z10, u, v, false);
    z10.caja('madera', 87.6, 89.4, 50.2, 51.2, 0, 1.15); z10.caja('verde', 87.55, 88.45, 50.15, 51.25, 1.15, 1.25); z10.caja('azul', 88.55, 89.45, 50.15, 51.25, 1.15, 1.25);
    z10.cil('gris', 95, 38.4, 0.1, 0, 1.1); z10.caja('marco', 94.4, 95.6, 38.36, 38.56, 1.5, 2.0); z10.cil('baranda', 95, 38.6, 0.04, 0, 2.0); z10.rotulo('ÁREA DE FUMAR', 95, 38.47, 1.75, 1.1, 0.24, 0);
    for (let k = 0; k < 9; k++) z10.mata(k % 2 ? 'mata' : 'mata_oscura', 109, 27 + k * 3.6, 0.02, 0.9, 1.3);
  }

  /* 11–18 · Gobierno */
  const eg = porId('eg'), G = ejesDe(eg), HG = eg.pisos * PISO;
  const z11 = zona(11, 'Gobierno: pórtico de acceso', [31, 91, -4, 4], 'documentado + ilustrativo', `${GUIA}, lámina 8 (servicios de planta baja y primer piso); memoria 2023, p. 33 (rampas en las entradas)`, 'Acceso a paño con cancel de vidrio, escalón y nombre del edificio; se quitó el pórtico techado porque desde arriba no se ve.', 'Qué fachada tiene el acceso principal. Foto frontal.');
  const z12 = zona(12, 'Gobierno: fachada suroeste', [31, 91, -4, 0], 'ilustrativo', `Niveles: ${GUIA} y building:levels=2 en OSM`, 'Dos niveles de ventana corrida con parasoles, columnas y antepecho guinda.', 'Foto de la fachada hacia el jardín.');
  const z13 = zona(13, 'Gobierno: fachada sureste', [89, 97, -57, -3], 'ilustrativo + observado', `${AEREA}: pavimento junto a la fachada`, 'Ventanas por oficina, puerta de servicio, banqueta con jardineras y equipos de aire al pie.', 'Foto lateral (la infraestructura del doctorado publica dos vistas laterales).');
  const z14 = zona(14, 'Gobierno: elevador y puente a Aulas 1 y 2', [25, 33, -50, -10], 'documentado + ilustrativo', 'Infraestructura del doctorado UPIITA, fig. 53: «Elevador ubicado en el Edificio de Gobierno que conecta con los edificios 1 y 2»', 'Torre de elevador acristalada y galería de primer piso que une Gobierno con A1 y A2.', 'Forma real de la conexión: la fuente la confirma, pero no la dibuja.');
  const z15 = zona(15, 'Gobierno: auditorio', [70, 91, -58, -36], 'documentado + ilustrativo', `${GUIA}, EG-015; Infraestructura del doctorado (250 personas)`, 'Muros ciegos con costillas, puertas de salida y marquesina propia.', 'En qué esquina está el auditorio.');
  const z16 = zona(16, 'Gobierno: azotea', [31, 91, -57, -3], 'observado + ilustrativo', `${AEREA}: tono claro y paneles solares`, 'Patio central con jardín, pretil, juntas, ductos, equipos, dos casetas y los paneles observados. Se quitaron los tragaluces, que no existen.', 'Lugar de los equipos.');
  const z17 = zona(17, 'Corredor Gobierno–Aulas', [25, 38, -57, 24], 'derivado + observado + ilustrativo', `Hueco de 6 m entre huellas de ${OSM}; ${AEREA}: pavimento`, 'Andador con cubierta gris curva de Gobierno a la explanada (vista satelital), cenefas, guía, bancas y jardineras.', 'Ancho útil y materiales.');
  const z18 = zona(18, 'Patio de servicio tras Gobierno', [31, 92, -68, -57], 'documentado + ilustrativo', `${OSM} way/167558027; ${AEREA}: pavimento entre Gobierno y Pesados`, 'Cuarto de máquinas con rejillas y portón, andador hacia Pesados y contenedores.', 'Uso de la construcción de 70 m².');
  {
    // Patio central con jardín, visto en la vista satelital de diciembre de 2026: el cuerpo se arma con cuatro crujías a su alrededor. Medidas estimadas.
    const PT = [43.7, 61.7, -40.2, -21];
    eg.cuerpo = [[G.u0, PT[0], G.v0, G.v1], [PT[1], G.u1, G.v0, G.v1], [PT[0], PT[1], G.v0, PT[2]], [PT[0], PT[1], PT[3], G.v1]].map(q => ({poligono: poligono(...q, G.giro), base: 0, alto: HG, azotea: true}));
    const pu = 60.5;                                                     // eje del pórtico
    z12.usar(G.giro, 'eg'); const F = frente(z12, 0, G.v1), opc = {pisos: 2, crujia: 3.7, hojas: 3, antepecho: 'guinda', parasol: 'horizontal', saliente: 0.35};
    ventanas(F, G.u0 + 0.3, pu - 7.2, opc); ventanas(F, pu + 7.2, G.u1 - 0.3, opc); ventanas(F, pu - 7.2, pu + 7.2, {...opc, desde: 1, parasol: null, columna: null, antepecho: null, base: 0.5, alto: 2.7, crujia: 2.4, vidrio: 'vidrio_claro'});
    z11.usar(G.giro, 'eg'); const E = frente(z11, 0, G.v1);
    E.placa('vidrio_claro', pu - 6.6, pu + 6.6, 0.03, 0.45, 3.0); for (const [q] of [...reparte(pu - 6.6, pu + 6.6, 1.65), [pu + 6.6]]) E.caja('marco_oscuro', q - 0.05, q + 0.05, 0, 0.12, 0.45, 3.0); E.caja('marco_oscuro', pu - 6.6, pu + 6.6, 0, 0.12, 2.35, 2.45);
    for (const s of [-1.65, 0]) for (const o of [0.7, 0.95]) E.caja('marco', pu + s + o - 0.02, pu + s + o + 0.02, 0.1, 0.18, 1.2, 1.8);
    E.caja('concreto', pu - 7.6, pu + 7.6, 0, 2.4, 0, 0.3); E.caja('concreto_oscuro', pu - 7.6, pu + 7.6, 2.4, 2.75, 0, 0.15);
    // La vista satelital no muestra un pórtico techado: el acceso queda a paño, con cancel de vidrio y banqueta.
    for (const q of [-7.2, 7.2]) E.caja('columna', pu + q - 0.3, pu + q + 0.3, 0, 0.4, 0, HG);
    E.caja('guinda', pu - 5.4, pu + 5.4, 0.1, 0.4, 3.0, 3.75); E.rotulo('EDIFICIO DE GOBIERNO', pu, 0.44, 3.38, 9.5, 0.6, {color: '#fffaf0'});
    for (const s of [-1, 1]) jardinera(z11, pu + s * 6.6 - 0.8, pu + s * 6.6 + 0.8, G.v1 + 0.6, G.v1 + 2.8);

    // Fachadas posterior y poniente: mismas crujías; se interrumpen en el elevador y en el auditorio.
    const po = frente(z18.usar(G.giro, 'eg'), 1, G.v0); ventanas(po, G.u0 + 0.3, 70, {pisos: 2, crujia: 3.6, hojas: 2, base: 1.1, alto: 2.45, antepecho: 'muro_sombra', saliente: 0.22});
    const pw = frente(z14.usar(G.giro, 'eg'), 3, G.u0), ow = {pisos: 2, crujia: 3.6, hojas: 2, base: 1.1, alto: 2.45, antepecho: 'guinda', saliente: 0.18}; ventanas(pw, G.v0 + 0.3, -34.6, ow); ventanas(pw, -25.4, G.v1 - 0.3, ow);
    pw.placa('puerta', -33.6, -31.9, 0.04, PISO, PISO + 2.3); pw.placa('puerta', -28.2, -26.4, 0.04, 0.12, 2.4); pw.caja('losa', -28.6, -26, 0, 0.9, 2.55, 2.7);
    z13.usar(G.giro, 'eg'); const O = frente(z13, 2, G.u1); ventanas(O, -34.5, G.v1 - 0.3, {pisos: 2, crujia: 3.5, hojas: 2, base: 1.1, alto: 2.45, antepecho: 'muro_sombra', saliente: 0.22});
    O.placa('puerta_gris', -36.6, -34.9, 0.04, 0.12, 2.3); O.caja('losa', -37, -34.6, 0, 1.3, 2.5, 2.65);
    for (const v of [-29, -18.5, -8]) { O.caja('panel', v - 0.6, v + 0.6, 0.35, 0.95, 0.15, 1.0); O.caja('panel', v - 0.45, v + 0.45, 0.05, 0.4, PISO + 0.25, PISO + 0.85); }
    z13.usar(GIRO); andador(z13, 92.4, 94.6, -56, -2); for (const v of [-50, -36, -23, -9]) { banca(z13, 95.6, v, false); }
    for (let v = -52; v < -4; v += 6) z13.mata('mata', 97, v, 0.02, 0.8, 1.1);

    // Elevador y galería.
    z14.usar(GIRO); const a = 26.4, b = 30.8;
    z14.caja('columna', 28.4, 31.0, -31.4, -28.6, 0, 0.2); for (const [u, v] of [[28.5, -31.3], [30.9, -31.3], [28.5, -28.7], [30.9, -28.7]]) z14.caja('baranda', u - 0.1, u + 0.1, v - 0.1, v + 0.1, 0.2, 9.2);
    z14.caja('vidrio_claro', 28.6, 30.8, -31.2, -28.8, 0.2, 9.0); z14.caja('guinda', 28.3, 31.1, -31.5, -28.5, 9.0, 9.5); for (const y of [3.3, 6.6]) z14.caja('baranda', 28.45, 30.95, -31.35, -28.65, y, y + 0.18);
    z14.caja('lamina', 28.52, 28.58, -30.6, -29.4, 0.2, 2.4); z14.rotulo('ELEVADOR', 28.25, -30, 2.75, 1.9, 0.34, 3);
    z14.caja('losa', a, 28.4, -50.6, -8.8, PISO - 0.28, PISO); z14.caja('losa', 28.4, b, -34, -31.4, PISO - 0.28, PISO);
    z14.caja('lamina', a - 0.2, 28.6, -50.8, -8.6, PISO + 2.7, PISO + 2.84);
    z14.caja('losa', 24.9, a, -50.6, -48.6, PISO - 0.28, PISO); z14.caja('losa', 24.9, a, -11.0, -8.8, PISO - 0.28, PISO);
    const B1 = frente(z14, 3, a), B2 = frente(z14, 2, 28.4); baranda(B1, -48.6, -11.0, -0.08, PISO); baranda(B2, -50.6, -34, -0.08, PISO); baranda(B2, -28.6, -8.8, -0.08, PISO);
    for (const [v] of [...reparte(-50.2, -9.2, 6.8), [-9.2]]) for (const u of [a + 0.15, 28.25]) z14.caja('baranda', u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0, PISO + 2.7);

    // Auditorio: esquina este.
    z15.usar(G.giro, 'eg'); const Au = frente(z15, 2, G.u1), An = frente(z15, 1, G.v0);
    for (const [Fx, q0, q1] of [[Au, G.v0 + 0.2, -38], [An, 70.5, G.u1 - 0.2]]) { for (const [q] of [...reparte(q0, q1, 0.95), [q1]]) Fx.caja('muro_sombra', q - 0.12, q + 0.12, 0, 0.22, 0.6, HG); Fx.caja('concreto', q0, q1, 0, 0.12, 0.1, 0.6); Fx.caja('guinda', q0, q1, 0.22, 0.3, HG - 0.9, HG - 0.5); }
    for (const q of [74, 84]) { An.placa('puerta', q - 0.95, q + 0.95, 0.27, 0.12, 2.35); An.caja('marco', q - 0.03, q + 0.03, 0.24, 0.32, 0.12, 2.35); An.caja('verde', q - 0.5, q + 0.5, 0.25, 0.33, 2.5, 2.75); }
    An.caja('losa', 72.3, 85.7, 0, 1.8, 2.95, 3.12); An.rotulo('AUDITORIO', 79, 0.33, HG - 1.6, 5.4, 0.75);

    // Los paneles observados están en u 56–62, v −50…−43.
    { const q = ent.detallesZonas.equiposAzoteaExtra.find(x => x.tipo === 'panel' && x.edificioId === 'eg'); if (q) { const [x, z] = aMundo(59, -46.4, G.giro); Object.assign(q, {x, z, ancho: 6.4, fondo: 1.6}); } }
    // Azotea.
    z16.usar(G.giro, 'eg'); pretil(z16, G.u0, G.u1, G.v0, G.v1, HG, 0.9); for (const [a, b] of [[G.u0, PT[0]], [PT[1], G.u1]]) juntasAzotea(z16, a, b, G.v0, G.v1, HG, 7); for (const v of [-43.5, -16.5]) z16.tapa('imper', G.u0 + 0.3, G.u1 - 0.3, v - 0.06, v + 0.06, HG + 0.036);
    // Patio central: pretil, ventanas a los cuatro lados y jardín con jardinera, plantas altas y andador.
    for (const [a, b, c, d] of [[PT[0] - 0.25, PT[1] + 0.25, PT[2] - 0.25, PT[2]], [PT[0] - 0.25, PT[1] + 0.25, PT[3], PT[3] + 0.25], [PT[0] - 0.25, PT[0], PT[2], PT[3]], [PT[1], PT[1] + 0.25, PT[2], PT[3]]]) z16.caja('losa', a, b, c, d, HG, HG + 0.9);
    for (const [lado, w, a, b] of [[0, PT[2], PT[0], PT[1]], [1, PT[3], PT[0], PT[1]], [2, PT[0], PT[2], PT[3]], [3, PT[1], PT[2], PT[3]]]) ventanas(frente(z16, lado, w), a + 0.2, b - 0.2, {pisos: 2, crujia: 3.6, hojas: 3, base: 0.9, alto: 2.5, antepecho: 'muro_sombra', saliente: 0.2});
    z16.tapa('andador', PT[0], PT[1], PT[2], PT[3], 0.14); for (const [a, b, c, d] of [[46.4, 52.6, -37.6, -31.4], [53.8, 59.2, -36.8, -28.4], [46.6, 52.4, -29.6, -23.6]]) { z16.caja('concreto', a, b, c, d, 0.1, 0.45); z16.tapa('mata_oscura', a + 0.2, b - 0.2, c + 0.2, d - 0.2, 0.47); for (let k = 0; k < 6; k++) z16.mata(k % 2 ? 'mata' : 'mata_oscura', a + 1 + (k % 3) * (b - a - 2) / 2, c + 1.2 + (k % 2) * (d - c - 2.4), 0.45, 0.9, 1.2 + (k % 3) * 0.9); }
    // Ductos y equipos entre el patio y el lado oriente, y dos casetas alargadas (vista satelital).
    for (const v of [-37.5, -34, -30.5, -27, -23.5]) { z16.caja('lamina_oscura', 64.6, 71.4, v - 0.35, v + 0.35, HG + 0.3, HG + 1.0); aire(z16, 66, v + 1.6, HG, 1.8, 1.4, 1.3); aire(z16, 70, v + 1.6, HG, 1.8, 1.4, 1.3); } z16.caja('lamina_oscura', 67.6, 68.4, -40, -22, HG + 0.3, HG + 1.1);
    for (const v of [-45.6, -17.6]) { z16.caja('muro', 65.4, 73.2, v - 1.2, v + 1.2, HG, HG + 2.2); z16.caja('losa', 65.1, 73.5, v - 1.5, v + 1.5, HG + 2.2, HG + 2.36); }
    cuboEscalera(z16, 34, 38.6, -12.5, -8.5, HG, 2); tinacos(z16, 34.8, -52, HG, 4);
    z16.cil('baranda', 36.3, -10.5, 0.05, HG + 2.6, HG + 7); z16.cil('baranda', 36.3, -10.5, 0.3, HG + 5.4, HG + 5.5);

    z17.usar(GIRO); andador(z17, 26.6, 29.4, -56.5, 4.2, {paso: 2.0}); andador(z17, 32.7, 37.2, -1, 24.2, {paso: 2.0}); andador(z17, 29.4, 32.7, 1.6, 4.2, {borde: false}); z17.tapa('andador', 37.2, 90, 1.8, 4.0, 0.15);
    z17.tapa('amarillo', 27.85, 28.05, -56, 3.8, 0.175); for (const v of [7, 13, 19]) { banca(z17, 39.6, v + 1.5, false); }
    techado(z17, [30.6, -5], [38.2, 57], 4.4);
    for (const v of [-44, -22, -4]) jardinera(z17, 25.3, 26.2, v - 2, v + 2, 1.1);

    const e = porId('osm-way-167558027'), q = ejesDe(e), H = 3.4; e.cuerpo = [{poligono: poligono(q.u0, q.u1, q.v0, q.v1, q.giro), base: 0, alto: H, azotea: true}]; z18.usar(q.giro, e.id);
    pretil(z18, q.u0, q.u1, q.v0, q.v1, H, 0.45); const S = frente(z18, 2, q.u1), S2 = frente(z18, 1, q.v0); S.placa('lamina_oscura', q.v0 + 1, q.v0 + 4, 0.04, 0.1, 2.6); S.caja('marco', q.v0 + 2.47, q.v0 + 2.53, 0, 0.08, 0.1, 2.6);
    for (let y = 0.8; y < 2.5; y += 0.22) { S.caja('lamina', q.v0 + 5, q.v1 - 0.8, 0, 0.08, y, y + 0.1); S2.caja('lamina', q.u0 + 1, q.u1 - 1, 0, 0.08, y, y + 0.1); } S.caja('amarillo', q.v0 + 0.9, q.v0 + 4.1, 0, 0.1, 2.6, 2.75);
    z18.cil('lamina_oscura', q.u0 + 2, q.v0 + 2, 0.3, H, H + 1.6); aire(z18, q.u0 + 5, q.v1 - 3, H);
    z18.usar(GIRO); andador(z18, 44, 86.6, -61.6, -59.4); andador(z18, 63, 66.4, -82, -61.6); for (const u of [46, 48, 50]) { z18.caja(u === 48 ? 'azul' : 'verde', u - 0.8, u + 0.8, -65.2, -64.0, 0.15, 1.35); z18.caja('negro', u - 0.85, u + 0.85, -65.3, -63.9, 1.35, 1.45); }
  }

  /* 19–23 · Laboratorios Pesados */
  const ep = porId('ep'), E = ejesDe(ep), HE = ep.pisos * PISO + 0.0;
  const z19 = zona(19, 'Pesados: acceso y fachada a Gobierno', [28, 81, -84, -78], 'documentado + ilustrativo', `${GUIA}, lámina 9 («Control de accesos», EP-01 a EP-09); 2 942 m² en IPN C-041/2022, que coincide con dos niveles de la huella (1 470 m² cada uno)`, 'Fachada de panel con vestíbulo acristalado, marquesina, control de accesos y ventanas por laboratorio.', 'Foto de la fachada inaugurada en 2022.');
  const z20 = zona(20, 'Pesados: portones de taller', [28, 81, -118, -111], 'documentado + ilustrativo', 'Uso de manufactura y robótica industrial (EP-01 a EP-03) en la guía', 'Tres portones enrollables con topes, ventana alta y patio de maniobras.', 'Número y lado de los portones.');
  const z21 = zona(21, 'Pesados: testeros y salida de emergencia', [27, 82, -112, -83], 'documentado + ilustrativo', `${GUIA}, lámina 9: «SALIDA DE EMERGENCIA» y sanitarios`, 'Muros de tablero terracota con franjas claras y nombre de la unidad en letras claras, como en dos fotos de prensa; escalera metálica de emergencia. Sin copiar el escudo.', 'En cuál testero está el nombre y en qué extremo la salida.');
  const z22 = zona(22, 'Pesados: azotea', [28, 81, -112, -83], 'observado + ilustrativo', `${AEREA}: tono claro`, 'Un tragaluz cuadrado, extractores de taller y equipos de aire. Se quitaron cuatro tragaluces corridos, que no se ven desde arriba.', 'Equipos reales.');
  const z23 = zona(23, 'Jardín oriente', [80, 111, -140, -57], 'documentado + observado + ilustrativo', `${OSM} way/495296018; árboles y pavimento de ${AEREA}`, 'Sendero, arbustos en la barda y bancas entre los árboles observados.', 'Trazo real del sendero.');
  {
    ep.cuerpo = [{poligono: poligono(E.u0, E.u1, E.v0, E.v1, E.giro), base: 0, alto: HE, azotea: true, color: '#bb7a60'}];
    const cu = 64.6; z19.usar(E.giro, 'ep'); const F = frente(z19, 0, E.v1);
    ventanas(F, E.u0 + 0.3, cu - 5, {pisos: 2, crujia: 4.9, hojas: 4, base: 0.9, alto: 2.75, marco: 'marco_oscuro', columna: 'terracota', saliente: 0.25, antepecho: 'franja_clara'}); ventanas(F, cu + 5, E.u1 - 0.3, {pisos: 2, crujia: 4.9, hojas: 4, base: 0.9, alto: 2.75, marco: 'marco_oscuro', columna: 'terracota', saliente: 0.25, antepecho: 'franja_clara'});
    F.placa('vidrio_claro', cu - 4.6, cu + 4.6, 0.04, 0.15, HE - 0.4); for (const [q] of [...reparte(cu - 4.6, cu + 4.6, 1.53), [cu + 4.6]]) F.caja('marco_oscuro', q - 0.05, q + 0.05, 0, 0.14, 0.15, HE - 0.4); for (const y of [2.4, 3.4, 5]) F.caja('marco_oscuro', cu - 4.6, cu + 4.6, 0, 0.12, y, y + 0.08);
    F.caja('guinda', cu - 5.4, cu + 5.4, 0, 3.2, 3.05, 3.35); for (const s of [-4.8, 4.8]) F.cil('gris', cu + s, 2.8, 0.14, 0.1, 3.05); F.caja('concreto', cu - 5.4, cu + 5.4, 0, 3.4, 0, 0.16);
    F.rotulo('LABORATORIOS PESADOS', cu, 3.24, 3.2, 7.6, 0.26, {color: '#fffaf0'}); for (const s of [-1, 0.5]) F.caja('lamina', cu + s, cu + s + 0.25, 2.0, 2.9, 0.16, 1.15);
    z20.usar(E.giro, 'ep'); const N = frente(z20, 1, E.v0);
    ventanas(N, E.u0 + 0.3, E.u1 - 0.3, {pisos: 2, crujia: 5.6, hojas: 5, base: 0.8, alto: 2.6, marco: 'marco_oscuro', columna: 'terracota', saliente: 0.25, antepecho: 'franja_clara', desde: 1}); N.caja('concreto', E.u0, E.u1, 0, 0.12, 0.1, 0.6);
    for (const [i, [q0, q1]] of reparte(E.u0 + 0.3, E.u1 - 0.3, 5.6).entries()) if (i % 2 === 0 && q0 > 40) { N.placa('lamina_oscura', q0 + 0.7, q1 - 0.7, 0.14, 0.08, 3.0); for (let y = 0.4; y < 3; y += 0.34) N.caja('lamina', q0 + 0.7, q1 - 0.7, 0.12, 0.18, y, y + 0.05); N.caja('amarillo', q0 + 0.55, q0 + 0.7, 0.1, 0.32, 0.05, 1.1); N.caja('amarillo', q1 - 0.7, q1 - 0.55, 0.1, 0.32, 0.05, 1.1); N.caja('gris', q0 + 0.5, q1 - 0.5, 0, 0.45, 3.0, 3.18); } else { N.placa('vidrio', q0 + 0.6, q1 - 0.6, 0.04, 1.9, 2.8); N.caja('marco_oscuro', q0 + 0.55, q1 - 0.55, 0, 0.1, 1.82, 1.9); }
    z20.usar(GIRO); z20.tapa('concreto', 42, 79, -118.5, -113.6, 0.1); for (const [a] of reparte(42, 79, 5.4).slice(1)) z20.tapa('junta', a - 0.04, a + 0.04, -118.5, -113.6, 0.115); z20.tapa('amarillo', 42.4, 78.6, -118.28, -118.12, 0.12);
    z21.usar(E.giro, 'ep');
    for (const [lado, w] of [[2, E.u1], [3, E.u0]]) { const T = frente(z21, lado, w); for (const [q] of reparte(E.v0, E.v1, 2.4).slice(1)) T.placa('terracota', q - 0.04, q + 0.04, 0.02, 0.6, HE); T.caja('concreto', E.v0, E.v1, 0, 0.1, 0.1, 0.6); for (let y = 1; y < HE; y += 0.95) T.caja('franja_clara', E.v0, E.v1, 0, 0.05, y, y + 0.09); if (lado === 2) { T.rotulo('UNIDAD PROFESIONAL INTERDISCIPLINARIA', E.v0 + 16.4, 0.12, HE - 0.75, 13.5, 0.62, {color: '#f3ece4'}); T.rotulo('EN INGENIERÍA Y TECNOLOGÍAS AVANZADAS', E.v0 + 16.4, 0.12, HE - 1.45, 13.5, 0.62, {color: '#f3ece4'}); T.rotulo('UPIITA · IPN', E.v0 + 6.4, 0.12, HE - 1.1, 3.6, 0.6, {color: '#f3ece4'}); } else { T.placa('guinda', E.v1 - 5.6, E.v1 - 1.2, 0.04, HE - 3.1, HE - 0.6); T.rotulo('EP', E.v1 - 3.4, 0.08, HE - 1.85, 3.4, 2.1, {color: '#fffaf0'}); } }
    { const T = frente(z21, 2, E.u1), v = -103; T.placa('puerta', v - 0.9, v + 0.9, 0.05, 0.1, 2.3); T.placa('puerta', v - 0.6, v + 0.6, 0.05, PISO, PISO + 2.2); T.caja('verde', v - 0.8, v + 0.8, 0.03, 0.12, 2.45, 2.8); T.rotulo('SALIDA DE EMERGENCIA', v, 0.14, 2.62, 1.5, 0.22, {color: '#ffffff'});
      T.caja('lamina_oscura', v - 0.8, v + 1.0, 0, 1.5, PISO - 0.1, PISO); const n = 17; for (let k = 0; k < n; k++) T.caja('lamina_oscura', v + 1.0 + k * 0.29, v + 1.0 + (k + 1) * 0.29, 0.2, 1.4, PISO - (k + 1) * 0.2, PISO - (k + 1) * 0.2 + 0.05);
      for (const d of [0.2, 1.4]) { T.cara('baranda', [v + 1, PISO + 1, d], [v + 1 + n * 0.29, 1, d], [v + 1 + n * 0.29, 1.06, d], [v + 1, PISO + 1.06, d]); T.cara('baranda', [v + 1, PISO - 0.2, d], [v + 1 + n * 0.29, 0, d], [v + 1 + n * 0.29, 0.14, d], [v + 1, PISO, d]); for (let k = 0; k <= n; k += 4) { const y = PISO - k * 0.2; T.caja('baranda', v + 1 + k * 0.29 - 0.025, v + 1 + k * 0.29 + 0.025, d - 0.025, d + 0.025, Math.max(0, y), y + 1); } } baranda(T, v - 0.8, v + 1.0, 1.45, PISO, 0.9); for (const q of [v - 0.7, v + 0.9]) T.caja('baranda', q - 0.05, q + 0.05, 1.35, 1.45, 0, PISO); }
    z22.usar(E.giro, 'ep'); pretil(z22, E.u0, E.u1, E.v0, E.v1, HE, 0.7); juntasAzotea(z22, E.u0, E.u1, E.v0, E.v1, HE, 6.4);
    z22.caja('losa', 59.6, 64.4, -93.4, -89, HE, HE + 0.35); z22.caja('vidrio', 59.9, 64.1, -93.1, -89.3, HE + 0.35, HE + 0.5); // un solo tragaluz (vista satelital)
    for (const u of [40.5, 49.5, 58.5]) { z22.cil('lamina', u, E.v0 + 8.5, 0.45, HE, HE + 0.7); z22.mata('lamina', u, E.v0 + 8.5, HE + 0.6, 0.62, 0.8); }
    for (const u of [36, 40, 44]) aire(z22, u, E.v1 - 5, HE, 2.6, 1.9, 1.5); z22.caja('lamina', 34, 46, E.v1 - 8, E.v1 - 7.2, HE + 0.35, HE + 1.0); for (const u of [35, 40, 45]) z22.caja('concreto_oscuro', u - 0.12, u + 0.12, E.v1 - 7.9, E.v1 - 7.3, HE, HE + 0.35); cuboEscalera(z22, 71, 76, E.v1 - 7, E.v1 - 3, HE, 3); tinacos(z22, 72, E.v0 + 5, HE, 3); for (let u = 50; u < 70; u += 1.1) z22.tapa('gris', u, u + 0.9, E.v1 - 6, E.v1 - 5, HE + 0.06);
    z23.usar(GIRO); andador(z23, 84.4, 86.6, -118, -57.5); for (const v of [-70, -84, -98, -112]) banca(z23, 88, v, false); for (let k = 0; k < 14; k++) z23.mata(k % 3 ? 'mata' : 'mata_oscura', 100 + (k % 4) * 1.7, -114 + k * 5.2, 0.02, 0.9 + (k % 3) * 0.2, 1.3 + (k % 2) * 0.4); for (const v of [-77, -105]) luminariaBaja(z23, 83.6, v);
  }

  /* 24–28 · Aulas 2 y borde norte */
  const z24 = zona(24, 'Borde noreste entre barda y Aulas 2', [-42, 33, -95, -71], 'documentado + observado + ilustrativo', `${OSM} (césped); árboles de ${AEREA}`, 'Sendero de servicio, arbustos en la barda, registros y luminarias.', 'Si el sendero existe.');
  { andador(z24, -34, 26, -75.6, -74.0, {paso: 2}); for (let u = -30; u < 26; u += 4.2) { const vb = -85.4 + (u + 24) * -0.53; z24.mata(Math.round(u) % 2 ? 'mata' : 'mata_oscura', u, vb + 2.6, 0.02, 1.0, 1.5); } for (const u of [-22, -2, 18]) { luminariaBaja(z24, u, -77); z24.tapa('gris', u + 5, u + 6.2, -77.6, -76.4, 0.08); } }
  const z25 = zona(25, 'Aulas 2: fachada exterior', [-38, 25, -72, -67], 'documentado + ilustrativo', `${GUIA}, lámina 3: tres niveles y claves A-200 a A-226`, 'Crujías con columnas, parasoles horizontales y antepecho de tabique; testeros con la clave A2.', 'Foto de la fachada a la barda.');
  const z26 = zona(26, 'Aulas 2: pasillos', [-38, 25, -59, -56], 'derivado + ilustrativo', `${GUIA}: siete claves por nivel; el pasillo se pone del lado del retorno de la huella de ${OSM}`, 'Pasillos abiertos en tres niveles con baranda, columnas y siete puertas por piso.', 'Confirmar de qué lado corre el pasillo.');
  const z27 = zona(27, 'Aulas 2: retorno y escalera', [12, 26, -57, -48], 'derivado + ilustrativo', `Retorno de 12 × 8 m en la huella de ${OSM}`, 'Escalera de dos tramos visible, celosía y sanitarios.', 'Lugar de escaleras y sanitarios.');
  const z28 = zona(28, 'Aulas 2: azotea', [-38, 25, -71, -48], 'observado + ilustrativo', `${AEREA}: paneles solares en el extremo noroeste`, 'Pretil, juntas, cubo de escalera, tinacos y equipos de las salas de cómputo.', 'Equipos reales.');
  const z29 = zona(29, 'Patio entre Aulas 2 y Laboratorios', [-38, 13, -56, -42], 'documentado + observado + ilustrativo', `Jardín ${OSM} way/167703322; pavimento observado en u −15…5`, 'Andador central con adoquín, jardineras, bancas y setos en el jardín.', 'Despiece del piso.');
  {
    const a = aulas(porId('a2'), {ventanas: z25, pasillo: z26, retorno: z27, azotea: z28}, {vMuro: -71.1, vPasillo: -56.35, uRet: 12.6, vRet: -48.3, uMuesca: -34.45, vMuesca: -67.7, corto: 'A2'}), {A, H} = a;
    tinacos(A, 18, -60, H, 3); for (const u of [-18, -13, -8, 2]) aire(A, u, -66.5, H); 
    z29.usar(GIRO); z29.tapa('andador', -11.6, -3.8, -54.4, -44.5, 0.14); for (const [u0, u1] of [[-9.6, -5.8]]) { z29.tapa('adoquin', u0, u1, -54.4, -44.5, 0.155); for (const [v] of reparte(-54.4, -44.5, 0.9).slice(1)) z29.tapa('adoquin_b', u0, u1, v - 0.04, v + 0.04, 0.168); }
    jardinera(z29, -14.6, -13.4, -47.6, -45.0); for (const v of [-53.2, -45.8]) banca(z29, -3.0, v, false); for (const [i, [q0, q1]] of reparte(-1.6, 11.6, 1.5).entries()) z29.mata(i % 2 ? 'mata' : 'mata_oscura', (q0 + q1) / 2, -45.6, 0.02, 0.75, 0.95); andador(z29, -36, -11.6, -51.9, -50.3); luminariaBaja(z29, -12.4, -53.6); luminariaBaja(z29, -24, -53);
  }

  /* 30–34 · Laboratorios 1 (edificio central) */
  const lc = porId('lc'), L = ejesDe(lc), HL = lc.pisos * PISO, uc = -6.2;
  const z30 = zona(30, 'Laboratorios 1: fachada noreste', [-49, 6, -44, -42], 'documentado + ilustrativo', `${GUIA}, láminas 6 y 7: tres niveles (LC-100 a LC-133)`, 'Ventanal de laboratorio por crujía con columnas y antepecho de tabique; acceso con marquesina.', 'Foto de la fachada.');
  const z31 = zona(31, 'Laboratorios 1: fachada suroeste', [-53, 6, -17, -15], 'documentado + ilustrativo', `${GUIA}, láminas 6 y 7`, 'Ventanas con parteluces verticales, acceso con marquesina y rótulo.', 'Foto de la fachada.');
  const z32 = zona(32, 'Laboratorios 1: testero y biblioteca', [3, 14, -44, -15], 'documentado + ilustrativo', `${GUIA}: Biblioteca LC-104 y LC-106 a 109; pavimento observado al pie`, 'Ventanal de doble módulo para la biblioteca, clave LC y andador lateral.', 'De qué lado da la biblioteca.');
  const z33 = zona(33, 'Laboratorios 1: azotea', [-53, 6, -43, -17], 'observado + ilustrativo', `${AEREA}: un equipo de aire`, 'Volumen bajo alargado con equipos en hilera, extractores de química, tinacos y antenas. Se quitaron los tragaluces, que no se ven desde arriba.', 'Equipos reales.');
  const z34 = zona(34, 'Patio entre Laboratorios y Aulas 1', [-39, 14, -17, -3], 'documentado + observado + ilustrativo', `Jardines ${OSM} way/167703324 y way/167703327; paso pavimentado observado entre ellos`, 'Paso central de adoquín, setos en los bordes de los dos jardines, bancas y luminarias.', 'Despiece del piso.');
  {
    // Cuerpo rectangular; el lado poniente se une a Aulas 4.
    lc.cuerpo = [{poligono: poligono(-48.9, L.u1, L.v0, L.v1, L.giro), base: 0, alto: HL, azotea: true}, {poligono: poligono(L.u0, -48.9, L.v0 + 0.5, L.v1, L.giro), base: 0, alto: HL, azotea: true}];
    z30.usar(L.giro, 'lc'); const N = frente(z30, 1, L.v0), S = frente(z31.usar(L.giro, 'lc'), 0, L.v1);
    for (const [F, op] of [[N, {antepecho: 'ladrillo', parasol: null}], [S, {antepecho: 'muro_sombra', parasol: 'vertical'}]]) {
      const ini = F === N ? -48.6 : L.u0 + 0.3; ventanas(F, ini, uc - 4, {pisos: 3, crujia: 4.2, hojas: 4, base: 0.95, alto: 2.65, ...op}); ventanas(F, uc + 4, L.u1 - 0.3, {pisos: 3, crujia: 4.2, hojas: 4, base: 0.95, alto: 2.65, ...op});
      // Acceso: cancel de tres niveles y marquesina.
      F.placa('vidrio_claro', uc - 3.6, uc + 3.6, 0.04, 0.17, HL - 0.6); for (const [q] of [...reparte(uc - 3.6, uc + 3.6, 1.2), [uc + 3.6]]) F.caja('marco', q - 0.04, q + 0.04, 0, 0.12, 0.17, HL - 0.6); for (const y of [2.4, PISO, 5.1, PISO * 2, 8.5]) F.caja('marco', uc - 3.6, uc + 3.6, 0, 0.12, y, y + 0.1);
      F.caja('muro_claro', uc - 4.3, uc - 3.7, 0, 0.6, 0, HL + 0.6); F.caja('muro_claro', uc + 3.7, uc + 4.3, 0, 0.6, 0, HL + 0.6); F.caja('guinda', uc - 4.6, uc + 4.6, 0, 2.4, 2.85, 3.15); for (const q of [-4.2, 4.2]) F.cil('gris', uc + q, 2.1, 0.12, 0, 2.85);
      F.caja('concreto', uc - 4.6, uc + 4.6, 0, 2.2, 0, 0.17); F.rotulo('LABORATORIOS 1', uc, 2.44, 3.0, 5.4, 0.27, {color: '#fffaf0'});
      for (const q of [-30, -20]) F.caja('gris', q - 0.06, q + 0.06, 0.3, 0.42, 0.2, HL);
    }
    z32.usar(L.giro, 'lc'); const T = frente(z32, 2, L.u1); T.caja('concreto', L.v0, L.v1, 0, 0.12, 0.1, 0.6);
    for (const [q0, q1] of reparte(L.v0 + 2, L.v1 - 8, 3.9)) { T.placa('vidrio_claro', q0 + 0.3, q1 - 0.3, 0.04, 0.7, PISO * 2 - 0.6); for (const [k] of reparte(q0 + 0.3, q1 - 0.3, 1.1).slice(1)) T.caja('marco', k - 0.03, k + 0.03, 0, 0.1, 0.7, PISO * 2 - 0.6); T.caja('marco', q0 + 0.3, q1 - 0.3, 0, 0.1, PISO - 0.2, PISO + 0.1); T.caja('columna', q0 - 0.2, q0 + 0.2, 0, 0.4, 0, HL); T.placa('vidrio', q0 + 0.6, q1 - 0.6, 0.04, PISO * 2 + 1, PISO * 2 + 2.4); }
    for (let p = 1; p < 3; p++) T.caja('losa', L.v0, L.v1, 0, 0.14, p * PISO - 0.18, p * PISO + 0.18); T.placa('guinda', L.v1 - 6.6, L.v1 - 1.4, 0.04, PISO * 2 + 0.3, HL - 0.3); T.rotulo('LC', L.v1 - 4, 0.08, PISO * 2.5, 3.6, 2.2, {color: '#fffaf0'}); T.rotulo('BIBLIOTECA', (L.v0 + L.v1) / 2 - 3, 0.17, PISO * 2, 5, 0.34);
    z32.usar(GIRO); andador(z32, 7.0, 8.7, -42, -17.4); banca(z32, 12.4, -38, false); banca(z32, 12.4, -22, false); for (const v of [-31.5, -29.8]) z32.mata('mata', 13, v, 0.02, 0.8, 1.1);
    z33.usar(L.giro, 'lc'); pretil(z33, -48.9, L.u1, L.v0, L.v1, HL, 0.85); pretil(z33, L.u0, -48.9, L.v0 + 0.5, L.v1, HL, 0.85); juntasAzotea(z33, -48.9, L.u1, L.v0, L.v1, HL, 6.9); for (const v of [-36.5, -23]) z33.tapa('imper', L.u0 + 0.3, L.u1 - 0.3, v - 0.06, v + 0.06, HL + 0.036);
    z33.caja('muro_sombra', -45, -23, -29, -26, HL, HL + 0.9); for (let u = -43.5; u < -23; u += 4) aire(z33, u, -31, HL, 2.4, 1.8, 1.4); // volumen bajo y equipos en hilera (vista satelital) for (const u of [-46, -41.5, -37, -32.5]) { z33.cil('lamina', u, -39.6, 0.28, HL, HL + 1.6); z33.cil('lamina_oscura', u, -39.6, 0.42, HL + 1.6, HL + 1.72); }
    for (const u of [-16, -11, 0.5]) aire(z33, u, -20.5, HL, 2.6, 1.8, 1.4); cuboEscalera(z33, -9, -3.6, -27, -22.6, HL, 1); tinacos(z33, -46, -20.4, HL, 5); for (const u of [-1.5, 2]) { z33.cil('baranda', u, -39.5, 0.06, HL, HL + 5.5); z33.cil('marco', u, -39.5, 0.5, HL + 3.6, HL + 3.7); }
    z34.usar(GIRO); z34.tapa('andador', -9.8, -2.3, -14.6, -5.5, 0.14); z34.tapa('adoquin', -8.1, -4.3, -14.6, -5.5, 0.155); for (const [v] of reparte(-14.6, -5.5, 0.9).slice(1)) z34.tapa('adoquin_b', -8.1, -4.3, v - 0.04, v + 0.04, 0.168);
    for (const [a, b] of [[-36.6, -10.6], [-1.4, 9.4]]) for (const v of [-14.2, -6.4]) for (const [i, [q0, q1]] of reparte(a, b, 1.5).entries()) if (Math.hypot((q0 + q1) / 2 + 29.4, v + 10.1) > 2.4 && Math.hypot((q0 + q1) / 2 + 11.6, v + 14.5) > 1.6) z34.mata(i % 2 ? 'mata' : 'mata_oscura', (q0 + q1) / 2, v, 0.02, 0.72, 0.85); for (const v of [-12.8, -7.4]) { banca(z34, -9.1, v, false); banca(z34, -3.1, v, false); } luminariaBaja(z34, -10.2, -10); luminariaBaja(z34, -1.8, -10);
  }

  /* 35–38 · Aulas 1 */
  const z35 = zona(35, 'Aulas 1: pasillos', [-37, 25, -4, -1], 'derivado + ilustrativo', `${GUIA}, lámina 2: siete claves por nivel (A-100 a A-126)`, 'Pasillos abiertos en tres niveles con baranda, columnas y siete puertas por piso.', 'Confirmar de qué lado corre el pasillo.');
  const z36 = zona(36, 'Aulas 1: fachada al estacionamiento', [-37, 25, 9, 14], 'documentado + ilustrativo', `${GUIA}, lámina 2: tres niveles`, 'Crujías con columnas, parteluces verticales, antepecho guinda y clave A1; franja de setos.', 'Foto de la fachada.');
  const z37 = zona(37, 'Aulas 1: retorno y escalera', [12, 26, -12, -3], 'derivado + ilustrativo', `Retorno de la huella de ${OSM}`, 'Escalera de dos tramos visible, celosía, sanitarios y rampa.', 'Lugar de escaleras y sanitarios.');
  const z38 = zona(38, 'Aulas 1: azotea', [-37, 25, -12, 11], 'observado + ilustrativo', `${AEREA}: tono claro`, 'Pretil, juntas, cubo de escalera, tinacos y equipos de aire.', 'Equipos reales.');
  { const {A, H} = aulas(porId('a1'), {ventanas: z36, pasillo: z35, retorno: z37, azotea: z38}, {vMuro: 10.85, vPasillo: -3.6, uRet: 13.2, vRet: -11.6, uMuesca: -34.0, vMuesca: 9.2, corto: 'A1'});
    tinacos(A, -30, 0.6, H, 3);  for (const u of [10, 15]) aire(A, u, 7, H);
    z36.usar(GIRO); for (const [i, [q0, q1]] of reparte(-28, 24, 1.5).entries()) z36.mata(i % 2 ? 'mata' : 'mata_oscura', (q0 + q1) / 2, 13.9, 0.05, 0.7, 0.85); }

  /* 39–41 · Estacionamiento techado y patio */
  const z39 = zona(39, 'Estacionamiento sur: filas noroeste y centro', [-24, 6, 26, 52], 'documentado + derivado + ilustrativo', `${OSM} way/1429060788: parking=carports; pasillos de ${OSM}`, 'Dos filas dobles al aire libre con camellón de borde amarillo. Se quitaron las cubiertas: OSM las anota, pero la vista satelital no las muestra.', 'Color y tipo de la cubierta.');
  const z40 = zona(40, 'Estacionamiento sur: fila sureste y cajones accesibles', [-32, 33, 15, 54], 'documentado + ilustrativo', `${OSM} parking=carports; memoria 2023, p. 33 (estacionamiento accesible señalizado)`, 'Tercera fila doble al aire libre, fila junto a Aulas 1, cuatro cajones azules y pasos peatonales.', 'Lugar de los cajones accesibles.');
  const plazas = [], rayas = [], autosFuera = [];
  const cajon = (u, v, enV, {largo = 5, ancho = 2.5, giro = GIRO} = {}) => { // enV: el auto apunta a lo largo de v
    const [x, z] = aMundo(u, v, giro); plazas.push([x, z, Math.round((giro + (enV ? Math.PI / 2 : 0)) * 1e4) / 1e4]);
    for (const s of [-1, 1]) { const p = enV ? [[u + s * ancho / 2, v - largo / 2], [u + s * ancho / 2, v + largo / 2]] : [[u - largo / 2, v + s * ancho / 2], [u + largo / 2, v + s * ancho / 2]]; const l = p.flatMap(([a, b]) => aMundo(a, b, giro)); if (!rayas.some(q => Math.abs(q[0] - l[0]) < 0.05 && Math.abs(q[1] - l[1]) < 0.05)) rayas.push(l); }
  };
  {
    const modulo = (z, uc0) => {
      for (const [a, b] of reparte(26.6, 51.6, 2.5)) for (const s of [-1, 1]) cajon(uc0 + s * 2.6, (a + b) / 2, false);
      // Sin cubierta: camellón con borde amarillo, pasto y arbustos (vista satelital, diciembre de 2026).
      for (const [a, b, c, d] of [[uc0 - 0.62, uc0 - 0.45, 26.6, 51.6], [uc0 + 0.45, uc0 + 0.62, 26.6, 51.6], [uc0 - 5.4, uc0 + 5.4, 26.0, 26.18], [uc0 - 5.4, uc0 + 5.4, 52.0, 52.18]]) z.caja('amarillo', a, b, c, d, 0.05, 0.24);
      z.tapa('mata', uc0 - 0.45, uc0 + 0.45, 26.6, 51.6, 0.2); for (let v = 28; v < 51; v += 3.6) z.mata('mata_oscura', uc0, v, 0.2, 0.55, 0.8);
    };
    modulo(z39, -18.6); modulo(z39, -0.1); modulo(z40, 18.3);
    for (const [i, [a, b]] of reparte(-31, 31.5, 2.5).entries()) { const u = (a + b) / 2; if (i > 20 && i < 25) { z40.tapa('azul', a + 0.1, b - 0.1, 15.9, 20.7, 0.1); z40.tapa('raya', u - 0.35, u + 0.35, 17.6, 19, 0.115); z40.caja('azul', u - 0.25, u + 0.25, 15.3, 15.36, 1.5, 2.1); z40.cil('baranda', u, 15.3, 0.03, 0, 1.5); } cajon(u, 18.3, true); if (i > 20 && i < 25) autosFuera.push(aMundo(u, 18.3)); }
    for (const u of [-9, 9]) for (const [a, b] of reparte(u - 2.1, u + 2.1, 0.85)) z40.tapa('raya', a + 0.1, b - 0.18, 24.9, 26.3, 0.13);
    for (const [u, v, s] of [[-9, 40, 1], [9, 40, -1], [27, 40, 1], [-27.6, 40, -1]]) { z40.tapa('raya', u - 0.1, u + 0.1, v - 1.2, v + 0.6, 0.13); z40.cara('raya', [u - 0.4, 0.13, v + s * 0.6], [u + 0.4, 0.13, v + s * 0.6], [u, 0.13, v + s * 1.7], [u - 0.4, 0.13, v + s * 0.6]); }
  }
  const z41 = zona(41, 'Patio empedrado central', [-67, -38, -8, 18], 'observado + ilustrativo', `${AEREA}: patio empedrado entre Aulas 3 y Laboratorios`, 'Piso gris oscuro, cuatro jardineras redondas, punto de reunión al centro y andadores con cubierta gris en tres lados.', 'Traza del empedrado; confirmar la pieza central y el punto de reunión.');
  {
    z41.usar(GIRO); for (const [i, [a, b]] of reparte(-65.4, -46.4, 3.17).entries()) for (const [k, [c, d]] of reparte(-3.8, 16, 3.3).entries()) z41.tapa((i + k) % 2 ? 'empedrado' : 'empedrado_b', a + 0.06, b - 0.06, c + 0.06, d - 0.06, 0.125);
    // Cuatro jardineras redondas con un árbol y el punto de reunión al centro (vista satelital, diciembre de 2026).
    for (const [u, v] of [[-64.4, 9.6], [-57.7, -0.6], [-57.3, 15.2], [-49.8, 9.6]]) { z41.cil('marco', u, v, 1.5, 0.1, 0.55); z41.cil('tierra', u, v, 1.2, 0.55, 0.58); z41.cil('madera', u, v, 0.14, 0.55, 2.6); z41.mata('mata_oscura', u, v, 2.3, 1.5, 2.4); }
    techado(z41, [-68.4, -6], [-68.4, 21], 3.8); techado(z41, [-66.4, 21.6], [-47, 21.6], 3.8); techado(z41, [-45.2, 21], [-45.2, -6], 3.8);
    for (const [u, v] of [[-55, 17.4], [-61.6, 17.4]]) banca(z41, u, v);
    z41.tapa('verdeazul', -56.4, -53.2, 6.6, 9.8, 0.14); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = [-54.8, 8.2], pt = (n, t) => [c[0] + i * n - j * t, 0.155, c[1] + j * n + i * t]; z41.cara('raya', pt(0.3, 0), pt(1.0, 0.5), pt(1.0, -0.5), pt(0.3, 0)); z41.cara('raya', pt(1.0, 0.17), pt(1.4, 0.17), pt(1.4, -0.17), pt(1.0, -0.17)); } z41.cil('baranda', -47.2, 6.1, 0.04, 0, 2.2); z41.caja('verde', -47.24, -47.16, 5.6, 6.6, 1.9, 2.7); z41.rotulo('PUNTO DE REUNIÓN', -47.27, 6.1, 2.3, 0.95, 0.2, 3, {color: '#ffffff'});
    andador(z41, -45.4, -39, 1.4, 4.0); 
  }

  /* 42–44 · Aulas 4 y unión con Laboratorios */
  const z42 = zona(42, 'Aulas 4: fachada exterior', [-118, -53, -34, -28], 'documentado + ilustrativo', `${GUIA}, lámina 5; planta baja con laboratorios de posgrado`, 'Crujías con parteluces verticales y antepecho de tabique; clave A4 en los testeros.', 'Foto (la infraestructura del doctorado publica una vista exterior del edificio 4).');
  const z43 = zona(43, 'Aulas 4: pasillos, escalera y azotea', [-118, -53, -20, -9], 'derivado + ilustrativo', `${GUIA}: siete claves por nivel (A-400 a A-426); retorno de la huella de ${OSM}`, 'Pasillos abiertos en tres niveles, escalera visible y azotea con extractores de laboratorio.', 'Lado del pasillo y equipos.');
  const z44 = zona(44, 'Unión Aulas 4–Laboratorios y cuarto de servicio', [-69, -49, -58, -31], 'documentado + observado + ilustrativo', `${OSM} way/167558023 (building=service); pavimento observado`, 'Patio de servicio pavimentado con cuarto de máquinas, rejillas, tanque y malla.', 'Uso del cuarto de 81 m².');
  {
    const e = porId('a4'), {A, H} = aulas(e, {ventanas: z42, pasillo: z43, retorno: z43, azotea: z43}, {vMuro: -32.0, vPasillo: -16.3, uRet: -66.4, vRet: -9.0, uMuesca: -113.9, vMuesca: -28.4, corto: 'A4'});
    tinacos(A, -80, -20, H, 3); for (const u of [-108, -101, -94, -87]) { A.cil('lamina', u, -27, 0.3, H, H + 1.7); A.cil('lamina_oscura', u, -27, 0.45, H + 1.7, H + 1.82); } for (const u of [-104, -97]) aire(A, u, -22, H); 
    const s = porId('osm-way-167558023'), q = ejesDe(s), Hs = 3.4; s.cuerpo = [{poligono: poligono(q.u0, q.u1, q.v0, q.v1, q.giro), base: 0, alto: Hs, azotea: true}]; z44.usar(q.giro, s.id); pretil(z44, q.u0, q.u1, q.v0, q.v1, Hs, 0.4);
    const F = frente(z44, 2, q.u1), F2 = frente(z44, 1, q.v0); for (const v of [q.v0 + 1.2, q.v0 + 5.4]) { F.placa('lamina_oscura', v, v + 2.6, 0.04, 0.1, 2.5); F.caja('marco', v + 1.27, v + 1.33, 0, 0.08, 0.1, 2.5); F.caja('amarillo', v - 0.1, v + 2.7, 0, 0.1, 2.5, 2.62); } for (let y = 0.8; y < 2.6; y += 0.22) F2.caja('lamina', q.u0 + 1, q.u1 - 1, 0, 0.08, y, y + 0.1);
    z44.usar(GIRO); z44.tapa('explanada', -60.2, -42.5, -57, -44.4, 0.1); for (const [a] of reparte(-60.2, -42.5, 3.5).slice(1)) z44.tapa('junta', a - 0.04, a + 0.04, -57, -44.4, 0.115); z44.caja('concreto', -58.2, -54.2, -54.6, -52.4, 0.1, 0.35); z44.caja('marco', -57.8, -54.6, -54.2, -52.8, 0.55, 1.75); for (const u of [-57.4, -55.2]) z44.caja('gris', u, u + 0.25, -54.1, -52.9, 0.35, 0.55);
    for (const [a] of [...reparte(-59.4, -53, 1.6), [-53]]) z44.cil('baranda', a, -51.2, 0.04, 0.1, 2.1); for (const y of [0.5, 1.2, 2.05]) z44.caja('baranda', -59.4, -53, -51.22, -51.18, y, y + 0.03);
  }

  /* 45–48 · Aulas 3 y jardín */
  const z45 = zona(45, 'Aulas 3: fachada a la calle', [-118, -53, 47, 56], 'documentado + observado + ilustrativo', `${GUIA}, lámina 4; seto de ${AEREA}`, 'Crujías con parasoles y antepecho gris, clave A3 visible desde la calle; el seto observado queda al pie y ya no atraviesa el muro.', 'Foto (la infraestructura del doctorado publica una vista exterior del edificio 3).');
  const z46 = zona(46, 'Aulas 3: pasillos y escalera', [-118, -53, 26, 38], 'derivado + ilustrativo', `${GUIA}: siete claves por nivel (A-300 a A-326); retorno de la huella de ${OSM}`, 'Pasillos abiertos hacia el jardín, escalera visible, celosía y sanitarios.', 'Lado del pasillo.');
  const z47 = zona(47, 'Aulas 3: azotea y caseta de servicio', [-118, -53, 26, 51], 'documentado + ilustrativo', `${OSM} way/167700318 (building=service); laboratorios de química y materiales en la lámina 4`, 'Pretil, juntas, extractores, tinacos y antena; caseta con puerta y rejillas.', 'Uso de la caseta de 37 m².');
  const z48 = zona(48, 'Jardín arbolado entre Aulas 3 y 4', [-124, -67, -16, 35], 'documentado + observado + ilustrativo', `${OSM} way/495296018; 17 copas de ${AEREA}`, 'Senderos que unen los dos edificios con el patio, mesas de estudio y arbustos.', 'Trazo real de los senderos.');
  {
    const {A, H} = aulas(porId('a3'), {ventanas: z45, pasillo: z46, retorno: z46, azotea: z47}, {vMuro: 51.0, vPasillo: 35.15, uRet: -67.0, vRet: 26.6, uMuesca: -113.4, vMuesca: 47.9, corto: 'A3'});
    tinacos(A, -78, 39, H, 3); for (const u of [-106, -99, -92]) { A.cil('lamina', u, 46, 0.3, H, H + 1.7); A.cil('lamina_oscura', u, 46, 0.45, H + 1.7, H + 1.82); } for (const u of [-88, -82, -72]) aire(A, u, 45, H); A.cil('baranda', -60, 46, 0.06, H, H + 6); for (const y of [3.5, 4.6]) A.caja('baranda', -60.8, -59.2, 45.97, 46.03, H + y, H + y + 0.05);
    const s = porId('osm-way-167700318'), q = ejesDe(s), Hs = 2.9; s.cuerpo = [{poligono: poligono(q.u0, q.u1, q.v0, q.v1, q.giro), base: 0, alto: Hs, color: '#d8d0c0'}]; z47.usar(q.giro, s.id); z47.caja('losa', q.u0 - 0.3, q.u1 + 0.3, q.v0 - 0.3, q.v1 + 0.3, Hs, Hs + 0.18);
    const F = frente(z47, 1, q.v0); F.placa('puerta_gris', q.u0 + 1, q.u0 + 2.1, 0.04, 0.1, 2.2); for (let y = 1; y < 2.3; y += 0.2) F.caja('lamina', q.u0 + 3.2, q.u1 - 0.8, 0, 0.08, y, y + 0.1); aire(z47, q.u1 - 2, (q.v0 + q.v1) / 2, Hs + 0.18);
    z48.usar(GIRO); andador(z48, -91.2, -89.0, -13.8, 33); andador(z48, -89.0, -66.6, 5.2, 7.4); andador(z48, -118, -91.2, 16.5, 18.3); for (const [u, v] of [[-98, 3], [-103, 23], [-84, 16], [-78, 19.5], [-86, -1.5], [-112, 6]]) mesa(z48, u, v);
    for (const [u, v] of [[-88, 24], [-92.4, 9], [-88, -9]]) banca(z48, u, v, false); for (const v of [-9.5, 12.5, 29]) luminariaBaja(z48, -92.2, v); for (let k = 0; k < 16; k++) z48.mata(k % 2 ? 'mata' : 'mata_oscura', -119.6 + (k % 2) * 0.6, -13 + k * 3, 0.02, 0.85, 1.1 + (k % 3) * 0.15);
    const seto = ent.detallesZonas?.setos?.[0]; if (seto) { const [a, b] = [aMundo(-111.5, 52.8), aMundo(-55.5, 52.4)]; ent.detallesZonas.setos[0] = [...a, ...b, 1.2, 1.1]; }
  }

  /* 49–50 · Estacionamiento norte, salida y CAE */
  const z49 = zona(49, 'Estacionamiento noroeste', [-184, -113, -20, 60], 'documentado + observado + derivado + ilustrativo', `${OSM} way/766172729 y sus pasillos; cubiertas claras de ${AEREA}`, 'Cajones ordenados según la barda y los pasillos de OSM, camellón con arbustos, flechas y marcos bajo las cubiertas observadas.', 'Número real de cajones; uso de las dos cubiertas.');
  const z50 = zona(50, 'Salida vehicular, paso a UPIBI y CAE', [-170, 35, 55, 79], 'documentado + ilustrativo', `${OSM} nodo 8209011247 (portón), way/656135916 «Paso UPIBI-UPIITA» y way/167558032 «CAE UPIITA»; ${GUIA}: salida vehicular y símbolo 9`, 'Portones corredizos, plumas y caseta, reja del paso a UPIBI, fila en cordón junto a la barda y CAE con fachada propia. Se cierra un hueco falso de la barda.', 'Sentido de cada acceso y fachada del CAE.');
  {
    // Ejes de la barda noroeste: n hacia dentro, s a lo largo.
    const P0 = [-183.4, 1.7], P1 = [-167.1, 66.1], l = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), d = [(P1[0] - P0[0]) / l, (P1[1] - P0[1]) / l], nn = [d[1], -d[0]];
    const gl = GIRO + Math.atan2(d[1], d[0]) - Math.PI / 2, loc = (n, s) => aEjes(aMundo(P0[0] + nn[0] * n + d[0] * s, P0[1] + nn[1] * n + d[1] * s), gl);
    const est = maqueta.superficies.find(s => s.osm === 'way/766172729').poligonos[0].exterior, viales = maqueta.caminos.filter(c => c.tipo === 'servicio').map(c => c.puntos.map(p => aEjes(p)));
    const distVial = p => Math.min(...viales.flatMap(c => c.slice(1).map((b, i) => { const a = c[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); })));
    const cabe = (n, s, a, b) => [[-a, -b], [a, -b], [a, b], [-a, b], [0, 0]].every(([i, j]) => { const p = [P0[0] + nn[0] * (n + i) + d[0] * (s + j), P0[1] + nn[1] * (n + i) + d[1] * (s + j)]; return puntoEnAnillo(aMundo(...p), est) && distVial(p) > 2.55; });
    for (const n of [10.0, 15.2, 27.7, 32.9]) for (let s = 4; s < 62; s += 2.5) if (cabe(n, s, 2.4, 1.2)) { const [u, v] = loc(n, s); cajon(u, v, false, {giro: gl}); }
    z49.usar(gl); { const [u, v0] = loc(12.6, 14), [, v1] = loc(12.6, 42); jardinera(z49, u - 0.3, u + 0.3, v0, v1, 1.6); for (const s of [20, 32]) { const [a, b] = loc(12.6, s); z49.cil('baranda', a, b, 0.08, 0.4, 7); z49.caja('marco', a - 1.4, a + 1.4, b - 0.15, b + 0.15, 6.9, 7.05); } }
    z49.usar(GIRO); for (const [u0, u1, v0, v1] of [[-136.2, -126.6, 25.9, 51.2]]) for (const [v] of [...reparte(v0 + 0.6, v1 - 0.6, 6), [v1 - 0.6]]) { for (const u of [u0 + 0.6, u1 - 0.6]) z49.caja('baranda', u - 0.08, u + 0.08, v - 0.08, v + 0.08, 0.08, 3.4); z49.caja('lamina_oscura', u0 + 0.6, u1 - 0.6, v - 0.06, v + 0.06, 3.18, 3.4); }
    for (const [a, b] of reparte(26.2, 51, 2.48)) for (const u of [-134.0, -128.8]) cajon(u, (a + b) / 2, false);
    // Fila en cordón junto a la barda, sin tapar accesos ni árboles observados.
    const troncos = ent.arbolesObservados.map(p => [...aEjes(p), p[2]]);
    for (let u = -92; u < 33; u += 6) if (![-99.3, -69.9, -19.2].some(a => Math.abs(a - u) < 7.5) && !troncos.some(t => Math.hypot(t[0] - u, t[1] - 64.4) < 3.4) && !(u > 39)) cajon(u, 64.6, false, {largo: 5.4, ancho: 2.1});
    // Topes y caseta de la salida. Los portones y las plumas son los comunes (puertas-ipn.mjs).
    for (const [uP] of [[-99.3], [-19.2]]) {
      for (const v of [62.9, 63.3]) z50.caja('amarillo', uP - 2.3, uP + 2.3, v - 0.12, v + 0.12, 0.11, 0.18); }
    z50.rotulo('SALIDA', -103.15, 66.62, 2.4, 0.66, 0.24, 0); z50.caja('muro_claro', -94.2, -91.8, 53.8, 56.2, 0, 2.6); z50.caja('guinda', -94.6, -91.4, 53.4, 56.6, 2.6, 2.78); frente(z50, 0, 56.2).placa('vidrio_claro', -93.9, -92.1, 0.03, 1.0, 2.1); frente(z50, 3, -94.2).placa('vidrio_claro', 54.2, 55.8, 0.03, 1.0, 2.1);
    // Paso a UPIBI: reja y marco en el borde poniente.
    for (const s of [-1.9, 1.9]) z50.caja('muro_claro', -168.9 + s * 0.24 - 0.25, -168.9 + s * 0.24 + 0.25, 58.8 + s - 0.25, 58.8 + s + 0.25, 0, 3.0); z50.caja('guinda', -169.6, -168.2, 56.4, 61.2, 3.0, 3.3); z50.rotulo('PASO UPIBI–UPIITA', -168.17, 58.8, 3.15, 3.2, 0.26, 2, {color: '#fffaf0'});
    // CAE: local bajo fuera del contorno de OSM, con frente hacia el plantel.
    const e = porId('cae'), q = ejesDe(e), H = 3.4; e.cuerpo = [{poligono: poligono(q.u0, q.u1, q.v0, q.v1, q.giro), base: 0, alto: H, azotea: true}]; z50.usar(q.giro, 'cae'); const F = frente(z50, 1, q.v0);
    for (const [i, [a, b]] of reparte(q.u0 + 0.3, q.u1 - 0.3, 4).entries()) { F.placa(i % 2 ? 'puerta' : 'puerta_gris', a + 0.4, a + 1.4, 0.04, 0.1, 2.2); F.placa('vidrio_claro', a + 1.7, b - 0.3, 0.03, 1.0, 2.3); F.caja('marco', a + 1.65, b - 0.25, 0, 0.08, 0.92, 1.0); F.caja('columna', a - 0.12, a + 0.12, 0, 0.16, 0, H); }
    F.caja('guinda', q.u0, q.u1, 0, 1.3, 2.6, 2.75); F.rotulo('CAE UPIITA', (q.u0 + q.u1) / 2, 0.06, 3.08, 4.2, 0.5); for (const [lado, w, a, b] of [[0, q.v1, q.u0, q.u1], [2, q.u1, q.v0, q.v1], [3, q.u0, q.v0, q.v1]]) { const K = frente(z50, lado, w); K.caja('concreto', a, b, 0, 0.08, 0, 0.5); for (const [s0, s1] of reparte(a + 0.6, b - 0.6, 3.2)) K.placa('vidrio', s0 + 0.5, s1 - 0.5, 0.03, 1.7, 2.5); }
    pretil(z50, q.u0, q.u1, q.v0, q.v1, H, 0.5); tinacos(z50, q.u0 + 3, q.v1 - 1.8, H, 1); aire(z50, q.u1 - 4, (q.v0 + q.v1) / 2, H); aire(z50, q.u1 - 9, (q.v0 + q.v1) / 2, H);
  }

  /* Ajustes del entorno común que estas zonas sustituyen */
  // Barda: se abre en la entrada peatonal de OSM y se cierra el hueco de la calle interior que sólo corre pegada al contorno.
  const b = ent.barda, corte = (tramos, u0, u1) => tramos.flatMap(t => {
    const salida = [[]]; for (let i = 0; i < t.length; i++) {
      const p = aEjes(t[i]); salida.at(-1).push(t[i]); if (i + 1 >= t.length) break; const q = aEjes(t[i + 1]);
      if (Math.abs(p[1] - 66.2) > 1.2 || Math.abs(q[1] - 66.2) > 1.2) continue; const en = u => aMundo(u, p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]));
      const [a, c] = p[0] < q[0] ? [u0, u1] : [u1, u0]; if ((a - p[0]) * (a - q[0]) < 0 && (c - p[0]) * (c - q[0]) < 0) { salida.at(-1).push(en(a)); salida.push([en(c)]); }
    } return salida; });
  b.tramos = corte(b.tramos, 75.7, 82.7);
  const falso = b.accesos.findIndex(a => Math.abs(aEjes([a.x, a.z])[0] + 69.9) < 1); if (falso >= 0) { const a = b.accesos[falso], [u, v] = aEjes([a.x, a.z]); b.tramos.push([aMundo(u - a.ancho / 2 - 0.2, v), aMundo(u + a.ancho / 2 + 0.2, v)]); b.accesos.splice(falso, 1); }
  { const [x, z] = aMundo(79.35, 66.2); b.accesos.push({x, z, ancho: 7.5, tipo: 'peatonal', contorno: 0, osm: 'way/1429060882', fuente: 'OpenStreetMap way/1429060882 y guía de la UPIITA'}); b.propias = [{x, z, hojas: null, columnas: false, caseta: null, radio: 8}]; }
  // Cajones y autos: los de las zonas 39, 40, 49 y 50 sustituyen al reparto automático.
  ent.cajones = [{osm: 'way/1429060788 y way/766172729', nota: 'Cajones alineados a los pasillos de OSM; no son un conteo.', rayas: rayas.map(r => r.map(r2)), plazas}];
  let s = 20261224; const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const troncosM = ent.arbolesObservados;
  ent.vida.autos = plazas.filter(p => azar() < 0.62 && !troncosM.some(t => Math.hypot(p[0] - t[0], p[1] - t[1]) < 2.7) && !autosFuera.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5)).map(([x, z, g]) => [x, z, Math.round((g + (azar() < 0.5 ? Math.PI : 0)) * 1e4) / 1e4, Math.floor(azar() * 10)]);
  // Guarniciones: OSM traza pasillos dentro de los estacionamientos; ahí no hay guarnición a los lados.
  const patios = maqueta.superficies.filter(x => x.tipo === 'estacionamiento').flatMap(x => x.poligonos.map(p => p.exterior));
  ent.guarniciones.viales = ent.guarniciones.viales.filter(l => l.some((p, i) => i && !patios.some(a => puntoEnAnillo([(p[0] + l[i - 1][0]) / 2, (p[1] + l[i - 1][1]) / 2], a))) && l.filter(p => patios.some(a => puntoEnAnillo(p, a))).length < l.length / 2);
  for (const x of maqueta.superficies) if (x.tipo === 'estacionamiento') x.color = '#7b7974';

  // Personas en los andadores nuevos (decorativas) y luminarias fuera de cubiertas y cajones.
  const rutas = [[79, 65, 79, 50, 9], [79, 48, 38, 48, 14], [35, 46, 35, 4, 9], [28.8, 2, 28.8, -54, 12], [-6, -53, -6, -45, 4], [-6, -14, -6, -6, 4], [-60, 0, -48, 12, 7], [-90, -12, -90, 32, 6], [40, 3, 58, 3, 4], [64.5, -79, 64.5, -62, 5], [60, 51, 73, 51, 5], [7.8, -40, 7.8, -19, 3], [-37, 2.6, -45, 2.6, 2]];
  ent.vida.personas = rutas.flatMap(([u0, v0, u1, v1, n]) => Array.from({length: n}, (_, i) => { const t = (i + 0.2 + azar() * 0.6) / n; const [x, z] = aMundo(u0 + (u1 - u0) * t + (azar() - 0.5) * 1.5, v0 + (v1 - v0) * t + (azar() - 0.5) * 1.5); return [x, z, Math.round(azar() * 62832) / 1e4, Math.floor(azar() * 100)]; }));
  ent.mobiliario.luminarias = ent.mobiliario.luminarias.filter(p => { const [u, v] = aEjes([p.x, p.z]); return !(u > -24.5 && u < 24.5 && v > 15 && v < 52.5) && !(u < -126 && u > -137.5 && v > 25 && v < 52); });
  ent.azoteas = [];
  ent.arbolesIlustrativos = completarArbolado(maqueta, zonas);
  ent.nota += ' El detalle de las 50 zonas (detalle-50-zonas.mjs) distingue lo documentado, lo observado, lo derivado y lo ilustrativo.';

  const usados = new Set();
  ent.zonas50 = {
    nota: 'Detalle propio de UPIITA por zonas. «condicion» separa lo documentado y observado de lo ilustrativo. Registro: campus-upiita/DETALLE_50_ZONAS.md.',
    zonas: zonas.map(z => ({
      id: z.id, nombre: z.nombre, condicion: z.condicion, fuente: z.fuente, cambio: z.cambio, falta: z.falta,
      limites: [[z.limites[0], z.limites[2]], [z.limites[1], z.limites[2]], [z.limites[1], z.limites[3]], [z.limites[0], z.limites[3]]].map(p => aMundo(...p).join(' ')).join(', '),
      conjuntos: z.conjuntos.filter(c => Object.keys(c.piezas).length).map(c => ({giro: Math.round(c.giro * 1e5) / 1e5, ...(c.edificio ? {edificio: c.edificio} : {}), piezas: Object.fromEntries(Object.entries(c.piezas).map(([m, t]) => { usados.add(m); return [m, Object.fromEntries(Object.entries(t).map(([k, l]) => [k, l.join(';')]))]; }))})),
      ...(z.rotulos.length ? {rotulos: z.rotulos.map(r => ({...r, giro: Math.round(r.giro * 1e5) / 1e5}))} : {}),
    })),
  };
  ent.zonas50.materiales = Object.fromEntries([...usados].sort().map(m => [m, MATERIALES[m]]));
  if (zonas.length !== 50) throw new Error(`Se esperaban 50 zonas y hay ${zonas.length}`);
  return maqueta;
}
