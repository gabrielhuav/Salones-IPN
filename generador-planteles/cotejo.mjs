// Aplica a una maqueta lo que Gabriel anotó en su cotejo XYZ (revision-100-zonas/<cod>/hallazgos-xyz.md).
// construir-maqueta.mjs llama a aplicarCotejo() si existe campus-<slug>/cotejo-xyz.mjs, que exporta:
//   giro         ángulo de los edificios, en radianes: u sigue el giro y v queda 90° a su derecha (con giro 0, u al oriente y v al sur)
//   ajustar(m)   opcional: cambia o quita algo de la maqueta antes de añadir piezas
//   grupos(c)    lista de [id, qué es, piezas] o, con otro giro, [id, qué es, piezas, giro]; c trae las funciones de este archivo, que reciben metros del modelo (x al oriente, z al sur)
// Las piezas son las de detalle-fino.js. Google Maps sólo se miró: lugar, tamaño y altura van a ojo, no medidos.
export const MATERIALES = {
  equipo: {nombre: 'Equipo_azotea', color: '#d9dbd6', roughness: 0.6}, rejilla: {nombre: 'Rejilla_equipo', color: '#5b6266'}, gris: {nombre: 'Lamina_gris', color: '#a3a8a8', roughness: 0.55},
  blanco: {nombre: 'Cubierta_blanca', color: '#efede6', roughness: 0.6}, crema: {nombre: 'Cubierta_crema', color: '#d8cfb6'}, beige: {nombre: 'Cubierta_beige', color: '#c8bda4'}, rojo: {nombre: 'Cubierta_teja', color: '#8a4a3e'}, pardo: {nombre: 'Cubierta_parda', color: '#85766c'},
  tejaClara: {nombre: 'Teja_clara', color: '#b06a4c'}, oscuro: {nombre: 'Pieza_oscura', color: '#3b4043'}, azul: {nombre: 'Lona_azul', color: '#4a72a4'}, azulClaro: {nombre: 'Lamina_azul', color: '#8fa9bd'}, verdeLona: {nombre: 'Lona_verde', color: '#4d8f86'}, naranja: {nombre: 'Lona_naranja', color: '#c9773f'}, morado: {nombre: 'Tono_morado', color: '#7d6b9a'},
  muro: {nombre: 'Muro_claro', color: '#d5d0c3'}, muroCrema: {nombre: 'Muro_crema', color: '#cfc3a6'}, vidrio: {nombre: 'Tragaluz', color: '#5b7683', roughness: 0.25}, domo: {nombre: 'Domo_claro', color: '#e4e9ea', roughness: 0.35},
  poste: {nombre: 'Poste', color: '#8b9194', roughness: 0.5, metalness: 0.3}, panel: {nombre: 'Panel_solar', color: '#1f3350', roughness: 0.3}, palma: {nombre: 'Palapa', color: '#9c7d52'}, tinacoNegro: {nombre: 'Tinaco', color: '#2a2d30'},
  concreto: {nombre: 'plaza_concreto', color: '#bfbbb0', sinSombra: true}, concretoClaro: {nombre: 'plaza_concreto_claro', color: '#d3cfc4', sinSombra: true}, asfalto: {nombre: 'Asfalto_cotejo', color: '#77787a', sinSombra: true}, adoquin: {nombre: 'plaza_adoquin', color: '#ab8474', sinSombra: true},
  tierra: {nombre: 'Tierra_cotejo', color: '#a8957a', sinSombra: true}, tierraRoja: {nombre: 'Tierra_roja', color: '#a4705a', sinSombra: true}, pasto: {nombre: 'Pasto_cotejo', color: '#8fae74', sinSombra: true}, pastoSeco: {nombre: 'Pasto_seco', color: '#b0ab7e', sinSombra: true}, agua: {nombre: 'Agua_oscura', color: '#3f5a52', roughness: 0.2, sinSombra: true},
  raya: {nombre: 'Raya_blanca', color: '#f2f0e8', sinSombra: true}, rayaAmarilla: {nombre: 'Raya_amarilla', color: '#d9b23a', sinSombra: true}, cajonAzul: {nombre: 'Cajon_azul', color: '#2f6fb0', sinSombra: true}, verdeSenal: {nombre: 'Punto_de_reunion', color: '#2f9468', sinSombra: true},
  canchaAzul: {nombre: 'Cancha_azul', color: '#55759c', sinSombra: true}, canchaVerde: {nombre: 'Cancha_verde', color: '#5c8a63', sinSombra: true}, canchaGris: {nombre: 'Cancha_gris', color: '#9d9f9e', sinSombra: true}, canchaRoja: {nombre: 'Cancha_roja', color: '#a8604c', sinSombra: true}, durazno: {nombre: 'Area_durazno', color: '#d49a72', sinSombra: true},
  seto: {nombre: 'Setos', color: '#4f7a45'}, tronco: {nombre: 'Tronco', color: '#76583b'},
};
const rango = (n, f) => Array.from({length: Math.max(0, n)}, (_, i) => f(i));

/** Piezas en el marco local del plantel. Las posiciones entran en metros del modelo. */
function caja(giro, m) {
  const C = Math.cos(giro), S = Math.sin(giro), L = (x, z) => [x * C + z * S, -x * S + z * C], rect = (u, v, a, b) => [[u - a / 2, v - b / 2], [u + a / 2, v - b / 2], [u + a / 2, v + b / 2], [u - a / 2, v + b / 2]];
  const c = {
    L, rango,
    /** Desplaza un punto a metros a lo largo de u y b a lo largo de v. */
    mas: ([x, z], a, b = 0) => [x + a * C - b * S, z + a * S + b * C],
    /** Caja con base en y. a: a lo largo de u; b: a lo largo de v. */
    bloque: ([x, z], y, a, b, h, mat = 'equipo') => [['c', mat, ...L(x, z), y, a, b, h]],
    aire: ([x, z], y, a = 1.8, b = 1.4, h = 1.1) => { const [u, v] = L(x, z); return [['c', 'equipo', u, v, y, a, b, h], ['c', 'rejilla', u, v, y + h, a * 0.62, b * 0.62, 0.05]]; },
    aires: (ps, y, a, b, h) => ps.flatMap(p => c.aire(p, y, a, b, h)),
    ductos: (tramos, y, w = 0.9, h = 0.75, mat = 'equipo') => tramos.flatMap(t => t.slice(1).map((q, i) => { const a = L(...t[i]), b = L(...q); return ['k', mat, a[0], a[1], y + 0.25, b[0], b[1], y + 0.25, w, h]; })),
    domo: ([x, z], y, r = 0.6, mat = 'domo') => { const [u, v] = L(x, z); return [['t', mat, u, v, y, r, r * 0.8, r * 0.35, 12], ['t', mat, u, v, y + r * 0.35, r * 0.8, r * 0.25, r * 0.35, 12]]; },
    domos: (ps, y, r, mat) => ps.flatMap(p => c.domo(p, y, r, mat)),
    /** Fila de n puntos de p a q. */
    fila: (p, q, n) => rango(n, i => { const t = n > 1 ? i / (n - 1) : 0; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }),
    tinaco: ([x, z], y, mat = 'blanco', r = 0.62) => { const [u, v] = L(x, z); return [['c', 'muro', u, v, y, r * 2.3, r * 2.3, 0.4], ['t', mat, u, v, y + 0.4, r, r * 0.95, 1.2, 12], ['t', mat, u, v, y + 1.6, r * 0.6, r * 0.2, 0.2, 12]]; },
    tinacos: (ps, y, mat, r) => ps.flatMap(p => c.tinaco(p, y, mat, r)),
    /** Filas de paneles: n filas desde p, cada dv metros en v, de largo a en u. */
    paneles: ([x, z], y, a, n, dv = 2.6, b = 1.7) => { const [u, v] = L(x, z); return [['c', 'equipo', u, v, y + 0.35, a, b, 0.07, [1, 0, 1, 0, n, dv]], ['c', 'panel', u, v, y + 0.42, a - 0.2, b - 0.15, 0.05, [1, 0, 1, 0, n, dv]], ['c', 'poste', u - a * 0.38, v, y, 0.14, b * 0.8, 0.36, [2, a * 0.76, 1, 0, n, dv]]]; },
    tragaluz: ([x, z], y, a, b, mat = 'vidrio') => { const [u, v] = L(x, z); return [['c', 'equipo', u, v, y, a + 0.3, b + 0.3, 0.3], ['c', mat, u, v, y + 0.3, a, b, 0.12]]; },
    /** Cubierta plana sobre postes. */
    techo: ([x, z], a, b, mat = 'blanco', h = 2.8, y = 0.1) => { const [u, v] = L(x, z), nu = Math.max(2, Math.round(a / 4.5) + 1), nv = Math.max(2, Math.round(b / 5) + 1); return [['c', mat, u, v, y + h, a, b, 0.14], ['c', 'poste', u - a / 2 + 0.2, v - b / 2 + 0.2, y, 0.12, 0.12, h, [nu, (a - 0.4) / (nu - 1), 1, 0, nv, (b - 0.4) / (nv - 1)]]]; },
    /** Cubierta curva (cañón) a lo largo de u, sobre postes. */
    boveda: ([x, z], a, b, mat = 'blanco', h = 3, alto = 1.2, y = 0.1) => { const [u, v] = L(x, z), n = 8, arco = rango(n + 1, i => { const t = Math.PI * i / n; return [v - Math.cos(t) * b / 2, y + h + Math.sin(t) * alto]; }); return [['p', mat, [...arco, ...[...arco].reverse().map(([p, q]) => [p, q - 0.12])], u - a / 2, u + a / 2], ['c', 'poste', u - a / 2 + 0.2, v - b / 2 + 0.1, y, 0.14, 0.14, h, [Math.max(2, Math.round(a / 5) + 1), (a - 0.4) / (Math.max(2, Math.round(a / 5) + 1) - 1), 1, 0, 2, b - 0.2]]]; },
    /** Velaria: lona de cuatro puntas con el centro alto. */
    velaria: ([x, z], a, b = a, mat = 'blanco', h = 3, y = 0.1) => { const [u, v] = L(x, z), g = 1.6; return [['p', mat, [[v - b / 2, y + h], [v, y + h + g], [v + b / 2, y + h], [v + b / 2, y + h - 0.08], [v, y + h + g - 0.1], [v - b / 2, y + h - 0.08]], u - a / 2, u + a / 2], ['c', 'poste', u - a / 2 + 0.12, v - b / 2 + 0.12, y, 0.14, 0.14, h, [2, a - 0.24, 1, 0, 2, b - 0.24]]]; },
    /** Carpa cuadrada de cuatro aguas. */
    carpa: ([x, z], lado = 3, mat = 'blanco', h = 2.5, y = 0.1) => { const [u, v] = L(x, z), k = lado / 2, P = [[-k, -k], [k, -k], [k, k], [-k, k]]; return [...P.map(([p, q], i) => { const [r, s] = P[(i + 1) % 4]; return ['k', mat, u + p, v + q, y + h - 0.2, u + r, v + s, y + h - 0.2, 0.05, 0.25]; }), ['p', mat, [[v - k, y + h], [v, y + h + lado * 0.28], [v + k, y + h]], u - k, u + k], ['c', 'poste', u - k + 0.08, v - k + 0.08, y, 0.08, 0.08, h, [2, lado - 0.16, 1, 0, 2, lado - 0.16]]]; },
    carpas: (ps, lado, mat, h) => ps.flatMap(p => c.carpa(p, lado, mat, h)),
    sombrilla: ([x, z], r = 1.4, mat = 'blanco') => { const [u, v] = L(x, z); return [['t', 'poste', u, v, 0.1, 0.05, 0.05, 2.3, 6], ['t', mat, u, v, 2.3, r, 0.05, 0.5, 10], ['t', 'muro', u, v, 0.72, 0.5, 0.5, 0.07, 10]]; },
    sombrillas: (ps, r, mat) => ps.flatMap(p => c.sombrilla(p, r, mat)),
    palapa: ([x, z], r = 2) => { const [u, v] = L(x, z); return [['t', 'tronco', u, v, 0.1, 0.12, 0.1, 2.3, 7], ['t', 'palma', u, v, 2.1, r, 0.06, 1.3, 10], ['t', 'muro', u, v, 0.7, 0.6, 0.6, 0.08, 10]]; },
    /** Construcción baja: muros, techo plano o de cuatro aguas y puerta. */
    caseta: ([x, z], a = 2.6, b = 2.6, {techo = 'blanco', muro = 'muro', h = 2.6, aguas = 0, y = 0.1} = {}) => { const [u, v] = L(x, z); return [['c', muro, u, v, y, a - 0.3, b - 0.3, h], ['c', techo, u, v, y + h, a, b, 0.16], ['q', 'oscuro', u, v + b / 2 - 0.13, y, 0.9, 2.05, 1], ...(a > 4 ? [['q', 'vidrio', u + a * 0.27, v + b / 2 - 0.13, y + 1.1, Math.min(2, a * 0.28), 0.9, 1], ['q', 'vidrio', u - a * 0.27, v + b / 2 - 0.13, y + 1.1, Math.min(2, a * 0.28), 0.9, 1]] : []), ...(aguas ? [['p', techo, [[v - b / 2, y + h + 0.16], [v, y + h + 0.16 + aguas], [v + b / 2, y + h + 0.16]], u - a / 2, u + a / 2]] : [])]; },
    /** Suelo plano: rectángulo o polígono en metros del modelo. */
    piso: ([x, z], a, b, mat = 'concreto', y = 0.14) => [['s', mat, rect(...L(x, z), a, b), y, 0]],
    suelo: (pts, mat = 'concreto', y = 0.14) => [['s', mat, pts.map(p => L(...p)), y, 0]],
    disco: ([x, z], r, mat = 'concretoClaro', y = 0.16, alto = 0) => { const [u, v] = L(x, z); return alto ? [['t', mat, u, v, y, r, r, alto, 24]] : [['s', mat, rango(24, i => [u + Math.cos(i * Math.PI / 12) * r, v + Math.sin(i * Math.PI / 12) * r]), y, 0]]; },
    senda: (pts, ancho = 2.4, mat = 'concreto', y = 0.15) => [['w', mat, pts.map(p => L(...p)), ancho, y]],
    /** Contorno pintado o murete delgado. */
    linea: (pts, mat = 'raya', w = 0.12, y = 0.18) => pts.slice(1).map((q, i) => { const a = L(...pts[i]), b = L(...q); return ['w', mat, [a, b], w, y]; }),
    borde: ([x, z], a, b, mat = 'raya', w = 0.12, y = 0.18) => { const [u, v] = L(x, z); return [['c', mat, u, v - b / 2, y, a, w, 0.012, [1, 0, 1, 0, 2, b]], ['c', mat, u - a / 2, v, y, w, b, 0.012, [2, a]]]; },
    /** Punto de reunión: círculo verde con cruz blanca. */
    reunion: ([x, z], r = 1.4, y = 0.17) => { const [u, v] = L(x, z); return [...c.disco([x, z], r, 'verdeSenal', y), ['c', 'raya', u, v, y, r * 1.3, r * 0.28, 0.012], ['c', 'raya', u, v, y, r * 0.28, r * 1.3, 0.013]]; },
    /** Cancha de basquetbol con a a lo largo de u: piso, borde, centro, áreas y tableros. */
    basquet: ([x, z], a = 28, b = 15, {piso = 'canchaGris', area = null, y = 0.17, tableros = true} = {}) => { const [u, v] = L(x, z), s = [['s', piso, rect(u, v, a + 2, b + 2), y - 0.02, 0], ...c.borde([x, z], a, b, 'raya', 0.1, y), ['c', 'raya', u, v, y, 0.1, b, 0.012], ...rango(16, i => { const t = i * Math.PI / 8, w = t + Math.PI / 8; return ['w', 'raya', [[u + Math.cos(t) * 1.8, v + Math.sin(t) * 1.8], [u + Math.cos(w) * 1.8, v + Math.sin(w) * 1.8]], 0.1, y + 0.012]; })]; for (const e of [-1, 1]) { if (area) s.push(['s', area, rect(u + e * (a / 2 - 2.9), v, 5.8, 4.9), y - 0.008, 0]); s.push(['c', 'raya', u + e * (a / 2 - 5.8), v, y, 0.1, 4.9, 0.012], ['c', 'raya', u + e * (a / 2 - 2.9), v - 2.45, y, 5.8, 0.1, 0.012, [1, 0, 1, 0, 2, 4.9]]); if (tableros) s.push(['c', 'poste', u + e * (a / 2 + 0.6), v, 0.1, 0.16, 0.16, 3.4], ['c', 'blanco', u + e * (a / 2 - 0.5), v, 2.9, 0.08, 1.8, 1.05], ['c', 'poste', u + e * (a / 2 + 0.05), v, 3.2, 1.1, 0.1, 0.1]); } return s; },
    porterias: ([x, z], a, w = 5, eje = 'u') => { const [u, v] = L(x, z); return [-1, 1].flatMap(e => (eje === 'u' ? [['c', 'blanco', u + e * a / 2, v - w / 2, 0.1, 0.12, 0.12, 2.2, [1, 0, 1, 0, 2, w]], ['c', 'blanco', u + e * a / 2, v, 2.3, 0.12, w + 0.12, 0.12]] : [['c', 'blanco', u - w / 2, v + e * a / 2, 0.1, 0.12, 0.12, 2.2, [2, w]], ['c', 'blanco', u, v + e * a / 2, 2.3, w + 0.12, 0.12, 0.12]])); },
    /** n cajones de p hacia u (o v), con sus rayas; `autos` recibe los que se ocupan. */
    cajones: ([x, z], n, {eje = 'u', paso = 2.6, largo = 5, mat = 'raya', ocupa = 0.7, y = 0.17, azules = 0, inclina = 0} = {}) => {
      const [u, v] = L(x, z), s = [], k = Math.tan(inclina) * largo / 2;
      for (let i = 0; i <= n; i++) s.push(eje === 'u' ? ['w', mat, [[u + i * paso - k, v - largo / 2], [u + i * paso + k, v + largo / 2]], 0.11, y] : ['w', mat, [[u - largo / 2, v + i * paso - k], [u + largo / 2, v + i * paso + k]], 0.11, y]);
      for (let i = 0; i < azules; i++) s.push(['c', 'cajonAzul', eje === 'u' ? u + (i + 0.5) * paso : u, eje === 'u' ? v : v + (i + 0.5) * paso, y - 0.012, eje === 'u' ? paso - 0.2 : largo, eje === 'u' ? largo : paso - 0.2, 0.014]);
      for (let i = azules; i < n; i++) if ((i * 7 + n * 3) % 10 < ocupa * 10) { const a = eje === 'u' ? u + (i + 0.5) * paso : u, b = eje === 'u' ? v : v + (i + 0.5) * paso; c.autos.push([+(a * C - b * S).toFixed(2), +(a * S + b * C).toFixed(2), +(giro + (eje === 'u' ? Math.PI / 2 - inclina : inclina)).toFixed(3), (i * 5 + n) % 10]); }
      return s;
    },
    /** Autos sueltos sin cajón pintado: [x, z] a lo largo de una fila. */
    autosEn: (ps, eje = 'v') => { ps.forEach(([x, z], i) => c.autos.push([+x.toFixed(2), +z.toFixed(2), +(giro + (eje === 'u' ? 0 : Math.PI / 2)).toFixed(3), (i * 7 + 3) % 10])); return []; },
    /** Auto sencillo hecho con piezas, para los planteles con motor propio, que no llevan la lista de autos del generador. */
    auto: ([x, z], eje = 'u', mat = 'blanco') => { const [u, v] = L(x, z), k = (a, b) => (eje === 'u' ? [a, b] : [b, a]); return [['c', mat, u, v, 0.45, ...k(4.2, 1.72), 0.55], ['c', 'oscuro', u, v, 1, ...k(2.3, 1.5), 0.48], ['c', 'oscuro', u, v, 0.12, ...k(3.3, 1.76), 0.33]]; },
    seto: (pts, w = 0.8, h = 0.8) => pts.slice(1).map((q, i) => { const a = L(...pts[i]), b = L(...q); return ['k', 'seto', a[0], a[1], 0.1, b[0], b[1], 0.1, w, h]; }),
    /** Autobús o camión visto en un patio. */
    autobus: ([x, z], eje = 'u', mat = 'blanco') => { const [u, v] = L(x, z), [a, b] = eje === 'u' ? [10.5, 2.5] : [2.5, 10.5]; return [['c', mat, u, v, 0.55, a, b, 2.6], ['c', 'vidrio', u, v, 1.7, a + 0.04, b + 0.04, 0.8], ['c', 'oscuro', u, v, 0.1, a * 0.8, b * 0.96, 0.5]]; },
    /** Copas nuevas: [x, z, radio]. */
    arboles: ps => { c.copas.push(...ps); return []; },
    /** Más copas dentro de un polígono, en malla desplazada; salta edificios, límites, caminos y árboles que ya están. */
    arboleda: (poly, paso = 6.5, r = 2.7) => {
      const X = poly.map(p => p[0]), Z = poly.map(p => p[1]), e = m.entorno, hay = [...m.arboles, ...(e.arbolesObservados ?? []), ...(e.arbolesIlustrativos ?? []), ...(e.arbolesCroquis ?? [])].map(a => [a.x ?? a[0], a.z ?? a[1]]);
      const orilla = (p, q, d) => q.some((b, i) => lejos(p, b, q[(i + 1) % q.length]) < d);
      for (let i = 0, z = Math.min(...Z); z <= Math.max(...Z); z += paso, i++) for (let j = 0, x = Math.min(...X); x <= Math.max(...X); x += paso, j++) {
        const k = Math.sin(i * 12.9 + j * 78.2) * 43758.5, f = k - Math.floor(k), p = [+(x + (i % 2) * paso / 2 + (f - 0.5) * paso * 0.6).toFixed(2), +(z + ((f * 7) % 1 - 0.5) * paso * 0.6).toFixed(2)];
        if (!dentro(p, poly) || !m.predio.some(a => dentro(p, a) && !orilla(p, a, 1.2))) continue;
        if (m.edificios.some(q => q.poligonos.some(g => dentro(p, g.exterior) || orilla(p, g.exterior, 1.6)))) continue;
        if ([...hay, ...c.copas].some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < paso * 0.62) || m.caminos.some(w => w.puntos.slice(1).some((q, n) => lejos(p, w.puntos[n], q) < 2.2))) continue;
        c.copas.push([...p, +(r * (0.8 + f * 0.45)).toFixed(2)]);
      }
      return [];
    },
    /** Rectángulo de un edificio: centro, largo L por el eje u del giro, ancho W por v y at(a, b) para ir a un punto con a y b de -1 a 1. */
    ed: id => { const e = m.edificios.find(q => q.id === id); if (!e) throw new Error(`cotejo ${m.unidad.slug}: no existe ${id}`); const P = e.poligonos.flatMap(q => q.exterior.map(p => L(...p))), U = P.map(p => p[0]), V = P.map(p => p[1]), u = (Math.min(...U) + Math.max(...U)) / 2, v = (Math.min(...V) + Math.max(...V)) / 2, l = Math.max(...U) - Math.min(...U), w = Math.max(...V) - Math.min(...V), at = (a, b, du = 0, dv = 0) => { const p = u + a * l / 2 + du, q = v + b * w / 2 + dv; return [p * C - q * S, p * S + q * C]; }; return {L: l, W: w, at, centro: at(0, 0)}; },
    /** Retícula de juntas recortada a un polígono. */
    cuadricula: (pts, paso = 4, mat = 'concretoClaro', w = 0.18, y = 0.17) => { const P = pts.map(p => L(...p)), s = []; for (const k of [0, 1]) { const a0 = Math.min(...P.map(p => p[k])), a1 = Math.max(...P.map(p => p[k])); for (let a = a0 + paso / 2; a < a1; a += paso) { const X = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[k] > a) !== (q[k] > a)) X.push(p[1 - k] + (q[1 - k] - p[1 - k]) * (a - p[k]) / (q[k] - p[k])); }); X.sort((x, z) => x - z); for (let i = 0; i + 1 < X.length; i += 2) s.push(['w', mat, k ? [[X[i], a], [X[i + 1], a]] : [[a, X[i]], [a, X[i + 1]]], w, y + k * 0.004]); } } return s; },
    /** Tanque cilíndrico acostado de p a q. */
    tanque: (p, q, r = 1.1, y = 0.4, mat = 'blanco') => { const a = L(...p), b = L(...q); return [[2, 1.4], [1.4, 2], [1.8, 1.8]].map(([w, h]) => ['k', mat, ...a, y + r, ...b, y + r, w * r, h * r]).concat([['c', 'muro', ...L((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), 0.1, r * 1.6, r * 1.6, y]]); },
    /** Cerca de postes con alambre. */
    cerca: (pts, alto = 1.8, mat = 'poste') => pts.slice(1).flatMap((q, i) => { const p = pts[i], n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3) + 1); return [...c.fila(p, q, n).flatMap(z => c.bloque(z, 0.1, 0.1, 0.1, alto, mat)), ...[0.6, 1].flatMap(f => { const a = L(...p), b = L(...q); return [['k', mat, a[0], a[1], alto * f, b[0], b[1], alto * f, 0.03, 0.03]]; })]; }),
    /** Las mismas funciones con otro giro; el grupo lleva ese giro como cuarto valor: [id, qué, piezas, giro]. */
    con: g => Object.assign(caja(g, m), {autos: c.autos, copas: c.copas}),
    autos: [], copas: [],
  };
  return c;
}

const dentro = ([x, z], a) => { let v = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > z) !== (a[j][1] > z) && x < (a[j][0] - a[i][0]) * (z - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) v = !v; return v; };
const lejos = ([x, z], [a, b], [d, e]) => { const l = (d - a) ** 2 + (e - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (d - a) + (z - b) * (e - b)) / l)) : 0; return Math.hypot(x - a - t * (d - a), z - b - t * (e - b)); };
const redondo = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(redondo) : v);

export function aplicarCotejo(maqueta, {giro = 0, ajustar, grupos}) {
  ajustar?.(maqueta);
  const c = caja(giro, maqueta), lista = grupos?.(c) ?? [], usados = new Set(), ent = maqueta.entorno;
  const salida = lista.filter(([, , piezas]) => piezas.length).map(([id, que, piezas, g = giro]) => { for (const p of piezas) if (p[0] !== 'r') { if (!MATERIALES[p[1]]) throw new Error(`cotejo ${maqueta.unidad.slug}: falta el material ${p[1]} en ${id}`); usados.add(p[1]); } return {id: 'cotejo-' + id, clase: 'observado', fuente: 'Cotejo XYZ de Gabriel, 30 dic 2026; lugar y tamaño a ojo', que, zonas: [], marco: [0, 0, Math.round(g * 1e5) / 1e5], piezas: piezas.map(redondo)}; });
  const ids = salida.map(g => g.id), rep = ids.find((x, i) => ids.indexOf(x) !== i); if (rep) throw new Error(`cotejo ${maqueta.unidad.slug}: grupo repetido ${rep}`);
  if (salida.length) maqueta.cotejo = {nota: 'Lo que Gabriel anotó en su cotejo XYZ del 30 de diciembre de 2026.', cuerpoPropio: [], materiales: Object.fromEntries(Object.entries(MATERIALES).filter(([k]) => usados.has(k))), grupos: salida};
  if (c.autos.length) (ent.vida ??= {autos: [], personas: []}).autos.push(...c.autos);
  if (c.copas.length) {
    const casa = p => maqueta.edificios.find(e => e.poligonos.some(q => dentro(p, q.exterior) && !q.interiores.some(h => dentro(p, h))));
    for (const p of c.copas) { if (!maqueta.predio.some(a => dentro(p, a))) throw new Error(`cotejo ${maqueta.unidad.slug}: árbol fuera del predio en ${p}`); if (casa(p)) throw new Error(`cotejo ${maqueta.unidad.slug}: árbol dentro de ${casa(p).id} en ${p}`); }
    ent.arbolesCotejo = c.copas; // aparte de arbolesObservados, que sólo lleva copas medidas
  }
}
/** Quita los árboles que caen dentro de un polígono. */
export function despejar(maqueta, poligono) {
  const e = maqueta.entorno, fuera = p => !dentro([p.x ?? p[0], p.z ?? p[1]], poligono);
  for (const k of ['arbolesObservados', 'arbolesIlustrativos', 'arbolesCroquis', 'arbolesCotejo']) if (e[k]) e[k] = e[k].filter(fuera);
  maqueta.arboles = maqueta.arboles.filter(fuera);
}
/** Quita los autos que caen dentro de un polígono. */
export const quitarAutos = (maqueta, poligono) => { const v = maqueta.entorno.vida; if (v) v.autos = v.autos.filter(p => !dentro(p, poligono)); };
/** Inclina las rayas de cajón de los estacionamientos cuyo identificador cumple `cual`, y los autos que hay en ellos. */
export function inclinarCajones(maqueta, cual, delta) {
  const giros = [];
  for (const c of maqueta.entorno.cajones ?? []) if (cual.test(c.osm)) {
    c.rayas = c.rayas.map(r => { const [a, b, d, e] = r, l = Math.hypot(d - a, e - b); if (l > 7) return r; const m = [(a + d) / 2, (b + e) / 2], g = Math.atan2(e - b, d - a) + delta, u = [Math.cos(g) * l / 2, Math.sin(g) * l / 2]; return [m[0] - u[0], m[1] - u[1], m[0] + u[0], m[1] + u[1]].map(v => Math.round(v * 100) / 100); });
    c.plazas = c.plazas.map(([x, z, g]) => { giros.push([x, z]); return [x, z, Math.round((g + delta) * 1e4) / 1e4]; });
  }
  for (const a of maqueta.entorno.vida?.autos ?? []) if (giros.some(([x, z]) => Math.hypot(a[0] - x, a[1] - z) < 0.8)) a[2] = Math.round((a[2] + delta) * 1e3) / 1e3;
}
/** Quita grupos del detalle fino cuyo identificador cumple `cual`. */
export function quitarGrupos(maqueta, cual) {
  const g = maqueta.detalleFino?.grupos ?? [], n = g.length;
  if (maqueta.detalleFino) maqueta.detalleFino.grupos = g.filter(q => !cual.test(q.id));
  if (n === (maqueta.detalleFino?.grupos.length ?? 0)) throw new Error(`cotejo ${maqueta.unidad.slug}: ningún grupo cumple ${cual}`);
}
/** Cambia el color de las superficies y pisos propios cuyo identificador cumple `cual`. */
export function tono(maqueta, cual, color) {
  let n = 0;
  const ver = (v, s) => { if (Array.isArray(v)) v.forEach(q => ver(q, s)); else if (v && typeof v === 'object') { if (cual.test(v.osm ?? v.id ?? '') && (s || v.color)) { v.color = color; n++; } Object.entries(v).forEach(([k, q]) => ver(q, k === 'superficies')); } };
  ver(maqueta, false);
  if (!n) throw new Error(`cotejo ${maqueta.unidad.slug}: ninguna superficie cumple ${cual}`);
}
/** Piezas de una zona del detalle propio (entorno.detallePropio.zonas): material → {tipo: datos}. */
export const piezasZona = (maqueta, numero) => { const z = maqueta.entorno.detallePropio.zonas.find(q => q.numero === numero); if (!z) throw new Error(`cotejo ${maqueta.unidad.slug}: no hay zona ${numero}`); return z.piezas; };
/** Corre todas las piezas de una zona dx, dz metros. En «q» y «v» los puntos son x,y,z; en los demás tipos la pieza empieza con x,z. */
export function correrZona(maqueta, numero, dx, dz) {
  const n = v => Math.round(v * 100) / 100;
  for (const t of Object.values(piezasZona(maqueta, numero))) for (const [k, s] of Object.entries(t)) {
    if (typeof s === 'string') t[k] = s.split(';').map(p => { const v = p.split(',').map(Number); if (k === 'q' || k === 'v') for (let i = 0; i + 2 < v.length; i += 3) { v[i] = n(v[i] + dx); v[i + 2] = n(v[i + 2] + dz); } else { v[0] = n(v[0] + dx); v[1] = n(v[1] + dz); } return v.join(','); }).join(';');
    else for (const p of s) { p.e = p.e.map(([x, z]) => [n(x + dx), n(z + dz)]); if (p.h) p.h = p.h.map(a => a.map(([x, z]) => [n(x + dx), n(z + dz)])); }
  }
}
