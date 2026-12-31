// explanada-escom.js · Explanada principal de ESCOM, rehecha el 29 dic 2026 con fotos.
// Qué hay y cómo se relaciona se leyó, sin copiar ni calcar, en nueve fotos de 2019 a 2026 (web de nuevo ingreso de ESCOM 25-2, 26-1 y 26-2, ficha
// de ESCOM en Google Maps y una toma de dron en YouTube) y en la vista satelital. Las medidas parten de las huellas de OSM (frente de
// Laboratorios, 26.8 m; Gobierno, a 36.7 m) y se reparten a ojo, por tercios: todo lo de este archivo es aproximado.
// Marco local: `a` corre sobre el frente de Laboratorios, de poniente a oriente; `d` es la distancia de ese frente hacia Gobierno.
import * as THREE from 'three';
import {NUMERO_LETRAS} from 'zonas-escom';

export const FRENTE_LAB = 26.8;
// Podio de los mástiles: exento, al poniente y casi del ancho total de Laboratorios (26.8 m), librando los árboles traseros.
export const PODIO = {a0: 0, a1: 25.5, d0: 6.8, d1: 13.6, alto: .56};
export const ASTA = {a: 3.1, d: 8.7};
export const REUNION = {a: 9, d: 24.2, lado: 3.8};
// Jardineras cuadradas de concreto con hueco redondo: cuatro cipreses al oriente, tres al poniente y un ficus (simétrico 4 y 4).
export const JARDINERAS = [['cipres', 24.4, 30.8, 13.2], ['cipres', 23.9, 24.2, 12.4], ['cipres', 23.9, 18.4, 12.8], ['cipres', 32, 22.4, 11.8], ['cipres', -4.9, 30.8, 12.6], ['ficus', -2.7, 17.7, 6.4], ['cipres', -4.5, 26.8, 12.6], ['cipres', -3.8, 22.8, 12.2]];
// Fases 1, 8, 9 y 10: en todas las fotos 2026 las letras dicen únicamente «#ESCOM 33» (sin IPN al extremo).
const LETRAS = [['#', '#f1f1ec'], ['E', '#1f4fa3'], ['S', '#1f4fa3'], ['C', '#1f4fa3'], ['O', '#1f4fa3'], ['M', '#1f4fa3'], ...[...NUMERO_LETRAS].map((c, i) => [c, ['#1f4fa3', '#6d1f35'][i % 2]])];
const TRAZOS = {'#': '10 16/30 36/02 42/04 44', E: '46 06 00 40/03 33', S: '45 36 16 05 04 13 33 42 41 30 10 01', C: '45 36 16 05 01 10 30 41', O: '10 01 05 16 36 45 41 30 10', M: '00 06 23 46 40', 3: '05 16 36 45 44 33 42 41 30 10 01/13 33', 4: '30 36 02 42', I: '20 26', P: '00 06 36 45 44 33 03', N: '00 06 40 46'};
const CONCRETO = '#d3d1c9', CONCRETO_OSCURO = '#bbb8ae', BLANCO = '#f3f3ef', ADOQUIN = .33;

/** Marco local de la explanada a partir de la huella de Laboratorios (esquinas 0 y 6). */
export function marcoExplanada(data, X, Z) {
  const p = data.buildings.find(b => b.id === 'LAB').polygons[0], o = [X(p[0][0]), Z(p[0][1])], f = [X(p[6][0]), Z(p[6][1])], L = Math.hypot(f[0] - o[0], f[1] - o[1]), u = [(f[0] - o[0]) / L, (f[1] - o[1]) / L], n = [u[1], -u[0]];
  return {largo: L, giro: -Math.atan2(u[1], u[0]), punto: (a, d) => [o[0] + u[0] * a + n[0] * d, o[1] + u[1] * a + n[1] * d]};
}
/** Adoquín trabado, rojizo con piezas grises y junta clara. Devuelve una malla en coordenadas del modelo. */
export function adoquinado(poligono) {
  const [p0, p1, , p3] = poligono, w = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), h = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]), nx = Math.round(w / .64), nz = Math.round(h / .34), dx = w / nx, dz = h / nz, pos = [], col = [], idx = [];
  const tonos = ['#7d625a', '#8a6b61', '#75635d', '#937568', '#6b6766', '#7c7774', '#82665c', '#97827a', '#5f5d5f', '#716d6b'].map(c => new THREE.Color(c)), junta = new THREE.Color('#aca49b');
  const cara = (x0, z0, x1, z1, y, c) => { const k = pos.length / 3; pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0); for (let i = 0; i < 4; i++) col.push(c.r, c.g, c.b); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  cara(0, 0, w, h, ADOQUIN - .012, junta);
  for (let j = 0; j < nz; j++) for (let i = 0; i <= nx; i++) { const a = Math.max(0, i - (j % 2) * .5), b = Math.min(nx, i + 1 - (j % 2) * .5); if (b <= a) continue; const r = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; cara(a * dx + .014, j * dz + .013, b * dx - .014, (j + 1) * dz - .013, ADOQUIN, tonos[Math.floor(r * tonos.length)]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1})); m.name = 'Aparejo_adoquin_explanada'; m.receiveShadow = true; m.userData.disposeMaterial = true;
  m.position.set(p0[0], 0, p0[1]); m.rotation.y = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); return m;
}
/** Jardinera de concreto con hueco redondo y su árbol, centrada en el origen. */
export function jardinera(tipo, alto, material, giro) {
  const g = new THREE.Group(), base = new THREE.Group(); base.name = 'Alcorque_cuadrado'; base.rotation.y = giro; g.add(base);
  const l = 1.3, contorno = new THREE.Shape([[-l, -l], [l, -l], [l, l], [-l, l]].map(p => new THREE.Vector2(...p))), hueco = new THREE.Path(); hueco.absarc(0, 0, .92, 0, Math.PI * 2, true); contorno.holes.push(hueco);
  const poner = (geo, color, nombre, padre = g) => { const m = new THREE.Mesh(geo, material(color)); m.name = nombre; m.castShadow = m.receiveShadow = true; padre.add(m); return m; };
  const pieza = poner(new THREE.ExtrudeGeometry(contorno, {depth: .42, bevelEnabled: false, curveSegments: 10}), CONCRETO, 'Borde_de_concreto', base); pieza.rotation.x = -Math.PI / 2; pieza.position.y = .4;
  // Fase 4: 4 ranuras/juntas de despiece sobre el borde prefabricado (4 piezas en escuadra).
  for (const [jx, jz, wj, dj] of [[0, l - .19, .035, .38], [0, -l + .19, .035, .38], [l - .19, 0, .38, .035], [-l + .19, 0, .38, .035]]) { const r = poner(new THREE.BoxGeometry(wj, .03, dj), '#8c897f', 'Junta_alcorque', base); r.position.set(jx, .825, jz); }
  const zoclo = poner(new THREE.BoxGeometry(2.3, .1, 2.3), '#6d655d', 'Zoclo_de_jardinera', base); zoclo.position.y = .36;
  const tierra = poner(new THREE.CylinderGeometry(.92, .92, .3, 14), '#6b5a46', 'Tierra_del_alcorque', base); tierra.position.y = .56;
  const tronco = poner(new THREE.CylinderGeometry(tipo === 'ficus' ? .16 : .13, .2, tipo === 'ficus' ? 2.2 : 1.6, 7), '#6f5a46', 'Tronco'); tronco.position.y = tipo === 'ficus' ? 1.7 : 1.4;
  if (tipo === 'ficus') { for (const [i, [x, y, z, r]] of [[0, 4.3, 0, 2.2], [1.25, 3.7, .5, 1.5], [-1.2, 3.8, .6, 1.5], [.2, 3.8, -1.3, 1.5], [.3, 5.3, .2, 1.4]].entries()) { const c = poner(new THREE.IcosahedronGeometry(1, 1), ['#4f8a34', '#5b9a3b', '#467d30'][i % 3], 'Copa_de_ficus'); c.scale.set(r, r * .82, r); c.position.set(x, y, z); c.rotation.y = i; } return g; }
  // Ciprés columnar: perfil torneado, más ancho a un tercio de la altura y en punta.
  const y0 = 1.25, H = alto - y0, perfil = [[0, 0], [.55, .02], [.86, .12], [.98, .3], [.9, .5], [.7, .7], [.42, .87], [.16, .96], [0, 1]].map(([r, t]) => new THREE.Vector2(Math.max(.001, r), t * H));
  const copa = new THREE.LatheGeometry(perfil, 11), q = copa.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), f = 1 + .13 * Math.sin(Math.atan2(z, x) * 3 + y * 1.9) + .07 * Math.sin(y * 4.7); q.setX(i, x * f); q.setZ(i, z * f); } copa.computeVertexNormals();
  poner(copa, '#3f5d3c', 'Copa_columnar').position.y = y0; return g;
}
/** Piezas de las zonas 20 (piso), 21 (podio y mástiles) y 22 (asta, letras y punto de reunión). */
export function construirExplanada({zona, data, X, Z, seto, aRuta}) {
  const F = marcoExplanada(data, X, Z), en = (z, a, d, giro = 0) => { const [x, q] = F.punto(a, d); return z.marco(x, 0, q, F.giro + giro); }, FOTOS = 'Fotos de la web de nuevo ingreso de ESCOM (25-2, 26-1, 26-2), ficha de ESCOM en Google Maps (2019 y 2024) y vista satelital, sólo consultadas; huellas de OSM';
  // ── 20 · Piso, registros, setos de borde y jardines ──
  const p = zona('20', 'Explanada_principal', 'documentada', FOTOS + '; reparto aproximado');
  en(p, 14.7, 27.6); p.losa('Junta_de_dilatacion', 0, ADOQUIN + .004, 0, 42, .05, 'concreto', '#5d5049'); en(p, 21.7, 18.4); p.losa('Junta_de_dilatacion', 0, ADOQUIN + .004, 0, .05, 35, 'concreto', '#5d5049');
  for (const [a, d] of [[20.8, 15.4], [16.5, 21.5], [3.4, 29.6]]) { en(p, a, d); p.losa('Tapa_de_registro', 0, ADOQUIN + .008, 0, .9, .6, 'concreto', '#c4bfb4'); }
  for (const [a, ds] of [[-7.7, [[2, 9.4], [22.8, 33.2]]], [32.3, [[.8, 7.4]]]]) for (const [d0, d1] of ds) for (let d = d0; d < d1 - .1; d += 2.6) { const q0 = F.punto(a, d), q1 = F.punto(a, Math.min(d1, d + 2.5)); if ([q0, q1, [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2]].every(c => aRuta(...c) > 1.3)) seto(p, q0, q1, {w: .8, h: .85, y: .28, op: {plaza: true}}); }
  // Retornos cortos en escuadra de los setos frente al Edificio 1 (Fase 4).
  for (const d of [9.4, 22.8]) seto(p, F.punto(-7.7, d), F.punto(-10.4, d), {w: .8, h: .85, y: .28, op: {plaza: true}});
  en(p, 0, 0); p.poligono('Arriate_oriente', [[32.4, -.6], [36.3, -.6], [36.3, -7.6], [32.4, -7.6]], ADOQUIN + .01, 'pasto', '#7d9a5c');
  // Conífera y ciprés frente al hueco de Laboratorios; jacaranda junto al Edificio 1 y coníferas junto al 2.
  const conifera = (a, d, h, r) => { en(p, a, d); p.cilindro('Tronco_de_conifera', 0, 1.1, 0, .1, .15, 1.7, 'terracota', '#6d5743', 6); for (const [t, k] of [[.32, 1], [.55, .78], [.78, .5]]) p.cilindro('Copa_de_conifera', 0, h * t + .5, 0, .06, r * k, h * .36, 'follaje', '#3c5f3f', 9); };
  conifera(14.4, 3.7, 7.6, 1.5); en(p, 9.7, 3.7); p.cilindro('Tronco_de_cipres', 0, .7, 0, .08, .11, .9, 'terracota', '#6d5743', 6); p.bola('Copa_de_cipres', 0, 3.6, 0, .62, 2.7, .62, 'follaje', '#3f5d3c', 3); p.bola('Copa_de_cipres', 0, 6.1, 0, .4, 2.1, .4, 'follaje', '#466744', 5);
  conifera(34.6, 2.6, 7.8, 1.5); conifera(34.2, 6, 6.4, 1.25); conifera(38.4, 8.4, 7.2, 1.3); conifera(37.6, 20.4, 6.6, 1.4);
  en(p, -10.4, 7); p.cilindro('Tronco_de_jacaranda', 0, 2, 0, .2, .3, 3.6, 'terracota', '#6f5f50', 7); for (const [x, y, q, r] of [[0, 6.4, 0, 2.6], [1.7, 5.7, .8, 1.8], [-1.5, 5.8, -.9, 1.8], [.2, 5.8, -1.7, 1.7]]) p.bola('Copa_de_jacaranda', x, y, q, r, r * .74, r, 'follaje', '#8a78b8', x);
  p.marco();
  // ── 21 · Podio con escalones al oriente y mástiles en dos hileras ──
  const m = zona('21', 'Plataforma_de_mastiles', 'documentada', FOTOS + '; medidas y número de mástiles aproximados'), {a0, a1, d0, d1, alto} = PODIO, y0 = .3, tope = y0 + alto, w = a1 - a0, f = d1 - d0;
  en(m, (a0 + a1) / 2, (d0 + d1) / 2); m.caja('Zoclo_del_podio', 0, y0 + .1, 0, w - .16, .2, f - .16, 'concreto', '#8f8a80'); m.caja('Podio_de_concreto', 0, y0 + .12 + (alto - .12) / 2, 0, w, alto - .12, f, 'concreto', CONCRETO);
  for (let k = 1; k < 10; k++) m.losa('Junta_del_podio', -w / 2 + k * w / 10, tope + .003, 0, .035, f, 'concreto', '#a9a69c');
  for (let k = 0; k < 3; k++) { en(m, a1 + .2 + k * .36, d0 + 2.2); m.caja('Escalon_del_podio', 0, y0 + (alto - (k + 1) * .14) / 2, 0, .4, alto - (k + 1) * .14, 3.4, 'concreto', k % 2 ? CONCRETO_OSCURO : CONCRETO); }
  for (const [d, n, ini] of [[d0 + 1.2, 12, 1.5], [d0 + 2.8, 12, 2.5]]) for (let k = 0; k < n; k++) { const a = ini + k * 2.02; if (a > a1 - .9 || Math.hypot(a - ASTA.a, d - ASTA.d) < .55) continue; en(m, a, d); m.cilindro('Mastil_blanco', 0, tope + 3.8, 0, .035, .055, 7.6, 'metal', '#f3f4f0', 7); m.caja('Base_de_mastil', 0, tope + .04, 0, .26, .08, .26, 'metal', '#e2e2dc'); }
  m.marco();
  // ── 22 · Asta sobre el podio, letras mirando a Gobierno y punto de reunión pintado ──
  const s = zona('22', 'Asta_y_letras', 'documentada', FOTOS + '; el número cambia cada aniversario');
  en(s, ASTA.a, ASTA.d); s.caja('Base_del_asta', 0, tope + .08, 0, .5, .16, .5, 'concreto', CONCRETO_OSCURO); s.bola('Remate_del_asta', 0, 12.06, 0, .12, .12, .12, 'metal', '#d9b34a');
  const H = 1.38, U = H / 6, paso = 5.15, G = 1.15 * U, total = (LETRAS.length - 1) * paso * U + 4 * U; en(s, (a0 + a1) / 2, d1 - 1.25, Math.PI);
  s.caja('Riel_de_letras', 0, tope + .05, 0, total + .3, .1, .5, 'metal', '#2a3a57');
  LETRAS.forEach(([c, color], i) => { if (c === ' ') return; const x0 = -total / 2 + i * paso * U; for (const t of TRAZOS[c].split('/')) { const q = t.split(' ').map(k => [x0 + +k[0] * U, tope + .1 + G / 2 + +k[1] * (H - G) / 6]); for (let j = 1; j < q.length; j++) { const [ax, ay] = q[j - 1], [bx, by] = q[j], l = Math.hypot(bx - ax, by - ay); s.caja('Letra_en_volumen', (ax + bx) / 2, (ay + by) / 2, 0, l + G * .92, G, .34, 'pintura', color, [0, 0, Math.atan2(by - ay, bx - ax)], true); } } });
  // Rampas azules frente a los dos accesos principales de Gobierno (Fase 3).
  for (const a of [1.6, 21.8]) { en(s, a, 34.9); s.losa('Rampa_accesible', 0, ADOQUIN + .012, 0, 3.6, 2.2, 'pintura', '#2f7fc4'); s.losa('Borde_de_rampa', 0, ADOQUIN + .014, -1.02, 3.6, .1, 'pintura', BLANCO); s.losa('Simbolo_de_rampa', 0, ADOQUIN + .016, .1, .5, .9, 'pintura', BLANCO); }
  const {a, d, lado: l} = REUNION, y = ADOQUIN + .006; en(s, a, d); s.losa('Borde_del_punto_de_reunion', 0, y, 0, l + .4, l + .4, 'pintura', BLANCO); s.losa('Punto_de_reunion', 0, y + .004, 0, l, l, 'pintura', '#2f7a62');
  s.poligono('Centro_del_punto_de_reunion', Array.from({length: 18}, (_, k) => [.5 * Math.cos(k * Math.PI / 9), .5 * Math.sin(k * Math.PI / 9)]), y + .008, 'pintura', BLANCO); for (const [x, q, w1, d2] of [[1.25, 0, .85, .24], [-1.25, 0, .85, .24], [0, 1.25, .24, .85], [0, -1.25, .24, .85]]) s.losa('Flecha_del_punto_de_reunion', x, y + .008, q, w1, d2, 'pintura', BLANCO);
  s.marco();
}
