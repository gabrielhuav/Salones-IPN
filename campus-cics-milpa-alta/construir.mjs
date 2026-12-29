// Construye la maqueta del CICS Unidad Milpa Alta: maqueta.json, georreferencia.json, correspondencia.json, mapa.js y REVISION_50_ZONAS.md.
// Uso: node campus-cics-milpa-alta/construir.mjs
//
// OSM aporta el camino de servicio y el contorno. Esri permite revisar las cubiertas y el bosque
// pero no identificar cada edificio. Las posiciones del conjunto arquitectónico siguen siendo esquemáticas.
// Los edificios y módulos salen de traza.json, el sustento de fuentes.json y las 50 zonas de zonas.json.
// Convención del repositorio: x al este, z al sur, metros. El rumbo real está por confirmar.
import fs from 'node:fs/promises';
import {canchas as calcularCanchas, cajones as calcularCajones, vida as calcularVida} from '../generador-planteles/entorno.mjs';
import {colocarPuertas, REJA_IPN, ALTO_REJA} from '../generador-planteles/puertas-ipn.mjs';
import {proyeccion, puntoEnAnillo, centroide} from '../generador-planteles/geometria.mjs';

const aqui = new URL('./', import.meta.url);
const leer = async f => JSON.parse(await fs.readFile(new URL(f, aqui), 'utf8'));
const escribir = (f, t) => fs.writeFile(new URL(f, aqui), t, 'utf8');
const [T, F, Z, planteles] = await Promise.all([leer('traza.json'), leer('fuentes.json'), leer('zonas.json'), leer('../generador-planteles/planteles.json')]);
const [osm, aerea] = await Promise.all([leer('osm.json'), leer('referencia-aerea.json')]);
const pr = proyeccion(T.origen);
const contornoOsm = osm.contornos.find(k => k.osm === 'way/673034514').puntos.map(pr.aModelo);
const plantel = planteles['cics-milpa-alta'];
const A = 3.4, r2 = v => Math.round(v * 100) / 100;
const Y1 = T.niveles.terraza, Y2 = T.niveles.plataforma;
const [HX, HZ] = [T.poligonoDeTrabajo.ancho / 2, T.poligonoDeTrabajo.fondo / 2];
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function huella({centro: [cx, cz], largo, ancho, giro}) {
  const g = giro * Math.PI / 180, c = Math.cos(g), s = Math.sin(g);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * largo / 2, v = b * ancho / 2; return [r2(cx + u * c - v * s), r2(cz + u * s + v * c)]; });
}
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

// ── Terreno: calle, terraza y plataforma ────────────────────────────────────────────────────────────────────────────
const PX0 = -120, PX1 = 110, PZ0 = -95, PZ1 = 25, TZ1 = 42, NX0 = -15, NX1 = -1, NZ = 1;   // plataforma, terraza y hueco de la escalinata
const terreno = grupo('Terreno_y_muros', 'foto', 'fotos-oficiales', 'Muros de piedra, terrazas y taludes vistos en fotos; medidas y desniveles estimados.');
pieza(terreno, 'Plataforma_pasto', '#a3c27f', 'prismas', [{p: [[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [NX1, PZ1], [NX1, NZ], [NX0, NZ], [NX0, PZ1], [PX0, PZ1]], b: 0, a: Y2, lado: '#77756f'}]);
pieza(terreno, 'Terraza_adoquin', '#c7b7a2', 'prismas', [{p: [[PX0, PZ1], [NX0, PZ1], [NX0, NZ], [NX1, NZ], [NX1, PZ1], [PX1, PZ1], [PX1, TZ1], [PX0, TZ1]], b: 0, a: Y1, lado: '#77756f'}]);
const q = 9;
pieza(terreno, 'Taludes_pasto', '#98b973', 'caras', [
  [[PX0, Y2, PZ1], [PX0, Y2, PZ0], [PX0 - q, 0, PZ0 - q], [PX0 - q, 0, PZ1]], [[PX0, Y2, PZ0], [PX1, Y2, PZ0], [PX1 + q, 0, PZ0 - q], [PX0 - q, 0, PZ0 - q]],
  [[PX1, Y2, PZ0], [PX1, Y2, PZ1], [PX1 + q, 0, PZ1], [PX1 + q, 0, PZ0 - q]],
  [[PX0, 0, PZ1], [PX0, Y2, PZ1], [PX0 - q, 0, PZ1]], [[PX1, 0, PZ1], [PX1 + q, 0, PZ1], [PX1, Y2, PZ1]],
  [[PX0, Y1, PZ1], [PX0 - 4, 0, PZ1], [PX0 - 4, 0, TZ1], [PX0, Y1, TZ1]], [[PX1, Y1, PZ1], [PX1, Y1, TZ1], [PX1 + 4, 0, TZ1], [PX1 + 4, 0, PZ1]],
  [[PX0, 0, TZ1], [PX0 - 4, 0, TZ1], [PX0, Y1, TZ1]], [[PX1, 0, TZ1], [PX1, Y1, TZ1], [PX1 + 4, 0, TZ1]]]);
mamposteria(terreno, PX0, NX0, PZ1, Y1, Y2); mamposteria(terreno, NX1, PX1, PZ1, Y1, Y2);
mamposteria(terreno, PX0, NX0 - 1, TZ1, 0, Y1); mamposteria(terreno, NX1 + 1, PX1, TZ1, 0, Y1);
const barandales = grupo('Barandales', 'foto', 'fotos-oficiales', 'Barandal blanco sobre el muro de piedra.');
barandal(barandales, 'Barandal_blanco', [[PX0, PZ1 - 0.2, Y2], [NX0 - 0.2, PZ1 - 0.2, Y2], [NX0 - 0.2, NZ, Y2]]);
barandal(barandales, 'Barandal_blanco', [[PX1, PZ1 - 0.2, Y2], [NX1 + 0.2, PZ1 - 0.2, Y2], [NX1 + 0.2, NZ, Y2]]);
barandal(barandales, 'Barandal_blanco', [[PX0, TZ1 - 0.2, Y1], [NX0 - 1, TZ1 - 0.2, Y1]]); barandal(barandales, 'Barandal_blanco', [[NX1 + 1, TZ1 - 0.2, Y1], [PX1, TZ1 - 0.2, Y1]]);

// ── Escalinatas ─────────────────────────────────────────────────────────────────────────────────────────────────────
const esc = grupo('Escalinata_principal', 'foto', 'fotos-oficiales', 'Escalinata bajo el puente, entre dos edificios, con descansos y jardineras.');
const l1 = escalinata(esc, 'Escalones', -8, TZ1 + 11 * 0.33, [0, -1], 16, 0, Y1);
const l2 = escalinata(esc, 'Escalones', -8, NZ + 15 * 0.33, [0, -1], NX1 - NX0, Y1, Y2);
for (const x of [-15, -8, -1]) barandal(barandales, 'Pasamanos_escalinata', [[x + (x < -8 ? 0.3 : x > -8 ? -0.3 : 0), TZ1 + l1, 0], [x + (x < -8 ? 0.3 : x > -8 ? -0.3 : 0), TZ1, Y1]], '#e9e9e4', 0.95);
barandal(barandales, 'Pasamanos_escalinata', [[-8, NZ + l2, Y1], [-8, NZ, Y2]], '#e9e9e4', 0.95);
for (const x of [-18.4, 2.4]) {
  pieza(esc, 'Jardinera_muro', '#8a877f', 'cajas', [[x, TZ1 + 3, 3.4, 6, 0, 1]]); pieza(esc, 'Jardinera_tierra', '#5f7d43', 'cajas', [[x, TZ1 + 3, 2.9, 5.5, 1, 0.12]]);
  for (let i = 0; i < 26; i++) pieza(esc, `Geranios_flor_${i % 2}`, i % 2 ? '#c8323f' : '#e06a7c', 'esferas', [[x + (azar() - 0.5) * 2.4, 1.2, TZ1 + 3 + (azar() - 0.5) * 4.8, 0.2]]);
}
const esc2 = grupo('Escaleras_exteriores', 'ilustrativo', null, 'Escaleras de los taludes norte y este: supuestas, para conectar los niveles.');
const LT = 26 * 0.33, DT = 1.4;   // largo de la escalera y descanso superior, para que los escalones sobresalgan del talud
escalinata(esc2, 'Escalones_talud', -8, PZ0 - LT - DT, [0, 1], 4, 0, Y2); escalinata(esc2, 'Escalones_talud', PX1 + LT + DT, -12, [-1, 0], 4, 0, Y2);
pieza(esc2, 'Escalones_talud', '#c9c4b7', 'cajas', [[-8, PZ0 - DT / 2, 4, DT, 0, Y2 + 0.02], [PX1 + DT / 2, -12, DT, 4, 0, Y2 + 0.02]]);
for (const s of [-1.9, 1.9]) { barandal(esc2, 'Pasamanos_talud', [[-8 + s, PZ0 - LT - DT, 0], [-8 + s, PZ0 - DT, Y2], [-8 + s, PZ0, Y2]]); barandal(esc2, 'Pasamanos_talud', [[PX1 + LT + DT, -12 + s, 0], [PX1 + DT, -12 + s, Y2], [PX1, -12 + s, Y2]]); }

// ── Rampas: las cuatro que citan las memorias y la de la terraza ─────────────────────────────────────────────────────
const rampas = grupo('Rampas_de_acceso', 'documentado', 'memoria-2017', 'Rampas de Gobierno, Metrología, Morfología y Clínicas citadas en 2017; el azul y el pasamanos amarillo se ven en fotos. Lugar y largo estimados.');
function rampa(x1, z, x2, ancho, y0, y1) {
  const h = ancho / 2;
  pieza(rampas, 'Rampa_azul', '#3f74b5', 'caras', [[[x1, y0 + 0.02, z - h], [x1, y0 + 0.02, z + h], [x2, y1 + 0.02, z + h], [x2, y1 + 0.02, z - h]]]);
  for (const s of [-h, h]) pieza(rampas, 'Rampa_costado', '#d8d4ca', 'caras', [[[x1, y0, z + s], [x2, y0, z + s], [x2, y1 + 0.02, z + s]]]);
  pieza(rampas, 'Rampa_costado', '#d8d4ca', 'caras', [[[x2, y0, z - h], [x2, y0, z + h], [x2, y1 + 0.02, z + h], [x2, y1 + 0.02, z - h]]]);
  for (const s of [-h, h]) barandal(rampas, 'Pasamanos_amarillo', [[x1, z + s, y0], [x2, z + s, y1]], '#e8b92e', 0.9);
}
rampa(-30, 27, -62, 1.8, Y1, Y2);
// Banqueta de 0.15 m alrededor de cada edificio y rampa corta que la libra.
const banq = grupo('Banquetas', 'ilustrativo', null, 'Banqueta de concreto de 1.8 m alrededor de cada edificio: supuesta, como en los otros planteles.');
for (const e of T.edificios) { const h = huella({...e, largo: e.largo + 3.6, ancho: e.ancho + 3.6}); pieza(banq, 'Banqueta_edificios', '#d2ccbe', 'prismas', [{p: h, b: Y2, a: 0.15, lado: '#dcdad0'}]); }
for (const [x, z] of [[-36, -4.3], [20, -4.3], [-36, -41.7], [20, -41.7]]) rampa(x - 2.2, z + (z > -20 ? -1.2 : 1.2), x, 1.6, Y2, Y2 + 0.15);

// ── Edificios ───────────────────────────────────────────────────────────────────────────────────────────────────────
const AZOTEA = aerea.azoteas.comun; // Mediana de las cinco cubiertas, sin atribuir sus nombres.
const niveles = 'Estimado: las fotos oficiales muestran planta baja sobre columnas y cuatro niveles de ventanas, sin decir en qué edificio.';
const edificios = [
  ...T.edificios.map(e => ({id: e.id, nombre: e.nombre, corto: `${e.nombre} (aprox.)`, tipo: 'edificio', identificado: true, osm: [], pisos: e.pisos, pisosFuente: niveles, base: r2(Y2 + 0.15), azotea: AZOTEA,
    fachada: {tipo: 'paneles', modulo: 2.4, columnas: e.columnas}, certeza: 'nombre documentado; posición por confirmar', nota: `${e.documentado} Volumen, posición y rumbo aproximados.`, fuentes: e.fuentes, poligonos: [{exterior: huella(e), interiores: []}]})),
  ...T.modulos.map(e => ({id: e.id, nombre: e.nombre, corto: `${e.corto} (aprox.)`, tipo: 'edificio', identificado: true, osm: [], pisos: 1, pisosFuente: 'Estimado: un nivel.', base: T.niveles[e.nivel], azotea: '#eceae4',
    fachada: {tipo: 'modulo', modulo: e.largo > 15 ? 9 : 4.5, frente: e.frente, ...(e.faldon ? {faldon: e.faldon} : {})}, certeza: 'existencia documentada; posición por confirmar', nota: `${e.documentado} Posición y medidas aproximadas.`, fuentes: e.fuentes, poligonos: [{exterior: huella(e), interiores: []}]})),
];
const porId = new Map(edificios.map(e => [e.id, e]));
const YE = Y2 + 0.15, YT = YE + A * 5;

const puentes = grupo('Puentes', 'documentado', 'memoria-2019-2021', 'La memoria de 2019 cita los puentes que unen a los edificios; las fotos muestran cancelería y diagonales. Cuántos son y qué une cada uno está por confirmar.');
for (const p of T.puentes) {
  const [x1, z] = p.de, [x2] = p.a, l = x2 - x1, xm = (x1 + x2) / 2, y = YE + A, w = 3;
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
  const [cx, cz] = e.centro, h = e.giro === 90, P = (u, v) => (h ? [cx - v, cz + u] : [cx + u, cz + v]), y = YT + 0.02, D = (w, d) => (h ? [d, w] : [w, d]);
  const caja = (n, c, u, v, w, d, y0, a) => pieza(azoteas, n, c, 'cajas', [[...P(u, v), ...D(w, d), y0, a]]);
  for (const u of [-e.largo / 2 + 6, e.largo / 2 - 6]) { caja('Cubo_de_escalera', '#dcd7ca', u, 0, 5.4, 4.2, y, 2.6); caja('Cubo_de_escalera_techo', '#8c4038', u, 0, 5.8, 4.6, y + 2.6, 0.16); caja('Cubo_puerta', '#4b5054', u, 2.12, 1, 0.06, y, 2.1); }
  for (const u of [-3.4, -1.2, 1]) { const [x, z] = P(u, -4.6); pieza(azoteas, 'Tinaco', '#2a2b2d', 'cilindros', [[x, z, 0.62, y + 0.25, 1.35], [x, z, 0.62, y + 1.6, 0.25, 0.25]]); pieza(azoteas, 'Base_tinaco', '#cfcabd', 'cajas', [[x, z, 1.4, 1.4, y, 0.25]]); }
  for (let u = -e.largo / 2 + 12; u <= e.largo / 2 - 12; u += 6) caja('Ducto_ventilacion', '#c9c4b7', u, 4.4, 0.9, 0.9, y, 0.9);
  if (e.id === 'edificio-gobierno') for (const u of [-9, -3, 3, 9]) { caja('Domo_base', '#e6e2d8', u, 0, 3.2, 3.2, y, 0.35); const [x, z] = P(u, 0); pieza(azoteas, 'Domo_vidrio', '#9fb6c2', 'cilindros', [[x, z, 2, y + 0.35, 0.8, 0.4]], {roughness: 0.2}); }
}
{ const [x, z] = [30, -56], y = YT; const antena = grupo('Antena_de_azotea', 'foto', 'fotos-oficiales', 'Antena sobre una azotea; edificio por confirmar.'); pieza(antena, 'Mastil_antena', '#c9ced1', 'barras', [[x, y, z, x, y + 7, z, 0.14], ...[[3, 0], [-1.5, 2.4], [-1.5, -2.4]].map(([a, b]) => [x, y + 5, z, x + a, y, z + b, 0.04])]); }

// ── Explanada, terraza y andadores de la plataforma ─────────────────────────────────────────────────────────────────
const expl = grupo('Explanada', 'documentado', 'memoria-2018', 'Explanada principal citada en 2018 y 2019; la retícula del pavimento, las esferas y los cipreses se ven en fotos. Medidas estimadas.');
const EX = [-68, -39.8, 71, -4.2];
pieza(expl, 'Plaza_explanada', '#ded6c6', 'losas', [{p: rect(...EX), y: Y2 + 0.03}]);
for (let x = EX[0]; x <= EX[2] + 0.1; x += 5.56) pieza(expl, 'Junta_explanada', '#a95f50', 'cintas', [[x, EX[1], x, EX[3], 0.28, Y2 + 0.05]]);
for (let z = EX[1]; z <= EX[3] + 0.1; z += 5.93) pieza(expl, 'Junta_explanada', '#a95f50', 'cintas', [[EX[0], z, EX[2], z, 0.28, Y2 + 0.05]]);
const and = grupo('Andadores_de_plataforma', 'ilustrativo', null, 'Andadores entre edificios y servicios: supuestos.');
pieza(and, 'Andador_concreto', '#d9d1c1', 'losas', [
  [-20, -64, 4, -39.8], [-10, -95, -6, -64], [-15, -4.2, -1, NZ], [-20, -4.2, -15, 20], [-1, -4.2, 4, 20], [71, -14, 110, -10], [-117, -26, -68, -23], [-117, 13, -70, 23], [-92, -84, -89, -26], [-117, -28, -89, -26]
].map(k => ({p: rect(...k), y: Y2 + 0.025})));
const fuente = grupo('Fuente', 'documentado', 'memoria-2019-2021', 'Rehabilitada en 2019. Forma y lugar estimados.');
const FU = [-8, -22];
pieza(fuente, 'Fuente_brocal', '#8a877f', 'cilindros', [[...FU, 4.6, Y2, 0.55]]); pieza(fuente, 'Fuente_agua', '#7fb6cc', 'cilindros', [[...FU, 4.15, Y2 + 0.55, 0.04]], {roughness: 0.2});
pieza(fuente, 'Fuente_pedestal', '#b9b4a8', 'cilindros', [[...FU, 0.5, Y2 + 0.5, 1.3], [...FU, 0.6, Y2 + 1.8, 0.35, 1.5]]); pieza(fuente, 'Fuente_chorro', '#dcecf2', 'cilindros', [[...FU, 0.14, Y2 + 2.1, 1.1, 0.04]]);
const asta = grupo('Asta_bandera', 'documentado', 'memoria-2019-2021', 'Mantenimiento en septiembre de 2020. Altura y lugar estimados; bandera sin escudo.');
const AS = [-42, -22];
pieza(asta, 'Base_asta', '#c9c4b7', 'cajas', [[...AS, 5, 5, Y2, 0.35], [...AS, 3.4, 3.4, Y2 + 0.35, 0.35], [...AS, 1.6, 1.6, Y2 + 0.7, 0.5]]); pieza(asta, 'Asta', '#d9dcdf', 'cilindros', [[...AS, 0.12, Y2 + 1.2, 14, 0.07]]);
[['#006847', 0], ['#ffffff', 1], ['#ce1126', 2]].forEach(([c, i]) => { const x = AS[0] + 0.1 + i * 1.2, y = Y2 + 12.6; pieza(asta, `Bandera_${i}`, c, 'caras', [[[x, y, AS[1]], [x + 1.2, y, AS[1]], [x + 1.2, y + 2.2, AS[1]], [x, y + 2.2, AS[1]]]]); });

// ── Jardinería ──────────────────────────────────────────────────────────────────────────────────────────────────────
const coniferas = [], frondosas = [];   // [x, z, radio, alto|null, base]
const jard = grupo('Jardineras_y_setos', 'foto', 'fotos-oficiales', 'Jardineras redondas, esferas de seto y geranios vistos en fotos; cantidad y lugar ilustrativos.');
function jardinera(x, z, y, arbol = true) {
  pieza(jard, 'Jardinera_redonda', '#8a877f', 'cilindros', [[x, z, 1.7, y, 0.5]]); pieza(jard, 'Jardinera_verde', '#6d8f4c', 'cilindros', [[x, z, 1.5, y + 0.5, 0.06]]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; pieza(jard, 'Geranios_flor', '#c8323f', 'esferas', [[x + Math.cos(a) * 1.15, y + 0.62, z + Math.sin(a) * 1.15, 0.2]]); }
  if (arbol) frondosas.push([x, z, 1.5, y + 0.3]);
}
for (let x = -108; x <= -68; x += 10) jardinera(x, 35.5, Y1); for (let x = -56; x <= -22; x += 10) jardinera(x, 35.5, Y1); for (let x = 8; x <= 104; x += 12) jardinera(x, 34, Y1);
for (const [x, z] of [[-60, -30], [-60, -14], [-26, -30], [-26, -14], [10, -30], [10, -14]]) jardinera(x, z, Y2 + 0.03, false);
for (const z of [-36.5, -7.5]) for (let x = -56; x <= 60; x += 5.8) if (Math.abs(x + 8) > 10) pieza(jard, 'Seto_esfera', '#4f7f45', 'esferas', [[x, Y2 + 0.72, z, 0.78]]);
// Bosquecillo de cipreses sobre la explanada: jardinera corrida con pasto.
pieza(jard, 'Isla_borde', '#b3aea1', 'prismas', [{p: rect(24, -31, 62, -13), b: Y2, a: 0.32}]); pieza(jard, 'Isla_pasto', '#8fb26a', 'losas', [{p: rect(24.4, -30.6, 61.6, -13.4), y: Y2 + 0.34}]);
for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) coniferas.push([28 + i * 6 + azar(), -27.5 + j * 5.6 + azar(), 1.5 + azar() * 0.3, 9 + azar() * 3, Y2 + 0.3]);
// Jardín de acceso con las letras CICS en seto.
const letras = grupo('Letras_CICS_de_seto', 'foto', 'fotos-oficiales', 'Jardín de acceso con «CICS» en seto recortado; tamaño y lugar estimados.');
const GL = {C: ['0111', '1000', '1000', '1000', '1000', '1000', '0111'], I: ['111', '010', '010', '010', '010', '010', '111'], S: ['0111', '1000', '1000', '0110', '0001', '0001', '1110']};
pieza(letras, 'Pasto_letras', '#9cc07a', 'losas', [{p: rect(12, 50, 50, 69), y: 0.09}]);
{ let x = 17; for (const k of 'CICS') { GL[k].forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') pieza(letras, 'Seto_letra', '#3f7038', 'cajas', [[x + i * 1.55, 53.6 + j * 1.95, 1.6, 2, 0, 0.75]]); })); x += (GL[k][0].length + 1) * 1.55; } }
for (let i = 0; i < 60; i++) pieza(letras, `Geranios_acceso_${i % 2}`, i % 2 ? '#c8323f' : '#e58a97', 'esferas', [[13 + azar() * 36, 0.25, 67.5 + azar() * 1.1, 0.24]]);

// ── Suelo a nivel de calle ──────────────────────────────────────────────────────────────────────────────────────────
const sup = (tipo, id, ext, extra = {}) => ({tipo, osm: `trazo/${id}`, ...extra, poligonos: [{exterior: ext, interiores: []}]});
const superficies = [
  sup('estacionamiento', 'estacionamiento', rect(-60, 88, 44, 124), {color: '#6d6863'}), sup('cancha', 'futbol-rapido', rect(136, -22, 162, 28), {deporte: 'soccer', cesped: true}), sup('cancha', 'basquetbol', rect(135, -52, 163, -37), {deporte: 'basketball', color: '#a65f5c'}),
  sup('jardin', 'jardin-etnobotanico', rect(-142, 90, -74, 146)), sup('jardin', 'jardin-de-acceso-oeste', rect(-120, 48, -20, 70)), sup('jardin', 'jardin-de-acceso-este', rect(4, 48, 110, 70)),
  sup('jardin', 'prado-de-prefabricadas', rect(100, 88, 186, 146)), sup('jardin', 'area-de-recreacion', rect(126, 36, 184, 66)), sup('jardin', 'prado-de-canchas', rect(126, -96, 184, 34)), sup('plaza', 'plaza-de-canchas', rect(166, -52, 184, 28)),
];
const CIRC = [[-152, 78], [-152, -96], [-146, -112], [-130, -119], [160, -119], [178, -112], [190, -96], [190, 62], [184, 74], [172, 78]];
// Tramo observado entre el límite de trabajo y el pie del talud ilustrativo.
// El resto queda fuera del encuadre o bajo la plataforma del esquema.
const vialidad = osm.elementos.find(e => e.osm === 'way/861038641');
const [[xa, za], [xb, zb]] = vialidad.puntos.map(pr.aModelo);
const tramoOeste = [-HX + 3, PX0 - q - 2.5].map(x => {
  if (x < xa || x > xb) throw new Error('Revisar el recorte de la vía de servicio de OSM');
  return [x, r2(za + (zb - za) * (x - xa) / (xb - xa))];
});
const caminos = [
  {tipo: 'servicio', osm: vialidad.osm, puntos: tramoOeste},
  {tipo: 'servicio', osm: 'trazo/calle-interior', puntos: [[-198, 78], [172, 78]]}, {tipo: 'servicio', osm: 'trazo/circuito-biologico', puntos: CIRC}, {tipo: 'servicio', osm: 'trazo/entrada-estacionamiento', puntos: [[-8, 78], [-8, 92]]},
  {tipo: 'peatonal', osm: 'trazo/andador-escalinata', puntos: [[-8, 74.5], [-8, TZ1 + 3.6]]}, {tipo: 'peatonal', osm: 'trazo/andador-frente', puntos: [[-118, 72.8], [108, 72.8]]}, {tipo: 'peatonal', osm: 'trazo/andador-canchas', puntos: [[120, -12], [130, -12], [130, 70]]},
  {tipo: 'peatonal', osm: 'trazo/andador-prefabricadas', puntos: [[120, 81.5], [120, 115], [172, 115]]}, {tipo: 'peatonal', osm: 'trazo/andador-jardin', puntos: [[-108, 81.5], [-108, 108]]}, {tipo: 'peatonal', osm: 'trazo/andador-norte', puntos: [[-8, -105], [-8, -116]]},
];
const vial = grupo('Senalamiento_vial', 'foto', 'fotos-oficiales', 'Circuito de asfalto con línea blanca, visto en fotos; trazo estimado.');
for (let i = 1; i < CIRC.length; i++) { pieza(vial, 'Asfalto_circuito', '#8d8c88', 'cintas', [[...CIRC[i - 1], ...CIRC[i], 5, 0.115]]); pieza(vial, 'Asfalto_curva', '#8d8c88', 'cilindros', [[...CIRC[i], 2.5, 0, 0.117]]); pieza(vial, 'Linea_circuito', '#f4f1e6', 'cintas', [[...CIRC[i - 1], ...CIRC[i], 0.14, 0.13]]); }
for (let x = -194; x < 170; x += 6) pieza(vial, 'Linea_calle', '#e0b43a', 'cintas', [[x, 78, x + 3, 78, 0.12, 0.125]]);
for (let i = 0; i < 7; i++) pieza(vial, 'Raya_paso_peatonal', '#f4f1e6', 'cintas', [[-11 + i * 1, 75.7, -11 + i * 1, 80.3, 0.5, 0.135]]);
const brecha = grupo('Brecha_cortafuego', 'documentado', 'memoria-2022', 'Las memorias citan brechas cortafuego en el predio; esta franja es una muestra y su lugar está por confirmar.');
pieza(brecha, 'Brecha_tierra', '#c3a27c', 'cintas', [[-198, -150, 198, -150, 5, 0.05]]);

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
cerca(133.5, -24.5, 164.5, 30.5, 3); cerca(133.5, -54, 164.5, -35.5, 3);
const barda = grupo('Barda_de_futbol_rapido', 'foto', 'fotos-oficiales', 'Muro azul junto a las canchas visto en fotos; se interpreta como la barda de la cancha de futbol rápido que cita la memoria de 2023.');
for (const [x, z, w, d] of [[149, -22.2, 26.4, 0.2], [149, 28.2, 26.4, 0.2], [162.2, 3, 0.2, 50.4], [135.8, -11.2, 0.2, 21.8], [135.8, 17.2, 0.2, 21.8]]) { pieza(barda, 'Barda_azul', '#2f66ad', 'cajas', [[x, z, w, d, 0, 1.15]]); pieza(barda, 'Barda_filo', '#f1f1ec', 'cajas', [[x, z, w + 0.06, d + 0.06, 1.15, 0.08]]); }
const gradas = grupo('Gradas', 'ilustrativo', null, 'Gradas de concreto junto a las canchas: supuestas.');
for (let i = 0; i < 3; i++) pieza(gradas, 'Grada_concreto', '#cbc6ba', 'cajas', [[167.2 + i * 0.8, 3, 0.8, 26, 0, 0.42 * (i + 1)]]);

// ── Acceso, estacionamiento y servicios ─────────────────────────────────────────────────────────────────────────────
const acc = grupo('Acceso_vehicular', 'documentado', 'memoria-2019-2021', 'La memoria de 2020 cita la pluma de acceso. Caseta, letrero y lugar estimados.');
pieza(acc, 'Caseta_cuerpo', '#ecebe4', 'cajas', [[-180, 72.5, 3.4, 2.8, 0, 2.6]]); pieza(acc, 'Caseta_techo', '#741d3c', 'cajas', [[-180, 72.5, 4.4, 3.8, 2.6, 0.2]]); pieza(acc, 'Caseta_ventanas', '#4d5c67', 'cajas', [[-180, 73.95, 2.4, 0.06, 1.1, 1.1], [-181.75, 72.5, 0.06, 1.8, 1.1, 1.1], [-178.25, 72.5, 0.06, 1.8, 1.1, 1.1]]);
pieza(acc, 'Pluma_poste', '#4b5054', 'cajas', [[-176, 74.9, 0.35, 0.35, 0, 1.1]]); for (let i = 0; i < 8; i++) pieza(acc, `Pluma_brazo_${i % 2}`, i % 2 ? '#f1f1ec' : '#c8312b', 'cajas', [[-176, 75.3 + i * 0.7, 0.1, 0.7, 0.95, 0.1]]);
pieza(acc, 'Pluma_apoyo', '#4b5054', 'cajas', [[-176, 80.95, 0.2, 0.2, 0, 0.94]]);
pieza(acc, 'Letrero_muro', '#77756f', 'cajas', [[-168, 70, 11, 0.6, 0, 1.9]]); pieza(acc, 'Letrero_placa', '#741d3c', 'cajas', [[-168, 70.34, 9.6, 0.1, 0.45, 1.05]]);
const bus = grupo('Autobus', 'documentado', 'memoria-2023', 'La memoria de 2023 cita el autobús del plantel; posición ilustrativa.');
pieza(bus, 'Autobus_cuerpo', '#f2f1ec', 'cajas', [[56, 84.6, 11.4, 2.5, 0.45, 2.7]]); pieza(bus, 'Autobus_franja', '#741d3c', 'cajas', [[56, 84.6, 11.46, 2.56, 1.1, 0.35]]); pieza(bus, 'Autobus_ventanas', '#3d4a55', 'cajas', [[56, 84.6, 10.4, 2.56, 1.75, 0.95], [61.72, 84.6, 0.06, 2.2, 1.4, 1.4]], {roughness: 0.3});
pieza(bus, 'Autobus_llantas', '#2a2b2d', 'cajas', [52.2, 59.6].flatMap(x => [[x, 83.5, 0.95, 0.35, 0, 0.95], [x, 85.7, 0.95, 0.35, 0, 0.95]]));
const agua = grupo('Captadores_de_lluvia', 'documentado', 'memoria-2023', 'Cinco captadores de agua pluvial instalados en 2023; se dibuja uno por edificio y su lugar está por confirmar.');
for (const [x, z] of [[-60, 18.4], [44, 18.4], [96.5, -30], [44, -64], [-60, -64]]) { pieza(agua, 'Captador_base', '#cfcabd', 'cajas', [[x, z, 3, 3, Y2, 0.3]]); pieza(agua, 'Captador_tanque', '#2f3b44', 'cilindros', [[x, z, 1.2, Y2 + 0.3, 2, 1.2], [x, z, 1.2, Y2 + 2.3, 0.35, 0.4]]); pieza(agua, 'Captador_bajada', '#e9e9e4', 'cilindros', [[x + 1.25, z, 0.07, Y2, 3]]); }
const serv = grupo('Cisterna_y_servicios', 'documentado', 'memoria-2024', 'Cisterna principal, planta de emergencia y antena del módulo bajo; lugar estimado.');
pieza(serv, 'Cisterna_losa', '#c4bfb2', 'cajas', [[-108, -70.5, 12, 6, Y2, 0.45]]); pieza(serv, 'Cisterna_tapa', '#5f6a70', 'cajas', [[-111, -70.5, 1, 1, Y2 + 0.45, 0.08], [-105, -70.5, 1, 1, Y2 + 0.45, 0.08]]);
pieza(serv, 'Generador', '#d9a327', 'cajas', [[-110, -80, 3.6, 1.7, Y2 + 0.2, 1.8]]); pieza(serv, 'Generador_base', '#c4bfb2', 'cajas', [[-110, -80, 4.4, 2.4, Y2, 0.2]]);
pieza(serv, 'Tinaco_modulo', '#2a2b2d', 'cilindros', [[-106, 7, 0.62, Y2 + 3.08, 1.4, 0.5]]); pieza(serv, 'Mastil_modulo', '#c9ced1', 'barras', [[-90, Y2 + 3.08, 8, -90, Y2 + 12, 8, 0.12], ...[[5, 3], [-5, 3], [0, -3.6]].map(([a, b]) => [-90, Y2 + 10, 8, -90 + a, Y2 + 3.08, 8 + b, 0.04])]);
const torre = grupo('Torre_de_telefonia', 'documentado', 'memoria-2025', 'Radio base celular instalada entre el 10 de octubre y el 3 de noviembre de 2025. Altura (30 m) y lugar estimados.');
{ const x = 172, z = -138, H = 30, n = 10, a = y => 1.7 - y / H * 1.25, K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  pieza(torre, 'Base_torre', '#c4bfb2', 'cajas', [[x, z, 5, 5, 0, 0.3]]);
  for (let i = 0; i < n; i++) { const y0 = 0.25 + i * (H - 0.25) / n, y1 = 0.25 + (i + 1) * (H - 0.25) / n; K.forEach(([p, r], k) => { const [s, t] = K[(k + 1) % 4], c = i % 2 ? '#f1f1ec' : '#c8312b', nm = `Torre_celosia_${i % 2}`; pieza(torre, nm, c, 'barras', [[x + p * a(y0), y0, z + r * a(y0), x + p * a(y1), y1, z + r * a(y1), 0.16], [x + p * a(y0), y0, z + r * a(y0), x + s * a(y1), y1, z + t * a(y1), 0.08], [x + p * a(y1), y1, z + r * a(y1), x + s * a(y1), y1, z + t * a(y1), 0.08]]); }); }
  for (const g of [0, 2.094, 4.189]) { const px = x + Math.cos(g) * 1, pz = z + Math.sin(g) * 1; pieza(torre, 'Torre_brazo', '#8f969b', 'barras', [[x, H - 1.6, z, px, H - 1.6, pz, 0.1]]); pieza(torre, 'Torre_panel', '#e9e9e4', 'cajas', [[px, pz, 0.18, 0.4, H - 2.6, 2, g]]); }
  barandal(torre, 'Cerca_torre', [[x - 4.5, z - 4.5, 0], [x + 4.5, z - 4.5, 0], [x + 4.5, z + 4.5, 0], [x - 4.5, z + 4.5, 0], [x - 4.5, z - 4.5, 0]], '#9aa1a5', 1.9); }

// ── Jardín etnobotánico ─────────────────────────────────────────────────────────────────────────────────────────────
const etno = grupo('Jardin_etnobotanico', 'documentado', 'comite-ambiental', 'Jardín con 30 magueyes y 50 plantas medicinales plantados en julio de 2026; la palapa de teja con postes de madera se ve en fotos. Trazo y lugar estimados.');
const PA = [-108, 116];
pieza(etno, 'Palapa_piso', '#c7b7a2', 'cilindros', [[...PA, 5.4, 0, 0.18]]); pieza(etno, 'Palapa_teja', '#a4553c', 'cilindros', [[...PA, 6.2, 2.75, 2.6, 0.25]]); pieza(etno, 'Palapa_plafon', '#6d4c33', 'cilindros', [[...PA, 6.1, 2.7, 0.08]]);
for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; pieza(etno, 'Palapa_tronco', '#76583b', 'cilindros', [[PA[0] + 4.7 * Math.cos(a), PA[1] + 4.7 * Math.sin(a), 0.17, 0, 2.75]]); if (i % 2) pieza(etno, 'Asiento_piedra', '#85837c', 'cajas', [[PA[0] + 3.1 * Math.cos(a), PA[1] + 3.1 * Math.sin(a), 0.6, 1.7, 0.1, 0.5, a]]); }
for (let i = 0; i < 30; i++) { const x = -138 + (i % 10) * 3.2, z = 131 + Math.floor(i / 10) * 4.4; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + i; pieza(etno, 'Maguey_hoja', '#7d9c86', 'caras', [[[x + 0.14 * Math.cos(a + 1.57), 0.05, z + 0.14 * Math.sin(a + 1.57)], [x - 0.14 * Math.cos(a + 1.57), 0.05, z - 0.14 * Math.sin(a + 1.57)], [x + 0.95 * Math.cos(a), 0.85, z + 0.95 * Math.sin(a)]]]); } }
for (let i = 0; i < 5; i++) { const x = -96 + i * 4.2; pieza(etno, 'Cama_cultivo', '#7a5b3f', 'cajas', [[x, 136, 2.2, 12, 0, 0.28]]); for (let k = 0; k < 10; k++) pieza(etno, `Planta_medicinal_${(i + k) % 3}`, ['#6f9a4e', '#8a9f63', '#9a86b4'][(i + k) % 3], 'esferas', [[x + (k % 2 ? 0.5 : -0.5), 0.42, 131 + k * 1.1, 0.34]]); }
for (const [x, z] of [[-136, 98], [-128, 98], [-120, 98], [-136, 106], [-128, 106], [-96, 98], [-88, 98], [-80, 98], [-88, 107], [-80, 107], [-136, 114], [-80, 116]]) frondosas.push([x, z, 1.5, 0]);

// ── Mobiliario, lámparas solares y personas ─────────────────────────────────────────────────────────────────────────
const mesas = grupo('Mesas_con_sombrilla', 'documentado', 'memoria-2023', 'Cinco mesas exteriores con sombrilla donadas en 2023 para la cafetería; lugar estimado.');
for (let i = 0; i < 5; i++) { const x = 12 + i * 6.4, z = 22; pieza(mesas, 'Mesa', '#e9e9e4', 'cilindros', [[x, z, 0.06, Y2, 0.72], [x, z, 0.62, Y2 + 0.72, 0.05]]); pieza(mesas, 'Sombrilla_mastil', '#c9ced1', 'cilindros', [[x, z, 0.03, Y2 + 0.77, 1.7]]); pieza(mesas, 'Sombrilla', i % 2 ? '#f1f1ec' : '#741d3c', 'cilindros', [[x, z, 1.4, Y2 + 2.05, 0.5, 0.05]]); for (let k = 0; k < 4; k++) pieza(mesas, 'Silla', '#4b5054', 'cajas', [[x + 1.05 * Math.cos(k * 1.571), z + 1.05 * Math.sin(k * 1.571), 0.42, 0.42, Y2, 0.45]]); }
const puesto = grupo('Cafeteria', 'documentado', 'memoria-2024', 'Las memorias citan espacios de cafetería, y una foto muestra un puesto bajo un edificio, frente a la plaza. Lugar estimado.');
pieza(puesto, 'Puesto_mostrador', '#b9644f', 'cajas', [[30, 13, 7, 0.7, YE, 1.05]]); pieza(puesto, 'Puesto_toldo', '#741d3c', 'cajas', [[30, 13.2, 7.4, 1.6, YE + 2.35, 0.1]]); for (const x of [26.6, 33.4]) pieza(puesto, 'Puesto_poste', '#c9ced1', 'cajas', [[x, 13.9, 0.08, 0.08, YE, 2.35]]);
const lam = grupo('Lamparas_solares', 'documentado', 'memoria-2025', 'Dieciséis lámparas donadas en 2025 y doce en marzo de 2026, en el exterior de los edificios. Lugar ilustrativo.');
const LS = [...[-64, -36, 16, 48].flatMap(x => [[x, -38.6, Y2, 1], [x, -5.6, Y2, -1]]), [72.5, -34, Y2, 0], [72.5, -20, Y2, 0], [-100, 40.5, Y1, 1], [-70, 40.5, Y1, 1], [-40, 40.5, Y1, 1], [20, 40.5, Y1, 1], [50, 40.5, Y1, 1], [80, 40.5, Y1, 1],
  [-96, 70.8, 0, 1], [-48, 70.8, 0, 1], [56, 70.8, 0, 1], [100, 70.8, 0, 1], [128, 10, 0, 0], [128, 45, 0, 0], [118, 100, 0, 0], [-104, 92, 0, 0], [-12, -100.5, 0, 0], [-80, -24, Y2, 0], [-12, -80, Y2, 0], [-22, 60, 0, 0]];
if (LS.length !== 28) throw new Error(`Lámparas: ${LS.length}`);
for (const [x, z, y] of LS) { pieza(lam, 'Poste_solar', '#5f6a70', 'cilindros', [[x, z, 0.08, y, 5]]); pieza(lam, 'Panel_solar', '#22344f', 'caras', [[[x - 0.6, y + 5, z + 0.4], [x + 0.6, y + 5, z + 0.4], [x + 0.6, y + 5.45, z - 0.4], [x - 0.6, y + 5.45, z - 0.4]]]); pieza(lam, 'Lampara_solar', '#f4f1e2', 'cajas', [[x, z + 0.35, 0.3, 0.8, y + 4.7, 0.1]]); }
const mob = grupo('Bancas_y_botes', 'ilustrativo', null, 'Bancas y botes de separación: cantidad y lugar ilustrativos.');
for (const [x, z, y] of [...[-50, -18, 2, 18].flatMap(x => [[x, -34, Y2 + 0.03], [x, -10, Y2 + 0.03]]), [-90, 38.5, Y1], [-60, 38.5, Y1], [30, 38.5, Y1], [70, 38.5, Y1], [146, 40, 0], [158, 40, 0], [170, 40, 0], [146, 60, 0], [158, 60, 0]]) {
  pieza(mob, 'Banca_asiento', '#8a6a4a', 'cajas', [[x, z, 1.9, 0.48, y + 0.42, 0.07]]); pieza(mob, 'Banca_patas', '#4b5054', 'cajas', [[x - 0.75, z, 0.1, 0.44, y, 0.42], [x + 0.75, z, 0.1, 0.44, y, 0.42]]);
  pieza(mob, 'Bote_organico', '#3f6b4c', 'cilindros', [[x + 1.7, z, 0.24, y, 0.9]]); pieza(mob, 'Bote_inorganico', '#5f6a70', 'cilindros', [[x + 2.3, z, 0.24, y, 0.9]]);
}
const gente = grupo('Personas_en_plataforma', 'ilustrativo', null, 'Personas decorativas: no son un conteo.');
for (let i = 0; i < 46; i++) { const x = i < 34 ? -64 + azar() * 84 : -110 + azar() * 90, z = i < 34 ? -33 + azar() * 22 : 29.5 + azar() * 3, y = i < 34 ? Y2 + 0.03 : Y1, k = Math.floor(azar() * 4); if (Math.hypot(x - FU[0], z - FU[1]) < 6 || Math.hypot(x - AS[0], z - AS[1]) < 4 || (i >= 34 && z < 30 && x > -64)) continue; pieza(gente, 'Persona_piernas', '#39424c', 'cajas', [[x, z, 0.32, 0.22, y, 0.82]]); pieza(gente, `Persona_torso_${k}`, ['#f3f2ee', '#741d3c', '#3d6f9e', '#6f8f5a'][k], 'cajas', [[x, z, 0.44, 0.26, y + 0.82, 0.62]]); pieza(gente, 'Persona_cabeza', '#b98a6a', 'esferas', [[x, y + 1.62, z, 0.15]]); }

// ── Arbolado ────────────────────────────────────────────────────────────────────────────────────────────────────────
// Hileras junto a la calle y la escalinata, y bosque de pinos alrededor (memorias 2018 y 2022). Nada sobre canchas, calles ni construcciones.
for (let x = -146; x <= 112; x += 9) if (Math.abs(x + 8) > 6) coniferas.push([x, 82.9, 1.2, 7 + azar() * 3, 0]);
for (const z of [52, 57, 62, 67]) for (const x of [-13, -3]) coniferas.push([x, z, 1, 6 + azar() * 1.5, 0]);
for (let x = -112; x <= -30; x += 13.5) frondosas.push([x, 59, 2.6, 0]); for (let x = 60; x <= 104; x += 11) frondosas.push([x, 59, 2.6, 0]);
for (const [x, z] of [[-112, -90], [-80, -90], [-60, -80], [-44, -84], [-28, -78], [12, -84], [28, -78], [44, -86], [64, -80], [84, -76], [100, -84], [102, -60], [104, -36], [104, 8], [-76, -48], [-80, -62], [-112, -12], [-76, 4], [-112, -44]]) frondosas.push([x, z, 2.4 + azar(), Y2]);
const cortas = (p, a, b) => { const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l2)); return Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); };
const lineas = caminos.flatMap(c => c.puntos.slice(1).map((p, i) => [c.puntos[i], p, c.tipo === 'servicio' ? 3 : 1.6])).concat([[[-198, -150], [198, -150], 3]]);
const vedadas = [[PX0 - q, PZ0 - q, PX1 + q, 72], ...[[-62, 86, 78, 126], [-144, 88, -72, 148], [100, 86, 188, 148], [124, -98, 186, 68], [-188, 64, -160, 82], [164, -146, 180, -130]]];
// El muestreo ya separa entre sí las copas por el 92 % de la suma de sus radios.
const libre = (x, z, r) => Math.abs(x) + r < HX - 0.5 && Math.abs(z) + r < HZ - 0.5 && !vedadas.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r) && lineas.every(([a, b, w]) => cortas([x, z], a, b) > w + r) && !coniferas.some(k => Math.hypot(k[0] - x, k[1] - z) < (k[2] + r) * 0.92);
// Las copas exteriores proceden del mosaico, conservando libres las zonas de la maqueta.
// No tomar como vegetación las sombras de las cubiertas reconocibles en la imagen.
const bosque = [];
for (const [x, z, r] of aerea.copas) {
  if (!libre(x, z, r) || !puntoEnAnillo([x, z], contornoOsm)) continue;
  if (aerea.cubiertas.some(({limites: [a, b, c, d]}) => x > a - r && x < c + r && z > b - r && z < d + r)) continue;
  bosque.push([x, z, r]);
  coniferas.push([x, z, r, 9 + azar() * 9, 0]);
}
// Pinos sueltos junto a las canchas: siempre a más de 3 m de la malla.
for (const [x, z] of [[128, -66], [136, -72], [146, -64], [156, -72], [166, -64], [176, -72], [128, -84], [140, -88], [152, -82], [164, -88], [178, -84], [180, 44], [132, 56], [180, 60], [104, 92], [112, 142], [182, 92], [182, 142], [146, 141], [106, 126]]) coniferas.push([x, z, 2.2, 11 + azar() * 4, 0]);
const veg = grupo('Arbolado', 'documentado', 'memoria-2022', `Pinos, cipreses y frutales. ${bosque.length} copas exteriores estimadas con Esri z18. Hileras, jardinería, especies y alturas individuales ilustrativas.`);
const TONO = ['#4d7747', '#5b8650', '#426a41'];
coniferas.forEach((k, i) => { pieza(veg, `Follaje_conifera_${i % 3}`, TONO[i % 3], 'coniferas', [k]); const h = Math.min(1.8, k[3] * 0.13) + 0.8; pieza(veg, 'Tronco', '#76583b', 'cilindros', [[k[0], k[1], 0.2, k[4], h]]); if (k[2] < 1.85) pieza(veg, 'Tronco_encalado', '#efeee8', 'cilindros', [[k[0], k[1], 0.23, k[4], Math.min(0.9, h)]]); });
frondosas.forEach((k, i) => { pieza(veg, `Follaje_frondosa_${i % 2}`, i % 2 ? '#6f9a4e' : '#5f8d4c', 'frondosas', [k]); pieza(veg, 'Tronco', '#76583b', 'cilindros', [[k[0], k[1], 0.16, k[3], 2.2]]); });

// ── maqueta.json ────────────────────────────────────────────────────────────────────────────────────────────────────
const predio = [rect(-HX, -HZ, HX, HZ)];
const MARGEN = 15, plano = {xMin: -HX - MARGEN, xMax: HX + MARGEN, zMin: -HZ - MARGEN, zMax: HZ + MARGEN, pxPorMetro: 4};
const cajonesE = calcularCajones(superficies, edificios);
const entorno = {nota: `${T.aviso} Autos, personas, bancas y jardinería son ilustrativos.`, barda: null, canchas: calcularCanchas(superficies), cajones: cajonesE};
entorno.vida = calcularVida({entorno, caminos: caminos.filter(c => c.tipo === 'peatonal'), edificios});
// Reja sólo en el frente poniente, donde el esquema tiene su acceso con caseta y la vía de servicio de OSM. El resto del lindero no se conoce.
const XR = -186, REJA_OESTE = [[[XR, -62], [XR, -25.6]], [[XR, -17], [XR, 73.4]], [[XR, 82.6], [XR, 141]]];
entorno.barda = {tipo: 'reja', alto: ALTO_REJA, reja: REJA_IPN, tramos: REJA_OESTE, nota: 'Frente poniente aproximado: el predio real no tiene lindero publicado. Reja según la foto del IPN de 2026.',
  accesos: [{x: XR, z: 78, ancho: 9.2, tipo: 'servicio'}, {x: XR, z: -21.3, ancho: 8.6, tipo: 'servicio'}]};
const maqueta = {
  version: 2,
  unidad: {nombre: plantel.nombre, titulo: 'Centro Interdisciplinario de Ciencias de la Salud, Unidad Milpa Alta', slug: 'cics-milpa-alta', glb: plantel.glb, acento: '#741d3c', origen: T.origen, plano, aviso: T.aviso},
  alturaPiso: A,
  fuentes: {traza: 'traza.json', documentos: 'fuentes.json', croquis: F.fuentes.sic.url, nota: `${T.aviso} Entrepiso estimado de 3.4 m.`, predio: T.poligonoDeTrabajo.nota, vialidad: osm.licencia, bosqueYAzoteas: aerea.fuente},
  predio, edificios, superficies, caminos, arboles: [], entorno,
  arquitectura: {nota: 'certeza: «documentado» existe según una fuente, «foto» se ve en fotos oficiales, «ilustrativo» es un supuesto. En los tres casos la posición y las medidas son aproximadas.', grupos: [...grupos.values()]},
  excluidos: [],
};
// El acceso principal conserva su caseta y su pluma; la entrada de servicio recibe las suyas.
colocarPuertas(maqueta, {propias: [{x: XR, z: 78, caseta: null, sinPluma: true, hojas: 'corrediza'}], obstaculos: (await leer('../generador-planteles/puertas-obstaculos.json'))['cics-milpa-alta']});
await escribir('maqueta.json', JSON.stringify(maqueta) + '\n');

const esquina = (x, z) => pr.aGrados([x, z]).map(v => Number(v.toFixed(10)));
await escribir('georreferencia.json', JSON.stringify({
  descripcion: `${plantel.nombre} · proyección local equirectangular desde el origen; traza aproximada, sin levantamiento.`, plano: 'plano_2d.png',
  ancho: (plano.xMax - plano.xMin) * plano.pxPorMetro, alto: (plano.zMax - plano.zMin) * plano.pxPorMetro, metrosPorUnidad: 1,
  superiorIzquierda: esquina(plano.xMin, plano.zMin), superiorDerecha: esquina(plano.xMax, plano.zMin), inferiorIzquierda: esquina(plano.xMin, plano.zMax),
  calibracion: {metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. El origen sale de un solo punto publicado (SIC, ficha 3581).', origen: T.origen, encuadre: plano, baseOsm: null, independiente: false, incertidumbreAbsolutaMetros: null,
    advertencia: 'Sólo el punto del plantel tiene fuente. Las posiciones internas y el rumbo son aproximados: no usar para medir ni para trazar rutas.'},
}, null, 2) + '\n');
await escribir('correspondencia.json', JSON.stringify({fuente: 'Los nombres salen de las memorias del CICS y del Manual de Organización; no hay huellas de OSM que asignar. Qué volumen es cada edificio está por confirmar.', edificios: edificios.map(e => ({id: e.id, osm: [], fuentes: e.fuentes})),
  omitidos: [['auditorio', 'Auditorio Dr. Luis López Antúnez: documentado, sin edificio ni nivel conocido.'], ['biblioteca', 'Documentada; edificio por confirmar.'], ['quirofano', 'Documentado; edificio por confirmar.'], ['anfiteatro', 'Documentado; edificio por confirmar.'], ['almacen-rpbi', 'Almacén de residuos biológico-infecciosos: documentado, lugar por confirmar.'], ['barda', 'No hay fuente de una barda perimetral; no se dibuja.']].map(([id, motivo]) => ({id, motivo}))}, null, 2) + '\n');

// ── Croquis interactivo ─────────────────────────────────────────────────────────────────────────────────────────────
const px = ([x, z]) => [Math.round((x + HX) * 20) / 10, Math.round((z + HZ) * 20) / 10], franja = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; };
const el = (id, nombre, tipo, corto, pol, altura, detalle) => ({id, nombre, tipo, corto, poligono: pol.map(px), altura, etiqueta: px(centroide(pol)), detalle});
const circ = (x, z, r) => Array.from({length: 14}, (_, i) => [x + r * Math.cos(i / 14 * 6.283), z + r * Math.sin(i / 14 * 6.283)]);
const cita = e => ` Fuente: ${e.fuentes.map(f => F.fuentes[f].titulo).join('; ')}.`;
const andador = (id, nombre, pts, w, det) => { const n = pts.length, lado = s => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w / 2 * s, p[1] + (b[0] - a[0]) / l * w / 2 * s]; }); return el(id, nombre, 'andador', '', [...lado(1), ...lado(-1).reverse()], 0, det); };
const elementos = [
  el('plataforma', 'Plataforma de los edificios', 'jardin', '', rect(PX0, PZ0, PX1, PZ1), 0, 'Los edificios se dibujan sobre una plataforma con muro de piedra, como en las fotos oficiales. Medidas estimadas.'),
  el('terraza', 'Terraza de adoquín', 'andador', '', rect(PX0, PZ1, PX1, TZ1), 0, 'Terraza con jardineras redondas y barandal blanco, vista en fotos oficiales. Medidas estimadas.'),
  andador('calle-interior', 'Calle interior', [[-198, 78], [172, 78]], 6, 'Calle de concreto vista en fotos oficiales. Trazo aproximado.'),
  andador('servicio-oeste', 'Vía de servicio poniente', tramoOeste, 5, 'Tramo de la vía 861038641 de OpenStreetMap. Se representa hasta el talud del esquema. No se conoce si está abierta al público.'),
  andador('circuito-biologico', 'Circuito biológico', CIRC, 5, 'El comité ambiental lo usa para senderismo y para identificar flora y fauna. Trazo aproximado.'),
  el('explanada', 'Explanada principal', 'andador', '', rect(...EX), 0, 'Las memorias de 2018 y 2019 citan actividades aquí. Forma y medidas estimadas.'),
  ...edificios.map(e => el(e.id, e.nombre, 'edificio', e.pisos > 1 ? e.nombre : '', e.poligonos[0].exterior, e.pisos > 1 ? 30 : 7, e.nota + cita(e))),
  ...T.puentes.map((p, i) => el(`puente-${i + 1}`, `Puente ${p.entre.map(k => porId.get(k).nombre).join(' – ')}`, 'andador', '', franja(p.de, p.a, 3.6), 14, 'La memoria de 2019 cita los puentes que unen a los edificios. Cuáles une cada uno está por confirmar.')),
  el('escalinata', 'Escalinata principal', 'acceso', 'E', rect(-16, NZ, 0, TZ1 + 3.6), 0, 'Escalinata bajo un puente, entre dos edificios, como en las fotos oficiales. Posición aproximada.'),
  el('fuente', 'Fuente', 'referencia', '', circ(...FU, 4.6), 2, 'Rehabilitada en 2019. Posición aproximada.'), el('asta-bandera', 'Asta bandera', 'referencia', '', circ(...AS, 2.5), 2, 'Recibió mantenimiento en 2020. Posición aproximada.'),
  el('acceso-vehicular', 'Acceso con pluma', 'acceso', 'A', rect(-184, 70, -172, 82), 0, 'La memoria de 2020 cita la pluma de acceso. Posición aproximada.'),
  el('estacionamiento', 'Estacionamiento', 'estacionamiento', 'P', rect(-60, 88, 44, 124), 0, 'La memoria de 2018 cita su ampliación. Forma y número de cajones estimados.'),
  el('cancha-futbol-rapido', 'Cancha de futbol rápido', 'referencia', '', rect(136, -22, 162, 28), 0, 'Recibió mantenimiento en 2023 y malla ciclónica en 2024. Medidas y posición aproximadas.'),
  el('cancha-basquetbol', 'Cancha de basquetbol', 'referencia', '', rect(135, -52, 163, -37), 0, 'Recibió malla ciclónica en 2024. Medidas y posición aproximadas.'),
  el('area-de-recreacion', 'Área de recreación', 'jardin', '', rect(126, 36, 184, 66), 0, 'La memoria de 2018 cita la creación de un área de recreación. Posición aproximada.'),
  el('jardin-etnobotanico', 'Jardín etnobotánico', 'jardin', '', rect(-142, 90, -74, 146), 0, 'El comité ambiental reporta 30 magueyes y 50 plantas medicinales plantados en julio de 2026. Posición aproximada.'), el('palapa', 'Palapa', 'referencia', '', circ(...PA, 6.2), 5, 'Palapa de teja con postes de madera, vista en fotos oficiales. Posición aproximada.'),
  el('jardin-de-acceso', 'Jardín de acceso con las letras CICS', 'jardin', '', rect(12, 50, 50, 69), 0, 'Letras de seto recortado vistas en fotos oficiales. Posición aproximada.'),
  el('torre-telefonia', 'Torre de telefonía', 'referencia', '', rect(167.5, -142.5, 176.5, -133.5), 30, 'Radio base celular instalada en octubre y noviembre de 2025. Posición y altura aproximadas.'),
];
const mapa = {nombre: plantel.nombre, titulo: maqueta.unidad.titulo, descripcion: T.aviso, fuente: F.fuentes.manual.url, atribucion: 'Vía de servicio © colaboradores de OpenStreetMap', urlAtribucion: 'https://www.openstreetmap.org/copyright', ancho: HX * 4, alto: HZ * 4, contorno: rect(-HX, -HZ, HX, HZ).map(px), elementos};
await escribir('mapa.js', `// Generado por construir.mjs. Posiciones aproximadas: ver README.md.\nwindow.MAPA_IPN = ${JSON.stringify(mapa, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1,$2]')};\n`);

// ── Registro de las 50 zonas ────────────────────────────────────────────────────────────────────────────────────────
const W = 2 * HX / 10, H = 2 * HZ / 5;
if (Z.zonas.length !== 50 || aerea.verdePorZona.length !== 50) throw new Error('Faltan zonas del croquis o del contraste aéreo');
const limites = i => { const c = i % 10, f = Math.floor(i / 10); return [-HX + c * W, -HZ + f * H, -HX + (c + 1) * W, -HZ + (f + 1) * H]; };
const enZona = ([a, b, c, d], [x, z]) => x >= a && x < c && z >= b && z < d;
const filas = Z.zonas.map((k, i) => {
  const lim = limites(i), arb = [...coniferas, ...frondosas].filter(p => enZona(lim, p)).length, ed = edificios.filter(e => e.poligonos[0].exterior.some(p => enZona(lim, p)) || puntoEnAnillo([(lim[0] + lim[2]) / 2, (lim[1] + lim[3]) / 2], e.poligonos[0].exterior)).map(e => e.nombre);
  for (const f of k.fuentes) if (!F.fuentes[f]) throw new Error(`Zona ${i + 1}: fuente ${f}`);
  const [x, z, x1, z1] = lim;
  let dentroOsm = 0;
  for (let u = x + .5; u < x1; u++) for (let v = z + .5; v < z1; v++) {
    if (puntoEnAnillo([u, v], contornoOsm)) dentroOsm++;
  }
  const techos = aerea.cubiertas.filter(({limites: [a, b, c, d]}) => a < x1 && c > x && b < z1 && d > z).map(q => q.sector);
  return {zona: `Z${String(i + 1).padStart(2, '0')}`, limites: lim, ...k, arboles: arb, construcciones: ed,
    dentro: Math.round(100 * dentroOsm / (W * H)), verde: aerea.verdePorZona[i], copas: bosque.filter(p => enZona(lim, p)).length, techos};
});
const tabla = t => String(t).replaceAll('|', '\\|');
await escribir('REVISION_50_ZONAS_2026-12-24.md', [
  '# CICS Milpa Alta · 50 zonas', '', T.aviso, '',
  `El polígono de trabajo se divide en 10 columnas por 5 filas. Cada zona mide ${W} × ${H} m y las 50 quedan dentro del polígono. Z01 está en la esquina superior izquierda y Z50 en la inferior derecha. x crece a la derecha y z hacia abajo.`, '',
  '## Contraste con Esri y OpenStreetMap del 27 de diciembre de 2026', '',
  'Cada fila compara la misma celda del esquema con la imagen de Esri z18 y el contorno 673034514. Los porcentajes se estiman sobre una cuadrícula de 1 m. Verde indica predominio del canal verde en la imagen, no superficie de bosque medida. Las cubiertas se nombran por posición y no por edificio. Ver [método y límites](MAPA_MOVIL.md).', '',
  `Se incorporaron ${bosque.length} copas exteriores. En Z21 y Z22 se añadió el tramo de servicio de OSM. El tono común de azotea pasa a \`${AZOTEA}\`.`, '',
  '| Zona | Dentro de OSM | Verde en Esri | Copas integradas | Cubiertas de referencia que tocan la zona |', '| --- | ---: | ---: | ---: | --- |',
  ...filas.map(k => `| ${k.zona} | ${k.dentro} % | ${k.verde} % | ${k.copas} | ${k.techos.join(', ') || '—'} |`), '',
  '## Elementos del esquema ilustrativo', '',
  '«Documento» indica que una fuente cita el elemento. «Foto» indica que se ve en fotos oficiales. «Supuesto» indica que no tiene fuente. En los tres casos la posición es aproximada.', '',
  '| Zona | x, z (m) | Representación | Sustento y fuente | Qué se hizo | Árboles | Pendiente |', '| --- | --- | --- | --- | --- | ---: | --- |',
  ...filas.map(k => `| ${k.zona} | ${k.limites[0]} a ${k.limites[2]}, ${k.limites[1]} a ${k.limites[3]} | ${tabla(k.hay)} | ${k.sustento}${k.fuentes.length ? ': ' + k.fuentes.map(f => `[${F.fuentes[f].titulo}](${F.fuentes[f].url})`).join('; ') : ''} | ${tabla(k.hecho)} | ${k.arboles} | ${tabla(k.pendiente)} |`),
  '', `Resumen: ${['Documento', 'Foto', 'Supuesto'].map(s => `${filas.filter(k => k.sustento === s).length} zonas con sustento «${s}»`).join(', ')}.`, '', 'Este archivo se genera con `node campus-cics-milpa-alta/construir.mjs` a partir de `zonas.json`.', ''].join('\n'));

const cuenta = maqueta.arquitectura.grupos.reduce((n, g) => n + g.piezas.reduce((m, p) => m + p.d.length, 0), 0);
console.log(`cics-milpa-alta: ${edificios.length} construcciones, ${grupos.size} grupos, ${cuenta} piezas, ${coniferas.length + frondosas.length} árboles, ${cajonesE.reduce((n, c) => n + c.plazas.length, 0)} cajones, ${elementos.length} elementos del croquis, 50 zonas.`);
