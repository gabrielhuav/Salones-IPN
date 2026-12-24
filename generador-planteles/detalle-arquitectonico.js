// Detalle arquitectónico para planteles con maqueta propia (planteles.json → "propio"): construcciones con altura de desplante,
// fachada prefabricada sobre columnas, módulos ligeros y grupos de piezas descritos como datos en maqueta.json.
// Uso: escena.js llama a edificioDetallado(e, alturaPiso) si la construcción declara `fachada`, y a gruposDePiezas(maqueta) si hay `arquitectura`.
//
// maqueta.arquitectura.grupos = [{nombre, nota, certeza, fuente, piezas: [{n, c, t, d, m}]}] con t (tipo) y d (datos):
//   cajas     [x, z, ancho, fondo, base, alto, giro]      cilindros  [x, z, radio, base, alto, radioSuperior?]
//   barras    [x1, y1, z1, x2, y2, z2, grosor]            caras      [[x, y, z] × 3 o 4] (se dibujan por ambos lados)
//   prismas   {p: [[x, z]…], h: [huecos], b: base, a: alto, lado: color}
//   losas     {p: [[x, z]…], h: [huecos], y}              cintas     [x1, z1, x2, z2, ancho, y]
//   esferas   [x, y, z, radio, aplastado?]                coniferas  [x, z, radio, alto, base]
//   frondosas [x, z, radio, base]
import * as THREE from 'three';

const cache = new Map();
function material(color, extra = {}) {
  const k = color + JSON.stringify(extra);
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({color, roughness: 0.92, metalness: 0, ...extra}));
  return cache.get(k);
}

/** Acumulador de triángulos con normal por cara. */
class Malla {
  constructor() { this.p = []; this.n = []; }
  tri(a, b, c) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return;
    this.p.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) this.n.push(n[0] / l, n[1] / l, n[2] / l);
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  /** Hexaedro: cuatro puntos de abajo y cuatro de arriba, en el mismo sentido. */
  hexa(q, r, {pie = true, tapa = true} = {}) {
    const c = [...q, ...r].reduce((s, v) => [s[0] + v[0] / 8, s[1] + v[1] / 8, s[2] + v[2] / 8], [0, 0, 0]);
    const cara = (a, b, d, e) => {
      const m = [0, 1, 2].map(i => (a[i] + b[i] + d[i] + e[i]) / 4 - c[i]), u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => d[i] - a[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0) this.quad(a, b, d, e); else this.quad(e, d, b, a);
    };
    if (pie) cara(...q);
    if (tapa) cara(...r);
    for (let i = 0; i < 4; i++) cara(q[i], q[(i + 1) % 4], r[(i + 1) % 4], r[i]);
  }
  caja([x, z, w, f, b, h, g = 0]) {
    const c = Math.cos(g), s = Math.sin(g), P = (u, v, y) => [x + u * c - v * s, y, z + u * s + v * c];
    const e = [[-w / 2, -f / 2], [w / 2, -f / 2], [w / 2, f / 2], [-w / 2, f / 2]];
    this.hexa(e.map(([u, v]) => P(u, v, b)), e.map(([u, v]) => P(u, v, b + h)), {pie: b > 0.02 && w * f > 0.05});
  }
  barra([x1, y1, z1, x2, y2, z2, g]) {
    const d = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).normalize();
    const lado = Math.abs(d.y) > 0.98 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-d.z, 0, d.x).normalize();
    const arriba = new THREE.Vector3().crossVectors(d, lado).normalize(), h = g / 2;
    const Q = (x, y, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + lado.x * h * a + arriba.x * h * b, y + lado.y * h * a + arriba.y * h * b, z + lado.z * h * a + arriba.z * h * b]);
    this.hexa(Q(x1, y1, z1), Q(x2, y2, z2), {pie: g > 0.12, tapa: g > 0.12});
  }
  cono([x, z, r0, b, h, r1 = r0], lados = 10, tapa = true) {
    for (let k = 0; k < lados; k++) {
      const a = k / lados * Math.PI * 2, a2 = (k + 1) / lados * Math.PI * 2;
      const p = (r, t, y) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
      this.tri(p(r0, a2, b), p(r0, a, b), p(r1, a, b + h)); this.tri(p(r0, a2, b), p(r1, a, b + h), p(r1, a2, b + h));
      if (tapa && r1 > 0.01) this.tri([x, b + h, z], p(r1, a2, b + h), p(r1, a, b + h));
    }
  }
  geometria() {
    // Vértices compartidos entre triángulos con la misma normal: el GLB pesa alrededor de un tercio menos.
    const g = new THREE.BufferGeometry(), p = [], n = [], indice = [], vistos = new Map();
    for (let i = 0; i < this.p.length; i += 3) {
      const v = [this.p[i], this.p[i + 1], this.p[i + 2]].map(a => Math.round(a * 1000) / 1000), m = [this.n[i], this.n[i + 1], this.n[i + 2]].map(a => Math.round(a * 1000) / 1000), k = v.join() + '|' + m.join();
      if (!vistos.has(k)) { vistos.set(k, p.length / 3); p.push(...v); n.push(this.n[i], this.n[i + 1], this.n[i + 2]); }
      indice.push(vistos.get(k));
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setIndex(indice);
    return g;
  }
  malla(nombre, color, extra = {}, sombra = true) {
    const m = new THREE.Mesh(this.geometria(), material(color, extra));
    m.name = nombre; m.castShadow = sombra; m.receiveShadow = true;
    return m;
  }
}

const forma = (p, h = []) => {
  const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const a of h) s.holes.push(new THREE.Path(a.map(([x, z]) => new THREE.Vector2(x, -z))));
  return s;
};
function losa(p, h, y) {
  const g = new THREE.ShapeGeometry(forma(p, h)).toNonIndexed();
  g.rotateX(-Math.PI / 2); g.translate(0, y, 0); g.deleteAttribute('uv');
  return g;
}
function unir(geos) {
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.Float32BufferAttribute(geos.flatMap(x => [...x.getAttribute(k).array]), 3));
  return g;
}
const azarDe = semilla => { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const semillaDe = (x, z) => (Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663);

/** Convierte una pieza de datos en una o dos mallas. */
function mallasDe({n, c, t, d, m = {}}) {
  const M = new Malla();
  if (t === 'cajas') d.forEach(k => M.caja(k));
  else if (t === 'barras') d.forEach(k => M.barra(k));
  else if (t === 'cilindros') d.forEach(k => M.cono(k, k[2] > 1.5 ? 28 : k[2] < 0.3 ? 6 : 10));
  else if (t === 'caras') { d.forEach(k => (k.length === 4 ? M.quad(...k) : M.tri(...k))); return [M.malla(n, c, {side: THREE.DoubleSide, ...m})]; }
  else if (t === 'esferas') for (const [x, y, z, r, a = 1] of d) {
    const g = new THREE.IcosahedronGeometry(r, r < 0.35 ? 0 : 1).getAttribute('position');
    for (let i = 0; i < g.count; i += 3) M.tri(...[0, 1, 2].map(k => [x + g.getX(i + k), y + g.getY(i + k) * a, z + g.getZ(i + k)]));
  } else if (t === 'cintas') {
    for (const [x1, z1, x2, z2, w, y] of d) {
      const l = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / l * w / 2, nz = (x2 - x1) / l * w / 2;
      M.quad([x1 + nx, y, z1 + nz], [x2 + nx, y, z2 + nz], [x2 - nx, y, z2 - nz], [x1 - nx, y, z1 - nz]);
    }
    for (let i = 0; i < M.n.length; i += 3) { M.n[i] = 0; M.n[i + 1] = 1; M.n[i + 2] = 0; }
    return [M.malla(n, c, {side: THREE.DoubleSide, ...m}, false)];
  } else if (t === 'losas') {
    const malla = new THREE.Mesh(unir(d.map(k => losa(k.p, k.h, k.y))), material(c, m));
    malla.name = n; malla.receiveShadow = true;
    return [malla];
  } else if (t === 'prismas') {
    const tapa = new THREE.Mesh(unir(d.map(k => losa(k.p, k.h, k.b + k.a))), material(c, m));
    tapa.name = n; tapa.receiveShadow = true; tapa.castShadow = true;
    for (const k of d) for (const a of [k.p, ...(k.h ?? [])]) for (let i = 0; i < a.length; i++) {
      const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length];
      M.quad([x1, k.b, z1], [x2, k.b, z2], [x2, k.b + k.a, z2], [x1, k.b + k.a, z1]);
    }
    return [tapa, M.malla(`${n}_canto`, d[0].lado ?? c, {side: THREE.DoubleSide})];
  } else if (t === 'coniferas') {
    // Cuatro faldones cónicos irregulares con normales suaves; el tronco (otra pieza) sale del terreno, así que nada queda en el aire.
    const p = [], nn = [], ind = [];
    for (const [x, z, r, h, b] of d) {
      const az = azarDe(semillaDe(x, z)), libre = Math.min(1.8, h * 0.13), n0 = 4, alto = h - libre;
      for (let q = 0; q < n0; q++) {
        const r0 = r * (1 - q / (n0 + 0.6)), y0 = b + libre + alto * q / (n0 + 0.7), y1 = b + libre + alto * Math.min(1, (q + 1.75) / (n0 + 0.7)), lados = 7, giro = az() * 6.28;
        const pie = Array.from({length: lados}, (_, k) => { const a = giro + k / lados * Math.PI * 2, rr = r0 * (0.82 + az() * 0.32); return [x + rr * Math.cos(a), y0 - az() * 0.35, z + rr * Math.sin(a)]; });
        const i0 = p.length / 3;
        for (const v of pie) { const l = Math.hypot(v[0] - x, v[2] - z); p.push(...v); nn.push((v[0] - x) / l * 0.9, 0.44, (v[2] - z) / l * 0.9); }
        p.push(x, y1, z, x, y0 + 0.25, z); nn.push(0, 1, 0, 0, -1, 0);
        for (let k = 0; k < lados; k++) { const a = i0 + k, b2 = i0 + (k + 1) % lados; ind.push(b2, a, i0 + lados, a, b2, i0 + lados + 1); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ind);
    const malla = new THREE.Mesh(g, material(c, m)); malla.name = n; malla.castShadow = true; malla.receiveShadow = true;
    return [malla];
  } else if (t === 'frondosas') {
    const ico = new THREE.IcosahedronGeometry(1, 1).getAttribute('position');
    for (const [x, z, r, b] of d) {
      const az = azarDe(semillaDe(x, z)), y = b + 1.9 + r * 0.95, bulto = new Map();
      const v = i => { const q = [ico.getX(i), ico.getY(i), ico.getZ(i)], k = q.map(w => w.toFixed(2)).join(); if (!bulto.has(k)) bulto.set(k, 0.82 + az() * 0.34); const f = bulto.get(k) * r; return [x + q[0] * f, y + q[1] * f * 0.86, z + q[2] * f]; };
      for (let i = 0; i < ico.count; i += 3) M.tri(v(i), v(i + 1), v(i + 2));
    }
  } else throw new Error(`Pieza de tipo desconocido: ${t}`);
  return [M.malla(n, c, m)];
}

/** Grupos de piezas declarados en maqueta.json. */
export function gruposDePiezas(maqueta) {
  const raiz = new THREE.Group();
  raiz.name = 'Arquitectura';
  raiz.userData = {nota: maqueta.arquitectura.nota};
  for (const g of maqueta.arquitectura.grupos) {
    const grupo = new THREE.Group();
    grupo.name = g.nombre;
    grupo.userData = {nota: g.nota, certeza: g.certeza, fuente: g.fuente};
    for (const p of g.piezas) if (p.d.length) grupo.add(...mallasDe(p));
    raiz.add(grupo);
  }
  return raiz;
}

/** Marco de una huella rectangular: P(u, v) con u a lo largo del lado mayor y v a lo ancho, desde el centro. */
function marco(anillo) {
  const [a, b, c] = anillo, l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const [p, q] = l1 >= l2 ? [a, b] : [b, c], L = Math.max(l1, l2), W = Math.min(l1, l2);
  const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
  const cx = anillo.reduce((s, k) => s + k[0], 0) / anillo.length, cz = anillo.reduce((s, k) => s + k[1], 0) / anillo.length;
  return {L, W, giro: Math.atan2(uz, ux), P: (u, v) => [cx + u * ux - v * uz, cz + u * uz + v * ux]};
}

/**
 * fachada.tipo = 'paneles': planta baja remetida y acristalada sobre columnas, y niveles altos de paneles prefabricados con nervios
 * verticales y ventanas de esquinas achaflanadas. fachada.tipo = 'modulo': construcción ligera de un nivel con pórtico.
 */
export function edificioDetallado(e, alturaPiso) {
  const grupo = new THREE.Group(), f = e.fachada, b = e.base ?? 0, A = alturaPiso, {L, W, giro, P} = marco(e.poligonos[0].exterior);
  grupo.name = `Edificio_${e.id}`;
  grupo.userData = {id: e.id, nombre: e.nombre, pisos: e.pisos, base: b, certeza: e.certeza};
  const caja = (M, u, v, w, d, y, h) => { const [x, z] = P(u, v); M.caja([x, z, w, d, y, h, giro]); };
  const azotea = new THREE.MeshStandardMaterial({color: e.azotea ?? '#a8604f', roughness: 0.92, metalness: 0, userData: {esAzotea: true}});
  const techo = (w, d, y) => {
    const m = new THREE.Mesh(losa([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => P(u, v)), [], y), azotea);
    m.name = `Azotea_${e.id}`; m.receiveShadow = true; return m;
  };
  const muros = new Malla(), vidrio = new Malla(), cancel = new Malla(), concreto = new Malla(), acento = new Malla();

  if (f.tipo === 'modulo') {
    const h = f.alto ?? 2.9, n = Math.max(1, Math.round(L / (f.modulo ?? 9))), m = L / n, frente = f.frente ?? 1;
    caja(muros, 0, 0, L, W, b, h);
    caja(concreto, 0, frente * (W / 2 + 0.9), L + 0.8, 2.4, b, 0.16);
    caja(concreto, 0, frente * 0.9, L + 1, W + 2.6, b + h, 0.18);
    caja(acento, 0, frente * (W / 2 + 2.15), L + 1.04, 0.12, b + h - (f.faldon ?? 0.12), (f.faldon ?? 0.12) + 0.26);
    for (let i = 0; i <= n; i++) caja(cancel, -L / 2 + i * m, frente * (W / 2 + 1.9), 0.12, 0.12, b, h);
    for (let i = 0; i < n; i++) {
      const u = -L / 2 + (i + 0.5) * m;
      caja(vidrio, u - m * 0.12, frente * (W / 2 + 0.02), m * 0.5, 0.06, b + 1, 1.3);
      caja(acento, u + m * 0.3, frente * (W / 2 + 0.03), 1, 0.08, b + 0.16, 2.1);
      caja(vidrio, u, -frente * (W / 2 + 0.02), m * 0.62, 0.06, b + 1.2, 1);
    }
    grupo.add(muros.malla(`Volumen_${e.id}`, f.muro ?? '#e9e7df'), vidrio.malla(`Ventanas_${e.id}`, '#4d5c67', {roughness: 0.3}), cancel.malla(`Postes_${e.id}`, '#c9cdd0'),
      concreto.malla(`Losa_techo_${e.id}`, f.techo ?? '#eceae4'), acento.malla(`Faldon_${e.id}`, f.acento ?? '#741d3c'));
    return grupo;
  }

  const y1 = b + A, y2 = b + A * e.pisos, mod = f.modulo ?? 2.4, nL = Math.round(L / mod), nW = Math.round(W / mod), mL = L / nL, mW = W / nW;
  // Planta baja: núcleo remetido 3 m con cancelería en los lados largos y muro ciego en las cabeceras.
  const iL = L - 6, iW = W - 6;
  caja(muros, 0, 0, iL, iW, b, A);
  for (const s of [-1, 1]) {
    caja(vidrio, 0, s * (iW / 2 + 0.03), iL - 5, 0.06, b + 0.35, A - 1.0);
    for (let u = -iL / 2 + 2.5; u <= iL / 2 - 2.4; u += 2.4) caja(cancel, u, s * (iW / 2 + 0.08), 0.09, 0.1, b, A - 0.35);
    caja(cancel, 0, s * (iW / 2 + 0.08), iL - 5, 0.1, b + 2.1, 0.08);
  }
  // Columnas con banda blanca, y losa del primer nivel en voladizo.
  const col = new Malla(), banda = new Malla(), nC = Math.max(2, Math.round((L - 2) / 7.8));
  for (let i = 0; i <= nC; i++) for (const s of [-1, 1]) {
    const u = -(L - 2.2) / 2 + i * (L - 2.2) / nC, v = s * (W / 2 - 1.1);
    caja(col, u, v, 0.62, 0.62, b, A - 0.3); caja(banda, u, v, 0.65, 0.65, b + 1.1, 0.34);
  }
  caja(concreto, 0, 0, L + 0.1, W + 0.1, y1 - 0.42, 0.42);
  // Niveles altos.
  caja(muros, 0, 0, L - 0.1, W - 0.1, y1, y2 - y1);
  const nervios = new Malla(), yN = y1 - 0.3, hN = y2 - y1 + 1.0;
  for (const s of [-1, 1]) {
    for (let i = 0; i <= nL; i++) caja(nervios, -L / 2 + i * mL, s * (W / 2 + 0.06), 0.26, 0.4, yN, hN);
    for (let i = 1; i < nW; i++) caja(nervios, s * (L / 2 + 0.06), -W / 2 + i * mW, 0.4, 0.26, yN, hN);
    // Pretil: el panel sigue 0.6 m sobre la azotea; encima va el remate de color.
    caja(muros, 0, s * (W / 2 - 0.12), L, 0.24, y2, 0.6); caja(muros, s * (L / 2 - 0.12), 0, 0.24, W - 0.48, y2, 0.6);
    caja(acento, 0, s * (W / 2 - 0.12), L + 0.16, 0.4, y2 + 0.6, 0.12); caja(acento, s * (L / 2 - 0.12), 0, 0.4, W - 0.6, y2 + 0.6, 0.12);
    for (let k = 2; k < e.pisos; k++) caja(nervios, 0, s * (W / 2), L, 0.12, b + A * k - 0.05, 0.1);
  }
  // Ventanas de esquinas achaflanadas, una por módulo y nivel en los lados largos.
  const ventana = (u, y, w, h, s) => {
    const q = 0.26, r = [[-w / 2 + q, 0], [w / 2 - q, 0], [w / 2, q], [w / 2, h - q], [w / 2 - q, h], [-w / 2 + q, h], [-w / 2, h - q], [-w / 2, q]];
    const v = s * (W / 2 + 0.03), R = r.map(([a, c]) => { const [x, z] = P(u + a, v); return [x, y + c, z]; });
    for (let i = 1; i < 7; i++) if (s > 0) vidrio.tri(R[0], R[i], R[i + 1]); else vidrio.tri(R[0], R[i + 1], R[i]);
    for (const [f0, a, g0] of [[0.52, w, 0.06], [0.26, w * 0.96, 0.05]]) {
      const [i0, k0] = P(u - a / 2, v + s * 0.03), [i1, k1] = P(u + a / 2, v + s * 0.03), y0 = y + h * f0, y3 = y0 + g0;
      if (s > 0) cancel.quad([i0, y0, k0], [i1, y0, k1], [i1, y3, k1], [i0, y3, k0]); else cancel.quad([i1, y0, k1], [i0, y0, k0], [i0, y3, k0], [i1, y3, k1]);
    }
  };
  for (let k = 1; k < e.pisos; k++) for (let i = 0; i < nL; i++) for (const s of [-1, 1]) ventana(-L / 2 + (i + 0.5) * mL, b + A * k + 0.95, mL - 0.62, 1.55, s);
  grupo.add(muros.malla(`Volumen_${e.id}`, f.muro ?? '#dcd7ca'), nervios.malla(`Parteluz_nervios_${e.id}`, '#cbc5b6'), concreto.malla(`Losa_voladizo_${e.id}`, '#e6e2d8'),
    vidrio.malla(`Ventanas_${e.id}`, '#46535e', {roughness: 0.3}), cancel.malla(`Canceleria_${e.id}`, '#d5d8d9'), col.malla(`Columnas_${e.id}`, f.columnas ?? '#741d3c'),
    banda.malla(`Banda_columnas_${e.id}`, '#f1efe9'), acento.malla(`Remate_${e.id}`, f.acento ?? '#8c4038'), techo(L - 0.5, W - 0.5, y2 + 0.02));
  return grupo;
}
