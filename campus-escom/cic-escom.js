// cic-escom.js · Centro de Investigación en Computación (CIC), su estacionamiento y el andador techado que lleva de ESCOM al Metro. Sólo en la vista.
// Lugar: huella w293808590 y pasillos 83450075, 83450076 y 83450078 de OpenStreetMap. Aspecto: videos y fotos públicas del CIC que sólo se miraron
// (dos alas de concreto rosado de tres niveles y un vestíbulo de cristal inclinado entre ellas). Medidas, número de vanos, autos y plantas: aproximados.
import * as THREE from 'three';
import {tallerDeCarros} from 'carros-dibujo';
import {tipoAlAzar, pinturaDe} from 'catalogo-carros';

const ROSA = '#b48678', JUNTA = '#8f675b', DERRAME = '#6a4a42', VIDRIO = '#47606a', REFLEJO = '#8fa9ab', PERFIL = '#c9cfcc', AZUL = '#1f62b0', GUINDA = '#7a4a4c', FIERRO = '#54423a', AMARILLO = '#dca52a', CONCRETO = '#c9c5ba';
const ALTO = 11.6, NIVEL = 3.8;
// Marco del CIC: origen en su esquina norponiente, u hacia el oriente a lo largo de las alas y v hacia el sur.
const O = [-103.2, 135.41], U = [.8987, .4384];
const en = (u, v) => [O[0] + U[0] * u - U[1] * v, O[1] + U[1] * u + U[0] * v];

function rotulo(texto, tinta, ancho, alto) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * alto / ancho); const x = c.getContext('2d');
  x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${Math.round(c.height * .74)}px sans-serif`; x.fillText(texto, 1024, c.height * .53, 2030);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .5, metalness: .3}));
}

/** Huellas de Google Open Buildings que en el video son techumbres azules del estacionamiento, no casas. */
export const TECHUMBRES = new Set(['76F2GV32+8QQJ', '76F2GV32+9Q38', '76F2GV32+CQGG']);

/** M: piezas opacas, V: vidrio; p: huella de Overture en el orden de `entorno-overture.json`. */
export function dibujarCIC({M, V, grupo, p}) {
  const [a, b, c, d, e, f, g, h, i, j, k, l] = p;
  // Cara de un ala: s avanza de izquierda a derecha para quien la mira desde fuera.
  const cara = (P, Q, centro) => { let [m, n] = [P, Q]; if (-(n[1] - m[1]) * (m[0] - centro[0]) + (n[0] - m[0]) * (m[1] - centro[1]) < 0) [m, n] = [n, m];
    const L = Math.hypot(n[0] - m[0], n[1] - m[1]), u = [(n[0] - m[0]) / L, (n[1] - m[1]) / L], q = (s, y, o) => [m[0] + u[0] * s - u[1] * o, y, m[1] + u[1] * s + u[0] * o];
    return {L, u, q, pano: (T, s0, s1, y0, y1, tono, o = .03) => T.cuad(q(s0, y0, o), q(s1, y0, o), q(s1, y1, o), q(s0, y1, o), tono)}; };
  const ventana = (w, s, y) => { w.pano(M, s - .75, s + .75, y - .75, y + .75, DERRAME, .03); w.pano(V, s - .46, s + .66, y - .7, y + .5, VIDRIO, .05); };
  const corrida = (w, s0, s1) => { const y0 = NIVEL + 1.15, y1 = NIVEL + 2.75; w.pano(M, s0, s1, y0, y1 + .12, DERRAME, .03); w.pano(V, s0 + .08, s1 - .08, y0, y1, REFLEJO, .05); const n = Math.max(1, Math.round((s1 - s0) / 1.55)); for (let t = 1; t < n; t++) { const x = s0 + (s1 - s0) * t / n; w.pano(M, x - .04, x + .04, y0, y1, DERRAME, .07); } };
  /** Muro con vanos cuadrados en PB y P2 y ventana corrida en P1; `cristal`: tramo vertical de vidrio de piso a techo. */
  const muro = (w, cristal) => {
    for (const y of [NIVEL + .1, NIVEL * 2 + .05, ALTO - 1.75]) w.pano(M, .02, w.L - .02, y - .025, y + .025, JUNTA, .025);
    for (let s = 2.9; s < w.L - 1; s += 2.9) w.pano(M, s - .02, s + .02, .3, ALTO - .1, JUNTA, .022);
    for (const [s0, s1] of cristal ? [[0, cristal[0]], [cristal[1], w.L]] : [[0, w.L]]) { const n = Math.max(2, Math.round((s1 - s0) / 2.95)), r = (s1 - s0) / n; for (let t = 0; t < n; t++) for (const y of [1.75, NIVEL * 2 + 1.35]) ventana(w, s0 + (t + .5) * r, y); corrida(w, s0 + (s0 ? .5 : 0), s1 - (s1 < w.L ? .5 : 0)); }
    if (cristal) { const [s0, s1] = cristal; w.pano(V, s0, s1, .2, ALTO - 1.2, REFLEJO, .12); for (let s = s0; s <= s1 + .01; s += (s1 - s0) / 5) w.pano(M, s - .04, s + .04, .2, ALTO - 1.2, PERFIL, .15); for (let y = .2; y < ALTO - 1.1; y += 1.3) w.pano(M, s0, s1, y - .03, y + .03, PERFIL, .15); }
    w.pano(M, 0, w.L, -.1, .3, '#7c726b', .06);
  };
  const medio = l => [0, 1].map(n => l.reduce((s, q) => s + q[n], 0) / l.length);
  for (const [ala, caras] of [[[a, b, c, l], [[b, c], [a, b, 1], [a, l]]], [[f, g, h, i], [[f, g], [g, h, 1], [h, i]]]]) {
    const o = medio(ala); M.prisma(ala, -.4, ALTO, ROSA, GUINDA);
    for (const [m, n, larga] of caras) { const w = cara(m, n, o); muro(w, larga ? (w.q(0, 0, 0)[0] > w.q(w.L, 0, 0)[0] ? [w.L - 40, w.L - 33] : [33, 40]) : null); }
    // Pretil y paneles solares de la azotea.
    for (let n = 0; n < 4; n++) { const [m, r] = [ala[n], ala[(n + 1) % 4]], L = Math.hypot(r[0] - m[0], r[1] - m[1]), u = [(r[0] - m[0]) / L, (r[1] - m[1]) / L]; M.caja((m[0] + r[0]) / 2, (m[1] + r[1]) / 2, ...u, L, .3, ALTO, ALTO + .45, ROSA, '#c49b8d'); }
    const [ou, ov] = [(o[0] - O[0]) * U[0] + (o[1] - O[1]) * U[1], -(o[0] - O[0]) * U[1] + (o[1] - O[1]) * U[0]];
    for (const dv of [-5, -1.6, 1.8, 5.2]) for (let s = -20; s <= 20; s += 8) { const q = (x, y, z) => { const w = en(ou + x, ov + z); return [w[0], y, w[1]]; }; const F = [q(s - 3.6, ALTO + .5, dv + 1), q(s + 3.6, ALTO + .5, dv + 1), q(s + 3.6, ALTO + 1.25, dv - 1), q(s - 3.6, ALTO + 1.25, dv - 1)]; V.cuad(...F, '#1d2b45'); M.cuad(F[3], F[2], F[1], F[0], '#8d9391'); for (const t of [-3, 3]) { const w = en(ou + s + t, ov + dv - .8); M.caja(...w, ...U, .08, .08, ALTO, ALTO + 1.15, '#8d9391'); } }
  }
  // Vestíbulo: techo de cristal que baja hacia el frente, trabe azul, puertas remetidas y dos machones rosados. El frente oriente repite el poniente.
  const v0 = 17.5, v1 = 37.6;
  for (const [s, borde, fondo] of [[1, 3.2, 9.6], [-1, 50.6, 43.6]]) {
    const q = (u, y, v) => { const w = en(u, v); return [w[0], y, w[1]]; }, plano = (T, A, B, C, D, t) => s > 0 ? T.cuad(A, B, C, D, t) : T.cuad(B, A, D, C, t), pared = (T, u, x0, x1, y0, y1, t) => plano(T, q(u, y0, x0), q(u, y0, x1), q(u, y1, x1), q(u, y1, x0), t);
    plano(V, q(borde, 7.3, v0), q(borde, 7.3, v1), q(fondo, ALTO - .5, v1), q(fondo, ALTO - .5, v0), REFLEJO); pared(V, borde, v0, v1, 3.9, 7.3, VIDRIO); pared(V, fondo, v0, v1, .1, 3.9, '#26343a');
    for (let n = 0; n <= 14; n++) { const x = v0 + (v1 - v0) * n / 14, m = .05; plano(M, q(borde - s * .03, 7.34, x - m), q(borde - s * .03, 7.34, x + m), q(fondo - s * .03, ALTO - .45, x + m), q(fondo - s * .03, ALTO - .45, x - m), PERFIL); pared(M, borde - s * .04, x - m, x + m, 3.9, 7.3, PERFIL); if (n % 2) pared(M, fondo - s * .04, x - m, x + m, .1, 3.5, '#8d9391'); }
    for (let n = 0; n < 5; n++) { const t = n / 5, y = 7.3 + (ALTO - 7.8) * t, u = borde + (fondo - borde) * t; plano(M, q(u - s * .04, y, v0), q(u - s * .04, y, v1), q(u + s * .06, y + .12, v1), q(u + s * .06, y + .12, v0), PERFIL); } pared(M, borde - s * .05, v0, v1, 5.5, 5.62, PERFIL);
    { const w = en(borde + s * .1, (v0 + v1) / 2); M.caja(...w, ...U, .7, v1 - v0, 3.45, 3.95, AZUL); const t = en((borde + fondo) / 2, (v0 + v1) / 2); M.caja(...t, ...U, Math.abs(fondo - borde), v1 - v0, 3.7, 3.85, '#dcd9d0'); M.caja(...t, ...U, Math.abs(fondo - borde) + 1, v1 - v0, -.3, .1, '#b9a79c'); plano(M, q(fondo, 3.68, v0), q(fondo, 3.68, v1), q(borde - s * .4, 3.68, v1), q(borde - s * .4, 3.68, v0), '#dcd9d0'); plano(M, q(borde + s * .5, 3.44, v0), q(borde + s * .5, 3.44, v1), q(borde - s * .3, 3.44, v1), q(borde - s * .3, 3.44, v0), AZUL); }
    for (const x of [24, 31]) { const w = en(borde - s * .75, x); M.caja(...w, ...U, 1.05, 1.05, -.2, 8.3, ROSA, '#c49b8d'); }
  }
  { const w = en(26.6, (v0 + v1) / 2); V.caja(...w, ...U, 34, v1 - v0, ALTO - .75, ALTO - .5, REFLEJO); }
  // Nombre del centro en el ala norte, sobre el estacionamiento, y medallón liso (sin escudo).
  const w = cara(b, c, medio([a, b, c, l])), giro = Math.atan2(-w.u[1], w.u[0]), pon = (m, s, y, o) => { m.position.set(...w.q(s, y, o)); m.rotation.y = giro; grupo.add(m); };
  const nombre = rotulo('CENTRO DE INVESTIGACIÓN EN COMPUTACIÓN', '#ffe9b0', 13.4, .8); nombre.name = 'CIC_nombre'; pon(nombre, 9.6, ALTO - .85, .09);
  const medalla = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .12, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({color: '#7a683f', roughness: .5, metalness: .4})); medalla.name = 'CIC_medallon'; pon(medalla, 1.7, ALTO - .95, .08);
}

/** Estacionamiento entre el corredor y el CIC, plazoleta, islas, techumbres azules y fila de cajones junto al andador. Devuelve dónde plantar árboles. */
export function dibujarEstacionamiento({M, grupo, andador}) {
  const losa = (u0, u1, v0, v1, y, t) => { const q = (u, v) => { const w = en(u, v); return [w[0], y, w[1]]; }; M.cuad(q(u0, v1), q(u1, v1), q(u1, v0), q(u0, v0), t); };
  losa(-42, 56, -14.4, 2, .025, '#86a05f'); losa(-42, -13.6, 2, 84, .025, '#9da084');
  for (let u = -4; u < 55; u += 1.6) M.caja(...en(u, -3.2 + (u > 30 && u < 42 ? 1.4 : 0)), ...U, 1.5, .9, -.1, .85 + ((u * 5 | 0) % 3) * .06, '#55803f', '#6a9850');
  const autos = [], arboles = []; let n = 7; const azar = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const auto = (x, z, dx, dz) => { const r = [azar(), azar(), azar()]; if (r[0] > .86) return; const tipo = tipoAlAzar(r[1]), s = r[2] > .4 ? 1 : -1; autos.push({tipo, color: new THREE.Color(pinturaDe(tipo, r[2])), matriz: new THREE.Matrix4().makeRotationY(Math.atan2(dx * s, dz * s)).setPosition(x, .06, z)}); };
  for (const v of [14.2, 46, 78]) { losa(-43.6, -13.4, v - 3, v + 3, .045, '#7c7e7c');
    for (const s of [-1, 1]) { if (v === 78 && s > 0) continue; for (let u = -40; u <= -16.2; u += 2.6) { const q = en(u, v + s * 5.6); losa(u - 1.35, u - 1.25, v + (s > 0 ? 3.1 : -8), v + (s > 0 ? 8 : -3.1), .045, AMARILLO); if (u < -16.5) auto(...q, -U[1], U[0]); } } }
  losa(-13.6, -7.4, -4, 84, .04, '#7c7e7c'); losa(-7.4, -5, -4, 84, .07, CONCRETO); losa(-5, 3, 18.6, 36.8, .06, '#c4a596'); losa(-13.4, 34, 66.6, 72.6, .035, '#7c7e7c');
  for (const [v0, v1, u0, u1] of [[22.8, 37.4, -41.5, -32.5], [54.4, 69.6, -41.5, -15.5]]) { const [c, m] = [(v0 + v1) / 2, (v1 - v0) / 2]; M.caja(...en((u0 + u1) / 2, c), ...U, u1 - u0, 2 * m, -.1, .16, AMARILLO, '#6f9a4b'); for (let u = u0 + 3.4; u < u1; u += 6.5) arboles.push([...en(u, c + ((u * 7 | 0) % 5) * .8), .95]); }
  // Techumbres azules donde Google Open Buildings registra tres cubiertas, y luminarias azules.
  losa(-31.5, -15.4, 22.8, 37.4, .04, '#8b8c84'); for (let v = 24.4; v < 37; v += 2.6) for (const u of [-27.3, -21.4]) auto(...en(u, v), ...U);
  for (const [u, v, l, w] of [[-33.8, 8.8, 11.6, 4.9], [-27.3, 28.3, 5.4, 10.7], [-21.5, 30, 5.8, 14.6]]) { M.caja(...en(u, v), ...U, l, w, 2.7, 2.95, '#3f7dbd', '#5f93c4'); for (const s of [-1, 1]) for (const t of [-1, 1]) M.caja(...en(u + s * (l / 2 - .5), v + t * (w / 2 - .5)), ...U, .2, .2, 0, 2.7, AZUL); }
  for (const [u, v] of [[-42.4, 23], [-42.4, 55], [-15.6, 38.8], [-15.6, 6]]) { M.caja(...en(u, v), ...U, .16, .16, 0, 7.6, AZUL); M.caja(...en(u + .6, v), ...U, 1.3, .3, 7.5, 7.66, '#4a4f52'); }
  // Araucaria y palmera frente al vestíbulo.
  const cono = (x, z, r, y0, y1, t) => { for (let k = 0; k < 9; k++) { const A = k * .698, B = A + .698; M.tri([x, y1, z], [x + r * Math.cos(B), y0, z + r * Math.sin(B)], [x + r * Math.cos(A), y0, z + r * Math.sin(A)], t); } };
  { const [x, z] = en(-16.2, 25); M.caja(x, z, 1, 0, .4, .4, 0, 4, '#6f5c49'); for (let k = 0; k < 9; k++) cono(x, z, 3.1 - k * .32, 2.2 + k * 1.35, 4.4 + k * 1.35, k % 2 ? '#31553b' : '#3a6143'); }
  { const [x, z] = en(-16.4, 31.5); M.caja(x, z, 1, 0, .6, .6, 0, 8.4, '#7a6852'); cono(x, z, 1.3, 6.4, 8.6, '#9a7d55'); for (let k = 0; k < 16; k++) { const A = k * .3927 * 2.4, y = 9.2 + (k % 3) * .5, c = Math.cos(A), s = Math.sin(A), r = 2.9; for (const l of [1, -1]) M.tri([x, 8.5, z], [x + r * c - s * .5 * l, y, z + r * s + c * .5 * l], [x + r * c + s * .5 * l, y, z + r * s - c * .5 * l], '#5f8a48'); } }
  // Fila de cajones entre la calle y el andador.
  for (let s = andador.cerca(-157, 114); s < andador.cerca(-196, 200); s += 2.6) { const [x, z, ux, uz] = andador.en(s, -4.25); if (Math.abs(s - andador.cerca(-190.28, 187.56)) < 2.6) continue; auto(x, z, -uz, ux); const [a, b] = [andador.en(s - 1.3, -4.25)]; M.caja(a[0], a[1], -uz, ux, 4.6, .1, -.1, .035, AMARILLO); }
  const taller = tallerDeCarros(), malla = new THREE.Mesh(taller.unir(autos), taller.mat); malla.name = 'Entorno_autos_CIC'; malla.receiveShadow = true; grupo.add(malla);
  return arboles;
}

/** Andador techado: postes y arcos de fierro café, lámina translúcida curva, guarnición amarilla, barandal del lado de los autos y hiedra en la malla. d > 0 queda hacia la malla. */
export function dibujarAndador({M, T, andador, s0 = 2.4, s1}) {
  const vuelta = andador.cerca(-145.78, 89.65), paso = andador.cerca(-190.28, 187.56), n = Math.round((s1 - s0) / 3), arco = t => [1.75 * -Math.cos(t * Math.PI), 2.55 + .62 * Math.sin(t * Math.PI)], q = (s, d, y) => { const w = andador.en(s, d); return [w[0], y, w[1]]; }, G = 6;
  for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n, w = andador.en(s); if (Math.abs(s - vuelta) < 1.2) continue;
    for (const d of [-1.62, 1.62]) { const r = andador.en(s, d); M.caja(r[0], r[1], w[2], w[3], .1, .1, 0, 2.6, FIERRO); }
    for (let g = 0; g < G; g++) { const [a, b] = [arco(g / G), arco((g + 1) / G)]; for (const o of [-1, 1]) { const P = [q(s - .05, a[0], a[1] - .05), q(s + .05, a[0], a[1] - .05), q(s + .05, b[0], b[1] - .05), q(s - .05, b[0], b[1] - .05)]; if (o > 0) M.cuad(...P, '#8c7a6c'); else M.cuad(P[3], P[2], P[1], P[0], '#8c7a6c'); } } }
  const m = Math.ceil((s1 - s0) / 1.5), tramo = (d, y, a, b, ancho, alto, t) => { for (let k = 0; k < m; k++) { const [u, v] = [s0 + (s1 - s0) * k / m, s0 + (s1 - s0) * (k + 1) / m]; if (v < a || u > b) continue; const [p, r] = [andador.en(u, d), andador.en(v, d)], L = Math.hypot(r[0] - p[0], r[1] - p[1]); if (L > .05) M.caja((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (r[0] - p[0]) / L, (r[1] - p[1]) / L, L + .03, ancho, y, y + alto, t); } };
  for (let k = 0; k < m; k++) { const [u, v] = [s0 + (s1 - s0) * k / m, s0 + (s1 - s0) * (k + 1) / m]; for (let g = 0; g < G; g++) { const [a, b] = [arco(g / G), arco((g + 1) / G)]; T.cuad(q(u, a[0], a[1]), q(v, a[0], a[1]), q(v, b[0], b[1]), q(u, b[0], b[1]), '#f4eedd'); } }
  for (const d of [-1.62, 1.62]) tramo(d, 2.5, s0, s1, .08, .12, FIERRO);
  tramo(-1.5, -.1, s0, paso - 1.8, .2, .34, AMARILLO); tramo(-1.5, -.1, paso + 1.8, s1, .2, .34, AMARILLO);
  // En la fila de autos hay barandal; en la vuelta hacia ESCOM el andador da directo a la calle.
  for (const y of [.5, 1]) { tramo(-1.62, y, vuelta + 26, paso - 2.2, .07, .13, FIERRO); tramo(-1.62, y, paso + 2.2, s1, .07, .13, FIERRO); }
  for (let k = 0, s = vuelta + 3; s < s1 - 1; s += 1.5, k++) { const w = andador.en(s, 2.35), y = 1.75 + (k * 7 % 5) * .12; M.caja(w[0], w[1], w[2], w[3], 1.56, .55 + (k * 3 % 4) * .08, -.1, y, ['#55803f', '#5f8b48', '#4d7739'][k % 3], '#6a9850'); }
}
