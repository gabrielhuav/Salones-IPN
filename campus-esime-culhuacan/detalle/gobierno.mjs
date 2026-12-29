// Zonas 44–50: oriente y sur del plantel. Observado en Esri World Imagery (24 feb 2025) y en fotografías de Commons (2013 y 2016).
import {Zona, marco, marcoEntre, ventanaCorrida, pretil, andadorTechado, lonaModulos, jardinera, banca, mesa, farol, mastil, escalera, cipres, jacaranda} from './piezas.mjs';

const PISO = 3.4;

export default function zonasGobierno() {
  const zonas = [], Z = (n, nombre) => { const z = new Zona(n, nombre); zonas.push(z); return z; };

  // 47. Gobierno: cristal azul oscuro, patio central, volumen alto al oriente y mástiles.
  {
    const z = Z(47, 'Edificio de Gobierno'), m = marcoEntre([83.8, 178.21], [132.72, 182.45]), L = m.largo, D = 32.1, H = PISO * 4;
    const O = marcoEntre([83.8, 178.21], [81.02, 210.2]), E = marcoEntre([132.72, 182.45], [129.95, 214.46]); // poniente (+v al oeste) y oriente
    const cara = (q, largo, v, dir, desde = 0, u0 = 1.2, u1 = largo - 1.2) => {
      for (let i = desde; i < 4; i++) ventanaCorrida(z, q, u0, u1, v, dir, i * PISO + 0.85, i * PISO + 2.95, {vidrio: 'vidrioAzul', modulo: 1.6, hojas: false});
      for (let i = 1; i < 4; i++) q.caja(z, 'blanco', 0, dir > 0 ? v : v - 0.35, largo, dir > 0 ? v + 0.35 : v, i * PISO - 0.32, 0.62);
      for (let u = 1; u < largo; u += 4.8) q.caja(z, 'blanco', u - 0.2, dir > 0 ? v : v - 0.5, u + 0.2, dir > 0 ? v + 0.5 : v, 0, H);
      q.caja(z, 'blanco', -0.2, dir > 0 ? v - 0.25 : v - 0.5, largo + 0.2, dir > 0 ? v + 0.5 : v + 0.25, H - 0.35, 1.05);
      q.caja(z, 'guinda', -0.25, dir > 0 ? v - 0.28 : v - 0.55, largo + 0.25, dir > 0 ? v + 0.55 : v + 0.28, H + 0.7, 0.16);
    };
    cara(m, L, 0, -1); cara(m, L, D, 1, 0, 14.6);
    // Testero sur: primer tramo ciego y blanco junto a la plaza (foto); el escudo sólo se indica con un disco dorado.
    m.caja(z, 'blanco', -0.2, D, 14, D + 0.56, 0, H + 0.7); z.barra('bordillo', m.P3(3.2, H - 2.6, D + 0.5), m.P3(3.2, H - 2.6, D + 0.66), 1.7);
    // Frente a la plaza: bandas corridas de cristal oscuro con aletas blancas delgadas y columnas verdes en la planta baja (foto).
    for (let i = 1; i < 4; i++) { O.pano(z, 'vidrioOscuro', 0.4, 0.06, D - 0.4, 0.06, i * PISO + 0.62, i * PISO + 3.05); for (let u = 0.4; u <= D - 0.3; u += 1.24) O.caja(z, 'blanco', u - 0.05, 0, u + 0.05, 0.36, i * PISO + 0.3, 2.8); }
    for (let i = 1; i <= 4; i++) O.caja(z, 'blanco', -0.2, -0.25, D + 0.2, 0.42, i * PISO - 0.38, i === 4 ? 1.08 : 0.98);
    O.caja(z, 'guinda', -0.25, -0.28, D + 0.25, 0.48, H + 0.7, 0.16); O.pano(z, 'oscuro', 0.4, 0.04, D - 0.4, 0.04, 0.1, 3);
    for (let u = 0.5; u < D; u += 5.2) O.caja(z, 'verdeFarol', u - 0.22, 0.02, u + 0.22, 0.5, 0, 3.05);
    // Planta baja poniente con acceso principal hacia la plaza (posición aproximada).
    ventanaCorrida(z, O, 1.2, 11, 0, 1, 0.85, 2.95, {vidrio: 'vidrioAzul', modulo: 1.6, hojas: false}); ventanaCorrida(z, O, 21, D - 1.2, 0, 1, 0.85, 2.95, {vidrio: 'vidrioAzul', modulo: 1.6, hojas: false});
    O.pano(z, 'puerta', 12.4, 0.09, 19.6, 0.09, 0.3, 2.95); for (let u = 12.4; u <= 19.7; u += 1.2) O.pano(z, 'marco', u - 0.04, 0.13, u + 0.04, 0.13, 0.3, 2.95);
    O.caja(z, 'blanco', 11.2, 0.4, 20.8, 4.4, 3.1, 0.35); O.caja(z, 'guinda', 11.2, 4.4, 20.8, 4.52, 3.05, 0.45); for (const u of [12, 20]) O.caja(z, 'gris', u - 0.2, 3.7, u + 0.2, 4.1, 0, 3.1);
    for (let k = 0; k < 2; k++) O.caja(z, 'concreto', 11.8, 0.1, 20.2, 3.4 - k * 0.45, 0.14 * k, 0.14);
    // Testero oriente blanco.
    E.caja(z, 'blanco', -0.35, -0.4, D + 0.35, 0, 0, H + 0.9); for (let y = 1.25; y < H + 0.8; y += 1.25) E.pano(z, 'junta', -0.35, -0.42, D + 0.35, -0.42, y, y + 0.04);
    for (let i = 0; i < 4; i++) E.pano(z, 'vidrioAzul', 12, -0.43, 18, -0.43, i * PISO + 0.9, i * PISO + 2.8);
    // Azotea: patio, volumen alto, juntas, domos y mástiles.
    const P = m.rect(13.8, 8.8, 19.6, 20.2);
    z.losa('oscuro', H + 0.03, P); m.caja(z, 'vidrio', 14.1, 9.1, 16.2, 19.9, H + 0.04, 0.05);
    for (const [a, b, c, d] of [[13.5, 8.5, 19.9, 8.8], [13.5, 20.2, 19.9, 20.5], [13.5, 8.8, 13.8, 20.2], [19.6, 8.8, 19.9, 20.2]]) m.caja(z, 'blanco', a, b, c, d, H, 0.55);
    m.caja(z, 'concreto', 29.4, 5.4, 45, 23.4, H, 2.9); m.caja(z, 'terracota', 29.7, 5.7, 44.7, 23.1, H + 2.9, 0.07); pretil(z, m, 29.4, 5.4, 45, 23.4, H + 2.9, 0.45);
    ventanaCorrida(z, m, 30.4, 44, 5.4, -1, H + 1.1, H + 2.3, {vidrio: 'vidrioAzul', hojas: false}); ventanaCorrida(z, m, 30.4, 44, 23.4, 1, H + 1.1, H + 2.3, {vidrio: 'vidrioAzul', hojas: false});
    m.caja(z, 'junta', 14.8, 0.3, 15.1, 8.5, H, 0.08); m.caja(z, 'junta', 14.8, 20.5, 15.1, D - 0.3, H, 0.08);
    for (const [u, v] of [[4, 11], [3.4, 25.5], [16, 26], [18.2, 4], [23, 27.6], [33, 27.4], [40, 28]]) z.domo('domo', ...m.P(u, v), 0.75, H, 0.55, 8);
    for (const [u, v] of [[8, 5], [24, 14], [47, 27]]) m.caja(z, 'equipo', u, v, u + 2, v + 1.4, H, 0.95);
    mastil(z, ...m.P(12.4, 14), H, 25.2, 0.7); mastil(z, ...m.P(10.6, 5.5), H, 10.8, 0.4);
    for (const [du, dv] of [[-9, -10], [-9, 12], [11, -11]]) z.barra('metal', m.P3(12.4, H + 17, 14), m.P3(12.4 + du, H + 0.05, 14 + dv), 0.05);
    z.barra('blanco', m.P3(12.4, H + 25, 14), m.P3(12.4, H + 27.6, 14), 0.12);
    for (let u = 2; u < L - 2; u += 3.2) { const [x, y] = m.P(u, -1.7); z.follaje('seto', x, y, 0.95, 0, 0.9); }
    z.huella(m.rect(-5, 10.5, -0.2, 21.4), 'edificio');
  }

  // 48. Plaza cívica y jardín escultórico.
  {
    const z = Z(48, 'Plaza cívica y jardín escultórico');
    z.losa('adoquinGris', 0.156, [[46, 171.4], [82.4, 174.9], [79.6, 211], [76.4, 217], [44.6, 215.6], [45.4, 190]]);
    z.losa('adoquinGris', 0.156, [[44.6, 215.6], [47.4, 215.8], [46.8, 230.2], [43.2, 229.8]]);
    // Franjas claras del pavimento.
    z.linea('losaClara', 0.18, 36.5, 205.4, 51.2, 207.2, 1.7); z.linea('losaClara', 0.183, 50.9, 207.3, 77.4, 195.4, 1.6); z.linea('losaClara', 0.18, 55.4, 191.6, 78.4, 193.2, 0.8); z.linea('losaClara', 0.18, 55.6, 191.4, 55.2, 195, 0.8);
    for (let k = 0; k < 9; k++) z.linea('junta', 0.172, 46 - k * 0.1, 174 + k * 4.6, 79 - k * 0.1, 176.8 + k * 4.6, 0.07);
    for (let k = 0; k < 7; k++) z.linea('junta', 0.172, 50 + k * 4.7, 172.2 + k * 0.4, 48.2 + k * 4.7, 214.6 + k * 0.3, 0.07);
    // Estrado con asta y fila de mástiles (fotografía de 2013; medidas aproximadas).
    const e = marco(56.6, 215, 0.075);
    e.caja(z, 'losaClara', -4.2, -3.3, 4.2, 3.3, 0, 0.5); e.caja(z, 'losaClara', -4.9, -4, 4.9, 4, 0, 0.25);
    z.cilindro('blanco', 56.6, 215, 0.75, 0.5, 0.45, 0.6, 14); z.cilindro('asta', 56.6, 215, 0.13, 0.95, 15, 0.07, 10); z.domo('asta', 56.6, 215, 0.17, 15.95, 0.22, 8);
    // Bandera de tres franjas, sin escudo.
    const B = [0, 1.25, 2.5, 3.75], onda = [0, 0.22, -0.12, 0.16]; ['verdeFarol', 'blanco', 'rojo'].forEach((k, i) => z.cuadro(k === 'blanco' ? 'lona' : k === 'verdeFarol' ? 'banderaVerde' : 'rojo', [56.7 + B[i], 13.5, 215 + onda[i]], [56.7 + B[i + 1], 13.5, 215 + onda[i + 1]], [56.7 + B[i + 1], 15.65, 215 + onda[i + 1]], [56.7 + B[i], 15.65, 215 + onda[i]]));
    for (let k = 0; k < 10; k++) { const [x, y] = e.P(-5.4 + k * 2.4, 6.2); z.cilindro('asta', x, y, 0.06, 0, 8.2, 0.04, 6); }
    z.huella(e.rect(-5, -4.2, 5, 4.2), 'edificio'); z.huella(e.rect(-6.4, 5.4, 17.2, 7));
    // Jardín al sur del estrado, con sendero curvo.
    z.losa('pasto', 0.178, [[48.4, 220], [74.6, 222], [76, 228.6], [48, 227]]);
    for (const [a, b] of [[[48.4, 220], [74.6, 222]], [[48.4, 220], [48, 227]]]) { const m = marcoEntre(a, b); m.caja(z, 'bordillo', 0, -0.12, m.largo, 0.12, 0, 0.3); }
    const C = [[52, 226.4], [56, 223.4], [62, 222.9], [67.5, 224.4], [71, 227.6]]; for (let i = 1; i < C.length; i++) z.linea('losaClara', 0.2, ...C[i - 1], ...C[i], 0.9);
    for (const [x, y] of [[54, 221.8], [59.4, 225.6], [64.4, 226.2], [70.4, 224.2], [73, 226]]) z.follaje('arbusto', x, y, 1, 0.1, 1.2);
    // Lindero poniente de la plaza: guarnición, seto y bancas.
    const w = marcoEntre([45.4, 172], [43.6, 202.6]); w.caja(z, 'bordillo', 0, -0.2, w.largo, 0.2, 0, 0.4); w.caja(z, 'seto', 0.4, 0.4, w.largo - 0.4, 1.7, 0, 1);
    const w2 = marcoEntre([43.2, 211.8], [42.4, 228]); w2.caja(z, 'bordillo', 0, -0.2, w2.largo, 0.2, 0, 0.4); w2.caja(z, 'seto', 0.4, 0.4, w2.largo - 0.4, 1.5, 0, 1); z.huella(w.rect(0, -0.6, w.largo, 2)).huella(w2.rect(0, -0.6, w2.largo, 2));
    for (const [x, y, g] of [[47.4, 178, 1.6], [47, 186, 1.6], [46.6, 196, 1.6]]) banca(z, x, y, g);
    // Jardín escultórico junto a Gobierno (fotografía de 2016): seto, pieza ovoide de piedra y figuras de bronce, esquemáticas.
    z.losa('pasto', 0.178, [[66.6, 176.8], [79.4, 178], [78.8, 186.8], [66, 185.8]]);
    for (const [a, b] of [[[66.6, 176.8], [66, 185.8]], [[66, 185.8], [78.8, 186.8]]]) { const m = marcoEntre(a, b); m.caja(z, 'seto', 0, -0.55, m.largo, 0.55, 0, 0.95); }
    const s = marco(74.4, 181.8, 0.08); for (const [a, b, c, d] of [[-3.6, -2.7, 3.6, -2.4], [-3.6, 2.4, 3.6, 2.7], [-3.6, -2.4, -3.3, 2.4], [3.3, -2.4, 3.6, 2.4]]) s.caja(z, 'bordillo', a, b, c, d, 0, 0.35);
    z.cilindro('blanco', 75.6, 181.9, 1.15, 0.1, 0.6, 1, 16); z.cilindro('piedra', 75.6, 181.9, 0.6, 0.7, 0.9, 1.05, 14); z.domo('piedra', 75.6, 181.9, 1.05, 1.6, 1.75, 14);
    for (const [x, y, h] of [[72.6, 181.2, 1.75], [73.2, 182.4, 1.55], [72.2, 182.9, 1.7]]) { z.cilindro('bronce', x, y, 0.3, 0.1, h * 0.55, 0.2, 7); z.cilindro('bronce', x, y, 0.26, 0.1 + h * 0.55, h * 0.3, 0.16, 7); z.domo('bronce', x, y, 0.15, 0.1 + h * 0.85, 0.24, 7); }
    z.huella([[65.4, 176], [79.6, 177.4], [79, 187.6], [65, 186.6]], 'edificio');
    for (const [x, y] of [[49.5, 174.8], [48.4, 189], [47.6, 203], [77.8, 190]]) farol(z, x, y);
  }

  // 49. Patio de jardineras al sur de Gobierno y esquina suroriente.
  {
    const z = Z(49, 'Patio de jardineras y esquina suroriente');
    z.losa('adoquinGris', 0.156, [[81.4, 212.4], [111.6, 215], [109.6, 238], [79, 235.2]]);
    for (const [x, y] of [[85.2, 213.8], [85, 220.6], [84.4, 227.6], [92.6, 214.6], [92.2, 221.2], [91.6, 228]]) jardinera(z, x, y, 3.6, {giro: 0.08, planta: 'higuera'});
    for (const [x, y, g] of [[88.8, 217, 0.08], [88.4, 224.2, 0.08], [88, 231, 0.08]]) banca(z, x, y, g);
    // Rosetas claras del piso.
    for (const [x, y] of [[88.6, 220.6]]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.785; z.linea('losaClara', 0.18, x + 0.3 * Math.cos(a), y + 0.3 * Math.sin(a), x + 1.1 * Math.cos(a), y + 1.1 * Math.sin(a), 0.4); }
    // Cubiertas ligeras cubierta-sur-1 y cubierta-sur-2 (detalles-zonas.json): ninguna copa ni mueble encima o debajo.
    z.huella([[74.0, 204.8], [80.58, 205.37], [79.12, 222.11], [72.55, 221.54]], 'edificio').huella([[94.9, 212.25], [101.77, 212.85], [99.89, 234.56], [93.02, 233.97]], 'edificio');
    // Sendero y bancas del jardín suroriente.
    const s = [[116, 222], [126, 227], [138, 230], [152, 233]]; for (let i = 1; i < s.length; i++) z.linea('losaClara', 0.12, ...s[i - 1], ...s[i], 1.8);
    for (const [x, y, g] of [[124, 224.2, 0.4], [142, 229, 0.2]]) banca(z, x, y, g);
    for (const [x, y] of [[146, 206], [158, 222], [137, 219]]) { mesa(z, x, y, 0.4); z.huella([[x - 1.8, y - 1.8], [x + 1.8, y - 1.8], [x + 1.8, y + 1.8], [x - 1.8, y + 1.8]]); }
    z.losa('pastoSeco', 0.05, [[134, 196], [146, 202], [150, 214], [140, 216], [130, 206]]);
    for (const [x, y] of [[121, 219], [128, 233], [148, 239.5], [166, 226], [160, 209]]) z.follaje('arbusto', x, y, 1.4, 0, 1.6);
  }

  // 46. Andador techado de Cafetales, con quiebre en la puerta oriente.
  {
    const z = Z(46, 'Andador a Cafetales y acceso oriente');
    andadorTechado(z, [[33.8, 164.6], [82, 168.8], [141.4, 173.9]], {ancho: 4.6, piso: 'adoquin', bancas: true});
    andadorTechado(z, [[143, 173.2], [152.2, 184.4]], {ancho: 4.4, piso: 'adoquin', huella: true});
    z.prisma('lamina', 3.2, 0.2, [[139, 171.4], [144.8, 171.6], [146.4, 174], [141, 177.6], [139, 176]]); z.losa('adoquin', 0.156, [[139, 171.4], [147.6, 172.8], [152, 178], [146, 180], [139, 176]]);
    // Caseta de vigilancia (código 36 del mapa general, posición aproximada).
    const c = marco(137.8, 160.2, 0.07); c.caja(z, 'blanco', -1.3, -1.3, 1.3, 1.3, 0, 2.5); c.caja(z, 'guinda', -1.7, -1.7, 1.7, 1.7, 2.5, 0.2); for (const s of [-1.33, 1.33]) { c.pano(z, 'vidrio', -1, s, 1, s, 1, 2.1); c.pano(z, 'vidrio', s, -1, s, 1, 1, 2.1); } z.huella(c.rect(-1.9, -1.9, 1.9, 1.9), 'edificio');
    // Torniquetes ilustrativos junto a la puerta.
    const t = marco(149.6, 177.4, 0.6); for (const v of [-1.6, 0, 1.6]) { t.caja(z, 'gris', -0.6, v - 0.12, 0.6, v + 0.12, 0.14, 0.95); z.barra('metal', t.P3(0, 0.9, v + 0.12), t.P3(0, 0.9, v + 0.75), 0.05); }
  }

  // 44. Cafetería: cubierta plegada roja de tres pliegues.
  {
    const z = Z(44, 'Cafetería y terraza');
    const N = [[59.47, 112.47], [61.85, 106.24], [64.96, 112.1], [67.89, 106.6], [70.09, 112.83], [73.02, 106.6], [75.57, 112.83]];
    const S = [[57.09, 132.05], [58.73, 138.45], [61.66, 134.43], [64.05, 139.55], [66.42, 135.15], [69.77, 141], [73.74, 135.34]];
    const T = 6, punto = (i, t) => { const cresta = i % 2 === 1, par = Math.round(t * T) % 2 === 0; return [N[i][0] + (S[i][0] - N[i][0]) * t, cresta ? (par ? 7 : 6.1) : (par ? 3.95 : 4.45), N[i][1] + (S[i][1] - N[i][1]) * t]; };
    for (let i = 0; i < 6; i++) for (let k = 0; k < T; k++) {
      const a = punto(i, k / T), b = punto(i + 1, k / T), c = punto(i + 1, (k + 1) / T), d = punto(i, (k + 1) / T), alt = (k + i) % 2 === 0;
      if (alt) { z.cuadro(i % 2 ? 'rojoOscuro' : 'rojo', a, b, c, c); z.cuadro(i % 2 ? 'rojo' : 'rojoOscuro', a, c, d, d); } else { z.cuadro(i % 2 ? 'rojoOscuro' : 'rojo', a, b, d, d); z.cuadro(i % 2 ? 'rojo' : 'rojoOscuro', b, c, d, d); }
    }
    // Cristal bajo los pliegues, apoyos en las seis puntas y antepecho.
    for (const L of [N, S]) for (let i = 0; i < 6; i++) { const a = L[i], b = L[i + 1], ya = i % 2 ? 6.6 : 3.95, yb = i % 2 ? 3.95 : 6.6; z.cuadro('vidrio', [a[0], 3.38, a[1]], [b[0], 3.38, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]]); }
    const orilla = [...N, [73.74, 135.34], ...[...S].reverse().slice(1)], c0 = [66.4, 123.4];
    for (let i = 0; i < orilla.length; i++) { const a = orilla[i], b = orilla[(i + 1) % orilla.length], m = marcoEntre(a, b); if (m.largo < 2) continue; const dir = ((c0[0] - a[0]) * -Math.sin(m.a) + (c0[1] - a[1]) * Math.cos(m.a)) > 0 ? -1 : 1; ventanaCorrida(z, m, 0.3, m.largo - 0.3, 0, dir, 0.75, 3.2, {hojas: false, modulo: 1.5}); }
    for (const [L, s] of [[N, -1], [S, 1]]) for (const i of [1, 3, 5]) { const p = [L[i][0], L[i][1] + s * 0.5]; z.barra('blanco', [p[0], 0, p[1]], [L[i][0], 6.9, L[i][1]], 0.24); z.cilindro('blanco', p[0], p[1], 0.45, 0, 0.35, 0.4, 10); }
    // Franja de servicio oriente.
    const s = marcoEntre([77.1, 114], [75.4, 134.4]); s.caja(z, 'concreto', 0, -1.3, s.largo, 0.9, 0, 2.6); s.caja(z, 'lona', -0.2, -1.5, s.largo + 0.2, 0.9, 2.6, 0.14); for (const u of [2, 8, 13]) { s.caja(z, 'equipo', u, -0.9, u + 1.6, 0.3, 2.74, 0.9); s.pano(z, 'puerta', u + 2.4, -1.34, u + 3.4, -1.34, 0.1, 2.1); } for (const u of [5.6, 17]) z.cilindro('moto', ...s.P(u, -0.2), 0.55, 2.74, 1.25, 0.5, 10);
    z.huella([[74, 113], [78.8, 113.6], [77, 135.4], [74, 135]], 'edificio');
    // Terraza de adoquín gris, jardineras y mesas (el número de mesas es ilustrativo).
    z.losa('adoquinGris', 0.156, [[50.4, 96.4], [78.8, 97.6], [79, 112], [77.4, 141], [50, 139.4]]);
    for (const [x, y] of [[59.4, 100.4], [66.2, 100.8], [73, 101.2]]) jardinera(z, x, y, 3.5, {giro: 0.05, planta: 'podado', alto: 0.5});
    for (const [x, y] of [[53.4, 108], [53.2, 115], [53, 122], [52.8, 129], [52.6, 136]]) { mesa(z, x, y, 0.05); z.barra('metal', [x, 0.8, y], [x, 2.7, y], 0.07); z.cilindro('lona', x, y, 1.7, 2.45, 0.5, 0.08, 8); z.huella([[x - 1.8, y - 1.8], [x + 1.8, y - 1.8], [x + 1.8, y + 1.8], [x - 1.8, y + 1.8]]); }
    z.caja('seto', 49.2, 118, 1.2, 40, 0, 0.95, 0.012); z.huella([[48.4, 98], [50.2, 98], [49.8, 138], [48, 138]]);
  }

  // 45. Estacionamiento oriente: camellones, flechas y sendero.
  {
    const z = Z(45, 'Estacionamiento oriente');
    const cam = (x0, y0, x1, y1, w) => { const m = marcoEntre([x0, y0], [x1, y1]); for (const s of [-1, 1]) m.caja(z, 'bordillo', 0, s * w / 2 - 0.08, m.largo, s * w / 2 + 0.08, 0, 0.2); z.losa('pasto', 0.16, m.rect(0.1, -w / 2, m.largo - 0.1, w / 2)); for (let u = 2; u < m.largo - 1; u += 3.6) { const [x, y] = m.P(u, 0); z.follaje('seto', x, y, 0.7, 0.05, 0.8); } };
    cam(80.6, 103, 79.4, 140, 1.4);
    for (const [x, y, a] of [[98, 107.4, 0.06], [100, 116.5, 0.08], [104, 130.7, 0.06], [104, 143.6, 0.08], [122, 125, 1.1]]) { const m = marco(x, y, a); m.linea(z, 'linea', 0.135, -1.6, 0, 0.7, 0, 0.22); m.linea(z, 'linea', 0.136, 1.6, 0, 0.6, 0.75, 0.22); m.linea(z, 'linea', 0.136, 1.6, 0, 0.6, -0.75, 0.22); }
    z.linea('losaClara', 0.12, 79.6, 96.4, 108, 97.4, 1.8);
    for (const [x, y] of [[84, 95], [94, 95.4]]) banca(z, x, y, 0.04);
  }

  // 50. Acceso Santa Ana: pórtico de techo rojo y franja sur.
  {
    const z = Z(50, 'Acceso Santa Ana y franja sur'), m = marco(20.2, 228.7, 0.09);
    m.caja(z, 'lamina', -5.8, -2.2, 5.8, 2.2, 3.5, 0.3); m.caja(z, 'rojo', -5.5, -1.9, 5.5, 1.9, 3.8, 0.14); for (const v of [-2.3, 2.14]) m.caja(z, 'guinda', -5.9, v, 5.9, v + 0.16, 3.4, 0.6); for (const u of [-5.95, 5.79]) m.caja(z, 'guinda', u, -2.3, u + 0.16, 2.3, 3.4, 0.6);
    for (const u of [-5, -1.7, 1.7, 5]) for (const v of [-1.5, 1.5]) m.caja(z, 'gris', u - 0.2, v - 0.2, u + 0.2, v + 0.2, 0, 3.5);
    for (const u of [-3.35, 0, 3.35]) { m.caja(z, 'gris', u - 0.12, -0.8, u + 0.12, 0.8, 0.14, 0.95); z.barra('metal', m.P3(u + 0.12, 0.9, 0), m.P3(u + 0.8, 0.9, 0), 0.05); }
    m.caja(z, 'blanco', 6.4, -1.4, 9, 1.2, 0, 2.6); m.caja(z, 'guinda', 6.1, -1.7, 9.3, 1.5, 2.6, 0.18); m.pano(z, 'vidrio', 6.38, -1, 6.38, 0.8, 1, 2.1); m.pano(z, 'vidrio', 6.8, 1.24, 8.6, 1.24, 1, 2.1);
    z.losa('adoquin', 0.156, m.rect(-7, -4.4, 6.2, 3.2)); z.huella(m.rect(-7, -3, 9.4, 3), 'edificio');
    // Puerta blanca de la plaza.
    const p = marco(45.2, 231.4, 0.075); for (const u of [-2, 2]) p.caja(z, 'blanco', u - 0.25, -0.25, u + 0.25, 0.25, 0, 3); p.caja(z, 'blanco', -2.3, -0.3, 2.3, 0.3, 3, 0.35); for (let u = -1.6; u < 1.7; u += 0.32) z.barra('metal', p.P3(u, 0.1, 0), p.P3(u, 2.8, 0), 0.05); z.huella(p.rect(-2.6, -1.4, 2.6, 1));
    // Franja arbolada: sendero, setos y arbustos.
    const s = marcoEntre([-74, 219.6], [10, 228.4]); z.losa('losaClara', 0.118, s.rect(0, -0.8, s.largo, 0.8));
    for (let u = 3; u < s.largo; u += 4.4) { const [x, y] = s.P(u, 1.7); z.follaje('seto', x, y, 0.9, 0, 0.9); }
    for (const u of [12, 34, 58]) { const [x, y] = s.P(u, -1.7); banca(z, x, y, s.a); }
  }
  return zonas;
}
