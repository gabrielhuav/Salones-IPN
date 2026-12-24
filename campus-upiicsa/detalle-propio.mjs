// Detalle propio de UPIICSA (revisión en 50 zonas del 24 de diciembre de 2026).
// construir-maqueta.mjs llama a detallar(maqueta) después de derivar la maqueta de OSM; aquí se añaden los volúmenes, fachadas,
// accesos, escaleras, azoteas, pasillos techados, pavimentos, canchas y arbolado que son sólo de este plantel.
// No mueve huellas, IDs ni georreferencia: todo se apoya en los polígonos de OSM que ya trae la maqueta.
//
// Fuentes (ver REVISION_50_ZONAS_2026-12-24.md, donde cada zona distingue lo observado de lo aproximado):
//  [C] Croquis de ubicación de la SEPI UPIICSA (IPN): accesos, escalinatas, jardineras, jacarandas, puntos de reunión, canchas.
//  [F] Fotografías libres de Wikimedia Commons: Ingeniería, Gobierno, Culturales, Posgrado y entrada principal.
//  [P] Planos por edificio y directorio del IPN (niveles), citados en CONTRASTE_MAPS_100_ZONAS.md.
//  [O] OpenStreetMap (huellas, cubiertas `building=roof`, cercas `barrier=fence`, superficies).
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';

const PISO = 3.4;
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

const MATERIALES = {
  Concreto: {color: '#c2baab'}, Paneles: {color: '#a69d8d'}, Juntas: {color: '#746c60'}, Muros: {color: '#968e80'}, Bandas: {color: '#b7ae9e'},
  Muro_blanco: {color: '#f1efe9'}, Ventanas: {color: '#465763', extra: {roughness: 0.3}}, Marcos: {color: '#30363a', extra: {roughness: 0.45, metalness: 0.4}},
  Azotea: {azotea: true}, Losa_cubierta: {color: '#cfc8ba'}, Placa_dorada: {color: '#a9822f', extra: {roughness: 0.4, metalness: 0.5}},
  Escalones: {color: '#b3aa9b'}, Talud: {color: '#93b36f'}, Barandales: {color: '#3a4044', extra: {roughness: 0.4, metalness: 0.5}}, Puertas_de_acceso: {color: '#26323a', extra: {roughness: 0.3}},
  Losetas: {color: '#8d8880'}, Juntas_ladrillo: {color: '#a38a74'}, Andadores: {color: '#cfc9bb'}, Juntas_andador: {color: '#a9a293'},
  Bancas_concreto: {color: '#bdb5a6'}, Luminaria_poste: {color: '#2f3436'}, Luminaria_globo: {color: '#f7f4e6'},
  Asfalto: {color: '#85847f'}, Asfalto_carril: {color: '#7f7e79'}, Camellon: {color: '#d5d0c2'}, Pasto_camellon: {color: '#97b873'}, Tierra: {color: '#7b6248'}, Setos_observados: {color: '#4f7a3f'}, Flores: {color: '#b58fc4'},
  Rayas_blancas: {color: '#f2efe4'}, Rayas_amarillas: {color: '#e2b73a'}, Marca_punto_reunion: {color: '#1d7a45'}, Marca_punto_blanco: {color: '#f5f5ef'},
  Cesped_a: {color: '#86ad69'}, Cesped_b: {color: '#7aa25e'}, Cancha_verde: {color: '#4d8a5d'}, Cancha_palida: {color: '#a9c3a0'}, Cancha_basquet: {color: '#9c8270'}, Cancha_llave: {color: '#6d6a68'}, Cancha_tenis: {color: '#5d8f79'},
  Tableros_cancha: {color: '#e9e9e3'}, Malla: {color: '#9aa3a3', extra: {opacity: 0.22}}, Postes: {color: '#8f9796', extra: {roughness: 0.5, metalness: 0.4}},
  Lamina: {color: '#aeb4b3', extra: {roughness: 0.5, metalness: 0.35}}, Equipos: {color: '#d5d7d3'}, Tinacos: {color: '#2a2b2d'}, Porton: {color: '#4a5256', extra: {roughness: 0.45, metalness: 0.5}},
};

/** Recolector de primitivas: una malla por grupo y material. Las listas se guardan como texto compacto («a b c;a b c»). */
class Taller {
  constructor() { this.grupos = new Map(); this.carteles = []; }
  grupo(nombre, edificio, nota) {
    if (!this.grupos.has(nombre)) this.grupos.set(nombre, {nombre, edificio, nota, piezas: new Map()});
    return new Grupo(this.grupos.get(nombre));
  }
  exportar() {
    return [...this.grupos.values()].map(g => ({nombre: g.nombre, ...(g.edificio ? {edificio: g.edificio} : {}), ...(g.nota ? {nota: g.nota} : {}),
      piezas: [...g.piezas.values()].map(p => {
        const {color, extra, azotea} = MATERIALES[p.material];
        const o = {nombre: `${p.material}_${g.nombre}`, ...(azotea ? {azotea} : {color}), ...(extra ? {extra} : {})};
        for (const k of ['cajas', 'cilindros', 'esferas', 'rayas', 'caras']) if (p[k].length) o[k] = p[k].map(l => l.join(' ')).join(';');
        if (p.prismas.length) o.prismas = p.prismas;
        return o;
      })}));
  }
}
class Grupo {
  constructor(g) { this.g = g; }
  p(material) {
    if (!MATERIALES[material]) throw new Error(`Material desconocido: ${material}`);
    if (!this.g.piezas.has(material)) this.g.piezas.set(material, {material, cajas: [], cilindros: [], esferas: [], rayas: [], caras: [], prismas: []});
    return this.g.piezas.get(material);
  }
  /** `caras`: 0 todas; 1 frente y costados; 2 sólo el frente; negativo, con el frente hacia dentro (patios). Las caras contra el muro no se exportan. */
  caja(m, x, z, ancho, fondo, base, alto, giro = 0, caras = 0) { if (ancho > 0.01 && fondo > 0.005 && alto > 0.005) this.p(m).cajas.push([r2(x), r2(z), r2(ancho), r2(fondo), r2(base), r2(alto), r3(giro), ...(caras ? [caras] : [])]); }
  cilindro(m, x, z, radio, base, alto, radioArriba = radio) { this.p(m).cilindros.push([r2(x), r2(z), r2(radio), r2(base), r2(alto), r2(radioArriba)]); }
  esfera(m, x, y, z, r) { this.p(m).esferas.push([r2(x), r2(y), r2(z), r2(r)]); }
  raya(m, x1, z1, x2, z2, ancho, y) { this.p(m).rayas.push([r2(x1), r2(z1), r2(x2), r2(z2), r2(ancho), r3(y)]); }
  /** Cuadrilátero libre: cuatro puntos [x, y, z] en orden. */
  cara(m, a, b, c, d) { this.p(m).caras.push([...a, ...b, ...c, ...d].map(r2)); }
  prisma(m, exterior, base, alto, interiores = []) {
    if (m === 'Azotea') { exterior = meter(exterior, 0.12); this.prisma('Concreto', exterior, base - 0.05, 0.05, interiores); } /* plafón: el tono de la azotea no se ve por debajo */ this.p(m).prismas.push({e: exterior.map(q => q.map(r2)), i: interiores.map(a => a.map(q => q.map(r2))), b: r3(base), h: r3(alto)}); }
}

/** Encoge un rectángulo (cuatro esquinas) `d` metros hacia su centro. */
function meter(q, d) {
  const n = q.length;
  return q.map((p, i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]); return [p[0] + (a[0] - p[0]) / la * d + (b[0] - p[0]) / lb * d, p[1] + (a[1] - p[1]) / la * d + (b[1] - p[1]) / lb * d]; });
}

/** Marco local de un edificio: u hacia el oriente del edificio, v hacia el sur, con el giro de su lado más largo. */
function marco(anillo, giroFijo) {
  let largo = 0, g = 0;
  anillo.forEach((p, i) => { const q = anillo[(i + 1) % anillo.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > largo) { largo = l; g = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
  while (g > Math.PI / 4) g -= Math.PI / 2;
  while (g <= -Math.PI / 4) g += Math.PI / 2;
  if (giroFijo !== undefined) g = giroFijo;
  const cx = anillo.reduce((s, p) => s + p[0], 0) / anillo.length, cz = anillo.reduce((s, p) => s + p[1], 0) / anillo.length, c = Math.cos(g), s = Math.sin(g);
  return {giro: g, P: (u, v) => [cx + u * c - v * s, cz + u * s + v * c], L: ([x, z]) => [(x - cx) * c + (z - cz) * s, -(x - cx) * s + (z - cz) * c]};
}
const limites = pts => ({u0: Math.min(...pts.map(p => p[0])), u1: Math.max(...pts.map(p => p[0])), v0: Math.min(...pts.map(p => p[1])), v1: Math.max(...pts.map(p => p[1]))});

/** Caja en coordenadas locales por sus límites. */
function cajaL(G, m, F, u0, u1, v0, v1, base, alto) { const [x, z] = F.P((u0 + u1) / 2, (v0 + v1) / 2); G.caja(m, x, z, u1 - u0, v1 - v0, base, alto, F.giro); }

const APLICADOS = {Marcos: 1, Puertas_de_acceso: 1, Juntas: 2, Ventanas: 2}; // van pegados al muro

/** Lado de fachada de A a B en sentido horario visto desde arriba: s avanza por el muro, d sale hacia fuera. */
function lado(F, u0, v0, u1, v1) {
  const [ax, az] = F.P(u0, v0), [bx, bz] = F.P(u1, v1), largo = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / largo, uz = (bz - az) / largo, nx = uz, nz = -ux, giro = Math.atan2(uz, ux);
  const Q = (s, d) => [ax + ux * s + nx * d, az + uz * s + nz * d];
  return {largo, giro, Q, nx, nz, caja(G, m, s0, s1, d0, d1, base, alto, patio = false) { const [x, z] = Q((s0 + s1) / 2, (d0 + d1) / 2); G.caja(m, x, z, s1 - s0, d1 - d0, base, alto, giro, (APLICADOS[m] ?? 0) * (patio ? -1 : 1)); }};
}
/** Los cuatro lados de un rectángulo local: norte, oriente, sur, poniente. */
const lados = (F, {u0, u1, v0, v1}) => ({N: lado(F, u0, v0, u1, v0), E: lado(F, u1, v0, u1, v1), S: lado(F, u1, v1, u0, v1), O: lado(F, u0, v1, u0, v0)});

/** Escalinata que baja desde el borde del basamento (d = 0) hacia fuera. */
function escalinata(G, L, s0, s1, d0, alto, huella, n) {
  const p = alto / n;
  for (let k = 0; k < n; k++) L.caja(G, 'Escalones', s0, s1, d0 + k * huella, d0 + (k + 1) * huella, 0, alto - (k + 1) * p + 0.02);
  const fin = d0 + n * huella;
  for (const s of [s0 + 0.12, s1 - 0.12]) {
    // Pasamanos inclinado aproximado con tres tramos y postes.
    for (let k = 0; k <= 3; k++) { const d = d0 + (fin - d0) * k / 3; L.caja(G, 'Barandales', s - 0.03, s + 0.03, d - 0.03, d + 0.03, Math.max(0, alto * (1 - k / 3)), 0.95); }
    const [x0, z0] = L.Q(s - 0.03, d0), [x1, z1] = L.Q(s - 0.03, fin), [x2, z2] = L.Q(s + 0.03, d0), [x3, z3] = L.Q(s + 0.03, fin);
    G.cara('Barandales', [x0, alto + 0.95, z0], [x1, 0.95, z1], [x3, 0.95, z3], [x2, alto + 0.95, z2]);
    G.cara('Barandales', [x0, alto + 0.87, z0], [x1, 0.87, z1], [x1, 0.95, z1], [x0, alto + 0.95, z0]);
    G.cara('Barandales', [x3, 0.87, z3], [x2, alto + 0.87, z2], [x2, alto + 0.95, z2], [x3, 0.95, z3]);
  }
}
/** Rampa recta de `ancho` metros entre dos puntos, con murete y pasamanos. */
function rampa(G, [x0, z0], [x1, z1], ancho, y0, y1) {
  const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, nx = -uz * ancho / 2, nz = ux * ancho / 2;
  const A = [x0 + nx, y0, z0 + nz], B = [x1 + nx, y1, z1 + nz], C = [x1 - nx, y1, z1 - nz], D = [x0 - nx, y0, z0 - nz], pie = p => [p[0], 0, p[2]];
  G.cara('Escalones', A, B, C, D);
  G.cara('Concreto', pie(A), pie(B), B, A); G.cara('Concreto', pie(C), pie(D), D, C); G.cara('Concreto', pie(B), pie(C), C, B);
  const n = Math.max(2, Math.round(l / 1.8));
  for (const s of [1, -1]) {
    for (let k = 0; k <= n; k++) { const t = k / n; G.caja('Barandales', x0 + ux * l * t + nx * s, z0 + uz * l * t + nz * s, 0.05, 0.05, y0 + (y1 - y0) * t, 0.92, 0); }
    const a = [x0 + nx * s, y0 + 0.86, z0 + nz * s], b = [x1 + nx * s, y1 + 0.86, z1 + nz * s];
    G.cara('Barandales', a, b, [b[0], b[1] + 0.07, b[2]], [a[0], a[1] + 0.07, a[2]]);
  }
}
/** Puerta acristalada con marco en un lado. */
function puerta(G, L, s0, s1, d, base, alto = 2.5) {
  L.caja(G, 'Puertas_de_acceso', s0, s1, d, d + 0.08, base, alto);
  const n = Math.max(2, Math.round((s1 - s0) / 1.1));
  for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n; L.caja(G, 'Marcos', s - 0.035, s + 0.035, d + 0.02, d + 0.13, base, alto); }
  L.caja(G, 'Marcos', s0, s1, d + 0.02, d + 0.13, base + alto - 0.08, 0.1);
}
/** Paños de vidrio con montantes. */
function vidriera(G, L, s0, s1, d, base, alto, modulo = 1.6) {
  L.caja(G, 'Ventanas', s0, s1, d - 0.06, d, base, alto);
  const n = Math.max(1, Math.round((s1 - s0) / modulo));
  for (let k = 0; k <= n; k++) { const s = s0 + (s1 - s0) * k / n; L.caja(G, 'Marcos', s - 0.03, s + 0.03, d - 0.02, d + 0.06, base, alto); }
}
/** Panel ciego de concreto con juntas verticales [F: testeros de Ingeniería]. */
function panel(G, L, s0, s1, d0, d1, base, alto, sep = 1.2) {
  L.caja(G, 'Paneles', s0, s1, d0, d1, base, alto);
  const n = Math.max(1, Math.round((s1 - s0) / sep));
  for (let k = 1; k < n; k++) { const s = s0 + (s1 - s0) * k / n; L.caja(G, 'Juntas', s - 0.03, s + 0.03, d1 - 0.02, d1 + 0.015, base, alto); }
}
/** Cubierta: pretil perimetral, juntas del impermeabilizante, bajadas y equipos. `obs` indica si el equipo se observó. */
function azotea(G, F, R, y, {huecos = [], pretil = 0.8, cubos = [], tinacos = null, domos = [], aires = []} = {}) {
  const libre = (u, v, m = 1) => !huecos.some(h => u > h.u0 - m && u < h.u1 + m && v > h.v0 - m && v < h.v1 + m);
  const L = lados(F, R);
  if (pretil) for (const k of ['N', 'E', 'S', 'O']) L[k].caja(G, 'Concreto', 0, L[k].largo, -0.25, 0, y, pretil);
  for (const [u, v, a, f, h] of cubos) { cajaL(G, 'Bandas', F, u - a / 2, u + a / 2, v - f / 2, v + f / 2, y, h); cajaL(G, 'Losa_cubierta', F, u - a / 2 - 0.25, u + a / 2 + 0.25, v - f / 2 - 0.25, v + f / 2 + 0.25, y + h, 0.18); cajaL(G, 'Puertas_de_acceso', F, u - 0.45, u + 0.45, v + f / 2, v + f / 2 + 0.05, y, 2.05); }
  if (tinacos) { const [u, v, n] = tinacos; cajaL(G, 'Bandas', F, u - 0.9, u + n * 1.7 - 0.8, v - 0.9, v + 0.9, y, 0.5); for (let k = 0; k < n; k++) { const [x, z] = F.P(u + k * 1.7, v); G.cilindro('Tinacos', x, z, 0.65, y + 0.5, 1.15); G.cilindro('Tinacos', x, z, 0.62, y + 1.65, 0.25, 0.25); } }
  for (const [u, v, a = 1.6, f = 1.6] of domos) { cajaL(G, 'Concreto', F, u - a / 2, u + a / 2, v - f / 2, v + f / 2, y, 0.35); cajaL(G, 'Ventanas', F, u - a / 2 + 0.12, u + a / 2 - 0.12, v - f / 2 + 0.12, v + f / 2 - 0.12, y + 0.35, 0.22); }
  for (const [u, v, a, f, h] of aires) { cajaL(G, 'Bandas', F, u - a / 2 - 0.15, u + a / 2 + 0.15, v - f / 2 - 0.15, v + f / 2 + 0.15, y, 0.18); cajaL(G, 'Equipos', F, u - a / 2, u + a / 2, v - f / 2, v + f / 2, y + 0.18, h); cajaL(G, 'Marcos', F, u - a / 3, u + a / 3, v + f / 2, v + f / 2 + 0.03, y + 0.35, h * 0.6); }
  // Traslapes del impermeabilizante cada 8 m, a lo corto.
  for (let u = R.u0 + 8; u < R.u1 - 2; u += 8) for (let v = R.v0 + 0.6; v < R.v1 - 1; v += 4) { const v1 = Math.min(R.v1 - 0.6, v + 4); if (libre(u, (v + v1) / 2, 2.2)) { const [a, b] = F.P(u, v), [c, d] = F.P(u, v1); G.raya('Juntas_impermeable', a, b, c, d, 0.12, y + 0.02); } }
}
MATERIALES.Juntas_impermeable = {color: '#9c5443'};

/* ────────────────────────── Edificios de aulas: Ingeniería, Sociales y Básicas ────────────────────────── */
// [F] 4 niveles, trama profunda de bandas y costillas en las fachadas largas, testeros de paneles ciegos partidos por un canal con una
// ventana por nivel, y dos torres al norte unidas al cuerpo por una junta acristalada. [C] las torres y dos accesos al sur, alineados con ellas.
function aulas(T, e, {escudo = false, antena = false, norte = false}) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), pts = e.poligonos[0].exterior.map(F.L);
  const N = e.pisos, H = N * PISO, todo = limites(pts);
  // El borde norte del cuerpo es el v más repetido; lo que queda al norte de él son las torres.
  const vs = pts.map(p => p[1]).filter(v => v < todo.v1 - 8).sort((a, b) => b - a), borde = vs.slice(0, vs.filter(v => vs[0] - v < 3.5).length);
  const v0 = borde.reduce((s, v) => s + v, 0) / borde.length, R = {u0: todo.u0, u1: todo.u1, v0, v1: todo.v1}, L = lados(F, R);
  const picos = pts.filter(p => p[1] < v0 - 6).sort((a, b) => a[0] - b[0]);
  const torres = [picos.slice(0, 2), picos.slice(2, 4)].map(([a, b]) => ({u0: a[0], u1: b[0], v0: (a[1] + b[1]) / 2, v1: v0}));
  const PROF = 1.35;
  // Núcleo retranqueado y losa de azotea al paño de la huella.
  cajaL(G, 'Muros', F, R.u0 + 0.3, R.u1 - 0.3, R.v0 + PROF, R.v1 - PROF, 0, H - 0.4);
  G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H - 0.4, 0.4);
  const fachadaLarga = (lad, tapado, portales) => {
    const n = Math.round(lad.largo / 3.3), m = lad.largo / n, libre = s => !tapado.some(([a, b]) => s > a && s < b);
    for (let i = 0; i < N; i++) {
      const y = i * PISO;
      // Antepecho corrido (losa + pretil) y vidrio al fondo del hueco.
      const tramos = i === 0 ? huecosDe(0, lad.largo, [...tapado, ...portales]) : huecosDe(0, lad.largo, tapado);
      for (const [a, b] of tramos) {
        lad.caja(G, 'Concreto', a, b, -PROF, 0, i ? y - 0.32 : 0, i ? 1.2 : 0.75);
        lad.caja(G, 'Ventanas', a, b, -PROF, -PROF + 0.05, y + 0.95, 1.95);
        lad.caja(G, 'Marcos', a, b, -PROF, -PROF + 0.1, y + 2.2, 0.07);
      }
    }
    for (const [a, b] of huecosDe(0, lad.largo, tapado)) lad.caja(G, 'Concreto', a, b, -0.35, 0, H - 0.55, 1.35);
    for (let k = 0; k <= n; k++) { const s = Math.min(lad.largo - 0.2, Math.max(0.2, k * m)); if (libre(s)) { const enPortal = portales.some(([a, b]) => s > a + 0.2 && s < b - 0.2); lad.caja(G, 'Concreto', s - 0.17, s + 0.17, -PROF, -0.04, enPortal ? PISO - 0.3 : 0, H - (enPortal ? PISO - 0.3 : 0) - 0.3); if (k < n) lad.caja(G, 'Marcos', s + m / 2 - 0.04, s + m / 2 + 0.04, -PROF, -PROF + 0.1, 0.9, H - 1.6); } }
  };
  // Norte: tapado por las torres. Sur: portal bajo el eje de cada torre.
  const centro = (torres[0].u1 + torres[1].u0) / 2 - R.u0, pn = norte ? [[centro - 2.2, centro + 2.2]] : [];
  fachadaLarga(L.N, torres.map(t => [t.u0 - R.u0, t.u1 - R.u0]), pn);
  for (const [a, b] of pn) { puerta(G, L.N, a + 0.3, b - 0.3, -PROF + 0.05, 0.15, 2.6); L.N.caja(G, 'Escalones', a, b, -PROF, 1.4, 0, 0.15); L.N.caja(G, 'Losa_cubierta', a - 0.3, b + 0.3, -0.1, 1.8, 2.95, 0.25); }
  const portales = torres.map(t => { const c = R.u1 - (t.u0 + t.u1) / 2; return [c - 3.3, c + 3.3]; });
  fachadaLarga(L.S, [], portales);
  for (const [a, b] of portales) {
    puerta(G, L.S, a + 0.6, b - 0.6, -PROF + 0.05, 0.15, 2.6);
    L.S.caja(G, 'Escalones', a, b, -PROF, 1.6, 0, 0.15);
    L.S.caja(G, 'Losa_cubierta', a - 0.4, b + 0.4, -0.1, 2.6, 2.95, 0.28);
    for (const s of [a, b]) L.S.caja(G, 'Concreto', s - 0.14, s + 0.14, 2.1, 2.38, 0, 2.95);
  }
  // Testeros.
  const testero = (lad, conEscudo) => {
    const c = lad.largo * 0.47, an = 1.35, alto = H + 0.95;
    panel(G, lad, 0.55, c - an, -0.3, 0.04, 0, alto); panel(G, lad, c + an, lad.largo - 0.55, -0.3, 0.04, 0, alto);
    for (const [a, b] of [[0, 0.55], [lad.largo - 0.55, lad.largo]]) lad.caja(G, 'Concreto', a, b, -0.55, 0, 0, H + 0.8);
    lad.caja(G, 'Muros', c - an, c + an, -0.35, -0.25, 0, H);
    for (let i = 0; i < N; i++) { const y = i * PISO; lad.caja(G, 'Concreto', c - an, c + an, -0.3, -0.1, y - (i ? 0.3 : 0), i ? 1.25 : 0.95); vidriera(G, lad, c - an + 0.1, c + an - 0.1, -0.2, y + 0.95, 1.95, 1.25); }
    lad.caja(G, 'Concreto', c - an, c + an, -0.3, -0.05, H - 0.5, 0.95);
    if (conEscudo) { // Placa dorada simplificada en el lugar del escudo; no reproduce el emblema.
      const s = c / 2 - an / 2; lad.caja(G, 'Placa_dorada', s - 0.75, s + 0.75, 0.04, 0.2, H - 4.1, 2.2); lad.caja(G, 'Placa_dorada', s - 0.5, s + 0.5, 0.04, 0.24, H - 4.6, 3.1); lad.caja(G, 'Placa_dorada', s - 0.95, s + 0.95, 0.04, 0.16, H - 3.1, 0.9);
    }
  };
  testero(L.E, false); testero(L.O, escudo);
  // Torres.
  for (const t of torres) {
    const junta = 2.3, cu = {u0: t.u0, u1: t.u1, v0: t.v0, v1: t.v1 - junta}, K = lados(F, cu), h = H + 1.15;
    cajaL(G, 'Muros', F, cu.u0 + 0.3, cu.u1 - 0.3, cu.v0 + 0.5, cu.v1, 0, h - 0.4);
    G.prisma('Azotea', [F.P(cu.u0, cu.v0), F.P(cu.u1, cu.v0), F.P(cu.u1, cu.v1), F.P(cu.u0, cu.v1)], h - 0.4, 0.2);
    for (const k of ['E', 'O']) panel(G, K[k], 0, K[k].largo, -0.3, 0.02, 0, h, 1.25);
    const f = K.N, c = f.largo / 2;
    panel(G, f, 0, c - 2.2, -0.5, 0, 0, h, 1.3); panel(G, f, c + 2.2, f.largo, -0.5, 0, 0, h, 1.3);
    for (const s of [c - 0.15, c + 2.05, c - 2.2]) f.caja(G, 'Concreto', s, s + 0.3, -0.5, -0.05, 0, h);
    for (let i = 0; i < N; i++) { const y = i * PISO; f.caja(G, 'Concreto', c - 2.2, c + 2.2, -0.5, -0.12, y - (i ? 0.3 : 0), i ? 1.3 : 1.0); f.caja(G, 'Ventanas', c - 2.2, c + 2.2, -0.5, -0.42, y + 1, 1.9); f.caja(G, 'Marcos', c - 2.2, c + 2.2, -0.45, -0.34, y + 2.2, 0.07); }
    f.caja(G, 'Concreto', c - 2.2, c + 2.2, -0.5, -0.1, h - 0.95, 0.95);
    K.S.caja(G, 'Paneles', 0, K.S.largo, -0.3, 0, H - 0.4, h - H + 0.4);
    // Junta acristalada con la escalera detrás del vidrio.
    const j = {u0: t.u0 + 0.9, u1: t.u1 - 0.9, v0: cu.v1, v1: t.v1 + PROF}, J = lados(F, j);
    cajaL(G, 'Muros', F, j.u0 + 1.4, j.u1 - 1.4, j.v0, j.v1, 0, H - 0.3); cajaL(G, 'Losa_cubierta', F, j.u0 - 0.2, j.u1 + 0.2, j.v0, j.v1, H - 0.3, 0.3);
    for (const k of ['E', 'O']) {
      const q = J[k]; q.caja(G, 'Ventanas', 0, q.largo, -0.08, 0, 0.1, H - 0.4);
      for (let i = 0; i <= N; i++) q.caja(G, 'Marcos', 0, q.largo, -0.05, 0.06, Math.max(0, i * PISO - 0.25), i && i < N ? 0.3 : 0.12);
      for (let s = 0; s <= q.largo + 0.01; s += q.largo / 2) q.caja(G, 'Marcos', s - 0.04, s + 0.04, -0.05, 0.08, 0, H - 0.3);
    }
  }
  const c1 = (torres[0].u0 + torres[0].u1) / 2, c2 = (torres[1].u0 + torres[1].u1) / 2;
  azotea(G, F, R, H, {pretil: 0, cubos: [[c1, R.v0 + 4.2, 4.6, 3.4, 2.5], [c2, R.v0 + 4.2, 4.6, 3.4, 2.5]], tinacos: [c1 + 6, R.v0 + 3.6, 4], domos: [[(c1 + c2) / 2 - 7, (R.v0 + R.v1) / 2], [(c1 + c2) / 2, (R.v0 + R.v1) / 2], [(c1 + c2) / 2 + 7, (R.v0 + R.v1) / 2]], aires: [[c2 + 8, R.v0 + 6, 2.2, 1.6, 1.1], [c2 + 11.5, R.v0 + 6, 2.2, 1.6, 1.1]]});
  // Reflectores en el borde de la azotea [F].
  for (const s of [3, L.S.largo / 2, L.S.largo - 3]) { L.S.caja(G, 'Barandales', s - 0.04, s + 0.04, -0.3, -0.22, H + 0.8, 0.5); L.S.caja(G, 'Equipos', s - 0.3, s + 0.3, -0.25, 0.1, H + 1.25, 0.35); }
  if (antena) { const [x, z] = F.P(R.u0 + 9, (R.v0 + R.v1) / 2); G.cilindro('Barandales', x, z, 0.07, H, 5.4, 0.03); }
  return {F, R, torres, L, portales};
}
/** Complemento de una lista de intervalos dentro de [a, b]. */
function huecosDe(a, b, ocupados) {
  const o = ocupados.map(([p, q]) => [Math.max(a, p), Math.min(b, q)]).filter(([p, q]) => q > p).sort((x, y) => x[0] - y[0]), r = []; let s = a;
  for (const [p, q] of o) { if (p > s + 0.05) r.push([s, p]); s = Math.max(s, q); }
  if (b > s + 0.05) r.push([s, b]);
  return r;
}

/** Talud de pasto alrededor de un rectángulo, con cortes donde hay escalinata: cuatro caras inclinadas y corona. */
function talud(G, F, R, {alto, corona, salida, cortes = {}}) {
  const c = {u0: R.u0 - corona, u1: R.u1 + corona, v0: R.v0 - corona, v1: R.v1 + corona};
  const f = {u0: c.u0 - salida.O, u1: c.u1 + salida.E, v0: c.v0 - salida.N, v1: c.v1 + salida.S};
  G.prisma('Andadores', [F.P(c.u0, c.v0), F.P(c.u1, c.v0), F.P(c.u1, c.v1), F.P(c.u0, c.v1)], 0, alto - 0.01);
  const lad = {N: [[c.u0, c.v0], [c.u1, c.v0], [f.u0, f.v0], [f.u1, f.v0]], E: [[c.u1, c.v0], [c.u1, c.v1], [f.u1, f.v0], [f.u1, f.v1]], S: [[c.u1, c.v1], [c.u0, c.v1], [f.u1, f.v1], [f.u0, f.v1]], O: [[c.u0, c.v1], [c.u0, c.v0], [f.u0, f.v1], [f.u0, f.v0]]};
  for (const [k, [a, b, a2, b2]] of Object.entries(lad)) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [s0, s1] of huecosDe(0, l, cortes[k] ?? [])) {
      const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], t0 = s0 / l, t1 = s1 / l;
      const arriba0 = m(a, b, t0), arriba1 = m(a, b, t1);
      // En las esquinas el pie se abre; junto a una escalinata baja recto y se cierra con una cara lateral.
      const recto = p => { const e = m(a2, b2, 0.5), q = m(a, b, 0.5); return [p[0] + (Math.abs(b[0] - a[0]) < 1e-6 ? e[0] - q[0] : 0), p[1] + (Math.abs(b[1] - a[1]) < 1e-6 ? e[1] - q[1] : 0)]; };
      const abajo0 = s0 < 0.01 ? a2 : recto(arriba0), abajo1 = s1 > l - 0.01 ? b2 : recto(arriba1);
      const w = (p, y) => { const [x, z] = F.P(...p); return [x, y, z]; };
      G.cara('Talud', w(abajo0, 0.05), w(abajo1, 0.05), w(arriba1, alto), w(arriba0, alto));
      for (const [ar, ab, borde] of [[arriba0, abajo0, s0 < 0.01], [arriba1, abajo1, s1 > l - 0.01]]) if (!borde) G.cara('Concreto', w(ar, alto + 0.05), w(ab, 0.1), w(ab, 0), w(ar, 0));
    }
  }
}

/* ────────────────────────── Gobierno ────────────────────────── */
// [F] planta alta en voladizo con dos bandas gruesas de concreto y ventana corrida entre ellas, planta baja acristalada y retranqueada, sobre un
// montículo de pasto. [C] dos tramos de escalinata al oriente con un macizo en medio. [O] patio. [P] sótano, PB y primer piso.
function gobierno(T, e) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), h = limites(e.poligonos[0].interiores[0].map(F.L));
  const Y = 1.3, L = lados(F, R), P = lados(F, {u0: h.u0, u1: h.u1, v0: h.v0, v1: h.v1}), alto = 7.0, c = L.E.largo / 2;
  const esc = [[c - 12.5, c - 3.6], [c + 3.6, c + 12.5]];
  talud(G, F, R, {alto: Y, corona: 1.4, salida: {N: 5, E: 3.3, S: 5.5, O: 5.5}, cortes: {E: esc.map(([a, b]) => [a + 1.4, b + 1.4])}});
  for (const [a, b] of esc) escalinata(G, L.E, a, b, 1.4, Y, 0.42, 8);
  // Macizo central con seto y placa.
  L.E.caja(G, 'Concreto', c - 3.4, c + 3.4, 1.4, 4.7, 0, 0.55); L.E.caja(G, 'Setos_observados', c - 3.1, c + 3.1, 1.7, 4.4, 0.55, 0.5); L.E.caja(G, 'Placa_dorada', c - 0.9, c + 0.9, 4.45, 4.62, 0.55, 0.9);
  const [r0, s0] = L.E.Q(c + 21.5, 4.4), [r1, s1] = L.E.Q(c + 13.6, 2.2); rampa(G, [r0, s0], [r1, s1], 1.5, 0.06, Y);
  // Planta baja: vidrio retranqueado 2.4 m y columnas.
  const ret = 2.4, B = {u0: R.u0 + ret, u1: R.u1 - ret, v0: R.v0 + ret, v1: R.v1 - ret}, LB = lados(F, B);
  const anillo = (m, X, y, al, grosor = 0) => { const hu = grosor ? {u0: X.u0 + grosor, u1: X.u1 - grosor, v0: X.v0 + grosor, v1: X.v1 - grosor} : h; const q = z => [F.P(z.u0, z.v0), F.P(z.u1, z.v0), F.P(z.u1, z.v1), F.P(z.u0, z.v1)]; G.prisma(m, q(X), y, al, [q(hu)]); };
  anillo('Muros', {u0: B.u0 + 0.3, u1: B.u1 - 0.3, v0: B.v0 + 0.3, v1: B.v1 - 0.3}, Y, 2.95);
  for (const k of ['N', 'E', 'S', 'O']) {
    vidriera(G, LB[k], 0, LB[k].largo, 0, Y, 2.95, 2.2);
    const n = Math.round(L[k].largo / 6.5);
    for (let i = 0; i <= n; i++) { const s = Math.min(L[k].largo - 1.7, Math.max(1.7, L[k].largo * i / n)); L[k].caja(G, 'Concreto', s - 0.3, s + 0.3, -1.95, -1.35, Y, 2.95); }
  }
  for (const [a, b] of esc) puerta(G, LB.E, a - ret + 2.4, b - ret - 2.4, 0.05, Y, 2.6);
  // Planta alta: banda, ventana corrida y banda.
  anillo('Bandas', R, Y + 2.95, 1.25); anillo('Muros', {u0: R.u0 + 0.55, u1: R.u1 - 0.55, v0: R.v0 + 0.55, v1: R.v1 - 0.55}, Y + 4.2, 1.6); anillo('Azotea', R, Y + 5.8, 0.55);
  for (const k of ['N', 'E', 'S', 'O']) {
    vidriera(G, L[k], 0.5, L[k].largo - 0.5, -0.48, Y + 4.2, 1.6, 1.65); L[k].caja(G, 'Bandas', 0, L[k].largo, -0.4, 0, Y + 5.8, 1.4);
    for (let s = 6; s < L[k].largo - 3; s += 6) { L[k].caja(G, 'Juntas', s - 0.03, s + 0.03, -0.02, 0.012, Y + 2.95, 1.25); L[k].caja(G, 'Juntas', s - 0.03, s + 0.03, -0.02, 0.012, Y + 5.8, 1.4); }
  }
  // Patio: vidrio en ambos niveles, corredor alto y jardinera.
  for (const k of ['N', 'E', 'S', 'O']) {
    const q = P[k]; const inv = {caja: (g, m, a, b, d0, d1, y, al) => q.caja(g, m, a, b, -d1, -d0, y, al, true)};
    for (const y of [Y + 0.1, Y + 3.5]) { inv.caja(G, 'Ventanas', 0, q.largo, 0, 0.06, y, 2.4); for (let s = 0; s <= q.largo; s += 1.6) inv.caja(G, 'Marcos', s - 0.03, s + 0.03, 0.04, 0.12, y, 2.4); }
    inv.caja(G, 'Bandas', 0, q.largo, 0, 0.35, Y + 2.5, 1.0); inv.caja(G, 'Bandas', 0, q.largo, 0, 0.3, Y + 5.9, 1.2);
  }
  const m = 1.8; cajaL(G, 'Andadores', F, h.u0, h.u1, h.v0, h.v1, 0, Y + 0.02); cajaL(G, 'Concreto', F, h.u0 + m, h.u1 - m, h.v0 + m, h.v1 - m, Y, 0.4); cajaL(G, 'Pasto_camellon', F, h.u0 + m + 0.2, h.u1 - m - 0.2, h.v0 + m + 0.2, h.v1 - m - 0.2, Y, 0.45);
  azotea(G, F, R, Y + 6.35, {huecos: [h], pretil: 0, cubos: [[R.u0 + 8, R.v0 + 8, 4, 3.2, 2.4]], tinacos: [R.u0 + 14, R.v0 + 7.4, 4], domos: [[R.u1 - 8, R.v0 + 8], [R.u1 - 8, R.v1 - 9]], aires: [[-6, R.v1 - 8, 2.4, 1.6, 1.1], [-2, R.v1 - 8, 2.4, 1.6, 1.1]]});
  return {F, R, L, h};
}

/* ────────────────────────── Actividades Culturales ────────────────────────── */
// [F] edificio bajo con cornisa profunda y corrida, crujías de columnas con paneles y vidrio, acceso central acristalado con escalinata ancha.
// [C] escalinata al poniente y otra al norte, patio alargado con árboles. [P] sótano, PB y primer piso.
function culturales(T, e) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), h = limites(e.poligonos[0].interiores[0].map(F.L));
  const Y = 1.2, alto = 6.6, L = lados(F, R), cO = L.O.largo * 0.5, cN = (() => { const [a] = F.L([101.43, -76.3]); return a - R.u0; })();
  const escO = [cO - 11.5, cO + 11.5], escN = [cN - 4.9, cN + 4.9];
  talud(G, F, R, {alto: Y, corona: 1.8, salida: {N: 3.6, E: 6, S: 4.6, O: 5}, cortes: {O: [[escO[0] + 1.8, escO[1] + 1.8]], N: [[escN[0] + 1.8, escN[1] + 1.8]]}});
  escalinata(G, L.O, ...escO, 1.8, Y, 0.6, 8); escalinata(G, L.N, ...escN, 1.8, Y, 0.42, 8);
  const [r0, s0] = L.O.Q(escO[0] - 13, 4.6), [r1, s1] = L.O.Q(escO[0] - 1.6, 2.6); rampa(G, [r0, s0], [r1, s1], 1.6, 0.06, Y);
  const q = z => [F.P(z.u0, z.v0), F.P(z.u1, z.v0), F.P(z.u1, z.v1), F.P(z.u0, z.v1)], RET = 2.2, B = {u0: R.u0 + RET, u1: R.u1 - RET, v0: R.v0 + RET, v1: R.v1 - RET}, LB = lados(F, B);
  G.prisma('Muros', q({u0: B.u0 + 0.35, u1: B.u1 - 0.35, v0: B.v0 + 0.35, v1: B.v1 - 0.35}), Y, alto - 1.3, [q(h)]);
  G.prisma('Azotea', q(R), Y + alto - 1.3, 0.5, [q(h)]);
  const vidrio = {O: [escO[0] - 4, escO[1] + 4], N: [escN[0] - 5, escN[1] + 5]};
  for (const k of ['N', 'E', 'S', 'O']) {
    const lb = LB[k], n = Math.round(lb.largo / 6.1), m = lb.largo / n;
    L[k].caja(G, 'Bandas', 0, L[k].largo, -0.45, 0, Y + alto - 1.4, 1.75);
    for (let s = 6.1; s < L[k].largo - 3; s += 6.1) L[k].caja(G, 'Juntas', s - 0.03, s + 0.03, -0.02, 0.012, Y + alto - 1.4, 1.75);
    for (let i = 0; i <= n; i++) { const s = Math.min(lb.largo - 0.3, Math.max(0.3, i * m)); lb.caja(G, 'Concreto', s - 0.3, s + 0.3, 0, 0.85, Y, alto - 1.4); }
    for (let i = 0; i < n; i++) {
      const a = i * m + 0.3, b = (i + 1) * m - 0.3, c = (a + b) / 2 + RET, esq = i === 0 || i === n - 1, abierto = esq || (vidrio[k] && c > vidrio[k][0] && c < vidrio[k][1]);
      if (abierto) { vidriera(G, lb, a, b, 0.1, Y, 2.85, 1.35); vidriera(G, lb, a, b, 0.1, Y + 3.15, 2.05, 1.35); }
      else { panel(G, lb, a, b, -0.1, 0.25, Y, 1.95, 1.35); vidriera(G, lb, a, b, 0.05, Y + 1.95, 0.9, 1.35); panel(G, lb, a, b, -0.1, 0.25, Y + 3.15, 0.85, 1.35); vidriera(G, lb, a, b, 0.05, Y + 4.0, 1.2, 1.35); }
      lb.caja(G, 'Concreto', a, b, 0, 0.4, Y + 2.85, 0.3);
    }
  }
  puerta(G, LB.O, cO - RET - 4.4, cO - RET + 4.4, 0.18, Y, 2.6); puerta(G, LB.N, cN - RET - 3, cN - RET + 3, 0.18, Y, 2.6);
  // Patio alargado con jardinera y árboles.
  const P = lados(F, h);
  for (const k of ['N', 'E', 'S', 'O']) {
    const p = P[k], I = {caja: (g, m, a, b, d0, d1, y, al) => p.caja(g, m, a, b, -d1, -d0, y, al, true)};
    for (const y of [Y + 0.1, Y + 3.3]) { I.caja(G, 'Ventanas', 0, p.largo, 0, 0.06, y, 2.4); for (let s = 0; s <= p.largo; s += 1.5) I.caja(G, 'Marcos', s - 0.03, s + 0.03, 0.04, 0.12, y, 2.4); }
    I.caja(G, 'Bandas', 0, p.largo, 0, 0.3, Y + 2.5, 0.8); I.caja(G, 'Bandas', 0, p.largo, 0, 0.3, Y + 5.7, 0.95);
  }
  cajaL(G, 'Andadores', F, h.u0, h.u1, h.v0, h.v1, 0, Y + 0.02); cajaL(G, 'Concreto', F, h.u0 + 2.3, h.u1 - 2.3, h.v0 + 2.5, h.v1 - 2.5, Y, 0.45); cajaL(G, 'Pasto_camellon', F, h.u0 + 2.5, h.u1 - 2.5, h.v0 + 2.7, h.v1 - 2.7, Y, 0.5);
  const dom = []; for (let v = R.v0 + 14; v < R.v1 - 8; v += 11) for (const u of [R.u0 + 14, R.u0 + 26]) if (u < h.u0 - 4) dom.push([u, v, 2.4, 2.4]);
  azotea(G, F, R, Y + alto - 0.8, {huecos: [h], pretil: 0, cubos: [[h.u0 - 6, h.v0 - 6, 4.4, 3.2, 2.5], [R.u1 - 9, R.v1 - 9, 4.4, 3.2, 2.5]], tinacos: [R.u0 + 9, R.v0 + 6, 5], domos: dom, aires: [[R.u1 - 10, 0, 3, 2, 1.4], [R.u1 - 10, 5, 3, 2, 1.4], [R.u1 - 10, -5, 3, 2, 1.4]]});
  return {F, R, L, h};
}

/* ────────────────────────── Graduados ────────────────────────── */
// [F] tres niveles de bandas gruesas y ventanas corridas, planta baja retranqueada y una franja vertical acristalada en el acceso. [C] acceso al norte
// a 0.47 del largo; dos patios pavimentados con un árbol. [O] patios.
function graduados(T, e) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), hs = e.poligonos[0].interiores.map(a => limites(a.map(F.L)));
  const N = e.pisos, H = N * PISO, L = lados(F, R), q = z => [F.P(z.u0, z.v0), F.P(z.u1, z.v0), F.P(z.u1, z.v1), F.P(z.u0, z.v1)], hu = hs.map(q), men = d => ({u0: R.u0 + d, u1: R.u1 - d, v0: R.v0 + d, v1: R.v1 - d});
  const c = L.N.largo * 0.47, ac = {N: [c - 3.4, c + 3.4], S: [L.S.largo - c - 3.4, L.S.largo - c + 3.4]};
  G.prisma('Muros', q(men(1.9)), 0, PISO - 0.4, hu); G.prisma('Muros', q(men(0.6)), PISO - 0.4, H - PISO, hu); G.prisma('Azotea', q(R), H - 0.4, 0.4, hu);
  for (const k of ['N', 'E', 'S', 'O']) {
    const l = L[k], hueco = ac[k] ? [ac[k]] : [], tr = huecosDe(0, l.largo, hueco);
    for (const [a, b] of tr) {
      const a1 = a < 0.01 ? 1.8 : a, b1 = b > l.largo - 0.01 ? l.largo - 1.8 : b;
      l.caja(G, 'Concreto', a1, b1, -1.95, -1.7, 0, 0.7); vidriera(G, {...l, caja: l.caja}, a1, b1, -1.72, 0.7, 2.3, 2.1);
      for (let i = 1; i < N; i++) { const y = i * PISO; l.caja(G, 'Bandas', a, b, -0.7, 0, y - 0.45, 1.55); vidriera(G, l, a, b, -0.5, y + 1.1, 1.45, 1.9); }
      l.caja(G, 'Bandas', a, b, -0.7, 0, H - 0.85, 1.65);
      for (let s = a + 5; s < b - 2; s += 5) for (const [y, al] of [...Array.from({length: N - 1}, (_, i) => [(i + 1) * PISO - 0.45, 1.55]), [H - 0.85, 1.65]]) l.caja(G, 'Juntas', s - 0.03, s + 0.03, -0.02, 0.012, y, al);
      const n = Math.max(1, Math.round((b - a) / 7)); for (let i = 0; i <= n; i++) { const s = Math.min(b - 0.5, Math.max(a + 0.5, a + (b - a) * i / n)); l.caja(G, 'Concreto', s - 0.25, s + 0.25, -1.1, -0.5, 0, PISO - 0.4); }
    }
    if (ac[k]) {
      const [a, b] = ac[k]; vidriera(G, l, a, b, -0.45, k === 'N' ? 2.9 : 0.1, H - (k === 'N' ? 3.2 : 0.4), 1.35);
      for (let i = 1; i < N; i++) l.caja(G, 'Marcos', a, b, -0.55, -0.35, i * PISO - 0.15, 0.3);
      if (k === 'S') l.caja(G, 'Muros', a, b, -0.7, -0.55, 0, H - 0.4);
      l.caja(G, 'Bandas', a, b, -0.7, -0.1, H - 0.4, 1.2);
      for (const s of [a - 0.2, b - 0.1]) l.caja(G, 'Concreto', s, s + 0.3, -0.7, 0.12, 0, H + 0.8);
      if (k === 'N') { puerta(G, l, a + 0.4, b - 0.4, -0.5, 0.15, 2.65); l.caja(G, 'Muros', a, b, -0.7, -0.55, 0, H - 0.4); l.caja(G, 'Losa_cubierta', a - 0.8, b + 0.8, -1, 2.8, 2.95, 0.28); for (const s of [a - 0.4, b + 0.4]) l.caja(G, 'Concreto', s - 0.15, s + 0.15, 2.2, 2.5, 0, 2.95); l.caja(G, 'Escalones', a - 0.8, b + 0.8, -1.1, 3, 0, 0.15); }
    }
  }
  for (const h of hs) {
    const P = lados(F, h);
    for (const k of ['N', 'E', 'S', 'O']) {
      const p = P[k], I = (m, a, b, d0, d1, y, al) => p.caja(G, m, a, b, -d1, -d0, y, al, true);
      for (let i = 0; i < N; i++) { I('Ventanas', 0, p.largo, 0, 0.06, i * PISO + 0.95, 1.75); I('Bandas', 0, p.largo, 0, 0.3, i ? i * PISO - 0.4 : 0, i ? 1.35 : 0.95); for (let s = 0; s <= p.largo; s += 1.9) I('Marcos', s - 0.03, s + 0.03, 0.04, 0.12, i * PISO + 0.95, 1.75); }
      I('Bandas', 0, p.largo, 0, 0.3, H - 0.65, 1.4);
    }
    // Piso cuadriculado y jardinera central [C].
    cajaL(G, 'Losetas', F, h.u0, h.u1, h.v0, h.v1, 0, 0.12);
    for (let u = h.u0 + 2; u < h.u1; u += 2) { const [a, b] = F.P(u, h.v0), [x, y] = F.P(u, h.v1); G.raya('Juntas_ladrillo', a, b, x, y, 0.1, 0.13); }
    for (let v = h.v0 + 2; v < h.v1; v += 2) { const [a, b] = F.P(h.u0, v), [x, y] = F.P(h.u1, v); G.raya('Juntas_ladrillo', a, b, x, y, 0.1, 0.13); }
    const cu = (h.u0 + h.u1) / 2, cv = (h.v0 + h.v1) / 2; cajaL(G, 'Concreto', F, cu - 2.4, cu + 2.4, cv - 2.4, cv + 2.4, 0, 0.5); cajaL(G, 'Tierra', F, cu - 2.1, cu + 2.1, cv - 2.1, cv + 2.1, 0, 0.53);
  }
  azotea(G, F, R, H, {huecos: hs, pretil: 0, cubos: [[0, R.v0 + 5, 5, 3.4, 2.5], [0, R.v1 - 5, 5, 3.4, 2.5]], tinacos: [R.u1 - 12, R.v0 + 4.5, 5], domos: [[R.u0 + 6, 0], [R.u1 - 6, 0], [0, 0, 2.4, 2.4]], aires: [[R.u0 + 8, R.v1 - 5, 2.2, 1.6, 1.1], [R.u0 + 12, R.v1 - 5, 2.2, 1.6, 1.1], [R.u1 - 10, R.v1 - 5, 2.2, 1.6, 1.1]]});
  return {F, R, L, hs};
}

/* ────────────────────────── Laboratorios Ligeros ────────────────────────── */
// [P] seis laboratorios por nivel en PB y P1. [C] dos accesos al sur. La fachada sigue por aproximación a la familia de concreto del plantel: no hay foto libre.
function ligeros(T, e) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), L = lados(F, R), N = e.pisos, H = N * PISO + 0.6, h1 = H / N;
  const ent = [[-99.72, -146.34], [-133.12, -151.23]].map(p => R.u1 - F.L(p)[0]), por = ent.map(s => [s - 2.9, s + 2.9]);
  cajaL(G, 'Muros', F, R.u0 + 0.4, R.u1 - 0.4, R.v0 + 0.95, R.v1 - 0.95, 0, H - 0.3); G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H - 0.4, 0.4);
  for (const k of ['N', 'S']) {
    const l = L[k], n = Math.round(l.largo / 6.65), m = l.largo / n, P = k === 'S' ? por : [];
    for (let i = 0; i < N; i++) {
      const y = i * h1;
      for (const [a, b] of huecosDe(0, l.largo, i ? [] : P)) { panel(G, l, a, b, -0.95, -0.35, i ? y - 0.35 : 0, i ? 1.85 : 1.5, 1.66); l.caja(G, 'Ventanas', a, b, -0.95, -0.85, y + 1.5, 1.85); l.caja(G, 'Marcos', a, b, -0.9, -0.78, y + 2.7, 0.07); }
    }
    l.caja(G, 'Concreto', 0, l.largo, -0.95, 0, H - 0.55, 1.35);
    for (let i = 0; i <= n; i++) { const s = Math.min(l.largo - 0.3, Math.max(0.3, i * m)); l.caja(G, 'Concreto', s - 0.25, s + 0.25, -0.95, -0.05, 0, H - 0.5); }
    for (let i = 0; i < n * 4; i++) if (i % 4) { const s = i * m / 4; if (!P.some(([a, b]) => s > a && s < b)) l.caja(G, 'Marcos', s - 0.03, s + 0.03, -0.9, -0.78, 1.5, H - 2.1); }
  }
  for (const k of ['E', 'O']) { const l = L[k], c = l.largo / 2; panel(G, l, 0.5, c - 1.3, -0.4, 0.02, 0, H + 0.85); panel(G, l, c + 1.3, l.largo - 0.5, -0.4, 0.02, 0, H + 0.85); for (const s of [0, l.largo - 0.5]) l.caja(G, 'Concreto', s, s + 0.5, -0.5, 0.05, 0, H + 0.8); for (let i = 0; i < N; i++) { l.caja(G, 'Concreto', c - 1.3, c + 1.3, -0.45, -0.15, i * h1, 1.1); vidriera(G, l, c - 1.3, c + 1.3, -0.2, i * h1 + 1.1, 2.1, 1.3); } l.caja(G, 'Concreto', c - 1.3, c + 1.3, -0.45, -0.1, H - 0.5, 1.2); }
  for (const [a, b] of por) { puerta(G, L.S, a + 0.5, b - 0.5, -0.9, 0.15, 2.6); L.S.caja(G, 'Losa_cubierta', a - 0.4, b + 0.4, -0.2, 2.6, 2.95, 0.28); for (const s of [a, b]) L.S.caja(G, 'Concreto', s - 0.14, s + 0.14, 2.1, 2.38, 0, 2.95); L.S.caja(G, 'Escalones', a, b, -0.95, 2.6, 0, 0.15); }
  const ext = []; for (let i = 0; i < 6; i++) ext.push(R.u0 + (R.u1 - R.u0) * (i + 0.5) / 6);
  azotea(G, F, R, H, {pretil: 0, cubos: [[0, R.v0 + 5, 4.6, 3.4, 2.4]], tinacos: [R.u1 - 14, R.v0 + 4.5, 4], domos: ext.map(u => [u, R.v1 - 6])});
  for (const u of ext) { const [x, z] = F.P(u + 2, R.v0 + 9); G.caja('Equipos', x, z, 1.3, 1.3, H, 0.9, F.giro); G.cilindro('Lamina', x, z, 0.28, H + 0.9, 1.4); G.cilindro('Lamina', x, z, 0.45, H + 2.3, 0.25, 0.1); }
  return {F, R, L, portales: por};
}

/* ────────────────────────── Laboratorios Pesados ────────────────────────── */
// [P] nave de talleres en PB y salas de cómputo en P1: la altura equivale a dos niveles. [C] dos accesos al poniente con andador adoquinado y uno al oriente.
// Los marcos, el vidrio alto y los lucernarios son aproximados: no hay foto libre de esta fachada.
function pesados(T, e) {
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), L = lados(F, R), H = 2 * PISO + 0.9;
  cajaL(G, 'Muros', F, R.u0 + 0.6, R.u1 - 0.6, R.v0 + 0.6, R.v1 - 0.6, 0, H - 0.3); G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H - 0.4, 0.4);
  const LO = L.O.largo, acO = [0.28, 0.75].map(t => LO * (1 - t)), porO = acO.map(s => [s - 3, s + 3]);
  for (const k of ['E', 'O', 'N', 'S']) {
    const l = L[k], n = Math.round(l.largo / 8.4), m = l.largo / n, P = k === 'O' ? porO : [];
    for (let i = 0; i <= n; i++) { const s = Math.min(l.largo - 0.35, Math.max(0.35, i * m)); if (!P.some(([a, b]) => s > a - 0.2 && s < b + 0.2)) l.caja(G, 'Concreto', s - 0.32, s + 0.32, -0.6, 0.12, 0, H - 0.4); }
    for (let i = 0; i < n; i++) {
      const a = i * m + 0.32, b = (i + 1) * m - 0.32, carga = k === 'E' && (i === Math.floor(n * 0.52) || i === 3 || i === n - 4);
      for (const [s0, s1] of huecosDe(a, b, P)) {
        if (carga) { l.caja(G, 'Lamina', s0 + 0.6, s1 - 0.6, -0.5, -0.38, 0, 3.6); for (let y = 0.4; y < 3.5; y += 0.4) l.caja(G, 'Juntas', s0 + 0.6, s1 - 0.6, -0.4, -0.355, y, 0.04); l.caja(G, 'Concreto', s0, s1, -0.6, -0.1, 3.6, 0.6); }
        else { panel(G, l, s0, s1, -0.6, -0.2, 0, 2.7, 1.55); l.caja(G, 'Ventanas', s0, s1, -0.6, -0.5, 2.7, 1.1); l.caja(G, 'Concreto', s0, s1, -0.6, -0.15, 3.8, 0.5); }
      }
      l.caja(G, 'Ventanas', a, b, -0.6, -0.5, 4.3, 2.4); l.caja(G, 'Marcos', a, b, -0.55, -0.42, 5.45, 0.07); for (let j = 1; j < 4; j++) l.caja(G, 'Marcos', a + (b - a) * j / 4 - 0.03, a + (b - a) * j / 4 + 0.03, -0.55, -0.42, 4.3, 2.4);
    }
    l.caja(G, 'Concreto', 0, l.largo, -0.6, 0.05, H - 1.0, 1.75);
  }
  for (const [a, b] of porO) { puerta(G, L.O, a + 0.5, b - 0.5, -0.5, 0.12, 2.7); L.O.caja(G, 'Concreto', a, b, -0.6, -0.2, 2.85, 1.4); L.O.caja(G, 'Losa_cubierta', a - 0.5, b + 0.5, -0.3, 3, 2.95, 0.3); for (const s of [a - 0.2, b + 0.2]) L.O.caja(G, 'Concreto', s - 0.16, s + 0.16, 2.4, 2.72, 0, 2.95); L.O.caja(G, 'Escalones', a, b, -0.6, 3, 0, 0.12); }
  // Lucernarios transversales (aproximados) y extractores.
  const n = 13; for (let i = 0; i < n; i++) { const v = R.v0 + (R.v1 - R.v0) * (i + 1) / (n + 1); cajaL(G, 'Bandas', F, R.u0 + 5, R.u1 - 5, v - 1.1, v + 1.1, H, 0.55); cajaL(G, 'Ventanas', F, R.u0 + 5.3, R.u1 - 5.3, v - 0.85, v + 0.85, H + 0.55, 0.28); for (let u = R.u0 + 9; u < R.u1 - 6; u += 4) cajaL(G, 'Marcos', F, u - 0.04, u + 0.04, v - 0.9, v + 0.9, H + 0.55, 0.32); if (i % 2) for (const u of [R.u0 + 2.6, R.u1 - 2.6]) { const [x, z] = F.P(u, v + 4); G.cilindro('Lamina', x, z, 0.4, H, 0.9); G.esfera('Lamina', x, H + 1.1, z, 0.5); } }
  azotea(G, F, R, H, {pretil: 0, cubos: [[0, R.v0 + 4, 4.6, 3, 2.4], [0, R.v1 - 4, 4.6, 3, 2.4]], tinacos: [R.u0 + 6, R.v1 - 4, 3]});
  return {F, R, L, accesos: porO.map(([a, b]) => L.O.Q((a + b) / 2, 3))};
}

/* ────────────────────────── Gimnasio, Salón de los espejos y edificación menor ────────────────────────── */
function gimnasio(T, e) {
  // [P] cancha cubierta con gradas, pesas y vestidores en PB, cardio en P1. Altura libre, marcos y costillas de cubierta: aproximados.
  const G = T.grupo(e.id, e.id), F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), L = lados(F, R), H = 2 * PISO + 1.4;
  cajaL(G, 'Muros', F, R.u0 + 0.5, R.u1 - 0.5, R.v0 + 0.5, R.v1 - 0.5, 0, H - 0.3); G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H - 0.4, 0.4);
  const ps = {O: [[222.21, -107.99]], E: [[269.5, -101.63]]};
  for (const k of ['N', 'E', 'S', 'O']) {
    const l = L[k], n = Math.round(l.largo / 6), m = l.largo / n, P = (ps[k] ?? []).map(p => { const v = F.L(p)[1], s = k === 'O' ? R.v1 - v : v - R.v0; return [s - 3, s + 3]; });
    for (let i = 0; i <= n; i++) { const s = Math.min(l.largo - 0.3, Math.max(0.3, i * m)); if (!P.some(([a, b]) => s > a - 0.1 && s < b + 0.1)) l.caja(G, 'Concreto', s - 0.28, s + 0.28, -0.5, 0.3, 0, H - 0.6); else l.caja(G, 'Concreto', s - 0.28, s + 0.28, -0.5, 0.3, 3, H - 3.6); }
    for (let i = 0; i < n; i++) { const a = i * m + 0.28, b = (i + 1) * m - 0.28; for (const [s0, s1] of huecosDe(a, b, P)) panel(G, l, s0, s1, -0.5, 0, 0, 3.2, 1.35); panel(G, l, a, b, -0.5, 0, 3.2, 2.3, 1.35); vidriera(G, l, a, b, -0.3, 5.5, 1.7, 1.35); }
    l.caja(G, 'Concreto', 0, l.largo, -0.5, 0.35, H - 1.05, 1.75);
    for (const [a, b] of P) { puerta(G, l, a + 0.4, b - 0.4, -0.4, 0.15, 2.7); l.caja(G, 'Losa_cubierta', a - 0.5, b + 0.5, -0.2, 3, 3.0, 0.3); for (const s of [a, b]) l.caja(G, 'Concreto', s - 0.16, s + 0.16, 2.4, 2.72, 0, 3); l.caja(G, 'Escalones', a, b, -0.4, 3, 0, 0.15); }
  }
  for (let u = R.u0 + 6; u < R.u1 - 3; u += 6) cajaL(G, 'Bandas', F, u - 0.25, u + 0.25, R.v0 + 0.8, R.v1 - 0.8, H, 0.5);
  for (const u of [-9, -3, 3, 9]) cajaL(G, 'Ventanas', F, u - 1, u + 1, -10, 12, H, 0.3);
  azotea(G, F, R, H, {pretil: 0, cubos: [[R.u0 + 3.4, R.v0 + 4, 4, 3, 2.3]], tinacos: [R.u1 - 11, R.v0 + 3.4, 3], aires: [[R.u1 - 3.2, 4, 2, 2, 1.2], [R.u1 - 3.2, 8, 2, 2, 1.2]]});
  return {F, R, L};
}
function espejos(T, e) {
  // [O] nombre y un nivel; [C] cubierta clara sobre un patio pavimentado. Cancelería y puerta: aproximadas.
  const G = T.grupo(e.id, e.id), an = e.poligonos[0].exterior, F = marco(an), R = limites(an.map(F.L)), L = lados(F, R), H = PISO + 0.5;
  cajaL(G, 'Muros', F, R.u0 + 0.7, R.u1 - 0.7, R.v0 + 0.7, R.v1 - 0.7, 0, H - 0.2); G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H - 0.2, 0.2);
  for (const k of ['N', 'E', 'S', 'O']) { const l = L[k]; l.caja(G, 'Bandas', 0, l.largo, -0.35, 0, H - 0.45, 0.95); if (k === 'N' || k === 'O') { panel(G, l, 0.6, l.largo - 0.6, -0.75, -0.5, 0, 2.3, 1.3); vidriera(G, l, 0.6, l.largo - 0.6, -0.65, 2.3, 1.1, 1.3); } else { vidriera(G, l, 0.6, l.largo - 0.6, -0.6, 0.12, 3.2, 1.35); if (k === 'S') puerta(G, l, l.largo / 2 - 1.5, l.largo / 2 + 1.5, -0.55, 0.12, 2.5); } for (const s of [0.3, l.largo / 2, l.largo - 0.3]) if (!(k === 'S' && s > 1 && s < l.largo - 1)) l.caja(G, 'Concreto', s - 0.2, s + 0.2, -0.75, -0.3, 0, H - 0.4); }
  cajaL(G, 'Andadores', F, R.u0 - 2.5, R.u1 + 2.5, R.v0 - 2, R.v1 + 3.5, 0, 0.12); azotea(G, F, R, H, {pretil: 0, domos: [[0, 0], [-4, 0]], aires: [[3.5, -3, 1.6, 1.2, 0.9]]});
}
function menor(T, e) {
  // [C] construcción clara sobre una plataforma pavimentada junto al estacionamiento del gimnasio. Uso sin identificar.
  const G = T.grupo(e.id, e.id), an = e.poligonos[0].exterior, F = marco(an), R = limites(an.map(F.L)), L = lados(F, R), H = 3.2;
  cajaL(G, 'Paneles', F, R.u0 + 0.3, R.u1 - 0.3, R.v0 + 0.3, R.v1 - 0.3, 0, H); G.prisma('Azotea', [F.P(R.u0, R.v0), F.P(R.u1, R.v0), F.P(R.u1, R.v1), F.P(R.u0, R.v1)], H, 0.25);
  for (const k of ['E', 'O']) { const l = L[k]; for (const s of [l.largo * 0.3, l.largo * 0.7]) { l.caja(G, 'Lamina', s - 1.1, s + 1.1, -0.32, -0.24, 0, 2.3); for (let y = 0.3; y < 2.2; y += 0.28) l.caja(G, 'Juntas', s - 1.1, s + 1.1, -0.26, -0.22, y, 0.04); } }
  for (const k of ['N', 'S']) vidriera(G, L[k], 1, L[k].largo - 1, -0.25, 2.1, 0.7, 1);
  cajaL(G, 'Andadores', F, R.u0 - 5, R.u1 + 3.2, R.v0 - 2.6, R.v1 + 3, 0, 0.1);
}

/* ────────────────────────── Pasillos techados ────────────────────────── */
// [O] trece polígonos `building=roof`. [F] losa plana de concreto. Peralte, columnas cada 6 m y piso con juntas: aproximados.
function pasillo(T, e) {
  const G = T.grupo(e.id, e.id), an = e.poligonos[0].exterior, y = 2.95;
  G.prisma('Losa_cubierta', an, y, 0.32); G.prisma('Andadores', an, 0, 0.14);
  let largo = 0, g = 0; an.forEach((p, i) => { const q = an[(i + 1) % an.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > largo) { largo = l; g = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
  const F = marco(an, g), R = limites(an.map(F.L)), L = R.u1 - R.u0, n = Math.max(1, Math.round((L - 1.6) / 6));
  const corte = u => { const vs = []; const pl = an.map(F.L); pl.forEach((p, i) => { const q = pl[(i + 1) % pl.length]; if ((p[0] > u) !== (q[0] > u)) vs.push(p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0])); }); return vs.length >= 2 ? [Math.min(...vs), Math.max(...vs)] : null; };
  for (let i = 0; i <= n; i++) {
    const u = R.u0 + 0.8 + (L - 1.6) * i / n, c = corte(u); if (!c) continue;
    for (const v of [c[0] + 0.45, c[1] - 0.45]) { const [x, z] = F.P(u, v); G.caja('Concreto', x, z, 0.3, 0.3, 0.1, y - 0.1, g); }
    cajaL(G, 'Bandas', F, u - 0.15, u + 0.15, c[0] + 0.15, c[1] - 0.15, y - 0.28, 0.28);
  }
  for (let u = R.u0 + 1.5; u < R.u1 - 0.3; u += 3) { const c = corte(u); if (c) { const [a, b] = F.P(u, c[0]), [x, z] = F.P(u, c[1]); G.raya('Juntas_andador', a, b, x, z, 0.06, 0.15); G.raya('Juntas_andador', a, b, x, z, 0.06, y + 0.335); } }
  // Gotero en el canto de la losa.
  an.forEach((p, i) => { const q = an[(i + 1) % an.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 6) G.caja('Bandas', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, l, 0.16, y - 0.12, 0.5, Math.atan2(q[1] - p[1], q[0] - p[0])); });
}

/* ────────────────────────── Croquis de la SEPI → modelo ────────────────────────── */
// Ajuste afín por mínimos cuadrados con las esquinas de Gobierno y Culturales (error de 0.8 a 2.0 m) y, para el resto del predio, con seis edificios
// (error medio de 3 m; hasta 8 m junto al gimnasio, donde el croquis no guarda escala). Se usa sólo para elementos sin huella en OSM.
const plaza = ([a, b]) => [0.7150 * a - 0.0901 * b - 603.4185, 0.1007 * a + 0.6343 * b - 322.9761];
const general = ([a, b]) => [0.7057 * a - 0.0879 * b - 596.5869, 0.1125 * a + 0.6619 * b - 340.6245];

// Jacarandas del croquis (símbolo rosa), en píxeles de la lámina de 1440 × 813.
const JACARANDAS = [[480, 182], [473, 208], [464, 219], [478, 230], [474, 258], [511, 257], [578, 262], [604, 187], [600, 203], [609, 217], [675, 128], [694, 128], [713, 128], [642, 186], [656, 181], [686, 180], [698, 176], [661, 205], [644, 215], [693, 212], [637, 246], [638, 257], [651, 279], [690, 291], [776, 202], [822, 137], [826, 133], [893, 137], [905, 139], [955, 128], [829, 185], [838, 184], [847, 186], [874, 185], [885, 185], [793, 214], [815, 206], [827, 210], [790, 227], [803, 240], [796, 317], [838, 350], [853, 362], [875, 366], [1030, 206], [1041, 208], [1036, 218], [1088, 207], [1080, 217], [1080, 226], [1091, 224], [1073, 338], [1085, 334], [1079, 348], [1087, 365], [1097, 372], [1019, 149], [1045, 150], [1064, 150], [1074, 150], [1094, 150], [1149, 347], [1176, 347], [1181, 387], [1182, 401], [1100, 455], [1128, 455], [1180, 512], [1181, 523], [1252, 586], [1209, 262]];
const JACARANDAS_PLAZA = [[902, 229], [901, 242], [934, 256], [930, 263], [901, 311], [901, 324], [932, 332], [932, 344], [932, 371]];
const PUNTOS_REUNION = [[513, 133], [611, 160], [722, 293], [790, 160], [996, 165], [1085, 134], [1081, 293], [1267, 139], [1267, 165], [1085, 463], [1142, 475], [1202, 354], [1284, 426], [1240, 567]];
const PUNTOS_REUNION_PLAZA = [[915, 290], [986, 209]];

function punto(G, [x, z]) {
  // Punto de reunión: círculo verde con cuatro flechas hacia el centro [C]. El símbolo del croquis no está a escala: se pinta con 2.4 m de radio.
  const r = 2.4;
  const y = 0.18; G.cilindro('Marca_punto_blanco', x, z, r, 0, y - 0.01); G.cilindro('Marca_punto_reunion', x, z, r - 0.22, 0, y); G.cilindro('Marca_punto_blanco', x, z, r * 0.2, 0, y + 0.01);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.14, c = Math.cos(a), s = Math.sin(a); G.raya('Marca_punto_blanco', x + c * r * 0.82, z + s * r * 0.82, x + c * r * 0.5, z + s * r * 0.5, r * 0.1, y + 0.012); for (const t of [1, -1]) G.raya('Marca_punto_blanco', x + c * r * 0.4, z + s * r * 0.4, x + c * r * 0.56 - s * t * r * 0.15, z + s * r * 0.56 + c * t * r * 0.15, r * 0.09, y + 0.014); }
}
function letrero(G, [x, z], giro = 0.14) { G.caja('Barandales', x, z, 0.09, 0.09, 0, 2.7, giro); G.caja('Marca_punto_reunion', x, z, 0.95, 0.06, 1.9, 0.95, giro); G.caja('Marca_punto_blanco', x, z, 0.4, 0.075, 2.17, 0.4, giro); }

/** Recorta la recta punto + t·dirección con un polígono: tramos interiores. */
function cortes([px, pz], [dx, dz], anillo) {
  const ts = [];
  anillo.forEach((a, i) => { const b = anillo[(i + 1) % anillo.length], ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) return; const t = ((a[0] - px) * ez - (a[1] - pz) * ex) / den, s = ((a[0] - px) * dz - (a[1] - pz) * dx) / den; if (s >= 0 && s < 1) ts.push(t); });
  ts.sort((a, b) => a - b); const r = []; for (let i = 0; i + 1 < ts.length; i += 2) r.push([ts[i], ts[i + 1]]); return r;
}
/** Retícula de juntas sobre un polígono. */
function reticula(G, m, anillo, giro, su, sv, ancho, y) {
  const F = marco(anillo, giro), R = limites(anillo.map(F.L)), c = Math.cos(giro), s = Math.sin(giro);
  for (let v = R.v0 + sv / 2; v < R.v1; v += sv) { const o = F.P(0, v); for (const [a, b] of cortes(o, [c, s], anillo)) G.raya(m, o[0] + c * a, o[1] + s * a, o[0] + c * b, o[1] + s * b, ancho, y); }
  for (let u = R.u0 + su / 2; u < R.u1; u += su) { const o = F.P(u, 0); for (const [a, b] of cortes(o, [-s, c], anillo)) G.raya(m, o[0] - s * a, o[1] + c * a, o[0] - s * b, o[1] + c * b, ancho, y); }
}

export function detallar(maqueta) {
  const T = new Taller(), porId = new Map(maqueta.edificios.map(e => [e.id, e])), ent = maqueta.entorno, E = id => porId.get(id);
  const D = {};
  D.ingenieria = aulas(T, E('ingenieria'), {escudo: true, antena: true, norte: true}); D.sociales = aulas(T, E('sociales'), {}); D.basicas = aulas(T, E('basicas'), {norte: true});
  D.gobierno = gobierno(T, E('gobierno')); D.culturales = culturales(T, E('culturales')); D.graduados = graduados(T, E('graduados'));
  D.ligeros = ligeros(T, E('ligeros')); D.pesados = pesados(T, E('pesados')); D.gimnasio = gimnasio(T, E('gimnasio'));
  espejos(T, E('osm-way-461171583')); menor(T, E('osm-way-1309500417'));
  for (const e of maqueta.edificios) if (e.tipo === 'cubierta') pasillo(T, e);
  for (const e of maqueta.edificios) e.modeloPropio = true;

  const dentroDeEdificio = (p, m = 0) => maqueta.edificios.some(e => e.poligonos.some(q => { const F = marco(q.exterior), R = limites(q.exterior.map(F.L)), [u, v] = F.L(p); return m ? u > R.u0 - m && u < R.u1 + m && v > R.v0 - m && v < R.v1 + m && (e.tipo !== 'cubierta') : puntoEnAnillo(p, q.exterior) && !q.interiores.some(h => puntoEnAnillo(p, h)); }));
  const enPredio = p => maqueta.predio.some(a => puntoEnAnillo(p, a));
  const sup = osm => maqueta.superficies.find(s => s.osm === osm).poligonos[0].exterior;

  /* Explanada [F: losas grises con juntas claras de ladrillo] [C: retícula, jardineras y punto de reunión] */
  const X = T.grupo('explanada', null, 'Losas y juntas según foto de 2007; jardineras y punto de reunión según el croquis de la SEPI. Luminarias y bancas: tipo observado, posición aproximada.');
  const pol = sup('way/461008104'); X.prisma('Losetas', pol, 0, 0.136); reticula(X, 'Juntas_ladrillo', pol, 0.1433, 2.4, 4.8, 0.1, 0.142);
  const anden = [[38.61, 1.38], [133.64, 15.6], [132.74, 22.52], [91.85, 24.46], [36.7, 15.77]]; // banda entre los dos jardines de OSM, adoquinada en el croquis
  X.prisma('Losetas', anden, 0, 0.135); reticula(X, 'Juntas_ladrillo', anden, 0.1433, 2.4, 4.8, 0.1, 0.141);
  const jardinera = (px0, py0, px1, py1) => { const [a, b, c, d] = [[px0, py0], [px1, py0], [px1, py1], [px0, py1]].map(plaza); const F = marco([a, b, c, d], 0.1433), R = limites([a, b, c, d].map(F.L)); cajaL(X, 'Concreto', F, R.u0, R.u1, R.v0, R.v1, 0, 0.5); cajaL(X, 'Pasto_camellon', F, R.u0 + 0.3, R.u1 - 0.3, R.v0 + 0.3, R.v1 - 0.3, 0, 0.54); };
  for (const q of [[898, 223, 909, 249], [925, 251, 936, 272], [897, 304, 908, 329], [925, 329, 937, 350], [928, 365, 939, 377], [924, 204, 938, 217]]) jardinera(...q);
  for (const [x, y] of PUNTOS_REUNION_PLAZA) { const p = plaza([x, y]); punto(X, p); letrero(X, [p[0] + 3, p[1]]); }
  const FG = marco(pol, 0.1433), RG = limites(pol.map(FG.L));
  const globo = p => { X.caja('Concreto', p[0], p[1], 0.7, 0.7, 0, 0.35, 0.14); X.cilindro('Luminaria_poste', p[0], p[1], 0.08, 0.3, 4.6, 0.06); X.caja('Luminaria_poste', p[0], p[1], 1.4, 0.06, 4.55, 0.06, 0.14); X.caja('Luminaria_poste', p[0], p[1], 0.06, 1.4, 4.55, 0.06, 0.14); for (let k = 0; k < 4; k++) { const a = 0.14 + k * Math.PI / 2; X.esfera('Luminaria_globo', p[0] + Math.cos(a) * 0.68, 4.85, p[1] + Math.sin(a) * 0.68, 0.24); } };
  const banca = (p, g) => { X.caja('Bancas_concreto', p[0], p[1], 2.2, 0.55, 0.36, 0.12, g); for (const s of [-0.7, 0.7]) X.caja('Bancas_concreto', p[0] + Math.cos(g) * s, p[1] + Math.sin(g) * s, 0.35, 0.42, 0, 0.36, g); };
  for (let v = RG.v0 + 8; v < RG.v1 - 6; v += 17) for (const u of [-13.5, 13.5]) { const p = FG.P(u, v); if (puntoEnAnillo(p, pol)) { globo(p); banca(FG.P(u, v + 5), 0.1433 + Math.PI / 2); } }
  // Mástil de la bandera: escalones alrededor de la base ya existente [C].
  { const [x, z] = ent.asta.punto; X.caja('Escalones', x, z, 5.2, 5.2, 0, 0.27, 0.1433); X.caja('Escalones', x, z, 3.8, 3.8, 0, 0.42, 0.1433); X.caja('Placa_dorada', x, z + 1.3, 1.1, 0.06, 0.5, 0.55, 0.1433); }

  /* Acceso principal [F: muro blanco con letras; se ve hacia el oriente, con el testero de Ingeniería y la cornisa de Culturales detrás] */
  const A = T.grupo('acceso_principal', null, 'Muro y texto según foto de 2007; largo y altura aproximados. Placas en lugar de los emblemas.');
  { const a = [29.13, 47.8], b = [33.79, 20.32], l = lado({P: (u, v) => [u, v]}, a[0], a[1], b[0], b[1]);
    l.caja(A, 'Muro_blanco', 0.3, l.largo - 0.25, -0.3, 0.3, 0, 3.0); l.caja(A, 'Concreto', 0.2, l.largo - 0.15, -0.36, 0.36, 3.0, 0.12); l.caja(A, 'Setos_observados', 1, l.largo - 1, -1.6, -0.6, 0, 1.1);
    const [px, pz] = l.Q(l.largo * 0.47, 0.34);
    T.carteles.push({nombre: 'Letras_acceso_principal', x: r2(px), y: 1.95, z: r2(pz), giroY: r3(Math.atan2(l.nx, l.nz)), ancho: 14.5, alto: 1.9, color: '#8a6a2c', lineas: [['INSTITUTO POLITECNICO NACIONAL', 62], ['UNIDAD PROFESIONAL INTERDISCIPLINARIA', 40], ['DE INGENIERIA Y CIENCIAS SOCIALES Y ADMINISTRATIVAS', 40], ['1972', 52]]});
    for (const [s, w, h] of [[l.largo * 0.47 - 9.2, 0.9, 1.5], [l.largo * 0.47 + 9.4, 1.1, 1.3]]) { l.caja(A, 'Placa_dorada', s - w / 2, s + w / 2, 0.3, 0.38, 1.35, h); l.caja(A, 'Placa_dorada', s - w / 2 - 0.18, s + w / 2 + 0.18, 0.3, 0.36, 1.35 + h * 0.3, h * 0.4); } }

  /* Portones en los accesos de la barda [C: símbolo de reja en cada acceso]; diseño de la reja aproximado */
  const PT = T.grupo('portones', null, 'Posición según OSM y el croquis; diseño de la reja aproximado.');
  for (const c of ent.barda.accesos) {
    const an = maqueta.predio[c.contorno]; let mejor = null;
    an.forEach((p, i) => { const q = an[(i + 1) % an.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.max(0, Math.min(1, ((c.x - p[0]) * (q[0] - p[0]) + (c.z - p[1]) * (q[1] - p[1])) / l / l)), d = Math.hypot(p[0] + (q[0] - p[0]) * t - c.x, p[1] + (q[1] - p[1]) * t - c.z) - l * 0.001; if (!mejor || d < mejor.d) mejor = {d, g: Math.atan2(q[1] - p[1], q[0] - p[0])}; });
    const g = mejor.g, ux = Math.cos(g), uz = Math.sin(g), w = c.ancho / 2; let nx = -uz, nz = ux; if (!enPredio([c.x + nx * 3, c.z + nz * 3])) { nx = -nx; nz = -nz; }
    for (const s of [-1, 1]) {
      const hx = c.x + ux * s * (w + 0.25), hz = c.z + uz * s * (w + 0.25); PT.caja('Concreto', hx, hz, 0.55, 0.55, 0, 3.1, g); PT.caja('Losa_cubierta', hx, hz, 0.75, 0.75, 3.1, 0.16, g);
      // Hoja abierta hacia dentro.
      const a = 0.18, dx = nx * Math.cos(a) - ux * s * Math.sin(a), dz = nz * Math.cos(a) - uz * s * Math.sin(a), ho = w * 0.95, gg = Math.atan2(dz, dx);
      for (const y of [0.15, 1.2, 2.25]) PT.caja('Porton', hx + dx * (ho / 2 + 0.3), hz + dz * (ho / 2 + 0.3), ho, 0.06, y, 0.08, gg);
      for (let k = 0; k <= Math.round(ho / 0.3); k++) { const t = 0.3 + ho * k / Math.round(ho / 0.3); PT.caja('Porton', hx + dx * t, hz + dz * t, 0.045, 0.045, 0.15, 2.25, gg); }
    }
  }

  /* Estacionamientos: asfalto [O], camellones con árboles y flechas [C, F] */
  const P = T.grupo('estacionamientos', null, 'Asfalto según OSM; camellones y puntos de reunión según el croquis; flechas amarillas según foto de Posgrado, posición aproximada.');
  for (const s of maqueta.superficies.filter(q => q.tipo === 'estacionamiento')) for (const q of s.poligonos) P.prisma('Asfalto', q.exterior, 0, 0.088);
  for (const c of maqueta.caminos.filter(q => q.tipo === 'servicio')) c.puntos.forEach((p, i) => { if (enPredio(p)) P.cilindro('Asfalto_carril', p[0], p[1], 2.5, 0, 0.115); const q = c.puntos[i + 1]; if (q) P.raya('Asfalto_carril', p[0], p[1], q[0], q[1], 5, 0.116); });
  const reunion = [];
  const flecha = ([x, z], g) => { const c = Math.cos(g), s = Math.sin(g), y = 0.125; P.raya('Rayas_amarillas', x - c * 1.4, z - s * 1.4, x + c * 0.5, z + s * 0.5, 0.28, y); for (const t of [1, -1]) P.raya('Rayas_amarillas', x + c * 1.5, z + s * 1.5, x + c * 0.3 - s * t * 0.75, z + s * 0.3 + c * t * 0.75, 0.24, y); };
  for (const r of PUNTOS_REUNION) { const p = general(r); punto(P, p); letrero(P, [p[0] + 3, p[1]]); reunion.push(p); }
  const islas = [];
  const isla = (a, b, ancho, arboles = 0) => { // a y b en metros
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    P.caja('Camellon', x, z, l, ancho, 0, 0.2, g); P.caja('Pasto_camellon', x, z, l - 0.5, ancho - 0.5, 0, 0.23, g);
    for (const s of [-1, 1]) { P.cilindro('Camellon', x + Math.cos(g) * s * l / 2, z + Math.sin(g) * s * l / 2, ancho / 2, 0, 0.2); P.caja('Rayas_amarillas', x + Math.cos(g) * s * (l / 2 + ancho / 2 + 0.1), z + Math.sin(g) * s * (l / 2 + ancho / 2 + 0.1), 0.18, ancho * 0.7, 0, 0.16, g); }
    islas.push({a, b, ancho});
    return Array.from({length: arboles}, (_, k) => [a[0] + (b[0] - a[0]) * (k + 0.5) / arboles, a[1] + (b[1] - a[1]) * (k + 0.5) / arboles]);
  };
  const nuevos = []; // árboles que dibuja el croquis y que ni OSM ni la observación aérea traían
  for (const [a, b, w, n, tonos] of [[[500, 146.5], [621, 146.5], 1.6, 0], [[776, 147], [803, 147], 1.6, 0], [[988, 151], [1108, 151], 2.2, 8, 'vjvjjjvj'], [[1069, 450], [1069, 470], 2.6, 0], [[1098, 450], [1098, 484], 2.6, 1, 'j'], [[1127, 450], [1127, 507], 2.6, 2, 'jv'], [[1156, 449], [1156, 520], 2.6, 2, 'vv']])
    isla(general(a), general(b), w, n).forEach((p, k) => nuevos.push([...p, 2.6, tonos[k]]));
  for (const s of maqueta.superficies.filter(q => q.tipo === 'estacionamiento')) {
    const an = s.poligonos[0].exterior, F = marco(an, 0.145), R = limites(an.map(F.L)), largo = R.u1 - R.u0 > R.v1 - R.v0;
    for (const f of [0.3, 0.7]) for (const g of [0.29, 0.7]) { const p = largo ? F.P(R.u0 + (R.u1 - R.u0) * f, R.v0 + (R.v1 - R.v0) * g) : F.P(R.u0 + (R.u1 - R.u0) * g, R.v0 + (R.v1 - R.v0) * f); if (puntoEnAnillo(p, an)) flecha(p, F.giro + (largo ? 0 : Math.PI / 2) + (g > 0.5 ? Math.PI : 0)); }
  }
  const cercaDeIsla = ([x, z], m) => islas.some(({a, b, ancho}) => { const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2)); return Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) < ancho / 2 + m; });

  /* Andadores de los accesos [C] */
  const AN = T.grupo('andadores_de_acceso', null, 'Accesos dibujados en el croquis de la SEPI; ancho y largo aproximados.');
  const salida = (l, s0, s1, d0, d1, adoquin) => { l.caja(AN, adoquin ? 'Losetas' : 'Andadores', s0, s1, d0, d1, 0, 0.14); for (let d = d0 + 1.5; d < d1; d += 1.5) { const [a, b] = l.Q(s0, d), [c, e] = l.Q(s1, d); AN.raya(adoquin ? 'Juntas_ladrillo' : 'Juntas_andador', a, b, c, e, 0.07, 0.147); } };
  for (const id of ['ingenieria', 'sociales', 'basicas']) for (const [a, b] of D[id].portales) salida(D[id].L.S, a, b, 1.6, {ingenieria: 7.2, sociales: 5.5, basicas: 8}[id]);
  for (const [a, b] of D.ligeros.portales) salida(D.ligeros.L.S, a, b, 2.6, 9);
  { const l = D.culturales.L.O, c = l.largo / 2; salida(l, c - 11.5, c + 11.5, 6.6, 11.2, true); }
  { const l = D.gobierno.L.E, c = l.largo / 2; for (const [a, b] of [[c - 12.5, c - 3.6], [c + 3.6, c + 12.5]]) salida(l, a, b, 4.76, 6, true); }
  { const l = D.graduados.L.N, c = l.largo * 0.47; salida(l, c - 4.2, c + 4.2, 3, 8.6); }
  { const l = D.pesados.L.O; for (const t of [0.28, 0.75]) { const s = l.largo * (1 - t); salida(l, s - 3, s + 3, 3, t < 0.5 ? 12 : 8.5, true); } }

  /* Canchas [C: marcas y colores] [O: contornos y cercas] */
  const K = T.grupo('canchas', null, 'Contornos y cercas de OSM; yardas y colores del croquis de la SEPI. Altura de cercas, postes y tableros de borde: aproximados.');
  const marcoCancha = c => ({giro: c.angulo, P: (u, v) => [c.centro[0] + u * Math.cos(c.angulo) - v * Math.sin(c.angulo), c.centro[1] + u * Math.sin(c.angulo) + v * Math.cos(c.angulo)]});
  const SEG = {0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd'};
  for (const c of ent.canchas) {
    const F = marcoCancha(c), l = c.largo / 2 - 0.4, w = c.ancho / 2 - 0.4, rect = (a, b) => [F.P(-a, -b), F.P(a, -b), F.P(a, b), F.P(-a, b)];
    if (c.deporte === 'american_football') {
      for (let k = 0; k < 20; k++) cajaL(K, k % 2 ? 'Cesped_a' : 'Cesped_b', F, -l + 2 * l * k / 20, -l + 2 * l * (k + 1) / 20, -w, w, 0, 0.147);
      const seg = (u1, v1, u2, v2, a = 0.14) => { const [x1, z1] = F.P(u1, v1), [x2, z2] = F.P(u2, v2); K.raya('Rayas_blancas', x1, z1, x2, z2, a, 0.158); };
      seg(-l, -w, l, -w, 0.2); seg(l, -w, l, w, 0.2); seg(l, w, -l, w, 0.2); seg(-l, w, -l, -w, 0.2);
      for (let k = 1; k < 20; k++) { const u = -l + 2 * l * k / 20; seg(u, -w, u, w); }
      for (let k = 1; k < 100; k++) if (k % 5) { const u = -l + 2 * l * k / 100; for (const v of [-w * 0.33, w * 0.33]) seg(u, v - 0.35, u, v + 0.35, 0.1); }
      for (let k = 1; k < 10; k++) {
        const n = String((k <= 5 ? k : 10 - k) * 10), u = -l + 2 * l * k / 10;
        for (const lado of [-1, 1]) [...n].forEach((d, i) => {
          const cx = (i ? 1 : -1) * 1.05 * lado, H = 1.1, W = 0.6, base = lado * w * 0.72, q = (a, b) => [u + cx + a * lado, base + b * lado];
          const S = {a: [[-W, -H], [W, -H]], g: [[-W, 0], [W, 0]], d: [[-W, H], [W, H]], f: [[-W, -H], [-W, 0]], b: [[W, -H], [W, 0]], e: [[-W, 0], [-W, H]], c: [[W, 0], [W, H]]};
          for (const t of SEG[d]) { const [[a, b], [e, f]] = S[t]; seg(...q(a, b), ...q(e, f), 0.26); }
        });
      }
      for (const s of [-1, 1]) { const [x, z] = F.P(s * (l + 0.9), 0); K.cilindro('Rayas_amarillas', x, z, 0.12, 0, 3.05); K.caja('Rayas_amarillas', x, z, 0.14, 5.64, 3.0, 0.14, c.angulo); for (const t of [-1, 1]) { const [a, b] = F.P(s * (l + 0.9), t * 2.75); K.cilindro('Rayas_amarillas', a, b, 0.06, 3.05, 5.2); } }
    } else {
      const m = {soccer: c.centro[0] > 240 ? 'Cancha_palida' : 'Cancha_verde', basketball: 'Cancha_basquet', tennis: 'Cancha_palida'}[c.deporte];
      K.prisma(m, rect(l + 0.3, w + 0.3), 0, 0.146);
      if (c.deporte === 'basketball') { for (const s of [-1, 1]) cajaL(K, 'Cancha_llave', F, Math.min(s * (l - 0.2), s * (l - 6)), Math.max(s * (l - 0.2), s * (l - 6)), -2.45, 2.45, 0, 0.15); K.cilindro('Cancha_llave', ...c.centro, 1.8, 0, 0.15); }
      if (c.deporte === 'tennis') cajaL(K, 'Cancha_tenis', F, -Math.min(11.9, l - 2), Math.min(11.9, l - 2), -Math.min(5.5, w - 1.2), Math.min(5.5, w - 1.2), 0, 0.15);
      if (c.deporte === 'soccer') { // Bordes redondeados con tablero bajo, como los dibuja el croquis.
        const r = 3, a = l + 0.25, b = w + 0.25, pts = []; for (const [su, sv, t0] of [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]]) for (let k = 0; k <= 4; k++) { const t = t0 + k * Math.PI / 8; pts.push(F.P(su * (a - r) + Math.cos(t) * r, sv * (b - r) + Math.sin(t) * r)); }
        pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]); const uMed = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; K.caja('Tableros_cancha', ...uMed, d + 0.05, 0.1, 0.1, 1.0, g); K.caja('Barandales', ...uMed, d + 0.05, 0.14, 1.1, 0.07, g); });
      }
    }
  }
  const cerca = (osm, alto) => { const an = sup(osm); an.forEach((p, i) => { const q = an[(i + 1) % an.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.max(1, Math.round(d / 3.6)); if (d < 1) return; for (let k = 0; k < n; k++) K.caja('Postes', p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, 0.07, 0.07, 0, alto, g); for (const y of [0.1, alto - 0.05]) K.caja('Postes', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d, 0.05, y, 0.05, g); K.cara('Malla', [p[0], 0.1, p[1]], [q[0], 0.1, q[1]], [q[0], alto, q[1]], [p[0], alto, p[1]]); }); };
  cerca('way/460979273', 2.4); cerca('way/460979274', 3.6); cerca('way/460979275', 3.6); cerca('way/461008102', 3.2);
  ent.canchas = ent.canchas.filter(c => c.deporte !== 'american_football'); // sus líneas se dibujan arriba

  /* Jardines: setos en los bordes de la explanada [F: setos bajos junto a los prados]; posición aproximada */
  const J = T.grupo('jardines', null, 'Setos bajos y alcorques: tipo observado en foto, posición aproximada.');
  const seto = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); J.caja('Setos_observados', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l, 0.9, 0, 0.75, Math.atan2(b[1] - a[1], b[0] - a[0])); };
  seto([2.6, -97], [-1.0, -76]); seto([-6.9, -25], [-11.4, 8]); seto([53.2, -98], [51.2, -86]); seto([43.9, -31.5], [40.5, -6]);

  /* Arbolado: posiciones de OSM y de la observación aérea sin cambios; forma, especie y radio propios */
  const canchasPol = ['way/460979273', 'way/460979274', 'way/460979275', 'way/460979276', 'way/460979277', 'way/461008102'].map(sup);
  const distancia = ([x, z], an) => { let d = 1e9; an.forEach((a, i) => { const b = an[(i + 1) % an.length], l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2)); d = Math.min(d, Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z)); }); return d; };
  let recortadas = 0;
  const ajustar = ([x, z, r]) => {
    let m = r;
    for (const an of canchasPol) m = Math.min(m, puntoEnAnillo([x, z], an) ? 0 : distancia([x, z], an) - 0.25);
    if (m < r) recortadas++;
    for (const e of maqueta.edificios) if (e.tipo !== 'cubierta') for (const q of e.poligonos) for (const an of [q.exterior, ...q.interiores]) m = Math.min(m, Math.max(1.5, distancia([x, z], an) - 0.2));
    return r2(m);
  };
  const azar = ([x, z]) => { let s = (Math.round(x * 10) * 73856093 ^ Math.round(z * 10) * 19349663) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  ent.arbolesObservados = ent.arbolesObservados.map(p => [p[0], p[1], ajustar(p)]);
  const lista = [...maqueta.arboles.map(p => { azar(p)(); const a = azar(p); a(); return [p[0], p[1], ajustar([p[0], p[1], 2.0 + a() * 1.5])]; }), ...ent.arbolesObservados].map(p => [...p, 'v']);
  for (const px of [[1016, 283], [1016, 295], [1016, 325]]) nuevos.push([...plaza(px), 2.2, 'j']); nuevos.push([...plaza([1016, 309]), 2, 'v']);
  for (const h of D.graduados.hs) nuevos.push([...D.graduados.F.P((h.u0 + h.u1) / 2, (h.v0 + h.v1) / 2), 3, 'v']);
  for (const px of JACARANDAS_PLAZA) nuevos.push([...plaza(px), 2.6, 'j']); nuevos.push([...plaza([931, 210]), 2.6, 'v'], [...plaza([907, 316]), 2, 'v']);
  let agregados = 0, jacarandas = 0;
  for (const n of nuevos) { const cerca = lista.filter(p => Math.hypot(p[0] - n[0], p[1] - n[1]) < 3.4); if (cerca.length) { if (n[3] === 'j') cerca[0][3] = 'j'; } else { lista.push([r2(n[0]), r2(n[1]), ajustar(n), n[3]]); agregados++; } }
  for (const px of JACARANDAS) { const q = general(px); let mejor = null; for (const p of lista) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (p[3] === 'v' && d < 8 && (!mejor || d < mejor.d)) mejor = {d, p}; } if (mejor) mejor.p[3] = 'j'; }
  jacarandas = lista.filter(p => p[3] === 'j').length;
  const duro = [...maqueta.superficies.filter(s => s.tipo === 'estacionamiento').map(s => s.poligonos[0].exterior), pol, anden];
  for (const p of lista) if (duro.some(an => puntoEnAnillo(p, an)) && !cercaDeIsla(p, 0)) { J.caja('Camellon', p[0], p[1], 1.9, 1.9, 0, 0.24, 0.1433); J.caja('Tierra', p[0], p[1], 1.6, 1.6, 0, 0.27, 0.1433); }
  const encalar = p => [D.gobierno, D.culturales, D.ingenieria].some(({F, R}) => { const [u, v] = F.L(p); return u > R.u0 - 16 && u < R.u1 + 16 && v > R.v0 - 16 && v < R.v1 + 16; }); // [F] troncos encalados junto a Gobierno e Ingeniería

  /* Se retira lo genérico que el detalle propio sustituye */
  const basamento = p => [[D.gobierno, 7], [D.culturales, 8]].some(([{F, R}, m]) => { const [u, v] = F.L(p); return u > R.u0 - m && u < R.u1 + m && v > R.v0 - m && v < R.v1 + m; });
  const portal = p => maqueta.edificios.some(e => e.identificado && (() => { const F = marco(e.poligonos[0].exterior), R = limites(e.poligonos[0].exterior.map(F.L)), [u, v] = F.L(p); return u > R.u0 - 3 && u < R.u1 + 3 && v > R.v0 - 3 && v < R.v1 + 3; })());
  const estorba = o => basamento([o.x, o.z]) || portal([o.x, o.z]) || cercaDeIsla([o.x, o.z], 0.4);
  ent.entradas = []; ent.azoteas = [];
  for (const k of ['luminarias', 'bancas', 'botes']) ent.mobiliario[k] = ent.mobiliario[k].filter(o => !estorba(o) && !(k !== 'botes' && puntoEnAnillo([o.x, o.z], pol)));
  ent.vida.autos = ent.vida.autos.filter(([x, z]) => !cercaDeIsla([x, z], 1.2) && !reunion.some(p => Math.hypot(p[0] - x, p[1] - z) < 4.8) && !lista.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.9));
  ent.vida.personas = ent.vida.personas.filter(([x, z]) => !estorba({x, z}));
  const altura = {gobierno: 1.3 + 6.35, culturales: 1.2 + 5.8, sociales: 4 * PISO};
  for (const q of ent.detallesZonas.equiposAzoteaExtra) { const G = T.grupo(q.edificioId); G.caja('Equipos', q.x, q.z, q.ancho, q.fondo, altura[q.edificioId], q.alto, q.giro); }
  ent.detallesZonas = {...ent.detallesZonas, equiposAzoteaExtra: []};

  ent.detallePropio = {
    fuente: 'campus-upiicsa/detalle-propio.mjs · croquis de la SEPI UPIICSA (IPN), fotografías libres de Wikimedia Commons, planos por edificio del IPN y OSM. Zona por zona en REVISION_50_ZONAS_2026-12-24.md.',
    arbolado: {nota: 'Posiciones de OSM y de la observación aérea; jacarandas y árboles añadidos según el croquis de la SEPI. Formas y tamaños ilustrativos.', jacarandas, agregados, copasRecortadas: recortadas, puntos: lista.map(([x, z, r, t]) => [r2(x), r2(z), r2(r), t === 'j' ? 1 : 0, encalar([x, z]) ? 1 : 0].join(' ')).join(';')},
    grupos: T.exportar(), carteles: T.carteles,
  };
}
