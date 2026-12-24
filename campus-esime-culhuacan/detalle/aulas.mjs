// Zonas 34–43: las tres barras de aulas, sus jardines y los andadores techados.
// Observado: planta y remates en Esri World Imagery (24 feb 2025); fachadas en la foto oficial de Instalaciones y en Commons (2013 y 2016).
import {Zona, marco, marcoEntre, ventanaCorrida, pretil, andadorTechado, banca, mesa, cipres, farol, mastil} from './piezas.mjs';

const PISO = 3.4, NIVELES = 4, H = PISO * NIVELES;

/** Barra de aulas de cuatro niveles. nw y ne: esquinas del lado norte; D: fondo. */
function barraDeAulas(z, nw, ne, D, {numero, letrero = false, mastilU = null}) {
  const m = marcoEntre(nw, ne), L = m.largo;
  for (const [v, dir] of [[0, -1], [D, 1]]) {
    for (let i = 0; i < NIVELES; i++) {
      const y = i * PISO;
      if (dir > 0 && i === 0) {
        // Planta baja sur: aulas y dos pasos abiertos junto a la escalera (posición aproximada).
        ventanaCorrida(z, m, 9, 30, v, dir, y + 1.05, y + 2.8); ventanaCorrida(z, m, 53, L - 9.6, v, dir, y + 1.05, y + 2.8);
        for (const [a, b] of [[31, 37], [44.5, 52]]) { m.pano(z, 'oscuro', a, v + 0.06, b, v + 0.06, 0.15, 2.9); for (const u of [a, (a + b) / 2, b]) m.caja(z, 'gris', u - 0.2, v + 0.05, u + 0.2, v + 0.45, 0, 3.05); }
      } else ventanaCorrida(z, m, dir > 0 ? 8.6 : 1, dir > 0 ? L - 9.4 : L - 1, v, dir, y + 1.05, y + 2.85);
      // Junta entre losas y cambio de panel cada 6.7 m, como en la fotografía de 2016.
      if (i) m.pano(z, 'junta', 0, v + dir * 0.05, L, v + dir * 0.05, y - 0.03, y + 0.05);
    }
    for (let u = 6.7; u < L - 2; u += 6.7) m.pano(z, 'junta', u - 0.03, v + dir * 0.045, u + 0.03, v + dir * 0.045, 0.1, H);
    m.pano(z, 'gris', 0, v + dir * 0.05, L, v + dir * 0.05, 0, 0.32);
  }
  // Testeros blancos con juntas; el oriente llega hasta el ala sur.
  m.caja(z, 'blanco', L, -0.35, L + 0.38, D + 5.9, 0, H + 1); m.caja(z, 'blanco', -0.38, -0.35, 0, D + 0.35, 0, H + 1);
  for (let y = 1.25; y < H + 0.9; y += 1.25) { m.pano(z, 'junta', L + 0.4, -0.35, L + 0.4, D + 5.9, y, y + 0.035); m.pano(z, 'junta', -0.4, -0.35, -0.4, D + 0.35, y, y + 0.035); }
  for (let i = 0; i < NIVELES; i++) { m.pano(z, 'vidrio', L + 0.41, 0.35, L + 0.41, 1.35, i * PISO + 0.9, i * PISO + 2.9); m.pano(z, 'vidrio', -0.41, 0.35, -0.41, 1.35, i * PISO + 0.9, i * PISO + 2.9); }
  // Pretil y remate guinda corrido.
  m.caja(z, 'blanco', 0, -0.1, L, 0.2, H, 0.7); m.caja(z, 'blanco', 0, D - 0.2, L, D + 0.1, H, 0.7);
  m.caja(z, 'guinda', -0.45, -0.4, L + 0.45, 0.25, H + 0.7, 0.32); m.caja(z, 'guinda', -0.45, D - 0.25, L + 0.45, D + 0.2, H + 0.7, 0.32);
  m.caja(z, 'guinda', L - 0.05, 0.25, L + 0.45, D + 5.95, H + 1, 0.14); m.caja(z, 'guinda', -0.45, 0.25, 0.05, D - 0.25, H + 1, 0.14);
  // Alas sur: un nivel más bajas que la barra.
  const HA = PISO * 3 + 0.8;
  for (const [u0, u1] of [[0, 7.8], [L - 9, L]]) {
    m.caja(z, 'concreto', u0, D, u1, D + 5.5, 0, HA); m.caja(z, 'terracota', u0 + 0.25, D, u1 - 0.25, D + 5.25, HA, 0.06);
    m.caja(z, 'blanco', u0, D + 5.25, u1, D + 5.55, HA, 0.5);
    m.caja(z, 'blanco', u0 === 0 ? u1 - 0.25 : u0, D, u0 === 0 ? u1 : u0 + 0.25, D + 5.25, HA, 0.5);
    for (let i = 0; i < 3; i++) ventanaCorrida(z, m, u0 + 0.7, u1 - 0.7, D + 5.55, 1, i * PISO + 1.5, i * PISO + 2.7, {hojas: false});
  }
  // Torre de escaleras al centro de la fachada sur y su descanso exterior.
  const e0 = 37.5, e1 = 43.7, HT = H + 0.9;
  m.caja(z, 'concreto', e0, D, e1, D + 6.4, 0, HT); m.caja(z, 'terracota', e0 + 0.3, D + 0.3, e1 - 0.3, D + 6.1, HT, 0.08); pretil(z, m, e0, D, e1, D + 6.4, HT, 0.35);
  m.pano(z, 'vidrio', e0 + 1.4, D + 6.46, e1 - 1.4, D + 6.46, 3.3, HT - 0.9);
  for (let y = 3.3; y < HT - 0.8; y += 1.7) m.pano(z, 'marco', e0 + 1.4, D + 6.5, e1 - 1.4, D + 6.5, y, y + 0.1);
  for (let u = e0 + 1.4; u <= e1 - 1.35; u += 1.13) m.pano(z, 'marco', u - 0.04, D + 6.5, u + 0.04, D + 6.5, 3.3, HT - 0.9);
  m.pano(z, 'oscuro', e1 + 0.05, D + 1.4, e1 + 0.05, D + 4.6, 0.15, 2.7);
  m.caja(z, 'blanco', e1, D + 0.9, e1 + 2.2, D + 5.1, 2.85, 0.16);
  z.losa('losaClara', 0.18, m.rect(e1, D + 0.4, e1 + 6.6, D + 6));
  m.caja(z, 'concreto', e1 + 2.4, D + 5.7, e1 + 6.4, D + 6, 0, 0.5);
  // Azotea: junta, tinacos, ductos y mástil.
  m.caja(z, 'junta', L * 0.53, 0.3, L * 0.53 + 0.35, D - 0.3, H, 0.08);
  for (let k = 0; k < 4; k++) z.cilindro('moto', ...m.P(e0 - 8 + k * 1.7, D - 2), 0.62, H + 0.2, 1.35, 0.55, 12);
  m.caja(z, 'equipo', e0 - 8.8, D - 2.8, e0 - 2.1, D - 1.2, H, 0.2);
  for (const [u, v] of [[14, 5], [52, 9], [63, 4.5]]) m.caja(z, 'equipo', u, v, u + 1.6, v + 1.1, H, 0.95);
  z.barra('metal', m.P3(14.5, H + 0.12, 6.1), m.P3(14.5, H + 0.12, D - 0.4), 0.16);
  if (mastilU) mastil(z, ...m.P(mastilU, 6), H, 12, 0.5);
  // Accesos en el testero oriente, hacia el andador.
  m.pano(z, 'puerta', L + 0.42, D * 0.42, L + 0.42, D * 0.42 + 3, 0.05, 2.6);
  z.texto(`Edificio ${numero}`, {...posicion(m, L + 0.44, D - 1.2, letrero ? 2.9 : 3.6), giroY: Math.PI / 2 - m.a, ancho: 2.4, color: '#2f6b4f'});
  if (letrero) {
    // Letrero del testero (fotografías de 2013 y 2016; vigencia por confirmar). Sin escudo.
    const g = {giroY: Math.PI / 2 - m.a, color: '#2f7a55', ladeo: 0.24};
    z.texto('ESIME', {...posicion(m, L + 0.44, D * 0.46, 9.6), ...g, ancho: 11.6});
    z.texto('Culhuacan', {...posicion(m, L + 0.44, D * 0.46 - 0.6, 6.1), ...g, ancho: 10.6, estilo: 'italic'});
    const t = Math.tan(0.24);
    for (const y of [3.7, 11.6]) { const p = v => m.P3(L + 0.43, y + (D * 0.46 - v) * t, v); const q = v => { const a = p(v); a[1] += 0.16; return a; }; z.cuadro('verdeFarol', p(14.4), p(0.2), q(0.2), q(14.4)); }
  }
  z.huella(m.rect(-0.4, D, 8, D + 5.8), 'edificio').huella(m.rect(L - 9.2, D, L + 0.4, D + 5.8), 'edificio').huella(m.rect(e0, D, e1 + 6.6, D + 6.4), 'edificio');
  return m;
}
const posicion = (m, u, v, y) => { const [x, z] = m.P(u, v); return {x: Math.round(x * 100) / 100, y, z: Math.round(z * 100) / 100}; };

export function zonasAulas() {
  const zonas = [], Z = (n, nombre) => { const z = new Zona(n, nombre); zonas.push(z); return z; };

  // 34 y 35: andadores techados entre Laboratorios y las barras 3 y 2.
  for (const [n, nombre, eje, corte] of [
    [34, 'Andador techado Laboratorios a Edificio 3', [[-113.2, 83.9], [-60.2, 88.9]], [6.5, 16.5]],
    [35, 'Andador techado Laboratorios a Edificio 2', [[-118, 138.7], [-72.5, 143.3]], [5.5, 15.5]]]) {
    const z = Z(n, nombre), m = marcoEntre(...eje);
    // El tramo sobre el carril de servicio queda sin columnas.
    andadorTechado(z, [eje[0], m.P(corte[0], 0)], {ancho: 4.6}); andadorTechado(z, [m.P(corte[1], 0), eje[1]], {ancho: 4.6, techo: n === 35 ? 'rojo' : 'terracota'});
    m.caja(z, 'lamina', corte[0], -2.2, corte[1], 2.2, 3.2, 0.16); m.caja(z, n === 35 ? 'rojo' : 'terracota', corte[0], -1.95, corte[1], 1.95, 3.36, 0.12);
    for (const s of [-1, 1]) m.caja(z, 'guinda', corte[0], s > 0 ? 2.14 : -2.3, corte[1], s > 0 ? 2.3 : -2.14, 3.12, 0.42);
    z.losa('adoquin', 0.156, m.rect(corte[1], -2.2, m.largo, 2.2)); z.losa('adoquin', 0.156, m.rect(0, -2.2, corte[0], 2.2));
    // Paso peatonal pintado sobre el carril.
    for (let v = -1.9; v < 1.9; v += 0.95) m.linea(z, 'linea', 0.14, corte[0] + 1, v, corte[1] - 1, v, 0.45);
    for (let u = corte[1] + 6; u < m.largo - 4; u += 14) { const [x, y] = m.P(u, 1.1); banca(z, x, y, m.a); }
  }

  const e3 = Z(38, 'Edificio 3 · Aulas IM');
  const m3 = barraDeAulas(e3, [-57.04, 79.7], [23.31, 86.63], 16.1, {numero: 3, mastilU: 21});
  const e2 = Z(40, 'Edificio 2 · Aulas IC');
  const m2 = barraDeAulas(e2, [-61.97, 135.63], [17.71, 141.41], 13.5, {numero: 2});
  const e1 = Z(42, 'Edificio 1 · Aulas ICE');
  const m1 = barraDeAulas(e1, [-64.31, 188.4], [16.39, 194.23], 15.1, {numero: 1, letrero: true});

  // 39: jardín entre 3 y 2, con la cisterna del mapa general.
  const j1 = Z(39, 'Jardín entre edificios 3 y 2 y cisterna');
  {
    const m = marco(-36, 116.5, 0.085);
    m.caja(j1, 'concreto', -5, -3, 5, 3, 0, 0.55); for (const u of [-3.2, 0, 3.2]) { m.caja(j1, 'lamina', u - 0.6, -0.6, u + 0.6, 0.6, 0.55, 0.18); m.caja(j1, 'metal', u - 0.45, -0.45, u + 0.45, 0.45, 0.73, 0.05); }
    m.caja(j1, 'concreto', 5.4, -1.6, 7.4, 1.6, 0, 2.1); m.pano(j1, 'puerta', 6, 1.63, 6.9, 1.63, 0.05, 1.9);
    j1.huella(m.rect(-5.2, -3.2, 7.6, 3.2), 'edificio');
    const s = [[-24, 104.5], [-16, 112], [-6, 117], [6, 122], [17, 125]];
    for (let i = 1; i < s.length; i++) j1.linea('losaClara', 0.118, ...s[i - 1], ...s[i], 1.7);
    for (const [x, y, g] of [[-12, 116.8, 0.45], [2, 122.8, 0.4], [10, 121, 0.3]]) banca(j1, x, y, g);
    for (const [x, y] of [[4, 113], [-6, 126.5]]) { mesa(j1, x, y, 0.3); j1.huella([[x - 1.8, y - 1.8], [x + 1.8, y - 1.8], [x + 1.8, y + 1.8], [x - 1.8, y + 1.8]]); }
    j1.losa('pastoSeco', 0.05, [[-2, 111], [12, 112], [16, 121], [8, 129], [-4, 128]]);
    for (let k = 0; k < 9; k++) j1.follaje('arbusto', -52 + k * 7.6, 131.6 + k * 0.58, 0.85, 0, 1.1);
  }
  // 41: jardín entre 2 y 1.
  const j2 = Z(41, 'Jardín entre edificios 2 y 1');
  {
    j2.losa('pasto', 0.05, [[-18, 160], [-2, 161], [12, 170], [8, 184], [-14, 181], [-24, 170]]);
    // Toldo azul y patio de tabique junto al ala poniente del Edificio 2.
    j2.losa('adoquin', 0.12, [[-56, 157.8], [-46, 158.6], [-47, 168.6], [-57, 167.8]]);
    for (const [x, y] of [[-57.6, 158.4], [-48.4, 159], [-48.9, 164], [-58.1, 163.4]]) j2.barra('metal', [x, 0, y], [x, 2.9, y], 0.1);
    j2.cuadro('verdeAgua', [-57.8, 2.9, 158.2], [-48.2, 2.9, 158.8], [-48.7, 2.6, 164.2], [-58.3, 2.6, 163.6]);
    j2.huella([[-58.3, 158], [-46, 158.6], [-47, 168.6], [-58.6, 167.8]]);
    mesa(j2, -53, 161.2, 0.07); mesa(j2, -51.5, 166.5, 0.07);
    const s = [[-20, 158.8], [-14, 168], [-2, 176], [14, 180.5]];
    for (let i = 1; i < s.length; i++) j2.linea('losaClara', 0.118, ...s[i - 1], ...s[i], 1.7);
    for (const [x, y, g] of [[-11, 172.6, 0.6], [4, 179.8, 0.3]]) banca(j2, x, y, g);
    // Cipreses altos frente a la fachada (foto de cabecera del sitio oficial; posición aproximada).
    for (const u of [16, 33, 50, 66]) cipres(j2, ...m1.P(u, -5.6), 14.5, 2);
    for (let u = 2; u < 80; u += 3.4) { const [x, y] = m1.P(u, -2.1); j2.follaje('seto', x, y, 1.1, 0, 0.95); }
  }
  // Setos y arbustos al pie de las barras 3 y 1.
  for (let u = 10; u < 78; u += 3.6) { if (u > 35 && u < 53) continue; const [x, y] = m3.P(u, 18.1); e3.follaje('seto', x, y, 1, 0, 0.9); }
  for (let u = 10; u < 70; u += 3.6) { if (u > 35 && u < 53) continue; const [x, y] = m1.P(u, 17.1); e1.follaje('seto', x, y, 1, 0, 0.9); }
  for (let u = 10; u < 70; u += 3.6) { if (u > 35 && u < 53) continue; const [x, y] = m2.P(u, 15.6); e2.follaje('seto', x, y, 1, 0, 0.9); }

  // 28 y 43: andador central, techado de punta a punta, con el paseo de adoquín a su lado.
  const norte = Z(28, 'Andador central, tramo norte'), sur = Z(43, 'Andador central, tramo sur');
  const OX = 1.3;
  andadorTechado(norte, [[45 + OX, -13.4], [38.83 + OX, 59.44]], {piso: 'adoquin', bancas: true});
  andadorTechado(sur, [[38.83 + OX, 59.44], [35.4 + OX, 100.04], [30.83 + OX, 153.95], [29.88 + OX, 165.18], [25.91 + OX, 207.83], [24.3 + OX, 226.3]], {piso: 'adoquin', bancas: true});
  norte.losa('adoquin', 0.154, [[36.5, 7], [40.4, 7], [36.6, 60], [22.5, 58.8], [22.8, 55.8], [33.2, 56]]);
  sur.losa('adoquin', 0.154, [[23, 62], [37.8, 62], [33.8, 100], [29.3, 153], [28.3, 165], [24.3, 208], [22.8, 226], [15.5, 226], [17.4, 196], [18.4, 165], [18.9, 140], [22, 104], [24, 86]]);
  // Kiosco de techo rojo junto al andador.
  norte.caja('blanco', 37.2, 21.9, 2.6, 3.4, 0, 2.5, 0.085); norte.caja('rojo', 37.2, 21.9, 3.4, 4.2, 2.5, 0.22, 0.085); norte.caja('oscuro', 37.2, 21.9, 2.64, 2.2, 1.05, 0.95, 0.085);
  norte.huella([[35.4, 19.7], [39, 19.7], [39, 24.1], [35.4, 24.1]]);
  // Enlaces cortos de cada testero al andador (rojo en 1, blanco en 2, rojo y blanco en 3).
  for (const [z, m, D, k] of [[e3, m3, 6.6, 'rojo'], [e2, m2, 6.4, 'lona'], [e1, m1, 7.4, 'rojo']]) {
    const [x0, z0] = m.P(m.largo + 0.4, D), t = (z0 - 59.44) / (207.83 - 59.44), x1 = 38.83 + (25.91 - 38.83) * t + OX - 2.7, w = x1 - x0;
    const n = marco(x0, z0, 0.07);
    n.caja(z, k, 0, -2.3, w, 2.3, 3, 0.2); n.caja(z, 'guinda', 0, 2.15, w, 2.35, 2.9, 0.34); n.caja(z, 'guinda', 0, -2.35, w, -2.15, 2.9, 0.34);
    for (const u of [0.5, w - 0.4]) for (const v of [-1.9, 1.9]) n.caja(z, 'gris', u - 0.13, v - 0.13, u + 0.13, v + 0.13, 0, 3);
    if (k === 'rojo' && z === e3) n.caja(z, 'lona', w * 0.55, -2.1, w - 0.1, 2.1, 3.2, 0.05);
    z.huella(n.rect(0, -2.3, w, 2.3));
  }
  for (let y = 68; y < 222; y += 17) { const t = (y - 59.44) / 148.39, x = 38.83 - 12.92 * t; farol(sur, x - 9, y); banca(sur, x - 8.8, y + 4.5, 1.48); if (y % 2 === 0) sur.cilindro('bote', x - 8.8, y + 6.6, 0.26, 0, 0.9); }
  for (let y = 2; y < 56; y += 18) farol(norte, 47.8 - y * 0.085, y);
  // Macetones cilíndricos y seto frente al letrero (fotografías de 2013 y 2016).
  for (const [x, y] of [[21.6, 189], [21, 198.4], [20.2, 214]]) { sur.cilindro('blanco', x, y, 1, 0, 0.95, 1.15, 14); sur.follaje('arbusto', x, y, 1.25, 0.8, 1.6); sur.huella([[x - 1.2, y - 1.2], [x + 1.2, y - 1.2], [x + 1.2, y + 1.2], [x - 1.2, y + 1.2]]); }
  sur.caja('seto', 19, 210.4, 1.3, 9, 0, 1.15, 0.072);
  return zonas;
}
