// Piezas y materiales del detalle de ESIME Culhuacán. Metros del modelo: +x al este, +z al sur, y hacia arriba.
export const MATERIALES = {
  concreto: {nombre: 'Muro_concreto', color: '#d9d3c4'},
  blanco: {nombre: 'Muro_blanco', color: '#f1efe8'},
  junta: {nombre: 'Junta_muro', color: '#b9b2a2', doble: true, sinSombra: true},
  vidrio: {nombre: 'Ventanas_detalle', color: '#5a6d7c', rugosidad: 0.25, doble: true, sinSombra: true},
  vidrioAzul: {nombre: 'Ventanas_gobierno', color: '#3f6187', rugosidad: 0.2, doble: true, sinSombra: true},
  vidrioOscuro: {nombre: 'Ventanas_banda', color: '#39444d', rugosidad: 0.25, doble: true, sinSombra: true},
  marco: {nombre: 'Marco_ventana', color: '#eceeee', rugosidad: 0.5, doble: true, sinSombra: true},
  guinda: {nombre: 'Franja_guinda', color: '#8d2f33'},
  rojo: {nombre: 'Lamina_roja', color: '#ae4533', doble: true},
  rojoOscuro: {nombre: 'Lamina_roja_sombra', color: '#8f3629', doble: true},
  terracota: {nombre: 'Cubierta_terracota', color: '#94695d'},
  adoquin: {nombre: 'plaza_adoquin', color: '#98796c', sinSombra: true},
  adoquinGris: {nombre: 'plaza_gris', color: '#a9a89c', sinSombra: true},
  losaClara: {nombre: 'plaza_clara', color: '#ddd8c8', sinSombra: true},
  bordillo: {nombre: 'Guarnicion_detalle', color: '#e6e3d9'},
  gris: {nombre: 'Columna_gris', color: '#a7aaa6'},
  metal: {nombre: 'Poste_detalle', color: '#8f979c', rugosidad: 0.45, metal: 0.4},
  techoPardo: {nombre: 'Lamina_parda', color: '#b0a094', doble: true},
  lona: {nombre: 'Lona_blanca', color: '#f4f3ee', doble: true},
  lamina: {nombre: 'Lamina_gris', color: '#c9c7bd', doble: true},
  celeste: {nombre: 'Lamina_celeste', color: '#a9c9cc'},
  verdeAgua: {nombre: 'Lamina_verde_agua', color: '#2f8184', doble: true},
  domo: {nombre: 'Domo_claro', color: '#f3f4f0', rugosidad: 0.4, doble: true},
  oscuro: {nombre: 'Vano_oscuro', color: '#2b3036', rugosidad: 0.6, doble: true, sinSombra: true},
  puerta: {nombre: 'Puertas_detalle', color: '#4a5560', rugosidad: 0.4, doble: true, sinSombra: true},
  seto: {nombre: 'Setos_detalle', color: '#4d7a43'},
  arbusto: {nombre: 'Copa_arbusto', color: '#5f8f49'},
  cipres: {nombre: 'Copa_cipres', color: '#3f6040'},
  jacaranda: {nombre: 'Copa_jacaranda', color: '#a07bb8'},
  tronco: {nombre: 'Troncos_detalle', color: '#76583b'},
  tierra: {nombre: 'Tierra', color: '#9b7a5c', sinSombra: true},
  pasto: {nombre: 'jardin_detalle', color: '#93b26c', sinSombra: true},
  pastoSeco: {nombre: 'plaza_pasto_seco', color: '#a28c6b', sinSombra: true},
  sintetico: {nombre: 'cancha_sintetica', color: '#355a43', sinSombra: true},
  tartan: {nombre: 'cancha_tartan', color: '#8f5344', sinSombra: true},
  acrilico: {nombre: 'cancha_acrilico', color: '#625f90', sinSombra: true},
  acrilicoBorde: {nombre: 'cancha_borde', color: '#8d5a50', sinSombra: true},
  linea: {nombre: 'Lineas_blancas', color: '#f6f5ef', doble: true, sinSombra: true},
  lineaAmarilla: {nombre: 'Lineas_amarillas', color: '#e6bd2f', doble: true, sinSombra: true},
  amarillo: {nombre: 'Poste_amarillo', color: '#e8b923', rugosidad: 0.5},
  red: {nombre: 'Malla_red', color: '#2f5d49', doble: true, opacidad: 0.32, sinSombra: true},
  malla: {nombre: 'Malla_ciclonica', color: '#8d9695', doble: true, opacidad: 0.3, sinSombra: true},
  agua: {nombre: 'alberca_agua', color: '#36585a', rugosidad: 0.35, sinSombra: true},
  piedra: {nombre: 'Escultura_piedra', color: '#e0d8c4'},
  bronce: {nombre: 'Escultura_bronce', color: '#4d443b', rugosidad: 0.5, metal: 0.4},
  asta: {nombre: 'Asta_detalle', color: '#e3e6e8', rugosidad: 0.4, metal: 0.3},
  luz: {nombre: 'Luminaria_reflector', color: '#eef0ea'},
  banderaVerde: {nombre: 'Franja_verde', color: '#1f7a50', doble: true},
  verdeFarol: {nombre: 'Poste_farol', color: '#2f5b46', rugosidad: 0.5},
  equipo: {nombre: 'Equipo_azotea', color: '#d3d6d4'},
  moto: {nombre: 'Motos_oscuras', color: '#2a2c30', rugosidad: 0.5},
  motoColor: {nombre: 'Motos_color', color: '#a33a34', rugosidad: 0.5},
  madera: {nombre: 'Bancas_madera', color: '#8a6a4a'},
  bote: {nombre: 'Botes_detalle', color: '#3f6b4c'},
};

const n2 = v => String(Math.round(v * 100) / 100);
const n3 = v => String(Math.round(v * 1000) / 1000);

export class Zona {
  constructor(numero, nombre) { this.numero = numero; this.nombre = nombre; this.piezas = {}; this.textos = []; this.huellas = []; }
  _(k, tipo) { if (!MATERIALES[k]) throw new Error(`material ${k}`); const m = this.piezas[k] ??= {}; return m[tipo] ??= []; }
  caja(k, x, z, ancho, fondo, base, alto, giro = 0) { this._(k, 'b').push([x, z, ancho, fondo, base, alto].map(n2).join(',') + (giro ? ',' + n3(giro) : '')); return this; }
  barra(k, a, b, grueso) { this._(k, 'v').push([...a, ...b, grueso].map(n2).join(',')); return this; }
  cilindro(k, x, z, r, base, alto, r1 = r, lados = 10) { this._(k, 'c').push([x, z, r, base, alto, r1, lados].map(n2).join(',')); return this; }
  domo(k, x, z, r, base, alto, lados = 8) { this._(k, 'd').push([x, z, r, base, alto, lados].map(n2).join(',')); return this; }
  follaje(k, x, z, r, base, alto) { this._(k, 'f').push([x, z, r, base, alto].map(n2).join(',')); return this; }
  cuadro(k, a, b, c, d) { this._(k, 'q').push([...a, ...b, ...c, ...d].map(n2).join(',')); return this; }
  losa(k, y, e, h) { this._(k, 'p').push({y, e: e.map(p => p.map(v => +n2(v))), ...(h ? {h: h.map(a => a.map(p => p.map(v => +n2(v))))} : {})}); return this; }
  prisma(k, y, alto, e, h) { this._(k, 'p').push({y, alto, e: e.map(p => p.map(v => +n2(v))), ...(h ? {h: h.map(a => a.map(p => p.map(v => +n2(v))))} : {})}); return this; }
  texto(texto, o) { this.textos.push({texto, ...o}); return this; }
  /** Suelo ocupado: ahí no se colocan árboles, luminarias, bancas ni autos genéricos. */
  huella(poligono, tipo = 'cubierta') { this.huellas.push({poligono: poligono.map(p => p.map(v => +n2(v))), tipo}); return this; }
  /** Cinta horizontal a la altura y. */
  linea(k, y, x1, z1, x2, z2, ancho = 0.1) {
    const l = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / l * ancho / 2, nz = (x2 - x1) / l * ancho / 2;
    return this.cuadro(k, [x1 + nx, y, z1 + nz], [x2 + nx, y, z2 + nz], [x2 - nx, y, z2 - nz], [x1 - nx, y, z1 - nz]);
  }
  salida() {
    const piezas = {};
    for (const [k, m] of Object.entries(this.piezas)) { piezas[k] = {}; for (const [t, l] of Object.entries(m)) piezas[k][t] = t === 'p' ? l : l.join(';'); }
    return {numero: this.numero, nombre: this.nombre, grupo: `Zona50_${String(this.numero).padStart(2, '0')}_${this.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_')}`, piezas, ...(this.textos.length ? {textos: this.textos} : {})};
  }
}

/** Marco local: origen (x, z), eje u con giro `a` (rad) y v a su derecha (hacia el sur si a ≈ 0). */
export function marco(x, z, a) {
  const c = Math.cos(a), s = Math.sin(a);
  const P = (u, v) => [x + u * c - v * s, z + u * s + v * c];
  return {
    a, P,
    P3: (u, y, v) => { const p = P(u, v); return [p[0], y, p[1]]; },
    rect: (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)],
    caja: (zona, k, u0, v0, u1, v1, base, alto) => { const [px, pz] = P((u0 + u1) / 2, (v0 + v1) / 2); zona.caja(k, px, pz, Math.abs(u1 - u0), Math.abs(v1 - v0), base, alto, a); },
    /** Cuadro vertical en la fachada: de (u0,v0) a (u1,v1), entre y0 e y1. */
    pano: (zona, k, u0, v0, u1, v1, y0, y1) => { const [a0, b0] = P(u0, v0), [a1, b1] = P(u1, v1); zona.cuadro(k, [a0, y0, b0], [a1, y0, b1], [a1, y1, b1], [a0, y1, b0]); },
    linea: (zona, k, y, u0, v0, u1, v1, ancho) => zona.linea(k, y, ...P(u0, v0), ...P(u1, v1), ancho),
  };
}

export const marcoEntre = ([x0, z0], [x1, z1]) => ({...marco(x0, z0, Math.atan2(z1 - z0, x1 - x0)), largo: Math.hypot(x1 - x0, z1 - z0)});

/** Azar determinista. */
export function azarDe(s) { s >>>= 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/** Ventana corrida con montantes y banda baja de hojas abatibles, como en la fotografía de 2016. dir: +1 si la fachada mira a +v, −1 a −v. */
export function ventanaCorrida(zona, m, u0, u1, v, dir, y0, y1, {vidrio = 'vidrio', modulo = 1.3, hojas = true} = {}) {
  const w = v + dir * 0.06, f = v + dir * 0.11;
  m.pano(zona, vidrio, u0, w, u1, w, y0, y1);
  const n = Math.max(1, Math.round((u1 - u0) / modulo)), d = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) { const u = Math.min(u1 - 0.03, Math.max(u0 + 0.03, u0 + i * d)); m.pano(zona, 'marco', u - 0.035, f, u + 0.035, f, y0, y1); }
  m.pano(zona, 'marco', u0, f, u1, f, y1 - 0.06, y1); m.pano(zona, 'marco', u0, f, u1, f, y0, y0 + 0.06);
  if (hojas) { const h = y0 + (y1 - y0) * 0.36, k = y0 + (y1 - y0) * 0.58; m.pano(zona, 'marco', u0, f, u1, f, h, h + 0.06); m.pano(zona, 'marco', u0, f, u1, f, k, k + 0.06); }
}

/** Pretil perimetral en marco local. */
export function pretil(zona, m, u0, v0, u1, v1, y, alto = 0.8, k = 'blanco', g = 0.28) {
  m.caja(zona, k, u0, v0, u1, v0 + g, y, alto); m.caja(zona, k, u0, v1 - g, u1, v1, y, alto);
  m.caja(zona, k, u0, v0 + g, u0 + g, v1 - g, y, alto); m.caja(zona, k, u1 - g, v0 + g, u1, v1 - g, y, alto);
}

/**
 * Andador techado: losa con canto guinda y pares de columnas grises (foto oficial de Instalaciones). eje: polilínea [[x, z]…].
 * Piso de adoquín debajo. `piso` = ancho del piso.
 */
export function andadorTechado(zona, eje, {ancho = 5.6, alto = 3.2, paso = 7, techo = 'terracota', canto = 'guinda', piso = null, huella = true, bancas = false} = {}) {
  for (let i = 1; i < eje.length; i++) {
    const m = marcoEntre(eje[i - 1], eje[i]), L = m.largo, h = ancho / 2;
    m.caja(zona, 'lamina', 0, -h + 0.1, L, h - 0.1, alto, 0.16);
    m.caja(zona, techo, 0.15, -h + 0.35, L - 0.15, h - 0.35, alto + 0.16, 0.12);
    for (const s of [-1, 1]) m.caja(zona, canto, 0, s > 0 ? h - 0.16 : -h, L, s > 0 ? h : -h + 0.16, alto - 0.08, 0.42);
    const n = Math.max(1, Math.round(L / paso));
    for (let k = 0; k <= n; k++) {
      const u = Math.min(L - 0.5, Math.max(0.5, k * L / n));
      for (const s of [-1, 1]) m.caja(zona, 'gris', u - 0.17, s * (h - 0.75) - 0.17, u + 0.17, s * (h - 0.75) + 0.17, 0, alto);
      m.caja(zona, 'gris', u - 0.12, -h + 0.3, u + 0.12, h - 0.3, alto - 0.22, 0.22);
      if (bancas && k < n && k % 2 === 0) { const c = u + L / n / 2; m.caja(zona, 'concreto', c - 1.6, h - 0.95, c + 1.6, h - 0.5, 0, 0.46); }
    }
    if (piso) zona.losa(piso, 0.158, m.rect(-0.2, -h, L + 0.2, h));
    if (huella) zona.huella(m.rect(0, -h, L, h));
  }
}

/** Cubierta ligera blanca a dos aguas por módulos, sobre postes. */
export function lonaModulos(zona, m, u0, v0, u1, v1, {alto = 3.4, cumbrera = 0.9, modulos = 3, k = 'lona'} = {}) {
  const d = (v1 - v0) / modulos;
  for (let i = 0; i < modulos; i++) {
    const a = v0 + i * d + 0.12, b = v0 + (i + 1) * d - 0.12, c = (u0 + u1) / 2, y = alto, yc = alto + cumbrera;
    zona.cuadro(k, m.P3(u0, y, a), m.P3(u0, y, b), m.P3(c, yc, b), m.P3(c, yc, a));
    zona.cuadro(k, m.P3(c, yc, a), m.P3(c, yc, b), m.P3(u1, y, b), m.P3(u1, y, a));
    for (const v of [a, b]) zona.cuadro(k, m.P3(u0, y, v), m.P3(c, yc, v), m.P3(c, yc, v), m.P3(u1, y, v));
    for (const v of [a, b]) for (const u of [u0 + 0.1, u1 - 0.1]) zona.barra('metal', m.P3(u, 0, v), m.P3(u, y, v), 0.12);
    for (const v of [a, b]) zona.barra('metal', m.P3(u0, y, v), m.P3(u1, y, v), 0.08);
  }
}

/** Jardinera cuadrada de borde blanco con árbol podado o arbusto. */
export function jardinera(zona, x, z, lado, {giro = 0, planta = 'higuera', alto = 0.45, borde = 'bordillo'} = {}) {
  const m = marco(x, z, giro), h = lado / 2, g = Math.min(0.35, lado * 0.14);
  m.caja(zona, borde, -h, -h, h, -h + g, 0, alto); m.caja(zona, borde, -h, h - g, h, h, 0, alto);
  m.caja(zona, borde, -h, -h + g, -h + g, h - g, 0, alto); m.caja(zona, borde, h - g, -h + g, h, h - g, 0, alto);
  zona.losa('tierra', alto - 0.08, m.rect(-h + g, -h + g, h - g, h - g));
  zona.huella(m.rect(-h, -h, h, h));
  if (planta === 'higuera') { zona.cilindro('tronco', x, z, 0.16, alto - 0.1, 1.3, 0.12, 6); zona.follaje('arbusto', x, z, lado * 0.36, alto + 0.9, 1.7); }
  if (planta === 'podado') { zona.cilindro('tronco', x, z, 0.12, alto - 0.1, 1.5, 0.1, 6); zona.follaje('arbusto', x, z, 0.85, alto + 1.2, 1.4); }
  if (planta === 'arbusto') zona.follaje('arbusto', x, z, lado * 0.33, alto - 0.1, 0.9);
}

export function banca(zona, x, z, giro, k = 'concreto') { const m = marco(x, z, giro); m.caja(zona, k, -0.9, -0.24, 0.9, 0.24, 0.38, 0.09); for (const u of [-0.65, 0.65]) m.caja(zona, 'gris', u - 0.12, -0.2, u + 0.12, 0.2, 0, 0.38); }

/** Mesa cuadrada de concreto con cuatro bancas. */
export function mesa(zona, x, z, giro = 0) {
  const m = marco(x, z, giro);
  m.caja(zona, 'blanco', -0.75, -0.75, 0.75, 0.75, 0.7, 0.1); m.caja(zona, 'concreto', -0.2, -0.2, 0.2, 0.2, 0, 0.7);
  for (const s of [-1, 1]) { m.caja(zona, 'blanco', -0.7, s * 1.2 - 0.18, 0.7, s * 1.2 + 0.18, 0, 0.44); m.caja(zona, 'blanco', s * 1.2 - 0.18, -0.7, s * 1.2 + 0.18, 0.7, 0, 0.44); }
}

export function jacaranda(zona, x, z, r = 3.6) { zona.cilindro('tronco', x, z, 0.26, 0, 3.4, 0.16, 6); zona.follaje('jacaranda', x, z, r, 2.4, r * 1.35); zona.huella([[x - 1.5, z - 1.5], [x + 1.5, z - 1.5], [x + 1.5, z + 1.5], [x - 1.5, z + 1.5]]); }
export function cipres(zona, x, z, alto = 13, r = 1.7) { zona.cilindro('tronco', x, z, 0.2, 0, 1.2, 0.18, 6); zona.cilindro('cipres', x, z, r * 0.8, 0.8, alto * 0.3, r, 7); zona.cilindro('cipres', x, z, r, 0.8 + alto * 0.3, alto * 0.7 - 0.8, 0.12, 7); zona.huella([[x - 1, z - 1], [x + 1, z - 1], [x + 1, z + 1], [x - 1, z + 1]]); }

/** Farol verde del andador (fotografía de 2013). */
export function farol(zona, x, z) { zona.cilindro('verdeFarol', x, z, 0.07, 0, 3.6, 0.05, 6); zona.domo('luz', x, z, 0.24, 3.6, 0.3, 8); }

/** Mástil de celosía rojo y blanco sobre azotea. */
export function mastil(zona, x, z, base, alto, w = 0.45) {
  const n = Math.max(2, Math.round(alto / 1.8)), d = alto / n;
  for (let i = 0; i < n; i++) {
    const k = i % 2 ? 'blanco' : 'rojo', y0 = base + i * d, y1 = y0 + d;
    const E = [[-1, -1], [1, -1], [0, 1]].map(([a, b]) => [x + a * w / 2, z + b * w / 2]);
    E.forEach((p, j) => { const q = E[(j + 1) % 3]; zona.barra(k, [p[0], y0, p[1]], [p[0], y1, p[1]], 0.07); zona.barra(k, [p[0], y0, p[1]], [q[0], y1, q[1]], 0.05); });
  }
}

/** Escalera recta en marco local, sube hacia +u. */
export function escalera(zona, m, u0, v0, v1, base, alto, k = 'concreto', huella = 0.32) {
  const n = Math.max(2, Math.round(alto / 0.17));
  for (let i = 0; i < n; i++) m.caja(zona, k, u0 + i * huella, v0, u0 + (i + 1) * huella, v1, base, (i + 1) * alto / n);
  return u0 + n * huella;
}

/** Malla ciclónica con postes. */
export function cercaMalla(zona, puntos, alto = 3, paso = 4, k = 'malla') {
  for (let i = 1; i < puntos.length; i++) {
    const m = marcoEntre(puntos[i - 1], puntos[i]), n = Math.max(1, Math.round(m.largo / paso));
    m.pano(zona, k, 0, 0, m.largo, 0, 0.05, alto);
    for (let j = 0; j <= n; j++) zona.barra('metal', m.P3(j * m.largo / n, 0, 0), m.P3(j * m.largo / n, alto, 0), 0.08);
    zona.barra('metal', m.P3(0, alto, 0), m.P3(m.largo, alto, 0), 0.06);
  }
}
