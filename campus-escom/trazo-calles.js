// Medidas de las calles y carriles que rodean a ESCOM. Lo usan el dibujo (vialidades-escom.js) y el tráfico (trafico-escom.js).
// Ejes: OpenStreetMap (calles-escom.js). Anchos, carriles y camellón: aproximados, observados sin medir en imagen satelital y fotos a pie de calle.
import {CALLES} from 'calles-escom';

/** Redondea las esquinas de una polilínea (Chaikin) sin mover sus extremos. */
export function suavizar(p, veces = 2) {
  for (let k = 0; k < veces; k++) { const q = [p[0]];
    for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = Math.min(.25, 6 / L);
      if (i > 1) q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); if (i < p.length - 1) q.push([b[0] - (b[0] - a[0]) * f, b[1] - (b[1] - a[1]) * f]); }
    q.push(p.at(-1)); p = q; }
  return p;
}
/** Polilínea con avance acumulado. `en(s, d)`: punto a `s` metros del inicio y `d` a la derecha del sentido, con el rumbo [ux, uz]. */
export function curva(puntos) {
  const p = puntos.filter((q, i) => !i || Math.hypot(q[0] - puntos[i - 1][0], q[1] - puntos[i - 1][1]) > 1e-6), s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  // Normal de cada vértice (derecha del sentido) con inglete, para que las líneas paralelas no se corten en las vueltas.
  const n = p.map((_, i) => { const u = k => { const [a, b] = [p[k - 1], p[k]], l = s[k] - s[k - 1]; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, a = u(Math.max(1, i)), b = u(Math.min(p.length - 1, i + 1)), m = [-(a[1] + b[1]) / 2, (a[0] + b[0]) / 2], c = Math.max(.35, m[0] * m[0] + m[1] * m[1]); return [m[0] / c, m[1] / c]; });
  const tramo = x => { let a = 1, b = p.length - 1; while (a < b) { const m = (a + b) >> 1; if (s[m] < x) a = m + 1; else b = m; } return a; };
  return {p, s, n, largo: s.at(-1),
    en(x, d = 0) { const i = tramo(x), l = s[i] - s[i - 1], t = (x - s[i - 1]) / l, a = p[i - 1], b = p[i], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = n[i - 1][0] + (n[i][0] - n[i - 1][0]) * t, nz = n[i - 1][1] + (n[i][1] - n[i - 1][1]) * t; return [a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + nz * d, ux, uz]; },
    /** Avance del punto de la polilínea más cercano a (x, z). */
    cerca(x, z) { let m = [Infinity, 0]; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = s[i] - s[i - 1], t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l))), e = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z); if (e < m[0]) m = [e, s[i - 1] + t * l]; } return m[1]; },
    /** Paralela a `d` metros a la derecha, entre dos avances. */
    paralela(d, s0 = 0, s1 = s.at(-1)) { const q = [this.en(s0, d).slice(0, 2)]; for (let i = 0; i < p.length; i++) if (s[i] > s0 + .05 && s[i] < s1 - .05) q.push([p[i][0] + n[i][0] * d, p[i][1] + n[i][1] * d]); q.push(this.en(s1, d).slice(0, 2)); return q; }};
}

export const EJE = Object.fromEntries(Object.entries(CALLES).map(([k, p]) => [k, curva(suavizar(p))]));

// Distancias al eje, positivas a la derecha del sentido.
export const ORIENTE = {guarnicion: 4.5, trole: 2.9, doble: 1.3, carril: [-.25, -3.35], raya: -1.8, borde: -4.9, estacionados: -6.05, camellon: -7.2};
export const PONIENTE = {guarnicion: 4.9, trole: 3.3, doble: 1.7, carril: [.1, -3], raya: -1.5, borde: -4.9, camellon: -4.9};
export const INTERNA = {media: 3.2, carril: 1.6};
export const PASO_AVENIDA = 118;            // X del paso peatonal que cruza la avenida
export const COTA = {asfalto: .06, raya: .078, rueda: .075, banqueta: .16, cajon: .235};
export const ENTRADA = [[119.01, -7.85], [102.2, -14.9]];   // vía de servicio 83450088 de OSM: entrada al estacionamiento

/** Salida del mismo estacionamiento, igual que la entrada (señalada por Gabriel, 31 dic 2026). */
export const SALIDA = [[82.29, 69.23], [65.4, 63.5]];
/** Bocas de la calle interna hacia ESCOM: eje desde el centro de la calle, media anchura del corte en la guarnición y perfil [avance, cota] de la rampa. */
export const BOCAS = [
  {id: 'entrada', eje: ENTRADA, corte: 5.4, media: 3.6, perfil: [[2.6, COTA.asfalto - .002], [6, .14], [9, .236], [15.5, .24]]},
  {id: 'salida', eje: SALIDA, corte: 5.4, media: 3.3, perfil: [[2.6, COTA.asfalto - .002], [6, .14], [9, .236], [16.5, .24]]},
  {id: 'subterraneo', eje: [[70.91, 93.51], [61.2, 88.94]], corte: 4.8, media: 2.7, perfil: [[2.6, COTA.asfalto - .002], [5.4, .14], [9.6, .224], [10.6, .226]]},
  {id: 'terreno', eje: [[64.92, 106.15], [50, 99.06]], corte: 5, media: 3.1, perfil: [[2.6, COTA.asfalto - .002], [5.6, .12], [9, .145], [16.3, .15]]},
];

/** Avances de la avenida que se repiten: paso peatonal, retornos y tramo con autos estacionados. */
const o = EJE.oriente, w = EJE.poniente;
const dePaso = (() => { let a = o.cerca(110, -108), b = o.cerca(130, -95); while (b - a > .02) { const m = (a + b) / 2; if (o.en(m)[0] < PASO_AVENIDA) a = m; else b = m; } return a; })();
const [px, pz, pu, pv] = o.en(dePaso), cruce = w.cerca(px + pv * 19.5, pz - pu * 19.5);
export const AVANCE = {
  pasoO: dePaso, pasoP: cruce,
  retornoO: o.cerca(...CALLES.retornoPoniente[0]), retornoP: w.cerca(...CALLES.retornoPoniente[1]),
  corredorO: o.cerca(...CALLES.retornoOriente[0]), corredorP: w.cerca(...CALLES.retornoOriente[1]),
  glorietaO: o.cerca(-47.3, -184.3), semaforoA: w.cerca(-4.6, -203.07), semaforoB: w.cerca(-84.4, -208.27),
};
/** Tramos de la fila de autos estacionados junto al camellón (avance desde el inicio del eje oriente). */
export const FILA_AVENIDA = [[AVANCE.retornoO + 9, dePaso - 7], [dePaso + 7, AVANCE.corredorO - 16], [AVANCE.glorietaO + 34, AVANCE.retornoO - 9]];
/** Lugares de la fila: [x, z, giro] con el auto mirando en el sentido de la calzada. */
export const LUGARES_AVENIDA = FILA_AVENIDA.flatMap(([a, b]) => Array.from({length: Math.floor((b - a) / 6)}, (_, i) => { const [x, z, ux, uz] = o.en(a + 3 + i * 6, ORIENTE.estacionados); return [x, z, Math.atan2(ux, uz)]; }));
