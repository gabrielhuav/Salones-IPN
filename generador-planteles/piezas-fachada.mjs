// Herramientas para escribir campus-<slug>/detalle-50-zonas.json, el detalle por piezas que dibuja detalle-fino.js.
// Las usan los scripts campus-<slug>/detalle-50-zonas.mjs. La planta siempre sale de la maqueta base (huellas de OSM o del plano
// oficial): aquí sólo se reparten fachadas, cubiertas y equipos sobre esos muros.
// Las funciones cancelería, persianas, testero, escalera, techado y pabellón siguen las del detalle de ESIME Zacatenco,
// cuyos edificios 1 a 5 y Z son gemelos de los 6 a 9 y del resto de Z.
// Cada grupo declara su clase:
//   observado   lo muestra una foto, un plano o un texto del IPN para ese mismo edificio o lugar
//   analogia    lo muestra una fuente del IPN en un edificio gemelo o vecino del mismo conjunto
//   ilustrativo supuesto razonable, sin fuente que lo muestre
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {construir} from './construir-maqueta.mjs';
import {proyeccion, puntoEnAnillo, rectanguloMinimo, centroide, areaFirmada} from './geometria.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const N = 3.4; // entrepiso estimado, el de todos los planteles
export const rango = (n, f) => Array.from({length: Math.max(0, n)}, (_, i) => f(i));
const r2 = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(r2) : v);
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const aMundo = ([x, z, g], u, v) => [x + u * Math.cos(g) - v * Math.sin(g), z + u * Math.sin(g) + v * Math.cos(g)];
export const aLocal = ([x, z, g], [px, pz]) => { const dx = px - x, dz = pz - z; return [dx * Math.cos(g) + dz * Math.sin(g), -dx * Math.sin(g) + dz * Math.cos(g)]; };

export const MATERIALES = {
  acero: {nombre: 'Estructura_oscura', color: '#434b5a', roughness: 0.7},
  ladrillo: {nombre: 'Testero_ladrillo', color: '#94614f', textura: 'ladrillo'},
  vidriado: {nombre: 'Testero_vidriado', color: '#e2ddcf', textura: 'ladrillo'},
  naveLadrillo: {nombre: 'Muro_nave', color: '#7b5146', textura: 'ladrillo'},
  blockCrema: {nombre: 'Muro_block_crema', color: '#d9cda9', textura: 'ladrillo'},
  precolado: {nombre: 'Precolado_crema', color: '#d8ccb0'},
  precoladoSombra: {nombre: 'Precolado_junta', color: '#b9ad92'},
  remate: {nombre: 'Remate', color: '#dedcd5'},
  panel: {nombre: 'Antepecho_panel', color: '#dcd8cb'},
  panelBlanco: {nombre: 'Panel_blanco', color: '#ecebe6'},
  muro: {nombre: 'Muro', color: '#cbc6b8'},
  vidrio: {nombre: 'Ventanas', color: '#5a6b76', roughness: 0.3},
  vidrioClaro: {nombre: 'Cancel_transparente', color: '#8fa6b0', roughness: 0.15, opacidad: 0.32, sinSombra: true},
  lama: {nombre: 'Persiana_lama', color: '#e7e2d4'},
  lamaGris: {nombre: 'Parasol_gris', color: '#9aa0a3', roughness: 0.6},
  toldo: {nombre: 'Parasol_toldo', color: '#d9d1b8'},
  plafon: {nombre: 'Plafon', color: '#e9e6dd'},
  losaTecho: {nombre: 'Losa_techada', color: '#dfe0dc'},
  posteVino: {nombre: 'Columna_vino', color: '#7a2432', roughness: 0.55},
  posteBlanco: {nombre: 'Columna_blanca', color: '#eceae4', roughness: 0.55},
  azulAcero: {nombre: 'Estructura_azul', color: '#2f63a8', roughness: 0.5},
  rojoAcero: {nombre: 'Estructura_roja', color: '#8a3b2c', roughness: 0.6},
  lampara: {nombre: 'Lampara', color: '#eef0ea', roughness: 0.4},
  loseta: {nombre: 'Andador_loseta', color: '#cfc9bb', textura: 'loseta', sinSombra: true},
  adoquin: {nombre: 'Andador_adoquin', color: '#a8604f', textura: 'loseta', sinSombra: true},
  guarnicion: {nombre: 'Guarnicion_andador', color: '#b9b4a8', sinSombra: true},
  suelo: {nombre: 'Suelo_anexo', color: '#b1be94', sinSombra: true},
  losaRoja: {nombre: 'Cubierta_andador_roja', color: '#7f4036'},
  rojoTecho: {nombre: 'Cubierta_nave', color: '#9c5a4c'},
  pardoTecho: {nombre: 'Cubierta_nave_parda', color: '#8d7e76'},
  rojoNervio: {nombre: 'Nervadura_cubierta', color: '#86483c'},
  cejaRoja: {nombre: 'Ceja_roja', color: '#8f3127'},
  techoGris: {nombre: 'Cubierta_gris', color: '#a7a49b'},
  lamina: {nombre: 'Cubierta_lamina', color: '#c9cdcf', roughness: 0.45, metalness: 0.25},
  laminaNervio: {nombre: 'Nervadura_lamina', color: '#b2b7ba', roughness: 0.45, metalness: 0.25},
  techoAnexo: {nombre: 'Cubierta_anexo_roja', color: '#8c5d51'},
  blanco: {nombre: 'Barandal_blanco', color: '#e8e8e4'},
  huella: {nombre: 'Huella_escalera', color: '#33363b'},
  concreto: {nombre: 'Concreto', color: '#c9c6bc'},
  negro: {nombre: 'Letrero_negro', color: '#1f2022', roughness: 0.5},
  puerta: {nombre: 'Puerta', color: '#8f959a'},
  seto: {nombre: 'Setos', color: '#4f7a45'},
  tronco: {nombre: 'Tronco', color: '#76583b'},
  palma: {nombre: 'Palapa', color: '#b49a63'},
  emblema: {nombre: 'Emblema_verde', color: '#1f8a86', roughness: 0.5},
  metal: {nombre: 'Tubo_metal', color: '#aeb3b6', roughness: 0.4, metalness: 0.4},
  carpa: {nombre: 'Carpa', color: '#f0eee8'},
  pisoPatio: {nombre: 'plaza_patio', color: '#a5a298', sinSombra: true},
  junta: {nombre: 'Junta_patio', color: '#7f7d75', sinSombra: true},
  tejaRoja: {nombre: 'Cubierta_teja_roja', color: '#8a4a3e'},
  laminaCrema: {nombre: 'Cubierta_lamina_crema', color: '#cfc7ae', roughness: 0.5},
  rosaTecho: {nombre: 'Cubierta_rosada', color: '#a08072'},
  concretoClaro: {nombre: 'Muro_concreto_claro', color: '#d9d5ca'},
  dorado: {nombre: 'Banda_dorada', color: '#a78c4a', roughness: 0.5, metalness: 0.25},
  losetaClara: {nombre: 'plaza_loseta_clara', color: '#c4bbab', sinSombra: true},
  juntaRoja: {nombre: 'Junta_roja', color: '#9c5a4c', sinSombra: true},
  precoladoGris: {nombre: 'Precolado_gris', color: '#968c85'},
  muroMorado: {nombre: 'Muro_morado', color: '#5a3444'},
  domoRosa: {nombre: 'Domo_andador', color: '#c9a095', roughness: 0.4},
  asfaltoPatio: {nombre: 'Asfalto_patio', color: '#6f6f70', sinSombra: true},
  tabiqueOscuro: {nombre: 'Testero_tabique_oscuro', color: '#6b4a3e', textura: 'ladrillo'},
  domo: {nombre: 'Domo', color: '#dfe7ea', roughness: 0.3},
};

/** Tono de azotea con la misma regla de claridad que escena.js. */
function tonoAzotea(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s2 = Math.min(0.55, s * 1.12), l2 = Math.min(0.8, Math.max(0.36, l * 1.06)), c = (1 - Math.abs(2 * l2 - 1)) * s2, x = c * (1 - Math.abs(h % 2 - 1)), k = l2 - c / 2;
  return '#' + [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h) % 6].map(v => Math.round((v + k) * 255).toString(16).padStart(2, '0')).join('');
}

/** Puntos de referencia de una pieza, con sus repeticiones, para saber qué zonas toca. */
function puntos(p) {
  const con = (rep, base) => { const [nu = 1, du = 0, , , nv = 1, dv = 0] = rep ?? [], s = []; for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) for (const [u, v] of base) s.push([u + i * du, v + k * dv]); return s; };
  switch (p[0]) {
    case 'c': case 'l': return con(p[8], [-0.5, 0, 0.5].map(t => p[5] >= p[6] ? [p[2] + p[5] * t, p[3]] : [p[2], p[3] + p[6] * t]));
    case 'q': return con(p[8], [-0.5, 0, 0.5].map(t => [p[2] + p[5] * t, p[3]]));
    case 'p': return con(p[5], [0, 0.5, 1].map(t => [p[3] + (p[4] - p[3]) * t, p[2][0][0]]));
    case 's': return p[2]; case 't': return con(p[10], [[p[2], p[3]]]);
    case 'k': return con(p[10], [[p[2], p[3]], [p[5], p[6]]]);
    case 'w': return p[2];
    default: return [[p[2], p[3]]];
  }
}

export async function abrirObra(slug) {
  const carpeta = path.join(raiz, `campus-${slug}`), base = await construir(slug, {soloBase: true});
  // Zacatenco reparte sus zonas en franjas (zonas-50.json); los demás planteles guardan los polígonos en zonas.json.
  const leer = f => fs.readFile(path.join(carpeta, f), 'utf8').then(JSON.parse, () => null), zonas50 = await leer('zonas-50.json'), franjasZ = zonas50?.cortes ? zonas50 : null, zonasZ = franjasZ ? null : (await leer('zonas.json') ?? zonas50)?.zonas;
  // Cada plantel guardó sus zonas con un nombre distinto: poligono, poligonos o contorno. Sin polígonos no se anota zona.
  const poligonosZ = Array.isArray(zonasZ) ? zonasZ.filter(q => q.poligono ?? q.poligonos ?? q.contorno).map(q => ({id: q.id, centro: q.centro, poligonos: (q.poligono ? [q.poligono] : q.poligonos ?? [q.contorno]).map(p => p.exterior ?? p)})) : [];
  const zonaDe = franjasZ
    ? (x, z) => { const {cortes} = franjasZ, [c, s] = cortes.eje, u = x * c + z * s, v = (-x * s + z * c) * cortes.signoCelda, f = cortes.franjas.filter(k => u >= k).length; return 'Z' + String(f * 5 + cortes.celdas[f].filter(k => v >= k).length + 1).padStart(2, '0'); }
    : (x, z) => (poligonosZ.find(q => q.poligonos.some(p => puntoEnAnillo([x, z], p))) ?? poligonosZ.reduce((m, q) => !m || dist([x, z], q.centro) < dist([x, z], m.centro) ? q : m, null))?.id;
  const grupos = [], claros = [], autos = [], propios = new Set(), materiales = {...MATERIALES}, enPredio = p => base.predio.some(a => puntoEnAnillo(p, a));
  const pr = proyeccion(base.unidad.origen);
  const obra = {slug, base, aModelo: p => pr.aModelo(p), corr: JSON.parse(await fs.readFile(path.join(carpeta, 'correspondencia.json'), 'utf8')), claros, autos, propios, materiales, ed: Object.fromEntries(base.edificios.map(e => [e.id, e]))};

  obra.grupo = (id, {marco = [0, 0, 0], edificio, clase, fuente, que}, piezas) => {
    if (!piezas.length) return;
    const cuenta = new Set();
    for (const p of piezas) for (const [u, v] of puntos(p)) { const q = aMundo(marco, u, v); if (enPredio(q)) { const z = zonaDe(...q); if (z) cuenta.add(z); } }
    grupos.push({id, ...(edificio ? {edificio} : {}), clase, fuente: [fuente].flat().join(' · '), que, zonas: [...cuenta].sort(), marco: marco.map(v => Math.round(v * 1e5) / 1e5), piezas: piezas.map(r2)});
  };

  /** Marco del rectángulo mínimo de la huella: u a lo largo, de poniente a oriente (o de norte a sur); origen en una esquina. */
  obra.rect = e => {
    const a = (Array.isArray(e) ? e : e.poligonos[0].exterior), r = rectanguloMinimo(a), g0 = r.angulo * Math.PI / 180, c = centroide(a);
    const ex = g => { const l = a.map(p => aLocal([...c, g], p)); return [Math.min(...l.map(q => q[0])), Math.max(...l.map(q => q[0])), Math.min(...l.map(q => q[1])), Math.max(...l.map(q => q[1]))]; };
    let g = g0, q = ex(g); if (q[1] - q[0] < q[3] - q[2]) { g += Math.PI / 2; q = ex(g); }
    while (g > Math.PI / 2 + 0.01) g -= Math.PI; while (g <= -Math.PI / 2 + 0.01) g += Math.PI;
    q = ex(g); const M = [...aMundo([...c, g], q[0], q[2]), g];
    return {M, L: q[1] - q[0], W: q[3] - q[2], poli: a.map(p => aLocal(M, p))};
  };

  /** Marco centrado en la huella con v hacia el sur y u hacia el oriente: así se alinean los dientes de sierra. */
  obra.marcoSur = e => { const a = e.poligonos[0].exterior; let g = rectanguloMinimo(a).angulo * Math.PI / 180; while (g > Math.PI / 4) g -= Math.PI / 2; while (g <= -Math.PI / 4) g += Math.PI / 2; const M = [...centroide(a), g]; return {M, poli: a.map(p => aLocal(M, p))}; };

  /** Lado (+1 = hacia +v, −1 = hacia −v) que queda más cerca de un andador. */
  obra.frente = ({M, L, W}) => { const d = p => Math.min(...base.caminos.filter(c => c.tipo === 'peatonal').flatMap(c => c.puntos.slice(1).flatMap((b, i) => { const a = c.puntos[i]; return rango(9, k => dist(p, [a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8])); }))); return d(aMundo(M, L / 2, W + 1)) < d(aMundo(M, L / 2, -1)) ? 1 : -1; };

  /** Muros de la huella: extremos, largo, normal hacia fuera y rumbo. */
  const vecinos = e => base.edificios.filter(x => x.id !== e.id && x.tipo !== 'cubierta' && x.pisos >= e.pisos).flatMap(x => x.poligonos.map(p => p.exterior));
  obra.caras = e => e.poligonos.flatMap(({exterior: a}) => {
    const s = Math.sign(areaFirmada(a)) || 1;
    return a.map((p, i) => { const q = a[(i + 1) % a.length], L = dist(p, q); if (L < 0.05) return null; const n = [s * (q[1] - p[1]) / L, -s * (q[0] - p[0]) / L]; return {a: p, b: q, L, n, rumbo: Math.abs(n[0]) > Math.abs(n[1]) ? (n[0] > 0 ? 'oriente' : 'poniente') : (n[1] > 0 ? 'sur' : 'norte')}; }).filter(Boolean);
  }).filter(k => { const m = [(k.a[0] + k.b[0]) / 2 + k.n[0] * 0.5, (k.a[1] + k.b[1]) / 2 + k.n[1] * 0.5]; return !vecinos(e).some(a => puntoEnAnillo(m, a)); }); // sin los muros que tapa otra construcción igual o más alta

  /**
   * Reparte una fachada por muro. `f({u0, u1, v, d, L, rumbo})` devuelve piezas en un marco que corre a lo largo del muro;
   * d es el lado hacia el que mira (+v o −v). Los muros paralelos comparten marco. Los de menos de `minimo` m usan `corto`.
   */
  obra.fachadas = (e, meta, f, {minimo = 2.4, corto = null} = {}) => {
    const c = centroide(e.poligonos[0].exterior), marcos = [];
    for (const k of obra.caras(e)) {
      if (k.L < minimo) { if (corto) { const m = marcos.find(q => q.corto) ?? (marcos.push({corto: true, g: 0, M: [...c, 0], piezas: []}), marcos.at(-1)); m.piezas.push(...corto({a: aLocal(m.M, k.a), b: aLocal(m.M, k.b), n: k.n, L: k.L, rumbo: k.rumbo})); } continue; }
      let g = Math.atan2(k.b[1] - k.a[1], k.b[0] - k.a[0]); if (g > Math.PI / 2 - 0.02) g -= Math.PI; if (g <= -Math.PI / 2 - 0.02) g += Math.PI;
      let m = marcos.find(q => !q.corto && Math.abs(Math.sin(q.g - g)) * k.L / 2 < 0.1); if (!m) marcos.push(m = {g, M: [...c, g], piezas: []});
      const a = aLocal(m.M, k.a), b = aLocal(m.M, k.b), v = (a[1] + b[1]) / 2, d = Math.sign(-k.n[0] * Math.sin(m.g) + k.n[1] * Math.cos(m.g)) || 1;
      m.piezas.push(...f({u0: Math.min(a[0], b[0]), u1: Math.max(a[0], b[0]), v, d, L: k.L, rumbo: k.rumbo}));
    }
    marcos.forEach((m, i) => obra.grupo(`${e.id}-fachada-${i + 1}`, {...meta, marco: m.M, edificio: e.id}, m.piezas));
  };

  /** Volumen con su azotea y pretil; marca la construcción como dibujada por piezas. */
  obra.cuerpo = (e, meta, {alto = e.pisos * N, muro = 'muro', pretil = 0.55, remate = 'remate', techo = null} = {}) => {
    propios.add(e.id);
    if (!techo) { techo = `azotea_${e.id}`; materiales[techo] = {nombre: 'Azotea', color: tonoAzotea(e.azotea ?? '#b7b0a4'), azotea: true}; }
    const M = [...centroide(e.poligonos[0].exterior), 0], piezas = [];
    for (const {exterior, interiores = []} of e.poligonos) {
      const p = exterior.map(q => aLocal(M, q)), patios = interiores.map(h => h.map(q => aLocal(M, q))), h = patios.length ? [patios] : [];
      piezas.push(['s', muro, p, 0, alto, ...h], ['s', techo, p, alto, 0.05, ...h], ...patios.flatMap(a => [['s', 'pisoPatio', a, 0.05, 0.06], ...a.map((q, i) => ['k', remate, ...q, alto, ...a[(i + 1) % a.length], alto, 0.2, 0.3])]));
      if (pretil) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (dist(a, b) > 0.05) piezas.push(['k', remate, ...a, alto, ...b, alto, 0.26, pretil]); });
    }
    obra.grupo(`${e.id}-cuerpo`, {...meta, marco: M, edificio: e.id}, piezas);
  };

  /** Puerta de cancel, marquesina y escalón donde un andador llega a la fachada. */
  obra.entradas = (e, meta, {ancho = 2.6, marquesina = 'losaTecho', marco = 'acero', alero = 1.8} = {}) => {
    base.entorno.entradas.filter(x => x.id === e.id).forEach((x, i) => {
      const M = [x.x, x.z, x.giro], d = Math.sign(-x.nx * Math.sin(x.giro) + x.nz * Math.cos(x.giro)) || 1, h = 2.45;
      obra.grupo(`${e.id}-entrada-${i + 1}`, {...meta, marco: M, edificio: e.id}, [
        ['c', 'negro', 0, d * 0.1, 0.1, ancho, 0.24, h], ['c', 'vidrio', 0, d * 0.2, 0.16, ancho - 0.24, 0.1, h - 0.16], ['c', marco, -ancho / 2, d * 0.2, 0.05, 0.12, 0.2, h, [3, ancho / 2]], ['c', marco, 0, d * 0.2, h - 0.35, ancho, 0.16, 0.08],
        ['c', 'metal', -0.12, d * 0.3, 0.9, 0.04, 0.06, 0.7, [2, 0.24]], ['c', marquesina, 0, d * (alero / 2 + 0.05), h + 0.2, ancho + 1.4, alero, 0.16], ['c', marco, 0, d * (alero - 0.05), h + 0.12, ancho + 1.4, 0.1, 0.14], ['c', 'concreto', 0, d * 1.1, 0, ancho + 1, 2, 0.16],
      ]);
    });
  };

  /** Tinacos, cubo de escalera, extractores y registros: dentro de la huella y lejos del borde. */
  obra.equipo = (e, {alto = e.pisos * N, extractores = 4} = {}) => {
    const z = base.entorno.azoteas.find(x => x.id === e.id), s = [], a = e.poligonos[0].exterior, {M, L, W} = obra.rect(a);
    for (const [x, y] of z?.tinacos ?? []) s.push(['c', 'concreto', x, y, alto + 0.05, 1.5, 1.5, 0.2], ['t', 'negro', x, y, alto + 0.25, 0.55, 0.55, 1.15, 10], ['t', 'negro', x, y, alto + 1.4, 0.55, 0.18, 0.25, 10]);
    if (z?.escalera) s.push(['c', 'muro', ...z.escalera, alto, 2.6, 2.6, 2.3], ['c', 'remate', ...z.escalera, alto + 2.3, 2.9, 2.9, 0.14], ['c', 'puerta', z.escalera[0], z.escalera[1] + 1.32, alto + 0.1, 0.9, 0.06, 1.95]);
    for (let i = 0; i < extractores; i++) { const p = aMundo(M, L * (i + 0.7) / (extractores + 0.4), W * (i % 2 ? 0.66 : 0.4)); if (puntoEnAnillo(p, a) && !s.some(q => Math.hypot(q[2] - p[0], q[3] - p[1]) < 2.4)) s.push(['c', 'concreto', ...p, alto + 0.05, 1, 1, 0.3], ['t', 'metal', ...p, alto + 0.35, 0.24, 0.3, 0.55, 8]); }
    obra.grupo(`${e.id}-azotea`, {edificio: e.id, clase: 'ilustrativo', fuente: 'Equipo habitual de azotea; las fuentes no lo muestran', que: 'Tinacos, cubo de escalera y extractores'}, s);
  };

  /** Pavimento y guarnición sobre los andadores de OSM. */
  obra.andadores = ({ancho = 2.6, material = 'loseta', fuente = 'OpenStreetMap (trazo)', omitir = []} = {}) => {
    const l = base.caminos.filter(c => c.tipo === 'peatonal' && !omitir.includes(c.osm) && dist(c.puntos[0], c.puntos.at(-1)) > 2);
    obra.grupo('andadores', {clase: 'analogia', fuente: [fuente, 'pavimento supuesto como en ESIME Zacatenco'], que: 'Pavimento de losas y guarnición sobre los andadores'}, l.flatMap((c, i) => [['w', 'guarnicion', c.puntos, ancho + 0.36, 0.142 + (i % 6) * 0.001], ['w', material, c.puntos, ancho, 0.15 + (i % 9) * 0.0012]]));
  };

  /** Quita los troncos que caen bajo un techo ligero. */
  obra.despejar = (pts, m = 2) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(dist(a, b) / 3); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; claros.push([x - m, z - m, x + m, z + m]); } } };

  obra.guardar = async nota => {
    const ids = grupos.map(g => g.id), rep = ids.find((x, i) => ids.indexOf(x) !== i); if (rep) throw new Error(`${slug}: grupo repetido ${rep}`);
    const usados = new Set(grupos.flatMap(g => g.piezas.filter(p => p[0] !== 'r').map(p => p[1])));
    for (const m of usados) if (!materiales[m]) throw new Error(`${slug}: falta el material ${m}`);
    const salida = {nota, cuerpoPropio: [...propios], claros: claros.map(r2), autos: autos.map(a => a.map(v => Math.round(v * 1000) / 1000)), materiales: Object.fromEntries(Object.entries(materiales).filter(([k]) => usados.has(k))), grupos};
    await fs.writeFile(path.join(carpeta, 'detalle-50-zonas.json'), '{\n' + Object.entries(salida).map(([k, v]) => k === 'grupos' ? `"grupos": [\n${v.map(g => JSON.stringify(g)).join(',\n')}\n]` : `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n', 'utf8');
    const z = new Set(grupos.flatMap(g => g.zonas)), n = c => grupos.filter(g => g.clase === c).length;
    console.log(`${slug}: ${grupos.length} grupos (${n('observado')} observados, ${n('analogia')} por analogía, ${n('ilustrativo')} ilustrativos), ${grupos.reduce((s, g) => s + g.piezas.length, 0)} filas, ${z.size} zonas`);
  };
  return obra;
}

// ---------- fachadas ----------
/** Ventana corrida entre antepecho y losa, con montantes, cantos y columnas. */
export function cinta({u0, u1, v, d}, {y0 = 0, pisos = 1, piso = N, vano = 4.6, mod = 4, antepecho = 1, dintel = 0.32, muro = 'panel', marco = 'acero', canto = 'remate', columna = 0.32, travesano = 2.12} = {}) {
  const L = u1 - u0, c = (u0 + u1) / 2, n = Math.max(1, Math.round(L / vano)), b = L / n, rep = [1, 0, pisos, piso], e = k => v + d * k;
  const s = [
    ['q', muro, c, e(0.04), y0 + 0.12, L, antepecho - 0.12, d, rep], ['q', 'vidrio', c, e(0.04), y0 + antepecho, L, piso - antepecho - dintel, d, rep],
    ['l', marco, c, e(0.05), y0 + antepecho - 0.04, L, 0.1, 0.08, rep], ['l', canto, c, e(0.07), y0 + piso - dintel, L, 0.14, 0.1, rep], ['l', marco, c, e(0.08), y0 + piso - dintel + 0.1, L, 0.16, dintel, rep],
    ['q', marco, u0 + b / mod, e(0.075), y0 + 0.12, 0.07, piso - dintel - 0.12, d, [n * mod - 1, b / mod, pisos, piso]],
  ];
  if (travesano) s.push(['q', marco, c, e(0.07), y0 + travesano, L, 0.05, d, rep]);
  if (columna) s.push(['c', marco, u0, e(0.14), y0, columna, columna, pisos * piso, [n + 1, b]]);
  return s;
}
/** Muro liso de concreto con ventanas corridas remetidas, como los edificios de la ENCB Zacatenco. */
export function franjas({u0, u1, v, d}, {y0 = 0, pisos = 1, piso = N, vano = 9, muro = 'concretoClaro', antepecho = 1.15, alto = 1.35} = {}) {
  const L = u1 - u0, c = (u0 + u1) / 2, n = Math.max(1, Math.round(L / vano)), b = L / n, e = k => v + d * k, w = b - 1.5, m = Math.max(1, Math.round(w / 1.6)), s = [['q', muro, c, e(0.03), y0, L, pisos * piso, d]];
  if (w > 1) s.push(['c', 'vidrio', u0 + b / 2, e(0.02), y0 + antepecho, w, 0.1, alto, [n, b, pisos, piso]], ['l', 'junta', u0 + b / 2, e(0.12), y0 + antepecho - 0.1, w + 0.2, 0.2, 0.1, [n, b, pisos, piso]], ['l', 'junta', u0 + b / 2, e(0.12), y0 + antepecho + alto, w + 0.2, 0.2, 0.1, [n, b, pisos, piso]]);
  for (let i = 1; w > 1 && i < m; i++) s.push(['q', 'acero', u0 + (b - w) / 2 + w * i / m, e(0.09), y0 + antepecho, 0.06, alto, d, [n, b, pisos, piso]]);
  return s;
}
/** Escalera abierta entre dos muros altos inclinados, como en la ESCA Santo Tomás. Sale de v = 0 hacia +v. */
export function torreEscalera({u = 0, ancho = 6.4, fondo = 7, tope = 4.8, pisos = 3, extra = 1.6, muro = 'muroMorado', techo = 'tejaRoja'} = {}) {
  const H = pisos * N + extra, g = 0.55, a = u - ancho / 2, s = [['p', muro, [[-0.4, 0], [fondo, 0], [tope, H], [-0.4, H]], a - g, a, [2, ancho + g]], ['c', techo, u, tope / 2 - 0.4, H - 0.5, ancho, tope - 0.2, 0.18]];
  for (let k = 0; k < pisos; k++) { const y = k * N, m = tope - 1.1; s.push(['c', 'panelBlanco', u, 0.6, y + N - 0.2, ancho, 1.8, 0.2], ['k', 'panelBlanco', u - ancho / 4, m + 0.5, y + N / 2, u - ancho / 4, 1.2, y + 0.1, ancho / 2 - 0.2, 0.22], ['k', 'panelBlanco', u + ancho / 4, m + 0.5, y + N / 2, u + ancho / 4, 1.2, y + N - 0.05, ancho / 2 - 0.2, 0.22], ['c', 'panelBlanco', u, m + 0.6, y + N / 2 - 0.15, ancho, 1.2, 0.2], ['c', 'panelBlanco', u, m + 1.15, y + N / 2 + 0.05, ancho, 0.08, 0.9]); }
  return s;
}
/** Fachada de precolado: columnas anchas salientes y antepechos inclinados, con la ventana oscura al fondo. */
export function precolados({u0, u1, v, d}, {pisos = 4, vano = 5.1, muro = 'precoladoGris'} = {}) {
  const L = u1 - u0, n = Math.max(1, Math.round(L / vano)), b = L / n, c = (u0 + u1) / 2, w = k => v + d * k;
  return [['c', 'vidrio', c, w(0.04), 1.25, L, 0.08, N - 1.7, [1, 0, pisos, N]], ['p', muro, [[w(0), 0.1], [w(0.75), 0.35], [w(0.75), 0.6], [w(0.12), 1.3], [w(0), 1.3]], u0, u1, [1, 0, pisos, N]],
    ['c', muro, u0, w(0.4), 0, 0.95, 0.85, pisos * N, [n + 1, b]], ['c', muro, c, w(0.35), N - 0.4, L, 0.7, 0.4, [1, 0, pisos, N]], ['c', 'acero', u0 + b / 3, w(0.12), 1.25, 0.07, 0.08, N - 1.7, [n * 3 - 1, b / 3, pisos, N]]];
}
/** Refuerzo de tubos blancos frente a una fachada, como en la ENCB Santo Tomás. Sale de v = 0 hacia +v en módulos triangulares. */
export function celosiaTubos({L, n = 10, fondo = 8, pisos = 3, m = 'panelBlanco', d = 0.24} = {}) {
  const p = L / n, S = [], fuera = k => fondo * (1 - 0.2 * k), t = (a, b) => S.push(['k', m, ...a, ...b, d, d]);
  for (let i = 0; i < n; i++) {
    const u = i * p, c = u + p / 2, O = rango(pisos + 1, k => [c, fuera(k), k * N]), A = rango(pisos + 1, k => [u, 0.3, k * N]), B = rango(pisos + 1, k => [u + p, 0.3, k * N]);
    for (let k = 0; k <= pisos; k++) { if (k) { t(O[k - 1], O[k]); t(A[k], O[k]); t(B[k], O[k]); t(A[k - 1], O[k]); t(B[k - 1], O[k]); if (i) t([u - p / 2, fuera(k), k * N], O[k]); } }
  }
  return S;
}
/** Paño ciego entre perfiles, con juntas claras por piso. */
export function ciego({u0, u1, v, d}, {y0 = 0, pisos = 1, piso = N, muro = 'ladrillo', marco = 'acero', cortes = []} = {}) {
  const L = u1 - u0, c = (u0 + u1) / 2, H = pisos * piso, e = k => v + d * k;
  return [['c', muro, c, e(0.03), y0, L, 0.12, H], ...[u0, ...cortes, u1].map(u => ['c', marco, u, e(0.1), y0, 0.32, 0.3, H]), ['c', marco, c, e(0.09), y0 + piso - 0.3, L, 0.26, 0.32, [1, 0, pisos, piso]], ['l', 'remate', c, e(0.12), y0 + piso - 0.38, L, 0.12, 0.06, [1, 0, pisos, piso]]];
}
/** Muro de nave: block o tabique, pilastras, ventana alta corrida y ceja. */
export function muroNave({u0, u1, v, d}, {alto = 6, vano = 5.5, muro = 'blockCrema', pilastra = 'metal', ceja = 'acero', ventana = [3.6, 1.3], porton = null} = {}) {
  const L = u1 - u0, c = (u0 + u1) / 2, n = Math.max(1, Math.round(L / vano)), b = L / n, e = k => v + d * k;
  const s = [['q', muro, c, e(0.03), 0, L, alto, d], ['c', pilastra, u0, e(0.12), 0, 0.36, 0.26, alto, [n + 1, b]], ['c', ceja, c, e(0.14), alto - 0.35, L + 0.3, 0.34, 0.5], ['l', 'concreto', c, e(0.06), 0, L, 0.12, 0.45]];
  if (ventana) s.push(['c', 'vidrio', u0 + b / 2, e(0.06), ventana[0], b - 0.9, 0.08, ventana[1], [n, b]], ['q', 'acero', u0 + b / 2 - (b - 0.9) / 4, e(0.12), ventana[0], 0.06, ventana[1], d, [n, b]], ['q', 'acero', u0 + b / 2 + (b - 0.9) / 4, e(0.12), ventana[0], 0.06, ventana[1], d, [n, b]], ['l', 'remate', u0 + b / 2, e(0.12), ventana[0] - 0.1, b - 0.7, 0.2, 0.1, [n, b]]);
  if (porton != null && L > 9) { const u = u0 + b * (Math.floor(n * porton) + 0.5), w = Math.min(4, b - 0.8); s.push(['c', 'puerta', u, e(0.1), 0.05, w, 0.1, 3.3], ['q', 'acero', u, e(0.17), 0.4, w, 0.05, d, [1, 0, 6, 0.5]], ['c', 'losaTecho', u, e(0.8), 3.45, w + 0.8, 1.4, 0.12]); }
  return s;
}
/** Muro curvo o corto, por barras: antepecho, vidrio y canto de cada piso. */
export const tramoCorto = ({pisos = 1, piso = N, muro = 'panel', marco = 'acero', antepecho = 1, vidrio = true} = {}) => ({a, b, n}) => {
  const f = o => [a[0] + n[0] * o, a[1] + n[1] * o], g = o => [b[0] + n[0] * o, b[1] + n[1] * o], s = [];
  for (let k = 0; k < pisos; k++) { const y = k * piso; if (vidrio) s.push(['k', muro, ...f(0), y + 0.1, ...g(0), y + 0.1, 0.12, antepecho - 0.1], ['k', 'vidrio', ...f(0), y + antepecho, ...g(0), y + antepecho, 0.1, piso - antepecho - 0.3], ['c', marco, ...f(0.05), y + antepecho, 0.09, 0.09, piso - antepecho - 0.3]); else s.push(['k', muro, ...f(0), y, ...g(0), y, 0.12, piso]); s.push(['k', marco, ...f(0.04), y + piso - 0.3, ...g(0.04), y + piso - 0.3, 0.2, 0.32]); }
  return s;
};
/** Toldos inclinados claros, dos por vano, sobre la ventana de cada piso. */
export function toldos({u0, u1, v, d}, {y0 = 0, pisos = 1, piso = N, vano = 4.6, vuelo = 1.1, mat = 'toldo'} = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / vano)), b = (u1 - u0) / n, p = [[0.12, 0.1], [vuelo, -0.42], [vuelo, -0.48], [0.12, 0]].map(([o, y]) => [v + d * o, y0 + piso - 0.3 + y]);
  return [['p', mat, p, u0 + 0.15, u0 + b / 2 - 0.05, [n * 2, b / 2, pisos, piso]]];
}
/** Persianas exteriores: marcos por vano con lamas horizontales. */
export function persianas({u0, u1, v, d}, {y0 = N, pisos = 3, vano = 4.6} = {}) {
  const n = Math.max(1, Math.round((u1 - u0) / vano)), b = (u1 - u0) / n, e = k => v + d * k, s = [];
  for (let p = 0; p < pisos; p++) {
    const y = y0 + p * N + 1.12;
    s.push(['l', 'lama', u0 + b / 2, e(0.62), y, b - 0.34, 0.07, 0.075, [n, b, 12, 0.158]], ['c', 'lama', u0 + 0.17, e(0.6), y - 0.04, 0.05, 0.12, 1.9, [n, b]], ['c', 'lama', u0 + b - 0.17, e(0.6), y - 0.04, 0.05, 0.12, 1.9, [n, b]]);
    for (let k = 1; k < 5; k++) s.push(['q', 'lama', u0 + 0.17 + (b - 0.34) * k / 5, e(0.665), y - 0.04, 0.05, 1.9, d, [n, b]]);
  }
  return s;
}
/** Parasoles verticales: lamas de piso a techo separadas del vidrio. */
export function parasolesVerticales({u0, u1, v, d}, {y0 = N, pisos = 3, paso = 1.15, vuelo = 0.55, mat = 'lamaGris'} = {}) {
  const L = u1 - u0, n = Math.max(1, Math.floor((L - 0.4) / paso)), e = k => v + d * k;
  return [['c', mat, u0 + (L - (n - 1) * paso) / 2, e(vuelo), y0 + 0.35, 0.09, 0.42, N - 0.75, [n, paso, pisos, N]], ['l', 'acero', (u0 + u1) / 2, e(vuelo), y0 + 0.24, L, 0.5, 0.1, [1, 0, pisos, N]], ['l', 'acero', (u0 + u1) / 2, e(vuelo), y0 + N - 0.42, L, 0.5, 0.1, [1, 0, pisos, N]]];
}
/** Escalera de dos tramos por piso con barandal tubular claro. */
export function escalera({u0, u1, v0, v1, pisos}) {
  const s = [], m = (u0 + u1) / 2, w = (u1 - u0) / 2 - 0.15, n = 10, D = v1 - v0 - 2.6, a = v1 - 1.2, b = a - D;
  for (let p = 0; p < pisos; p++) {
    const y = p * N;
    for (let k = 1; k < n; k++) s.push(['c', 'huella', m - w / 2 - 0.08, a - D * k / n, y + N / 2 * k / n, w, 0.32, 0.05], ['c', 'huella', m + w / 2 + 0.08, b + D * k / n, y + N / 2 + N / 2 * k / n, w, 0.32, 0.05]);
    s.push(['c', 'concreto', m, b - 0.6, y + N / 2 - 0.1, u1 - u0 - 0.2, 1.2, 0.12], ['c', 'concreto', m, a + 0.6, y + N - 0.1, u1 - u0 - 0.2, 1.2, 0.12]);
    for (const [uu, y0, y1, q0, q1] of [[m - w - 0.08, y, y + N / 2, a, b], [m + w + 0.08, y + N / 2, y + N, b, a]]) s.push(['k', 'blanco', uu, q0, Math.max(0.02, y0 - 0.12), uu, q1, y1 - 0.12, 0.06, 0.22], ['k', 'blanco', uu, q0, y0 + 0.95, uu, q1, y1 + 0.95, 0.05, 0.05]);
  }
  return s;
}
/** Andador techado: losa plana delgada sobre pares de postes. */
export function techado(pts, {ancho = 3, y = 2.75, poste = 'posteVino', losa = 'losaTecho', viga = 'acero', paso = 4.6, piso = 'loseta'} = {}) {
  const s = [['w', piso, pts, ancho, 0.165]]; let resto = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-t[1], t[0]];
    const e = (k, l) => [a[0] + t[0] * l + n[0] * k, a[1] + t[1] * l + n[1] * k], h = ancho / 2 + 0.35, x = i < pts.length - 1 ? 0.12 : 0;
    s.push(['s', losa, [e(-h, 0), e(-h, L + x), e(h, L + x), e(h, 0)], y, 0.2]);
    for (const k of [-1, 1]) s.push(['k', viga, ...e(k * (h - 0.45), 0), y - 0.16, ...e(k * (h - 0.45), L), y - 0.16, 0.1, 0.16]);
    for (let l = resto; l <= L; l += paso) for (const k of [-1, 1]) s.push(['t', poste, ...e(k * (h - 0.45), l), 0, 0.07, 0.07, y, 6]);
    resto = (paso - ((L - resto) % paso)) % paso;
  }
  return s;
}

// ---------- cubiertas ----------
/** Intervalos de u que cubre la huella a la altura v. */
export function intervalos(poli, v) { const us = []; poli.forEach((a, i) => { const b = poli[(i + 1) % poli.length]; if ((a[1] < v) !== (b[1] < v)) us.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); }); us.sort((x, y) => x - y); return rango(us.length >> 1, i => [us[2 * i], us[2 * i + 1]]).filter(([a, b]) => b - a > 1); }
/** Dientes de sierra sobre una huella en marco local: cada diente sube hacia +v y lleva ahí su ventana. */
export function sierra(poli, {bajo, alto = bajo + 1.5, paso = 6, techo = 'rojoTecho', muro = 'naveLadrillo', ceja = 'cejaRoja', margen = 0.2} = {}) {
  const v0 = Math.min(...poli.map(p => p[1])), v1 = Math.max(...poli.map(p => p[1])), n = Math.max(1, Math.round((v1 - v0) / paso)), t = (v1 - v0) / n, s = [];
  for (let k = 0; k < n; k++) {
    const a = v0 + k * t, b = a + t;
    for (const [u0, u1] of intervalos(poli, a + t * 0.5)) {
      s.push(['p', muro, [[a, bajo], [b, alto], [b, bajo]], u0, u1], ['p', techo, [[a - 0.05, bajo + 0.02], [b + 0.15, alto + 0.04], [b + 0.15, alto + 0.18], [a - 0.05, bajo + 0.16]], u0 - margen, u1 + margen]);
      s.push(['c', 'vidrio', (u0 + u1) / 2, b + 0.03, bajo + 0.35, u1 - u0 - 0.8, 0.08, alto - bajo - 0.55], ['q', 'acero', u0 + 2, b + 0.1, bajo + 0.35, 0.08, alto - bajo - 0.55, 1, [Math.max(1, Math.floor((u1 - u0 - 2) / 2.5)), 2.5]]);
      s.push(['p', ceja, [[a, bajo - 0.02], [b, alto - 0.02], [b, alto + 0.24], [a, bajo + 0.24]], u0 - margen - 0.07, u0 - margen, [2, u1 - u0 + 2 * margen + 0.07]]);
    }
  }
  return s;
}
/** Cubierta de lámina a dos aguas, en una o varias naves paralelas a u, con nervaduras. */
export function dosAguas({u0, u1, v0, v1}, {bajo, alto = bajo + 1.2, naves = 1, techo = 'rojoTecho', nervio = 'rojoNervio', muro = 'blockCrema', vuelo = 0.3, paso = 1.2, canal = 'acero'} = {}) {
  const w = (v1 - v0) / naves, n = Math.max(2, Math.floor((u1 - u0) / paso)), du = (u1 - u0) / n, s = [];
  s.push(['p', muro, [[v0, bajo], [v0 + w / 2, alto], [v0 + w, bajo]], u0, u1, [1, 0, 1, 0, naves, w]]);
  s.push(['p', techo, [[v0 - (naves === 1 ? vuelo : 0), bajo], [v0 + w / 2, alto + 0.02], [v0 + w + (naves === 1 ? vuelo : 0), bajo], [v0 + w + (naves === 1 ? vuelo : 0), bajo + 0.1], [v0 + w / 2, alto + 0.14], [v0 - (naves === 1 ? vuelo : 0), bajo + 0.1]], u0 - vuelo, u1 + vuelo, [1, 0, 1, 0, naves, w]]);
  for (let k = 0; k < naves; k++) { const a = v0 + k * w; s.push(['k', nervio, u0 + du / 2, a, bajo + 0.1, u0 + du / 2, a + w / 2, alto + 0.14, 0.07, 0.07, [n, du]], ['k', nervio, u0 + du / 2, a + w, bajo + 0.1, u0 + du / 2, a + w / 2, alto + 0.14, 0.07, 0.07, [n, du]], ['c', nervio, (u0 + u1) / 2, a + w / 2, alto + 0.12, u1 - u0 + 2 * vuelo, 0.4, 0.1]); if (k) s.push(['c', canal, (u0 + u1) / 2, a, bajo + 0.02, u1 - u0, 0.45, 0.14]); }
  return s;
}

/** Módulo prefabricado de un nivel: paneles, marco de acero, puerta y ventanas por aula y techo bajo a dos aguas. */
export function prefabricado({L, W}, {alto = 2.8, cumbrera = 0.55, aulas = 1, frente = 1, panel = 'panelBlanco', marco = 'azulAcero', techo = 'lamina', nervio = 'laminaNervio', zocalo = 'cejaRoja', cruz = false} = {}) {
  const b = L / aulas, vf = frente > 0 ? W : 0, s = [['c', panel, L / 2, W / 2, 0, L, W, alto], ['c', zocalo, L / 2, W / 2, 0, L + 0.06, W + 0.06, 0.3], ...dosAguas({u0: 0, u1: L, v0: 0, v1: W}, {bajo: alto, alto: alto + cumbrera, techo, nervio, muro: panel, vuelo: 0.35, paso: 0.9})];
  const n = Math.max(1, Math.round(b / 2.8)), m = b / n;
  for (const [v, d] of [[0, -1], [W, 1]]) {
    const esFrente = d === frente;
    s.push(['c', marco, 0, v + d * 0.03, 0, 0.12, 0.1, alto, [aulas * n + 1, m]], ['c', marco, L / 2, v + d * 0.03, alto - 0.12, L + 0.1, 0.1, 0.14], ['c', marco, L / 2, v + d * 0.03, 0.28, L, 0.08, 0.08]);
    for (let a = 0; a < aulas; a++) for (let k = 0; k < n; k++) {
      const u = a * b + (k + 0.5) * m;
      if (esFrente && k === 0) s.push(['c', 'puerta', u - m * 0.12, v + d * 0.05, 0.1, 1, 0.08, 2.1], ['c', 'concreto', u - m * 0.12, v + d * 0.65, 0, 1.6, 1.2, 0.12]);
      else s.push(['c', 'vidrio', u, v + d * 0.03, 1.1, m - 0.6, 0.08, 1.05], ['q', marco, u, v + d * 0.08, 1.1, 0.05, 1.05, d], ['l', 'remate', u, v + d * 0.07, 1.02, m - 0.5, 0.12, 0.08]);
      if (cruz && !esFrente) s.push(['k', marco, u - m / 2 + 0.1, v + d * 0.1, 0.35, u + m / 2 - 0.1, v + d * 0.1, alto - 0.25, 0.04, 0.07], ['k', marco, u + m / 2 - 0.1, v + d * 0.1, 0.35, u - m / 2 + 0.1, v + d * 0.1, alto - 0.25, 0.04, 0.07]);
    }
  }
  for (const u of [0, L]) s.push(['c', marco, u, W / 2, 0, 0.1, 0.12, alto + cumbrera * 0.9]);
  return s;
}
/** Barra con bancos bajo una sombrilla o palapa. */
export const palapa = (u, v, {r = 1.7, techo = 'palma'} = {}) => [['t', 'tronco', u, v, 0, 0.1, 0.09, 2.5, 7], ['t', techo, u, v, 2.15, r, 0.06, 1.15, 10], ['t', 'concreto', u, v, 0.68, 0.6, 0.6, 0.08, 10], ['t', 'concreto', u + 0.95, v, 0, 0.22, 0.22, 0.45, 8, [2, -1.9]], ['t', 'concreto', u, v + 0.95, 0, 0.22, 0.22, 0.45, 8, [1, 0, 1, 0, 2, -1.9]]];

// ---------- conjunto Zacatenco: edificios de aulas y edificio Z ----------
/** Edificio de aulas de planta baja y tres pisos: barra, núcleos al norte y anexo bajo al sur, como los 1 a 5 de ESIME. */
export function pabellon(obra, e, {numero, testero = 'ladrillo', siglas = null, fuente, patios = [[0.24, 0.33]], inicioPatio = 3.2}) {
  const p = e.poligonos[0].exterior, eid = e.id, H = 4 * N; obra.propios.add(eid);
  let best = 0, ia = 0; p.forEach((a, i) => { const l = dist(a, p[(i + 1) % p.length]); if (l > best) { best = l; ia = i; } });
  let [a, b] = [p[ia], p[(ia + 1) % p.length]]; if (a[0] > b[0]) [a, b] = [b, a];
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), m0 = [0, 0, g], l = p.map(q => aLocal(m0, q)), uMin = Math.min(...l.map(q => q[0])), uMax = Math.max(...l.map(q => q[0]));
  const vb = l.filter(q => q[0] < uMin + 1.5 || q[0] > uMax - 1.5).map(q => q[1]), medio = (Math.min(...vb) + Math.max(...vb)) / 2, prom = x => x.reduce((s, v) => s + v, 0) / x.length;
  const v0 = prom(vb.filter(v => v < medio)), W = prom(vb.filter(v => v >= medio)) - v0, M = [...aMundo(m0, uMin, v0), g], L = uMax - uMin, q = p.map(x => aLocal(M, x));
  const nucleo = q.filter(x => x[1] < -4), sur = q.filter(x => x[1] > W + 5), us = nucleo.map(x => x[0]), nW = us.filter(u => u < L / 2), nE = us.filter(u => u >= L / 2), nucleos = [nW, nE].map(n => [Math.min(...n), Math.max(...n)]), fn = -prom(nucleo.map(x => x[1]));
  const base = {marco: M, edificio: eid}, vanos = 23, bv = L / vanos, iPaso = Math.round(nucleos[1][0] / bv) - 1, paso = [iPaso * bv, (iPaso + 1) * bv], az = `azotea_${eid}`;
  obra.materiales[az] = {nombre: 'Azotea', color: tonoAzotea(e.azotea ?? '#a4675e'), azotea: true};
  const como = {clase: 'analogia', fuente: [fuente, 'fotos y croquis del IPN de los edificios gemelos 1 a 5 de ESIME Zacatenco']}, tramos = [[bv, paso[0]], [paso[1], L - bv]];
  obra.grupo(`${eid}-cuerpo`, {...base, ...como, que: 'Barra de planta baja y tres pisos con pórtico en ambos testeros y paso peatonal bajo el edificio'}, [
    ['s', az, [[0, 0], [L, 0], [L, W], [0, W]], N, 3 * N], ...tramos.map(([u0, u1]) => ['c', 'muro', (u0 + u1) / 2, W / 2, 0, u1 - u0, W - 0.02, N]), ['c', 'remate', L / 2, W / 2, H, L + 0.2, W + 0.2, 0.05], ['c', az, L / 2, W / 2, H + 0.05, L - 0.5, W - 0.5, 0.05],
    ['c', 'acero', L / 2, 0.05, H, L + 0.3, 0.2, 0.32], ['c', 'acero', L / 2, W - 0.05, H, L + 0.3, 0.2, 0.32], ['c', 'acero', 0.05, W / 2, H, 0.2, W, 0.32, [2, L - 0.1]],
    ...[[0, bv], [L - bv, L], paso].flatMap(([a1, b1]) => [['c', 'plafon', (a1 + b1) / 2, W / 2, N - 0.12, b1 - a1, W, 0.1], ['c', 'lampara', a1 + (b1 - a1) * 0.35, W * 0.2, N - 0.15, 0.6, 1.2, 0.04, [2, (b1 - a1) * 0.3, 1, 0, 4, W * 0.2]], ['w', 'loseta', [[a1, W / 2], [b1, W / 2]], W, 0.185]]),
    ...[0, L].flatMap(u => [0.1, 2.7, W - 0.1].map(v => ['c', 'acero', u, v, 0, 0.34, 0.34, N])), ...paso.flatMap(u => [0.1, W - 0.1].map(v => ['c', 'acero', u, v, 0, 0.32, 0.32, N])),
  ]);
  for (const [rumbo, v, d] of [['norte', 0, -1], ['sur', W, 1]]) obra.grupo(`${eid}-fachada-${rumbo}`, {...base, ...como, que: d > 0 ? 'Fachada sur con persianas exteriores de lama, antepechos de panel y estructura de acero a la vista' : 'Ventana corrida con antepecho de panel, montantes y columnas de acero en la fachada norte'}, [
    ...cinta({u0: 0, u1: L, v, d}, {y0: N, pisos: 3, vano: bv, mod: 5}), ...tramos.flatMap(([u0, u1]) => cinta({u0, u1, v, d}, {vano: bv, mod: 5, columna: 0})), ...(d > 0 ? persianas({u0: 0, u1: L, v, d}, {vano: bv}) : [])]);
  for (const [rumbo, u, d] of [['poniente', 0, -1], ['oriente', L, 1]]) {
    const E = k => u + d * k, s = [['c', testero, E(0.03), W / 2, N, 0.12, W - 0.2, 3 * N]];
    for (const v of [0.1, 2.7, W - 0.1]) s.push(['c', 'acero', E(0.12), v, N, 0.3, 0.34, 3 * N]);
    for (let f = 0; f <= 3; f++) s.push(['c', 'acero', E(0.11), W / 2, N + f * N - (f === 3 ? 0.34 : f ? 0.17 : 0), 0.28, W + 0.1, 0.34]);
    s.push(['r', String(numero), E(0.32), W - 1.7, H - 1.75, 1.3, 1.3, d < 0 ? Math.PI : 0, testero === 'vidriado' ? '#5d6468' : '#e4e5e2'], ['c', 'negro', E(-0.1), 1.2, H + 0.4, 0.45, 0.6, 0.12, [1, 0, 1, 0, 2, W - 2.3]]);
    s.push(['c', 'negro', E(0.2), W - 1.7, H - 1.96 + 0.0, 0.06, 1.5, 0.05, [1, 0, 2, 1.5]], ['c', 'negro', E(0.2), W - 2.45, H - 1.96, 0.06, 0.05, 1.5, [1, 0, 1, 0, 2, 1.5]]); // recuadro del número
    if (siglas) s.push(['c', 'emblema', E(0.18), 1.4, H - 2.6, 0.06, 1.5, 1.95], ['c', 'panelBlanco', E(0.21), 1.4, H - 2.5, 0.06, 1.3, 1.75], ['c', 'emblema', E(0.25), 1.4, H - 2.0, 0.05, 0.24, 1.0, [1, 0, 1, 0, 3, 0.36]], ['r', siglas, E(0.29), 1.4, H - 2.25, 1.2, 0.32, d < 0 ? Math.PI : 0, '#3a4a8c']);
    if (siglas && d > 0) s.push(['c', testero, E(-0.02), (2.9 + W) / 2, 0, 0.14, W - 2.9, N - 0.1], ['c', 'negro', E(0.24), (2.9 + W) / 2, 1.0, 0.16, W - 4.2, 1.5], ['c', 'panelBlanco', E(0.34), (2.9 + W) / 2, 1.1, 0.04, W - 4.5, 1.3], ['c', 'acero', E(0.24), 3.7, 0, 0.12, 0.12, 1.1, [1, 0, 1, 0, 2, W - 4.6]]); // planta baja cerrada con vitrina de avisos
    s.push(['c', 'vidrio', E(-bv + 0.05), W / 2, 0.15, 0.08, W - 0.4, N - 0.45], ['c', 'acero', E(-bv + 0.1), 0.4, 0.15, 0.08, 0.08, N - 0.4, [1, 0, 1, 0, 9, (W - 0.8) / 8]], ['c', 'acero', E(-bv + 0.1), W / 2, 2.35, 0.08, W - 0.4, 0.1], ['c', 'puerta', E(-bv + 0.12), 1.9, 0.15, 0.06, 1.7, 2.2]);
    obra.grupo(`${eid}-testero-${rumbo}`, {...base, ...(siglas ? {clase: 'observado', fuente} : como), que: `Testero ${rumbo} de tabique${testero === 'vidriado' ? ' claro vidriado' : ''} entre perfiles de acero, con el número ${numero}${siglas ? ` y el emblema de ${siglas}` : ''}`}, s);
  }
  nucleos.forEach(([a1, b1], i) => {
    const md = (a1 + b1) / 2;
    obra.grupo(`${eid}-nucleo-${i ? 'oriente' : 'poniente'}`, {...base, ...como, que: 'Núcleo norte: escalera de dos tramos detrás de cancel y cuerpo de sanitarios de tabique'}, [
      ['c', testero, (md + b1) / 2, -fn / 2, 0, b1 - md, fn, H], ['c', testero, a1 + 0.1, -fn / 2, 0, 0.2, fn, H], ['c', az, md, -fn / 2, H, b1 - a1 + 0.2, fn + 0.1, 0.12], ...[a1, md, b1].map(u => ['c', 'acero', u, -fn, 0, 0.32, 0.34, H]),
      ['c', 'acero', md, -fn - 0.04, N - 0.25, b1 - a1, 0.24, 0.3, [1, 0, 4, N]], ['c', 'acero', b1 + 0.04, -fn / 2, N - 0.25, 0.2, fn, 0.3, [1, 0, 4, N]], ['c', 'acero', a1 - 0.04, -fn / 2, N - 0.25, 0.2, fn, 0.3, [1, 0, 4, N]],
      ['c', 'vidrioClaro', (a1 + md) / 2, -fn, N, md - a1 - 0.3, 0.06, 3 * N - 0.1], ['q', 'acero', a1 + (md - a1) / 4, -fn - 0.05, N, 0.07, 3 * N, -1, [3, (md - a1) / 4]], ['c', 'vidrio', (md + b1) / 2, -fn - 0.02, 2.2, b1 - md - 1.4, 0.1, 0.6, [1, 0, 4, N]], ['c', 'puerta', b1 + 0.03, -1.6, 0.15, 0.08, 1, 2.15],
      ...escalera({u0: a1 + 0.25, u1: md - 0.1, v0: -fn + 0.2, v1: -0.1, pisos: 3})]);
  });
  const [x0, x1] = [Math.min(...sur.map(x => x[0])), Math.max(...sur.map(x => x[0]))], y1 = prom(sur.map(x => x[1])), h = 4.2, huecos = patios.map(t => t.map(k => x0 + (x1 - x0) * k)).map(P => [[P[0], W + inicioPatio], [P[1], W + inicioPatio], [P[1], y1 - 2.4], [P[0], y1 - 2.4]]);
  obra.grupo(`${eid}-anexo`, {...base, ...como, que: 'Anexo sur de un nivel alto con patio interior, muros de tabique y ventana alta corrida'}, [
    ['s', 'techoAnexo', [[x0, W], [x1, W], [x1, y1], [x0, y1]], 0, h, huecos], ...huecos.flatMap(hueco => [['s', 'suelo', hueco, 0.05, 0.08], ['t', 'tronco', (hueco[0][0] + hueco[1][0]) / 2, (W + y1) / 2, 0, 0.12, 0.08, 3.4, 6], ['t', 'seto', (hueco[0][0] + hueco[1][0]) / 2, (W + y1) / 2, 3, 1.3, 0.5, 2.2, 7]]),
    ...huecos.flatMap(hueco => hueco.map((q, i) => ['k', 'remate', ...q, h, ...hueco[(i + 1) % 4], h, 0.2, 0.3])), ...muroNave({u0: x0, u1: x1, v: y1, d: 1}, {alto: h, vano: 4.65, muro: testero, pilastra: 'acero', ventana: [2.35, 1.1], porton: 0.5}),
    ...[[x0, -1], [x1, 1]].flatMap(([u, d]) => [['c', testero, u + d * 0.04, (W + y1) / 2, 0, 0.1, y1 - W, h], ['c', 'vidrio', u + d * 0.08, (W + y1) / 2, 2.35, 0.08, y1 - W - 0.4, 1.1], ['c', 'acero', u + d * 0.12, W + (y1 - W) / 3, 0, 0.28, 0.3, h, [1, 0, 1, 0, 3, (y1 - W) / 3]], ['c', 'acero', u + d * 0.1, (W + y1) / 2, h - 0.3, 0.2, y1 - W + 0.3, 0.42]])]);
  obra.grupo(`${eid}-azotea`, {...base, clase: 'ilustrativo', fuente: 'Equipo habitual de azotea; las fuentes no lo muestran', que: 'Tinacos sobre los núcleos, extractores y registros'}, [
    ...nucleos.flatMap(([a1, b1]) => { const u = (a1 + b1 * 3) / 4; return [['c', 'concreto', u, -fn * 0.55, H + 0.1, 4, 1.6, 0.25], ['t', 'negro', u - 1.2, -fn * 0.55, H + 0.35, 0.6, 0.6, 1.3, 10, [3, 1.2]]]; }), ['t', 'metal', L * 0.2, W * 0.35, H + 0.1, 0.22, 0.28, 0.7, 8, [6, L * 0.12]], ['c', 'concreto', L * 0.14, W * 0.7, H + 0.1, 1.1, 1.1, 0.35, [5, L * 0.18]]]);
  return {M, L, W, H, fn, nucleos, anexo: {x0, x1, y1, h}};
}

/** Tramo del edificio Z: cuerpo de cuatro niveles, cancelería al poniente y parasoles inclinados al oriente. `anillo` es la huella completa. */
export function tramoZ(obra, e, {letra, saliente, fuente, remate = false}) {
  const H = 4 * N; obra.propios.add(e.id);
  const p = e.poligonos[0].exterior; let best = 0, k = 0; p.forEach((a, i) => { const l = dist(a, p[(i + 1) % p.length]); if (l > best) { best = l; k = i; } });
  let [a, b] = [p[k], p[(k + 1) % p.length]]; if (a[1] < b[1]) [a, b] = [b, a]; // u hacia el norte: v crece al oriente
  const g = Math.atan2(b[1] - a[1], b[0] - a[0]), M0 = [...a, g], q = p.map(x => aLocal(M0, x)), v1 = Math.max(...q.map(x => x[1])), orientales = q.filter(x => x[1] > v1 - 1), u0 = Math.min(...orientales.map(x => x[0])), u1 = Math.max(...orientales.map(x => x[0]));
  // El muro poniente de la barra es el valor de v más repetido entre los que no son salientes ni el muro oriente.
  const vs = q.map(x => x[1]).filter(v => v < v1 - 5), v0 = Math.max(...vs), M = [...aMundo(M0, u0, v0), g], L = u1 - u0, W = v1 - v0, az = `azotea_${e.id}`, base = {marco: M, edificio: e.id}, vanos = Math.max(2, Math.round(L / 4.75)), bv = L / vanos;
  obra.materiales[az] = {nombre: 'Azotea', color: tonoAzotea(e.azotea ?? '#a4675e'), azotea: true};
  const como = {clase: 'analogia', fuente: [fuente, 'fotos y tesis del IPN del resto del mismo edificio (Z-1 a Z-4)']};
  obra.grupo(`${e.id}-cuerpo`, {...base, ...como, que: 'Cuerpo de planta baja y tres pisos, continuación del edificio Z de ESIME'}, [['s', 'muro', [[0, 0], [L, 0], [L, W], [0, W]], 0, H], ['s', az, [[0, 0], [L, 0], [L, W], [0, W]], H, 0.06], ['c', 'acero', L / 2, 0, H, L, 0.24, 0.34], ['c', 'acero', L / 2, W, H, L, 0.24, 0.34], ['c', 'concreto', 4, W / 2, H, 1.2, 1.2, 0.35, [Math.max(1, Math.floor(L / 12)), 12]], ['s', 'suelo', [[-1, -6], [L + 1, -6], [L + 1, W + 5], [-1, W + 5]], 0, 0.012]]);
  obra.grupo(`${e.id}-fachada-poniente`, {...base, ...como, que: 'Cancelería corrida al poniente: antepecho de panel, montantes y perfiles oscuros'}, cinta({u0: 0, u1: L, v: 0, d: -1}, {pisos: 4, vano: bv}));
  obra.grupo(`${e.id}-fachada-oriente`, {...base, ...como, que: 'Fachada larga con parasoles inclinados claros en los cuatro niveles y antepechos altos'}, [...cinta({u0: 0, u1: L, v: W, d: 1}, {pisos: 4, vano: bv, antepecho: 1.45}), ...toldos({u0: 0, u1: L, v: W, d: 1}, {pisos: 4, vano: bv, vuelo: 1.25})]);
  if (saliente) { // núcleo de escalera en el extremo norte del tramo, donde llega el paso cubierto
    const s = q.map(x => aLocal(M, aMundo(M0, ...x))).filter(x => x[1] < -4 && x[0] > L / 2), a1 = Math.min(...s.map(x => x[0])), b1 = Math.max(...s.map(x => x[0])), f = -Math.min(...s.map(x => x[1]));
    if (s.length > 1 && b1 - a1 > 2) obra.grupo(`${e.id}-escalera`, {...base, ...como, que: `Núcleo de escalera con cancel y letrero de la sección ${letra}`}, [
      ['c', 'ladrillo', b1 - 0.1, -f / 2, 0, 0.2, f, H], ['c', 'ladrillo', a1 + 0.1, -f / 2, N, 0.2, f, 3 * N], ['c', az, (a1 + b1) / 2, -f / 2, H, b1 - a1 + 0.2, f + 0.1, 0.12], ['c', 'vidrioClaro', (a1 + b1) / 2, -f, 0.15, b1 - a1 - 0.4, 0.06, H - 0.4], ['q', 'acero', a1 + (b1 - a1) / 5, -f - 0.05, 0, 0.08, H, -1, [4, (b1 - a1) / 5]], ['c', 'acero', (a1 + b1) / 2, -f - 0.03, N - 0.25, b1 - a1, 0.24, 0.3, [1, 0, 4, N]],
      ...[a1, b1].map(u => ['c', 'acero', u, -f, 0, 0.3, 0.32, H]), ...(letra ? [['r', `LABORATORIOS\nLIGEROS ${letra}`, (a1 + b1) / 2, -f - 0.2, 2.5, Math.min(2.6, b1 - a1 - 0.4), 0.8, -Math.PI / 2, '#174a3a', '#cfd6cf']] : []), ...escalera({u0: a1 + 0.3, u1: b1 - 0.25, v0: -f + 0.2, v1: -0.1, pisos: 3})]);
  }
  for (const [u, d, si] of [[0, -1, remate === 'sur'], [L, 1, remate === 'norte']]) if (si) obra.grupo(`${e.id}-testero`, {...base, ...como, que: 'Testero de tabique entre losas y columnas oscuras'}, [['c', 'ladrillo', u + d * 0.04, W / 2, 0, 0.12, W, H], ['c', 'acero', u + d * 0.12, 0.1, 0, 0.3, 0.34, H, [1, 0, 1, 0, 4, (W - 0.2) / 3]], ['c', 'acero', u + d * 0.11, W / 2, N - 0.2, 0.28, W + 0.2, 0.34, [1, 0, 4, N]], ['r', 'Z', u + d * 0.34, W - 1.8, H - 1.8, 1.4, 1.4, d < 0 ? Math.PI : 0, '#e4e5e2']]);
  return {M, L, W, H};
}

/** Pasos techados del conjunto: `completos` se techan enteros; de `testeros`, sólo los primeros 15 m desde el edificio. */
export function pasosTechados(obra, completos, testeros, fuente, {losa = 'losaTecho', clase = 'analogia', ancho = 2.6, domos = false} = {}) {
  const tono = losa === 'losaRoja' ? 'cubierta roja' : 'losa clara';
  const de = id => obra.base.caminos.find(c => c.osm === id)?.puntos, lista = completos.map(id => [id, de(id)]);
  for (const id of testeros) { const p = de(id); if (p) lista.push([id, [p[0], (() => { const b = p[1], l = dist(p[0], b), t = Math.min(1, 15 / l); return [p[0][0] + (b[0] - p[0][0]) * t, p[0][1] + (b[1] - p[0][1]) * t]; })()]]); }
  for (const [id, p] of lista) if (p) { obra.grupo(`paso-techado-${id.split('/')[1]}`, {clase, fuente, que: `Paso techado de ${tono} sobre postes, como los de ESIME Zacatenco`}, [...techado(p, {ancho, y: 2.7, losa}), ...(domos ? domosEnFila(p, ancho) : [])]); obra.despejar(p); }
}

/** Domos redondos en dos hileras sobre la cubierta de un andador. */
const domosEnFila = (p, ancho) => p.slice(1).flatMap((b, i) => {
  const a = p[i], L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], k = ancho / 4;
  return rango(Math.floor(L / 2.4), j => [-k, k].map(n => ['t', 'domoRosa', a[0] + t[0] * (j + 0.5) * 2.4 - t[1] * n, a[1] + t[1] * (j + 0.5) * 2.4 + t[0] * n, 2.9, 0.34, 0.24, 0.12, 8])).flat();
});

/** Construcción baja de servicio (cafetería): ventana corrida, toldo y mesas con sombrilla al frente. */
export function cafeteria(obra, e, meta, {mesas = 4, alto = 3.4, techo = 'toldo'} = {}) {
  const R = obra.rect(e), d = obra.frente(R);
  obra.cuerpo(e, {...meta, que: 'Volumen bajo de la cafetería'}, {alto, muro: 'panel', pretil: 0.35});
  obra.fachadas(e, {...meta, que: 'Antepecho, ventana corrida y toldo alrededor'}, f => [...cinta(f, {piso: alto, vano: 3.6, mod: 3, travesano: 0, columna: 0.2}), ...toldos(f, {piso: alto - 0.1, vano: 3.6, vuelo: 1.3})], {minimo: 1.8, corto: tramoCorto({pisos: 1})});
  if (mesas) { const v = d > 0 ? R.W + 3.4 : -3.4, p = rango(mesas, i => aMundo(R.M, R.L * (i + 0.5) / mesas, v)); obra.grupo(`${e.id}-mesas`, {...meta, marco: R.M, que: 'Mesas con sombrilla'}, rango(mesas, i => palapa(R.L * (i + 0.5) / mesas, v, {r: 1.3, techo})).flat()); for (const q of p) obra.despejar([q, [q[0] + 0.1, q[1]]], 1.6); }
}

/** Techo de cuatro aguas sobre planta casi cuadrada: faldón en el marco M y cono de cuatro lados en uno girado 45° para que queden alineados. */
export function cuatroAguas(obra, id, M, {u, v, lado, y, alto = 1.8, mat = 'carpa'}, meta) {
  const G = [M[0], M[1], M[2] + Math.PI / 4], [a, b] = aLocal(G, aMundo(M, u, v)), h = lado / 2;
  obra.grupo(`${id}-faldon`, {...meta, marco: M}, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q], i, e) => { const [r, s] = e[(i + 1) % 4]; return ['k', mat, u + p * h, v + q * h, y - 0.25, u + r * h, v + s * h, y - 0.25, 0.06, 0.25]; }));
  obra.grupo(id, {...meta, marco: G}, [['t', mat, a, b, y, lado * Math.SQRT1_2, 0.1, alto, 4]]);
}

/** Piso de concreto de un patio, con juntas opcionales, y sin troncos encima. `caja` = [u0, u1, v0, v1] en el marco M. */
export function patio(obra, id, M, [a, b, c, d], meta, {juntas = 0, mat = 'pisoPatio', libre = true} = {}) {
  const s = [['s', mat, [[a, c], [b, c], [b, d], [a, d]], 0.05, 0.06]];
  if (juntas) s.push(['c', 'junta', (a + b) / 2, c + juntas / 2, 0.07, b - a, 0.05, 0.05, [1, 0, 1, 0, Math.floor((d - c) / juntas), juntas]], ['c', 'junta', a + juntas / 2, (c + d) / 2, 0.07, 0.05, d - c, 0.05, [Math.floor((b - a) / juntas), juntas]]);
  obra.grupo(id, {...meta, marco: M}, s);
  if (libre) for (let u = a + 3; u < b - 2; u += 6) for (let v = c + 3; v < d - 2; v += 6) { const [x, z] = aMundo(M, u, v); obra.claros.push([x - 3.2, z - 3.2, x + 3.2, z + 3.2]); }
}

/** Letras de bloque para plazas (E S T I P N M): trazos rectos de grueso g que miran hacia `d` sobre el eje dado ('u' o 'v'). */
export function letrasBloque(texto, {u = 0, v = 0, y = 0.1, alto = 1.8, ancho = 1.1, paso = 1.45, g = 0.32, fondo = 0.4, eje = 'u', sentido = 1, material = 'blanco'} = {}) {
  const T = {I: [[0, 0, 0, 1]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0.45, 1, 0.45], [1, 0.45, 1, 1]], M: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, 0.5, 0.4], [0.5, 0.4, 1, 1]], N: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, 1, 0]], E: [[0, 0, 0, 1], [0, 0, 1, 0], [0, 0.5, 0.85, 0.5], [0, 1, 1, 1]], S: [[0, 0, 1, 0], [1, 0, 1, 0.5], [0, 0.5, 1, 0.5], [0, 0.5, 0, 1], [0, 1, 1, 1]], T: [[0, 1, 1, 1], [0.5, 0, 0.5, 1]]}, w = ancho - g, h = alto - g;
  return [...texto].flatMap((c, i) => (T[c] ?? []).map(([a, b, p, q]) => {
    const s = t => sentido * (i * paso + (c === 'I' ? 0.5 : t) * w), P = (t, k) => eje === 'u' ? [u + s(t), v, y + k * h] : [u, v + s(t), y + k * h], A = P(a, b), B = P(p, q);
    if (a === p) return eje === 'u' ? ['c', material, A[0], v, y + b * h, g, fondo, (q - b) * h + g] : ['c', material, u, A[1], y + b * h, fondo, g, (q - b) * h + g];
    if (b === q) return eje === 'u' ? ['c', material, (A[0] + B[0]) / 2, v, y + b * h, Math.abs(B[0] - A[0]) + g, fondo, g] : ['c', material, u, (A[1] + B[1]) / 2, y + b * h, fondo, Math.abs(B[1] - A[1]) + g, g];
    return ['k', material, ...A, ...B, fondo, g];
  }));
}
