// Convierte campus-<slug>/croquis.json (lo que se leyó del croquis oficial de la escuela, con su fuente) en los archivos que usa
// construir-maqueta.mjs: correspondencia.json, detalles-zonas.json y mapa.js.
// Las coordenadas «px» son de la lámina oficial; se llevan a metros locales con un ajuste afín por mínimos cuadrados contra las
// huellas de OSM (controles) y una corrección local del residuo (inverso de la distancia al cuadrado). «m» ya viene en metros.
// Uso: node generador-planteles/croquis-detalles.mjs <slug> [<slug>…]
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, anillosDe, puntoEnAnillo, centroide, rectanguloMinimo} from './geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '..');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8'));
const r2 = v => Math.round(v * 100) / 100;

/** Resuelve [a, b, c] de x = a·u + b·v + c por mínimos cuadrados. */
function minimos(pares, k) {
  const S = [0, 1, 2].map(() => [0, 0, 0, 0]);
  for (const p of pares) { const f = [p[0], p[1], 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) S[i][j] += f[i] * f[j]; S[i][3] += f[i] * p[k]; } }
  for (let i = 0; i < 3; i++) {
    let m = i; for (let j = i + 1; j < 3; j++) if (Math.abs(S[j][i]) > Math.abs(S[m][i])) m = j;
    [S[i], S[m]] = [S[m], S[i]];
    for (let j = 0; j < 3; j++) if (j !== i) { const f = S[j][i] / S[i][i]; for (let q = i; q < 4; q++) S[j][q] -= f * S[i][q]; }
  }
  return S.map((f, i) => f[3] / f[i]);
}

export function ajustar(controles) {
  if (!controles?.length) return null;
  const X = minimos(controles, 2), Z = minimos(controles, 3), base = (u, v) => [X[0] * u + X[1] * v + X[2], Z[0] * u + Z[1] * v + Z[2]];
  const residuos = controles.map(([u, v, x, z]) => { const q = base(u, v); return [u, v, x - q[0], z - q[1]]; });
  const rms = Math.sqrt(residuos.reduce((s, r) => s + r[2] ** 2 + r[3] ** 2, 0) / residuos.length);
  const aplicar = ([u, v]) => {
    const q = base(u, v); let sw = 0, dx = 0, dz = 0;
    for (const [a, b, rx, rz] of residuos) { const w = 1 / ((u - a) ** 2 + (v - b) ** 2 + 4); sw += w; dx += w * rx; dz += w * rz; }
    return [r2(q[0] + dx / sw), r2(q[1] + dz / sw)];
  };
  // Error esperado en un punto que no es control: se quita cada control y se predice con los demás.
  return {rms, aplicar};
}
/** Validación cruzada: error medio al predecir cada control con los demás. */
function errorCruzado(controles) {
  const e = controles.map((c, i) => { const q = ajustar(controles.filter((_, j) => j !== i)).aplicar(c); return Math.hypot(q[0] - c[2], q[1] - c[3]); });
  return {medio: r2(e.reduce((s, v) => s + v, 0) / e.length), maximo: r2(Math.max(...e))};
}

/** Objetos compuestos → cajas, cilindros y prismas apoyados en el suelo o en su base. */
const COMPUESTOS = {
  mesa: (p, o) => {
    const g = o.giro ?? 0, c = o.color ?? '#c9c6bd', nx = -Math.sin(g), nz = Math.cos(g), P = [];
    P.push({forma: 'caja', x: p[0], z: p[1], ancho: 0.5, fondo: 0.4, base: 0, alto: 0.72, giro: g, color: c}, {forma: 'caja', x: p[0], z: p[1], ancho: 1.6, fondo: 0.8, base: 0.72, alto: 0.08, giro: g, color: c});
    for (const s of [-1, 1]) P.push({forma: 'caja', x: p[0] + nx * s * 0.85, z: p[1] + nz * s * 0.85, ancho: 1.5, fondo: 0.35, base: 0, alto: 0.44, giro: g, color: c});
    if (o.sombrilla) P.push({forma: 'cilindro', x: p[0], z: p[1], radio: 0.04, base: 0, alto: 2.4, color: '#e6e6e2'}, {forma: 'caja', x: p[0], z: p[1], ancho: 2.3, fondo: 2.3, base: 2.4, alto: 0.12, giro: g, color: o.sombrilla}, {forma: 'caja', x: p[0], z: p[1], ancho: 1.2, fondo: 1.2, base: 2.52, alto: 0.16, giro: g, color: o.sombrilla});
    return P;
  },
  banca: (p, o) => [{forma: 'caja', x: p[0], z: p[1], ancho: 1.7, fondo: 0.4, base: 0, alto: 0.4, giro: o.giro ?? 0, color: '#a9a59a'}, {forma: 'caja', x: p[0], z: p[1], ancho: 1.8, fondo: 0.5, base: 0.4, alto: 0.07, giro: o.giro ?? 0, color: '#8a6a4a'}],
  kiosco: (p, o) => {
    const l = o.lado ?? 6, g = o.giro ?? 0, c = Math.cos(g), s = Math.sin(g), P = [{forma: 'caja', x: p[0], z: p[1], ancho: l, fondo: l, base: 0, alto: 0.2, giro: g, color: '#d2ccbe'}];
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = a * (l / 2 - 0.4), v = b * (l / 2 - 0.4); P.push({forma: 'caja', x: r2(p[0] + u * c - v * s), z: r2(p[1] + u * s + v * c), ancho: 0.22, fondo: 0.22, base: 0.2, alto: 2.8, giro: g, color: '#e4e1d8'}); }
    return [...P, {forma: 'caja', x: p[0], z: p[1], ancho: l + 0.8, fondo: l + 0.8, base: 3, alto: 0.25, giro: g, color: o.color}, {forma: 'caja', x: p[0], z: p[1], ancho: l * 0.66, fondo: l * 0.66, base: 3.25, alto: 0.35, giro: g, color: o.color}, {forma: 'caja', x: p[0], z: p[1], ancho: l * 0.3, fondo: l * 0.3, base: 3.6, alto: 0.35, giro: g, color: o.color}];
  },
  torreAgua: (p) => [[3.3, 0, 0.4, '#cfcabd'], [1.15, 0.4, 7, '#ecebe6'], [2.4, 7.4, 0.5, '#ecebe6'], [3.2, 7.9, 2.4, '#f2f1ec'], [3.24, 8.9, 0.35, '#1f4a94'], [2.3, 10.3, 0.55, '#ecebe6']].map(([radio, base, alto, color]) => ({forma: 'cilindro', x: p[0], z: p[1], radio, base, alto, color})),
  busto: (p) => [{forma: 'caja', x: p[0], z: p[1], ancho: 1.6, fondo: 1.6, base: 0, alto: 0.25, color: '#cfcabd'}, {forma: 'caja', x: p[0], z: p[1], ancho: 0.7, fondo: 0.7, base: 0.25, alto: 1.35, color: '#bdb7a9'}, {forma: 'cilindro', x: p[0], z: p[1], radio: 0.26, base: 1.6, alto: 0.3, color: '#6f6a5f'}, {forma: 'cilindro', x: p[0], z: p[1], radio: 0.17, base: 1.9, alto: 0.32, color: '#6f6a5f'}],
  fuente: (p) => [{forma: 'cilindro', x: p[0], z: p[1], radio: 2.2, base: 0, alto: 0.5, color: '#cfcabd'}, {forma: 'cilindro', x: p[0], z: p[1], radio: 1.9, base: 0.5, alto: 0.04, color: '#6fb7c4'}, {forma: 'cilindro', x: p[0], z: p[1], radio: 0.3, base: 0, alto: 1.3, color: '#bdb7a9'}],
};
const COMPUESTOS_POLIGONO = {
  plataforma: (a, o) => [{forma: 'prisma', poligono: a, base: 0, alto: o.alto ?? 0.5, color: o.color ?? '#c9c7c0'}],
  jardinera: (a) => [{forma: 'prisma', poligono: a, base: 0, alto: 0.45, color: '#e9e6df'}, {forma: 'prisma', poligono: encoger(a, 0.25), base: 0.45, alto: 0.1, color: '#648f4f'}],
  cobertizo: (a, o) => [...a.map(q => ({forma: 'caja', x: q[0], z: q[1], ancho: 0.16, fondo: 0.16, base: 0, alto: o.alto ?? 2.6, giro: 0, color: '#4b5054'})), {forma: 'prisma', poligono: a, base: o.alto ?? 2.6, alto: 0.15, color: o.color ?? '#aeb4b8'}],
  // Primer lado = frente bajo; el cuarto y tercer vértice, el respaldo alto.
  gradas: (a, o) => { const n = o.escalones ?? 4, m = (p, q, t) => [r2(p[0] + (q[0] - p[0]) * t), r2(p[1] + (q[1] - p[1]) * t)]; return Array.from({length: n}, (_, k) => ({forma: 'prisma', poligono: [m(a[0], a[3], k / n), m(a[1], a[2], k / n), a[2], a[3]], base: r2(k * 0.42), alto: 0.42, color: k % 2 ? '#c9c5b8' : '#d6d2c6'})); },
  malla: (a, o) => {
    const P = [], alto = o.alto ?? 3, color = o.color ?? '#e9ebec';
    for (let i = 1; i < a.length; i++) {
      const [x1, z1] = a[i - 1], [x2, z2] = a[i], l = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(l / 3)), giro = Math.atan2(z2 - z1, x2 - x1);
      for (let k = i === 1 ? 0 : 1; k <= n; k++) P.push({forma: 'cilindro', x: r2(x1 + (x2 - x1) * k / n), z: r2(z1 + (z2 - z1) * k / n), radio: 0.05, base: 0, alto, color});
      for (const y of [0.1, alto * 0.35, alto * 0.7, alto - 0.06]) P.push({forma: 'caja', x: r2((x1 + x2) / 2), z: r2((z1 + z2) / 2), ancho: r2(l), fondo: 0.05, base: r2(y), alto: 0.06, giro, color, adosada: true});
    }
    return P;
  },
  // Muro curvo: polilínea con grueso.
  muroCurvo: (a, o) => a.slice(1).map((q, i) => ({forma: 'caja', x: r2((a[i][0] + q[0]) / 2), z: r2((a[i][1] + q[1]) / 2), ancho: r2(Math.hypot(q[0] - a[i][0], q[1] - a[i][1]) + 0.3), fondo: 0.4, base: 0, alto: r2((o.alto ?? 3.2) - Math.abs(i - (a.length - 2) / 2) * 0.35), giro: Math.atan2(q[1] - a[i][1], q[0] - a[i][0]), color: o.color ?? '#e4e1d8'})),
};
function encoger(a, d) { const c = centroide(a); return a.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [r2(p[0] - (p[0] - c[0]) / l * d * 1.4), r2(p[1] - (p[1] - c[1]) / l * d * 1.4)]; }); }

/** Rectángulo de área mínima, o al ángulo indicado en grados: una cancha dibujada en el croquis conserva sus ángulos rectos después del ajuste. */
function enderezar(a, grados) {
  const t = (typeof grados === 'number' ? grados : rectanguloMinimo(a).angulo) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), U = a.map(([x, z]) => x * c + z * s), V = a.map(([x, z]) => -x * s + z * c);
  // Lados medios, para no crecer la cancha hasta sus vértices extremos.
  const orden = l => [...l].sort((p, q) => p - q), u = orden(U), v = orden(V), n = a.length / 2, media = l => l.reduce((p, q) => p + q, 0) / l.length;
  const [u0, u1, v0, v1] = [media(u.slice(0, n)), media(u.slice(n)), media(v.slice(0, n)), media(v.slice(n))];
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([p, q]) => [r2(p * c - q * s), r2(p * s + q * c)]);
}
/** Una superficie del croquis no debe salir del predio: sus puntos exteriores se llevan al lindero. */
function dentroDelPredio(a, predio, rigida = false) {
  if (rigida) { if (!a.every(p => predio.some(b => puntoEnAnillo(p, b)))) throw new Error(`cancha fuera del predio: ${JSON.stringify(a)}`); return a; }
  const densa = [];
  for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4)), fuera = [p, q].some(k => !predio.some(b => puntoEnAnillo(k, b))); for (let k = 0; k < (fuera ? n : 1); k++) densa.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }
  return densa.map(p => {
    if (predio.some(b => puntoEnAnillo(p, b))) return p.map(r2);
    let mejor = null;
    for (const b of predio) for (let i = 0; i < b.length; i++) { const s = b[i], e = b[(i + 1) % b.length], dx = e[0] - s[0], dz = e[1] - s[1], t = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dz) / (dx * dx + dz * dz || 1))), q = [s[0] + dx * t, s[1] + dz * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!mejor || d < mejor.d) mejor = {d, q}; }
    return mejor.q.map(r2);
  });
}

export async function convertir(slug) {
  const dir = path.join(raiz, `campus-${slug}`), leer = async n => JSON.parse(await fs.readFile(path.join(dir, n), 'utf8'));
  const [cro, osm] = await Promise.all([leer('croquis.json'), leer('osm.json')]);
  const contorno = osm.contornos.flatMap(c => anillosDe(c).exteriores.flat()), lat = contorno.map(p => p[0]), lon = contorno.map(p => p[1]);
  const pr = proyeccion([(Math.min(...lat) + Math.max(...lat)) / 2, (Math.min(...lon) + Math.max(...lon)) / 2].map(v => Number(v.toFixed(7))));
  const aM = p => pr.aModelo(p).map(r2), predio = osm.contornos.map(c => anillosDe(c).exteriores[0].map(aM));
  const huella = new Map(osm.elementos.filter(e => e.puntos).map(e => [e.osm, (anillosDe(e)?.exteriores[0] ?? e.puntos).map(aM)]));
  const ajuste = ajustar(cro.controles), P = p => ajuste.aplicar(p), geo = o => o.m ?? o.px?.map(P) ?? null, punto = o => o.en ?? (o.pxEn ? P(o.pxEn) : null);
  const enPredio = p => predio.some(a => puntoEnAnillo(p, a));

  const edificios = cro.edificios.map(e => {
    const {id, nombre, corto, osm: ids, pisos, pisosFuente, nota, tipo, estilo, vertices, fuenteHuella, aproximado, patiosPx} = e;
    const poligono = geo(e);
    if (poligono && !enPredio(centroide(poligono))) throw new Error(`${slug}: ${id} cae fuera del predio en ${centroide(poligono)}`);
    return {id, nombre, corto, ...(ids ? {osm: ids} : {}), ...(poligono ? {poligono} : {}), fueraDelCroquis: undefined, ...(vertices ? {vertices} : {}), pisos, pisosFuente, ...(nota ? {nota} : {}), ...(tipo ? {tipo} : {}), ...(estilo ? {estilo} : {}),
      ...(fuenteHuella ? {fuenteHuella} : {}), ...(aproximado || poligono ? {aproximado: true} : {}), ...(patiosPx ? {patios: patiosPx.map(a => a.map(P))} : {})};
  });
  const anilloDe = e => e.poligono ?? (e.vertices ? e.vertices.map(i => huella.get(e.osm[0])[i]) : huella.get(e.osm[0]));
  const correspondencia = {fuente: cro.identificacion, edificios, excluir: cro.excluir ?? [], omitidos: cro.pendientes ?? [],
    ...(cro.tonos ? {tonos: cro.tonos} : {}), ...(cro.tonosSuperficies ? {tonosSuperficies: cro.tonosSuperficies} : {})};

  const superficiesExtra = (cro.superficies ?? []).map(s => ({id: s.id, tipo: s.tipo, nombre: s.nombre, ...(s.deporte ? {deporte: s.deporte} : {}), ...(s.cesped !== undefined ? {cesped: s.cesped} : {}), ...(s.color ? {color: s.color} : {}), ...(s.borde ? {borde: s.borde} : {}), ...(s.y !== undefined ? {y: s.y} : {}), ...(s.cajones ? {cajones: true} : {}), ...(s.arbolado ? {arbolado: true} : {}), nota: s.fuente ?? cro.fuenteCorta, poligono: dentroDelPredio(s.rect ? enderezar(geo(s), s.rect) : geo(s), predio, Boolean(s.rect))}));
  const piezas = [];
  for (const o of cro.objetos ?? []) {
    const lista = o.repetirPx ? o.repetirPx.map(q => ({...o, en: P(q)})) : o.repetirM ? o.repetirM.map(q => ({...o, en: q})) : [o];
    lista.forEach((q, i) => {
      const partes = COMPUESTOS[o.tipo] ? COMPUESTOS[o.tipo](punto(q), q) : COMPUESTOS_POLIGONO[o.tipo](geo(q), q);
      piezas.push(...partes.map(p => ({grupo: o.id + (lista.length > 1 ? `-${i + 1}` : ''), ...p, giro: r2((p.giro ?? 0) * 100) / 100, fuente: o.fuente ?? cro.fuenteCorta})));
    });
  }
  // Bancas que OSM ubica como puntos; las que caen dentro de una huella no se ven y no se dibujan.
  const bajoTecho = p => edificios.some(e => puntoEnAnillo(p, anilloDe(e)));
  osm.elementos.filter(e => e.punto && e.etiquetas.amenity === 'bench' && enPredio(aM(e.punto)) && !bajoTecho(aM(e.punto))).forEach((e, i) => piezas.push(...COMPUESTOS.banca(aM(e.punto), {giro: cro.giroBancas ?? 0}).map(p => ({grupo: `banca-osm-${i + 1}`, ...p, fuente: `OSM ${e.osm}`}))));
  // Dientes o lucernarios sobre la azotea de una construcción: a lo largo de la arista indicada.
  for (const t of cro.lucernarios ?? []) {
    const e = edificios.find(x => x.id === t.edificio), a = anilloDe(e), p = a[t.arista[0]], q = a[t.arista[1]], f = a[t.fondo], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), pf = Math.abs(((f[0] - p[0]) * -dz + (f[1] - p[1]) * dx) / l);
    const s = puntoEnAnillo([(p[0] + q[0]) / 2 - dz / l, (p[1] + q[1]) / 2 + dx / l], a) ? 1 : -1;
    for (let k = 0; k < t.n; k++) piezas.push({grupo: `lucernarios-${t.edificio}`, forma: 'caja', x: r2(p[0] + dx * (k + 0.5) / t.n - dz / l * s * pf / 2), z: r2(p[1] + dz * (k + 0.5) / t.n + dx / l * s * pf / 2), ancho: t.ancho, fondo: r2(pf * 0.82), base: r2(e.pisos * 3.4), alto: t.alto, giro: Math.atan2(dz, dx), color: t.color, fuente: t.fuente});
  }
  const rotulosExtra = (cro.rotulos ?? []).map(t => {
    const a = anilloDe(edificios.find(x => x.id === t.edificio)), p = a[t.arista[0]], q = a[t.arista[1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l;
    const k = t.t ?? 0.5, c = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; if (puntoEnAnillo([c[0] + nx, c[1] + nz], a)) { nx = -nx; nz = -nz; }
    return {edificioId: t.edificio, texto: t.texto, color: t.color, ancho: t.ancho, bajada: t.bajada, ...(t.placa ? {placa: t.placa} : {}), x: r2(c[0] + nx * (t.separacion ?? 0.18)), z: r2(c[1] + nz * (t.separacion ?? 0.18)), giroY: Math.atan2(nx, nz), fuente: t.fuente};
  });
  const cruz = cro.controles?.length > 4 ? errorCruzado(cro.controles) : null;
  const detalles = {
    fuente: cro.fuente, notaSuperficies: `Superficies del croquis oficial (${cro.fuenteCorta}), en posición aproximada.`,
    ajuste: ajuste ? {controles: cro.controles.length, rmsAfinMetros: r2(ajuste.rms), errorValidacionMetros: cruz?.medio ?? null, errorMaximoMetros: cruz?.maximo ?? null} : null,
    claros: [], setos: (cro.setos ?? []).map(s => [...P(s[0]), ...P(s[1]), s[2] ?? 1, s[3] ?? 0.9]), superficiesExtra, anexosObservados: [], equiposAzoteaExtra: [], singulares: [], rotulosExtra,
    arbolesCroquis: [...(cro.arbolesPx ?? []).map(([u, v, r = 2.4]) => [...P([u, v]), r]), ...(cro.arbolesM ?? [])], piezas,
  };

  // Croquis web (mapa.js): planta con el norte arriba, 5 unidades por metro, a partir de las mismas huellas.
  const xs = predio.flat().map(p => p[0]), zs = predio.flat().map(p => p[1]), E = 5, mg = 10, x0 = Math.min(...xs) - mg, z0 = Math.min(...zs) - mg;
  const aC = p => [Math.round((p[0] - x0) * E), Math.round((p[1] - z0) * E)], elementos = [];
  const agregar = (id, nombre, tipo, corto, a, altura, detalle) => elementos.push({id, nombre, tipo, corto, poligono: a.map(aC), altura, etiqueta: aC(centroide(a)), detalle});
  for (const [k, a] of predio.entries()) agregar(`predio${k || ''}`, 'Predio', 'jardin', '', a, 0, 'Contorno del plantel en OpenStreetMap.');
  for (const s of superficiesExtra.filter(s => s.nombre && s.tipo !== 'pavimento')) agregar(s.id, s.nombre, s.tipo === 'jardin' ? 'jardin' : s.tipo === 'estacionamiento' ? 'estacionamiento' : 'referencia', '', s.poligono, 0, `Posición aproximada, tomada del croquis oficial. ${s.nota}`);
  for (const e of edificios) agregar(e.id, e.nombre, 'edificio', e.corto, anilloDe(e), e.pisos * 12, [cro.edificios.find(x => x.id === e.id).detalle, `Niveles: ${e.pisos} (${e.pisosFuente}).`, e.aproximado ? 'Huella o posición aproximada.' : ''].filter(Boolean).join(' '));
  for (const a of cro.accesos ?? []) { const c = punto(a), h = a.vehicular ? 3 : 1.5; agregar(a.id, a.nombre, 'acceso', '', [[c[0] - h, c[1] - h], [c[0] + h, c[1] - h], [c[0] + h, c[1] + h], [c[0] - h, c[1] + h]], 0, a.detalle ?? 'Acceso marcado en el croquis oficial.'); }
  const mapa = {nombre: planteles[slug].nombre, titulo: cro.titulo, descripcion: cro.descripcion, fuente: cro.url, atribucion: '© colaboradores de OpenStreetMap, Overture Maps Foundation, Microsoft y Google Open Buildings', urlAtribucion: 'https://docs.overturemaps.org/attribution/',
    ancho: Math.ceil((Math.max(...xs) + mg - x0) * E), alto: Math.ceil((Math.max(...zs) + mg - z0) * E), elementos};
  const lineas = o => JSON.stringify(o, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)(?:,\s+(-?[\d.]+))?\s+\]/g, (_, a, b, c) => `[${a}, ${b}${c ? ', ' + c : ''}]`) + '\n';
  await fs.writeFile(path.join(dir, 'correspondencia.json'), lineas(correspondencia));
  await fs.writeFile(path.join(dir, 'detalles-zonas.json'), lineas(detalles));
  await fs.writeFile(path.join(dir, 'mapa.js'), 'window.MAPA_IPN = ' + lineas(mapa).trimEnd() + ';\n');
  console.log(`${slug}: ${edificios.length} construcciones, ${superficiesExtra.length} superficies, ${piezas.length} piezas, ${detalles.arbolesCroquis.length} árboles del croquis · ajuste ${JSON.stringify(detalles.ajuste)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const slug of process.argv.slice(2)) await convertir(slug);
