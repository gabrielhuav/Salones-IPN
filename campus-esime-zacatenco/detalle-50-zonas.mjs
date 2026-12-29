// Autor del detalle fino de ESIME Zacatenco: escribe detalle-50-zonas.json, que construir-maqueta.mjs incorpora a maqueta.json
// y generador-planteles/detalle-fino.js dibuja. Uso: node campus-esime-zacatenco/detalle-50-zonas.mjs
//
// Contrato: la planta sale de las huellas y caminos de OSM (osm.json); nada se mueve ni cambia de identificador.
// Cada grupo declara su clase:
//   observado   lo muestra una foto, un plano o un texto del IPN para ese mismo edificio o lugar
//   analogia    lo muestra una fuente del IPN en un edificio gemelo del mismo conjunto
//   ilustrativo supuesto razonable, sin fuente que lo muestre
// Google Maps se usó sólo para mirar (revisión de 100 zonas, 2026-12-29): de ahí sale el tono de los techos, dicho en palabras y puesto a ojo.
// Ninguna forma ni medida sale de Google Maps o Street View.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {dosAguas} from '../generador-planteles/piezas-fachada.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const osm = JSON.parse(await fs.readFile(path.join(aqui, 'osm.json'), 'utf8'));
const aerea = JSON.parse(await fs.readFile(path.join(aqui, 'referencia-aerea.json'), 'utf8'));
const pr = proyeccion([19.49865, -99.134165]);
const via = id => { const e = osm.elementos.find(x => x.osm === `way/${id}`); return (e.puntos ?? e.anillos[0]).map(p => pr.aModelo(p)); };
const abierta = a => (Math.hypot(a[0][0] - a.at(-1)[0], a[0][1] - a.at(-1)[1]) < 0.01 ? a.slice(0, -1) : a);

const F = {
  E2: 'Foto IPN «Edificio 2» (img-1523)', E3: 'Foto IPN «Edificio 3» (img-1454)', E5: 'Foto IPN «Edificio 5» (img-1471)',
  Z2: 'Foto IPN «Edificio Z2» (z2)', Z3: 'Foto IPN «Edificio Z3» (z3)', Z4: 'Foto IPN «Edificio Z4» (z4)',
  P1: 'Foto IPN «Pesados 1» (img-1564)', P2: 'Foto IPN «Pesados 2» (pesados2)', P3: 'Foto IPN «Pesados 3» (img-1547)',
  CR: 'Croquis institucional (infraestructura-1)', DI: 'Directorio de instalaciones del IPN',
  V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: n => `Tesis IPN 14076, ${n}`, OSM: 'OpenStreetMap (ODbL)', ESRI: 'Esri World Imagery, datos ya derivados en el repositorio',
};

const N = 3.4, H = 4 * N;
const materiales = {
  acero: {nombre: 'Estructura_oscura', color: '#434b5a', roughness: 0.7},
  ladrillo: {nombre: 'Testero_ladrillo', color: '#a9775a', textura: 'ladrillo'},
  crema: {nombre: 'Muro_tabique_crema', color: '#cdbd96', textura: 'ladrillo'},
  naveLadrillo: {nombre: 'Muro_nave', color: '#7b5146', textura: 'ladrillo'},
  remate: {nombre: 'Remate', color: '#dedcd5'},
  panel: {nombre: 'Antepecho_panel', color: '#dcd8cb'},
  muro: {nombre: 'Muro', color: '#cbc6b8'},
  vidrio: {nombre: 'Ventanas', color: '#5a6b76', roughness: 0.3},
  vidrioClaro: {nombre: 'Cancel_transparente', color: '#8fa6b0', roughness: 0.15, opacidad: 0.32, sinSombra: true},
  lama: {nombre: 'Persiana_lama', color: '#b3a999'},
  toldo: {nombre: 'Parasol_toldo', color: '#d9d1b8'},
  domo: {nombre: 'Cubierta_curva', color: '#b8ae93', roughness: 0.55},
  plafon: {nombre: 'Plafon', color: '#e9e6dd'},
  losaTecho: {nombre: 'Losa_techada', color: '#dfe0dc'},
  losaRoja: {nombre: 'Cubierta_andador_roja', color: '#7f4036'},
  pardoTecho: {nombre: 'Cubierta_nave_parda', color: '#8d7e76'},
  posteVino: {nombre: 'Columna_vino', color: '#7a2432', roughness: 0.55},
  posteVerde: {nombre: 'Columna_verde', color: '#2f6f6d', roughness: 0.55},
  verdeMalla: {nombre: 'Marco_verde', color: '#2d6b45', roughness: 0.6},
  malla: {nombre: 'Malla_ciclonica', color: '#8a968e', opacidad: 0.28, sinSombra: true},
  lampara: {nombre: 'Lampara', color: '#eef0ea', roughness: 0.4},
  loseta: {nombre: 'Andador_loseta', color: '#cfc9bb', textura: 'loseta', sinSombra: true},
  guarnicion: {nombre: 'Guarnicion_andador', color: '#b9b4a8', sinSombra: true},
  pisoNegro: {nombre: 'Piso_paso', color: '#2c2e31', roughness: 0.35, sinSombra: true},
  asfalto: {nombre: 'estacionamiento_pad', color: '#84847e', sinSombra: true},
  raya: {nombre: 'Rayas_cajon', color: '#f0ead2', sinSombra: true},
  amarillo: {nombre: 'Linea_amarilla', color: '#dfae2f', sinSombra: true},
  azul: {nombre: 'Marca_accesible', color: '#2d7fb8', sinSombra: true},
  suelo: {nombre: 'Suelo_anexo', color: '#b1be94', sinSombra: true},
  rojoTecho: {nombre: 'Cubierta_nave', color: '#9c5a4c'},
  cejaRoja: {nombre: 'Ceja_roja', color: '#8f3127'},
  techoGris: {nombre: 'Cubierta_anexo', color: '#a7a49b'},
  techoAnexo: {nombre: 'Cubierta_anexo_roja', color: '#8c5d51'},
  blanco: {nombre: 'Barandal_blanco', color: '#e8e8e4'},
  huella: {nombre: 'Huella_escalera', color: '#33363b'},
  concreto: {nombre: 'Concreto', color: '#c9c6bc'},
  negro: {nombre: 'Letrero_negro', color: '#1f2022', roughness: 0.5},
  aislador: {nombre: 'Aislador_oscuro', color: '#3a2a27', roughness: 0.35},
  aisladorGris: {nombre: 'Aislador_gris', color: '#a9aeae', roughness: 0.4},
  madera: {nombre: 'Madera', color: '#6d5440'},
  puerta: {nombre: 'Puerta', color: '#8f959a'},
  seto: {nombre: 'Setos', color: '#4f7a45'},
  cipres: {nombre: 'Copa_cipres', color: '#4b6040'},
  yuca: {nombre: 'Hoja_yuca', color: '#5f8a45'},
  tronco: {nombre: 'Tronco', color: '#76583b'},
  barro: {nombre: 'Maceta_barro', color: '#b06a3c'},
  sombrilla: {nombre: 'Sombrilla', color: '#8a2b3d'},
  sombrillaClara: {nombre: 'Sombrilla_clara', color: '#e9e4d6'},
  lamina: {nombre: 'Cubierta_lamina', color: '#d3d5d3', roughness: 0.45, metalness: 0.2}, laminaNervio: {nombre: 'Nervadura_lamina', color: '#b2b7ba', roughness: 0.45, metalness: 0.2},
  pisoPatio: {nombre: 'plaza_patio', color: '#a5a298', sinSombra: true}, junta: {nombre: 'Junta_patio', color: '#7f7d75', sinSombra: true}, monolito: {nombre: 'Monolito_blanco', color: '#e9e8e2'}, mosaicoVerde: {nombre: 'Mosaico_verde', color: '#2f7f63', roughness: 0.5}, bronce: {nombre: 'Relieve_bronce', color: '#7d6440', roughness: 0.45, metalness: 0.3},
  chapaAzul: {nombre: 'Cubierta_azulada', color: '#8d9ba3', roughness: 0.5},
  carpa: {nombre: 'Carpa', color: '#f0eee8'},
  engrane: {nombre: 'Emblema_engrane', color: '#c9cdce', roughness: 0.45},
  engraneVerde: {nombre: 'Emblema_verde', color: '#2f8f78', roughness: 0.5},
  metal: {nombre: 'Tubo_metal', color: '#aeb3b6', roughness: 0.4, metalness: 0.4},
  panelSolar: {nombre: 'Paneles_solares', color: '#1d314a', roughness: 0.25, metalness: 0.4},
  bote: {nombre: 'Bote', color: '#e0a526'}, boteAzul: {nombre: 'Bote_azul', color: '#2b6da8'},
};
// Tono de azotea: el observado en Esri que ya guarda referencia-aerea.json, con la misma regla de claridad que escena.js.
const tonoAzotea = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s2 = Math.min(0.55, s * 1.12), l2 = Math.min(0.8, Math.max(0.36, l * 1.06)), c = (1 - Math.abs(2 * l2 - 1)) * s2, x = c * (1 - Math.abs(h % 2 - 1)), k = l2 - c / 2;
  return '#' + [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6].map(v => Math.round((v + k) * 255).toString(16).padStart(2, '0')).join('');
};
for (const [id, tono] of Object.entries(aerea.azoteas)) materiales[`azotea_${id}`] = {nombre: 'Azotea', color: tonoAzotea(tono), azotea: true};

// ---------- utilidades ----------
const grupos = [], claros = [], autos = [];
const r2 = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(r2) : v);
const marcoDe = (o, b) => [o[0], o[1], Math.atan2(b[1] - o[1], b[0] - o[0])];
const aMundo = ([x, z, g], u, v) => [x + u * Math.cos(g) - v * Math.sin(g), z + u * Math.sin(g) + v * Math.cos(g)];
const aLocal = ([x, z, g], [px, pz]) => { const dx = px - x, dz = pz - z; return [dx * Math.cos(g) + dz * Math.sin(g), -dx * Math.sin(g) + dz * Math.cos(g)]; };
/** Celda 5×10 de la revisión: Z01 al noroeste, por filas. */
const zonaDe = (x, z) => { const c = Math.min(4, Math.max(0, Math.floor((x + 169.5) / 67.8))), f = Math.min(9, Math.max(0, Math.floor((z + 205.9) / 41.18))); return 'Z' + String(f * 5 + c + 1).padStart(2, '0'); };
/** Puntos de referencia de una pieza, con sus repeticiones, para asignarla a zonas. */
function puntos(p) {
  const con = (rep, base) => { const [nu = 1, du = 0, , , nv = 1, dv = 0] = rep ?? [], s = []; for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) for (const [u, v] of base) s.push([u + i * du, v + k * dv]); return s; };
  switch (p[0]) {
    case 'c': case 'l': return con(p[8], [-0.5, -0.25, 0, 0.25, 0.5].map(t => p[5] >= p[6] ? [p[2] + p[5] * t, p[3]] : [p[2], p[3] + p[6] * t]));
    case 'q': return con(p[8], [-0.5, 0, 0.5].map(t => [p[2] + p[5] * t, p[3]]));
    case 'p': return con(p[5], [0, 0.25, 0.5, 0.75, 1].map(t => [p[3] + (p[4] - p[3]) * t, p[2][0][0]]));
    case 's': return p[2]; case 't': return con(p[10], [[p[2], p[3]]]);
    case 'k': return con(p[10], [[p[2], p[3]], [p[5], p[6]]]);
    case 'w': return p[2].flatMap((q, i, a) => i ? [0.1, 0.3, 0.5, 0.7, 0.9].map(t => [a[i - 1][0] + (q[0] - a[i - 1][0]) * t, a[i - 1][1] + (q[1] - a[i - 1][1]) * t]) : []);
    default: return [[p[2], p[3]]];
  }
}
function grupo(id, {marco = [0, 0, 0], edificio, clase, fuente, que}, piezas) {
  const cuenta = {};
  for (const p of piezas) { const ps = puntos(p), n = ps.length; for (const [u, v] of ps) { const z = zonaDe(...aMundo(marco, u, v)); cuenta[z] = (cuenta[z] ?? 0) + 1 / n; } }
  grupos.push({id, ...(edificio ? {edificio} : {}), clase, fuente: Array.isArray(fuente) ? fuente.join(' · ') : fuente, que, zonas: Object.keys(cuenta).sort(), marco: marco.map(v => Math.round(v * 1e5) / 1e5), piezas: piezas.map(r2)});
}
const rango = (n, f) => Array.from({length: n}, (_, i) => f(i));

/** Fachada de cancelería (fotos E3 y Z3): antepecho de panel claro, ventana corrida, montantes, columnas de acero y cantos de losa. */
function canceleria({u0, u1, v, d, vanos, mod = 5, y0 = 0, pisos = 4, columnas = true, muro = 'panel', panel = 1.0}) {
  const L = u1 - u0, c = (u0 + u1) / 2, b = L / vanos, rep = [1, 0, pisos, N], e = k => v + d * k;
  const s = [
    ['q', muro, c, e(0.04), y0 + 0.12, L, panel - 0.12, d, rep],
    ['q', 'vidrio', c, e(0.04), y0 + panel, L, N - panel - 0.32, d, rep],
    ['l', 'acero', c, e(0.05), y0 + panel - 0.04, L, 0.1, 0.08, rep],
    ['q', 'acero', c, e(0.07), y0 + 2.12, L, 0.05, d, rep],
    ['l', 'remate', c, e(0.07), y0 + N - 0.32, L, 0.14, 0.1, rep],
    ['l', 'acero', c, e(0.08), y0 + N - 0.22, L, 0.16, 0.34, rep],
    ['q', 'acero', u0 + b / mod, e(0.075), y0 + 0.12, 0.07, N - 0.44, d, [vanos * mod - 1, b / mod, pisos, N]],
  ];
  if (columnas) s.push(['c', 'acero', u0, e(0.14), y0, 0.32, 0.32, pisos * N, [vanos + 1, b]]);
  return s;
}
/** Persianas exteriores de la fachada sur (foto E3): seis marcos por vano, lamas horizontales y ménsulas, separadas del vidrio. */
function persianas({u0, u1, v, d, vanos, pisos, y0}) {
  const b = (u1 - u0) / vanos, e = k => v + d * k, rep = (n, dy) => [vanos, b, n, dy], s = [];
  for (let p = 0; p < pisos; p++) {
    const y = y0 + p * N + 1.12;
    s.push(['l', 'lama', u0 + b / 2, e(0.62), y, b - 0.34, 0.07, 0.075, rep(12, 0.158)]);
    s.push(['c', 'lama', u0 + 0.17, e(0.6), y - 0.04, 0.05, 0.12, 1.9, [vanos * 1, b]], ['c', 'lama', u0 + b - 0.17, e(0.6), y - 0.04, 0.05, 0.12, 1.9, [vanos, b]]);
    for (let k = 1; k < 5; k++) s.push(['q', 'lama', u0 + 0.17 + (b - 0.34) * k / 5, e(0.665), y - 0.04, 0.05, 1.9, d, [vanos, b]]);
    for (let k = 1; k < 5; k++) s.push(['c', 'lama', u0 + 0.17 + (b - 0.34) * k / 5, e(0.33), y - 0.05, 0.05, 0.6, 0.05, [vanos, b]]);
  }
  return s;
}
/** Paños de tabique entre perfiles (testeros): filas × columnas con filete claro. */
function testero({u, d, v0, v1, corte, y0, filas, mat, altoFila = N}) {
  const s = [], e = k => u + d * k, W = v1 - v0;
  s.push(['c', mat, e(0.03), (v0 + v1) / 2, y0, 0.12, W, filas * altoFila]);
  for (const v of [v0, corte, v1].filter(x => x != null)) s.push(['c', 'acero', e(0.12), v, y0, 0.3, 0.34, filas * altoFila + 0.02]);
  for (let f = 0; f <= filas; f++) s.push(['c', 'acero', e(0.11), (v0 + v1) / 2, y0 + f * altoFila - (f === filas ? 0.34 : f ? 0.17 : 0), 0.28, W + 0.3, 0.34]);
  const cols = corte != null ? [[v0, corte], [corte, v1]] : [[v0, v1]];
  for (const [a, b] of cols) for (const [dy, y] of [[0, 0.34], [0, altoFila - 0.24]]) s.push(['c', 'remate', e(0.12), (a + b) / 2, y0 + y, 0.12, b - a - 0.34, 0.06, [1, 0, filas, altoFila]]);
  return s;
}
/** Escalera de dos tramos por piso con huellas oscuras y barandal tubular blanco (fotos Z2 a Z4). */
function escalera({u0, u1, v0, v1, pisos}) {
  const s = [], m = (u0 + u1) / 2, w = (u1 - u0) / 2 - 0.15, n = 10, D = v1 - v0 - 2.6, a = v1 - 1.2, b = a - D;
  for (let p = 0; p < pisos; p++) {
    const y = p * N;
    s.push(['c', 'huella', m - w / 2 - 0.08, a, y + 0.17, w, 0.3, 0.05, [1, 0, 1, 0]]);
    for (let k = 1; k < n; k++) { s.push(['c', 'huella', m - w / 2 - 0.08, a - D * k / n, y + N / 2 * k / n, w, 0.32, 0.05]); s.push(['c', 'huella', m + w / 2 + 0.08, b + D * k / n, y + N / 2 + N / 2 * k / n, w, 0.32, 0.05]); }
    s.push(['c', 'concreto', m, b - 0.6, y + N / 2 - 0.1, u1 - u0 - 0.2, 1.2, 0.12], ['c', 'concreto', m, a + 0.6, y + N - 0.1, u1 - u0 - 0.2, 1.2, 0.12]);
    for (const [uu, y0, y1, q0, q1] of [[m - w - 0.08, y, y + N / 2, a, b], [m - 0.08, y, y + N / 2, a, b], [m + 0.08, y + N / 2, y + N, b, a], [m + w + 0.08, y + N / 2, y + N, b, a]]) {
      s.push(['k', 'blanco', uu, q0, Math.max(0.02, y0 - 0.12), uu, q1, y1 - 0.12, 0.06, 0.22], ['k', 'blanco', uu, q0, y0 + 0.95, uu, q1, y1 + 0.95, 0.05, 0.05], ['k', 'blanco', uu, q0, y0 + 0.5, uu, q1, y1 + 0.5, 0.04, 0.04]);
    }
  }
  return s;
}
/** Andador techado (fotos E2 y E5): losa plana de canto delgado sobre pares de postes de acero; por arriba, roja. */
function techado(pts, {ancho = 3, y = 2.75, poste = 'posteVino', paso = 4.6, losa = 'losaRoja'}) {
  const s = [['w', 'loseta', pts, ancho, 0.165]];
  let resto = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-t[1], t[0]];
    const e = (k, l) => [a[0] + t[0] * l + n[0] * k, a[1] + t[1] * l + n[1] * k], h = ancho / 2 + 0.35, x = i < pts.length - 1 ? 0.12 : 0;
    s.push(['s', losa, [e(-h, 0), e(-h, L + x), e(h, L + x), e(h, 0)], y, 0.2]);
    for (const k of [-1, 1]) s.push(['k', 'acero', ...e(k * (h - 0.45), 0), y - 0.16, ...e(k * (h - 0.45), L), y - 0.16, 0.1, 0.16]);
    for (let l = resto; l <= L; l += paso) { for (const k of [-1, 1]) s.push(['t', poste, ...e(k * (h - 0.45), l), 0, 0.07, 0.07, y, 6]); s.push(['k', poste, ...e(-(h - 0.1), l), y - 0.1, ...e(h - 0.1, l), y - 0.1, 0.08, 0.1]); }
    resto = (paso - ((L - resto) % paso)) % paso;
  }
  return s;
}
const reflector = (u, v, y, du) => [['c', 'metal', u, v, y, 0.08, 0.08, 0.35], ['c', 'negro', u + du * 0.25, v, y + 0.3, 0.45, 0.6, 0.12], ['c', 'lampara', u + du * 0.27, v, y + 0.27, 0.36, 0.5, 0.04]];

// ---------- edificios de aulas 1 a 5 ----------
const IDS_E = {1: '293805619', 2: '293804631', 3: '293804632', 4: '293804633', 5: '293804634'};
const E = {};
for (const [k, id] of Object.entries(IDS_E)) {
  const p = abierta(via(id)), n = +k, eid = `edificio-${k}`;
  // Marco: u de poniente a oriente por la arista más larga, v de norte a sur; origen en la esquina noroeste de la barra.
  let best = 0, ia = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ia = i; } });
  let [a, b] = [p[ia], p[(ia + 1) % p.length]]; if (a[0] > b[0]) [a, b] = [b, a];
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), m0 = [0, 0, g], l = p.map(q => aLocal(m0, q));
  const uMin = Math.min(...l.map(q => q[0])), uMax = Math.max(...l.map(q => q[0]));
  // En los extremos sólo está la barra: su ancho es el de los vértices a menos de 1 m de cada extremo.
  const vb = l.filter(q => q[0] < uMin + 1 || q[0] > uMax - 1).map(q => q[1]), medio = (Math.min(...vb) + Math.max(...vb)) / 2;
  const vN = vb.filter(v => v < medio - 3), vS = vb.filter(v => v > medio + 3), prom = x => x.reduce((s, v) => s + v, 0) / x.length;
  const v0 = prom(vN), W = prom(vS) - v0, M = [...aMundo(m0, uMin, v0), g], L = uMax - uMin;
  const q = p.map(x => aLocal(M, x));
  const nucleo = q.filter(x => x[1] < -5), sur = q.filter(x => x[1] > W + 8);
  const us = nucleo.map(x => x[0]), nW = us.filter(u => u < L / 2), nE = us.filter(u => u > L / 2);
  const P = E[k] = {M, L, W, id: eid, n, nucleos: [[Math.min(...nW), Math.max(...nW)], [Math.min(...nE), Math.max(...nE)]], fondoNucleo: -prom(nucleo.map(x => x[1])), anexo: [Math.min(...sur.map(x => x[0])), Math.max(...sur.map(x => x[0])), W, prom(sur.map(x => x[1]))]};
  const vanos = 23, bv = L / vanos, crema = n === 5, tab = crema ? 'crema' : 'ladrillo', base = {marco: M, edificio: eid};
  // Paso peatonal bajo la barra, junto al núcleo oriente: el croquis lo marca cruzando los cinco edificios.
  const iPaso = Math.round(P.nucleos[1][0] / bv) - 1, pasoU = [iPaso * bv, (iPaso + 1) * bv]; P.paso = pasoU;
  const pbA = [bv, pasoU[0]], pbB = [pasoU[1], L - bv];
  grupo(`${eid}-cuerpo`, {...base, clase: 'observado', fuente: [F.DI, F.T('figs. 2.2 y 2.3'), F.CR, F.E2, F.E5], que: 'Barra de planta baja y tres pisos con pórtico en ambos testeros y paso peatonal bajo el edificio'}, [
    ['s', `azotea_${eid}`, [[0, 0], [L, 0], [L, W], [0, W]], N, 3 * N],
    ['c', 'muro', (pbA[0] + pbA[1]) / 2, W / 2, 0, pbA[1] - pbA[0], W - 0.02, N], ['c', 'muro', (pbB[0] + pbB[1]) / 2, W / 2, 0, pbB[1] - pbB[0], W - 0.02, N],
    ['c', 'remate', L / 2, W / 2, H, L + 0.2, W + 0.2, 0.05], ['c', `azotea_${eid}`, L / 2, W / 2, H + 0.05, L - 0.5, W - 0.5, 0.05],
    ['c', 'acero', L / 2, 0.05, H, L + 0.3, 0.2, 0.32], ['c', 'acero', L / 2, W - 0.05, H, L + 0.3, 0.2, 0.32], ['c', 'acero', 0.05, W / 2, H, 0.2, W, 0.32], ['c', 'acero', L - 0.05, W / 2, H, 0.2, W, 0.32],
    // Pórticos y paso: plafón claro con luminarias, piso y columnas.
    ...[[0, bv], [L - bv, L], pasoU].flatMap(([a1, b1]) => [['c', 'plafon', (a1 + b1) / 2, W / 2, N - 0.12, b1 - a1, W, 0.1], ['c', 'lampara', a1 + (b1 - a1) * 0.35, W * 0.2, N - 0.15, 0.6, 1.2, 0.04, [2, (b1 - a1) * 0.3, 1, 0, 4, W * 0.2]], ['w', 'loseta', [[a1, W / 2], [b1, W / 2]], W, 0.185]]),
    ...[0, L].flatMap(u => [0.1, 2.7, W - 0.1].map(v => ['c', 'acero', u, v, 0, 0.34, 0.34, N])),
    ...pasoU.flatMap(u => [0.1, W - 0.1].map(v => ['c', 'acero', u, v, 0, 0.32, 0.32, N])),
  ]);
  // Fachada norte (pasillo).
  grupo(`${eid}-fachada-norte`, {...base, clase: 'analogia', fuente: [F.Z3, F.CR], que: 'Ventana corrida con antepecho de panel, montantes y columnas de acero en la fachada norte'}, [
    ...canceleria({u0: 0, u1: L, v: 0, d: -1, vanos, y0: N, pisos: 3, columnas: false}), ['c', 'acero', 0, -0.14, N, 0.32, 0.32, 3 * N, [vanos + 1, bv]],
    ...canceleria({u0: pbA[0], u1: pbA[1], v: 0, d: -1, vanos: iPaso - 1, pisos: 1}), ...canceleria({u0: pbB[0], u1: pbB[1], v: 0, d: -1, vanos: vanos - iPaso - 2, pisos: 1}),
  ]);
  // Fachada sur.
  if (!crema) {
    grupo(`${eid}-fachada-sur`, {...base, clase: n === 3 ? 'observado' : 'analogia', fuente: n === 2 ? [F.E2, F.E3] : F.E3, que: 'Fachada sur con persianas exteriores de lama, antepechos de panel y estructura de acero a la vista'}, [
      ...canceleria({u0: 0, u1: L, v: W, d: 1, vanos, y0: N, pisos: 3, columnas: false}), ['c', 'acero', 0, W + 0.14, N, 0.32, 0.32, 3 * N, [vanos + 1, bv]],
      ...persianas({u0: 0, u1: L, v: W, d: 1, vanos, pisos: 3, y0: N}),
      ...canceleria({u0: pbA[0], u1: pbA[1], v: W, d: 1, vanos: iPaso - 1, pisos: 1}), ...canceleria({u0: pbB[0], u1: pbB[1], v: W, d: 1, vanos: vanos - iPaso - 2, pisos: 1}),
    ]);
  } else {
    const arco = [[0.05, 2.95], [0.55, 2.86], [0.95, 2.62], [1.22, 2.28], [1.36, 1.9], [1.31, 1.88], [1.15, 2.24], [0.9, 2.54], [0.53, 2.77], [0.05, 2.86]].map(([o, y]) => [W + o, y + N]);
    grupo(`${eid}-fachada-sur`, {...base, clase: 'observado', fuente: F.E5, que: 'Fachada sur del edificio 5: antepechos de tabique crema, cancel negro y parasoles curvos por vano'}, [
      ...canceleria({u0: 0, u1: L, v: W, d: 1, vanos, y0: N, pisos: 3, columnas: false, muro: 'crema', mod: 4}), ['c', 'acero', 0, W + 0.14, 0, 0.34, 0.34, H, [vanos + 1, bv]],
      ['p', 'domo', arco, 0.12, bv - 0.12, [vanos, bv, 3, N]],
      ['k', 'metal', 0.12, W + 0.1, N + 2.9, 0.12, W + 1.3, N + 1.95, 0.05, 0.05, [vanos, bv, 3, N]],
      ['q', 'crema', (pbA[0] + pbA[1]) / 2, W + 0.05, 0, pbA[1] - pbA[0], 2.1, 1], ['q', 'vidrio', (pbA[0] + pbA[1]) / 2, W + 0.05, 2.1, pbA[1] - pbA[0], 0.85, 1],
      ['q', 'crema', (pbB[0] + pbB[1]) / 2, W + 0.05, 0, pbB[1] - pbB[0], 2.1, 1], ['q', 'vidrio', (pbB[0] + pbB[1]) / 2, W + 0.05, 2.1, pbB[1] - pbB[0], 0.85, 1],
      ['q', 'acero', bv, W + 0.07, 2.1, 0.06, 0.85, 1, [(vanos - 2) * 3, bv / 3]],
      ['p', 'toldo', [[W + 0.1, 3.3], [W + 1.1, 2.95], [W + 1.1, 2.88], [W + 0.1, 3.2]], bv, L - bv],
    ]);
  }
  // Testeros: columna angosta del lado del pasillo (norte) y paño ancho, tres pisos sobre el pórtico.
  const pza = d => testero({u: d < 0 ? 0 : L, d, v0: 0.1, v1: W - 0.1, corte: 2.7, y0: N, filas: 3, mat: tab});
  const num = (u, d) => ['r', k, u + d * 0.32, d < 0 ? W - 1.7 : W - 1.7, H - 1.75, 1.3, 1.3, d < 0 ? Math.PI : 0, crema ? '#6f7478' : '#e4e5e2'];
  const marcoNum = (u, d) => [[0, 1.02], [0, -0.02]].map(([, y]) => ['c', 'metal', u + d * 0.2, W - 1.7, H - 1.75 + (y > 0 ? 1.3 : -0.05), 0.06, 1.7, 0.05]).concat([-0.85, 0.85].map(o => ['c', 'metal', u + d * 0.2, W - 1.7 + o, H - 1.8, 0.06, 0.05, 1.4]));
  grupo(`${eid}-testero-poniente`, {...base, clase: n === 2 ? 'observado' : 'analogia', fuente: n === 2 ? F.E2 : [F.E2, F.CR], que: `Testero poniente de tabique${crema ? ' crema' : ''} en tres filas y dos paños, con número ${k}, emblema y reflectores`}, [
    ...pza(-1), num(0, -1), ...marcoNum(0, -1), ...reflector(-0.1, 1.2, H + 0.1, -1), ...reflector(-0.1, W - 1.1, H + 0.1, -1),
    // Emblema: engrane con la palabra ESIME.
    ...rango(12, i => ['c', 'engrane', -0.2, 1.45 + Math.cos(i * Math.PI / 6) * 0.98, H - 1.6 + Math.sin(i * Math.PI / 6) * 0.98 - 0.12, 0.08, 0.26, 0.26]),
    ...rango(10, i => ['c', 'engrane', -0.2, 1.45 + (i - 4.5) * 0.17, H - 1.6 - Math.sqrt(0.92 - ((i - 4.5) * 0.17) ** 2), 0.07, 0.18, 2 * Math.sqrt(0.92 - ((i - 4.5) * 0.17) ** 2)]),
    ['r', 'ESIME', -0.27, 1.45, H - 1.35, 1.9, 0.5, Math.PI, '#1f7d68'],
    // Acceso de planta baja: cancel oscuro remetido con persianas verticales y puerta.
    ['c', 'vidrio', bv - 0.05, W / 2, 0.15, 0.08, W - 0.4, N - 0.45], ['c', 'acero', bv - 0.1, 0.4, 0.15, 0.08, 0.08, N - 0.4, [1, 0, 1, 0, 9, (W - 0.8) / 8]], ['c', 'acero', bv - 0.1, W / 2, 2.35, 0.08, W - 0.4, 0.1], ['c', 'plafon', bv - 0.1, W * 0.66, 0.2, 0.04, W * 0.5, 2.0],
    ['c', 'puerta', bv - 0.12, 1.9, 0.15, 0.06, 1.7, 2.2],
  ]);
  grupo(`${eid}-testero-oriente`, {...base, clase: n === 3 || n === 5 ? 'observado' : 'analogia', fuente: crema ? F.E5 : F.E3, que: `Testero oriente de tabique${crema ? ' crema' : ''} con número ${k} y pórtico en planta baja`}, [
    ...pza(1), num(L, 1), ...(crema ? marcoNum(L, 1) : []), ...reflector(L + 0.1, W - 0.9, H + 0.1, 1),
    ['c', tab, L - bv + 0.05, W * 0.62, 0, 0.1, W * 0.74, N - 0.12], ['c', 'puerta', L - bv + 0.12, 1.6, 0.15, 0.06, 1.6, 2.2], ['c', 'negro', L - bv + 0.13, W * 0.5, 1.2, 0.04, 1.2, 0.8, [1, 0, 1, 0, 2, 2.6]],
  ]);
  // Núcleos de escalera y sanitarios en el lado norte.
  const fn = P.fondoNucleo;
  P.nucleos.forEach(([a1, b1], i) => {
    const md = (a1 + b1) / 2;
    grupo(`${eid}-nucleo-${i ? 'oriente' : 'poniente'}`, {...base, clase: 'analogia', fuente: [F.CR, F.T('fig. 2.2'), F.Z2, F.Z3], que: 'Núcleo norte: escalera de dos tramos detrás de cancel y cuerpo de sanitarios de tabique, a la altura del edificio'}, [
      ['c', tab, (md + b1) / 2, -fn / 2, 0, b1 - md, fn, H], ['c', tab, a1 + 0.1, -fn / 2, 0, 0.2, fn, H], ['c', `azotea_${eid}`, md, -fn / 2, H, b1 - a1 + 0.2, fn + 0.1, 0.12],
      ...[a1, md, b1].map(u => ['c', 'acero', u, -fn, 0, 0.32, 0.34, H]), ['c', 'acero', md, -fn - 0.04, N - 0.25, b1 - a1, 0.24, 0.3, [1, 0, 4, N]], ['c', 'acero', b1 + 0.04, -fn / 2, N - 0.25, 0.2, fn, 0.3, [1, 0, 4, N]], ['c', 'acero', a1 - 0.04, -fn / 2, N - 0.25, 0.2, fn, 0.3, [1, 0, 4, N]],
      ['c', 'vidrioClaro', (a1 + md) / 2, -fn, N, md - a1 - 0.3, 0.06, 3 * N - 0.1], ['q', 'acero', a1 + (md - a1) / 4, -fn - 0.05, N, 0.07, 3 * N, -1, [3, (md - a1) / 4]], ['q', 'acero', (a1 + md) / 2, -fn - 0.05, N + 1.0, md - a1, 0.07, -1, [1, 0, 3, N]],
      ['c', 'vidrio', (md + b1) / 2, -fn - 0.02, 2.2, b1 - md - 1.4, 0.1, 0.6, [1, 0, 4, N]], ['c', 'puerta', b1 + 0.03, -1.6, 0.15, 0.08, 1.0, 2.15],
      ...escalera({u0: a1 + 0.25, u1: md - 0.1, v0: -fn + 0.2, v1: -0.1, pisos: 3}),
    ]);
  });
  // Anexo sur: un nivel alto con patios interiores.
  const [x0, x1, , y1] = P.anexo, h = 4.2, patios = n === 1 || n === 3 ? [[0.27, 0.36], [0.58, 0.67]] : n === 2 ? [] : [[0.24, 0.33]];
  const huecos = patios.map(([p0, p1]) => { const p = [x0 + (x1 - x0) * p0, x0 + (x1 - x0) * p1]; return [[p[0], W + 3.2], [p[1], W + 3.2], [p[1], y1 - 2.4], [p[0], y1 - 2.4]]; });
  const va = Math.round((x1 - x0) / 4.65), ba = (x1 - x0) / va, vl = 3, bl = (y1 - W) / vl;
  grupo(`${eid}-anexo`, {...base, clase: 'observado', fuente: [F.T('figs. 2.2 y 2.3'), F.CR], que: `Anexo sur bajo${patios.length ? ` con ${patios.length === 2 ? 'dos patios interiores' : 'patio interior'}` : ''}: antes subía a la altura de la barra`}, [
    ['s', 'techoAnexo', [[x0, W], [x1, W], [x1, y1], [x0, y1]], 0, h, huecos],
    ...huecos.flatMap(q => [['c', 'remate', (q[0][0] + q[1][0]) / 2, q[0][1], h, q[1][0] - q[0][0] + 0.4, 0.2, 0.3], ['c', 'remate', (q[0][0] + q[1][0]) / 2, q[2][1], h, q[1][0] - q[0][0] + 0.4, 0.2, 0.3], ['c', 'remate', q[0][0], (q[0][1] + q[2][1]) / 2, h, 0.2, q[2][1] - q[0][1], 0.3], ['c', 'remate', q[1][0], (q[0][1] + q[2][1]) / 2, h, 0.2, q[2][1] - q[0][1], 0.3],
      ['s', 'suelo', q, 0.05, 0.08], ['t', 'tronco', (q[0][0] + q[1][0]) / 2, (q[0][1] + q[2][1]) / 2, 0, 0.12, 0.08, 3.4, 6], ['t', 'seto', (q[0][0] + q[1][0]) / 2, (q[0][1] + q[2][1]) / 2, 3, 1.3, 0.5, 2.2, 7]]),
  ]);
  grupo(`${eid}-anexo-fachadas`, {...base, clase: 'analogia', fuente: [F.T('figs. 2.2 y 2.3'), tab === 'crema' ? F.E5 : F.E3], que: 'Muros de tabique del anexo con columnas de acero, ventana alta corrida, remate y puerta'}, [
    ['c', tab, (x0 + x1) / 2, y1 + 0.04, 0, x1 - x0, 0.1, h], ['c', 'vidrio', (x0 + x1) / 2, y1 + 0.08, 2.35, x1 - x0 - 0.4, 0.08, 1.1], ['c', 'acero', x0, y1 + 0.12, 0, 0.3, 0.28, h, [va + 1, ba]], ['q', 'acero', x0 + ba / 3, y1 + 0.13, 2.35, 0.06, 1.1, 1, [va * 3 - 1, ba / 3]],
    ...[[x0, -1], [x1, 1]].flatMap(([u, d]) => [['c', tab, u + d * 0.04, (W + y1) / 2, 0, 0.1, y1 - W, h], ['c', 'vidrio', u + d * 0.08, (W + y1) / 2, 2.35, 0.08, y1 - W - 0.4, 1.1], ['c', 'acero', u + d * 0.12, W + bl, 0, 0.28, 0.3, h, [1, 0, 1, 0, vl, bl]], ['c', 'acero', u + d * 0.1, (W + y1) / 2, h - 0.3, 0.2, y1 - W + 0.3, 0.42]]),
    ['c', 'acero', (x0 + x1) / 2, y1 + 0.1, h - 0.3, x1 - x0 + 0.4, 0.22, 0.42], ['c', 'puerta', x0 + ba * 2.5, y1 + 0.12, 0.15, 1.8, 0.08, 2.1], ['c', 'concreto', x0 + ba * 2.5, y1 + 1.2, 0, 2.6, 2.2, 0.15], ['c', 'losaTecho', x0 + ba * 2.5, y1 + 0.8, 2.45, 2.8, 1.5, 0.12],
  ]);
  // Azotea: tinacos, extractores y antena.
  grupo(`${eid}-azotea`, {...base, clase: 'ilustrativo', fuente: 'Equipo habitual de azotea; las fuentes no lo muestran', que: 'Tinacos sobre el núcleo de sanitarios, extractores, registros y antena'}, [
    ...P.nucleos.flatMap(([a1, b1]) => { const u = (a1 + b1 * 3) / 4; return [['c', 'concreto', u, -fn * 0.55, H + 0.1, 4, 1.6, 0.25], ['t', 'negro', u - 1.2, -fn * 0.55, H + 0.35, 0.6, 0.6, 1.3, 10, [3, 1.2]]]; }),
    ['t', 'metal', L * 0.2, W * 0.35, H + 0.1, 0.22, 0.28, 0.7, 8, [6, L * 0.12]], ['c', 'concreto', L * 0.14, W * 0.7, H + 0.1, 1.1, 1.1, 0.35, [5, L * 0.18]], ['t', 'metal', L * 0.97, 1, H, 0.03, 0.03, 4, 5],
  ]);
}
// Paneles solares del edificio 1 (ya registrados con Esri): se alinean con la barra; antes cruzaban la azotea en diagonal.
{
  const {M, W} = E[1];
  grupo('edificio-1-paneles', {marco: M, edificio: 'edificio-1', clase: 'observado', fuente: F.ESRI, que: 'Paneles solares alineados con la azotea del edificio 1'}, [
    ['c', 'metal', 5, 2.2, H + 0.1, 0.08, 0.08, 0.5, [12, 4, 1, 0, 3, 3]], ['p', 'panelSolar', [[1.3, H + 0.85], [3.2, H + 0.5], [3.2, H + 0.56], [1.3, H + 0.91]], 4, 5.9, [23, 2, 1, 0, 3, 3]], ['p', 'metal', [[1.27, H + 0.82], [3.24, H + 0.46], [3.24, H + 0.5], [1.27, H + 0.86]], 3.95, 50],
  ]);
}

// ---------- edificio Z ----------
const MZ = [...[0, 0], Math.atan2(-246.52, 44.02)];
const cortesZ = {1: [-92.3, -56.2, 8], 2: [-56.2, 14.6, 15], 3: [14.6, 87.9, 16], 4: [87.9, 164.5, 16]}, vP = 11.2, vO = 26.85; // v crece al oriente
const nucleosZ = {1: [-60.8, -56.2, 'paso'], 2: [-56.2, -50.4, 'esc', 9.8, 14.6], 3: [14.6, 20.8, 'esc', 82.8, 87.9], 4: [87.9, 94.55, 'esc', 155.2, 160.2]};
for (const [k, [u0, u1, vanos]] of Object.entries(cortesZ)) {
  const id = `edificio-z${k}`, n = +k, base = {marco: MZ, edificio: id}, b = (u1 - u0) / vanos, vN = 3.1;
  const paso = n === 1 ? [-60.8, -56.2] : nucleosZ[k].slice(3), mat = `azotea_${id}`, foto = {1: F.Z3, 2: F.Z2, 3: F.Z3, 4: F.Z4}[k];
  const [pa, pb] = [Math.max(u0, paso[0]), Math.min(u1, paso[1])], tramos = [[u0, pa], [pb, u1]].filter(([a, c]) => c - a > 0.5);
  grupo(`${id}-cuerpo`, {...base, clase: 'observado', fuente: [F.T('p. 39 y figs. 2.6 a 2.9'), F.DI, foto, F.OSM], que: 'Cuerpo de planta baja y tres pisos con paso peatonal techado que lo atraviesa'}, [
    ['s', mat, [[u0, vP], [u1, vP], [u1, vO], [u0, vO]], N, 3 * N], ...tramos.map(([a, c]) => ['c', 'muro', (a + c) / 2, (vP + vO) / 2, 0, c - a, vO - vP - 0.02, N]),
    ...[[vP, -1], [vO, 1]].map(([v, d]) => ['c', 'acero', (u0 + u1) / 2, v, H, u1 - u0, 0.24, 0.34]), ['c', 'concreto', u0 + 4, (vP + vO) / 2, H, 1.2, 1.2, 0.35, [Math.floor((u1 - u0) / 12), 12]],
    ['c', 'plafon', (pa + pb) / 2, (vN + vO) / 2, N - 0.12, pb - pa, vO - vN, 0.1], ['c', 'lampara', (pa + pb) / 2, vN + 2, N - 0.15, 0.5, 1.3, 0.04, [1, 0, 1, 0, 6, 4]], ['c', 'pisoNegro', (pa + pb) / 2, (vN + vO) / 2, 0, pb - pa, vO - vN, 0.18],
    ['w', 'amarillo', [[pb - 1.2, vN + 1.2], [pb - 1.2, vN + 3.2], [pb - 0.2, vN + 3.2]], 0.25, 0.19],
    ...[pa, pb].flatMap(u => [vN, vP, vO].map(v => ['c', 'acero', u, v, 0, 0.3, 0.34, N])),
  ]);
  grupo(`${id}-fachada-poniente`, {...base, clase: n === 1 ? 'analogia' : 'observado', fuente: foto, que: 'Cancelería corrida al poniente: antepecho de panel, montantes y perfiles oscuros'}, [
    ...canceleria({u0, u1, v: vP, d: -1, vanos, y0: N, pisos: 3, mod: 4, columnas: false}), ['c', 'acero', u0, vP - 0.14, N, 0.32, 0.32, 3 * N, [vanos + 1, b]],
    ...tramos.flatMap(([a, c]) => canceleria({u0: a, u1: c, v: vP, d: -1, vanos: Math.max(1, Math.round((c - a) / b)), mod: 4, pisos: 1})),
  ]);
  const toldo = [[vO + 0.12, 0.1], [vO + 1.25, -0.42], [vO + 1.25, -0.48], [vO + 0.12, 0.0]].map(([v, y]) => [v, y + N]);
  grupo(`${id}-fachada-oriente`, {...base, clase: 'observado', fuente: F.T('fig. 2.6 (fotografía)'), que: 'Fachada larga con parasoles inclinados claros en los cuatro niveles, dos por vano, y antepechos altos'}, [
    ...canceleria({u0, u1, v: vO, d: 1, vanos, y0: N, pisos: 3, mod: 4, columnas: false, panel: 1.45}), ['c', 'acero', u0, vO + 0.16, N, 0.34, 0.36, 3 * N, [vanos + 1, b]],
    ...tramos.flatMap(([a, c]) => canceleria({u0: a, u1: c, v: vO, d: 1, vanos: Math.max(1, Math.round((c - a) / b)), mod: 4, pisos: 1, panel: 1.45})),
    ['p', 'toldo', toldo, u0 + 0.2, u0 + b / 2 - 0.05, [vanos * 2, b / 2, 4, N]], ['k', 'acero', u0 + 0.2, vO + 0.1, N - 0.75, u0 + 0.2, vO + 1.2, N - 0.45, 0.04, 0.04, [vanos, b, 4, N]],
  ]);
  if (n > 1) {
    const [a1, b1] = nucleosZ[k];
    grupo(`${id}-escalera`, {...base, clase: 'observado', fuente: [foto, F.CR], que: `Núcleo de escalera con cancel, letrero «LABORATORIOS LIGEROS Z-${k}», pilastra de tabique y escalera de barandal blanco`}, [
      ['c', 'ladrillo', b1 - 0.1, (vN + vP) / 2, 0, 0.2, vP - vN, H], ['c', 'ladrillo', a1 + 0.1, (vN + vP) / 2, N, 0.2, vP - vN, 3 * N], ['c', 'ladrillo', a1 + 0.5, vN + 0.05, 0, 0.9, 0.2, H], ['c', mat, (a1 + b1) / 2, (vN + vP) / 2, H, b1 - a1 + 0.2, vP - vN + 0.1, 0.12],
      ['c', 'vidrioClaro', (a1 + b1) / 2 + 0.4, vN, 0.15, b1 - a1 - 1, 0.06, H - 0.4], ['q', 'acero', a1 + 1.0, vN - 0.05, 0, 0.08, H, -1, [5, (b1 - a1 - 1) / 4]], ['c', 'acero', (a1 + b1) / 2, vN - 0.03, N - 0.25, b1 - a1, 0.24, 0.3, [1, 0, 4, N]], ['c', 'acero', b1 + 0.03, (vN + vP) / 2, N - 0.25, 0.2, vP - vN, 0.3, [1, 0, 4, N]],
      // Acceso desde el paso: cancel con antepecho y puerta abierta.
      ['c', 'vidrioClaro', a1 + 0.02, (vN + vP) / 2 + 1, 0.95, 0.05, vP - vN - 2.6, 1.9], ['c', 'panel', a1 + 0.02, vP - 2, 0.15, 0.06, 3.4, 0.85], ['c', 'acero', a1, vN + 0.4, 0, 0.1, 0.1, N - 0.15, [1, 0, 1, 0, 6, (vP - vN - 0.6) / 5]], ['c', 'acero', a1, (vN + vP) / 2, 2.35, 0.1, vP - vN, 0.1],
      ['r', `LABORATORIOS\nLIGEROS Z-${k}`, a1 - 0.08, vN + 2.2, 2.5, 1.5, 0.6, Math.PI, '#174a3a', '#cfd6cf'],
      ...escalera({u0: a1 + 0.3, u1: b1 - 0.25, v0: vN + 0.2, v1: vP - 0.1, pisos: 3}),
    ]);
  }
  // Cuerpo sobre el paso, en el saliente poniente.
  grupo(`${id}-puente-paso`, {...base, clase: 'analogia', fuente: [foto, F.OSM], que: 'Cuerpo de tres pisos sobre el paso del saliente poniente'}, [
    ['c', 'ladrillo', (pa + pb) / 2, (vN + vP) / 2, N, pb - pa, vP - vN, 3 * N], ['c', mat, (pa + pb) / 2, (vN + vP) / 2, H, pb - pa + 0.2, vP - vN + 0.1, 0.12], ['c', 'vidrio', (pa + pb) / 2, vN - 0.03, N + 1.1, pb - pa - 1, 0.1, 1.6, [1, 0, 3, N]],
    ['c', 'acero', (pa + pb) / 2, vN - 0.05, N - 0.2, pb - pa, 0.24, 0.32, [1, 0, 4, N]], ['c', 'acero', pa, vN, N, 0.3, 0.3, 3 * N], ['c', 'acero', pa - 0.03, (vN + vP) / 2, N - 0.2, 0.2, vP - vN, 0.32, [1, 0, 4, N]],
  ]);
}
grupo('edificio-z1-testero-sur', {marco: MZ, edificio: 'edificio-z1', clase: 'observado', fuente: F.T('figs. 2.7 y 2.9'), que: 'Testero sur de Z: cuatro paños de tabique entre losas y columnas oscuras'}, [
  ...testero({u: -92.3, d: -1, v0: vP, v1: vO, corte: null, y0: 0, filas: 4, mat: 'ladrillo'}), ...reflector(-92.4, vP + 1, H + 0.1, -1), ['r', 'Z', -92.62, vO - 1.6, H - 1.7, 1.3, 1.3, Math.PI, '#e4e5e2']]);
grupo('edificio-z4-testero-norte', {marco: MZ, edificio: 'edificio-z4', clase: 'ilustrativo', fuente: 'En OSM el cuerpo continúa hacia ESIQIE; aquí se corta el modelo', que: 'Cierre neutro donde el modelo corta el edificio Z'}, [['c', 'muro', 164.55, (vP + vO) / 2, 0, 0.1, vO - vP, H], ['c', 'acero', 164.6, (vP + vO) / 2, N - 0.2, 0.12, vO - vP, 0.32, [1, 0, 4, N]]]);
grupo('edificio-z4-macetas', {marco: MZ, clase: 'observado', fuente: F.Z4, que: 'Maceta de barro con palma junto al acceso de Z-4'}, [
  ['t', 'barro', 82.2, 2.2, 0, 0.28, 0.4, 0.55, 10], ['t', 'yuca', 82.2, 2.2, 0.55, 0.9, 0.05, 1.5, 6]]);

// ---------- laboratorios pesados ----------
/** Nave de dientes de sierra: cada diente es alto al sur y baja hacia el norte. Marco: u al oriente, v al sur. */
function nave({u0, u1, v0, v1, dientes, bajo = 5.7, alto = 7.1, lados = true, techo = 'rojoTecho'}) {
  const t = (v1 - v0) / dientes, s = [];
  s.push(['p', 'naveLadrillo', [[v0, 0], [v0, bajo], [v0 + t, alto], [v0 + t, 0]], u0, u1, [1, 0, 1, 0, dientes, t]]);
  s.push(['p', techo, [[v0 - 0.05, bajo + 0.02], [v0 + t + 0.2, alto + 0.04], [v0 + t + 0.2, alto + 0.2], [v0 - 0.05, bajo + 0.18]], u0 - 0.25, u1 + 0.25, [1, 0, 1, 0, dientes, t]]);
  s.push(['c', 'vidrio', (u0 + u1) / 2, v0 + t + 0.03, bajo + 0.35, u1 - u0 - 1, 0.08, alto - bajo - 0.55, [1, 0, 1, 0, dientes, t]]);
  s.push(['q', 'acero', u0 + 3, v0 + t + 0.1, bajo + 0.35, 0.08, alto - bajo - 0.55, 1, [Math.floor((u1 - u0 - 3) / 3), 3, 1, 0, dientes, t]]);
  s.push(['p', 'cejaRoja', [[v0, bajo - 0.02], [v0 + t, alto - 0.02], [v0 + t, alto + 0.24], [v0, bajo + 0.24]], u0 - 0.32, u0 - 0.24, [2, u1 - u0 + 0.56, 1, 0, dientes, t]]);
  if (lados) for (const u of [u0 - 0.06, u1 + 0.06]) {
    s.push(['c', 'acero', u, v0, 0, 0.24, 0.34, bajo, [1, 0, 1, 0, dientes + 1, t]], ['c', 'acero', u, v0 + t, 0, 0.26, 0.34, alto, [1, 0, 1, 0, dientes, t]]);
    s.push(['p', 'acero', [[v0, bajo - 0.4], [v0 + t, alto - 0.4], [v0 + t, alto - 0.02], [v0, bajo - 0.02]], u - 0.1, u + 0.1, [1, 0, 1, 0, dientes, t]]);
    s.push(['t', 'blanco', u + Math.sign(u - (u0 + u1) / 2) * 0.2, v0 + 0.4, 0, 0.09, 0.09, bajo - 0.6, 6, [1, 0, 1, 0, dientes, t]]);
  }
  return s;
}
// Pesados 1: huella «Laboratorios ISISA» de OSM; el croquis la rotula LABORATORIOS PESADOS 1.
const p1 = abierta(via('168083468')), M1 = marcoDe([38.29, 100.96], [87.0, 109.83]), q1 = p1.map(p => aLocal(M1, p)), P1 = {u: Math.max(...q1.map(q => q[0])) - 0.4, v: Math.max(...q1.map(q => q[1])) - 0.3};
grupo('pesados-1-nave', {marco: M1, edificio: 'pesados-1', clase: 'observado', fuente: [F.P1, F.T('figs. 2.7 a 2.9'), F.CR, F.OSM], que: 'Nave de Pesados 1 con nueve dientes de sierra, muros de tabique, marcos de acero, bajadas de agua y ceja roja'}, nave({u0: 0, u1: P1.u, v0: 0, v1: P1.v, dientes: 9, techo: 'pardoTecho'}));
grupo('pesados-1-patio', {marco: M1, clase: 'observado', fuente: [F.P1, 'el lado oriente se dedujo de la sombra y del estacionamiento del croquis'], que: 'Patio de talleres: cobertizo, portón, malla ciclónica verde y letrero de Sistemas Automotrices'}, [
  ['c', 'muro', P1.u + 1.6, P1.v * 0.55, 0, 3, 16, 2.7], ['c', 'losaTecho', P1.u + 1.9, P1.v * 0.55, 2.75, 4, 17, 0.12], ['c', 'puerta', P1.u + 3.13, P1.v * 0.55 + 4, 0.05, 0.08, 3.2, 2.5], ['c', 'verdeMalla', P1.u + 3.7, P1.v * 0.55 - 8.2, 0, 0.1, 0.1, 2.75, [1, 0, 1, 0, 4, 5.46]], ['c', 'verdeMalla', P1.u + 3.7, P1.v * 0.55, 2.62, 0.1, 16.6, 0.12],
  // Dos paños laterales. Quedan libres los 9 m del portón entre −2.5 y +6.5.
  ...[[-14, -2.5, 4], [6.5, 14, 3]].flatMap(([desde, hasta, n]) => [
    ['t', 'verdeMalla', P1.u + 12, P1.v * 0.55 + desde, 0, 0.05, 0.05, 2.2, 6, [1, 0, 1, 0, n + 1, (hasta - desde) / n]],
    ['c', 'verdeMalla', P1.u + 12, P1.v * 0.55 + (desde + hasta) / 2, 2.1, 0.06, hasta - desde, 0.06],
    ['c', 'malla', P1.u + 12, P1.v * 0.55 + (desde + hasta) / 2, 0.05, 0.02, hasta - desde, 2.05],
  ]),
  ['c', 'verdeMalla', P1.u + 12, P1.v * 0.55 + 2, 2.6, 0.12, 9, 0.12], ['c', 'verdeMalla', P1.u + 12, P1.v * 0.55 - 2.5, 0, 0.12, 0.12, 2.7, [1, 0, 1, 0, 2, 9]],
  ['c', 'remate', P1.u + 12.1, P1.v * 0.55 - 5, 1.7, 0.05, 2.6, 1.7], ['r', 'TALLER PESADOS 1\nINGENIERIA EN\nSISTEMAS AUTOMOTRICES', P1.u + 12.16, P1.v * 0.55 - 5, 1.75, 2.5, 1.6, 0, '#1d6b45', '#eceae2'],
  ['s', 'asfalto', [[P1.u + 0.2, P1.v * 0.55 - 14], [P1.u + 11.6, P1.v * 0.55 - 14], [P1.u + 11.6, P1.v * 0.55 + 14], [P1.u + 0.2, P1.v * 0.55 + 14]], 0.1, 0],
]);
[[8, -9], [8.2, -5.5], [8, 8.5], [8.3, 11]].forEach(([u, v], i) => { const [x, z] = aMundo(M1, P1.u + u, P1.v * 0.55 + v); autos.push([x, z, M1[2] + 0.05 * i, [0, 0, 1, 5][i]]); });
grupo('pesados-1-accesos', {marco: M1, edificio: 'pesados-1', clase: 'ilustrativo', fuente: [F.CR, 'posición de puertas supuesta'], que: 'Portones y puertas de la nave con rótulo del edificio'}, [
  ['c', 'puerta', P1.u * 0.3, -0.1, 0.05, 4.4, 0.12, 3.6], ['c', 'puerta', P1.u * 0.7, P1.v + 0.1, 0.05, 4.4, 0.12, 3.6], ['c', 'puerta', -0.12, P1.v * 0.3, 0.1, 0.1, 1.8, 2.3, [1, 0, 1, 0, 2, P1.v * 0.4]], ['r', 'LABORATORIOS PESADOS 1', P1.u * 0.5, -0.22, 4.1, 12, 0.9, -Math.PI / 2, '#e4e5e2'], ['r', 'LABORATORIOS PESADOS 1', -0.3, P1.v * 0.5, 3.9, 12, 0.9, Math.PI, '#e4e5e2'],
]);

// Pesados 2 y 3: huella «Laboratorios Pesados». El croquis asigna a ESIME el tramo sur; el norte es de otra escuela.
const pp = abierta(via('293804734'));
const MP = [44.69, 78.42, Math.atan2(63.96 - 44.69, 42.09 + 78.42)], loc = p => aLocal(MP, p); // los muros largos van a 9.1° del norte
const uE = loc([88.39, 36.09])[0], vSur = Math.min(loc([44.69, 78.42])[1], loc([89.48, 88.27])[1]), v23 = loc([88.39, 36.09])[1], uE2 = loc([99.71, 38.06])[0], vFin = v23 - 35, uO = loc([100.01, 30.19])[0];
const oficinas = ({u, v0, v1, lado = 1}) => { // fachada de oficinas de dos niveles (fotos P2 y P3): vanos con cinco módulos y dos toldos claros
  const n = Math.round((v1 - v0) / 4.9), b = (v1 - v0) / n, s = [];
  for (const y of [0, 3.3]) s.push(['c', 'panel', u + 0.03, (v0 + v1) / 2, y + 0.1, 0.08, v1 - v0, 0.95], ['c', 'vidrio', u + 0.02, (v0 + v1) / 2, y + 1.05, 0.08, v1 - v0, 1.75], ['c', 'acero', u + 0.06, (v0 + v1) / 2, y + 1.0, 0.1, v1 - v0, 0.08], ['c', 'acero', u + 0.06, (v0 + v1) / 2, y + 2.8, 0.14, v1 - v0, 0.5], ['c', 'acero', u + 0.06, v0 + b / 5, y + 0.1, 0.07, 0.06, 2.75, [1, 0, 1, 0, n * 5 - 1, b / 5]]);
  for (const y of [0, 3.3]) for (let k = 0; k < n * 2; k++) { const c = v0 + b / 4 + k * b / 2, w = b / 4 - 0.08, e = u + 0.12; s.push(['s2', e, c, w, y + 3.05]); }
  s.push(['c', 'acero', u + 0.12, v0, 0, 0.3, 0.32, 6.9, [1, 0, 1, 0, n + 1, b]], ['c', 'cejaRoja', u + 0.05, (v0 + v1) / 2, 6.72, 0.3, v1 - v0 + 0.3, 0.16]);
  // toldo inclinado: barra ancha que baja hacia fuera
  return s.map(p => p[0] === 's2' ? ['k', 'toldo', p[1], p[2], p[4], p[1] + 1.0, p[2], p[4] - 0.55, p[3] * 2, 0.05] : p);
};
const MPs = {marco: MP, edificio: 'pesados'};
grupo('pesados-2-nave', {...MPs, clase: 'observado', fuente: [F.T('figs. 2.8 y 2.9'), F.CR, F.OSM], que: 'Nave de Pesados 2 en dientes de sierra con muros de tabique y marcos de acero'}, nave({u0: 0, u1: uE, v0: v23, v1: vSur, dientes: 7, techo: 'pardoTecho'}));
grupo('pesados-3-nave', {...MPs, clase: 'analogia', fuente: [F.CR, F.P1], que: 'Tramo de Pesados 3 al norte de Pesados 2, con la misma nave de dientes de sierra'}, nave({u0: 0, u1: uE, v0: vFin, v1: v23, dientes: 5}));
grupo('pesados-2-oficinas', {...MPs, clase: 'observado', fuente: [F.P2, F.CR], que: 'Frente oriente de Ingeniería Eléctrica: dos niveles de cancel, toldos inclinados, acceso y letrero'}, [
  ['s', 'pardoTecho', [[uE, v23], [uE2, v23], [uE2, vSur], [uE, vSur]], 0, 6.85], ...oficinas({u: uE2, v0: v23, v1: vSur}),
  ['c', 'negro', uE2 + 0.14, v23 + (vSur - v23) * 0.68, 0.1, 0.12, 2.6, 2.5], ['r', 'LABORATORIOS DE\nINGENIERÍA ELÉCTRICA', uE2 + 0.24, v23 + (vSur - v23) * 0.68, 2.62, 2.6, 0.5, 0, '#c9d2cf', '#22282b'],
  ['c', 'naveLadrillo', (uE + uE2) / 2, vSur + 0.03, 0, uE2 - uE, 0.12, 6.8], ['c', 'naveLadrillo', (uE + uE2) / 2, v23 - 0.03, 0, uE2 - uE, 0.12, 6.8],
]);
const vO0 = Math.max(vFin, loc([112.26, -40.5])[1]), vO1 = loc([100.01, 30.19])[1];
grupo('pesados-3-oficinas', {...MPs, clase: 'observado', fuente: [F.P3, F.CR], que: 'Frente de LABINTHAP: dos niveles de cancel con rejas, toldos inclinados y ceja roja'}, [
  ['s', 'rojoTecho', [[uE, vFin], [uO, vFin], [uO, vO1], [uE, vO1]], 0, 6.85], ...oficinas({u: uO, v0: vFin, v1: vO1}), ['c', 'metal', uO + 0.1, (vFin + vO1) / 2, 4.5, 0.03, vO1 - vFin, 0.04, [1, 0, 3, 0.45]], ['c', 'naveLadrillo', (uE + uO) / 2, vO1 + 0.03, 0, uO - uE, 0.12, 6.8],
]);
grupo('pesados-norte', {...MPs, clase: 'ilustrativo', fuente: ['OpenStreetMap (planta)', 'el croquis deja en blanco este tramo: no es de ESIME'], que: 'Tramo norte de la huella, neutro: pertenece a otra escuela'}, (() => {
  // Orden de la huella: se recorta por v = vFin entre el muro poniente y el oriente.
  const orden = pp.map(loc), i12 = orden.length, rec = [];
  for (let i = 0; i < i12; i++) { const a = orden[i], b = orden[(i + 1) % i12], da = a[1] < vFin, db = b[1] < vFin; if (da) rec.push(a); if (da !== db) { const t = (vFin - a[1]) / (b[1] - a[1]); rec.push([a[0] + (b[0] - a[0]) * t, vFin]); } }
  const s = [['s', 'rojoTecho', rec, 0, 6.8]];
  for (let v = Math.min(...rec.map(q => q[1])) + 8; v < vFin - 3; v += 8) { const us = []; rec.forEach((a, i) => { const b = rec[(i + 1) % rec.length]; if ((a[1] < v) !== (b[1] < v)) us.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); }); us.sort((x, y) => x - y); for (let i = 0; i + 1 < us.length; i += 2) s.push(['c', 'cejaRoja', (us[i] + us[i + 1]) / 2, v, 6.8, us[i + 1] - us[i] - 0.4, 0.25, 0.12]); }
  for (let i = 0; i < rec.length; i++) { const a = rec[i], b = rec[(i + 1) % rec.length]; if (Math.abs(a[1] - vFin) < 0.01 && Math.abs(b[1] - vFin) < 0.01) continue; s.push(['k', 'naveLadrillo', ...a, 0, ...b, 0, 0.16, 6.4], ['k', 'cejaRoja', ...a, 6.4, ...b, 6.4, 0.34, 0.5], ['k', 'vidrio', a[0] + (b[0] - a[0]) * 0.04, a[1] + (b[1] - a[1]) * 0.04, 3.9, a[0] + (b[0] - a[0]) * 0.96, a[1] + (b[1] - a[1]) * 0.96, 3.9, 0.24, 1.3]); const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 0; k <= n; k++) s.push(['c', 'acero', a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, 0, 0.36, 0.36, 6.5]); }
  return s;
})());
grupo('pesados-2-jardin', {marco: MP, clase: 'observado', fuente: F.P2, que: 'Jardín frente a Ingeniería Eléctrica: letrero, aisladores de alta tensión, yuca, cipreses, murete y andador de acceso'}, (() => {
  const v = v23 + (vSur - v23) * 0.68, u = uE2, s = [];
  s.push(['w', 'loseta', [[u + 0.3, v], [u + 13.4, v]], 3.2, 0.17], ['c', 'negro', u + 10, v - 6, 0.25, 0.25, 4.2, 1.2], ['r', 'LABORATORIOS DE\nINGENIERÍA ELÉCTRICA', u + 10.14, v - 6, 0.35, 4, 1, 0, '#cbb98c', '#1f2022']);
  s.push(['c', 'concreto', u + 5.5, v - 4, 0, 1.4, 1.4, 0.35], ['t', 'aislador', u + 5.5, v - 4, 0.35, 0.22, 0.22, 3.4, 10], ['t', 'aislador', u + 5.5, v - 4, 0.5, 0.36, 0.3, 0.09, 10, [1, 0, 26, 0.17]], ['t', 'aislador', u + 5.5, v - 4, 3.9, 0.3, 0.42, 1.6, 10]);
  s.push(['c', 'concreto', u + 6, v - 8, 0, 1.2, 1.2, 0.25, [1, 0, 1, 0, 3, -3.6]], ['t', 'aisladorGris', u + 6, v - 8, 0.25, 0.16, 0.16, 1.7, 8, [1, 0, 1, 0, 3, -3.6]], ['t', 'aisladorGris', u + 6, v - 8, 0.4, 0.26, 0.22, 0.07, 8, [1, 0, 10, 0.15, 3, -3.6]], ['c', 'aisladorGris', u + 6, v - 8, 1.95, 0.7, 0.7, 0.55, [1, 0, 1, 0, 3, -3.6]], ['t', 'aisladorGris', u + 6, v - 8, 2.5, 0.2, 0.2, 0.7, 8, [1, 0, 1, 0, 3, -3.6]]);
  s.push(['t', 'tronco', u + 4.2, v - 8.6, 0, 0.16, 0.12, 2.6, 6], ['t', 'yuca', u + 4.2, v - 8.6, 2.2, 0.25, 1.5, 1.3, 9], ['t', 'yuca', u + 4.2, v - 8.6, 3.4, 1.3, 0.02, 1.5, 9]);
  for (const dv of [3.2, 6.8]) s.push(['t', 'tronco', u + 6 + dv * 0.3, v + dv, 0, 0.35, 0.25, 3, 7], ['t', 'cipres', u + 6 + dv * 0.3, v + dv, 2.2, 1.7, 1.3, 3.5, 8], ['t', 'cipres', u + 6 + dv * 0.3, v + dv, 5.7, 1.3, 0.05, 4.2, 8]);
  s.push(['c', 'concreto', u + 13.6, v - 11.5, 0, 0.35, 19, 0.65], ['c', 'concreto', u + 13.6, v + 6, 0, 0.35, 8, 0.65], ['c', 'azul', u + 14.6, v, 0.12, 1.4, 3, 0.03], ['c', 'boteAzul', u + 9.5, v + 4, 0, 0.8, 0.8, 1.2]);
  return s;
})());
grupo('pesados-3-jardin', {marco: MP, clase: 'observado', fuente: F.P3, que: 'Jardín de LABINTHAP: letrero, mesa y bancos de tronco, arbustos y poste verde con luminaria tubular'}, (() => {
  const u = uO, v = (vFin + vO1) / 2, s = [];
  s.push(['c', 'negro', u + 9, v, 0.35, 0.15, 3.6, 1.2], ['c', 'negro', u + 9, v - 1.7, 0, 0.1, 0.1, 0.4, [1, 0, 1, 0, 2, 3.4]], ['r', 'LABORATORIO DE INGENIERIA\nTERMICA E HIDRAULICA APLICADA\nLABINTHAP  SEPI ESIME', u + 9.1, v, 0.4, 3.5, 1.1, 0, '#eceae2', '#1f2022']);
  s.push(['t', 'madera', u + 4, v + 5, 0, 0.35, 0.35, 0.7, 8], ['t', 'madera', u + 4, v + 5, 0.7, 0.8, 0.8, 0.12, 12], ['t', 'madera', u + 2.8, v + 5, 0, 0.27, 0.27, 0.45, 8, [2, 2.4]], ['t', 'madera', u + 4, v + 3.8, 0, 0.27, 0.27, 0.45, 8, [1, 0, 1, 0, 2, 2.4]]);
  s.push(['t', 'posteVerde', u + 8, v - 3.4, 0, 0.1, 0.1, 3.4, 8], ['t', 'lampara', u + 8, v - 3.4, 3.4, 0.11, 0.11, 1.5, 8], ['t', 'seto', u + 1.8, v - 6, 0, 0.9, 0.6, 1.3, 7, [1, 0, 1, 0, 4, 2.6]]);
  return s;
})());
{ // Letreros que conservan la nomenclatura del croquis en las naves
  grupo('pesados-2-rotulo', {...MPs, clase: 'analogia', fuente: [F.CR, F.P1], que: 'Rótulos de Pesados 2 y 3 en el muro poniente, según el croquis'}, [
    ['r', 'LABORATORIOS PESADOS 2', -0.35, (v23 + vSur) / 2, 3.9, 12, 0.9, Math.PI, '#e4e5e2'], ['r', 'LABORATORIOS PESADOS 3', -0.35, (vFin + v23) / 2, 3.9, 12, 0.9, Math.PI, '#e4e5e2'],
    ['c', 'puerta', -0.14, v23 + 9, 0.05, 0.1, 3.6, 3.4, [1, 0, 1, 0, 2, 26]], ['c', 'puerta', -0.14, vFin + 8, 0.05, 0.1, 3.6, 3.4], ['c', 'puerta', uE * 0.5, vSur + 0.12, 0.05, 4.4, 0.1, 3.6],
  ]);
}

// ---------- UDI, LaNTA, cafeterías y DAE ----------
{ // UDI: huella «La Isla» de OSM; el croquis la rotula UDI (la tesis, IS)
  const p = abierta(via('293884317')), M = marcoDe([-20.1, 143.21], [3.55, 147.87]), q = p.map(x => aLocal(M, x)), L = Math.max(...q.map(x => x[0])), W = Math.max(...q.map(x => x[1])), h = 4;
  grupo('udi-cuerpo', {marco: M, edificio: 'udi', clase: 'observado', fuente: [F.CR, F.T('fig. 2.8 («IS»)'), F.OSM], que: 'Unidad de Informática: volumen bajo cuadrado en su huella de OSM'}, [['s', 'rojoTecho', [[0, 0], [L, 0], [L, W], [0, W]], 0, h], ['c', 'acero', L / 2, 0, h - 0.3, L + 0.4, 0.3, 0.5], ['c', 'acero', L / 2, W, h - 0.3, L + 0.4, 0.3, 0.5], ['c', 'acero', 0, W / 2, h - 0.3, 0.3, W, 0.5], ['c', 'acero', L, W / 2, h - 0.3, 0.3, W, 0.5]]);
  const n = 5, b = L / n, bw = W / n, S = [];
  for (const [v, d] of [[0, -1], [W, 1]]) S.push(['c', 'ladrillo', L / 2, v + d * 0.03, 0, L, 0.1, h - 0.3], ['c', 'vidrio', L / 2, v + d * 0.07, 1.2, L - 0.6, 0.08, 1.8], ['c', 'acero', 0, v + d * 0.1, 0, 0.3, 0.28, h - 0.2, [n + 1, b]], ['q', 'acero', b / 4, v + d * 0.12, 1.2, 0.06, 1.8, d, [n * 4 - 1, b / 4]]);
  for (const [u, d] of [[0, -1], [L, 1]]) S.push(['c', 'ladrillo', u + d * 0.03, W / 2, 0, 0.1, W, h - 0.3], ['c', 'vidrio', u + d * 0.07, W / 2, 1.2, 0.08, W - 0.6, 1.8], ['c', 'acero', u + d * 0.1, 0, 0, 0.28, 0.3, h - 0.2, [1, 0, 1, 0, n + 1, bw]], ['c', 'acero', u + d * 0.1, bw / 4, 1.2, 0.05, 0.06, 1.8, [1, 0, 1, 0, n * 4 - 1, bw / 4]]);
  grupo('udi-fachadas', {marco: M, edificio: 'udi', clase: 'ilustrativo', fuente: 'Sin foto de fachada; se usa el lenguaje de los edificios vecinos', que: 'Fachadas, acceso con marquesina y rótulo UDI'}, [...S, ['c', 'puerta', L + 0.16, W / 2, 0.1, 0.1, 2.2, 2.4], ['c', 'losaTecho', L + 1.2, W / 2, 2.7, 2.4, 4, 0.15], ['t', 'acero', L + 2.2, W / 2 - 1.8, 0, 0.07, 0.07, 2.7, 6, [1, 0, 1, 0, 2, 3.6]], ['r', 'UNIDAD DE INFORMÁTICA', L + 0.3, W / 2, 3.05, 7, 0.55, 0, '#e4e5e2'], ['t', 'metal', 4, 4, h, 0.25, 0.3, 0.7, 8, [3, 7]], ['c', 'metal', 6, W * 0.7, h, 1.5, 1.1, 0.9, [3, 5]]]);
}
{ // LaNTA: posición y planta ya registradas con Esri como «anexo central»; el croquis la rotula LANTA
  const M = marcoDe([36.71, -8.31], [54.48, -5.44]), L = 18, W = 20.01, h = 6.8, S = [];
  for (const [v, d] of [[0, -1], [W, 1]]) S.push(...canceleria({u0: 0, u1: L, v: v + d * 0.06, d, vanos: 4, pisos: 2, mod: 4}));
  grupo('lanta-fachadas', {marco: M, clase: 'ilustrativo', fuente: [F.CR, 'sin foto de fachada'], que: 'LaNTA: cancelería, acceso, rótulo y antenas de azotea'}, [...S, ['r', 'LaNTA', L + 0.12, W / 2, 5.3, 4.5, 1.1, 0, '#23456b'], ['c', 'puerta', L + 0.1, W / 2, 0.1, 0.1, 2.2, 2.4], ['c', 'losaTecho', L + 1, W / 2, 2.8, 2, 4, 0.14], ['t', 'metal', 4, 5, h, 0.05, 0.04, 5, 6, [2, 9]], ['t', 'blanco', 7, 12, h + 0.8, 0.1, 0.9, 0.35, 12, [2, 5]], ['t', 'metal', 7, 12, h, 0.08, 0.08, 0.9, 6, [2, 5]], ['k', 'metal', 4, 5, h + 4, 13, 5, h + 4, 0.04, 0.04]]);
}
const cafes = {'cafeteria-2': '293884321', 'cafeteria-3': '293884324', 'cafeteria-4': '293884326'};
for (const [id, w] of Object.entries(cafes)) {
  const p = abierta(via(w)), c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), M = [...c, 0.18], q = p.map(x => aLocal(M, x)), h = 3.5, S = [];
  const s = Math.sign(q.reduce((t, a, i) => { const b = q[(i + 1) % q.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0));
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2) continue; const n = [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l], f = (t, o) => [a[0] + (b[0] - a[0]) * t + n[0] * o, a[1] + (b[1] - a[1]) * t + n[1] * o];
    S.push(['k', 'panel', ...f(0, 0.03), 0, ...f(1, 0.03), 0, 0.1, 1.05], ['k', 'vidrio', ...f(0.06, 0.04), 1.1, ...f(0.94, 0.04), 1.1, 0.1, 1.7], ['k', 'concreto', ...f(0.1, 0.3), 1.05, ...f(0.9, 0.3), 1.05, 0.5, 0.08], ['k', 'toldo', ...f(0.05, 0.75), 2.75, ...f(0.95, 0.75), 2.75, 1.4, 0.08], ['k', 'acero', ...f(0, 0.05), h - 0.35, ...f(1, 0.05), h - 0.35, 0.26, 0.5]);
    for (const t of [0, 1]) S.push(['c', 'acero', ...f(t, 0.05), 0, 0.22, 0.22, h]);
  }
  grupo(`${id}-cuerpo`, {marco: M, edificio: id, clase: 'observado', fuente: [F.OSM, F.CR], que: `Volumen de la ${id.replace('cafeteria-', 'cafetería ')} en su huella`}, [['s', `azotea_${id}`, q, 0, h]]);
  const R = Math.max(...q.map(x => Math.hypot(...x))) + 3, mesas = [];
  // Velaria de cuatro aguas: el faldón va en el marco de la cafetería y el cono de cuatro lados en uno girado 45°, para que queden alineados.
  const faldon = (u, v, l, y, mat = 'carpa') => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i, e) => { const [c, d] = e[(i + 1) % 4]; return ['k', mat, u + a * l / 2, v + b * l / 2, y - 0.3, u + c * l / 2, v + d * l / 2, y - 0.3, 0.06, 0.3]; });
  const conos = l => { const G = [M[0], M[1], M[2] + Math.PI / 4]; grupo(`${id}-velarias`, {marco: G, clase: 'observado', fuente: [F.V, 'tamaño y altura estimados'], que: 'Velarias blancas de cuatro aguas'}, l.map(([u, v, a, y, alto]) => ['t', 'carpa', ...aLocal(G, aMundo(M, u, v)), y, a * 0.707, 0.12, alto, 4])); };
  const postes = (u, v, a, b, y) => ['c', 'acero', u - a / 2, v - b / 2, 0, 0.14, 0.14, y, [2, a, 1, 0, 2, b]];
  if (id === 'cafeteria-2') grupo(`${id}-cubiertas`, {marco: M, clase: 'observado', fuente: [F.V, 'tamaño y altura estimados'], que: 'Velaria blanca sobre el techo rojo, cobertizo azulado al poniente, toldo claro al sur y carpa pequeña al oriente'}, [...faldon(-3.6, -1.4, 9, h + 0.35), ['c', 'chapaAzul', -12.4, -1.5, 2.85, 4.8, 10, 0.12], postes(-12.4, -1.5, 4.4, 9.6, 2.85), ['c', 'carpa', -4.2, 6.9, 2.9, 7, 3.4, 0.1], postes(-4.2, 7, 6.6, 3, 2.9), ...faldon(10.4, 4.2, 5.2, 3.2), postes(10.4, 4.2, 5, 5, 3)]), conos([[-3.6, -1.4, 9, h + 0.35, 2], [10.4, 4.2, 5.2, 3.2, 1.1]]);
  if (id === 'cafeteria-3') { const [ua, ub, va, vb] = [-8.6, 9.6, -7.6, 11.2]; grupo(`${id}-cubiertas`, {marco: M, clase: 'observado', fuente: [F.V, 'tamaño y altura estimados'], que: 'Techo rojo plano, más grande que el cuerpo, con una velaria blanca de cuatro aguas encima'}, [['c', 'losaRoja', (ua + ub) / 2, (va + vb) / 2, 3.56, ub - ua, vb - va, 0.2], postes((ua + ub) / 2, (va + vb) / 2, ub - ua - 0.5, vb - va - 0.5, 3.5), ...faldon(-2.2, -0.6, 10.4, 4.1)]); conos([[-2.2, -0.6, 10.4, 4.1, 2.1]]); }
  for (let k = 0; k < 7; k++) { const a = -0.4 + k * 0.62, u = Math.cos(a) * R, v = Math.sin(a) * R; mesas.push(['t', 'metal', u, v, 0, 0.05, 0.05, 2.4, 6], ['t', k % 2 ? 'sombrilla' : 'sombrillaClara', u, v, 2.15, 1.45, 0.04, 0.6, 8], ['t', 'blanco', u, v, 0.7, 0.5, 0.5, 0.05, 10], ...[[0.85, 0], [-0.85, 0], [0, 0.85], [0, -0.85]].map(([x, y]) => ['c', 'metal', u + x, v + y, 0, 0.4, 0.4, 0.45])); }
  grupo(`${id}-terraza`, {marco: M, clase: 'ilustrativo', fuente: 'Sin foto; el croquis sólo dibuja su plancha', que: 'Barras, toldos, rótulo y mesas con sombrilla'}, [...S, ['r', id.replace('cafeteria-', 'CAFETERÍA '), 0, Math.max(...q.map(x => x[1])) + 1.55, 2.95, 4.5, 0.55, Math.PI / 2, '#741d3c', '#efe9da'], ['t', 'metal', 1, 0, h, 0.3, 0.38, 1.1, 8, [2, -3]], ...mesas]);
  const piso = {'cafeteria-2': [-23, 18, -14.5, 13], 'cafeteria-3': [-19, 20, -11.5, 14.5]}[id];
  if (piso) { const [a, b, c2, d] = piso; grupo(`${id}-explanada`, {marco: M, clase: 'observado', fuente: [F.V, 'contorno estimado'], que: 'Piso de concreto gris alrededor de la cafetería, con luminarias blancas de cuatro brazos'}, [['s', 'pisoPatio', [[a, c2], [b, c2], [b, d], [a, d]], 0.05, 0.06],
    ...[[a + 4, 1], [b - 5, 2.5]].flatMap(([u, v]) => [['t', 'blanco', u, v, 0, 0.09, 0.07, 6, 8], ['c', 'blanco', u, v, 5.95, 2.2, 0.09, 0.09], ['c', 'blanco', u, v, 5.95, 0.09, 2.2, 0.09], ['c', 'lampara', u - 1, v, 5.85, 0.4, 0.4, 0.1, [2, 2]], ['c', 'lampara', u, v - 1, 5.85, 0.4, 0.4, 0.1, [1, 0, 1, 0, 2, 2]]])]);
    for (const [u, v] of [[a + 9, c2 + 7], [a + 9, 4], [b - 8, c2 + 7], [b - 8, 4]]) { const [x, z] = aMundo(M, u, v); claros.push([x - 7, z - 7, x + 7, z + 7]); } }
  const cl = R + 1.6; claros.push([c[0] - cl, c[1] - cl, c[0] + cl, c[1] + cl]);
}
{ // DAE: referencia, no es de ESIME
  const p = abierta(via('293807729')), S = [], s = Math.sign(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0));
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 4) continue; const n = [s * (b[1] - a[1]) / l, -s * (b[0] - a[0]) / l], k = Math.max(1, Math.round(l / 4.6)); for (let j = 0; j <= k; j++) S.push(['c', 'concreto', a[0] + (b[0] - a[0]) * j / k + n[0] * 0.18, a[1] + (b[1] - a[1]) * j / k + n[1] * 0.18, 0, 0.4, 0.4, 6.9]); S.push(['k', 'remate', a[0] + n[0] * 0.5, a[1] + n[1] * 0.5, 3.2, b[0] + n[0] * 0.5, b[1] + n[1] * 0.5, 3.2, 0.9, 0.14]); }
  const M = marcoDe([104.01, 151.51], [157.83, 161.79]);
  grupo('dae-fachadas', {clase: 'ilustrativo', fuente: ['OpenStreetMap (planta)', 'edificio de referencia; no es de ESIME'], que: 'Columnas, volado de entrepiso y rótulo de la DAE'}, S);
  grupo('dae-rotulo', {marco: M, clase: 'ilustrativo', fuente: F.CR, que: 'Rótulo de la DAE'}, [['r', 'DIRECCIÓN DE ADMINISTRACIÓN ESCOLAR', 27, -3.0, 2.98, 7, 0.42, -Math.PI / 2, '#741d3c', '#efe9da'], ['c', 'losaTecho', 27, -1.6, 2.8, 7, 2.6, 0.18], ['c', 'acero', 24, -2.7, 0, 0.18, 0.18, 2.8, [2, 6]], ['c', 'vidrio', 27, -0.12, 0.1, 5, 0.1, 2.6], ['t', 'metal', 38, -5, 0, 0.07, 0.05, 9, 8]]);
}

// ---------- andadores ----------
const maq = JSON.parse(await fs.readFile(path.join(aqui, 'maqueta.json'), 'utf8')), predio = maq.predio;
const espinaPte = via('293890213').filter(p => p[1] > -200 && p[1] < 165), techo = {clase: 'observado', fuente: [F.V, F.E2, F.E5, F.T('p. 38 y fig. 2.8'), F.CR, F.OSM]};
espinaPte.unshift([-116.4, -196]); espinaPte.push([-180.2, 168]);
const cortar = (pts, n) => { const r = []; for (let i = 0; i < pts.length - 1; i += n) r.push(pts.slice(i, i + n + 1)); return r; };
const nombresPte = ['norte', 'centro-norte', 'centro-sur', 'sur'];
cortar(espinaPte, 3).forEach((t, i) => grupo(`andador-techado-poniente-${nombresPte[i] ?? i}`, {...techo, que: 'Andador techado que une los testeros ponientes de los edificios 1 a 5'}, techado(t, {})));
const enlaces = {
  'edificio-1-poniente': [[-155.6, 113.4], [-170.22, 111.19]], 'edificio-2-poniente': [[-139.5, 41.9], [-157.52, 38.73]], 'edificio-3-poniente': [[-129.2, -26.4], [-145.43, -29.64]], 'edificio-4-poniente': [[-116.2, -99.9], [-132.53, -102.96]], 'edificio-5-poniente': [[-101, -171], [-119.92, -174.56]],
  'edificio-2-z2': [[-34.9, 59.82], [-28.83, 59.43], [-7.5, 58.1]], 'edificio-3-z3': [[-21.6, -10.02], [-16.09, -10.43], [5.1, -12.1]], 'edificio-4-z4': [[-9.8, -81.42], [-3.09, -81.79], [18.2, -82.9]], 'edificio-5-z': [[5, -154.4], [10.93, -157.2], [30.6, -155.2]],
  // Ramal del edificio 1 al extremo sur de Z (OSM 293885751 y 293885752).
  'edificio-1-z': [[-46.5, 127.6], ...via('293885751').slice(0, 2), via('293885752').at(-1)],
};
for (const [k, p] of Object.entries(enlaces)) grupo(`andador-techado-${k}`, {...techo, que: 'Tramo techado entre el testero y el andador o el edificio Z'}, techado(p, {ancho: 2.6, y: 2.68}));
{ // Paso de cubierta blanca que sale de Pesados 1 hacia la DAE, sobre el primer tramo del andador de OSM
  const [a, b] = via('293890242'); grupo('andador-techado-pesados-1-dae', {clase: 'observado', fuente: [F.V, F.OSM], que: 'Paso con cubierta blanca entre Pesados 1 y la DAE'}, techado([a, b], {ancho: 2.2, y: 2.7, losa: 'losaTecho'})); enlaces['pesados-1-dae'] = [a, b]; }
// Suelo del tramo de andador que corre fuera del polígono de trabajo, dentro del encuadre del plano.
{ const bx = z => -129.6 + (z + 194.81) * (-39.87 / 361.79), px = z => { for (let i = 1; i < espinaPte.length; i++) if (z <= espinaPte[i][1]) { const [a, b] = [espinaPte[i - 1], espinaPte[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return espinaPte.at(-1)[0]; };
  const zs = [-24, 0, 38, 63, 111, 138, 166.9]; grupo('suelo-andador-poniente', {clase: 'observado', fuente: [F.OSM, F.CR], que: 'Franja de jardín bajo el andador poniente, que antes quedaba cortado por el borde del modelo'}, [['s', 'suelo', [...zs.map(z => [bx(z) + 0.3, z]), ...[...zs].reverse().map(z => [Math.min(bx(z), px(z) - 3.4), z])], 0, 0.01]]); }
// Pavimento de loseta y guarnición sobre todos los andadores de OSM del predio.
const pasos = maq.caminos.filter(c => c.tipo === 'peatonal' && c.osm !== 'way/293890213' && Math.hypot(c.puntos[0][0] - c.puntos.at(-1)[0], c.puntos[0][1] - c.puntos.at(-1)[1]) > 3);
pasos.forEach((c, i) => {
  const ancho = c.osm === 'way/293885750' ? 4.2 : 2.6, pts = c.puntos;
  grupo(`andador-${c.osm.split('/')[1]}${pasos.filter((x, j) => x.osm === c.osm && j < i).length || ''}`, {clase: 'observado', fuente: [F.OSM, F.CR, F.T('fig. 2.6 (losas)')], que: 'Andador con pavimento de losas y guarnición'}, [['w', 'guarnicion', pts, ancho + 0.36, 0.142 + (i % 6) * 0.001], ['w', 'loseta', pts, ancho, 0.15 + (i % 9) * 0.0012]]);
});

{ // Azotea de Z1: domo blanco, franja rojiza y mástiles
  const y = H + 0.12, r = [2.0, 2.4, 2.3, 1.7, 0.5]; grupo('edificio-z1-domo', {marco: [7.6, 75, 0.177], edificio: 'edificio-z1', clase: 'observado', fuente: [F.V, 'tamaño y altura estimados'], que: 'Domo blanco, franja rojiza y mástiles en la azotea de Z1'}, [
    ['c', 'concreto', 0, 0, y, 2.6, 2.6, 0.7], ...[0, 1, 2, 3].map(i => ['t', 'carpa', 0, 0, y + 0.7 + i * 1.1, r[i], r[i + 1], 1.1, 16]), ['c', 'losaRoja', -4.2, 0, y, 2.6, 21, 0.06], ['t', 'metal', -6.4, 3, y, 0.05, 0.04, 3.2, 6, [2, 4.4, 1, 0, 3, 2.6]]]);
}

// ---------- mobiliario ----------
{ // Frente poniente del edificio 2: botes y rack de bicicletas
  const {M, W} = E[2]; grupo('edificio-2-frente', {marco: M, clase: 'observado', fuente: F.E2, que: 'Rack con bicicletas, botes de separación y murete en el acceso poniente del edificio 2'}, [
    ['c', 'metal', 2.2, W * 0.55, 0.75, 0.05, 6, 0.05], ['c', 'metal', 2.2, W * 0.28, 0.17, 0.05, 0.05, 0.6, [1, 0, 1, 0, 13, 0.5]],
    ...rango(5, i => i).flatMap(i => { const v = W * 0.32 + i * 1.15; return [['k', i % 2 ? 'cejaRoja' : 'boteAzul', 1.3, v, 0.6, 2.2, v, 0.95, 0.04, 0.05], ['k', i % 2 ? 'cejaRoja' : 'boteAzul', 1.75, v, 0.5, 1.4, v, 1.0, 0.04, 0.05], ['c', 'negro', 1.25, v, 0.17, 0.62, 0.04, 0.62, [2, 1.0]], ['c', 'negro', 1.4, v, 1.0, 0.24, 0.12, 0.05]]; }),
    ['c', 'bote', 0.9, 1.4, 0.17, 0.6, 0.6, 1.1], ['c', 'boteAzul', 0.9, 2.05, 0.17, 0.6, 0.6, 1.1], ['c', 'cejaRoja', 1.2, W - 0.9, 0.17, 1.6, 0.6, 2.3],
  ]);
}
{ // Luminarias de poste vino (E3 y E5) y tubulares
  const L = (u, v) => [['t', 'posteVino', u, v, 0, 0.11, 0.08, 7, 8], ['c', 'negro', u - 0.55, v, 6.95, 1.1, 0.3, 0.08], ['c', 'negro', u + 0.55, v, 6.95, 1.1, 0.3, 0.08], ['c', 'lampara', u, v, 6.9, 2, 0.24, 0.05]];
  for (const k of [1, 2, 3, 4, 5]) { const {M, L: l, W} = E[k]; grupo(`luminarias-edificio-${k}`, {marco: M, clase: k === 3 || k === 5 ? 'observado' : 'analogia', fuente: [F.E3, F.E5], que: 'Luminarias de poste vino junto a los testeros'}, [...L(l + 4.5, W + 2.5), ...L(l * 0.62, W + 7), ...L(-4, W + 3)]); }
}
{ // Jardín al oriente de Z (fig. 2.6): bancas blancas, registros en el césped y setos bajos
  const S = [], v = vO + 9; for (let u = -84; u < 150; u += 13) S.push(['c', 'blanco', u, v + 3.4, 0.42, 1.9, 0.5, 0.08], ['c', 'blanco', u, v + 3.62, 0.5, 1.9, 0.07, 0.42], ['c', 'concreto', u - 0.7, v + 3.4, 0, 0.12, 0.45, 0.42, [2, 1.4]]);
  for (let u = -88; u < 150; u += 17) S.push(['c', 'concreto', u, vO + 4.2, 0, 1.1, 0.8, 0.09], ['c', 'concreto', u + 5, vO + 6.2, 0, 0.8, 0.8, 0.09]);
  grupo('jardin-oriente-z', {marco: MZ, clase: 'observado', fuente: F.T('fig. 2.6 (fotografía)'), que: 'Césped al oriente de Z con bancas blancas y tapas de registro'}, S);
}
{ // Jardines entre edificios: setos en el borde de los paños de césped del croquis
  for (const [n, m] of [[1, 2], [2, 3], [3, 4], [4, 5]]) {
    const {M, L} = E[n], S = [], fn = E[n].fondoNucleo;
    S.push(['c', 'seto', 12, -4, 0, 18, 0.8, 0.75], ['c', 'seto', 44, -2.2, 0, 18, 0.8, 0.75], ['c', 'seto', 63, -2.2, 0, 9, 0.8, 0.75], ['c', 'seto', L - 11, -2.2, 0, 17, 0.8, 0.75]);
    for (const u of [40, 52, 64, 92]) S.push(['c', 'concreto', u, -fn - 6, 0.36, 2, 0.5, 0.1], ['c', 'concreto', u - 0.7, -fn - 6, 0, 0.25, 0.45, 0.36, [2, 1.4]]);
    S.push(['t', 'concreto', 70, -fn - 9, 0, 0.3, 0.3, 0.7, 8, [2, 18]], ['t', 'concreto', 70, -fn - 9, 0.7, 0.75, 0.75, 0.1, 12, [2, 18]], ['t', 'concreto', 68.8, -fn - 9, 0, 0.25, 0.25, 0.45, 8, [2, 2.4]], ['t', 'concreto', 86.8, -fn - 9, 0, 0.25, 0.25, 0.45, 8, [2, 2.4]]);
    grupo(`patio-${n}-${m}`, {marco: M, clase: 'ilustrativo', fuente: ['paños de césped del croquis', 'posición del mobiliario supuesta'], que: `Setos, bancas y mesas de concreto en el patio entre los edificios ${n} y ${m}`}, S);
  }
}
{ // Patio norte: seis módulos blancos con techo de lámina a dos aguas. La planta ya estaba registrada con Esri; muros y ventanas supuestos.
  const S = [], M = [-24.88, -152.78, 0.15], l = 8.6;
  for (const [x, z] of [[-29.95, -149], [-17.95, -147], [-5.95, -145], [-31.95, -137], [-19.95, -135], [-7.95, -133]]) {
    const [u, v] = aLocal(M, [x, z]);
    S.push(['c', 'panel', u, v, 0, l, l, 3.35], ...dosAguas({u0: u - l / 2, u1: u + l / 2, v0: v - l / 2, v1: v + l / 2}, {bajo: 3.42, alto: 4.5, techo: 'lamina', nervio: 'laminaNervio', muro: 'panel', vuelo: 0.25, paso: 0.95}));
    for (const d of [-1, 1]) S.push(['c', 'vidrio', u + 0.9, v + d * (l / 2 + 0.03), 1.1, l - 2.6, 0.08, 1.2], ['c', 'acero', u, v + d * (l / 2 + 0.04), 3.1, l, 0.1, 0.2]);
    S.push(['c', 'puerta', u - l / 2 + 1, v + l / 2 + 0.05, 0.05, 1.05, 0.1, 2.2]);
  }
  grupo('patio-norte-modulos', {marco: M, clase: 'observado', fuente: [F.V, F.ESRI, 'altura, muros y ventanas supuestos'], que: 'Seis módulos blancos con techo de lámina a dos aguas en el patio norte'}, S);
}
{ // Patio al sur del edificio 1: losas de concreto con juntas, purificadora de agua, seto y monolito con el escudo
  const M = [-86.8, 133.71, Math.atan2(6.87, 45.48)], L = 45.9, W = 25.9;
  grupo('patio-sur-juntas', {marco: M, clase: 'observado', fuente: [F.V, 'separación de juntas estimada'], que: 'Juntas entre las losas de concreto del patio; no son canchas'}, [['c', 'junta', L / 2, 1.6, 0.06, L, 0.05, 0.05, [1, 0, 1, 0, 9, 2.9]], ['c', 'junta', 1.5, W / 2, 0.06, 0.05, W, 0.05, [16, 2.9]]]);
  grupo('patio-sur-purificadora', {marco: M, clase: 'observado', fuente: [F.V, 'medidas y altura estimadas'], que: 'Caseta blanca de la purificadora de agua sobre su plancha clara'}, [['c', 'concreto', 24, 17.2, 0.08, 7.4, 13, 0.14], ['c', 'panel', 24, 17.5, 0.2, 4.4, 6.2, 2.8], ['c', 'remate', 24, 17.5, 3, 4.8, 6.6, 0.18], ['c', 'puerta', 24, 14.36, 0.2, 1, 0.1, 2.1], ['r', 'PURIFICADORA', 24, 14.3, 2.65, 2.6, 0.32, -Math.PI / 2, '#23456b']]);
  const u = 38, v = 17.6, rel = (a, b, y, h) => ['c', 'bronce', u + 0.36, v + a, y, 0.16, b, h];
  grupo('patio-sur-monolito', {marco: M, clase: 'observado', fuente: ['Fotos de prensa del edificio 1 vistas en Bing, sólo para mirar', F.V, 'lugar y medidas estimados; el escudo se resume en un relieve'], que: 'Monolito blanco con marco de mosaico verde y relieve de bronce, junto al seto'}, [
    ['c', 'monolito', u, v, 0, 0.6, 3.3, 5.2], ['c', 'mosaicoVerde', u + 0.02, v - 1.55, 0, 0.62, 0.32, 5.2, [1, 0, 1, 0, 2, 3.1]], ['c', 'mosaicoVerde', u + 0.02, v, 4.9, 0.62, 3.42, 0.32],
    rel(0, 1.2, 1.9, 0.7), rel(0, 0.9, 2.6, 0.5), rel(0, 1.15, 3.1, 0.35), rel(-0.3, 0.3, 3.45, 0.75), rel(0.12, 0.35, 3.45, 0.55), rel(0, 0.8, 1.55, 0.35),
    ['c', 'seto', 40.8, 16.5, 0, 1.3, 13, 1.05]]);
}
{ // Estacionamiento oriente: cajones a los lados del vial interior de OSM (el croquis dibuja ahí el estacionamiento)
  const v = via('868861803'), lados = [[v[5], v[6], [-1, 1]], [v[17], v[18], [1]], [v[6], v[7], [-1, 1]]], anchoV = 2.7, copas = aerea.copas;
  lados.forEach(([a, b, ls], j) => {
    if (a[1] > b[1]) [a, b] = [b, a]; const M = marcoDe(a, b), Lc = Math.hypot(b[0] - a[0], b[1] - a[1]), S = [], esAuto = (i, l) => (i * 7 + l * 3 + j * 5) % 5 < 3;
    for (const l of ls) for (let i = 0; (i + 1) * anchoV < Lc - (Lc > 40 ? 8 : 4); i++) {
      const u = 4 + (i + 0.5) * anchoV, c = l * 5.4, w = aMundo(M, u, c);
      if (!predio.some(q => puntoEnAnillo(w, q)) || copas.some(([x, z]) => { const q = aLocal(M, [x, z]); return Math.abs(q[0] - u) < 1.7 && Math.abs(q[1] - c) < 2.9; })) continue;
      S.push(['c', 'asfalto', u, c, 0.02, anchoV, 5, 0.09], ['c', 'raya', u - anchoV / 2, c, 0.11, 0.1, 4.8, 0.012], ['c', 'raya', u + anchoV / 2, c, 0.11, 0.1, 4.8, 0.012], ['c', 'concreto', u, c + l * 2.3, 0.1, 1.8, 0.18, 0.13]);
      if (esAuto(i, l)) autos.push([...w, M[2] + Math.PI / 2 * l, (i * 3 + l + j) % 10]);
    }
    grupo(`estacionamiento-oriente-${j + 1}`, {marco: M, clase: 'observado', fuente: [F.CR, F.OSM], que: 'Cajones del estacionamiento oriente a los lados del vial; reparto de cajones y autos ilustrativo'}, S);
  });
}
{ // Acceso accesible y rampa del croquis entre Z y las naves
  const p = aMundo(MZ, -58.5, vO); grupo('ruta-accesible', {clase: 'observado', fuente: F.CR, que: 'Ruta accesible señalada en el croquis: del paso de Z a la calle entre Pesados 1 y 2, con rampa azul'}, [['w', 'loseta', [p, [28, 68], [46, 88.5], [92, 98.6]], 2.8, 0.163], ['c', 'azul', 49, 89.4, 0.165, 3, 3, 0.02], ['w', 'azul', [[91, 98.3], [94, 99]], 3, 0.18]]);
}

// ---------- salida ----------
// Se retiran troncos sólo donde ahora hay techo, cuerpo o patio de trabajo.
for (const t of [espinaPte, ...Object.values(enlaces)]) for (let i = 1; i < t.length; i++) { const [a, b] = [t[i - 1], t[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; claros.push([x - 2, z - 2, x + 2, z + 2]); } }
for (const [u, v] of [[6, -10], [6, 0], [6, 10], [3, -6], [3, 6], [9, -6], [9, 6]]) { const [x, z] = aMundo(M1, P1.u + u, P1.v * 0.55 + v); claros.push([x - 4, z - 5, x + 4, z + 5]); }
const lista = [...new Set(grupos.map(g => g.id))]; if (lista.length !== grupos.length) throw new Error('Grupo repetido: ' + grupos.map(g => g.id).filter((x, i, a) => a.indexOf(x) !== i));
const usados = new Set(grupos.flatMap(g => g.piezas.filter(p => p[0] !== 'r').map(p => p[1])));
const salida = {
  nota: 'Detalle fino de ESIME Zacatenco por 50 zonas. Planta de OSM; fachadas y partes según fotos, croquis y tesis del IPN. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo.',
  cuerpoPropio: [...Object.values(E).map(e => e.id), 'edificio-z1', 'edificio-z2', 'edificio-z3', 'edificio-z4', 'pesados', 'pesados-1', 'udi', ...Object.keys(cafes)],
  claros: claros.map(r2), autos: autos.map(a => a.map(v => Math.round(v * 1000) / 1000)),
  materiales: Object.fromEntries(Object.entries(materiales).filter(([k]) => usados.has(k))), grupos,
};
await fs.writeFile(path.join(aqui, 'detalle-50-zonas.json'), '{\n' + Object.entries(salida).map(([k, v]) => k === 'grupos' ? `"grupos": [\n${v.map(g => JSON.stringify(g)).join(',\n')}\n]` : `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n', 'utf8');
const z = new Set(grupos.flatMap(g => g.zonas)); console.log(`${grupos.length} grupos, ${grupos.reduce((s, g) => s + g.piezas.length, 0)} filas, ${z.size} zonas, ${autos.length} autos`);
