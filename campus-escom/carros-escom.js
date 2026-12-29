// carros-escom.js · Carrocerías propias para los autos estacionados y el tráfico.
// Proporciones de las clases más vistas en las calles de México (sedán y hatchback compactos, SUV compacta, pickup de doble cabina,
// camioneta de pasajeros y taxi de la CDMX). Son diseños genéricos: sin marca, emblema, nombre ni copia de un modelo concreto.
//
// Ejes locales: +z es el frente, x el ancho, y la altura desde el piso; medidas en metros. Cada tipo sale en tres geometrías:
//  · pintura: blanca; la instancia pone el color (en el taxi ya trae rosa y blanco por vértice).
//  · vidrio:  parabrisas, medallón y ventanillas.
//  · resto:   llantas, rines, luces, parrilla, placas y juntas, con color por vértice.
import * as THREE from 'three';

const C = {llanta: '#17181a', rin: '#b9bec3', rinOscuro: '#3a3e43', plastico: '#202326', junta: '#2a2d30', faro: '#eef3f6', faroAro: '#8d959b', calavera: '#a3141c', direccional: '#d9822b',
  placa: '#e9ebe8', placaBorde: '#6d7376', cromo: '#a9b0b5', caja: '#2a2c2f', copete: '#f4f1e6', bajo: '#121314'};

// perfil: contorno superior de la carrocería baja, de atrás hacia delante [z, y]. cabina: [base del medallón, inicio del techo, fin del techo, base del parabrisas].
export const CARROCERIAS = {
  sedan:     {largo: 4.45, ancho: 1.74, alto: 1.48, rueda: .31, ejes: [-1.29, 1.31], claro: .2, perfil: [[-2.225, .84], [-2.17, .97], [-1.62, 1.01], [-1, .98], [.72, .95], [1.02, .945], [1.6, .9], [1.98, .82], [2.15, .755], [2.225, .69]], cabina: [-1.72, -.78, .28, 1.08], postes: [-.3], puertas: [-1.02, -.26, .74]},
  hatchback: {largo: 3.86, ancho: 1.7, alto: 1.52, rueda: .3, ejes: [-1.18, 1.24], claro: .2, perfil: [[-1.93, .86], [-1.9, 1.0], [-1.2, 1.0], [.6, .96], [.95, .955], [1.42, .91], [1.74, .83], [1.88, .765], [1.93, .7]], cabina: [-1.86, -1.5, .22, 1.02], postes: [-.34], puertas: [-1.0, -.3, .68]},
  suv:       {largo: 4.35, ancho: 1.8, alto: 1.66, rueda: .345, ejes: [-1.29, 1.33], claro: .25, perfil: [[-2.175, .95], [-2.13, 1.1], [-1.2, 1.08], [.7, 1.05], [1.0, 1.05], [1.62, 1.02], [1.98, .95], [2.12, .88], [2.175, .8]], cabina: [-2.08, -1.66, .24, 1.08], postes: [-.32], puertas: [-1.08, -.26, .72], faldon: true, barras: true},
  pickup:    {largo: 5.25, ancho: 1.84, alto: 1.79, rueda: .37, ejes: [-1.52, 1.62], claro: .3, perfil: [[-2.625, 1.12], [-2.6, 1.14], [-.86, 1.14], [-.8, 1.12], [1.05, 1.09], [1.35, 1.12], [2.1, 1.1], [2.45, 1.04], [2.58, .97], [2.625, .88]], cabina: [-.82, -.62, .74, 1.42], postes: [.1], puertas: [-.74, .14, 1.06], caja: [-2.5, -.94], faldon: true},
  van:       {largo: 4.95, ancho: 1.72, alto: 2.02, rueda: .33, ejes: [-1.3, 1.4], claro: .21, perfil: [[-2.475, 1.02], [-2.46, 1.06], [1.3, 1.06], [1.9, 1.03], [2.25, .95], [2.42, .85], [2.475, .76]], cabina: [-2.44, -2.3, 1.3, 2.16], postes: [-1.32, .04, 1.12], puertas: [-1.32, .04, 1.16]},
};
CARROCERIAS.taxi = {...CARROCERIAS.sedan, tonos: ['#c9246b', '#efeee9'], copete: true};

/** Reparto aproximado del parque: [tipo, peso]. */
export const MEZCLA = [['sedan', .36], ['hatchback', .25], ['suv', .24], ['pickup', .08], ['van', .04], ['taxi', .03]];
export const MEZCLA_AVENIDA = [['sedan', .3], ['hatchback', .22], ['suv', .22], ['pickup', .08], ['van', .07], ['taxi', .11]];
/** Pinturas más comunes: blanco, plata, gris y negro; pocos rojos y azules. */
export const PINTURAS = ['#e9e9e5', '#e9e9e5', '#e4e5e3', '#e9e9e5', '#b4b9bd', '#b4b9bd', '#a5aaae', '#70767b', '#5c6166', '#44494e', '#1b1d20', '#1b1d20', '#24272b', '#8f1a1f', '#a3242a', '#243f6b', '#33557f', '#a99f8c', '#5b2127'];
/** Las camionetas de pasajeros casi siempre son claras. */
export const pinturaDe = (tipo, u) => tipo === 'taxi' ? '#ffffff' : (tipo === 'van' ? PINTURAS.slice(0, 7) : PINTURAS)[Math.floor(u * (tipo === 'van' ? 7 : PINTURAS.length)) % PINTURAS.length];
export function tipoAlAzar(u, mezcla = MEZCLA) { for (const [tipo, peso] of mezcla) if ((u -= peso) < 0) return tipo; return mezcla[0][0]; }

const interpolar = (l, z) => { if (z <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (z <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0] || 1); } return l.at(-1)[1]; };
const suave = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** Acumula triángulos y suaviza las normales salvo en las aristas marcadas (más de `arista` grados). */
class Tela {
  constructor(arista = 38) { this.p = []; this.c = []; this.limite = Math.cos(arista * Math.PI / 180); }
  tri(a, b, c, color) { this.p.push(a, b, c); const k = new THREE.Color(color ?? '#ffffff'); this.c.push(k, k, k); }
  cuad(a, b, c, d, color) { this.tri(a, b, c, color); this.tri(a, c, d, color); }
  caja(x0, x1, y0, y1, z0, z1, color) {
    const q = (...i) => i.map(k => [k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0]);
    for (const i of [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]]) this.cuad(...q(...i), color);
  }
  geometria(conColor) {
    const n = this.p.length, caras = [], vecinos = new Map(), llave = v => v.map(x => Math.round(x * 2000)).join();
    for (let i = 0; i < n; i += 3) { const [a, b, c] = this.p.slice(i, i + 3).map(v => new THREE.Vector3(...v)); const m = b.sub(a).cross(c.sub(a)); caras.push(m); }
    const llaves = this.p.map(llave); llaves.forEach((k, i) => { if (!vecinos.has(k)) vecinos.set(k, []); vecinos.get(k).push(Math.floor(i / 3)); });
    const unit = caras.map(m => m.clone().normalize()), pos = [], nor = [], col = [], idx = [], vistos = new Map(), s = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const f = Math.floor(i / 3); if (caras[f].lengthSq() < 1e-12) continue;
      s.set(0, 0, 0); for (const g of vecinos.get(llaves[i])) if (unit[g].dot(unit[f]) > this.limite) s.add(caras[g]); s.normalize();
      const k = llaves[i] + '|' + [s.x, s.y, s.z].map(x => Math.round(x * 50)).join() + (conColor ? this.c[i].getHexString() : '');
      let j = vistos.get(k); if (j === undefined) { j = pos.length / 3; vistos.set(k, j); pos.push(...this.p[i]); nor.push(s.x, s.y, s.z); col.push(this.c[i].r, this.c[i].g, this.c[i].b); }
      idx.push(j);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    if (conColor) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeBoundingSphere(); return g;
  }
}

/** Geometrías de un tipo. `fino` = vista web; sin él, la versión ligera que se hornea en el GLB. */
export function geometriasDeCarro(tipo, fino = true) {
  const e = CARROCERIAS[tipo], M = e.largo / 2, A = e.ancho / 2, P = new Tela(), V = new Tela(30), R = new Tela(30);
  const [cb, ct, cf, cp] = e.cabina, arriba = z => interpolar(e.perfil, z), arco = e.rueda * 1.17, [bajoTono, altoTono] = e.tonos ?? [];
  // Planta: los extremos se cierran con una curva suave. Sección: panza a media altura, estribo y hombro remetidos.
  const planta = z => 1 - .13 * suave((Math.abs(z) - M * .66) / (M * .34)) ** 1.5;
  const ancho = (z, y) => { const t = Math.max(0, Math.min(1, (y - e.claro) / (arriba(z) - e.claro || 1))); return A * planta(z) * (t < .45 ? .955 + .045 * suave(t / .45) : 1 - .055 * ((t - .45) / .55) ** 2); };
  const piso = z => { for (const q of e.ejes) { const d = Math.abs(z - q); if (d < arco) return Math.max(e.claro, e.rueda + Math.sqrt(arco * arco - d * d) * .98); } return e.claro + .05 * suave((Math.abs(z) - M * .86) / (M * .14)); };
  const cortes = new Set(e.perfil.map(p => p[0])), paso = fino ? .3 : .62, gajos = fino ? 10 : 6;
  for (const q of e.ejes) for (let k = 0; k <= gajos; k++) cortes.add(q - arco * Math.cos(k / gajos * Math.PI));
  for (let z = -M; z < M; z += paso) if (![...cortes].some(c => Math.abs(c - z) < paso * .45)) cortes.add(z);
  const zs = [...cortes].map(z => +z.toFixed(4)).sort((a, b) => a - b).filter((z, i, l) => !i || z - l[i - 1] > .004), filas = fino ? [0, .22, .45, .7, .9, 1] : [0, .45, .88, 1];
  const nariz = (x, w) => .085 * (1 - (x / w) ** 2);                                   // frente y cola abombados
  const lado = (z, t, s) => { const y0 = piso(z), y = y0 + (arriba(z) - y0) * t; return [s * ancho(z, y), y, z]; };
  for (let i = 1; i < zs.length; i++) for (let k = 1; k < filas.length; k++) for (const s of [1, -1]) {
    const q = [lado(zs[i], filas[k - 1], s), lado(zs[i - 1], filas[k - 1], s), lado(zs[i - 1], filas[k], s), lado(zs[i], filas[k], s)]; P.cuad(...(s > 0 ? q : q.reverse()), bajoTono);
  }
  // Cofre, cajuela y cofia: tira transversal con algo de comba. Se omite bajo la cabina y en la batea.
  const tiras = fino ? [-1, -.6, 0, .6, 1] : [-1, 0, 1], tapa = (z, u) => { const w = ancho(z, arriba(z)); return [u * w, arriba(z) + .028 * (1 - u * u), z]; };
  for (let i = 1; i < zs.length; i++) { const zm = (zs[i] + zs[i - 1]) / 2; if ((zm > cb + .12 && zm < cp - .12) || (e.caja && zm > e.caja[0] && zm < e.caja[1])) continue;
    for (let k = 1; k < tiras.length; k++) P.cuad(tapa(zs[i], tiras[k - 1]), tapa(zs[i], tiras[k]), tapa(zs[i - 1], tiras[k]), tapa(zs[i - 1], tiras[k - 1]), bajoTono); }
  // Frente y cola.
  const punta = (s, u, t) => { const [w, y] = lado(s * M, t, 1); return [u * w, y + (t === 1 ? .028 * (1 - u * u) : 0), s * (M + nariz(u, 1) * (t === 1 ? 0 : t === 0 ? .55 : 1))]; };
  for (const s of [1, -1]) for (let k = 1; k < tiras.length; k++) for (let j = 1; j < filas.length; j++) { const q = [punta(s, tiras[k - 1], filas[j - 1]), punta(s, tiras[k], filas[j - 1]), punta(s, tiras[k], filas[j]), punta(s, tiras[k - 1], filas[j])]; P.cuad(...(s > 0 ? q : q.reverse()), bajoTono); }
  // Batea de la pickup.
  if (e.caja) { const [a, b] = e.caja, w = A * .84, y = e.claro + .42, h = 1.12; for (const s of [1, -1]) { R.cuad([s * w, y, s > 0 ? a : b], [s * w, y, s > 0 ? b : a], [s * w, h, s > 0 ? b : a], [s * w, h, s > 0 ? a : b], C.caja); const q = [[s * w, h, a], [s * w, h, b], [s * ancho(b, h), h + .02, b], [s * ancho(a, h), h + .02, a]]; P.cuad(...(s > 0 ? q : q.reverse())); }
    R.cuad([-w, y, b], [w, y, b], [w, y, a], [-w, y, a], C.caja); R.cuad([-w, y, a], [w, y, a], [w, h, a], [-w, h, a], C.caja); R.cuad([w, y, b], [-w, y, b], [-w, h, b], [w, h, b], C.caja); }

  // ── Cabina ──
  const techo = [[cb, arriba(cb) - .02], [ct, e.alto - .035], [ct + (cf - ct) * .22, e.alto - .004], [ct + (cf - ct) * .6, e.alto], [cf, e.alto - .05], [cp, arriba(cp) - .02]], yt = z => interpolar(techo, z), caida = tipo === 'van' ? .1 : .2;
  const vx = (z, y) => { const yb = arriba(z), w = ancho(z, yb) - .012; return w - caida * Math.max(0, y - yb) / (e.alto - yb || 1) * (1 + .35 * Math.max(0, (y - yb) / (e.alto - yb) - .6)); };
  const zc = [...new Set([cb, ...techo.map(t => t[0]), ...e.postes, ...(fino ? [(cb + ct) / 2, (cf + cp) / 2, (ct + cf) / 2] : [])])].sort((a, b) => a - b), us = fino ? [-1, -.72, 0, .72, 1] : [-1, 0, 1];
  const domo = (z, u) => { const y = yt(z); return [u * vx(z, y), y + .035 * (1 - u * u) * (z > cb && z < cp ? 1 : 0), z]; };
  for (let i = 1; i < zc.length; i++) { const [a, b] = [zc[i - 1], zc[i]], m = (a + b) / 2;
    for (const s of [1, -1]) { const base = z => [s * vx(z, arriba(z) - .02), arriba(z) - .02, z], alto = z => [s * vx(z, yt(z)), yt(z), z], q = [base(b), base(a), alto(a), alto(b)]; V.cuad(...(s > 0 ? q : q.reverse())); }
    const esTecho = m > ct && m < cf, tela = esTecho ? P : V;
    for (let k = 1; k < us.length; k++) tela.cuad(domo(b, us[k - 1]), domo(b, us[k]), domo(a, us[k]), domo(a, us[k - 1]), esTecho ? altoTono : undefined); }
  // Postes, marco de las ventanillas y larguero del techo: láminas de pintura apoyadas en el costado de la cabina.
  const lamina = (tela, puntos, color, d = .008) => { for (const s of [1, -1]) { const q = puntos.map(([z, y]) => [s * (vx(z, y) + d), y, z]); if (s > 0) q.reverse(); for (let k = 2; k < q.length; k++) tela.tri(q[0], q[k - 1], q[k], color); } };
  const y0 = z => arriba(z) - .02, tono = altoTono, g = .075;
  lamina(P, [[cp + .02, y0(cp)], [cf + .02, yt(cf) + .004], [cf - g * .8, yt(cf - g * .8) + .004], [cp - g * 2.1, y0(cp - g * 2.1)]], tono);
  const atras = {sedan: .34, taxi: .34, hatchback: .4, suv: .3, pickup: .16, van: .12}[tipo];
  lamina(P, [[cb - .02, y0(cb)], [cb + atras + (ct - cb) * .55, y0(cb + atras)], [ct + atras * .6, yt(ct + atras * .6) + .004], [ct - .01, yt(ct) + .004]], tono);
  for (const p of e.postes) lamina(P, [[p - .045, y0(p)], [p + .045, y0(p)], [p + .03, yt(p) + .002], [p - .06, yt(p) + .002]], tipo === 'van' ? tono : undefined === tono ? '#ffffff' : tono);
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
  const ceja = e.faldon ? .06 : .018; for (const q of e.ejes) for (let k = 0; k < gajos; k++) { const p = (i, r) => { const a = i / gajos * Math.PI; return [q - Math.cos(a) * r, Math.max(e.claro, e.rueda + Math.sin(a) * r * .98)]; }; placaLateral([p(k, arco), p(k, arco + ceja), p(k + 1, arco + ceja), p(k + 1, arco)].reverse(), C.plastico, .007); }

  // ── Frente y cola: láminas en coordenadas (x, y) apoyadas en la punta ──
  const [yn, yc] = [arriba(M), arriba(-M)], profundidad = (s, x, y) => { const w = ancho(s * M, y), u = Math.min(1, Math.abs(x) / w), t = (y - piso(M)) / (arriba(s * M) - piso(M)); return s * (M + nariz(u, 1) * Math.min(1, .55 + Math.max(0, t) * 2) * (t > .9 ? Math.max(0, (1 - t) * 10) : 1)); };
  const cara = (s, puntos, color, d = .012) => { const q = puntos.map(([x, y]) => [x, y, profundidad(s, x, y) + s * d]); if (s < 0) q.reverse(); for (let k = 2; k < q.length; k++) R.tri(q[0], q[k - 1], q[k], color); };
  const panel = (s, x0, x1, ya, yb, color, d) => { const n = Math.max(1, Math.round((x1 - x0) / .3)); for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n; cara(s, [[a, ya], [b, ya], [b, yb], [a, yb]], color, d); } };
  /** Trapecio centrado, partido en tramos para que siga la curva de la punta: semiancho abajo y arriba. */
  const trapecio = (s, x0, x1, ya, yb, color, d) => { const n = fino ? 6 : 4, X = (i, j) => (x0 + (x1 - x0) * j / 2) * (2 * i / n - 1), Y = j => ya + (yb - ya) * j / 2; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) cara(s, [[X(i, j), Y(j)], [X(i + 1, j), Y(j)], [X(i + 1, j + 1), Y(j + 1)], [X(i, j + 1), Y(j + 1)]], color, d); };
  const wf = ancho(M, yn - .1), wt = ancho(-M, yc - .12), alta = tipo === 'pickup' || tipo === 'suv' || tipo === 'van';
  // Parrilla en trapecio bajo la línea del cofre, toma de aire inferior y fascia.
  const gy = yn - (alta ? .31 : .2), gw = alta ? .58 : .5;
  trapecio(1, wf * gw * .84, wf * gw, gy, yn - .06, C.plastico, .01);
  for (let k = 1; k < (alta ? 5 : 3); k++) { const y = yn - .07 - k * (alta ? .05 : .042); panel(1, -wf * gw * (1 - k * .03), wf * gw * (1 - k * .03), y - .008, y, C.faroAro, .015); }
  trapecio(1, wf * .5, wf * .62, e.claro + .06, e.claro + (alta ? .2 : .155), C.plastico, .012); panel(-1, -wt * .78, wt * .78, e.claro + .05, e.claro + .17, C.plastico, .01);
  { const y = (gy + e.claro + (alta ? .2 : .155)) / 2 - .05; panel(1, -.17, .17, y, y + .1, C.placaBorde, .018); panel(1, -.16, .16, y + .008, y + .092, C.placa, .024); }
  const pl = tipo === 'pickup' ? e.claro + .22 : (e.claro + yc) / 2 - .02; panel(-1, -.18, .18, pl, pl + .12, C.placaBorde, .014); panel(-1, -.168, .168, pl + .008, pl + .112, C.placa, .018);
  // Faros y calaveras: una parte de frente y otra que dobla por el costado.
  for (const s of [1, -1]) {
    const f = (x0, x1, ya, yb, color, d, v = 1) => { const [a, b] = s > 0 ? [x0, x1] : [-x1, -x0]; cara(v, [[a, ya], [b, ya], [b, yb], [a, yb]], color, d); };
    // Faro rasgado: angosto junto a la parrilla y alto hacia la salpicadera.
    const faro = (k, color, d) => { const q = [[wf * (gw + .06 + k), yn - .125 + k * .3], [wf * (.99 - k * .5), yn - (alta ? .185 : .16) + k * .5], [wf * (.99 - k * .5), yn - .035 - k * .5], [wf * (gw + .1 + k), yn - .075 - k * .2]].map(([x, y]) => [s * x, y]); cara(1, s > 0 ? q : q.reverse(), color, d); };
    faro(0, C.rinOscuro, .012); faro(.035, C.faro, .018);
    f(wf * .74, wf * .87, e.claro + .1, e.claro + .145, C.faroAro, .016);
    const h = tipo === 'pickup' || tipo === 'van' ? .36 : tipo === 'sedan' || tipo === 'taxi' ? .17 : .26, y1 = yc - .03, x0 = tipo === 'pickup' || tipo === 'van' ? .84 : .62;
    f(wt * x0, wt * .985, y1 - h, y1, C.calavera, .012, -1); f(wt * (x0 + .05), wt * .93, y1 - h * .62, y1 - h * .38, C.faro, .016, -1);
  }
  // Vuelta del faro y de la calavera por el costado, en tramos cortos.
  const vuelta = (z0, z1, [a0, b0], [a1, b1], color, d) => { const n = 4, y = (p, q, t) => p + (q - p) * t; for (let k = 0; k < n; k++) { const [t, u] = [k / n, (k + 1) / n], q = [[y(z0, z1, t), y(a0, a1, t)], [y(z0, z1, u), y(a0, a1, u)], [y(z0, z1, u), y(b0, b1, u)], [y(z0, z1, t), y(b0, b1, t)]]; placaLateral(z1 < z0 ? q.reverse() : q, color, d); } };
  { const z1 = M - .34, h = arriba(z1); vuelta(M - .005, z1, [yn - (alta ? .185 : .16), yn - .035], [h - .15, h - .11], C.rinOscuro, .008); vuelta(M - .005, z1 + .06, [yn - (alta ? .16 : .138), yn - .055], [h - .15, h - .12], C.faro, .013); }
  { const h = tipo === 'pickup' || tipo === 'van' ? .36 : tipo === 'sedan' || tipo === 'taxi' ? .17 : .26, z1 = -M + (tipo === 'pickup' ? .05 : .24); vuelta(-M + .005, z1, [yc - .03 - h, yc - .035], [arriba(z1) - h * .8, arriba(z1) - .05], C.calavera, .009); }

  // ── Bajos y ruedas ──
  R.caja(-A * .74, A * .74, e.claro - .06, e.claro + .3, -M * .93, M * .93, C.bajo);
  const seg = fino ? 16 : 9, an = tipo === 'pickup' ? .24 : .2;
  for (const q of e.ejes) for (const s of [1, -1]) { const xo = s * (A * .985), xi = xo - s * an, r = e.rueda, p = (k, rr, x) => { const a = k / seg * 2 * Math.PI; return [x, r + Math.sin(a) * rr, q + Math.cos(a) * rr]; };
    for (let k = 0; k < seg; k++) { const tri = (a, b, c, d, color) => R.cuad(...(s > 0 ? [a, b, c, d] : [d, c, b, a]), color);
      tri(p(k + 1, r, xi), p(k, r, xi), p(k, r, xo), p(k + 1, r, xo), C.llanta); tri(p(k + 1, r, xo), p(k, r, xo), p(k, r * .66, xo + s * .006), p(k + 1, r * .66, xo + s * .006), C.llanta);
      const centro = [xo - s * .03, r, q], rin = k % 3 === 2 || !fino && k % 2 ? C.rinOscuro : C.rin; const t = [p(k + 1, r * .66, xo + s * .006), p(k, r * .66, xo + s * .006), centro]; R.tri(...(s > 0 ? t : t.reverse()), rin); }
    if (fino) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832, b = (k + 1) / 6 * 6.2832, t = [[xo, r + Math.sin(b) * .05, q + Math.cos(b) * .05], [xo, r + Math.sin(a) * .05, q + Math.cos(a) * .05], [xo + s * .008, r, q]]; R.tri(...(s > 0 ? t : t.reverse()), C.cromo); } }
  return {pintura: P.geometria(!!e.tonos), vidrio: V.geometria(false), resto: R.geometria(true)};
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
  return {pintura: P.geometria(false), vidrio: null, resto: R.geometria(true)};
}

let guardado = null;
/** Geometrías y materiales compartidos por los autos estacionados y el tráfico. */
export function tallerDeCarros() {
  if (guardado) return guardado;
  const geos = new Map(), pedir = (tipo, fino) => { const k = tipo + fino; if (!geos.has(k)) geos.set(k, tipo === 'moto' ? geometriasDeMoto() : geometriasDeCarro(tipo, fino)); return geos.get(k); };
  const mat = {
    pintura: new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .32, metalness: .22}), pinturaTono: new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .34, metalness: .12, vertexColors: true}),
    vidrio: new THREE.MeshStandardMaterial({color: '#33424a', roughness: .14, metalness: .25}), resto: new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .6, metalness: .05, vertexColors: true}),
  };
  for (const m of Object.values(mat)) m.userData.sinAcabado = true;
  /** Tres mallas instanciadas por tipo. nombre: prefijo de las mallas. */
  const mallas = (tipo, cupo, nombre) => { const g = pedir(tipo, true), ligera = tipo === 'moto' ? g : pedir(tipo, false), lista = [];
    for (const parte of ['pintura', 'vidrio', 'resto']) { if (!g[parte]) continue; const m = new THREE.InstancedMesh(g[parte], parte === 'pintura' && g.pintura.attributes.color ? mat.pinturaTono : mat[parte], cupo); m.name = `${nombre}_${tipo}_${parte}`; m.userData.ligera = ligera[parte]; m.userData.parte = parte; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; lista.push(m); }
    return lista; };
  return guardado = {mallas, mat, geometrias: pedir};
}
