// Detalle propio de la maqueta de UPIBI: fachadas, azoteas, patios, estacionamientos, canchas, andadores techados y jardines.
// Lo llama generador-planteles/construir-maqueta.mjs; lo dibuja piezasDeDetalle() de generador-planteles/escena.js.
// Metros de la maqueta: +X este, +Z sur. No mueve huellas ni cambia IDs. Cada pieza lleva en su nota qué se observó y qué es aproximado;
// las 50 zonas y sus fuentes están en zonas-50.json y REVISION_50_ZONAS_DETALLE_2026-12-24.md.
import {readFile} from 'node:fs/promises';

const r2 = v => Math.round(v * 100) / 100;
const dentroDe = ([x, z], a) => { let s = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, zi] = a[i], [xj, zj] = a[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) s = !s; } return s; };
const areaDe = a => a.reduce((s, [x, z], i) => { const [u, v] = a[(i + 1) % a.length]; return s + x * v - u * z; }, 0) / 2;
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const largoDe = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Los vínculos se aplican después de construir las huellas para conservar los IDs y las piezas de cada ala.
const {vinculos} = JSON.parse(await readFile(new URL('correspondencia.json', import.meta.url), 'utf8'));
const idDe = n => `osm-way-424229${n}`;
const CIIEMAD = 'osm-way-419133106';

// Patios interiores vistos en la imagen aérea (sombra y copas dentro de la azotea). La huella exterior no cambia.
const PATIOS = {
  306: [[131.4, -132.6], [142, -124.4], [139.6, -121.4], [129, -129.7]],
  315: [[108, -101], [118.1, -93.4], [115.2, -90.4], [105.2, -98.2]],
  314: [[59.6, -125.9], [78.6, -111.3], [75.8, -107.9], [58, -121.9]],
};

const C = {
  rojo: '#934a3e', rojoClaro: '#8a5148', concreto: '#d3cbbb', concretoOscuro: '#8f8578', beige: '#e2d7c3', blanco: '#f1ede4', vidrio: '#566877', vidrioClaro: '#7d97a3',
  aluminio: '#c7cbce', zocalo: '#a9a192', guinda: '#6f2b3b', puerta: '#33424d', acero: '#5d666c', lamina: '#eceeea', verdeTecho: '#3f5a50',
  asfalto: '#8d8f8c', adoquin: '#786157', losaClara: '#cfccc0', raya: '#f4f1e6', guarnicion: '#dcdad0', tezontle: '#83695c', pastoSeco: '#8d945c', pasto: '#a3c27f', matorral: '#616c4d', tierra: '#cdb58c',
  azul: '#616e9b', borde: '#93594f', verdeCancha: '#5b8f90', pastoPista: '#8c8759', lamina_gris: '#908e88', madera: '#94643f', mesa: '#d8d5cb', seto: '#4f7a43', agua: '#7fa9b5',
};

export function detallar(maqueta) {
  const ent = maqueta.entorno, predio = maqueta.predio[0], H = maqueta.alturaPiso;
  const porId = new Map(maqueta.edificios.map(e => [e.id, e]));
  const piezas = new Map();
  /** Pieza (malla) por nombre: se crea la primera vez y después acumula geometría. */
  const pz = (nombre, color, extra = {}) => {
    if (!piezas.has(nombre)) piezas.set(nombre, {nombre, color, ...extra, cajas: [], cilindros: [], tubos: [], esferas: [], losas: [], caras: []});
    return piezas.get(nombre);
  };
  const enPredio = p => dentroDe(p, predio);
  // El andador de OSM al sur de Talleres cruzaba el anexo terracota: rodea su lado oriente, donde la imagen aérea muestra la banqueta.
  for (const c of maqueta.caminos) if (c.osm === 'way/424229307') { const i = c.puntos.findIndex(([x, z]) => Math.abs(x - 35.46) < 0.02 && Math.abs(z + 44.51) < 0.02); if (i > 0) c.puntos.splice(i, 1, [42.6, -47.4], [33.4, -31.8]); }

  // ---------------------------------------------------------------- identificación, niveles y patios
  for (const {id, nombre, osm, rotuloEn = osm[0], partes} of vinculos) {
    const corto = String(Number(id.slice(-2)));
    for (const [i, huella] of osm.entries()) {
      const e = porId.get(`osm-${huella.replace('/', '-')}`);
      if (!e || e.incluye) throw new Error(`UPIBI: huella ausente o repetida para ${id}: ${huella}`);
      e.nombre = `Edificio ${corto} · ${nombre}${partes ? ', ' + partes[i] : ''} (lámina oficial de UPIBI)`;
      e.corto = corto;
      e.incluye = [id];
      if (huella === rotuloEn) e.rotuloCroquis = true;
    }
  }
  for (const [n, a] of Object.entries(PATIOS)) { const q = porId.get(idDe(n)).poligonos[0]; q.interiores = [areaDe(a) * areaDe(q.exterior) > 0 ? [...a].reverse() : a]; } // sentido contrario al exterior: así ExtrudeGeometry orienta bien los muros del patio
  Object.assign(porId.get(idDe(301)), {pisos: 1, pisosFuente: 'Un nivel en la lámina oficial de UPIBI (aulas provisionales)'});
  for (const n of [298, 299, 302, 303, 304, 305, 306, 314, 315]) porId.get(idDe(n)).pisosFuente = 'Dos niveles en los planos por planta que publica UPIBI';
  const MUROS = {298: C.concreto, 299: C.blanco, 300: C.blanco, 301: C.beige};
  for (const e of maqueta.edificios) { e.fachadaPropia = true; e.muro = e.id === CIIEMAD ? C.blanco : MUROS[e.id.slice(-3)] ?? C.beige; }

  // ---------------------------------------------------------------- fachadas
  /** Tramos de fachada a la vista de un conjunto de huellas que forman un solo edificio: descarta los muros que dan a otra parte del conjunto. */
  const tramosDe = ids => {
    const todos = ids.map(id => porId.get(id)), salida = [];
    const esMacizo = p => todos.some(e => e.poligonos.some(q => dentroDe(p, q.exterior) && !q.interiores.some(h => dentroDe(p, h))));
    for (const e of todos) for (const q of e.poligonos) for (const [anillo, patio] of [[q.exterior, false], ...q.interiores.map(h => [h, true])]) {
      const giroPos = areaDe(anillo) > 0;
      anillo.forEach((a, i) => {
        const b = anillo[(i + 1) % anillo.length], L = largoDe(a, b);
        if (L < 0.4) return;
        const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        let n = [u[1], -u[0]];
        if (!giroPos) n = [-n[0], -n[1]];
        if (patio) n = [-n[0], -n[1]];
        const pasos = Math.max(2, Math.round(L / 0.5));
        let ini = null;
        const cerrar = t1 => { if (ini !== null && t1 - ini > 0.9) salida.push({id: e.id, a: mezcla(a, b, ini / L), b: mezcla(a, b, t1 / L), u, n, L: t1 - ini, patio, completo: ini === 0 && t1 === L}); ini = null; };
        for (let k = 0; k < pasos; k++) {
          const t = (k + 0.5) * L / pasos, p = [a[0] + u[0] * t + n[0] * 0.35, a[1] + u[1] * t + n[1] * 0.35];
          if (esMacizo(p)) cerrar(k * L / pasos); else if (ini === null) ini = k * L / pasos;
        }
        cerrar(L);
      });
    }
    return salida;
  };
  /** Caja pegada a un tramo: centro a t metros del inicio, ancho w, de d0 a d1 metros hacia fuera, de y0 a y1. */
  const enMuro = (t, s, w, d0, d1, y0, y1) => {
    const d = (d0 + d1) / 2;
    return [r2(t.a[0] + t.u[0] * s + t.n[0] * d), r2(t.a[1] + t.u[1] * s + t.n[1] * d), r2(w), r2(d1 - d0), r2(y0), r2(y1 - y0), Number(Math.atan2(t.u[1], t.u[0]).toFixed(4))];
  };
  const p3 = (t, s, d, y) => [r2(t.a[0] + t.u[0] * s + t.n[0] * d), r2(y), r2(t.a[1] + t.u[1] * s + t.n[1] * d)];
  const reparto = (L, paso, margen) => { const n = Math.max(1, Math.round((L - 2 * margen) / paso)); return Array.from({length: n + 1}, (_, k) => margen + (L - 2 * margen) * k / n); };
  const corto = id => id === CIIEMAD ? 'CIIEMAD' : id.slice(-3);
  const deEdificio = (id, parte, color, extra) => pz(`${parte}_${corto(id)}`, color, {en: id, ...extra});
  const puerta = (t, s, w = 2.4, alto = 2.5, marquesina = true) => {
    deEdificio(t.id, 'Puerta_vidrio', C.puerta, {rugosidad: 0.3}).cajas.push(enMuro(t, s, w, 0.02, 0.42, 0.15, 0.15 + alto));
    deEdificio(t.id, 'Marco_puerta', C.aluminio, {rugosidad: 0.5, metal: 0.3}).cajas.push(enMuro(t, s - w / 2, 0.1, 0.02, 0.48, 0.15, 0.25 + alto), enMuro(t, s + w / 2, 0.1, 0.02, 0.48, 0.15, 0.25 + alto), enMuro(t, s, 0.07, 0.02, 0.47, 0.15, 0.15 + alto), enMuro(t, s, w + 0.2, 0.02, 0.48, 0.15 + alto, 0.27 + alto));
    if (marquesina) deEdificio(t.id, 'Marquesina', C.concreto).cajas.push(enMuro(t, s, w + 1.6, 0.02, 1.9, alto + 0.35, alto + 0.55));
    deEdificio(t.id, 'Escalon', C.losaClara).cajas.push(enMuro(t, s, w + 1.2, 0, 1.75, 0, 0.17));
  };
  const cerca = (t, p, d = 2) => Math.abs((p[0] - t.a[0]) * t.n[0] + (p[1] - t.a[1]) * t.n[1]) < d ? (p[0] - t.a[0]) * t.u[0] + (p[1] - t.a[1]) * t.u[1] : null;

  // Edificios 2 y 3: dos niveles, faja roja volada, antepecho rojo, ventana corrida con aletas y testeros ciegos blancos (foto panorámica del patio, Facebook de UPIBI).
  const NOTA_23 = 'Faja y antepecho rojos, ventana corrida con aletas y testeros blancos: vistos en una foto del patio publicada por UPIBI. Medidas estimadas.';
  const escalerasFuera = [[151.6, -124.6], [141.6, -112.4], [76.8, -102.8], [128, -94]];
  for (const ids of [[302, 303, 304, 305, 306], [314, 315]]) for (const t of tramosDe(ids.map(idDe))) {
    const {id, L} = t, m = L / 2, ext = t.patio ? 0 : 0.28;
    deEdificio(id, 'Faja_roja', C.rojo, {nota: NOTA_23}).cajas.push(enMuro(t, m, L + 2 * ext, -0.12, t.patio ? 0.3 : 0.62, 6.0, 7.42));
    deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.1, 0, 0.45));
    if (L < 1.6) continue;
    const testero = !t.patio && t.completo && L > 5.5 && L < 14.5;
    if (testero) {
      deEdificio(id, 'Testero_blanco', C.blanco).cajas.push(enMuro(t, m, L - 1.1, 0, 0.12, 0.45, 6.0));
      deEdificio(id, 'Faja_roja', C.rojo).cajas.push(enMuro(t, 0.28, 0.56, 0, 0.3, 0, 6.0), enMuro(t, L - 0.28, 0.56, 0, 0.3, 0, 6.0));
    } else {
      deEdificio(id, 'Faja_roja', C.rojo).cajas.push(enMuro(t, m, L, 0, 0.2, 3.02, 4.25));
      const v = deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}), al = deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3}), fin = deEdificio(id, 'Aletas', C.concreto);
      if (L > 2) {
        v.cajas.push(enMuro(t, m, L - 0.5, 0, 0.06, 4.25, 6.0), enMuro(t, m, L - 0.5, 0, 0.06, 1.65, 3.02));
        al.cajas.push(enMuro(t, m, L - 0.5, 0, 0.1, 5.25, 5.32), enMuro(t, m, L - 0.5, 0, 0.1, 2.45, 2.52), enMuro(t, m, L - 0.4, 0, 0.12, 1.58, 1.68));
        for (const s of reparto(L, 2.4, 0.15)) fin.cajas.push(enMuro(t, s, 0.2, 0, 0.34, 0, 6.0));
      }
      if (!t.patio) for (let s = 4.5; s < L - 2; s += 9) deEdificio(id, 'Gargolas', C.rojo).cajas.push(enMuro(t, s, 0.5, 0.6, 0.95, 6.25, 6.6));
      if (t.patio && L > 6) puerta(t, m, 1.8, 2.3, false);
    }
    // Escalera exterior con cubierta blanca en los testeros donde la imagen aérea muestra una franja clara adosada.
    for (const p of escalerasFuera) {
      const s = cerca(t, p, 3.2);
      if (s === null || s < 1 || s > L - 1 || !testero) continue;
      const w = Math.min(L - 1, 8), a = Math.max(w / 2 + 0.3, Math.min(L - w / 2 - 0.3, s));
      const ac = deEdificio(id, 'Escalera_exterior', C.acero, {nota: 'Franja blanca adosada al testero en la imagen aérea; se interpreta como escalera exterior techada.', rugosidad: 0.6, metal: 0.3});
      deEdificio(id, 'Cubierta_escalera', C.lamina).cajas.push(enMuro(t, a, w, 0.62, 2.5, 6.05, 6.2));
      for (const q of [-1, 1]) for (const d of [0.75, 2.4]) ac.cajas.push(enMuro(t, a + q * (w / 2 - 0.15), 0.14, d - 0.07, d + 0.07, 0, 6.05));
      for (let k = 0; k < 16; k++) ac.cajas.push(enMuro(t, a - w / 2 + 1.5 + (w - 3) * k / 15, (w - 3) / 15 + 0.04, 0.75, 2.35, 0.21 * (k + 1), 0.21 * (k + 1) + 0.08));
      ac.cajas.push(enMuro(t, a + w / 2 - 0.75, 1.5, 0.35, 2.4, 3.36, 3.46), enMuro(t, a + w / 2 - 0.75, 1.5, 2.36, 2.42, 4.35, 4.42));
      ac.tubos.push([...p3(t, a - w / 2 + 1.3, 2.38, 1.1), ...p3(t, a + w / 2 - 1.5, 2.38, 4.4), 0.06]);
      deEdificio(id, 'Puerta_vidrio', C.puerta, {rugosidad: 0.3}).cajas.push(enMuro(t, a + w / 2 - 0.8, 1.1, 0.05, 0.2, 3.46, 5.6));
    }
  }
  // Piso de los patios interiores.
  for (const [n, a] of Object.entries(PATIOS)) deEdificio(idDe(n), 'jardin_patio', C.pasto, {sinSombra: true}).losas.push({p: (c => a.map(q => { const l = largoDe(c, q); return [r2(q[0] + (c[0] - q[0]) * Math.min(0.3, 1.6 / l)), r2(q[1] + (c[1] - q[1]) * Math.min(0.3, 1.6 / l))]; }))([a.reduce((t, q) => t + q[0] / 4, 0), a.reduce((t, q) => t + q[1] / 4, 0)]), y: 0.19});
  // Accesos a los edificios 2 y 3 frente a los andadores techados, plazas y patio de mesas.
  const accesos = [[75.4, -194.2], [102, -160.2], [113.5, -147.5], [57, -192.2], [66, -186.3], [135, -143.7], [126, -116.2], [38, -152.2], [60, -144.2], [97, -114.9], [86, -100.2], [104, -85.4], [66, -106.2], [36, -138.8], [122.5, -105]];
  const tramos23 = [...tramosDe([302, 303, 304, 305, 306].map(idDe)), ...tramosDe([314, 315].map(idDe))].filter(t => !t.patio && t.L > 6);
  for (const p of accesos) {
    let mejor = null;
    for (const t of tramos23) { const s = (p[0] - t.a[0]) * t.u[0] + (p[1] - t.a[1]) * t.u[1], d = Math.abs((p[0] - t.a[0]) * t.n[0] + (p[1] - t.a[1]) * t.n[1]); if (s > 2 && s < t.L - 2 && (!mejor || d < mejor.d)) mejor = {t, s, d}; }
    if (mejor && mejor.d < 6) puerta(mejor.t, mejor.s);
  }

  // Edificio 1 (Gobierno): columnas cilíndricas, faja alta volada, ventana corrida, marquesina guinda y acceso acristalado (fotos del sitio del IPN).
  {
    const id = idDe(298), nota = 'Columnas, faja, ventana corrida, marquesina guinda y vestíbulo acristalado: vistos en fotos oficiales de la fachada norte; los otros lados repiten el mismo sistema.';
    for (const t of tramosDe([id])) {
      const {L} = t, m = L / 2, norte = t.n[0] > 0 && t.n[1] < 0 && L > 40;
      deEdificio(id, 'Faja_alta', C.concretoOscuro, {nota}).cajas.push(enMuro(t, m, L + 1.8, -0.15, 0.9, 5.95, 7.5));
      deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.12, 0, 0.5));
      deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.25}).cajas.push(enMuro(t, m, L - 1.2, 0, 0.07, 4.25, 5.95), enMuro(t, m, L - 1.2, 0, 0.07, 1.15, 2.75));
      deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3}).cajas.push(enMuro(t, m, L - 1.2, 0, 0.12, 5.05, 5.12), enMuro(t, m, L - 1.2, 0, 0.12, 4.18, 4.28), enMuro(t, m, L - 1.2, 0, 0.12, 1.08, 1.18), ...reparto(L, 1.7, 0.6).flatMap(s => [enMuro(t, s, 0.07, 0, 0.12, 4.25, 5.95), enMuro(t, s, 0.07, 0, 0.12, 1.15, 2.75)]));
      for (const s of reparto(L, 8.5, 0.55).map(v => (norte && Math.abs(v - m) < 5.4 ? m + (v < m ? -5.5 : 5.5) : v))) { const [x, , z] = p3(t, s, 0.55, 0); deEdificio(id, 'Columnas', C.concreto).cilindros.push([x, z, 0.42, 0.42, 0, 6.0, 12]); }
      // Marquesina guinda curva en tres paños, interrumpida en el vestíbulo.
      const marq = deEdificio(id, 'Marquesina_guinda', C.guinda, {dosCaras: true, rugosidad: 0.7}), hueco = norte ? [m - 5.2, m + 5.2] : null;
      for (const [s0, s1] of hueco ? [[0.2, hueco[0]], [hueco[1], L - 0.2]] : [[0.2, L - 0.2]]) for (const [[d0, y0], [d1, y1]] of [[[0.05, 3.75], [0.85, 3.6]], [[0.85, 3.6], [1.45, 3.2]], [[1.45, 3.2], [1.7, 2.75]]]) marq.caras.push([p3(t, s0, d0, y0), p3(t, s1, d0, y0), p3(t, s1, d1, y1), p3(t, s0, d1, y1)]);
      if (norte) {
        deEdificio(id, 'Vestibulo_vidrio', C.vidrioClaro, {rugosidad: 0.15, metal: 0.1}).cajas.push(enMuro(t, m, 9.6, 0, 0.3, 0.15, 5.9));
        const mr = deEdificio(id, 'Vestibulo_marcos', C.verdeTecho, {rugosidad: 0.5, metal: 0.4});
        for (let k = 0; k <= 8; k++) mr.cajas.push(enMuro(t, m - 4.8 + 1.2 * k, 0.1, 0.02, 0.42, 0.15, 5.9));
        for (const y of [2.7, 4.3, 5.8]) mr.cajas.push(enMuro(t, m, 9.7, 0.02, 0.42, y, y + 0.1));
        for (let k = 0; k < 4; k++) deEdificio(id, 'Escalinata', C.losaClara).cajas.push(enMuro(t, m, 11 + 0.8 * (3 - k), 0, 1.9 + 0.38 * (3 - k), 0, 0.12 * (k + 1)));
        // Estructura espacial del techo del vestíbulo.
        for (const d of [0.6, 2.6]) for (let k = 0; k < 8; k++) { mr.tubos.push([...p3(t, m - 4.8 + 1.2 * k, d, 7.7), ...p3(t, m - 3.6 + 1.2 * k, d, 7.7), 0.08], [...p3(t, m - 4.8 + 1.2 * k, d, 7.7), ...p3(t, m - 4.2 + 1.2 * k, 1.6, 7.0), 0.06], [...p3(t, m - 3.6 + 1.2 * k, d, 7.7), ...p3(t, m - 4.2 + 1.2 * k, 1.6, 7.0), 0.06]); }
        deEdificio(id, 'Domo_vestibulo', C.verdeTecho, {opacidad: 0.8, rugosidad: 0.2}).cajas.push(enMuro(t, m, 10.2, 0, 3, 7.75, 7.85));
        const r = Math.atan2(t.n[0], t.n[1]), pone = (texto, s, ancho, y, d) => { const [x, , z] = p3(t, s, d, 0); (ent.detallesZonas.rotulosExtra ??= []).push({edificioId: id, texto, ancho, giroY: Number(r.toFixed(4)), bajada: r2(6.8 - y), x, z}); };
        // Mirando la fachada desde fuera, la derecha es el sentido contrario a la normal girada: se decide con el producto vectorial.
        const der = (t.u[0] * t.n[1] - t.u[1] * t.n[0]) > 0 ? 1 : -1;
        pone('UPIBI IPN', m + der * 11, 7, 6.75, 0.95); pone('AUDITORIO', m + der * 20, 3.6, 3.0, 1.75);
        for (const s of reparto(L, 3.4, 2)) if (Math.abs(s - m) > 7) { const [x, , z] = p3(t, s, 3.1, 0); pz('Topiaria_gobierno', C.seto, {grupo: 'Jardineria_detalle', nota: 'Setos y arbustos recortados frente a Gobierno: vistos en fotos del IPN; número aproximado.'}).esferas.push([x, 0.85, z, 0.75, 0.95]); }
        for (const [s0, s1] of [[2, m - 7], [m + 7, L - 2]]) pz('Setos_detalle', C.seto, {grupo: 'Jardineria_detalle'}).cajas.push(enMuro(t, (s0 + s1) / 2, s1 - s0, 3.9, 4.7, 0, 0.75));
      } else if (L > 40) { puerta(t, m, 3, 2.5); puerta(t, m - 14, 1.8, 2.4, false); }
      else puerta(t, m, 2.2, 2.4, false);
    }
    // Paño de impermeabilizante más vivo en la mitad sur de la azotea (vista satelital, contorno aproximado).
    deEdificio(id, 'Impermeabilizante_nuevo', '#b9523f', {sinSombra: true, nota: 'Paño de impermeabilizante más vivo que el resto: visto desde arriba; contorno aproximado.'}).losas.push({p: [[118.6, -222.4], [126, -222.6], [143.2, -209.4], [137.6, -202.9]], y: 6.86});
    // Azotea: banda acristalada central, pretiles y equipos del extremo noroeste (Esri).
    const vid = [[122, -236.5], [130.5, -230], [120, -218], [111.5, -224.5]], y0 = 6.8, cara = deEdificio(id, 'Techo_vidriado', C.verdeTecho, {rugosidad: 0.2, metal: 0.3, nota: 'Techo oscuro de estructura espacial sobre la parte central: visto en la imagen aérea y en fotos.'}), mr = deEdificio(id, 'Techo_vidriado_retícula', C.aluminio, {rugosidad: 0.5, metal: 0.4});
    const alt = 1.5; vid.forEach((a, i) => { const b = vid[(i + 1) % 4]; cara.caras.push([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + alt, b[1]], [a[0], y0 + alt, a[1]]]); });
    cara.dosCaras = true; cara.caras.push(vid.map(([x, z]) => [x, y0 + alt, z]));
    for (let k = 0; k <= 7; k++) { const p = mezcla(vid[0], vid[3], k / 7), q = mezcla(vid[1], vid[2], k / 7); mr.tubos.push([p[0], y0 + alt + 0.05, p[1], q[0], y0 + alt + 0.05, q[1], 0.12]); }
    for (let k = 0; k <= 5; k++) { const p = mezcla(vid[0], vid[1], k / 5), q = mezcla(vid[3], vid[2], k / 5); mr.tubos.push([p[0], y0 + alt + 0.05, p[1], q[0], y0 + alt + 0.05, q[1], 0.12]); }
  }

  // Edificio 4 (Planta Piloto): perímetro plano y nave central a dos aguas con lucernario (Esri). Fachadas aproximadas.
  {
    const id = idDe(299), nota = 'Nave central más alta con lucernario: vista en la imagen aérea. Muros blancos según la lámina oficial; ventanas y portones aproximados.';
    for (const t of tramosDe([id])) {
      const {L} = t, m = L / 2;
      deEdificio(id, 'Faja_roja', C.rojo, {nota}).cajas.push(enMuro(t, m, L + 0.5, -0.12, 0.35, 6.2, 7.35));
      deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.1, 0, 0.9));
      const v = deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}), p = deEdificio(id, 'Pilastras_nave', C.concreto), al = deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3});
      const ejes = reparto(L, 6.4, 0.3), portones = L > 40 ? [2, 6] : [2];
      ejes.forEach((s, k) => {
        p.cajas.push(enMuro(t, s, 0.5, 0, 0.32, 0, 6.2));
        if (k === ejes.length - 1) return;
        const c = (s + ejes[k + 1]) / 2, w = ejes[k + 1] - s - 1;
        v.cajas.push(enMuro(t, c, w, 0, 0.06, 4.5, 5.7)); al.cajas.push(enMuro(t, c, w, 0, 0.1, 5.05, 5.12), enMuro(t, c, 0.08, 0, 0.1, 4.5, 5.7));
        if (portones.includes(k)) { deEdificio(id, 'Portones', C.acero, {rugosidad: 0.6, metal: 0.3}).cajas.push(enMuro(t, c, Math.min(w, 4.2), 0, 0.12, 0, 3.9)); for (let q = 1; q < 6; q++) al.cajas.push(enMuro(t, c, Math.min(w, 4.2), 0, 0.17, q * 0.65, q * 0.65 + 0.05)); }
        else { v.cajas.push(enMuro(t, c, w, 0, 0.06, 1.3, 2.7)); al.cajas.push(enMuro(t, c, w, 0, 0.1, 1.95, 2.02), enMuro(t, c, 0.08, 0, 0.1, 1.3, 2.7)); }
      });
    }
    const A = [-13.08, -133.58], u = [0.7928, 0.6095], v = [-0.6121, 0.7908], q = (a, b, y) => [r2(A[0] + u[0] * a + v[0] * b), y, r2(A[1] + u[1] * a + v[1] * b)];
    const [a0, a1, am, b0, b1] = [5.9, 27.2, 16.55, 8.5, 57], techo = deEdificio(id, 'Nave_techo', C.rojoClaro, {dosCaras: true}), muros = deEdificio(id, 'Nave_muros', C.blanco), yb = 6.8, ya = 8.7, yc = 10.6;
    for (const [p, r] of [[[a0, b0], [a0, b1]], [[a1, b0], [a1, b1]]]) muros.caras.push([q(...p, yb), q(...r, yb), q(...r, ya), q(...p, ya)]);
    for (const b of [b0, b1]) muros.caras.push([q(a0, b, yb), q(a1, b, yb), q(a1, b, ya), q(am, b, yc), q(a0, b, ya)]);
    muros.dosCaras = true;
    techo.caras.push([q(a0 - 0.6, b0 - 0.6, ya - 0.1), q(a0 - 0.6, b1 + 0.6, ya - 0.1), q(am, b1 + 0.6, yc), q(am, b0 - 0.6, yc)], [q(a1 + 0.6, b0 - 0.6, ya - 0.1), q(a1 + 0.6, b1 + 0.6, ya - 0.1), q(am, b1 + 0.6, yc), q(am, b0 - 0.6, yc)]);
    const cinta = (a, b, y) => { const p = q(a, b, y); return p; }, vn = deEdificio(id, 'Nave_ventanas', C.vidrio, {rugosidad: 0.3});
    const g = Number(Math.atan2(v[1], v[0]).toFixed(4));
    for (const a of [a0, a1]) for (let b = b0 + 3; b < b1 - 1; b += 6) { const p = cinta(a, b, 0); vn.cajas.push([p[0], p[2], 4.6, 0.16, 7.35, 0.95, g]); }
    const nerv = deEdificio(id, 'Nave_nervaduras', C.rojo);
    // Franjas claras transversales en las dos aguas, vistas en la vista satelital (diciembre de 2026); número y ancho aproximados.
    const fr = deEdificio(id, 'Nave_franjas_claras', '#c9b3ab', {dosCaras: true, rugosidad: 0.5, nota: 'Franjas claras transversales en las dos aguas de la nave: vistas desde arriba; número y ancho aproximados.'});
    for (let b = b0 + 1.4; b < b1 - 1; b += 2.85) for (const e of [a0 - 0.2, a1 + 0.2]) fr.caras.push([q(e, b, ya + 0.02), q(e, b + 1.25, ya + 0.02), q(am, b + 1.25, yc + 0.06), q(am, b, yc + 0.06)]);
    nerv.tubos.push([...q(am, b0 - 0.6, yc + 0.08), ...q(am, b1 + 0.6, yc + 0.08), 0.3]);
    const luz = deEdificio(id, 'Lucernario', '#8d8a84', {rugosidad: 0.35, nota: 'Franja clara de la cumbrera vista en la imagen aérea.'}); for (const s of [-1, 1]) luz.caras.push([q(am - 0.2, 10, yc + 0.32), q(am - 0.2, 33, yc + 0.32), q(am - 1.7 + (s > 0 ? 0 : 0.01), 33, yc - 0.02), q(am - 1.7 + (s > 0 ? 0 : 0.01), 10, yc - 0.02)]); luz.caras.pop(); luz.dosCaras = true;
    luz.cajas.push([...[q(am - 0.95, 10, 0)].flatMap(p => [p[0], p[2]]), 0.2, 1.6, yc - 0.45, 0.75, g], [...[q(am - 0.95, 33, 0)].flatMap(p => [p[0], p[2]]), 0.2, 1.6, yc - 0.45, 0.75, g]);
    const inst = deEdificio(id, 'Azotea_equipos', '#d9dcda');
    for (const [x, z] of [[-44, -82], [-6.5, -91], [-11.5, -92.5], [-30, -107.5], [4.5, -113]]) inst.cajas.push([x, z, 2.4, 1.5, 6.8, 1.1, g]);
    for (const [a, b] of [[30.5, 20], [30.5, 34], [3, 40]]) { const p = q(a, b, 0); inst.cilindros.push([p[0], p[2], 0.35, 0.35, 6.8, 1.9, 10], [p[0], p[2], 0.55, 0.1, 8.7, 0.35, 10]); }
  }

  // Edificio 5 (aulas provisionales): un nivel, corredor techado y ritmo puerta–ventana (aproximado).
  for (const t of tramosDe([idDe(301)])) {
    const {id, L} = t, m = L / 2, largo = L > 18, frente = largo && t.n[1] > 0;
    deEdificio(id, 'Alero_rojo', C.rojo, {nota: 'Módulo de aulas de un nivel según la lámina oficial; puertas y ventanas aproximadas.'}).cajas.push(enMuro(t, m, L + (frente ? 0 : 0.6), -0.1, frente ? 2.1 : 0.45, 3.02, 3.52));
    deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.09, 0, 0.35));
    if (!largo) continue;
    if (frente) for (const s of reparto(L, 3.9, 0.3)) deEdificio(id, 'Postes_corredor', C.acero, {rugosidad: 0.6, metal: 0.3}).cajas.push(enMuro(t, s, 0.14, 1.85, 1.99, 0, 3.02));
    const n = 6;
    for (let k = 0; k < n; k++) {
      const s0 = 0.4 + (L - 0.8) * k / n, w = (L - 0.8) / n;
      if (frente) deEdificio(id, 'Puertas', C.guinda, {rugosidad: 0.6}).cajas.push(enMuro(t, s0 + 0.75, 0.95, 0, 0.09, 0.15, 2.25));
      const x0 = frente ? s0 + 1.45 : s0 + 0.35, x1 = s0 + w - 0.3;
      deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}).cajas.push(enMuro(t, (x0 + x1) / 2, x1 - x0, 0, 0.06, 1.15, 2.4));
      deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3}).cajas.push(enMuro(t, (x0 + x1) / 2, x1 - x0, 0, 0.1, 1.08, 1.16), enMuro(t, (x0 + x1) / 2, 0.07, 0, 0.1, 1.15, 2.4), enMuro(t, (x0 + x1) / 2, x1 - x0, 0, 0.1, 1.95, 2.0));
    }
  }

  // Edificio 6 (Talleres y CAE): nave blanca con ritmo de puertas y tres franjas de luz en la cubierta.
  {
    const id = idDe(300);
    for (const t of tramosDe([id])) {
      const {L} = t, m = L / 2, ejes = reparto(L, 4.9, 0.25);
      deEdificio(id, 'Faja_roja', C.rojo, {nota: 'Nave blanca con ritmo de puertas según la lámina oficial; franjas de luz vistas en la imagen aérea.'}).cajas.push(enMuro(t, m, L + 0.5, -0.12, 0.38, 6.25, 7.3));
      deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.09, 0, 0.6));
      ejes.forEach((s, k) => {
        deEdificio(id, 'Pilastras_nave', C.concreto).cajas.push(enMuro(t, s, 0.38, 0, 0.28, 0, 6.25));
        if (k === ejes.length - 1) return;
        const c = (s + ejes[k + 1]) / 2, w = ejes[k + 1] - s - 0.9;
        deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}).cajas.push(enMuro(t, c, w, 0, 0.06, 4.1, 5.6));
        deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3}).cajas.push(enMuro(t, c, w, 0, 0.1, 4.8, 4.87), enMuro(t, c, 0.07, 0, 0.1, 4.1, 5.6), enMuro(t, c, w, 0, 0.1, 4.02, 4.1));
        if (k % 2) deEdificio(id, 'Portones', C.acero, {rugosidad: 0.6, metal: 0.3}).cajas.push(enMuro(t, c, 2.6, 0, 0.12, 0, 2.9));
        else deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}).cajas.push(enMuro(t, c, w, 0, 0.06, 1.3, 2.7));
      });
    }
    const luz = deEdificio(id, 'Franjas_de_luz', '#ece6da', {rugosidad: 0.4});
    const enNave = (u, v) => [34.06 + 0.7687 * u - 0.6232 * v, -96.44 + 0.6397 * u + 0.7821 * v];
    for (const [a, b] of [6.7, 16.5, 26.6].map(v => [enNave(1.2, v), enNave(29.2, v)])) { const L = largoDe(a, b); luz.cajas.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, 1.5, 6.8, 0.55, Number(Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4))]); }
    for (const [x, z] of [[24, -80], [39, -76], [30, -66], [44, -73]]) deEdificio(id, 'Azotea_equipos', '#d9dcda').cilindros.push([x, z, 0.4, 0.4, 6.8, 0.6, 10], [x, z, 0.6, 0.15, 7.4, 0.35, 10]);
  }

  // CIIEMAD: tres niveles. Sin foto de fachada: bandas, ventana corrida y aletas son aproximadas.
  for (const t of tramosDe([CIIEMAD])) {
    const {id, L} = t, m = L / 2, ejes = reparto(L, 3.1, 0.35);
    const banda = deEdificio(id, 'Bandas_concreto', C.concreto, {nota: 'Sin fotografía de fachada: composición aproximada. La imagen aérea sugiere más altura que la modelada.'});
    for (const [y0, y1] of [[2.9, 3.9], [6.3, 7.3], [9.7, 11.0]]) banda.cajas.push(enMuro(t, m, L + 0.6, -0.12, 0.35, y0, y1));
    deEdificio(id, 'Zocalo_gris', C.zocalo).cajas.push(enMuro(t, m, L + 0.1, 0, 0.1, 0, 0.7));
    for (const [y0, y1] of [[1.1, 2.9], [4.4, 6.3], [7.8, 9.7]]) { deEdificio(id, 'Ventanas', C.vidrio, {rugosidad: 0.3}).cajas.push(enMuro(t, m, L - 0.8, 0, 0.06, y0, y1)); deEdificio(id, 'Canceleria', C.aluminio, {rugosidad: 0.5, metal: 0.3}).cajas.push(enMuro(t, m, L - 0.8, 0, 0.1, y0 + 1.2, y0 + 1.27)); }
    for (const s of ejes) deEdificio(id, 'Aletas', C.blanco).cajas.push(enMuro(t, s, 0.26, 0, 0.42, 0, 9.7));
    if (t.n[0] < 0) puerta(t, m, L > 20 ? 3.2 : 2, 2.5, L > 20);
    if (L > 20 && t.n[0] > 0) for (let s = 2.5; s < L - 1; s += 3.4) deEdificio(id, 'Azotea_equipos', '#e6e7e3', {nota: 'Franja clara con equipos en el borde oriente: vista en la imagen aérea.'}).cajas.push(enMuro(t, s, 2.2, -2.6, -1.1, 10.2, 11.3));
  }

  // Equipos vistos como marcas claras u oscuras en las azoteas 1, 2 y 3.
  for (const [n, lista] of [[298, [[101.5, -238], [104.5, -240.5], [103, -233.5], [106.5, -236.5]]], [302, [[71.5, -192.5], [61, -199]]], [303, [[90.5, -176.5]]], [304, [[92, -164.5], [97.5, -160.5]]], [305, [[125, -142.5], [122.5, -145]]], [306, [[122.6, -127.4], [133.4, -138.4], [143.6, -130.4]]], [314, [[25, -152.6], [28.5, -151], [93.5, -113], [68, -133], [56, -145.5]]], [315, [[112, -106], [121, -100]]]])
    for (const [x, z] of lista) deEdificio(idDe(n), 'Azotea_equipos', '#d9dcda', {nota: 'Marcas de equipo vistas en la imagen aérea; tipo y tamaño aproximados.'}).cajas.push([x, z, 2.2, 1.3, 6.8, 0.95, 0.66], [x + 1.4, z + 1.1, 0.9, 0.9, 6.8, 0.6, 0.66]);
  // Tinacos y cubos de la ronda anterior: se conservan los que no caen en un patio, el domo o la nave.
  const nave = [[-13.6, -124.3], [4.4, -110.2], [-27, -71], [-44.5, -84.5]], domo = [[122, -238.5], [132.5, -230], [120, -216], [109.5, -224.5]];
  const estorba = p => Object.values(PATIOS).some(a => dentroDe(p, a) || a.some((q, i) => { const b = a[(i + 1) % 4], L = largoDe(q, b), t = Math.max(0, Math.min(1, ((p[0] - q[0]) * (b[0] - q[0]) + (p[1] - q[1]) * (b[1] - q[1])) / L ** 2)); return largoDe(p, mezcla(q, b, t)) < 2.4; })) || dentroDe(p, nave) || dentroDe(p, domo);
  for (const a of ent.azoteas) { a.tinacos = a.tinacos.filter(p => !estorba(p)); if (a.escalera && estorba(a.escalera)) delete a.escalera; if (a.id === CIIEMAD) a.escalera = [-66, -3.5]; if (a.id === idDe(300) || a.id === idDe(301)) delete a.escalera; }

  // ---------------------------------------------------------------- suelos
  const losa = (nombre, color, p, y, h = [], extra = {}) => pz(nombre, color, {grupo: 'Suelos_detalle', sinSombra: true, ...extra}).losas.push({p: p.map(q => q.map(r2)), h, y});
  const borde = (p, cerrado = true, nombre = 'Guarnicion_detalle', alto = 0.2, ancho = 0.18, color = C.guarnicion) => { const g = pz(nombre, color, {grupo: 'Suelos_detalle', sinSombra: true}); for (let i = cerrado ? 0 : 1; i < p.length; i++) { const a = p[(i - 1 + p.length) % p.length], b = p[i], L = largoDe(a, b); if (L > 0.1) g.cajas.push([r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2), r2(L + ancho), ancho, 0, alto, Number(Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4))]); } };
  const linea = (nombre, color, a, b, w, y, grupo = 'Suelos_detalle') => { const L = largoDe(a, b); if (L < 0.05) return; const n = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; pz(nombre, color, {grupo, sinSombra: true}).caras.push([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]].map(([x, z]) => [r2(x), y, r2(z)])); };

  // Marco del estacionamiento norte: s metros a lo largo de la barda noroeste desde la esquina de Acueducto, d metros hacia dentro.
  const B = (s, d) => [r2(87.87 - 0.6274 * s + 0.7787 * d), r2(-302.82 + 0.7787 * s + 0.6274 * d)];
  const giroS = Number(Math.atan2(0.7787, -0.6274).toFixed(4)), giroD = Number(Math.atan2(0.6274, 0.7787).toFixed(4));
  const Y = 0.135, YR = 0.158;
  const loteNorte = [B(12, 32), B(12, 26), B(16.5, 14), B(20, 2), B(152, 2), B(152, 33), B(100, 33), B(60, 33), B(35, 34)];
  losa('estacionamiento_norte', C.asfalto, loteNorte, Y, [], {nota: 'Asfalto, filas de cajones y camellones trazados sobre la imagen aérea.'});
  losa('estacionamiento_acceso', C.asfalto, [[112.4, -282.4], [106.2, -287.4], [102.2, -282.6], [98.8, -279], ...[B(12, 26), B(12, 32), B(30, 34)], [100.8, -266.6], [104.6, -272.6]], Y - 0.004);
  losa('plaza_estacionamiento_poniente', C.losaClara, [B(152, 2), B(184, 3), B(182, 14), B(172, 33), B(152, 33)], Y);
  borde([B(20, 2), B(152, 2), B(184, 3)], false); borde([B(16.5, 14), B(20, 2)], false);
  const autos = [], AUTO = (p, giro, k) => { if ((k * 7 + 3) % 10 < 7) autos.push([r2(p[0]), r2(p[1]), giro, (k * 5 + 2) % 10]); };
  let cuenta = 0;
  /** Fila de cajones entre s0 y s1 con el fondo en d0 y la boca en d1 (metros del marco). */
  const filaS = (s0, s1, d0, d1, fondo = true) => { const n = Math.round((s1 - s0) / 2.5), w = (s1 - s0) / n; for (let k = 0; k <= n; k++) linea('Rayas_cajon_detalle', C.raya, B(s0 + k * w, d0), B(s0 + k * w, d1), 0.12, YR); if (fondo) linea('Rayas_cajon_detalle', C.raya, B(s0, d0), B(s1, d0), 0.12, YR); for (let k = 0; k < n; k++) AUTO(B(s0 + (k + 0.5) * w, (d0 + d1) / 2), giroD, cuenta++); return n; };
  const filaD = (d0, d1, s0, s1, fondo = true) => { const n = Math.round((d1 - d0) / 2.5), w = (d1 - d0) / n; for (let k = 0; k <= n; k++) linea('Rayas_cajon_detalle', C.raya, B(s0, d0 + k * w), B(s1, d0 + k * w), 0.12, YR); if (fondo) linea('Rayas_cajon_detalle', C.raya, B(s0, d0), B(s0, d1), 0.12, YR); for (let k = 0; k < n; k++) AUTO(B((s0 + s1) / 2, d0 + (k + 0.5) * w), giroS, cuenta++); return n; };
  let cajones = filaS(24, 106.5, 2.3, 7.3);
  // Camellón central con árboles grandes y cajones a los dos lados.
  const camellon = (s0, s1, d0, d1) => { const p = [B(s0, d0), B(s1, d0), B(s1, d1), B(s0, d1)]; losa('jardin_camellones', C.pasto, p, 0.19); borde(p, true, 'Guarnicion_detalle', 0.24, 0.2); };
  for (const [a, b] of [[36, 44], [59, 73], [82, 100]]) camellon(a, b, 13.4, 22.6);
  camellon(44, 59, 17.6, 18.4); camellon(73, 82, 17.6, 18.4);
  for (const [a, b] of [[44, 59], [73, 82]]) cajones += filaS(a + 0.4, b - 0.4, 17.4, 12.6, false) + filaS(a + 0.4, b - 0.4, 18.6, 23.4, false);
  camellon(103.5, 109, 12, 28.5);
  cajones += filaD(12, 28.5, 109.2, 114.2, false);
  camellon(125.2, 126, 9.5, 29); cajones += filaD(9.5, 29, 125, 120, false) + filaD(9.5, 29, 126.2, 131.2, false);
  camellon(145.6, 146.4, 4.5, 28); cajones += filaD(4.5, 28, 145.4, 140.4, false) + filaD(4.5, 28, 146.6, 151.6, false);
  cajones += filaD(19, 31.5, 163, 158, true);
  // Flechas de circulación.
  for (const [s, d, g] of [[60, 27.5, 1], [95, 27.5, 1], [60, 9.9, -1], [95, 9.9, -1], [30, 24, 1]]) { linea('Rayas_cajon_detalle', C.raya, B(s - 1.4 * g, d), B(s + 1 * g, d), 0.2, YR); pz('Rayas_cajon_detalle', C.raya).caras.push([B(s + 1 * g, d - 0.55), B(s + 2.2 * g, d), B(s + 1 * g, d + 0.55)].map(([x, z]) => [x, YR, z])); }
  // Vialidad de adoquín alrededor de la Planta Piloto y sus cajones.
  losa('plaza_adoquin_planta_piloto', C.adoquin, [B(172, 11.5), B(255, 11.5), [-66.5, -86], [-59.5, -72.5], [-37, -54], [-29.5, -60], [-51.5, -77.5], [-55.6, -84], B(249, 19.6), B(172, 19.6)], Y, [], {nota: 'Pavimento rojizo visto en la imagen aérea.'});
  borde([B(172, 11.5), B(255, 11.5), [-66.5, -86], [-59.5, -72.5], [-37, -54]], false); borde([[-29.5, -60], [-51.5, -77.5], [-55.6, -84]], false);
  losa('estacionamiento_planta_piloto', C.adoquin, [B(229, 19.6), B(249, 19.6), B(249, 24.8), B(229, 24.8)], Y);
  losa('estacionamiento_planta_piloto', C.adoquin, [B(226, 6.4), B(247, 6.4), B(247, 11.5), B(226, 11.5)], Y);
  cajones += filaS(229, 249, 24.6, 19.8) + filaS(226, 247, 6.6, 11.3);
  // CIIEMAD: estacionamiento, camellón y explanada.
  const loteC = [[-150.5, 12.5], [-140, -3.6], [-132, -8.6], [-109, 15.6], [-112, 27], [-125, 45.5], [-149, 28.5]].filter(enPredio);
  losa('estacionamiento_ciiemad', C.asfalto, loteC, Y, [], {nota: 'Asfalto y cajones vistos en la imagen aérea.'}); borde(loteC);
  const isla = [[-146.6, 13.4], [-138.6, 6.6], [-119, 22.6], [-125.5, 30.4]];
  losa('jardin_camellones', C.pasto, isla, 0.19); borde(isla, true, 'Guarnicion_detalle', 0.24, 0.2);
  /** Fila libre: a→b es la línea del fondo; los cajones salen hacia el lado de la normal (nx, nz). */
  const filaLibre = (a, b, lado, fondo = 4.8, y = YR, k0 = 0) => { const L = largoDe(a, b), n = Math.round(L / 2.5), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1] * lado, u[0] * lado]; for (let k = 0; k <= n; k++) { const p = mezcla(a, b, k / n); linea('Rayas_cajon_detalle', C.raya, p, [p[0] + v[0] * fondo, p[1] + v[1] * fondo], 0.12, y); } linea('Rayas_cajon_detalle', C.raya, a, b, 0.12, y); for (let k = 0; k < n; k++) { const p = mezcla(a, b, (k + 0.5) / n); AUTO([p[0] + v[0] * fondo / 2, p[1] + v[1] * fondo / 2], Number(Math.atan2(v[1], v[0]).toFixed(4)), cuenta++ + k0); } return n; };
  cajones += filaLibre([-146, 28.6], [-126, 43.4], -1) + filaLibre([-137.6, 5.8], [-120.4, 20], -1, 4.6);
  losa('estacionamiento_ciiemad_jardin', C.losaClara, [[-86.4, 5.6], [-70, 18.8], [-73.6, 23.8], [-90, 10.6]], 0.1); cajones += filaLibre([-85.8, 6], [-70.8, 18], 1, 4.8, 0.125);
  linea('Rayas_cajon_accesible', '#3f74b5', [-127.8, 1.2], [-114.4, 12.2], 0.3, YR);
  for (const k of [0, 1, 2]) { const p = mezcla([-126, 3.6], [-117.5, 10.6], k / 2); losa('cancha_cajon_accesible', '#5b8dc6', [[p[0] - 1.6, p[1] - 1.7], [p[0] + 0.6, p[1] + 0.1], [p[0] - 1.5, p[1] + 2.8], [p[0] - 3.7, p[1] + 1]], YR); }
  losa('plaza_ciiemad', C.losaClara, [[-97.6, -66.2], [-88, -76], [-82.4, -71.6], [-65, -58.6], [-61, -56.4], [-66.6, -35.4], [-76, -26.6], [-89.4, -37.4], [-93.6, -46.2], [-105.4, -56.6]].filter(enPredio), Y, [], {nota: 'Explanada de concreto vista en la imagen aérea.'});
  losa('plaza_ciiemad_andador', C.losaClara, [[-76, -26.6], [-82, -26.4], [-88.6, -22], [-90.6, -14], [-88, -8], [-107, 14], [-104, 16.4], [-83.6, -7.6], [-79, -11.4], [-75.6, -18], [-71.8, -31]], Y - 0.004);
  autos.forEach(a => ent.vida.autos.push(a));
  ent.detalleUPIBI = {cajones, autos: autos.length};

  // Campo, Desierto, jardines del frente y arroyo de tezontle de la pista.
  losa('jardin_campo_seco', C.pastoSeco, [[-27, -47], [-14, -36], [-4, -20.6], [26, -1.4], [51, 20.6], [88, 48], [99, 55], [164, 56.6], [176, 74], [207, 70.5], [198, 45], [167, -7], [152, -33], [138, -40], [113, -58], [103, -62], [96, -62.6], [86, -53.4], [70, -66], [64, -62], [50, -51], [44, -48], [36, -33.6], [10, -52.6], [2.4, -56.6], [-15.6, -71.4], [-25, -60.4]], 0.066, [], {nota: 'Pasto seco del campo visto en la imagen aérea.'});
  const desierto = [[-7.4, -18.4], [25, 1.8], [50, 23.6], [85, 50.4], [76.4, 58], [66, 72], [58, 74], [46, 68.4], [30, 65.6], [12, 65.6], [-6, 70], [-20, 81], [-30, 99], [-32.4, 118], [-32.4, 196], [-30, 214], [-40, 226], [-188.6, 91.4], [-213.4, 69], [-209.4, 60.4], [-185.4, 65.8], [-169.4, 44.6], [-150.2, 30.4], [-125.4, 51.4], [-90, 80.6], [-59, 43.6], [-42, 24]];
  losa('jardin_matorral', C.matorral, desierto, 0.066, [], {nota: 'Terreno sin construir con matorral bajo visto en la imagen aérea.'});
  const vereda = [[-50.4, 40.4], [-45, 58], [-36.6, 82], [-31.6, 94]]; for (let i = 1; i < vereda.length; i++) linea('plaza_vereda_tierra', C.tierra, vereda[i - 1], vereda[i], 2.2, 0.09 + i * 0.001);
  const estadio = (x0, x1, z0, z1, r0, r1) => { const cx = (x0 + x1) / 2, a = (x1 - x0) / 2, p = []; for (let k = 0; k <= 18; k++) { const t = Math.PI + Math.PI * k / 18; p.push([cx + a * Math.cos(t), z0 + r0 + r0 * Math.sin(t)]); } for (let k = 0; k <= 18; k++) { const t = Math.PI * k / 18; p.push([cx + a * Math.cos(t), z1 - r1 + r1 * Math.sin(t)]); } return p; };
  const pistaFuera = estadio(-31, 67, 66.4, 240, 47, 43), pistaDentro = estadio(-20.4, 57.4, 76, 230, 38, 35);
  losa('pista_tezontle', C.tezontle, pistaFuera, 0.19, [pistaDentro], {nota: 'Pista de tezontle de unos 10 m de ancho, medida sobre la imagen aérea: OSM sólo traza su borde interior.'});
  losa('jardin_campo_pista', C.pastoPista, pistaDentro, 0.2); borde(pistaDentro, true, 'Guarnicion_pista', 0.28, 0.16);
  losa('jardin_sur', C.pasto, [[-28, 220], [-12, 236], [4, 243.4], [24, 243.4], [34, 241], [34, 292], [-38.6, 228.4]].filter(enPredio), 0.066);
  losa('estacionamiento_acceso_sur', C.asfalto, [[35.4, 240], [42.4, 238], [43.6, 262], [47.4, 276], [50, 282.6], [40.6, 298.6], [35.2, 293.4]], 0.09, [], {nota: 'Vialidad del acceso sur vista en la imagen aérea.'});
  borde([[35.4, 240], [35.2, 293.4]], false); borde([[42.4, 238], [43.6, 262]], false);
  // Emblema del jardín oriente: pavimento verde con estrella clara (se dibuja sin escudo).
  const em = [130, -163]; pz('plaza_emblema', '#86a9ab', {grupo: 'Suelos_detalle', sinSombra: true, nota: 'Pavimento verde con figura clara visto en la imagen aérea; dibujo esquemático.'}).cilindros.push([...em, 4.6, 4.6, 0, 0.16, 24]);
  for (let k = 0; k < 8; k++) { const t = k * Math.PI / 4, l = k % 2 ? 2 : 3.6; pz('plaza_emblema_estrella', C.blanco, {grupo: 'Suelos_detalle', sinSombra: true}).caras.push([[em[0] + Math.cos(t - 0.5) * 0.7, 0.18, em[1] + Math.sin(t - 0.5) * 0.7], [em[0] + Math.cos(t) * l, 0.18, em[1] + Math.sin(t) * l], [em[0] + Math.cos(t + 0.5) * 0.7, 0.18, em[1] + Math.sin(t + 0.5) * 0.7]]); }

  // Guarniciones y eje vial de la ronda anterior: sólo fuera de los lotes que ahora tienen su propio trazo.
  const lotes = [loteNorte, [B(12, 26), B(12, 34), B(172, 33), B(184, 3), B(152, 2), B(20, 2)], loteC, [B(150, 0), B(150, 34), B(258, 25), [-66, -84], [-36, -50], [-26, -58], [-50, -76], B(258, 4)], [[112.4, -283.2], [106.2, -288.2], [94, -280], [97, -258], [104.6, -272.6]]];
  const enLote = p => lotes.some(a => dentroDe(p, a));
  const recorta = lista => lista.flatMap(p => { const t = []; let act = []; for (let i = 0; i < p.length; i++) { if (enLote(p[i]) || (i && enLote(mezcla(p[i - 1], p[i], 0.5)))) { if (act.length > 1) t.push(act); act = enLote(p[i]) ? [] : [p[i]]; } else act.push(p[i]); } if (act.length > 1) t.push(act); return t; });
  ent.guarniciones.viales = recorta(ent.guarniciones.viales); ent.guarniciones.ejes = recorta(ent.guarniciones.ejes);

  // ---------------------------------------------------------------- canchas
  const G = 'Canchas_detalle', cancha = (nombre, color, x0, z0, x1, z1, y, hueco) => pz(nombre, color, {grupo: G, sinSombra: true}).losas.push({p: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ...(hueco ? {h: [[[hueco[0], hueco[1]], [hueco[0], hueco[3]], [hueco[2], hueco[3]], [hueco[2], hueco[1]]]]} : {}), y});
  const ln = (x0, z0, x1, z1, w = 0.09, y = 0.225) => linea('Lineas_cancha_detalle', C.raya, [x0, z0], [x1, z1], w, y, G);
  const marco = (x0, z0, x1, z1) => { ln(x0, z0, x1, z0); ln(x1, z0, x1, z1); ln(x1, z1, x0, z1); ln(x0, z1, x0, z0); };
  const arco = (x, z, r, a0, a1, n = 20) => { for (let k = 0; k < n; k++) { const t = a0 + (a1 - a0) * k / n, s = a0 + (a1 - a0) * (k + 1) / n; ln(x + r * Math.cos(t), z + r * Math.sin(t), x + r * Math.cos(s), z + r * Math.sin(s)); } };
  losa('estacionamiento_patio_canchas', '#a3a39b', [[78, 60], [152, 61.6], [152.4, 88], [146, 98], [126.4, 128], [122.6, 158.6], [100.4, 163], [100, 191], [77, 191.6]], 0.1, [], {nota: 'Patio de asfalto de las canchas visto en la imagen aérea.'});
  for (const [z0, z1] of [[73, 105.5], [115.5, 147], [156.5, 188.5]]) {
    const a = z0 + 3.4, b = z1 - 3.4, cx = 88.6, x0 = 81.4, x1 = 95.8; cancha('cancha_borde_terracota', C.borde, 79, z0, 98.5, z1, 0.17, [x0, a, x1, b]);
    cancha('cancha_basquetbol', C.azul, x0, a, x1, b, 0.17);
    marco(x0 + 0.25, a + 0.25, x1 - 0.25, b - 0.25); ln(x0 + 0.25, (a + b) / 2, x1 - 0.25, (a + b) / 2); arco(cx, (a + b) / 2, 1.8, 0, Math.PI * 2, 24);
    for (const [z, s] of [[a, 1], [b, -1]]) {
      cancha('cancha_area_verde', C.verdeCancha, cx - 2.45, Math.min(z, z + s * 5.8), cx + 2.45, Math.max(z, z + s * 5.8), 0.2);
      marco(cx - 2.45, Math.min(z + s * 0.25, z + s * 5.8), cx + 2.45, Math.max(z + s * 0.25, z + s * 5.8)); arco(cx, z + s * 5.8, 1.8, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : Math.PI * 2, 14); arco(cx, z + s * 1.5, 6.3, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : Math.PI * 2, 24);
      const t = pz('Tableros_detalle', '#f7f7f4', {grupo: G}), ps = pz('Postes_cancha_detalle', '#e4e5e1', {grupo: G, rugosidad: 0.5, metal: 0.3});
      ps.cajas.push([cx, z - s * 1.2, 0.22, 0.22, 0, 3.3, 0]); ps.tubos.push([cx, 3.2, z - s * 1.2, cx, 3.45, z + s * 1.1, 0.14], [cx, 2.4, z - s * 1.2, cx, 3.2, z + s * 0.4, 0.1]);
      t.cajas.push([cx, z + s * 1.15, 1.8, 0.06, 2.9, 1.05, 0]); const aro = pz('Aros_detalle', '#d2592c', {grupo: G, rugosidad: 0.5});
      for (let k = 0; k < 8; k++) { const p = k * Math.PI / 4, q = p + Math.PI / 4; aro.tubos.push([cx + 0.23 * Math.cos(p), 3.05, z + s * 1.45 + 0.23 * Math.sin(p), cx + 0.23 * Math.cos(q), 3.05, z + s * 1.45 + 0.23 * Math.sin(q), 0.04]); }
      t.cajas.push([cx, z + s * 1.195, 0.6, 0.02, 3.05, 0.45, 0]); aro.cajas.push([cx, z + s * 1.215, 0.62, 0.02, 3.05, 0.05, 0], [cx, z + s * 1.215, 0.62, 0.02, 3.47, 0.05, 0]);
    }
  }
  // Tres canchas con muro divisorio a la mitad (frontenis).
  for (const x0 of [105, 123, 141]) {
    const x1 = x0 + 9.4; cancha('cancha_borde_terracota', C.borde, x0 - 0.9, 64.2, x1 + 0.6, 94, 0.17, [x0, 65.4, x1 - 0.5, 92.8]); cancha('cancha_frontenis', C.azul, x0, 65.4, x1 - 0.5, 92.8, 0.17);
    marco(x0 + 0.2, 65.6, x1 - 0.7, 92.6); for (const z of [71.4, 86.4]) ln(x0 + 0.2, z, x1 - 0.7, z); for (const [a, b] of [[65.6, 71.4], [86.4, 92.6]]) ln((x0 + x1 - 0.5) / 2, a, (x0 + x1 - 0.5) / 2, b);
    pz('Muro_frontenis', '#d9d6cc', {grupo: G, nota: 'Muro que divide cada cancha, deducido de su sombra; alto aproximado.'}).cajas.push([(x0 + x1 - 0.5) / 2, 76.8, 9.6, 0.35, 0, 5, 0], [x0 - 0.35, 78.4, 0.25, 2.8, 0, 3.4, 0], [x0 - 0.35, 75.2, 0.25, 2.8, 0, 3.4, 0]);
    for (const s of [-1, 1]) { pz('Banda_frontenis', '#c8463a', {grupo: G}).cajas.push([(x0 + x1 - 0.5) / 2, 76.8 + s * 0.185, 9.4, 0.03, 0.9, 0.1, 0], [(x0 + x1 - 0.5) / 2, 76.8 + s * 0.185, 9.4, 0.03, 4.6, 0.1, 0]); }
  }
  for (const [z0, z1] of [[100.5, 124.5], [134, 157.5]]) {
    const m = (z0 + z1) / 2; cancha('cancha_borde_terracota', C.borde, 108, z0, 122.6, z1, 0.17, [111, m - 9, 120, m + 9]); cancha('cancha_voleibol', C.azul, 111, m - 9, 120, m + 9, 0.17); cancha('cancha_area_verde', C.verdeCancha, 111, m - 3, 120, m + 3, 0.2);
    marco(111.05, m - 8.95, 119.95, m + 8.95); for (const z of [m - 3, m, m + 3]) ln(111, z, 120, z);
    const ps = pz('Postes_cancha_detalle', '#e4e5e1', {grupo: G}); for (const x of [110.2, 120.8]) ps.cilindros.push([x, m, 0.06, 0.06, 0, 2.5, 8]);
    pz('Redes_detalle', '#f5f5f2', {grupo: G, opacidad: 0.55}).cajas.push([115.5, m, 10.4, 0.03, 1.43, 1, 0]); ps.cajas.push([115.5, m, 10.4, 0.05, 2.38, 0.06, 0], [115.5, m, 10.4, 0.05, 1.42, 0.04, 0]);
  }
  // Jardineras entre canchas, con pasto y guarnición.
  for (const [x0, z0, x1, z1] of [[101.6, 101, 105, 158], [79, 108.4, 100, 111.6], [105.6, 127.4, 117, 130.4], [74.6, 74, 77, 187]]) { const p = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; losa('jardin_jardineras', C.pasto, p, 0.2); borde(p, true, 'Guarnicion_detalle', 0.3, 0.2); }
  // Campo de futbol: porterías vistas en la imagen; líneas ilustrativas.
  {
    const a = [96.6, -28.2], b = [158.6, 37.2], L = largoDe(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], W = 26, P = (s, d) => [r2(a[0] + u[0] * s + v[0] * d), r2(a[1] + u[1] * s + v[1] * d)], g = Number(Math.atan2(v[1], v[0]).toFixed(4));
    pz('cancha_futbol', '#a9b97c', {grupo: G, sinSombra: true, nota: 'Orientación y porterías vistas en la imagen aérea; ancho y líneas ilustrativos.'}).losas.push({p: [P(-1, -W - 1), P(L + 1, -W - 1), P(L + 1, W + 1), P(-1, W + 1)], y: 0.092});
    const l = (p, q) => linea('Lineas_cancha_detalle', C.raya, p, q, 0.14, 0.112, G), caja = (s0, s1, d) => { l(P(s0, -d), P(s1, -d)); l(P(s1, -d), P(s1, d)); l(P(s1, d), P(s0, d)); };
    l(P(0, -W), P(L, -W)); l(P(L, -W), P(L, W)); l(P(L, W), P(0, W)); l(P(0, W), P(0, -W)); l(P(L / 2, -W), P(L / 2, W)); caja(0, 14, 16); caja(L, L - 14, 16); caja(0, 5, 8); caja(L, L - 5, 8);
    for (let k = 0; k < 28; k++) { const t = k * Math.PI / 14, s = t + Math.PI / 14; l(P(L / 2 + 8 * Math.cos(t), 8 * Math.sin(t)), P(L / 2 + 8 * Math.cos(s), 8 * Math.sin(s))); }
    const po = pz('Porterias_detalle', '#f2f2ee', {grupo: G, rugosidad: 0.5}), red = pz('Redes_porteria', '#f5f5f2', {grupo: G, opacidad: 0.3});
    const porteria = (c, ux, uz, ap = 7.32, h = 2.44, f = 1.6) => { const w = [-uz, ux], q = (d, t, y) => [r2(c[0] + w[0] * d + ux * t), y, r2(c[1] + w[1] * d + uz * t)], e = ap / 2; po.tubos.push([...q(-e, 0, 0), ...q(-e, 0, h), 0.12], [...q(e, 0, 0), ...q(e, 0, h), 0.12], [...q(-e, 0, h), ...q(e, 0, h), 0.12], [...q(-e, 0, h), ...q(-e, f, 0.06), 0.08], [...q(e, 0, h), ...q(e, f, 0.06), 0.08], [...q(-e, f, 0.06), ...q(e, f, 0.06), 0.08]); red.caras.push([q(-e, 0, h), q(e, 0, h), q(e, f, 0.06), q(-e, f, 0.06)]); };
    porteria(P(0, 0), -u[0], -u[1]); porteria(P(L, 0), u[0], u[1]);
    // Porterías chicas dentro de la pista.
    porteria([10, 119], -1, 0, 5, 2, 1.2); porteria([-16, 192], -1, 0, 5, 2, 1.2); porteria([53, 164], 1, 0, 5, 2, 1.2);
    void g;
  }
  // Las superficies deportivas de la ronda anterior quedan sustituidas por estas; el resto del inventario por zonas se conserva.
  ent.detallesZonas.superficiesExtra = (ent.detallesZonas.superficiesExtra ?? []).filter(s => s.tipo !== 'cancha'); ent.canchas = [];
  ent.detallesZonas.setos = [];

  // ---------------------------------------------------------------- cubiertas, andadores techados y construcciones menores
  const G2 = 'Cubiertas_detalle';
  /** Andador techado de cubierta curva entre a y b. */
  const andador = (a, b, w = 4.4, h = 2.7, color = C.lamina_gris, nombre = 'Andador_techado') => {
    const L = largoDe(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], c = pz(nombre, color, {grupo: G2, dosCaras: true, rugosidad: 0.6, nota: 'Cubierta gris vista en la imagen aérea; altura y postes aproximados.'}), po = pz('Andador_postes', C.acero, {grupo: G2, rugosidad: 0.6, metal: 0.3}), N = 6, q = (s, k) => { const t = Math.PI * k / N; return [r2(a[0] + u[0] * s - n[0] * Math.cos(t) * w / 2), r2(h + Math.sin(t) * w * 0.2), r2(a[1] + u[1] * s - n[1] * Math.cos(t) * w / 2)]; };
    for (let k = 0; k < N; k++) c.caras.push([q(0, k), q(L, k), q(L, k + 1), q(0, k + 1)]);
    const m = Math.max(1, Math.round(L / 4)), g = Number(Math.atan2(u[1], u[0]).toFixed(4));
    for (let i = 0; i <= m; i++) { const s = 0.15 + (L - 0.3) * i / m; for (const e of [-1, 1]) { const x = r2(a[0] + u[0] * s + n[0] * e * (w / 2 - 0.12)), z = r2(a[1] + u[1] * s + n[1] * e * (w / 2 - 0.12)); po.cajas.push([x, z, 0.12, 0.12, 0, h + 0.05, g]); } for (let k = 0; k < N; k++) { const [c0, c1] = [q(s, k), q(s, k + 1)]; po.tubos.push([c0[0], c0[1] - 0.07, c0[2], c1[0], c1[1] - 0.07, c1[2], 0.08]); } }
    for (const e of [-1, 1]) po.tubos.push([r2(a[0] + n[0] * e * w / 2), h, r2(a[1] + n[1] * e * w / 2), r2(b[0] + n[0] * e * w / 2), h, r2(b[1] + n[1] * e * w / 2), 0.1]);
    const p = [[-1, 0], [-1, L], [1, L], [1, 0]].map(([e, s]) => [r2(a[0] + u[0] * s + n[0] * e * (w / 2 - 0.5)), r2(a[1] + u[1] * s + n[1] * e * (w / 2 - 0.5))]);
    losa('plaza_andador_techado', C.losaClara, p, 0.17);
  };
  andador([161.4, -219.6], [122.6, -169.8]); andador([109.4, -139.4], [93.8, -118.6], 3.6); andador([79.8, -231.6], [64.6, -212.2], 3); andador([46.4, -196], [27.6, -163.2], 3.6); andador([9.4, -83.2], [3, -77.6], 2.8); andador([47.6, -57.4], [60.4, -66.8], 4.6);
  /** Cubierta plana ligera sobre postes. */
  const cubierta = (p, h, color, nombre, nota, piso = true) => { pz(nombre, color, {grupo: G2, dosCaras: true, nota}).losas.push({p, y: h + 0.16}, {p, y: h}); p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = largoDe(a, b), g = Number(Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4)); pz(nombre, color).cajas.push([r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2), r2(L + 0.1), 0.12, h - 0.05, 0.24, g]); const n = Math.max(1, Math.round(L / 5)); for (let k = 0; k < n; k++) { const q = mezcla(a, b, k / n), c = p.reduce((s, r) => [s[0] + r[0] / p.length, s[1] + r[1] / p.length], [0, 0]), l = largoDe(q, c); pz('Andador_postes', C.acero, {grupo: G2}).cajas.push([r2(q[0] + (c[0] - q[0]) / l * 0.3), r2(q[1] + (c[1] - q[1]) / l * 0.3), 0.14, 0.14, 0, h, g]); } }); if (piso) losa('plaza_bajo_cubierta', C.losaClara, p, 0.1); };
  cubierta([[101, -273], [107, -279], [112.6, -273], [107, -268.2]], 3.2, C.lamina, 'Cubierta_acceso', 'Techo blanco de la caseta de acceso visto en la imagen aérea.', false);
  Object.assign(ent.casetas[0], {x: 106.6, z: -273.4});
  cubierta([[32, -119], [38, -126], [41.5, -123.5], [36, -116]], 3, C.lamina, 'Cubierta_bosque', 'Cubierta clara entre los árboles vista en la imagen aérea.');
  cubierta([[80, -86], [87, -95], [90.5, -91], [84, -82]], 3, C.lamina, 'Cubierta_plaza', 'Cubierta blanca junto a Aulas vista en la imagen aérea.');
  // Terraza con pérgola junto al claustro de Aulas.
  { const p = [[73.6, -98.4], [79, -105], [89, -96.4], [83.4, -89.8]]; losa('plaza_terraza', '#d9b9a4', p, 0.2); borde(p, true, 'Guarnicion_detalle', 0.24, 0.2); const pg = pz('Pergola', C.madera, {grupo: G2, nota: 'Terraza con retícula rojiza vista en la imagen aérea; pérgola aproximada.'}); for (let k = 0; k <= 9; k++) { const a = mezcla(p[0], p[3], k / 9), b = mezcla(p[1], p[2], k / 9); pg.tubos.push([a[0], 2.9, a[1], b[0], 2.9, b[1], 0.12]); } for (const t of [0.03, 0.5, 0.97]) { const a = mezcla(p[0], p[1], t), b = mezcla(p[3], p[2], t); pg.tubos.push([a[0], 2.75, a[1], b[0], 2.75, b[1], 0.16]); for (const s of [0.02, 0.5, 0.98]) { const q = mezcla(a, b, s); pg.cajas.push([r2(q[0]), r2(q[1]), 0.18, 0.18, 0, 2.75, 0.66]); } } }
  /** Construcción menor: volumen, zócalo, faja, puerta y ventanas. */
  const caseta = (p, h, techo, nota, {muro = C.beige, aguas = false} = {}) => {
    const cw = areaDe(p) > 0 ? 1 : -1; let i0 = 0;
    pz('Construcciones_menores_techo_' + techo.slice(1), techo, {grupo: 'Construcciones_menores', nota}).losas.push({p, y: h + (aguas ? 0.02 : 0)});
    const lados = p.map((a, i) => { const b = p[(i + 1) % p.length], L = largoDe(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return {id: '', a, b, u, n: [u[1] * cw, -u[0] * cw], L}; }); lados.forEach((t, i) => { if (t.L > lados[i0].L) i0 = i; });
    const m = pz('Construcciones_menores_muro_' + muro.slice(1), muro, {grupo: 'Construcciones_menores', dosCaras: true});
    lados.forEach((t, i) => {
      m.caras.push([[t.a[0], 0, t.a[1]], [t.b[0], 0, t.b[1]], [t.b[0], h, t.b[1]], [t.a[0], h, t.a[1]]]);
      pz('Construcciones_menores_techo_' + techo.slice(1), techo).cajas.push(enMuro(t, t.L / 2, t.L + 0.3, -0.05, 0.3, h - 0.3, h + 0.12));
      pz('Construcciones_menores_zocalo', C.zocalo, {grupo: 'Construcciones_menores'}).cajas.push(enMuro(t, t.L / 2, t.L + 0.05, 0, 0.07, 0, 0.4));
      const n = Math.floor((t.L - 0.8) / 2.6);
      for (let k = 0; k < n; k++) { const s = 0.4 + (t.L - 0.8) * (k + 0.5) / n; if (i === i0 && k % 3 === 0) pz('Construcciones_menores_puertas', C.guinda, {grupo: 'Construcciones_menores', rugosidad: 0.6}).cajas.push(enMuro(t, s, 0.95, 0, 0.08, 0.1, 2.15)); else pz('Construcciones_menores_ventanas', C.vidrio, {grupo: 'Construcciones_menores', rugosidad: 0.3}).cajas.push(enMuro(t, s, 1.5, 0, 0.06, 1.1, 2.1)); }
    });
  };
  const visto = 'Construcción menor vista en la imagen aérea y no trazada en OSM: posición observada, altura y fachada aproximadas.';
  caseta([[3, -191], [7, -195], [11.5, -190.5], [8, -186.5]], 2.8, C.rojoClaro, visto); caseta([[-55.4, -90.4], [-51.4, -92.6], [-49.6, -89], [-53.4, -86.6]], 2.7, C.rojoClaro, visto); caseta([[-37, -113.4], [-33.4, -116.4], [-30.4, -112.6], [-34, -109.6]], 2.7, '#b9b8b2', visto);
  caseta([[138.2, -42], [144.8, -45.6], [158, -24.2], [151.2, -21.2]], 3, C.rojoClaro, visto); caseta([[155.6, -14], [160.8, -16.8], [167.6, -6.6], [161.8, -3]], 3, C.rojoClaro, visto); caseta([[88, 53], [93, 48.6], [99.4, 53], [96, 56.8]], 2.8, C.rojoClaro, visto);
  caseta([[187.2, 63], [195.8, 56.2], [199.6, 60.8], [190.4, 67]], 3, '#c9ccc9', visto); caseta([[189.4, 70.2], [200.6, 62.4], [206, 70], [196, 76.6]], 3, '#b4b8b6', visto); caseta([[119.6, -60.2], [130.6, -72.4], [132.6, -68.6], [124.6, -56.4]], 3, C.lamina, visto); caseta([[110.6, -67], [117.8, -75.4], [122, -71], [115, -62.6]], 2.8, '#a9adab', visto);
  caseta([[21, -65], [15.4, -58], [28.6, -47.4], [34.6, -54]].map(([x, z]) => [r2(x), r2(z)]), 3.6, C.rojoClaro, visto);
  cubierta([[151, -21], [158, -24], [160, -16.6], [155.4, -14.4]], 2.8, C.losaClara, 'Terraza_vestidores', visto);
  // CIIEMAD: techos blancos, palapas redondas, anexos y jardinera circular.
  caseta([[-88, -73], [-82, -80.6], [-62.6, -66], [-65.4, -59.4]], 3.2, C.lamina, visto, {muro: C.blanco}); caseta([[-65, 20], [-61, 23.4], [-44.6, 1.6], [-48, -1.4]], 3, C.rojoClaro, visto); caseta([[-37.6, 5], [-34, 1], [-30.4, 4], [-34, 8.4]], 2.7, C.rojoClaro, visto);
  caseta([[-110, 57], [-106, 51.4], [-92, 62], [-99.6, 69.4]], 3, C.rojoClaro, visto); caseta([[-86, 60.6], [-79.4, 52.4], [-75.8, 56.4], [-82, 63.4]], 2.8, '#8d9591', visto); caseta([[-74, 47], [-67.4, 40], [-62.8, 43.8], [-69.6, 50.4]], 3, C.lamina, visto, {muro: C.blanco}); caseta([[-30, -10.4], [-25, -18], [-22, -16], [-27, -9.4]], 2.6, C.lamina, visto, {muro: C.blanco});
  caseta([[-133, -10.6], [-137.8, -14.6], [-136, -17], [-131, -12.8]].filter(enPredio), 2.8, C.lamina, visto, {muro: C.blanco});
  for (const [x, z, r] of [[-55.4, -44.8, 4.4], [-53, -33.4, 2.6], [-66.4, -44.4, 2.6], [-44.6, -44.6, 2.6]]) { pz('Palapas_techo', C.rojoClaro, {grupo: G2, nota: 'Techos redondos rojizos vistos en la imagen aérea; se dibujan como palapas.'}).cilindros.push([x, z, r, 0.25, 2.4, r * 0.42, 14]); pz('Palapas_poste', C.madera, {grupo: G2}).cilindros.push([x, z, 0.14, 0.14, 0, 2.6, 8], ...Array.from({length: r > 4 ? 8 : 5}, (_, k, n = r > 4 ? 8 : 5) => [r2(x + (r - 0.4) * Math.cos(k * 6.283 / n)), r2(z + (r - 0.4) * Math.sin(k * 6.283 / n)), 0.08, 0.08, 0, 2.55, 6])); pz('plaza_palapa', C.losaClara, {grupo: 'Suelos_detalle', sinSombra: true}).cilindros.push([x, z, r + 0.3, r + 0.3, 0, 0.12, 18]); }
  const redonda = (x, z, r) => { pz('Guarnicion_redonda', C.guarnicion, {grupo: 'Suelos_detalle', sinSombra: true}).cilindros.push([x, z, r, r, 0, 0.35, 20]); pz('jardin_redondo', C.pasto, {grupo: 'Suelos_detalle', sinSombra: true}).cilindros.push([x, z, r - 0.3, r - 0.3, 0.3, 0.1, 20]); pz('Setos_detalle', C.seto, {grupo: 'Jardineria_detalle'}).esferas.push([x, r2(0.3 + r * 0.3), z, r * 0.45, 0.8]); };
  redonda(-83, -17, 3); redonda(-27.4, -28.6, 2.6); redonda(-88.6, 1.4, 2.4);

  // Pieza del jardín oriente: la imagen aérea muestra una base circular con algo vertical; se deja un monolito neutro.
  { const [x, z] = [158, -194]; pz('Pieza_jardin_base', C.losaClara, {grupo: 'Jardineria_detalle'}).cilindros.push([x, z, 4.2, 4.2, 0, 0.25, 24], [x, z, 1.7, 1.5, 0.25, 0.8, 16]); pz('Pieza_jardin', C.concretoOscuro, {grupo: 'Jardineria_detalle', nota: 'Hay una pieza sobre base circular en la imagen aérea; su forma no se distingue y se dibuja como monolito neutro.'}).cilindros.push([x, z, 0.6, 0.35, 1.05, 2, 4]); }

  // Patio de mesas: sombrillas blancas, mesas de concreto y bancos rojos (Esri y foto del patio).
  losa('plaza_patio_mesas', '#d6cbb0', [[52, -194.4], [68, -181.6], [62, -170], [53.4, -157.4], [44, -159.4], [36.4, -168.6], [44.6, -181.4]], 0.1, [], {nota: 'Patio de mesas entre los edificios 2 y 3, visto en la imagen aérea y en una foto publicada por UPIBI.'});
  for (const [x, z] of [[49, -187.5], [54, -183.5], [44.6, -180.6], [49, -177], [44, -170.5], [48.5, -167], [54, -174], [59, -180], [53, -163], [95, -74], [101, -70], [105, -67]]) {
    pz('Sombrillas', '#f3f3ef', {grupo: 'Patio_de_mesas', nota: 'Sombrillas claras vistas en la imagen aérea.'}).cilindros.push([x, z, 1.55, 0.08, 2.3, 0.65, 8]); pz('Mesas_poste', C.aluminio, {grupo: 'Patio_de_mesas'}).cilindros.push([x, z, 0.04, 0.04, 0, 2.4, 6]);
    pz('Mesas', C.mesa, {grupo: 'Patio_de_mesas'}).cilindros.push([x, z, 0.2, 0.2, 0, 0.72, 8], [x, z, 0.62, 0.62, 0.72, 0.09, 14]);
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + 0.4, bx = r2(x + 1.05 * Math.cos(t)), bz = r2(z + 1.05 * Math.sin(t)); pz('Mesas', C.mesa).cilindros.push([bx, bz, 0.16, 0.16, 0, 0.4, 8]); pz('Bancos_rojos', '#b8443a', {grupo: 'Patio_de_mesas'}).cilindros.push([bx, bz, 0.24, 0.24, 0.4, 0.07, 10]); }
  }
  // Faroles de globo en patios y jardines (el tipo se ve en la foto del patio; las posiciones son aproximadas).
  for (const [x, z] of [[47, -184], [57, -177], [46.6, -173.6], [51, -160], [40, -172.4], [112, -200], [124, -190], [134, -181.6], [146, -171.4], [150, -200], [164, -190], [172, -203], [140, -214.6], [92, -206], [100, -199], [96, -78.6], [90, -73], [77, -84], [-90, -62], [-78, -50], [-72, -40], [-97, 5], [-60, -48.4], [-48, -40]]) { pz('Faroles_poste', '#2f3a36', {grupo: 'Patio_de_mesas', rugosidad: 0.6, metal: 0.3}).cilindros.push([x, z, 0.09, 0.06, 0, 3.3, 8], [x, z, 0.2, 0.12, 0, 0.3, 8]); pz('Faroles_globo', '#fbf8ec', {grupo: 'Patio_de_mesas', rugosidad: 0.3}).esferas.push([x, 3.5, z, 0.26]); }

  // ---------------------------------------------------------------- muros interiores, setos y matorral
  const muroBajo = (p, h = 2.1, g = 0.2) => { const m = pz('Barda_interior', '#d8d2c4', {grupo: 'Muros_interiores', nota: 'Muros interiores vistos por su sombra en la imagen aérea; alto aproximado.'}), pi = pz('Pilastras_interiores', '#c9c2b2', {grupo: 'Muros_interiores'}); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = largoDe(a, b), an = Number(Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4)); m.cajas.push([r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2), r2(L), g, 0, h, an]); const n = Math.max(1, Math.round(L / 4)); for (let k = 0; k <= n; k++) { const q = mezcla(a, b, k / n); pi.cajas.push([r2(q[0]), r2(q[1]), 0.34, 0.34, 0, h + 0.12, an]); } } };
  muroBajo([[-81.6, -83.2], [-61.4, -68]]); muroBajo([[-59, -66.2], [-35.4, -47.6], [-19, -32]]); muroBajo([[-13.4, -26.4], [-5, -20], [25, 0], [50, 22], [87.6, 52.2]]); muroBajo([[99.8, 57.2], [165, 58.4], [165, 74]]); muroBajo([[-149.6, 29.4], [-125, 50.2], [-111.4, 60.6]]); muroBajo([[-88.6, 78.6], [-76, 63], [-59.6, 42.4]]);
  const seto = (a, b, w = 0.9, h = 0.9) => {
    // Se interrumpe donde lo cruza un andador.
    const total = largoDe(a, b), n = Math.ceil(total / 0.5), libre = k => { const p = mezcla(a, b, (k + 0.5) / n); return !maqueta.caminos.some(c => c.puntos.some((q, i) => { if (!i) return false; const o = c.puntos[i - 1], l = largoDe(o, q), t = Math.max(0, Math.min(1, ((p[0] - o[0]) * (q[0] - o[0]) + (p[1] - o[1]) * (q[1] - o[1])) / l ** 2)); return largoDe(p, mezcla(o, q, t)) < 1.9; })); };
    for (let k = 0, i0 = null; k <= n; k++) { const ok = k < n && libre(k); if (ok && i0 === null) i0 = k; if (!ok && i0 !== null) { if (k - i0 > 2) tramoSeto(mezcla(a, b, i0 / n), mezcla(a, b, k / n), w, h); i0 = null; } }
  };
  const tramoSeto = (a, b, w, h) => { const L = largoDe(a, b); pz('Setos_detalle', C.seto, {grupo: 'Jardineria_detalle', nota: 'Setos vistos en la imagen aérea o en fotos; alto aproximado.'}).cajas.push([r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2), r2(L), w, 0, h, Number(Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(4))]); };
  seto([141, -184], [164, -165.4]); seto([84, -229.4], [104, -213.4]); seto([110, -209], [127, -195.4]); seto([117, -262], [148, -236.4]); seto([152, -233], [160.6, -226.4]); seto([-128.6, -8.4], [-111, 6.6]); seto([-107.4, 9.6], [-93, -7.4]); seto([101, 59.4], [150, 60.2], 0.8, 0.8);
  let sem = 20261224; const azar = () => (sem = (sem * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let k = 0, n = 0; k < 6000 && n < 420; k++) { const p = [r2(-214 + azar() * 300), r2(-20 + azar() * 246)]; if (!dentroDe(p, desierto) || !enPredio(p) || [[-3, 0], [3, 0], [0, 3], [0, -3]].some(([a, b]) => !dentroDe([p[0] + a, p[1] + b], desierto)) || vereda.some((v, i) => i && (() => { const a = vereda[i - 1], L = largoDe(a, v), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (v[0] - a[0]) + (p[1] - a[1]) * (v[1] - a[1])) / L ** 2)); return largoDe(p, mezcla(a, v, t)) < 2.4; })())) continue; const r = 0.5 + azar() * 0.75; pz(n % 3 ? 'Matorral_seco' : 'Matorral_verde', n % 3 ? '#566b36' : '#435a2f', {grupo: 'Jardineria_detalle', sinSombra: true, nota: 'Matorral bajo ilustrativo: la imagen aérea muestra vegetación rala, no matas individuales.'}).cilindros.push([...p, r, r * 0.25, 0, r2(r * 0.8), 6]); n++; }

  // ---------------------------------------------------------------- arbolado
  // Copas falsas del muestreo automático (manchas del terreno sin construir, del campo y de los autos) fuera; copas grandes que faltaban, dentro.
  const falsas = [[[-40, -8], [-8, -14], [25, 5], [50, 26], [80, 50], [60, 62], [30, 62], [-10, 64], [-45, 60]], [[-130, 62], [-100, 86], [-58, 48], [-36, 62], [-34, 215], [-60, 200], [-120, 145], [-150, 118]], [[52, -36], [82, -36], [82, 30], [52, 12]], pistaDentro];
  const pisos = [...piezas.values()].flatMap(k => k.nombre.startsWith('estacionamiento_') || k.nombre.startsWith('cancha_') || /^plaza_(estac|adoq|andador|terraza|bajo|ciiemad$)/.test(k.nombre) || k.nombre.startsWith('Construcciones_menores_techo') || k.nombre.startsWith('Cubierta_') ? k.losas.map(l => l.p) : []);
  const islas = (piezas.get('jardin_camellones')?.losas ?? []).map(l => l.p), jardineras = piezas.get('jardin_jardineras').losas.map(l => l.p);
  const cercaDe = (p, a, d) => a.some((q, i) => { const b = a[(i + 1) % a.length], L = largoDe(q, b), t = Math.max(0, Math.min(1, ((p[0] - q[0]) * (b[0] - q[0]) + (p[1] - q[1]) * (b[1] - q[1])) / L ** 2)); return largoDe(p, mezcla(q, b, t)) < d; });
  const cubiertas = [...piezas.values()].filter(k => /^(Construcciones_menores_techo|Cubierta_|Terraza)/.test(k.nombre)).flatMap(k => k.losas.map(l => l.p)).concat(piezas.get('plaza_andador_techado').losas.map(l => l.p), ent.detallesZonas.anexosObservados.map(a => a.poligono));
  const edif = maqueta.edificios.flatMap(e => e.poligonos), macizo = p => edif.some(q => (dentroDe(p, q.exterior) && !q.interiores.some(h => dentroDe(p, h))));
  const mesas = piezas.get('Mesas_poste').cilindros.map(c => [c[0], c[1]]), luces = [...piezas.get('Faroles_poste').cilindros.map(c => [c[0], c[1]]), ...ent.mobiliario.luminarias.map(p => [p.x, p.z])];
  const palapas = piezas.get('Palapas_techo').cilindros.map(c => [c[0], c[1], c[2]]);
  // Ninguna copa vuela sobre una cancha o la pista, ni atraviesa una fachada.
  const deportivas = [...['cancha_borde_terracota', 'cancha_futbol'].flatMap(k => piezas.get(k).losas.map(l => l.p)), pistaFuera];
  const distA = (p, a) => a.reduce((m, q, i) => { const b = a[(i + 1) % a.length], L = largoDe(q, b), t = L ? Math.max(0, Math.min(1, ((p[0] - q[0]) * (b[0] - q[0]) + (p[1] - q[1]) * (b[1] - q[1])) / L ** 2)) : 0; return Math.min(m, largoDe(p, mezcla(q, b, t))); }, Infinity);
  const copa = (p, r) => { let m = r / 1.16; for (const a of deportivas) m = Math.min(m, distA(p, a) / 1.16); for (const q of edif) for (const a of [q.exterior, ...q.interiores]) m = Math.min(m, distA(p, a) - 0.4); for (const q of palapas) m = Math.min(m, Math.max(1.6, largoDe(p, q) - q[2])); return m * 1.16 >= r ? r : r2(m); };
  const cabe = p => enPredio(p) && !macizo(p) && !edif.some(q => cercaDe(p, q.exterior, 0.9)) && !cubiertas.some(a => dentroDe(p, a) || cercaDe(p, a, 1)) && (islas.some(a => dentroDe(p, a)) || jardineras.some(a => dentroDe(p, a)) || !pisos.some(a => dentroDe(p, a) || cercaDe(p, a, 0.6))) && !dentroDe(p, pistaFuera) && !autos.some(a => largoDe(p, a) < 2.6) && !mesas.some(m => largoDe(p, m) < 2.1) && !palapas.some(q => largoDe(p, q) < q[2] + 0.6) && !luces.some(m => largoDe(p, m) < 0.7) && largoDe(p, em) > 5 && largoDe(p, [158, -194]) > 5;
  const antes = ent.arbolesObservados.length;
  let arboles = ent.arbolesObservados.filter(p => !falsas.some(a => dentroDe(p, a)) && cabe(p)).map(([x, z, r]) => [x, z, copa([x, z], cubiertas.some(a => cercaDe([x, z], a, r)) ? Math.min(r, 2.2) : r)]).filter(([, , r]) => r >= 1);
  const quitados = antes - arboles.length;
  const nuevos = [...[[40, 18, 4.2], [63, 18, 6.6], [69, 17, 5.6], [86, 18, 6], [95, 17.4, 6.2], [106, 17, 4], [106, 24, 3.6]].map(([s, d, r]) => [...B(s, d), r]),
    [-139, 11.6, 3.2], [-132, 17.6, 3.4], [-125.6, 24, 3], [61, -122.4, 2.6], [66.6, -118, 2.4], [73, -113, 2.6], [135.6, -127, 1.5], [111.6, -95.8, 1.5],
    [147, 95, 5.4], [139, 104, 5], [135, 112, 5.6], [131, 124, 5], [127, 137, 3.6], [126, 143, 3.6], [153, 76, 3], [157, 82, 3.4], [112, 163.6, 5], [106, 172, 5], [101.6, 182, 4.6], [104, 162, 4], [98.6, 197, 3.6],
    [70.4, 90, 4], [69.6, 96.6, 3.8], [70.8, 104, 3.6], [71, 112, 3.8], [70.2, 119, 4], [71.6, 131, 3], [70.6, 138, 3.8], [70.8, 146, 4], [70.4, 154, 4.6], [70.6, 162, 4.4], [72, 170, 3.2], [71, 184, 3.6], [70.4, 192, 3.6], [71.6, 206, 3.4], [80, 208, 4], [76, 216, 3.8], [67, 222, 3.6], [71, 64, 5],
    [57.6, 232, 3.6], [45.6, 236.6, 3], [45.6, 246, 2.8], [51.4, 264, 3], [45.4, 273, 2.6], [33, 250, 3.6], [32.6, 259, 3.8], [31, 268, 3.6], [31, 278, 3.8], [5.6, 246.4, 3], [-4, 239, 3.4], [-11, 238.6, 3.8], [-15.6, 243, 2.6], [-22, 227, 3.8], [37, 63, 3.2],
    [101, 106, 1.2], [103.4, 116, 1.4], [103.4, 140, 1.4], [103.4, 152, 1.4], [111, 129, 1.2], [-20, -47.6, 1.8],
    [128, -260, 3], [134.6, -254.4, 2.6], [139, -248, 2.8], [150, -240.6, 3], [98.6, -221.6, 2.2], [-83, -96, 4], [117, -119, 2], [120, -116, 2.4], [129.4, -108.6, 2.2], [113, -132, 2.4], [96, -85, 4.6], [102.6, -78.6, 3.6]];
  let agregados = 0;
  for (const [x, z, r] of nuevos) { const p = [r2(x), r2(z)]; if (!cabe(p) || arboles.some(q => largoDe(q, p) < Math.max(2.4, Math.min(q[2], r) * 0.75))) continue; const rr = copa(p, r); if (rr < 1) continue; arboles.push([...p, rr]); agregados++; }
  ent.arbolesObservados = arboles; Object.assign(ent.detalleUPIBI, {arbolesAntes: antes, arbolesQuitados: quitados, arbolesAgregados: agregados});
  // Mobiliario, personas y casetas de la ronda anterior: sólo se quita lo que chocaría con una pieza nueva.
  const zonaCanchas = [[78.4, 72.4, 99.1, 189.1], [104, 63.6, 151.4, 94.6], [107.4, 100, 123.2, 158]], enCancha = ([x, z]) => zonaCanchas.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) || dentroDe([x, z], piezas.get('cancha_futbol').losas[0].p);
  for (const m of ent.mobiliario.luminarias) if (m.x > 78.4 && m.x < 99.1 && m.z > 72.4 && m.z < 189.1) m.x = 100.3;
  const choca = p => cubiertas.some(a => dentroDe(p, a)) && !piezas.get('plaza_andador_techado').losas.some(l => dentroDe(p, l.p)) || autos.some(a => largoDe(p, a) < 2) || macizo(p);
  for (const k of ['luminarias', 'bancas', 'botes']) ent.mobiliario[k] = ent.mobiliario[k].filter(m => !choca([m.x, m.z]) && !enCancha([m.x, m.z]) && !(k === 'luminarias' && piezas.get('plaza_andador_techado').losas.some(l => cercaDe([m.x, m.z], l.p, 1.2) || dentroDe([m.x, m.z], l.p))));
  ent.vida.personas = ent.vida.personas.filter(([x, z]) => !choca([x, z]));
  [[50.4, -185.6], [47.4, -178.6], [55.4, -175.6], [45.6, -169.4], [60.4, -181.6], [120, -240.6], [116, -245], [88, -100.6], [80, -97.6], [90, 85], [86, 93], [91, 128], [128, 72], [110, 88], [116, 108], [114, 147], [-84, -60], [-76, -46], [-58.6, -42.6], [130, 8], [118, -4], [141, 20], [36, -168]].forEach(([x, z], k) => ent.vida.personas.push([x, z, r2((k * 1.7) % 6.28), (k * 13 + 5) % 97]));

  ent.piezas = [...piezas.values()].map(k => Object.fromEntries(Object.entries(k).filter(([, v]) => !Array.isArray(v) || v.length))).map(k => { for (const c of ['cajas', 'cilindros', 'tubos', 'esferas']) if (k[c]) k[c] = k[c].map(l => l.map((v, i) => (c === 'cajas' && i === 6 ? v : r2(v)))); if (k.caras) k.caras = k.caras.map(c => c.map(p => p.map((v, i) => (i === 1 ? Math.round(v * 1000) / 1000 : r2(v))))); return k; });
  console.log(`  detalle UPIBI: ${ent.piezas.length} mallas, ${cajones} cajones, ${autos.length} autos, árboles ${antes} − ${quitados} + ${agregados}`);
}
