// accesos-ipn.js · Reja institucional, puertas con vigilancia, trolebús y entrada del metro.
// Lo usan escena.js y los visores propios (ESCOM, UPIIH, UPIIP y UPIIT), para que se vean igual en los 33 mapas.
//
// Aspecto de la reja: foto «Rejas remodeladas» del IPN que mandó Gabriel el 28 de diciembre de 2026. Postes guinda de perfil
// rectangular, muy juntos, sobre un murete blanco, con las siglas IPN inclinadas y pintadas en los propios postes.
// Medidas estimadas en la foto, sin levantamiento.
//
// Peso: cada módulo es una sola geometría que se repite con nodos. GLTFExporter la escribe una vez y Filament la acepta
// (no se usa EXT_mesh_gpu_instancing). Coordenadas: X/Z en metros, Y hacia arriba.
import * as THREE from 'three';

export const REJA = {alto: 3, murete: 0.55, grueso: 0.3, paso: 0.22};
const C = {
  guinda: '#75242b', blanco: '#efeee9', murete: '#e8e6df', remate: '#f3f1ea', larguero: '#53181d',
  caseta: '#f0eee7', techo: '#75242b', vidrio: '#3c4b57', piso: '#c9c5ba', metal: '#8d9397', rojo: '#c8312b',
  marino: '#1d2a44', negro: '#17191d', piel: '#b98562', chaleco: '#d8e23a', reflejante: '#e9ecec',
  asfalto: '#81878d', raya: '#f2efe4', azul: '#1b5fae', azulOscuro: '#154a88', cable: '#3b4147', amarillo: '#f4c400', concreto: '#d6d2c7', vidrioClaro: '#8fa9b8',
};

// ───── Geometría con color por vértice ─────
class Pieza {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; }
  /** Cara a, b, c, d en sentido antihorario vista desde fuera. */
  cara(a, b, c, d, color) {
    const n = this.pos.length / 3, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1, k = new THREE.Color(color);
    for (const p of [a, b, c, d]) { this.pos.push(...p); this.nor.push(m[0] / l, m[1] / l, m[2] / l); this.col.push(k.r, k.g, k.b); }
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return this;
  }
  /** Caja de [x0, x1] × [y0, y1] × [z0, z1]. `sin` omite caras: a(rriba), b(ajo), i(zquierda), d(erecha), f(rente +z), t(rasera −z). */
  caja(x0, x1, y0, y1, z0, z1, color, sin = 'b') {
    const P = (x, y, z) => [x, y, z];
    if (!sin.includes('f')) this.cara(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), color);
    if (!sin.includes('t')) this.cara(P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), color);
    if (!sin.includes('d')) this.cara(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), color);
    if (!sin.includes('i')) this.cara(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), color);
    if (!sin.includes('a')) this.cara(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), color);
    if (!sin.includes('b')) this.cara(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), color);
    return this;
  }
  /** Cilindro vertical de `lados` caras. */
  tubo(x, z, r0, r1, y0, y1, color, lados = 8, sin = 'b') {
    const p = (k, r, y) => [x + Math.cos(k / lados * 2 * Math.PI) * r, y, z - Math.sin(k / lados * 2 * Math.PI) * r];
    for (let k = 0; k < lados; k++) {
      this.cara(p(k, r0, y0), p(k + 1, r0, y0), p(k + 1, r1, y1), p(k, r1, y1), color);
      if (!sin.includes('a')) this.cara([x, y1, z], p(k, r1, y1), p(k + 1, r1, y1), [x, y1, z], color);
    }
    return this;
  }
  /** Barra de sección cuadrada `g` entre dos puntos cualesquiera. */
  barra(a, b, g, color) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize();
    const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(), v = new THREE.Vector3().crossVectors(u, d);
    const q = (o, i, j) => o.clone().addScaledVector(u, i * g / 2).addScaledVector(v, j * g / 2).toArray();
    for (const [[i, j], [k, l]] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) this.cara(q(A, i, j), q(B, i, j), q(B, k, l), q(A, k, l), color);
    return this;
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    // Color en bytes: pesa la tercera parte que en flotantes.
    const c = new Uint8Array(this.pos.length / 3 * 4).fill(255); for (let i = 0, j = 0; i < this.col.length; i += 3, j += 4) for (let k = 0; k < 3; k++) c[j + k] = Math.round(this.col[i + k] * 255);
    g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
    g.setIndex(this.idx);
    return g;
  }
}

const guardadas = new Map();
const guardar = (clave, crear) => { if (!guardadas.has(clave)) guardadas.set(clave, crear()); return guardadas.get(clave); };
const pintura = () => guardar('pintura', () => {
  const m = new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: 0.62, metalness: 0});
  m.name = 'Pintura_accesos_IPN'; m.userData.sinAcabado = true;
  return m;
});
function malla(geo, nombre, {x = 0, y = 0, z = 0, giro = 0, sx = 1, sombra = true} = {}) {
  const m = new THREE.Mesh(geo, pintura());
  m.name = nombre; m.position.set(x, y, z); m.rotation.y = -giro; m.scale.x = sx;
  m.castShadow = sombra; m.receiveShadow = true;
  return m;
}
/** Muchas copias de una pieza chica en una sola malla: menos dibujos que un nodo por copia. lugares: [[x, z, giro]]. */
function fundir(geo, lugares, nombre) {
  const p = geo.attributes.position, n = geo.attributes.normal, q = geo.attributes.color, N = p.count, pos = [], nor = [], idx = [], col = new Uint8Array(lugares.length * N * 4);
  lugares.forEach(([x, z, giro], k) => {
    const c = Math.cos(giro), s = Math.sin(giro);
    for (let i = 0; i < N; i++) { const [a, b, u, v] = [p.getX(i), p.getZ(i), n.getX(i), n.getZ(i)]; pos.push(x + a * c - b * s, p.getY(i), z + a * s + b * c); nor.push(u * c - v * s, n.getY(i), u * s + v * c); }
    col.set(q.array, k * N * 4); for (const i of geo.index.array) idx.push(i + k * N);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setIndex(idx);
  return malla(g, nombre);
}
function texto(lineas, {ancho = 512, alto = 128, color = '#ffffff', fondo = C.guinda, cuerpo = 0.62} = {}) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto;
  const x = c.getContext('2d'), h = alto / lineas.length;
  x.fillStyle = fondo; x.fillRect(0, 0, ancho, alto);
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  lineas.forEach((t, k) => { x.font = `bold ${Math.round(h * cuerpo)}px "Segoe UI",Arial,sans-serif`; x.fillText(t, ancho / 2, h * (k + 0.54), ancho * 0.94); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const letrero = (clave, lineas, opciones) => guardar('letrero ' + clave, () => {
  const m = new THREE.MeshStandardMaterial({map: texto(lineas, opciones), roughness: 0.7}); m.userData.sinAcabado = true; return m;
});

// ───── Reja ─────
// Siglas en metros: u a lo largo, v de 0 a 1 en altura; la inclinación se suma aparte.
const LETRA = {alto: 1.72, base: 0.42, inclinacion: 0.34, ancho: 5.45};
function pintado(u, v) {
  const x = u - LETRA.inclinacion * LETRA.alto * (v - 0.5);
  if (x >= 0 && x <= 0.78) return true;                                                    // I
  const p = x - 1.12;                                                                      // P
  if (p >= 0 && p <= 1.8) return p <= 0.68 || (v >= 0.32 && !(p <= 1.24 && v > 0.55 && v < 0.8));
  const n = x - 3.24;                                                                      // N
  if (n >= 0 && n <= 2.2) { const d = (1 - v) * 1.5; return n <= 0.66 || n >= 1.54 || (n >= d && n <= d + 0.7); }
  return false;
}
/** Módulo de `n` postes centrado en x = 0, con el frente hacia +z. `siglas`: centros de las siglas a lo largo. */
function modulo(n, siglas, ligera) {
  const p = new Pieza(), paso = ligera ? 0.3 : REJA.paso, a = ligera ? 0.17 : 0.125, f = ligera ? 0.07 : 0.09, L = n * paso, y0 = REJA.murete, y1 = REJA.alto;
  // Trozo de poste entre dos alturas; cada altura es [izquierda, derecha], para que el corte de la pintura siga la inclinación de la letra.
  const trozo = (x, [b0, b1], [t0, t1], color) => {
    const i = x - a / 2, d = x + a / 2, z = f / 2;
    p.cara([i, b0, z], [d, b1, z], [d, t1, z], [i, t0, z], color).cara([d, b1, z], [d, b1, -z], [d, t1, -z], [d, t1, z], color).cara([i, b0, -z], [i, b0, z], [i, t0, z], [i, t0, -z], color);
  };
  const alturas = u => { const r = []; let abre = null; for (let j = 0; j <= 86; j++) { const v = j / 86, si = j < 86 && pintado(u, v); if (si && abre === null) abre = v; if (!si && abre !== null) { r.push([abre, v]); abre = null; } } return r; };
  for (let k = 0; k < n; k++) {
    const x = -L / 2 + (k + 0.5) * paso, Y = v => y0 + LETRA.base + v * LETRA.alto, cima = ligera ? 'ab' : 'b'; let tramos = [];
    for (const c of siglas) {
      const u = x - c + LETRA.ancho / 2, centro = alturas(u), [izq, der] = [alturas(u - a / 2), alturas(u + a / 2)];
      // Si los dos bordes del poste ven los mismos trazos, el corte es inclinado; si no, recto.
      tramos.push(...centro.map(([b, t], j) => izq.length === centro.length && der.length === centro.length ? [[izq[j][0], der[j][0]], [izq[j][1], der[j][1]]] : [[b, b], [t, t]]).filter(([b, t]) => t[0] - b[0] + t[1] - b[1] > 0.12));
    }
    if (!tramos.length) { p.caja(x - a / 2, x + a / 2, y0, y1, -f / 2, f / 2, C.guinda, cima); continue; }
    // La cara interior queda guinda; la pintura cubre el frente y los costados del poste.
    p.caja(x - a / 2, x + a / 2, y0, y1, -f / 2, f / 2, C.guinda, cima + 'fid');
    let y = [y0, y0]; for (const [b, t] of tramos) { const [B, T] = [b.map(Y), t.map(Y)]; if (B[0] > y[0] + 0.01 || B[1] > y[1] + 0.01) trozo(x, y, B, C.guinda); trozo(x, B, T, C.blanco); y = T; }
    trozo(x, y, [y1, y1], C.guinda);
  }
  // Dos largueros por dentro, como en la foto.
  for (const y of [y0 + 0.24, y1 - 0.42]) p.caja(-L / 2, L / 2, y, y + 0.07, -f / 2 - 0.06, -f / 2, C.larguero, 'idf');
  return p.geometria();
}
const BLOQUES = [160, 80, 40, 20, 8, 4, 2, 1];
const siglasDe = (n, paso) => n >= 160 ? [-60, 20].map(k => k * paso) : n === 80 ? [-20 * paso] : n === 40 ? [0] : [];
/** Bloques de postes que cubren `largo` con pocas piezas y sin estirar más de 8 %. */
function partir(largo, paso) {
  const ideal = largo / paso; let mejor = null;
  for (let n = Math.max(1, Math.ceil(ideal * 0.93)); n <= Math.max(1, Math.floor(ideal * 1.08)) || !mejor; n++) {
    const lista = []; let r = n; for (const b of BLOQUES) while (r >= b) { lista.push(b); r -= b; }
    const costo = lista.length + Math.abs(n / ideal - 1) * 12;
    if (!mejor || costo < mejor.costo) mejor = {costo, lista, n};
    if (n > ideal * 1.6) break;
  }
  return mejor;
}
function enAnillo([x, z], a) { let si = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, zi] = a[i], [xj, zj] = a[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) si = !si; } return si; }
/** Une vértices casi alineados para que las siglas quepan en tramos largos. */
export function simplificar(t, tolerancia = 0.12) {
  if (t.length < 3) return t;
  const [a, b] = [t[0], t.at(-1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let peor = 0, k = 0;
  for (let i = 1; i < t.length - 1; i++) { const d = l < 0.01 ? Math.hypot(t[i][0] - a[0], t[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (t[i][1] - a[1]) - (b[1] - a[1]) * (t[i][0] - a[0])) / l; if (d > peor) { peor = d; k = i; } }
  return peor <= tolerancia ? [a, b] : [...simplificar(t.slice(0, k + 1), tolerancia).slice(0, -1), ...simplificar(t.slice(k), tolerancia)];
}
/**
 * Reja sobre las polilíneas `tramos`. `recintos`: polígonos cerrados; las siglas miran hacia el lado que queda fuera de ellos.
 * `ligera`: postes algo más separados y sin tapa, para el plano general de Zacatenco (casi 8 km de reja).
 */
export function dibujarReja(tramos, {recintos = [], ligera = false, nombre = 'Reja'} = {}) {
  const g = new THREE.Group(); g.name = 'Reja_IPN';
  const paso = ligera ? 0.3 : REJA.paso, m = new Pieza(), h = REJA.grueso / 2;
  for (const cruda of tramos) {
    const t = simplificar(cruda);
    for (let i = 1; i < t.length; i++) {
      let [a, b] = [t[i - 1], t[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.25) continue;
      let ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
      // El frente del módulo es +z local; con giro = atan2(uz, ux) apunta a (−uz, ux).
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dentro = s => recintos.filter(r => enAnillo([c[0] - uz * s, c[1] + ux * s], r)).length;
      const lado = [1.5, 5, 12].map(s => dentro(s) - dentro(-s)).find(Boolean) ?? 0;   // una reja remetida tiene predio a los dos lados: se mira más lejos
      if (lado > 0) { [a, b] = [b, a]; ux = -ux; uz = -uz; }
      const giro = Math.atan2(uz, ux), {lista, n} = partir(l, paso), sx = l / (n * paso);
      let s = 0;
      for (const k of lista) {
        const w = k * paso * sx, siglas = siglasDe(k, paso), geo = guardar(`reja ${k} ${ligera}`, () => modulo(k, siglas, ligera));
        g.add(malla(geo, siglas.length ? `${nombre}_siglas_IPN` : `${nombre}_postes`, {x: a[0] + ux * (s + w / 2), z: a[1] + uz * (s + w / 2), giro, sx}));
        s += w;
      }
      // Murete blanco continuo con remate.
      const P = (u, v, y) => [a[0] + ux * u - uz * v, y, a[1] + uz * u + ux * v], u0 = -h, u1 = l + h, y = REJA.murete;
      m.cara(P(u0, h, 0), P(u1, h, 0), P(u1, h, y), P(u0, h, y), C.murete).cara(P(u1, -h, 0), P(u0, -h, 0), P(u0, -h, y), P(u1, -h, y), C.murete)
        .cara(P(u0, h, y), P(u1, h, y), P(u1, -h, y), P(u0, -h, y), C.remate).cara(P(u1, h, 0), P(u1, -h, 0), P(u1, -h, y), P(u1, h, y), C.murete).cara(P(u0, -h, 0), P(u0, h, 0), P(u0, h, y), P(u0, -h, y), C.murete);
    }
  }
  if (m.pos.length) g.add(malla(m.geometria(), `${nombre}_murete`));
  return g;
}

// ───── Puertas y vigilancia ─────
const ANCHOS = [1.2, 1.6, 2, 2.5, 3, 3.5, 4];
/** Hoja de `w` metros: de x = 0 (bisagra) a x = w. */
function hoja(w) {
  const p = new Pieza(), y0 = 0.14, y1 = 2.72, n = Math.max(3, Math.round((w - 0.12) / 0.2));
  for (const [x0, x1] of [[0, 0.09], [w - 0.09, w]]) p.caja(x0, x1, y0, y1, -0.045, 0.045, C.guinda);
  for (const y of [y0, 1.3, y1 - 0.09]) p.caja(0.09, w - 0.09, y, y + 0.09, -0.04, 0.04, C.guinda, 'id');
  for (let k = 1; k < n; k++) { const x = w * k / n; p.caja(x - 0.045, x + 0.045, y0 + 0.09, y1 - 0.09, -0.03, 0.03, C.guinda, 'ab'); }
  return p.geometria();
}
function columna() {
  const p = new Pieza();
  p.caja(-0.24, 0.24, 0, 3.15, -0.24, 0.24, C.murete).caja(-0.255, 0.255, 0, 0.35, -0.255, 0.255, C.guinda).caja(-0.31, 0.31, 3.15, 3.3, -0.31, 0.31, C.guinda, '');
  return p.geometria();
}
/** Caseta de `l` metros por lado, con ventanas a los cuatro lados y puerta atrás. */
function caseta(l) {
  const p = new Pieza(), h = l / 2, a = 2.5;
  p.caja(-h - 0.15, h + 0.15, 0, 0.12, -h - 0.15, h + 0.15, C.piso).caja(-h, h, 0.12, a, -h, h, C.caseta, 'ab').caja(-h - 0.012, h + 0.012, 0.12, 0.62, -h - 0.012, h + 0.012, C.guinda, 'ab');
  p.caja(-h + 0.2, h - 0.2, 1.08, 2.02, -h - 0.02, h + 0.02, C.vidrio, 'abid').caja(-h - 0.02, h + 0.02, 1.08, 2.02, -h + 0.2, h - 0.2, C.vidrio, 'abft');
  for (const s of [-1, 1]) p.caja(s * 0.03 - 0.03, s * 0.03 + 0.03, 1.08, 2.02, -h - 0.03, h + 0.03, C.blanco, 'abid');
  p.caja(-0.42, 0.42, 0.13, 2.1, -h - 0.035, -h, C.metal, 'b').caja(-h - 0.4, h + 0.4, a, a + 0.18, -h - 0.4, h + 0.4, C.techo, '');
  p.caja(-0.55, 0.55, 1.0, 1.05, h, h + 0.26, C.metal, '');
  return p.geometria();
}
/** Persona genérica de vigilancia: gorra, camisola marino, chaleco reflejante y botas. Mira a +z. */
function vigilante() {
  const p = new Pieza();
  for (const s of [-1, 1]) {
    p.caja(s * 0.1 - 0.075, s * 0.1 + 0.075, 0.1, 0.86, -0.085, 0.085, C.marino, 'ab').caja(s * 0.1 - 0.08, s * 0.1 + 0.08, 0, 0.13, -0.1, 0.17, C.negro);
    p.barra([s * 0.25, 1.4, 0], [s * 0.31, 0.92, 0.05], 0.11, C.marino).caja(s * 0.31 - 0.045, s * 0.31 + 0.045, 0.8, 0.91, 0.01, 0.1, C.piel, '');
  }
  p.caja(-0.2, 0.2, 0.84, 1.46, -0.12, 0.12, C.marino, '').caja(-0.215, 0.215, 0.99, 1.42, -0.135, 0.135, C.chaleco, '');
  p.caja(-0.222, 0.222, 1.08, 1.14, -0.142, 0.142, C.reflejante, 'ab').caja(-0.222, 0.222, 1.26, 1.32, -0.142, 0.142, C.reflejante, 'ab').caja(-0.21, 0.21, 0.84, 0.92, -0.13, 0.13, C.negro, 'ab');
  p.tubo(0, 0, 0.055, 0.055, 1.44, 1.53, C.piel, 6).tubo(0, 0, 0.095, 0.105, 1.52, 1.72, C.piel, 8);
  p.tubo(0, 0, 0.112, 0.125, 1.67, 1.79, C.marino, 8).caja(-0.09, 0.09, 1.67, 1.695, 0.08, 0.21, C.negro, '').caja(0.2, 0.25, 0.86, 1.02, 0.05, 0.12, C.negro, '');
  return p.geometria();
}
function pluma(l) {
  const p = new Pieza(), n = Math.max(2, Math.round(l / 0.55));
  p.caja(-0.17, 0.17, 0, 1.08, -0.17, 0.17, C.amarillo);
  // Levantada: el paso queda libre, igual que las hojas abiertas.
  const A = 1.2; for (let k = 0; k < n; k++) p.barra([Math.cos(A) * l * k / n, 1 + Math.sin(A) * l * k / n, 0], [Math.cos(A) * l * (k + 1) / n, 1 + Math.sin(A) * l * (k + 1) / n, 0], 0.09, k % 2 ? C.blanco : C.rojo);
  return p.geometria();
}
/**
 * puertas: [{id, a, b, dentro: [nx, nz], tipo, hojas: 'abatible' | 'corrediza' | null, columnas, vigilantes: [[x, z, giro]], caseta: {x, z, giro, lado}, pluma: {x, z, giro, largo}, certeza}]
 * `a` y `b` son los extremos del vano. El giro de vigilantes y casetas es el de su frente (+z local → (−sen, cos)).
 */
export function dibujarPuertas(puertas, nota = 'Puertas abiertas en los pasos del mapa, con vigilancia ilustrativa. No afirman el horario ni el número real de vigilantes.') {
  const g = new THREE.Group(); g.name = 'Puertas_y_vigilancia'; g.userData = {nota};
  const columnas = [];
  for (const p of puertas) {
    const gp = new THREE.Group(); gp.name = `Puerta_${p.id}`; gp.userData = {tipo: p.tipo, certeza: p.certeza, ...(p.fuente ? {fuente: p.fuente} : {})};
    const [ax, az] = p.a, [bx, bz] = p.b, l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l, [nx, nz] = p.dentro;
    if (p.columnas !== false) for (const [i, [x, z]] of [p.a, p.b].entries()) if (p.columnas?.[i] ?? true) columnas.push([x, z, Math.atan2(uz, ux)]);
    if (p.hojas) {
      const w = Math.min((l - 0.5) / 2, 4), W = ANCHOS.reduce((m, k) => (Math.abs(k - w) < Math.abs(m - w) ? k : m)), geo = guardar('hoja ' + W, () => hoja(W));
      for (const [x, z, s] of [[ax, az, 1], [bx, bz, -1]]) {
        if (p.lados && !p.lados.includes(s)) continue;   // una sola hoja: 1 junto a `a`, −1 junto a `b`
        // Abatible: abierta unos 80° hacia dentro. Corrediza: recogida por dentro, paralela a la reja.
        const dx = p.hojas === 'corrediza' ? -s * ux : nx * 0.985 + s * ux * 0.17, dz = p.hojas === 'corrediza' ? -s * uz : nz * 0.985 + s * uz * 0.17, e = p.retiro ?? (p.hojas === 'corrediza' ? 0.32 : 0.27);
        gp.add(malla(geo, 'Puerta_hoja', {x: x + nx * e, z: z + nz * e, giro: Math.atan2(dz, dx), sx: w / W}));
      }
    }
    for (const c of [p.caseta].flat().filter(Boolean)) {
      const lado = c.lado ?? 2.2; gp.add(malla(guardar('caseta ' + lado, () => caseta(lado)), 'Caseta_vigilancia', c));
      const r = new THREE.Mesh(guardar('rotulo caseta', () => new THREE.PlaneGeometry(1.5, 0.27)), letrero('vigilancia', ['VIGILANCIA'], {ancho: 256, alto: 46, cuerpo: 0.78}));
      r.name = 'Caseta_rotulo'; r.position.set(c.x - Math.sin(c.giro) * (lado / 2 + 0.025), 2.26, c.z + Math.cos(c.giro) * (lado / 2 + 0.025)); r.rotation.y = -c.giro; gp.add(r);
    }
    if (p.pluma) { const L = Math.max(2, Math.round(p.pluma.largo)); gp.add(malla(guardar('pluma ' + L, () => pluma(L)), 'Pluma_de_acceso', p.pluma)); }
    for (const [x, z, giro] of p.vigilantes ?? []) gp.add(malla(guardar('vigilante', vigilante), 'Vigilante', {x, z, giro, y: p.piso ?? 0.13}));
    g.add(gp);
  }
  if (columnas.length) g.add(fundir(guardar('columna', columna), columnas, 'Puerta_columnas'));
  return g;
}

// ───── Trolebús ─────
/** Trolebús de 12 m, frente hacia +x. Colores generales del servicio; sin logotipos ni modelo identificado. */
function trolebus() {
  const p = new Pieza(), L = 5.95, w = 1.25;
  p.caja(-L, L, 0.32, 1.32, -w, w, C.azul).caja(-L, L, 1.32, 2.5, -w, w, C.vidrio, 'ab').caja(-L, L, 2.5, 2.86, -w, w, C.azul, 'b').caja(-L + 0.4, L - 2.2, 2.86, 3.16, -w + 0.3, w - 0.3, C.blanco);
  p.caja(-L, L, 1.16, 1.32, -w - 0.012, w + 0.012, C.blanco, 'abid').caja(L, L + 0.02, 1.0, 2.42, -w + 0.12, w - 0.12, C.vidrio, 'abi').caja(-L - 0.02, L + 0.02, 0.32, 0.5, -w + 0.05, w - 0.05, C.azulOscuro, 'ab');
  for (let x = -L + 0.1; x < L - 0.5; x += 1.45) p.caja(x - 0.05, x + 0.05, 1.32, 2.5, -w - 0.014, w + 0.014, C.azul, 'abid');
  for (const x of [-3.2, 0.4, 4.6]) { p.caja(x - 0.62, x + 0.62, 0.36, 2.42, w, w + 0.022, C.vidrioClaro, 'bt'); p.caja(x - 0.025, x + 0.025, 0.36, 2.42, w + 0.02, w + 0.034, C.negro, 'bt'); }
  for (const x of [-3.9, 3.35]) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) {
    const a = k / 8 * 2 * Math.PI, b = (k + 1) / 8 * 2 * Math.PI, q = (t, z) => [x + Math.cos(t) * 0.48, 0.48 + Math.sin(t) * 0.48, z], z = s * (w + 0.03);
    s > 0 ? p.cara([x, 0.48, z], q(a, z), q(b, z), [x, 0.48, z], C.negro) : p.cara([x, 0.48, z], q(b, z), q(a, z), [x, 0.48, z], C.negro);
  }
  for (const y of [0.72]) for (const s of [-1, 1]) p.caja(L, L + 0.03, y, y + 0.16, s * 0.9 - 0.2, s * 0.9 + 0.2, C.reflejante, 'i').caja(-L - 0.03, -L, y, y + 0.16, s * 0.9 - 0.18, s * 0.9 + 0.18, C.rojo, 'd');
  // Trole: dos pértigas hacia atrás hasta la línea aérea.
  for (const s of [-0.3, 0.3]) p.barra([-0.6, 3.16, s], [-5.9, CABLE, s], 0.06, C.cable);
  p.caja(-1.2, 0, 3.16, 3.3, -0.45, 0.45, C.negro);
  return p.geometria();
}
const CABLE = 5.5;
/** Parabús de 4 m: techo hacia la calle (+z local). */
function parabus() {
  const p = new Pieza();
  p.caja(-2.3, 2.3, 0, 0.14, -0.9, 1.05, C.piso);
  for (const x of [-1.95, 1.95]) p.caja(x - 0.05, x + 0.05, 0.14, 2.5, -0.68, -0.58, C.metal, 'ab').caja(x - 0.03, x + 0.03, 0.5, 2.2, -0.58, 0.35, C.vidrioClaro, 'b');
  p.caja(-1.95, 1.95, 0.55, 2.2, -0.66, -0.62, C.vidrioClaro, 'b').caja(-2.2, 2.2, 2.5, 2.64, -0.85, 0.95, C.azul, '').caja(-1.4, 1.4, 0.52, 0.6, -0.55, -0.1, C.metal, '');
  for (const x of [-1.1, 1.1]) p.caja(x - 0.04, x + 0.04, 0.14, 0.52, -0.38, -0.28, C.metal, 'ab');
  return p.geometria();
}
/** Señal de parada para banquetas donde no cabe el parabús. */
const senal = () => new Pieza().caja(-0.2, 0.2, 0, 0.14, -0.2, 0.2, C.piso).tubo(0, 0, 0.05, 0.05, 0.14, 3, C.metal, 6).caja(-1.05, 1.05, 2.4, 2.72, -0.03, 0.03, C.azul, '').geometria();
const poste = () => { const p = new Pieza(); p.tubo(0, 0, 0.13, 0.09, 0, 6.3, C.metal, 6); p.barra([0, 6.05, 0], [0, 6.05, 4.6], 0.07, C.metal); p.barra([0, 5.0, 0], [0, 6.0, 2.2], 0.04, C.metal); return p.geometria(); };

function cinta(p, linea, ancho, y, color) {
  for (let i = 1; i < linea.length; i++) {
    const n = k => { const [a, b] = [linea[Math.max(0, k - 1)], linea[Math.min(linea.length - 1, k + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * ancho / 2, (b[0] - a[0]) / l * ancho / 2]; };
    const [a, b] = [linea[i - 1], linea[i]], [m, q] = [n(i - 1), n(i)];
    p.cara([a[0] + m[0], y, a[1] + m[1]], [b[0] + q[0], y, b[1] + q[1]], [b[0] - q[0], y, b[1] - q[1]], [a[0] - m[0], y, a[1] - m[1]], color);
  }
}
/** Un solo lienzo para todos los nombres de parada: una textura y una malla por mapa. */
function nombresDeParada(paradas) {
  const col = Math.ceil(paradas.length / 16), W = 512, H = 64, c = document.createElement('canvas'); c.width = W * col; c.height = H * 16;
  const x = c.getContext('2d'); x.fillStyle = C.azul; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.textAlign = 'center';
  const pos = [], nor = [], uv = [], idx = [];
  paradas.forEach((p, k) => {
    const i = Math.floor(k / 16), j = k % 16;
    x.font = 'bold 24px "Segoe UI",Arial,sans-serif'; x.fillText('TROLEBÚS · LÍNEA 8', (i + 0.5) * W, (j + 0.29) * H, W * 0.92);
    x.font = 'bold 27px "Segoe UI",Arial,sans-serif'; x.fillText(p.nombre, (i + 0.5) * W, (j + 0.73) * H, W * 0.94);
    const cs = Math.cos(p.giro), s = Math.sin(p.giro), P = (u, v, y) => [p.x + u * cs - v * s, y, p.z + u * s + v * cs];
    for (const f of [1, -1]) {
      const n = pos.length / 3, [v, a, y0, y1] = p.senal ? [f * 0.045, f, 2.43, 2.69] : [f > 0 ? 0.98 : -0.88, f * 2.1, 2.56, 3.08]; pos.push(...P(-a, v, y0), ...P(a, v, y0), ...P(a, v, y1), ...P(-a, v, y1));
      for (let q = 0; q < 4; q++) nor.push(-s * f, 0, cs * f);
      const [u0, u1, v0, v1] = [i / col, (i + 1) / col, 1 - (j + 1) / 16, 1 - j / 16]; uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mt = new THREE.MeshStandardMaterial({map: t, roughness: 0.7}); mt.userData.sinAcabado = true;
  const m = new THREE.Mesh(g, mt); m.name = 'Trolebus_nombres_de_parada'; return m;
}
/** t: {tramos, paradas: [{ref, nombre, x, z, giro}], unidades: [[x, z, giro]], postes: [[x, z, giro]], nota, fuente} */
export function dibujarTrolebus(t, escuela = false) {
  const g = new THREE.Group(); g.name = 'Trolebus_linea_8'; g.userData = {nota: t.nota, fuente: t.fuente};
  const calle = new Pieza(), cables = new Pieza();
  // Donde una escuela detallada ya dibuja su calle (t.asfalto) no se pone otra encima.
  for (const l of (escuela && t.asfalto) || t.tramos) cinta(calle, l, 6.4, 0.118, C.asfalto);
  for (const l of t.tramos) {
    // Línea discontinua azul al centro del carril: señala el recorrido.
    let resto = 0;
    for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), P = s => [a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d]; for (let s = resto; s < d; s += 7) cinta(calle, [P(s), P(Math.min(d, s + 3.6))], 0.42, 0.126, C.azul); resto = (7 - ((d - resto) % 7)) % 7; }
    for (const s of [-0.3, 0.3]) for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d * s, (b[0] - a[0]) / d * s];
      cables.barra([a[0] + n[0], CABLE, a[1] + n[1]], [b[0] + n[0], CABLE, b[1] + n[1]], 0.035, C.cable);
    }
  }
  g.add(malla(calle.geometria(), 'Trolebus_recorrido', {sombra: false}), malla(cables.geometria(), 'Trolebus_linea_aerea', {sombra: false}));
  if (t.postes.length) g.add(fundir(guardar('poste', poste), t.postes, 'Trolebus_postes'));
  for (const p of t.paradas) { const m = malla(p.senal ? guardar('señal', senal) : guardar('parabus', parabus), `Trolebus_parada_${p.ref}`, p); m.userData = {nombre: p.nombre, osm: p.osm}; g.add(m); }
  if (t.paradas.length) g.add(nombresDeParada(t.paradas));
  for (const [x, z, giro] of t.unidades) {
    g.add(malla(guardar('trolebus', trolebus), 'Trolebus_unidad', {x, y: 0.12, z, giro}));
    const r = new THREE.Mesh(guardar('rotulo trolebus', () => new THREE.PlaneGeometry(2.1, 0.32).rotateY(Math.PI / 2)), letrero('ruta', ['8 CIRCUITO POLITÉCNICO'], {ancho: 384, alto: 58, color: '#ffc845', fondo: '#111316', cuerpo: 0.62}));
    r.name = 'Trolebus_ruta'; r.position.set(x + Math.cos(giro) * 5.98, 2.8, z + Math.sin(giro) * 5.98); r.rotation.y = -giro; g.add(r);
  }
  return g;
}

// ───── Metro Politécnico ─────
/** m: {suelo, estacion: [cuatro esquinas], entradas: [{x, z, giro, nombre}], vias, nota, fuente} */
export function dibujarMetro(m) {
  const g = new THREE.Group(); g.name = 'Metro_Politecnico'; g.userData = {nota: m.nota, fuente: m.fuente};
  const p = new Pieza();
  for (const [s, y, tono] of [...(m.corredor ? [[m.corredor, 0, '#cbc7b8']] : []), ...m.suelo.map(q => [q, 0.02, '#b9b8ae'])]) { const f = new THREE.Shape(s.map(([x, z]) => new THREE.Vector2(x, -z))), q = new THREE.ShapeGeometry(f).rotateX(-Math.PI / 2), n = p.pos.length / 3, c = new THREE.Color(tono); for (let i = 0; i < q.attributes.position.count; i++) { p.pos.push(q.attributes.position.getX(i), y, q.attributes.position.getZ(i)); p.nor.push(0, 1, 0); p.col.push(c.r, c.g, c.b); } p.idx.push(...[...q.index.array].map(i => i + n)); }
  for (const v of m.vias) for (const s of [-0.72, 0.72]) cinta(p, v.map(([x, z], i) => { const [a, b] = [v[Math.max(0, i - 1)], v[Math.min(v.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * s, z + (b[0] - a[0]) / l * s]; }), 0.22, 0.09, C.metal);
  // Nave a nivel de calle: andenes laterales, columnas, muro bajo y cubierta con banda amarilla de la Línea 5.
  const [a, b, c, d] = m.estacion, L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = Math.hypot(d[0] - a[0], d[1] - a[1]), giro = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const e = new Pieza(), x1 = L / 2, z1 = W / 2;
  for (const s of [-1, 1]) {
    const [i, f] = [s * z1, s * (z1 - 4.2)].sort((u, v) => u - v); e.caja(-x1, x1, 0, 1.05, i, f, C.concreto);
    const [k, n] = [s * z1, s * (z1 - 0.25)].sort((u, v) => u - v); e.caja(-x1, x1, 1.05, 2.1, k, n, C.murete).caja(-x1, x1, 2.1, 3.5, k + 0.08, n - 0.08, C.vidrioClaro, 'ab');
    for (let x = -x1 + 2; x < x1; x += 8) e.caja(x - 0.2, x + 0.2, 1.05, 4.6, s * (z1 - 1.4) - 0.2, s * (z1 - 1.4) + 0.2, C.concreto, 'ab');
  }
  e.caja(-x1 - 0.6, x1 + 0.6, 4.6, 5.1, -z1 - 0.6, z1 + 0.6, C.concreto, '').caja(-x1 - 0.64, x1 + 0.64, 4.62, 4.95, -z1 - 0.64, z1 + 0.64, C.amarillo, 'ab').caja(-x1 + 1, x1 - 1, 5.1, 5.5, -1.6, 1.6, C.vidrioClaro);
  const centro = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  g.add(malla(p.geometria(), 'Metro_suelo_y_vias', {sombra: false}), malla(e.geometria(), 'Metro_estacion', {x: centro[0], z: centro[1], giro}));
  const rotulo = (material, ancho, alto, x, y, z, gr, nombre) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), material); r.name = nombre; r.position.set(x, y, z); r.rotation.y = -gr; g.add(r); };
  const amarillo = letrero('metro', ['METRO POLITÉCNICO', 'LÍNEA 5'], {ancho: 1024, alto: 256, color: '#14161a', fondo: C.amarillo});
  for (const s of [-1, 1]) for (const u of [-L * 0.3, L * 0.3]) { const v = s * (z1 + 0.75); rotulo(amarillo, 13, 3.2, centro[0] + Math.cos(giro) * u - Math.sin(giro) * v, 6.6, centro[1] + Math.sin(giro) * u + Math.cos(giro) * v, giro + (s < 0 ? Math.PI : 0), 'Metro_letrero_estacion'); }
  // Entradas: boca de escalera con barandal, cubierta y letrero. El frente (+z local) es por donde se entra.
  const boca = guardar('boca', () => {
    const q = new Pieza(), w = 2.1, f = 3.6;
    q.caja(-w - 0.6, w + 0.6, 0, 0.14, -f - 0.6, f + 1.4, C.piso);
    for (let k = 0; k < 9; k++) q.caja(-w, w, 0.14, 0.16 + k * 0.001, f - (k + 1) * 0.75, f - k * 0.75 - 0.36, k % 2 ? '#3a3e42' : '#575c61', 'b');   // huellas que bajan, dibujadas en planta
    for (const s of [-1, 1]) q.caja(s * w - 0.12, s * w + 0.12, 0.14, 1.15, -f, f, C.concreto).caja(s * w - 0.05, s * w + 0.05, 1.15, 2.9, -f, f - 1.2, C.vidrioClaro, 'b');
    q.caja(-w, w, 0.14, 2.9, -f - 0.12, -f + 0.12, C.concreto);
    for (const s of [-1, 1]) for (const z of [-f, 0, f]) q.caja(s * w - 0.1, s * w + 0.1, 1.15, 3, z - 0.1, z + 0.1, C.metal, 'ab');
    q.caja(-w - 0.5, w + 0.5, 3, 3.25, -f - 0.5, f + 0.7, C.concreto, '').caja(-w - 0.54, w + 0.54, 3.02, 3.18, -f - 0.54, f + 0.74, C.amarillo, 'ab');
    return q.geometria();
  });
  for (const n of m.entradas) {
    g.add(malla(boca, 'Metro_entrada_' + n.id, n));
    const P = (u, v) => [n.x + u * Math.cos(n.giro) - v * Math.sin(n.giro), n.z + u * Math.sin(n.giro) + v * Math.cos(n.giro)];
    for (const [v, gr] of [[4.36, n.giro], [-4.16, n.giro + Math.PI]]) { const [x, z] = P(0, v); rotulo(amarillo, 5, 1.25, x, 3.95, z, gr, 'Metro_letrero_entrada'); }
  }
  return g;
}
