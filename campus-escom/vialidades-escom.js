// vialidades-escom.js · Av. Juan de Dios Bátiz, Corredor Computacional IPN y superficies vecinas.
// Lo que cae en el plano se dibuja en `world` (viaja en el GLB y el plano 2D); lo de fuera sólo existe en la vista, para que las calles no terminen en seco.
// Ejes y superficies: OpenStreetMap (calles-escom.js). Anchos, guarniciones, rayas y camellón aproximados.
import * as THREE from 'three';
import {SUPERFICIES, CAMINO} from 'calles-escom';
import {EJE, ORIENTE as O, PONIENTE as P, INTERNA, COTA, AVANCE as A, ENTRADA, BOCAS, LUGARES_AVENIDA, FILA_AVENIDA, curva} from 'trazo-calles';

const C = {asfalto: '#6f7274', interna: '#7c7e7c', blanco: '#ece9df', amarillo: '#d9a92e', banqueta: '#c3beb1', concreto: '#cfcabd', guarnicion: '#d8d3c4', pasto: '#87a565', cancha: '#8fae68', tierra: '#a59a7c', negro: '#2f3233'};
const CLASES = ['asfalto', 'pintura', 'banqueta', 'pasto'];
const nada = () => false;

/** Recorta un polígono plano por x·s ≤ v·s (eje 0) o z·s ≤ v·s (eje 2). */
function media(pol, eje, v, s) {
  const q = [];
  pol.forEach((a, i) => { const b = pol[(i + 1) % pol.length], da = (a[eje] - v) * s, db = (b[eje] - v) * s;
    if (da <= 0) q.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); q.push(a.map((n, k) => n + (b[k] - n) * t)); } });
  return q.length > 2 ? q : null;
}
class Lienzo {
  constructor(plano) { this.plano = plano; this.dentro = {}; this.fuera = {}; this.color = new THREE.Color(); for (const c of CLASES) { this.dentro[c] = {pos: [], nor: [], col: []}; this.fuera[c] = {pos: [], nor: [], col: []}; } }
  poner(destino, pol, n, color) { if (!pol) return; this.color.set(color); for (let i = 2; i < pol.length; i++) for (const p of [pol[0], pol[i - 1], pol[i]]) { destino.pos.push(...p); destino.nor.push(...n); destino.col.push(this.color.r, this.color.g, this.color.b); } }
  /** Polígono plano y convexo: la parte del plano va a `dentro` y el resto a `fuera`. */
  cara(clase, pol, n, color) {
    const {xMin, xMax, zMin, zMax} = this.plano; let r = pol;
    // El pico de Av. Mendizábal que apenas toca la esquina del plano se queda en la vista: el plano 2D conserva sus esquinas transparentes.
    if (this.soloVista || pol.every(p => p[0] < xMin + 45 && p[2] < zMin + 24 && p[0] + p[2] < xMin + zMin + 48)) { this.poner(this.fuera[clase], pol, n, color); return; }
    for (const [e, v, s] of [[0, xMin, -1], [0, xMax, 1], [2, zMin, -1], [2, zMax, 1]]) { if (!r) return; this.poner(this.fuera[clase], media(r, e, v, -s), n, color); r = media(r, e, v, s); }
    this.poner(this.dentro[clase], r, n, color);
  }
  /** Franja entre las distancias d0 < d1 del eje, de s0 a s1. y1: con caras laterales desde y. */
  franja(clase, eje, d0, d1, s0, s1, y, color, {canto = null, saltar = nada} = {}) {
    if (s1 - s0 < .05) return; const f0 = typeof d0 === 'function' ? d0 : () => d0, f1 = typeof d1 === 'function' ? d1 : () => d1;
    const cortes = [s0, ...eje.s.filter(s => s > s0 + .05 && s < s1 - .05), s1], ss = [cortes[0]]; for (let i = 1; i < cortes.length; i++) { const n = Math.ceil((cortes[i] - cortes[i - 1]) / 14); for (let k = 1; k <= n; k++) ss.push(cortes[i - 1] + (cortes[i] - cortes[i - 1]) * k / n); }
    for (let i = 1; i < ss.length; i++) {
      const [u, v] = [ss[i - 1], ss[i]]; if (saltar((u + v) / 2)) continue;
      const a = eje.en(u, f0(u)), b = eje.en(u, f1(u)), c = eje.en(v, f1(v)), d = eje.en(v, f0(v)), q = (p, h) => [p[0], h, p[1]];
      this.cara(clase, [q(a, y), q(b, y), q(c, y), q(d, y)], [0, 1, 0], color);
      if (canto !== null) for (const [m, n, s] of [[a, d, -1], [b, c, 1]]) { const nx = -a[3] * s, nz = a[2] * s; this.cara(clase, s < 0 ? [q(m, y), q(n, y), q(n, canto), q(m, canto)] : [q(n, y), q(m, y), q(m, canto), q(n, canto)], [nx, 0, nz], color); }
    }
  }
  poligono(clase, puntos, y, color) {
    const v = puntos.map(p => new THREE.Vector2(p[0], p[1]));
    for (const t of THREE.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = t.map(i => v[i]), abajo = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0; this.cara(clase, (abajo ? [a, c, b] : [a, b, c]).map(q => [q.x, y, q.y]), [0, 1, 0], color); }
  }
  /** Rectángulo de `l` (a lo largo del rumbo) por `w` en el piso. */
  pieza(clase, x, z, ux, uz, l, w, y, color) { const e = (a, b) => [x + ux * a - uz * b, y, z + uz * a + ux * b]; this.cara(clase, [e(-l / 2, -w / 2), e(-l / 2, w / 2), e(l / 2, w / 2), e(l / 2, -w / 2)], [0, 1, 0], color); }
  grupo(cual, materiales, nombre) {
    const g = new THREE.Group(); g.name = nombre;
    for (const c of CLASES) { const {pos, nor, col} = this[cual][c]; if (!pos.length) continue; const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(geo, materiales[c]); m.name = 'Calle_' + c; m.receiveShadow = true; g.add(m); }
    return g;
  }
}

const interior = EJE.corredor, esquina = interior.cerca(31.65, 175.74), sEntrada = interior.cerca(...ENTRADA[0]);
export const MEDIA_INTERNA = s => s < esquina - 14 ? INTERNA.media : s > esquina ? 2.75 : INTERNA.media - .45 * (s - esquina + 14) / 14;

/** Camellones como [borde oriente s0, s1, borde poniente s0, s1]; el primero se cierra en diagonal contra Av. Mendizábal. */
const largo = {o: EJE.oriente.largo, p: EJE.poniente.largo};
const CAMELLONES = [
  [A.glorietaO + 30, A.retornoO - 5.5, A.retornoP + 5.5, A.semaforoA - 16],
  [A.retornoO + 5.5, A.pasoO - 2.4, A.pasoP + 2.4, A.retornoP - 5.5],
  [A.pasoO + 2.4, A.corredorO - 8, A.corredorP + 8, A.pasoP - 2.4],
  [A.corredorO + 8, largo.o, 0, A.corredorP - 8],
];

const materiales = {};
function material(clase) { return materiales[clase] ??= new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: clase === 'pintura' ? .8 : .94, side: THREE.DoubleSide}); }

export function crearVialidades({plano}) {
  const L = new Lienzo(plano), {oriente: o, poniente: w, mendizabalOriente: mo, mendizabalPoniente: mp, corredor: c} = EJE, y = COTA.asfalto;
  const calle = (eje, a, b, s0 = 0, s1 = eje.largo, h = y, color = C.asfalto) => L.franja('asfalto', eje, a, b, s0, s1, h, color, {canto: -.4});
  // ── Calzadas ──
  calle(o, O.borde, O.guarnicion); calle(o, O.camellon, O.borde, A.glorietaO + 26, A.corredorO + 8, y - .001);
  calle(w, P.borde, P.guarnicion); calle(mo, -4.9, 4.6, 0, mo.largo, y - .004); calle(mp, -4.9, 4.9, 0, mp.largo, y - .006);
  for (const r of ['retornoPoniente', 'retornoOriente']) calle(EJE[r], -4.6, 4.6, 0, EJE[r].largo, y - .008);
  calle(c, s => -MEDIA_INTERNA(s), MEDIA_INTERNA, 3.5, c.largo, y - .01, C.interna);
  // Av. Lázaro Cárdenas (Eje Central), a los dos lados del Metro Politécnico: queda fuera del plano, sólo en la vista.
  for (const [k, m] of [['cardenasNorte', 6], ['cardenasSur', 7], ['cardenasLateral', 3.4]]) { const v = EJE[k]; calle(v, -m, m, 0, v.largo, y - .014); if (k === 'cardenasSur') L.franja('banqueta', v, m + .1, m + 3, 0, v.largo, COTA.banqueta, C.banqueta, {canto: -.4}); for (const d of k === 'cardenasLateral' ? [0] : [-m / 3, m / 3]) for (let s = 2; s < v.largo - 4; s += 8) L.franja('pintura', v, d - .07, d + .07, s, s + 3, COTA.raya - .012, C.blanco); }
  { const p = [o.en(A.glorietaO, -3), o.en(A.glorietaO + 18, -4.8), o.en(A.glorietaO + 36, O.camellon - .2), w.en(A.semaforoA - 18, P.camellon - .2), w.en(A.semaforoA, 0)]; L.poligono('asfalto', p.map(q => q.slice(0, 2)), y - .012, C.asfalto); }
  // Abocinado de la calle interna al llegar a la avenida.
  for (const l of [-1, 1]) { const e = o.en(A.corredorO + l * 11, O.guarnicion), f = o.en(A.corredorO, O.guarnicion), g = c.en(13, -l * 3.2), k = o.en(A.corredorO + l * 5.5, O.guarnicion + 2.2); L.poligono('asfalto', [[e[0], e[1]], [k[0], k[1]], [g[0], g[1]], [c.en(13)[0], c.en(13)[1]], [f[0], f[1]]], y - .012, C.interna); }
  // Entrada y salida del estacionamiento, camino del subterráneo y terreno: rampa corta desde la calle hasta la cota de cada uno.
  for (const {eje, media: m, corte, perfil: rampa} of BOCAS) { const e = curva(eje); { const p = (s, d) => { const [x, z] = e.en(s, d); return [x, .05, z]; }; L.cara('banqueta', [p(2.9, -corte - .6), p(2.9, corte + .6), p(10, corte + .6), p(10, -corte - .6)], [0, 1, 0], C.concreto); } for (let i = 1; i < rampa.length; i++) { const [[s0, y0], [s1, y1]] = [rampa[i - 1], rampa[i]], q = (s, d, h) => { const p = e.en(s, d); return [p[0], h, p[1]]; }; L.cara('asfalto', [q(s0, -m, y0), q(s0, m, y0), q(s1, m, y1), q(s1, -m, y1)], [0, 1, 0], C.interna); } }

  // ── Guarniciones y banquetas ──
  const borde = (eje, d, s0, s1, color, saltar) => L.franja('banqueta', eje, d - .09, d + .09, s0, s1, .2, color, {canto: -.4, saltar});
  const banqueta = (eje, d0, d1, s0, s1, saltar) => L.franja('banqueta', eje, d0, d1, s0, s1, COTA.banqueta, C.banqueta, {canto: -.4, saltar});
  const cerca = (s, t, r) => Math.abs(s - t) < r;
  for (const [s0, s1] of [[0, A.pasoO - 2.2], [A.pasoO + 2.2, A.corredorO - 11], [A.corredorO + 11, o.largo]]) { borde(o, O.guarnicion + .09, s0, s1, C.amarillo); banqueta(o, O.guarnicion + .18, 6.6, s0, s1); }
  banqueta(o, O.guarnicion, 6.6, A.pasoO - 2.2, A.pasoO + 2.2);
  borde(o, O.borde - .09, 0, A.glorietaO - 9, C.guarnicion); banqueta(o, -6.4, O.borde - .18, 0, A.glorietaO - 9);
  for (const [s0, s1] of [[0, A.pasoP - 2.2], [A.pasoP + 2.2, A.semaforoA - 9], [A.semaforoA + 9, A.semaforoB - 26], [A.semaforoB + 4, w.largo]]) { borde(w, P.guarnicion + .09, s0, s1, C.guarnicion); banqueta(w, P.guarnicion + .18, 7, s0, s1); }
  banqueta(w, P.guarnicion, 7, A.pasoP - 2.2, A.pasoP + 2.2);
  borde(w, P.borde - .09, A.semaforoB + 12, w.largo, C.guarnicion); banqueta(w, -6.4, P.borde - .18, A.semaforoB + 12, w.largo);
  const sA = mo.cerca(-4.6, -203.07); for (const l of [-1, 1]) for (const [s0, s1] of [[l < 0 ? 14 : 34, sA - 13], [sA + 9, mo.largo]]) { borde(mo, l * 4.8, s0, s1, C.guarnicion); if (s0 > sA) banqueta(mo, l < 0 ? -6.6 : 4.89, l < 0 ? -4.89 : 6.6, s0, s1); }
  for (const l of [-1, 1]) { borde(mp, l * 5, 0, mp.largo - (l < 0 ? 40 : 14), C.guarnicion); banqueta(mp, l < 0 ? -6.8 : 5.09, l < 0 ? -5.09 : 6.8, 0, mp.largo - (l < 0 ? 40 : 14)); }
  // Calle interna: a la derecha queda ESCOM. La banqueta se angosta donde la reja llega a la calle.
  const angosto = s => { const [x, z] = c.en(s); return Math.hypot(x + 61.6, z - 129.3) < 13; }, cortes = BOCAS.map(b => [c.cerca(...b.eje[0]) - b.corte, c.cerca(...b.eje[0]) + b.corte]), abrir = l => cortes.reduce((v, [p, q]) => v.flatMap(([a, b]) => q <= a || p >= b ? [[a, b]] : [[a, p], [q, b]].filter(t => t[1] - t[0] > .3)), l);
  // Entre la calle y el andador techado hay cajones, no banqueta (video del camino al Metro).
  const tramos = abrir([[12, esquina - 9], [esquina + 9, c.cerca(-157, 139)], [c.cerca(-186, 201), c.largo]]);
  for (const [s0, s1] of tramos) { L.franja('banqueta', c, s => MEDIA_INTERNA(s), s => MEDIA_INTERNA(s) + .18, s0, s1, .2, C.amarillo, {canto: -.4}); L.franja('banqueta', c, s => MEDIA_INTERNA(s) + .18, s => MEDIA_INTERNA(s) + 1.7, s0, s1, COTA.banqueta, C.banqueta, {canto: -.4, saltar: angosto}); }
  for (const [s0, s1] of [[12, esquina - 4], [esquina + 4, c.largo]]) { L.franja('banqueta', c, s => -MEDIA_INTERNA(s) - .18, s => -MEDIA_INTERNA(s), s0, s1, .2, C.amarillo, {canto: -.4}); L.franja('banqueta', c, s => -MEDIA_INTERNA(s) - 1.6, s => -MEDIA_INTERNA(s) - .18, s0, s1, COTA.banqueta, C.banqueta, {canto: -.4}); }
  // Franja de pasto entre la banqueta oriente y la reja.
  for (const [s0, s1] of abrir([[24, esquina - 34]])) L.franja('pasto', c, INTERNA.media + 1.7, 9.2, s0, s1, .125, C.pasto);

  // ── Camellón de Av. Bátiz: guarnición, pasto y paso peatonal ──
  const contorno = ([a, b, p, q], m) => [...o.paralela(O.camellon - m, a + m, b - m), ...w.paralela(P.camellon - m, p + m, q - m)];
  for (const t of CAMELLONES) { const [a, b, p, q] = t, de = b > A.corredorO ? [O.borde, P.camellon] : null, f = de ? m => [...o.paralela(O.borde - m, a + m, b - m), ...w.paralela(P.camellon - m, p + m, q - m)] : m => contorno(t, m);
    L.poligono('banqueta', f(0), .19, C.guarnicion); L.poligono('pasto', f(.35), .21, C.pasto);
    borde(o, (de ? O.borde : O.camellon) - .09, a, b, C.guarnicion); borde(w, P.camellon - .09, p, q, C.guarnicion); }
  const [x0, z0] = o.en(A.pasoO, O.camellon), [x1, z1] = w.en(A.pasoP, P.camellon), l = Math.hypot(x1 - x0, z1 - z0); L.pieza('banqueta', (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / l, (z1 - z0) / l, l, 4.8, .12, C.concreto);

  // ── Rayas ──
  const h = COTA.raya, libreO = s => cerca(s, A.pasoO, 4.6) || cerca(s, A.corredorO, 11), libreP = s => cerca(s, A.pasoP, 4.6) || cerca(s, A.semaforoA, 9) || cerca(s, A.semaforoB, 12);
  const continua = (eje, d, a, ancho, saltar) => { for (let s = 0; s < eje.largo - 4; s += 4) if (!saltar(s + 2)) L.franja('pintura', eje, d - ancho / 2, d + ancho / 2, s, s + 4, h, a); };
  const discontinua = (eje, d, color, saltar, s0 = 0, s1 = eje.largo, on = 3, off = 5, y1 = h) => { for (let s = s0; s < s1 - on; s += on + off) if (!saltar(s + on / 2)) L.franja('pintura', eje, d - .07, d + .07, s, s + on, y1, color); };
  for (const d of [-.13, .13]) { continua(o, O.doble + d, C.blanco, .11, libreO); continua(w, P.doble + d, C.blanco, .11, libreP); }
  discontinua(o, O.raya, C.blanco, libreO); discontinua(w, P.raya, C.blanco, libreP); discontinua(mo, 0, C.blanco, s => s < 8 || cerca(s, sA, 8)); discontinua(mp, 0, C.blanco, s => s > mp.largo - 12);
  discontinua(c, 0, C.blanco, s => cerca(s, esquina, 6), 14, c.largo, 2.4, 3.4, y + .008);
  // Cajones de la fila junto al camellón.
  for (const [a, b] of FILA_AVENIDA) for (let s = a; s <= b + .1; s += 6) L.franja('pintura', o, O.camellon + .1, O.borde + .1, s - .05, s + .05, h, C.blanco);
  // Paso peatonal: barras a lo largo de la calzada.
  for (const [eje, s, a, b] of [[o, A.pasoO, O.camellon + .4, O.guarnicion - .2], [w, A.pasoP, P.borde + .3, P.guarnicion - .2]]) {
    for (let d = a; d < b; d += 1) L.franja('pintura', eje, d, d + .5, s - 2, s + 2, h, C.blanco);
    L.franja('pintura', eje, eje === o ? O.borde : a, b, s - 4.1, s - 3.7, h, C.blanco);
  }
  L.franja('pintura', w, P.borde + .3, P.guarnicion - .2, A.semaforoA - 9.4, A.semaforoA - 9, h, C.blanco); L.franja('pintura', w, P.borde + .3, P.guarnicion - .2, A.semaforoB - 25.4, A.semaforoB - 25, h, C.blanco);
  L.franja('pintura', mo, -4.4, 4.2, sA - 15.4, sA - 15, h, C.blanco); L.franja('pintura', mp, -4.4, 4.4, mp.largo - 15.4, mp.largo - 15, h, C.blanco);
  // Calle interna: topes y pasos peatonales amarillos en los cruces de OSM.
  for (const [s, tope] of [[c.cerca(39.04, 160.61) - 12, 1], [c.cerca(39.04, 160.61) - 6, 0], [c.cerca(-1.91, 160.01), 0], [c.cerca(-1.91, 160.01) - 6, 1], [24, 1], [sEntrada - 12, 1], [c.cerca(...BOCAS[1].eje[0]) - 11, 1]]) {
    const m = MEDIA_INTERNA(s); for (let d = -m + .15, k = 0; d < m - .3; d += tope ? .5 : .9, k++) L.franja('pintura', c, d, d + (tope ? .5 : .45), s - (tope ? .3 : 1.4), s + (tope ? .3 : 1.4), y + (tope ? .03 : .01), tope && k % 2 ? C.negro : C.amarillo); }

  // ── Andador al Metro ── lo que cae en el plano viaja en el GLB; el resto, sólo en la vista. Acera del CIC, cruce de Cerrada Venus y banqueta del Eje Central.
  { const p = CAMINO.puntos, igual = q => p.findIndex(o => o[0] === q[0] && o[1] === q[1]), [[v0], [d0]] = CAMINO.cruces, k = igual(v0), e = igual(d0), a = curva(p.slice(0, k + 1)); L.franja('banqueta', a, -1.4, 1.4, 0, a.largo, COTA.banqueta - .02, C.concreto, {canto: -.4});
    for (let s = 3; s < a.largo; s += 3) L.franja('pintura', a, -1.4, 1.4, s - .04, s + .04, COTA.banqueta - .012, '#a9a498');
    for (const b of [curva(p.slice(k + 1, e + 1)), curva(p.slice(e + 1, -1))]) L.franja('banqueta', b, -1.1, 1.2, 0, b.largo, COTA.banqueta - .02, C.concreto, {canto: -.4});
    for (const par of CAMINO.cruces) { const z = curva(par); for (let s = .8; s < z.largo - .8; s += 1) L.franja('pintura', z, -1.6, 1.6, s, s + .5, h, C.amarillo); }
    for (const v of CAMINO.calles) { const m = {residencial: 4, terciaria: 4.6, servicio: 2.6}[v.tipo]; if (m) { const q = curva(v.puntos); calle(q, -m, m, 0, q.largo, y - .016 - (v.tipo === 'servicio' ? .004 : 0)); } } }

  // ── Superficies vecinas ──
  for (const s of SUPERFICIES) {
    if (s.tipo === 'motos') { L.poligono('asfalto', s.puntos, .18, C.interna); continue; }
    L.soloVista = s.tipo === 'pasto'; L.poligono('pasto', s.puntos, .1, s.tipo === 'cancha' ? C.cancha : C.tierra); L.soloVista = false; if (s.tipo !== 'cancha') continue;
    const p = s.puntos, k = p.reduce((v, q) => [v[0] + q[0] / 4, v[1] + q[1] / 4], [0, 0]), q = p.map(a => [k[0] + (a[0] - k[0]) * .94, k[1] + (a[1] - k[1]) * .94]);
    const raya = (a, b) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); L.pieza('pintura', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / n, (b[1] - a[1]) / n, n, .12, .115, '#dfe3cf'); };
    q.forEach((a, i) => raya(a, q[(i + 1) % 4])); const i = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) ? 0 : 1, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; raya(m(q[i], q[i + 1]), m(q[(i + 2) % 4], q[(i + 3) % 4]));
  }

  const mats = Object.fromEntries(CLASES.map(k => [k, material(k)]));
  const dentro = L.grupo('dentro', mats, 'Vialidades'), fuera = L.grupo('fuera', mats, 'Vialidades_fuera_del_plano');
  dentro.userData = {aproximado: true, fuente: '© colaboradores de OpenStreetMap, ODbL 1.0 (ejes y superficies). Anchos, rayas, guarniciones y camellón aproximados.'};
  return {dentro, fuera, materiales: mats, ...plantas(plano)};
}

/** Arbolitos, setos y zonas sin árboles que acompañan a las calles, sólo dentro del plano. */
function plantas(plano) {
  const {oriente: o, poniente: w, corredor: c} = EJE, en = ([x, z], m = 3) => x > plano.xMin + m && x < plano.xMax - m && z > plano.zMin + m && z < plano.zMax - m, arboles = [], setos = [], evitar = [];
  for (const [a, b] of CAMELLONES.slice(1)) for (let s = a + 5, k = 0; s < b - 4; s += 8.5, k++) { const p = o.en(s, O.camellon - 3.4 + ((k * 7) % 3 - 1) * .7); if (en(p)) arboles.push([p[0], p[1], 1.75 + (k * 5 % 4) * .22]); }
  for (const [a, b, p, q] of CAMELLONES) for (const [eje, d, s0, s1] of [[o, (b > A.corredorO ? O.borde : O.camellon) - .95, a + 1.5, b - 1.5], [w, P.camellon - .95, p + 1.5, q - 1.5]]) for (let s = s0; s + 6 < s1; s += 6) { const u = eje.en(s, d), v = eje.en(s + 6, d); if (en(u, 1) && en(v, 1)) setos.push([u[0], u[1], v[0], v[1], .8, .75]); }
  for (const [eje, r, d] of [[c, 3.6, 0], [o, 5.6, -1.4], [w, 5.3, 0]]) for (let s = 0; s < eje.largo; s += 2.5) { const p = eje.en(s, d); if (en(p, -6)) evitar.push([p[0], p[1], r]); }
  for (const {eje} of BOCAS) { const e = curva(eje); for (let s = 4; s < e.largo; s += 4) evitar.push([...e.en(s).slice(0, 2), 4.4]); }
  return {arboles, setos, evitar, lugares: LUGARES_AVENIDA.filter(p => en(p, 3))};
}
