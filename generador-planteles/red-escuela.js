// red-escuela.js · Tráfico de las escuelas del IPN. Sin three: trafico-escuela.js lo dibuja y verificar-trafico-escuelas.mjs lo prueba.
// Es ilustrativo: no reproduce aforos ni horarios. Los autos circulan por los caminos de servicio y las avenidas que ya tiene cada maqueta,
// entran y salen por donde esos caminos llegan al límite del predio y se estacionan en los cajones que la maqueta deja libres.
// Los sentidos son supuestos: todo camino se recorre en los dos, por la derecha.

export function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Polilínea con avance acumulado. en(s): [x, z, ux, uz]. */
export function curva(puntos) {
  const p = puntos.filter((q, i) => !i || dist(q, puntos[i - 1]) > 1e-3), s = [0];
  for (let i = 1; i < p.length; i++) s.push(s[i - 1] + dist(p[i], p[i - 1]));
  return {p, s, largo: s.at(-1), en(x, q = [0, 0, 0, 0]) {
    let a = 1, b = p.length - 1; while (a < b) { const m = (a + b) >> 1; if (s[m] < x) a = m + 1; else b = m; }
    const l = s[a] - s[a - 1], ux = (p[a][0] - p[a - 1][0]) / l, uz = (p[a][1] - p[a - 1][1]) / l, t = x - s[a - 1];
    q[0] = p[a - 1][0] + ux * t; q[1] = p[a - 1][1] + uz * t; q[2] = ux; q[3] = uz; return q;
  }};
}
/** Curva suave entre dos posiciones con rumbo [x, z, ux, uz]. */
function vuelta(a, b, n = 10) {
  const l = dist(a, b) * .42, p1 = [a[0] + a[2] * l, a[1] + a[3] * l], p2 = [b[0] - b[2] * l, b[1] - b[3] * l];
  return Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * b[k]); });
}
/** Polilínea a `d` metros a la derecha, con las esquinas acotadas. */
function paralela(p, d) {
  return p.map((q, i) => {
    const u = (a, b) => { const l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, a = i ? u(p[i - 1], q) : u(q, p[1]), b = i < p.length - 1 ? u(q, p[i + 1]) : a;
    let nx = -(a[1] + b[1]), nz = a[0] + b[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const k = Math.min(1.5, 1 / Math.max(.4, -a[1] * nx + a[0] * nz)); return [q[0] + nx * d * k, q[1] + nz * d * k];
  });
}
/** Recorta las esquinas para que un auto las pueda dar. */
function redondear(p, radio = 3) {
  if (p.length < 3) return p; const q = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = dist(a, b), lc = dist(b, c), ra = Math.min(radio, la * .45), rc = Math.min(radio, lc * .45), A = [b[0] + (a[0] - b[0]) * ra / la, b[1] + (a[1] - b[1]) * ra / la], C = [b[0] + (c[0] - b[0]) * rc / lc, b[1] + (c[1] - b[1]) * rc / lc];
    for (let t = 0; t <= 1.001; t += .25) q.push([0, 1].map(k => (1 - t) ** 2 * A[k] + 2 * t * (1 - t) * b[k] + t * t * C[k]));
  }
  q.push(p.at(-1)); return q;
}
export function dentro([x, z], r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }
function alSegmento(p, a, b) { const l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l)) : 0, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [dist(p, q), t, q]; }
const alAnillo = (p, r) => r.reduce((m, a, i) => Math.min(m, alSegmento(p, a, r[(i + 1) % r.length])[0]), Infinity);
/** Esquinas y costados de un auto de 4.4 × 1.8 m centrado en p con rumbo u. */
const huella = (x, z, ux, uz, L = 2.2, A = .9) => [[L, A], [L, -A], [0, A], [0, -A], [-L, A], [-L, -A]].map(([u, v]) => [x + ux * u - uz * v, z + uz * u + ux * v]);

/**
 * vias: [{puntos, tipo: 'servicio' | 'avenida', y, carril}]. muros: anillos que un auto no puede pisar. fijos: autos quietos [x, z, giro, color, altura].
 * plazas: [[x, z, giro]…]. predio: anillos del límite; sin él, toda punta de la red es entrada y salida (o sólo las de `puertas`, con soloPuertas). giro como en las maquetas: rumbo (cos, sen).
 */
export function construirRed({vias, muros = [], fijos = [], plazas = [], predio = [], puertas = [], union = 2.6, soloPuertas = false}) {
  // ── Nudos: puntas, vértices compartidos y puntas que mueren a media vía de otra ──
  const lineas = vias.filter(v => v.puntos.length > 1).map(v => ({...v, puntos: v.puntos.map(q => [q[0], q[1]])}));
  for (const v of lineas) for (const e of [0, v.puntos.length - 1]) for (const w of lineas) if (w !== v) {
    const p = v.puntos[e]; let m = [union]; if (w.puntos.some(q => dist(q, p) < .05)) continue;
    for (let i = 1; i < w.puntos.length; i++) { const [d, t, q] = alSegmento(p, w.puntos[i - 1], w.puntos[i]); if (d < m[0]) m = [d, i, q, t]; }
    if (m.length > 1) { const [, i, q] = m, cerca = [w.puntos[i - 1], w.puntos[i]].find(o => dist(o, q) < .5); if (cerca) v.puntos[e] = [...cerca]; else { w.puntos.splice(i, 0, q); v.puntos[e] = [...q]; } }
  }
  const clave = p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10), veces = new Map(); for (const v of lineas) v.puntos.forEach((p, i) => veces.set(clave(p), (veces.get(clave(p)) ?? 0) + (i && i < v.puntos.length - 1 ? 2 : 1)));
  // Un vértice de paso vale 2; una punta que continúa en otra, también. Es nudo lo que no vale 2 o une vías de distinto tipo.
  const tramos = []; for (const v of lineas) { let ini = 0; for (let i = 1; i < v.puntos.length; i++) if (i === v.puntos.length - 1 || veces.get(clave(v.puntos[i])) > 2) { const p = v.puntos.slice(ini, i + 1), l = p.slice(1).reduce((s, q, k) => s + dist(q, p[k]), 0); if (l > .6) tramos.push({p, tipo: v.tipo, y: v.y, v: v.v, d: v.carril ?? (v.tipo === 'avenida' ? 2.1 : 1.2)}); ini = i; } }
  const cajaDe = r => [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))];
  const anillos = muros.map(r => [r, cajaDe(r)]), enMuro = (x, z, ux, uz, L = 2.2, A = .9) => { const h = huella(x, z, ux, uz, L, A); return anillos.some(([r, c]) => h.some(p => p[0] > c[0] && p[0] < c[2] && p[1] > c[1] && p[1] < c[3] && dentro(p, r))); };
  const tapan = (x, z, ux, uz, L = 2.2, A = .9) => { let h = null; return quietos.filter(f => { if (Math.abs(f[0] - x) > 5 || Math.abs(f[1] - z) > 5) return false; h ??= huella(x, z, ux, uz, L, A); const c = Math.cos(f[2]), s = Math.sin(f[2]); return h.some(p => { const dx = p[0] - f[0], dz = p[1] - f[1]; return Math.abs(dx * c + dz * s) < 2.15 && Math.abs(-dx * s + dz * c) < .88; }); }); };
  let quietos = [...fijos]; const estorba = (...a) => enMuro(...a) || tapan(...a).length > 0;
  // ── Carriles: un sentido por lado; se arrima al eje si roza algo y se descarta si aun así no cabe ──
  const carriles = [], nudos = new Map(), nudo = p => { const k = clave(p); if (!nudos.has(k)) nudos.set(k, {id: k, p, salen: [], entran: []}); return nudos.get(k); }; let descartados = 0;
  for (const t of tramos) for (const p of [t.p, [...t.p].reverse()]) {
    let c = null, menos = Infinity, quitar = null; for (const d of [t.d, t.d * .75, t.d * .5]) { const k = curva(redondear(paralela(p, d))), sobran = new Set(); let bien = true; for (let s = 0; s <= k.largo && bien; s += 1.5) { const e = k.en(s); if (enMuro(...e, 1.9, .85)) bien = false; else for (const f of tapan(...e, 1.9, .85)) sobran.add(f); } if (bien && sobran.size < menos) { c = k; menos = sobran.size; quitar = sobran; } if (bien && !sobran.size) break; }
    if (!c) { descartados++; continue; } if (menos) quietos = quietos.filter(f => !quitar.has(f)); /* un auto dibujado a media vía se quita: su lugar es ilustrativo */ const a = nudo(p[0]), b = nudo(p.at(-1)), k = {id: carriles.length, c, de: a, a: b, tipo: t.tipo, y: t.y ?? .11, v: t.v ?? (t.tipo === 'avenida' ? 10 : 4.6), gemelo: null}; carriles.push(k); a.salen.push(k); b.entran.push(k);
    const g = carriles.find(o => o !== k && o.de === b && o.a === a && Math.abs(o.c.largo - c.largo) < 8); if (g) { k.gemelo = g; g.gemelo = k; }
  }
  // ── Accesos: puntas de la red en el límite del predio o junto a una puerta de vehículos ──
  for (const n of nudos.values()) {
    const vecinos = new Set([...n.salen.map(k => k.a.id), ...n.entran.map(k => k.de.id)]), punta = vecinos.size <= 1;
    n.punta = punta; n.acceso = punta && (soloPuertas ? puertas.some(q => dist(q, n.p) < 12) : !predio.length || predio.some(r => alAnillo(n.p, r) < 9) || !predio.some(r => dentro(n.p, r)) || puertas.some(q => dist(q, n.p) < 12));
  }
  // ── Cajones libres junto a un carril ──
  const lugares = [], candidatos = plazas.filter(q => !quietos.some(f => dist(f, q) < 1.6));
  const unir = q => { let m = null; for (const k of carriles) if (k.tipo !== 'avenida' && q[0] > (k.caja ??= cajaDe(k.c.p))[0] - 10 && q[0] < k.caja[2] + 10 && q[1] > k.caja[1] - 10 && q[1] < k.caja[3] + 10) { for (let i = 1; i < k.c.p.length; i++) { const [d, t] = alSegmento(q, k.c.p[i - 1], k.c.p[i]); if (d < 9.5 && (!m || d < m.d - .05)) m = {k, d, s: k.c.s[i - 1] + t * (k.c.s[i] - k.c.s[i - 1])}; } } return m; };
  for (const q of candidatos) {
    const m = unir(q); if (!m) continue;
    for (const k of [m.k, m.k.gemelo]) if (k) {
      let s = 0, e = Infinity; for (let i = 1; i < k.c.p.length; i++) { const [d, t] = alSegmento(q, k.c.p[i - 1], k.c.p[i]); if (d < e) { e = d; s = k.c.s[i - 1] + t * (k.c.s[i] - k.c.s[i - 1]); } }
      const s0 = s - Math.max(4.5, Math.min(6.5, e)); if (s0 < .5) continue; const a = k.c.en(s0), lado = [q[0] - a[0], q[1] - a[1]], w = [[Math.cos(q[2]), Math.sin(q[2])], [-Math.cos(q[2]), -Math.sin(q[2])]].sort((A, B) => (B[0] * lado[0] + B[1] * lado[1]) - (A[0] * lado[0] + A[1] * lado[1]))[0], c = curva(vuelta(a, [q[0], q[1], ...w], 12));
      let bien = true; for (let u = 1; u < c.largo && bien; u += .8) if (estorba(...c.en(u), 1.9, .75)) bien = false; if (!bien) continue;
      lugares.push({x: q[0], z: q[1], w, k, s0, c, ocupado: null}); break;
    }
  }
  const accesos = [...nudos.values()].filter(n => n.acceso), largo = carriles.reduce((s, k) => s + k.c.largo, 0);
  return {carriles, nudos: [...nudos.values()], accesos, lugares, largo, descartados, estorba, enMuro, fijos: quietos};
}

/** Carriles que siguen a uno. Sólo se da la vuelta donde el camino termina. */
const siguen = k => k.a.punta && !k.a.acceso && k.gemelo ? [k.gemelo] : k.a.salen.filter(j => j !== k.gemelo);
/** Ruta más corta: [carril…] desde un carril hasta otro o hasta un acceso. */
function ruta(red, inicio, meta) {
  const costo = new Map([[inicio, 0]]), previo = new Map(), hecho = new Set(); let pend = [inicio];
  while (pend.length) {
    let m = 0; for (let i = 1; i < pend.length; i++) if (costo.get(pend[i]) < costo.get(pend[m])) m = i; const k = pend.splice(m, 1)[0]; if (hecho.has(k)) continue; hecho.add(k);
    if (meta(k)) { const l = [k]; while (previo.has(l[0])) l.unshift(previo.get(l[0])); return l; }
    for (const j of siguen(k)) { const c = costo.get(k) + j.c.largo / j.v * 4.6 + 2; if (c < (costo.get(j) ?? Infinity)) { costo.set(j, c); previo.set(j, k); pend.push(j); } }
  }
  return null;
}
/** Trayectoria continua sobre una lista de carriles, de s0 en el primero a s1 en el último. */
function trazar(lista, s0, s1) {
  const p = [], y = []; let desde = s0;
  lista.forEach((k, i) => {
    const ult = i === lista.length - 1, corte = ult ? s1 : Math.max(desde + .1, k.c.largo - Math.min(4, k.c.largo * .4)), ini = p.length;
    if (i) { const a = lista[i - 1], sa = Math.max(0, a.c.largo - Math.min(4, a.c.largo * .4)); desde = Math.min(4, k.c.largo * .4); if (ult) desde = Math.min(desde, Math.max(0, s1 - .2)); p.push(...vuelta(a.c.en(Math.max(sa, i === 1 ? s0 + .1 : sa)), k.c.en(desde), 8).slice(1)); }
    const fin = ult ? s1 : Math.max(desde + .1, k.c.largo - Math.min(4, k.c.largo * .4)); p.push(k.c.en(desde).slice(0, 2)); k.c.s.forEach((s, j) => { if (s > desde + .05 && s < fin - .05) p.push(k.c.p[j]); }); p.push(k.c.en(fin).slice(0, 2)); while (y.length < p.length) y.push(k.y); void corte; void ini;
  });
  return curva(p);
}

export const NIVELES = {apagado: 0, bajo: .5, medio: 1, alto: 1.8};
/** tipoDe(u, via), largoDe(tipo). Devuelve {vehiculos, avanzar(dt), ajustar(nivel)}. */
export function crearSimulacion(red, {tipoDe, largoDe, semilla = 7, tope = 46}) {
  const azar = azarDe(semilla), vehiculos = [], de = l => l[Math.floor(azar() * l.length)]; let nivel = 'medio', tiempo = 0, espera = 0, sig = 1;
  const cupo = () => Math.min(tope, Math.round(Math.max(red.accesos.length || red.lugares.length > 1 ? 3 : 0, red.largo / 150) * NIVELES[nivel]));
  const rutasPara = new Map(), buscar = (a, id, meta) => { const k = a.id + '>' + id; if (!rutasPara.has(k)) rutasPara.set(k, ruta(red, a, meta)); return rutasPara.get(k); };
  const viaDe = l => l.every(k => k.tipo === 'avenida') ? 'avenida' : 'calle';
  function viaje(desde) { // desde: {k, s0} o {lugar}
    const k0 = desde.k; for (let n = 0; n < 6; n++) {
      const aLugar = red.lugares.length && !desde.lugar && azar() < .62;
      if (aLugar) { const l = de(red.lugares); if (l.ocupado || (l.k === k0 && l.s0 < desde.s0 + 1)) continue; const r = buscar(k0, l.k.id, k => k === l.k); if (r && (r.length > 1 || l.s0 > desde.s0 + 1)) return {r, s1: l.s0, lugar: l}; }
      else { const salidas = red.accesos.filter(a => a !== k0.de && a.entran.length); if (!salidas.length) { if (desde.lugar && red.lugares.length > 1) { const l = de(red.lugares); if (l.ocupado || l === desde.lugar) continue; const r = buscar(k0, l.k.id, k => k === l.k); if (r && (r.length > 1 || l.s0 > desde.s0 + 1)) return {r, s1: l.s0, lugar: l}; } continue; } const a = de(salidas), r = buscar(k0, a.id, k => k.a === a); if (r) return {r, s1: r.at(-1).c.largo, lugar: null}; }
    }
    if (desde.lugar) { const r = ruta(red, k0, k => k.a.acceso); if (r) return {r, s1: r.at(-1).c.largo, lugar: null}; }
    // Sin otro destino: entra, recorre un camino interior y vuelve a salir.
    for (let n = 0; n < 8; n++) { const j = de(red.carriles), a = buscar(k0, j.id, k => k === j), b = a && buscar(j, 'fuera', k => k !== j && k.a.acceso); if (b) return {r: [...a, ...b.slice(1)], s1: b.at(-1).c.largo, lugar: null}; }
    return null;
  }
  const libreEn = (x, z, r) => !vehiculos.some(o => o.fase !== 'quieto' && (o.x - x) ** 2 + (o.z - z) ** 2 < r * r);
  function partir(v, desde, j) {
    v.k = null; v.meta = j.lugar; if (j.lugar) j.lugar.ocupado = v; let c = trazar(j.r, desde.s0, j.s1); v.finCamino = c.largo;
    if (j.lugar) c = curva([...c.p, ...j.lugar.c.p.slice(1)]); v.c = c; v.s = 0; v.vmax = viaDe(j.r) === 'avenida' ? 10 : 4.6; v.yde = desde.k.y; v.ya = j.lugar ? .095 : j.r.at(-1).y; v.fase = 'anda'; v.sale = !j.lugar;
  }
  function nuevo(repartir) {
    const ac = red.accesos.filter(a => a.salen.length), conLugar = repartir && red.lugares.length && azar() < .35;
    if (conLugar || !ac.length) { const l = red.lugares.length ? de(red.lugares) : null; if (!l || l.ocupado) return; const tipo = tipoDe(azar(), 'lugar'), v = {id: sig++, tipo, tono: azar(), L: largoDe(tipo) ?? 4.4, v: 0, escala: 1, fase: 'quieto', hasta: tiempo + 3 + azar() * 40, lugar: l, x: l.x, z: l.z, y: .095, ux: l.w[0], uz: l.w[1], c: null, s: 0, alto: 0}; l.ocupado = v; vehiculos.push(v); return; }
    const a = de(ac), k = de(a.salen), en = k.c.en(.01); if (!libreEn(en[0], en[1], 10)) return; const j = viaje({k, s0: .01}); if (!j) return;
    const tipo = tipoDe(azar(), j.lugar ? 'lugar' : viaDe(j.r)), v = {id: sig++, tipo, tono: azar(), L: largoDe(tipo) ?? 4.4, v: 3, escala: 0, alto: 0}; partir(v, {k, s0: .01}, j);
    if (repartir) { v.s = azar() * v.finCamino * .9; v.v = v.vmax * .6; } colocar(v); if (repartir && !libreEn(v.x, v.z, 9)) { if (v.meta) v.meta.ocupado = null; return; } vehiculos.push(v);
  }
  const q = [0, 0, 0, 0];
  function colocar(v) {
    if (v.fase === 'quieto') return; const h = Math.min(1.3, v.L * .28), sgn = v.fase === 'reversa' ? -1 : 1, a = v.c.en(Math.min(v.c.largo - .001, Math.max(.001, v.s + h)), q), ax = a[0], az = a[1], b = v.c.en(Math.min(v.c.largo - .001, Math.max(.001, v.s - h)), q), l = Math.hypot(ax - b[0], az - b[1]);
    const m = v.c.en(Math.min(v.c.largo - .001, Math.max(.001, v.s)), q); v.x = m[0]; v.z = m[1]; v.ux = (l > .2 ? (ax - b[0]) / l : m[2]) * sgn; v.uz = (l > .2 ? (az - b[1]) / l : m[3]) * sgn; const t = v.s / v.c.largo; v.y = v.yde + (v.ya - v.yde) * t;
    v.escala = v.fase === 'reversa' ? 1 : Math.min(1, v.entro ? 1 : (v.s + .3) / 4, v.sale ? Math.max(.02, (v.c.largo - v.s) / 4) : 1);
  }
  /** Metros libres por delante: mira la trayectoria propia contra los demás. */
  function libre(v) {
    const vista = 4 + v.v * v.v / 3.2, h = v.L / 2; let m = Infinity, quien = null;
    for (const o of vehiculos) { if (o === v || o.fase === 'quieto') continue; const dx = o.x - v.x, dz = o.z - v.z, R = vista + h + o.L; if (dx * dx + dz * dz > R * R) continue; if (v.pasa?.has(o.id)) continue;
      for (let s = v.s + .4; s < Math.min(v.c.largo, v.s + h + vista + 1.2); s += 1.1) { const p = v.c.en(s, q), ax = p[0], az = p[1]; let toca = false; for (const e of [-.36, 0, .36]) if ((o.x + o.ux * o.L * e - ax) ** 2 + (o.z + o.uz * o.L * e - az) ** 2 < 1.85 * 1.85) { toca = true; break; } if (toca) { const d = s - v.s - h - .9; if (d < m) { m = d; quien = o; } break; } } }
    return [m, quien];
  }
  function avanzar(dt) {
    tiempo += dt; const n = cupo(); if ((espera -= dt) <= 0) { espera = .9 + azar() * 1.6; if (vehiculos.length < n) nuevo(false); }
    for (let i = vehiculos.length - 1; i >= 0; i--) {
      const v = vehiculos[i];
      if (v.fase === 'quieto') {
        if (nivel === 'apagado') { v.lugar.ocupado = null; vehiculos.splice(i, 1); continue; }
        if (tiempo > v.hasta) { const l = v.lugar, a = l.k.c.en(l.s0); if (!libreEn(a[0], a[1], 11) || !libreEn(l.x, l.z, 6)) { v.hasta = tiempo + 2; continue; } const j = viaje({k: l.k, s0: l.s0, lugar: l}); if (!j) { v.hasta = tiempo + 20; continue; } v.sigue = [{k: l.k, s0: l.s0}, j]; if (j.lugar) j.lugar.ocupado = v; v.fase = 'reversa'; v.c = curva([...l.c.p].reverse()); v.s = 0; v.v = 0; v.vmax = 1.5; v.yde = .095; v.ya = l.k.y; v.entro = true; v.sale = false; }
        continue;
      }
      const [d, o] = libre(v), fin = v.c.largo - v.s, freno = v.fase === 'reversa' || v.meta ? Math.sqrt(2 * 1.4 * Math.max(0, fin)) + .15 : Infinity, tope = Math.min(v.fase === 'anda' && v.meta && v.s > v.finCamino - 1 ? 1.9 : v.vmax, freno, curvaTope(v)), seguro = d === Infinity ? tope : Math.sqrt(2 * 2.6 * Math.max(0, d - 1.1));
      const meta = Math.min(tope, seguro); v.v += Math.max(-6 * dt, Math.min(1.7 * dt, meta - v.v)); if (v.v < .02 && meta < .05) v.v = 0;
      // Dos que se estorban: tras unos segundos pasa el que llegó primero y el otro espera.
      if (v.v < .15 && o) { v.alto += dt; if (v.alto > 3 && o.alto > 1.5 && v.id < o.id && libre(o)[1] === v) (v.pasa ??= new Set()).add(o.id); if (v.alto > 9) (v.pasa ??= new Set()).add(o.id); if (v.alto > 16) v.desvanece = 1; } else if (v.v > .6) { v.alto = 0; if (v.pasa) { for (const id of v.pasa) if (!vehiculos.some(w => w.id === id && (w.x - v.x) ** 2 + (w.z - v.z) ** 2 < 64)) v.pasa.delete(id); if (!v.pasa.size) v.pasa = null; } }
      v.s = Math.min(v.c.largo, v.s + v.v * dt); colocar(v);
      if (v.desvanece) { v.escala *= v.desvanece = Math.max(0, v.desvanece - dt); if (!v.desvanece) { if (v.meta) v.meta.ocupado = null; if (v.lugar) v.lugar.ocupado = null; if (v.sigue?.[1].lugar?.ocupado === v) v.sigue[1].lugar.ocupado = null; vehiculos.splice(i, 1); } continue; }
      if (v.c.largo - v.s < .06) {
        if (v.fase === 'reversa') { v.lugar.ocupado = null; v.lugar = null; const [desde, j] = v.sigue; partir(v, desde, j); v.v = 0; }
        else if (v.meta) { v.fase = 'quieto'; v.lugar = v.meta; v.meta = null; v.v = 0; v.x = v.lugar.x; v.z = v.lugar.z; v.ux = v.lugar.w[0]; v.uz = v.lugar.w[1]; v.escala = 1; v.hasta = tiempo + 25 + azar() * 60; }
        else vehiculos.splice(i, 1);
      }
    }
    if (vehiculos.length > n) { const i = vehiculos.findIndex(v => v.fase === 'anda' && v.sale && v.escala < .1); if (i >= 0) vehiculos.splice(i, 1); }
  }
  /** Baja la velocidad donde la trayectoria se cierra. */
  function curvaTope(v) { const a = v.c.en(Math.min(v.c.largo - .001, v.s + 1), q), ux = a[2], uz = a[3], b = v.c.en(Math.min(v.c.largo - .001, v.s + 5), q), g = Math.acos(Math.max(-1, Math.min(1, ux * b[2] + uz * b[3]))); return Math.max(1.8, v.vmax * (1 - .75 * Math.min(1, g / 1.2))); }
  const poblar = () => { for (let i = 0, n = cupo(); i < n * 10 && vehiculos.length < n; i++) nuevo(true); }; poblar();
  return {vehiculos, avanzar, cupo, get nivel() { return nivel; }, ajustar(n) { const antes = nivel; nivel = n; if (n === 'apagado') { for (const l of red.lugares) l.ocupado = null; vehiculos.length = 0; } else if (antes === 'apagado') poblar(); }};
}

/** Camionetas de cajas que dibuja un cotejo XYZ: lugar [x, z, giro]. Su grupo es `Detalle_<grupo>`. */
const CAMIONETAS = {enmyh: {grupo: 'cotejo-clinica-camionetas', autos: [[-31.8, 138.4, .62], [-29.1, 140.8, .62], [-26.4, 143.2, .62], [-23.4, 146.6, .62]]}};
/** Mallas con los autos de cajas de una maqueta: el visor las esconde y pone en su lugar los de carros/. */
export function autosDeCajas(mundo, slug) {
  const l = [], g = CAMIONETAS[slug]?.grupo;
  mundo.traverse(o => { if (o.isMesh && (/^Autos_(carroceria|cristales|llantas)/.test(o.name) || (g && o.parent.name === 'Detalle_' + g))) l.push(o); });
  return l;
}
/** Autos de las filas de cajones de arquitectura.js (piezas de tipo «cajones»), en los mismos lugares que ahí. */
function autosDeFilas(s) {
  const l = [], azar = azarDe(s.semilla ?? 5);
  for (const f of s.filas) {
    const L = dist(f.a, f.b), ux = (f.b[0] - f.a[0]) / L, uz = (f.b[1] - f.a[1]) / L, k = f.hacia ?? 1, paso = f.cordon ? 5.6 : 2.5, prof = f.cordon ? 2.3 : 5, nx = -uz * k, nz = ux * k;
    for (let i = 0, n = Math.floor(L / paso); i < n; i++) { if (azar() > (s.ocupacion ?? .7)) continue; azar(); /* el color de la caja */ l.push([f.a[0] + ux * paso * (i + .5) + nx * prof / 2, f.a[1] + uz * paso * (i + .5) + nz * prof / 2, f.cordon ? Math.atan2(uz, ux) : Math.atan2(nz, nx)]); }
  }
  return l;
}

/** Datos de una maqueta del generador (campus-<slug>/maqueta.json) para construirRed. */
export function datosDeMaqueta(m) {
  const e = m.entorno ?? {}, anillos = p => p.map(q => q.exterior), plazas = (e.cajones ?? []).filter(c => c.ocupacion === undefined).flatMap(c => c.plazas ?? []), azar = azarDe(1936);
  // El plano general de Zacatenco no trae autos: se ocupan dos de cada cinco cajones.
  // Un estacionamiento que trae su ocupación (el de ESCOM) se llena con ella.
  const llenos = (e.cajones ?? []).filter(c => c.ocupacion !== undefined).flatMap(c => c.plazas.filter(() => azar() < c.ocupacion));
  const fijos = [...llenos, ...(e.vida?.autos ?? (plazas.length > 1000 ? plazas.filter(() => azar() < .4) : [])), ...(CAMIONETAS[m.unidad?.slug]?.autos ?? [])];
  for (const p of e.arquitectura?.piezas ?? []) if (p.tipo === 'cajones') for (const a of autosDeFilas(p)) if (!fijos.some(f => dist(f, a) < 2)) fijos.push(a);
  return {
    vias: m.caminos.filter(c => c.tipo === 'servicio' || c.tipo === 'avenida').map(c => ({puntos: c.puntos, tipo: c.tipo, y: c.tipo === 'avenida' ? .108 : .113})),
    muros: m.edificios.filter(b => b.tipo !== 'cubierta').flatMap(b => anillos(b.poligonos)), fijos, plazas, predio: m.predio, puertas: (e.puertas ?? []).filter(p => p.tipo === 'vehicular').map(p => p.centro),
  };
}
