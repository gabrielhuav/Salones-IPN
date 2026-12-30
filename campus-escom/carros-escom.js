// carros-escom.js · Dibuja los autos del catálogo (catalogo-carros.js) para el estacionamiento y el tráfico.
// Son formas propias inspiradas en autos comunes en México (AUTOS_DE_REFERENCIA.md): sin marca, emblema ni nombre, y sin ser réplicas.
//
// Ejes locales: +z es el frente, x el ancho, y la altura desde el piso; medidas en metros. Cada diseño es una sola malla, en versión fina y sencilla, con color por vértice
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

const mezclar = (a, b, t) => a + (b - a) * t, LETRAS = {T: [[0, 4, 2, 4], [1, 0, 1, 4]], A: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 4, 2, 4], [0, 2, 2, 2]], X: [[0, 0, 2, 4], [0, 4, 2, 0]], I: [[1, 0, 1, 4]], C: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 0, 2, 0]], D: [[0, 0, 0, 4], [0, 4, 1.6, 4], [2, .5, 2, 3.5], [0, 0, 1.6, 0]], M: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 4, 1, 2], [2, 4, 1, 2]]};

/** Contorno de una punta visto desde arriba: superelipse de fondo D y exponente n. `en(q)` recorre desde el centro hasta el costado y sigue por él. */
function contorno(M, A, D, n) {
  const p = [], N = 40; let l = 0; for (let k = 0; k <= N; k++) { const a = k / N * Math.PI / 2, x = A * Math.sin(a) ** (2 / n), z = M - D + D * Math.cos(a) ** (2 / n); if (k) l += Math.hypot(x - p[k - 1][0], z - p[k - 1][1]); p.push([x, z, l]); }
  const en = q => { if (q >= l) return [A, M - D - (q - l), 1, 0]; let i = 1; while (i < N && p[i][2] < q) i++; const [a, b] = [p[i - 1], p[i]], t = (q - a[2]) / (b[2] - a[2] || 1), dx = b[0] - a[0], dz = b[1] - a[1], r = Math.hypot(dx, dz) || 1; return [mezclar(a[0], b[0], t), mezclar(a[1], b[1], t), -dz / r, dx / r]; };
  const deZ = z => { if (z <= M - D) return l + M - D - z; let i = 1; while (i < N && p[i][1] > z) i++; const [a, b] = [p[i - 1], p[i]]; return mezclar(a[2], b[2], Math.max(0, Math.min(1, (z - a[1]) / (b[1] - a[1] || -1)))); };
  return {en, deZ, largo: l, esquina: (() => { let i = 1; while (i < N && p[i][0] < A * .93) i++; return p[i][2]; })()};
}

/** Geometría de un diseño. `fino` = de cerca; sin él, la versión sencilla para lo lejano y el GLB. */
export function geometriasDeCarro(nombre, fino = true) {
  const e = CATALOGO[nombre], tipo = e.base, c = e.cuadrado ?? 0, M = e.largo / 2, A = e.ancho / 2, P = new Tela(40), V = new Tela(34), R = new Tela(30), [, ct, cf, cp] = e.cabina, taxi = !!e.taxi;
  const alta = tipo === 'pickup' || tipo === 'suv' || tipo === 'van', arriba = z => interpolar(e.perfil, z), arco = e.rueda * 1.15, tonoAlto = taxi ? '#d4147a' : e.techoNegro ? C.techo : undefined, tonoBajo = taxi ? '#f3f3f0' : undefined;
  /** Dibuja en los dos lados una cara dada para el lado +x. */
  const par = (T, pts, color) => { const cara = q => { T.tri(q[0], q[1], q[2], color); if (q[3]) T.tri(q[0], q[2], q[3], color); }; cara(pts); cara(pts.map(([x, y, z]) => [-x, y, z]).reverse()); };

  // ── Carrocería ── un anillo de estaciones de la punta delantera a la trasera, con panza a media altura, hombro remetido y extremos en curva.
  const DF = mezclar(e.punta ?? .62, .2, c), DR = e.colaCurva ?? mezclar(.46, .15, c), F = contorno(M, A, DF, mezclar(2.7, 6, c)), B = contorno(M, A, DR, mezclar(2.9, 6.5, c)), hombro = mezclar(.05, .022, c), inclina = mezclar(alta ? .1 : .17, .05, c), atrasada = mezclar(.07, .03, c);
  const cb = e.cabina[0] < -M + .16 ? -M + atrasada + hombro * .8 + .012 : e.cabina[0];
  const piso = z => { for (const q of e.ejes) { const d = Math.abs(z - q); if (d < arco) return Math.max(e.claro, e.rueda + Math.sqrt(arco * arco - d * d) * .97); } return e.claro + .06 * suave((Math.abs(z) - M * .84) / (M * .16)); };
  const metido = (y, z, nz, v) => { const t = Math.max(0, Math.min(1, (y - e.claro) / (arriba(z) - e.claro))), lado = t < .5 ? .05 * ((.5 - t) / .5) ** 1.6 : .055 * (1 - .4 * c) * ((t - .5) / .5) ** 2, p = v > 0 ? (t < .3 ? .09 * ((.3 - t) / .3) ** 1.5 : t > .42 ? inclina * ((t - .42) / .58) ** 1.6 : 0) : (t < .3 ? .1 * ((.3 - t) / .3) ** 1.5 : t > .5 ? atrasada * ((t - .5) / .5) ** 1.6 : 0); return mezclar(lado, p, nz * nz); };
  const punto = (v, q, y, d = 0) => { const [x, z, nx, nz] = (v > 0 ? F : B).en(q), k = metido(y, v * z, nz, v) - d; return [x - nx * k, y, v * (z - nz * k)]; }, zDe = (v, q) => v * (v > 0 ? F : B).en(q)[1];
  const est = []; for (const v of [1, -1]) { const K = v > 0 ? F : B, l = new Set((fino ? [0, .3, .52, .68, .8, .9, 1] : [0, .62, .9]).map(t => t * K.largo)), pon = z => l.add(K.deZ(v * z)), gajos = fino ? 9 : 4;
    const ej = e.ejes[v > 0 ? 1 : 0]; for (let k = 0; k <= gajos; k++) pon(ej - arco * .998 * Math.cos(k / gajos * Math.PI)); for (const [z] of e.perfil) if (z * v > .02 && Math.abs(z) < M - .1) pon(z); pon(0); if (fino) for (let z = .5; z < M; z += .5) pon(v * z);
    const orden = [...l].sort((a, b) => a - b).filter((q, i, w) => !i || q - w[i - 1] > (fino ? .012 : .03)); (v > 0 ? orden : orden.reverse()).forEach((q, i) => { if (v > 0 || i) est.push([v, q, zDe(v, q)]); }); }
  const corte = taxi ? .2 : null, niveles = fino ? [0, .2, .42, .62, .8, 1] : [0, .5, 1];
  const fila = ([v, q, z]) => { const y0 = piso(z), y1 = arriba(z) - (fino ? hombro : 0), ys = niveles.map(t => corte && t > (fino ? .7 : .4) && t < 1 ? Math.max(y0 + .02, arriba(z) - corte) : y0 + (y1 - y0) * t), l = ys.map(y => punto(v, q, y)); if (fino) l.push(punto(v, q, arriba(z), -hombro * .8)); return l; };
  const filas = est.map(fila), nk = filas[0].length, kc = nk - (fino ? 2 : 1);
  for (let i = 1; i < est.length; i++) for (let k = 1; k < nk; k++) { const frente = est[i][0] > 0 && Math.max(est[i][1], est[i - 1][1]) < F.esquina + .02; par(P, [filas[i - 1][k - 1], filas[i][k - 1], filas[i][k], filas[i - 1][k]], k >= kc && !(frente && k === kc) && taxi ? tonoAlto : tonoBajo); }
  const xBorde = z => { const v = z > 0 ? 1 : -1, K = v > 0 ? F : B; return punto(v, K.deZ(Math.abs(z)), arriba(z), fino ? -hombro * .8 : 0)[0]; };
  // Cofre y cajuela, con algo de comba.
  const curvaR = mezclar(.14, .03, c), esquinaP = cp - .2 * (1 - .7 * c), hueco = /hatch|suv|van/.test(tipo), esquinaR = cb + (hueco ? DR * .62 : .07), us = fino ? [0, .5, .85, 1] : [0, 1], comba = mezclar(.045, .018, c);
  const tapa = (i, u) => { const [x, y, z] = filas[i][nk - 1], w = Math.max(0, 1 - u * u); return [x * u, y + comba * w * Math.min(1, x / (A * .7)), z]; };
  for (let i = 1; i < est.length; i++) { const zm = (est[i][2] + est[i - 1][2]) / 2; if (e.caja && zm > e.caja[0] && zm < e.caja[1]) continue;
    if (zm < esquinaP - .3 && zm > esquinaR + .1) continue;
    for (let k = 1; k < us.length; k++) par(P, [tapa(i - 1, us[k - 1]), tapa(i - 1, us[k]), tapa(i, us[k]), tapa(i, us[k - 1])], taxi ? tonoAlto : undefined); }
  if (e.caja) { const [a, b] = e.caja, w = A * .84, y = e.claro + .3, h = arriba(b); par(R, [[w, y, b], [w, y, a], [w, h, a], [w, h, b]].reverse(), C.caja); par(P, [[w, h, a], [w, h, b], [xBorde(b), h, b], [xBorde(a), h, a]].reverse());
    R.cuad([-w, y, b], [w, y, b], [w, y, a], [-w, y, a], C.caja); R.cuad([-w, y, a], [w, y, a], [w, h, a], [-w, h, a], C.caja); R.cuad([w, y, b], [-w, y, b], [-w, h, b], [w, h, b], C.caja); }

  // ── Cabina ──
  const caeT = e.techoCae ?? {sedan: .05, hatchback: .05, suv: .03, pickup: .035, van: .015}[tipo], zAlto = cf - (cf - ct) * .32, techoY = z => e.alto - (z > zAlto ? .045 : caeT) * Math.min(1.2, Math.abs(z - zAlto) / (Math.abs((z > zAlto ? cf : ct) - zAlto) || 1)) ** 1.8;
  const tumba = e.tumba ?? {sedan: .235, hatchback: .22, suv: .2, pickup: .16, van: .13}[tipo], anchoT = z => A - tumba - .035 * suave((zAlto - z) / 2), orilla = mezclar(.075, .05, c), yBase = z => arriba(z) - .015, yOrilla = z => techoY(z) - orilla, repisa = fino ? .012 : 0, anchoB = z => xBorde(z) - repisa, panza = fino ? .02 : 0;
  const topeP = cf - .08, topeR = ct + (hueco ? .08 : .05), zF = t => mezclar(esquinaP, topeP, t), zR = t => mezclar(esquinaR, topeR, t);
  const flanco = (z, t, d = 0) => { const y = mezclar(yBase(z), yOrilla(z), t), zz = Math.max(esquinaR, Math.min(esquinaP, z)); return [mezclar(anchoB(zz), anchoT(z), t) + panza * Math.sin(Math.PI * t) + d, y, z]; };
  const enFlanco = (a, t, d) => flanco(mezclar(zR(t), zF(t), a), t, d), as = fino ? [0, .12, .25, .4, .55, .7, .85, 1] : [0, .35, .7, 1], ts = fino ? [0, .5, 1] : [0, 1];
  for (let i = 1; i < as.length; i++) for (let k = 1; k < ts.length; k++) par(P, [enFlanco(as[i], ts[k - 1]), enFlanco(as[i - 1], ts[k - 1]), enFlanco(as[i - 1], ts[k]), enFlanco(as[i], ts[k])], tonoAlto);
  if (fino) for (let i = 1; i < est.length; i++) { const [a, b] = [est[i - 1][2], est[i][2]]; if (a > esquinaP + .3 || b < esquinaR - .02) continue; par(P, [filas[i - 1][nk - 1], filas[i][nk - 1], [anchoB(b), yBase(b) - .01, b], [anchoB(a), yBase(a) - .01, a]], taxi ? tonoAlto : undefined); }
  // Techo con orilla redonda; parabrisas y medallón curvos.
  const bordeT = fino ? [[1, orilla, 0], [1, orilla * .48, .02], [1, orilla * .24, .065]] : [[1, orilla, 0]], seccion = z => { const w = anchoT(z), l = bordeT.map(([, b, d]) => [w - d, techoY(z) - b]); for (const u of fino ? [.5, 0] : [0]) l.push([(w - .065) * u, techoY(z) - orilla * .24 * u * u]); return l; }, ns = seccion(ct).length, abre = k => k / (ns - 1);
  const zt = (r, k) => { const u = 1 - abre(k); return mezclar(topeR - (topeR - (ct - .03)) * (1 - u * u), topeP + (cf + .03 - topeP) * (1 - u * u), r); }, tejas = fino ? 6 : 2, techoP = (r, k) => { const z = zt(r, k), [x, y] = seccion(z)[k]; return [x, y, z]; };
  for (let r = 0; r < tejas; r++) for (let k = 1; k < ns; k++) par(P, [techoP((r + 1) / tejas, k), techoP((r + 1) / tejas, k - 1), techoP(r / tejas, k - 1), techoP(r / tejas, k)], tonoAlto);
  const kv = fino ? 2 : 0, ventana = v => { // v = 1 parabrisas, -1 medallón. La columna exterior es el poste.
    const cols = []; for (let k = 0; k < ns; k++) cols.push(k); const zb = u => v > 0 ? esquinaP + (cp + .03 - esquinaP) * (1 - u * u) : esquinaR + (cb - .01 - esquinaR) * (1 - u * u), wB = anchoB(v > 0 ? esquinaP : esquinaR), n = fino ? 4 : 1, sube = v < 0 && hueco ? .1 : v < 0 ? .05 : .03;
    const p = (k, t) => { const alto = techoP(v > 0 ? 1 : 0, k), u = k <= kv ? 1 : 1 - (k - kv) / (ns - 1 - kv), x = k <= kv ? wB - .06 * (kv ? k / kv : 0) : (wB - .06) * u, z = k <= kv ? (v > 0 ? esquinaP : esquinaR) + v * .012 * k : zb(u), y = yBase(z) + (fino ? comba * (1 - u * u) : 0), f = fino ? Math.sin(Math.PI * t) * .028 : 0; const q = [mezclar(x, alto[0], t), mezclar(y, alto[1], t) + f * .6, mezclar(z, alto[2], t) + v * f * .8]; if (k > 1 || (k && !kv)) return q; const b = flanco((v > 0 ? zF : zR)(t), t); return k ? q.map((n, i) => (n + b[i]) / 2) : b; };
    const filasV = fino ? [0, sube, .35, .7, .97, 1] : [0, 1];
    for (let j = 1; j < filasV.length; j++) for (let k = 1; k < ns; k++) { const [a, b] = [filasV[j - 1], filasV[j]], marco = k <= kv || (fino && (j === 1 || j === filasV.length - 1)) || (v < 0 && e.ciego !== undefined), q = [p(k, a), p(k - 1, a), p(k - 1, b), p(k, b)]; par(marco ? P : V, v > 0 ? q : q.reverse(), marco ? tonoAlto : undefined); }
    return p; };
  ventana(1); const med = ventana(-1);
  // Ventanillas sobre el costado, con postes negros en los autos recientes.
  const grueso = e.pilar ?? {sedan: .3, hatchback: .4, suv: .3, pickup: .15, van: .13}[tipo], moderno = c < .6, d1 = fino ? .007 : .009;
  { const ini = t => mezclar(esquinaP - .15, topeP - .1, t), fin = t => mezclar(esquinaR + grueso, topeR + grueso * .62, t), y0 = .035, y1 = .93, cortes = e.postes.filter(z => z > fin(.5) + .12 && z < ini(.5) - .3).sort((a, b) => b - a), bordes = [ini, ...cortes.flatMap(z => [t => z + .035 - .03 * t, t => z - .035 - .03 * t]), fin];
    const paño = (a, b, T, color, d, n) => { const v = k => { const s = k / n; return [y0, ...(fino ? [.5] : []), y1].map(t => flanco(mezclar(a(t), b(t), s), t, d)); }; for (let k = 0; k < n; k++) { const [p, q] = [v(k), v(k + 1)]; for (let j = 1; j < p.length; j++) par(T, [p[j - 1], q[j - 1], q[j], p[j]], color); } };
    for (let i = 0; i < bordes.length - 1; i++) { if (e.ciego !== undefined && i > 0) break; const vidrio = i % 2 === 0; if (vidrio) paño(bordes[i], bordes[i + 1], V, undefined, d1, fino ? 3 : 1); else if (moderno && fino) paño(bordes[i], bordes[i + 1], R, C.plastico, d1 - .002, 1); }
    if (e.flotante) paño(fin, t => mezclar(esquinaR + .06, topeR + .05, t), R, C.techo, d1 - .001, 1);
    if (fino) { const n = 6, a = ini(0), b = e.ciego !== undefined ? bordes[1](0) : fin(0); for (let k = 0; k < n; k++) { const z = mezclar(a, b, k / n), w = mezclar(a, b, (k + 1) / n); par(R, [flanco(z, 0, .011), flanco(w, 0, .011), flanco(w, .05, .011), flanco(z, .05, .011)], e.rejilla === 'marco' && !moderno === false ? C.cromo : C.plastico); } } }
  if (e.barras) for (const s of [1, -1]) { const x = s * (anchoT((ct + cf) / 2) - .05), y = e.alto - .03; if (fino) R.caja(x - .016, x + .016, y + .03, y + .06, ct + .15, cf - .15, C.cromo); for (const z of fino ? [ct + .15, cf - .2] : []) R.caja(x - .016, x + .016, y - .03, y + .032, z, z + .06, C.cromo); }
  // Espejos.
  { const z = esquinaP - .1, y = yBase(z) + .1, x = anchoB(z) - .02; for (const s of [1, -1]) { const [a, b] = [s * x, s * (x + .2)]; P.caja(Math.min(a, b), Math.max(a, b), y - .055, y + (alta ? .1 : .07), z - .05, z + .05, e.defensa === 'negra' ? C.plastico : tonoBajo); } }

  // ── Costado ── juntas de puertas, manijas, estribo, molduras y arcos.
  const costado = (z, y, d) => { const v = z > 0 ? 1 : -1; return punto(v, (v > 0 ? F : B).deZ(Math.abs(z)), y, d); }, placa = (pts, color, d, T = R) => { const q = pts.map(([z, y]) => costado(z, y, d)); par(T, q, color); };
  if (fino) { for (const z of e.puertas) { const a = Math.max(piso(z) + .02, e.claro + .1), b = arriba(z) - hombro * .6; for (let k = 0; k < 4; k++) { const [p, q] = [mezclar(a, b, k / 4), mezclar(a, b, (k + 1) / 4)]; placa([[z + .006, p], [z - .006, p], [z - .006, q], [z + .006, q]], C.junta, .003); } }
    for (const z of e.puertas.slice(0, -1)) { const h = z + (e.puertas[1] - e.puertas[0]) * .2, y = arriba(h) - .15; placa([[h + .15, y], [h, y], [h, y + .032], [h + .15, y + .032]], moderno && !taxi ? null : C.plastico, .016, moderno && !taxi ? P : R); } }
  const [ea, eb] = [e.ejes[0] + arco, e.ejes[1] - arco]; { const h = e.faldon ? .13 : .045, n = fino ? 3 : 1; for (let k = 0; k < n; k++) { const a = mezclar(eb, ea, k / n), b = mezclar(eb, ea, (k + 1) / n); placa([[a, e.claro - .005], [b, e.claro - .005], [b, e.claro + h], [a, e.claro + h]], C.plastico, .008); } }
  if (e.moldura) { const [a, b] = [eb - .04, ea + .04], h = (e.claro + arriba((a + b) / 2)) / 2 + .02, n = fino ? 4 : 1; for (let k = 0; k < n; k++) { const u = mezclar(a, b, k / n), v = mezclar(a, b, (k + 1) / n); placa([[u, h], [v, h], [v, h + .06], [u, h + .06]], C.plastico, .014); } }
  { const g = fino ? 9 : 4, ceja = e.faldon ? .055 : .012; for (const q of e.ejes) for (let k = 0; k < g; k++) { const p = (i, r) => { const a = i / g * Math.PI; return [q + Math.cos(a) * r, Math.max(e.claro, e.rueda + Math.sin(a) * r * .97)]; }; if (fino || e.faldon) placa([p(k, arco), p(k + 1, arco), p(k + 1, arco + ceja), p(k, arco + ceja)].reverse(), C.plastico, .007);
    if (fino) { const [a, b] = [p(k, arco), p(k + 1, arco)].map(([z, y]) => costado(z, y, 0)), w = A - .3; par(R, [a, b, [w, b[1], b[2]], [w, a[1], a[2]]].reverse(), C.bajo); } } }

  if (e.salpicaderas) { const g = fino ? 10 : 5; for (const q of e.ejes) for (let k = 0; k < g; k++) { const p = (i, r, d) => { const a = -.12 + (Math.PI + .24) * i / g; return costado(q + Math.cos(a) * r, Math.max(e.claro + .02, e.rueda + Math.sin(a) * r), d); }; for (const [r0, d0, r1, d1] of [[arco - .01, .05, arco + .04, .1], [arco + .04, .1, arco + .13, .085], [arco + .13, .085, arco + .2, -.01]].slice(fino ? 0 : 1)) par(P, [p(k, r0, d0), p(k + 1, r0, d0), p(k + 1, r1, d1), p(k, r1, d1)].reverse()); }
    placa([[eb + .02, e.claro + .02], [ea - .02, e.claro + .02], [ea - .02, e.claro + .06], [eb + .02, e.claro + .06]], C.plastico, .1); par(R, [costado(eb + .02, e.claro + .06, .1), costado(ea - .02, e.claro + .06, .1), costado(ea - .02, e.claro + .06, 0), costado(eb + .02, e.claro + .06, 0)], C.plastico); }

  // ── Frente y cola ── cintas que siguen la curva de la punta. s0..s1 = recorrido desde el centro; bajo y alto = distancia bajo el filo del cofre o de la cajuela.
  const filo = (v, q) => arriba(zDe(v, q)), nq = fino ? 5 : 2, cinta = (v, forma, color, d, T = R, tramo = .11) => { for (let i = 1; i < forma.length; i++) { const [a, b] = [forma[i - 1], forma[i]], n = Math.max(1, Math.round((b[0] - a[0]) / (fino ? tramo : .4))), f = k => { const t = k / n, q = mezclar(a[0], b[0], t); return [punto(v, q, mezclar(a[1], b[1], t), d), punto(v, q, mezclar(a[2], b[2], t), d)]; }; for (let k = 0; k < n; k++) { const [p, r] = [f(k), f(k + 1)], q = [p[0], r[0], r[1], p[1]]; par(T, v > 0 ? q : q.reverse(), color); } } };
  const colgada = (v, forma) => forma.map(([q, bajo, alto]) => [q, filo(v, q) - bajo, filo(v, q) - alto]), encoge = (forma, k) => { const q0 = forma[0][0], q1 = forma.at(-1)[0], m = (q0 + q1) / 2, B0 = forma.map(f => [f[0], f[1]]), A0 = forma.map(f => [f[0], f[2]]), g = Math.max(...forma.map(f => f[2] - f[1])) * (1 - k) / 2; return forma.map(([q]) => { const x = m + (q - m) * k, y = k < 1 ? x : q, a = interpolar(B0, y) + g, b = interpolar(A0, y) - g; return b > a || k > 1 ? [x, a, b] : [x, (a + b) / 2, (a + b) / 2]; }); };
  const topF = F.deZ(e.ejes[1] + arco + .015), topB = B.deZ(-e.ejes[0] + arco + .015), yn = arriba(M), yc = arriba(-M), eF = F.esquina, eB = B.esquina, base = e.claro + .02;
  const altoD = e.claro + (alta ? .33 : .29);
  if (e.defensa) { const k = e.defensa === 'cromo' ? C.cromo : C.plastico, a = e.claro + (alta ? .1 : .06); for (const [v, t] of [[1, topF], [-1, topB]]) { cinta(v, [[0, a, altoD], [t, a, altoD]], k, .035); if (fino) { const n = 6; for (let i = 0; i < n; i++) { const [p, q] = [t * i / n, t * (i + 1) / n], w = [punto(v, p, altoD, .035), punto(v, q, altoD, .035), punto(v, q, altoD), punto(v, p, altoD)]; par(R, v > 0 ? w : w.reverse(), k); } } } }
  else { cinta(1, [[0, base, base + .05], [eF, base, base + .04]], C.plastico, .008); cinta(-1, [[0, base, base + .13], [eB * .85, base, base + .1]], C.plastico, .008); }
  const [gw, gh, nb] = e.parrilla, rej = e.rejilla, gq = A * gw, gs = yn - .055, gy = yn - gh;
  if (rej !== 'lisa' && gh > .05) {
    if (rej === 'marco' && fino) cinta(1, [[0, gy - .022, gs + .02], [gq * .86, gy - .022, gs + .02], [gq + .03, gs - .02, gs + .02]], C.cromo, .006);
    cinta(1, [[0, gy, gs], [gq * .86, gy, gs], [gq, gs - .03, gs]], C.plastico, .01, R, .07);
    if (fino) { if (rej === 'vertical') { const n = Math.max(3, Math.round(gq / .075)); for (let k = 0; k < n; k++) { const q = gq * .86 * (k + .5) / n; cinta(1, [[q - .007, gy + .012, gs - .012], [q + .007, gy + .012, gs - .012]], C.cromo, .015); } }
      else if (rej === 'panal') { for (let k = 1; k < 4; k++) { const y = mezclar(gy, gs, k / 4); cinta(1, [[0, y - .003, y + .003], [gq * .85, y - .003, y + .003]], C.rinOscuro, .014); } for (let k = 0; k < 5; k++) { const q = gq * .85 * (k + .5) / 5; cinta(1, [[q - .003, gy, gs], [q + .003, gy, gs]], C.rinOscuro, .014); } }
      else if (rej === 'partida') { const y = (gy + gs) / 2 + .02; cinta(1, [[0, y - .026, y + .026], [gq * .97, y - .026, y + .026]], taxi ? tonoBajo : null, .016, P); }
      else for (let k = 1; k <= nb; k++) { const y = gs - k * (gs - gy) / (nb + 1); cinta(1, [[0, y - .006, y + .006], [gq * .84, y - .006, y + .006]], rej === 'marco' ? C.cromo : C.faroAro, .015); } } }
  if (!e.defensa) { const a = e.claro + .09, b = Math.min(gy - .04, e.claro + (e.toma ? .27 : alta ? .24 : .2)); if (b - a > .03) { cinta(1, [[0, a, b], [gq * .8, a, b], [gq * 1.05, a, b - .03]], C.plastico, .01, R, .07); if (fino) cinta(1, [[eF * .82, a + .01, b - .01], [eF * .96, a + .01, b]], C.plastico, .01); if (fino && e.niebla !== false) cinta(1, [[eF * .855, a + .035, a + .085], [eF * .925, a + .035, a + .085]], C.faro, .016); } }
  if (fino) { const y = e.defensa ? (e.claro + altoD) / 2 - .02 : Math.max(e.claro + .1, gy - .13), d = e.defensa ? .045 : .02; cinta(1, [[0, y, y + .1], [.15, y, y + .1]], C.placa, d); }
  { const h = tipo === 'pickup' ? e.claro + .19 : e.refaccion ? e.claro + .1 : Math.max(e.defensa ? altoD + .03 : 0, (e.claro + yc) / 2 - .02); if (fino) cinta(-1, [[0, h - .012, h + .122], [.18, h - .012, h + .122]], C.placaBorde, .008); cinta(-1, [[0, h, h + .11], [.165, h, h + .11]], C.placa, .014); }

  // ── Luces ──
  { const T = e.faro, qi = Math.max(gq + .02, eF - .4), lente = (forma, k = .87) => { const f = colgada(1, forma); cinta(1, f, C.rinOscuro, .008, R, .055); cinta(1, fino ? encoge(f, k) : f, C.faro, fino ? .016 : .012, R, .055); }, foco = (q, b, r, color = C.faro) => { const n = fino ? 8 : 4, l = []; for (let k = 0; k <= n; k++) { const x = -1 + 2 * k / n, h = Math.sqrt(1 - x * x); l.push([q + x * r, b + h * r, b - h * r]); } const f = colgada(1, l); if (fino) cinta(1, encoge(f, 1.16), C.cromo, .009); cinta(1, f, color, .016); };
    const x0 = (w, ext = 0) => [Math.max(gq + .015, eF + .05 - w), eF + ext], naranja = (a, b, bajo, alto) => cinta(1, colgada(1, [[a, bajo, alto], [b, bajo, alto]]), C.direccional, .017);
    if (T === 'rect') { const [a, b] = x0(.44, .02); lente([[a, .17, .045], [b - .09, .17, .045]], .93); naranja(b - .085, b + .03, .17, .045); }
    else if (T === 'cuadro') { const [a, b] = x0(.36, .06); lente([[a, .2, .04], [b, .21, .04]], .9); }
    else if (T === 'doble') { const [a, b] = x0(.42, -.02); cinta(1, colgada(1, [[a, .19, .035], [b, .19, .035]]), C.rinOscuro, .008); foco(a + (b - a) * .26, .112, .062); foco(a + (b - a) * .74, .112, .062); }
    else if (T === 'redondo') { foco(eF - .15, .14, .095); if (fino) foco(eF - .02 + .03, .2, .028, C.direccional); }
    else if (T === 'redondo2') { const [a, b] = x0(.33, .08); lente([[a, .17, .09], [a + .09, .23, .035], [b - .1, .23, .015], [b, .15, .02]], .92); if (fino) foco(eF - .08, .125, .055); }
    else if (T === 'almendra') { const [a, b] = x0(.4, .2); lente([[a, .13, .08], [a + .12, .19, .045], [eF - .02, .2, .015], [b, .1, .03]], .88); if (fino) foco(eF - .14, .12, .042, C.cromo); }
    else if (T === 'gota') { const [a, b] = x0(.34, .3); lente([[a, .2, .13], [a + .12, .225, .07], [eF, .185, .025], [b, .11, .03]], .88); if (fino) foco(eF - .15, .145, .042, C.cromo); }
    else if (T === 'alto') { const [a, b] = x0(.24, .05); lente([[a, .33, .045], [b, .33, .045]], .9); if (fino) cinta(1, colgada(1, [[a + .02, .2, .175], [b - .02, .2, .175]]), C.rinOscuro, .017); }
    else if (T === 'delgado') { const [a, b] = x0(.5, .24); lente([[a, .115, .085], [eF - .08, .14, .045], [b, .075, .035]], .9); if (fino) cinta(1, colgada(1, [[a + .03, .098, .088], [eF, .07, .055]]), C.placa, .018); }
    else if (T === 'partido') { const [a, b] = x0(.42, .12); lente([[a, .075, .045], [b, .07, .03]], .9); const y = Math.min(.36, yn - e.claro - .2); lente([[eF - .2, y, y - .13], [eF + .02, y, y - .15]], .88); }
    else { const [a, b] = x0(.46, .3); lente([[a, .12, .08], [a + .16, .17, .06], [eF, .17, .03], [b, .06, .03]], .88); if (fino) foco(eF - .16, .11, .035, C.cromo); } }
  { const T = e.trasera, roja = f => { const g = colgada(-1, f); if (fino) cinta(-1, encoge(g, 1.07), C.rinOscuro, .007, R, .07); cinta(-1, g, C.calavera, .015, R, .07); }, clara = (f, color = C.faro) => { if (fino) cinta(-1, colgada(-1, f), color, .02); }, q = eB, maxA = yc - e.claro - .3, h = v => Math.min(v, maxA);
    if (T === 'ancha') { roja([[q - .42, .19, .05], [q + .06, .19, .05]]); clara([[q - .4, .18, .06], [q - .3, .18, .06]]); clara([[q - .1, .18, .06], [q + .01, .18, .06]], C.direccional); }
    else if (T === 'cuadro') { roja([[q - .28, h(.27), .045], [q + .16, h(.25), .05]]); clara([[q - .25, h(.27) - .02, h(.27) - .075], [q - .04, h(.27) - .02, h(.27) - .075]]); }
    else if (T === 'triangulo') { roja([[q - .4, .11, .05], [q - .08, .23, .045], [q + .24, .12, .05]]); clara([[q - .26, .125, .09], [q - .1, .17, .09]]); }
    else if (T === 'vertical' || T === 'vertical2') { const a = h(T === 'vertical' ? .42 : .34); roja([[q - .15, a, .04], [q + .05, a, .04]]); clara([[q - .13, a * .7, a * .5], [q + .03, a * .7, a * .5]]); if (T === 'vertical2') clara([[q - .13, a - .02, a * .76], [q + .03, a - .02, a * .76]], C.direccional); }
    else if (T === 'alta') { roja([[q - .18, h(.24), .04], [q + .1, h(.2), .04]]); clara([[q - .15, h(.24) - .02, h(.24) - .07], [q, h(.24) - .02, h(.24) - .07]]); const f = (k, t, d) => { const p = med(k, t); return [p[0] + d, p[1], p[2] - d]; }, g = fino ? 1 : 0; for (let j = 0; j < 2; j++) { const [a, b] = [.02 + j * .3, .32 + j * .3]; if (fino) par(R, [f(2, a, .008), f(0, a, .008), f(0, b, .008), f(2, b, .008)].reverse(), C.calavera); } }
    else if (T === 'redonda' || T === 'redonda2') { const ojo = (qq, r) => { const l = [], n = fino ? 8 : 4; for (let k = 0; k <= n; k++) { const x = -1 + 2 * k / n, y = Math.sqrt(1 - x * x) * r; l.push([qq + x * r, .16 + y, .16 - y]); } return l; }; roja(ojo(q - .06, .095)); clara(ojo(q - .06, .034)); if (T === 'redonda2') { roja(ojo(q - .28, .08)); } }
    else if (T === 'delgada') { roja([[q - .42, .1, .07], [q, .15, .045], [q + .28, .11, .055]]); clara([[q - .24, .115, .095], [q - .08, .125, .1]]); }
    else if (T === 'barra') { roja([[0, .085, .055], [q - .22, .085, .055], [q - .2, .14, .04], [q + .2, .11, .045]]); clara([[q - .16, .125, .1], [q - .03, .125, .1]]); }
    else if (T === 'ele') { roja([[q - .4, .11, .045], [q - .13, .115, .045], [q - .12, h(.27), .045], [q + .12, h(.24), .05]]); clara([[q - .3, .1, .065], [q - .16, .1, .065]]); }
    else if (T === 'ce') { const a = h(.29); roja([[q - .24, a, a - .07], [q - .04, a, a - .06]]); roja([[q - .24, .11, .045], [q - .04, .105, .045]]); roja([[q - .04, a, .045], [q + .12, a - .03, .055]]); clara([[q - .2, a - .085, .125], [q - .06, a - .085, .125]]); }
    else { roja([[q - .34, .12, .07], [q - .16, .22, .045], [q + .04, .24, .04], [q + .28, .13, .05]]); clara([[q - .16, .16, .1], [q - .02, .16, .1]]); } }                 // gota
  // ── Detalles ── alerón, refacción, copete y rótulos del taxi.
  if (e.aleron) { if (tipo === 'sedan') { const y = arriba(-M + .2) + .01; for (const s of [1, -1]) P.caja(s * A * .55 - .025, s * A * .55 + .025, y, y + .12, -M + .12, -M + .2); P.caja(-A * .76, A * .76, y + .12, y + .145, -M + .05, -M + .25); } else P.caja(-A * .62, A * .62, e.alto - .075, e.alto - .04, ct - .2, ct + .03, tonoAlto); }
  if (e.refaccion) { const r = e.rueda * .84, n = fino ? 16 : 8, y = e.claro + .36 + r, z = -M - .07, f = (i, q, d) => { const a = i / n * 6.2832; return [Math.cos(a) * q, y + Math.sin(a) * q, z - d]; }; for (let k = 0; k < n; k++) { R.cuad(f(k, r, 0), f(k, r, .15), f(k + 1, r, .15), f(k + 1, r, 0), C.llanta); R.cuad(f(k, r, .15), f(k, r * .6, .16), f(k + 1, r * .6, .16), f(k + 1, r, .15), C.llanta); R.tri(f(k, r * .6, .16), [0, y, z - .13], f(k + 1, r * .6, .16), k % 3 ? C.rin : C.rinOscuro); } R.caja(-.12, .12, y - .1, y + .1, -M - .08, -M + .02, C.plastico); }
  if (taxi) { const y = e.alto, z = (cf + ct) / 2 + .15, a = .33, t = fino ? .02 : 0; R.caja(-a, a, y - .01, y + .025, z - .075, z + .075, C.plastico); const h = .15, q = (x, yy, zz) => [x, y + .025 + yy, z + zz]; for (const s of [1, -1]) { const w = [q(-a, 0, s * .07), q(a, 0, s * .07), q(a - .03, h, s * .03), q(-a + .03, h, s * .03)]; R.cuad(...(s > 0 ? w : w.reverse()), C.copete); } par(R, [q(a, 0, .07), q(a, 0, -.07), q(a - .03, h, -.03), q(a - .03, h, .03)], C.copete); R.cuad(q(-a + .03, h, .03), q(a - .03, h, .03), q(a - .03, h, -.03), q(-a + .03, h, -.03), C.copete);
    if (fino) { /** Letras de trazo: pos(u, v) lleva la cuadrícula del rótulo a la superficie. */
      const rotulo = (texto, alto, pos, color) => { const g = alto / 4, an = g * 2.1, paso = an + g * 1.25, total = texto.length * paso - g * 1.25, tr = g * .36; [...texto].forEach((l, i) => { for (const [x0, y0, x1, y1] of LETRAS[l]) { const a = [i * paso - total / 2 + x0 / 2 * an, y0 * g], b = [i * paso - total / 2 + x1 / 2 * an, y1 * g], n = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / n * tr, ny = (b[0] - a[0]) / n * tr, q = [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]].map(([u, v]) => pos(u, v)); R.cuad(...q, color); } }); };
      const [p0, p1, p2] = e.puertas, yl = arriba((p0 + p2) / 2) - .2 - .19; for (const s of [1, -1]) for (const [t, zc, h] of [['TAXI', (p1 + p2) / 2, .13], ['CDMX', (p0 + p1) / 2 + .06, .115]]) rotulo(t, h, (u, v) => { const [x, yy, zz] = costado(zc - s * u, yl + v, .006); return [s * x, yy, zz]; }, C.techo);
      for (const s of [1, -1]) rotulo('TAXI', .085, (u, v) => { const k = (.033 + v) / h; return [s * u, y + .025 + .033 + v, z + s * (.07 - .04 * k + .004)]; }, C.techo);
      const z0 = (cp + M) / 2 - .12, enTapa = (x, z) => arriba(z) + comba * (1 - (x / A) ** 2) + .006; rotulo('CDMX', .2, (u, v) => { const z = z0 - v; return [u, enTapa(u, z), z]; }, C.placa); if (tipo === 'sedan') rotulo('CDMX', .12, (u, v) => { const z = -M + .1 + v; return [-u, enTapa(u, z), z]; }, C.placa); } }

  // ── Bajos y ruedas ──
  R.caja(-A + .28, A - .28, e.claro - .04, e.claro + .46, -M + .22, M - .5, C.bajo); R.caja(-A + .07, A - .07, e.claro - .01, e.claro + .05, e.ejes[0] + arco, e.ejes[1] - arco, C.bajo);
  const seg = fino ? 18 : 8, an = tipo === 'pickup' ? .24 : .2;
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
  /** Junta autos quietos en una sola geometría: [{tipo, matriz, color}]. Así un estacionamiento entero cuesta una llamada de dibujo. */
  const unir = (autos, fino = false) => {
    const gs = autos.map(a => pedir(a.tipo, fino)), v = gs.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(v * 3), nor = new Float32Array(v * 3), col = new Float32Array(v * 3), aca = new Float32Array(v), idx = new Uint32Array(gs.reduce((s, g) => s + g.index.count, 0)); let a = 0, b = 0;
    autos.forEach(({matriz, color}, n) => { const g = gs[n], m = matriz.elements, P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color.array, A = g.attributes.acabado.array, e = 1 / Math.hypot(m[0], m[1], m[2]);
      for (let i = 0, k = a * 3; i < A.length; i++, k += 3) { const j = i * 3, [x, y, z, p, q, r] = [P[j], P[j + 1], P[j + 2], N[j], N[j + 1], N[j + 2]], t = A[i] === 1;
        pos[k] = m[0] * x + m[4] * y + m[8] * z + m[12]; pos[k + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; pos[k + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        nor[k] = (m[0] * p + m[4] * q + m[8] * r) * e; nor[k + 1] = (m[1] * p + m[5] * q + m[9] * r) * e; nor[k + 2] = (m[2] * p + m[6] * q + m[10] * r) * e;
        col[k] = K[j] * (t ? color.r : 1); col[k + 1] = K[j + 1] * (t ? color.g : 1); col[k + 2] = K[j + 2] * (t ? color.b : 1); aca[a + i] = A[i]; }
      const I = g.index.array; for (let i = 0; i < I.length; i++) idx[b + i] = I[i] + a; a += A.length; b += I.length; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('acabado', new THREE.BufferAttribute(aca, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
  };
  return guardado = {mat, geometria: pedir, unir};
}
