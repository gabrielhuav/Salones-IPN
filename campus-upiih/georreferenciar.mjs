// Ajustes que colocan el plantel: croquis del IPN → metros y foto aérea del IPN → croquis.
// Funciones puras; las usan construir-maqueta.mjs y verificar-campus-upiih.mjs.
import {proyeccion} from '../generador-planteles/geometria.mjs';

/** Escala y traslación (sin giro) por mínimos cuadrados: x = s·u + tx, z = s·v + tz. */
export function ajustarCroquis(control) {
  const pr = proyeccion(control.origen);
  const pares = control.osm.puntos.map(p => ({id: p.id, c: p.croquis, m: pr.aModelo(p.grados)}));
  const n = pares.length, media = f => pares.reduce((s, p) => s + f(p), 0) / n;
  const [uc, vc, xc, zc] = [media(p => p.c[0]), media(p => p.c[1]), media(p => p.m[0]), media(p => p.m[1])];
  let num = 0, den = 0;
  for (const {c, m} of pares) { num += (c[0] - uc) * (m[0] - xc) + (c[1] - vc) * (m[1] - zc); den += (c[0] - uc) ** 2 + (c[1] - vc) ** 2; }
  const escala = num / den, tx = xc - escala * uc, tz = zc - escala * vc;
  const aMetros = ([u, v]) => [escala * u + tx, escala * v + tz];
  const residuos = pares.map(({id, c, m}) => { const q = aMetros(c); return {id, dx: q[0] - m[0], dz: q[1] - m[1], error: Math.hypot(q[0] - m[0], q[1] - m[1])}; });
  return {escala, tx, tz, aMetros, residuos, rms: Math.sqrt(residuos.reduce((s, r) => s + r.error ** 2, 0) / n), proyeccion: pr};
}

/** Resuelve A·x = b por eliminación con pivote. */
function resolver(A, b) {
  const n = b.length, M = A.map((f, i) => [...f, b[i]]);
  for (let i = 0; i < n; i++) {
    let k = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j;
    [M[i], M[k]] = [M[k], M[i]];
    for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let q = i; q <= n; q++) M[j][q] -= f * M[i][q]; }
  }
  return M.map((f, i) => f[n] / f[i]);
}

/** Homografía foto → croquis por mínimos cuadrados con coordenadas normalizadas (h33 = 1). */
export function rectificarFoto(control) {
  const pares = control.foto.puntos.map(([nombre, f, c]) => ({nombre, f, c}));
  const norma = pts => {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const d = pts.reduce((s, p) => s + Math.hypot(p[0] - mx, p[1] - my), 0) / pts.length, k = Math.SQRT2 / d;
    return {ir: p => [(p[0] - mx) * k, (p[1] - my) * k], volver: p => [p[0] / k + mx, p[1] / k + my]};
  };
  const N1 = norma(pares.map(p => p.f)), N2 = norma(pares.map(p => p.c));
  const A = Array.from({length: 8}, () => Array(8).fill(0)), b = Array(8).fill(0);
  const sumar = (f, r) => { for (let i = 0; i < 8; i++) { b[i] += f[i] * r; for (let j = 0; j < 8; j++) A[i][j] += f[i] * f[j]; } };
  for (const p of pares) {
    const [x, y] = N1.ir(p.f), [u, v] = N2.ir(p.c);
    sumar([x, y, 1, 0, 0, 0, -u * x, -u * y], u); sumar([0, 0, 0, x, y, 1, -v * x, -v * y], v);
  }
  const h = resolver(A, b);
  const aCroquis = f => { const [x, y] = N1.ir(f), w = h[6] * x + h[7] * y + 1; return N2.volver([(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]); };
  const residuos = pares.map(p => { const q = aCroquis(p.f); return {nombre: p.nombre, px: Math.hypot(q[0] - p.c[0], q[1] - p.c[1])}; });
  return {aCroquis, residuos, rmsPx: Math.sqrt(residuos.reduce((s, r) => s + r.px ** 2, 0) / residuos.length)};
}
