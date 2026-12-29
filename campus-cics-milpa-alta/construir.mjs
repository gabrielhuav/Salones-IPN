// Construye la maqueta del CICS Unidad Milpa Alta: maqueta.json, georreferencia.json, correspondencia.json, mapa.js y REVISION_50_ZONAS.md.
// Uso: node campus-cics-milpa-alta/construir.mjs
//
// Las huellas de los edificios son de Google Open Buildings v3 (CC BY 4.0, huellas-google.json). OSM aporta los caminos de servicio
// y el contorno; Esri, las copas del bosque. Patios, estacionamientos, canchas y jardines están colocados a ojo.
// Los edificios y módulos salen de traza.json, el sustento de fuentes.json y las 50 zonas de zonas.json.
// Convención del repositorio: x al este, z al sur, metros. El norte queda hacia arriba.
import fs from 'node:fs/promises';
import {canchas as calcularCanchas, cajones as calcularCajones, vida as calcularVida} from '../generador-planteles/entorno.mjs';
import {colocarPuertas, REJA_IPN, ALTO_REJA} from '../generador-planteles/puertas-ipn.mjs';
import {proyeccion, puntoEnAnillo, centroide} from '../generador-planteles/geometria.mjs';

const aqui = new URL('./', import.meta.url);
const leer = async f => JSON.parse(await fs.readFile(new URL(f, aqui), 'utf8'));
const escribir = (f, t) => fs.writeFile(new URL(f, aqui), t, 'utf8');
const [T, F, Z, planteles] = await Promise.all([leer('traza.json'), leer('fuentes.json'), leer('zonas.json'), leer('../generador-planteles/planteles.json')]);
const [osm, aerea, gob] = await Promise.all([leer('osm.json'), leer('referencia-aerea.json'), leer('huellas-google.json')]);
const pr = proyeccion(T.origen);
const contornoOsm = osm.contornos.find(k => k.osm === 'way/673034514').puntos.map(pr.aModelo);
const plantel = planteles['cics-milpa-alta'];
const A = 3.4, r2 = v => Math.round(v * 100) / 100;
const Y2 = 0, YX = T.niveles.explanada;
const [HX, HZ] = [T.poligonoDeTrabajo.ancho / 2, T.poligonoDeTrabajo.fondo / 2];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Huella abierta en metros del modelo; el último punto repite al primero y se quita. */
const huellaDe = id => { const h = gob.huellas.find(q => q.id === id); if (!h) throw new Error(`Sin huella: ${id}`); return h.puntos.slice(0, -1).map(p => pr.aModelo(p).map(r2)); };
const caja2 = a => { const xs = a.map(p => p[0]), zs = a.map(p => p[1]); return {x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs)}; };
/** Agranda una huella casi rectangular alejando cada vértice del centro. */
const agrandar = (a, m) => { const c = centroide(a); return a.map(([x, z]) => [r2(x + Math.sign(x - c[0]) * m), r2(z + Math.sign(z - c[1]) * m)]); };
/** Las copas y las cubiertas de Esri se midieron desde el origen anterior. */
const [ox, oz] = pr.aModelo(aerea.origen), COPAS = aerea.copas.map(([x, z, r]) => [r2(x + ox), r2(z + oz), r]);
for (const e of T.edificios) { e.anillo = huellaDe(e.huella); e.caja = caja2(e.anillo); e.centro = centroide(e.anillo).map(r2); }
/** Dos huellas contiguas se unen por su caja; una sola se usa tal cual. */
for (const e of T.modulos) { const hs = e.huella.map(huellaDe), c = caja2(hs.flat()); e.anillo = hs.length > 1 ? rect(c.x0, c.z0, c.x1, c.z1) : hs[0]; e.caja = caja2(e.anillo); e.centro = centroide(e.anillo).map(r2); }
const E = Object.fromEntries([...T.edificios, ...T.modulos].map(e => [e.id, e]));
for (const e of [...T.edificios, ...T.modulos]) for (const f of e.fuentes) if (!F.fuentes[f]) throw new Error(`${e.id}: fuente desconocida ${f}`);

// ── Grupos de piezas ────────────────────────────────────────────────────────────────────────────────────────────────
const grupos = new Map();
/** Agrega una pieza a un grupo. certeza: documentado (existe según una fuente), foto (visto en foto oficial) o ilustrativo (supuesto). */
function grupo(nombre, certeza, fuente, nota) { const g = {nombre, certeza, fuente, nota, piezas: []}; grupos.set(nombre, g); return g; }
const redondo = v => (Array.isArray(v) ? v.map(redondo) : typeof v === 'number' ? r2(v) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, redondo(w)])) : v);
function pieza(g, n, c, t, d, m) { const p = g.piezas.find(k => (k.n === n || k.n === `${n}_${t}`) && k.t === t); if (p) p.d.push(...redondo(d)); else g.piezas.push({n: g.piezas.some(k => k.n === n) ? `${n}_${t}` : n, c, t, d: redondo(d), ...(m ? {m} : {})}); }
let semilla = 20261224;
const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;

/** Barandal de tres tubos con postes, sobre una polilínea [[x, z, y]…]. */
function barandal(g, n, puntos, color = '#f1f1ec', alto = 1) {
  for (let i = 1; i < puntos.length; i++) {
    const [x1, z1, y1] = puntos[i - 1], [x2, z2, y2] = puntos[i], l = Math.hypot(x2 - x1, z2 - z1), k = Math.max(1, Math.round(l / 2.2));
    for (const h of [alto, alto * 0.66, alto * 0.33]) pieza(g, n, color, 'barras', [[x1, y1 + h, z1, x2, y2 + h, z2, h === alto ? 0.07 : 0.04]]);
    for (let j = 0; j <= k; j++) { const t = j / k, y = y1 + (y2 - y1) * t; pieza(g, n, color, 'cajas', [[x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, 0.07, 0.07, Math.max(0, y - 0.05), alto + 0.08]]); }
  }
}
/** Escalinata maciza: sube de y0 a y1 desde (x, z) hacia la dirección [dx, dz]; cada escalón llega hasta el suelo. */
function escalinata(g, n, x, z, [dx, dz], ancho, y0, y1, color = '#c9c4b7', huellaEsc = 0.33) {
  const k = Math.round((y1 - y0) / 0.16), h = (y1 - y0) / k;
  for (let i = 0; i < k; i++) { const c = (i + 0.5) * huellaEsc; pieza(g, n, color, 'cajas', [[x + dx * c, z + dz * c, dx ? huellaEsc : ancho, dz ? huellaEsc : ancho, 0, y0 + h * (i + 1)]]); }
  return k * huellaEsc;
}
/** Mampostería: piedras de tono y tamaño variables sobre la cara de un muro que da a +z o −z. */
function mamposteria(g, x0, x1, z, y0, y1, lado = 1) {
  const tonos = ['#6b6a66', '#85837c', '#5b5b59'];
  for (let y = y0 + 0.04, f = 0; y < y1 - 0.2; y += 0.42, f++) for (let x = x0 + (f % 2) * 0.45; x < x1 - 0.5;) {
    const w = 0.55 + azar() * 0.55, h = 0.32 + azar() * 0.06, q = Math.floor(azar() * 4);
    if (q < 3) { const zz = z + lado * 0.03, xb = Math.min(x + w, x1 - 0.05); pieza(g, `Piedra_${q}`, tonos[q], 'caras', [[[x, y, zz], [xb, y, zz], [xb, y + h, zz], [x, y + h, zz]]]); }
    x += w + 0.08;
  }
}
// ── Explanada elevada, muro de piedra y escalinatas ─────────────────────────────────────────────────────────────────
const EX = [-106, -78, -73, -50];
const terreno = grupo('Terreno_y_muros', 'foto', 'fotos-oficiales', 'Muro de piedra y explanada un poco más alta que el jardín, vistos en fotos; lugar, medidas y desnivel estimados.');
pieza(terreno, 'Explanada_base', '#c7b7a2', 'prismas', [{p: rect(...EX), b: 0, a: YX, lado: '#77756f'}]);
mamposteria(terreno, EX[0], EX[2], EX[3], 0, YX);
const barandales = grupo('Barandales', 'foto', 'fotos-oficiales', 'Barandal blanco sobre el muro de piedra.');
barandal(barandales, 'Barandal_blanco', [[EX[0], EX[3] - 0.2, YX], [-95, EX[3] - 0.2, YX]]); barandal(barandales, 'Barandal_blanco', [[-84, EX[3] - 0.2, YX], [EX[2], EX[3] - 0.2, YX]]);
barandal(barandales, 'Barandal_blanco', [[EX[0] + 0.2, EX[1], YX], [EX[0] + 0.2, EX[3], YX]]);

// ── Escalinatas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const esc = grupo('Escalinata_principal', 'foto', 'fotos-oficiales', 'Escalinata con jardineras a los lados, vista en fotos; se dibuja en la explanada de Gobierno y su lugar está por confirmar.');
const l1 = escalinata(esc, 'Escalones', -89.5, EX[3] + 4 * 0.33, [0, -1], 11, 0, YX);
escalinata(esc, 'Escalones', -89.5, EX[1] - 4 * 0.33, [0, 1], 11, 0, YX);
for (const x of [-94.8, -84.2]) barandal(barandales, 'Pasamanos_escalinata', [[x, EX[3] + l1, 0], [x, EX[3], YX]], '#e9e9e4', 0.95);
for (const x of [-97.6, -81.4]) {
  pieza(esc, 'Jardinera_muro', '#8a877f', 'cajas', [[x, EX[3] + 3.4, 3.4, 5, 0, 1]]); pieza(esc, 'Jardinera_tierra', '#5f7d43', 'cajas', [[x, EX[3] + 3.4, 2.9, 4.5, 1, 0.12]]);
  for (let i = 0; i < 26; i++) pieza(esc, `Geranios_flor_${i % 2}`, i % 2 ? '#c8323f' : '#e06a7c', 'esferas', [[x + (azar() - 0.5) * 2.4, 1.2, EX[3] + 3.4 + (azar() - 0.5) * 3.8, 0.2]]);
}

// ── Rampas: las cuatro que citan las memorias y la de la terraza ─────────────────────────────────────────────────────
const rampas = grupo('Rampas_de_acceso', 'documentado', 'memoria-2017', 'Rampas de Gobierno, Metrología, Morfología y Clínicas citadas en 2017; el azul y el pasamanos amarillo se ven en fotos. Lugar y largo estimados.');
function rampa(x1, z, x2, ancho, y0, y1) {
  const h = ancho / 2;
  pieza(rampas, 'Rampa_azul', '#3f74b5', 'caras', [[[x1, y0 + 0.02, z - h], [x1, y0 + 0.02, z + h], [x2, y1 + 0.02, z + h], [x2, y1 + 0.02, z - h]]]);
  for (const s of [-h, h]) pieza(rampas, 'Rampa_costado', '#d8d4ca', 'caras', [[[x1, y0, z + s], [x2, y0, z + s], [x2, y1 + 0.02, z + s]]]);
  pieza(rampas, 'Rampa_costado', '#d8d4ca', 'caras', [[[x2, y0, z - h], [x2, y0, z + h], [x2, y1 + 0.02, z + h], [x2, y1 + 0.02, z - h]]]);
  for (const s of [-h, h]) barandal(rampas, 'Pasamanos_amarillo', [[x1, z + s, y0], [x2, z + s, y1]], '#e8b92e', 0.9);
}
// Banqueta de 0.15 m alrededor de cada edificio y rampa corta que la libra.
const banq = grupo('Banquetas', 'ilustrativo', null, 'Banqueta de concreto de 1.8 m alrededor de cada edificio: supuesta, como en los otros planteles.');
for (const e of T.edificios) pieza(banq, 'Banqueta_edificios', '#d2ccbe', 'prismas', [{p: agrandar(e.anillo, 1.8), b: Y2, a: 0.15, lado: '#dcdad0'}]);
for (const [id, s, d] of [['edificio-gobierno', 1, -10], ['edificio-metrologia', -1, 8], ['edificio-morfologia', 1, 6], ['edificio-clinicas', -1, -3]]) { const {caja: c, centro: [x]} = E[id]; rampa(x + d - 2.2, (s > 0 ? c.z1 : c.z0) + s * 2.9, x + d, 1.6, Y2, Y2 + 0.15); }

// ── Edificios ───────────────────────────────────────────────────────────────────────────────────────────────────────
const AZOTEA = aerea.azoteas.comun; // Mediana de las cinco cubiertas en Esri.
const niveles = 'Estimado: las fotos oficiales muestran planta baja sobre columnas y cuatro niveles de ventanas, sin decir en qué edificio.';
const edificios = [
  ...T.edificios.map(e => ({id: e.id, nombre: e.nombre, corto: e.nombre, tipo: 'edificio', identificado: true, osm: [], pisos: e.pisos, pisosFuente: niveles, base: r2(Y2 + 0.15), azotea: AZOTEA,
    fachada: {tipo: 'paneles', modulo: 2.4, columnas: e.columnas}, certeza: 'huella de Google Open Buildings; nombre según el rótulo público del mapa', nota: `${e.documentado} Huella de datos abiertos; altura estimada.`, fuentes: e.fuentes, poligonos: [{exterior: e.anillo, interiores: []}]})),
  ...T.modulos.map(e => ({id: e.id, nombre: e.nombre, corto: e.corto, tipo: 'edificio', identificado: e.id !== 'construccion-oriente' && e.id !== 'nave-norponiente', osm: [], pisos: 1, pisosFuente: 'Estimado: un nivel.', base: 0, azotea: e.azotea,
    fachada: {tipo: 'modulo', modulo: 4.5, frente: -1}, certeza: 'huella de Google Open Buildings', nota: `${e.documentado} Altura estimada.`, fuentes: e.fuentes, poligonos: [{exterior: e.anillo, interiores: []}]})),
];
const porId = new Map(edificios.map(e => [e.id, e]));
const YE = Y2 + 0.15, YT = YE + A * 5;

/** Pieza escrita a lo largo de x; con `h` se gira para correr a lo largo de z. */
const piezaEje = (h, g, n, c, t, d, m) => pieza(g, n, c, t, !h ? d : t === 'cajas' ? d.map(([x, z, w, f, ...r]) => [z, x, f, w, ...r]) : d.map(([a, ya, b, e, yb, f, ...r]) => [b, ya, a, f, yb, e, ...r]), m);
const puentes = grupo('Puentes', 'documentado', 'memoria-2019-2021', 'La memoria de 2019 cita los puentes que unen a los edificios; las fotos muestran cancelería y diagonales. El lugar de estos dos pasos sale de las huellas abiertas; su altura es estimada.');
for (const p of T.puentes) {
  const h = p.de[0] === p.a[0], [x1, x2, z] = h ? [p.de[1], p.a[1], p.de[0]] : [p.de[0], p.a[0], p.de[1]], l = x2 - x1, xm = (x1 + x2) / 2, y = YE + A, w = 3;
  const pieza = (g, n, c, t, d, m) => piezaEje(h, g, n, c, t, d, m);
  pieza(puentes, 'Losa_puente', '#e2ddd2', 'cajas', [[xm, z, l + 0.4, w, y - 0.42, 0.42], [xm, z, l + 0.4, w + 0.3, y + 2.75, 0.22]]);
  pieza(puentes, 'Faldon_puente', '#741d3c', 'cajas', [-1, 1].flatMap(s => [[xm, z + s * (w / 2 + 0.04), l, 0.08, y - 0.45, 0.4], [xm, z + s * (w / 2 + 0.19), l, 0.08, y + 2.72, 0.28]]));
  const n = Math.round(l / 3), m = l / n;
  for (const s of [-1, 1]) {
    pieza(puentes, 'Vidrio_puente', '#6d8694', 'cajas', [[xm, z + s * (w / 2 - 0.08), l, 0.05, y, 2.75]], {roughness: 0.25});
    for (let i = 0; i <= n; i++) pieza(puentes, 'Perfil_puente', '#f0efe9', 'cajas', [[x1 + i * m, z + s * w / 2, 0.1, 0.1, y, 2.75]]);
    for (let i = 0; i < n; i++) { const a = x1 + i * m, b = a + m, k = i % 2; pieza(puentes, 'Diagonal_puente', '#f0efe9', 'barras', [[a, y + (k ? 2.7 : 0.05), z + s * (w / 2 + 0.02), b, y + (k ? 0.05 : 2.7), z + s * (w / 2 + 0.02), 0.13]]); }
    pieza(puentes, 'Perfil_puente', '#f0efe9', 'cajas', [[xm, z + s * w / 2, l, 0.08, y + 1.05, 0.07]]);
  }
}
const porticos = grupo('Porticos_de_entrada', 'ilustrativo', null, 'Pasos techados al norte de Clínicas y de Metrología. La huella es de datos abiertos; la altura y las columnas son supuestas.');
for (const id of ['portico-clinicas', 'portico-metrologia']) {
  const c = caja2(huellaDe(id)), x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2, w = c.x1 - c.x0, d = c.z1 - c.z0, n = Math.max(1, Math.round(d / 4));
  pieza(porticos, 'Portico_techo', '#a8584c', 'cajas', [[x, z, w, d, 3, 0.25]]); pieza(porticos, 'Portico_piso', '#d2ccbe', 'losas', [{p: rect(c.x0, c.z0, c.x1, c.z1), y: 0.04}]);
  for (let i = 0; i <= n; i++) for (const s of [c.x0 + 0.3, c.x1 - 0.3]) pieza(porticos, 'Portico_columna', '#efece4', 'cajas', [[s, c.z0 + 0.3 + (d - 0.6) * i / n, 0.3, 0.3, 0, 3]]);
}

const emer = grupo('Escaleras_de_emergencia', 'documentado', 'memoria-2017', 'Su instalación empezó el 23 de noviembre de 2017; las fotos muestran escaleras metálicas techadas de cuatro descansos en las cabeceras. Lado y lugar estimados.');
for (const k of T.escalerasDeEmergencia) {
  const g = k.giro * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), P = (u, v) => [k.x + u * c - v * s, k.z + u * s + v * c];
  const caja = (n, col, u, v, w, d, y, h) => { const [x, z] = P(u, v); pieza(emer, n, col, 'cajas', [[x, z, w, d, y, h, g]]); };
  const barra = (n, col, u1, v1, y1, u2, v2, y2, w) => { const [a, b] = P(u1, v1), [e, f] = P(u2, v2); pieza(emer, n, col, 'barras', [[a, y1, b, e, y2, f, w]]); };
  const Lg = 6.4, An = 2.6, alto = A * 4 + 2.9;
  caja('Firme_escalera', '#cfcabd', 0, 0, Lg + 0.6, An + 0.5, Y2, 0.15);
  for (const u of [-Lg / 2, 0, Lg / 2]) for (const v of [-An / 2, An / 2]) caja('Poste_escalera_metalica', '#8f969b', u, v, 0.14, 0.14, YE, alto);
  caja('Techo_escalera', '#741d3c', 0, 0, Lg + 0.8, An + 0.8, YE + alto, 0.14);
  for (let n = 1; n <= 4; n++) {
    const y = YE + A * n, ym = y - A / 2;
    caja('Descanso_escalera', '#b9bec1', Lg / 2 - 0.65, 0, 1.3, An, y - 0.12, 0.12); caja('Descanso_escalera', '#b9bec1', -Lg / 2 + 0.65, 0, 1.3, An, ym - 0.12, 0.12);
    barra('Zanca_escalera', '#9aa1a5', Lg / 2 - 1.3, 0.65, y - A - 0.06 + (n === 1 ? 0.06 : 0), -Lg / 2 + 1.3, 0.65, ym - 0.06, 0.2); barra('Zanca_escalera', '#9aa1a5', -Lg / 2 + 1.3, -0.65, ym - 0.06, Lg / 2 - 1.3, -0.65, y - 0.06, 0.2);
    for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10; caja('Peldano_escalera', '#c3c8cb', Lg / 2 - 1.3 - t * (Lg - 2.6), 0.65, 0.36, 1.15, y - A + t * A / 2, 0.05); caja('Peldano_escalera', '#c3c8cb', -Lg / 2 + 1.3 + t * (Lg - 2.6), -0.65, 0.36, 1.15, ym + t * A / 2, 0.05); }
    for (const v of [-An / 2, An / 2]) { barra('Barandal_escalera', '#d9b23a', -Lg / 2, v, y + 0.95, Lg / 2, v, y + 0.95, 0.06); barra('Barandal_escalera', '#d9b23a', -Lg / 2, v, ym + 0.95, Lg / 2, v, ym + 0.95, 0.06); }
  }
}

const azoteas = grupo('Azoteas', 'documentado', 'memoria-2023', 'Impermeabilización de todos los edificios y cambio de domos en Gobierno (2023). Cantidad y lugar de domos, tinacos y cubos: estimados.');
for (const e of T.edificios) {
  const [cx, cz] = e.centro, {x0, x1, z0, z1} = e.caja, y = YT + 0.02, caja = (n, c, x, z, w, d, y0, a) => pieza(azoteas, n, c, 'cajas', [[x, z, w, d, y0, a]]);
  for (const s of [-1, 1]) { const x = cx + s * (x1 - x0) * 0.32, z = z0 + 6; caja('Cubo_de_escalera', '#dcd7ca', x, z, 5.4, 4.2, y, 2.6); caja('Cubo_de_escalera_techo', '#a8584c', x, z, 5.8, 4.6, y + 2.6, 0.16); caja('Cubo_puerta', '#4b5054', x, z + 2.12, 1, 0.06, y, 2.1); }
  for (const u of [-3.4, -1.2, 1]) { pieza(azoteas, 'Tinaco', '#2a2b2d', 'cilindros', [[cx + u, z1 - 4, 0.62, y + 0.25, 1.35], [cx + u, z1 - 4, 0.62, y + 1.6, 0.25, 0.25]]); caja('Base_tinaco', '#cfcabd', cx + u, z1 - 4, 1.4, 1.4, y, 0.25); }
  for (const u of [-9, -4.5, 4.5, 9]) caja('Ducto_ventilacion', '#c9c4b7', cx + u, z1 - 8, 0.9, 0.9, y, 0.9);
  if (e.id === 'edificio-gobierno') { // lucernarios en hilera al norte y cuadrícula de domos al sur
    for (let i = 0; i < 7; i++) { caja('Lucernario_base', '#c9b3aa', cx - 1, cz - 14 + i * 2.2, 15, 1.1, y, 0.55); caja('Lucernario_vidrio', '#6f5a55', cx - 1, cz - 14 + i * 2.2, 14.6, 0.7, y + 0.55, 0.05); }
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { caja('Domo_base', '#e6e2d8', cx - 7 + i * 2.4, cz + 6 + j * 2.4, 2.1, 2.1, y, 0.3); caja('Domo_vidrio', '#dfe8ea', cx - 7 + i * 2.4, cz + 6 + j * 2.4, 1.8, 1.8, y + 0.3, 0.25); }
  } else if (e.id !== 'edificio-morfologia') { // patio chico al centro de Clínicas, Laboratorios y Metrología
    caja('Patio_hueco', '#3a3735', cx, cz, 5, 5, y, 0.03); for (const s of [-1, 1]) { caja('Patio_pretil', '#d9cfc6', cx + s * 2.6, cz, 0.25, 5.4, y, 0.5); caja('Patio_pretil', '#d9cfc6', cx, cz + s * 2.6, 5.4, 0.25, y, 0.5); }
  }
  // Parasoles blancos de la fachada sur, vistos desde arriba en los cinco edificios.
  for (let n = 1; n <= 4; n++) caja('Parasol_sur', '#f3f1ea', cx, z1 + 0.55, x1 - x0 - 3, 0.9, YE + A * (n + 1) - 0.7, 0.12);
  for (let x = x0 + 1.6; x < x1 - 1.5; x += 3) for (let n = 1; n <= 4; n++) caja('Parasol_montante', '#f3f1ea', x, z1 + 0.55, 0.12, 0.9, YE + A * n + 0.6, A - 0.9);
}
{ const [x, z] = [E['edificio-metrologia'].centro[0] + 8, E['edificio-metrologia'].centro[1] + 6], y = YT; const antena = grupo('Antena_de_azotea', 'foto', 'fotos-oficiales', 'Antena sobre una azotea; edificio por confirmar.'); pieza(antena, 'Mastil_antena', '#c9ced1', 'barras', [[x, y, z, x, y + 7, z, 0.14], ...[[3, 0], [-1.5, 2.4], [-1.5, -2.4]].map(([a, b]) => [x, y + 5, z, x + a, y, z + b, 0.04])]); }

// ── Explanada, terraza y andadores de la plataforma ─────────────────────────────────────────────────────────────────
const expl = grupo('Explanada', 'documentado', 'memoria-2018', 'Explanada principal citada en 2018 y 2019; la retícula del pavimento, las esferas y los cipreses se ven en fotos. Medidas estimadas.');
pieza(expl, 'Plaza_explanada', '#ded6c6', 'losas', [{p: rect(...EX), y: YX + 0.03}]);
for (let x = EX[0]; x <= EX[2] + 0.1; x += 5.5) pieza(expl, 'Junta_explanada', '#a95f50', 'cintas', [[x, EX[1], x, EX[3], 0.28, YX + 0.05]]);
for (let z = EX[1]; z <= EX[3] + 0.1; z += 5.6) pieza(expl, 'Junta_explanada', '#a95f50', 'cintas', [[EX[0], z, EX[2], z, 0.28, YX + 0.05]]);
const and = grupo('Patios_de_concreto', 'ilustrativo', null, 'Patios de concreto junto a la explanada, al norte de Clínicas y entre Clínicas y Morfología. Lugar y medidas estimados a ojo.');
const PATIOS = [[-32, -140, -6, -111], [-50, -56, -8, -46], [-9, -9, 30, -6]];
pieza(and, 'Andador_concreto', '#d9d1c1', 'losas', PATIOS.map(k => ({p: rect(...k), y: 0.03})));
const anillo = grupo('Circulo_en_el_prado', 'ilustrativo', null, 'Círculo claro sobre el pasto, entre Morfología y la Biblioteca. Lugar y diámetro estimados a ojo.');
for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832; pieza(anillo, 'Circulo_borde', '#d8d2c4', 'cintas', [[77 + 6.5 * Math.cos(a), -43 + 6.5 * Math.sin(a), 77 + 6.5 * Math.cos(b), -43 + 6.5 * Math.sin(b), 0.9, 0.05]]); }
const fuente = grupo('Fuente', 'documentado', 'memoria-2019-2021', 'Rehabilitada en 2019. Forma y lugar estimados.');
const FU = [-24, -130];
pieza(fuente, 'Fuente_brocal', '#8a877f', 'cilindros', [[...FU, 4.6, Y2, 0.55]]); pieza(fuente, 'Fuente_agua', '#7fb6cc', 'cilindros', [[...FU, 4.15, Y2 + 0.55, 0.04]], {roughness: 0.2});
pieza(fuente, 'Fuente_pedestal', '#b9b4a8', 'cilindros', [[...FU, 0.5, Y2 + 0.5, 1.3], [...FU, 0.6, Y2 + 1.8, 0.35, 1.5]]); pieza(fuente, 'Fuente_chorro', '#dcecf2', 'cilindros', [[...FU, 0.14, Y2 + 2.1, 1.1, 0.04]]);
const asta = grupo('Asta_bandera', 'documentado', 'memoria-2019-2021', 'Mantenimiento en septiembre de 2020. Altura y lugar estimados; bandera sin escudo.');
const AS = [-89.5, -64], YA = YX;
pieza(asta, 'Base_asta', '#c9c4b7', 'cajas', [[...AS, 5, 5, YA, 0.35], [...AS, 3.4, 3.4, YA + 0.35, 0.35], [...AS, 1.6, 1.6, YA + 0.7, 0.5]]); pieza(asta, 'Asta', '#d9dcdf', 'cilindros', [[...AS, 0.12, YA + 1.2, 14, 0.07]]);
[['#006847', 0], ['#ffffff', 1], ['#ce1126', 2]].forEach(([c, i]) => { const x = AS[0] + 0.1 + i * 1.2, y = YA + 12.6; pieza(asta, `Bandera_${i}`, c, 'caras', [[[x, y, AS[1]], [x + 1.2, y, AS[1]], [x + 1.2, y + 2.2, AS[1]], [x, y + 2.2, AS[1]]]]); });

// ── Jardinería ──────────────────────────────────────────────────────────────────────────────────────────────────────
const coniferas = [], frondosas = [];   // [x, z, radio, alto|null, base]
const jard = grupo('Jardineras_y_setos', 'foto', 'fotos-oficiales', 'Jardineras redondas, esferas de seto y geranios vistos en fotos; cantidad y lugar ilustrativos.');
function jardinera(x, z, y, arbol = true) {
  pieza(jard, 'Jardinera_redonda', '#8a877f', 'cilindros', [[x, z, 1.7, y, 0.5]]); pieza(jard, 'Jardinera_verde', '#6d8f4c', 'cilindros', [[x, z, 1.5, y + 0.5, 0.06]]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; pieza(jard, 'Geranios_flor', '#c8323f', 'esferas', [[x + Math.cos(a) * 1.15, y + 0.62, z + Math.sin(a) * 1.15, 0.2]]); }
  if (arbol) frondosas.push([x, z, 1.5, y + 0.3]);
}
for (const [x, z] of [[-103, -74], [-103, -64], [-103, -54], [-76, -74], [-76, -64], [-76, -54]]) jardinera(x, z, YX);
for (const [x, z] of [[-29, -114], [-9, -114], [-9, -137], [-46, -51], [-12, -51]]) jardinera(x, z, 0, false);
for (let x = -120; x <= -58; x += 5.8) pieza(jard, 'Seto_esfera', '#4f7f45', 'esferas', [[x, 0.77, -20, 0.77]]);
// Jardín de acceso con las letras CICS en seto.
const letras = grupo('Letras_CICS_de_seto', 'foto', 'fotos-oficiales', 'Jardín de acceso con «CICS» en seto recortado; tamaño y lugar estimados.');
const GL = {C: ['0111', '1000', '1000', '1000', '1000', '1000', '0111'], I: ['111', '010', '010', '010', '010', '010', '111'], S: ['0111', '1000', '1000', '0110', '0001', '0001', '1110']};
const LT = [-151, -41];   // esquina surponiente del jardín de letras
pieza(letras, 'Pasto_letras', '#9cc07a', 'losas', [{p: rect(LT[0], LT[1] - 19, LT[0] + 38, LT[1]), y: 0.09}]);
{ let x = LT[0] + 5; for (const k of 'CICS') { GL[k].forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') pieza(letras, 'Seto_letra', '#3f7038', 'cajas', [[x + i * 1.55, LT[1] - 15.4 + j * 1.95, 1.6, 2, 0, 0.75]]); })); x += (GL[k][0].length + 1) * 1.55; } }
for (let i = 0; i < 60; i++) pieza(letras, `Geranios_acceso_${i % 2}`, i % 2 ? '#c8323f' : '#e58a97', 'esferas', [[LT[0] + 1 + azar() * 36, 0.25, LT[1] - 1.6 + azar() * 1.1, 0.24]]);

// ── Suelo a nivel de calle ──────────────────────────────────────────────────────────────────────────────────────────
const sup = (tipo, id, ext, extra = {}) => ({tipo, osm: `trazo/${id}`, ...extra, poligonos: [{exterior: ext, interiores: []}]});
const superficies = [
  sup('estacionamiento', 'estacionamiento-autobuses', rect(-122, -15, -56, 18), {color: '#5d5a58'}), sup('estacionamiento', 'estacionamiento-docentes', rect(-148, -134, -110, -115), {color: '#6d6863'}),
  sup('estacionamiento', 'estacionamiento-alumnos', rect(18, -170, 54, -135), {color: '#6d6863'}), sup('estacionamiento', 'estacionamiento-metrologia', rect(-44, 66, -16, 94), {color: '#a3937c'}),
  sup('cancha', 'futbol-rapido', rect(79, -165, 92, -125), {deporte: 'soccer', cesped: true}), sup('cancha', 'basquetbol', rect(59.5, -159, 74.5, -131), {deporte: 'basketball', color: '#a65f5c'}),
  sup('jardin', 'jardin-etnobotanico', rect(-43, -4, -10, 38)), sup('jardin', 'jardin-de-acceso', rect(-154, -62, -110, -39)), sup('jardin', 'prado-sur-de-morfologia', rect(-6, -4, 27, 40)),
  sup('jardin', 'prado-de-laboratorios', rect(64, -116, 98, -62)), sup('jardin', 'area-de-recreacion', rect(58, -58, 100, -12)), sup('jardin', 'prado-de-quirofanos', rect(33, -5, 104, 40)),
];
const CIRC = [[66, -120], [98, -120], [114, -96], [106, -60], [148, -36], [158, 26], [124, 56], [58, 58], [36, 44]];
// La carretera de entrada y su ramal son de OSM; se cortan en el límite de trabajo.
const via = id => osm.elementos.find(e => e.osm === id).puntos.map(pr.aModelo), LZ = -HZ + 3;
const entrada = via('way/673035268').map(p => p.map(r2)), kE = entrada.findIndex(p => p[1] > LZ), [eA, eB] = [entrada[kE - 1], entrada[kE]];
const carretera = [[r2(eA[0] + (eB[0] - eA[0]) * (LZ - eA[1]) / (eB[1] - eA[1])), LZ], ...entrada.slice(kE)];
const ramal = via('way/861038641').map(p => p.map(r2)), XC = z => { for (let i = 1; i < carretera.length; i++) { const [a, b] = [carretera[i - 1], carretera[i]]; if (z >= a[1] && z <= b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return carretera.at(-1)[0]; };
const caminos = [
  {tipo: 'servicio', osm: 'way/673035268', puntos: carretera}, {tipo: 'servicio', osm: 'way/861038641', puntos: ramal},
  {tipo: 'servicio', osm: 'trazo/entrada-docentes', puntos: [[r2(XC(-125)), -125], [-148, -125]]}, {tipo: 'servicio', osm: 'trazo/entrada-alumnos', puntos: [[36, LZ], [36, -170]]},
  {tipo: 'servicio', osm: 'trazo/entrada-metrologia', puntos: [ramal[1], [-50, 44], [-38, 66]]}, {tipo: 'servicio', osm: 'trazo/circuito-biologico', puntos: CIRC},
  {tipo: 'peatonal', osm: 'trazo/andador-explanada', puntos: [[-89.5, -46], [-89.5, -38], [-54, -42], [-50, -50]]}, {tipo: 'peatonal', osm: 'trazo/andador-gobierno', puntos: [[-68, -100], [-46, -98], [-32, -112]]},
  {tipo: 'peatonal', osm: 'trazo/andador-carretera', puntos: [[r2(XC(-34) + 3), -34], [-104, -34], [-89.5, -38]]}, {tipo: 'peatonal', osm: 'trazo/andador-metrologia', puntos: [[31.5, -7.5], [31.5, 24], [12, 70], [-9, 104]]},
  {tipo: 'peatonal', osm: 'trazo/andador-quirofanos', puntos: [[30, -8.5], [105, -8.5]]}, {tipo: 'peatonal', osm: 'trazo/andador-laboratorios', puntos: [[-6, -126], [14, -124], [20, -118.5]]},
];
const vial = grupo('Senalamiento_vial', 'foto', 'fotos-oficiales', 'Circuito de asfalto con línea blanca, visto en fotos; trazo estimado a ojo.');
for (let i = 1; i < CIRC.length; i++) { pieza(vial, 'Asfalto_circuito', '#8d8c88', 'cintas', [[...CIRC[i - 1], ...CIRC[i], 5, 0.115]]); pieza(vial, 'Asfalto_curva', '#8d8c88', 'cilindros', [[...CIRC[i], 2.5, 0, 0.117]]); pieza(vial, 'Linea_circuito', '#f4f1e6', 'cintas', [[...CIRC[i - 1], ...CIRC[i], 0.14, 0.13]]); }
for (let z = LZ + 4; z < 48; z += 6) pieza(vial, 'Linea_calle', '#e0b43a', 'cintas', [[r2(XC(z)), z, r2(XC(z + 3)), z + 3, 0.12, 0.125]]);
for (let i = 0; i < 7; i++) pieza(vial, 'Raya_paso_peatonal', '#f4f1e6', 'cintas', [[r2(XC(-34) - 2.3), -37 + i, r2(XC(-34) + 2.3), -37 + i, 0.5, 0.135]]);
const brecha = grupo('Brecha_cortafuego', 'documentado', 'memoria-2022', 'Las memorias citan brechas cortafuego en el predio; esta franja es una muestra y su lugar está por confirmar.');
pieza(brecha, 'Brecha_tierra', '#c3a27c', 'cintas', [[-172, 168, 172, 168, 5, 0.05]]);

// ── Canchas ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const mallaC = grupo('Mallas_de_canchas', 'documentado', 'memoria-2024', 'Malla ciclónica en las canchas de futbol y basquetbol (2024). Alto estimado de 4 m.');
function cerca(x0, z0, x1, z1, puerta) {
  const lados = [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]];
  lados.forEach(([a, b, c, d], i) => {
    const l = Math.hypot(c - a, d - b), n = Math.round(l / 3), ux = (c - a) / l, uz = (d - b) / l, tramos = i === puerta ? [[0, l / 2 - 1.2], [l / 2 + 1.2, l]] : [[0, l]];
    for (let k = 0; k <= n; k++) if (tramos.some(([s, e]) => k * l / n >= s && k * l / n <= e)) pieza(mallaC, 'Poste_malla', '#aeb5b9', 'cilindros', [[a + ux * k * l / n, b + uz * k * l / n, 0.05, 0, 4]]);
    for (const [s, e] of tramos) {
      const P = t => [a + ux * t, b + uz * t], [p1, p2] = [P(s), P(e)];
      for (const y of [0.1, 2, 4]) pieza(mallaC, 'Poste_malla_tubo', '#aeb5b9', 'barras', [[p1[0], y, p1[1], p2[0], y, p2[1], 0.05]]);
      pieza(mallaC, 'Malla_ciclonica', '#b9c2c6', 'caras', [[[p1[0], 0.05, p1[1]], [p2[0], 0.05, p2[1]], [p2[0], 4, p2[1]], [p1[0], 4, p1[1]]]], {transparent: true, opacity: 0.28, depthWrite: false});
    }
  });
}
cerca(77, -167.5, 94, -122.5, 3); cerca(57.5, -161, 76.5, -129, 2);
const barda = grupo('Barda_de_futbol_rapido', 'foto', 'fotos-oficiales', 'Muro azul junto a las canchas visto en fotos; se interpreta como la barda de la cancha de futbol rápido que cita la memoria de 2023.');
for (const [x, z, w, d] of [[85.5, -165.2, 13.4, 0.2], [85.5, -124.8, 13.4, 0.2], [92.2, -145, 0.2, 40.4], [78.8, -156, 0.2, 18], [78.8, -134, 0.2, 18]]) { pieza(barda, 'Barda_azul', '#2f66ad', 'cajas', [[x, z, w, d, 0, 1.15]]); pieza(barda, 'Barda_filo', '#f1f1ec', 'cajas', [[x, z, w + 0.06, d + 0.06, 1.15, 0.08]]); }
const gradas = grupo('Gradas', 'ilustrativo', null, 'Gradas de concreto junto a las canchas: supuestas.');
for (let i = 0; i < 3; i++) pieza(gradas, 'Grada_concreto', '#cbc6ba', 'cajas', [[95.6 + i * 0.8, -145, 0.8, 22, 0, 0.42 * (i + 1)]]);

// ── Acceso, estacionamiento y servicios ─────────────────────────────────────────────────────────────────────────────
const acc = grupo('Acceso_vehicular', 'documentado', 'memoria-2019-2021', 'La memoria de 2020 cita la pluma de acceso. Caseta, letrero y lugar estimados.');
const CA = [r2(XC(-168)), -168];   // la entrada cruza el frente norte por la carretera de OSM
pieza(acc, 'Caseta_cuerpo', '#ecebe4', 'cajas', [[CA[0] + 7, CA[1], 3.4, 2.8, 0, 2.6]]); pieza(acc, 'Caseta_techo', '#741d3c', 'cajas', [[CA[0] + 7, CA[1], 4.4, 3.8, 2.6, 0.2]]);
pieza(acc, 'Caseta_ventanas', '#4d5c67', 'cajas', [[CA[0] + 7, CA[1] + 1.45, 2.4, 0.06, 1.1, 1.1], [CA[0] + 7, CA[1] - 1.45, 2.4, 0.06, 1.1, 1.1], [CA[0] + 5.25, CA[1], 0.06, 1.8, 1.1, 1.1]]);
pieza(acc, 'Pluma_poste', '#4b5054', 'cajas', [[CA[0] + 3.4, CA[1], 0.35, 0.35, 0, 1.1]]); for (let i = 0; i < 9; i++) pieza(acc, `Pluma_brazo_${i % 2}`, i % 2 ? '#f1f1ec' : '#c8312b', 'cajas', [[CA[0] + 3 - i * 0.7, CA[1], 0.7, 0.1, 0.95, 0.1]]);
pieza(acc, 'Pluma_apoyo', '#4b5054', 'cajas', [[CA[0] - 2.9, CA[1], 0.2, 0.2, 0, 0.94]]);
pieza(acc, 'Letrero_muro', '#77756f', 'cajas', [[CA[0] + 16, CA[1] + 1, 11, 0.6, 0, 1.9]]); pieza(acc, 'Letrero_placa', '#741d3c', 'cajas', [[CA[0] + 16, CA[1] + 0.66, 9.6, 0.1, 0.45, 1.05]]);
const BX = -84, BZ = 12;
const bus = grupo('Autobus', 'documentado', 'memoria-2023', 'La memoria de 2023 cita el autobús del plantel; posición ilustrativa.');
pieza(bus, 'Autobus_cuerpo', '#f2f1ec', 'cajas', [[BX, BZ, 11.4, 2.5, 0.45, 2.7]]); pieza(bus, 'Autobus_franja', '#741d3c', 'cajas', [[BX, BZ, 11.46, 2.56, 1.1, 0.35]]); pieza(bus, 'Autobus_ventanas', '#3d4a55', 'cajas', [[BX, BZ, 10.4, 2.56, 1.75, 0.95], [BX + 5.72, BZ, 0.06, 2.2, 1.4, 1.4]], {roughness: 0.3});
pieza(bus, 'Autobus_llantas', '#2a2b2d', 'cajas', [BX - 3.8, BX + 3.6].flatMap(x => [[x, BZ - 1.1, 0.95, 0.35, 0, 0.95], [x, BZ + 1.1, 0.95, 0.35, 0, 0.95]]));
const agua = grupo('Captadores_de_lluvia', 'documentado', 'memoria-2023', 'Cinco captadores de agua pluvial instalados en 2023; se dibuja uno junto a cada edificio y su lugar está por confirmar.');
for (const [x, z] of [[-111, -92], [-33.5, -84], [24, -101], [31.8, -36], [-38, 128]]) { pieza(agua, 'Captador_base', '#cfcabd', 'cajas', [[x, z, 3, 3, Y2, 0.3]]); pieza(agua, 'Captador_tanque', '#2f3b44', 'cilindros', [[x, z, 1.2, Y2 + 0.3, 2, 1.2], [x, z, 1.2, Y2 + 2.3, 0.35, 0.4]]); pieza(agua, 'Captador_bajada', '#e9e9e4', 'cilindros', [[x + 1.25, z, 0.07, Y2, 3]]); }
const torre = grupo('Torre_de_telefonia', 'documentado', 'memoria-2025', 'Radio base celular instalada entre el 10 de octubre y el 3 de noviembre de 2025. Altura (30 m) y lugar estimados.');
{ const x = 160, z = -160, H = 30, n = 10, a = y => 1.7 - y / H * 1.25, K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  pieza(torre, 'Base_torre', '#c4bfb2', 'cajas', [[x, z, 5, 5, 0, 0.3]]);
  for (let i = 0; i < n; i++) { const y0 = 0.25 + i * (H - 0.25) / n, y1 = 0.25 + (i + 1) * (H - 0.25) / n; K.forEach(([p, r], k) => { const [s, t] = K[(k + 1) % 4], c = i % 2 ? '#f1f1ec' : '#c8312b', nm = `Torre_celosia_${i % 2}`; pieza(torre, nm, c, 'barras', [[x + p * a(y0), y0, z + r * a(y0), x + p * a(y1), y1, z + r * a(y1), 0.16], [x + p * a(y0), y0, z + r * a(y0), x + s * a(y1), y1, z + t * a(y1), 0.08], [x + p * a(y1), y1, z + r * a(y1), x + s * a(y1), y1, z + t * a(y1), 0.08]]); }); }
  for (const g of [0, 2.094, 4.189]) { const px = x + Math.cos(g) * 1, pz = z + Math.sin(g) * 1; pieza(torre, 'Torre_brazo', '#8f969b', 'barras', [[x, H - 1.6, z, px, H - 1.6, pz, 0.1]]); pieza(torre, 'Torre_panel', '#e9e9e4', 'cajas', [[px, pz, 0.18, 0.4, H - 2.6, 2, g]]); }
  barandal(torre, 'Cerca_torre', [[x - 4.5, z - 4.5, 0], [x + 4.5, z - 4.5, 0], [x + 4.5, z + 4.5, 0], [x - 4.5, z + 4.5, 0], [x - 4.5, z - 4.5, 0]], '#9aa1a5', 1.9); }

// ── Jardín etnobotánico ─────────────────────────────────────────────────────────────────────────────────────────────
const etno = grupo('Jardin_etnobotanico', 'documentado', 'comite-ambiental', 'Jardín con 30 magueyes y 50 plantas medicinales plantados en julio de 2026; la palapa de teja con postes de madera se ve en fotos. Trazo y lugar estimados.');
const PA = [-32, 6];
pieza(etno, 'Palapa_piso', '#c7b7a2', 'cilindros', [[...PA, 5.4, 0, 0.18]]); pieza(etno, 'Palapa_teja', '#a4553c', 'cilindros', [[...PA, 6.2, 2.75, 2.6, 0.25]]); pieza(etno, 'Palapa_plafon', '#6d4c33', 'cilindros', [[...PA, 6.1, 2.7, 0.08]]);
for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; pieza(etno, 'Palapa_tronco', '#76583b', 'cilindros', [[PA[0] + 4.7 * Math.cos(a), PA[1] + 4.7 * Math.sin(a), 0.17, 0, 2.75]]); if (i % 2) pieza(etno, 'Asiento_piedra', '#85837c', 'cajas', [[PA[0] + 3.1 * Math.cos(a), PA[1] + 3.1 * Math.sin(a), 0.6, 1.7, 0.1, 0.5, a]]); }
for (let i = 0; i < 30; i++) { const x = -40.5 + (i % 5) * 3, z = 17 + Math.floor(i / 5) * 3.4; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + i; pieza(etno, 'Maguey_hoja', '#7d9c86', 'caras', [[[x + 0.14 * Math.cos(a + 1.57), 0.05, z + 0.14 * Math.sin(a + 1.57)], [x - 0.14 * Math.cos(a + 1.57), 0.05, z - 0.14 * Math.sin(a + 1.57)], [x + 0.95 * Math.cos(a), 0.85, z + 0.95 * Math.sin(a)]]]); } }
for (let i = 0; i < 5; i++) { const x = -25 + i * 3; pieza(etno, 'Cama_cultivo', '#7a5b3f', 'cajas', [[x, 29, 1.8, 12, 0, 0.28]]); for (let k = 0; k < 10; k++) pieza(etno, `Planta_medicinal_${(i + k) % 3}`, ['#6f9a4e', '#8a9f63', '#9a86b4'][(i + k) % 3], 'esferas', [[x + (k % 2 ? 0.5 : -0.5), 0.42, 24 + k * 1.1, 0.34]]); }
for (const [x, z] of [[-22, 0], [-15, 0], [-22, 10], [-15, 10]]) frondosas.push([x, z, 1.5, 0]);
const cerco = grupo('Seto_del_jardin', 'ilustrativo', null, 'Seto que rodea el jardín etnobotánico; trazo estimado a ojo.');
for (const [x, z, w, d] of [[-26.5, 38.6, 34, 0.9], [-9.2, 17, 0.9, 42], [-43.8, 24, 0.9, 28]]) pieza(cerco, 'Seto_cerco', '#4a7340', 'cajas', [[x, z, w, d, 0, 1.3]]);

// ── Mobiliario, lámparas solares y personas ─────────────────────────────────────────────────────────────────────────
const mesas = grupo('Mesas_con_sombrilla', 'documentado', 'memoria-2023', 'Cinco mesas exteriores con sombrilla donadas en 2023 para la cafetería; lugar estimado.');
for (let i = 0; i < 5; i++) { const [x, z] = [[-12, -122], [-12, -130], [-18, -136], [-26, -138], [-28, -120]][i]; pieza(mesas, 'Mesa', '#e9e9e4', 'cilindros', [[x, z, 0.06, Y2, 0.72], [x, z, 0.62, Y2 + 0.72, 0.05]]); pieza(mesas, 'Sombrilla_mastil', '#c9ced1', 'cilindros', [[x, z, 0.03, Y2 + 0.77, 1.7]]); pieza(mesas, 'Sombrilla', i % 2 ? '#f1f1ec' : '#741d3c', 'cilindros', [[x, z, 1.4, Y2 + 2.05, 0.5, 0.05]]); for (let k = 0; k < 4; k++) pieza(mesas, 'Silla', '#4b5054', 'cajas', [[x + 1.05 * Math.cos(k * 1.571), z + 1.05 * Math.sin(k * 1.571), 0.42, 0.42, Y2, 0.45]]); }
const puesto = grupo('Cafeteria', 'documentado', 'memoria-2024', 'Las memorias citan espacios de cafetería, y una foto muestra un puesto bajo un edificio, frente a la plaza. Se dibuja junto a la construcción chica del norponiente de Laboratorios; lugar estimado.');
pieza(puesto, 'Puesto_mostrador', '#b9644f', 'cajas', [[27, -120, 5, 0.7, 0, 1.05]]); pieza(puesto, 'Puesto_toldo', '#741d3c', 'cajas', [[27, -119.8, 5.4, 1.6, 2.35, 0.1]]); for (const x of [24.6, 29.4]) pieza(puesto, 'Puesto_poste', '#c9ced1', 'cajas', [[x, -119.1, 0.08, 0.08, 0, 2.35]]);
const lam = grupo('Lamparas_solares', 'documentado', 'memoria-2025', 'Dieciséis lámparas donadas en 2025 y doce en marzo de 2026, en el exterior de los edificios. Lugar ilustrativo.');
const LS = [...[-104, -75].flatMap(x => [[x, -69, YX, 0], [x, -59, YX, 0]]), [-34, -138, 0, 0], [-34, -116, 0, 0], [-4, -138, 0, 0], [-4, -116, 0, 0], [-44, -44, 0, 1], [-20, -44, 0, 1], [36, -11.5, 0, 1], [54, -11.5, 0, 1], [72, -11.5, 0, 1], [90, -11.5, 0, 1], [34.5, 4, 0, 0], [34.5, 22, 0, 0], [28, 42, 0, 0], [17, 66, 0, 0], [2, 90, 0, 0],
  [-124, -20, 0, 0], [-90, -18, 0, 0], [-54, -14, 0, 0], [-107, -112, 0, 0], [-150, -112, 0, 0], [16, -140, 0, 0], [56, -166, 0, 0], [64, -118, 0, 0], [-46, 96, 0, 0]];
if (LS.length !== 28) throw new Error(`Lámparas: ${LS.length}`);
for (const [x, z, y] of LS) { pieza(lam, 'Poste_solar', '#5f6a70', 'cilindros', [[x, z, 0.08, y, 5]]); pieza(lam, 'Panel_solar', '#22344f', 'caras', [[[x - 0.6, y + 5, z + 0.4], [x + 0.6, y + 5, z + 0.4], [x + 0.6, y + 5.45, z - 0.4], [x - 0.6, y + 5.45, z - 0.4]]]); pieza(lam, 'Lampara_solar', '#f4f1e2', 'cajas', [[x, z + 0.35, 0.3, 0.8, y + 4.7, 0.1]]); }
const mob = grupo('Bancas_y_botes', 'ilustrativo', null, 'Bancas y botes de separación: cantidad y lugar ilustrativos.');
for (const [x, z, y] of [[-100, -57, YX + 0.03], [-80, -57, YX + 0.03], [-100, -72, YX + 0.03], [-80, -72, YX + 0.03], [-28, -134, 0], [-12, -134, 0], [-40, -53, 0], [-20, -53, 0], [66, -34, 0], [84, -34, 0], [70, -52, 0], [0, 4, 0], [12, 4, 0]]) {
  pieza(mob, 'Banca_asiento', '#8a6a4a', 'cajas', [[x, z, 1.9, 0.48, y + 0.42, 0.07]]); pieza(mob, 'Banca_patas', '#4b5054', 'cajas', [[x - 0.75, z, 0.1, 0.44, y, 0.42], [x + 0.75, z, 0.1, 0.44, y, 0.42]]);
  pieza(mob, 'Bote_organico', '#3f6b4c', 'cilindros', [[x + 1.7, z, 0.24, y, 0.9]]); pieza(mob, 'Bote_inorganico', '#5f6a70', 'cilindros', [[x + 2.3, z, 0.24, y, 0.9]]);
}
const gente = grupo('Personas_en_plataforma', 'ilustrativo', null, 'Personas decorativas: no son un conteo.');
for (let i = 0; i < 46; i++) { const x = i < 28 ? -104 + azar() * 30 : -30 + azar() * 22, z = i < 28 ? -76 + azar() * 24 : -138 + azar() * 26, y = i < 28 ? YX + 0.03 : 0, k = Math.floor(azar() * 4); if (Math.hypot(x - FU[0], z - FU[1]) < 6 || Math.hypot(x - AS[0], z - AS[1]) < 4 || (i >= 28 && x > -23 && x < -14 && z > -112)) continue; pieza(gente, 'Persona_piernas', '#39424c', 'cajas', [[x, z, 0.32, 0.22, y, 0.82]]); pieza(gente, `Persona_torso_${k}`, ['#f3f2ee', '#741d3c', '#3d6f9e', '#6f8f5a'][k], 'cajas', [[x, z, 0.44, 0.26, y + 0.82, 0.62]]); pieza(gente, 'Persona_cabeza', '#b98a6a', 'esferas', [[x, y + 1.62, z, 0.15]]); }

// ── Arbolado ────────────────────────────────────────────────────────────────────────────────────────────────────────
// Hileras junto a la carretera y el estacionamiento, arboledas entre edificios y bosque alrededor (memorias 2018 y 2022).
const huellasT = [...T.edificios.map(e => agrandar(e.anillo, 2.4)), ...T.modulos.map(e => agrandar(e.anillo, 0.8))].map(caja2);
const cortas = (p, a, b) => { const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2)); return Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); };
const lineas = caminos.flatMap(c => c.puntos.slice(1).map((p, i) => [c.puntos[i], p, c.tipo === 'servicio' ? 3 : 1.6])).concat([[[-172, 168], [172, 168], 3]]);
const vedadas = [...huellasT.map(c => [c.x0, c.z0, c.x1, c.z1]), ...superficies.filter(s => s.osm !== 'trazo/area-de-recreacion').map(s => { const c = caja2(s.poligonos[0].exterior); return [c.x0 - 1, c.z0 - 1, c.x1 + 1, c.z1 + 1]; }),
  EX.map((v, i) => v + (i < 2 ? -1 : 1) * 6.5), ...PATIOS, [CA[0] - 6, CA[1] - 4, CA[0] + 23, CA[1] + 5], [153, -167, 167, -153], [55, -170, 100, -120], [68, -52, 86, -34], [18, -134, 34, -117], [2, -92, 28, -81], [-5, -62, 3, -40], [-24, -112, -13, -92], [-25, 102, -12, 112],
  ...T.escalerasDeEmergencia.map(k => [k.x - 3, k.z - 5, k.x + 3, k.z + 5]), ...LS.map(([x, z]) => [x - 0.8, z - 0.8, x + 0.8, z + 0.8]), ...[[-111, -92], [-33.5, -84], [24, -101], [31.8, -36], [-38, 128]].map(([x, z]) => [x - 2, z - 2, x + 2, z + 2]), [-124, -22, -54, -18]];
// El muestreo ya separa entre sí las copas por el 92 % de la suma de sus radios.
const libre = (x, z, r) => Math.abs(x) + r < HX - 0.5 && Math.abs(z) + r < HZ - 0.5 && !vedadas.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r) && lineas.every(([a, b, w]) => cortas([x, z], a, b) > w + r) && !coniferas.some(k => Math.hypot(k[0] - x, k[1] - z) < (k[2] + r) * 0.92);
// Las copas exteriores proceden del mosaico de Esri, conservando libres las piezas de la maqueta.
const bosque = [];
for (const [x, z, r] of COPAS) {
  if (!libre(x, z, r) || !puntoEnAnillo([x, z], contornoOsm)) continue;
  bosque.push([x, z, r]); coniferas.push([x, z, r, 9 + azar() * 9, 0]);
}
// Arboledas densas entre los edificios y al borde: se ven desde arriba, pero cada árbol es ilustrativo.
let sueltos = 0;
for (const [x0, z0, x1, z1, paso] of [[-68, -126, -35, -58, 6.4], [-156, -112, -112, -64, 6.6], [-104, -46, -44, -22, 6.2], [5, -80, 48, -44, 6.2], [32, -44, 66, -12, 6], [-100, -174, -36, -142, 7], [-60, -174, 14, -144, 7.4], [102, -174, 172, -70, 7.6], [138, -20, 172, 160, 7.6], [20, 62, 136, 162, 7.6], [2, 96, 24, 162, 7.4], [-172, 28, -50, 162, 7.6], [-124, 24, -58, 60, 7], [40, 42, 104, 54, 7], [-20, 46, 6, 100, 8]])
  for (let x = x0 + 3; x < x1; x += paso) for (let z = z0 + 3; z < z1; z += paso) {
    const p = [r2(x + (azar() - 0.5) * paso * 0.6), r2(z + (azar() - 0.5) * paso * 0.6)], r = r2(2.3 + azar() * 1.3); if (azar() < 0.14 || !libre(p[0], p[1], r)) continue;
    coniferas.push([p[0], p[1], r, 9 + azar() * 8, 0]); sueltos++;
  }
const veg = grupo('Arbolado', 'documentado', 'memoria-2022', `Pinos, cipreses y frutales. ${bosque.length} copas exteriores estimadas con Esri z18. Las ${sueltos} de las arboledas entre edificios, las especies y las alturas son ilustrativas.`);
const TONO = ['#4d7747', '#5b8650', '#426a41'];
coniferas.forEach((k, i) => { pieza(veg, `Follaje_conifera_${i % 3}`, TONO[i % 3], 'coniferas', [k]); const h = Math.min(1.8, k[3] * 0.13) + 0.8; pieza(veg, 'Tronco', '#76583b', 'cilindros', [[k[0], k[1], 0.2, k[4], h]]); if (k[2] < 1.85) pieza(veg, 'Tronco_encalado', '#efeee8', 'cilindros', [[k[0], k[1], 0.23, k[4], Math.min(0.9, h)]]); });
frondosas.forEach((k, i) => { pieza(veg, `Follaje_frondosa_${i % 2}`, i % 2 ? '#6f9a4e' : '#5f8d4c', 'frondosas', [k]); pieza(veg, 'Tronco', '#76583b', 'cilindros', [[k[0], k[1], 0.16, k[3], 2.2]]); });

// ── maqueta.json ────────────────────────────────────────────────────────────────────────────────────────────────────
const predio = [rect(-HX, -HZ, HX, HZ)];
const MARGEN = 15, plano = {xMin: -HX - MARGEN, xMax: HX + MARGEN, zMin: -HZ - MARGEN, zMax: HZ + MARGEN, pxPorMetro: 4};
const cajonesE = calcularCajones(superficies, edificios);
const entorno = {nota: `${T.aviso} Autos, personas, bancas y jardinería son ilustrativos.`, barda: null, canchas: calcularCanchas(superficies), cajones: cajonesE};
entorno.vida = calcularVida({entorno, caminos: caminos.filter(c => c.tipo === 'peatonal'), edificios});
// Reja sólo en el frente poniente y junto a la entrada, que cruza por la carretera de OSM. El resto del lindero no se conoce.
const XR = -172, ZR = -173, xr = r2(XC(ZR)), REJA_OESTE = [[[XR, 60], [XR, ZR], [r2(xr - 4.6), ZR]], [[r2(xr + 4.6), ZR], [-104, ZR]]];
entorno.barda = {tipo: 'reja', alto: ALTO_REJA, reja: REJA_IPN, tramos: REJA_OESTE, nota: 'Frente poniente aproximado: el predio real no tiene lindero publicado. Reja según la foto del IPN de 2026.',
  accesos: [{x: xr, z: ZR, ancho: 9.2, tipo: 'servicio'}]};
const maqueta = {
  version: 2,
  unidad: {nombre: plantel.nombre, titulo: 'Centro Interdisciplinario de Ciencias de la Salud, Unidad Milpa Alta', slug: 'cics-milpa-alta', glb: plantel.glb, acento: '#741d3c', origen: T.origen, plano, aviso: T.aviso},
  alturaPiso: A,
  fuentes: {traza: 'traza.json', documentos: 'fuentes.json', croquis: F.fuentes.sic.url, nota: `${T.aviso} Entrepiso estimado de 3.4 m.`, predio: T.poligonoDeTrabajo.nota, huellas: `${gob.fuente}. ${gob.licencia}`, vialidad: osm.licencia, bosqueYAzoteas: aerea.fuente},
  predio, edificios, superficies, caminos, arboles: [], entorno,
  arquitectura: {nota: 'certeza: «documentado» existe según una fuente, «foto» se ve en fotos oficiales, «ilustrativo» es un supuesto. Sólo las huellas de los edificios y la carretera de entrada tienen posición de datos abiertos.', grupos: [...grupos.values()]},
  excluidos: T.omitidos.map(([id, motivo]) => ({id, motivo})),
};
// El acceso conserva su caseta y su pluma.
colocarPuertas(maqueta, {propias: [{x: xr, z: ZR, caseta: null, sinPluma: true, hojas: 'corrediza'}], obstaculos: (await leer('../generador-planteles/puertas-obstaculos.json'))['cics-milpa-alta']});
await escribir('maqueta.json', JSON.stringify(maqueta) + '\n');

const esquina = (x, z) => pr.aGrados([x, z]).map(v => Number(v.toFixed(10)));
await escribir('georreferencia.json', JSON.stringify({
  descripcion: `${plantel.nombre} · proyección local equirectangular desde el origen; huellas de datos abiertos, sin levantamiento.`, plano: 'plano_2d.png',
  ancho: (plano.xMax - plano.xMin) * plano.pxPorMetro, alto: (plano.zMax - plano.zMin) * plano.pxPorMetro, metrosPorUnidad: 1,
  superiorIzquierda: esquina(plano.xMin, plano.zMin), superiorDerecha: esquina(plano.xMax, plano.zMin), inferiorIzquierda: esquina(plano.xMin, plano.zMax),
  calibracion: {metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. Las huellas y la carretera se proyectan con la misma fórmula.', origen: T.origen, encuadre: plano, baseOsm: null, independiente: false, incertidumbreAbsolutaMetros: null,
    advertencia: 'Las huellas de edificios son detecciones automáticas de datos abiertos y la carretera es de OpenStreetMap. Lo demás está colocado a ojo: no usar para medir ni para trazar rutas.'},
}, null, 2) + '\n');
await escribir('correspondencia.json', JSON.stringify({fuente: 'Los nombres salen de las memorias del CICS y del Manual de Organización; las huellas, de Google Open Buildings v3; qué nombre lleva cada una, de los rótulos públicos del mapa, consultados sólo para leer. Falta confirmarlo en el plantel.', edificios: edificios.map(e => ({id: e.id, osm: [], fuentes: e.fuentes})),
  omitidos: [...T.omitidos, ['auditorio', 'Auditorio Dr. Luis López Antúnez: documentado, sin edificio ni nivel conocido.'], ['anfiteatro', 'Documentado; edificio por confirmar.'], ['almacen-rpbi', 'Almacén de residuos biológico-infecciosos: documentado, lugar por confirmar.'], ['barda', 'No hay fuente de una barda perimetral; no se dibuja.']].map(([id, motivo]) => ({id, motivo}))}, null, 2) + '\n');

// ── Croquis interactivo ─────────────────────────────────────────────────────────────────────────────────────────────
const px = ([x, z]) => [Math.round((x + HX) * 20) / 10, Math.round((z + HZ) * 20) / 10], franja = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; };
const el = (id, nombre, tipo, corto, pol, altura, detalle) => ({id, nombre, tipo, corto, poligono: pol.map(px), altura, etiqueta: px(centroide(pol)), detalle});
const circ = (x, z, r) => Array.from({length: 14}, (_, i) => [x + r * Math.cos(i / 14 * 6.283), z + r * Math.sin(i / 14 * 6.283)]);
const cita = e => ` Fuente: ${e.fuentes.map(f => F.fuentes[f].titulo).join('; ')}.`;
const andador = (id, nombre, pts, w, det) => { const n = pts.length, lado = s => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w / 2 * s, p[1] + (b[0] - a[0]) / l * w / 2 * s]; }); return el(id, nombre, 'andador', '', [...lado(1), ...lado(-1).reverse()], 0, det); };
const elementos = [
  andador('carretera-de-entrada', 'Carretera de entrada', carretera, 5, 'Vía 673035268 de OpenStreetMap, recortada al área de trabajo.'),
  andador('ramal-estacionamiento', 'Ramal al estacionamiento de autobuses', ramal, 5, 'Vía 861038641 de OpenStreetMap. No se conoce si está abierta al público.'),
  andador('circuito-biologico', 'Circuito biológico', CIRC, 5, 'El comité ambiental lo usa para senderismo y para identificar flora y fauna. Trazo estimado a ojo.'),
  el('explanada', 'Explanada de Gobierno', 'andador', '', rect(...EX), 0, 'Las memorias de 2018 y 2019 citan actividades en la explanada principal. Está al sur de Gobierno; medidas estimadas.'),
  ...edificios.map(e => el(e.id, e.nombre, 'edificio', e.pisos > 1 ? e.nombre : '', e.poligonos[0].exterior, e.pisos > 1 ? 30 : 7, e.nota + cita(e))),
  ...T.puentes.map((p, i) => el(`puente-${i + 1}`, `Paso ${p.entre.map(k => porId.get(k).nombre).join(' – ')}`, 'andador', '', franja(p.de, p.a, 3.6), 14, 'La memoria de 2019 cita los puentes que unen a los edificios. Su lugar sale de las huellas abiertas; la altura es estimada.')),
  el('fuente', 'Fuente', 'referencia', '', circ(...FU, 4.6), 2, 'Rehabilitada en 2019. Posición supuesta, en el patio norte de Clínicas.'), el('asta-bandera', 'Asta bandera', 'referencia', '', circ(...AS, 2.5), 2, 'Recibió mantenimiento en 2020. Posición supuesta, en la explanada.'),
  el('acceso-vehicular', 'Acceso con pluma', 'acceso', 'A', rect(CA[0] - 4, CA[1] - 4, CA[0] + 10, CA[1] + 4), 0, 'La memoria de 2020 cita la pluma de acceso. Se dibuja sobre la carretera de entrada; lugar aproximado.'),
  el('estacionamiento-autobuses', 'Estacionamiento de autobuses', 'estacionamiento', 'P', rect(-122, -15, -56, 18), 0, 'Entre la carretera y el jardín etnobotánico. Forma y cajones estimados a ojo.'),
  el('estacionamiento-docentes', 'Estacionamiento de docentes', 'estacionamiento', 'P', rect(-148, -134, -110, -115), 0, 'Al norponiente de Gobierno. Forma y cajones estimados a ojo.'),
  el('estacionamiento-alumnos', 'Estacionamiento de alumnos', 'estacionamiento', 'P', rect(18, -170, 54, -135), 0, 'Al norte de Laboratorios, junto a las canchas. Forma y cajones estimados a ojo.'),
  el('estacionamiento-metrologia', 'Estacionamiento de Metrología', 'estacionamiento', '', rect(-44, 66, -16, 94), 0, 'Terreno al norte de Metrología donde se estacionan autos. Forma estimada a ojo.'),
  el('cancha-futbol-rapido', 'Cancha de futbol rápido', 'referencia', '', rect(79, -165, 92, -125), 0, 'Al nororiente de Laboratorios. Mantenimiento en 2023 y malla ciclónica en 2024. Medidas y posición aproximadas.'),
  el('cancha-basquetbol', 'Cancha de basquetbol', 'referencia', '', rect(59.5, -159, 74.5, -131), 0, 'Junto a la de futbol rápido. Malla ciclónica en 2024. Medidas y posición aproximadas.'),
  el('area-de-recreacion', 'Área de recreación', 'jardin', '', rect(58, -58, 100, -12), 0, 'La memoria de 2018 cita la creación de un área de recreación. Se supone en el prado del círculo claro.'),
  el('jardin-etnobotanico', 'Jardín etnobotánico', 'jardin', '', rect(-43, -4, -10, 38), 0, 'Al surponiente de Morfología, rodeado de seto. El comité ambiental reporta 30 magueyes y 50 plantas medicinales plantados en julio de 2026. Contorno aproximado.'), el('palapa', 'Palapa', 'referencia', '', circ(...PA, 6.2), 5, 'Palapa de teja con postes de madera, vista en fotos oficiales. Posición supuesta.'),
  el('jardin-de-acceso', 'Jardín con las letras CICS', 'jardin', '', rect(LT[0], LT[1] - 19, LT[0] + 38, LT[1]), 0, 'Letras de seto recortado vistas en fotos oficiales. Posición supuesta, junto a la carretera.'),
  el('torre-telefonia', 'Torre de telefonía', 'referencia', '', rect(155.5, -164.5, 164.5, -155.5), 30, 'Radio base celular instalada en octubre y noviembre de 2025. Posición y altura supuestas.'),
];
const mapa = {nombre: plantel.nombre, titulo: maqueta.unidad.titulo, descripcion: T.aviso, fuente: F.fuentes.manual.url, atribucion: 'Huellas: Google Open Buildings (CC BY 4.0). Carretera © colaboradores de OpenStreetMap', urlAtribucion: 'https://www.openstreetmap.org/copyright', ancho: HX * 4, alto: HZ * 4, contorno: rect(-HX, -HZ, HX, HZ).map(px), elementos};
await escribir('mapa.js', `// Generado por construir.mjs. Huellas de datos abiertos y exteriores aproximados: ver README.md.\nwindow.MAPA_IPN = ${JSON.stringify(mapa, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1,$2]')};\n`);

// ── Registro de las 50 zonas ────────────────────────────────────────────────────────────────────────────────────────
// Se arma con lo que cae en cada zona: lo que tiene huella o trazo abierto se separa de lo colocado a ojo.
const W = 2 * HX / 10, H = 2 * HZ / 5;
const limites = i => { const c = i % 10, f = Math.floor(i / 10); return [-HX + c * W, -HZ + f * H, -HX + (c + 1) * W, -HZ + (f + 1) * H]; };
const enZona = ([a, b, c, d], [x, z]) => x >= a && x < c && z >= b && z < d;
/** Parte de una muestra de 1 m de la zona que cae en un anillo. */
const parte = ([a, b, c, d], anillo) => { let n = 0, t = 0; for (let u = a + .5; u < c; u++) for (let v = b + .5; v < d; v++) { t++; if (puntoEnAnillo([u, v], anillo)) n++; } return n / t; };
const lista = v => v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} y ${v.at(-1)}`;
const LUGARES = [['Explanada de Gobierno', rect(...EX)], ['Patio de concreto al norte de Clínicas', rect(...PATIOS[0])], ['Patio de concreto entre Clínicas y Morfología', rect(...PATIOS[1])], ['Jardín con las letras CICS', rect(LT[0], LT[1] - 19, LT[0] + 38, LT[1])],
  ['Estacionamiento de autobuses', rect(-122, -15, -56, 18)], ['Estacionamiento de docentes', rect(-148, -134, -110, -115)], ['Estacionamiento de alumnos', rect(18, -170, 54, -135)], ['Estacionamiento de Metrología', rect(-44, 66, -16, 94)],
  ['Cancha de futbol rápido', rect(79, -165, 92, -125)], ['Cancha de basquetbol', rect(59.5, -159, 74.5, -131)], ['Jardín etnobotánico', rect(-43, -4, -10, 38)], ['Prado del círculo claro', rect(58, -58, 100, -12)], ['Prado de Laboratorios', rect(64, -116, 98, -62)], ['Prado de Quirófanos', rect(33, -5, 104, 40)], ['Torre de telefonía', rect(155.5, -164.5, 164.5, -155.5)]];
const PASO = {'way/673035268': 'Carretera de entrada', 'way/861038641': 'Ramal al estacionamiento de autobuses', 'trazo/circuito-biologico': 'Circuito biológico', 'trazo/andador-metrologia': 'Andador a Metrología', 'trazo/andador-quirofanos': 'Andador a Quirófanos y Biblioteca'};
const filas = Array.from({length: 50}, (_, i) => {
  const lim = limites(i), arboles = [...coniferas, ...frondosas].filter(p => enZona(lim, p)).length;
  const ed = edificios.filter(e => parte(lim, e.poligonos[0].exterior) > .004);
  const lug = LUGARES.filter(([, a]) => parte(lim, a) > .01).map(([n]) => n);
  const vias = Object.entries(PASO).filter(([id]) => { const c = caminos.find(k => k.osm === id).puntos; return c.slice(1).some((b, k) => { const a = c[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let j = 1; j < n; j++) if (enZona(lim, [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n])) return true; return false; }); });
  const nombres = [...ed.map(e => e.nombre), ...lug, ...vias.map(([, n]) => n)], bosqueSolo = !nombres.length;
  const sustento = ed.length || vias.some(([id]) => id.startsWith('way/')) ? 'Documento' : lug.length || vias.length ? 'Foto' : 'Supuesto';
  const fuentes = [...new Set([...ed.flatMap(e => e.fuentes), ...(vias.some(([id]) => id.startsWith('way/')) ? ['osm'] : []), ...(bosqueSolo ? ['esri', 'memoria-2022'] : []), ...(lug.length ? ['fotos-oficiales'] : [])])];
  const donde = ['norponiente', 'norte', 'nororiente', 'centro poniente', 'centro', 'centro oriente', 'surponiente', 'sur', 'suroriente'][(i < 10 ? 0 : i < 40 ? 1 : 2) * 3 + (i % 10 < 3 ? 0 : i % 10 < 7 ? 1 : 2)];
  return {zona: `Z${String(i + 1).padStart(2, '0')}`, limites: lim, arboles, copas: bosque.filter(p => enZona(lim, p)).length, dentro: Math.round(100 * parte(lim, contornoOsm)),
    hay: bosqueSolo ? `Bosque de pinos al ${donde}, columna ${i % 10 + 1}` : lista(nombres), sustento: bosqueSolo && !bosque.some(p => enZona(lim, p)) ? 'Supuesto' : sustento, fuentes,
    hecho: [ed.length ? 'Huella de datos abiertos' : '', vias.some(([id]) => id.startsWith('way/')) ? 'vía de OpenStreetMap' : '', lug.length || vias.some(([id]) => !id.startsWith('way/')) ? 'exteriores colocados a ojo' : '', arboles ? `${arboles} árboles` : ''].filter(Boolean).join('; ').replace(/^./, c => c.toUpperCase()) + '.',
    pendiente: [ed.some(e => !e.identificado) ? 'Uso de la construcción sin nombre' : '', ed.length ? 'Alturas y fachadas' : '', lug.length ? 'Contorno real de los exteriores' : '', bosqueSolo ? 'Límite del predio' : ''].filter(Boolean).join('; ') + '.'};
});
await escribir('zonas.json', JSON.stringify({nota: 'Generado por construir.mjs a partir de lo que cae en cada zona. Diez columnas por cinco filas.', zonas: filas.map(({hay, sustento, fuentes, hecho, pendiente}) => ({hay, sustento, fuentes, hecho, pendiente}))}, null, 2) + '\n');
const tabla = t => String(t).replaceAll('|', '\\|');
await escribir('REVISION_50_ZONAS_2026-12-24.md', [
  '# CICS Milpa Alta · 50 zonas', '', T.aviso, '',
  'Registro rehecho el 29 de diciembre de 2026, cuando los edificios pasaron a sus huellas abiertas.', '',
  `El polígono de trabajo se divide en 10 columnas por 5 filas. Cada zona mide ${W} × ${r2(H)} m. Z01 está en la esquina superior izquierda y Z50 en la inferior derecha. x crece a la derecha y z hacia abajo.`, '',
  '«Documento» indica que hay una huella, una vía o una fuente que cita el elemento. «Foto» indica que se ve en fotos oficiales y su lugar es estimado. «Supuesto» indica que no tiene fuente propia.', '',
  '| Zona | x, z (m) | Qué hay | Sustento y fuente | Qué se hizo | Copas de Esri | Dentro del contorno de OSM | Pendiente |', '| --- | --- | --- | --- | --- | ---: | ---: | --- |',
  ...filas.map(k => `| ${k.zona} | ${r2(k.limites[0])} a ${r2(k.limites[2])}, ${r2(k.limites[1])} a ${r2(k.limites[3])} | ${tabla(k.hay)} | ${k.sustento}${k.fuentes.length ? ': ' + k.fuentes.map(f => `[${F.fuentes[f].titulo}](${F.fuentes[f].url})`).join('; ') : ''} | ${tabla(k.hecho)} | ${k.copas} | ${k.dentro} % | ${tabla(k.pendiente)} |`),
  '', `Resumen: ${['Documento', 'Foto', 'Supuesto'].map(s => `${filas.filter(k => k.sustento === s).length} zonas con sustento «${s}»`).join(', ')}.`, '', 'Este archivo se genera con `node campus-cics-milpa-alta/construir.mjs`.', ''].join('\n'));

const cuenta = maqueta.arquitectura.grupos.reduce((n, g) => n + g.piezas.reduce((m, p) => m + p.d.length, 0), 0);
console.log(`cics-milpa-alta: ${edificios.length} construcciones, ${grupos.size} grupos, ${cuenta} piezas, ${coniferas.length + frondosas.length} árboles (${bosque.length} de Esri), ${cajonesE.reduce((n, c) => n + c.plazas.length, 0)} cajones, ${elementos.length} elementos del croquis, 50 zonas.`);
