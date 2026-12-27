// Herramienta de consulta: deriva de Esri World Imagery z19 lo que OSM no trae de cada plantel y lo guarda en
// campus-<slug>/referencia-aerea.json: tono de azotea por construcción, copas de árbol (posición y radio) y manchas de pasto
// y de pavimento. Uso: node generador-planteles/servidor.mjs y abrir /generador-planteles/muestreo-aereo.html?plantel=<slug>.
// La imagen sólo se consulta en el navegador: no se guarda ni se redistribuye. Son estimaciones, no un levantamiento.
import {proyeccion} from './geometria.mjs';

const slug = new URLSearchParams(location.search).get('plantel') || 'upiita';
const m = await fetch(`../campus-${slug}/maqueta.json`, {cache: 'no-store'}).then(r => r.json());
const {plano: E, origen} = m.unidad, pr = proyeccion(origen);
// Para predios grandes y para zonas sin cobertura a z19.
const Z = Number(new URLSearchParams(location.search).get('z') || 19);
if (![17, 18, 19].includes(Z)) throw new Error('Usa z=17, 18 o 19');
const N = 2 ** Z, T = 256, MPP = 156543.03392 * Math.cos(origen[0] * Math.PI / 180) / N;
const tesela = ([lat, lon]) => [(lon + 180) / 360 * N, (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * N];
const [ax, ay] = tesela(pr.aGrados([E.xMin - 12, E.zMin - 12])), [bx, by] = tesela(pr.aGrados([E.xMax + 12, E.zMax + 12]));
const x0 = Math.floor(ax), x1 = Math.floor(bx), y0 = Math.floor(ay), y1 = Math.floor(by), W = (x1 - x0 + 1) * T, H = (y1 - y0 + 1) * T;
const lienzo = document.getElementById('c'); lienzo.width = W; lienzo.height = H;
const g = lienzo.getContext('2d', {willReadFrequently: true});
const pedidos = [];
for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) pedidos.push(new Promise((ok, no) => {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { g.drawImage(im, (i - x0) * T, (j - y0) * T); ok(); }; im.onerror = () => no(new Error('tesela ' + i + '/' + j));
  im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${j}/${i}`;
}));
await Promise.all(pedidos);
const img = g.getImageData(0, 0, W, H).data;

// Desfase (m) que se suma a un punto del modelo para encontrarlo en la imagen.
let desfase = [0, 0];
const aPixel = (x, z, d = desfase) => { const [u, v] = tesela(pr.aGrados([x + d[0], z + d[1]])); return [(u - x0) * T, (v - y0) * T]; };
const rgb = (x, z, d) => { const [u, v] = aPixel(x, z, d), i = Math.round(u), j = Math.round(v); if (i < 0 || j < 0 || i >= W || j >= H) return null; const k = (j * W + i) * 4; return [img[k], img[k + 1], img[k + 2]]; };
const dentro = (x, z, a) => { let s = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, zi] = a[i], [xj, zj] = a[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) s = !s; } return s; };
const borde = (x, z, a) => { let r = Infinity; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [px, pz] = a[j], dx = a[i][0] - px, dz = a[i][1] - pz, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - px) * dx + (z - pz) * dz) / l)); r = Math.min(r, Math.hypot(x - px - t * dx, z - pz - t * dz)); } return r; };
const enPoligono = (x, z, p) => dentro(x, z, p.exterior) && !(p.interiores || []).some(h => dentro(x, z, h));
const casas = m.edificios.filter(e => e.tipo !== 'cubierta');

// 1) Desfase OSM ↔ imagen: el que da más contraste a ambos lados de las aristas de las huellas (±7 m, paso 0.5 m).
const aristas = [];
for (const e of casas) for (const p of e.poligonos) { const a = p.exterior; for (let i = 0; i < a.length; i++) { const [px, pz] = a[i], [qx, qz] = a[(i + 1) % a.length], l = Math.hypot(qx - px, qz - pz); if (l < 6) continue; for (let d = 2; d < l - 1; d += 3) aristas.push([px + (qx - px) * d / l, pz + (qz - pz) * d / l, (qz - pz) / l, -(qx - px) / l]); } }
const contraste = d => { let s = 0; for (const [x, z, nx, nz] of aristas) { const a = rgb(x + nx, z + nz, d), b = rgb(x - nx, z - nz, d); if (a && b) s += Math.min(90, Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])); } return s / aristas.length; };
let mejor = {d: [0, 0], s: -1}; const base = contraste([0, 0]);
for (let dx = -7; dx <= 7; dx += .5) for (let dz = -7; dz <= 7; dz += .5) { const s = contraste([dx, dz]) - .12 * Math.hypot(dx, dz); if (s > mejor.s) mejor = {d: [dx, dz], s}; }

function calcular(d = mejor.d) {
  desfase = d;
  // 2) Azoteas: mediana a más de 1.5 m del borde. Se descarta si hay pocas muestras o si lo que se ve es copa o sombra.
  const mediana = a => a.sort((p, q) => p - q)[a.length >> 1], azoteas = {}, sinTono = [];
  for (const e of casas) { const c = [[], [], []];
    for (const p of e.poligonos) { const xs = p.exterior.map(q => q[0]), zs = p.exterior.map(q => q[1]); for (let x = Math.min(...xs); x <= Math.max(...xs); x += .7) for (let z = Math.min(...zs); z <= Math.max(...zs); z += .7) if (enPoligono(x, z, p) && borde(x, z, p.exterior) > 1.5) { const q = rgb(x, z); if (q) q.forEach((v, k) => c[k].push(v)); } }
    if (c[0].length < 25) { sinTono.push(e.id); continue; }
    const t = c.map(mediana), lum = (t[0] + t[1] + t[2]) / 3, exg = (2 * t[1] - t[0] - t[2]) / (t[0] + t[1] + t[2]);
    if (lum < 62 || exg > .06) { sinTono.push(e.id); continue; }
    azoteas[e.id] = '#' + t.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  // 3) Rejilla de 1 m dentro del predio y fuera de las huellas: copa (verde oscuro), pasto (verde claro), pavimento (gris) o tierra.
  const nx = Math.ceil(E.xMax - E.xMin), nz = Math.ceil(E.zMax - E.zMin), clase = new Uint8Array(nx * nz), exterior = 1, casa = 2, copa = 3, pasto = 4, pav = 5, tierra = 6, sombra = 7;
  const duras = m.superficies.filter(s => ['cancha', 'pista', 'alberca'].includes(s.tipo)).flatMap(s => s.poligonos);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = E.xMin + i + .5, z = E.zMin + j + .5, k = j * nx + i;
    if (!m.predio.some(a => dentro(x, z, a))) { clase[k] = exterior; continue; }
    if (m.edificios.some(e => e.poligonos.some(p => enPoligono(x, z, p)))) { clase[k] = casa; continue; }
    let r = 0, v = 0, b = 0, n = 0; for (const [a, c] of [[0, 0], [.35, .35], [-.35, .35], [.35, -.35], [-.35, -.35]]) { const q = rgb(x + a, z + c); if (q) { r += q[0]; v += q[1]; b += q[2]; n++; } }
    if (!n) { clase[k] = sombra; continue; }
    const s = r + v + b || 1, lum = s / 3 / n, exg = (2 * v - r - b) / s, calor = (r - b) / s;
    // Umbrales medidos con calibrar(): lo pavimentado tiene calidez ~.07 y el pasto seco ~.12; la sombra es oscura y poco verde.
    clase[k] = exg > .085 && lum > 24 && lum < 98 ? copa : lum < 62 ? sombra : exg > .08 ? pasto : calor < .092 ? pav : tierra;
    if (clase[k] === copa && duras.some(p => enPoligono(x, z, p))) clase[k] = pasto;
  }
  // 4) Copas: distancia al borde de la mancha → círculos de mayor a menor que no se enciman demasiado.
  const dist = new Float32Array(nx * nz); for (let k = 0; k < dist.length; k++) dist[k] = clase[k] === copa ? 99 : 0;
  const rel = (k, o, c) => { if (o >= 0 && o < dist.length && dist[o] + c < dist[k]) dist[k] = dist[o] + c; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (!dist[k]) continue; if (i) rel(k, k - 1, 1); if (j) { rel(k, k - nx, 1); if (i) rel(k, k - nx - 1, 1.41); if (i < nx - 1) rel(k, k - nx + 1, 1.41); } }
  for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; if (!dist[k]) continue; if (i < nx - 1) rel(k, k + 1, 1); if (j < nz - 1) { rel(k, k + nx, 1); if (i < nx - 1) rel(k, k + nx + 1, 1.41); if (i) rel(k, k + nx - 1, 1.41); } }
  const cand = []; for (let k = 0; k < dist.length; k++) if (dist[k] >= 1.6) cand.push(k); cand.sort((a, b) => dist[b] - dist[a] || a - b);
  const copas = [], cubo = new Map(), cl = (x, z) => Math.floor(x / 9) + ',' + Math.floor(z / 9);
  for (const k of cand) { const x = E.xMin + k % nx + .5, z = E.zMin + Math.floor(k / nx) + .5, r = Math.min(4.6, Math.max(2.1, dist[k] + .6)); let libre = true;
    for (let a = -1; a <= 1 && libre; a++) for (let b = -1; b <= 1 && libre; b++) for (const q of cubo.get(cl(x + a * 9, z + b * 9)) || []) if (Math.hypot(q[0] - x, q[1] - z) < Math.max(4.4, (q[2] + r) * .92)) { libre = false; break; }
    if (!libre) continue; const q = [+x.toFixed(1), +z.toFixed(1), +r.toFixed(1)]; copas.push(q); const c = cl(x, z); cubo.has(c) ? cubo.get(c).push(q) : cubo.set(c, [q]); }
  // 5) Manchas de pasto y pavimento: promedio en ±3 m sin contar huellas, copas ni sombras; contorno simplificado.
  const manchas = objetivo => { const R = 3, bin = new Uint8Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (clase[k] === exterior) continue; let s = 0, n = 0;
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const c = clase[v * nx + u]; if (c === pasto || c === pav || c === tierra) { n++; if (c === objetivo) s++; } }
      if (n >= 5 && s / n > .5) bin[k] = 1; }
    return contornos(bin, nx, nz).map(a => a.map(([i, j]) => [+(E.xMin + i).toFixed(1), +(E.zMin + j).toFixed(1)])); };
  const agrupar = anillos => { const ar = a => { let s = 0; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
    const ext = anillos.filter(a => ar(a) > 45).map(a => ({exterior: a, interiores: []})), hue = anillos.filter(a => ar(a) < -45);
    for (const h of hue) { const c = ext.filter(p => dentro(...h[0], p.exterior)).sort((p, q) => ar(p.exterior) - ar(q.exterior))[0]; if (c) c.interiores.push(h); } return ext; };
  const cuenta = [0, 0, 0, 0, 0, 0, 0, 0]; for (const c of clase) cuenta[c]++;
  const r = window.resultado = {fuente: `Esri World Imagery (Esri, Vantor, Earthstar Geographics, GIS User Community), z${Z}, consulta del ${new Date().toISOString().slice(0, 10)}`,
    nota: 'Estimaciones visuales derivadas de la imagen con muestreo-aereo.js; no son un levantamiento ni un inventario. La imagen no se guarda.',
    desfaseOsmImagen: d, azoteas, sinTono, copas, pasto: agrupar(manchas(pasto)), pavimento: agrupar(manchas(pav))};
  const suelo = cuenta[copa] + cuenta[pasto] + cuenta[pav] + cuenta[tierra] + cuenta[sombra];
  dibujar(); return {slug, desfase: d, contraste: [+base.toFixed(1), +mejor.s.toFixed(1)], azoteas: Object.keys(azoteas).length + '/' + casas.length, copas: copas.length, pasto: r.pasto.length, pavimento: r.pavimento.length,
    pct: Object.fromEntries([['copa', copa], ['pasto', pasto], ['pav', pav], ['tierra', tierra], ['sombra', sombra]].map(([n, c]) => [n, Math.round(cuenta[c] / suelo * 100)]))};
}
/** Contornos de una rejilla binaria como anillos (exterior positivo, hueco negativo), simplificados y suavizados. */
function contornos(b, nx, nz) {
  const en = (i, j) => i >= 0 && j >= 0 && i < nx && j < nz && b[j * nx + i], sal = new Map(), pon = (a, c) => { const k = a.join(); sal.has(k) ? sal.get(k).push(c) : sal.set(k, [c]); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (en(i, j)) { if (!en(i, j - 1)) pon([i, j], [i + 1, j]); if (!en(i + 1, j)) pon([i + 1, j], [i + 1, j + 1]); if (!en(i, j + 1)) pon([i + 1, j + 1], [i, j + 1]); if (!en(i - 1, j)) pon([i, j + 1], [i, j]); }
  const anillos = []; for (const [k0, l0] of sal) while (l0.length) { const a = [k0.split(',').map(Number)]; let p = l0.pop(); while (p.join() !== k0) { a.push(p); p = sal.get(p.join()).pop(); } anillos.push(a); }
  const dp = (a, tol) => { if (a.length < 3) return a; const p = a[0], q = a.at(-1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let mx = 0, im = 0; for (let i = 1; i < a.length - 1; i++) { const h = Math.abs((q[0] - p[0]) * (p[1] - a[i][1]) - (p[0] - a[i][0]) * (q[1] - p[1])) / l; if (h > mx) { mx = h; im = i; } } return mx > tol ? [...dp(a.slice(0, im + 1), tol).slice(0, -1), ...dp(a.slice(im), tol)] : [p, q]; };
  return anillos.map(a => { const h = a.length >> 1; return [...dp(a.slice(0, h + 1), 1.1).slice(0, -1), ...dp([...a.slice(h), a[0]], 1.1).slice(0, -1)]; }).filter(a => a.length > 2);
}
let capas = true;
function dibujar() { g.putImageData(new ImageData(new Uint8ClampedArray(img), W, H), 0, 0); const r = window.resultado; if (!capas) return;
  const camino = p => { g.beginPath(); for (const a of [p.exterior, ...(p.interiores || [])]) { a.forEach((q, i) => { const w = aPixel(...q); i ? g.lineTo(...w) : g.moveTo(...w); }); g.closePath(); } };
  for (const [l, c] of [[r.pavimento, 'rgba(120,170,255,.28)'], [r.pasto, 'rgba(190,255,60,.30)']]) for (const p of l) { camino(p); g.fillStyle = c; g.fill('evenodd'); }
  g.strokeStyle = 'rgba(255,0,255,.95)'; g.lineWidth = 2; for (const [x, z, s] of r.copas) { const w = aPixel(x, z); g.beginPath(); g.arc(...w, s / MPP, 0, 7); g.stroke(); }
  g.strokeStyle = '#0ff'; g.lineWidth = 2.5; for (const e of m.edificios) for (const p of e.poligonos) { camino(p); g.stroke(); } g.strokeStyle = '#ff0'; for (const a of m.predio) { camino({exterior: a}); g.stroke(); } }
window.capas = v => { capas = v; dibujar(); };
window.ajustar = d => calcular(d);
window.guardar = async () => (await fetch(`/guardar?plantel=${slug}&archivo=referencia`, {method: 'POST', body: JSON.stringify(window.resultado)})).text();
lienzo.style.cssText = `width:${Math.min(innerWidth, innerHeight * W / H)}px`;
window.listo = calcular();
/** Percentiles de (exceso de verde, calidez, luminosidad) en las superficies que OSM ya clasifica; sirve para fijar los umbrales. */
window.calibrar = () => { const o = {}, mide = (n, x, z) => { const q = rgb(x, z); if (!q) return; const s = q[0] + q[1] + q[2] || 1; (o[n] ??= []).push([(2 * q[1] - q[0] - q[2]) / s, (q[0] - q[2]) / s, s / 3]); };
  for (const s of m.superficies) for (const p of s.poligonos) { const xs = p.exterior.map(q => q[0]), zs = p.exterior.map(q => q[1]); for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.3) for (let z = Math.min(...zs); z < Math.max(...zs); z += 1.3) if (enPoligono(x, z, p)) mide(s.tipo, x, z); }
  for (const c of m.caminos) for (let i = 1; i < c.puntos.length; i++) { const [a, b] = [c.puntos[i - 1], c.puntos[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < l; d += 1) mide('camino_' + c.tipo, a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l); }
  return Object.fromEntries(Object.entries(o).map(([n, v]) => { const claros = v.filter(t => t[2] > 85); return [n, [v.length, claros.length, ...[0, 1, 2].map(k => { const a = claros.map(t => t[k]).sort((p, q) => p - q); return [.25, .5, .75].map(f => +(a[Math.floor(a.length * f)] ?? 0).toFixed(3)).join('/'); })].join(' | ')]; })); };
