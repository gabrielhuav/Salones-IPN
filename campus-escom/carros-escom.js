// carros-escom.js · Dibuja los autos del catálogo (catalogo-carros.js) para el estacionamiento y el tráfico.
// Son diseños genéricos: sin marca, emblema, nombre ni copia de un modelo concreto.
//
// Ejes locales: +z es el frente, x el ancho, y la altura desde el piso; medidas en metros. Cada diseño es una sola malla con color por vértice
// y un atributo `acabado`: 1 = pintura (la instancia pone el color), 2 = vidrio, 0 = llantas, luces, parrilla y juntas con su propio color.
import * as THREE from 'three';
import {CATALOGO} from 'catalogo-carros';

const C = {llanta: '#17181a', rin: '#b9bec3', acero: '#43474b', vidrio: '#33424a', techo: '#16181a', rinOscuro: '#3a3e43', plastico: '#202326', junta: '#2a2d30', faro: '#eef3f6', faroAro: '#8d959b', calavera: '#a3141c', direccional: '#d9822b',
  placa: '#e9ebe8', placaBorde: '#6d7376', cromo: '#a9b0b5', caja: '#2a2c2f', copete: '#f4f1e6', bajo: '#121314'};

const interpolar = (l, z) => { if (z <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (z <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0] || 1); } return l.at(-1)[1]; };
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Acumula triángulos y suaviza las normales salvo en las aristas marcadas (más de `arista` grados). */
const tintes = new Map(), tinte = c => { let k = tintes.get(c); if (!k) { k = new THREE.Color(c); tintes.set(c, k = {r: k.r, g: k.g, b: k.b, id: tintes.size}); } return k; };
class Tela {
  constructor(arista = 38) { this.p = []; this.c = []; this.limite = Math.cos(arista * Math.PI / 180); }
  tri(a, b, c, color) { this.p.push(a, b, c); const k = tinte(color ?? '#ffffff'); this.c.push(k, k, k); }
  cuad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  caja(x0, x1, y0, y1, z0, z1, color) {
    const q = (...i) => i.map(k => [k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0]);
    for (const i of [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]]) this.cuad(...q(...i), color);
  }
  geometria() {
    const n = this.p.length, t = n / 3, un = new Float64Array(t * 3), area = new Float64Array(t * 3), esq = new Int32Array(n), lugares = new Map(), vecinos = [], pos = [], nor = [], col = [], idx = [], vistos = new Map();
    for (let f = 0; f < t; f++) { const [a, b, c] = [this.p[f * 3], this.p[f * 3 + 1], this.p[f * 3 + 2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); area.set([x, y, z], f * 3); if (l > 1e-6) un.set([x / l, y / l, z / l], f * 3); }
    // Esquinas iguales a medio milímetro comparten normal si sus caras no hacen arista.
    for (let i = 0; i < n; i++) { const [x, y, z] = this.p[i], k = (Math.round(x * 2000) + 16384) + (Math.round(y * 2000) + 4096) * 32768 + (Math.round(z * 2000) + 16384) * 32768 * 16384; let e = lugares.get(k); if (e === undefined) { lugares.set(k, e = vecinos.length); vecinos.push([]); } vecinos[e].push(Math.floor(i / 3)); esq[i] = e; }
    for (let i = 0; i < n; i++) {
      const f = Math.floor(i / 3) * 3, ux = un[f], uy = un[f + 1], uz = un[f + 2]; if (!ux && !uy && !uz) continue;
      let x = 0, y = 0, z = 0; for (const g of vecinos[esq[i]]) if (un[g * 3] * ux + un[g * 3 + 1] * uy + un[g * 3 + 2] * uz > this.limite) { x += area[g * 3]; y += area[g * 3 + 1]; z += area[g * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      const c = this.c[i], k = ((esq[i] * 101 + Math.round(x * 50) + 50) * 101 + Math.round(y * 50) + 50) * 101 + Math.round(z * 50) + 50 + '|' + c.id; let j = vistos.get(k);
      if (j === undefined) { j = pos.length / 3; vistos.set(k, j); const p = this.p[i]; pos.push(p[0], p[1], p[2]); nor.push(x, y, z); col.push(c.r, c.g, c.b); } idx.push(j);
    }
    return {pos, nor, col, idx};
  }
}

/** Une las partes en una geometría con color por vértice y el atributo `acabado` (1 pintura, 2 vidrio, 0 lo demás). Un tono fijo en la pintura (taxi, techo negro) no se tiñe. */
function unirPartes(P, V, R) {
  const pos = [], nor = [], col = [], aca = [], idx = [], c = new THREE.Color(C.vidrio);
  for (const [tela, n] of [[P, 1], [V, 2], [R, 0]]) { const g = tela.geometria(), b = pos.length / 3;
    for (let i = 0; i < g.pos.length; i += 3) { const blanco = g.col[i] > .999 && g.col[i + 1] > .999 && g.col[i + 2] > .999; pos.push(g.pos[i], g.pos[i + 1], g.pos[i + 2]); nor.push(g.nor[i], g.nor[i + 1], g.nor[i + 2]); if (n === 2) col.push(c.r, c.g, c.b); else col.push(g.col[i], g.col[i + 1], g.col[i + 2]); aca.push(n === 2 ? 2 : blanco ? 1 : n ? 3 : 0); }
    for (const k of g.idx) idx.push(b + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('acabado', new THREE.Float32BufferAttribute(aca, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}

/** Geometría de un diseño. `fino` = vista web; sin él, la versión ligera que se hornea en el GLB. */
export function geometriasDeCarro(nombre, fino = true) {
  const e = CATALOGO[nombre], tipo = e.base, q9 = e.cuadrado ?? 0, M = e.largo / 2, A = e.ancho / 2, P = new Tela(), V = new Tela(30), R = new Tela(30);
  const [cb, ct, cf, cp] = e.cabina, arriba = z => interpolar(e.perfil, z), arco = e.rueda * 1.17, [bajoTono, altoTono] = e.tonos ?? (e.techoNegro ? [undefined, C.techo] : []);
  // Planta: los extremos se cierran con una curva suave. Sección: panza a media altura, estribo y hombro remetidos.
  const planta = z => 1 - .14 * (1 - .72 * q9) * suave((Math.abs(z) - M * .66) / (M * .34)) ** 1.5;
  const ancho = (z, y) => { const t = Math.max(0, Math.min(1, (y - e.claro) / (arriba(z) - e.claro || 1))); return A * planta(z) * (t < .45 ? .955 + .045 * suave(t / .45) : 1 - .055 * (1 - .5 * q9) * ((t - .45) / .55) ** 2); };
  const piso = z => { for (const q of e.ejes) { const d = Math.abs(z - q); if (d < arco) return Math.max(e.claro, e.rueda + Math.sqrt(arco * arco - d * d) * .98); } return e.claro + .05 * suave((Math.abs(z) - M * .86) / (M * .14)); };
  const cortes = new Set(e.perfil.map(p => p[0])), paso = fino ? .3 : .62, gajos = fino ? 10 : 6;
  for (const q of e.ejes) for (let k = 0; k <= gajos; k++) cortes.add(q - arco * Math.cos(k / gajos * Math.PI));
  for (let z = -M; z < M; z += paso) if (![...cortes].some(c => Math.abs(c - z) < paso * .45)) cortes.add(z);
  const zs = [...cortes].map(z => +z.toFixed(4)).sort((a, b) => a - b).filter((z, i, l) => !i || z - l[i - 1] > .004), filas = fino ? [0, .22, .45, .7, .9, 1] : [0, .45, .88, 1];
  const nariz = (x, w) => .09 * (1 - .8 * q9) * (1 - (x / w) ** 2);                                   // frente y cola abombados
  const lado = (z, t, s) => { const y0 = piso(z), y = y0 + (arriba(z) - y0) * t; return [s * ancho(z, y), y, z]; };
  for (let i = 1; i < zs.length; i++) for (let k = 1; k < filas.length; k++) for (const s of [1, -1]) {
    const q = [lado(zs[i], filas[k - 1], s), lado(zs[i - 1], filas[k - 1], s), lado(zs[i - 1], filas[k], s), lado(zs[i], filas[k], s)]; P.cuad(...(s > 0 ? q : q.reverse()), bajoTono);
  }
  // Cofre, cajuela y cofia: tira transversal con algo de comba. Se omite bajo la cabina y en la batea.
  const tiras = fino ? [-1, -.6, 0, .6, 1] : [-1, 0, 1], tapa = (z, u) => { const w = ancho(z, arriba(z)); return [u * w, arriba(z) + .028 * (1 - .6 * q9) * (1 - u * u), z]; };
  for (let i = 1; i < zs.length; i++) { const zm = (zs[i] + zs[i - 1]) / 2; if ((zm > cb + .12 && zm < cp - .12) || (e.caja && zm > e.caja[0] && zm < e.caja[1])) continue;
    for (let k = 1; k < tiras.length; k++) P.cuad(tapa(zs[i], tiras[k - 1]), tapa(zs[i], tiras[k]), tapa(zs[i - 1], tiras[k]), tapa(zs[i - 1], tiras[k - 1]), bajoTono); }
  // Frente y cola.
  const punta = (s, u, t) => { const [w, y] = lado(s * M, t, 1); return [u * w, y + (t === 1 ? .028 * (1 - .6 * q9) * (1 - u * u) : 0), s * (M + nariz(u, 1) * (t === 1 ? 0 : t === 0 ? .55 : 1))]; };
  for (const s of [1, -1]) for (let k = 1; k < tiras.length; k++) for (let j = 1; j < filas.length; j++) { const q = [punta(s, tiras[k - 1], filas[j - 1]), punta(s, tiras[k], filas[j - 1]), punta(s, tiras[k], filas[j]), punta(s, tiras[k - 1], filas[j])]; P.cuad(...(s > 0 ? q : q.reverse()), bajoTono); }
  // Batea de la pickup.
  if (e.caja) { const [a, b] = e.caja, w = A * .84, y = e.claro + .3, h = arriba(b) - .015; for (const s of [1, -1]) { R.cuad([s * w, y, s > 0 ? a : b], [s * w, y, s > 0 ? b : a], [s * w, h, s > 0 ? b : a], [s * w, h, s > 0 ? a : b], C.caja); const q = [[s * w, h, a], [s * w, h, b], [s * ancho(b, h), h + .02, b], [s * ancho(a, h), h + .02, a]]; P.cuad(...(s > 0 ? q : q.reverse())); }
    R.cuad([-w, y, b], [w, y, b], [w, y, a], [-w, y, a], C.caja); R.cuad([-w, y, a], [w, y, a], [w, h, a], [-w, h, a], C.caja); R.cuad([w, y, b], [-w, y, b], [-w, h, b], [w, h, b], C.caja); }

  // ── Cabina ──
  const techo = [[cb, arriba(cb) - .02], [ct, e.alto - .035], [ct + (cf - ct) * .22, e.alto - .004 - .01 * (1 - q9)], [ct + (cf - ct) * .6, e.alto], [cf, e.alto - .05], [cp, arriba(cp) - .02]], yt = z => interpolar(techo, z), caida = (tipo === 'van' ? .13 : .24) * (1 - .5 * q9);
  const vx = (z, y) => { const yb = arriba(z), w = ancho(z, yb) - .012; return w - caida * Math.max(0, y - yb) / (e.alto - yb || 1) * (1 + .35 * Math.max(0, (y - yb) / (e.alto - yb) - .6)); };
  const zc = [...new Set([cb, ...techo.map(t => t[0]), ...e.postes, ...(fino ? [(cb + ct) / 2, (cf + cp) / 2, (ct + cf) / 2] : [])])].sort((a, b) => a - b), us = fino ? [-1, -.72, 0, .72, 1] : [-1, 0, 1];
  const domo = (z, u) => { const y = yt(z); return [u * vx(z, y), y + .035 * (1 - u * u) * (z > cb && z < cp ? 1 : 0), z]; };
  for (let i = 1; i < zc.length; i++) { const [a, b] = [zc[i - 1], zc[i]], m = (a + b) / 2;
    for (const s of [1, -1]) { const base = z => [s * vx(z, arriba(z) - .02), arriba(z) - .02, z], alto = z => [s * vx(z, yt(z)), yt(z), z], q = [base(b), base(a), alto(a), alto(b)]; (e.ciego !== undefined && m < e.ciego ? P : V).cuad(...(s > 0 ? q : q.reverse())); }
    const esTecho = m > ct && m < cf, tela = esTecho || (e.ciego !== undefined && m < ct) ? P : V;
    for (let k = 1; k < us.length; k++) tela.cuad(domo(b, us[k - 1]), domo(b, us[k]), domo(a, us[k]), domo(a, us[k - 1]), esTecho ? altoTono : undefined); }
  // Postes, marco de las ventanillas y larguero del techo: láminas de pintura apoyadas en el costado de la cabina.
  const lamina = (tela, puntos, color, d = .008) => { for (const s of [1, -1]) { const q = puntos.map(([z, y]) => [s * (vx(z, y) + d), y, z]); if (s > 0) q.reverse(); for (let k = 2; k < q.length; k++) tela.tri(q[0], q[k - 1], q[k], color); } };
  const y0 = z => arriba(z) - .02, tono = altoTono, g = .075;
  lamina(P, [[cp + .02, y0(cp)], [cf + .02, yt(cf) + .004], [cf - g * .8, yt(cf - g * .8) + .004], [cp - g * 2.1, y0(cp - g * 2.1)]], tono);
  const atras = {sedan: .3, hatchback: .42, suv: .28, pickup: .14, van: .12}[tipo];
  { const n = fino ? 5 : 2, punto = (k, i) => { const t = k / n, z = i ? cb + atras + (ct - cb) * .55 + (ct + atras * .6 - cb - atras - (ct - cb) * .55) * t : cb - .02 + (ct - cb + .01) * t, ya = y0(i ? cb + atras + (ct - cb) * .55 : cb), yb = yt(i ? ct + atras * .6 : ct) + .004; return [z, ya + (yb - ya) * t]; };
    for (let k = 0; k < n; k++) lamina(P, [punto(k, 0), punto(k, 1), punto(k + 1, 1), punto(k + 1, 0)], tono); }
  for (const p of e.postes) lamina(P, [[p - .045, y0(p)], [p + .045, y0(p)], [p + .03, yt(p) + .002], [p - .06, yt(p) + .002]], tono);
  const larguero = zc.filter(z => z >= ct && z <= cf); for (let i = 1; i < larguero.length; i++) { const [a, b] = [larguero[i - 1], larguero[i]]; lamina(P, [[a, yt(a) - .075], [b, yt(b) - .075], [b, yt(b) + .004], [a, yt(a) + .004]], tono); }
  for (let z = cb + atras, d = .5; z < cp - .2; z += d) { const b = Math.min(cp - .2, z + d); lamina(R, [[z, y0(z) + .018], [b, y0(b) + .018], [b, y0(b) + .045], [z, y0(z) + .045]], C.plastico, .012); }
  if (e.barras) for (const s of [1, -1]) { const x = s * (vx(0, e.alto) - .06); R.caja(x - .018, x + .018, e.alto + .03, e.alto + .062, ct + .15, cf - .12, C.cromo); }
  if (e.copete) { R.caja(-.3, .3, e.alto + .02, e.alto + .17, -.34, -.18, C.copete); R.caja(-.31, .31, e.alto + .02, e.alto + .045, -.35, -.17, C.plastico); }
  // Limpiaparabrisas insinuado y espejos.
  for (const s of [1, -1]) { const z = cp - .3, y = arriba(z) + .1, x = s * (ancho(z, arriba(z)) + .005); P.caja(Math.min(x, x + s * .17), Math.max(x, x + s * .17), y - .055, y + .075, z - .07, z + .04, bajoTono); R.caja(Math.min(x, x + s * .16) + .01, Math.max(x, x + s * .16) - .01, y - .045, y + .065, z - .078, z - .069, C.faroAro); }

  // ── Costado: juntas de puertas, manijas, estribo y molduras de los arcos ──
  const placaLateral = (puntos, color, d) => { for (const s of [1, -1]) { const q = puntos.map(([z, y]) => [s * (ancho(z, y) + d), y, z]); if (s > 0) q.reverse(); for (let k = 2; k < q.length; k++) R.tri(q[0], q[k - 1], q[k], color); } };
  const tramo = (z, ya, yb, w, color, d) => { const n = fino ? 4 : 2; for (let k = 0; k < n; k++) { const a = ya + (yb - ya) * k / n, b = ya + (yb - ya) * (k + 1) / n; placaLateral([[z - w, a], [z + w, a], [z + w, b], [z - w, b]], color, d); } };
  for (const z of e.puertas) tramo(z, Math.max(piso(z) + .02, e.claro + .1), arriba(z) - .02, .007, C.junta, .004);
  for (const z of e.puertas.slice(0, -1)) { const h = z + (e.puertas[1] - e.puertas[0]) * .16; placaLateral([[h, arriba(h) - .17], [h + .16, arriba(h) - .17], [h + .16, arriba(h) - .135], [h, arriba(h) - .135]], e.faldon ? C.plastico : C.cromo, .014); }
  const [ea, eb] = [e.ejes[0] + arco, e.ejes[1] - arco]; for (let k = 0; k < 3; k++) { const a = ea + (eb - ea) * k / 3, b = ea + (eb - ea) * (k + 1) / 3, h = e.faldon ? .13 : .05; placaLateral([[a, e.claro - .01], [b, e.claro - .01], [b, e.claro + h], [a, e.claro + h]], C.plastico, .006); }
  if (e.moldura) { const [a, b] = [ea + .04, eb - .04], h = (e.claro + arriba((a + b) / 2)) / 2 + .02; for (let k = 0; k < 4; k++) { const u = a + (b - a) * k / 4, v = a + (b - a) * (k + 1) / 4; placaLateral([[u, h], [v, h], [v, h + .065], [u, h + .065]], C.plastico, .014); } }
  const ceja = e.faldon ? .06 : .018; for (const q of e.ejes) for (let k = 0; k < gajos; k++) { const p = (i, r) => { const a = i / gajos * Math.PI; return [q - Math.cos(a) * r, Math.max(e.claro, e.rueda + Math.sin(a) * r * .98)]; }; placaLateral([p(k, arco), p(k, arco + ceja), p(k + 1, arco + ceja), p(k + 1, arco)].reverse(), C.plastico, .007); }

  // ── Frente y cola: láminas en coordenadas (x, y) apoyadas en la punta ──
  const [yn, yc] = [arriba(M), arriba(-M)], profundidad = (s, x, y) => { const w = ancho(s * M, y), u = Math.min(1, Math.abs(x) / w), t = (y - piso(M)) / (arriba(s * M) - piso(M)); return s * (M + nariz(u, 1) * Math.min(1, .55 + Math.max(0, t) * 2) * (t > .9 ? Math.max(0, (1 - t) * 10) : 1)); };
  const cara = (s, puntos, color, d = .012) => { const q = puntos.map(([x, y]) => [x, y, profundidad(s, x, y) + s * d]); if (s < 0) q.reverse(); for (let k = 2; k < q.length; k++) R.tri(q[0], q[k - 1], q[k], color); };
  const panel = (s, x0, x1, ya, yb, color, d) => { const n = Math.max(1, Math.round((x1 - x0) / .3)); for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n; cara(s, [[a, ya], [b, ya], [b, yb], [a, yb]], color, d); } };
  /** Trapecio centrado, partido en tramos para que siga la curva de la punta: semiancho abajo y arriba. */
  const trapecio = (s, x0, x1, ya, yb, color, d) => { const n = fino ? 6 : 4, X = (i, j) => (x0 + (x1 - x0) * j / 2) * (2 * i / n - 1), Y = j => ya + (yb - ya) * j / 2; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) cara(s, [[X(i, j), Y(j)], [X(i + 1, j), Y(j)], [X(i + 1, j + 1), Y(j + 1)], [X(i, j + 1), Y(j + 1)]], color, d); };
  const wf = ancho(M, yn - .1), wt = ancho(-M, yc - .12), alta = tipo === 'pickup' || tipo === 'suv' || tipo === 'van';
  // Defensas negras o cromadas, con vuelta por el costado.
  const alturaDefensa = e.claro + (alta ? .34 : .3);
  if (e.defensa) { const k = e.defensa === 'cromo' ? C.cromo : C.plastico, a = e.claro + (alta ? .12 : .08); panel(1, -wf * .97, wf * .97, a, alturaDefensa, k, .03); panel(-1, -wt * .97, wt * .97, a, alturaDefensa, k, .03);
    for (const v of [1, -1]) { const u = v * (M - .005), w = v * (M - Math.min(.34, M - Math.abs(e.ejes[v > 0 ? 1 : 0]) - arco - .03)), q = [[u, a], [w, a], [w, alturaDefensa], [u, alturaDefensa]]; placaLateral(v > 0 ? q.reverse() : q, k, .014); } }
  // Parrilla bajo la línea del cofre, según el estilo del diseño; toma de aire inferior y placa.
  const [gw, gh, nb] = e.parrilla, gy = yn - gh, est = e.rejilla, gx = wf * gw, sup = yn - .055;
  if (est !== 'lisa' && gh > .05) {
    if (est === 'marco') trapecio(1, gx * .84 + .025, gx + .03, gy - .022, sup + .022, C.cromo, .008);
    trapecio(1, gx * .84, gx, gy, sup, C.plastico, .011);
    if (est === 'vertical') { const n = Math.max(6, Math.round(gx * 2 / .075)); for (let k = 1; k < n; k++) { const x = -gx * .86 + 2 * gx * .86 * k / n; cara(1, [[x - .007, gy + .012], [x + .007, gy + .012], [x + .007, sup - .012], [x - .007, sup - .012]], C.cromo, .016); } }
    else if (est === 'panal') { const n = fino ? 9 : 4, h = sup - gy; for (let k = 1; k < 3 && fino; k++) panel(1, -gx * .84, gx * .84, gy + h * k / 3 - .003, gy + h * k / 3 + .003, C.rinOscuro, .015); for (let k = 1; k < n; k++) { const x = -gx * .84 + 2 * gx * .84 * k / n; cara(1, [[x - .003, gy + .01], [x + .003, gy + .01], [x + .003, sup - .01], [x - .003, sup - .01]], C.rinOscuro, .015); } }
    else if (est === 'partida') { const y = (gy + sup) / 2 + .02; panel(1, -gx * 1.0, gx * 1.0, y - .028, y + .028, bajoTono ?? null, .016); }
    else for (let k = 1; k <= nb; k++) { const y = sup - k * (sup - gy) / (nb + 1); panel(1, -gx * .9, gx * .9, y - .006, y + .006, est === 'marco' ? C.cromo : C.faroAro, .015); }
  }
  const tope = e.toma ? .26 : alta ? .2 : .155; if (!e.defensa) { trapecio(1, wf * (e.toma ? .78 : .5), wf * (e.toma ? .7 : .62), e.claro + .06, e.claro + tope, C.plastico, .012); panel(-1, -wt * .78, wt * .78, e.claro + .05, e.claro + .17, C.plastico, .01); }
  { const y = e.defensa ? (e.claro + alturaDefensa) / 2 - .03 : Math.max(e.claro + .1, (gy + e.claro + tope) / 2 - .05); panel(1, -.17, .17, y, y + .1, C.placaBorde, .034); panel(1, -.16, .16, y + .008, y + .092, C.placa, .038); }
  const pl = tipo === 'pickup' ? e.claro + .2 : e.refaccion ? e.claro + .1 : Math.max(e.defensa ? alturaDefensa + .03 : 0, (e.claro + yc) / 2 - .02); panel(-1, -.18, .18, pl, pl + .12, C.placaBorde, .034); panel(-1, -.168, .168, pl + .008, pl + .112, C.placa, .038);
  // ── Luces ── cada estilo es un polígono apoyado en la punta; las que doblan siguen por el costado.
  const elipse = (x, y, a, b, n = fino ? 12 : 7) => Array.from({length: n}, (_, k) => [x + Math.cos(k / n * 6.2832) * a, y + Math.sin(k / n * 6.2832) * b]), rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const luz = (v, puntos, color, d) => { for (const s of [1, -1]) { const q = puntos.map(([x, y]) => [s * x, y]); cara(v, s > 0 ? q : q.reverse(), color, d); } }, chica = (p, k = .86) => { const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return p.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]); };
  const vuelta = (z0, z1, [a0, b0], [a1, b1], color, d) => { const n = fino ? 4 : 2, y = (p, q, t) => p + (q - p) * t; for (let k = 0; k < n; k++) { const [t, u] = [k / n, (k + 1) / n], q = [[y(z0, z1, t), y(a0, a1, t)], [y(z0, z1, u), y(a0, a1, u)], [y(z0, z1, u), y(b0, b1, u)], [y(z0, z1, t), y(b0, b1, t)]]; placaLateral(z1 < z0 ? q.reverse() : q, color, d); } };
  { const top = yn - .045, xi = Math.min(wf * .72, est === 'lisa' ? wf * .5 : gx + .035), xo = wf * .975, anchoF = xo - xi, F = e.faro, largoV = {rect: .1, cuadro: .2, almendra: .3, rasgado: .42, delgado: .34, gota: .4, alto: .12, doble: .08}[F] ?? 0;
    const pon = (p, k = .88) => { luz(1, p, C.rinOscuro, .013); luz(1, chica(p, k), C.faro, .019); }, foco = (x, y, r) => { luz(1, elipse(x, y, r, r), C.cromo, .014); luz(1, elipse(x, y, r * .84, r * .84), C.faro, .02); };
    let y0 = top - .12, y1 = top;
    if (F === 'rect') { y0 = top - .125; pon(rect(xi, xo - .07, y0, y1), .93); luz(1, rect(xo - .065, xo, y0, y1), C.direccional, .016); }
    else if (F === 'cuadro') { y0 = top - .17; const x0 = Math.max(xi, xo - .34); pon([[x0, y0 + .015], [xo, y0], [xo, y1], [x0 + .02, y1 - .005]], .9); }
    else if (F === 'doble') { y0 = top - .14; const x0 = Math.max(xi, xo - .42), m = (x0 + xo) / 2; luz(1, rect(x0, xo, y0, y1), C.rinOscuro, .012); foco(x0 + (m - x0) * .5, (y0 + y1) / 2, .062); foco(m + (xo - m) * .46, (y0 + y1) / 2, .062); }
    else if (F === 'redondo') { y0 = top - .19; foco(xo - .13, top - .095, .092); luz(1, elipse(Math.max(xi + .03, xo - .28), top - .1, .03, .03), C.direccional, .016); }
    else if (F === 'redondo2') { y0 = top - .19; pon([[xo - .3, top - .15], [xo - .2, y0], [xo - .02, y0 + .02], [xo, top - .05], [xo - .06, y1], [xo - .24, y1 - .01]], .92); luz(1, elipse(xo - .12, top - .095, .055, .055), C.cromo, .024); }
    else if (F === 'almendra') { y0 = top - .17; const x0 = Math.max(xi, xo - .38); pon([[x0, top - .09], [x0 + .1, top - .155], [xo - .08, y0], [xo, top - .12], [xo, top - .01], [xo - .12, y1 + .01], [x0 + .06, top - .035]], .88); luz(1, elipse(x0 + .13, top - .095, .042, .042), C.cromo, .024); }
    else if (F === 'gota') { y0 = top - .19; const x0 = Math.max(xi, xo - .32); pon([[x0, y0 + .02], [x0 + .14, y0], [xo, top - .1], [xo, top + .015], [xo - .1, top - .01], [x0 + .03, top - .08]], .88); luz(1, elipse(x0 + .12, y0 + .07, .04, .04), C.cromo, .024); }
    else if (F === 'alto') { y0 = top - .27; const x0 = Math.max(xi, xo - .2); pon(rect(x0, xo, y0, y1), .9); luz(1, rect(x0 + .02, xo - .02, y0 + .115, y0 + .14), C.rinOscuro, .022); }
    else if (F === 'delgado') { y0 = top - .075; pon([[xi, top - .06], [xo, y0], [xo, top], [xi + .02, top - .012]], .9); const yb = Math.max(e.claro + .2, top - .27); luz(1, rect(xo - .17, xo - .05, yb, yb + .07), C.rinOscuro, .012); luz(1, rect(xo - .155, xo - .065, yb + .014, yb + .056), C.faro, .018); }
    else { y0 = top - .13; pon([[xi, top - .085], [xo, y0], [xo, top + .005], [xi + .05, top - .03]], .88); }                                  // rasgado
    if (!['delgado', 'alto', 'redondo', 'doble'].includes(F) && !e.defensa) luz(1, elipse(wf * .8, e.claro + .12, .045, .03, 8), C.faroAro, .016);
    if (largoV) { const z1 = M - Math.min(largoV, M - e.ejes[1] - arco * .55), h = arriba(z1), sube = Math.min(h - .085, y1 + .05), cierra = ['rect', 'cuadro', 'alto'].includes(F) ? [y0 + .01, y1 - .005] : [sube - .035, sube]; vuelta(M - .005, z1, [y0, y1], cierra, C.rinOscuro, .009); vuelta(M - .005, z1 + .04, [y0 + .016, y1 - .014], [cierra[0] + .012, cierra[1] - .008], F === 'rect' ? C.direccional : C.faro, .014); } }
  { const top = yc - .03, xo = wt * .985, T = e.trasera, base = Math.max(e.claro + .3, top - .6); let y0 = top - .2, dobla = .2, x0 = xo - .3; const roja = (p, d = .013) => { luz(-1, chica(p, 1.09), C.rinOscuro, d - .005); luz(-1, p, C.calavera, d); }, reversa = (p, c = C.faro) => luz(-1, p, c, .019);
    if (T === 'ancha') { y0 = top - .15; x0 = xo - .4; dobla = .1; roja(rect(x0, xo, y0, top)); reversa(rect(x0 + .02, x0 + .13, y0 + .02, top - .02)); reversa(rect(xo - .1, xo - .015, y0 + .02, top - .02), C.direccional); }
    else if (T === 'cuadro') { y0 = top - .21; x0 = xo - .27; roja(rect(x0, xo, y0, top)); reversa(rect(x0 + .03, xo - .08, y0 + .03, y0 + .075)); }
    else if (T === 'triangulo') { y0 = top - .17; x0 = xo - .36; dobla = .3; roja([[x0, top - .02], [xo - .06, y0], [xo, y0 + .03], [xo, top], [x0 + .03, top]]); reversa([[xo - .19, top - .07], [xo - .08, top - .12], [xo - .06, top - .07]]); }
    else if (T === 'vertical' || T === 'vertical2') { y0 = Math.max(base, top - (T === 'vertical' ? .38 : .3)); x0 = xo - (T === 'vertical' ? .15 : .19); dobla = .06; roja(rect(x0, xo, y0, top)); const h = top - y0; reversa(rect(x0 + .02, xo - .02, y0 + h * .34, y0 + h * .55)); if (T === 'vertical2') reversa(rect(x0 + .02, xo - .02, y0 + .02, y0 + h * .28), C.direccional); }
    else if (T === 'alta') { y0 = Math.max(base, top - .2); x0 = xo - .2; dobla = .12; roja(rect(x0, xo, y0, top)); reversa(rect(x0 + .02, xo - .04, y0 + .02, y0 + .07)); lamina(R, [[cb - .012, arriba(cb) - .01], [cb + .13, arriba(cb) - .01], [cb + (ct - cb) * .62 + .1, yt(cb + (ct - cb) * .62)], [cb + (ct - cb) * .62 - .01, yt(cb + (ct - cb) * .62)]], C.calavera, .016); }
    else if (T === 'redonda' || T === 'redonda2') { y0 = top - .2; dobla = 0; luz(-1, elipse(xo - .11, top - .105, .1, .1), C.rinOscuro, .012); roja(elipse(xo - .11, top - .105, .086, .086), .017); reversa(elipse(xo - .11, top - .105, .034, .034), T === 'redonda' ? C.faro : C.calavera); if (T === 'redonda2') { luz(-1, elipse(xo - .32, top - .105, .085, .085), C.rinOscuro, .012); roja(elipse(xo - .32, top - .105, .07, .07), .017); } }
    else if (T === 'delgada') { y0 = top - .11; x0 = xo - .42; dobla = .26; roja([[x0, top - .075], [xo, y0], [xo, top], [x0 + .02, top - .015]]); reversa(rect(xo - .2, xo - .08, y0 + .035, y0 + .055)); }
    else if (T === 'barra') { y0 = top - .1; dobla = .2; panel(-1, -xo, xo, top - .055, top - .02, C.calavera, .015); roja(rect(xo - .24, xo, y0, top), .013); reversa(rect(xo - .16, xo - .05, y0 + .02, y0 + .04)); }
    else if (T === 'ele') { y0 = top - .22; dobla = .22; roja(rect(xo - .13, xo, y0, top)); roja([[xo - .38, top - .075], [xo - .12, top - .1], [xo - .12, top], [xo - .36, top - .01]]); reversa(rect(xo - .27, xo - .16, top - .07, top - .035)); }
    else if (T === 'ce') { y0 = Math.max(base, top - .25); dobla = .16; x0 = xo - .24; roja([[x0, top - .06], [xo, top - .075], [xo, top], [x0 + .02, top]]); roja(rect(xo - .085, xo, y0, top)); roja([[x0 + .05, y0], [xo, y0], [xo, y0 + .07], [x0 + .03, y0 + .06]]); reversa(rect(x0 + .06, xo - .1, y0 + .085, y0 + .13)); }
    else { y0 = top - .2; x0 = xo - .3; dobla = .26; roja([[x0, top - .07], [x0 + .1, top - .16], [xo - .05, y0], [xo, y0 + .05], [xo, top], [x0 + .08, top]]); reversa(elipse(x0 + .13, top - .085, .04, .03, 8)); }                                  // gota
    if (dobla) { const z1 = -M + Math.min(dobla, M + e.ejes[0] - arco * .75, e.caja ? .07 : 1), h = arriba(z1); vuelta(-M + .005, z1, [y0, top], [Math.max(y0 + (top - y0) * .25, h - .2), h - .035], C.calavera, .01); } }
  // Detalles: alerón, llanta de refacción atrás.
  if (e.aleron) { if (tipo === 'sedan') { const y = arriba(-M + .16); for (const s of [1, -1]) P.caja(s * A * .55 - .03, s * A * .55 + .03, y, y + .13, -M + .1, -M + .22); P.caja(-A * .78, A * .78, y + .13, y + .16, -M + .03, -M + .26); } else P.caja(-A * .66, A * .66, e.alto - .05, e.alto - .015, ct - .24, ct + .02, altoTono); }
  if (e.refaccion) { const r = e.rueda * .84, n = fino ? 16 : 9, y = e.claro + .36 + r, z = -M - .07, f = (i, q, d) => { const a = i / n * 6.2832; return [Math.cos(a) * q, y + Math.sin(a) * q, z - d]; }; for (let k = 0; k < n; k++) { R.cuad(f(k, r, 0), f(k, r, .15), f(k + 1, r, .15), f(k + 1, r, 0), C.llanta); R.cuad(f(k, r, .15), f(k, r * .6, .16), f(k + 1, r * .6, .16), f(k + 1, r, .15), C.llanta); R.tri(f(k, r * .6, .16), [0, y, z - .13], f(k + 1, r * .6, .16), k % 3 ? C.rin : C.rinOscuro); } R.caja(-.12, .12, y - .1, y + .1, -M - .08, -M + .02, C.plastico); }

  // ── Bajos y ruedas ──
  R.caja(-A * .74, A * .74, e.claro - .06, e.claro + .3, -M * .93, M * .93, C.bajo);
  const seg = fino ? 20 : 10, an = tipo === 'pickup' ? .24 : .2;
  for (const q of e.ejes) for (const s of [1, -1]) { const xo = s * (A * .985), xi = xo - s * an, r = e.rueda, p = (k, rr, x) => { const a = k / seg * 2 * Math.PI; return [x, r + Math.sin(a) * rr, q + Math.cos(a) * rr]; };
    for (let k = 0; k < seg; k++) { const tri = (a, b, c, d, color) => R.cuad(...(s > 0 ? [a, b, c, d] : [d, c, b, a]), color);
      tri(p(k + 1, r, xi), p(k, r, xi), p(k, r, xo), p(k + 1, r, xo), C.llanta); tri(p(k + 1, r, xo), p(k, r, xo), p(k, r * .66, xo + s * .006), p(k + 1, r * .66, xo + s * .006), C.llanta);
      const W = e.rines, u = k / seg, rin = W === 'acero' ? C.acero : W === 'tapon' ? (k % 4 === 3 ? '#8d9398' : '#c3c7ca') : W === 'multi' ? (k % 2 ? C.rinOscuro : C.rin) : W === 'cinco' ? ((u * 5) % 1 < .55 ? C.rin : C.rinOscuro) : (u * 5) % 1 < .5 ? '#5a5f64' : '#26292c', centro = [xo - s * (W === 'acero' ? .055 : .03), r, q];
      const t = [p(k + 1, r * .66, xo + s * .006), p(k, r * .66, xo + s * .006), centro]; R.tri(...(s > 0 ? t : t.reverse()), rin); }
    if (fino) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832, b = (k + 1) / 6 * 6.2832, t = [[xo, r + Math.sin(b) * .05, q + Math.cos(b) * .05], [xo, r + Math.sin(a) * .05, q + Math.cos(a) * .05], [xo + s * .008, r, q]]; R.tri(...(s > 0 ? t : t.reverse()), C.cromo); } }
  return unirPartes(P, V, R);
}

/** Motocicleta de trabajo con conductor: `pintura` es la moto y `resto` lleva llantas, ropa y casco. */
export function geometriasDeMoto() {
  const P = new Tela(), R = new Tela(50), V = new Tela();
  P.caja(-.13, .13, .72, .95, .02, .42, null); P.caja(-.11, .11, .62, .74, -.7, -.3, null); P.caja(-.1, .1, .5, .62, .58, .86, null);
  R.caja(-.15, .15, .82, .9, -.62, .04, C.llanta); R.caja(-.12, .12, .3, .66, -.14, .28, C.rinOscuro); R.caja(-.36, .36, 1.02, 1.05, .44, .48, C.llanta); R.caja(-.09, .09, .84, .98, .56, .66, C.faro); R.caja(-.08, .08, .68, .76, -.8, -.74, C.calavera); R.caja(-.2, .2, .92, 1.26, -.86, -.5, '#b8322c');
  for (const s of [1, -1]) { R.caja(s * .07 - .02, s * .07 + .02, .3, .98, .5, .55, C.cromo); R.caja(s * .17 - .07, s * .17 + .07, .84, .98, -.32, .14, '#2b3444'); R.caja(s * .19 - .055, s * .19 + .055, .34, .88, .04, .17, '#2b3444'); R.caja(s * .19 - .05, s * .19 + .05, .28, .36, .02, .28, C.llanta); }
  R.caja(-.2, .2, .92, 1.44, -.3, -.06, '#39424e'); for (const s of [1, -1]) R.caja(s * .25 - .05, s * .25 + .05, 1.06, 1.36, -.2, .44, '#39424e');
  for (const [z, r] of [[-.62, .3], [.66, .3]]) for (let k = 0; k < 14; k++) for (const s of [1, -1]) { const p = (i, q, x) => [x, r + Math.sin(i / 14 * 6.2832) * q, z + Math.cos(i / 14 * 6.2832) * q]; const t = [p(k + 1, r, s * .055), p(k, r, s * .055), [s * .03, r, z]]; R.tri(...(s > 0 ? t : t.reverse()), k % 7 === 3 ? C.rin : C.llanta); if (s > 0) R.cuad(p(k + 1, r, -.055), p(k, r, -.055), p(k, r, .055), p(k + 1, r, .055), C.llanta); }
  const casco = new THREE.SphereGeometry(.15, 10, 7).toNonIndexed().attributes.position; for (let i = 0; i < casco.count; i += 3) { const v = k => [casco.getX(i + k), casco.getY(i + k) * 1.08 + 1.6, casco.getZ(i + k) - .14]; R.tri(v(0), v(1), v(2), casco.getZ(i) > .08 && casco.getY(i) > -.03 && casco.getY(i) < .09 ? '#101418' : '#d8dadb'); }
  return unirPartes(P, V, R);
}

let guardado = null;
/** Geometrías y material compartidos por los autos estacionados y el tráfico. Cada geometría se arma la primera vez que se pide. */
export function tallerDeCarros() {
  if (guardado) return guardado;
  const geos = new Map(), pedir = (tipo, fino = true) => { const k = tipo === 'moto' ? tipo : tipo + fino; if (!geos.has(k)) geos.set(k, tipo === 'moto' ? geometriasDeMoto() : geometriasDeCarro(tipo, fino)); return geos.get(k); };
  const mat = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .6, metalness: .05, vertexColors: true});
  // El color de la instancia sólo tiñe la pintura; pintura y vidrio brillan más que el resto.
  mat.onBeforeCompile = s => {
    s.vertexShader = 'attribute float acabado;\nvarying float vAcabado;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n if (abs(acabado - 1.0) > 0.5) vColor.xyz = color.xyz;\n#endif\n vAcabado = acabado;');
    s.fragmentShader = 'varying float vAcabado;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if (vAcabado > 1.5 && vAcabado < 2.5) roughnessFactor = 0.14; else if (vAcabado > 0.5) roughnessFactor = 0.32;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n if (vAcabado > 0.5) metalnessFactor = 0.22;');
  };
  mat.customProgramCacheKey = () => 'auto-escom';
  /** Una malla instanciada por diseño. nombre: prefijo. fino = false usa la geometría ligera. */
  const malla = (tipo, cupo, nombre, fino = true) => { const m = new THREE.InstancedMesh(pedir(tipo, fino), mat, cupo); m.name = `${nombre}_${tipo}`; m.userData.tipo = tipo; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
  return guardado = {malla, mat, geometria: pedir};
}
