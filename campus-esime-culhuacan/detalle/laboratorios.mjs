// Zonas 19–22, 31–33, 36 y 37: poniente del plantel. Observado en Esri World Imagery (24 feb 2025) salvo donde se indica.
import {Zona, marco, marcoEntre, ventanaCorrida, pretil, jardinera, banca, cercaMalla, azarDe} from './piezas.mjs';

const PISO = 3.4;

export default function zonasLaboratorios() {
  const zonas = [], Z = (n, nombre) => { const z = new Zona(n, nombre); zonas.push(z); return z; };

  // 31. Laboratorios pesados: nave alta con 32 crujías de cubierta y domos alternados.
  {
    const z = Z(31, 'Laboratorios pesados'), m = marcoEntre([-160.86, 78.87], [-129.97, 80.8]), W = m.largo, LARGO = 114.6, H = 6.1;
    // La huella es un romboide leve: cada crujía se corre con el borde poniente.
    const du = v => { const [x0, z0] = [-160.86 + (-169.31 + 160.86) * v / LARGO, 78.87 + (193.26 - 78.87) * v / LARGO]; const c = Math.cos(m.a), s = Math.sin(m.a); return (x0 + 160.86) * c + (z0 - 78.87) * s; };
    z.prisma('concreto', PISO, H - PISO, [[-160.86, 78.87], [-129.97, 80.8], [-139.04, 195.68], [-169.31, 193.26]]);
    const n = 32, d = (LARGO - 1.2) / n;
    for (let i = 0; i < n; i++) {
      const v0 = 0.5 + i * d, v1 = v0 + d - 0.12, vc = v0 + d * 0.62, o = du((v0 + v1) / 2), a = o + 0.4, b = o + W - 0.9, yc = H + 1.05;
      z.cuadro('techoPardo', m.P3(a, H, v0), m.P3(b, H, v0), m.P3(b, yc, vc), m.P3(a, yc, vc));
      z.cuadro('techoPardo', m.P3(a, yc, vc), m.P3(b, yc, vc), m.P3(b, H, v1), m.P3(a, H, v1));
      for (const u of [a, b]) z.cuadro('techoPardo', m.P3(u, H, v0), m.P3(u, yc, vc), m.P3(u, yc, vc), m.P3(u, H, v1));
      // Domos claros alternados con vanos oscuros; en cuatro crujías del norte la franja es continua y en otras faltan domos.
      const corrida = i >= 2 && i <= 5, faltan = [8, 9, 16, 21].includes(i), m0 = a + 1.2, paso = (b - a - 2) / 7;
      const y = v => H + (yc - H) * (v - v0) / (vc - v0), va = v0 + d * 0.14, vb = v0 + d * 0.5;
      const franja = (k, u0, u1, e) => z.cuadro(k, m.P3(u0, y(va) + e, va), m.P3(u1, y(va) + e, va), m.P3(u1, y(vb) + e, vb), m.P3(u0, y(vb) + e, vb));
      if (corrida) franja('domo', m0, b - 0.8, 0.07);
      else for (let k = 0; k < 7; k++) { if (faltan && k > 1 && k < 5) continue; franja('domo', m0 + k * paso, m0 + k * paso + 2.35, 0.08); franja('oscuro', m0 + k * paso + 2.4, m0 + k * paso + 3.4, 0.05); }
    }
    // Fachada poniente: ventanas altas y contrafuertes; frente norte con portones.
    const p = marcoEntre([-160.86, 78.87], [-169.31, 193.26]);
    for (let u = 2; u < p.largo - 6; u += 7.16) { ventanaCorrida(z, p, u, u + 6.2, 0, 1, 3.6, 5.5, {hojas: false, modulo: 1.55}); ventanaCorrida(z, p, u, u + 6.2, 0, 1, 1.2, 2.6, {hojas: false, modulo: 1.55}); }
    for (let u = 1.6; u < p.largo; u += 7.16) p.caja(z, 'blanco', u - 0.2, 0, u + 0.2, 0.55, 0, H);
    for (const u of [5, 13]) { m.pano(z, 'puerta', u, -0.07, u + 4.4, -0.07, 0.1, 4.2); for (let y = 0.6; y < 4.2; y += 0.6) m.pano(z, 'marco', u, -0.1, u + 4.4, -0.1, y, y + 0.05); m.caja(z, 'guinda', u - 0.3, -1.3, u + 4.7, 0, 4.4, 0.18); }
    ventanaCorrida(z, m, 19, 29, 0, -1, 1.4, 3, {hojas: false});
    const s = marcoEntre([-169.31, 193.26], [-139.04, 195.68]);
    for (const u of [4, 14]) { s.pano(z, 'puerta', u, 0.07, u + 4.4, 0.07, 0.1, 4.2); for (let y = 0.6; y < 4.2; y += 0.6) s.pano(z, 'marco', u, 0.1, u + 4.4, 0.1, y, y + 0.05); }
    ventanaCorrida(z, s, 20.5, 28.8, 0, 1, 1.4, 3, {hojas: false});
    p.caja(z, 'blanco', 0, -0.25, p.largo, 0.1, H, 0.4);
    s.caja(z, 'blanco', 0, -0.3, s.largo, 0.05, H, 0.9);
  }

  // 32. Laboratorios ligeros: cuatro niveles, parteluces blancos en la fachada oriente.
  {
    const z = Z(32, 'Laboratorios ligeros'), m = marcoEntre([-113.75, 82.59], [-123.94, 197.47]), L = m.largo, F = 16.2, H = PISO * 4;
    for (let i = 0; i < 4; i++) {
      const y = i * PISO;
      ventanaCorrida(z, m, 1.2, L - 1.2, 0, -1, y + 0.95, y + 2.95, {modulo: 1.68});
      if (i > 1) ventanaCorrida(z, m, 1.2, L - 1.2, 15.35, 1, y + 1.05, y + 2.7, {modulo: 2.4, hojas: false});
      if (i) m.caja(z, 'blanco', 0, -0.95, L, 0, y - 0.12, 0.18);
    }
    for (let u = 0.4; u < L; u += 3.36) m.caja(z, 'blanco', u - 0.09, -0.95, u + 0.09, 0, 3.2, H - 2.4);
    m.caja(z, 'blanco', 0, -1, L, 0.1, H + 0.1, 0.6); m.caja(z, 'guinda', -0.2, -1.05, L + 0.2, 0.15, H + 0.7, 0.18);
    m.caja(z, 'blanco', 0, 15.1, L, 15.4, H, 0.7);
    // Testeros norte y sur, con juntas.
    const N = marcoEntre([-129.97, 80.8], [-113.75, 82.59]), S = marcoEntre([-139.04, 195.68], [-123.94, 197.47]);
    N.caja(z, 'blanco', -0.1, -0.35, N.largo + 0.3, 0, 0, H + 0.9); S.caja(z, 'blanco', -0.1, 0, S.largo + 0.3, 0.35, 0, H + 0.9);
    for (let y = 1.25; y < H + 0.8; y += 1.25) { N.pano(z, 'junta', -0.1, -0.37, N.largo + 0.3, -0.37, y, y + 0.04); S.pano(z, 'junta', -0.1, 0.37, S.largo + 0.3, 0.37, y, y + 0.04); }
    for (let i = 0; i < 4; i++) for (const [q, v] of [[N, -0.38], [S, 0.38]]) { q.pano(z, 'vidrio', 7, v, 9.6, v, i * PISO + 0.9, i * PISO + 2.9); q.pano(z, 'marco', 8.25, v * 1.05, 8.35, v * 1.05, i * PISO + 0.9, i * PISO + 2.9); }
    // Azotea: junta transversal, cubos de escalera, extractores y tinacos.
    m.caja(z, 'junta', L * 0.53, 0.3, L * 0.53 + 0.35, 15, H, 0.09);
    for (const u of [18, 60, 98]) { m.caja(z, 'concreto', u, 9.6, u + 5.6, 14.6, H, 2.7); m.caja(z, 'terracota', u - 0.2, 9.4, u + 5.8, 14.8, H + 2.7, 0.14); m.pano(z, 'puerta', u + 2.2, 9.55, u + 3.2, 9.55, H + 0.1, H + 2.1); }
    for (const [u, v] of [[10, 5], [27, 4], [36, 7], [48, 5], [71, 6], [84, 4], [91, 8], [108, 5]]) { m.caja(z, 'equipo', u, v, u + 1.7, v + 1.2, H, 1); z.cilindro('equipo', ...m.P(u + 3, v + 0.6), 0.32, H, 1, 0.32, 8); }
    for (let k = 0; k < 5; k++) z.cilindro('moto', ...m.P(66 + k * 1.7, 12), 0.62, H + 0.2, 1.35, 0.55, 12);
    // Tres accesos en la fachada oriente: uno por andador de OSM.
    for (const u of [2.6, 54.5, 106.5]) { m.caja(z, 'lamina', u - 2.4, -3, u + 2.4, -0.1, 3.05, 0.2); m.caja(z, 'guinda', u - 2.4, -3.1, u + 2.4, -2.9, 2.98, 0.36); m.pano(z, 'puerta', u - 1.6, -0.16, u + 1.6, -0.16, 0.1, 2.7); m.pano(z, 'marco', u - 0.04, -0.2, u + 0.04, -0.2, 0.1, 2.7); for (const s of [-2.1, 2.1]) m.caja(z, 'gris', u + s - 0.13, -2.8, u + s + 0.13, -2.54, 0, 3.05); }
    // Franja ajardinada entre la fachada y el estacionamiento.
    for (let u = 6; u < L - 4; u += 3.1) { if ([2.6, 54.5, 106.5].some(k => Math.abs(k - u) < 4)) continue; const [x, y] = m.P(u, -2.5); z.follaje('seto', x, y, 1.05, 0, 0.95); }
  }

  // 33. Frente norte de laboratorios: anexo blanco, bodega roja y toldos.
  {
    const z = Z(33, 'Acceso norte a laboratorios'), m = marcoEntre([-127.84, 72.48], [-112.62, 73.89]);
    m.caja(z, 'terracota', -0.4, 5.4, 15.2, 7.6, 3, 0.18); m.caja(z, 'guinda', -0.4, 7.5, 15.2, 7.66, 2.95, 0.3);
    for (const u of [0.2, 5, 10, 14.8]) m.caja(z, 'gris', u - 0.1, 7.1, u + 0.1, 7.3, 0, 3);
    m.caja(z, 'lona', 0.3, 0.3, 15, 5, 3.45, 0.14); for (const u of [3, 8, 12]) m.caja(z, 'equipo', u, 1.6, u + 1.4, 2.6, 3.59, 1.1);
    z.caja('concreto', -135.4, 76.4, 5, 4, 0, 2.7, 0.06); z.caja('rojo', -135.4, 76.4, 5.7, 4.6, 2.7, 0.18, 0.06); z.cuadro('puerta', [-136.4, 0.05, 74.27], [-134.4, 0.05, 74.39], [-134.4, 2.2, 74.39], [-136.4, 2.2, 74.27]);
    z.huella([[-138.4, 74], [-132.4, 74.3], [-132.6, 78.9], [-138.6, 78.6]], 'edificio');
    for (const [x, y, w, f, k, g] of [[-143.2, 72.6, 4.6, 5.4, 'verdeAgua', 0.5], [-143.6, 66.4, 7, 5, 'lamina', 0.06]]) {
      const q = marco(x, y, g); z.cuadro(k, q.P3(-w / 2, 2.9, -f / 2), q.P3(w / 2, 2.6, -f / 2), q.P3(w / 2, 2.6, f / 2), q.P3(-w / 2, 2.9, f / 2));
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) z.barra('metal', q.P3(a * w * 0.47, 0, b * f * 0.47), q.P3(a * w * 0.47, a > 0 ? 2.6 : 2.9, b * f * 0.47), 0.09);
      z.huella(q.rect(-w / 2, -f / 2, w / 2, f / 2));
    }
    z.linea('losaClara', 0.12, -125.5, 62, -125, 72, 2.4);
  }

  // 21. Naves prefabricadas del poniente: muros, puertas, ventanas y módulo sur que faltaba.
  {
    const z = Z(21, 'Naves prefabricadas');
    const naves = [[-138.68, 16.91], [-129.68, 16.91], [-120.68, 16.91]];
    for (const [k, [x, y]] of naves.entries()) {
      const m = marcoEntre([x + 6.5, y + 0.2], [x + 5.36, y + 38.18]), L = 44.4; // eje a lo largo de la nave; +v al poniente
      m.caja(z, 'blanco', 0.15, 0.15, L, 6.35, 0, 3.4); m.caja(z, 'lona', 38.2, -0.1, L + 0.2, 6.6, 3.4, 0.28);
      // Cubierta a dos aguas baja sobre la losa existente.
      z.cuadro('lona', m.P3(-0.1, 3.7, -0.15), m.P3(L + 0.2, 3.7, -0.15), m.P3(L + 0.2, 4.5, 3.25), m.P3(-0.1, 4.5, 3.25));
      z.cuadro('lona', m.P3(-0.1, 4.5, 3.25), m.P3(L + 0.2, 4.5, 3.25), m.P3(L + 0.2, 3.7, 6.65), m.P3(-0.1, 3.7, 6.65));
      for (const u of [-0.1, L + 0.2]) z.cuadro('blanco', m.P3(u, 3.68, -0.1), m.P3(u, 4.48, 3.25), m.P3(u, 4.48, 3.25), m.P3(u, 3.68, 6.6));
      for (let u = 0; u < L - 7; u += 7.4) {
        for (const [v, dir] of [[0.15, -1], [6.35, 1]]) ventanaCorrida(z, m, u + 2.6, u + 6.8, v, dir, 1.1, 2.6, {hojas: false, modulo: 1.4});
        m.pano(z, 'puerta', u + 0.9, 0.08, u + 1.9, 0.08, 0.1, 2.3);
        for (const v of [0.08, 6.42]) m.pano(z, 'junta', u + 7.25, v, u + 7.35, v, 0, 3.4);
        m.caja(z, 'equipo', u + 4.2, 6.35, u + 5.3, 6.8, 2.7, 0.55);
      }
      m.caja(z, 'guinda', 0.1, 0.1, L + 0.05, 0.14, 0, 0.35);
      z.huella(m.rect(-0.2, -0.2, L + 0.4, 6.8), 'cubierta');
      if (k < 2) z.losa('losaClara', 0.12, m.rect(-1.5, -2.4, L + 1, 0));
    }
    z.losa('losaClara', 0.119, [[-139.5, 12.6], [-112, 13.6], [-112, 16.3], [-139.5, 15.3]]); z.losa('losaClara', 0.119, [[-141.5, 61.6], [-116, 62.6], [-116, 65], [-141.5, 64]]);
    for (const [x, y] of [[-126.8, 31], [-126.9, 43], [-135.8, 36]]) banca(z, x, y, 1.6);
    for (let k = 0; k < 8; k++) z.follaje('arbusto', -110.5 - k * 0.12, 19 + k * 4.8, 0.9, 0, 1.3);
  }

  // 20. Recursos materiales: cubierta de lámina, anexo blanco, patio bardeado y contenedores.
  {
    const z = Z(20, 'Recursos materiales'), m = marcoEntre([-131.84, -0.43], [-102.51, 2.62]), H = 4.3;
    m.caja(z, 'concreto', 0.05, 0.05, 23, 13, PISO, H - PISO); m.caja(z, 'lamina', -0.3, -0.4, 23.2, 13.4, H, 0.2);
    for (let u = 1; u < 23; u += 1.6) m.caja(z, 'junta', u, -0.35, u + 0.1, 13.3, H + 0.2, 0.05);
    m.caja(z, 'lona', 23.1, 0.4, 29.6, 11.6, PISO, 0.3);
    for (const u of [2, 8, 14]) { m.pano(z, 'puerta', u, 13.33, u + 4, 13.33, 0.1, 3.2); for (let y = 0.5; y < 3.2; y += 0.55) m.pano(z, 'marco', u, 13.37, u + 4, 13.37, y, y + 0.04); }
    ventanaCorrida(z, m, 1, 22, 0, -1, 1.5, 3); ventanaCorrida(z, m, 23.6, 28.8, 0, -1, 1.1, 2.8);
    m.pano(z, 'puerta', 29.52, 4, 29.52, 5.6, 0.1, 2.4); m.pano(z, 'vidrio', 29.52, 6.6, 29.52, 10, 1.1, 2.6);
    for (const [u, v] of [[6, 5], [16, 8]]) m.caja(z, 'equipo', u, v, u + 2, v + 1.5, H + 0.2, 0.9);
    // Patio poniente.
    for (const [u0, v0, u1, v1] of [[-13.6, 0.4, -2.4, 0.65], [-13.6, 0.4, -13.35, 12], [-13.6, 11.8, -2.4, 12.05]]) m.caja(z, 'concreto', u0, v0, u1, v1, 0, 2.2);
    z.losa('losaClara', 0.12, m.rect(-13.4, 0.6, 0, 12)); m.caja(z, 'lamina', -13.2, 0.8, -8.6, 5, 2.2, 0.14);
    for (const [u, v, w] of [[-7.5, 8.5, 2.4], [-4.6, 9.4, 1.6], [-11.4, 9.2, 1.4]]) m.caja(z, 'madera', u, v, u + w, v + 1.3, 0.12, 0.9);
    z.huella(m.rect(-13.8, 0, 0, 12.4), 'edificio');
    // Contenedores del código 02 del mapa general (posición aproximada).
    for (const [x, y, k] of [[-154.2, 13.4, 'verdeAgua'], [-154.5, 17.2, 'bote']]) { z.caja(k, x, y, 6, 2.4, 0.15, 1.9, 0.08); z.caja('oscuro', x, y, 5.6, 2, 2.05, 0.04, 0.08); }
    z.huella([[-157.8, 11.6], [-150.8, 12], [-151.2, 19], [-158.2, 18.6]]);
  }

  // 19. Acceso poniente : sanitarios de techo rojo y pluma.
  {
    const z = Z(19, 'Acceso poniente y sanitarios');
    for (const [x, y, w, f] of [[-134.7, -13.1, 5, 4], [-102.4, -10.1, 5.4, 3.8]]) {
      const m = marco(x, y, 0.08); m.caja(z, 'concreto', -w / 2, -f / 2, w / 2, f / 2, 0, 2.7); m.caja(z, 'rojo', -w / 2 - 0.35, -f / 2 - 0.35, w / 2 + 0.35, f / 2 + 0.35, 2.7, 0.2);
      m.pano(z, 'puerta', -1.9, -f / 2 - 0.04, -1, -f / 2 - 0.04, 0.1, 2.1); m.pano(z, 'puerta', 1, -f / 2 - 0.04, 1.9, -f / 2 - 0.04, 0.1, 2.1); m.pano(z, 'vidrio', -0.6, -f / 2 - 0.04, 0.6, -f / 2 - 0.04, 1.8, 2.4); m.pano(z, 'vidrio', -1.8, f / 2 + 0.04, 1.8, f / 2 + 0.04, 1.8, 2.4);
      z.huella(m.rect(-w / 2 - 0.5, -f / 2 - 0.5, w / 2 + 0.5, f / 2 + 0.5), 'edificio');
    }
    const g = marco(-156.4, -12.9, 0.08); // pórtico del acceso, a los lados de la pluma genérica
    for (const v of [-1.2, 7.4]) g.caja(z, 'blanco', -0.4, v - 0.4, 0.4, v + 0.4, 0, 4.2);
    g.caja(z, 'guinda', -0.45, -1.6, 0.45, 7.8, 4.2, 0.55);
    for (let u = -146; u < -98; u += 9) z.linea('linea', 0.135, u, -11.4 + (u + 158) * 0.082 - 0.2, u + 0.01, -8.2 + (u + 158) * 0.082, 0.12);
    for (const [x, y] of [[-126, -10.8], [-114, -9.8]]) banca(z, x, y, 0.08);
  }

  // 22 y 36. Estacionamiento poniente: camellones, topes y flechas.
  const camellon = (z, x0, y0, x1, y1, w = 1.7) => { const m = marcoEntre([x0, y0], [x1, y1]); for (const s of [-1, 1]) m.caja(z, 'bordillo', 0, s * w / 2 - 0.08, m.largo, s * w / 2 + 0.08, 0, 0.2); z.losa('pasto', 0.16, m.rect(0.1, -w / 2, m.largo - 0.1, w / 2)); for (let u = 2; u < m.largo - 1; u += 4.4) { const [x, y] = m.P(u, 0); z.follaje('seto', x, y, 0.75, 0.05, 0.8); } };
  const flecha = (z, x, y, a) => { const m = marco(x, y, a); m.linea(z, 'linea', 0.135, -1.6, 0, 0.7, 0, 0.22); m.linea(z, 'linea', 0.136, 1.6, 0, 0.6, 0.75, 0.22); m.linea(z, 'linea', 0.136, 1.6, 0, 0.6, -0.75, 0.22); };
  {
    const z = Z(22, 'Estacionamiento poniente, tramo norte');
    for (const [x0, y0, x1, y1] of [[-104.6, 34, -108.3, 72]]) camellon(z, x0, y0, x1, y1, 1.5);
    for (const [x, y, a] of [[-96.6, 32, 1.65], [-98.6, 54, 1.65], [-83.2, 48, 1.65], [-93.8, 12, 1.65], [-104, 100, 1.65]]) flecha(z, x, y, a);
    for (const [x, y] of [[-62.4, 34], [-63.6, 50], [-64.8, 66]]) banca(z, x, y, 1.65);
  }
  {
    const z = Z(36, 'Estacionamiento poniente, tramo sur');
    for (const [x, y, a] of [[-107.5, 160, 1.65], [-109.8, 178, 1.65], [-81.2, 166, 1.65], [-95, 164, 1.65]]) flecha(z, x, y, a);
    camellon(z, -113.4, 146, -116.6, 184, 1.5);
    for (const [x, y] of [[-70.6, 150], [-72, 168]]) banca(z, x, y, 1.65);
  }

  // 37. Motocicletas, caseta sur-poniente y cubierta circular.
  {
    const z = Z(37, 'Acceso vehicular sur y motocicletas'), azar = azarDe(371), m = marcoEntre([-111, 203.65], [-84.16, 205.46]);
    for (const [v, s] of [[-3.7, 1], [-5.9, -1], [3.8, -1]]) for (let u = 5; u < 25.6; u += 0.86) {
      if (azar() < 0.14) continue;
      const k = azar() < 0.24 ? 'motoColor' : 'moto', g = m.a + Math.PI / 2 + (azar() - 0.5) * 0.18, [x, y] = m.P(u, v), q = marco(x, y, g);
      q.caja(z, 'moto', -0.85, -0.07, 0.85, 0.07, 0.03, 0.52); q.caja(z, k, -0.55, -0.16, 0.4, 0.16, 0.5, 0.32); q.caja(z, 'gris', s * 0.5 - 0.05, -0.36, s * 0.5 + 0.05, 0.36, 0.92, 0.08);
    }
    for (let u = 4.6; u < 26; u += 2.6) for (const [a, b] of [[-2.8, -6.9], [2.8, 4.8]]) m.linea(z, 'linea', 0.1, u, a, u, b, 0.08);
    z.huella(m.rect(3.5, -7, 26.4, 4.9));
    // Cubierta circular blanca, 7 m (uso por confirmar).
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; z.barra('metal', [-122.6 + 3 * Math.cos(a), 0, 202.6 + 3 * Math.sin(a)], [-122.6 + 3 * Math.cos(a), 2.7, 202.6 + 3 * Math.sin(a)], 0.1); }
    z.cilindro('lona', -122.6, 202.6, 3.4, 2.7, 0.95, 0.5, 16); z.losa('losaClara', 0.12, Array.from({length: 16}, (_, i) => [-122.6 + 3.5 * Math.cos(i * Math.PI / 8), 202.6 + 3.5 * Math.sin(i * Math.PI / 8)]));
    z.huella([[-126.2, 199], [-119, 199], [-119, 206.2], [-126.2, 206.2]], 'edificio');
    // Caseta y pórtico del acceso.
    const c = marco(-119.4, 210.2, 0.09); c.caja(z, 'blanco', -1.3, -1.3, 1.3, 1.3, 0, 2.5); c.caja(z, 'guinda', -1.7, -1.7, 1.7, 1.7, 2.5, 0.2); for (const s of [-1.33, 1.33]) { c.pano(z, 'vidrio', -1, s, 1, s, 1, 2.1); c.pano(z, 'vidrio', s, -1, s, 1, 1, 2.1); }
    z.huella(c.rect(-1.8, -1.8, 1.8, 1.8), 'edificio');
    const g = marco(-115.6, 217, 0.09); for (const u of [-3.6, 3.6]) g.caja(z, 'blanco', u - 0.35, -0.35, u + 0.35, 0.35, 0, 4.3); g.caja(z, 'guinda', -4, -0.4, 4, 0.4, 4.3, 0.55);
    for (let v = -1; v > -10; v -= 9) for (let u = -2.2; u < 2.4; u += 0.9) g.linea(z, 'linea', 0.135, u, v - 2, u, v, 0.4);
    // Jardinera circular con mosaico.
    z.cilindro('bordillo', -81.6, 216.4, 3.4, 0, 0.45, 3.4, 20); z.cilindro('tierra', -81.6, 216.4, 3, 0.4, 0.09, 3, 20); z.cilindro('losaClara', -81.6, 216.4, 1.9, 0.45, 0.08, 1.9, 16); z.follaje('arbusto', -81.6, 216.4, 1.3, 0.5, 1.5);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; z.follaje('seto', -81.6 + 2.5 * Math.cos(a), 216.4 + 2.5 * Math.sin(a), 0.4, 0.42, 0.55); }
    z.huella([[-85.4, 212.6], [-77.8, 212.6], [-77.8, 220.2], [-85.4, 220.2]], 'edificio');
  }
  return zonas;
}
