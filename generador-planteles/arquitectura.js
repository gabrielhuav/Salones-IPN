// Arquitectura propia de un plantel, descrita con datos en campus-<slug>/arquitectura.json.
// escena.js la usa cuando la maqueta trae `entorno.arquitectura`; los planteles sin ese archivo se dibujan igual que antes.
//   · edificios: cuerpo por ID (cintas de ventana, muros ciegos, pilotis, bóvedas, hojas plegadas) en lugar del prisma genérico.
//   · piezas: pasos a cubierto, pavimentos, canchas, cajones, senderos, antena, macetas…
// Metros, con +x al este, +z al sur y altura en y. En el marco de cada edificio, +u va al este (o al sur) y +v al sur (o al oeste).
import * as THREE from 'three';

const LADOS = ['n', 's', 'e', 'o'];

/** Marco local de una huella: eje u por su arista más larga, centro, largo (en u) y ancho (en v). */
export function marco(anillo) {
  let mayor = 0, ux = 1, uz = 0;
  for (let i = 0; i < anillo.length; i++) {
    const [ax, az] = anillo[i], [bx, bz] = anillo[(i + 1) % anillo.length], l = Math.hypot(bx - ax, bz - az);
    if (l > mayor) { mayor = l; ux = (bx - ax) / l; uz = (bz - az) / l; }
  }
  if (Math.abs(ux) >= Math.abs(uz) ? ux < 0 : uz < 0) { ux = -ux; uz = -uz; }
  const us = anillo.map(([x, z]) => x * ux + z * uz), vs = anillo.map(([x, z]) => -x * uz + z * ux);
  const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  const c = [cu * ux - cv * uz, cu * uz + cv * ux];
  return {c, ux, uz, giro: Math.atan2(uz, ux), L: u1 - u0, W: v1 - v0, P: (u, v) => [c[0] + u * ux - v * uz, c[1] + u * uz + v * ux]};
}

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/** h: utilerías de escena.js (cajas, cajasColor, cilindros, malla, muro, losa, prisma, cintas, material, tonoAzotea, dentro). */
export function crearArquitectura(h) {
  const {cajas, cajasColor, cilindros, malla, muro, losa, prisma, cintas, material, tonoAzotea, dentro} = h;
  const DOBLE = {extra: {side: THREE.DoubleSide}};
  const VIDRIO = {sombra: false, extra: {roughness: 0.35, side: THREE.DoubleSide}};

  /** Caja en el marco de un edificio: centro (u, v), medidas du × dv y de y0 a y1. */
  const caja = (m, u, v, du, dv, y0, y1, color) => { const [x, z] = m.P(u, v); return {x, z, ancho: du, fondo: dv, base: y0, alto: y1 - y0, giro: m.giro, ...(color ? {color} : {})}; };
  /** Caja sobre un lado del rectángulo L × W. t: posición a lo largo del lado; sale: cuánto queda por fuera del paño. */
  const enLado = (m, L, W, lado, t, largo, grueso, y0, y1, sale = 0) => {
    const s = lado === 'n' || lado === 'o' ? -1 : 1;
    return lado === 'n' || lado === 's' ? caja(m, t, s * (W / 2 - grueso / 2 + sale), largo, grueso, y0, y1) : caja(m, s * (L / 2 - grueso / 2 + sale), t, grueso, largo, y0, y1);
  };
  const anilloDe = (m, L, W, cu = 0, cv = 0) => [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]].map(([u, v]) => m.P(u + cu, v + cv));
  const poner = (g, lista, color, nombre, op) => { if (lista.length) g.add(malla(cajas(lista), color, nombre, op)); };

  /**
   * Cuerpo rectangular por niveles: antepechos corridos, cinta de ventana con cancelería y, en los lados ciegos, muro entero.
   * s: {base, niveles, entrepiso, lados: {n,s,e,o: 'cinta'|'ciego'|{ciegoHasta}}, muro, remate, remate2, sill, modulo}
   */
  function cuerpo(g, e, m, L, W, s) {
    const id = e.id, base = s.base ?? 0, n = s.niveles, ep = s.entrepiso ?? 3.4, alto = base + n * ep, sill = s.sill ?? 1.05, dintel = 0.5, mod = s.modulo ?? 1.6;
    const muros = [], perfiles = [], ciegos = [];
    g.add(malla(cajas([caja(m, 0, 0, L - 0.5, W - 0.5, base + 0.02, alto - 0.2)]), h.COLORES.ventana, `Ventanas_${id}`, VIDRIO));
    for (const lado of LADOS) {
      const def = s.lados?.[lado] ?? 'cinta', largo = lado === 'n' || lado === 's' ? L : W;
      if (def === 'ciego') { ciegos.push(enLado(m, L, W, lado, 0, largo, 0.4, base, alto + 0.45)); continue; }
      const cie = def.ciegoHasta ?? 0, desde = def.desde === 'fin' ? -1 : 1;     // tramo ciego en una punta del lado
      if (cie) ciegos.push(enLado(m, L, W, lado, desde * -(largo / 2 - cie / 2), cie, 0.38, base, alto + 0.45));
      const util = largo - cie, medio = desde * cie / 2;
      for (let i = 0; i < n; i++) {
        const y = base + i * ep;
        muros.push(enLado(m, L, W, lado, medio, util, 0.34, i ? y - 0.3 : y, y + sill));
        const p0 = y + sill, p1 = y + ep - (i === n - 1 ? dintel : 0.3), k = Math.max(1, Math.round(util / mod));
        for (let j = 0; j <= k; j++) perfiles.push(enLado(m, L, W, lado, medio - util / 2 + util * j / k, j % 5 ? 0.07 : 0.16, 0.16, p0, p1, -0.08));
        for (const f of [0.36, 0.7]) perfiles.push(enLado(m, L, W, lado, medio, util, 0.06, p0 + (p1 - p0) * f, p0 + (p1 - p0) * f + 0.05, -0.12));
      }
      muros.push(enLado(m, L, W, lado, medio, util, 0.34, alto - dintel, alto + 0.45));
    }
    poner(g, muros, s.muro ?? '#e9e5da', `Antepechos_${id}`);
    poner(g, ciegos, s.muroCiego ?? s.muro ?? '#efece3', `Muro_ciego_${id}`);
    poner(g, perfiles, '#aab0b3', `Canceleria_perfil_${id}`, {sombra: false});
    g.add(prisma([{exterior: anilloDe(m, L - 0.4, W - 0.4)}], alto - 0.2, 0.25, tonoAzotea(e.azotea), h.COLORES.banda, `Azotea_${id}`, true));
    const borde = anilloDe(m, L - 0.2, W - 0.2), cerrado = [[...borde, borde[0]]];
    if (s.remate2) g.add(malla(muro(cerrado, 0.52, alto + 0.32, 0.16), s.remate2, `Remate_bajo_${id}`));
    if (s.remate) g.add(malla(muro(cerrado, 0.56, alto + 0.47, 0.13), s.remate, `Remate_${id}`));
    return alto;
  }

  function pilotis(g, e, m, L, W, s, y1) {
    const c = [], nx = s.ejesU ?? Math.max(1, Math.round(L / 8)), nz = s.ejesV ?? Math.max(1, Math.round(W / 8)), r = s.retiro ?? 0.7;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i && i < nx && j && j < nz) continue;
      c.push(caja(m, (-0.5 + i / nx) * (L - 2 * r), (-0.5 + j / nz) * (W - 2 * r), s.seccion?.[0] ?? 0.55, s.seccion?.[1] ?? 0.85, 0, y1));
    }
    poner(g, c, s.color ?? '#dcdad2', `Pilotis_${e.id}`);
  }

  const TIPOS = {
    bloque(g, e, m, s) { cuerpo(g, e, m, m.L, m.W, s); },

    /** Planta baja acristalada y remetida, con pilotis a la vista, y un nivel alto que vuela. */
    voladizo(g, e, m, s) {
      const y1 = s.planta ?? 3.6, r = s.remetido, a = {n: 0.6, s: 0.6, e: 0.6, o: 0.6, ...r};
      const L = m.L - a.e - a.o, W = m.W - a.n - a.s, cu = (a.o - a.e) / 2, cv = (a.n - a.s) / 2, vid = [], perf = [];
      g.add(malla(cajas([caja(m, 0, 0, m.L + 0.6, m.W + 0.6, 0, 0.22)]), '#cfcabf', `Zocalo_${e.id}`));
      vid.push(caja(m, cu, cv, L, W, 0.22, y1));
      g.add(malla(cajas(vid), '#4c5f68', `Ventanas_pb_${e.id}`, VIDRIO));
      for (const [lado, largo] of [['n', L], ['s', L], ['e', W], ['o', W]]) {
        const k = Math.round(largo / 2.4);
        for (let j = 0; j <= k; j++) { const q = enLado(m, L, W, lado, -largo / 2 + largo * j / k, 0.09, 0.12, 0.22, y1, 0.04); perf.push({...q, x: q.x + cu * m.ux - cv * m.uz, z: q.z + cu * m.uz + cv * m.ux}); }
        for (const y of [0.75, 1.1]) { const q = enLado(m, L, W, lado, 0, largo, 0.08, y, y + 0.07, 0.05); perf.push({...q, x: q.x + cu * m.ux - cv * m.uz, z: q.z + cu * m.uz + cv * m.ux}); }
      }
      poner(g, perf, '#c3c7c6', `Canceleria_perfil_pb_${e.id}`, {sombra: false});
      pilotis(g, e, m, m.L, m.W, s.pilotis ?? {}, y1);
      g.add(malla(cajas([caja(m, 0, 0, m.L, m.W, y1, y1 + 0.35)]), '#d8d4c9', `Losa_${e.id}`));
      const alto = cuerpo(g, e, m, m.L, m.W, {...s, base: y1 + 0.35, niveles: 1});
      // Relieve del vestíbulo visto tras el cristal y cubos de azotea.
      if (s.mural) g.add(malla(cajas([caja(m, s.mural.u, s.mural.v, s.mural.largo, 0.3, 0.4, 3.2)]), s.mural.color, `Mural_${e.id}`));
      poner(g, (s.cubos ?? []).map(q => ({x: q[0], z: q[1], ancho: q[2], fondo: q[2], base: alto + 0.05, alto: 0.9, giro: m.giro})), '#d9d4c6', `Domos_azotea_${e.id}`);
    },

    /** Caja ciega sobre pilotis con cubierta de franjas abovedadas a lo largo del edificio. */
    bovedas(g, e, m, s) {
      const y0 = s.planta ?? 3, y1 = y0 + (s.alto ?? 3.6), n = s.franjas ?? 8, f = s.flecha ?? 0.9, w = (m.W - 0.5) / n, pos = [], cl = [];
      g.add(malla(cajas([caja(m, 0, 0, m.L, m.W, 0, 0.18)]), '#c9c4b8', `Zocalo_${e.id}`));
      g.add(malla(cajas([caja(m, s.nucleo?.u ?? 0, 0, m.L * (s.nucleo?.largo ?? 0.7), m.W - 7, 0.18, y0)]), s.nucleo?.color ?? '#8a5a48', `Nucleo_${e.id}`));
      pilotis(g, e, m, m.L, m.W, s.pilotis ?? {}, y0);
      g.add(malla(cajas([caja(m, 0, 0, m.L, m.W, y0, y0 + 0.4)]), '#e2dfd6', `Losa_${e.id}`));
      g.add(malla(cajas([caja(m, 0, 0, m.L - 0.1, m.W - 0.1, y0 + 0.4, y1)]), s.muro ?? '#ddd8cc', `Muro_ciego_${e.id}`));
      const pasos = 8, zu = m.L / 2 - 0.05;
      const pt = (k, j) => { const t = j / pasos; return [-m.W / 2 + 0.25 + w * (k + t), y1 + 0.25 + f * Math.sin(Math.PI * t)]; };
      const tri = (...p) => p.forEach(([u, y, v]) => { const [x, z] = m.P(u, v); pos.push(x, y, z); });
      for (let k = 0; k < n; k++) for (let j = 0; j < pasos; j++) {
        const [v0, h0] = pt(k, j), [v1, h1] = pt(k, j + 1);
        tri([-zu, h0, v0], [zu, h0, v0], [zu, h1, v1], [-zu, h0, v0], [zu, h1, v1], [-zu, h1, v1]);
        for (const u of [-zu + 0.12, zu - 0.12]) { const [x, z] = m.P(u, v0), [x2, z2] = m.P(u, v1); cl.push(x, y1, z, x2, y1, z2, x2, h1, z2, x, y1, z, x2, h1, z2, x, h0, z); }
      }
      const geo = p => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); return q; };
      g.add(malla(geo(pos), tonoAzotea(e.azotea), `Bovedas_${e.id}`, DOBLE), malla(geo(cl), h.COLORES.ventana, `Ventanas_timpano_${e.id}`, VIDRIO));
      const junta = []; for (let k = 0; k <= n; k++) junta.push(caja(m, 0, -m.W / 2 + 0.25 + w * k, m.L, 0.34, y1 + 0.02, y1 + 0.34));
      poner(g, junta, s.canalon ?? '#d6d1c4', `Canalones_${e.id}`);
    },

    /** Hojas plegadas de concreto que bajan en punta al terreno sobre un cuerpo acristalado. crestas y bordes: [[x,z] oeste, [x,z] este]. */
    hojas(g, e, m, s) {
      const N = 14, pos = [], bordes = s.bordes, crestas = s.crestas, A = s.altoCresta ?? 7.6, B = s.altoBorde ?? 5.4;
      const perfil = t => { const q = Math.min(t, 1 - t) * 2; return q < 0.38 ? q / 0.38 * 0.74 : 0.74 + (q - 0.38) / 0.62 * 0.26; };
      const pt = ([a, b], t, y0, y1) => [a[0] + (b[0] - a[0]) * t, y0 + (y1 - y0) * perfil(t), a[1] + (b[1] - a[1]) * t];
      const cara = (l1, a1, b1, l2, a2, b2) => { for (let i = 0; i < N; i++) { const t = i / N, q = (i + 1) / N, p = [pt(l1, t, a1, b1), pt(l1, q, a1, b1), pt(l2, q, a2, b2), pt(l2, t, a2, b2)]; pos.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]); } };
      const yb = s.arranqueBorde ?? 2.2;
      crestas.forEach((c, i) => { cara(bordes[i], yb, B, c, 0.12, A); cara(c, 0.12, A, bordes[i + 1], yb, B); });
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals();
      const hojas = malla(q, s.color, `Hojas_plegadas_${e.id}`, DOBLE);
      hojas.receiveShadow = false;     // cáscara sin grosor: su propia sombra la rayaría
      g.add(hojas);
      const apoyos = crestas.flat().map(([x, z]) => ({x, z, ancho: 1.1, fondo: 0.7, base: 0, alto: 0.55, giro: m.giro}));
      poner(g, apoyos, '#f0ede5', `Apoyos_${e.id}`);
      const c = marco(s.cuerpo), {L, W} = c, ep = 3;
      g.add(malla(cajas([caja(c, 0, 0, L, W, 0.12, ep)]), '#4c5f68', `Ventanas_pb_${e.id}`, VIDRIO));
      g.add(malla(cajas([caja(c, 0, 0, L + 0.3, W + 0.3, ep, ep + 1.05)]), '#f1efe8', `Antepecho_${e.id}`));
      // Frontones acristalados: siguen el perfil de los bordes libres.
      const fr = [], per = [];
      for (const s2 of [-1, 1]) {
        const borde = s2 < 0 ? bordes[0] : bordes.at(-1), k = 18;
        const y = u => { const [x, z] = c.P(u, s2 * W / 2), [a, b] = borde, l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0.02, Math.min(0.98, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2)); return Math.max(ep + 1.1, yb + (B - yb) * perfil(t) + 0.35); };
        for (let i = 0; i < k; i++) {
          const u0 = -L / 2 + L * i / k, u1 = -L / 2 + L * (i + 1) / k, [ax, az] = c.P(u0, s2 * W / 2), [bx, bz] = c.P(u1, s2 * W / 2);
          fr.push(ax, ep + 1.05, az, bx, ep + 1.05, bz, bx, y(u1), bz, ax, ep + 1.05, az, bx, y(u1), bz, ax, y(u0), az);
          per.push(caja(c, u0, s2 * (W / 2 + 0.05), 0.09, 0.12, 0.12, y(u0)));
        }
        per.push(caja(c, 0, s2 * (W / 2 + 0.05), L, 0.08, 2.35, 2.45), caja(c, L / 2, s2 * (W / 2 + 0.05), 0.09, 0.12, 0.12, y(L / 2)));
      }
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(fr, 3)); gf.computeVertexNormals();
      g.add(malla(gf, h.COLORES.ventana, `Ventanas_fronton_${e.id}`, VIDRIO));
      poner(g, per, '#e8e9e6', `Canceleria_perfil_${e.id}`, {sombra: false});
      g.add(malla(cajas([caja(c, 0, 0, L + 3, W + 3, 0, 0.12)]), '#cfcabf', `Banqueta_${e.id}`));
    },
  };

  /** Cuerpo detallado de un edificio, o null si arquitectura.json no lo describe. */
  function edificio(e, arq) {
    const s = arq?.edificios?.[e.id];
    if (!s) return null;
    const g = new THREE.Group();
    g.name = `Edificio_${e.id}`;
    g.userData = {id: e.id, nombre: e.nombre, pisos: e.pisos, fuente: s.fuente};
    TIPOS[s.tipo](g, e, marco(e.poligonos[0].exterior), s);
    return g;
  }

  const LARGO = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  /** Puntos cada `paso` metros sobre una polilínea: {x, z, giro}. */
  function sobre(eje, paso, margen = 0.4) {
    const r = [];
    for (let i = 1; i < eje.length; i++) {
      const a = eje[i - 1], b = eje[i], l = LARGO([a, b]), n = Math.max(1, Math.round((l - 2 * margen) / paso)), giro = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let k = i > 1 ? 1 : 0; k <= n; k++) { const d = margen + (l - 2 * margen) * k / n; r.push({x: a[0] + (b[0] - a[0]) * d / l, z: a[1] + (b[1] - a[1]) * d / l, giro}); }
    }
    return r;
  }
  /** Curva suave que pasa por los puntos dados. */
  const curva = (pts, n = 28) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getPoints(n).map(p => [p.x, p.z]);
  const circulo = (x, z, r, n = 28) => Array.from({length: n}, (_, k) => [x + r * Math.cos(k / n * 2 * Math.PI), z + r * Math.sin(k / n * 2 * Math.PI)]);
  const cuadro = (x, z, l, w, giro) => [[-l / 2, -w / 2], [l / 2, -w / 2], [l / 2, w / 2], [-l / 2, w / 2]].map(([u, v]) => [x + u * Math.cos(giro) - v * Math.sin(giro), z + u * Math.sin(giro) + v * Math.cos(giro)]);
  const giroEn = (p, giro, u, v) => [p[0] + u * Math.cos(giro) - v * Math.sin(giro), p[1] + u * Math.sin(giro) + v * Math.cos(giro)];
  const banda = (tramos, ancho, y, color, nombre) => { const q = new THREE.Mesh(cintas(tramos, ancho, y), material(color, {side: THREE.DoubleSide})); q.name = nombre; q.receiveShadow = true; return q; };
  const AUTO = ['#e9e9e6', '#c9ccd0', '#8f959b', '#2e3236', '#1d2a44', '#7a1f24', '#d8d4c8', '#44535f', '#b8b2a5', '#5b6b53'];
  const ROPA = ['#3d4a5c', '#741d3c', '#7b2f33', '#2f4f46', '#8a8f96', '#c9c5bb', '#4a5d7a', '#1f2328', '#a8483e', '#d8d4cc'];

  const PIEZAS = {
    piso(g, s) { g.add(losa([{exterior: s.poligono, interiores: s.huecos ?? []}], s.y ?? 0.1, s.color, `${s.capa ?? 'plaza'}_${s.id}`)); },
    /** Paso a cubierto: losa con canto claro, impermeabilizante y dos hileras de columnas. */
    paso(g, s) {
      const alto = s.alto ?? 2.9, base = s.base ?? 0, w = s.ancho, p = sobre(s.eje, s.cada ?? 4.5), cols = [];
      g.add(malla(muro([s.eje], w, base + alto, 0.3), '#e9e6de', `Canto_paso_${s.id}`), malla(muro([s.eje], w - 0.5, base + alto + 0.28, 0.09), s.techo ?? '#a4483f', `Cubierta_paso_${s.id}`));
      p.forEach((q, i) => { for (const k of s.hileras ?? [-1, 1]) { const [x, z] = giroEn([q.x, q.z], q.giro, 0, k * (w / 2 - 0.45)); cols.push({x, z, ancho: 0.26, fondo: 0.26, base, alto, giro: q.giro, color: s.colores ? s.colores[i % s.colores.length] : '#eceae3'}); } });
      const c = new THREE.Mesh(cajasColor(cols), material('#ffffff', {vertexColors: true, roughness: 0.8})); c.name = `Columnas_paso_${s.id}`; c.castShadow = true; c.material.userData.sinAcabado = true;
      g.add(c);
      if (s.andador !== false && !base) g.add(banda([s.eje], w - 0.6, 0.125, '#b9b2a6', `plaza_paso_${s.id}`));
      if (base) {
        g.add(malla(muro([s.eje], w, 0, base), '#ddd9ce', `Tablero_${s.id}`));
        const bar = []; const lados = [-1, 1].map(k => s.eje.map((q, i) => giroEn(q, p[0].giro, 0, k * (w / 2 - 0.08))));
        for (const y of [0.45, 0.75, 1.05]) bar.push(malla(muro(s.abreEn ? lados.filter((_, i) => i !== s.abreEn - 1) : lados, 0.06, base + y, 0.06), '#e6e7e4', `Barandal_${s.id}_${y}`));
        g.add(...bar);
      }
    },
    /** Escalones de base a alto; sube en el sentido de `giro`. */
    escalinata(g, s) {
      const n = s.escalones ?? 10, hu = s.alto / n, t = 0.32, lista = [], col = s.colores ?? ['#efece4'], azar = azarDe(77);
      for (let i = 0; i < n; i++) {
        const [x, z] = giroEn(s.p, s.giro, -(n - i) * t + t / 2, 0);
        lista.push({x, z, ancho: t, fondo: s.ancho, base: 0, alto: hu * (i + 1), giro: s.giro, color: '#f2f0ea'});
        if (s.colores) for (let k = 0, v = -s.ancho / 2; v < s.ancho / 2 - 0.2; k++) { const w = Math.min(s.ancho / 2 - v, 0.35 + azar() * 1.1), c = azar() < 0.42 ? col[Math.floor(azar() * col.length)] : '#f7f6f2'; const [a, b] = giroEn([x, z], s.giro, -t / 2 - 0.01, v + w / 2); lista.push({x: a, z: b, ancho: 0.03, fondo: w - 0.05, base: hu * i + 0.02, alto: hu - 0.04, giro: s.giro, color: c}); v += w; }
      }
      for (const k of [-1, 1]) for (let i = 0; i < n; i += 2) { const [x, z] = giroEn(s.p, s.giro, -(n - i) * t + t, k * (s.ancho / 2 + 0.18)); lista.push({x, z, ancho: 2 * t, fondo: 0.3, base: 0, alto: hu * (i + 2) + 0.25, giro: s.giro, color: '#f4f2ec'}); }
      const q = new THREE.Mesh(cajasColor(lista), material('#ffffff', {vertexColors: true, roughness: 0.75})); q.name = `Escalinata_${s.id}`; q.material.userData.sinAcabado = true; q.castShadow = q.receiveShadow = true; g.add(q);
    },
    /** Tablero con retícula de colores, como el mural de homenaje a la Bauhaus. */
    mural(g, s) {
      const lista = [{x: s.p[0], z: s.p[1], ancho: s.largo, fondo: 0.22, base: 0.1, alto: s.alto, giro: s.giro, color: '#17181a'}], azar = azarDe(31), C = ['#1f4fa8', '#e2a51f', '#c9302c', '#f3f1ea', '#f3f1ea', '#e9e6dd'];
      for (let u = -s.largo / 2 + 0.08; u < s.largo / 2 - 0.3;) { const w = Math.min(s.largo / 2 - 0.08 - u, 0.6 + azar() * 1.1); for (let y = 0.18; y < s.alto - 0.1;) { const a = Math.min(s.alto - y, 0.4 + azar() * 0.9), [x, z] = giroEn(s.p, s.giro, u + w / 2, 0); lista.push({x, z, ancho: w - 0.08, fondo: 0.26, base: y, alto: a - 0.08, giro: s.giro, color: C[Math.floor(azar() * C.length)]}); y += a; } u += w; }
      const q = new THREE.Mesh(cajasColor(lista), material('#ffffff', {vertexColors: true, roughness: 0.7})); q.name = `Mural_reticula_${s.id}`; q.material.userData.sinAcabado = true; q.castShadow = true; g.add(q);
    },
    /** Pabellón piramidal: bastidor de cuatro aristas, base de madera y dos caras con lámina translúcida. */
    piramide(g, s) {
      const {p, lado: l, alto: a, giro = 0} = s, e = cuadro(p[0], p[1], l, l, giro), cu = [p[0], a, p[1]], barra = (A, B, r, color, n) => {
        const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), q = new THREE.CylinderGeometry(r, r, d.length(), 6);
        q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); q.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); g.add(malla(q, color, n)); };
      g.add(malla(muro([[...e, e[0]]], 0.35, 0, 0.32), '#3a342c', 'Pabellon_base'));
      e.forEach((q, i) => barra([q[0], 0.3, q[1]], cu, 0.07, i % 3 ? '#8d9a3a' : '#3b3f42', `Pabellon_arista_${i}`));
      const en = (q, t) => [q[0] + (cu[0] - q[0]) * t, 0.3 + (a - 0.3) * t, q[1] + (cu[2] - q[1]) * t], pos = [];
      const pano = (i, t0, t1) => { const A = en(e[i], t0), B = en(e[(i + 1) % 4], t0), C = en(e[(i + 1) % 4], t1), D = en(e[i], t1); pos.push(...A, ...B, ...C, ...A, ...C, ...D); };
      for (let i = 0; i < 4; i++) pano(i, 0.88, 0.998);
      for (const i of s.caras ?? [0, 3]) { pano(i, 0.03, 0.4); pano(i, 0.46, 0.76); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); g.add(malla(q, '#dfe2df', 'Pabellon_lamina', DOBLE));
    },
    /** Torre de celosía arriostrada, pintada en tramos rojos y blancos. */
    antena(g, s) {
      const rojo = [], blanco = [], n = Math.round(s.alto / 1.5), r = 0.28;
      for (let i = 0; i < n; i++) {
        const l = Math.floor(i / 3) % 2 ? blanco : rojo, y = s.base + i * s.alto / n, d = s.alto / n;
        for (let k = 0; k < 3; k++) { const t = k / 3 * 2 * Math.PI; l.push({x: s.p[0] + r * Math.cos(t), z: s.p[1] + r * Math.sin(t), ancho: 0.07, fondo: 0.07, base: y, alto: d, giro: 0}); }
        l.push({x: s.p[0], z: s.p[1], ancho: 0.5, fondo: 0.5, base: y, alto: 0.05, giro: i % 2 * 0.5});
      }
      poner(g, rojo, '#c8322c', 'Antena_tramos_rojos'); poner(g, blanco, '#efefec', 'Antena_tramos_blancos');
      g.add(malla(cajas([{x: s.p[0], z: s.p[1], ancho: 1.4, fondo: 1.4, base: s.base, alto: 0.8, giro: 0}]), '#c4552d', 'Antena_base'));
    },
    /** Macetas cilíndricas con topiario redondo. */
    macetas(g, s) {
      const m = [], pos = [], nor = [], esfera = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), P = esfera.getAttribute('position'), N = esfera.getAttribute('normal');
      s.puntos.forEach(([x, z], i) => { const r = [0.95, 0.7, 1.2][i % 3], y = [1.75, 1.35, 1.9][i % 3]; m.push({x, z, radio: 0.6, base: 0.1, alto: 0.75}); for (let k = 0; k < P.count; k++) { pos.push(x + P.getX(k) * r, y + P.getY(k) * r * 0.62, z + P.getZ(k) * r); nor.push(N.getX(k), N.getY(k), N.getZ(k)); } });
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.add(malla(cilindros(m, 14), '#ece9e1', `Macetas_${s.id}`), malla(q, '#6f8f33', `Copas_observadas_topiario_${s.id}`));
    },
    faroles(g, s) {
      const post = [], br = [], lam = [];
      for (const [x, z] of s.puntos) { post.push({x, z, radio: 0.08, base: 0, alto: 6}); br.push({x, z, ancho: 2.6, fondo: 0.07, base: 5.9, alto: 0.08, giro: s.giro ?? 0}); for (const k of [-1, 1]) { const [a, b] = giroEn([x, z], s.giro ?? 0, k * 1.25, 0); lam.push({x: a, z: b, ancho: 0.6, fondo: 0.26, base: 5.8, alto: 0.13, giro: s.giro ?? 0}); } }
      g.add(malla(cilindros(post, 8), '#7d2b2b', `Postes_luminaria_${s.id}`), malla(cajas(br), '#7d2b2b', `Brazos_luminaria_${s.id}`), malla(cajas(lam), h.COLORES.lampara, `Lamparas_luminaria_${s.id}`));
    },
    /** Marca pintada: cuadro con borde blanco y círculo central. */
    cuadro(g, s) {
      const y = s.y ?? 0.125;
      g.add(losa([{exterior: cuadro(s.p[0], s.p[1], s.lado + 0.3, s.lado + 0.3, s.giro)}], y, '#f2f1ea', `plaza_borde_${s.id}`), losa([{exterior: cuadro(s.p[0], s.p[1], s.lado, s.lado, s.giro)}], y + 0.012, s.color, `Superficie_obs_cancha_${s.id}`), losa([{exterior: circulo(s.p[0], s.p[1], 0.9)}], y + 0.024, '#efece0', `plaza_centro_${s.id}`));
    },
    raya(g, s) { g.add(banda([s.eje], s.ancho ?? 0.12, s.y ?? 0.13, s.color, `Lineas_cancha_${s.id}`)); },
    sendero(g, s) { g.add(banda([curva(s.eje)], s.ancho, 0.115, s.color ?? '#cfcbc1', `plaza_sendero_${s.id}`)); },
    seto(g, s) { const p = s.recto ? s.eje : curva(s.eje, 14); g.add(malla(muro([p], s.ancho ?? 0.9, 0, s.alto ?? 0.9), s.color ?? '#8a9a34', `Copas_observadas_seto_${s.id}`)); },
    /** Graderío circular bajo: anillos concéntricos en un arco. */
    gradas(g, s) {
      const l = [];
      for (let k = 0; k < s.filas; k++) { const r = s.radio + k * 0.85, n = 16, arco = []; for (let i = 0; i <= n; i++) { const t = s.desde + (s.hasta - s.desde) * i / n; arco.push([s.p[0] + r * Math.cos(t), s.p[1] + r * Math.sin(t)]); } l.push(malla(muro([arco], 0.8, 0, 0.35 * (k + 1)), '#dcd8cd', `Banqueta_gradas_${s.id}_${k}`)); }
      g.add(losa([{exterior: circulo(s.p[0], s.p[1], s.radio)}], 0.12, '#d3cfc5', `plaza_foro_${s.id}`), ...l);
    },
    volumen(g, s) { g.add(malla(cajas([{x: s.p[0], z: s.p[1], ancho: s.medidas[0], fondo: s.medidas[1], base: s.base ?? 0, alto: s.medidas[2], giro: s.giro ?? 0}]), s.color, `Volumen_pieza_${s.id}`)); if (s.techo) g.add(malla(cajas([{x: s.p[0], z: s.p[1], ancho: s.medidas[0] + 0.5, fondo: s.medidas[1] + 0.5, base: (s.base ?? 0) + s.medidas[2], alto: 0.16, giro: s.giro ?? 0}]), s.techo, `Caseta_techo_${s.id}`)); },
    /** Multicancha: fondo, área de juego, dos canchas de básquet transversales y porterías. */
    multicancha(g, s) {
      const m = marco(s.poligono), y = 0.15, raya = [], am = [], piezas = [], tab = [];
      const lin = (l, ...p) => l.push(p.map(([u, v]) => m.P(u, v)));
      const arco = (cu, cv, r, t0, t1, n = 14) => Array.from({length: n + 1}, (_, i) => { const t = t0 + (t1 - t0) * i / n; return [cu + r * Math.cos(t), cv + r * Math.sin(t)]; });
      const L = m.L - 2.4, W = m.W - 2.4;
      g.add(losa([{exterior: s.poligono}], y - 0.02, s.borde, `cancha_${s.id}_borde`), losa([{exterior: anilloDe(m, L, W)}], y, s.color, `cancha_${s.id}_juego`));
      for (const cu of [-L / 4, L / 4]) {
        const w = L / 2 - 1.4, hh = W / 2 - 0.6;
        lin(raya, [cu - w / 2, -hh], [cu + w / 2, -hh], [cu + w / 2, hh], [cu - w / 2, hh], [cu - w / 2, -hh]); lin(raya, [cu - w / 2, 0], [cu + w / 2, 0]);
        g.add(losa([{exterior: circulo(...m.P(cu, 0), 1.8)}], y + 0.012, s.borde, `cancha_${s.id}_centro_${cu > 0 ? 1 : 0}`)); lin(raya, ...arco(cu, 0, 1.8, 0, 2 * Math.PI, 24));
        for (const k of [-1, 1]) {
          g.add(losa([{exterior: [[-2.45, 0], [2.45, 0], [2.45, 5.8], [-2.45, 5.8]].map(([a, b]) => m.P(cu + a, k * (hh - b)))}], y + 0.012, '#56606f', `cancha_${s.id}_zona_${cu > 0 ? 1 : 0}_${k > 0 ? 1 : 0}`));
          lin(raya, [cu - 2.45, k * hh], [cu - 2.45, k * (hh - 5.8)], [cu + 2.45, k * (hh - 5.8)], [cu + 2.45, k * hh]); lin(raya, ...arco(cu, k * (hh - 5.8), 1.8, 0, -k * Math.PI)); lin(raya, ...arco(cu, k * (hh - 1.5), 5.6, 0, -k * Math.PI, 20));
          piezas.push(caja(m, cu, k * (hh + 0.55), 0.18, 0.18, 0, 3.3), caja(m, cu, k * (hh - 0.1), 0.12, 1.3, 3.15, 3.3), caja(m, cu, k * (hh - 0.98), 0.46, 0.46, 3.0, 3.05)); tab.push(caja(m, cu, k * (hh - 0.72), 1.8, 0.06, 2.9, 4));
        }
      }
      lin(am, [-L / 2 + 0.4, -W / 2 + 0.4], [L / 2 - 0.4, -W / 2 + 0.4], [L / 2 - 0.4, W / 2 - 0.4], [-L / 2 + 0.4, W / 2 - 0.4], [-L / 2 + 0.4, -W / 2 + 0.4]);
      for (const k of [-1, 1]) { lin(am, ...arco(k * (L / 2 - 0.4), 0, 5.5, k > 0 ? Math.PI / 2 : -Math.PI / 2, k > 0 ? Math.PI * 1.5 : Math.PI / 2, 20)); for (const v of [-1.5, 1.5]) piezas.push(caja(m, k * (L / 2 - 0.2), v, 0.1, 0.1, 0, 2)); piezas.push(caja(m, k * (L / 2 - 0.2), 0, 0.1, 3.1, 2, 2.1)); }
      g.add(banda(raya, 0.1, y + 0.03, '#f4f3ee', `Lineas_cancha_${s.id}`), banda(am, 0.12, y + 0.036, '#e6b422', `Lineas_cancha_amarilla_${s.id}`), malla(cajas(piezas), '#e4e6e6', `Postes_cancha_${s.id}`), malla(cajas(tab), '#f4f6f6', `Tableros_${s.id}`));
    },
    /** Filas de cajones {a, b, fondo, hacia}: rayas, y autos en parte de los cajones (decorativos). */
    cajones(g, s) {
      const rayas = [], carro = [], cab = [], ll = [], azar = azarDe(s.semilla ?? 5);
      for (const f of s.filas) {
        const l = LARGO([f.a, f.b]), ux = (f.b[0] - f.a[0]) / l, uz = (f.b[1] - f.a[1]) / l, k = f.hacia ?? 1, paso = f.cordon ? 5.6 : 2.5, prof = f.cordon ? 2.3 : 5, n = Math.floor(l / paso), nx = -uz * k, nz = ux * k;
        for (let i = 0; i <= n; i++) { const x = f.a[0] + ux * paso * i, z = f.a[1] + uz * paso * i; rayas.push([[x, z], [x + nx * prof, z + nz * prof]]);
          if (i === n || azar() > (s.ocupacion ?? 0.7)) continue;
          const cx = x + ux * paso / 2 + nx * prof / 2, cz = z + uz * paso / 2 + nz * prof / 2, giro = f.cordon ? Math.atan2(uz, ux) : Math.atan2(nz, nx), c = Math.cos(giro), sn = Math.sin(giro);
          carro.push({x: cx, z: cz, ancho: 4.2, fondo: 1.76, base: 0.32, alto: 0.6, giro, color: AUTO[Math.floor(azar() * AUTO.length)]}); cab.push({x: cx - c * 0.25, z: cz - sn * 0.25, ancho: 2.3, fondo: 1.56, base: 0.92, alto: 0.5, giro}); for (const t of [-1, 1]) ll.push({x: cx + c * t * 1.32, z: cz + sn * t * 1.32, ancho: 0.64, fondo: 1.82, base: 0.12, alto: 0.6, giro}); }
      }
      g.add(banda(rayas, 0.11, 0.12, h.COLORES.raya, `Rayas_cajon_${s.id}`));
      const m = new THREE.Mesh(cajasColor(carro), material('#ffffff', {vertexColors: true, roughness: 0.45, metalness: 0.2})); m.name = `Autos_carroceria_${s.id}`; m.material.userData.sinAcabado = true; m.castShadow = true;
      g.add(m, malla(cajas(cab), '#26303a', `Autos_cristales_${s.id}`, {extra: {roughness: 0.25}}), malla(cajas(ll), '#1b1c1e', `Autos_llantas_${s.id}`));
    },
    /** Personas decorativas repartidas en un polígono, fuera de los huecos. */
    personas(g, s) {
      const azar = azarDe(s.semilla ?? 9), xs = s.poligono.map(p => p[0]), zs = s.poligono.map(p => p[1]), l = [];
      for (let i = 0, k = 0; k < s.cuantas && i < 4000; i++) {
        const x = Math.min(...xs) + azar() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + azar() * (Math.max(...zs) - Math.min(...zs)), giro = azar() * 6.28, a = 1.56 + azar() * 0.26;
        if (!dentro([x, z], s.poligono) || (s.huecos ?? []).some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue;
        k++; l.push({x, z, ancho: 0.34, fondo: 0.22, base: 0.13, alto: a * 0.47, giro, color: ['#27303d', '#1d1f24', '#3a4658', '#5b5142'][k % 4]}, {x, z, ancho: 0.46, fondo: 0.26, base: 0.13 + a * 0.47, alto: a * 0.36, giro, color: ROPA[k * 7 % ROPA.length]}, {x, z, ancho: 0.2, fondo: 0.22, base: 0.13 + a * 0.85, alto: a * 0.15, giro, color: ['#c99a78', '#b98562', '#a8734f', '#96643f'][k % 4]});
      }
      const m = new THREE.Mesh(cajasColor(l), material('#ffffff', {vertexColors: true, roughness: 0.8})); m.name = `Personas_${s.id}`; m.material.userData.sinAcabado = true; m.castShadow = true; g.add(m);
    },
    /** Rótulo sobre un paño vertical; el texto orienta y no reproduce emblemas. */
    rotulo(g, s) {
      const geo = new THREE.PlaneGeometry(s.ancho, s.ancho * 192 / 512); geo.rotateY(s.giroY); geo.translate(s.p[0], s.y, s.p[1]);
      const c = document.createElement('canvas'); c.width = 512; c.height = 192; const t = c.getContext('2d'); t.font = 'bold 150px "Segoe UI",Arial,sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = s.color; t.fillText(s.texto, 256, 100, 490);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const q = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: 0.5})); q.name = `Rotulo_extra_${s.id}`; g.add(q);
    },
  };

  /** Piezas del conjunto, cada una en su grupo con la fuente en userData. */
  function conjunto(arq) {
    const g = new THREE.Group();
    g.name = 'Arquitectura_de_conjunto';
    for (const s of arq?.piezas ?? []) {
      const q = new THREE.Group();
      q.name = `Pieza_${s.id}`;
      q.userData = {tipo: s.tipo, certeza: s.certeza, fuente: s.fuente};
      PIEZAS[s.tipo](q, s);
      g.add(q);
    }
    return g;
  }
  return {edificio, conjunto};
}
