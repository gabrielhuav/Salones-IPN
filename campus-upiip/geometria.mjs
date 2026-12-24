// Cuentas de plano (x, z) en metros. Sin Three.js: lo usan la escena, las zonas y las pruebas.
export const area = a => { let s = 0; for (let i = 0; i < a.length; i++) { const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length]; s += x1 * z2 - x2 * z1; } return Math.abs(s) / 2; };
export const mezcla = (a, b, t) => a + (b - a) * t;
export const entre = (p, q, t) => [mezcla(p[0], q[0], t), mezcla(p[1], q[1], t)];
export const distancia = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
export const centroide = a => [0, 1].map(k => a.reduce((s, p) => s + p[k], 0) / a.length);

export function dentro([x, z], a) {
  let si = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [xi, zi] = a[i], [xj, zj] = a[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) si = !si;
  }
  return si;
}

/** Recorta un polígono al semiplano eje ≥ c (signo 1) o eje ≤ c (signo −1). */
export function recortar(a, eje, c, signo) {
  const r = [], d = p => signo * (p[eje] - c);
  for (let i = 0; i < a.length; i++) {
    const p = a[i], q = a[(i + 1) % a.length], dp = d(p), dq = d(q);
    if (dp >= 0) r.push(p);
    if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) r.push(entre(p, q, dp / (dp - dq)));
  }
  return r;
}
export const recortarCaja = (a, [x0, x1, z0, z1]) => [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]].reduce((p, [e, c, s]) => (p.length > 2 ? recortar(p, e, c, s) : p), a);

/** Bilineal sobre un cuadrilátero [A, B, C, D]: u de A a B, v de A–B a D–C. */
export const bilineal = ([A, B, C, D], u, v) => entre(entre(A, B, u), entre(D, C, u), v);

/** Punto a la fracción t de la longitud de una polilínea. */
export function enPolilinea(p, t) {
  const l = p.slice(1).map((q, i) => distancia(p[i], q)), total = l.reduce((a, b) => a + b, 0);
  let d = Math.min(1, Math.max(0, t)) * total;
  for (let i = 0; i < l.length; i++) { if (d <= l[i] || i === l.length - 1) return entre(p[i], p[i + 1], l[i] ? d / l[i] : 0); d -= l[i]; }
}
export const largo = p => p.slice(1).reduce((s, q, i) => s + distancia(p[i], q), 0);

/** Banda de ancho fijo sobre una polilínea, con ingletes. */
export function banda(p, ancho) {
  const izq = [], der = [];
  p.forEach((c, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = distancia(a, b) || 1;
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    izq.push([c[0] + n[0] * ancho / 2, c[1] + n[1] * ancho / 2]);
    der.push([c[0] - n[0] * ancho / 2, c[1] - n[1] * ancho / 2]);
  });
  return [...izq, ...der.reverse()];
}

/** Curva suave (Catmull-Rom) por los puntos dados, con `n` pasos por tramo. */
export function suavizar(p, n = 6) {
  if (p.length < 4) return p;
  const r = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      r.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)));
    }
  }
  return [...r, p.at(-1)];
}

/** Desplaza un anillo `d` metros hacia fuera (negativo: hacia dentro). */
export function ensanchar(a, d) {
  let s = 0;
  for (let i = 0; i < a.length; i++) { const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length]; s += x1 * z2 - x2 * z1; }
  const g = s > 0 ? -1 : 1, n = a.length;
  const normal = (p, q) => { const l = distancia(p, q) || 1; return [g * (q[1] - p[1]) / l * -1, g * (q[0] - p[0]) / l]; };
  return a.map((p, i) => {
    const n1 = normal(a[(i + n - 1) % n], p), n2 = normal(p, a[(i + 1) % n]);
    const b = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...b) || 1, c = Math.max(0.5, (b[0] * n1[0] + b[1] * n1[1]) / l);
    return [p[0] + b[0] / l * d / c, p[1] + b[1] / l * d / c];
  });
}

const K = Math.PI * 6378137 / 180;
export const proyeccion = ([lat0, lon0]) => {
  const kx = K * Math.cos(lat0 * Math.PI / 180);
  return {aModelo: ([lat, lon]) => [(lon - lon0) * kx, -(lat - lat0) * K], aGrados: ([x, z]) => [lat0 - z / K, lon0 + x / kx]};
};

/** Contorno en planta de un edificio del trazo (lista de anillos exteriores). */
export function huellas(e) {
  if (e.tramos) return [...e.tramos, ...(e.enlace ? [e.enlace] : [])];
  if (e.contorno) return [e.contorno];
  if (e.forma === 'abanico-norte') return [[...e.curva, ...[...e.frente].reverse()]];
  if (e.forma === 'abanico-sur') return [[...e.concava, ...[...e.convexa].reverse()]];
  if (e.forma === 'anillo') return [Array.from({length: 48}, (_, i) => [e.centro[0] + e.radio * Math.cos(i / 24 * Math.PI), e.centro[1] + e.radio * Math.sin(i / 24 * Math.PI)])];
  throw new Error(`Sin huella: ${e.id}`);
}
/** Superficie de cubierta (descuenta el patio del edificio anular). */
export const cubierta = e => huellas(e).reduce((s, a) => s + area(a), 0) - (e.patio ? Math.PI * e.patio ** 2 : 0);
