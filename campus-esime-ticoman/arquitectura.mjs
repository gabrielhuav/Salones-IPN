// Arquitectura propia de ESIME Ticomán: fachadas, techos, aeronaves, plazas y lindero con forma propia, en lugar de cajas iguales.
// La llama generador-planteles/construir-maqueta.mjs con la maqueta terminada; lo que devuelve se dibuja en escena.js (piezasPropias).
//
// Fuentes (detalle por zona en REVISION_50_ZONAS_2026-12-24.md). Cada grupo dice en `nota` qué se vio y qué es supuesto.
//   OSM    huellas de los ocho edificios, canchas y andadores (ODbL).
//   LAM    plano del directorio que publica el IPN (planouesimetic.jpg), ajustado a OSM.
//   GOB    foto del Edificio de Gobierno · AER foto aérea oblicua de la unidad · HAN foto del hangar (historia de la escuela, IPN).
//   B727   foto del laboratorio Boeing 727 · SEPI foto del Edificio D · BIB foto de la Biblioteca (IPN).
//   M23    Memoria 2023 del IPN, láminas 2 y 50 del PDF: casetas, cancha, reja, andador y plazas.
//   ESRI   posición de las aeronaves de la revisión del 23 de diciembre (detalles derivados, sin imagen).
import {crearLapiz} from './trazo.mjs';

// c color, r rugosidad, m metal, n nombre de la malla (acabado-planteles.js elige el acabado por el nombre).
export const MATERIALES = {
  concreto: {c: '#dedacf', n: 'Concreto'}, concretoOscuro: {c: '#a9a599', n: 'Concreto_oscuro'}, precolado: {c: '#f1efe8', n: 'Precolado_blanco'},
  junta: {c: '#b9b7af', n: 'Juntas_precolado', plano: 1}, olivo: {c: '#8d9142', n: 'Franja_portada_olivo'}, durazno: {c: '#dcbc98', n: 'Muro_durazno'},
  crema: {c: '#ece3cd', n: 'Muro_crema'}, antepecho: {c: '#d8c9a4', n: 'Antepecho_crema'}, piedra: {c: '#aaa595', n: 'Muro_de_piedra'},
  lamina: {c: '#e8eae5', r: 0.55, n: 'Lamina_clara'}, laminaRoja: {c: '#9a4844', r: 0.6, n: 'Techo_lamina_roja'}, laminaRojaCanto: {c: '#7f3a37', r: 0.6, n: 'Techo_nervaduras'},
  laminaBlanca: {c: '#dcd9cf', r: 0.6, n: 'Techo_lamina_clara'}, translucida: {c: '#e6dfca', r: 0.35, n: 'Techo_lamina_translucida'}, dorada: {c: '#c4a872', r: 0.4, n: 'Alero_boveda'},
  verde: {c: '#1f5c46', r: 0.6, n: 'Franja_herreria'}, azul: {c: '#2c3f68', r: 0.6, n: 'Faldon_azul'}, guinda: {c: '#7a2230', r: 0.6, n: 'Reja_guinda'},
  azotea: {c: '#8c4a46', n: 'Azotea_impermeabilizada'}, azoteaC: {c: '#8b8580', n: 'Azotea_gris'}, azoteaMalva: {c: '#8d7b75', n: 'Azotea_malva'}, azoteaMalvaJunta: {c: '#75645f', n: 'Azotea_malva_juntas'}, azoteaB: {c: '#8f7a6e', n: 'Azotea_rosada'},
  vidrio: {c: '#4f6878', r: 0.2, m: 0.1, n: 'Ventanas', plano: 1}, canceleria: {c: '#3c4248', r: 0.5, m: 0.3, n: 'Marco_canceleria', plano: 1}, puerta: {c: '#3d4b55', r: 0.35, n: 'Puertas', plano: 1},
  beige: {c: '#d9c48c', r: 0.7, n: 'Caseta_beige'}, interior: {c: '#6e6a62', n: 'Interior_muro'}, pisoNave: {c: '#c9ccca', r: 0.4, n: 'Piso_nave'}, pisoFranja: {c: '#4f7f6a', r: 0.4, n: 'Piso_franja'},
  acero: {c: '#4a5055', r: 0.5, m: 0.4, n: 'Estructura_de_acero'}, tubo: {c: '#2d3134', r: 0.5, m: 0.4, n: 'Barandal_tubo'}, tuboGuinda: {c: '#7a2230', r: 0.5, m: 0.3, n: 'Barandal_guinda'},
  adoquin: {c: '#cbbfae', n: 'Superficie_adoquin'}, pisoOscuro: {c: '#625c58', n: 'Superficie_piso_oscuro'}, tezontle: {c: '#84564b', n: 'Superficie_tezontle'}, sombra: {c: '#e8dcae', r: 0.7, n: 'Sombra_crema'}, adoquinRojo: {c: '#b0705c', n: 'Superficie_cenefa'}, losaConcreto: {c: '#dad6ca', n: 'Superficie_concreto'}, amarillo: {c: '#e3b92f', r: 0.7, n: 'Guarnicion_amarilla'},
  moradoCancha: {c: '#50507c', r: 0.8, n: 'Superficie_deportiva_morada'}, pastoCancha: {c: '#2f5b45', r: 0.95, n: 'Superficie_deportiva_pasto'}, zonaCancha: {c: '#3f8f88', r: 0.8, n: 'Superficie_deportiva_area'}, lineaCancha: {c: '#f1efe6', n: 'Linea_deportiva', plano: 1},
  seto: {c: '#4d7a45', n: 'Seto'}, tierra: {c: '#8a735a', n: 'Tierra_jardinera'}, malla: {c: '#9aa3a5', r: 0.5, m: 0.3, n: 'Malla_ciclonica'},
  avion: {c: '#eceeef', r: 0.35, m: 0.1, n: 'Aviones_blanco'}, avionGris: {c: '#aeb3b7', r: 0.4, m: 0.25, n: 'Aviones_gris'}, avionLinea: {c: '#22282d', r: 0.5, n: 'Aviones_linea'}, llanta: {c: '#1d1f21', n: 'Aviones_llanta'},
  avionRojo: {c: '#b3392f', r: 0.45, n: 'Aviones_rojo'}, avionVerde: {c: '#3c7a58', r: 0.45, n: 'Aviones_verde'}, avionAzul: {c: '#2f5a93', r: 0.45, n: 'Aviones_azul'},
  foco: {c: '#f4f1df', r: 0.3, n: 'Lampara_foco'}, equipo: {c: '#c5c9c8', r: 0.6, n: 'Equipo_azotea'}, panel: {c: '#1d314a', r: 0.25, m: 0.45, n: 'Panel_solar'}, mesa: {c: '#d8d4c8', n: 'Mesa_concreto'}, banco: {c: '#6b2028', n: 'Banco_guinda'},
};

const media = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/** Anillo con las esquinas de más de `min` grados redondeadas a radio r. */
function redondear(anillo, indices, r, pasos = 5) {
  return anillo.flatMap((p, i) => {
    if (!indices.includes(i)) return [p];
    const a = anillo[(i - 1 + anillo.length) % anillo.length], b = anillo[(i + 1) % anillo.length];
    const u = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const ua = u(a), ub = u(b), A = [p[0] + ua[0] * r, p[1] + ua[1] * r], B = [p[0] + ub[0] * r, p[1] + ub[1] * r];
    return Array.from({length: pasos + 1}, (_, k) => { const t = k / pasos, s = 1 - t; return [s * s * A[0] + 2 * s * t * p[0] + t * t * B[0], s * s * A[1] + 2 * s * t * p[1] + t * t * B[1]]; });
  });
}

/** Pretil sobre el borde de un anillo. */
function pretil(L, mat, anillo, y, alto, grueso = 0.28) {
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.02) continue;
    const e = grueso / 2 / l; // cierra la esquina
    L.caja(mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l * (1 + 2 * e), grueso, y, alto, Math.atan2(b[1] - a[1], b[0] - a[0]));
  }
}

/** Unidades de aire, registros y domos repartidos sobre una azotea (ilustrativos). */
function equipos(L, F, lista, y) {
  for (const [t, d, an = 1.6, fo = 1.1, al = 0.8] of lista) { F.caja('concretoOscuro', t - an / 2, t + an / 2, y, y + 0.12, -d - fo / 2, -d + fo / 2); F.caja('equipo', t - an / 2 + 0.05, t + an / 2 - 0.05, y + 0.12, y + 0.12 + al, -d - fo / 2 + 0.05, -d + fo / 2 - 0.05); }
}

/** Nervaduras a lo largo de una azotea de cuatro esquinas (0-1 es el lado largo). */
function nervar(L, [a, b, c, d], y, paso = 1.15, mat = 'azoteaMalvaJunta') {
  const n = Math.round(Math.hypot(d[0] - a[0], d[1] - a[1]) / paso), en = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  for (let k = 1; k < n; k++) { const p = en(a, d, k / n), q = en(b, c, k / n); L.barra(mat, [...en(p, q, 0.01)].toSpliced(1, 0, y + 0.03), [...en(p, q, 0.99)].toSpliced(1, 0, y + 0.03), 0.12, 0.05); }
}

/** Mesa redonda de concreto con cuatro bancos guinda (SEPI, M23). */
function mesa(L, x, z, giro = 0) {
  L.cilindro('mesa', x, z, 0.18, 0.18, 0.1, 0.62, 8); L.cilindro('mesa', x, z, 0.55, 0.55, 0.72, 0.08, 12);
  for (let k = 0; k < 4; k++) { const a = giro + k * Math.PI / 2; L.cilindro('banco', x + Math.cos(a) * 1.0, z + Math.sin(a) * 1.0, 0.2, 0.2, 0.1, 0.42, 8); }
}

/** Jardinera circular con arbusto. */
function jardinera(L, x, z, r = 1.3) {
  L.cilindro('concreto', x, z, r, r * 1.08, 0.1, 0.55, 18); L.cilindro('tierra', x, z, r * 0.88, r * 0.88, 0.62, 0.05, 18);
  for (let k = 0; k < 5; k++) { const a = k * 1.257; L.cilindro('seto', x + Math.cos(a) * r * 0.45, z + Math.sin(a) * r * 0.45, r * 0.34, r * 0.12, 0.65, 0.5 + 0.12 * (k % 3), 7); }
}

/** Seto recortado a lo largo de una fachada. */
const seto = (F, t0, t1, d, alto = 0.9, fondo = 0.8) => F.caja('seto', t0, t1, 0.05, alto, d, d + fondo);

// ───────────────────────────── Edificios ─────────────────────────────

/** Laboratorios Pesados y Hangar: nave de lámina con la mitad norte más alta, frente a dos aguas abierto y tragaluces. */
function hangar(L, e) {
  const [NO, , NE, SE, SO] = [e[0], e[1], e[4], e[3], e[2]].map((p, i) => p), W = 47.6;
  // Orden de OSM: noroeste, suroeste, sureste, noreste, quiebre a 8.6 m del noreste.
  const no = e[0], so = e[1], se = e[2], ne = e[3], c = media([no, so, se, ne]);
  const N = L.cara(no, ne, c), S = L.cara(so, se, c), O = L.cara(no, so, c), E = L.cara(ne, se, c), LARGO = O.largo, C = W / 2, corte = 29;
  L.grupo('hangar', {edificio: 'pesados-hangar', nota: 'HAN: frente a dos aguas de lámina clara con vano ancho, naves laterales bajas y extractor en la cumbrera. AER: mitad norte más alta, extractores y tragaluces transversales. M23 y ESRI: techo rojo. B727: remates verdes y muro de piedra. Alturas estimadas con el auto de la foto.'});
  const y = {alero: 4.8, cumbreraS: 8.0, laterAlto: 6.3, aleroN: 7.2, cumbreraN: 10.0, a: 8.6, b: W - 8.6};
  const T = (s, h, r) => N.p3(s, h, -r); // s: a lo ancho desde el poniente; r: hacia el sur
  // Techos (láminas delgadas de dos caras).
  const faldon = (s0, y0, s1, y1, r0, r1, luces = true) => {
    const vuelo = 0.35, pend = (y1 - y0) / (s1 - s0), sx = s0 + (s0 < C ? -vuelo : 0), sy = s1 + (s1 > C ? vuelo : 0);
    const h = s => y0 + (s - s0) * pend;
    L.plano('laminaRoja', [T(sx, h(sx), r0), T(sy, h(sy), r0), T(sy, h(sy), r1), T(sx, h(sx), r1)]);
    for (let r = r0 + 1.05; r < r1 - 0.3; r += 2.1) L.barra('laminaRojaCanto', T(sx, h(sx) + 0.03, r), T(sy, h(sy) + 0.03, r), 0.09, 0.05);
    if (luces) for (let r = r0 + 3.15; r < r1 - 1.5; r += 6.3) L.barra('translucida', T(sx + 1.2, h(sx + 1.2) + 0.05, r), T(sy - 0.8, h(sy - 0.8) + 0.05, r), 0.95, 0.05);
    for (const s of [sx, sy]) if (s < 0 || s > W) L.barra('concretoOscuro', T(s, h(s) - 0.12, r0), T(s, h(s) - 0.12, r1), 0.22, 0.2); // canalón
  };
  faldon(0, y.alero, C, y.cumbreraS, corte, LARGO + 0.35); faldon(C, y.cumbreraS, W, y.alero, corte, LARGO + 0.35);
  faldon(y.a, y.aleroN, C, y.cumbreraN, -0.35, corte); faldon(C, y.cumbreraN, y.b, y.aleroN, -0.35, corte);
  faldon(0, y.alero, y.a, y.laterAlto, -0.2, corte, true); faldon(y.b, y.laterAlto, W, y.alero, -0.2, corte, true);
  L.barra('laminaRojaCanto', T(C, y.cumbreraS + 0.08, corte), T(C, y.cumbreraS + 0.08, LARGO + 0.35), 0.7, 0.1);
  L.barra('laminaRojaCanto', T(C, y.cumbreraN + 0.08, -0.35), T(C, y.cumbreraN + 0.08, corte), 0.7, 0.1);
  // Extractor longitudinal sobre la cumbrera del frente (HAN) y extractores de hongo (AER).
  L.tubo('lamina', T(C, y.cumbreraN + 0.95, 0.4), T(C, y.cumbreraN + 0.95, 9.5), 0.85, 10);
  for (const [s, r] of [[C - 7, 38], [C + 7, 38], [C - 7, 46], [C + 7, 46], [C - 7, 54], [C + 7, 54]]) {
    const h = y.alero + (y.cumbreraS - y.alero) * (1 - Math.abs(s - C) / C), [x, , z] = T(s, 0, r);
    L.cilindro('laminaRojaCanto', x, z, 0.35, 0.35, h - 0.1, 0.7, 10); L.cilindro('laminaRoja', x, z, 0.62, 0.3, h + 0.6, 0.35, 10);
  }
  // Frente norte: jambas, dintel a dos aguas y vano de 24.6 × 5.5 m.
  const v0 = 11.5, v1 = 36.1, vh = 5.5, hN = s => y.aleroN + (y.cumbreraN - y.aleroN) * (1 - Math.abs(s - C) / (C - y.a));
  N.plano('lamina', [[y.a, 0], [v0, 0], [v0, hN(v0)], [y.a, hN(y.a)]]); N.plano('lamina', [[v1, 0], [y.b, 0], [y.b, hN(y.b)], [v1, hN(v1)]]);
  N.plano('lamina', [[v0, vh], [C, vh], [C, hN(C)], [v0, hN(v0)]]); N.plano('lamina', [[C, vh], [v1, vh], [v1, hN(v1)], [C, hN(C)]]);
  N.plano('lamina', [[0, 0], [y.a, 0], [y.a, y.laterAlto], [0, y.alero]]); N.plano('lamina', [[y.b, 0], [W, 0], [W, y.alero], [y.b, y.laterAlto]]);
  for (let s = 0.7; s < W; s += 0.7) { const enVano = s > v0 && s < v1, alto = s < y.a ? y.alero + (y.laterAlto - y.alero) * s / y.a : s > y.b ? y.laterAlto - (y.laterAlto - y.alero) * (s - y.b) / y.a : hN(s); N.lamina('junta', s - 0.03, s + 0.03, enVano ? vh : 0.05, alto - 0.05, 0.03); }
  N.caja('verde', v0 - 0.25, v0, 0, vh + 0.25, -0.1, 0.12); N.caja('verde', v1, v1 + 0.25, 0, vh + 0.25, -0.1, 0.12); N.caja('verde', v0, v1, vh, vh + 0.25, -0.1, 0.12);
  for (const [a, b] of [[[y.a, y.aleroN], [C, y.cumbreraN]], [[C, y.cumbreraN], [y.b, y.aleroN]], [[0, y.alero], [y.a, y.laterAlto]], [[y.b, y.laterAlto], [W, y.alero]]]) N.barra('verde', [a[0], a[1] - 0.12, 0.08], [b[0], b[1] - 0.12, 0.08], 0.12, 0.26);
  N.puerta(4.2, 1.8, 2.3); N.puerta(43.6, 1.8, 2.3);
  // Interior visible desde el vano: piso en dos tonos, taller de dos niveles al fondo, estructura y dos avionetas (HAN, M23).
  const [q0, q1, q2, q3] = [T(y.a + 0.2, 0, 0.1), T(y.b - 0.2, 0, 0.1), T(y.b - 0.2, 0, corte - 0.3), T(y.a + 0.2, 0, corte - 0.3)].map(p => [p[0], p[2]]);
  L.losa('pisoNave', [q0, q1, q2, q3], 0.12);
  for (const s of [y.a + 2.2, y.b - 2.2]) N.caja('pisoFranja', s - 0.9, s + 0.9, 0.12, 0.14, -corte + 1, -0.4);
  N.caja('pisoFranja', y.a + 2.2, y.b - 2.2, 0.12, 0.14, -corte + 1, -corte + 2.4);
  N.caja('interior', y.a, y.b, 0, 6.6, -corte + 0.1, -corte + 0.4); N.caja('interior', y.a - 0.15, y.a + 0.15, 0, y.laterAlto + 0.7, -corte, -0.3); N.caja('interior', y.b - 0.15, y.b + 0.15, 0, y.laterAlto + 0.7, -corte, -0.3);
  N.caja('piedra', y.a + 0.3, y.b - 0.3, 0.12, 1.2, -corte + 0.4, -corte + 0.55);
  for (let s = y.a + 3; s < y.b - 2; s += 5) { N.lamina('antepecho', s - 1.3, s + 1.3, 0.14, 3.4, -corte + 0.6); N.lamina('vidrio', s + 1.6, s + 3.2, 1.3, 2.9, -corte + 0.6); N.lamina('vidrio', s - 1.6, s + 2.4, 4.1, 5.4, -corte + 0.6); }
  for (let r = 3; r < corte; r += 6.2) {
    for (const s of [y.a + 0.45, y.b - 0.45]) { const p = N.p(s, -r); L.caja('acero', p[0], p[1], 0.3, 0.45, 0.1, 6.9, N.giro); }
    for (const [s0, s1, h0, h1] of [[y.a + 0.4, C, y.aleroN - 0.25, y.cumbreraN - 0.3], [C, y.b - 0.4, y.cumbreraN - 0.3, y.aleroN - 0.25]]) {
      L.barra('acero', T(s0, h0, r), T(s1, h1, r), 0.18, 0.3); L.barra('acero', T(s0, 6.6, r), T(s1, 7.7, r), 0.12, 0.14);
      for (let k = 1; k < 6; k++) { const t = k / 6, u = (k - 0.5) / 6, a = s0 + (s1 - s0) * t, b = s0 + (s1 - s0) * u; L.barra('acero', T(a, h0 + (h1 - h0) * t, r), T(b, 6.6 + 1.1 * (h0 < h1 ? u : 1 - u) , r), 0.08); }
    }
  }
  avioneta(L, ...N.p(17.5, -10), N.giro + 1.9, {ala: 'baja', franja: 'avionVerde', largo: 8.2, enverga: 11}); avioneta(L, ...N.p(30, -14), N.giro + 1.3, {ala: 'alta', franja: 'avionRojo', largo: 8, enverga: 10.8});
  L.grupo('hangar');
  // Fachada sur (Pesados): muro de piedra entre columnas, faldón de lámina y remate verde.
  const hS = s => y.alero + (y.cumbreraS - y.alero) * (1 - Math.abs(s - C) / C);
  S.plano('piedra', [[0, 0], [S.largo, 0], [S.largo, 3.6], [0, 3.6]]);
  S.plano('lamina', [[0, 3.6], [S.largo, 3.6], [S.largo, y.alero], [C, y.cumbreraS], [0, y.alero]]);
  for (let s = 0; s <= S.largo + 0.1; s += S.largo / 8) { const t = Math.min(S.largo - 0.2, Math.max(0.2, s)); S.caja('concretoOscuro', t - 0.2, t + 0.2, 0, hS(t) - 0.15, 0, 0.22); }
  S.barra('verde', [0, y.alero - 0.1, 0.12], [C, y.cumbreraS - 0.1, 0.12], 0.12, 0.28); S.barra('verde', [C, y.cumbreraS - 0.1, 0.12], [S.largo, y.alero - 0.1, 0.12], 0.12, 0.28);
  S.puerta(9, 3.4, 3.2, {mat: 'verde'}); S.puerta(33, 3.4, 3.2, {mat: 'verde'});
  for (const s of [3.4, 15, 21, 27, 39, 44.5]) S.ventanal(s - 1.7, s + 1.7, 2.4, 3.3, {paso: 1.1});
  // Muros laterales: basamento de piedra, ventanas altas y lámina.
  for (const F of [O, E]) {
    F.plano('piedra', [[0, 0], [F.largo, 0], [F.largo, 2.5], [0, 2.5]]); F.plano('lamina', [[0, 3.7], [F.largo, 3.7], [F.largo, y.alero], [0, y.alero]]);
    for (let k = 0; k < 10; k++) { const p = F.largo / 10, t = k * p; F.ventanal(t + 0.35, t + p - 0.35, 2.5, 3.7, {paso: 1.2}); }
    for (let k = 0; k <= 10; k++) { const t = Math.min(F.largo - 0.18, Math.max(0.18, k * F.largo / 10)); F.caja('concretoOscuro', t - 0.18, t + 0.18, 0, y.alero - 0.1, 0, 0.2); }
    F.caja('verde', 0, F.largo, y.alero - 0.25, y.alero, 0.05, 0.14); F.puerta(F.largo * 0.55, 2.4, 2.4, {mat: 'verde', d: 0.05});
  }
  // Muro corto entre la mitad alta y la baja, y costados altos de la nave norte.
  N.plano('lamina', [[y.a, 5], [y.b, 5], [y.b, y.aleroN], [C, y.cumbreraN], [y.a, y.aleroN]], -corte);
  for (const s of [y.a, y.b]) { const a = T(s, y.laterAlto - 0.1, 0), b = T(s, y.laterAlto - 0.1, corte); L.plano('lamina', [a, b, [b[0], y.aleroN, b[2]], [a[0], y.aleroN, a[2]]]); }
  // Anexos que dibuja la lámina: dos al poniente, uno al oriente y uno al sur (este último y el oriente, sin rótulo).
  modulo(L, O, 15.5, 22, 5, {alto: 3, techo: 'laminaBlanca', muro: 'precolado'}); modulo(L, O, 0.8, 11.8, 5, {alto: 3.2, techo: 'laminaBlanca', muro: 'precolado'});
  modulo(L, E, 1.2, 12.8, 4, {alto: 2.9, techo: 'laminaRoja', muro: 'precolado'}); modulo(L, S, 7.2, 15.5, 3.4, {alto: 2.9, techo: 'laminaRoja', muro: 'precolado', puerta: false});
}

/** Módulo adosado a una fachada: cuerpo, techo con alero, puerta y ventanas al frente. */
function modulo(L, F, t0, t1, fondo, {alto = 3, techo = 'laminaBlanca', muro = 'precolado', puerta = true} = {}) {
  F.caja(muro, t0, t1, 0, alto, 0.02, fondo); F.caja(techo, t0 - 0.35, t1 + 0.35, alto, alto + 0.16, 0, fondo + 0.5);
  const w = t1 - t0;
  if (puerta) F.puerta(t0 + w * 0.5, 1.1, 2.15, {d: fondo, hojas: 1});
  for (const k of w > 6 ? [0.2, 0.8] : [0.18]) F.ventanal(t0 + w * k - Math.min(1.2, w * 0.15), t0 + w * k + Math.min(1.2, w * 0.15), 1, 2.1, {d: fondo, paso: 1});
}

/** Edificio A · Gobierno: bloque de siete vanos con pórtico de doble altura y ala con galería (GOB); banda corrida al sur (AER). */
function gobierno(L, e) {
  // Orden de OSM: 0 e, 2 sur, 3 suroeste, 5 noroeste-norte, 7 esquina del bloque, 8 quiebre.
  const [b, sE, , sO, , nO, , bE, q] = e, c = media(e);
  L.grupo('gobierno', {edificio: 'edificio-a', nota: 'GOB: bloque de dos niveles con siete vanos, tres de doble altura, faldón ancho de concreto, costado con ventanas chicas, ala con galería, mástil guinda y antenas. AER: banda de ventanas en dos niveles al sur. Google Maps, sólo para mirar, diciembre de 2026: azotea parda con nervaduras a lo largo. Interior y medidas de vanos, estimados.'});
  const N = L.cara(nO, bE, c), S = L.cara(sO, sE, c), O = L.cara(sO, nO, c), A = L.cara(q, b, c), X = L.cara(b, sE, c), Q = L.cara(bE, q, [bE[0] - 5, bE[1]]);
  const B = N.largo, D = O.largo, h1 = 3.55, top = 8.2, falda = 6.65, paso = B / 7;
  // Bloque: cuerpo atrás, crujías laterales al frente y pórtico abierto en los tres vanos del centro.
  N.caja('concreto', 0, B, 0, 7.6, -D, -4.6);
  for (const [t0, t1] of [[0, 2 * paso], [5 * paso, B]]) {
    N.caja('concretoOscuro', t0 + 0.1, t1 - 0.1, 0, falda, -4.6, -0.95);
    for (const y of [0.15, h1 + 0.45]) for (let k = 0; k < 2; k++) {
      const a = t0 + k * paso + 0.28, z = a + paso - 0.56;
      N.caja('antepecho', a, z, y, y + 0.95, -0.95, -0.8); N.ventanal(a, z, y + 0.95, y + 2.45, {d: -0.9, paso: 1});
    }
    N.caja('concreto', t0, t1, h1 - 0.35, h1 + 0.45, -0.9, -0.02);
  }
  N.lamina('vidrio', 2 * paso + 0.2, 5 * paso - 0.2, 0.15, 6.5, -4.55);
  for (let k = 0; k <= 9; k++) { const t = 2 * paso + 0.2 + (3 * paso - 0.4) * k / 9; N.lamina('canceleria', t - 0.05, t + 0.05, 0.15, 6.5, -4.5); }
  N.lamina('canceleria', 2 * paso, 5 * paso, h1 - 0.15, h1 + 0.25, -4.48); N.puerta(3.5 * paso, 2.2, 2.4, {d: -4.5});
  N.caja('concreto', 0, B, falda, falda + 0.25, -4.6, 0); // losa sobre el pórtico
  for (let k = 0; k <= 7; k++) { const t = Math.min(B - 0.22, Math.max(0.22, k * paso)); N.caja('precolado', t - 0.22, t + 0.22, 0, falda, -0.62, 0.02); }
  N.caja('losaConcreto', -0.4, B + 0.4, 0, 0.15, -4.6, 1.6);
  for (const s of [0, 1]) N.caja('losaConcreto', 1.6 * paso, 5.4 * paso, 0, 0.1 - s * 0.05, 1.6 + s * 0.35, 1.95 + s * 0.35);
  // Faldón y azotea del bloque.
  const bloque = [N.p(-0.25, 0.3), N.p(B + 0.25, 0.3), N.p(B + 0.25, -D - 0.1), N.p(-0.25, -D - 0.1)];
  pretil(L, 'precolado', bloque, falda, top - falda, 0.34); L.losa('azoteaMalva', bloque, 7.62); nervar(L, bloque, 7.62);
  // Costado poniente del bloque: cuatro ventanas chicas (GOB).
  for (const t of [3.2, 6]) for (const y of [1.2, 4.6]) O.ventanal(D - t - 0.6, D - t + 0.6, y, y + 1.2, {paso: 0.6});
  for (const t of [4, 9]) for (const y of [1.2, 4.6]) O.ventanal(t - 1, t + 1, y, y + 1.2, {paso: 1});
  O.lamina('junta', 0.2, D - 0.2, h1 + 0.02, h1 + 0.08, 0.02);
  // Ala: planta baja cerrada, galería con antepecho en el nivel 1 y faldón blanco.
  const W = A.largo, dA = X.largo, yA = 7.0;
  A.caja('concreto', -7.4, W, 0, 3.4, -dA, 0); A.caja('concretoOscuro', -7.4, W, 3.4, 6.2, -dA, -2.1); A.caja('concreto', -7.4, W, 6.2, 6.45, -dA, 0.35);
  A.caja('concreto', 0, W, 3.3, 4.45, -0.16, 0.06); // antepecho de la galería
  for (let k = 0; k <= 8; k++) { const t = 0.2 + (W - 0.4) * k / 8; A.caja('precolado', t - 0.16, t + 0.16, 0, 6.3, -0.3, 0.12); }
  for (let k = 0; k < 8; k++) { const p = W / 8, t = k * p; if (k === 2 || k === 6) A.puerta(t + p / 2, 1.8, 2.3); else A.ventanal(t + 0.45, t + p - 0.45, 1, 2.5, {paso: 1.1}); A.puerta(t + 1, 0.95, 2.2 + 0, {d: 0.01, hojas: 1}) ; A.ventanal(t + 1.8, t + p - 0.3, 4.5, 5.9, {d: -2.08, paso: 0.9}); }
  const ala = [A.p(0.1, 0.35), A.p(W + 0.2, 0.35), A.p(W + 0.2, -dA - 0.1), A.p(0.1, -dA - 0.1)];
  pretil(L, 'precolado', ala, 6.35, yA - 6.35 + 0.25, 0.26); L.losa('azoteaMalva', ala, 6.5); nervar(L, ala, 6.5);
  X.ventanal(2, dA - 2, 1, 2.4, {paso: 1.2}); X.ventanal(2, dA - 2, 4.4, 5.8, {paso: 1.2});
  // Fachada sur: dos bandas corridas entre columnas y acceso a un tercio del poniente (AER).
  const G = S.largo;
  for (const [y0, y1] of [[1.0, 2.7], [4.4, 6.0]]) for (let k = 0; k < 14; k++) { const p = G / 14, t = k * p; if (y0 < 2 && k === 4) continue; S.ventanal(t + 0.2, t + p - 0.2, y0, y1, {paso: 1.5}); }
  for (let k = 0; k <= 14; k++) { const t = Math.min(G - 0.16, Math.max(0.16, k * G / 14)); S.caja('concretoOscuro', t - 0.16, t + 0.16, 0, 6.35, 0, 0.18); }
  S.caja('concreto', 0, G, 3.1, 4.1, 0.02, 0.24); S.caja('precolado', 0, G, 6.2, 7.0, 0.02, 0.4); S.puerta(4.5 * G / 14, 2.4, 2.6, {d: 0.05}); S.caja('concreto', 4 * G / 14 - 0.5, 5 * G / 14 + 0.5, 2.75, 2.95, 0.1, 2.2);
  // Mástil, antenas y equipos.
  const m = N.p(B + 4.5, 6.5); L.cilindro('concreto', m[0], m[1], 1.1, 1.1, 0, 0.4, 12); L.cilindro('guinda', m[0], m[1], 0.13, 0.08, 0.4, 13.5, 10);
  for (const [t, d, h] of [[9.4, 4, 3.4], [13.4, 5, 6.5], [13.0, 6, 2.2]]) { const p = N.p(t, -d); L.cilindro('equipo', p[0], p[1], 0.06, 0.04, 7.6, h, 6); }
  const pl = N.p(7, -5); L.cilindro('equipo', pl[0], pl[1], 0.05, 0.05, 7.6, 0.9, 6); L.cilindro('equipo', pl[0], pl[1], 0.1, 0.55, 8.4, 0.3, 10);
  equipos(L, N, [[3, 8], [12, 9], [6, 12, 2.4, 1.6, 1.1]], 7.62); equipos(L, A, [[5, 5], [12, 6], [20, 5], [26, 6]], 6.5);
}

/** Edificios B y E: dos niveles, corredor abierto al sur, testeros claros y azotea roja (AER). */
function aulas(L, id, e, {edificio, barandal, nota, techo}) {
  const [sO, nO, nE, sE] = e, c = media(e);
  L.grupo(id, {edificio, nota});
  const S = L.cara(sO, sE, c), N = L.cara(nO, nE, c), O = L.cara(sO, nO, c), E = L.cara(nE, sE, c), G = S.largo, D = O.largo, vol = 2.1, h = 3.4, n = Math.round(G / 3.65), p = G / n;
  S.caja('concreto', 0.25, G - 0.25, 0, 6.9, -D, -vol);
  for (const F of [O, E]) { F.caja('precolado', 0, D, 0, 7.75, -0.25, 0.06); F.lamina('junta', 0.1, D - 0.1, 3.4, 3.46, 0.09); }
  S.caja('losaConcreto', 0, G, 0, 0.15, -vol, 1.4); S.caja('concreto', 0.2, G - 0.2, h - 0.2, h + 0.05, -vol, 0.02); S.caja('concreto', 0, G, 6.75, 7.0, -D, 0.3);
  if (barandal) { S.barandal('tuboGuinda', 0.3, G - 0.3, h + 0.05, -0.06, {alto: 1.05, paso: p / 2, tubos: 4}); S.caja('concreto', 0.2, G - 0.2, h - 0.35, h + 0.05, -0.12, 0.04); }
  else S.caja('concreto', 0.2, G - 0.2, h - 0.25, h + 1.0, -0.12, 0.05);
  for (let k = 0; k <= n; k++) { const t = Math.min(G - 0.4, Math.max(0.4, k * p)); S.caja('precolado', t - 0.15, t + 0.15, 0, 6.8, -0.32, 0); }
  for (let k = 0; k < n; k++) for (const y of [0.05, h]) { const t = k * p; S.puerta(t + 0.95, 0.95, y + 2.25, {d: -vol, hojas: 1}); if (y > 1) S.lamina('concreto', t + 0.4, t + 1.5, 0.1, h - 0.3, -vol + 0.01); S.ventanal(t + 1.7, t + p - 0.25, y + 1.05, y + 2.5, {d: -vol, paso: 0.9}); }
  for (let k = 0; k < n; k++) S.puerta(k * p + 0.95, 0.95, 2.3, {d: -vol + 0.05, hojas: 1});
  // Escalera al extremo poniente del corredor (supuesta: el corredor la necesita y las fotos no la muestran).
  for (let k = 0; k < 10; k++) S.caja('concretoOscuro', 0.45 + k * 0.3, 0.75 + k * 0.3, 0, 0.17 + k * 0.34, 0.1, 1.35);
  S.barandal('tubo', 0.45, 3.45, 0.1, 1.38, {alto: 1, paso: 1, tubos: 1});
  // Fachada norte: ventanas corridas en ambos niveles.
  for (let k = 0; k < n; k++) for (const y of [1.0, h + 1.0]) N.ventanal(k * p + 0.35, (k + 1) * p - 0.35, y, y + 1.55, {paso: 1});
  for (let k = 1; k < n; k++) N.caja('precolado', k * p - 0.15, k * p + 0.15, 0, 6.8, 0, 0.16);
  N.caja('concreto', 0, G, h - 0.25, h + 0.2, 0, 0.12);
  const az = [S.p(0, 0.3), S.p(G, 0.3), S.p(G, -D - 0.1), S.p(0, -D - 0.1)];
  pretil(L, 'precolado', az, 6.95, 0.8, 0.24); L.losa(techo, az, 7.02); equipos(L, S, [[G * 0.2, D * 0.5], [G * 0.5, D * 0.6], [G * 0.8, D * 0.45, 2.2, 1.4, 1]], 7.02);
  const tin = S.p(G * 0.65, -D * 0.7); for (const k of [0, 1.7]) L.cilindro('llanta', tin[0] + S.u[0] * k, tin[1] + S.u[1] * k, 0.62, 0.62, 7.1, 1.35, 12);
}

/** Edificios C y D: precolado blanco, esquinas curvas, dos franjas de vidrio y cuerpo semicircular al sur (SEPI y LAM). */
function curvo(L, id, e, {edificio, sO, nO, nE, sE, portada, nota, techo}) {
  const c = media(e), i = p => e.indexOf(p);
  L.grupo(id, {edificio, nota});
  const anillo = redondear(e, [i(sO), i(nO), i(nE), i(sE)], 1.9), top = 8.0;
  L.prisma('precolado', techo, anillo, 0, 7.45); pretil(L, 'precolado', anillo, 7.4, top - 7.4, 0.26);
  const N = L.cara(nO, nE, c), S = L.cara(sO, sE, c), O = L.cara(sO, nO, c), E = L.cara(sE, nE, c), G = N.largo, m = G / 2;
  // Franjas de vidrio a los dos lados de la portada; antepecho y juntas de los paneles.
  const franja = (F, t0, t1) => { F.ventanal(t0, t1, 0.35, 2.3, {paso: 1.55, travesano: 1.75}); F.ventanal(t0, t1, 4.5, 5.75, {paso: 1.55, travesano: 5.45}); };
  franja(N, 2.7, m - 2.9); franja(N, m + 2.9, G - 2.7);
  const curva = e.filter(p => (p[0] - S.p(0)[0]) * S.n[0] + (p[1] - S.p(0)[1]) * S.n[1] > 0.4 || ![sO, sE, nO, nE].includes(p));
  const ts = curva.map(p => (p[0] - S.p(0)[0]) * S.u[0] + (p[1] - S.p(0)[1]) * S.u[1]), t0 = Math.min(...ts), t1 = Math.max(...ts);
  for (const [F, l] of [[N, G], [S, S.largo]]) { for (let t = 3; t < l - 2; t += 3.1) if (F !== S || t < t0 - 0.1 || t > t1 + 0.1) for (const [y0, y1] of [[2.4, 4.4], [5.85, 7.95]]) F.lamina('junta', t - 0.025, t + 0.025, y0, y1, 0.02); }
  for (const F of [O, E]) { F.lamina('junta', 2, F.largo - 2, 4.38, 4.43, 0.02); F.lamina('junta', F.largo / 2 - 0.02, F.largo / 2 + 0.02, 0.1, 7.9, 0.02); }
  // Portada: marco saliente más alto que el pretil.
  const pm = portada, an = 2.85, op = 1.55, sal = 1.7;
  N.caja(pm, m - an, m - op, 0, 8.9, -0.6, sal); N.caja(pm, m + op, m + an, 0, 8.9, -0.6, sal); N.caja(pm, m - op, m + op, 7.5, 8.9, -0.6, sal);
  N.lamina('vidrio', m - op, m + op, 4.5, 5.75, 0.04); N.puerta(m, 2.6, 2.7, {d: 0.05}); N.lamina('precolado', m - op, m + op, 2.8, 4.5, 0.05);
  // Escalinata, rampa con barandal negro y mesas al frente (SEPI).
  N.caja('losaConcreto', m - 4.2, m + 4.2, 0, 0.45, 0, 3); for (let k = 0; k < 3; k++) N.caja('losaConcreto', m - 2.2, m + 2.2, 0, 0.36 - k * 0.12, 3 + k * 0.35, 3.35 + k * 0.35);
  N.caja('losaConcreto', m + 4.2, G - 2.4, 0, 0.3, 0.05, 1.5); N.barandal('tubo', m + 4.3, G - 2.5, 0.3, 1.45, {paso: 1.9}); N.barandal('tubo', m - 4.1, m - 2.3, 0.45, 2.9, {paso: 0.9}); N.barandal('tubo', m + 2.3, m + 4.1, 0.45, 2.9, {paso: 0.9});
  for (const t of [m - 15.5, m + 15.5]) mesa(L, ...N.p(t, 3.4), 0.3); seto(N, m - 5.6, m - 4.4, 0.6, 1.1, 1.4); seto(N, 3, 6, 0.4, 0.6, 0.7);
  const lum = N.p(m + 8, 5.4); L.cilindro('equipo', lum[0], lum[1], 0.09, 0.07, 0, 5.2, 8); L.barra('panel', [lum[0] - 0.9, 5.05, lum[1] - 0.3], [lum[0] + 0.9, 5.5, lum[1] + 0.3], 1.1, 0.06); L.caja('equipo', lum[0], lum[1], 0.5, 0.3, 3.4, 0.7);
  // Fachada sur: mismas franjas, interrumpidas por el cuerpo curvo (supuesto por simetría).
  franja(S, 2.7, t0 - 0.5); franja(S, t1 + 0.5, S.largo - 2.7);
  for (let k = 1; k < curva.length; k++) { const F = L.cara(curva[k - 1], curva[k], c); if (F.largo < 0.8) continue; F.lamina('vidrio', 0.25, F.largo - 0.25, 0.6, 7.0, 0.04); for (const q of [0.25, F.largo - 0.25]) F.lamina('canceleria', q - 0.05, q + 0.05, 0.6, 7.0, 0.06); for (const y of [2.2, 3.8, 5.4]) F.lamina('canceleria', 0.25, F.largo - 0.25, y - 0.04, y + 0.04, 0.06); }
  equipos(L, N, [[8, 5], [14, 6], [G - 9, 5], [G - 16, 6, 2.6, 1.6, 1.1], [m, 6, 3, 2, 1.3]], 7.46);
  for (const k of [0, 1.7]) { const p = N.p(m - 5 + k, -7.5); L.cilindro('llanta', p[0], p[1], 0.62, 0.62, 7.45, 1.35, 12); }
}

/** Biblioteca: cruz de muros durazno con azotea plana y bóveda translúcida de lado a lado, con aleros de armadura (BIB y AER). */
function biblioteca(L, e) {
  const c = media(e), alto = 4.5;
  L.grupo('biblioteca', {edificio: 'biblioteca', nota: 'BIB: fachada de vidrio bajo bóveda con alero de armadura, muros durazno y jardineras. AER: bóveda clara de oriente a poniente sobre dos volúmenes de azotea plana, con remates metálicos en las puntas. Altura estimada con las personas de la foto.'});
  L.prisma('durazno', 'azoteaB', e, 0, alto); for (let i = 0; i < e.length; i++) { // pretil, salvo en los dos testeros de vidrio
    const a = e[i], b = e[(i + 1) % e.length]; if ([[e[4], e[5]], [e[12], e[13]]].some(t => t.includes(a) && t.includes(b))) continue;
    const F = L.cara(a, b, c); F.caja('durazno', -0.1, F.largo + 0.1, alto, alto + 0.5, -0.28, 0.02);
  }
  const po = [e[15 - 2], e[15 - 3]], or = [e[4], e[5]]; // testeros poniente y oriente de la cruz
  const mp = media(po), mo = media(or), l = Math.hypot(mo[0] - mp[0], mo[1] - mp[1]), u = [(mo[0] - mp[0]) / l, (mo[1] - mp[1]) / l], v = [-u[1], u[0]];
  const R = 6.6, y0 = 3.9, f = 5.2, NS = 18, arco = (s, r = R, h = f, y = y0) => Array.from({length: NS + 1}, (_, k) => { const a = Math.PI * k / NS, q = -Math.cos(a) * r; return [mp[0] + u[0] * s + v[0] * q, y + Math.sin(a) * h, mp[1] + u[1] * s + v[1] * q]; });
  const piel = (mat, s0, s1, r, h) => L.piel(mat, [arco(s0, r, h), arco(s1, r, h)], {cerrada: false});
  piel('translucida', 1.4, l - 1.4, R, f); piel('dorada', -3.2, 1.4, R + 0.12, f + 0.12); piel('dorada', l - 1.4, l + 3.2, R + 0.12, f + 0.12);
  for (let s = 1.4; s < l; s += 2.45) L.poli('equipo', arco(s, R + 0.05, f + 0.05), 0.12, 0.08);
  for (const [s, dir] of [[0, -1], [l, 1]]) {
    // Armadura del alero: arcos exterior e interior con diagonales.
    for (const k of [0, 1.05, 2.1, 3.15]) L.poli('acero', arco(s + dir * k, R - 0.05, f - 0.05), 0.08);
    const ext = [0, 1.05, 2.1, 3.15].map(k => arco(s + dir * k, R - 0.05, f - 0.05)), int = [0.5, 1.6, 2.65].map(k => arco(s + dir * k, R - 0.75, f - 0.75));
    for (const a of int) L.poli('acero', a, 0.07);
    for (let k = 0; k < 3; k++) for (let j = 1; j < NS; j += 2) { L.barra('acero', int[k][j], ext[k][j - 1], 0.045); L.barra('acero', int[k][j], ext[k][j + 1], 0.045); L.barra('acero', int[k][j], ext[k + 1][j - 1], 0.045); L.barra('acero', int[k][j], ext[k + 1][j + 1], 0.045); }
    // Frente de vidrio con retícula y puerta.
    const F = L.cara([mp[0] + u[0] * s - v[0] * R, mp[1] + u[1] * s - v[1] * R], [mp[0] + u[0] * s + v[0] * R, mp[1] + u[1] * s + v[1] * R], [mp[0] + u[0] * l / 2, mp[1] + u[1] * l / 2]), hv = t => y0 + f * Math.sqrt(Math.max(0, 1 - ((t - R) / R) ** 2));
    const borde = Array.from({length: 17}, (_, k) => { const t = 2 * R * k / 16; return [t, hv(t) - 0.15]; });
    L.plano('vidrio', [[0, 0.12], [2 * R, 0.12], ...borde.reverse()].map(([t, y]) => F.p3(t, y, 0.12)));
    for (let t = 1.1; t < 2 * R - 0.5; t += 1.375) F.lamina('canceleria', t - 0.05, t + 0.05, 0.12, hv(t) - 0.15, 0.17);
    for (const y of [2.6, 4.0, 5.6, 7.2]) { const w = y <= y0 ? R : R * Math.sqrt(1 - ((y - y0) / f) ** 2); F.lamina('canceleria', R - w, R + w, y - 0.05, y + 0.05, 0.17); }
    F.puerta(R, 2.6, 2.5, {d: 0.2}); F.caja('durazno', -1.2, 0.05, 0, 5.1, -0.5, 0.75); F.caja('durazno', 2 * R - 0.05, 2 * R + 1.2, 0, 5.1, -0.5, 0.75);
    F.caja('losaConcreto', -1, 2 * R + 1, 0, 0.14, 0.1, 5.5);
    for (const t of [-0.6, 2 * R + 0.6]) { F.caja('durazno', t - 1.7, t + 1.7, 0, 0.65, 1.6, 4.2); F.caja('seto', t - 1.45, t + 1.45, 0.6, 1.35, 1.9, 3.9); }
  }
  // Ventanas horizontales y equipos en los volúmenes laterales (supuestas: las fotos sólo muestran muro ciego junto a la entrada).
  for (const [a, b] of [[e[0], e[1]], [e[8], e[9]]]) { const F = L.cara(a, b, c); F.ventanal(1.2, F.largo - 1.2, 1.4, 2.9, {paso: 1.3}); }
  const N = L.cara(e[0], e[1], c), S = L.cara(e[8], e[9], c); equipos(L, N, [[4, 4], [7.5, 6]], alto); equipos(L, S, [[4, 4], [8, 6, 2.2, 1.4, 1]], alto);
}

/** Laboratorios Ligeros: nave larga de un nivel, techo rojo a dos aguas, faldón azul y ventana corrida (AER y M23). */
function ligeros(L, e) {
  const [nO, , sO, , sE, nE] = e, c = media([nO, sO, sE, nE]);
  L.grupo('ligeros', {edificio: 'laboratorios-ligeros', nota: 'AER: nave de un nivel con techo rojo de lámina. M23, lámina 50: edificio largo con ventana corrida, faldón azul, canto rojo y seto recortado; el pie de la lámina nombra a Ligeros y al Edificio G sin decir cuál es. Pendientes del techo, puertas y equipos, estimados.'});
  naveLarga(L, {N: L.cara(nO, nE, c), S: L.cara(sO, sE, c), O: L.cara(nO, sO, c), E: L.cara(nE, sE, c)}, {h: 3.5, cumbrera: 6.2, techo: 'laminaRoja', canto: 'laminaRojaCanto', faldon: 'azul', luces: false, puertasN: [14, 36, 58], puertasS: [10, 32, 54]});
  const O = L.cara(nO, sO, c); O.puerta(O.largo * 0.45, 2.6, 2.5, {d: 0.08}); O.caja('azul', O.largo * 0.45 - 2.4, O.largo * 0.45 + 2.4, 2.75, 2.95, 0, 2.6); for (const s of [-2.1, 2.1]) O.barra('acero', [O.largo * 0.45 + s, 0, 2.4], [O.largo * 0.45 + s, 2.8, 2.4], 0.12);
}

/** Nave larga de un nivel con cumbrera a lo largo, ventana corrida y faldón. */
function naveLarga(L, {N, S, O, E}, {h, cumbrera, techo, canto, faldon, luces = false, puertasN = [], puertasS = [], setos = true, muro = 'crema'}) {
  const G = N.largo, D = O.largo, vuelo = 1.0, alero = h + 0.12;
  N.caja(muro, 0, G, 0, h, -D, 0);
  for (const F of [O, E]) F.plano(muro, [[0, h], [D, h], [D / 2, cumbrera - 0.1]], 0.01);
  for (const [F, puertas] of [[N, puertasN], [S, puertasS]]) {
    const y0 = alero - (cumbrera - alero) * vuelo / (D / 2), P = (t, y, d) => F.p3(t, y, d);
    L.plano(techo, [P(-0.6, y0, vuelo), P(G + 0.6, y0, vuelo), P(G + 0.6, cumbrera, -D / 2), P(-0.6, cumbrera, -D / 2)]);
    for (let t = 1; t < G; t += 2.4) L.barra(canto, P(t, y0 + 0.04, vuelo), P(t, cumbrera + 0.04, -D / 2), 0.09, 0.05);
    if (luces) for (let t = 6; t < G - 3; t += 9.6) L.barra('translucida', P(t, y0 + 0.3, vuelo - 1.2), P(t, cumbrera - 0.25, -D / 2 + 1.2), 0.9, 0.05);
    F.caja(faldon, -0.6, G + 0.6, y0 - 0.42, y0 + 0.02, vuelo - 0.08, vuelo); F.caja(canto, -0.6, G + 0.6, y0 + 0.02, y0 + 0.12, vuelo - 0.1, vuelo + 0.04);
    const n = Math.round(G / 3.6), p = G / n;
    for (let k = 0; k < n; k++) {
      const t = k * p, puerta = puertas.find(q => q >= t && q < t + p);
      if (puerta !== undefined) F.puerta(t + p / 2, 1.9, 2.4, {d: 0.05}); else { F.ventanal(t + 0.15, t + p - 0.15, 1.75, 2.85, {paso: 1.1}); F.lamina('antepecho', t + 0.15, t + p - 0.15, 1.05, 1.7, 0.03); }
      F.caja('concretoOscuro', t - 0.09, t + 0.09, 0, h, 0, 0.12);
      if ((setos === true || setos === F) && puerta === undefined) seto(F, t + 0.2, t + p - 0.2, 2.2, 0.85, 0.7);
    }
    F.caja('losaConcreto', 0, G, 0, 0.12, 0, 1.9);
  }
  L.barra(canto, N.p3(-0.6, cumbrera + 0.06, -D / 2), N.p3(G + 0.6, cumbrera + 0.06, -D / 2), 0.6, 0.1);
  for (const F of [O, E]) for (const s of [0.22, 0.78]) F.ventanal(D * s - 1.4, D * s + 1.4, 1.5, 2.7, {paso: 1});
}

/** Edificio de un nivel sin foto propia: panel claro, techo a un agua, puertas y ventanas (forma de la lámina). */
function sencillo(L, id, e, {edificio, nota, muro = 'crema', techo = 'laminaBlanca', alto = 3.1, puertas = [0.2, 0.8], frente = 0, zona}) {
  const c = media(e), n = e.length;
  L.grupo(id, {edificio, nota, zona});
  L.prisma(muro, techo, e, 0, alto);
  const F = L.cara(e[frente], e[(frente + 1) % n], c), B = L.cara(e[(frente + 2) % n], e[(frente + 3) % n], c), D = Math.hypot(e[(frente + 1) % n][0] - e[(frente + 2) % n][0], e[(frente + 1) % n][1] - e[(frente + 2) % n][1]), G = F.largo;
  L.plano(techo, [F.p3(-0.4, alto + 0.05, 1), F.p3(G + 0.4, alto + 0.05, 1), F.p3(G + 0.4, alto + 0.55, -D - 0.4), F.p3(-0.4, alto + 0.55, -D - 0.4)]);
  for (let t = 0.6; t < G; t += 1.8) L.barra('concreto', F.p3(t, alto + 0.08, 1), F.p3(t, alto + 0.58, -D - 0.4), 0.06, 0.04);
  F.caja('concretoOscuro', -0.4, G + 0.4, alto - 0.12, alto + 0.05, 0.92, 1); B.plano(muro, [[0, alto], [G, alto], [G, alto + 0.5], [0, alto + 0.5]], 0.01);
  for (const X of [F, B]) { const m = Math.max(2, Math.round(G / 3.2)), p = G / m; for (let k = 0; k < m; k++) { const f = (k + 0.5) / m; if (X === F && puertas.some(q => Math.abs(q - f) < 0.5 / m)) X.puerta((k + 0.5) * p, 1.1, 2.2, {hojas: 1}); else X.ventanal(k * p + 0.45, (k + 1) * p - 0.45, 1.05, 2.25, {paso: 0.9}); } X.caja('concretoOscuro', 0, G, 0, 0.3, 0, 0.06); }
  F.caja('losaConcreto', -0.4, G + 0.4, 0, 0.12, 0, 1.7);
  return F;
}

/** Cafetería: posición y uso de la lámina; terraza, toldo y mesas son ilustrativos. */
function cafeteria(L, e) {
  const F = sencillo(L, 'cafeteria', e, {edificio: 'cafeteria', frente: 1, alto: 3.3, techo: 'laminaRoja', puertas: [0.5], nota: 'LAM: ubicación junto al lindero de Aceros Ticomán. No hay foto: muros, techo, terraza y mesas son supuestos.'});
  const G = F.largo; F.caja('adoquinRojo', 0, G, 0, 0.17, 0.1, 3.6);
  for (const t of [0.5, G / 2, G - 0.5]) F.barra('acero', [t, 0, 3.3], [t, 2.75, 3.3], 0.1);
  L.plano('laminaBlanca', [F.p3(-0.2, 3.0, 0.1), F.p3(G + 0.2, 3.0, 0.1), F.p3(G + 0.2, 2.75, 3.5), F.p3(-0.2, 2.75, 3.5)]);
  for (const [t, d] of [[2.4, 1.9], [5.4, 2.1], [G - 5.4, 1.9], [G - 2.4, 2.1]]) mesa(L, ...F.p(t, d), t);
}

// ───────────────────────────── Aeronaves ─────────────────────────────

/** Marco local de una aeronave: u hacia la nariz, v hacia el ala izquierda vista desde arriba, y altura. */
const marcoDe = (x, z, giro) => { const co = Math.cos(giro), si = Math.sin(giro); return (u, y, v) => [x + u * co - v * si, y, z + u * si + v * co]; };

/** Ala o empenaje: cuerda raíz y punta con flecha y espesor. Puntos [u del borde de ataque, y, v]. */
function perfilAla(L, mat, P, [u0, y0, v0], c0, [u1, y1, v1], c1, esp = 0.35, vertical = false) {
  const sec = (u, y, v, c, e) => { const d = [[0, 0], [-0.12, 0.5], [-0.45, 0.6], [-1, 0.04], [-1, -0.04], [-0.45, -0.4], [-0.12, -0.4]]; return d.map(([a, b]) => vertical ? P(u + a * c, y, v + b * e) : P(u + a * c, y + b * e, v)); };
  L.piel(mat, [sec(u0, y0, v0, c0, esp), sec(u1, y1, v1, c1, esp * 0.45)], {suave: false, tapas: true});
}

function reactor(L, x, z, giro, {largo, enverga, alto, radio, colaT, motores, nota, id, vientre = 'avionGris', zona}) {
  L.grupo(id, {nota, zona});
  const P = marcoDe(x, z, giro), H = radio + 2.05, a = largo / 2, n = 18; // el eje queda a H m del suelo
  // Fuselaje: secciones [posición, radio relativo, elevación del eje].
  const S = [[1, 0.02, -0.35], [0.985, 0.26, -0.28], [0.955, 0.52, -0.18], [0.91, 0.78, -0.08], [0.86, 0.94, -0.02], [0.8, 1, 0], [0.4, 1, 0], [0, 1, 0], [-0.4, 1, 0], [-0.55, 0.98, 0.03], [-0.68, 0.82, 0.2], [-0.8, 0.58, 0.42], [-0.9, 0.34, 0.6], [-0.97, 0.14, 0.72]];
  const aro = (u, r, dy) => Array.from({length: n}, (_, k) => { const t = k / n * Math.PI * 2 + Math.PI / n; return P(u * a, H + dy * radio + Math.sin(t) * r * radio * 1.05, Math.cos(t) * r * radio); });
  const secs = S.map(s => aro(...s));
  // Mitad de arriba blanca y vientre gris, como en la foto del 727.
  const mitad = (desde, hasta) => secs.map(s => Array.from({length: hasta - desde + 1}, (_, k) => s[(desde + k + n) % n]));
  L.piel('avion', mitad(-1, n / 2), {cerrada: false}); L.piel(vientre, mitad(n / 2, n - 1), {cerrada: false});
  // Ventanillas, línea oscura, puertas y parabrisas.
  const lat = (u, y, s, d = 0.03) => { const k = Math.sqrt(Math.max(0, 1 - ((y - H) / (radio * 1.05)) ** 2)); return P(u, y, s * (radio * k + d)); };
  for (const s of [-1, 1]) {
    for (let u = -0.56 * a; u < 0.72 * a; u += 0.95) L.plano('avionLinea', [lat(u, H + 0.35, s), lat(u + 0.42, H + 0.35, s), lat(u + 0.42, H + 0.8, s), lat(u, H + 0.8, s)], P(0, 0, s).map((q, i) => q - P(0, 0, 0)[i]));
    L.barra('avionLinea', lat(-0.55 * a, H - 0.18, s, 0.01), lat(0.8 * a, H - 0.18, s, 0.01), 0.05, 0.16);
    for (const u of [0.76 * a, 0.2 * a, -0.45 * a]) for (const [y0, y1] of [[H - 0.75, H + 0.1], [H + 0.1, H + 1.0]]) L.plano('avionGris', [lat(u - 0.43, y0, s, 0.045), lat(u + 0.43, y0, s, 0.045), lat(u + 0.43, y1, s, 0.045), lat(u - 0.43, y1, s, 0.045)], P(0, 0, s).map((q, i) => q - P(0, 0, 0)[i]));
    L.plano('avionLinea', [[0.905, 0.42, 0.62], [0.865, 0.42, 0.82], [0.85, 0.72, 0.6], [0.885, 0.7, 0.42]].map(([u, y, v]) => P(u * a + 0.05, H + y * radio, s * v * radio * 1.02)));
    L.plano('avionLinea', [[0.918, 0.42, 0.56], [0.932, 0.42, 0.06], [0.9, 0.72, 0.06], [0.89, 0.7, 0.4]].map(([u, y, v]) => P(u * a + 0.1, H + y * radio + 0.04, s * v * radio)));
    // Alas en flecha, flaps y timones.
    const raiz = 0.09 * largo, punta = enverga / 2, fl = colaT ? 0.62 : 0.5;
    perfilAla(L, 'avionGris', P, [raiz, H - radio * 0.75, s * radio * 0.6], largo * 0.165, [raiz - (punta - radio) * fl * 0.62, H - radio * 0.45, s * punta * 0.42], largo * 0.098, 0.75);
    perfilAla(L, 'avionGris', P, [raiz - (punta - radio) * fl * 0.62, H - radio * 0.45, s * punta * 0.42], largo * 0.098, [raiz - (punta - radio) * fl * 1.35, H - radio * 0.05, s * punta], largo * 0.038, 0.38);
    const hy = colaT ? alto - 0.35 : H + radio * 0.55, hu = colaT ? -0.62 * a - (alto - H) * 0.62 - 0.7 : -0.78 * a, hs = colaT ? enverga * 0.165 : enverga * 0.18;
    perfilAla(L, 'avion', P, [hu + 0.6, hy, 0], largo * 0.085, [hu - hs * 0.55, hy + (colaT ? -0.25 : 0.35), s * hs], largo * 0.035, 0.3);
    // Tren principal.
    const tu = -0.06 * a; L.barra('acero', P(tu, H - radio * 0.7, s * radio * 1.45), P(tu, 0.55, s * radio * 1.45), 0.22); for (const k of [-0.32, 0.32]) L.tubo('llanta', P(tu, 0.55, s * radio * 1.45 + k - 0.14), P(tu, 0.55, s * radio * 1.45 + k + 0.14), 0.55, 12);
  }
  // Deriva: con toma del motor central en el 727.
  perfilAla(L, 'avion', P, [-0.62 * a, H + radio * 0.8, 0], largo * 0.15, [-0.62 * a - (alto - H) * 0.62, alto - (colaT ? 0.35 : 0), 0], largo * (colaT ? 0.085 : 0.05), 0.45, true);
  if (motores === 'cola') {
    for (const s of [-1, 1]) { L.tubo('avion', P(-0.5 * a, H + 0.55, s * (radio + 1.15)), P(-0.72 * a, H + 0.6, s * (radio + 1.1)), [0.78, 0.55], 14, false); L.tubo('avionLinea', P(-0.505 * a, H + 0.55, s * (radio + 1.15)), P(-0.53 * a, H + 0.55, s * (radio + 1.15)), 0.62, 14); L.barra('avion', P(-0.6 * a, H + 0.5, s * radio * 0.85), P(-0.6 * a, H + 0.55, s * (radio + 0.6)), 0.25, 0.25); L.barra('avion', P(-0.64 * a, H + 0.5, s * radio * 0.7), P(-0.64 * a, H + 0.55, s * (radio + 0.6)), 0.25, 0.25); }
    L.tubo('avion', P(-0.6 * a, H + radio * 1.55, 0), P(-0.72 * a, H + radio * 1.35, 0), 0.72, 14, false); L.tubo('avionLinea', P(-0.605 * a, H + radio * 1.55, 0), P(-0.63 * a, H + radio * 1.5, 0), 0.58, 14);
  } else for (const s of [-1, 1]) { const v = s * enverga * 0.17, u = 0.1 * a + 1.2; L.tubo('avion', P(u + 1.9, H - radio * 1.02, v), P(u - 1.6, H - radio * 0.95, v), [1.05, 0.75], 16, false); L.tubo('avionLinea', P(u + 1.88, H - radio * 1.02, v), P(u + 1.3, H - radio * 1.02, v), 0.9, 16); L.barra('avionGris', P(u + 0.6, H - radio * 0.55, v), P(u - 1.8, H - radio * 0.45, v), 0.25, 0.7); }
  // Tren de nariz y escalera móvil junto a la puerta delantera (B727).
  const nu = 0.72 * a; L.barra('acero', P(nu, H - radio * 0.9, 0), P(nu, 0.45, 0), 0.18); for (const k of [-0.25, 0.25]) L.tubo('llanta', P(nu, 0.45, k - 0.1), P(nu, 0.45, k + 0.1), 0.45, 12);
  if (colaT) { const q = 0.76 * a, w = radio + 0.35, y1 = H - 0.7; for (const d of [-0.5, 0.5]) { L.barra('guinda', P(q + d, 0.1, w + 3.1), P(q + d, y1, w), 0.08); L.barra('guinda', P(q + d, 0.1, w), P(q + d, y1 + 1, w), 0.07); L.barra('guinda', P(q + d, 1.1, w + 3.1), P(q + d, y1 + 1, w), 0.05); } for (let k = 1; k < 10; k++) L.barra('equipo', P(q - 0.5, y1 * k / 10, w + 3.1 * (1 - k / 10)), P(q + 0.5, y1 * k / 10, w + 3.1 * (1 - k / 10)), 0.28, 0.05); }
}

function avioneta(L, x, z, giro, {largo = 8.3, enverga = 11, ala = 'alta', franja = 'avionRojo', bimotor = false}) {
  const P = marcoDe(x, z, giro), a = largo / 2, r = largo * 0.072, H = 1.05 + r, n = 10;
  const S = [[1, 0.25, -0.1], [0.94, 0.62, -0.05], [0.7, 0.9, 0], [0.42, 1.1, 0.18], [0.1, 1.1, 0.18], [-0.25, 0.85, 0.1], [-0.65, 0.45, 0.12], [-0.98, 0.16, 0.2]];
  L.piel('avion', S.map(([u, k, d]) => Array.from({length: n}, (_, j) => { const t = j / n * Math.PI * 2; return P(u * a, H + d * r + Math.sin(t) * k * r * 1.15, Math.cos(t) * k * r); })), {tapas: true});
  const yA = ala === 'alta' ? H + r * 1.25 : H - r * 0.6;
  for (const s of [-1, 1]) {
    perfilAla(L, 'avion', P, [a * 0.36, yA, s * r * 0.3], largo * 0.19, [a * 0.33, yA + (ala === 'alta' ? 0.12 : 0.4), s * enverga / 2], largo * 0.135, 0.24);
    perfilAla(L, franja, P, [a * 0.332, yA + (ala === 'alta' ? 0.11 : 0.37), s * enverga * 0.44], largo * 0.143, [a * 0.33, yA + (ala === 'alta' ? 0.125 : 0.405), s * enverga * 0.502], largo * 0.134, 0.27);
    perfilAla(L, 'avion', P, [-a * 0.78, H + r * 0.4, 0], largo * 0.12, [-a * 0.84, H + r * 0.45, s * enverga * 0.17], largo * 0.08, 0.14);
    L.barra(franja, P(a * 0.88, H - 0.05, s * r * 0.8), P(-a * 0.2, H + 0.02, s * r * 0.96), 0.06, 0.16); L.barra(franja, P(-a * 0.2, H + 0.02, s * r * 0.96), P(-a * 0.9, H + 0.2, s * r * 0.28), 0.05, 0.12);
    L.plano('avionLinea', [P(a * 0.45, H + r * 0.55, s * r * 1.0), P(-a * 0.12, H + r * 0.55, s * r * 1.0), P(-a * 0.05, H + r * 1.1, s * r * 0.72), P(a * 0.38, H + r * 1.1, s * r * 0.72)]);
    if (ala === 'alta') L.barra('avion', P(a * 0.2, H - r * 0.6, s * r * 0.9), P(a * 0.22, yA, s * enverga * 0.25), 0.09);
    L.barra('acero', P(a * 0.05, H - r * 0.7, s * r * 0.7), P(a * 0.05, 0.28, s * r * 2.2), 0.09); L.tubo('llanta', P(a * 0.05, 0.28, s * r * 2.2 - 0.09), P(a * 0.05, 0.28, s * r * 2.2 + 0.09), 0.27, 10);
    if (bimotor) { const v = s * enverga * 0.2; L.tubo('avion', P(a * 0.62, yA + 0.1, v), P(a * 0.05, yA + 0.1, v), [0.42, 0.25], 10); L.barra('avionLinea', P(a * 0.63, yA + 0.1 - 0.95, v), P(a * 0.63, yA + 0.1 + 0.95, v), 0.05, 0.16); }
  }
  L.plano('avionLinea', [P(a * 0.55, H + r * 0.75, r * 0.7), P(a * 0.55, H + r * 0.75, -r * 0.7), P(a * 0.36, H + r * 1.32, -r * 0.6), P(a * 0.36, H + r * 1.32, r * 0.6)]);
  perfilAla(L, franja, P, [-a * 0.66, H + r * 0.4, 0], largo * 0.17, [-a * 0.86, H + r * 0.4 + largo * 0.15, 0], largo * 0.09, 0.14, true);
  if (!bimotor) { L.barra('avionLinea', P(a * 1.02, H - 1.0, 0), P(a * 1.02, H + 0.95, 0), 0.06, 0.17); L.tubo('avionRojo', P(a * 0.98, H - 0.03, 0), P(a * 1.07, H - 0.03, 0), [0.2, 0.03], 8); }
  L.barra('acero', P(a * 0.72, H - r * 0.7, 0), P(a * 0.75, 0.25, 0), 0.08); L.tubo('llanta', P(a * 0.75, 0.25, -0.07), P(a * 0.75, 0.25, 0.07), 0.24, 10);
}

// ───────────────────────────── Exteriores ─────────────────────────────

/** Tira de `ancho` metros a lo largo de una polilínea, como losas de cuatro puntos unidas en inglete. */
function tira(L, mat, pts, ancho, y, lado = 0) {
  const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const q = (i, d) => [pts[i][0] + nor[i][0] * d, pts[i][1] + nor[i][1] * d];
  for (let i = 1; i < pts.length; i++) L.losa(mat, [q(i - 1, lado - ancho / 2), q(i, lado - ancho / 2), q(i, lado + ancho / 2), q(i - 1, lado + ancho / 2)], y);
}
const offset = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
const lejos = (p, linea) => { let m = Infinity; for (let i = 1; i < linea.length; i++) { const [x1, z1] = linea[i - 1], dx = linea[i][0] - x1, dz = linea[i][1] - z1, t = Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - z1) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(p[0] - x1 - dx * t, p[1] - z1 - dz * t)); } return m; };
/** Guarnición a lo largo de una línea; se abre a menos de `abre` metros de los andadores que la cruzan. */
function guarnicion(L, mat, pts, cruces = [], abre = 1.9, alto = 0.24) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)), q = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    let ini = null;
    for (let k = 0; k <= n; k++) {
      const libre = k < n && !cruces.some(c => lejos(q(k + 0.5), c) < abre);
      if (libre && ini === null) ini = k;
      if (!libre && ini !== null) { const [p, s] = [q(ini), q(k)]; L.barra(mat, [p[0], alto / 2, p[1]], [s[0], alto / 2, s[1]], 0.15, alto); ini = null; }
    }
  }
}

/** Plaza entre dos edificios: franja de concreto que los une y, a los lados, medias lunas de piso oscuro con líneas claras, bancas en arco y jardinera. */
function plaza(L, id, [x, z], giro, radio, cruces) {
  L.grupo(id, {nota: 'Google Maps, sólo para mirar, diciembre de 2026: franja clara de concreto entre los dos edificios, piso oscuro en cuadros a los lados, bancas y jardineras en arco. M23, lámina 50: guarnición amarilla curva y mesas con bancos guinda. Medidas estimadas.'});
  const co = Math.cos(giro), si = Math.sin(giro), Q = (u, v) => [x + co * u - si * v, z + si * u + co * v], medio = 5.2, f = 3.3, borde = v => Math.sqrt(radio * radio - v * v);
  L.losa('losaConcreto', [Q(-f, -6), Q(f, -6), Q(f, 6), Q(-f, 6)], 0.146);
  for (const s of [-1, 1]) {
    const arco = (r, t0, t1, n = 14) => Array.from({length: n + 1}, (_, k) => { const a = t0 + (t1 - t0) * k / n; return Q(s * Math.cos(a) * r, Math.sin(a) * r); });
    const curva = Array.from({length: 13}, (_, k) => { const v = medio * (k / 6 - 1); return Q(s * borde(v), v); });
    L.losa('pisoOscuro', [Q(s * f, -medio), ...curva, Q(s * f, medio)], 0.145);
    for (let v = -2.6; v < 3; v += 2.6) tira(L, 'losaConcreto', [Q(s * f, v), Q(s * borde(v), v)], 0.12, 0.151);
    for (let u = f + 2.1; u < radio; u += 2.1) { const v = Math.min(medio, Math.sqrt(radio * radio - u * u)); tira(L, 'losaConcreto', [Q(s * u, -v), Q(s * u, v)], 0.12, 0.151); }
    const banca = arco(radio + 0.9, -0.6, 0.6); // banca corrida de concreto
    for (let k = 1; k < banca.length; k++) L.barra('concreto', [banca[k - 1][0], 0.27, banca[k - 1][1]], [banca[k][0], 0.27, banca[k][1]], 0.45, 0.45);
    if (s > 0) { // jardinera en arco del lado oriente
      tira(L, 'tierra', arco(radio + 2.6, -0.75, 0.75), 2.6, 0.142); guarnicion(L, 'amarillo', arco(radio + 4.1, -0.75, 0.75), cruces);
      for (const a of [-0.55, -0.2, 0.2, 0.55]) { const p = Q(Math.cos(a) * (radio + 2.6), Math.sin(a) * (radio + 2.6)); L.cilindro('seto', p[0], p[1], 0.75, 0.3, 0.12, 0.9, 9); }
    }
    mesa(L, ...Q(s * 5.4, -2.4), 0.3); mesa(L, ...Q(s * 5.4, 2.6), 0.8);
  }
}

function canchaBasquet(L, c) {
  L.grupo('cancha-basquetbol', {nota: 'Google Maps, sólo para mirar, diciembre de 2026: piso azul morado con áreas y círculo verde azulado (en M23 se veía verde azulada). M23: luminarias instaladas en 2023. Huella de OSM. Áreas y posición de los postes, supuestas.'});
  const co = Math.cos(c.angulo), si = Math.sin(c.angulo), P = (u, v) => [c.centro[0] + u * co - v * si, c.centro[1] + u * si + v * co], l = c.largo / 2, w = c.ancho / 2;
  L.losa('moradoCancha', [P(-l, -w), P(l, -w), P(l, w), P(-l, w)], 0.147);
  for (const s of [-1, 1]) L.losa('zonaCancha', [P(s * (l - 0.6), -2.45), P(s * (l - 6.4), -2.45), P(s * (l - 6.4), 2.45), P(s * (l - 0.6), 2.45)], 0.15);
  L.losa('zonaCancha', Array.from({length: 24}, (_, k) => P(Math.cos(k / 24 * 6.2832) * 1.8, Math.sin(k / 24 * 6.2832) * 1.8)), 0.15);
  luminariasCancha(L, [P(-l * 0.55, -w - 1.4), P(l * 0.55, -w - 1.4), P(-l * 0.55, w + 1.4), P(l * 0.55, w + 1.4)], c.centro);
}
function luminariasCancha(L, puntos, centro) {
  for (const [x, z] of puntos) {
    L.cilindro('acero', x, z, 0.14, 0.09, 0, 9, 8); const g = Math.atan2(centro[1] - z, centro[0] - x) + Math.PI / 2; L.caja('acero', x, z, 1.9, 0.12, 8.8, 0.12, g);
    for (const s of [-0.7, 0.7]) L.caja('foco', x + Math.cos(g) * s, z + Math.sin(g) * s, 0.5, 0.35, 8.9, 0.4, g);
  }
}
function canchaFutbol(L, c) {
  L.grupo('cancha-futbol', {nota: 'M23: luminarias instaladas en 2023. Informe 2022: la cancha tiene techumbre, pero desde arriba se ve descubierta. Google Maps, sólo para mirar: pasto sintético verde oscuro. Malla y postes, supuestos.'});
  const co = Math.cos(c.angulo), si = Math.sin(c.angulo), P = (u, v) => [c.centro[0] + u * co - v * si, c.centro[1] + u * si + v * co], l = c.largo / 2 + 1, w = c.ancho / 2 + 1, H = 4;
  L.losa('pastoCancha', [P(1 - l, 1 - w), P(l - 1, 1 - w), P(l - 1, w - 1), P(1 - l, w - 1)], 0.147);
  const lado = (a, b, hueco) => { const G = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(G / 4), q = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    for (let k = 0; k <= n; k++) { const p = q(k); L.cilindro('malla', p[0], p[1], 0.05, 0.05, 0, H, 6); if (k === n || k === hueco) continue; const s = q(k + 1); for (const y of [0.1, 1.4, 2.7, H - 0.05]) L.barra('malla', [p[0], y, p[1]], [s[0], y, s[1]], 0.04); for (let j = 0; j < 4; j++) { const t0 = j / 4, t1 = (j + 1) / 4, X = t => [p[0] + (s[0] - p[0]) * t, p[1] + (s[1] - p[1]) * t]; L.barra('malla', [X(t0)[0], 0.1, X(t0)[1]], [X(t1)[0], H, X(t1)[1]], 0.018); L.barra('malla', [X(t1)[0], 0.1, X(t1)[1]], [X(t0)[0], H, X(t0)[1]], 0.018); } } };
  lado(P(-l, -w), P(l, -w), -1); lado(P(l, -w), P(l, w), 2); lado(P(l, w), P(-l, w), -1); lado(P(-l, w), P(-l, -w), -1);
  luminariasCancha(L, [P(-l * 0.6, -w - 0.8), P(l * 0.6, -w - 0.8), P(-l * 0.6, w + 0.8), P(l * 0.6, w + 0.8)], c.centro);
}

/**
 * Quita choques entre lo observado o ilustrativo (copas, luminarias, bancas, autos y personas) y lo que ahora tiene forma propia.
 * Un árbol cuya copa invade una cancha, un edificio, una aeronave o el centro de una plaza se corre 4 m como máximo; si no cabe, se reduce la copa.
 */
function despejar(maqueta, grupos, {base, canchas, plazas}) {
  const ent = maqueta.entorno, solidos = [];
  const recta = ([x, z], largo, ancho, giro) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [x + Math.cos(giro) * largo / 2 * s - Math.sin(giro) * ancho / 2 * t, z + Math.sin(giro) * largo / 2 * s + Math.cos(giro) * ancho / 2 * t]);
  for (const a of Object.values(base)) solidos.push({a, m: 0.5});
  for (const g of grupos) if (!g.edificio) for (const z of Object.values(g.piezas)) for (const p of z.p ?? []) solidos.push({a: p.a, m: 0.5});
  for (const c of canchas) solidos.push({a: recta(c.centro, c.largo, c.ancho, c.angulo), m: 0.3});
  const avion = (x, z, giro, l, e, m = 0.4) => { solidos.push({a: recta([x, z], l, 4.4, giro), m}, {a: recta([x, z], l * 0.36, e, giro), m}); };
  avion(-98.6, 58.2, 0.2, 46.7, 32.9); avion(104.5, -16, -1.95, 37.6, 34.1);
  for (const [x, z, giro] of [[2.5, -56, -1.36], [26, -45, 2.2], [-23.5, -17, -1.54], [-16.5, -24, -1.43]]) avion(x, z, giro, 12, 13);
  const duros = plazas.map(([x, z, r]) => ({a: Array.from({length: 24}, (_, k) => [x + Math.cos(k / 24 * 6.2832) * r, z + Math.sin(k / 24 * 6.2832) * r]), m: 0.4}));
  const dentro = (p, a) => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > p[1]) !== (a[j][1] > p[1]) && p[0] < (a[j][0] - a[i][0]) * (p[1] - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) d = !d; return d; };
  const orilla = (p, a) => { let m = Infinity; for (let i = 0; i < a.length; i++) { const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length], dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((p[0] - x1) * dx + (p[1] - z1) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(p[0] - x1 - dx * t, p[1] - z1 - dz * t)); } return dentro(p, a) ? -m : m; };
  const holgura = (p, lista) => Math.min(...lista.map(s => orilla(p, s.a) - s.m));
  const cuenta = {movidos: 0, reducidos: 0, quitados: 0}, COPA = 1.14, predio = maqueta.predio[0].exterior ?? maqueta.predio[0], puestos = [];
  for (const [x, z, r] of ent.arbolesObservados) {
    let mejor = null;
    for (const d of [0, 1, 2, 3, 4]) {
      for (let k = 0; k < (d ? 12 : 1); k++) {
        const p = [x + d * Math.cos(k * Math.PI / 6), z + d * Math.sin(k * Math.PI / 6)];
        if (d && (orilla(p, predio) > -1 || puestos.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.6))) continue;
        if (holgura(p, duros) < 0) continue;
        const cabe = Math.min(r, holgura(p, solidos) / COPA);
        if (!mejor || cabe > mejor[2] + 0.25) mejor = [p[0], p[1], cabe, d];
      }
      if (mejor && mejor[2] >= r - 0.01) break;
    }
    if (!mejor || mejor[2] < 1.3) { cuenta.quitados++; continue; }
    if (mejor[3]) cuenta.movidos++; else if (mejor[2] < r - 0.01) cuenta.reducidos++;
    puestos.push([Math.round(mejor[0] * 100) / 100, Math.round(mejor[1] * 100) / 100, Math.floor(mejor[2] * 10) / 10]);
  }
  ent.arbolesObservados = puestos;
  const libre = (p, m) => holgura(p, [...solidos, ...duros]) > m;
  for (const k of ['luminarias', 'bancas', 'botes']) ent.mobiliario[k] = ent.mobiliario[k].filter(o => libre([o.x, o.z], 0.3));
  ent.vida.personas = ent.vida.personas.filter(p => libre(p, 0));
  ent.vida.autos = ent.vida.autos.filter(p => libre(p, 1.2));
  // La cafetería de la lámina ocupa el extremo poniente de un estacionamiento de OSM: ahí se quitan autos y rayas.
  const terraza = [{a: base.cafeteria, m: 4.2}];
  ent.vida.autos = ent.vida.autos.filter(p => holgura(p, terraza) > 2);
  for (const c of ent.cajones) if (c.rayas) c.rayas = c.rayas.filter(([x1, z1, x2, z2]) => holgura([x1, z1], terraza) > 0 && holgura([x2, z2], terraza) > 0);
  // La caseta ilustrativa del acceso caía sobre el andador: se corre junto a la reja.
  for (const c of ent.casetas) if (Math.hypot(c.x - 99.66, c.z + 78.56) < 1) { c.x = 103.4; c.z = -74.2; }
  if (process.env.TICOMAN_DETALLE) console.log('Arbolado:', cuenta, 'quedan', puestos.length);
}

// ───────────────────────────── Conjunto ─────────────────────────────

/** Centros de las plazas D-E y C-B, estimados. */
const PLAZAS = [[34.3, 109.6], [-14.8, 80.4]], TOPE_AULAS = 7.02; // altura de la losa de azotea en B y E

export function arquitectura(maqueta) {
  const L = crearLapiz(MATERIALES), por = Object.fromEntries(maqueta.edificios.map(e => [e.id, e.poligonos[0].exterior])), osm = id => maqueta.caminos.filter(c => c.osm === `way/${id}`).map(c => c.puntos);

  hangar(L, por['pesados-hangar']);
  gobierno(L, por['edificio-a']);
  aulas(L, 'edificio-b', por['edificio-b'], {edificio: 'edificio-b', techo: 'azoteaMalva', nota: 'AER: dos niveles, corredor abierto con antepecho corrido al sur y testeros claros. Google Maps, sólo para mirar: azotea parda con nervaduras. Bing Imágenes, sólo para mirar: línea verde en los antepechos (la foto no dice de cuál edificio es). Ritmo de puertas y ventanas, estimado.'});
  const E = por['edificio-e'];
  aulas(L, 'edificio-e', E, {edificio: 'edificio-e', barandal: true, techo: 'azotea', nota: 'LAM: mismo tipo que B. Google Maps, sólo para mirar: junta en la azotea cerca del extremo oriente. Memoria 2024: barandal metálico repintado; su color no se vio. ESRI: azotea roja. El resto se toma de B.'});
  { const e = por['edificio-b'], S = L.cara(e[0], e[3], media(e)); L.grupo('edificio-b'); nervar(L, [e[1], e[2], e[3], e[0]], TOPE_AULAS); S.caja('verde', 0.2, S.largo - 0.2, 4.0, 4.14, 0.05, 0.07); }
  { const F = L.cara(E[1], E[2], media(E)); L.grupo('edificio-e'); F.caja('precolado', F.largo - 4.3, F.largo - 4.0, TOPE_AULAS, TOPE_AULAS + 0.3, -11.7, -0.3); }
  const C = por['edificio-c'], D = por.posgrado;
  curvo(L, 'edificio-d', D, {edificio: 'posgrado', sO: D[0], nO: D[9], nE: D[8], sE: D[7], portada: 'olivo', techo: 'azotea', nota: 'SEPI: precolado blanco, esquinas curvas, dos franjas de vidrio, portada olivo, rampa con barandal, mesas y luminaria solar. Fachada sur y cuerpo curvo, por LAM y OSM; su cancelería es supuesta.'});
  curvo(L, 'edificio-c', C, {edificio: 'edificio-c', sO: C[0], nO: C[1], nE: C[3], sE: C[4], portada: 'concretoOscuro', techo: 'azoteaC', nota: 'LAM y OSM: misma forma que D. ESRI: azotea gris. La fachada repite la de D porque no hay foto de C; la portada va en gris para no inventar su color.'});
  biblioteca(L, por.biblioteca);
  ligeros(L, por['laboratorios-ligeros']);
  const g = por['edificio-g'], cg = media(g);
  L.grupo('edificio-g', {edificio: 'edificio-g', nota: 'AER: nave angosta de un nivel, perpendicular a Ligeros. Google Maps, sólo para mirar: techo rojo en dos tramos. Posición y largo de LAM. Fachada supuesta.'});
  const gN = L.cara(g[0], g[1], cg);
  naveLarga(L, {N: gN, S: L.cara(g[3], g[2], cg), O: L.cara(g[0], g[3], cg), E: L.cara(g[1], g[2], cg)}, {h: 3.1, cumbrera: 4.3, techo: 'laminaRoja', canto: 'laminaRojaCanto', faldon: 'azul', puertasN: [6, 20, 38], puertasS: [], setos: gN});
  const F = sencillo(L, 'edificio-f', por['edificio-f'], {edificio: 'edificio-f', frente: 2, puertas: [0.17, 0.5, 0.83], nota: 'LAM: edificio de un nivel al sur de C. M23: reflectores exteriores. Muros y techo, supuestos.'});
  for (let k = 0; k < 4; k++) F.caja('foco', F.largo * (k + 0.5) / 4 - 0.2, F.largo * (k + 0.5) / 4 + 0.2, 2.75, 2.95, 0.05, 0.25);
  sencillo(L, 'edificio-h', por['edificio-h'], {edificio: 'edificio-h', frente: 0, puertas: [0.3, 0.7], techo: 'laminaBlanca', nota: 'LAM: Edif. H, de un nivel. Sin foto: fachada supuesta.'});
  const caseta = (id, e, edificio, nota, techo = 'laminaBlanca') => sencillo(L, id, e, {edificio, muro: 'beige', techo, alto: 2.7, puertas: [0.75], frente: 3, nota});
  const M = 'M23, lámina 50: casetas prefabricadas beige con alero para actividades académicas y deportivas. LAM: posición.';
  const R = ' Google Maps, sólo para mirar: techo rojo.'; caseta('fomento-deportivo', por['fomento-deportivo'], 'fomento-deportivo', M + R, 'laminaRoja'); caseta('salon-espejos', por['salon-espejos'], 'salon-espejos', M);
  caseta('caseta-deportiva-1', [[-122.96, 27.49], [-129.69, 23.3], [-125.52, 16.26], [-118.8, 20.44]], undefined, M + ' Sin rótulo en la lámina.' + R, 'laminaRoja');
  caseta('caseta-deportiva-2', [[-118.1, 18.42], [-125.16, 14.02], [-121.4, 7.63], [-114.34, 12.03]], undefined, M + ' Sin rótulo en la lámina.');
  sencillo(L, 'anexo-f', [[-59.9, 100.6], [-73.35, 92.23], [-68.85, 84.63], [-55.4, 93.0]], {frente: 2, techo: 'laminaRoja', nota: 'LAM: construcción de un nivel junto al Edificio F, sin rótulo. Fachada supuesta.'});
  sencillo(L, 'nave-poniente', [[-105.2, -16.9], [-110.2, -20.0], [-95.6, -44.9], [-90.6, -41.8]], {frente: 3, alto: 3.4, muro: 'piedra', puertas: [0.3, 0.7], nota: 'LAM: construcción parda junto al lindero poniente, sin rótulo. Muros y techo supuestos.'});
  sencillo(L, 'modulo-calzada', [[145.0, 12.6], [140.6, 15.6], [138.1, 11.8], [142.5, 8.8]], {frente: 1, alto: 2.7, puertas: [0.5], nota: 'LAM: módulo chico entre Ligeros y la calzada, sin rótulo. Forma supuesta.'});
  cafeteria(L, por.cafeteria);

  // Aeronaves: posiciones de la revisión del 23 de diciembre; el 727 se corre con la lámina para que no cruce el hangar.
  reactor(L, -98.6, 58.2, 0.2, {id: 'boeing-727', largo: 46.7, enverga: 32.9, alto: 10.4, radio: 1.95, colaT: true, motores: 'cola', nota: 'B727: tres motores en la cola, cola en T, blanco con vientre gris, línea oscura y escalera móvil. Medidas de catálogo del 727-200. LAM y ESRI: posición. Sin logotipos.'});
  reactor(L, 104.5, -16, -1.95, {id: 'airbus-a320', largo: 37.6, enverga: 34.1, alto: 11.8, radio: 2.0, colaT: false, motores: 'alas', vientre: 'avion', nota: 'Prensa de 2015: Airbus A320-200 donado al IPN y armado en la unidad. LAM: bimotor junto a Ligeros. ESRI: posición y rumbo. Medidas de catálogo; pintura blanca supuesta.'});
  for (const [id, x, z, giro, o] of [['avioneta-norte', 2.5, -56, -1.36, {largo: 11.5, enverga: 13, bimotor: true, ala: 'baja', franja: 'avionAzul'}], ['avioneta-noreste', 26, -45, 2.2, {largo: 13, enverga: 13, bimotor: true, ala: 'baja', franja: 'avionRojo'}], ['avioneta-centro-poniente', -23.5, -17, -1.54, {largo: 9.4, enverga: 10.9, ala: 'alta', franja: 'avionVerde'}], ['avioneta-centro-oriente', -16.5, -24, -1.43, {largo: 9.2, enverga: 11, ala: 'alta', franja: 'avionRojo'}]]) {
    L.grupo(id, {nota: 'ESRI: aeronave pequeña vista desde arriba en la revisión del 23 de diciembre. Modelo, colores y tren, supuestos.'}); avioneta(L, x, z, giro, o);
  }

  // Plataformas, plazas y andadores.
  const andadores = maqueta.caminos.map(c => c.puntos), otros = id => maqueta.caminos.filter(c => c.osm !== `way/${id}`).map(c => c.puntos);
  L.grupo('plataforma-hangar', {nota: 'HAN: losa de concreto frente al vano. LAM: ancho de la franja.'});
  L.losa('losaConcreto', [[-65.2, -11.6], [-23.2, 14.3], [-13.4, 18.5], [-10.9, 8.2], [-60.5, -21.6]], 0.139);
  for (let k = 1; k < 10; k++) { const t = k / 10, a = [-65.2 + 42 * t, -11.6 + 25.9 * t], b = [-60.5 + 49.6 * t, -21.6 + 29.8 * t]; L.barra('concretoOscuro', [a[0], 0.14, a[1]], [b[0], 0.14, b[1]], 0.06, 0.02); }
  L.grupo('plataforma-727', {nota: 'B727 y LAM: plataforma de concreto bajo el avión.'});
  L.losa('losaConcreto', [[-85.12, 80.23], [-121, 57.91], [-112.5, 43.6], [-100.5, 44.2], [-75.5, 59.6]], 0.137);
  L.grupo('explanada-biblioteca', {nota: 'LAM: explanada al poniente de la Biblioteca. Google Maps, sólo para mirar: piso oscuro con líneas claras.'});
  L.losa('pisoOscuro', [[46.46, 65.61], [31.4, 56.3], [45.63, 31.2], [55.05, 35.53], [57.29, 36.93], [49.9, 49.42], [49.82, 67.7]], 0.143);
  for (const [a, b] of [[[34.6, 51.2], [50.2, 60.5]], [[39.4, 42.8], [50.5, 49.6]], [[38.6, 60.6], [52.2, 38.6]]]) tira(L, 'losaConcreto', [a, b], 0.3, 0.152);
  jardinera(L, 40.2, 52.6, 1.6); for (const [x, z] of [[44.6, 45.2], [43, 60]]) mesa(L, x, z, 0.4);
  plaza(L, 'plaza-d-e', PLAZAS[0], N(D[9], D[8]), 8.4, andadores); plaza(L, 'plaza-c-b', PLAZAS[1], N(C[1], C[3]), 8.0, andadores);
  L.grupo('andador-principal', {nota: 'M23, lámina 50: andador de concreto arbolado con guarnición amarilla. AER: une el acceso con la Biblioteca. Trazo de OSM; ancho estimado.'});
  for (const pts of osm(180074275)) { tira(L, 'losaConcreto', pts, 3.4, 0.136); for (const d of [1.8, -1.8]) guarnicion(L, 'amarillo', offset(pts, d).slice(2), otros(180074275)); }
  L.grupo('andador-edificios', {nota: 'LAM: andador que une D, E, C y B con el hangar. Trazo de OSM; ancho estimado.'});
  for (const id of [1176705412, 1176705413]) for (const pts of osm(id)) tira(L, 'losaConcreto', pts, 3, 0.135);

  const cb = maqueta.entorno.canchas.find(c => c.osm === 'way/1176705425'), cf = maqueta.entorno.canchas.find(c => c.osm === 'way/1088053651');
  canchaBasquet(L, cb); canchaFutbol(L, cf);

  // Lindero: reja guinda hacia Calzada Ticomán (M23); la aproximada de lo demás rodea al Edificio G, que OSM deja fuera del contorno.
  const norte = [39.45, -179.71], fin = [155.26, 8.94], barda = maqueta.entorno.barda, igual = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05, resto = [], rejas = [];
  for (const t of barda.tramos) {
    const i = t.findIndex(p => igual(p, norte)), j = t.findIndex(p => igual(p, fin));
    if (i > 0) { resto.push(t.slice(0, i + 1)); rejas.push(t.slice(i)); }
    else if (j > 0) { rejas.push([...t.slice(0, j + 1), [161.6, 23.6]]); resto.push([[161.6, 23.6], [137.0, 64.9], t[j + 1], ...t.slice(j + 2)]); }
    else resto.push(t);
  }
  if (rejas.length !== 2) throw new Error('El lindero de OSM cambió: revisa el frente de Calzada Ticomán en arquitectura.mjs');
  L.grupo('suelo-edificio-g', {nota: 'Suelo del Edificio G, fuera del contorno de OSM.'});
  L.losa('losaConcreto', [fin, [161.6, 23.6], [137.0, 64.9], [120.36, 60.72]], 0.02); // suelo del Edificio G, fuera del contorno de OSM
  barda.tramos = [...rejas, ...resto]; barda.supuesto += ' El frente de Calzada Ticomán lleva reja según la memoria 2023; el lindero rodea al Edificio G.';
  L.grupo('acceso', {nota: 'LAM: pórtico de acceso peatonal al inicio del andador. Forma y colores, supuestos; sin letrero porque no se vio.'});
  const pa = [96.6, -68.8], dir = Math.atan2(47.29, -30.61), ux = Math.cos(dir), uz = Math.sin(dir), A = L.cara([pa[0] - uz * 4.6, pa[1] + ux * 4.6], [pa[0] + uz * 4.6, pa[1] - ux * 4.6], [pa[0] + ux * 9, pa[1] + uz * 9]), ga = A.largo;
  for (const [a, b] of [[0, 1.9], [ga - 1.9, ga]]) { A.caja('precolado', a, b, 0, 3.4, -1.6, 1.6); A.caja('guinda', a - 0.05, b + 0.05, 2.8, 3.1, -1.65, 1.65); A.ventanal(a + 0.3, b - 0.3, 1.1, 2.2, {d: 1.6, paso: 0.7}); }
  A.caja('precolado', -0.2, ga + 0.2, 3.4, 4.1, -1.8, 1.8);
  for (let k = 0; k < 4; k++) { const t = 2.6 + k * (ga - 5.2) / 3; A.caja('acero', t - 0.15, t + 0.15, 0, 1.05, -0.6, 0.6); }

  despejar(maqueta, L.lista(), {base: por, canchas: [cb, cf], plazas: PLAZAS.map(p => [...p, 8])});

  // Avioneta chica junto al 727 y su base (Google Maps, sólo para mirar; tipo y color supuestos).
  L.grupo('avioneta-sur', {nota: 'Google Maps, sólo para mirar, diciembre de 2026: aeronave pequeña al sur del 727. Modelo, colores y tren, supuestos; lugar estimado.'}); avioneta(L, -93.4, 70.2, -1.4, {largo: 7, enverga: 7.6, ala: 'alta', franja: 'avionAzul'});

  return {
    nota: 'Detalle propio de ESIME Ticomán. Cada grupo dice qué se vio en una fuente y qué es supuesto; las siglas están en campus-esime-ticoman/arquitectura.mjs. No es un levantamiento.',
    materiales: MATERIALES,
    grupos: L.lista(),
  };
}
const N = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
