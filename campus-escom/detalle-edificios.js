// detalle-edificios.js · Fachadas, testeros, escaleras, rótulos y azoteas de los edificios de ESCOM (zonas 9, 12–16, 23–44).
// Fuentes: planos oficiales ESCOM 2022 (salones, sanitarios y escaleras por nivel), Plan integral de regreso 2020 (pp. 26–29),
// Memoria IPN 2023 y fotografías públicas CC BY-NC-SA de Flickr consultadas sin copiarlas (maph65 2014, c0d1g0 2005, Vicfredboy y
// kahuazama 2011). Alturas de banda, despiece, equipo y mobiliario son proporciones leídas en foto, sin medida de campo.
import {equiposObservados} from 'fachadas-vista';
const CONCRETO = '#c3c1b8', JUNTA = '#94928a', CANTO = '#d4d2c9', SOFITO = '#e4e2da', MALVA = '#a98792', VIDRIO = '#2f434b', PERFIL = '#b9c0bd', PUERTA = '#b2632b', LUZ = '#fff4cf', NEGRO = '#33383a', PLACA = '#f1efe6', AZUL = '#1f5f86', TERRACOTA = '#96493d';
const PLANOS = 'Planos oficiales ESCOM 2022', FLICKR = 'fotos públicas de Flickr (2005–2014)', PLAN2020 = 'Plan integral de regreso ESCOM 2020';

// Reparto por nivel leído en cada plano: [ancho relativo, tipo, rótulo PB, rótulo P1, rótulo P2]; empieza en el extremo norte.
const S = 145, AULAS = {
  1: [[93, 'aula', '1001', '1101', '1201'], [S, 'aula', '1002', '1102', '1202'], [S, 'aula', '1003', '1103', '1203'], [S, 'aula', '1004', '1104', '1204'], [55, 'escalera'], [S, 'aula', '1005', '1105', '1205'], [S, 'aula', '1006', '1106', '1206'], [S, 'aula', '1007', '1107', '1207'], [34, 'wc']],
  2: [[93, 'aula', '2001', '2101', '2201'], [S, 'aula', '2002', '2102', '2202'], [S, 'aula', '2003', '2103', '2203'], [S, 'aula', '2004', '2104', '2204'], [55, 'escalera'], [S, 'aula', '2005', '2105', '2205'], [S, 'aula', '2006', '2106', '2206'], [S, 'aula', '2007', '2107', '2207'], [34, 'wc']],
  3: [[93, 'aula', '1008', '1108', '1208'], [S, 'aula', '1009', '1109', '1209'], [S, 'aula', '1010', '1110', '1210'], [S, 'aula', '1011', '1111', '1211'], [55, 'escalera'], [S, 'aula', '1012', '1112', '1212'], [S, 'aula', '1013', '1113', '1213'], [S, 'aula', '1014', '1114', '1214'], [34, 'wc']],
  4: [[176, 'aula', '2008', '2108', '2208'], [175, 'aula', '2009', '2109', '2209'], [175, 'aula', '2010', '2110', '2210'], [55, 'escalera'], [S, 'aula', '2011', '2111', '2211'], [S, 'aula', '', '2112', '2212'], [S, 'aula', '2012', '2113', '2213'], [34, 'wc']],
  LABP: [[46, 'aula', 'MINIROBÓTICA', 'SALA TT', 'SALA TT'], [222, 'aula', 'ELECTRÓNICA', 'ISC', 'SALA TT'], [266, 'aula', 'ELECTRÓNICA', 'ISC', 'SALA TT'], [266, 'aula', 'DIGITALES', 'CIC', 'CUBÍCULOS']],
  LABO: [[266, 'aula', 'FÍSICA', 'SALA ETO', 'FORM. BÁSICA'], [133, 'aula', 'SINDICATO', 'CUBÍCULOS', 'SALA TT'], [133, 'aula', 'LAB.', 'CUBÍCULOS', 'SALA TT'], [266, 'aula', 'DIGITALES', 'LAB.', 'CUBÍCULOS']],
};
// Tratamiento de cada arista de la huella: g galería abierta, v ventana corrida, m muro ciego de paneles, i interior (sin fachada).
const ARISTAS = {
  1: {0: 'm', 1: 'm', 2: 'g', 3: 'm', 4: 'm', 5: 'm', 6: 'm', 7: 'm', 8: 'm', 9: 'm', 10: 'm', 11: 'v', 12: 'm'},
  2: {0: 'm', 1: 'm', 2: 'g', 3: 'm', 11: 'v', 12: 'm'}, 3: {2: 'g', 3: 'm', 6: 'v'}, 4: {2: 'g', 7: 'v', 8: 'v'}, LAB: {1: 'g', 4: 'g'},
  5: {0: 'v', 3: 'v', 6: 'v', 9: 'v'},
};
const HUECO = {g: 2, v: .32, m: .14, i: .02};

const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** Normal exterior de la arista i de un polígono. */
export function normalFuera(p, i) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.sign(area(p)); return [(b[1] - a[1]) / l * s, -(b[0] - a[0]) / l * s]; }
/** Polígono con cada arista recorrida hacia dentro; las muescas abren la caja de escalera. */
function recorrer(p, dist, muescas = {}) {
  const n = p.length, recta = p.map((a, i) => { const [nx, nz] = normalFuera(p, i), d = dist(i), b = p[(i + 1) % n]; return [[a[0] - nx * d, a[1] - nz * d], [b[0] - nx * d, b[1] - nz * d]]; });
  const cruce = ([a, b], [c, d]) => { const x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = d[0] - c[0], z2 = d[1] - c[1], k = x1 * z2 - z1 * x2; if (Math.abs(k) < 1e-3 * Math.hypot(x1, z1) * Math.hypot(x2, z2)) return b; const t = ((c[0] - a[0]) * z2 - (c[1] - a[1]) * x2) / k; return [a[0] + x1 * t, a[1] + z1 * t]; };
  const sal = [];
  for (let i = 0; i < n; i++) {
    const q = cruce(recta[(i + n - 1) % n], recta[i]); sal.push(Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) > 4 ? recta[i][0] : q);
    const m = muescas[i]; if (!m) continue;
    const [a, b] = recta[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, [nx, nz] = normalFuera(p, i), en = (t, f) => [p[i][0] + ux * t - nx * (dist(i) + f), p[i][1] + uz * t - nz * (dist(i) + f)];
    sal.push(en(m.desde, 0), en(m.desde, m.fondo), en(m.hasta, m.fondo), en(m.hasta, 0));
  }
  return sal;
}

export function crearDetalleEdificios({taller, data, X, Z, volume, box, roofColor}) {
  const H = data.storeyHeight, B = .25;
  const mundo = p => p.map(q => [X(q[0]), Z(q[1])]);
  const aristaTipo = (b, i, l) => ARISTAS[b.id]?.[i] || (l < 1 ? 'i' : 'm');

  /** Reparto de una galería: devuelve tramos con inicio y fin en metros a partir del extremo norte. */
  function reparto(clave, L, voltear) { const t = AULAS[clave], total = t.reduce((s, r) => s + r[0], 0); let x = 0; return t.map(r => { const a = x / total * L; x += r[0]; const c = x / total * L; return {tipo: r[1], rotulos: r.slice(2), a: voltear ? L - c : a, b: voltear ? L - a : c}; }); }

  function juntas(z, L, y0, y1, frente, modulo = 6.8, media = true) {
    const n = Math.max(1, Math.round(L / modulo)); for (let j = 1; j < n; j++) z.lamina('Junta_vertical_de_panel', j * L / n, (y0 + y1) / 2, frente + .006, .05, y1 - y0 - .06, 'concreto', JUNTA);
    if (media) z.lamina('Junta_horizontal_de_panel', L / 2, y0 + (y1 - y0) * .5, frente + .005, L - .1, .035, 'concreto', JUNTA);
  }
  /** Banda prefabricada con canto superior claro. */
  function banda(z, L, y0, y1, fondo = .2, frente = .16) {
    z.caja('Banda_prefabricada', L / 2, (y0 + y1) / 2, frente - fondo / 2, L, y1 - y0, fondo, 'concreto', CONCRETO, null, true);
    juntas(z, L, y0, y1, frente);
  }
  /** Galería abierta: corredor retranqueado con muro malva, ventanas altas, puertas con número, luminarias y barandal. */
  function galeria(z, L, b, clave, voltear, {base = false, puertas = true} = {}) {
    const R = HUECO.g, h = b.floors * H, tramos = clave ? reparto(clave, L, voltear) : [];
    for (let k = 1; k < b.floors; k++) {
      z.caja('Losa_de_corredor', L / 2, B + k * H - .16, -R / 2, L, .3, R + .02, 'concreto', SOFITO, null, true);
      banda(z, L, B + k * H - .72, B + k * H + 1.05);
      z.caja('Pasamanos_de_corredor', L / 2, B + k * H + 1.1, .06, L, .06, .1, 'metal', '#8d9391');
    }
    banda(z, L, B + h - .82, B + h + .72, .22, .17);
    z.caja('Plafon_de_corredor', L / 2, B + h - .06, -R / 2, L, .1, R, 'concreto', SOFITO, null, true);
    if (base) { banda(z, L, B, B + 1.12); z.caja('Zocalo_de_piedra', L / 2, B + .2, .2, L, .42, .1, 'piedra', '#6b6862'); }
    const cols = Math.max(2, Math.round(L / 6.9));
    for (let j = 0; j <= cols; j++) { const x = Math.min(Math.max(j * L / cols, .3), L - .3); if (tramos.some(t => t.tipo === 'escalera' && x > t.a - .2 && x < t.b + .2)) continue; z.caja('Columna_de_corredor', x, B + h / 2, -.22, .42, h, .42, 'concreto', '#b7b5ad'); }
    if (!base) for (const [a, c] of vanos(L, tramos)) { // PB abierta hacia el jardín: barandal tubular bajo
      for (let x = a; x <= c + .01; x += Math.max(1.6, (c - a) / Math.max(1, Math.round((c - a) / 1.7)))) z.caja('Poste_de_barandal', Math.min(x, c), B + .5, .02, .06, 1, .06, 'metal', '#7a6d70');
      for (const y of [.35, .68, 1]) z.caja('Tubo_de_barandal', (a + c) / 2, B + y, .02, c - a, .05, .05, 'metal', '#7a6d70');
    }
    for (let k = 0; k < b.floors; k++) {
      const y = B + k * H, f = -R + .03;
      for (const t of tramos.length ? tramos : [{tipo: 'aula', a: 0, b: L, rotulos: []}]) {
        const w = t.b - t.a, c = (t.a + t.b) / 2;
        if (t.tipo === 'escalera') continue;
        z.lamina(k ? 'Muro_malva_de_corredor' : 'Muro_malva_de_PB', c, y + 1.1, f, w - .06, 2.2, 'pintura', k % 2 ? '#a68590' : MALVA);
        z.lamina('Zoclo_de_corredor', c, y + .09, f + .01, w - .06, .16, 'piedra', '#6f6368');
        if (t.tipo === 'aula') {
          z.lamina('Ventana_alta_de_aula', c, y + 2.52, f, w - .5, .6, 'vidrio', VIDRIO);
          for (let j = 1; j < Math.round(w / 1.2); j++) z.lamina('Parteluz_de_ventana_alta', t.a + .25 + j * (w - .5) / Math.round(w / 1.2), y + 2.52, f + .02, .05, .6, 'metal', PERFIL);
          const px = voltear ? t.b - 1.1 : t.a + 1.1;
          if (puertas) { z.caja('Puerta_de_aula', px, y + 1.06, f + .03, 1, 2.1, .06, 'pintura', PUERTA); z.lamina('Mirilla_de_puerta', px, y + 1.5, f + .07, .22, .5, 'vidrio', VIDRIO); z.lamina('Marco_de_puerta', px, y + 2.16, f + .07, 1.12, .07, 'metal', '#5b4a42'); }
          const r = t.rotulos[k]; if (r) { const ancho = Math.max(.62, r.length * .15), rx = voltear ? px - .62 - ancho / 2 : px + .62 + ancho / 2; z.lamina('Placa_de_salon', rx, y + 1.86, f + .025, ancho, .26, 'pintura', PLACA); z.texto('Numero_de_salon', r, rx, y + 1.86, f + .035, .15, 'pintura', '#1d4f70'); }
          if (w > 5) z.lamina('Tablero_de_avisos', voltear ? t.a + 1.5 : t.b - 1.5, y + 1.45, f + .025, 1.5, .9, 'pintura', '#8f6a43');
        } else {
          z.caja('Puerta_de_sanitario', c, y + 1.06, f + .03, Math.min(.85, w - .3), 2.1, .06, 'pintura', '#8b8f92'); z.lamina('Placa_de_sanitario', c, y + 2.4, f + .03, .5, .32, 'pintura', AZUL); z.texto('Letrero_WC', 'WC', c, y + 2.4, f + .04, .16, 'pintura', '#ffffff');
        }
      }
      for (let x = 1.7; x < L; x += 3.4) z.caja('Luminaria_de_corredor', x, y + H - .35, -R * .5, .34, .05, .34, 'pintura', LUZ, null, true);
    }
    const es = tramos.find(t => t.tipo === 'escalera'); if (es) escalera(z, es, b, h);
    return tramos;
  }
  const vanos = (L, tramos) => { const e = tramos.find(t => t.tipo === 'escalera'); return e ? [[.5, e.a - .1], [e.b + .1, L - .5]] : [[.5, L - .5]]; };
  /** Dos tramos por nivel dentro de la caja abierta en el cuerpo; barandal amarillo y muro malva como en la foto oficial. */
  function escalera(z, t, b, h) {
    const w = t.b - t.a, c = (t.a + t.b) / 2, R = HUECO.g, m = (w - .16) / 2, F = 4.6;
    z.lamina('Fondo_de_escalera', c, B + h / 2, -R - F + .02, w, h, 'pintura', '#97767f');
    for (const s of [-1, 1]) z.lamina('Costado_de_escalera', c + s * (w / 2 - .02), B + h / 2, -R - F / 2, F, h, 'pintura', '#a2828c', [0, -s * Math.PI / 2, 0]);
    for (let k = 0; k < b.floors - 1; k++) {
      const y = B + k * H, n = 10, huella = .29, alza = H / 2 / n;
      for (let i = 0; i < n; i++) { z.caja('Escalon_de_subida', c - m / 2 - .04, y + (i + .5) * alza, -R - .2 - i * huella, m, alza * 1.05, huella + .03, 'terracota', i % 2 ? '#a98474' : '#b08b7b', null, true); z.caja('Escalon_de_retorno', c + m / 2 + .04, y + H / 2 + (i + .5) * alza, -R - .2 - (n - 1 - i) * huella, m, alza * 1.05, huella + .03, 'terracota', i % 2 ? '#a98474' : '#b08b7b', null, true); }
      z.caja('Descanso_de_escalera', c, y + H / 2 - .08, -R - F + .75, w, .16, 1.45, 'terracota', '#b9a08f', null, true);
      z.caja('Pasamanos_de_madera', c - w / 2 + .1, y + H / 4 + .95, -R - .2 - n * huella / 2, .07, .12, Math.hypot(n * huella, H / 2), 'pintura', '#d79a2b', [Math.atan2(H / 2, n * huella), 0, 0], true);
      z.caja('Pasamanos_de_madera', c + w / 2 - .1, y + H * .75 + .95, -R - .2 - n * huella / 2, .07, .12, Math.hypot(n * huella, H / 2), 'pintura', '#d79a2b', [-Math.atan2(H / 2, n * huella), 0, 0], true);
    }
    z.caja('Dintel_de_escalera', c, B + H * .93, -R + .05, w, .4, .12, 'pintura', AZUL); z.texto('Rotulo_de_escalera', 'ESCALERA', c, B + H * .93, -R + .13, .2, 'pintura', '#ffffff');
  }
  /** Ventana corrida entre bandas de concreto, con cancelería cada 1,4 m y persianas en algunos paños. */
  function corrida(z, L, b, {alfeizar = 1.15, vidrio = 1.3, semilla = 1, pb = true} = {}) {
    const h = b.floors * H, n = Math.max(2, Math.round((L - .8) / 1.42));
    for (let k = 0; k < b.floors; k++) {
      const y = B + k * H; if (!k && !pb) continue;
      z.caja('Banda_bajo_ventana', L / 2, y + alfeizar / 2 + (k ? -.16 : 0), -.08, L, alfeizar + (k ? .32 : 0), .24, 'concreto', CONCRETO, null, true);
      juntas(z, L, y - (k ? .32 : 0), y + alfeizar, .04, 5.7, false);
      z.caja('Vierteaguas_corrido', L / 2, y + alfeizar + .03, .02, L, .07, .2, 'concreto', CANTO);
      z.lamina('Ventana_corrida', L / 2, y + alfeizar + vidrio / 2 + .05, -.24, L - .5, vidrio, 'vidrio', VIDRIO);
      z.lamina('Travesano_de_ventana', L / 2, y + alfeizar + vidrio * .66, -.2, L - .5, .06, 'metal', PERFIL);
      for (let j = 0; j <= n; j++) { const x = .4 + j * (L - .8) / n; z.caja('Parteluz_de_ventana', x, y + alfeizar + vidrio / 2 + .05, -.19, j % 4 ? .06 : .22, vidrio, .1, j % 4 ? 'metal' : 'concreto', j % 4 ? PERFIL : '#b7b5ad'); if (j < n && (j * 7 + k * 5 + semilla * 3) % 9 < 2) z.lamina('Persiana', x + (L - .8) / n / 2, y + alfeizar + vidrio * .7, -.225, (L - .8) / n - .12, vidrio * .55, 'pintura', '#cbc6b6'); }
      z.caja('Dintel_corrido', L / 2, y + (alfeizar + vidrio + .05 + H - .32) / 2, -.08, L, H - .32 - alfeizar - vidrio - .05 + .02, .24, 'concreto', CONCRETO, null, true);
    }
    banda(z, L, B + h - .34, B + h + .72, .3, .06);
  }
  /** Muro ciego de paneles prefabricados con juntas en retícula. */
  function ciego(z, L, h, {y0 = B, alto = 1.13} = {}) {
    if (L < .8) return; const y1 = B + h + .72;
    z.caja('Muro_de_paneles', L / 2, (y0 + y1) / 2, -.04, L, y1 - y0, .2, 'concreto', CONCRETO);
    for (let y = y0 + alto; y < y1 - .3; y += alto) z.lamina('Hilada_de_panel', L / 2, y, .066, L - .05, .035, 'concreto', JUNTA);
    const n = Math.round(L / 3.1); for (let j = 1; j < n; j++) z.lamina('Junta_de_panel', j * L / n, (y0 + y1) / 2, .067, .04, y1 - y0 - .05, 'concreto', JUNTA);
    z.lamina('Zoclo_de_muro', L / 2, B + .16, .07, L, .32, 'piedra', '#807d76');
  }
  /** Bajada pluvial, reflector y aire acondicionado de muro. */
  function instalaciones(z, L, h, cada = 13.8, minisplit = false) {
    for (let x = 1.2; x < L; x += cada) { z.cilindro('Bajada_pluvial', x, B + h / 2, .17, .055, .055, h, 'metal', '#9b9d98', 6); }
    if (minisplit) for (let x = 5; x < L - 3; x += 9.2) { z.caja('Condensadora_de_muro', x, B + H + .42, .34, .8, .56, .34, 'metal', '#dfe1dd', null, true); z.lamina('Rejilla_de_condensadora', x, B + H + .42, .515, .5, .44, 'metal', '#7d8482'); }
  }
  function totem(z, x, zz, giro, titulo, linea) {
    z.marco(x, 0, zz, giro); z.caja('Totem_de_edificio', 0, 1.35, 0, 1.25, 2.2, .14, 'pintura', AZUL); z.caja('Base_de_totem', 0, .3, 0, 1.4, .2, .4, 'concreto', '#b9b6ab');
    for (const s of [0, Math.PI]) { z.marco(x, 0, zz, giro + s); z.texto('Numero_de_edificio', titulo, 0, 1.75, .075, titulo.length > 2 ? .3 : .75, 'pintura', '#ffffff'); z.lamina('Filete_guinda', 0, 1.18, .076, 1.05, .05, 'pintura', '#7a1f3d'); linea.forEach((t, i) => z.texto('Rango_de_salones', t, 0, .98 - i * .2, .076, .11, 'pintura', '#ffffff')); }
  }

  const NOMBRES = {1: {g: ['23', 'Edificio_1_frente_a_la_explanada'], v: ['24', 'Edificio_1_poniente']}, 2: {g: ['26', 'Edificio_2_frente_a_la_explanada'], v: ['27', 'Edificio_2_oriente']}, 3: {g: ['33', 'Edificio_3_patio'], v: ['35', 'Edificio_3_poniente']}, 4: {g: ['34', 'Edificio_4_patio'], v: ['37', 'Edificio_4_oriente']}, 5: {v: ['40', 'Edificio_5_poniente'], o: ['41', 'Edificio_5_oriente'], s: ['42', 'Edificio_5_sur_y_norte']}, LAB: {p: ['30', 'Laboratorios_poniente'], o: ['31', 'Laboratorios_oriente'], m: ['29', 'Laboratorios_portada']}};

  /** Cuerpo recorrido hacia dentro y fachadas de un edificio de aulas. Devuelve true si se encarga del edificio. */
  function aulas(b, g) {
    if (!ARISTAS[b.id]) return false;
    const h = b.floors * H, p = mundo(b.polygons[0]), n = p.length, largo = i => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]);
    const frente = b.id === 'LAB' ? 6 : -1, tipo = i => i === frente ? 'f' : aristaTipo(b, i, largo(i)), muescas = {};
    const clave = i => b.id === 'LAB' ? (i === 1 ? 'LABP' : 'LABO') : AULAS[b.id] ? b.id : null;
    // El plano empieza en el extremo norte (z menor): se voltea si el origen local de la arista queda al sur.
    const deLado = i => { const nf = normalFuera(p, i), a = p[i], c = p[(i + 1) % n], nx = -(c[1] - a[1]), nz = c[0] - a[0], directo = nx * nf[0] + nz * nf[1] >= 0; const ini = directo ? a : c, fin = directo ? c : a; return {nf, a, c, voltear: ini[1] > fin[1], directo}; };
    for (let i = 0; i < n; i++) if (tipo(i) === 'g' && clave(i)) { const d = deLado(i), t = reparto(clave(i), largo(i), d.voltear).find(t => t.tipo === 'escalera'); if (t) { const L = largo(i); muescas[i] = d.directo ? {desde: t.a, hasta: t.b, fondo: 4.6} : {desde: L - t.b, hasta: L - t.a, fondo: 4.6}; } }
    const cuerpo = recorrer(p, i => tipo(i) === 'f' ? 2.12 : HUECO[tipo(i)] ?? .14, muescas).map(q => [q[0] / data.metersPerPixel + 895, q[1] / data.metersPerPixel + 390]);
    volume(g, cuerpo, B, h, '#a3a29b', b.id + '_cuerpo_0');
    volume(g, b.polygons[0], h + B, .18, roofColor(b), b.id + '_cubierta');
    const abiertas = {}, abrir = (k, evidencia, fuente) => abiertas[k[0]] ||= taller.zona(k[0], k[1], g, {evidencia, fuente});
    const N = NOMBRES[b.id];
    for (let i = 0; i < n; i++) {
      const t = tipo(i), L = largo(i), d = deLado(i); if (t === 'f' || t === 'i' || L < .6) continue;
      if (t === 'g') {
        const z = abrir(b.id === 'LAB' ? (i === 1 ? N.p : N.o) : N.g, 'documentada', PLANOS + ' (salones, sanitarios y escaleras); ' + FLICKR + ' (bandas de concreto, corredor malva, puertas)');
        z.arista(d.a, d.c, d.nf); galeria(z, L, b, clave(i), d.voltear, {base: b.id === 'LAB'});
        z.arista(d.a, d.c, d.nf); instalaciones(z, L, h, 20.7);
      } else if (t === 'v') {
        const k = b.id === '5' ? (i === 9 ? N.v : i === 3 ? N.o : N.s) : N.v;
        const z = abrir(k, b.id === '5' ? 'ilustrativa' : 'documentada', b.id === '5' ? PLANOS + ' (seis salones por lado y nivel); comunicado IPN 066/2022 (tres plantas). Acabado exterior ilustrativo' : PLAN2020 + ', p. 28 (bandas de concreto y ventana corrida del lado oriente)');
        z.arista(d.a, d.c, d.nf); corrida(z, L, b, {semilla: i + b.id.charCodeAt(0), ...(b.id === '5' ? {alfeizar: 1.45, vidrio: 1.05} : {})});
        if (b.id === '5') { const m = 6; for (let j = 0; j <= m; j++) z.caja('Pilastra_de_modulo_5', Math.min(Math.max(j * L / m, .3), L - .3), B + h / 2 + .3, .07, .5, h + .7, .22, 'terracota', '#9a5a48'); }
        else instalaciones(z, L, h, 13.8, true);
      } else {
        const k = N.m || (b.id === '5' ? N.s : b.id === '3' ? ['36', 'Testeros_3_y_4'] : b.id === '4' ? ['36', 'Testeros_3_y_4'] : N.g);
        const z = abrir(k, 'documentada', FLICKR + ' (testeros ciegos de panel de concreto con juntas)');
        z.arista(d.a, d.c, d.nf); ciego(z, L, h);
      }
    }
    // Rótulo grande del edificio en el testero más visible.
    const rot = {1: [12, 'EDIFICIO 1'], 2: [12, 'EDIFICIO 2'], 3: [3, 'EDIFICIO 3'], 4: [4, 'EDIFICIO 4'], 5: [1, ''], LAB: [2, '']}[b.id];
    if (rot[1]) { const i = rot[0], d = deLado(i), z = Object.values(abiertas).at(-1); z.arista(d.a, d.c, d.nf); z.texto('Rotulo_de_edificio', rot[1], largo(i) / 2, B + h - .6, .09, .95, 'pintura', AZUL); }
    for (const z of Object.values(abiertas)) z.cerrar();
    azotea(b, g, p, h);
    return true;
  }

  /** Azotea: impermeabilizante en franjas, juntas, registros, ductos y tinacos propios de cada edificio. */
  function azotea(b, g, p, h) {
    const k = {1: ['25', 'Azoteas_1_y_2'], 2: ['25', 'Azoteas_1_y_2'], 3: ['38', 'Azoteas_3_y_4'], 4: ['38', 'Azoteas_3_y_4'], 5: ['43', 'Azotea_5'], LAB: ['32', 'Azotea_Laboratorios'], GOB: ['16', 'Azoteas_Gobierno_y_Auditorio'], AUD: ['16', 'Azoteas_Gobierno_y_Auditorio']}[b.id]; if (!k) return;
    const z = taller.zona(k[0], k[1] + '_' + b.id, g, {evidencia: 'ilustrativa', fuente: PLAN2020 + ', p. 25 (color de cubierta); reparto de juntas, tinacos y ductos ilustrativo'});
    const y = B + h + .18, i = p.map((a, j) => [j, Math.hypot(p[(j + 1) % p.length][0] - a[0], p[(j + 1) % p.length][1] - a[1])]).sort((a, c) => c[1] - a[1])[0][0];
    const a = p[i], c = p[(i + 1) % p.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]), nf = normalFuera(p, i), giro = -Math.atan2(c[1] - a[1], c[0] - a[0]), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L;
    const dentro = (x, q) => { let v = false; for (let m = 0, j = p.length - 1; m < p.length; j = m++) { const s = p[m], t = p[j]; if ((s[1] > q) !== (t[1] > q) && x < (t[0] - s[0]) * (q - s[1]) / (t[1] - s[1]) + s[0]) v = !v; } return v; };
    const claro = roofClaro(b), oscuro = roofOscuro(b);
    const enLocal = (s, d) => [a[0] + ux * s - nf[0] * d, a[1] + uz * s - nf[1] * d];
    const fondoEn = s => { let d = 1; while (d < 40 && dentro(...enLocal(s, d))) d += .5; return d - .5; };
    z.marco();
    // Franjas de rodillo y juntas transversales.
    for (let s = 1.1; s < L - 1; s += 1.1) { const f = fondoEn(s) - 1.1; if (f < 2) continue; const [x, q] = enLocal(s, .5 + f / 2), junta = Math.round(s / 1.1) % 6 === 0; z.losa(junta ? 'Junta_de_azotea' : 'Traslape_de_impermeabilizante', x, y + .012, q, junta ? .16 : .05, f, 'azotea', junta ? oscuro : claro, giro); }
    const equipos = equiposObservados();
    if (b.id === 'LAB') { const c = data.skylight; for (let k = 0; k <= 8; k++) equipos.push([X(c.a[0] + (c.b[0] - c.a[0]) * k / 8), Z(c.a[1] + (c.b[1] - c.a[1]) * k / 8), 6.6]); }
    const pon = (s, d, f) => { const [x, q] = enLocal(s, d); if (equipos.some(e => Math.hypot(e[0] - x, e[1] - q) < e[2] + 1.2)) return; if (![[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].every(([m, r]) => dentro(x + m, q + r))) return; z.marco(x, y, q, giro); f(); z.marco(); };
    const ancho = fondoEn(L / 2), tinacos = {1: 4, 2: 4, 3: 4, 4: 4, 5: 3, LAB: 2, GOB: 3, AUD: 0}[b.id];
    for (let j = 0; j < tinacos; j++) pon(L * .93 - j * 1.75, Math.min(3, ancho / 2), () => { z.caja('Base_de_tinaco', 0, .22, 0, 1.5, .44, 1.5, 'concreto', '#a7a59c'); z.cilindro('Tinaco', 0, 1.02, 0, .56, .6, 1.15, 'pintura', '#23282b', 12); z.cilindro('Tapa_de_tinaco', 0, 1.68, 0, .2, .52, .2, 'pintura', '#2d3235', 12); });
    for (let s = 6; s < L - 8; s += b.id === 'LAB' ? 11 : 8.6) pon(s, ancho * .5, () => { z.cilindro('Extractor_eolico', 0, .3, 0, .16, .16, .6, 'metal', '#c9ccc8', 8); z.bola('Turbina_de_extractor', 0, .72, 0, .3, .26, .3, 'metal', '#d9dbd7'); });
    pon(L * .2, ancho * .3, () => { z.caja('Tuberia_de_azotea', 0, .2, 0, 2.2, .1, .1, 'metal', '#7f8583'); });
    if (b.id !== 'AUD') for (let s = 3; s < L - 3; s += 3.5) pon(s, 1.9, () => { z.caja('Tubo_hidraulico', 0, .16, 0, 3.5, .08, .08, 'metal', '#8b918f'); z.caja('Apoyo_de_tubo', 0, .06, 0, .18, .12, .25, 'concreto', '#b5b3aa'); });
    pon(L * .5, 1.7, () => { z.cilindro('Antena_de_azotea', 0, 1.6, 0, .03, .05, 3.2, 'metal', '#b5bab8', 6); for (const q of [2.4, 2.8, 3.1]) z.caja('Varilla_de_antena', 0, q, 0, 1.1 - (q - 2.4), .03, .03, 'metal', '#b5bab8'); });
    for (const s of [.04, .96]) pon(L * s + (s < .5 ? 1.5 : -1.5), 1.6, () => { z.caja('Reflector_de_azotea', 0, .85, 0, .45, .32, .2, 'metal', NEGRO, [.4, 0, 0]); z.caja('Poste_de_reflector', 0, .4, 0, .08, .8, .08, 'metal', '#8b918f'); });
    z.cerrar();
  }
  const mezcla = (b, f) => { const h = roofColor(b), v = [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f)))); return '#' + v.map(x => x.toString(16).padStart(2, '0')).join(''); };
  const roofClaro = b => mezcla(b, 1.12), roofOscuro = b => mezcla(b, .68);

  /** Gobierno: PB retranqueada con columnas, piso alto de concreto con ventana corrida y patio acristalado. */
  function gobierno(b, g) {
    const h = b.floors * H, polis = b.polygons.map(mundo);
    const zonas = [['12', 'Gobierno_norte'], ['13', 'Gobierno_oriente'], ['14', 'Gobierno_frente_a_la_explanada'], ['11', 'Gobierno_poniente']], patio = taller.zona('15', 'Patio_de_Gobierno', g, {evidencia: 'documentada', fuente: PLANOS + ' (patio, elevador, escaleras y oficinas); mobiliario ilustrativo'});
    polis.forEach((p, k) => {
      const dist = (o, i) => i => i === 0 ? o : i === 2 ? .3 : 0;
      const px = q => q.map(c => [c[0] / data.metersPerPixel + 895, c[1] / data.metersPerPixel + 390]), frente = k === 2;
      volume(g, px(recorrer(p, dist(frente ? 1.55 : 1.5))), B, H, '#a3a29b', 'GOB_cuerpo_PB_' + k); volume(g, px(recorrer(p, dist(frente ? 1.55 : .32))), B + H, H, '#a3a29b', 'GOB_cuerpo_P1_' + k);
      volume(g, b.polygons[k], h + B, .18, roofColor(b), 'GOB_cubierta');
      const nf = normalFuera(p, 0), L = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
      const z = taller.zona(zonas[k][0], zonas[k][1], g, {evidencia: 'documentada', fuente: PLAN2020 + ', pp. 27–28 (paneles de concreto, ventana corrida y PB remetida); ' + PLANOS});
      if (!frente) {
        z.arista(p[0], p[1], nf);
        z.caja('Losa_volada_de_P1', L / 2, B + H - .16, -.7, L, .32, 1.5, 'concreto', SOFITO, null, true);
        banda(z, L, B + H - .5, B + H + 1.05, .34, .04); z.lamina('Ventana_corrida_de_Gobierno', L / 2, B + H + 1.72, -.24, L - .4, 1.32, 'vidrio', VIDRIO);
        const n = Math.round(L / 1.5); for (let j = 0; j <= n; j++) z.caja('Parteluz_de_Gobierno', .25 + j * (L - .5) / n, B + H + 1.72, -.17, .07, 1.32, .12, 'metal', PERFIL);
        z.lamina('Travesano_de_Gobierno', L / 2, B + H + 2.0, -.2, L - .4, .06, 'metal', PERFIL);
        banda(z, L, B + H + 2.38, B + h + .78, .34, .04);
        const c = Math.round(L / 6.1); for (let j = 0; j <= c; j++) z.caja('Columna_de_Gobierno', Math.min(Math.max(j * L / c, .35), L - .35), B + (H - .4) / 2, -.35, .5, H - .4, .5, 'concreto', '#b7b5ad');
        const rot = {0: [['LOBBY', 1], ['GESTIÓN ESCOLAR', 0]], 1: [['BIBLIOTECA', 1]], 3: [['SERVICIOS DE SALUD', 1], ['GESTIÓN ESCOLAR', 0], ['BIBLIOTECA', 0]]}[k];
        for (let j = 0; j < c; j++) { const a = j * L / c + .3, w = L / c - .6, m = a + w / 2, puerta = j % 3 === 1; z.lamina('Cancel_de_PB_Gobierno', m, B + 1.45, -1.46, w, 2.7, 'vidrio', '#3b5058'); for (let s = 0; s <= 4; s++) z.lamina('Montante_de_cancel', a + s * w / 4, B + 1.45, -1.44, .06, 2.7, 'metal', PERFIL); z.lamina('Antepecho_de_cancel', m, B + .42, -1.45, w, .8, 'concreto', '#aaa79e'); if (puerta) { z.caja('Puerta_de_cristal', m, B + 1.1, -1.4, 1.7, 2.2, .06, 'vidrio', '#24343a'); z.lamina('Jaladera', m, B + 1.1, -1.35, .05, .6, 'metal', '#d5d9d6'); z.caja('Escalon_de_acceso', m, B + .08, -1.05, 2.2, .16, .7, 'concreto', '#b9b6ab'); } }
        rot.forEach(([t], j) => { const m = (j + .5) * L / rot.length; z.lamina('Fondo_de_rotulo', m, B + H + .28, .05, t.length * .42 + .5, .62, 'pintura', '#0c5a83'); z.texto('Rotulo_de_servicio', t, m, B + H + .28, .06, .4, 'pintura', '#ffffff'); });
        for (let x = 3; x < L; x += 6.1) z.caja('Luminaria_bajo_losa', x, B + H - .36, -.8, .9, .05, .22, 'pintura', LUZ, null, true);
        instalaciones(z, L, h, 18);
      } else frenteGobierno(z, p, nf, L, h);
      z.cerrar();
      // Hacia el patio: corredor acristalado en los dos niveles.
      const np = normalFuera(p, 2), Lp = Math.hypot(p[3][0] - p[2][0], p[3][1] - p[2][1]); patio.arista(p[2], p[3], np);
      for (const f of [0, 1]) { const y = B + f * H; patio.lamina('Cancel_de_patio', Lp / 2, y + 1.6, -.2, Lp - .3, 2.5, 'vidrio', '#445a60'); for (let s = 0; s <= Math.round(Lp / 1.6); s++) patio.lamina('Montante_de_patio', .15 + s * (Lp - .3) / Math.round(Lp / 1.6), y + 1.6, -.18, .07, 2.5, 'metal', '#d5d9d6'); patio.caja('Trabe_de_patio', Lp / 2, y + H - .22, -.05, Lp, .5, .3, 'concreto', CONCRETO, null, true); }
      patio.caja('Barandal_de_patio', Lp / 2, B + H + 1, .06, Lp, .06, .06, 'metal', NEGRO); patio.caja('Pretil_de_patio', Lp / 2, B + h + .35, -.05, Lp, .75, .3, 'concreto', CONCRETO);
      azotea({...b, id: k === 0 || k === 2 ? 'GOB' : 'GOB'}, g, p, h);
    });
    // Suelo y mobiliario del patio.
    const q = polis.map(p => p[3]), cx = q.reduce((s, c) => s + c[0] / 4, 0), cz = q.reduce((s, c) => s + c[1] / 4, 0);
    patio.marco(); const anillo = [polis[0][3], polis[0][2], polis[1][3], polis[2][3]];
    patio.poligono('Piso_de_patio', anillo, .27, 'concreto', '#bfb6a4');
    patio.marco(cx, 0, cz, data.campusYaw);
    for (let i = -5; i <= 5; i++) { patio.losa('Junta_de_piso', i * 1.35, .285, 0, .05, 13, 'concreto', '#a59c8a'); patio.losa('Junta_de_piso', 0, .285, i * 1.35, 13, .05, 'concreto', '#a59c8a'); }
    patio.cilindro('Fuente_circular_brocal', 0, .5, 0, 1.55, 1.6, .5, 'concreto', '#cfccc1', 20); patio.cilindro('Espejo_de_agua', 0, .76, 0, 1.3, 1.3, .04, 'vidrio', '#4f7f8f', 20); patio.cilindro('Pedestal_central', 0, 1.1, 0, .18, .3, .7, 'concreto', '#d8d5ca', 10);
    for (const [x, zz] of [[-4.6, -4.4], [4.6, -4.4], [-4.6, 4.4], [4.6, 4.4]]) { patio.caja('Jardinera_de_patio', x, .5, zz, 2.2, .5, 2.2, 'concreto', '#cfccc1'); patio.caja('Tierra_de_jardinera', x, .77, zz, 1.9, .06, 1.9, 'terracota', '#6d5a43'); for (const s of [0, 1, 2]) patio.bola('Arbusto_de_patio', x + Math.sin(s * 2.1) * .5, 1.15, zz + Math.cos(s * 2.1) * .5, .55, .6, .55, 'follaje', ['#4c7a43', '#5d8a4c', '#3f6b3b'][s], s + x); }
    for (const s of [-1, 1]) { patio.caja('Asiento_de_patio', s * 3.1, .7, 0, .45, .1, 2, 'terracota', '#9b6b45'); for (const t of [-.8, .8]) patio.caja('Pata_de_banca', s * 3.1, .48, t, .4, .4, .1, 'metal', NEGRO); }
    patio.cerrar();
  }
  function frenteGobierno(z, p, nf, L, h) { // se suma al frente ya documentado en architecture.js (publicFront)
    z.arista(p[0], p[1], nf);
    banda(z, L, B + h - .1, B + h + .78, .3, .06);
    for (const [t, x] of [['BIBLIOTECA', .22], ['EDIFICIO DE GOBIERNO', .72]]) { z.texto('Rotulo_de_frente', t, x * L, B + h * .52, .07, .55, 'pintura', '#4b5558'); }
    const c = 7; for (let j = 0; j <= c; j++) z.caja('Columna_de_portico', Math.min(Math.max(j * L / c, .4), L - .4), B + h * .21, .1, .5, h * .42, .5, 'concreto', '#d3d1c8');
    z.caja('Cajero_automatico', L * .37, B + 1.1, -.55, 1.6, 2.2, .5, 'pintura', '#0f3f86'); z.lamina('Pantalla_de_cajero', L * .37, B + 1.35, -.29, .7, .5, 'vidrio', '#9ec3dd'); z.texto('Letrero_de_cajero', 'CAJERO', L * .37, B + 1.95, -.285, .22, 'pintura', '#ffffff');
    for (const s of [-1, 1]) for (const y of [.55, .95]) z.caja('Pasamanos_de_escalera_principal', L * .49 + s * 2.2, B + y + .35, .75, .06, .06, 1.6, 'metal', '#8d9391', [.55, 0, 0]);
    for (let x = 3.2; x < L; x += 6.4) z.caja('Luminaria_de_portico', x, B + h * .425, -.4, .9, .05, .24, 'pintura', LUZ, null, true);
  }

  /** Auditorio: paño ciego de paneles claros, marquesina de acceso y salida de emergencia. */
  function auditorio(b, g) {
    const h = b.floors * H + .0, p = mundo(b.polygons[0]), n = p.length;
    volume(g, recorrer(p, () => .14).map(q => [q[0] / data.metersPerPixel + 895, q[1] / data.metersPerPixel + 390]), B, h, '#b8b6ac', 'AUD_cuerpo_0'); volume(g, b.polygons[0], h + B, .18, roofColor(b), 'AUD_cubierta');
    const z = taller.zona('09', 'Auditorio', g, {evidencia: 'documentada', fuente: 'Comunicado IPN 194/2019 y croquis ICPC 2026 (volumen ciego junto a Gobierno); marquesina, puertas y rótulo ilustrativos'});
    for (let i = 0; i < n; i++) { const L = Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]), nf = normalFuera(p, i); if (L < .8) continue; z.arista(p[i], p[(i + 1) % n], nf); ciego(z, L, h);
      if (i === 1) { z.texto('Rotulo_de_Auditorio', 'AUDITORIO', L * .5, B + 2.95, .09, .75, 'pintura', '#4b5558'); for (const x of [.12, .88]) { z.caja('Puerta_de_emergencia', L * x, B + 1.1, .1, 1.8, 2.2, .08, 'pintura', '#7b2230'); z.lamina('Barra_antipanico', L * x, B + 1.05, .15, 1.5, .08, 'metal', '#d5d9d6'); z.caja('Marquesina', L * x, B + 2.5, .6, 2.6, .14, 1.2, 'concreto', CANTO, null, true); z.caja('Escalon_de_auditorio', L * x, .32, .55, 2.4, .16, .9, 'concreto', '#b9b6ab'); } for (let x = 4; x < L - 3; x += 4.6) { z.caja('Costilla_de_concreto', x, B + h / 2 + .3, .12, .22, h + .5, .2, 'concreto', '#d0cec4'); } }
      if (i === 0) { z.caja('Puerta_de_camerino', L * .5, B + 1.05, .09, 1, 2.1, .06, 'pintura', '#5e6466'); } }
    z.cerrar(); azotea(b, g, p, h);
  }

  /** Tótems con el número del edificio y el rango de salones que da el plano. */
  function totems() {
    const z = taller.zona('22', 'Totems_de_edificio', padreExterior, {evidencia: 'documentada', fuente: PLANOS + ' (rangos de salones); posición y diseño del tótem ilustrativos'}), y = data.campusYaw;
    for (const t of [[-22.2, -46.6, '1', ['1001–1007', '1101–1107', '1201–1207']], [31.6, -21.8, '2', ['2001–2007', '2101–2107', '2201–2207']], [-41.2, 5.2, '3', ['1008–1014', '1108–1114', '1208–1214']], [2.6, 32.8, '4', ['2008–2012', '2108–2113', '2208–2213']], [-10.2, 56.8, '5', ['3008–3213', '4008–4213']], [-20.8, -13.6, 'LAB', ['LABORATORIOS', 'CUBÍCULOS']]]) totem(z, t[0], t[1], y, t[2], t[3]);
    z.cerrar();
  }
  let padreExterior = null;
  return {aulas, gobierno, auditorio, totems, exterior: p => { padreExterior = p; }};
}
