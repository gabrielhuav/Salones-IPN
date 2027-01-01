// detalle-edificios.js · Fachadas, testeros, escaleras, rótulos y azoteas de los edificios de ESCOM (zonas 9, 12–16, 23–44).
// Fuentes: planos oficiales ESCOM 2022 (salones, sanitarios y escaleras por nivel), Plan integral de regreso 2020 (pp. 26–29),
// Memoria IPN 2023 y fotografías públicas CC BY-NC-SA de Flickr consultadas sin copiarlas (maph65 2014, c0d1g0 2005, Vicfredboy y
// kahuazama 2011). Alturas de banda, despiece, equipo y mobiliario son proporciones leídas en foto, sin medida de campo.
import {equiposObservados} from 'fachadas-vista';
import {BASE_ROUTES} from 'route-data';
import {ARISTAS, HUECO, PASOS, PASO_LAB, JUNTA_PB, normalFuera, recorrer, restar, reparto, cajaEscalera, cortesDe, ladoDe} from 'interiores-escom';
import {INTERIORES} from 'plantas-interiores';
export {normalFuera};
const CONCRETO = '#c3c1b8', JUNTA = '#94928a', CANTO = '#d4d2c9', SOFITO = '#ecebe6', MALVA = '#8a638c', VIDRIO = '#2f434b', PERFIL = '#b9c0bd', PUERTA = '#d89a20', LUZ = '#fff4cf', NEGRO = '#33383a', PLACA = '#f1efe6', AZUL = '#1f5f86', GRIS = '#8d9391';
const BLANCO_5 = '#efeee9';
const PLANOS = 'Planos oficiales ESCOM 2022', FLICKR = 'fotos públicas de Flickr (2005–2014)', PLAN2020 = 'Plan integral de regreso ESCOM 2020';

/** Bandas del Edificio 5: voladizo (m) y vano del antepecho sur donde llega la rampa [x0, x1], desde el extremo poniente del frente. */
const VUELO_5 = .5;
export const RAMPA_5 = {vano: [3.4, 5.9], baja: 16.6};
/** Tramo [x0, x1] de la arista a–c (x desde a) que cae en la franja del paso; null si no la cruza. */
function cruzar(paso, a, c) {
  if (!paso) return null; const l = Math.hypot(paso.b[0] - paso.a[0], paso.b[1] - paso.a[1]), ux = (paso.b[0] - paso.a[0]) / l, uz = (paso.b[1] - paso.a[1]) / l, L = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const f = q => -(q[0] - paso.a[0]) * uz + (q[1] - paso.a[1]) * ux, g = q => (q[0] - paso.a[0]) * ux + (q[1] - paso.a[1]) * uz, f0 = f(a), f1 = f(c); if (Math.abs(f1 - f0) < .2 * L) return null;
  let x0 = (-paso.ancho / 2 - f0) / (f1 - f0) * L, x1 = (paso.ancho / 2 - f0) / (f1 - f0) * L; if (x0 > x1) [x0, x1] = [x1, x0]; if (x1 < .3 || x0 > L - .3) return null;
  const t = Math.min(Math.max((x0 + x1) / 2, 0), L) / L, h = g([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); return h < -.5 || h > l + .5 ? null : [Math.max(0, x0), Math.min(L, x1), h];
}
/** Posiciones (m desde a) de los nodos de entrada de la red a menos de 2,2 m de la arista. */
const entradas = (a, c) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L; return BASE_ROUTES.nodos.filter(n => n.tipo === 'entrada').map(n => [(n.x - a[0]) * ux + (n.z - a[1]) * uz, Math.abs((n.x - a[0]) * uz - (n.z - a[1]) * ux)]).filter(([t, d]) => t > .5 && t < L - .5 && d < 2.2).map(t => t[0]); };

const NODO = new Map(BASE_ROUTES.nodos.map(n => [n.id, n])), TRAMOS = BASE_ROUTES.aristas.map(e => [NODO.get(e.de), NODO.get(e.a)]).filter(t => t[0] && t[1]);
const aRuta = (x, z) => Math.min(...TRAMOS.map(([a, b]) => { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a.x - t * dx, z - a.z - t * dz); }));
/** Puntos (m desde a) donde un tramo de la red cruza la arista: ahí no va murete ni barandal. */
const cruces = (a, c) => { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), ex = c[0] - a[0], ez = c[1] - a[1]; return TRAMOS.flatMap(([p, q]) => { const dx = q.x - p.x, dz = q.z - p.z, det = dx * ez - dz * ex; if (Math.abs(det) < .15 * L * Math.hypot(dx, dz)) return []; const t = ((a[0] - p.x) * ez - (a[1] - p.z) * ex) / det, u = ((a[0] - p.x) * dz - (a[1] - p.z) * dx) / det; return t > -.02 && t < 1.02 && u > -.01 && u < 1.01 ? [u * L] : []; }); };

export function crearDetalleEdificios({taller, data, X, Z, volume, box, roofColor}) {
  const H = data.storeyHeight, B = .25;
  const mundo = p => p.map(q => [X(q[0]), Z(q[1])]);
  const aristaTipo = (b, i, l) => ARISTAS[b.id]?.[i] || (l < 1 ? 'i' : 'm');

  /** Tramos [x0, x1] de la arista a–c donde un puente termina sobre la fachada. */
  const llegadas = (a, c) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l; return data.bridges.flatMap(r => [r.a, r.b].map(p => [X(p[0]) - a[0], Z(p[1]) - a[1]]).filter(([x, y]) => Math.abs(x * uz - y * ux) < .15 && x * ux + y * uz > r.width / 2 && x * ux + y * uz < l - r.width / 2).map(([x, y]) => [x * ux + y * uz - r.width / 2, x * ux + y * uz + r.width / 2])); };

  function juntas(z, L, y0, y1, frente, modulo = 6.8, media = true) {
    const n = Math.max(1, Math.round(L / modulo)); for (let j = 1; j < n; j++) z.lamina('Junta_vertical_de_panel', j * L / n, (y0 + y1) / 2, frente + .006, .05, y1 - y0 - .06, 'concreto', JUNTA);
    if (media) z.lamina('Junta_horizontal_de_panel', L / 2, y0 + (y1 - y0) * .5, frente + .005, L - .1, .035, 'concreto', JUNTA);
  }
  /** Banda prefabricada con canto superior claro. */
  function banda(z, L, y0, y1, fondo = .2, frente = .16) {
    z.caja('Banda_prefabricada', L / 2, (y0 + y1) / 2, frente - fondo / 2, L, y1 - y0, fondo, 'concreto', CONCRETO, null, true);
    juntas(z, L, y0, y1, frente);
  }
  const huecosDe = puertas => puertas.map(p => [p - .5, p + .5]);
  /** Puerta de salón abierta hacia dentro: marco y hoja ocre. `cara` es la z del paño exterior del muro. */
  function puertaAbierta(z, x, y, cara, bisagra = 1, color = PUERTA) {
    const a = 1.25, dx = -bisagra * Math.cos(a), dz = -Math.sin(a), hx = x + bisagra * .47, hz = cara - .12;
    z.caja('Puerta_de_aula', hx + dx * .47, y + 1.04, hz + dz * .47, .94, 2.06, .05, 'pintura', color, [0, Math.atan2(-dz, dx), 0]);
    for (const s of [-1, 1]) z.caja('Marco_de_puerta', x + s * .53, y + 1.07, cara - .06, .08, 2.14, .2, 'pintura', color);
    z.caja('Marco_de_puerta', x, y + 2.15, cara - .06, 1.14, .08, .2, 'pintura', color, null, true);
  }
  /** Paño de muro [x0, x1] con vanos de puerta; con `ventana` deja una franja alta de vidrio. */
  function panio(z, x0, x1, eje, puertas, y, alto, color, {ventana = false, grueso = .14} = {}) {
    const caja = (n, a, c, d, e, g = grueso, cl = 'pintura', co = color) => z.caja(n, (a + c) / 2, y + (d + e) / 2, eje, c - a, e - d, g, cl, co, null, d > .5);
    for (const [a, c] of restar(x0, x1, huecosDe(puertas))) caja('Muro_interior', a, c, 0, 2.2);
    for (const p of puertas) caja('Cabezal_de_puerta', p - .5, p + .5, 2.1, 2.2);
    if (ventana) { caja('Vidrio_alto', x0, x1, 2.2, 2.84, .04, 'vidrio', '#7f979d'); caja('Muro_interior', x0, x1, 2.84, alto); } else caja('Muro_interior', x0, x1, 2.2, alto);
  }
  const cortar = (l, a, c) => l.map(([p, q]) => [Math.max(p, a), Math.min(q, c)]).filter(([p, q]) => q - p > .25);
  /** Galería abierta: corredor retranqueado con muro malva, ventanas altas, puertas con número, luminarias y barandal. */
  function galeria(z, L, b, clave, voltear, {base = false, pasos = [], accesos = [], puentes = [], muros = []} = {}) {
    const R = HUECO.g, h = b.floors * H, tramos = clave ? reparto(clave, L, voltear) : [];
    for (let k = 1; k < b.floors; k++) {
      z.caja('Losa_de_corredor', L / 2, B + k * H - .16, -R / 2, L, .3, R + .02, 'concreto', SOFITO, null, true);
      if (!puentes.length) { banda(z, L, B + k * H - .72, B + k * H + 1.05); continue; }
      // Donde llega un puente la banda baja hasta la losa y queda un umbral a paño (sin barandal metálico encima).
      const y0 = B + k * H, tramo = (a, c, d, e) => z.caja('Banda_prefabricada', (a + c) / 2, (d + e) / 2, .06, c - a, e - d, .2, 'concreto', CONCRETO, null, true);
      for (const [a, c] of restar(0, L, puentes)) { tramo(a, c, y0 - .72, y0 + 1.05); z.lamina('Junta_horizontal_de_panel', (a + c) / 2, y0 + .165, .165, c - a - .1, .035, 'concreto', JUNTA); const n = Math.max(1, Math.round((c - a) / 6.8)); for (let j = 1; j < n; j++) z.lamina('Junta_vertical_de_panel', a + j * (c - a) / n, y0 + .165, .166, .05, 1.71, 'concreto', JUNTA); }
      for (const [a, c] of puentes) { tramo(a, c, y0 - .72, y0 - .17); z.caja('Umbral_de_puente', (a + c) / 2, y0 - .02, 0, c - a, .19, .3, 'concreto', '#a7a59c', null, true); }
    }
    banda(z, L, B + h - .82, B + h + .72, .22, .17);
    z.caja('Plafon_de_corredor', L / 2, B + h - .06, -R / 2, L, .1, R, 'concreto', SOFITO, null, true);
    const abiertos = [...pasos, ...accesos.map(t => [t - 1.5, t + 1.5])];
    z.caja('Piso_de_corredor', L / 2, .18, -R / 2, L, .24, R, 'concreto', '#b9ab9b');
    for (let x = 1.2; x < L; x += 1.2) z.losa('Junta_piso_corredor', x, .305, -R / 2, .035, R - .1, 'concreto', '#958b80');
    for (let k = 1; k < b.floors; k++) for (let x = 1.2; x < L; x += 1.2) z.losa('Junta_piso_corredor', x, B + k * H - .005, -R / 2, .035, R - .1, 'concreto', '#c8c6be');
    if (base) for (const [a, c] of restar(0, L, abiertos)) { z.caja('Banda_prefabricada', (a + c) / 2, B + .56, .06, c - a, 1.12, .2, 'concreto', CONCRETO, null, true); z.caja('Zocalo_de_piedra', (a + c) / 2, B + .2, .2, c - a, .42, .1, 'piedra', '#6b6862'); }
    const cols = Math.max(2, Math.round(L / 6.9));
    for (let j = 0; j <= cols; j++) { const x = Math.min(Math.max(j * L / cols, .3), L - .3); if (tramos.some(t => t.tipo === 'escalera' && x > t.a - .2 && x < t.b + .2) || abiertos.some(t => x > t[0] - .3 && x < t[1] + .3)) continue; z.caja('Columna_de_corredor', x, B + h / 2, -.42, .42, h, .42, 'concreto', '#b7b5ad'); }
    if (!base) for (const [a, c] of vanos(L, tramos).flatMap(([a, c]) => restar(a, c, abiertos)).filter(([a, c]) => c - a > 2.6)) { // PB abierta hacia el jardín: guarnición amarilla continua (Fase 4)
      z.caja('Guarnicion_amarilla_PB', (a + c) / 2, B + .04, -.06, c - a, .12, .16, 'pintura', '#e0b93a', null, true);
    }
    for (let k = 0; k < b.floors; k++) {
      const y = B + k * H, f = -R + .03, alto = k === b.floors - 1 ? H : H - .3, mk = muros[k] || [], bajos = mk.flatMap(m => restar(m.x0, m.x1, huecosDe(m.vanos))), altos = mk.map(m => [m.x0, m.x1]);
      let nAula = 0;
      for (const m of mk) panio(z, m.x0, m.x1, -R - .08, m.vanos, y, alto, '#cdb9c4', {ventana: true});
      for (const t of tramos.length ? tramos : [{tipo: 'aula', a: 0, b: L, rotulos: []}]) {
        const w = t.b - t.a, c = (t.a + t.b) / 2;
        if (t.tipo === 'escalera') continue;
        const partes = cortar(bajos, t.a, t.b), cabe = (x, m) => mk.some(q => x - m > q.x0 - .4 && x + m < q.x1 + .4), px = mk.flatMap(m => m.vanos).find(x => x > t.a && x < t.b);
        for (const [p0, p1] of partes) { z.lamina(k ? 'Muro_malva_de_corredor' : 'Muro_malva_de_PB', (p0 + p1) / 2, y + 1.1, f, p1 - p0 - .06, 2.2, 'pintura', k % 2 ? '#825c84' : MALVA); z.lamina('Zoclo_de_corredor', (p0 + p1) / 2, y + .09, f + .01, p1 - p0 - .06, .16, 'piedra', '#6f6368'); }
        if (t.tipo === 'aula') {
          nAula++;
          for (const [p0, p1] of cortar(altos, t.a, t.b)) { z.lamina('Fondo_interior_aula', (p0 + p1) / 2, y + 2.52, f - .02, p1 - p0 - .5, .6, 'pintura', '#d7d3c4'); z.lamina('Ventana_alta_de_aula', (p0 + p1) / 2, y + 2.52, f, p1 - p0 - .5, .6, 'vidrio', VIDRIO); const n = Math.round((p1 - p0) / 1.2); for (let j = 1; j < n; j++) z.lamina('Parteluz_de_ventana_alta', p0 + .25 + j * (p1 - p0 - .5) / n, y + 2.52, f + .02, .05, .6, 'metal', PERFIL); }
          if (px === undefined) continue;
          puertaAbierta(z, px, y, -R, voltear ? 1 : -1);
          const r = t.rotulos[k]; if (r) { const ancho = Math.max(.62, r.length * .15), rx = voltear ? px - .62 - ancho / 2 : px + .62 + ancho / 2; z.lamina('Placa_de_salon', rx, y + 1.86, f + .025, ancho, .26, 'pintura', PLACA); z.texto('Numero_de_salon', r, rx, y + 1.86, f + .035, .15, 'pintura', '#1d4f70'); }
          if (nAula % 2 === 1 && w > 4.2) { const ex = voltear ? t.a + .55 : t.b - .55; if (cabe(ex, .6)) { z.caja('Gabinete_extintor', ex, y + 1.28, f + .07, .34, .58, .14, 'pintura', '#b8252a'); z.lamina('Letrero_extintor', ex, y + 1.72, f + .03, .36, .2, 'pintura', '#f5f5f0'); z.texto('Texto_extintor', 'EXTINTOR', ex, y + 1.72, f + .04, .06, 'pintura', '#b8252a'); } }
          if (w > 5 && cabe(voltear ? t.a + 1.5 : t.b - 1.5, 2.2)) z.lamina('Tablero_de_avisos', voltear ? t.a + 1.5 : t.b - 1.5, y + 1.45, f + .025, 1.5, .9, 'pintura', '#8f6a43');
        } else {
          if (px !== undefined) puertaAbierta(z, px, y, -R, 1, '#8b8f92'); z.lamina('Placa_de_sanitario', c, y + 2.4, f + .03, .5, .32, 'pintura', AZUL); z.texto('Letrero_WC', 'WC', c, y + 2.4, f + .04, .16, 'pintura', '#ffffff');
        }
      }
      for (let x = 2.2; x < L; x += 4.2) z.caja('Luminaria_de_corredor', x, y + H - .32, -R * .5, 1.15, .04, .42, 'pintura', LUZ, null, true);
    }
    const es = tramos.find(t => t.tipo === 'escalera');
    if (es) {
      escalera(z, es, b, h);
      if (b.id === '1') {
        // Fase 4: batería de casilleros metálicos grises en PB al sur de la escalera y altavoz en P1.
        const lx = Math.max(2.2, es.a - 2.6);
        for (let ci = 0; ci < 4; ci++) z.caja('Casilleros_PB', lx - ci * .95, B + .95, -R + .32, .88, 1.85, .45, 'metal', '#8e9599');
        z.caja('Altavoz_ed1', Math.max(1.2, es.a - 8), B + H + .2, .16, .26, .22, .32, 'metal', '#b0b5b8');
      }
      if (b.id === '2') {
        const bx = Math.min(L - 1.2, es.b + 1.3);
        ['#3d7a45', '#d9742b', '#6d7478'].forEach((col, ci) => z.caja('Bote_separador_corredor', bx + ci * .46, B + .42, -R + .48, .38, .72, .38, 'pintura', col));
        // Cubierta volada con columnas y altavoz en el extremo norte hacia Gobierno (foto real #7 del corpus).
        z.caja('Columna_volado_ed2', 1.1, B + H + 1.5, .6, .34, H, .34, 'concreto', '#d2d1c9');
        z.caja('Altavoz_ed2', 1.4, B + 2 * H - .35, .15, .28, .22, .34, 'metal', '#b0b5b8');
      }
    }
    return tramos;
  }
  const vanos = (L, tramos) => { const e = tramos.find(t => t.tipo === 'escalera'); return e ? [[.5, e.a - .1], [e.b + .1, L - .5]] : [[.5, L - .5]]; };
  /** Dos tramos por nivel dentro de la caja abierta en el cuerpo; barandal amarillo y muro malva como en la foto oficial. */
  function escalera(z, t, b, h, {fondo = true, cancel = true} = {}) {
    const w = t.b - t.a, c = (t.a + t.b) / 2, R = HUECO.g, m = (w - .16) / 2, F = 4.6;
    if (fondo) z.lamina('Fondo_de_escalera', c, B + h / 2, -R - F + .02, w, h, 'pintura', '#97767f');
    for (const s of [-1, 1]) z.lamina('Costado_de_escalera', c + s * (w / 2 - .02), B + h / 2, -R - F / 2, F, h, 'pintura', '#a2828c', [0, -s * Math.PI / 2, 0]);
    for (let k = 0; k < b.floors - 1; k++) {
      const y = B + k * H, n = 10, huella = .29, alza = H / 2 / n;
      for (let i = 0; i < n; i++) { z.caja('Escalon_de_subida', c - m / 2 - .04, y + (i + .5) * alza, -R - .2 - i * huella, m, alza * 1.05, huella + .03, 'concreto', i % 2 ? '#c5c4be' : '#bcbab4', null, true); z.caja('Nariz_escalon', c - m / 2 - .04, y + (i + 1) * alza, -R - .2 - i * huella + huella / 2, m, .025, .04, 'metal', '#3b3e40'); z.caja('Escalon_de_retorno', c + m / 2 + .04, y + H / 2 + (i + .5) * alza, -R - .2 - (n - 1 - i) * huella, m, alza * 1.05, huella + .03, 'concreto', i % 2 ? '#c5c4be' : '#bcbab4', null, true); }
      z.caja('Descanso_de_escalera', c, y + H / 2 - .08, -R - F + .75, w, .16, 1.45, 'concreto', '#c5c4be', null, true);
      z.caja('Pasamanos_de_madera', c - w / 2 + .1, y + H / 4 + .95, -R - .2 - n * huella / 2, .07, .12, Math.hypot(n * huella, H / 2), 'pintura', '#d79a2b', [Math.atan2(H / 2, n * huella), 0, 0], true);
      z.caja('Pasamanos_de_madera', c + w / 2 - .1, y + H * .75 + .95, -R - .2 - n * huella / 2, .07, .12, Math.hypot(n * huella, H / 2), 'pintura', '#d79a2b', [-Math.atan2(H / 2, n * huella), 0, 0], true);
    }
    { const y = B + (b.floors - 1) * H; z.caja('Baranda_de_escalera', c - m / 2 - .04, y + .52, -R - .1, m, 1.04, .07, 'concreto', '#cbcac2'); } // en el último nivel no arranca otro tramo
    if (!cancel) return;
    // Cancel negro 3×3 a un costado de la escalera en PB (Fase 4, sin dintel azul falso).
    const gx = t.b + .18;
    z.lamina('Cancel_escalera_PB', gx, B + 1.25, -R + .05, .08, 2.3, 'vidrio', VIDRIO);
    for (const dy of [.5, 1.25, 2.0]) z.caja('Barra_cancel_escalera', gx, B + dy, -R + .05, .12, .05, .9, 'metal', '#1f2326');
  }
  /** Ventana corrida entre bandas de concreto, con cancelería cada 1,4 m y persianas en algunos paños. */
  function corrida(z, L0, b, {alfeizar = 1.15, vidrio = 1.3, semilla = 1, pb = true, pasos = [], accesos = []} = {}) {
    const h = b.floors * H, M = z.marcoActual();
    for (let k = 0; k < b.floors; k++) for (const [desde, hasta] of k ? [[0, L0]] : restar(0, L0, [...pasos, ...accesos.map(t => [t - 1.7, t + 1.7])])) {
      const y = B + k * H; if (!k && !pb) continue; z.correr(M, desde); const L = hasta - desde, n = Math.max(2, Math.round((L - .8) / 1.42));
      z.caja('Banda_bajo_ventana', L / 2, y + alfeizar / 2 + (k ? -.16 : 0), -.08, L, alfeizar + (k ? .32 : 0), .24, 'concreto', CONCRETO, null, true);
      juntas(z, L, y - (k ? .32 : 0), y + alfeizar, .04, 5.7, false);
      z.caja('Vierteaguas_corrido', L / 2, y + alfeizar + .03, .02, L, .07, .2, 'concreto', CANTO);
      z.lamina('Ventana_corrida', L / 2, y + alfeizar + vidrio / 2 + .05, -.24, L - .5, vidrio, 'vidrio', VIDRIO);
      z.lamina('Travesano_de_ventana', L / 2, y + alfeizar + vidrio * .66, -.2, L - .5, .06, 'metal', PERFIL);
      for (let j = 0; j <= n; j++) { const x = .4 + j * (L - .8) / n; z.caja('Parteluz_de_ventana', x, y + alfeizar + vidrio / 2 + .05, -.19, j % 4 ? .06 : .22, vidrio, .1, j % 4 ? 'metal' : 'concreto', j % 4 ? PERFIL : '#b7b5ad'); if (j < n && (j * 7 + k * 5 + semilla * 3) % 9 < 2) z.lamina('Persiana', x + (L - .8) / n / 2, y + alfeizar + vidrio * .7, -.225, (L - .8) / n - .12, vidrio * .55, 'pintura', '#cbc6b6'); }
      z.caja('Dintel_corrido', L / 2, y + (alfeizar + vidrio + .05 + H - .32) / 2, -.08, L, H - .32 - alfeizar - vidrio - .05 + .02, .24, 'concreto', CONCRETO, null, true);
    }
    z.correr(M, 0); const L = L0;
    for (const t of accesos) portada(z, t, b);
    banda(z, L, B + h - .34, B + h + .72, .3, .06);
  }
  /** Banda ancha de concreto arquitectónico del Edificio 5 (envuelve esquinas). */
  function banda5(z, L, y0, y1, vuelo = VUELO_5) {
    const H5 = y1 - y0, W = L + 2 * vuelo, f = vuelo + .006;
    z.caja('Banda_concreto_5', L / 2, (y0 + y1) / 2, (vuelo - .12) / 2, W, H5, vuelo + .12, 'concreto', BLANCO_5, null, true);
    const n = Math.max(1, Math.round(L / 5.8));
    for (let j = 1; j < n; j++) z.lamina('Junta_vertical_de_panel_5', j * L / n, (y0 + y1) / 2, f, .045, H5 - .06, 'concreto', '#b3b1a9');
    z.lamina('Junta_horizontal_de_panel_5', L / 2, y0 + H5 * .45, f, W - .08, .035, 'concreto', '#b3b1a9');
  }
  /** Bandera de México colgada en vertical, de paño liso; el escudo se insinúa con una mancha, sin dibujarlo. */
  function bandera(z, x, y0, y1, ancho) {
    const f = VUELO_5 + .07, y = (y0 + y1) / 2; ['#0d6b45', '#f3f2ec', '#b3202c'].forEach((c, k) => z.caja('Bandera_de_Mexico', x + (k - 1) * ancho / 3, y, f, ancho / 3, y1 - y0, .05, 'pintura', c, null, true));
    z.caja('Asta_de_bandera_5', x, y1 + .04, f, ancho + .3, .08, .08, 'metal', '#8d9391', null, true); z.cilindro('Escudo_insinuado', x, y, f + .035, .36, .36, .02, 'pintura', '#8a6d3f', 12, [Math.PI / 2, 0, 0]); z.lamina('Escudo_insinuado', x, y - .3, f + .05, .6, .16, 'pintura', '#4f7a45');
  }
  /** Edificio 5 (foto real de Gabriel): bandas anchas de concreto blanco en volado, corredores sombreados, columnas cuadradas y barandal oscuro en PB. */
  function fachada5(z, L, b, {pb = true, pasos = [], accesos = [], vanos = [], vuelo = VUELO_5, muros = [], cortes = [], serie = null, voltear = false} = {}) {
    const R = HUECO.g5, h = b.floors * H, abiertos = [...pasos, ...accesos.map(t => [t - 1.7, t + 1.7])];
    for (let k = 1; k < b.floors; k++) {
      z.caja('Losa_de_corredor_5', L / 2, B + k * H - .16, -R / 2, L, .3, R + .02, 'concreto', SOFITO, null, true);
      if (!cortes[k]?.length) banda5(z, L, B + k * H - .62, B + k * H + 1.23, vuelo);
      else { const M = z.marcoActual(); for (const [a, c] of restar(0, L, cortes[k])) { z.correr(M, a); banda5(z, c - a, B + k * H - .62, B + k * H + 1.23, vuelo < .3 ? 0 : vuelo); } z.correr(M, 0); }
    }
    banda5(z, L, B + h - .72, B + h + 1.23, vuelo);
    z.caja('Plafon_de_corredor_5', L / 2, B + h - .06, -R / 2, L, .1, R, 'concreto', SOFITO, null, true);
    z.caja('Piso_de_corredor_5', L / 2, .18, -R / 2, L, .24, R, 'concreto', '#b9ab9b');
    for (let x = 1.4; x < L; x += 1.4) z.losa('Junta_piso_corredor_5', x, .305, -R / 2, .035, R - .1, 'concreto', '#958b80');
    const cols = Math.max(2, Math.round(L / 6.2));
    for (let j = 0; j <= cols; j++) {
      const x = Math.min(Math.max(j * L / cols, .32), L - .32);
      if (abiertos.some(t => x > t[0] - .35 && x < t[1] + .35)) continue;
      z.caja('Columna_corredor_5', x, B + h / 2, -.38, .44, h, .44, 'concreto', '#d2d1c9');
    }
    if (pb) {
      for (const [a, c] of restar(0, L, [...abiertos, ...vanos])) {
        const w = c - a;
        // Fase 6: antepecho/murete continuo sólido de concreto gris en PB (sin barandal metálico ligero).
        z.caja('Banda_PB_5', (a + c) / 2, B + .68, .05, w, 1.36, .26, 'concreto', '#dddcd5', null, true);
        z.caja('Zocalo_PB_5', (a + c) / 2, B + .2, .19, w, .4, .08, 'piedra', '#6b6862');
        z.caja('Remate_PB_5', (a + c) / 2, B + 1.38, .05, w, .08, .3, 'concreto', '#a8a79f', null, true);
      }
    }
    for (let k = 0; k < b.floors; k++) {
      const y = B + k * H, f = -R + .03;
      const mk = muros[k] || [], alto = k === b.floors - 1 ? H : H - .3, vanos5 = mk.flatMap(m => m.vanos).sort((a, c) => a - c);
      for (const m of mk) panio(z, m.x0, m.x1, -R - .08, m.vanos, y, alto, k ? '#6b5a65' : '#8b6470', {ventana: true});
      for (const [p0, p1] of mk.flatMap(m => restar(m.x0, m.x1, huecosDe(m.vanos)))) z.lamina('Muro_interior_5', (p0 + p1) / 2, y + 1.12, f, p1 - p0 - .04, 2.2, 'pintura', k ? '#4d3f48' : '#76505c');
      for (const {x0: p0, x1: p1} of mk) {
        const w = p1 - p0, cx = (p0 + p1) / 2;
        z.lamina('Muro_alto_5', cx, y + 2.75, f, w - .04, 1.05, 'pintura', '#35322f');
        z.lamina('Ventana_corredor_5', cx, y + 2.52, f + .02, Math.max(.4, w - .6), .58, 'vidrio', VIDRIO);
        for (const mx of vanos5.filter(x => x > p0 && x < p1)) {
          const m = voltear ? vanos5.length - 1 - vanos5.indexOf(mx) : vanos5.indexOf(mx);
          puertaAbierta(z, mx, y, -R, -1);
          if (serie) {
            const num = String(serie * 1000 + 8 + k * 100 + m);
            z.lamina('Placa_salon_5', mx + .82, y + 1.84, f + .03, .62, .24, 'pintura', PLACA);
            z.texto('Numero_salon_5', num, mx + .82, y + 1.84, f + .04, .13, 'pintura', '#1d4f70');
            if (m % 2 === 0 && mx + 2.2 < p1 - .5) {
              z.caja('Gabinete_extintor_5', mx + 2.0, y + 1.28, f + .07, .32, .56, .12, 'pintura', '#b8252a');
              z.lamina('Tablero_avisos_5', mx + 3.2, y + 1.45, f + .03, 1.35, .85, 'pintura', '#8f6a43');
            }
          }
        }
      }
      if (k === 0 && serie === 4) z.lamina('Placa_conmemorativa_5', L * .45, y + 1.55, f + .08, .9, .62, 'metal', '#2a2d30');
      for (let x = 2.2; x < L; x += 4.2) z.caja('Luminaria_corredor_5', x, y + H - .35, -R * .5, 1.15, .04, .42, 'pintura', LUZ, null, true);
    }
    for (const t of accesos) portada(z, t, b);
  }
  /** Acceso en una fachada de ventana corrida: puerta de cristal, marquesina, escalón y número del edificio. */
  function portada(z, t, b) {
    z.lamina('Cancel_de_acceso', t, B + 1.4, -.28, 3.3, 2.8, 'vidrio', VIDRIO); for (const s of [-1.65, -.95, 0, .95, 1.65]) z.caja('Montante_de_acceso', t + s, B + 1.4, -.22, .07, 2.8, .1, 'metal', PERFIL); z.caja('Travesano_de_acceso', t, B + 2.2, -.22, 3.3, .07, .1, 'metal', PERFIL, null, true); for (const s of [-.14, .14]) z.caja('Jaladera_de_acceso', t + s, B + 1.1, -.14, .04, .6, .05, 'metal', '#e2e6e3');
    z.caja('Marquesina_de_acceso', t, B + 3.02, .85, 4.4, .2, 1.9, 'concreto', CANTO, null, true); z.texto('Rotulo_de_acceso', 'EDIFICIO ' + b.id, t, B + 3.4, 1.72, .42, 'pintura', AZUL); for (const s of [-2, 2]) z.caja('Columna_de_marquesina', t + s, B + 1.4, 1.6, .16, 2.9, .16, 'metal', '#8d9391'); z.caja('Umbral_de_acceso', t, .26, .85, 4.4, .14, 1.9, 'concreto', '#b9b6ab'); z.caja('Luminaria_de_acceso', t, B + 2.9, .8, 1.2, .05, .3, 'pintura', LUZ, null, true);
  }
  /** Cabezal abierto: columnas blancas, antepecho de concreto en P1 y P2 y planta baja libre. `puentes`: llegadas donde no hay antepecho. */
  function portico(z, L, b, puentes = []) {
    const h = b.floors * H, banda = (x0, x1, y0, y1, n = 'Banda_de_portico') => { if (x1 - x0 > .05) z.caja(n, (x0 + x1) / 2, (y0 + y1) / 2, .02, x1 - x0, y1 - y0, .22, 'concreto', CONCRETO, null, true); };
    for (let k = 1; k < b.floors; k++) { const y = B + k * H; banda(-.1, L + .1, y - .72, y, 'Canto_de_portico'); for (const [x0, x1] of restar(-.1, L + .1, puentes)) { banda(x0, x1, y, y + 1.05); z.caja('Remate_de_antepecho', (x0 + x1) / 2, y + 1.08, .02, x1 - x0, .07, .32, 'concreto', CANTO, null, true); } }
    banda(-.1, L + .1, B + h - .72, B + h + .72, 'Banda_de_azotea');
    const n = Math.max(1, Math.round((L - .7) / 5.2)); if (L > 2) for (let j = 0; j <= n; j++) { const x = .35 + j * (L - .7) / n; if (puentes.some(q => x > q[0] - .2 && x < q[1] + .2)) continue; z.caja('Columna_de_portico', x, B + h / 2, -.36, .5, h, .5, 'concreto', '#efede6'); }
  }
  /** Paso peatonal bajo el edificio. */
  function paso(b, g, q, bocas) {
    const z = taller.zona(q.zona[0], q.zona[1], g, {evidencia: 'documentada', fuente: 'Paso de planta baja de la red peatonal (route-space.js; el de Laboratorios lo confirmó Gabriel el 21 oct 2026); ancho, rótulos y luminarias ilustrativos'}), [t0, t1] = [Math.min(...bocas), Math.max(...bocas)], giro = -Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), m = q.ancho / 2;
    z.marco(q.a[0], 0, q.a[1], giro); const c = (t0 + t1) / 2, w = t1 - t0;
    z.caja('Piso_de_paso', c, .22, 0, w, .22, q.ancho, 'concreto', '#c2aea0'); for (let x = t0 + 1.2; x < t1; x += 1.2) z.losa('Junta_de_paso', x, .335, 0, .045, q.ancho - .1, 'concreto', '#98867a');
    for (const s of [-1, 1]) { z.lamina('Muro_malva_de_paso', c, B + 1.05, s * (m - .02), w, 2.1, 'pintura', MALVA, [0, s > 0 ? Math.PI : 0, 0]); z.lamina('Muro_claro_de_paso', c, B + 2.7, s * (m - .02), w, 1.25, 'concreto', '#d8d3c6', [0, s > 0 ? Math.PI : 0, 0]); z.lamina('Zoclo_de_paso', c, B + .14, s * (m - .03), w, .28, 'piedra', '#6f6368', [0, s > 0 ? Math.PI : 0, 0]); for (let x = t0 + 2.6, k = 0; x < t1 - 2; x += 4.2, k++) { z.lamina('Tablero_de_paso', x, B + 1.6, s * (m - .05), 1.7, 1, 'pintura', k % 2 ? '#8f6a43' : AZUL, [0, s > 0 ? Math.PI : 0, 0]); for (const e of [-.5, 0, .5]) z.lamina('Aviso', x + e, B + 1.6 + e * .2, s * (m - .06), .34, .46, 'pintura', PLACA, [0, s > 0 ? Math.PI : 0, 0]); } }
    for (let x = t0 + 1.6; x < t1; x += 3) z.caja('Luminaria_de_paso', x, B + H - .1, 0, 1.2, .06, .26, 'pintura', LUZ, null, true);
    [[t0, -1, q.rotulos[0]], [t1, 1, q.rotulos[1]]].forEach(([x, s, r]) => { const f = x + s * .12; for (const e of [-1, 1]) z.caja('Jamba_de_paso', f, B + H / 2 - .2, e * (m - .02), .4, H - .4, .3, 'concreto', CANTO); z.caja('Dintel_de_paso', f, B + H - .5, 0, .42, .62, q.ancho + .28, 'pintura', AZUL, null, true); z.texto('Rotulo_de_paso', r, f + s * .22, B + H - .5, 0, Math.min(.36, q.ancho / r.length * 1.02), 'pintura', '#ffffff', [0, s * Math.PI / 2, 0]); });
    z.cerrar();
  }
  /** Muro ciego de paneles prefabricados con juntas en retícula; admite huecos altos para puentes y ventanas angostas en retornos de LAB. */
  function ciego(z, L, h, {y0 = B, alto = 1.13, cortes = [], ventanas = false} = {}) {
    if (L < .8) return; const y1 = B + h + .72, n = cortes.length, todos = cortes.flat().sort((a, c) => a[0] - c[0]), union = [];
    for (const [a, c] of todos) { const u = union.at(-1); if (u && a < u[1] + .3) u[1] = Math.max(u[1], c); else union.push([a, c]); }
    for (const [a, c] of restar(0, L, union)) {
      const w = c - a, cx = (a + c) / 2;
      z.caja('Muro_de_paneles', cx, (y0 + y1) / 2, -.04, w, y1 - y0, .2, 'concreto', CONCRETO, null, y0 > 1);
      for (let y = y0 + alto; y < y1 - .3; y += alto) z.lamina('Hilada_de_panel', cx, y, .066, w - .05, .035, 'concreto', JUNTA);
      const n = Math.max(1, Math.round(w / 3.1)); for (let j = 1; j < n; j++) z.lamina('Junta_de_panel', a + j * w / n, (y0 + y1) / 2, .067, .04, y1 - y0 - .05, 'concreto', JUNTA);
      if (ventanas && w > 2.2) for (let k = 0; k < 3; k++) {
        const yv = B + k * H + 1.55;
        z.lamina('Ventana_retorno_LAB', cx, yv, .068, Math.max(.8, w - .9), .48, 'vidrio', VIDRIO);
        z.lamina('Parteluz_retorno_LAB', cx, yv, .072, .06, .48, 'metal', PERFIL);
      }
    }
    // Donde pasa un pasillo queda el vano de cada nivel, con su dintel; lo demás se cierra.
    for (const [a, c] of union) for (let k = 0; k < n; k++) {
      const suelo = B + k * H, techo = k === n - 1 ? y1 : suelo + H, bajo = Math.max(k ? suelo : y0, y0), abiertos = cortes[k].filter(q => q[1] > a && q[0] < c), pieza = (p, q, d, e) => { if (e - d > .05) z.caja('Muro_de_paneles', (p + q) / 2, (d + e) / 2, -.04, q - p, e - d, .2, 'concreto', CONCRETO, null, true); };
      for (const [p, q] of restar(a, c, abiertos)) pieza(p, q, bajo, techo);
      for (const [p, q] of abiertos) { pieza(p, q, Math.max(suelo + 2.7, y0), techo); if (k) z.caja('Umbral_de_paso', (p + q) / 2, suelo - .1, -.04, q - p, .18, .34, 'concreto', '#a7a59c', null, true); }
    }
    z.lamina('Zoclo_de_muro', L / 2, B + .16, .07, L, .32, 'piedra', '#807d76');
  }
  /** Salón de conexión entre puentes (P2, con el Mural de ESCOM) y pasillo/escalera/elevador central (P1) dentro de Laboratorios (fotos #19–#22 del corpus). */
  function interioresLab(g, pA, pB, ancho) {
    const z = taller.zona('28', 'Pasillo_y_mural_Laboratorios', g, {evidencia: 'documentada', fuente: 'Corpus ESCOM (fotos #19–#22): salón de conexión P2 con mural, canceles de vidrio, barandal de madera, plafón LED y escalera/elevador central en P1'});
    const dx = pB[0] - pA[0], dz = pB[1] - pA[1], L = Math.hypot(dx, dz), giro = -Math.atan2(dz, dx);
    const t0 = 1.8, t1 = L - 1.5, w = t1 - t0, cx = (t0 + t1) / 2, m = ancho / 2;
    z.marco(pA[0], 0, pA[1], giro);
    for (const k of [0, 1, 2]) {
      const y = B + k * H + (k ? 0 : .08);
      z.caja('Piso_pasillo_LAB', cx, y - .12, 0, w, .24, ancho, 'concreto', '#d7d6d2', null, true);
      for (let x = t0 + .9; x < t1; x += .9) z.losa('Junta_loseta_LAB', x, y + .008, 0, .03, ancho - .08, 'concreto', '#9c9b96');
      for (let zz = -m + .9; zz < m; zz += .9) z.losa('Junta_loseta_LAB', cx, y + .008, zz, w - .08, .03, 'concreto', '#9c9b96');
      z.caja('Plafon_pasillo_LAB', cx, B + k * H + H - (k < 2 ? .37 : .08), 0, w, .12, ancho, 'concreto', '#ecebe6', null, true);
      for (let x = t0 + 2.4; x < t1 - 1.2; x += 4.2) z.caja('Luminaria_LED_LAB', x, B + k * H + H - (k < 2 ? .45 : .15), 0, 1.25, .04, .44, 'pintura', LUZ, null, true);
      // Canceles de vidrio templado con marco negro en ambas salidas hacia Puente 1 y Puente 2.
      for (const [bx, s, rotulo] of [[t0 + .12, -1, 'EDIFICIO 1'], [t1 - .12, 1, 'EDIFICIO 2']]) {
        for (const ez of [-m + .3, m - .3]) z.caja('Cancel_vidrio_LAB', bx, y + 1.35, ez, .06, 2.7, .65, 'vidrio', '#7aa0ab');
        z.caja('Marco_cancel_LAB', bx, y + 2.72, 0, .09, .08, ancho, 'metal', '#1f2326');
        z.caja('Dintel_salida_LAB', bx, y + H - .62, 0, .28, .4, ancho + .16, 'pintura', AZUL, null, true);
        z.texto('Rotulo_salida_LAB', k ? rotulo : 'PATIO', bx - s * .15, y + H - .62, 0, .22, 'pintura', '#ffffff', [0, -s * Math.PI / 2, 0]); z.texto('Rotulo_salida_LAB', 'LABORATORIOS', bx + s * .15, y + H - .62, 0, .2, 'pintura', '#ffffff', [0, s * Math.PI / 2, 0]);
      }
    }
    // Mirador abierto hacia la explanada y el asta bandera (Google Maps DkUzq8hkPSiwFBUa7, Alan Misael Sánchez, jun 2019): el antepecho queda en el
    // frente del vestíbulo (publicFront, architecture.js) y aquí van su letrero, los costados color vino y la bocina.
    const y2 = B + 2 * H, zm = m - .05, frente = -9.05;
    for (const k of [1, 2]) {
      const yk = B + k * H; z.lamina('Letrero_evacuacion_LAB', 16.4, yk + .78, frente + .08, .75, .28, 'pintura', '#1f6e3d');
      z.texto('Texto_evacuacion_LAB', 'RUTA DE EVACUACION ->', 16.4, yk + .78, frente + .09, .065, 'pintura', '#ffffff');
      z.caja('Pasamanos_madera_LAB', 18.2, yk + .95, -5.4, .08, .08, 5.4, 'terracota', '#9b693b');
      z.lamina('Muro_vino_mirador_LAB', 18.26, yk + 1.3, -5.4, 5.6, 2.6, 'pintura', '#6e2c45', [0, -Math.PI / 2, 0]);
      z.cilindro('Bocina_mirador_LAB', 18.1, yk + 2.25, -8.4, .16, .06, .32, 'metal', '#8d9391', 8);
    }
    const paneles = [['#1b2944', 3.4], ['#c86d28', 2.6], ['#d9c8a9', 2.4], ['#6aa6cc', 2.8], ['#9b262a', 2.8], ['#d9c8a9', 2.2], ['#1b2944', 3.2], ['#c86d28', 2.4]];
    let mx = t0 + 1.8;
    for (const [col, pw] of paneles) {
      if (mx + pw > t1 - 1.5) break;
      z.lamina('Mural_ESCOM_P2', mx + pw / 2, y2 + 1.48, zm, pw - .04, 2.45, 'pintura', col, [0, Math.PI, 0]);
      z.lamina('Mural_ESCOM_acento', mx + pw / 2, y2 + 1.25, zm - .015, pw * .42, 1.1, 'pintura', col === '#1b2944' ? '#6aa6cc' : col === '#9b262a' ? '#c86d28' : '#1b2944', [0, Math.PI, 0]);
      mx += pw;
    }
    z.caja('Barra_spots_mural', cx, y2 + 2.88, zm - .25, mx - (t0 + 1.8), .05, .06, 'metal', '#dedcd4');
    for (let sx = t0 + 2.2; sx < mx; sx += 1.1) z.caja('Spot_mural', sx, y2 + 2.82, zm - .32, .08, .1, .08, 'metal', '#f4f4ef');
    z.caja('Pasamanos_madera_mural', (t0 + 1.8 + mx) / 2, y2 + .85, zm - .55, mx - (t0 + 1.8), .08, .1, 'terracota', '#8f592e');
    for (let px = t0 + 1.8; px <= mx; px += 1.2) z.caja('Poste_madera_mural', px, y2 + .42, zm - .55, .09, .84, .09, 'terracota', '#7c4c26');
    // P1: muro sur claro, elevador de acero inoxidable y escalera central (fotos #21 y #22).
    const y1 = B + H;
    z.lamina('Muro_sur_P1_LAB', cx, y1 + 1.4, zm, w - .4, 2.8, 'pintura', '#e8e7e2', [0, Math.PI, 0]);
    for (let dx2 = t0 + 3.5; dx2 < t1 - 3; dx2 += 6.2) z.caja('Puerta_LAB_P1', dx2, y1 + 1.05, zm - .08, 1, 2.1, .06, 'pintura', PUERTA);
    const ex = cx - 2.6;
    z.caja('Elevador_LAB', ex, y1 + 1.15, zm - .08, 1.5, 2.3, .1, 'metal', '#bfc4c7');
    z.lamina('Junta_elevador_LAB', ex, y1 + 1.15, zm - .135, .04, 2.26, 'metal', '#6d7478');
    z.lamina('Simbolo_elevador_LAB', ex, y1 + 1.45, zm - .14, .48, .48, 'pintura', '#1f5f86', [0, Math.PI, 0]);
    z.lamina('Placa_elevador_LAB', ex, y1 + 2.52, zm - .08, .92, .22, 'pintura', '#f1efe6', [0, Math.PI, 0]);
    z.texto('Texto_elevador_LAB', 'ELEVADOR', ex, y1 + 2.52, zm - .09, .12, 'pintura', '#5a2230', [0, Math.PI, 0]);
    z.cerrar();
  }
  /** Bajada pluvial, reflector y aire acondicionado de muro. */
  function instalaciones(z, L, h, cada = 13.8, minisplit = false, huecos = []) {
    for (let x = 1.2; x < L; x += cada) { if (huecos.some(q => x > q[0] - .3 && x < q[1] + .3)) continue; z.cilindro('Bajada_pluvial', x, B + h / 2, .17, .055, .055, h, 'metal', '#9b9d98', 6); }
    if (minisplit) for (let x = 5; x < L - 3; x += 9.2) { z.caja('Condensadora_de_muro', x, B + H + .42, .34, .8, .56, .34, 'metal', '#dfe1dd', null, true); z.lamina('Rejilla_de_condensadora', x, B + H + .42, .515, .5, .44, 'metal', '#7d8482'); }
  }
  function totem(z, x, zz, giro, titulo, linea) {
    z.marco(x, 0, zz, giro); z.caja('Totem_de_edificio', 0, 1.35, 0, 1.25, 2.2, .14, 'pintura', AZUL); z.caja('Base_de_totem', 0, .3, 0, 1.4, .2, .4, 'concreto', '#b9b6ab');
    for (const s of [0, Math.PI]) { z.marco(x, 0, zz, giro + s); z.texto('Numero_de_edificio', titulo, 0, 1.75, .075, titulo.length > 2 ? .3 : .75, 'pintura', '#ffffff'); z.lamina('Filete_guinda', 0, 1.18, .076, 1.05, .05, 'pintura', '#7a1f3d'); linea.forEach((t, i) => z.texto('Rango_de_salones', t, 0, .98 - i * .2, .076, .11, 'pintura', '#ffffff')); }
  }

  const NOMBRES = {1: {g: ['23', 'Edificio_1_frente_a_la_explanada'], v: ['24', 'Edificio_1_poniente']}, 2: {g: ['26', 'Edificio_2_frente_a_la_explanada'], v: ['27', 'Edificio_2_oriente']}, 3: {g: ['33', 'Edificio_3_patio'], v: ['35', 'Edificio_3_poniente']}, 4: {g: ['34', 'Edificio_4_patio'], v: ['37', 'Edificio_4_oriente']}, 5: {v: ['40', 'Edificio_5_poniente'], o: ['41', 'Edificio_5_oriente'], s: ['42', 'Edificio_5_sur_y_norte']}, LAB: {p: ['30', 'Laboratorios_poniente'], o: ['31', 'Laboratorios_oriente'], m: ['29', 'Laboratorios_portada']}};

  /** Interior de un edificio según plantas-interiores.js: pisos, muros con sus puertas abiertas, escaleras, elevadores y mesas. */
  const ZONA_INTERIOR = {1: '23', 2: '26', 3: '33', 4: '34', 5: '42', LAB: '28', GOB: '15'};
  function interiores(b, g) {
    const {niveles, escaleras} = INTERIORES.edificios[b.id], px = q => q.map(c => [c[0] / data.metersPerPixel + 895, c[1] / data.metersPerPixel + 390]);
    const z = taller.zona(ZONA_INTERIOR[b.id], 'Interior_' + b.id, g, {evidencia: 'ilustrativa', fuente: PLANOS + ' (orden de salones, escaleras, elevadores y sanitarios); medidas, puertas, tabiques sin rótulo y mobiliario aproximados'});
    for (let k = 0; k < b.floors; k++) {
      const n = niveles[Math.min(k, niveles.length - 1)], y = B + k * H, alto = k === b.floors - 1 ? H : H - .3; z.marco();
      for (const p of n.plantas) { if (k) volume(g, px(p), y - .3, .285, '#cfccc3', b.id + '_cuerpo_' + k, escaleras.map(e => px(cajaEscalera(e.recta ? {...e, boca: [e.boca[0] + e.n[0] * 1.6, e.boca[1] + e.n[1] * 1.6], fondo: e.fondo - 1.6} : e)))); else z.poligono('Piso_interior', p, .315, 'concreto', '#c3beb3'); }
      for (const m of n.muros) {
        if (m.clase === 'galeria' || m.clase === 'fachada' || m.clase === 'patio') continue;
        const L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]); const [a, c, puertas] = m.lado === -1 ? [m.b, m.a, m.puertas.map(t => L - t)] : [m.a, m.b, m.puertas]; z.marco(a[0], 0, a[1], -Math.atan2(c[1] - a[1], c[0] - a[0]));
        if (m.clase === 'baranda') { z.caja('Baranda_de_escalera', L / 2, y + .5, 0, L, 1, .08, 'concreto', '#cbcac2'); z.caja('Pasamanos_de_madera', L / 2, y + 1.04, 0, L, .07, .12, 'pintura', '#d79a2b', null, true); continue; }
        panio(z, 0, L, 0, puertas, y, alto, m.clase === 'malva' ? '#a98aa6' : '#ddd8cb');
        for (const t of puertas) puertaAbierta(z, t, y, .08, t > L - 1.2 ? 1 : -1);
      }
      for (const [x, q, giro, largo] of n.mesas) { z.marco(x, 0, q, giro); z.caja('Mesa_de_salon', 0, y + .74, 0, largo, .05, .5, 'terracota', '#b98d5b', null, true); z.caja('Faldon_de_mesa', 0, y + .4, .2, largo - .1, .68, .04, 'metal', '#5b6367'); z.caja('Banca_de_salon', 0, y + .44, .62, largo, .05, .32, 'pintura', '#3f5b7a', null, true); z.caja('Pata_de_banca', 0, y + .22, .62, largo - .5, .4, .05, 'metal', '#5b6367'); }
    }
    for (const p of plafon(b)) volume(g, px(p), B + b.floors * H - .06, .05, '#ecebe6', b.id + '_cuerpo_plafon');
    // Luminarias de los pasillos interiores.
    for (const p of INTERIORES.pasillos) if ((Array.isArray(p.id) ? p.id[0] : p.id) === b.id && !p.libre && !p.vista && !p.dibujado) for (const k of p.niveles) p.puntos.slice(1).forEach((c, i) => { const a = p.puntos[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(L / 4)); z.marco(a[0], 0, a[1], -Math.atan2(c[1] - a[1], c[0] - a[0])); for (let j = 0; j < n; j++) z.caja('Luminaria_de_pasillo', (j + .5) * L / n, B + (k + 1) * H - (k < b.floors - 1 ? .34 : .1), 0, 1.15, .05, .4, 'pintura', LUZ, null, true); });
    for (const e of escaleras) {
      if (e.recta) { escaleraRecta(z, e); continue; }
      const w = e.ancho, o = s => [e.boca[0] + e.u[0] * s * w / 2 - e.n[0] * HUECO.g, e.boca[1] + e.u[1] * s * w / 2 - e.n[1] * HUECO.g];
      z.arista(o(-1), o(1), [-e.n[0], -e.n[1]]); escalera(z, {a: 0, b: w}, b, b.floors * H, {fondo: e.id !== 'LAB', cancel: false});
    }
    // Elevador de cada cabezal del Edificio 5, frente a su vestíbulo.
    if (b.id === '5') for (const [i, s] of [[0, 1], [6, -1]]) { const l = ladoDe(mundo(b.polygons[0]), i), c = data.liftCores[i ? 1 : 0], x = (X(c[0]) - l.ini[0]) * l.u[0] + (Z(c[1]) - l.ini[1]) * l.u[1], d = i ? 4.05 : 9.34; z.marco(...[l.en(x, d)[0], 0, l.en(x, d)[1]], Math.atan2(l.nf[0], l.nf[1])); for (let k = 0; k < b.floors; k++) { const y = B + k * H; z.caja('Elevador_Edificio_5', 0, y + 1.1, .02, 1.3, 2.2, .08, 'metal', '#bfc4c7'); z.lamina('Junta_elevador', 0, y + 1.1, .07, .04, 2.16, 'metal', '#6d7478'); z.texto('Texto_elevador', 'ELEVADOR', 0, y + 2.4, .03, .13, 'pintura', '#1f5f86'); } }
    z.cerrar();
  }
  const plafon = b => INTERIORES.edificios[b.id].niveles.at(-1).plantas;
  /** Escalera recta de la explanada al P1 de Gobierno: veinte peldaños dentro del vano central. */
  function escaleraRecta(z, e) {
    const n = 20, w = e.ancho, o = s => [e.boca[0] + e.u[0] * s * w / 2, e.boca[1] + e.u[1] * s * w / 2], huella = e.fondo / n; z.arista(o(-1), o(1), [-e.n[0], -e.n[1]]);
    for (let i = 0; i < n; i++) { const y = B + (i + 1) * H / n; z.caja('Peldano_de_explanada', w / 2, y - .1, -(i + .5) * huella, w, .2, huella + .02, 'concreto', i % 2 ? '#c5c4be' : '#bcb9aa', null, true); z.caja('Nariz_escalon', w / 2, y + .005, -i * huella - .03, w, .02, .05, 'metal', '#3b3e40'); }
    const largo = Math.hypot(e.fondo, H), a = Math.atan2(H, e.fondo); for (const x of [.12, w / 2, w - .12]) z.caja('Pasamanos_de_madera', x, B + H / 2 + .95, -e.fondo / 2, .07, .09, largo, 'pintura', '#d79a2b', [a, 0, 0], true);
    for (const x of [.12, w / 2, w - .12]) for (const t of [.05, .35, .65, .95]) z.caja('Poste_de_pasamanos', x, B + H * t + .48, -e.fondo * t, .05, .95, .05, 'metal', '#3b3e40');
  }
  /** Sala del Auditorio: butacas en filas hacia el estrado del extremo contrario a la puerta. */
  function salaDelAuditorio(z, p, h) {
    const l = ladoDe(p, 1), dentro = recorrer(p, () => .14); z.marco(); z.poligono('Piso_interior', dentro, .315, 'concreto', '#8d6f5a'); volume(z.grupo.parent, dentro.map(q => [q[0] / data.metersPerPixel + 895, q[1] / data.metersPerPixel + 390]), B + h - .06, .05, '#ecebe6', 'AUD_cuerpo_plafon');
    const m = z.arista(p[1], p[2], l.nf), fondo = 11, x0 = l.ini[0] > l.fin[0] ? 1 : 0;
    const estrado = m - 3.2; z.caja('Estrado_de_Auditorio', estrado, B + .35, -fondo / 2, 4.6, .6, 8.6, 'terracota', '#9b6b45'); z.lamina('Pantalla_de_Auditorio', m - .35, B + 2, -fondo / 2, 5, 2, 'pintura', '#f4f4ef', [0, -Math.PI / 2, 0]); z.caja('Atril', estrado - .6, B + 1.2, -fondo / 2 - 3, .5, 1.1, .6, 'terracota', '#6f4a2f');
    for (let x = 4.6; x < estrado - 4; x += 1.05) for (const d of [3.3, 7.4]) { z.caja('Fila_de_butacas', x, B + .45, -d, .5, .12, 3.3, 'pintura', '#7b2230', null, true); z.caja('Respaldo_de_butacas', x - .27, B + .8, -d, .1, .75, 3.3, 'pintura', '#8b2a3a', null, true); z.caja('Base_de_butacas', x, B + .2, -d, .1, .4, 3, 'metal', '#3b3e40'); }
    for (const x of [6, 11, 16, 21]) z.caja('Luminaria_de_Auditorio', x, B + h - .1, -fondo / 2, 1.2, .05, .4, 'pintura', LUZ, null, true);
  }


  /** Cuerpo recorrido hacia dentro y fachadas de un edificio de aulas. Devuelve true si se encarga del edificio. */
  function aulas(b, g) {
    if (!ARISTAS[b.id]) return false;
    const h = b.floors * H, p = mundo(b.polygons[0]), n = p.length, largo = i => Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]);
    const frente = b.id === 'LAB' ? 6 : -1, tipo = i => i === frente ? 'f' : aristaTipo(b, i, largo(i));
    const clave = i => b.id === 'LAB' ? (i === 1 ? 'LABP' : 'LABO') : b.id === '5' ? null : b.id;
    // El plano empieza en el extremo norte (z menor): se voltea si el origen local de la arista queda al sur.
    const deLado = i => { const nf = normalFuera(p, i), a = p[i], c = p[(i + 1) % n], nx = -(c[1] - a[1]), nz = c[0] - a[0], directo = nx * nf[0] + nz * nf[1] >= 0; const ini = directo ? a : c, fin = directo ? c : a; return {nf, a, c, voltear: ini[1] > fin[1], directo}; };
    const q = PASOS[b.id], junta = JUNTA_PB[b.id] || [], bocas = [];
    interiores(b, g);
    // Muros de galería con sus puertas y vanos de los pasillos, por nivel.
    const nivelDe = k => { const l = INTERIORES.edificios[b.id].niveles; return l[Math.min(k, l.length - 1)]; }, pisos = Array.from({length: b.floors}, (_, k) => k);
    const murosDe = i => pisos.map(k => nivelDe(k).muros.filter(m => m.clase === 'galeria' && m.arista === i).map(m => ({x0: m.x0, x1: m.x1, vanos: m.puertas.map(t => m.x0 + t)})));
    const vanosDe = (ini, fin) => pisos.map(k => cortesDe(INTERIORES.pasillos, b.id, Math.min(k, 2), ini, fin));
    volume(g, b.polygons[0], h + B, .18, roofColor(b), b.id + '_cubierta');
    const abiertas = {}, abrir = (k, evidencia, fuente) => abiertas[k[0]] ||= taller.zona(k[0], k[1], g, {evidencia, fuente});
    const N = NOMBRES[b.id];
    for (let i = 0; i < n; i++) {
      const t = tipo(i), L = largo(i), d = deLado(i); if (t === 'f' || t === 'i' || L < .6) continue;
      const [ini, fin] = d.directo ? [d.a, d.c] : [d.c, d.a], x = cruzar(q, ini, fin), pasos = x ? [x] : [], accesos = [...entradas(ini, fin), ...(t === 'g' ? cruces(ini, fin) : [])].filter(e => !pasos.some(k => e > k[0] - 1 && e < k[1] + 1)); if (x) bocas.push(x[2]);
      const xLab = b.id === 'LAB' ? cruzar(PASO_LAB, ini, fin) : null;
      if (t === 'p') {
        const z = abrir({3: ['33', 'Edificio_3_patio'], 4: ['34', 'Edificio_4_patio']}[b.id] || N.g, 'documentada', 'Foto de Gabriel (31 dic 2026), corpus estudiantil y Google Maps (ago 2019), sólo consultados: cabezales abiertos con columnas blancas y antepechos de concreto; separación de columnas aproximada');
        z.arista(d.a, d.c, d.nf); portico(z, L, b, llegadas(ini, fin));
      } else if (t === 'g') {
        const z = abrir(b.id === 'LAB' ? (i === 1 ? N.p : N.o) : N.g, 'documentada', PLANOS + ' (salones, sanitarios y escaleras); ' + FLICKR + ' (bandas de concreto, corredor malva, puertas)');
        const puentes = [...llegadas(ini, fin), ...(xLab ? [[xLab[0], xLab[1]]] : [])];
        z.arista(d.a, d.c, d.nf); galeria(z, L, b, clave(i), d.voltear, {base: b.id === 'LAB', pasos, accesos, puentes, muros: murosDe(i)});
        z.arista(d.a, d.c, d.nf); instalaciones(z, L, h, 20.7, false, [...pasos, ...accesos.map(e => [e - 1.5, e + 1.5])]);
      } else if (t === 'g5') {
        const k = i === 9 ? N.v : i === 3 ? N.o : N.s;
        const z = abrir(k, 'documentada', 'Foto real del Edificio 5 proporcionada por Gabriel (dic 2026): bandas anchas de concreto blanco en volado, corredores remetidos con columnas cuadradas y bandera en la esquina oriente; ' + PLANOS);
        z.arista(d.a, d.c, d.nf); fachada5(z, L, b, {pb: !junta.includes(i), pasos, accesos, vanos: i === 6 ? [RAMPA_5.vano] : [], vuelo: junta.includes(i) ? .17 : VUELO_5, muros: murosDe(i), cortes: i === 0 ? vanosDe(ini, fin) : [], serie: {9: 3, 3: 4}[i], voltear: d.voltear});
        if (i === 6) bandera(z, L - 2.5, B + H + .75, B + h + .9, 3.5);
      } else if (t === 'v') {
        const k = b.id === '5' ? (i === 9 ? N.v : i === 3 ? N.o : N.s) : N.v;
        const z = abrir(k, 'documentada', PLAN2020 + ', p. 28 (bandas de concreto y ventana corrida del lado oriente)');
        z.arista(d.a, d.c, d.nf); corrida(z, L, b, {semilla: i + b.id.charCodeAt(0), pasos, accesos, pb: !junta.includes(i)});
        instalaciones(z, L, h, 13.8, true, pasos);
      } else {
        const k = N.m || (b.id === '5' ? N.s : b.id === '3' ? ['36', 'Testeros_3_y_4'] : b.id === '4' ? ['36', 'Testeros_3_y_4'] : N.g);
        const z = abrir(k, 'documentada', FLICKR + ' (testeros ciegos de panel de concreto con juntas)');
        z.arista(d.a, d.c, d.nf); ciego(z, L, h, {y0: junta.includes(i) ? B + H - .3 : B, cortes: vanosDe(ini, fin).map((v, k) => k && xLab ? [[xLab[0], xLab[1]]] : v), ventanas: b.id === 'LAB' && (i === 0 || i === 5)});
      }
    }
    if (b.id === 'LAB') interioresLab(g, PASO_LAB.a, PASO_LAB.b, PASO_LAB.ancho);
    if (q && bocas.length > 1) paso(b, g, q, bocas);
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
    const desde = j => [1, 2, 3].includes(+b.id) ? L * .07 + j * 1.75 : L * .93 - j * 1.75; // los tinacos van en el extremo sur
    const pon = (s, d, f) => { const [x, q] = enLocal(s, d); if (equipos.some(e => Math.hypot(e[0] - x, e[1] - q) < e[2] + 1.2)) return; if (![[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].every(([m, r]) => dentro(x + m, q + r))) return; z.marco(x, y, q, giro); f(); z.marco(); };
    const ancho = fondoEn(L / 2), tinacos = {1: 2, 2: 2, 3: 2, 4: 2, 5: 0, LAB: 0, GOB: 0, AUD: 0}[b.id]; // en 5, Laboratorios, Gobierno y Auditorio no se ven tinacos (cotejo XYZ)
    for (let j = 0; j < tinacos; j++) pon(desde(j), Math.min(3, ancho / 2), () => { z.caja('Base_de_tinaco', 0, .22, 0, 1.5, .44, 1.5, 'concreto', '#a7a59c'); z.cilindro('Tinaco', 0, 1.02, 0, .56, .6, 1.15, 'pintura', '#23282b', 12); z.cilindro('Tapa_de_tinaco', 0, 1.68, 0, .2, .52, .2, 'pintura', '#2d3235', 12); });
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
    interiores(b, g);
    polis.forEach((p, k) => {
      const frente = k === 2;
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
        for (let j = 0; j < c; j++) { const a = j * L / c + .3, w = L / c - .6, m = a + w / 2, puerta = j % 3 === 1; for (const [p0, p1] of puerta ? [[a, m - .85], [m + .85, a + w]] : [[a, a + w]]) { z.lamina('Cancel_de_PB_Gobierno', (p0 + p1) / 2, B + 1.45, -1.46, p1 - p0, 2.7, 'vidrio', '#3b5058'); z.lamina('Antepecho_de_cancel', (p0 + p1) / 2, B + .42, -1.45, p1 - p0, .8, 'concreto', '#aaa79e'); } for (let s = 0; s <= 4; s++) if (!puerta || s !== 2) z.lamina('Montante_de_cancel', a + s * w / 4, B + 1.45, -1.44, .06, 2.7, 'metal', PERFIL);  if (k === 3 && j === 1) { z.lamina('Aviso_ventanilla', m, B + 1.65, -1.42, .45, .55, 'pintura', '#f5f5f0'); } if (puerta) { z.lamina('Cancel_de_PB_Gobierno', m, B + 2.5, -1.46, 1.7, .6, 'vidrio', '#3b5058'); for (const s of [-1, 1]) { z.caja('Puerta_de_cristal', m + s * .82, B + 1.1, -1.85, .05, 2.2, .8, 'vidrio', '#24343a'); z.caja('Jaladera', m + s * .77, B + 1.1, -2.1, .04, .6, .05, 'metal', '#d5d9d6'); } z.caja('Escalon_de_acceso', m, B + .08, -1.05, 2.2, .16, .7, 'concreto', '#b9b6ab'); } }
        // Fase 3: sin rótulos azules falsos en friso exterior; cajero reubicado al pasillo poniente (k === 3).
        if (k === 3) { z.caja('Cajero_automatico_poniente', L * .25, B + 1.1, -1.05, 1.2, 2.1, .5, 'pintura', '#0f3f86'); z.lamina('Pantalla_cajero', L * .25, B + 1.35, -.79, .6, .45, 'vidrio', '#9ec3dd'); }
        for (let x = 3; x < L; x += 6.1) z.caja('Luminaria_bajo_losa', x, B + H - .36, -.8, .9, .05, .22, 'pintura', LUZ, null, true);
        instalaciones(z, L, h, 18);
      } else frenteGobierno(z, p, nf, L, h);
      z.cerrar();
      // Hacia el patio: corredor acristalado en los dos niveles con murete sólido blanco y luminarias LED.
      const np = normalFuera(p, 2), Lp = Math.hypot(p[3][0] - p[2][0], p[3][1] - p[2][1]); patio.arista(p[2], p[3], np); patio.losa('Umbral_de_patio', Lp / 2, .3, -.16, Lp, .5, 'concreto', '#a59c8a');
      for (const f of [0, 1]) { const y = B + f * H; for (const [p0, p1] of f ? [[.15, Lp - .15]] : [[.15, Lp / 2 - .55], [Lp / 2 + .55, Lp - .15]]) patio.lamina('Cancel_de_patio', (p0 + p1) / 2, y + 1.6, -.2, p1 - p0, 2.5, 'vidrio', '#445a60'); if (!f) for (const s of [-1, 1]) patio.caja('Hoja_de_patio', Lp / 2 + s * .55, y + 1.05, -.75, .05, 2.1, 1, 'vidrio', '#24343a'); for (let s = 0; s <= Math.round(Lp / 1.6); s++) if (f || Math.abs(.15 + s * (Lp - .3) / Math.round(Lp / 1.6) - Lp / 2) > .5) patio.lamina('Montante_de_patio', .15 + s * (Lp - .3) / Math.round(Lp / 1.6), y + 1.6, -.18, .07, 2.5, 'metal', '#d5d9d6'); patio.caja('Trabe_de_patio', Lp / 2, y + H - .22, -.05, Lp, .5, .3, 'concreto', CONCRETO, null, true); for (let lx = 1.2; lx < Lp; lx += 1.2) patio.losa('Junta_corredor_patio', lx, y + .04, .45, .03, .8, 'concreto', '#a59c8a'); for (let lx = 2.0; lx < Lp - 1; lx += 3.5) patio.cilindro('Spot_LED_patio', lx, y + H - .42, .45, .14, .14, .04, 'pintura', LUZ, 8); }
      patio.caja('Antepecho_patio_GOB', Lp / 2, B + H + .52, .05, Lp, 1.04, .18, 'concreto', '#ecebe6', null, true); patio.caja('Pretil_de_patio', Lp / 2, B + h + .35, -.05, Lp, .75, .3, 'concreto', CONCRETO);
      azotea({...b, id: k === 0 || k === 2 ? 'GOB' : 'GOB'}, g, p, h);
    });
    // Suelo y mobiliario del patio.
    const q = polis.map(p => p[3]), cx = q.reduce((s, c) => s + c[0] / 4, 0), cz = q.reduce((s, c) => s + c[1] / 4, 0);
    patio.marco(); const anillo = polis.map(p => p[3]);
    patio.poligono('Piso_de_patio', anillo, .27, 'concreto', '#bfb6a4');
    patio.marco(cx, 0, cz, data.campusYaw);
    for (let i = -5; i <= 5; i++) { patio.losa('Junta_de_piso', i * 1.35, .285, 0, .05, 13, 'concreto', '#a59c8a'); patio.losa('Junta_de_piso', 0, .285, i * 1.35, 13, .05, 'concreto', '#a59c8a'); }
    patio.cilindro('Pie_del_cuenco', 0, .5, -3.8, .8, .95, .46, 'concreto', '#bdb9ad', 20); patio.cilindro('Cuenco_de_concreto', 0, 1.05, -3.8, 2.15, .85, .7, 'concreto', '#d9d6cc', 28); patio.cilindro('Fondo_del_cuenco', 0, 1.42, -3.8, 1.95, 1.95, .03, 'concreto', '#efede6', 28);
    for (const [x, zz] of [[-4.6, 4.4], [0, 4.4], [4.6, 4.4]]) { patio.caja('Jardinera_de_patio', x, .5, zz, 2.2, .5, 2.2, 'concreto', '#cfccc1'); patio.caja('Tierra_de_jardinera', x, .77, zz, 1.9, .06, 1.9, 'terracota', '#6d5a43'); for (const s of [0, 1, 2]) patio.bola('Arbusto_de_patio', x + Math.sin(s * 2.1) * .5, 1.15, zz + Math.cos(s * 2.1) * .5, .55, .6, .55, 'follaje', ['#4c7a43', '#5d8a4c', '#3f6b3b'][s], s + x); }
    for (const s of [-1, 1]) { patio.caja('Asiento_de_patio', s * 3.1, .7, 0, .45, .1, 2, 'terracota', '#9b6b45'); for (const t of [-.8, .8]) patio.caja('Pata_de_banca', s * 3.1, .48, t, .4, .4, .1, 'metal', NEGRO); }
    patio.cerrar();
  }
  function frenteGobierno(z, p, nf, L, h) { // Fase 3: sin rótulos gigantes, sin columnas al paño exterior y sin cajero exento; reflectores y cámara domo.
    z.arista(p[0], p[1], nf);
    banda(z, L, B + h - .1, B + h + .78, .3, .06);
    for (const dx of [L * .42, L * .58]) z.caja('Columna_remetida_GOB', dx, B + h * .21, -.55, .44, h * .42, .44, 'concreto', '#d8d6ce');
    for (const rx of [L * .28, L * .72]) z.caja('Reflector_frente_GOB', rx, B + h + .85, .18, .48, .28, .22, 'metal', '#e8eae6');
    z.bola('Camara_domo_GOB', L * .5, B + h * .52, .12, .14, .12, .14, 'metal', '#1f2326');
    for (let x = 3.2; x < L; x += 6.4) z.cilindro('Spot_LED_portico', x, B + h * .425, -.4, .16, .16, .04, 'pintura', LUZ, 8);
  }

  /** Auditorio: paño ciego de paneles claros, marquesina de acceso y salida de emergencia. */
  function auditorio(b, g) {
    const h = b.floors * H + .0, p = mundo(b.polygons[0]), n = p.length;
    volume(g, b.polygons[0], h + B, .18, roofColor(b), 'AUD_cubierta');
    const z = taller.zona('09', 'Auditorio', g, {evidencia: 'documentada', fuente: 'Comunicado IPN 194/2019 y croquis ICPC 2026 (volumen ciego junto a Gobierno); marquesina, puertas y rótulo ilustrativos'});
    for (let i = 0; i < n; i++) { const L = Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]), nf = normalFuera(p, i); if (L < .8) continue; z.arista(p[i], p[(i + 1) % n], nf); ciego(z, L, h, {cortes: [i === 4 ? [[1.7, 3.7]] : []]});
      if (i === 1) { z.texto('Rotulo_de_Auditorio', 'AUDITORIO', L * .5, B + 2.95, .09, .75, 'pintura', '#4b5558'); for (const x of [.12, .88]) { z.caja('Puerta_de_emergencia', L * x, B + 1.1, .1, 1.8, 2.2, .08, 'pintura', '#7b2230'); z.lamina('Barra_antipanico', L * x, B + 1.05, .15, 1.5, .08, 'metal', '#d5d9d6'); z.caja('Marquesina', L * x, B + 2.5, .6, 2.6, .14, 1.2, 'concreto', CANTO, null, true); z.caja('Escalon_de_auditorio', L * x, .32, .55, 2.4, .16, .9, 'concreto', '#b9b6ab'); } for (let x = 4; x < L - 3; x += 4.6) { z.caja('Costilla_de_concreto', x, B + h / 2 + .3, .12, .22, h + .5, .2, 'concreto', '#d0cec4'); } }
      if (i === 4) { for (const s of [-1, 1]) z.caja('Puerta_de_Auditorio', 2.7 + s * .97, B + 1.15, -.6, .06, 2.3, 1, 'pintura', '#7b2230'); z.caja('Marquesina_de_Auditorio', 2.7, B + 2.6, .55, 3, .14, 1.1, 'concreto', CANTO, null, true); z.texto('Rotulo_de_Auditorio', 'AUDITORIO', 2.7, B + 3, .1, .4, 'pintura', '#4b5558'); }
      if (i === 0) { z.caja('Puerta_de_camerino', L * .5, B + 1.05, .09, 1, 2.1, .06, 'pintura', '#5e6466'); z.cilindro('Escudo_Auditorio', L * .5, B + h - 1.4, .12, .95, .95, .1, 'pintura', '#741d3c', 16); z.caja('Reflector_escudo_AUD', L * .5, B + h + .25, .45, .42, .22, .2, 'metal', '#26489a'); } }
    salaDelAuditorio(z, p, h); z.cerrar(); azotea(b, g, p, h);
  }

  /** Tótems con el número del edificio y el rango de salones que da el plano. */
  function totems() {
    const z = taller.zona('22', 'Totems_de_edificio', padreExterior, {evidencia: 'documentada', fuente: PLANOS + ' (rangos de salones); posición y diseño del tótem ilustrativos'}), y = data.campusYaw;
    for (const t of [[-22.2, -46.6, '1', ['1001–1007', '1101–1107', '1201–1207']], [31.6, -21.8, '2', ['2001–2007', '2101–2107', '2201–2207']], [-41.2, 5.2, '3', ['1008–1014', '1108–1114', '1208–1214']], [2.6, 32.8, '4', ['2008–2012', '2108–2113', '2208–2213']], [-15.6, 86.6, '5', ['3008–3213', '4008–4213']]]) { const c = sitio(t[0], t[1]); if (c) [t[0], t[1]] = c; else continue; totem(z, t[0], t[1], y, t[2], t[3]); }
    z.cerrar();
  }
  /** Lugar libre más próximo a (x, z): a 1,4 m de la red, 1,2 m de los edificios y sin piezas encima. */
  function sitio(x, z) {
    const edificios = data.buildings.flatMap(b => b.polygons.map(mundo)), dentro = (px, pz, p) => { let v = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > pz) !== (b[1] > pz) && px < (b[0] - a[0]) * (pz - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; };
    const ocupado = (px, pz) => aRuta(px, pz) < 1.4 || edificios.some(p => [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([i, j]) => dentro(px + i, pz + j, p))) || taller.estorbos.some(e => e.p.some(p => Math.hypot(p[0] - px, p[1] - pz) < 1.1) || dentro(px, pz, e.p));
    for (let r = 0; r < 9; r += .75) for (let k = 0; k < (r ? 16 : 1); k++) { const px = x + Math.cos(k * .3927) * r, pz = z + Math.sin(k * .3927) * r; if (!ocupado(px, pz)) return [px, pz]; } return null;
  }
  let padreExterior = null;
  return {aulas, gobierno, auditorio, totems, exterior: p => { padreExterior = p; }};
}
