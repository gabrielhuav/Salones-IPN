// Zonas 1–18: norte del plantel. Observado en Esri World Imagery (24 feb 2025); el campo sintético, los carriles, las gradas,
// las jaulas de bateo y los gimnasios al aire libre son de la fotografía aérea de la Gaceta Politécnica del 10 de marzo de 2026.
import fs from 'node:fs';
import {Zona, marco, marcoEntre, ventanaCorrida, pretil, jardinera, banca, mesa, cercaMalla, jacaranda, farol} from './piezas.mjs';

const PISO = 3.4;
// Sólo se leen las superficies de OSM (pista y alberca), que no dependen de este detalle.
const maquetaOsm = JSON.parse(fs.readFileSync(new URL('../maqueta.json', import.meta.url), 'utf8'));
const poligono = osm => maquetaOsm.superficies.find(s => s.osm === osm).poligonos[0].exterior;

/** Anillo desplazado d metros hacia dentro. */
function encoger(anillo, d) {
  let a2 = 0; for (let i = 0; i < anillo.length; i++) { const [x1, z1] = anillo[i], [x2, z2] = anillo[(i + 1) % anillo.length]; a2 += x1 * z2 - x2 * z1; }
  const s = a2 > 0 ? 1 : -1, n = anillo.length, nor = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-s * (q[1] - p[1]) / l, s * (q[0] - p[0]) / l]; };
  return anillo.map((p, i) => { const a = nor(anillo[(i - 1 + n) % n], p), b = nor(p, anillo[(i + 1) % n]), x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z) || 1, c = Math.max(0.5, (x * a[0] + z * a[1]) / l); return [p[0] + x / l * d / c, p[1] + z / l * d / c]; });
}
/** Recorta un anillo con un rectángulo convexo (Sutherland-Hodgman). */
function recortar(anillo, rect) {
  const c = [rect.reduce((s, p) => s + p[0], 0) / 4, rect.reduce((s, p) => s + p[1], 0) / 4];
  for (let i = 0; i < 4; i++) {
    const a = rect[i], b = rect[(i + 1) % 4], lado = p => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), s = Math.sign(lado(c)), sal = [];
    for (let j = 0; j < anillo.length; j++) { const p = anillo[j], q = anillo[(j + 1) % anillo.length], P = lado(p) * s, Q = lado(q) * s; if (P >= 0) sal.push(p); if (P * Q < 0) { const t = P / (P - Q); sal.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
    anillo = sal;
  }
  return anillo;
}
/** Suaviza un anillo (Chaikin) para que los carriles no se vean quebrados. */
const suavizar = (a, n = 1) => { for (let k = 0; k < n; k++) a = a.flatMap((p, i) => { const q = a[(i + 1) % a.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; }); return a; };

function basquet(z, m, W, L) {
  z.losa('acrilicoBorde', 0.16, m.rect(-0.9, -0.9, W + 0.9, L + 0.9)); z.losa('acrilico', 0.18, m.rect(0, 0, W, L));
  const y = 0.206, li = (a, b, c, d) => m.linea(z, 'linea', y, a, b, c, d, 0.09), cx = W / 2;
  const arco = (u, v, r, a0, a1, n = 14) => { for (let k = 0; k < n; k++) { const t = a0 + (a1 - a0) * k / n, q = a0 + (a1 - a0) * (k + 1) / n; li(u + r * Math.cos(t), v + r * Math.sin(t), u + r * Math.cos(q), v + r * Math.sin(q)); } };
  li(0.5, 0.5, W - 0.5, 0.5); li(W - 0.5, 0.5, W - 0.5, L - 0.5); li(W - 0.5, L - 0.5, 0.5, L - 0.5); li(0.5, L - 0.5, 0.5, 0.5); li(0.5, L / 2, W - 0.5, L / 2); arco(cx, L / 2, 1.8, 0, Math.PI * 2, 18);
  for (const s of [0, 1]) {
    const V = v => s ? L - v : v, k0 = Math.min(V(0.5), V(6.3)), k1 = Math.max(V(0.5), V(6.3));
    z.losa('acrilicoBorde', 0.193, m.rect(cx - 2.45, k0, cx + 2.45, k1)); li(cx - 2.45, V(0.5), cx - 2.45, V(6.3)); li(cx + 2.45, V(0.5), cx + 2.45, V(6.3)); li(cx - 2.45, V(6.3), cx + 2.45, V(6.3));
    arco(cx, V(6.3), 1.8, s ? Math.PI : 0, s ? Math.PI * 2 : Math.PI, 10); arco(cx, V(2.1), Math.min(6.2, W / 2 - 0.9), s ? Math.PI : 0, s ? Math.PI * 2 : Math.PI, 16);
    const pv = V(-0.35), bv = V(1.7);
    z.barra('metal', m.P3(cx, 0, pv), m.P3(cx, 3.3, pv), 0.2); z.barra('metal', m.P3(cx, 3.2, pv), m.P3(cx, 3.35, V(1.55)), 0.13);
    m.caja(z, 'blanco', cx - 0.9, Math.min(bv, V(1.62)), cx + 0.9, Math.max(bv, V(1.62)), 2.9, 1.05); m.pano(z, 'acrilicoBorde', cx - 0.3, V(1.72), cx + 0.3, V(1.72), 3.05, 3.5);
    z.barra('rojo', m.P3(cx, 3.05, V(1.7)), m.P3(cx, 3.05, V(1.88)), 0.12);
    const r = 0.23, c = V(2.1); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, b = a + Math.PI / 4; z.barra('rojo', m.P3(cx + r * Math.cos(a), 3.05, c + r * Math.sin(a)), m.P3(cx + r * Math.cos(b), 3.05, c + r * Math.sin(b)), 0.035); }
  }
}

export default function zonasDeportes() {
  const zonas = [], Z = (n, nombre) => { const z = new Zona(n, nombre); zonas.push(z); return z; };
  const caja4 = (x, y, r = 1.8) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];

  { // 1
    const z = Z(1, 'Vértice norte y jacarandas');
    for (const [x, y, r] of [[-135.6, -217.5, 3.8], [-129.5, -233, 3.2], [-118.6, -231.4, 3.4]]) jacaranda(z, x, y, r);
    const s = [[-136, -205], [-130.5, -214], [-124, -222], [-117, -226]]; for (let i = 1; i < s.length; i++) z.linea('tierra', 0.05, ...s[i - 1], ...s[i], 1.5);
    z.losa('pastoSeco', 0.05, [[-131, -226], [-122, -226], [-108, -211], [-106, -199], [-126, -198], [-133, -208]]);
    for (const [x, y, g] of [[-127, -219.4, -0.9], [-120.6, -225.6, -0.6]]) banca(z, x, y, g);
    for (const [x, y] of [[-134, -226], [-124.4, -237], [-113, -228]]) z.follaje('arbusto', x, y, 1.3, 0, 1.4);
  }
  { // 2. Bancas en estrella con jardinera central.
    const z = Z(2, 'Bancas en estrella del jardín norte'), [cx, cz] = [-95.1, -204.3];
    jardinera(z, cx, cz, 2.8, {giro: 0.5, planta: 'arbusto', alto: 0.55});
    for (const [x, y] of [[-100.5, -207.4], [-88.8, -206.6], [-89.6, -201.8], [-92.1, -197.8], [-97.6, -198.5], [-100.7, -202], [-97.2, -210.9], [-92.3, -209.6]]) { const a = Math.atan2(y - cz, x - cx), m = marco(x, y, a); m.caja(z, 'blanco', -1.3, -0.32, 1.3, 0.32, 0.36, 0.14); m.caja(z, 'concreto', -1.1, -0.2, 1.1, 0.2, 0, 0.36); }
    z.huella([[-103, -213], [-86, -213], [-86, -195.6], [-103, -195.6]]);
    z.losa('losaClara', 0.12, [[-85, -194.4], [-81.8, -193.4], [-82.6, -190.6], [-85.8, -191.6]]);
  }
  { // 3. Jaulas de bateo.
    const z = Z(3, 'Jaulas de bateo');
    for (const x of [-125, -118.6]) {
      const m = marco(x, -210.4, 0.02), W = 4.4, L = 17, H = 3.7;
      z.losa('sintetico', 0.07, m.rect(0, 0, W, L));
      for (const v of [0, L / 4, L / 2, L * 0.75, L]) { for (const u of [0, W]) z.barra('metal', m.P3(u, 0, v), m.P3(u, H, v), 0.1); z.barra('metal', m.P3(0, H, v), m.P3(W, H, v), 0.08); }
      for (const u of [0, W]) { z.barra('metal', m.P3(u, H, 0), m.P3(u, H, L), 0.08); m.pano(z, 'red', u, 0, u, L, 0.05, H); }
      m.pano(z, 'red', 0, 0, W, 0, 0.05, H); m.pano(z, 'red', 0, L, W, L, 0.05, H); z.cuadro('red', m.P3(0, H, 0), m.P3(W, H, 0), m.P3(W, H, L), m.P3(0, H, L));
      m.caja(z, 'blanco', W / 2 - 0.25, 1.6, W / 2 + 0.25, 2.1, 0.07, 0.04); z.cilindro('tierra', ...m.P(W / 2, L - 2), 1, 0.05, 0.14, 0.7, 12);
      z.huella(m.rect(-0.6, -0.8, W + 0.6, L + 0.8), 'edificio');
    }
  }

  // 4–8. Pista de ocho carriles y campo sintético.
  const pista = poligono('way/174786407'), dentroPista = suavizar(encoger(pista, 8.7), 1);
  const z4 = Z(4, 'Pista, curva norte'), z5 = Z(5, 'Pista, recta poniente'), z6 = Z(6, 'Pista, curva sur');
  const zonaDe = (x, y) => (y < -150 ? z4 : y > -56 ? z6 : z5);
  for (let k = 0; k <= 8; k++) { const a = suavizar(encoger(pista, 0.35 + k * 1.05), 1); for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; zonaDe((p[0] + q[0]) / 2, (p[1] + q[1]) / 2).linea('linea', 0.145, ...p, ...q, k === 8 ? 0.14 : 0.07); } }
  {
    const borde = y => { let m = null; for (let i = 0; i < pista.length; i++) { const p = pista[i], q = pista[(i + 1) % pista.length]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); if (m === null || x < m) m = x; } } return m; };
    for (const y of [-68, -140]) for (let k = 0; k < 8; k++) z5.texto(String(k + 1), {x: Math.round((borde(y) + 0.35 + 1.05 * (k + 0.5)) * 100) / 100, y: 0.155, z: y, ancho: 0.62, color: '#f6f5ef', plano: true, giroY: 0});
    for (const y of [-62, -148]) { const x = borde(y); z5.linea('linea', 0.15, x + 0.35, y, x + 8.8, y + 0.6, 0.16); }
    // Nota: los números de carril y las líneas de salida son de la fotografía de 2026.
    for (const [x, y] of [[-128, -18.6], [-92, -14.4], [-60, -21]]) banca(z6, x, y, 0.1);
    z6.linea('losaClara', 0.12, -90, -21, -90.6, -13, 2.2);
    for (const [x, y] of [[-60, -178.5], [-122.5, -188.6]]) banca(z4, x, y, 0.7);
  }
  const campo = marco(-92.63, -104.15, 1.6399 - Math.PI / 2); // v a lo largo, de norte a sur; u al oriente
  const z7 = Z(7, 'Campo sintético, mitad norte'), z8 = Z(8, 'Campo sintético, mitad sur');
  {
    const L2 = 54.86, W2 = 24.38, y = 0.196;
    // El pasto queda dentro del carril 1.
    z7.losa('pasto', 0.15, dentroPista);
    for (const [z, s] of [[z7, -1], [z8, 1]]) {
      const v = d => s * d, r = (a, b, c, d) => campo.rect(a, Math.min(v(b), v(d)), c, Math.max(v(b), v(d)));
      z.losa('sintetico', 0.172, recortar(encoger(pista, 9.4), r(-33.6, 0, 33.6, 58.4)));
      for (const u of [-W2, W2]) campo.linea(z, 'linea', y, u, 0, u, v(L2), 0.35);
      campo.linea(z, 'linea', y, -W2, v(L2), W2, v(L2), 0.35);
      // Marco gris alrededor del campo (Google Maps, sólo para mirar, diciembre de 2026).
      for (const u of [-W2 - 1.35, W2 + 1.35]) campo.linea(z, 'adoquinGris', 0.19, u, 0, u, v(L2 + 2.4), 2.2);
      campo.linea(z, 'adoquinGris', 0.189, -W2 - 0.3, v(L2 + 1.35), W2 + 0.3, v(L2 + 1.35), 2.2);
      for (let k = s < 0 ? 0 : 1; k <= 10; k++) { const d = k * 4.572; campo.linea(z, 'linea', y, -W2, v(d), W2, v(d), k === 10 ? 0.2 : 0.11); }
      for (let k = 1; k < 50; k++) { if (k % 5 === 0) continue; const d = k * 0.9144; for (const u of [-W2 + 0.5, -6.1, 6.1, W2 - 0.5]) campo.linea(z, 'linea', y, u - 0.3, v(d), u + 0.3, v(d), 0.09); }
      // Números cada diez yardas, orientados hacia cada banda.
      for (let k = s < 0 ? 0 : 1; k <= 4; k++) for (const u of [-16, 16]) { const [x, zz] = campo.P(u, v(k * 9.144)); z.texto(String(50 - k * 10).split('').join(' '), {x: Math.round(x * 100) / 100, y: 0.2, z: Math.round(zz * 100) / 100, ancho: 3.6, color: '#f6f5ef', plano: true, giroY: Math.round((-campo.a + (u < 0 ? -1 : 1) * Math.PI / 2) * 1000) / 1000}); }
      // Fútbol soccer en amarillo.
      const F = 50, G = 31.5, am = (a, b, c, d) => campo.linea(z, 'lineaAmarilla', 0.2, a, v(b), c, v(d), 0.12);
      am(-G, 0, -G, F); am(G, 0, G, F); am(-G, F, G, F); am(-20.15, F, -20.15, F - 16.5); am(20.15, F, 20.15, F - 16.5); am(-20.15, F - 16.5, 20.15, F - 16.5); am(-9.16, F, -9.16, F - 5.5); am(9.16, F, 9.16, F - 5.5); am(-9.16, F - 5.5, 9.16, F - 5.5);
      if (s < 0) am(-G, 0, G, 0);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 12, b = a + Math.PI / 12; am(9.15 * Math.cos(a), 9.15 * Math.sin(a), 9.15 * Math.cos(b), 9.15 * Math.sin(b)); }
      for (let k = 0; k < 6; k++) { const a = 0.93 + k * 0.214, b = a + 0.214; am(9.15 * Math.cos(a), F - 11 - 9.15 * Math.sin(a), 9.15 * Math.cos(b), F - 11 - 9.15 * Math.sin(b)); }
      // Poste amarillo de americano y portería blanca.
      const g = v(L2 + 2); z.cilindro('amarillo', ...campo.P(0, g), 0.42, 0.1, 1.8, 0.42, 10);
      z.barra('amarillo', campo.P3(0, 0.1, g), campo.P3(0, 3.05, g), 0.24); z.barra('amarillo', campo.P3(0, 3, g), campo.P3(0, 3.05, v(L2)), 0.2); z.barra('amarillo', campo.P3(-2.82, 3.05, v(L2)), campo.P3(2.82, 3.05, v(L2)), 0.16);
      for (const u of [-2.82, 2.82]) z.barra('amarillo', campo.P3(u, 3.05, v(L2)), campo.P3(u, 9.1, v(L2)), 0.13);
      const p = v(F + 0.1), q = v(F + 2); for (const u of [-3.66, 3.66]) { z.barra('blanco', campo.P3(u, 0.12, p), campo.P3(u, 2.44, p), 0.13); z.barra('metal', campo.P3(u, 2.4, p), campo.P3(u, 0.12, q), 0.06); z.barra('metal', campo.P3(u, 0.14, p), campo.P3(u, 0.14, q), 0.06); }
      z.barra('blanco', campo.P3(-3.72, 2.44, p), campo.P3(3.72, 2.44, p), 0.13); z.cuadro('malla', campo.P3(-3.66, 2.4, p), campo.P3(3.66, 2.4, p), campo.P3(3.66, 0.14, q), campo.P3(-3.66, 0.14, q));
    }
  }
  { // 9. Gradas al poniente y mástiles de iluminación.
    const z = Z(9, 'Gradas poniente y reflectores');
    for (const y0 of [-126, -108, -90]) {
      const x = y => -141.2 - (y + 105) * 0.075, m = marcoEntre([x(y0), y0], [x(y0 + 14), y0 + 14]); // +v al poniente
      for (let k = 0; k < 6; k++) { m.caja(z, 'blanco', 0, k * 0.72, 14, k * 0.72 + 0.34, 0.42 + k * 0.4, 0.07); m.caja(z, 'lamina', 0, k * 0.72 + 0.34, 14, k * 0.72 + 0.72, 0.1 + k * 0.4, 0.06); }
      for (let u = 0.1; u <= 14; u += 2.76) { z.barra('metal', m.P3(u, 0, 0.1), m.P3(u, 2.5, 4.2), 0.09); z.barra('metal', m.P3(u, 0, 4.2), m.P3(u, 3.5, 4.2), 0.09); z.barra('metal', m.P3(u, 0, 2.1), m.P3(u, 1.3, 2.1), 0.08); }
      z.barra('metal', m.P3(0.1, 3.5, 4.2), m.P3(13.9, 3.5, 4.2), 0.07); z.barra('metal', m.P3(0.1, 3, 4.2), m.P3(13.9, 3, 4.2), 0.05); m.pano(z, 'malla', 0.1, 4.2, 13.9, 4.2, 2.5, 3.5);
      z.huella(m.rect(-0.6, -1.2, 14.6, 5), 'edificio');
    }
    for (const [x, y] of [[-134.6, -152], [-140.4, -72], [-45.8, -140.6], [-49.4, -52]]) {
      z.cilindro('concreto', x, y, 0.55, 0, 0.6, 0.5, 10); z.cilindro('asta', x, y, 0.24, 0.6, 18.4, 0.13, 8);
      const m = marco(x, y, Math.atan2(-104 - y, -92 - x)); for (const h of [17.6, 18.7]) { m.caja(z, 'metal', -0.06, -1.7, 0.06, 1.7, h, 0.12); for (const v of [-1.4, -0.47, 0.47, 1.4]) m.caja(z, 'luz', 0.06, v - 0.32, 0.36, v + 0.32, h - 0.2, 0.5); }
      z.huella(caja4(x, y, 1));
    }
  }

  // 10–13. Canchas.
  const R = marcoEntre([-18.88, -102.59], [-6.85, -102]);
  { const z = Z(10, 'Cancha de basquetbol norte'), m = marco(...R.P(-14.1, -28.3), R.a); basquet(z, m, 12.6, 26); z.huella(m.rect(-1.6, -1.6, 14.2, 27.6), 'juego');
    z.linea('losaClara', 0.13, -17.4, -106.6, -8.2, -106.1, 1.5); banca(z, -17, -109, 1.55); banca(z, -17.6, -115, 1.55); }
  { const z = Z(11, 'Canchas de basquetbol gemelas'); basquet(z, marco(...R.P(0.1, 0.1), R.a), 11.8, 25.4); basquet(z, marco(...R.P(-14.1, 0.1), R.a), 12.4, 25.4);
    z.huella(R.rect(-15.8, -1.6, 13.6, 27.4), 'juego'); z.losa('losaClara', 0.135, R.rect(13.2, -2, 15, 27)); z.losa('losaClara', 0.135, R.rect(-15.2, 26.8, 15, 28.4)); }
  { // 12
    const z = Z(12, 'Jardín con mesas y gimnasio al aire libre');
    for (const [x, y] of [[1, -89], [0.5, -82.1], [-0.1, -75], [6.3, -74.6]]) { mesa(z, x, y, 0.05); z.losa('losaClara', 0.12, caja4(x, y, 1.75)); z.huella(caja4(x, y, 1.9)); }
    // Aparatos de ejercicio (Gaceta 2026: dos gimnasios al aire libre; posición y número aproximados).
    for (const [x, y] of [[6.5, -83.4], [-41.4, -88]]) {
      z.losa('tierra', 0.11, caja4(x, y, 2.3)); const m = marco(x, y, 0.4);
      for (const u of [-1.6, 0, 1.6]) z.barra('metal', m.P3(u, 0, -1), m.P3(u, 2.3, -1), 0.09); z.barra('rojo', m.P3(-1.6, 2.3, -1), m.P3(1.6, 2.3, -1), 0.07);
      for (const v of [0.4, 1]) { for (const u of [-1.2, 1.2]) z.barra('metal', m.P3(u, 0, v), m.P3(u, 1.1, v), 0.08); z.barra('amarillo', m.P3(-1.2, 1.1, v), m.P3(1.2, 1.1, v), 0.07); }
      z.huella(caja4(x, y, 2.4), 'edificio');
    }
    for (const [x, y] of [[0, -96.4], [10.4, -78], [-4.6, -108.4]]) z.follaje('arbusto', x, y, 1, 0, 1.3);
  }
  { // 13. Voleibol.
    const z = Z(13, 'Cancha de voleibol'), m = marco(5.6, -67.6, 0.05), W = 10.2, L = 21;
    z.losa('acrilicoBorde', 0.16, m.rect(-1, -1, W + 1, L + 1)); z.losa('acrilico', 0.18, m.rect(0, 0, W, L));
    const l = (a, b, c, d) => m.linea(z, 'linea', 0.202, a, b, c, d, 0.08), o = 0.6, p = 1.5; l(o, p, o + 9, p); l(o + 9, p, o + 9, p + 18); l(o + 9, p + 18, o, p + 18); l(o, p + 18, o, p); for (const v of [6, 9, 12]) l(o, p + v, o + 9, p + v);
    for (const u of [0.1, 10.1]) z.barra('metal', m.P3(u, 0, p + 9), m.P3(u, 2.5, p + 9), 0.12); m.pano(z, 'malla', 0.1, p + 9, 10.1, p + 9, 1.45, 2.43); z.barra('blanco', m.P3(0.1, 2.43, p + 9), m.P3(10.1, 2.43, p + 9), 0.06);
    z.huella(m.rect(-1.4, -1.4, W + 1.4, L + 1.4), 'juego'); banca(z, ...m.P(-2.2, 6), Math.PI / 2 + 0.05); banca(z, ...m.P(-2.2, 14), Math.PI / 2 + 0.05);
    z.losa('losaClara', 0.13, m.rect(-3.4, -2.6, 12, -1.2));
  }
  { // 14. Alberca.
    const z = Z(14, 'Alberca'), a = poligono('way/174786414'), m = marcoEntre(a[0], a[1]), W = m.largo, L = 25.2;
    const rect = m.rect(0, 0, W, L);
    z.losa('losaClara', 0.18, m.rect(-5.4, -4, W + 3.4, L + 2.2), [rect]); z.losa('agua', 0.185, rect);
    for (const [u0, v0, u1, v1] of [[-0.4, -0.4, W + 0.4, 0], [-0.4, L, W + 0.4, L + 0.4], [-0.4, 0, 0, L], [W, 0, W + 0.4, L]]) m.caja(z, 'blanco', u0, v0, u1, v1, 0, 0.3);
    // Agua verde oscura y sin corcheras (Google Maps, sólo para mirar, diciembre de 2026).
    for (let k = 0; k < 6; k++) { const u = (k + 0.5) * W / 6; m.caja(z, 'blanco', u - 0.28, -1.15, u + 0.28, -0.45, 0.16, 0.55); m.caja(z, 'acrilico', u - 0.28, -1.15, u + 0.28, -0.45, 0.71, 0.05); }
    for (const [u, v] of [[-0.15, 3], [-0.15, 21], [W + 0.15, 3], [W + 0.15, 21]]) for (const d of [0, 0.55]) { z.barra('metal', m.P3(u, 0.2, v + d), m.P3(u, 1.05, v + d), 0.06); z.barra('metal', m.P3(u, 1.05, v + d), m.P3(u > 0 ? u - 0.6 : u + 0.6, 0.35, v + d), 0.06); }
    // Silla de salvavidas y bancas.
    for (const [a1, b] of [[-2.6, -2.2], [-2.6, -1.4], [-1.8, -2.2], [-1.8, -1.4]]) z.barra('blanco', m.P3(a1, 0.16, 12 + b + 1.8), m.P3(a1, 1.9, 12 + b + 1.8), 0.07); m.caja(z, 'blanco', -2.7, 11.5, -1.7, 12.5, 1.9, 0.08);
    for (const v of [5, 18]) banca(z, ...m.P(-4.2, v), m.a + Math.PI / 2);
    cercaMalla(z, [m.P(-5.4, L + 2.2), m.P(-5.4, -4), m.P(W + 3.4, -4), m.P(W + 3.4, L + 2.2)], 2.4, 4);
    z.huella(m.rect(-5.8, -4.4, W + 3.8, L + 2.6), 'juego');
    z.losa('losaClara', 0.12, m.rect(-8.6, -6, -6.4, 52));
  }
  { // 15. Vestidores.
    const z = Z(15, 'Vestidores'), m = marcoEntre([-38.32, -30.15], [-25.7, -29.83]), W = m.largo, D = 16.2, H = 4.7;
    m.caja(z, 'concreto', 0.03, 0.03, W - 0.03, D - 0.03, PISO, H - PISO); m.caja(z, 'lamina', 0.2, 0.2, W - 0.2, D - 0.2, H, 0.06); pretil(z, m, 0, 0, W, D, H, 0.5);
    for (const [v, d] of [[0, -1], [D, 1]]) ventanaCorrida(z, m, 0.8, W - 0.8, v, d, 2.9, 4.1, {hojas: false});
    { const u = -0.05; m.pano(z, 'vidrio', u, 1, u, D - 1, 2.9, 4.1); for (let v = 1; v <= D - 0.9; v += 1.4) m.pano(z, 'marco', u - 0.04, v - 0.04, u - 0.04, v + 0.04, 2.9, 4.1); m.pano(z, 'puerta', u, 6.4, u, 8.8, 0.1, 2.4); }
    m.pano(z, 'puerta', 2, D + 0.06, 3.6, D + 0.06, 0.1, 2.4); m.pano(z, 'puerta', 8, D + 0.06, 9.6, D + 0.06, 0.1, 2.4); m.caja(z, 'verdeAgua', 1.4, D, 10.4, D + 2, 2.7, 0.14);
    m.caja(z, 'equipo', 3, 3.4, 5.6, 5.2, H, 1.2); m.caja(z, 'equipo', 6.6, 6, 8.4, 9, H, 0.9); z.cilindro('equipo', ...m.P(4, 8), 0.7, H, 1.6, 0.7, 12); z.barra('metal', m.P3(5.6, H + 0.6, 4.3), m.P3(7.4, H + 0.6, 6), 0.3);
    // Anexos claros al norte y al oriente, visibles en la imagen y sin trazo en OSM.
    m.caja(z, 'concreto', 4.6, -3.8, W, -0.25, 0, 3.2); m.caja(z, 'lona', 4.4, -4, W + 0.2, -0.1, 3.2, 0.18); m.pano(z, 'puerta', 6, -3.86, 8.4, -3.86, 0.1, 2.4);
    m.caja(z, 'concreto', W + 0.1, -1.6, W + 5.2, D, 0, 3.3); m.caja(z, 'lona', W, -1.8, W + 5.4, 6.8, 3.3, 0.2); m.caja(z, 'lamina', W, 7, W + 5.4, D + 0.2, 3.3, 0.16); ventanaCorrida(z, m, W + 0.6, W + 4.8, D, 1, 1.9, 2.8, {hojas: false}); m.pano(z, 'puerta', W + 1.4, -1.66, W + 3.4, -1.66, 0.1, 2.4);
    z.huella(m.rect(4.2, -4.2, W + 5.6, D), 'edificio');
  }
  { // 16. Gimnasio: nave alta con 56 domos.
    const z = Z(16, 'Gimnasio'), m = marcoEntre([-14.63, -34.71], [14.53, -32.02]), W = m.largo, D = 28.6, H0 = 6.8, H = 9.8;
    m.caja(z, 'concreto', 0.02, 0.02, W - 0.02, D - 0.02, H0, H - H0); m.caja(z, 'lamina', 0.25, 0.25, W - 0.25, D - 0.25, H, 0.08); pretil(z, m, -0.1, -0.1, W + 0.1, D + 0.1, H, 0.55);
    m.caja(z, 'guinda', -0.2, -0.2, W + 0.2, 0.05, H + 0.55, 0.16); m.caja(z, 'guinda', -0.2, D - 0.05, W + 0.2, D + 0.2, H + 0.55, 0.16); m.caja(z, 'guinda', -0.2, 0.05, 0.05, D - 0.05, H + 0.55, 0.16); m.caja(z, 'guinda', W - 0.05, 0.05, W + 0.2, D - 0.05, H + 0.55, 0.16);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { const u = 2.6 + j * (W - 5.2) / 6, v = 2.4 + i * (D - 4.8) / 7, c = (i + j) % 2 === 0; if (c) { m.caja(z, 'blanco', u - 0.7, v - 0.7, u + 0.7, v + 0.7, H + 0.08, 0.22); z.domo('domo', ...m.P(u, v), 0.66, H + 0.3, 0.42, 8); } else { m.caja(z, 'concreto', u - 0.7, v - 0.7, u + 0.7, v + 0.7, H + 0.08, 0.2); z.losa('oscuro', H + 0.3, m.rect(u - 0.58, v - 0.58, u + 0.58, v + 0.58)); } }
    const E = marcoEntre([14.53, -32.02], [11.9, -3.58]), O = marcoEntre([-14.63, -34.71], [-17.26, -6.28]);
    for (const [q, largo, v, d] of [[m, W, 0, -1], [m, W, D, 1], [E, D, 0, -1], [O, D, 0, 1]]) {
      ventanaCorrida(z, q, 0.8, largo - 0.8, v, d, 7.2, 9.1, {hojas: false, modulo: 1.5});
      for (let u = 0.3; u <= largo; u += (largo - 0.6) / 6) q.caja(z, 'blanco', u - 0.22, d > 0 ? v : v - 0.5, u + 0.22, d > 0 ? v + 0.5 : v, 0, H);
      q.pano(z, 'junta', 0, v + d * 0.05, largo, v + d * 0.05, 3.35, 3.45); q.pano(z, 'junta', 0, v + d * 0.05, largo, v + d * 0.05, 6.75, 6.85);
    }
    // Acceso sur hacia la explanada.
    m.pano(z, 'puerta', 11, D + 0.08, 18.2, D + 0.08, 0.15, 3); for (let u = 11; u < 18.4; u += 1.2) m.pano(z, 'marco', u - 0.04, D + 0.12, u + 0.04, D + 0.12, 0.15, 3); m.caja(z, 'blanco', 10, D + 0.4, 19.2, D + 3, 3.2, 0.28); m.caja(z, 'guinda', 10, D + 3, 19.2, D + 3.14, 3.14, 0.4); for (const u of [10.7, 18.5]) m.caja(z, 'gris', u - 0.18, D + 2.4, u + 0.18, D + 2.76, 0, 3.2);
    for (const [u] of [[4.4], [8.4], [21.4], [25.6]]) { const [x, y] = m.P(u, D + 1.7); z.cilindro('bordillo', x, y, 1.15, 0, 0.4, 1.15, 14); z.follaje('arbusto', x, y, 1.15, 0.3, 1.6); z.huella(caja4(x, y, 1.3)); }
  }
  { // 17. Cobertizos junto a la barda nororiente.
    const z = Z(17, 'Cobertizos de servicios generales'), nave = (k, p, alto, puertas) => {
      z.prisma('concreto', 0, alto, p); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); z.prisma(k, alto, 0.2, p.map(q => [c[0] + (q[0] - c[0]) * 1.035, c[1] + (q[1] - c[1]) * 1.035]));
      const m = marcoEntre(p[0], p[3]); for (let u = 2; u < m.largo - 3; u += 5.2) { m.pano(z, puertas ? 'puerta' : 'vidrio', u, 0.06, u + 3, 0.06, puertas ? 0.1 : 1.1, puertas ? 2.6 : 2.4); m.pano(z, 'marco', u + 1.46, 0.1, u + 1.54, 0.1, 0.1, 2.6); }
      for (let t = 0.1; t < 1; t += 0.1) { const f = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a = f(p[0], p[3]), b = f(p[1], p[2]); z.linea('junta', alto + 0.21, ...a, ...b, 0.1); }
      z.huella(p, 'edificio');
    };
    nave('celeste', [[23.8, -43.2], [29, -46], [38.6, -28.8], [33.4, -25.8]], 3.6, true); nave('celeste', [[31.4, -24.2], [38.2, -27.6], [38.8, -18], [36.2, -16.6]], 3.2, false);
    z.losa('adoquin', 0.12, [[17, -30], [30.4, -26], [36, -14], [41.6, -14.8], [41, 6], [15.4, 5], [15.2, -18]]);
  }
  { // 18. Patio oriente del gimnasio.
    const z = Z(18, 'Patio de servicio oriente del gimnasio');
    const cobertizo = (k, m, w, d, h) => { m.caja(z, k, -0.2, -0.2, w + 0.2, d + 0.2, h, 0.16); for (const u of [0.15, w - 0.15]) for (const v of [0.15, d / 2, d - 0.15]) m.caja(z, 'gris', u - 0.09, v - 0.09, u + 0.09, v + 0.09, 0, h); z.huella(m.rect(-0.3, -0.3, w + 0.3, d + 0.3), 'edificio'); };
    cobertizo('verdeAgua', marco(14, -7.4, 0.09), 6.4, 11, 3); cobertizo('verdeAgua', marco(33.4, -1.6, 0.07), 6.8, 6, 2.8);
    const m = marco(32.4, -9.4, 0.07); m.caja(z, 'concreto', 0, 0, 8.4, 7.4, 0, 3.1); m.caja(z, 'lona', -0.2, -0.2, 8.6, 7.6, 3.1, 0.2); m.pano(z, 'puerta', 1.2, -0.05, 3.4, -0.05, 0.1, 2.5); m.pano(z, 'vidrio', 4.6, -0.05, 7.6, -0.05, 1.1, 2.4); m.pano(z, 'vidrio', -0.05, 1.4, -0.05, 5.6, 1.1, 2.4); m.caja(z, 'equipo', 5, 3, 6.6, 4.2, 3.3, 0.8); z.huella(m.rect(-0.3, -0.3, 8.7, 7.7), 'edificio');
    for (const [u, v, k] of [[1.2, 2, 'madera'], [3.6, 6.4, 'lamina'], [1.4, 8.6, 'equipo']]) marco(14, -7.4, 0.09).caja(z, k, u, v, u + 1.8, v + 1.2, 0.12, 1);
  }
  return zonas;
}
