// detalle-fino.js · Detalle arquitectónico por piezas de un plantel (opcional).
// Lee maqueta.detalleFino, que sale de campus-<slug>/detalle-50-zonas.json. Los planteles sin ese archivo no cambian.
//
// Cada grupo trae un marco local [x, z, giro]: u corre a lo largo del giro, v queda 90° a la derecha de u visto desde arriba
// (con u al este, v apunta al sur) y «y» es la altura. Todo en metros. Una pieza es un arreglo compacto; las repeticiones van
// al final como [nu, du, ny, dy, nv, dv] y evitan escribir una fila por ventana.
//   ['c', mat, u, v, y, lu, lv, ly, rep?]            caja: centro en u y v, base en y
//   ['l', mat, u, v, y, lu, lv, ly, rep?]            lama: caja sin tapas en los extremos de u
//   ['q', mat, u, v, y, lu, ly, lado, rep?]          paño vertical que mira a −v (lado −1) o a +v (lado 1)
//   ['p', mat, [[v, y]…], u0, u1, rep?]              prisma: perfil cerrado extruido a lo largo de u
//   ['s', mat, [[u, v]…], y, alto, huecos?]          losa o cuerpo de planta poligonal
//   ['t', mat, u, v, y, r0, r1, alto, lados, rep?]   cilindro o cono vertical
//   ['k', mat, u0, v0, y0, u1, v1, y1, ancho, alto, rep?]  barra inclinada entre dos puntos
//   ['w', mat, [[u, v]…], ancho, y]                  franja plana sobre una polilínea (andadores)
//   ['r', texto, u, v, y, ancho, alto, cara, tinta, fondo?]  rótulo; cara es el ángulo hacia donde mira, en el marco local
import * as THREE from 'three';

const TEXTURAS = {
  // [ancho px, alto px, metros en u, metros en y, dibujo]
  ladrillo: [256, 128, 1.6, 0.8, (g, w, h, base) => {
    g.fillStyle = tono(base, 0.14); g.fillRect(0, 0, w, h);
    const filas = 8, col = 4, fh = h / filas, cw = w / col; let s = 5;
    const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let f = 0; f < filas; f++) for (let c = -1; c <= col; c++) {
      g.fillStyle = tono(base, (azar() - 0.5) * 0.1);
      g.fillRect(c * cw + (f % 2 ? cw / 2 : 0) + 1.5, f * fh + 1.2, cw - 3, fh - 2.4);
    }
  }],
  loseta: [128, 128, 2.4, 2.4, (g, w, h, base) => {
    g.fillStyle = tono(base, -0.12); g.fillRect(0, 0, w, h); let s = 9;
    const azar = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { g.fillStyle = tono(base, (azar() - 0.5) * 0.06); g.fillRect(i * w / 2 + 1, j * h / 4 + 1, w / 2 - 2, h / 4 - 2); }
  }],
};
function tono(color, dl) {
  const c = new THREE.Color(color), t = {h: 0, s: 0, l: 0};
  c.getHSL(t, THREE.SRGBColorSpace); c.setHSL(t.h, t.s, Math.min(1, Math.max(0, t.l + dl)), THREE.SRGBColorSpace);
  return '#' + c.getHexString(THREE.SRGBColorSpace);
}

function crearMaterial(d) {
  const m = new THREE.MeshStandardMaterial({color: d.color, roughness: d.roughness ?? 0.88, metalness: d.metalness ?? 0});
  if (d.opacidad) { m.transparent = true; m.opacity = d.opacidad; m.depthWrite = false; }
  if (d.azotea) m.userData.esAzotea = true;
  if (d.textura) {
    const [w, h, , , dibujar] = TEXTURAS[d.textura], lienzo = document.createElement('canvas');
    lienzo.width = w; lienzo.height = h; dibujar(lienzo.getContext('2d'), w, h, d.color);
    const t = new THREE.CanvasTexture(lienzo);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    m.map = t; m.color.set('#ffffff');
  }
  return m;
}

/** Acumula caras de un material en coordenadas de mundo. */
class Malla {
  constructor(def, [ox, oz, giro]) {
    Object.assign(this, {pos: [], nor: [], uv: [], idx: [], ox, oz, co: Math.cos(giro), si: Math.sin(giro), tex: def.textura ? TEXTURAS[def.textura] : null});
  }
  /** Polígono convexo plano [[u, v, y]…]; la normal sale del orden y se orienta con `fuera` (vector local) si se da. */
  cara(p, fuera = null, uvs = null) {
    const [a, b] = p; let c = p[2], n = null;
    for (let i = 2; i < p.length && !n; i++) { c = p[i]; const x = cruz(resta(b, a), resta(c, a)); const l = Math.hypot(...x); if (l > 1e-9) n = x.map(q => q / l); }
    if (!n) return;
    if (fuera && n[0] * fuera[0] + n[1] * fuera[1] + n[2] * fuera[2] < 0) { n = n.map(q => -q); p = [...p].reverse(); uvs = uvs && [...uvs].reverse(); }
    // (u, v, y) → mundo (x, y, z); el cambio de ejes invierte la mano, así que se invierte el orden de los triángulos.
    const i0 = this.pos.length / 3, {co, si, ox, oz} = this;
    for (const [i, [u, v, y]] of p.entries()) {
      this.pos.push(ox + u * co - v * si, y, oz + u * si + v * co);
      this.nor.push(n[0] * co - n[1] * si, n[2], n[0] * si + n[1] * co);
      if (this.tex && uvs) this.uv.push(uvs[i][0] / this.tex[2], uvs[i][1] / this.tex[3]);
      else if (this.tex) { const h = Math.abs(n[2]) > 0.7; this.uv.push((h ? u : Math.abs(n[1]) >= Math.abs(n[0]) ? u : v) / this.tex[2], (h ? v : y) / this.tex[3]); }
    }
    for (let i = 1; i < p.length - 1; i++) this.idx.push(i0, i0 + i + 1, i0 + i);
  }
  caja(u, v, y, lu, lv, ly, lama) {
    const u0 = u - lu / 2, u1 = u + lu / 2, v0 = v - lv / 2, v1 = v + lv / 2, y0 = y, y1 = y + ly;
    this.cara([[u0, v0, y1], [u1, v0, y1], [u1, v1, y1], [u0, v1, y1]], [0, 0, 1]);
    if (y0 > 0.3) this.cara([[u0, v0, y0], [u1, v0, y0], [u1, v1, y0], [u0, v1, y0]], [0, 0, -1]);
    this.cara([[u0, v0, y0], [u1, v0, y0], [u1, v0, y1], [u0, v0, y1]], [0, -1, 0]);
    this.cara([[u0, v1, y0], [u1, v1, y0], [u1, v1, y1], [u0, v1, y1]], [0, 1, 0]);
    if (lama) return;
    this.cara([[u0, v0, y0], [u0, v1, y0], [u0, v1, y1], [u0, v0, y1]], [-1, 0, 0]);
    this.cara([[u1, v0, y0], [u1, v1, y0], [u1, v1, y1], [u1, v0, y1]], [1, 0, 0]);
  }
  prisma(perfil, u0, u1, dv, dy, du) {
    const q = perfil.map(([v, y]) => [v + dv, y + dy]), s = Math.sign(area(q)) || 1;
    for (let i = 0; i < q.length; i++) {
      const [v0, y0] = q[i], [v1, y1] = q[(i + 1) % q.length];
      this.cara([[u0 + du, v0, y0], [u1 + du, v0, y0], [u1 + du, v1, y1], [u0 + du, v1, y1]], [0, s * (y1 - y0), -s * (v1 - v0)]);
    }
    for (const t of THREE.ShapeUtils.triangulateShape(q.map(p => new THREE.Vector2(...p)), [])) {
      for (const [u, f] of [[u0 + du, -1], [u1 + du, 1]]) this.cara(t.map(i => [u, ...q[i]]), [f, 0, 0]);
    }
  }
  losa(poli, y, alto, huecos = []) {
    const V = a => a.map(p => new THREE.Vector2(...p)), todos = [...poli, ...huecos.flat()];
    for (const t of THREE.ShapeUtils.triangulateShape(V(poli), huecos.map(V))) {
      this.cara(t.map(i => [...todos[i], y + alto]), [0, 0, 1]);
      if (y > 0.3) this.cara(t.map(i => [...todos[i], y]), [0, 0, -1]);
    }
    if (alto > 0) for (const [a, k] of [[poli, 1], ...huecos.map(h => [h, -1])]) {
      const s = k * (Math.sign(area(a)) || 1);
      for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; this.cara([[...p, y], [...q, y], [...q, y + alto], [...p, y + alto]], [s * (q[1] - p[1]), -s * (q[0] - p[0]), 0]); }
    }
  }
  tubo(u, v, y, r0, r1, alto, n) {
    const P = (k, r, h) => [u + Math.cos(k / n * Math.PI * 2) * r, v + Math.sin(k / n * Math.PI * 2) * r, h];
    for (let k = 0; k < n; k++) {
      const m = (k + 0.5) / n * Math.PI * 2, f = [Math.cos(m), Math.sin(m), 0];
      this.cara(r1 > 0.001 ? [P(k, r0, y), P(k + 1, r0, y), P(k + 1, r1, y + alto), P(k, r1, y + alto)] : [P(k, r0, y), P(k + 1, r0, y), [u, v, y + alto]], f);
    }
    if (r1 > 0.02) this.cara(Array.from({length: n}, (_, k) => P(k, r1, y + alto)), [0, 0, 1]);
  }
  barra(a, b, ancho, alto) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nu = -(b[1] - a[1]) / l * ancho / 2, nv = (b[0] - a[0]) / l * ancho / 2;
    const A = (p, s, h) => [p[0] + nu * s, p[1] + nv * s, p[2] + h];
    this.cara([A(a, -1, alto), A(b, -1, alto), A(b, 1, alto), A(a, 1, alto)], [0, 0, 1]);
    this.cara([A(a, -1, 0), A(b, -1, 0), A(b, 1, 0), A(a, 1, 0)], [0, 0, -1]);
    for (const s of [-1, 1]) this.cara([A(a, s, 0), A(b, s, 0), A(b, s, alto), A(a, s, alto)], [nu * s, nv * s, 0]);
  }
  via(p, ancho, y) {
    const h = ancho / 2, n = p.map((q, i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d1 = unit(resta2(q, a)) ?? unit(resta2(b, q)), d2 = unit(resta2(b, q)) ?? d1;
      const m = unit([-(d1[1] + d2[1]), d1[0] + d2[0]]) ?? [-d1[1], d1[0]], k = Math.max(0.5, m[0] * -d1[1] + m[1] * d1[0]);
      return [m[0] * h / k, m[1] * h / k];
    });
    let l = 0;
    for (let i = 1; i < p.length; i++) {
      const L = Math.hypot(...resta2(p[i], p[i - 1])), B = (q, m, k) => [q[0] + m[0] * k, q[1] + m[1] * k, y];
      this.cara([B(p[i - 1], n[i - 1], -1), B(p[i], n[i], -1), B(p[i], n[i], 1), B(p[i - 1], n[i - 1], 1)], [0, 0, 1], [[l, 0], [l + L, 0], [l + L, ancho], [l, ancho]]); // la loseta sigue el eje del andador
      l += L;
    }
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    if (this.tex) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.idx);
    return g;
  }
}
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], resta2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = v => { const l = Math.hypot(...v); return l > 1e-6 ? v.map(x => x / l) : null; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const area = a => a.reduce((s, p, i) => { const q = a[(i + 1) % a.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

function repetir(rep, f) {
  const [nu = 1, du = 0, ny = 1, dy = 0, nv = 1, dv = 0] = rep ?? [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nv; k++) f(i * du, j * dy, k * dv);
}

function rotulo([, texto, u, v, y, ancho, alto, cara, tinta, fondo], [ox, oz, giro], id) {
  const lineas = texto.split('\n'), lienzo = document.createElement('canvas');
  lienzo.width = 512; lienzo.height = Math.max(32, Math.min(512, 2 ** Math.round(Math.log2(512 * alto / ancho))));
  const g = lienzo.getContext('2d'), h = lienzo.height / lineas.length;
  if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, 512, lienzo.height); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tinta;
  g.font = `bold ${Math.round(h * 0.74)}px "Segoe UI",Arial,sans-serif`;
  lineas.forEach((t, i) => g.fillText(t, 256, h * (i + 0.53), 488));
  const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace;
  const co = Math.cos(giro), si = Math.sin(giro), a = giro + cara, geo = new THREE.PlaneGeometry(ancho, alto);
  geo.rotateY(Math.atan2(Math.cos(a), Math.sin(a))); // el plano mira a +z; el ángulo local mide de +u hacia +v
  geo.translate(ox + u * co - v * si, y + alto / 2, oz + u * si + v * co);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: t, transparent: !fondo, roughness: 0.6, metalness: 0.1}));
  m.name = `Rotulo_${id}`;
  return m;
}

/** Devuelve el grupo «Detalle_fino» o null si el plantel no lo tiene. Los grupos con `edificio` se cuelgan de Edificio_<id>. */
export function construirDetalleFino(maqueta, mundo) {
  const d = maqueta.detalleFino;
  if (!d) return null;
  const raiz = new THREE.Group(); raiz.name = 'Detalle_fino'; raiz.userData = {nota: d.nota};
  const mats = new Map(), material = id => {
    if (!d.materiales[id]) throw new Error(`detalle fino: falta el material ${id}`);
    if (!mats.has(id)) mats.set(id, crearMaterial(d.materiales[id]));
    return mats.get(id);
  };
  for (const gr of d.grupos) {
    const g = new THREE.Group(); g.name = `Detalle_${gr.id}`;
    g.userData = {clase: gr.clase, fuente: gr.fuente, zonas: gr.zonas};
    const mallas = new Map(), de = id => { if (!mallas.has(id)) { material(id); mallas.set(id, new Malla(d.materiales[id], gr.marco)); } return mallas.get(id); };
    let n = 0;
    for (const p of gr.piezas) {
      const [tipo, mat] = p;
      if (tipo === 'c' || tipo === 'l') { const [, , u, v, y, lu, lv, ly, rep] = p; repetir(rep, (a, b, c) => de(mat).caja(u + a, v + c, y + b, lu, lv, ly, tipo === 'l')); }
      else if (tipo === 'q') { const [, , u, v, y, lu, ly, lado, rep] = p; repetir(rep, (a, b, c) => de(mat).cara([[u + a - lu / 2, v + c, y + b], [u + a + lu / 2, v + c, y + b], [u + a + lu / 2, v + c, y + b + ly], [u + a - lu / 2, v + c, y + b + ly]], [0, lado, 0])); }
      else if (tipo === 'p') repetir(p[5], (a, b, c) => de(mat).prisma(p[2], p[3], p[4], c, b, a));
      else if (tipo === 's') de(mat).losa(p[2], p[3], p[4], p[5]);
      else if (tipo === 't') { const [, , u, v, y, r0, r1, alto, lados, rep] = p; repetir(rep, (a, b, c) => de(mat).tubo(u + a, v + c, y + b, r0, r1, alto, lados)); }
      else if (tipo === 'k') { const [, , u0, v0, y0, u1, v1, y1, ancho, alto, rep] = p; repetir(rep, (a, b, c) => de(mat).barra([u0 + a, v0 + c, y0 + b], [u1 + a, v1 + c, y1 + b], ancho, alto)); }
      else if (tipo === 'w') de(mat).via(p[2], p[3], p[4]);
      else if (tipo === 'r') g.add(rotulo(p, gr.marco, `${gr.id}_${++n}`));
      else throw new Error(`detalle fino: pieza ${tipo} desconocida en ${gr.id}`);
    }
    for (const [id, m] of mallas) {
      const def = d.materiales[id], o = new THREE.Mesh(m.geometria(), material(id));
      o.name = `${def.nombre ?? id}_${gr.id}`; o.castShadow = !def.opacidad && !def.sinSombra; o.receiveShadow = true;
      g.add(o);
    }
    (gr.edificio && mundo.getObjectByName(`Edificio_${gr.edificio}`) || raiz).add(g);
  }
  mundo.add(raiz);
  return raiz;
}
