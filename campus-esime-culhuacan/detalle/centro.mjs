// Zonas 23–27, 29 y 30: claro central, Biblioteca y jardín oriente. Observado en Esri World Imagery (24 feb 2025).
import {Zona, marco, marcoEntre, ventanaCorrida, pretil, jardinera, banca, mesa, farol, jacaranda} from './piezas.mjs';

const PISO = 3.4;

export default function zonasCentro() {
  const zonas = [], Z = (n, nombre) => { const z = new Zona(n, nombre); zonas.push(z); return z; };
  const caja4 = (x, y, r = 1.8) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
  /** Cumbrera sobre una cubierta ligera que ya estaba en el modelo: no cambia su huella. */
  const cumbrera = (z, p, modulos, y = 3.7, alto = 0.95) => {
    const m = marcoEntre(p[0], p[1]), W = m.largo, L = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), d = L / modulos;
    for (let i = 0; i < modulos; i++) {
      const a = i * d + 0.1, b = (i + 1) * d - 0.1, c = W / 2;
      z.cuadro('lona', m.P3(-0.1, y, a), m.P3(-0.1, y, b), m.P3(c, y + alto, b), m.P3(c, y + alto, a)); z.cuadro('lona', m.P3(c, y + alto, a), m.P3(c, y + alto, b), m.P3(W + 0.1, y, b), m.P3(W + 0.1, y, a));
      for (const v of [a, b]) z.cuadro('lona', m.P3(-0.1, y, v), m.P3(c, y + alto, v), m.P3(c, y + alto, v), m.P3(W + 0.1, y, v));
      for (const u of [0.15, W - 0.15]) z.barra('metal', m.P3(u, 0, b), m.P3(u, 3.42, b), 0.14);
      for (const [u, v] of [[W * 0.28, 0.32], [W * 0.72, 0.68]]) mesa(z, ...m.P(u, a + (b - a) * v), m.a);
    }
    z.losa('losaClara', 0.143, m.rect(-0.3, -0.3, W + 0.3, L + 0.3));
  };

  { // 23
    const z = Z(23, 'Cubierta blanca poniente y kiosco');
    cumbrera(z, [[-51.05, 2.82], [-43.06, 3.22], [-44.95, 41.18], [-52.94, 40.78]], 5);
    z.caja('celeste', -50.2, 47, 5.4, 5, 2.6, 0.16, 0.05); z.caja('concreto', -50.2, 47, 4.6, 4.2, 0, 2.6, 0.05); z.cuadro('oscuro', [-51.8, 1, 49.14], [-48.6, 1, 49.3], [-48.6, 2.2, 49.3], [-51.8, 2.2, 49.14]); z.huella([[-53, 44.4], [-47.4, 44.7], [-47.6, 49.8], [-53.2, 49.5]], 'edificio');
    // Kiosco hexagonal: cubierta oscura de gajos con nervios claros.
    const h = [[-45, 50.36], [-40.84, 48.88], [-36.44, 50.97], [-36.83, 56.42], [-41.1, 58.73], [-45.39, 55.82]], c = [-40.93, 53.53];
    for (let i = 0; i < 6; i++) { const a = h[i], b = h[(i + 1) % 6], o = p => [c[0] + (p[0] - c[0]) * 1.14, c[1] + (p[1] - c[1]) * 1.14], A = o(a), B = o(b); z.cuadro('vidrioAzul', [A[0], 3.45, A[1]], [B[0], 3.45, B[1]], [c[0], 5.5, c[1]], [c[0], 5.5, c[1]]); z.barra('blanco', [A[0], 3.5, A[1]], [c[0], 5.56, c[1]], 0.13); z.barra('blanco', [A[0], 3.46, A[1]], [B[0], 3.46, B[1]], 0.13);
      const m = marcoEntre(a, b), d = ((c[0] - a[0]) * -Math.sin(m.a) + (c[1] - a[1]) * Math.cos(m.a)) > 0 ? -1 : 1; ventanaCorrida(z, m, 0.35, m.largo - 0.35, 0, d, i === 4 ? 0.15 : 0.95, 3, {hojas: false, modulo: 1.2}); }
    for (const [x, y] of [[-52.1, 58.8], [-52.8, 67.4]]) jardinera(z, x, y, 2.4, {giro: 0.08, planta: 'podado'});
    z.losa('adoquin', 0.118, [[-55.6, 43], [-46.4, 43.4], [-46.8, 60], [-52, 77], [-57.4, 76.6]]);
  }
  { // 24
    const z = Z(24, 'Claro central');
    const p = [[-40.6, 5.6], [15.6, 11.6], [23.4, 12.6], [22.6, 30], [2, 31.4], [-18, 27.6], [-41.8, 26]];
    z.losa('pastoSeco', 0.115, p); for (let i = 0; i < p.length; i++) { const m = marcoEntre(p[i], p[(i + 1) % p.length]); m.caja(z, 'bordillo', 0, -0.1, m.largo, 0.1, 0, 0.24); }
    for (const [x, y, g] of [[-30, 5, 0.1], [-12, 7, 0.1], [4, 8.6, 0.1]]) banca(z, x, y + 0.2, g);
    z.losa('adoquin', 0.112, [[-42, -1.6 + 5], [16, 9.4], [24.4, 10.4], [24.2, 12.4], [15.6, 11.4], [-40.6, 5.4]]);
    for (const [x, y] of [[-24, 33.5], [-8, 35.6], [8, 35.8]]) z.follaje('arbusto', x, y, 1.1, 0, 1.3);
  }
  { // 25
    const z = Z(25, 'Cubiertas blancas orientales');
    cumbrera(z, [[27.61, 8.89], [35.11, 9.12], [34.39, 33.11], [26.89, 32.88]], 3); cumbrera(z, [[25.8, 33.9], [32.8, 34.11], [32.2, 54.1], [25.2, 53.89]], 2);
    // Cubierta plana que une la Biblioteca con el andador.
    const m = marco(22.2, 55.6, 0.07); m.caja(z, 'lona', 0, 0, 14, 4.6, 3.05, 0.2); m.caja(z, 'junta', 6.9, 0, 7.05, 4.6, 3.25, 0.03); for (const u of [0.4, 4.8, 9.2, 13.4]) for (const v of [0.4, 4.2]) m.caja(z, 'gris', u - 0.12, v - 0.12, u + 0.12, v + 0.12, 0, 3.05); z.huella(m.rect(0, 0, 14, 4.6));
  }
  { // 26 y 27
    const z = Z(26, 'Biblioteca, fachadas'), a = Z(27, 'Biblioteca, cubierta'), m = marcoEntre([-12.67, 39], [20.63, 42]), W = m.largo, H = PISO * 2;
    const E = marcoEntre([20.63, 42], [17.99, 73.66]), O = marcoEntre([-12.67, 39], [-15.41, 71.11]), S = marcoEntre([-15.41, 71.11], [17.99, 73.66]);
    for (const [q, d, hueco] of [[m, -1], [E, -1, [13, 19]], [O, 1], [S, 1]]) {
      for (let i = 0; i < 2; i++) { const y = i * PISO; if (hueco && !i) { ventanaCorrida(z, q, 0.9, hueco[0], 0, d, y + 0.7, y + 2.9); ventanaCorrida(z, q, hueco[1], q.largo - 0.9, 0, d, y + 0.7, y + 2.9); } else ventanaCorrida(z, q, 0.9, q.largo - 0.9, 0, d, y + 0.7, y + 2.9); }
      for (let u = 0.45; u <= q.largo; u += (q.largo - 0.9) / 7) q.caja(z, 'blanco', u - 0.24, d > 0 ? 0 : -0.75, u + 0.24, d > 0 ? 0.75 : 0, 0, H + 0.1);
      q.caja(z, 'blanco', -0.3, d > 0 ? -0.2 : -0.95, q.largo + 0.3, d > 0 ? 0.95 : 0.2, H + 0.1, 0.75); q.caja(z, 'guinda', -0.35, d > 0 ? -0.22 : -1, q.largo + 0.35, d > 0 ? 1 : 0.22, H + 0.85, 0.14); q.caja(z, 'junta', 0, d > 0 ? 0 : -0.3, q.largo, d > 0 ? 0.3 : 0, PISO - 0.15, 0.3);
    }
    E.pano(z, 'puerta', 13.4, -0.08, 18.6, -0.08, 0.15, 2.95); for (let u = 13.4; u < 18.7; u += 1.3) E.pano(z, 'marco', u - 0.04, -0.12, u + 0.04, -0.12, 0.15, 2.95);
    E.caja(z, 'losaClara', 12.6, -3.6, 19.4, -0.1, 0, 0.16);
    z.texto('BIBLIOTECA', {...(() => { const [x, y] = E.P(16, -1.02); return {x: Math.round(x * 100) / 100, z: Math.round(y * 100) / 100}; })(), y: H + 0.47, giroY: Math.PI - E.a, ancho: 6.4, color: '#5b2a2c'});
    for (const [q, d, n] of [[O, 1, 7], [S, 1, 7], [m, -1, 7]]) for (let k = 0; k < n; k++) { const [x, y] = q.P(2.4 + k * (q.largo - 4.8) / (n - 1), d * 2.1); z.follaje('seto', x, y, 1.05, 0, 0.95); }
    // Azotea: dos grandes lucernarios, ductos claros y juntas.
    const luc = (u0, v0, u1, v1) => { m.caja(a, 'concreto', u0 - 0.3, v0 - 0.3, u1 + 0.3, v1 + 0.3, H, 0.75); a.losa('vidrio', H + 0.78, m.rect(u0, v0, u1, v1)); const nu = Math.round((u1 - u0) / 1.7), nv = Math.round((v1 - v0) / 1.7); for (let i = 0; i <= nu; i++) m.linea(a, 'marco', H + 0.8, u0 + i * (u1 - u0) / nu, v0, u0 + i * (u1 - u0) / nu, v1, 0.1); for (let i = 0; i <= nv; i++) m.linea(a, 'marco', H + 0.805, u0, v0 + i * (v1 - v0) / nv, u1, v0 + i * (v1 - v0) / nv, 0.1); };
    luc(2.6, 8.4, 12.2, 23); luc(26, 6.6, 32, 17);
    m.caja(a, 'blanco', 13, 14.8, 25.4, 15.15, H, 0.5); m.caja(a, 'blanco', 13, 17.6, 25.4, 17.95, H, 0.5);
    for (const [u, v, w, f, h] of [[16.6, 5.6, 2.6, 3.8, 1.5], [20.6, 4.4, 3, 1.8, 1.2], [15.4, 21, 2, 4.6, 1.4], [19.6, 25.6, 3.4, 2, 1.3], [24, 10, 1.4, 1.4, 1]]) m.caja(a, 'equipo', u, v, u + w, v + f, H, h);
    a.barra('lamina', m.P3(17.8, H + 0.9, 9.4), m.P3(19.4, H + 0.9, 14.6), 0.75); a.barra('lamina', m.P3(16.4, H + 0.9, 25.6), m.P3(18, H + 0.9, 19), 0.75); a.barra('lamina', m.P3(21.8, H + 0.7, 6.2), m.P3(21.8, H + 0.7, 14.4), 0.6);
    m.caja(a, 'concreto', 26.6, 24.4, 31.2, 29.2, H, 2.6); m.caja(a, 'terracota', 26.4, 24.2, 31.4, 29.4, H + 2.6, 0.14); m.pano(a, 'puerta', 28, 24.34, 29, 24.34, H + 0.1, H + 2.1);
    for (let k = 0; k < 3; k++) a.cilindro('moto', ...m.P(4 + k * 1.7, 28), 0.6, H + 0.1, 1.3, 0.54, 12);
  }
  { // 29. Jardín hacia Cafetales.
    const z = Z(29, 'Jardín oriente, hacia Cafetales');
    const s = [[47.6, 8], [55, 22], [66, 38], [78, 52], [84, 63]]; for (let i = 1; i < s.length; i++) z.linea('losaClara', 0.118, ...s[i - 1], ...s[i], 1.7);
    z.linea('losaClara', 0.117, 42.4, 44, 69, 42, 1.6);
    for (const [x, y, g] of [[52.6, 21.4, 1.1], [63.6, 38.4, 0.95], [75.4, 52.6, 0.85]]) banca(z, x, y, g);
    for (const [x, y] of [[54, 33], [62, 50]]) { mesa(z, x, y, 0.3); z.losa('losaClara', 0.115, caja4(x, y, 1.8)); z.huella(caja4(x, y, 1.9)); }
    for (const [x, y] of [[50, 14], [61, 27], [70, 36], [50.6, 28], [57, 42], [72.4, 47], [84, 58], [49.4, 52.6]]) z.follaje('arbusto', x, y, 1.05, 0, 1.25);
    for (let k = 0; k < 12; k++) z.follaje('seto', 48.9 - k * 0.3, 2 + k * 4.3, 0.95, 0, 0.9);
    for (const [x, y] of [[57.4, 24.4], [69.6, 40.6]]) farol(z, x, y);
    jacaranda(z, 60.5, 21, 3.1);
  }
  { // 30. «Centro de» (nombre truncado en OSM).
    const z = Z(30, 'Edificio «Centro de»'), m = marcoEntre([53.89, 68.64], [83.9, 70.78]), W = m.largo, D = 11.7, H = PISO * 2;
    for (const [v, d] of [[0, -1], [D, 1]]) { for (let i = 0; i < 2; i++) { const y = i * PISO; if (d > 0 && !i) { ventanaCorrida(z, m, 0.8, 12.6, v, d, y + 0.95, y + 2.8); ventanaCorrida(z, m, 17.6, W - 0.8, v, d, y + 0.95, y + 2.8); } else ventanaCorrida(z, m, 0.8, W - 0.8, v, d, y + 0.95, y + 2.8); } m.pano(z, 'junta', 0, v + d * 0.05, W, v + d * 0.05, PISO - 0.05, PISO + 0.07); m.caja(z, 'blanco', -0.2, d > 0 ? v - 0.2 : v - 0.35, W + 0.2, d > 0 ? v + 0.35 : v + 0.2, H, 0.6); m.caja(z, 'guinda', -0.25, d > 0 ? v - 0.22 : v - 0.4, W + 0.25, d > 0 ? v + 0.4 : v + 0.22, H + 0.6, 0.14); for (let u = 0.3; u <= W; u += (W - 0.6) / 6) m.caja(z, 'blanco', u - 0.17, d > 0 ? v : v - 0.35, u + 0.17, d > 0 ? v + 0.35 : v, 0, H); }
    m.caja(z, 'blanco', -0.35, -0.3, 0, D + 0.3, 0, H + 0.75); m.caja(z, 'blanco', W, -0.3, W + 0.35, D + 0.3, 0, H + 0.75);
    m.pano(z, 'puerta', 13, D + 0.08, 17.2, D + 0.08, 0.1, 2.8); m.caja(z, 'blanco', 12.2, D + 0.36, 18, D + 2.6, 3, 0.22); m.caja(z, 'guinda', 12.2, D + 2.6, 18, D + 2.72, 2.95, 0.34); for (const u of [12.8, 17.4]) m.caja(z, 'gris', u - 0.13, D + 2.1, u + 0.13, D + 2.36, 0, 3);
    for (const [u, v] of [[5, 3], [12, 6], [22, 4]]) m.caja(z, 'equipo', u, v, u + 1.8, v + 1.2, H, 0.9); m.caja(z, 'concreto', 24.6, 6.4, 28.6, 10.6, H, 2.5); m.caja(z, 'terracota', 24.4, 6.2, 28.8, 10.8, H + 2.5, 0.14); for (const k of [0, 1.6]) z.cilindro('moto', ...m.P(8 + k, 9.4), 0.58, H + 0.1, 1.3, 0.52, 12);
    // Volumen de servicio al norte, sin trazo en OSM.
    const n = marco(53.4, 61.6, 0.07); n.caja(z, 'concreto', 0, 0, 13.6, 5, 0, 2.9); n.caja(z, 'lamina', -0.2, -0.2, 13.8, 5.2, 2.9, 0.16); n.caja(z, 'lona', 4, 0.6, 9.6, 2.6, 3.06, 0.7); for (const u of [1, 6, 11]) n.pano(z, 'puerta', u, -0.06, u + 1.4, -0.06, 0.1, 2.2); z.huella(n.rect(-0.3, -0.3, 13.9, 5.3), 'edificio');
    for (let u = 2; u < W; u += 3.4) { if (u > 11 && u < 19) continue; const [x, y] = m.P(u, D + 1.6); z.follaje('seto', x, y, 0.95, 0, 0.9); }
  }
  return zonas;
}
