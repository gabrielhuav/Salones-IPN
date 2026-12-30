// Genera las piezas propias de ESCA Tepepan y el reparto en 50 zonas.
//   Lee      osm.json y referencia-aerea.json
//   Escribe  mapa.js, detalles-zonas.json, zonas.json y REVISION_50_ZONAS_2026-12-24.md
// Uso: node campus-esca-tepepan/construir-detalles.mjs   (antes de construir-maqueta.mjs esca-tepepan)
//
// Coordenadas del modelo: metros, x al este, z al sur, origen en el centro del predio (las de maqueta.json).
// «Fuente» de cada pieza:
//   OSM    huella o eje de OpenStreetMap (ODbL)
//   ESRI   posición estimada a ojo sobre Esri World Imagery z19; la imagen no se guarda
//   IPN    nombre, niveles o uso publicado por la escuela o el Instituto
//   ILUST  medida o forma supuesta para que la pieza se entienda; no sale de una fuente
import fs from 'node:fs';
import {proyeccion, anillosDe, area, centroide, puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const dir = new URL('./', import.meta.url);
const osm = JSON.parse(fs.readFileSync(new URL('osm.json', dir), 'utf8'));
const aerea = JSON.parse(fs.readFileSync(new URL('referencia-aerea.json', dir), 'utf8'));
const r2 = v => Math.round(v * 100) / 100;

// Mismo origen que construir-maqueta.mjs: centro del recuadro del contorno.
const cont = osm.contornos.flatMap(c => anillosDe(c).exteriores.flat());
const medio = k => (Math.min(...cont.map(p => p[k])) + Math.max(...cont.map(p => p[k]))) / 2;
const pr = proyeccion([medio(0), medio(1)].map(v => Number(v.toFixed(7))));
const M = p => pr.aModelo(p).map(r2);
const predio = anillosDe(osm.contornos[0]).exteriores[0].map(M);
const via = id => osm.elementos.find(e => e.osm === 'way/' + id);
const huella = id => anillosDe(via(id)).exteriores[0].map(M);
const linea = id => via(id).puntos.map(M);

// ───────────── Piezas ─────────────
const H = 3.4; // entrepiso estimado, el del generador
const BLANCO = '#f3f0e8', MURO = '#e9e4d8', VIDRIO = '#56707e', ROJO = '#9d6f66', ACERO = '#a5402f', CONCRETO = '#cfcabd';
const grupos = new Map();
/** Malla del modelo: un nombre, un color y todas sus figuras. */
function g(nombre, color, extra = {}) {
  if (!grupos.has(nombre)) grupos.set(nombre, {nombre, color, ...extra, cajas: [], cilindros: [], prismas: [], planos: [], triangulos: []});
  return grupos.get(nombre);
}
/** Marco local: u de p0 a p1, v a la derecha (hacia el sur cuando se camina al este). */
function marco(p0, p1) {
  const giro = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), c = Math.cos(giro), s = Math.sin(giro);
  const P = (u, v) => [r2(p0[0] + u * c - v * s), r2(p0[1] + u * s + v * c)];
  return {giro: Math.round(giro * 1e4) / 1e4, L: Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), P,
    rect: (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)],
    caja: (grupo, u, v, ancho, fondo, base, alto) => grupo.cajas.push([...P(u, v), r2(ancho), r2(fondo), r2(base), r2(alto), Math.round(giro * 1e4) / 1e4])};
}
/** Marco por centro y giro, para lo que se midió por su centro en la imagen. */
const centrado = ([x, z], giro) => marco([x, z], [x + Math.cos(giro), z + Math.sin(giro)]);
const EJE = 0.228; // giro del conjunto (13°) tomado de las huellas de OSM
const tri = (grupo, ...pts) => { for (const p of pts) grupo.triangulos.push(...p.map(r2)); };
const cuad = (grupo, a, b, c, d) => tri(grupo, a, b, c, a, c, d);

// Registro por objeto: de aquí salen los textos de cada zona.
const objetos = [], bloqueos = [];
const objeto = (id, poligono, hecho, fuente, falta = null, {bloquea = false} = {}) => { objetos.push({id, poligono, hecho, fuente, falta}); if (bloquea) bloqueos.push(poligono); };

// ───────────── Edificios A, B y C: cuatro niveles, bandas de ventana y testeros ciegos ─────────────
function barra(letra, NO, NE, SO, torres, metalica) {
  const id = 'edificio-' + letra.toLowerCase(), m = marco(NO, NE), L = m.L, W = Math.hypot(SO[0] - NO[0], SO[1] - NO[1]), alto = 4 * H, e = {edificio: id};
  const n = x => `${x}_${id}`;
  const cuerpo = g(n('Cuerpo'), BLANCO, e), pb = g(n('Planta_baja'), MURO, e), vid = g(n('Ventanas'), VIDRIO, {...e, rugosidad: 0.3}), par = g(n('Parteluces'), '#dcd8cc', e),
    ante = g(n('Antepechos'), '#faf8f2', e), col = g(n('Columnas'), CONCRETO, e), techo = g(n('Azotea'), aerea.azoteas[id], {...e, azotea: true}), pre = g(n('Pretil_blanco'), '#f7f4ec', e), puerta = g(n('Puertas'), '#33424c', {...e, rugosidad: 0.3});
  cuerpo.prismas.push({p: m.rect(0, L, 0, W), base: H, alto: 3 * H});
  pb.prismas.push({p: m.rect(0.3, L - 0.3, 1.7, W - 1.7), base: 0, alto: H});
  g(n('Piso_portico'), '#d8d3c6', e).prismas.push({p: m.rect(-0.4, L + 0.4, -0.5, W + 0.5), base: 0, alto: 0.15});
  techo.prismas.push({p: m.rect(0.2, L - 0.2, 0.2, W - 0.2), base: alto, alto: 0.08});
  for (const u of [0.17, L - 0.17]) m.caja(cuerpo, u, W / 2, 0.36, W + 0.5, 0, alto + 0.75);       // testeros ciegos
  for (const [v, s] of [[0, -1], [W, 1]]) {
    m.caja(pre, L / 2, v - s * 0.12, L - 0.7, 0.24, alto, 0.7);
    const nc = Math.round((L - 1.4) / 6);
    for (let k = 0; k <= nc; k++) m.caja(col, 0.7 + k * (L - 1.4) / nc, v - s * 0.35, 0.45, 0.45, 0.15, H - 0.15);
    for (let f = 1; f < 4; f++) {
      const y = f * H;
      m.caja(vid, L / 2, v + s * 0.04, L - 1, 0.08, y + 0.95, 1.6);
      m.caja(ante, L / 2, v + s * 0.11, L - 0.8, 0.22, y - 0.18, 1.13);
      m.caja(ante, L / 2, v + s * 0.17, L - 0.8, 0.34, y + 2.55, 0.14);
      const np = Math.round((L - 1) / 2);
      for (let k = 0; k <= np; k++) m.caja(par, 0.5 + k * (L - 1) / np, v + s * 0.09, 0.09, 0.18, y + 0.95, 1.6);
    }
    // Contravientos blancos en equis que se ven tras los cristales del lado sur (Street View): dos entre-ejes por piso, lugar estimado.
    if (s > 0) for (let f = 1; f < 4; f++) for (const q of [0.3, 0.62]) {
      const ct = g(n('Contravientos'), '#f4f1ea', {...e, doble: true}), vv = v + 0.095, y0 = f * H + 0.97, y1 = f * H + 2.53, X = (u, y) => { const [x, z] = m.P(u, vv); return [x, y, z]; };
      for (const [a, b] of [[L * q - 2.6, L * q], [L * q + 2.6, L * q]]) cuad(ct, X(a - 0.14, y0), X(a + 0.14, y0), X(b + 0.14, y1), X(b - 0.14, y1));
    }
    // Planta baja remetida: ventanas entre columnas y una puerta cada cuatro entre-ejes.
    const vi = v === 0 ? 1.7 : W - 1.7;
    for (let k = 0; k < nc; k++) {
      const u = 0.7 + (k + 0.5) * (L - 1.4) / nc;
      if (k % 4 === 2) m.caja(puerta, u, vi + s * 0.05, 2.2, 0.1, 0.15, 2.4);
      else m.caja(vid, u, vi + s * 0.04, 3.8, 0.08, 1.05, 1.6);
    }
  }
  objeto(id, m.rect(0, L, 0, W), `Edificio ${letra}: cuatro niveles, planta baja remetida con columnas, bandas de ventana y testeros ciegos`, 'OSM (huella) · IPN (niveles, usos y fotografías) · ILUST (entrepiso, módulo de ventana y puertas)', `medir la altura y las puertas del Edificio ${letra}`);
  for (const [k, {p, ventanas = true, fuente}] of torres.entries()) {
    const t = marco(p[0], p[1]), d = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]);
    cuerpo.prismas.push({p, base: 0, alto: alto + 1.6});
    techo.prismas.push({p: t.rect(-0.15, t.L + 0.15, 0.3, d + 0.15), base: alto + 1.6, alto: 0.12});
    if (ventanas) for (let f = 0; f < 4; f++) for (const q of [0.3, 0.7]) t.caja(vid, t.L * q, d + 0.03, 0.75, 0.08, f * H + 1.5, 0.95);
    objeto(`${id}-volumen-${k + 1}`, p, `Volumen de escaleras al sur del Edificio ${letra}`, fuente, `confirmar que el volumen sur del Edificio ${letra} es de escaleras`);
  }
  if (metalica) {                                                                                     // escalera metálica exterior
    const t = marco(metalica[0], metalica[1]), G = g('Escalera_metalica_' + id, '#8b959c', {...e, metal: 0.4, rugosidad: 0.5});
    const lu = t.L, lv = Math.hypot(metalica[3][0] - metalica[0][0], metalica[3][1] - metalica[0][1]);
    for (const u of [0.1, lu - 0.1]) for (const v of [0.1, lv - 0.1]) t.caja(G, u, v, 0.16, 0.16, 0, 3 * H + 1.1);
    for (let f = 0; f < 3; f++) {
      const y = f * H;
      for (let q = 0; q < 10; q++) {                                                                   // dos tramos por piso
        t.caja(G, lu * 0.27, 0.9 + (lv - 2) * (q + 0.5) / 10, lu * 0.42, (lv - 2) / 10 + 0.03, y + H / 2 * (q + 1) / 10 - 0.06, 0.06);
        t.caja(G, lu * 0.73, lv - 1.1 - (lv - 2) * (q + 0.5) / 10, lu * 0.42, (lv - 2) / 10 + 0.03, y + H / 2 + H / 2 * (q + 1) / 10 - 0.06, 0.06);
      }
      t.caja(G, lu / 2, lv - 0.5, lu, 1, y + H / 2 - 0.08, 0.08);
      t.caja(G, lu / 2, 0.45, lu, 0.9, y + H - 0.08, 0.08);
      for (const [yy, vv] of [[y + H / 2, lv - 0.05], [y + H, 0.05]]) t.caja(G, lu / 2, vv, lu, 0.05, yy + 0.95, 0.05);
      for (const u of [0.05, lu - 0.05]) t.caja(G, u, lv / 2, 0.05, lv, y + H + 0.95, 0.05);
    }
    objeto(id + '-escalera-metalica', metalica, `Escalera metálica exterior del Edificio ${letra}`, 'ESRI (posición) · ILUST (tramos)', 'confirmar tramos de la escalera metálica', {bloquea: true});
  }
  return m;
}
const A = huella(452332421), B = huella(452332419), C = huella(452332418);
barra('A', A[0], A[3], A[13], [{p: [A[8], A[5], A[6], A[7]], fuente: 'OSM (huella) · ILUST (uso)'}, {p: [A[12], A[9], A[10], A[11]], fuente: 'OSM (huella) · ILUST (uso)'}]);
const mB = marco(B[5], B[0]), WB = Math.hypot(B[4][0] - B[5][0], B[4][1] - B[5][1]);
barra('B', B[5], B[0], B[4], [{p: mB.rect(33.6, 39.4, WB, WB + 5.2), ventanas: false, fuente: 'ESRI (posición) · ILUST (uso)'}, {p: mB.rect(49.6, 55.4, WB, WB + 5.6), fuente: 'ESRI (posición) · ILUST (uso)'}], mB.rect(33.9, 39.1, WB + 5.3, WB + 10.4));
for (const [a, b, c] of [[33.6, 39.4, 5.2], [49.6, 55.4, 5.6]]) bloqueos.push(mB.rect(a, b, WB, WB + c));
barra('C', C[11], C[0], C[10], [{p: [C[5], C[2], C[3], C[4]], fuente: 'OSM (huella) · ILUST (uso)'}, {p: [C[9], C[6], C[7], C[8]], fuente: 'OSM (huella) · ILUST (uso)'}]);

// ───────────── Edificio de Gobierno: dos niveles acristalados, techo rojo y lucernario ─────────────
{
  const h = huella(452332420), m = marco(h[0], h[1]), L = m.L, W = Math.hypot(h[6][0] - h[0][0], h[6][1] - h[0][1]), alto = 2 * H, e = {edificio: 'gobierno'};
  const vid = g('Ventanas_gobierno', '#4e6a78', {...e, rugosidad: 0.2}), mon = g('Montantes_gobierno', '#e4e0d4', e), col = g('Columnas_gobierno', '#e8e4d9', e), losa = g('Losas_gobierno', BLANCO, e);
  losa.prismas.push({p: m.rect(-0.6, L + 0.6, -0.6, W + 0.6), base: 0, alto: 0.15});
  g('Nucleo_gobierno', MURO, e).prismas.push({p: m.rect(0.15, L - 3.2, 0.15, W - 3.2), base: 0.15, alto: H - 0.15}, {p: m.rect(0.15, L - 0.15, 0.15, W - 0.15), base: H, alto: H});
  losa.prismas.push({p: m.rect(-0.25, L + 0.25, -0.25, W + 0.25), base: H - 0.3, alto: 0.4});
  g('Faldon_rojo_gobierno', ROJO, e).prismas.push({p: m.rect(-0.7, L + 0.7, -0.7, W + 0.7), base: alto - 0.1, alto: 0.8});
  g('Azotea_gobierno', aerea.azoteas.gobierno, {...e, azotea: true}).prismas.push({p: m.rect(-0.65, L + 0.65, -0.65, W + 0.65), base: alto + 0.7, alto: 0.06});
  const lados = [[0, 'u', L, -1], [W, 'u', L, 1], [0, 'v', W, -1], [L, 'v', W, 1]];
  for (const [fijo, eje, largo, s] of lados) for (const [y0, y1, en] of [[0.5, H - 0.3, 1], [H + 0.45, alto - 0.15, 0]]) {
    // Planta baja remetida en los lados oriente (plaza) y sur.
    const remetido = en && s > 0 ? 3.2 : 0, hasta = en ? largo - 3.2 : largo, f = fijo - remetido + s * 0.06;
    const c = hasta / 2, n = Math.round(hasta / 1.6);
    if (eje === 'u') m.caja(vid, c, f, hasta - 0.5, 0.1, y0, y1 - y0); else m.caja(vid, f, c, 0.1, hasta - 0.5, y0, y1 - y0);
    for (let k = 0; k <= n; k++) { const q = 0.25 + k * (hasta - 0.5) / n; if (eje === 'u') m.caja(mon, q, f + s * 0.06, 0.1, 0.12, y0, y1 - y0); else m.caja(mon, f + s * 0.06, q, 0.12, 0.1, y0, y1 - y0); }
  }
  for (let k = 0; k <= 8; k++) col.cilindros.push([...m.P(0.6 + k * (L - 1.2) / 8, W - 0.5), 0.24, 0.15, H - 0.45]);
  for (let k = 0; k < 5; k++) col.cilindros.push([...m.P(L - 0.5, 0.6 + k * (W - 1.1) / 5), 0.24, 0.15, H - 0.45]);
  const mo = g('Marco_lucernario_gobierno', '#8f8c84', e), lu = g('Lucernario_gobierno', '#8fa3a5', {...e, rugosidad: 0.25}), q = centrado([-131, -65.6], m.giro);
  q.caja(mo, 0, 0, 7, 11.6, alto + 0.76, 0.35);
  for (let k = 0; k < 5; k++) q.caja(lu, 0, -4.5 + k * 2.25, 6.5, 1.5, alto + 1.11, 0.4);
  m.caja(g('Marquesina_gobierno', '#f7f5ee', e), L - 9, W + 1.5, 17, 2.6, 2.9, 0.22);
  for (const u of [L - 17, L - 11.5, L - 6, L - 1]) m.caja(col, u, W + 2.6, 0.18, 0.18, 0, 2.9);
  objeto('gobierno', h, 'Edificio de Gobierno: dos niveles acristalados, planta baja remetida, faldón rojo y lucernario de cinco bandas', 'OSM (huella) · IPN (niveles y fotografías) · ESRI (lucernario) · ILUST (altura y módulos)', 'medir la altura de Gobierno y su entrada principal');
}

// ───────────── Cafetería: cuerpo acristalado de dos niveles bajo un cascarón plegado ─────────────
{
  const e = {edificio: 'cafeteria'}, m = centrado([-94.6, -26.1], 0.17), LL = 16.6, WW = 6.4;
  const casc = g('Cascaron_cafeteria', aerea.azoteas.cafeteria, {...e, doble: true}), nerv = g('Nervios_cafeteria', '#93493a', {...e, doble: true});
  const y = s => 4.1 + 5.2 * (1 - s * s), pliegue = t => Math.abs(Math.sin(5 * Math.PI * (t + 1) / 2));
  const S = (s, t, dy = 0) => { const l = LL - 1.7 * (1 - pliegue(t)), w = WW * (1 - 0.34 * Math.abs(s) ** 2.6); const [x, z] = m.P(s * l, t * w); return [x, y(s) + 0.75 * pliegue(t) * (1 - 0.3 * s * s) + dy, z]; };
  const nu = 24, nv = 40;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const s0 = -1 + 2 * i / nu, s1 = -1 + 2 * (i + 1) / nu, t0 = -1 + 2 * j / nv, t1 = -1 + 2 * (j + 1) / nv; cuad(casc, S(s0, t0), S(s0, t1), S(s1, t1), S(s1, t0)); }
  for (let j = 0; j < nv; j++) for (const s of [-1, 1]) cuad(nerv, S(s, -1 + 2 * j / nv), S(s, -1 + 2 * (j + 1) / nv), S(s, -1 + 2 * (j + 1) / nv, -0.22), S(s, -1 + 2 * j / nv, -0.22));
  for (let i = 0; i < nu; i++) for (const t of [-1, 1]) cuad(nerv, S(-1 + 2 * i / nu, t), S(-1 + 2 * (i + 1) / nu, t), S(-1 + 2 * (i + 1) / nu, t, -0.22), S(-1 + 2 * i / nu, t, -0.22));
  const col = g('Columnas_cafeteria', '#e8e4d9', e);
  for (const s of [-0.86, -0.4, 0.4, 0.86]) for (const t of [-0.8, 0.8]) { const [x, yy, z] = S(s, t); col.cilindros.push([r2(x), r2(z), 0.2, 0, r2(yy)]); }
  const cu = 9.8, cv = 4.4, vid = g('Ventanas_cafeteria', '#54707d', {...e, rugosidad: 0.2}), mon = g('Montantes_cafeteria', '#f4f2ea', e), lo = g('Losas_cafeteria', '#f4f1e8', e);
  lo.prismas.push({p: m.rect(-LL + 1, LL - 1, -5.6, 5.6), base: 0, alto: 0.15}, {p: m.rect(-cu, cu, -cv, cv), base: 0.15, alto: 0.45}, {p: m.rect(-cu - 0.3, cu + 0.3, -cv - 0.3, cv + 0.3), base: 2.95, alto: 0.45}, {p: m.rect(-cu - 0.2, cu + 0.2, -cv - 0.2, cv + 0.2), base: 5.75, alto: 0.2});
  g('Cuerpo_cafeteria', '#c9d2d3', e).prismas.push({p: m.rect(-cu + 0.2, cu - 0.2, -cv + 0.2, cv - 0.2), base: 0.6, alto: 5.15});
  for (const [y0, y1] of [[0.6, 2.95], [3.4, 5.75]]) {
    for (const s of [-1, 1]) { m.caja(vid, 0, s * (cv - 0.1), 2 * cu - 0.4, 0.1, y0, y1 - y0); m.caja(vid, s * (cu - 0.1), 0, 0.1, 2 * cv - 0.4, y0, y1 - y0); }
    for (let k = 0; k <= 12; k++) for (const s of [-1, 1]) m.caja(mon, -cu + 0.1 + k * (2 * cu - 0.2) / 12, s * cv, 0.12, 0.14, y0, y1 - y0);
    for (let k = 1; k < 5; k++) for (const s of [-1, 1]) m.caja(mon, s * cu, -cv + k * 2 * cv / 5, 0.14, 0.12, y0, y1 - y0);
  }
  objeto('cafeteria', huella(452332426), 'Cafetería: cuerpo acristalado de dos niveles bajo un cascarón rojo plegado', 'OSM (huella) · IPN (niveles y fotografías) · ESRI (forma en planta) · ILUST (alturas del cascarón)', 'medir la altura y los apoyos del cascarón');
}

// ───────────── Gimnasio: nave con bóveda rebajada y tragaluces; cuerpo bajo al oriente ─────────────
{
  const h = huella(452332422), m = marco(h[0], h[1]), L = m.L, W = Math.hypot(h[5][0] - h[0][0], h[5][1] - h[0][1]), e = {edificio: 'gimnasio'}, alero = 7.2, flecha = 2.6;
  const mu = g('Muros_gimnasio', '#ece7dc', e), te = g('Boveda_gimnasio', aerea.azoteas.gimnasio, {...e, doble: true, azotea: true}), tr = g('Tragaluces_gimnasio', '#6d5a55', {...e, rugosidad: 0.35}), vid = g('Ventanas_gimnasio', VIDRIO, {...e, rugosidad: 0.3}), pil = g('Pilastras_gimnasio', '#d9d3c5', e);
  mu.prismas.push({p: m.rect(0, L, 0, W), base: 0, alto: alero});
  const y = v => alero + 0.15 + flecha * (1 - (2 * v / W - 1) ** 2), n = 16, D = (u, v, dy = 0) => { const [x, z] = m.P(u, v); return [x, y(Math.min(W, Math.max(0, v))) + dy, z]; };
  for (let k = 0; k < n; k++) {
    const a = -0.4 + (W + 0.8) * k / n, b = -0.4 + (W + 0.8) * (k + 1) / n;
    cuad(te, D(-0.4, a), D(-0.4, b), D(L + 0.4, b), D(L + 0.4, a));
    for (const u of [0.02, L - 0.02]) { const v0 = Math.max(0, a), v1 = Math.min(W, b), [x0, z0] = m.P(u, v0), [x1, z1] = m.P(u, v1); cuad(g('Timpanos_gimnasio', '#ece7dc', {...e, doble: true}), [x0, alero, z0], [x1, alero, z1], [x1, y(v1), z1], [x0, y(v0), z0]); }
  }
  for (const [i, fv] of [0.15, 0.38, 0.62, 0.85].entries()) for (let k = 0; k < 11; k++) m.caja(tr, L * (k + 0.5 + 0.06 * i) / 11.3, W * fv, 1.7, 1, y(W * fv) - 0.3, 0.55);
  for (let k = 0; k <= 7; k++) for (const [v, s] of [[0, -1], [W, 1]]) m.caja(pil, 0.3 + k * (L - 0.6) / 7, v + s * 0.15, 0.5, 0.3, 0, alero);
  for (let k = 0; k < 7; k++) for (const [v, s] of [[0, -1], [W, 1]]) m.caja(vid, 0.3 + (k + 0.5) * (L - 0.6) / 7, v + s * 0.04, 3.9, 0.08, 4.9, 1.5);
  m.caja(g('Puertas_gimnasio', '#33424c', e), -0.05, W / 2, 0.1, 3.4, 0, 2.7);
  const b = marco(h[2], h[3]), Lb = b.L, Wb = Math.hypot(h[4][0] - h[3][0], h[4][1] - h[3][1]), ab = 3.6;
  mu.prismas.push({p: b.rect(0, Lb, 0, Wb), base: 0, alto: ab});
  g('Azotea_cuerpo_bajo_gimnasio', '#a1665b', e).prismas.push({p: b.rect(-0.3, Lb + 0.3, -0.3, Wb + 0.3), base: ab, alto: 0.25});
  for (const u of [6.2, 8.4, 10.6]) g('Domos_cuerpo_bajo', '#e9e6dd', e).cilindros.push([...b.P(u, 9.6), 0.45, ab + 0.25, 0.4]);
  for (let k = 0; k < 6; k++) b.caja(vid, 1.6 + k * 2.95, -0.04, 1.9, 0.08, 2, 0.9);
  b.caja(g('Puertas_gimnasio', '#33424c', e), Lb + 0.05, Wb * 0.4, 0.1, 1.8, 0, 2.3);
  objeto('gimnasio', m.rect(0, L, 0, W), 'Gimnasio: nave con bóveda rebajada y 44 tragaluces en cuatro filas', 'OSM (huella) · IPN (nombre) · ESRI (tragaluces) · ILUST (alturas, ventanas y puertas)', 'medir la altura del gimnasio');
  objeto('gimnasio-cuerpo-bajo', b.rect(0, Lb, 0, Wb), 'Cuerpo bajo de techo rojo al oriente del gimnasio', 'OSM (huella) · ESRI (techo) · ILUST (un nivel)', 'confirmar el uso del cuerpo bajo del gimnasio');
}

// ───────────── Andadores techados: losa roja sobre marcos de acero ─────────────
function andador(id, wid, eje, anchos, texto, falta) {
  const e = {edificio: id}, p = huella(wid), ro = g('Techo_' + id, ROJO, e), ac = g('Marcos_' + id, ACERO, e);
  ro.prismas.push({p, base: 3, alto: 0.16});
  g('Piso_' + id, '#ddd8ca', e).planos.push({p, y: 0.135});
  for (let i = 1; i < eje.length; i++) {
    const m = marco(eje[i - 1], eje[i]), n = Math.max(1, Math.round((m.L - 3) / 4.5)), ancho = Array.isArray(anchos) ? anchos[i - 1] : anchos;
    for (const s of [-1, 1]) m.caja(ac, m.L / 2, s * (ancho / 2 - 0.25), m.L - 1, 0.12, 2.82, 0.18);
    for (let k = 0; k <= n; k++) { const u = 1.5 + k * (m.L - 3) / n; m.caja(ac, u, 0, 0.12, ancho - 0.5, 2.7, 0.14); for (const s of [-1, 1]) m.caja(ac, u, s * (ancho / 2 - 0.25), 0.14, 0.14, 0, 2.85); }
  }
  objeto(id, p, texto, 'OSM (huella) · IPN (croquis y fotografías) · ILUST (altura y separación de postes)', falta);
}
andador('andador-gobierno-a', 453544633, [[-128.6, -50.9], [-138.1, -5.6]], 4.4, 'Andador techado de Gobierno al Edificio A', null);
andador('andador-a-b', 453544634, [[-73.2, 7.9], [9.3, 25.1], [12.9, 8.1]], 4, 'Andador techado entre los Edificios A y B', 'corregir el andador A–B: en la imagen queda unos 3 m al sur de OSM');
andador('andador-periferico', 453544635, [[17.9, -29], [26, -61.4], [120.8, -37.5], [134, -90]], [4.2, 4.2, 2.9], 'Andador techado del Edificio C a Periférico', 'recorrer el andador a Periférico: los árboles tapan el techo');

// ───────────── Aulas prefabricadas y construcciones ligeras vistas en la imagen ─────────────
function prefabricada(id, c, ancho, fondo, giro, texto, {alto = 2.8, techo = '#f4f3ee', muro = '#e8e8e2', fuente = 'ESRI (posición y techo) · ILUST (altura y ventanas)', falta = null, ventanas = true} = {}) {
  const m = centrado(c, giro), a = ancho / 2, f = fondo / 2, mu = g('Prefabricadas_muros_' + muro.slice(1), muro), te = g('Prefabricadas_techos_' + techo.slice(1), techo);
  mu.prismas.push({p: m.rect(-a, a, -f, f), base: 0, alto}); te.prismas.push({p: m.rect(-a - 0.25, a + 0.25, -f - 0.25, f + 0.25), base: alto, alto: 0.18});
  g('Prefabricadas_base', '#b9b4a6').prismas.push({p: m.rect(-a - 0.1, a + 0.1, -f - 0.1, f + 0.1), base: 0, alto: 0.25});
  if (ventanas) {
    const vid = g('Ventanas_prefabricadas', VIDRIO, {rugosidad: 0.3}), pu = g('Puertas_prefabricadas', '#4a5a62'), largoU = ancho >= fondo, largo = largoU ? ancho : fondo, n = Math.max(1, Math.floor(largo / 3));
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) { const q = -largo / 2 + (k + 0.5) * largo / n, es = s > 0 && k % 3 === 0;
      const poner = (G, w, b, h) => largoU ? m.caja(G, q, s * (f + 0.03), w, 0.08, b, h) : m.caja(G, s * (a + 0.03), q, 0.08, w, b, h);
      if (es) poner(pu, 1, 0.25, 2.1); else poner(vid, 1.9, 1.15, 1.1); }
  }
  const p = m.rect(-a, a, -f, f); objeto(id, p, texto, fuente, falta, {bloquea: true}); return p;
}
const PRE = {fuente: 'ESRI (posición y techo) · IPN (croquis de Posgrado: «Aulas») · ILUST (altura y ventanas)', falta: 'confirmar cuáles aulas prefabricadas siguen en uso y su número'};
for (const [i, [c, a, f]] of [[[-28.7, 29.4], 12.4, 8.8], [[-26.4, 39.9], 6.4, 9.2], [[-30.2, 51], 6.4, 6.4], [[-24.6, 57.2], 5.4, 13], [[-17.8, 30.8], 6.8, 6], [[-10.3, 31.2], 6.8, 3.2], [[13, 39.2], 5, 10.4], [[23.5, 47.8], 6.2, 21.6]].entries())
  prefabricada('aula-prefabricada-' + (i + 1), c, a, f, EJE, 'Aula prefabricada en el estacionamiento de Av. Arenal', PRE);
prefabricada('aula-prefabricada-oriente-c', [114.6, -24], 4.6, 8, 0.24, 'Aula prefabricada al oriente del Edificio C', {fuente: 'ESRI (posición) · IPN (Memoria 2022: traslado al extremo oriente de C) · ILUST (altura y ventanas)', falta: 'confirmar el uso del aula al oriente del Edificio C'});
const SINID = 'identificar en sitio la construcción ligera';
prefabricada('caseta-plaza', [-102.6, -78], 4.6, 5.2, 0.05, 'Caseta de techo rojo junto a la explanada', {techo: '#c05c49', muro: '#f1eee6', falta: SINID});
prefabricada('caseta-gris-poniente', [-132.6, 26.6], 6.4, 6.6, 0.25, 'Construcción ligera gris al sur del Edificio A', {techo: '#8f9c95', falta: SINID, ventanas: false});
prefabricada('caseta-roja-poniente', [-147, 23.6], 8.4, 4.6, 0.27, 'Construcción baja de techo rojo junto al límite sur', {techo: '#a8543f', falta: SINID, ventanas: false});
prefabricada('caseta-arenal', [29.8, 78], 3.6, 3.8, 0.1, 'Caseta gris junto al acceso de Av. Arenal', {techo: '#aab6ba', falta: SINID});
prefabricada('cobertizo-futbol', [131, 27.4], 12.4, 6.4, 0.3, 'Cobertizo de techo claro al borde del campo de futbol', {techo: '#dccbb4', falta: SINID, ventanas: false});
prefabricada('cobertizo-alberca', [142.4, 104.6], 6.6, 8.6, 0.22, 'Construcción de techo claro al oriente de la alberca', {techo: '#dfd2b8', falta: SINID, ventanas: false});
prefabricada('caseta-esquina-sur', [142.2, 115.6], 2.8, 5.6, 0.22, 'Construcción angosta de techo rojo en la esquina sur', {techo: '#a8543f', falta: SINID, ventanas: false});
prefabricada('modulo-canchas', [194.4, 72.2], 7.4, 2.6, -0.62, 'Módulo blanco junto a las canchas', {falta: SINID, ventanas: false});
prefabricada('modulo-lindero', [152.6, 103], 8.6, 2.8, -0.62, 'Módulo blanco junto al lindero suroriente', {falta: SINID, ventanas: false});

/** Cubierta ligera sobre postes. */
function cubierta(id, p, alto, color, texto, fuente, falta) {
  g('Cubiertas_' + color.slice(1), color).prismas.push({p, base: alto, alto: 0.2});
  const po = g('Postes_de_cubiertas', '#d9dcdf', {metal: 0.3});
  for (const [i, a] of p.entries()) { const b = p[(i + 1) % p.length], c = centroide(p), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let k = 0; k < n; k++) { const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; po.cajas.push([r2(q[0] + (c[0] - q[0]) * 0.05), r2(q[1] + (c[1] - q[1]) * 0.05), 0.18, 0.18, 0, alto, EJE]); } }
  objeto(id, p, texto, fuente, falta, {bloquea: true});
}
const F1 = 'ESRI (posición y color) · ILUST (altura y postes)';
cubierta('toldo-azul', [[-97.6, -92.6], [-81.8, -89.4], [-82.4, -86.6], [-98.2, -89.8]], 3, '#6f93b8', 'Toldo azul al norte de la explanada', F1, null);
{ // Cubierta larga del límite poniente: cinco tramos de color distinto.
  const m = marco([-157.4, -119], [-201.6, -61.4]), cor = [[0, 0.33, '#9db3ba'], [0.33, 0.47, '#f5f4ef'], [0.47, 0.67, '#c98a78'], [0.67, 0.79, '#8ba6ae'], [0.79, 0.98, '#f5f4ef']];
  for (const [i, [a, b, c]] of cor.entries()) cubierta('cubierta-poniente-' + (i + 1), m.rect(m.L * a + 0.1, m.L * b - 0.1, -9, -0.8), 4, c, `Cubierta ligera del límite poniente, tramo ${i + 1} de 5`, F1, 'identificar el uso de la cubierta poniente');
}

// ───────────── Pisos: explanada, patios, plazoleta y superficies ─────────────
const plano = (nombre, color, p, y) => g(nombre, color).planos.push({p: p.map(q => q.map(r2)), y});
const plaza = [[-110.4, -93.6], [-72.2, -84.6], [-82, -44.6], [-100.4, -47.6], [-101.6, -37.2], [-117, -41.4], [-117.4, -47.6], [-111.4, -75.6]];
plano('Explanada_civica', '#8b8178', plaza, 0.1);
{
  const ra = g('Rayas_explanada', '#efe6c4');
  for (const [a, b] of [[[-102.4, -74], [-108.2, -43]], [[-108.2, -43], [-101.6, -41.6]]]) { const m = marco(a, b); ra.planos.push({p: m.rect(0, m.L, -0.09, 0.09), y: 0.115}); }
  const m = centrado([-87.4, -63.8], 0.23); g('Simbolo_accesibilidad', '#cfe4ec').planos.push({p: m.rect(-1.5, 1.5, -1.5, 1.5), y: 0.115}); g('Simbolo_accesibilidad_figura', '#3f7fa8').planos.push({p: m.rect(-0.9, 0.9, -0.25, 0.25), y: 0.125}, {p: m.rect(-0.25, 0.25, -0.9, 0.9), y: 0.125});
  objeto('explanada', plaza, 'Plaza Cívica: explanada de adoquín gris pardo con rayas y símbolo de accesibilidad pintados', 'IPN (nombre en el croquis) · ESRI (forma y pintura)', 'medir la explanada');
}
{ // Astas y monumento
  const as = g('Astas_bandera', '#d9dcdf', {metal: 0.4}), ba = g('Base_astas', '#d8d3c6'), m = centrado([-80.4, -66], 1.8);
  ba.prismas.push({p: m.rect(-4.4, 4.4, -1.1, 1.1), base: 0, alto: 0.4});
  for (const [k, h] of [[-3, 9], [0, 11], [3, 9]]) as.cilindros.push([...m.P(k, 0), 0.07, 0.4, h]);
  const [x, z] = m.P(0, 0); for (const [i, c] of [['verde', '#006847'], ['blanco', '#f5f5f2'], ['rojo', '#ce1126']].entries()) g('Bandera_' + c[0], c[1]).cajas.push([r2(x + 0.55 + i * 0.85), z, 0.85, 0.04, 9.7, 1.5, 0]);
  objeto('astas', m.rect(-4.4, 4.4, -1.1, 1.1), 'Astas de la explanada', 'IPN (el croquis de Posgrado rotula «Astas») · ILUST (posición, número y altura)', 'ubicar y contar las astas', {bloquea: true});
  const jar = [[-99.8, -44.4], [-90.2, -42.6], [-91.6, -34.9], [-101, -36.4]]; plano('Jardin_monumento', '#8fae6d', jar, 0.12);
  const c = [-94.6, -39.2], go = g('Escultura_gota', '#e6e4da', {doble: true}), N = 14, per = [[0.35, 0.5], [1.35, 1.3], [1.6, 2.1], [1.25, 3.1], [0.7, 4.1], [0.22, 5], [0, 5.5]];
  for (let i = 0; i < per.length - 1; i++) for (let k = 0; k < N; k++) { const q = (j, a) => [c[0] + per[j][0] * Math.cos(a), per[j][1], c[1] + per[j][0] * 0.45 * Math.sin(a)], a0 = k / N * 2 * Math.PI, a1 = (k + 1) / N * 2 * Math.PI; cuad(go, q(i, a1), q(i, a0), q(i + 1, a0), q(i + 1, a1)); }
  ba.cajas.push([...c, 2.6, 1.6, 0, 0.55, 0.17], [-87.6, -37, 2.4, 2.4, 0, 0.35, 0.17], [-87.6, -37, 0.9, 0.9, 0.35, 1.7, 0.17]);
  objeto('monumento', jar, 'Jardín con escultura en forma de gota y pedestal junto a la cafetería', 'ESRI (posición y contorno) · ILUST (altura y volumen)', 'identificar la escultura y medirla', {bloquea: true}); bloqueos.push([[-89, -38.4], [-86.2, -38.4], [-86.2, -35.6], [-89, -35.6]]);
}
{ // Plazoleta semicircular del acceso Periférico
  const c = [110.6, -44.2], tonos = ['#d9cba6', '#c6b68e'];
  for (let k = 0; k < 6; k++) { const r0 = 2 + k * 1.75, r1 = r0 + 1.72, p = [], n = 18, a0 = Math.PI * 1.02, a1 = Math.PI * 1.98; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([c[0] + r1 * Math.cos(a), c[1] + r1 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([c[0] + r0 * Math.cos(a), c[1] + r0 * Math.sin(a)]); } plano('Plazoleta_tono_' + k % 2, tonos[k % 2], p, 0.105); }
  objeto('plazoleta', [[98.4, -56.4], [122, -56.4], [122, -44], [98.4, -44]], 'Plazoleta semicircular de piedra junto al andador a Periférico', 'ESRI (forma y tono)', 'medir la plazoleta', {bloquea: true});
}
const patio = (id, p, texto, falta = null) => { plano('Patios_de_concreto', '#cdc7b8', p, 0.09); objeto(id, p, texto, 'ESRI (forma y tono)', falta); };
patio('patio-b', [[-38, 0.6], [1.6, 9.6], [-0.2, 16.4], [-39.6, 8]], 'Patio de concreto entre el Edificio B y el andador A–B');
patio('patio-poniente-a', [[-147.4, 13], [-135, 15.8], [-137.4, 22.4], [-148.6, 19.6]], 'Patio al poniente del Edificio A');
patio('acceso-c-oriente', [[103.6, -36], [118.6, -32.4], [113.2, -14], [102, -16.8]], 'Piso de concreto entre el Edificio C y el lindero oriente');
{ // Superficie clara sin identificar y patio cercado
  const p = [[158.4, 33], [170, 34.6], [184, 37.8], [222.6, 44.4], [217.6, 55.2], [195, 48.6], [157.4, 39.6]]; plano('Superficie_clara_sin_identificar', '#e9e7df', p, 0.09);
  objeto('franja-clara', p, 'Franja clara al norte de las canchas, dibujada como piso', 'ESRI (forma y tono)', 'identificar la franja clara al norte de las canchas (piso, gradas o techo)');
  const y = [[29.2, 38.8], [35, 40.2], [30.8, 58.2], [25.6, 57]], b = g('Murete_patio_cercado', '#c9b893'); for (let i = 0; i < 4; i++) { const m = marco(y[i], y[(i + 1) % 4]); m.caja(b, m.L / 2, 0, m.L + 0.2, 0.2, 0, 0.7); } plano('Patios_de_concreto', '#cdc7b8', y, 0.09);
  objeto('patio-cercado', y, 'Patio cercado junto a las aulas prefabricadas', 'ESRI (forma) · ILUST (altura del murete)', 'identificar el patio cercado', {bloquea: true});
}

// ───────────── Zona deportiva ─────────────
{ // Alberca: agua, carriles, andén, gradas y cubierta oriente
  const m = marco([103.6, 90.2], [129, 96.2]), and = huella(452332432), L = 25, W = 11.4;
  plano('Anden_alberca', '#dcd7ca', and, 0.1); const borde = g('Borde_alberca', '#f2f0e9'), ag = g('Agua_alberca', '#2f5f66', {rugosidad: 0.15}), ca = g('Carriles_alberca', '#1f444e'), cor = g('Corcheras_alberca', '#e8e2d2');
  borde.prismas.push({p: m.rect(-0.5, L + 0.5, -0.5, 0), base: 0, alto: 0.32}, {p: m.rect(-0.5, L + 0.5, W, W + 0.5), base: 0, alto: 0.32}, {p: m.rect(-0.5, 0, 0, W), base: 0, alto: 0.32}, {p: m.rect(L, L + 0.5, 0, W), base: 0, alto: 0.32});
  ag.planos.push({p: m.rect(0, L, 0, W), y: 0.2});
  for (let k = 0; k < 5; k++) ca.planos.push({p: m.rect(1.5, L - 1.5, W * (k + 0.5) / 5 - 0.12, W * (k + 0.5) / 5 + 0.12), y: 0.21});
  for (let k = 1; k < 5; k++) m.caja(cor, L / 2, W * k / 5, L, 0.1, 0.2, 0.08);
  for (let k = 0; k < 5; k++) m.caja(borde, -0.2, W * (k + 0.5) / 5, 0.6, 0.6, 0.32, 0.45);
  for (let k = 0; k < 4; k++) m.caja(g('Gradas_alberca', '#c9c4b6'), L / 2 - 4.5, W + 2.2 + k * 0.8, 24, 0.8, 0, 0.35 * (k + 1));
  objeto('alberca', m.rect(0, L, 0, W), 'Alberca al aire libre con cinco carriles, andén, bancos de salida y gradas al sur', 'OSM (recinto) · IPN (nombre y fotografías) · ESRI (lámina de agua) · ILUST (número de carriles y lugar de las gradas)', 'contar los carriles de la alberca y ubicar las gradas'); bloqueos.push(and);
  prefabricada('cuerpo-alberca', [129.4, 102.2], 6.4, 20.6, 0.23, 'Cuerpo alargado de techo rojo al oriente de la alberca', {alto: 3.2, techo: '#a05f52', muro: '#ece7dc', falta: 'confirmar si el cuerpo de la alberca son vestidores'});
}
for (const [id, wid, base, zona, bandas] of [['cancha-poniente', 452332424, '#5f7d80', '#a08a80', true], ['cancha-oriente', 452332425, '#5f7d80', '#9fa6bd', false]]) {
  const h = huella(wid), m = marco(h[0], h[1]), L = m.L, W = Math.hypot(h[3][0] - h[0][0], h[3][1] - h[0][1]);
  plano('Pintura_canchas_' + base.slice(1), base, h, 0.143); plano('Pintura_canchas_' + zona.slice(1), zona, m.rect(1.1, L - 1.1, 1, W - 1), 0.147);
  if (bandas) { plano('Pintura_canchas_azul', '#8fa3c4', m.rect(1.1, L - 1.1, W / 2 - 2.6, W / 2 + 2.6), 0.15); plano('Pintura_canchas_azul', '#8fa3c4', m.rect(1.1, L - 1.1, 1, 3), 0.15); }
  // Líneas de tres puntos, visibles en la imagen; el resto de la cancha lo dibuja el generador.
  for (const [v, s] of [[1.1, 1], [W - 1.1, -1]]) { const c = [L / 2, v + s * 1.6], ra = Math.min(6.7, L / 2 - 1.4), p = []; for (const rr of [ra, ra - 0.1]) { const t = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; t.push(m.P(c[0] + rr * Math.cos(a), c[1] + s * rr * Math.sin(a))); } p.push(...(rr === ra ? t : t.reverse())); } plano('Lineas_tres_puntos', '#f4f1e6', p, 0.158); }
  objeto(id, h, `Cancha de basquetbol ${bandas ? 'poniente, parda con franjas azules' : 'oriente, azul grisáceo'}, con contorno verde azulado`, 'OSM (huella y deporte) · ESRI (colores)', null); bloqueos.push(h);
}
objeto('campo-futbol', huella(452332423), 'Campo de futbol de pasto con porterías y líneas', 'OSM (huella y deporte) · IPN (nombre) · ILUST (líneas reglamentarias)', 'confirmar las medidas y las líneas del campo'); bloqueos.push(huella(452332423));

// ───────────── Estacionamientos: cajones a los lados de cada pasillo de OSM y camellones con guarnición amarilla ─────────────
const huellasDuras = [...[452332420, 452332421, 452332419, 452332418, 452332426, 452332422, 453544633, 453544634, 453544635].map(huella), ...bloqueos];
const servicios = osm.elementos.filter(e => e.etiquetas?.highway === 'service').map(e => e.puntos.map(M));
const peatones = osm.elementos.filter(e => e.etiquetas?.highway === 'footway').map(e => e.puntos.map(M));
const distSeg = ([x, z], [ax, az], [bx, bz]) => { const l = (bx - ax) ** 2 + (bz - az) ** 2, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); };
const lejosDe = (q, lineas, d) => lineas.every(l => l.slice(1).every((b, i) => distSeg(q, l[i], b) > d));
function cajones(id, ways) {
  const pol = huella(id), rayas = [], plazas = [];
  for (const w of ways) { const l = linea(w); for (let i = 1; i < l.length; i++) {
    const m = marco(l[i - 1], l[i]);
    for (const s of [-1, 1]) for (let u = 0.6; u + 2.5 <= m.L - 0.4; u += 2.5) {
      const q = m.rect(u, u + 2.5, s * 2.8, s * 7.8), c = m.P(u + 1.25, s * 5.3), dentro = [...q, c];
      if (!dentro.every(p => puntoEnAnillo(p, pol) && puntoEnAnillo(p, predio)) || dentro.some(p => huellasDuras.some(h => puntoEnAnillo(p, h)))) continue;
      if (!dentro.every(p => lejosDe(p, servicios, 2.65) && lejosDe(p, peatones, 1.4))) continue;
      if (plazas.some(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < 4.9 && !(Math.abs(p[2] - (m.giro + Math.PI / 2)) < 0.02 && Math.hypot(p[0] - c[0], p[1] - c[1]) > 2.4))) continue;
      plazas.push([...c, Math.round((m.giro + Math.PI / 2) * 1e4) / 1e4]);
      for (const uu of [u, u + 2.5]) { const y = [...m.P(uu, s * 2.8), ...m.P(uu, s * 7.8)]; if (!rayas.some(x => Math.hypot(x[0] - y[0], x[1] - y[1]) < 0.1)) rayas.push(y); }
    }
  } }
  return {osm: 'way/' + id, rayas, plazas};
}
const lotes = [cajones(452332427, [881858821, 881858819, 886937921, 886935186, 881858818]), cajones(452332430, [881858824, 886155373])];
{ // Camellones entre filas del estacionamiento norte
  const ejes = [[881858821, 881858819, 2], [881858819, 886937921, 0], [886935186, 881858818, 0]];
  const am = g('Guarnicion_amarilla', '#d9b154'), ti = g('Tierra_camellones', '#7f6a4c');
  for (const [cx, cz, largo] of [[-33.2, -57, 26], [-8.8, -50.6, 24], [-52.4, -57.6, 24]]) { const m = centrado([cx, cz], -1.318), p = m.rect(-largo / 2, largo / 2, -0.85, 0.85); ti.planos.push({p, y: 0.16}); for (const s of [-1, 1]) { m.caja(am, 0, s * 0.92, largo, 0.14, 0, 0.2); m.caja(am, s * largo / 2, 0, 0.14, 1.98, 0, 0.2); } objeto('camellon' + cx, p, 'Camellón con guarnición amarilla y árboles', 'ESRI (guarnición visible) · ILUST (largo)', null); }
}
objeto('estacionamiento-norte', huella(452332427), `Estacionamiento norte con ${lotes[0].plazas.length} cajones a los lados de los pasillos`, 'OSM (superficie y pasillos) · IPN (croquis) · ILUST (cajones de 2.5 × 5 m y autos)', 'contar los cajones del estacionamiento norte');
objeto('estacionamiento-poniente', huella(452332430), `Estacionamiento poniente con ${lotes[1].plazas.length} cajones a los lados de los pasillos`, 'OSM (superficie y pasillos) · IPN (croquis) · ILUST (cajones de 2.5 × 5 m y autos)', 'contar los cajones del estacionamiento poniente: el arbolado los tapa');
objeto('estacionamiento-arenal', huella(452332431), 'Estacionamiento de Av. Arenal, ocupado en parte por aulas prefabricadas; sin cajones porque no se distinguen', 'OSM (superficie) · IPN (croquis) · ESRI (ocupación)', 'levantar los cajones del estacionamiento de Av. Arenal');
objeto('vialidad-norte', (() => { const l = linea(452332428), m = marco(l[0], l.at(-1)); return m.rect(0, m.L, -3, 3); })(), 'Vialidad norte con guarnición, eje y luminarias', 'OSM (eje) · ILUST (ancho de 5 m y luminarias)', 'corregir la barda norte: en la imagen queda unos 4 m al sur del contorno de OSM');

// ───────────── Croquis web (mapa.js): la misma geometría, en unidades de 0.5 m ─────────────
const U = ([x, z]) => [Math.round((x + 240) * 2), Math.round((z + 135) * 2)];
const cuadro = ([x, z], l) => [[x - l, z - l], [x + l, z - l], [x + l, z + l], [x - l, z + l]];
const el = (id, nombre, tipo, corto, poligono, altura, detalle, etiqueta = centroide(poligono)) => ({id, nombre, tipo, ...(corto ? {corto} : {}), altura, poligono: poligono.map(U), etiqueta: U(etiqueta), detalle});
const bar = (p, a, b, c, d) => [p[a], p[b], p[c], p[d]];
const mapa = {
  nombre: 'ESCA Tepepan', titulo: 'Escuela Superior de Comercio y Administración, Unidad Tepepan',
  descripcion: 'Edificios, andadores techados, estacionamientos y zona deportiva de la unidad en Periférico Sur. El norte queda hacia arriba. Las alturas son esquemáticas y la posición de los accesos es aproximada.',
  fuente: 'https://www.escatep.ipn.mx/conocenos/instalaciones.html', atribucion: '© colaboradores de OpenStreetMap', urlAtribucion: 'https://www.openstreetmap.org/copyright',
  ancho: 960, alto: 540, contorno: predio.map(U),
  elementos: [
    el('estacionamiento-norte', 'Estacionamiento norte', 'estacionamiento', 'E', huella(452332427), 0, 'Estacionamiento arbolado entre la Plaza Cívica y el Edificio B.'),
    el('estacionamiento-poniente', 'Estacionamiento poniente', 'estacionamiento', 'E', huella(452332430), 0, 'Estacionamiento arbolado del lado del acceso Salubridad.'),
    el('estacionamiento-arenal', 'Estacionamiento de Av. Arenal', 'estacionamiento', 'E', huella(452332431), 0, 'Estacionamiento del lado de Av. Arenal. Una parte está ocupada por aulas prefabricadas.'),
    el('plaza-civica', 'Plaza Cívica', 'referencia', 'Plaza', plaza, 0, 'Explanada frente al Edificio de Gobierno.', [-94, -66]),
    el('campo-futbol', 'Campo de futbol', 'referencia', 'Futbol', huella(452332423), 0, 'Campo de pasto de la zona deportiva.'),
    el('canchas-basquetbol', 'Canchas de basquetbol', 'referencia', 'Básquet', [huella(452332424)[0], huella(452332425)[1], huella(452332425)[2], huella(452332424)[3]], 0, 'Dos canchas al oriente del campo de futbol.'),
    el('alberca', 'Alberca', 'referencia', 'Alberca', huella(452332432), 0, 'Alberca al aire libre, al oriente del gimnasio.'),
    el('andador-gobierno-a', 'Andador techado de Gobierno al Edificio A', 'andador', '', huella(453544633), 6, 'Paso cubierto entre el Edificio de Gobierno y el Edificio A.'),
    el('andador-a-b', 'Andador techado de A a B', 'andador', '', huella(453544634), 6, 'Paso cubierto al sur del Edificio B que llega al Edificio A.', [-30, 17]),
    el('andador-periferico', 'Andador techado a Periférico', 'andador', '', huella(453544635), 6, 'Paso cubierto del Edificio C al acceso de Periférico Sur.', [70, -50]),
    el('gobierno', 'Edificio de Gobierno', 'edificio', 'G', [huella(452332420)[0], huella(452332420)[1], huella(452332420)[2], huella(452332420)[6]], 22, 'Planta baja: auditorio, Recursos Materiales y Relaciones Públicas. Primer nivel: Dirección y oficinas.'),
    el('cafeteria', 'Cafetería', 'edificio', 'Caf', huella(452332426), 22, 'Dos niveles: comedor y, en la planta alta, Sala de Maestros.', [-94.6, -26.1]),
    el('edificio-a', 'Edificio A', 'edificio', 'A', A, 44, 'Cuatro niveles. Planta baja: Extensión y Apoyos Educativos, Servicio Médico, Orientación Educativa, jefaturas de carrera, Formación Básica, Prefectura y Estructura Educativa. Primer nivel: CAE.'),
    el('edificio-b', 'Edificio B', 'edificio', 'B', bar(B, 0, 1, 4, 5), 44, 'Cuatro niveles. Planta baja: Servicios Estudiantiles, Biblioteca de Posgrado y Gestión Escolar. Primer nivel: Decanato. Tercer nivel: Posgrado e Investigación.'),
    el('edificio-c', 'Edificio C', 'edificio', 'C', C, 44, 'Cuatro niveles. Planta baja: CELEX, Capital Humano, Aula Siglo XXI, Protección Civil, UPIS, UTEyCV y Asesoría Fiscal. Primer nivel: Tutorías. Tercer nivel: Unidad de Informática.'),
    el('gimnasio', 'Gimnasio', 'edificio', 'Gim', huella(452332422), 28, 'Actividades deportivas. El sitio no publica sus niveles ni su altura.'),
    el('acceso-periferico', 'Acceso Periférico Sur', 'acceso', '1', cuadro([133.6, -90], 3), 0, 'Entrada peatonal por Periférico Sur. Posición aproximada.'),
    el('acceso-salubridad-vehicular', 'Acceso Salubridad', 'acceso', '2', cuadro([-191.5, -46.7], 3), 0, 'Entrada vehicular del lado poniente. Posición según el camino de OpenStreetMap.'),
    el('acceso-arenal-vehicular', 'Acceso Av. Arenal', 'acceso', '3', cuadro([18.6, 81], 3), 0, 'Entrada por Av. Arenal. Posición según el camino de OpenStreetMap.'),
  ],
};
fs.writeFileSync(new URL('mapa.js', dir), '// Generado por construir-detalles.mjs con la geometría de OpenStreetMap (ODbL) y los nombres del croquis oficial.\nwindow.MAPA_IPN = ' + JSON.stringify(mapa, null, 1).replace(/\[\s+(-?\d+),\s+(-?\d+)\s+\]/g, '[$1,$2]').replace(/\],\s+\[/g, '],[') + ';\n');
objeto('acceso-periferico', cuadro([131, -92], 4), 'Acceso peatonal de Periférico Sur', 'IPN (nombre) · OSM (llegada del andador)', 'medir la puerta de Periférico');
objeto('acceso-salubridad', cuadro([-190, -45], 4), 'Acceso vehicular Salubridad: vano en la barda', 'IPN (nombre) · OSM (camino) · ILUST (ancho)', 'ubicar la caseta y la plaza del acceso Salubridad');
objeto('acceso-arenal', cuadro([20, 77], 4), 'Acceso vehicular de Av. Arenal: vano en la barda', 'IPN (nombre) · OSM (camino) · ILUST (ancho)', 'confirmar si la caseta gris es la de vigilancia de Av. Arenal');

// ───────────── 50 zonas de igual superficie, todas dentro del predio ─────────────
const recorte = (a, k, lim, menor) => { const s = []; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], dp = menor ? lim - p[k] : p[k] - lim, dq = menor ? lim - q[k] : q[k] - lim; if (dp >= 0) s.push(p); if (dp * dq < 0) { const t = dp / (dp - dq); s.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return s; };
const partir = (a, k, n) => { const total = area(a), v = a.map(p => p[k]), ini = Math.min(...v), fin = Math.max(...v), cortes = [ini]; for (let i = 1; i < n; i++) { let lo = ini, hi = fin; for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; if (area(recorte(a, k, m, true)) < total * i / n) lo = m; else hi = m; } cortes.push((lo + hi) / 2); } cortes.push(fin); return cortes.slice(1).map((c, i) => recorte(recorte(a, k, c, true), k, cortes[i], false)); };
const zonas = partir(predio, 0, 10).flatMap((c, i) => partir(c, 1, 5).map((p, j) => ({id: 'Z' + String(j * 10 + i + 1).padStart(2, '0'), columna: i + 1, fila: j + 1, area: Math.round(area(p)), poligono: p.map(q => q.map(r2))}))).sort((a, b) => a.id.localeCompare(b.id));
const toca = (p, q) => { const muestra = a => { const s = [centroide(a)]; for (let i = 0; i < a.length; i++) for (let k = 0; k < 24; k++) { const b = a[(i + 1) % a.length]; s.push([a[i][0] + (b[0] - a[i][0]) * k / 24, a[i][1] + (b[1] - a[i][1]) * k / 24]); } return s; }; return muestra(p).filter(x => puntoEnAnillo(x, q)).length > 2 || muestra(q).filter(x => puntoEnAnillo(x, p)).length > 2; };
for (const z of zonas) z.objetos = objetos.filter(o => toca(o.poligono, z.poligono)).map(o => o.id);

// ───────────── Salida ─────────────
const piezas = [...grupos.values()].map(x => Object.fromEntries(Object.entries(x).filter(([, v]) => !Array.isArray(v) || v.length)));
const compacto = o => JSON.stringify(o);
const detalles = {
  fuente: 'ESCA Tepepan por 50 zonas (Esri World Imagery z19, consulta del 2026-12-24; croquis y fotografías del IPN).',
  aviso: 'Alturas, módulos de fachada, cajones, autos, personas, mobiliario y equipamiento sin fuente son aproximados o ilustrativos. Detalle por zona en REVISION_50_ZONAS_2026-12-24.md.',
  sinEquiposDeAzotea: 'La imagen aérea no muestra tinacos ni cubos de escalera sobre las azoteas.',
  rayasClaras: true, copasLibres: true,
  bloqueos: bloqueos.map(p => p.map(q => q.map(r2))), cajones: lotes, piezas,
};
fs.writeFileSync(new URL('detalles-zonas.json', dir), '{\n' + Object.entries(detalles).map(([k, v]) => ` ${compacto(k)}: ` + (Array.isArray(v) ? '[\n' + v.map(x => '  ' + compacto(x)).join(',\n') + '\n ]' : compacto(v))).join(',\n') + '\n}\n');
fs.writeFileSync(new URL('zonas.json', dir), JSON.stringify({nota: 'Diez columnas y cinco filas de igual superficie dentro del contorno de OSM. Metros del modelo.', zonas, objetos: objetos.map(({poligono, ...o}) => o)}, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1,$2]') + '\n');

// ───────────── Documento por zona ─────────────
const porId = new Map(objetos.map(o => [o.id, o])), unicos = a => [...new Set(a)];
const fuentesDe = o => o.fuente.split(' · ').map(f => f.split(' ')[0]);
const filas = zonas.map(z => {
  const os = z.objetos.map(id => porId.get(id)), copas = aerea.copas.filter(([x, zz]) => puntoEnAnillo([x, zz], z.poligono)).length;
  const c = centroide(z.poligono).map(Math.round);
  const cuenta = os.map(o => o.hecho.split(/[:,;]| con | y espalda/)[0]), hecho = [...unicos(cuenta).map(t => cuenta.filter(x => x === t).length > 1 ? `${t} (${cuenta.filter(x => x === t).length})` : t), copas ? `${copas} ${copas === 1 ? 'copa estimada' : 'copas estimadas'}` : ''].filter(Boolean).join('. ') + '.';
  const fuentes = unicos([...os.flatMap(fuentesDe), ...(copas ? ['ESRI'] : [])]);
  const falta = unicos(os.map(o => o.falta).filter(Boolean)).map(t => t[0].toUpperCase() + t.slice(1)).join('. ');
  return `| ${z.id} | ${c[0]}, ${c[1]} | ${hecho} | ${fuentes.join(', ')} | ${falta ? falta + '.' : copas ? 'Confirmar el arbolado en sitio.' : 'Nada pendiente.'} |`;
});
fs.writeFileSync(new URL('REVISION_50_ZONAS_2026-12-24.md', dir), `# ESCA Tepepan · 50 zonas · 24 de diciembre de 2026

El predio se dividió en **50 zonas de ${zonas[0].area.toLocaleString('en-US')} m²**, todas dentro del contorno de OpenStreetMap: diez columnas de poniente a oriente y cinco filas de norte a sur. Z01 a Z10 son la fila norte y Z41 a Z50 la fila sur. Los polígonos están en [zonas.json](zonas.json) y se ven en [plano_50_zonas.png](plano_50_zonas.png).

Claves de fuente:

- **OSM:** huellas y ejes de OpenStreetMap, © colaboradores de OpenStreetMap, ODbL 1.0.
- **IPN:** nombres, niveles, usos y fotografías publicados por la escuela y el Instituto.
- **ESRI:** posición, forma o color estimados a ojo sobre Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics). La imagen no se guarda.
- **ILUST:** medida o forma supuesta. No sale de una fuente y no debe tomarse como real.

El centro va en metros del modelo (x al este, z al sur). Ninguna zona se visitó.

| Zona | Centro | Qué se hizo | Fuente | Qué falta |
| --- | --- | --- | --- | --- |
${filas.join('\n')}

## Cómo se dibujó cada elemento

| Elemento | Fuente |
| --- | --- |
${unicos(objetos.map(o => `| ${o.hecho} | ${o.fuente} |`)).join('\n')}
| Arbolado: ${aerea.copas.length} copas estimadas; el tronco se corre fuera de pasillos y cajones, y la copa se achica para no entrar en edificios ni canchas | ESRI (posición y tamaño) · ILUST (altura y forma) |
| Barda, luminarias, bancas, botes, autos y personas | ILUST, con las reglas del generador |

## Pendiente en todo el plantel

- Medir alturas. Todas usan un entrepiso estimado de 3.4 m, salvo las del gimnasio y el cascarón de la cafetería, que también son estimadas.
- Trazar interiores. Las fuentes públicas dicen qué hay en cada nivel, pero no dan planos con medidas.
- Ubicar las 19 mesas de concreto que cita la Memoria 2022 del IPN.
- Contrastar el contorno: OSM incluye al nororiente una cuña que en la imagen parece del predio vecino y deja fuera la plaza del acceso Salubridad.
`);
console.log(`${piezas.length} mallas, ${piezas.reduce((n, p) => n + (p.cajas?.length ?? 0), 0)} cajas, ${lotes.map(l => l.plazas.length)} cajones, ${objetos.length} objetos, zonas de ${Math.min(...zonas.map(z => z.area))} a ${Math.max(...zonas.map(z => z.area))} m², zonas sin objetos: ${zonas.filter(z => !z.objetos.length).map(z => z.id)}`);
