// Lápiz de piezas para arquitectura.mjs: junta cajas, barras, prismas, mallas y letreros por grupo y material, en metros del modelo
// (x al este, z al sur, y hacia arriba). La escena (generador-planteles/escena.js, piezasPropias) las convierte en mallas.
const r2 = v => Math.round(v * 100) / 100;
const r3 = v => Math.round(v * 1000) / 1000;

export function crearLapiz(materiales) {
  const grupos = new Map();
  let actual = null;
  const cubeta = (mat, tipo) => {
    if (!materiales[mat]) throw new Error(`Material desconocido: ${mat}`);
    const m = (actual.piezas[mat] ??= {});
    return (m[tipo] ??= []);
  };
  const L = {
    /** Empieza (o retoma) un grupo. edificio: id de la construcción a la que pertenece. */
    grupo(id, datos = {}) {
      if (!grupos.has(id)) grupos.set(id, {id, ...datos, piezas: {}});
      actual = grupos.get(id);
      return L;
    },
    /** Caja con su lado `ancho` sobre la dirección `giro`. */
    caja(mat, x, z, ancho, fondo, base, alto, giro = 0) { cubeta(mat, 'c').push([r2(x), r2(z), r2(ancho), r2(fondo), r2(base), r2(alto), r3(giro)]); },
    /** Barra recta entre dos puntos 3D, de sección ancho × alto. */
    barra(mat, a, b, ancho = 0.08, alto = ancho) { cubeta(mat, 'b').push([...a, ...b].map(r2).concat(r2(ancho), r2(alto))); },
    poli(mat, puntos, ancho, alto) { for (let i = 1; i < puntos.length; i++) L.barra(mat, puntos[i - 1], puntos[i], ancho, alto); },
    /** Lámina vertical de dos caras entre (x1, z1) y (x2, z2). */
    lamina(mat, x1, z1, x2, z2, y0, y1) { cubeta(mat, 'q').push([x1, z1, x2, z2, y0, y1].map(r2)); },
    cilindro(mat, x, z, r0, r1, base, alto, lados = 12) { cubeta(mat, 'k').push([r2(x), r2(z), r2(r0), r2(r1), r2(base), r2(alto), lados]); },
    /** Prisma de planta `anillo` [[x, z]…]: la tapa usa `tapa` y los lados `mat`. */
    prisma(mat, tapa, anillo, base, alto) { cubeta(mat, 'p').push({a: anillo.map(p => p.map(r2)), y: r2(base), h: r2(alto), t: tapa}); },
    losa(mat, anillo, y) { cubeta(mat, 's').push({a: anillo.map(p => p.map(r2)), y: r3(y)}); },
    /** Malla libre: vértices [[x, y, z]…] y triángulos [[a, b, c]…]. suave: normales compartidas. */
    malla(mat, vertices, caras, suave = false) { cubeta(mat, 'm').push({v: vertices.flat().map(r2), i: caras.flat(), ...(suave ? {s: 1} : {})}); },
    /** Polígono plano convexo en 3D (abanico). hacia: rumbo de su normal; sin él, hacia arriba. */
    plano(mat, puntos, hacia = [0, 1, 0]) {
      const [a, b, c] = [puntos[0], puntos[1], puntos.at(-1)], e = [0, 1, 2].map(i => b[i] - a[i]), f = [0, 1, 2].map(i => c[i] - a[i]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      if (n[0] * hacia[0] + n[1] * hacia[1] + n[2] * hacia[2] < 0) puntos = [...puntos].reverse();
      L.malla(mat, puntos, puntos.slice(2).map((_, k) => [0, k + 1, k + 2]));
    },
    /** Superficie reglada entre secciones de igual número de puntos. */
    piel(mat, secciones, {cerrada = true, suave = true, tapas = false} = {}) {
      const n = secciones[0].length, v = secciones.flat(), f = [];
      // Sentido de las caras: hacia fuera del centro de la pieza.
      const cen = [0, 1, 2].map(i => v.reduce((q, p) => q + p[i], 0) / v.length);
      let signo = 0;
      for (let k = 1; k < secciones.length; k++) for (let j = 0; j < (cerrada ? n : n - 1); j++) {
        const a = (k - 1) * n + j, b = (k - 1) * n + (j + 1) % n, c = k * n + j, d = k * n + (j + 1) % n;
        f.push([a, b, d], [a, d, c]);
        const [p, q, t] = [v[a], v[b], v[c]], e = [0, 1, 2].map(i => q[i] - p[i]), g = [0, 1, 2].map(i => t[i] - p[i]);
        signo += (e[1] * g[2] - e[2] * g[1]) * (p[0] - cen[0]) + (e[2] * g[0] - e[0] * g[2]) * (p[1] - cen[1]) + (e[0] * g[1] - e[1] * g[0]) * (p[2] - cen[2]);
      }
      if (signo < 0) for (const t of f) t.reverse();
      L.malla(mat, v, f, suave);
      if (tapas) for (const s of [secciones[0], secciones.at(-1)]) L.plano(mat, s, [0, 1, 2].map(i => s.reduce((q, p) => q + p[i], 0) / s.length - cen[i]));
    },
    tubo(mat, a, b, r, n = 12, tapas = true) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = d.map(q => q / l);
      const e = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const p = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], lp = Math.hypot(...p), P = p.map(q => q / lp);
      const Q = [u[1] * P[2] - u[2] * P[1], u[2] * P[0] - u[0] * P[2], u[0] * P[1] - u[1] * P[0]];
      const aro = (c, rr) => Array.from({length: n}, (_, k) => { const t = k / n * Math.PI * 2; return [0, 1, 2].map(i => c[i] + rr * (Math.cos(t) * P[i] + Math.sin(t) * Q[i])); });
      const [r0, r1] = Array.isArray(r) ? r : [r, r];
      L.piel(mat, [aro(a, r0), aro(b, r1)], {tapas});
    },
    texto(texto, x, y, z, ancho, normal, color = '#f3efe4') { (actual.textos ??= []).push({texto, x: r2(x), y: r2(y), z: r2(z), ancho: r2(ancho), n: normal.map(r3), color}); },
    lista: () => [...grupos.values()].filter(g => Object.keys(g.piezas).length || g.textos),
  };

  /**
   * Fachada de P a Q. t: metros desde P; d: metros hacia fuera (negativo, hacia dentro); y: altura.
   * `dentro` es un punto del interior de la construcción y fija hacia dónde es «fuera».
   */
  L.cara = (P, Q, dentro) => {
    const largo = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ux = (Q[0] - P[0]) / largo, uz = (Q[1] - P[1]) / largo;
    let nx = uz, nz = -ux;
    if ((dentro[0] - P[0]) * nx + (dentro[1] - P[1]) * nz > 0) { nx = -nx; nz = -nz; }
    const giro = Math.atan2(uz, ux);
    const F = {
      largo, giro, n: [nx, nz], u: [ux, uz],
      p: (t, d = 0) => [P[0] + ux * t + nx * d, P[1] + uz * t + nz * d],
      p3: (t, y, d = 0) => { const [x, z] = F.p(t, d); return [x, y, z]; },
      caja(mat, t0, t1, y0, y1, d0, d1) { const [x, z] = F.p((t0 + t1) / 2, (d0 + d1) / 2); L.caja(mat, x, z, Math.abs(t1 - t0), Math.abs(d1 - d0), y0, y1 - y0, giro); },
      lamina(mat, t0, t1, y0, y1, d = 0.03) { const [a, b] = ux * nz - uz * nx > 0 ? [t0, t1] : [t1, t0]; L.lamina(mat, ...F.p(a, d), ...F.p(b, d), y0, y1); },
      plano(mat, pts, d = 0) { L.plano(mat, pts.map(([t, y]) => F.p3(t, y, d)), [nx, 0, nz]); },
      barra(mat, a, b, ancho, alto) { L.barra(mat, F.p3(...a), F.p3(...b), ancho, alto); },
      /** Banda de ventana corrida con cancelería: vidrio, marco y montantes cada `paso`. */
      ventanal(t0, t1, y0, y1, {d = 0.02, paso = 1.6, vidrio = 'vidrio', marco = 'canceleria', travesano = null} = {}) {
        F.lamina(vidrio, t0, t1, y0, y1, d + 0.02);
        F.caja(marco, t0, t1, y0 - 0.05, y0 + 0.03, d, d + 0.09); F.caja(marco, t0, t1, y1 - 0.03, y1 + 0.05, d, d + 0.09);
        const n = Math.max(1, Math.round((t1 - t0) / paso));
        for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; F.lamina(marco, t - 0.035, t + 0.035, y0, y1, d + 0.05); }
        if (travesano) F.lamina(marco, t0, t1, travesano - 0.03, travesano + 0.03, d + 0.05);
      },
      puerta(t, ancho, alto, {d = 0.03, mat = 'puerta', hojas = 2} = {}) {
        F.lamina(mat, t - ancho / 2, t + ancho / 2, 0.15, alto, d + 0.03);
        F.caja('canceleria', t - ancho / 2 - 0.06, t + ancho / 2 + 0.06, alto, alto + 0.08, d, d + 0.1);
        for (let k = 0; k <= hojas; k++) { const q = t - ancho / 2 + ancho * k / hojas; F.lamina('canceleria', q - 0.04, q + 0.04, 0.15, alto, d + 0.06); }
      },
      /** Barandal metálico de tubos entre t0 y t1. */
      barandal(mat, t0, t1, y, d, {alto = 1, paso = 1.5, tubos = 3} = {}) {
        const n = Math.max(1, Math.round((t1 - t0) / paso));
        for (let k = 0; k <= n; k++) { const t = t0 + (t1 - t0) * k / n; F.barra(mat, [t, y, d], [t, y + alto, d], 0.05); }
        for (let k = 1; k <= tubos; k++) F.barra(mat, [t0, y + alto * k / tubos, d], [t1, y + alto * k / tubos, d], 0.045);
      },
    };
    return F;
  };
  return L;
}
