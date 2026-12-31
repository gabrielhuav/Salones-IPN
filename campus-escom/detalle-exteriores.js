// detalle-exteriores.js · Accesos, plazas, andadores, canchas, áreas de estudio, estacionamientos y jardines de ESCOM por zona.
// Fuentes: Plan integral de regreso 2020 (pp. 22–31), Memoria IPN 2023 (p. 49), croquis ICPC 2026, comunicado IPN 066/2022, arbolado y
// cancha de concreto observados en la revisión aérea del 17 dic 2026 (referencia-aerea.js y referencia-zona-1.js), y fotos públicas de Flickr
// consultadas sin copiarlas. Lo que esas fuentes no ubican (posición de luminarias, botes, bancas, setos…) es ilustrativo y así queda en `userData`.
import * as THREE from 'three';
import {BASE_ROUTES} from 'route-data';
import {normalFuera, RAMPA_5} from 'detalle-edificios';
import {construirExplanada} from 'explanada-escom';
import {contornoDibujado, juntoALaAvenida, tramosReja} from 'reja-escom';
import {vehiculo} from 'vehiculos-dibujo';

const NEGRO = '#2b2f31', CONCRETO = '#c9c6bb', CLARO = '#dedbd0', MADERA = '#94673f', BLANCO = '#f2f0e8', AMARILLO = '#d9a92e', AZUL = '#1f5f86', GUINDA = '#7a1f3d', OCRE = '#dbbc68', ROJO = '#b04a3c', GUINDA_REJA = '#741d3c', TIERRA = '#7b6549';
const VERDES = ['#3f6b3b', '#4c7a43', '#5d8a4c', '#376138'], FLOR = ['#c2417c', '#e0b13a', '#efe9dc', '#b8433d'];
const ILUSTRATIVO = 'Posición y diseño ilustrativos';

/** Tramos de antepecho por lado (-1, 1) de un puente, en metros sobre su eje local; se abren donde nace un ramal. `cierre`: lado (-1, 1) hacia el que dobla la punta final; 0 si sigue abierta. */
export function ladosDePuente(b, puentes) {
  const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], L = Math.hypot(dx, dz), sx = dx / L, sz = dz / L, sal = {[-1]: [[-L / 2, L / 2]], 1: [[-L / 2, L / 2]], cierre: 0};
  for (const r of puentes) { if (r === b || !r.ramalDe || puentes[r.ramalDe - 1] !== b) continue;
    const ex = r.a[0] - (b.a[0] + b.b[0]) / 2, ez = r.a[1] - (b.a[1] + b.b[1]) / 2, s = Math.sign(ex * sz - ez * sx), q = ex * sx + ez * sz, h = [q - r.width / 2, q + r.width / 2];
    sal[s] = sal[s].flatMap(([p, c]) => [[p, Math.min(c, h[0])], [Math.max(p, h[1]), c]].filter(t => t[1] - t[0] > .1)); if (h[1] > L / 2 - .1) { sal.cierre = s; sal[-s].at(-1)[1] = L / 2 - .045; } }
  return sal;
}
/** Mesas con sombrilla de un área de estudio: tres hileras al tresbolillo a lo largo del área, como se ven en el satélite de 2026. [x, z, giro]; ninguna sobre un andador.
 *  `quince`: el área sur lleva seis, tres y seis mesas por hilera (cotejo XYZ, S20 y S23). */
export function mesasDeEstudio(p, andadores, quince = false) {
  let k = 0, L = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > L) { L = l; k = i; } });
  const a = p[k], b = p[(k + 1) % p.length], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), lados = p.map((q, i) => [q, p[(i + 1) % p.length]]);
  const d = ([x, z], [q, r]) => { const dx = r[0] - q[0], dz = r[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - q[0] - t * dx, z - q[1] - t * dz); };
  const dentro = ([x, z]) => lados.reduce((v, [q, r]) => (q[1] > z) !== (r[1] > z) && x < (r[0] - q[0]) * (z - q[1]) / (r[1] - q[1]) + q[0] ? !v : v, false), mesas = [];
  if (quince) return [-1, 0, 1].flatMap(f => (f ? [-2.5, -1.5, -.5, .5, 1.5, 2.5] : [-2, 0, 2]).map(n => [c[0] + u[0] * n * 4.95 - u[1] * f * 5.1, c[1] + u[1] * n * 4.95 + u[0] * f * 5.1, Math.atan2(u[1], u[0])]));
  for (const [i, f] of [-1, 0, 1].entries()) for (let n = -4; n <= 4; n++) { const s = (n + (i === 1 ? .5 : 0)) * 6.4, q = [c[0] + u[0] * s - u[1] * f * 4.4, c[1] + u[1] * s + u[0] * f * 4.4]; if (dentro(q) && lados.every(l => d(q, l) > 1.85) && !andadores.some(w => w.slice(1).some((r, j) => d(q, [w[j], r]) < 2.9))) mesas.push([...q, Math.atan2(u[1], u[0])]); }
  return mesas;
}
export function crearDetalleExteriores({taller, data, world, X, Z}) {
  const yaw = data.campusYaw, m = p => [X(p[0]), Z(p[1])], poli = ps => ps.map(m), abiertas = {}, omitidas = {};
  const andadores = data.walkways.map(poli), edificios = data.buildings.flatMap(b => b.polygons.map(poli)), canchas = data.courts.map(poli), plazas = data.plazas.map(p => poli(p.polygon)), estudio = data.studyAreas.map(a => poli(a.polygon)), autos = data.parkingPolygons.map(p => poli(p.polygon));
  const AV = (t, r) => juntoALaAvenida(data, t, r), predio = poli(contornoDibujado(data)), rejas = tramosReja(data), nodo = new Map(BASE_ROUTES.nodos.map(n => [n.id, n])), rutas = BASE_ROUTES.aristas.map(a => [nodo.get(a.de), nodo.get(a.a)]).filter(r => r[0] && r[1]).map(([a, b]) => [[a.x, a.z], [b.x, b.z]]);
  const dentro = (x, z, p) => { let v = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; };
  const aTramo = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const aBorde = (x, z, p) => Math.min(...p.map((a, i) => aTramo(x, z, [a, p[(i + 1) % p.length]])));
  const aLinea = (x, z, l) => { let d = Infinity; for (let i = 1; i < l.length; i++) d = Math.min(d, aTramo(x, z, [l[i - 1], l[i]])); return d; };
  const aRuta = (x, z) => Math.min(...rutas.map(r => aTramo(x, z, r))), en = (x, z, ps, r = 0) => ps.some(p => dentro(x, z, p) || (r && aBorde(x, z, p) < r));
  /** ¿Cabe una pieza de radio r sin tocar rutas, andadores, edificios, canchas ni cajones? */
  const libre = (x, z, r, {plaza = true, auto = false, ruta = .62} = {}) => dentro(x, z, predio) && aBorde(x, z, predio) > r + .25 && !rejas.some(t => aTramo(x, z, t) < r + .3) && aRuta(x, z) > r + ruta && !andadores.some(l => aLinea(x, z, l) < 1.25 + r) && !en(x, z, edificios, r + .15) && !en(x, z, canchas, r + .1) && (auto || !en(x, z, autos, r)) && (plaza || !en(x, z, plazas, r));
  const zona = (n, nombre, evidencia, fuente) => abiertas[n] ||= taller.zona(n, nombre, world, {evidencia, fuente});
  const encimado = (x, zz, r) => taller.estorbos.some(e => dentro(x, zz, e.p) || aBorde(x, zz, e.p) < r + .25) || taller.reservas.some(q => Math.hypot(q[0] - x, q[1] - zz) < q[2] + r);
  /** Dibuja una pieza en (x, zz) o en el lugar libre más próximo (hasta 4,5 m); si no hay, la omite y lo cuenta. */
  const poner = (z, x, zz, r, giro, f, op) => {
    if (!libre(x, zz, r, op)) { let c = null; for (let d = .6; d < 4.6 && !c; d += .6) for (let k = 0; k < 16 && !c; k++) { const p = [x + Math.cos(k * .3927) * d, zz + Math.sin(k * .3927) * d]; if (libre(...p, r, op) && !encimado(...p, r)) c = p; } if (!c) { omitidas[z.numero] = (omitidas[z.numero] || 0) + 1; return false; } [x, zz] = c; } z.marco(x, 0, zz, giro); f(z); z.marco(); return true; };

  // ───── Mobiliario ─────
  const farol = (x, zz, y = .28) => z => poner(z, x, zz, .2, 0, () => { z.caja('Dado_de_luminaria', 0, y + .12, 0, .42, .28, .42, 'concreto', CONCRETO); z.cilindro('Poste_de_luminaria', 0, y + 1.85, 0, .045, .07, 3.3, 'metal', NEGRO, 7); z.cilindro('Capitel_de_luminaria', 0, y + 3.52, 0, .16, .06, .1, 'metal', NEGRO, 8); z.bola('Globo_de_luminaria', 0, y + 3.76, 0, .22, .22, .22, 'pintura', '#f6f1dc'); });
  const reflector = (x, zz, giro = yaw, alto = 6.4) => (z, op = {auto: true}) => poner(z, x, zz, .3, giro, () => { z.caja('Dado_de_poste', 0, .42, 0, .6, .45, .6, 'concreto', AMARILLO); z.cilindro('Poste_de_alumbrado', 0, alto / 2 + .3, 0, .06, .1, alto, 'metal', '#a8adab', 7); for (const s of [-1, 1]) { z.caja('Brazo_de_alumbrado', s * .55, alto + .2, 0, 1.1, .07, .07, 'metal', '#a8adab'); z.caja('Luminaria_vial', s * 1.15, alto + .16, 0, .62, .12, .3, 'metal', '#6a7072', null, true); z.losa('Difusor', s * 1.15, alto + .225, 0, .5, .2, 'pintura', '#d8d9d4'); } }, op);
  const banca = (x, zz, giro, y = .3) => z => poner(z, x, zz, .75, giro, () => { for (const s of [-.75, .75]) z.caja('Pata_de_banca', s, y + .2, 0, .14, .4, .46, 'concreto', CONCRETO); for (const s of [-.17, 0, .17]) z.caja('Tabla_de_asiento', 0, y + .44, s, 1.9, .06, .14, 'terracota', MADERA); for (const s of [.72, .9]) z.caja('Tabla_de_respaldo', 0, y + s, -.25, 1.9, .13, .05, 'terracota', MADERA, [-.12, 0, 0]); for (const s of [-.75, .75]) z.caja('Montante_de_respaldo', s, y + .68, -.24, .07, .6, .06, 'metal', NEGRO, [-.12, 0, 0]); });
  const botes = (x, zz, giro, y = .3) => z => poner(z, x, zz, .7, giro, () => { ['#3d7a45', '#3a5f97', '#8b8f8c'].forEach((c, i) => { const q = (i - 1) * .56; z.caja('Bote_separador', q, y + .48, 0, .46, .82, .46, 'pintura', c); z.caja('Tapa_de_bote', q, y + .93, 0, .5, .08, .5, 'pintura', '#4b5052'); z.lamina('Etiqueta_de_bote', q, y + .6, .235, .26, .22, 'pintura', BLANCO); }); z.caja('Marco_de_botes', 0, y + .05, 0, 1.75, .08, .56, 'metal', NEGRO); });
  const maguey = (x, zz, s = 1, y = .28) => (z, op) => poner(z, x, zz, .55 * s, x * 3.1, () => { for (let k = 0; k < 13; k++) { const a = k * 2.4, l = (.62 + (k % 4) * .1) * s, e = k < 7 ? .35 : .95, c = Math.cos(a), t = Math.sin(a), w = .09 * s; const p = [c * l * Math.cos(e), y + .1 + l * Math.sin(e), t * l * Math.cos(e)]; z.hoja('Penca_de_maguey', [-t * w, y, c * w], [t * w, y, -c * w], p, k % 3 ? '#6f9386' : '#84a697'); } }, op);
  const piedra = (x, zz, s = 1) => z => poner(z, x, zz, .4 * s, x, () => z.bola('Roca_de_jardin', 0, .3 + .16 * s, 0, .42 * s, .26 * s, .34 * s, 'piedra', '#8b857a', x));
  const cipres = (x, zz, h = 5, y = .28) => z => poner(z, x, zz, .5, 0, () => { z.cilindro('Tronco_de_cipres', 0, y + .35, 0, .09, .12, .7, 'terracota', '#6d5743', 6); z.bola('Copa_de_cipres', 0, y + .5 + h * .3, 0, .62, h * .32, .62, 'follaje', '#35593a', x); z.bola('Copa_de_cipres', 0, y + .5 + h * .66, 0, .44, h * .32, .44, 'follaje', '#3d6440', zz); });
  const topiario = (x, zz, pisos = 2, y = .28) => z => poner(z, x, zz, .5, 0, () => { z.cilindro('Tronco_de_topiario', 0, y + pisos * .55, 0, .05, .07, pisos * 1.1, 'terracota', '#6d5743', 6); for (let k = 0; k < pisos; k++) z.bola('Bola_recortada', 0, y + .75 + k * .95, 0, .52 - k * .1, .46 - k * .08, .52 - k * .1, 'follaje', VERDES[k % 4], x + k); });
  const flores = (x, zz, r = .9, y = .29) => z => poner(z, x, zz, r, x, () => { for (let k = 0; k < 9; k++) { const a = k * 2.4, q = r * Math.sqrt((k + .5) / 9) * .9; z.bola('Mata_florida', Math.cos(a) * q, y + .14, Math.sin(a) * q, .24, .2, .24, 'follaje', VERDES[k % 4], k); z.bola('Flor', Math.cos(a) * q, y + .32, Math.sin(a) * q, .09, .07, .09, 'pintura', FLOR[(k + Math.round(Math.abs(x))) % 4]); } });
  /** Seto recortado por tramos; se interrumpe donde pasa una ruta o un andador. */
  function seto(z, a, b, {w = .62, h = .78, y = .26, op} = {}) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.25)), g = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t; if (!libre(x, q, .5, op)) continue; const v = (i * 7 % 5) * .02; z.marco(x, 0, q, g); z.caja('Seto_recortado', 0, y + (h + v) / 2, 0, l / n + .02, h + v, w + v, 'follaje', VERDES[(i * 3) % 4]); } z.marco(); }
  const letrero = (x, zz, giro, lineas, {alto = 2.2, color = AZUL} = {}) => z => poner(z, x, zz, .5, giro, () => { z.cilindro('Poste_de_senal', 0, alto / 2 + .25, 0, .045, .045, alto, 'metal', '#8d9391', 7); lineas.forEach((t, i) => { const w = Math.max(.9, t.length * .13 + .2), q = alto + .1 - i * .3; for (const s of [1, -1]) { z.caja('Tablero_de_senal', 0, q, s * .05, w, .25, .03, 'pintura', color, null, true); z.texto('Texto_de_senal', t, 0, q, s * .069, .13, 'pintura', BLANCO, [0, s > 0 ? 0 : Math.PI, 0]); } }); });
  const bicis = (x, zz, giro, n = 5, y = .3) => z => poner(z, x, zz, n * .4, giro, () => { for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * .75; for (const s of [-.32, .32]) z.cilindro('Arco_de_bicicletas', q, y + .4, s, .028, .028, .8, 'metal', '#6f7779', 6); z.caja('Arco_de_bicicletas', q, y + .8, 0, .055, .055, .7, 'metal', '#6f7779', null, true);
    if (i % 2 === 0) { const c = ['#a8342f', '#2f5f91', '#33383a'][i / 2 % 3]; for (const s of [-.5, .5]) { z.cilindro('Rueda_de_bicicleta', q + .2, y + .33, s, .32, .32, .04, 'pintura', '#26292b', 12, [0, 0, Math.PI / 2]); } z.caja('Cuadro_de_bicicleta', q + .2, y + .62, 0, .045, .05, .86, 'metal', c, null, true); z.caja('Cuadro_de_bicicleta', q + .2, y + .46, .1, .045, .05, .6, 'metal', c, [.7, 0, 0], true); z.caja('Manubrio', q + .2, y + .92, .42, .46, .04, .04, 'metal', '#33383a', null, true); z.caja('Asiento_de_bicicleta', q + .2, y + .9, -.3, .13, .06, .26, 'pintura', '#26292b', null, true); } } });
  const mesaPingPong = (x, zz, giro) => z => poner(z, x, zz, 1.7, giro, () => { z.caja('Cubierta_de_ping_pong', 0, .98, 0, 2.74, .06, 1.52, 'pintura', '#1f5f86', null, true); z.losa('Linea_de_ping_pong', 0, 1.012, 0, 2.74, .025, 'pintura', BLANCO); for (const s of [-1, 1]) { z.losa('Linea_de_ping_pong', 0, 1.012, s * .74, 2.74, .03, 'pintura', BLANCO); z.caja('Base_de_ping_pong', s * .8, .6, 0, .16, .72, 1.1, 'concreto', CONCRETO); } z.caja('Red_de_ping_pong', 0, 1.09, 0, .02, .16, 1.7, 'pintura', BLANCO, null, true); });
  const ejercitador = (x, zz, giro, tipo) => z => poner(z, x, zz, .8, giro, () => { z.caja('Losa_de_ejercitador', 0, .31, 0, 1.5, .1, 1.3, 'concreto', '#b7b3a6'); z.cilindro('Poste_de_ejercitador', 0, 1.1, 0, .06, .06, 1.5, 'metal', AMARILLO, 7); if (tipo) { for (const s of [-1, 1]) { z.caja('Brazo_de_ejercitador', s * .4, 1.72, 0, .8, .06, .06, 'metal', '#2f6d9a'); z.caja('Asiento_de_ejercitador', s * .42, .72, 0, .36, .06, .36, 'pintura', '#2f6d9a'); } } else for (const s of [-1, 1]) { z.caja('Pedal_de_caminadora', s * .24, .52, .1, .16, .06, .5, 'metal', '#2f6d9a'); z.caja('Palanca_de_caminadora', s * .24, 1.1, .05, .05, 1.2, .05, 'metal', '#2f6d9a', [.2, 0, 0]); } });
  const bebedero = (x, zz, giro) => z => poner(z, x, zz, .4, giro, () => { z.caja('Cuerpo_de_bebedero', 0, .68, 0, .5, .85, .42, 'metal', '#c3c9c8'); z.caja('Tarja_de_bebedero', 0, 1.12, .04, .56, .08, .5, 'metal', '#dfe4e3'); z.cilindro('Grifo_de_bebedero', .12, 1.24, .05, .02, .02, .2, 'metal', '#8d9391', 6); z.lamina('Etiqueta_de_bebedero', 0, .8, .215, .3, .2, 'pintura', '#2f6d9a'); });
  const torreta = (x, zz, y = .28) => z => poner(z, x, zz, .16, yaw, () => { z.caja('Torreta_de_contactos', 0, y + .42, 0, .22, .84, .22, 'metal', '#5d6466'); z.lamina('Contactos', 0, y + .62, .115, .14, .2, 'pintura', BLANCO); z.caja('Tapa_de_torreta', 0, y + .86, 0, .27, .05, .27, 'pintura', AMARILLO); }, {ruta: .4});

  // ───── Andadores: juntas de losa, guarnición y cruces peatonales, repartidos en la zona más próxima ─────
  const EXTERIORES = [['03', -4, -159], ['04', 26, -118], ['06', -14, -96], ['07', -34, -100], ['08', 9, -106], ['11', -6, -66], ['17', 66, -42], ['18', 47, -25], ['19', 64, -62], ['20', 0, -25], ['24', -48, -50], ['23', -34, -20], ['26', 34, -4], ['31', 18, 24], ['34', 6, 46], ['33', -52, 26], ['36', -70, 58], ['41', -10, 84], ['40', -78, 72], ['42', -64, 118], ['44', -24, 114], ['45', -88, 86], ['47', -109, 80], ['48', 96, -48], ['05', 128, -62], ['10', 80, -78], ['50', -84, 12], ['35', -72, 4]];
  const cerca = (x, z) => EXTERIORES.reduce((a, b) => Math.hypot(b[1] - x, b[2] - z) < Math.hypot(a[1] - x, a[2] - z) ? b : a)[0];
  const TITULO = {};
  function pavimentos() {
    andadores.forEach((l, k) => { const otros = andadores.filter((_, j) => j !== k), roja = k === 0 || k === 12;
      for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.2);
        for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t; if (en(x, q, canchas) || en(x, q, plazas) || en(x, q, estudio)) continue; const z = abiertas[cerca(x, q)]; if (!z) continue; z.marco(x, 0, q, g);
          if (en(x, q, autos)) { for (const s of [-1, 1]) z.losa('Raya_de_paso_peatonal', s * 1.1, .262, 0, .14, L / n + .02, 'pintura', '#e6cf86'); continue; } // en el piso real son dos rayas claras, no una cebra
          if (otros.some(o => aLinea(x, q, o) < 1.3)) continue;
          z.losa('Junta_de_andador', 0, .325, 0, 2.36, .045, 'concreto', roja ? '#9d7d72' : '#a3977f'); if (roja) z.losa('Junta_de_andador', 0, .324, 0, .04, L / n, 'concreto', '#9d7d72');
          if (Math.min(t * L, L - t * L) > .8 || (i === 1 && t < .5) || (i === l.length - 1 && t > .5)) for (const s of [-1, 1]) { const ex = x + Math.cos(g) * s * 1.29, ez = q - Math.sin(g) * s * 1.29; if (otros.some(o => aLinea(ex, ez, o) < 1.36) || aRuta(ex, ez) < .8 || en(ex, ez, edificios, .2) || en(ex, ez, plazas, .3) || en(ex, ez, autos)) continue; z.caja('Guarnicion_de_andador', s * 1.29, .31, 0, .16, .2, L / n + .02, 'concreto', '#dcd8cb'); } }
      } });
    // Tramos exteriores de la red peatonal que corrían sobre pasto: el trazo es el de la red aprobada; ancho y acabado, ilustrativos.
    for (const [a, b] of rutas) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2)), g = Math.atan2(b[0] - a[0], b[1] - a[1]); if (L < .3) continue;
      for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, q = a[1] + (b[1] - a[1]) * t; if (en(x, q, edificios) || en(x, q, canchas) || en(x, q, plazas) || en(x, q, estudio) || en(x, q, autos) || andadores.some(l => aLinea(x, q, l) < 1.25)) continue; const z = abiertas[cerca(x, q)]; if (!z) continue; z.marco(x, 0, q, g); z.caja('Andador_de_la_red_peatonal', 0, .19, 0, 1.9, .2, L / n + .04, 'concreto', '#cdc3b0'); z.losa('Junta_de_andador', 0, .294, 0, 1.86, .045, 'concreto', '#a3977f'); } }
    for (const z of Object.values(abiertas)) z.marco();
  }

  // ───── Canchas ─────
  function marcoCancha(z, p) { // eje local: x a lo largo del lado corto, z a lo largo del largo
    const c = [0, 1, 2, 3].reduce((s, i) => [s[0] + p[i][0] / 4, s[1] + p[i][1] / 4], [0, 0]), l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
    const [w, l, e] = l1 < l2 ? [l1, l2, [p[1][0] - p[0][0], p[1][1] - p[0][1]]] : [l2, l1, [p[2][0] - p[1][0], p[2][1] - p[1][1]]]; z.marco(c[0], 0, c[1], -Math.atan2(e[1], e[0])); return {w, l};
  }
  function trazo(z, pts, y, ancho, color) { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); z.losa('Linea_de_cancha', (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, ancho, l + ancho * .8, 'pintura', color, Math.atan2(b[0] - a[0], b[1] - a[1])); } }
  const arco = (cx, cz, r, a0, a1, n = 16, rz = r) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cz + rz * Math.sin(a)]; });
  /** Tablero sobre soporte de celosía blanca (Memoria IPN 2023, p. 49); s = +1 o −1 según el extremo. */
  function canasta(z, x, q, s, color = '#eef0ec') {
    for (const e of [-.42, .42]) { z.cilindro('Soporte_de_canasta', x + e, 1.75, q, .04, .055, 2.95, 'metal', color, 6); z.caja('Brazo_de_canasta', x + e * .7, 3.2, q - s * .55, .06, .06, 1.25, 'metal', color, [-s * .1, 0, 0], true); }
    for (let k = 0; k < 6; k++) z.caja('Celosia_de_canasta', x, .55 + k * .45, q, .95, .035, .035, 'metal', color, [0, 0, k % 2 ? .48 : -.48], true);
    z.caja('Tablero_de_canasta', x, 3.45, q - s * 1.2, 1.8, 1.05, .05, 'pintura', '#f5f3ec', null, true); for (const c of [0, Math.PI]) { const d = c ? -.03 : .03; for (const [px, py, w, h] of [[0, 3.95, 1.8, .05], [0, 2.95, 1.8, .05], [-.88, 3.45, .05, 1.05], [.88, 3.45, .05, 1.05], [0, 3.52, .6, .04], [0, 3.14, .6, .04], [-.28, 3.33, .04, .4], [.28, 3.33, .04, .4]]) z.lamina('Filete_de_tablero', px + x, py, q - s * 1.2 + d, w, h, 'pintura', ROJO, [0, c, 0]); }
    for (let k = 0; k < 10; k++) { const a = k * .628; z.caja('Aro', x + Math.cos(a) * .23, 3.05, q - s * 1.5 + Math.sin(a) * .23, .15, .03, .03, 'metal', '#d2622a', [0, -a + 1.57, 0], true); if (k % 2) z.caja('Red_de_aro', x + Math.cos(a) * .2, 2.85, q - s * 1.5 + Math.sin(a) * .2, .015, .4, .015, 'pintura', BLANCO, null, true); }
  }
  function lineasBasquet(z, w, l, y, base, area, d = .06) {
    const a = w / 2 - .35, b = l / 2 - .35; trazo(z, [[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]], y, d, base); trazo(z, [[-a, 0], [a, 0]], y, d, base); trazo(z, arco(0, 0, Math.min(1.8, w * .14), 0, 6.2832, 24), y, d, base);
    for (const s of [-1, 1]) { const k = Math.min(1.8, w * .15), f = Math.min(5.8, l * .24); z.losa('Area_pintada', 0, y - .004, s * (b - f / 2), k * 2, f, 'pintura', area); trazo(z, [[-k, s * b], [-k, s * (b - f)], [k, s * (b - f)], [k, s * b]], y, d, base); trazo(z, arco(0, s * (b - f), k, 0, -s * Math.PI, 14), y, d, base); trazo(z, arco(0, s * (b - 1), a * .92, 0, -s * Math.PI, 22, Math.min(a * .92, l * .33)), y, d, OCRE); }
  }
  function gradas(z, x, q, giro, largo) { z.marco(x, 0, q, giro); for (let k = 0; k < 3; k++) { z.caja('Grada_de_concreto', 0, .28 + (k + 1) * .2, -k * .62, largo, .4 * (k + 1), .62, 'concreto', k % 2 ? '#c2beb2' : CONCRETO); z.losa('Asiento_de_grada', 0, .486 + (k + .5) * .4 , -k * .62 - .08, largo - .1, .34, 'pintura', AZUL); } z.marco(); }
  function canchasNorte() {
    const z1 = zona('01', 'Cancha_norte_poniente', 'ilustrativa', 'Huella de OSM; dos canchas de básquetbol a lo largo del bloque, vistas en el satélite (29 dic 2026); tableros, malla y banca ilustrativos'), z2 = zona('02', 'Cancha_norte_oriente', 'ilustrativa', 'Huella de OSM; dos canchas de básquetbol a lo largo del bloque, vistas en el satélite (29 dic 2026); gradas y malla ilustrativas');
    for (const [z, p, area, lado] of [[z1, canchas[0], '#d08a5e', 1], [z2, canchas[1], '#9a7c68', 0]]) { const {w, l} = marcoCancha(z, p); lineasBasquet(z, w, l, .352, BLANCO, area); z.poligono('Circulo_central', arco(0, 0, Math.min(1.8, w * .14), 0, 6.2832, 20).slice(0, -1), .349, 'pintura', area); for (const s of [-1, 1]) canasta(z, 0, s * (l / 2 - .3), s); malla(z, w, l, [lado]); }
    // Gradas y banca al sur, junto al andador norte.
    z2.marco(); const nf = normalFuera(canchas[1], 2), c = [(canchas[1][2][0] + canchas[1][3][0]) / 2, (canchas[1][2][1] + canchas[1][3][1]) / 2]; const gx = c[0] + nf[0] * 3.1, gz = c[1] + nf[1] * 3.1; if (libre(gx, gz, 3.4)) gradas(z2, gx, gz, yaw + Math.PI, 7.5);
    banca(-44.6 + 2.6, -128, yaw + Math.PI)(z1); botes(-31, -127.4, yaw + Math.PI)(z1); farol(-43.6, -133)(z1); farol(-15.5, -124.5)(z2); farol(-9.8, -141)(z2); bebedero(-34.6, -125.6, yaw + Math.PI)(z2);
  }
  /** Malla ciclónica de 3 m: postes, tubos y diagonales; `libre` deja abierto el lado indicado (0 = −x, 1 = +x). */
  function malla(z, w, l, sinLado) {
    const h = 3, e = .45; const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.6)), g = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) z.cilindro('Poste_de_malla', x0 + (x1 - x0) * i / n, .2 + h / 2, z0 + (z1 - z0) * i / n, .035, .035, h, 'metal', '#c5cac8', 6);
      for (const y of [.35, 1.65, 3.15]) z.caja('Tubo_de_malla', (x0 + x1) / 2, y, (z0 + z1) / 2, L, .045, .045, 'metal', '#c5cac8', [0, g, 0], true); const k = Math.round(L / .42); for (let i = 0; i < k; i++) { const t = (i + .5) / k; z.caja('Alambre_de_malla', x0 + (x1 - x0) * t, 1.75, z0 + (z1 - z0) * t, .014, 2.8, .014, 'metal', '#b3b9b7', [0, g, 0], true); } };
    for (const s of [0, 1]) if (!sinLado.includes(s)) { const x = (s ? 1 : -1) * (w / 2 + e); tramo(x, -l / 2 - e, x, l / 2 + e); } tramo(-w / 2 - e, -l / 2 - e, w / 2 + e * .2, -l / 2 - e);
  }
  function multicancha() {
    const z = zona('45', 'Multicancha', 'documentada', 'Google Maps f2m3TjKwjoKXcQAs9 y foto de Gabriel (31 dic 2026): cancha hundida con taludes de pasto, adoquín rojo perimetral, escalinatas de adoquín rojo con barandal gris oscuro, huellas cuadradas de piedra y muro bajo de contención; Memoria IPN 2023, p. 49; Plan 2020, p. 31'), p = [canchas[2][0], canchas[2][2], canchas[2][3], canchas[2][4]], {w, l} = marcoCancha(z, p);
    // Andador perimetral continuo de adoquín rojo al mismo nivel que la cancha (y = .18).
    const ap = 2.4;
    z.caja('Andador_adoquin_cancha', 0, .18, 0, w + ap * 2, .12, l + ap * 2, 'concreto', '#9b5b52', null, true);
    for (let x = -w / 2 - ap; x <= w / 2 + ap; x += 2.2) z.losa('Junta_adoquin_cancha', x, .245, 0, .04, l + ap * 2, 'concreto', '#73423b');
    for (let zz = -l / 2 - ap; zz <= l / 2 + ap; zz += 2.2) z.losa('Junta_adoquin_cancha', 0, .245, zz, w + ap * 2, .04, 'concreto', '#73423b');
    // Cancha verde oscura deportiva con líneas blancas reglamentarias, canastas blancas y postes de voleibol.
    z.losa('Banda_perimetral', 0, .26, 0, w - .4, l - .4, 'pintura', '#4c6352');
    z.losa('Campo_de_juego', 0, .265, 0, w - 1.5, l - 1.5, 'pintura', '#4c6352');
    lineasBasquet(z, w - .9, l - .9, .275, BLANCO, '#56705d', .07);
    const a = w / 2 - 1.5, b = l / 2 - 3; trazo(z, [[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]], .274, .06, ROJO);
    for (const s of [-1, 1]) { canasta(z, 0, s * (l / 2 - .2), s); z.cilindro('Poste_voleibol_cancha', s * (w / 2 - 1.2), 1.4, 0, .05, .05, 2.3, 'metal', '#2a2d30', 6); for (const e of [-1.5, 1.5]) z.cilindro('Poste_de_porteria', e, 1.25, s * (l / 2 - .75), .045, .045, 2.05, 'metal', '#f5f3ec', 7); z.caja('Travesano_de_porteria', 0, 2.28, s * (l / 2 - .75), 3.09, .09, .09, 'metal', '#f5f3ec', null, true); for (let k = -3; k <= 3; k++) z.caja('Red_de_porteria', k * .45, 1.35, s * (l / 2 - .3), .015, 1.95, .015, 'pintura', BLANCO, [s * .25, 0, 0], true); }
    // Desnivel perimetral (y = .18 -> .95): taludes de pasto y muro de contención bajo de concreto gris oscuro.
    const tw = 2.2, th = .78, yc = .56, ang = Math.atan2(th, tw);
    for (const s of [-1, 1]) {
      z.caja('Talud_cancha', s * (w / 2 + ap + tw / 2), yc, 0, Math.hypot(tw, th), .16, l + ap * 2 + tw * 2, 'pasto', '#6e8c50', [0, 0, s * ang], true);
      z.caja('Talud_cancha', 0, yc, s * (l / 2 + ap + tw / 2), w + ap * 2 + tw * 2, .16, Math.hypot(tw, th), 'pasto', '#6e8c50', [-s * ang, 0, 0], true);
    }
    z.caja('Muro_contencion_cancha', w / 2 + ap + tw + .16, .66, 0, .32, .86, l + ap * 2 + tw * 2, 'concreto', '#4f5456', null, true);
    z.caja('Muro_contencion_cancha', 0, .66, l / 2 + ap + tw + .16, w + ap * 2 + tw * 2, .86, .32, 'concreto', '#4f5456', null, true);
    // Escalinatas de adoquín rojo con barandales metálicos gris oscuro + descanso + huellas cuadradas de piedra (foto de Gabriel).
    for (const ex of [-2.4, 2.4]) {
      for (let st = 0; st < 4; st++) z.caja('Escalera_cancha', ex, .26 + st * .19, -l / 2 - ap - 1.55 - st * .55, 1.9, .2, .56, 'concreto', '#9b5b52');
      z.caja('Descanso_escalera_cancha', ex, .22, -l / 2 - ap - .95, 2.1, .14, 1.1, 'concreto', '#9b5b52');
      for (const sx of [-.9, .9]) z.caja('Barandal_cancha', ex + sx, .96, -l / 2 - ap - 2.35, .05, .05, 2.2, 'metal', '#43494d', [.32, 0, 0]);
      for (let hi = 0; hi < 3; hi++) for (const hx of [-.34, .34]) z.caja('Huella_cancha', ex + hx, .25, -l / 2 - ap + .25 - hi * .58, .44, .06, .44, 'piedra', '#8c837a');
    }
    z.caja('Banca_cancha', -w / 2 - ap - .5, .52, 0, .55, .45, 2.4, 'concreto', '#e6e4dc');
    z.marco(); const [q0, q1] = [canchas[2][2], canchas[2][0]], nf = normalFuera(p, 0); // borde poniente
    for (const t of [.3, .62]) { const x = q0[0] + (q1[0] - q0[0]) * t + nf[0] * 3.8, q = q0[1] + (q1[1] - q0[1]) * t + nf[1] * 3.8; if (libre(x, q, 1.4)) gradas(z, x, q, Math.atan2(-nf[0], -nf[1]), 5.2); }
    for (const [x, q] of [[-105, 83], [-80.4, 98.6], [-71.6, 66.4]]) reflector(x, q, yaw, 6.8)(z); botes(-84, 101.4, yaw)(z);
    for (const [x, q] of [[-93.6, 63.6], [-95.4, 67.4], [-97.2, 71.2], [-99.2, 75.0]]) cipres(x, q, 5.4)(z);
    bebedero(-73.2, 64.4, yaw)(z); banca(-70.6, 74.5, yaw - Math.PI / 2)(z); banca(-73, 79.6, yaw - Math.PI / 2)(z);
  }

  // ───── Reja, barda y punta norte ─────
  // La reja con las siglas se dibuja en generador-planteles/accesos-ipn.js.
  const FUENTE_REJA = 'Plan integral de regreso 2020, pp. 26–28 (reja de barrotes marrón rojizo hacia la avenida, guarnición amarilla); largo del tramo, murete y caseta ilustrativos', FUENTE_JARDIN = 'Arbolado observado en Esri z19 (17 dic 2026); setos, magueyes y mobiliario ilustrativos, del repertorio visible en el Plan 2020 y en Flickr';
  function puntaNorte() {
    const z = zona('03', 'Punta_norte_y_barda', 'documentada', FUENTE_REJA); z.marco(-6.4, 0, -156.6, 0); z.cilindro('Plazoleta_de_remate', 0, .24, 0, 3.4, 3.4, .14, 'concreto', '#c9b9a0', 28); for (let k = 0; k < 12; k++) z.losa('Junta_de_plazoleta', Math.cos(k * .5236) * 2.4, .322, Math.sin(k * .5236) * 2.4, 2, .05, 'concreto', '#a3977f', -k * .5236); z.cilindro('Brocal_de_jardinera', 0, .5, 0, 1.05, 1.1, .46, 'concreto', CLARO, 20); z.cilindro('Tierra_de_jardinera', 0, .72, 0, .92, .92, .04, 'terracota', TIERRA, 18); for (let k = 0; k < 7; k++) { const a = k * .9; z.bola('Arbusto', Math.cos(a) * .55 * (k ? 1 : 0), .95, Math.sin(a) * .55 * (k ? 1 : 0), .36, .34, .36, 'follaje', VERDES[k % 4], k); } z.marco();
    for (const a of [2.6, 3.7, 4.8, 5.9]) banca(-6.4 + Math.cos(a) * 2.75, -156.6 + Math.sin(a) * 2.75, -a - Math.PI / 2)(z); for (const [x, q] of [[-11, -159.6], [-1.2, -152], [2.4, -164]]) farol(x, q)(z); botes(-10.8, -154.2, .6)(z); for (const [x, q, s] of [[-1, -166, 1.2], [1.6, -161.6, 1], [-4.6, -163.6, 1.1], [4.8, -166.4, .9], [-14, -165, 1.2], [-17.6, -162.6, 1]]) maguey(x, q, s, .12)(z); for (const [x, q] of [[.4, -164.6], [-3.4, -165.2], [-15.8, -163.4]]) piedra(x, q, 1.1)(z);
    letrero(-.6, -148.6, .8, ['CANCHAS', 'ÁREA DE ESTUDIO'])(z); seto(z, [-34, -162.6], [-12, -169.2], {y: .1}); seto(z, [-38.6, -158], [-36, -140], {y: .1});
  }
  function jardinNorte() {
    const z = zona('04', 'Jardin_norte', 'documentada', FUENTE_JARDIN), l = poli(data.lawns[0]);
    seto(z, [15.8, -145.6], [18.8, -131.8], {}); seto(z, [19.4, -129.6], [72, -104.6], {y: .2}); seto(z, [1.2, -116.8], [22.6, -105.8], {});
    for (const [x, q, s] of [[22, -123, 1.3], [24.6, -121.4, 1], [21, -120.2, 1.1], [44, -113.4, 1.2], [46.6, -112, 1], [60, -106.6, 1.2], [58, -108.6, .9], [34, -108, 1.1]]) maguey(x, q, s)(z); for (const [x, q] of [[23.2, -121.6], [45, -111.6], [59.4, -108]]) piedra(x, q, 1.3)(z);
    for (const [x, q] of [[19.6, -117], [30, -112.4], [40, -106.4], [52, -102.6]]) topiario(x, q, 2)(z); for (const [x, q] of [[26, -114.6], [37, -109.4], [47.6, -104.6]]) flores(x, q, 1.1)(z); for (const [x, q] of [[19.2, -112], [33, -106.6], [55, -105]]) farol(x, q)(z);
    banca(22.8, -110.4, yaw + Math.PI)(z); banca(36, -105, yaw + Math.PI)(z); botes(28.4, -108, yaw + Math.PI)(z); for (const [x, q] of [[13, -133], [10.6, -128], [8.2, -123]]) cipres(x, q, 5.2)(z);
    z.marco(); z.poligono('Plazoleta_adoquinada_junto_a_la_avenida', [AV(26, .3), AV(94, .3), AV(94, 9.5), AV(26, 9.6)], .15, 'concreto', '#8b7c74'); // entre la banqueta y la reja, vista en Street View (ene 2025) y satélite; contorno aproximado
    z.poligono('Paso_a_la_puerta_de_la_avenida', [AV(125.6, .2), AV(128.8, .2), AV(132, 10.4), AV(128.8, 10.4)], .152, 'concreto', '#c9c2b2'); // banqueta de OSM way/1063751727
  }
  function accesoVehicular() {
    const z = zona('05', 'Acceso_vehicular_y_reja', 'documentada', FUENTE_REJA), a = m(data.site[1]), b = m(data.site[2]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = -Math.atan2(b[1] - a[1], b[0] - a[0]), t = 10.1; // vano de 9 m centrado en el nodo GOBIERNO
    z.marco(a[0], 0, a[1], g); for (const s of [-1, 1]) { z.caja('Pilar_de_acceso', t + s * 4.75, 1.8, 0, .6, 3.6, .6, 'concreto', '#cfc8b8'); z.caja('Capuchon_de_pilar', t + s * 4.75, 3.66, 0, .76, .14, .76, 'concreto', '#dcd6c8'); z.bola('Farol_de_pilar', t + s * 4.75, 3.94, 0, .2, .2, .2, 'pintura', '#f6f1dc'); }
    z.caja('Riel_de_porton', t, .13, .35, 13, .06, .12, 'metal', '#5d6466'); for (let x = t + 1.4; x < t + 5.6; x += .19) z.caja('Barrote_de_porton_corredizo', x, 1.3, .35, .04, 2.2, .04, 'metal', GUINDA_REJA, null, true); for (const y of [.3, 1.3, 2.4]) z.caja('Marco_de_porton_corredizo', t + 3.5, y, .35, 4.3, .08, .06, 'metal', GUINDA_REJA, null, true);
    z.caja('Losa_de_acceso_vehicular', t, .16, 4.4, 9, .16, 8.4, 'asfalto', '#777c78'); for (const s of [-1, 1]) z.caja('Guarnicion_amarilla', t + s * 4.6, .24, 4.4, .22, .3, 8.4, 'pintura', AMARILLO); for (let k = 0; k < 8; k++) z.losa('Tope_reductor', t - 3.9 + k * 1.12, .3, 6.9, .56, .5, 'pintura', k % 2 ? AMARILLO : '#2b2f31');
    // Pluma y caseta al costado del carril, dentro del predio.
    z.caja('Isleta_de_caseta', t - 6.6, .26, 4, 2.9, .2, 3.8, 'concreto', AMARILLO); z.caja('Muro_de_caseta', t - 6.6, .92, 4, 2.2, 1.1, 2.6, 'pintura', NEGRO); z.caja('Ventanas_de_caseta', t - 6.6, 1.98, 4, 2.14, 1, 2.54, 'vidrio', '#5b7078'); for (const x of [-1.05, 1.05]) for (const q of [-1.25, 1.25]) z.caja('Marco_de_caseta', t - 6.6 + x, 1.6, 4 + q, .1, 2.5, .1, 'pintura', NEGRO); z.caja('Techo_de_caseta', t - 6.6, 2.82, 4, 2.9, .2, 3.3, 'concreto', '#eceae1', null, true); z.lamina('Fondo_vigilancia', t - 6.6, 2.55, 5.33, 1.7, .26, 'pintura', AZUL); z.texto('Rotulo_vigilancia', 'VIGILANCIA', t - 6.6, 2.55, 5.34, .15, 'pintura', BLANCO);
    z.caja('Motor_de_pluma', t - 4.95, .75, 3, .34, 1, .34, 'pintura', AMARILLO); for (let k = 0; k < 9; k++) z.caja('Pluma_de_acceso', t - 4.6 + k * .5 * .93, 1.35 + k * .5 * .36, 3, .5, .1, .06, 'pintura', k % 2 ? ROJO : BLANCO, [0, 0, .37], true);
    z.marco(); letrero(129.73, -54.12, yaw + .3, ['ESTACIONAMIENTO', '10 KM/H'], {color: '#2b5f3c'})(z); for (const [x, q] of [[133, -73.4], [124.4, -62.4]]) reflector(x, q)(z); for (const [x, q, s] of [[137.4, -76.4, 1.1], [134.6, -78.2, 1], [131, -79.6, 1.2], [127.4, -81.6, 1]]) maguey(x, q, s, .12)(z); seto(z, [139.6, -78.4], [118, -92.6], {y: .1}); for (const [x, q] of [[136, -80.4], [128.6, -84.4], [121.4, -88.6]]) flores(x, q, 1, .12)(z);
  }

  // ───── Áreas de estudio y barra de café ─────
  function areaEstudio(n, nombre, k, evidencia, fuente, extra) {
    const z = zona(n, nombre, evidencia, fuente), p = estudio[k], xs = p.map(q => q[0]), zs = p.map(q => q[1]), norte = k === 0;
    // Las mismas mesas que dibuja architecture.js: apoyos, contactos y sombra.
    for (const [x, q, giro] of mesasDeEstudio(p, andadores, !norte)) { z.marco(x, 0, q, -giro); z.reservar(0, 0, 2.2);
      z.caja('Contactos_en_mesa', 0, norte ? .9 : .9, .3, .3, .09, .12, 'pintura', AMARILLO, null, true); if ((Math.round(x + q) & 1) === 0) { z.caja('Computadora', -.2, .885, -.25, .34, .025, .24, 'pintura', '#4b5052', null, true); z.caja('Pantalla', -.2, 1, -.38, .34, .22, .02, 'pintura', '#7fa7bd', [-.25, 0, 0], true); } z.cilindro('Base_de_mastil', 0, .34, 0, .3, .34, .1, 'concreto', CONCRETO, 10); }
    z.marco(); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], nf = normalFuera(p, i), d = .55; seto(z, [a[0] + nf[0] * d, a[1] + nf[1] * d], [b[0] + nf[0] * d, b[1] + nf[1] * d], {h: .7}); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 5; s < l - 2; s += 9) { const t = s / l; farol(a[0] + (b[0] - a[0]) * t + nf[0] * 1.35, a[1] + (b[1] - a[1]) * t + nf[1] * 1.35)(z); } });
    extra(z, c, p); z.marco();
  }
  const FUENTE_ESTUDIO = 'Comunicado IPN 066/2022 (áreas de estudio con mesas y contactos) y croquis ICPC 2026 (ubicación)';
  function estudios() {
    areaEstudio('06', 'Area_de_estudio_norte', 0, 'documentada', FUENTE_ESTUDIO + '; despiece, setos y luminarias ilustrativos', z => { botes(-1.6, -99, yaw + 1.57)(z); botes(-13.2, -75, yaw)(z); letrero(-15.2, -74.2, yaw, ['ÁREA DE ESTUDIO', 'WI-FI'])(z); for (const [x, q] of [[-31.6, -78.4], [3.6, -108]]) topiario(x, q, 3)(z); bebedero(1.2, -106.6, yaw - 1.57)(z); });
    areaEstudio('44', 'Area_de_estudio_sur', 1, 'documentada', FUENTE_ESTUDIO + '; Plan 2020, p. 31 (mesa de ping-pong, ejercitadores y bebederos en el área de mesas; posición ilustrativa)', z => { mesaPingPong(-8.6, 112, yaw)(z); mesaPingPong(-11.2, 117.6, yaw)(z); ejercitador(-6, 105.6, yaw, 0)(z); ejercitador(-3.6, 101.4, yaw, 1)(z); ejercitador(-1.6, 97.4, yaw, 0)(z); bebedero(-13.4, 123.6, yaw + 1.57)(z); botes(-23.6, 90.2, yaw + Math.PI)(z); letrero(-19, 89.4, yaw + Math.PI, ['ÁREA DE ESTUDIO', 'EDIFICIO 5'])(z); for (const [x, q] of [[1.6, 104], [.2, 108.4], [-3.6, 116.6]]) maguey(x, q, 1.1, .12)(z); });
  }
  function barraCafe() {
    const b = data.buildings.find(b => b.id === 'CAFE'), p = poli(b.polygons[0]), z = zona('07', 'Barra_de_cafe', 'documentada', 'Croquis ICPC 2026 (barra de café frente a Gestión); equipamiento, bancos altos y rótulos ilustrativos'), h = data.storeyHeight * b.floors, W = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]), D = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
    for (const s of [0, 1]) { const [a, c] = s ? [p[3], p[0]] : [p[1], p[2]], L = Math.hypot(c[0] - a[0], c[1] - a[1]), i = s ? 3 : 1; const nf = normalFuera(p, i); z.arista(a, c, nf); // lados largos
      z.lamina('Fondo_de_rotulo_cafe', L / 2, h + .02, .012, 4.6, .3, 'pintura', '#5b3a28'); z.texto('Rotulo_de_cafe', 'BARRA DE CAFÉ', L / 2, h + .02, .02, .22, 'pintura', '#f3e3c3');
      for (let k = 0; k < 14; k++) z.caja('Toldo_a_rayas', L * .12 + (k + .5) * L * .76 / 14, h * .77, -.62, L * .76 / 14, .05, 1.35, 'pintura', k % 2 ? '#efe7d6' : '#8a3a2e', [.3, 0, 0], true);
      const lejos = (x, d) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], dir = -u[1] * nf[0] + u[0] * nf[1] >= 0, [o, v] = dir ? [a, u] : [c, [-u[0], -u[1]]]; return aRuta(o[0] + v[0] * x + nf[0] * d, o[1] + v[1] * x + nf[1] * d) > .75; };
      for (let x = L * .2; x < L * .82; x += 1.15) { if (!lejos(x, -.45)) continue; z.cilindro('Asiento_de_banco_alto', x, 1.02, -.45, .19, .19, .07, 'terracota', MADERA, 10); z.cilindro('Pie_de_banco_alto', x, .66, -.45, .03, .03, .7, 'metal', NEGRO, 6); z.cilindro('Base_de_banco_alto', x, .31, -.45, .17, .2, .04, 'metal', NEGRO, 10); }
      for (const x of [.3, .5, .7]) { z.cilindro('Cable_de_lampara', x * L, h - .55, -.75, .01, .01, .7, 'metal', NEGRO, 4); z.cilindro('Lampara_colgante', x * L, h - .95, -.75, .06, .2, .22, 'metal', NEGRO, 10); }
      if (!lejos(L * .16, -.1)) continue; z.caja('Pizarron_de_menu', L * .16, 1.35, -.1, .9, 1.3, .06, 'pintura', '#23302b', [-.12, 0, 0]); z.texto('Menu', 'MENÚ', L * .16, 1.8, .01, .18, 'pintura', '#f3e3c3', [-.12, 0, 0]); for (let k = 0; k < 5; k++) z.lamina('Renglon_de_menu', L * .16, 1.55 - k * .16, .03 - k * -.018, .6, .035, 'pintura', '#d8d4c4', [-.12, 0, 0]); }
    const c = p.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]); z.marco(c[0], 0, c[1], -Math.atan2(p[3][1] - p[0][1], p[3][0] - p[0][0])); z.caja('Maquina_de_cafe', -.6, 1.62, .4, .9, .45, .5, 'metal', '#c9cfcd', null, true); z.caja('Molino_de_cafe', .3, 1.62, .4, .25, .5, .25, 'metal', NEGRO, null, true); z.caja('Vitrina_de_pan', 1.5, 1.6, .4, 1.1, .42, .5, 'vidrio', '#a9c3c6', null, true); z.cilindro('Chimenea_de_extraccion', -1.2, h + .62, 0, .16, .16, .9, 'metal', '#b5bab8', 8); z.caja('Equipo_en_azotea_cafe', 1.6, h + .42, 0, 1, .5, .8, 'metal', '#d6d9d5', null, true); for (let k = -5; k <= 5; k++) z.losa('Junta_de_plataforma', k * .9, .295, 0, .04, D, 'concreto', '#979485');
    z.marco(); botes(-26.2, -92.4, yaw + 2.6)(z); farol(-42.6, -87.6)(z); farol(-25, -93.8)(z); for (const [x, q] of [[-43.4, -84], [-41.8, -80.4]]) topiario(x, q, 2)(z); seto(z, [-45, -88.6], [-39.8, -78.6], {y: .1});
  }
  /** Banqueta recta por tramos, a partir de un trazo de OSM. */
  function franja(z, pts, ancho, y, color) { z.marco(); for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * ancho / 2, q = (b[0] - a[0]) / L * ancho / 2; z.poligono('Banqueta_de_concreto', [[a[0] + x, a[1] + q], [b[0] + x, b[1] + q], [b[0] - x, b[1] - q], [a[0] - x, a[1] - q]], y + i * .0008, 'concreto', color); } }
  function andadorNorte() {
    const z = zona('08', 'Andador_norte', 'ilustrativa', 'Trazo de OSM (vías 1088051306 y andador base); ancho del andador visto en el satélite (29 dic 2026), sin medir; setos, señales y bancas ilustrativos');
    z.poligono('Andador_ancho_de_concreto', [[-14, -75.4], [2.6, -110.2], [12.6, -114.6], [-4.2, -79.4]], .285, 'concreto', '#c6b7a4'); for (let k = 1; k < 9; k++) { const t = k / 9; z.marco(-9.1 + 16.7 * t, 0, -77.4 - 35 * t, yaw); z.losa('Junta_de_andador', 0, .29, 0, 9.6, .05, 'concreto', '#a4977f'); } z.marco();
    franja(z, [[10.9, -109.6], [54.9, -89.8], [56.5, -93.7], [64.1, -90.2], [73, -86.2]], 1.9, .287, '#c6b7a4');
    seto(z, [.4, -91.2], [15.6, -122.4], {}); seto(z, [5, -94], [17.4, -118.4], {}); for (const [x, q] of [[4.7, -101.4], [11, -114.6], [10.8, -100.6], [15.4, -110.6]]) farol(x, q)(z); banca(7.8, -98.6 + 1, yaw - Math.PI / 2)(z); banca(12.6, -106.6, yaw - Math.PI / 2)(z); botes(10.2, -103.6, yaw - Math.PI / 2)(z); letrero(5.6, -90.4, yaw - 1.2, ['AUDITORIO', 'CANCHAS', 'GOBIERNO'])(z);  for (const [x, q] of [[5.8, -103.6], [9.8, -112]]) flores(x, q, .8)(z);
  }

  // ───── Accesos ─────
  function accesoPrincipal() {
    const z = zona('17', 'Acceso_principal', 'documentada', 'Plan integral de regreso 2020, pp. 26–27 (caseta de vidrio esmerilado, marco negro y losa blanca; portón negro de barras escalonadas y cubierta); medidas y posición exacta ilustrativas'), [gx, gz] = m(data.gates.find(g => g.id === 'PRINCIPAL').point), g = -.76; // eje x local a lo ancho del paso
    z.marco(gx, 0, gz, g); // x local cruza el andador; z local mira hacia el estacionamiento
    z.caja('Losa_de_umbral', 0, .27, 0, 6.4, .12, 4.4, 'concreto', '#c9a89c'); for (let k = -4; k <= 4; k++) z.losa('Junta_de_umbral', k * .7, .334, 0, .04, 4.4, 'concreto', '#9d7d72');
    for (const s of [-1, 1]) { z.caja('Columna_de_portico', s * 2.35, 1.75, 0, .34, 3.1, .34, 'pintura', NEGRO); z.caja('Columna_de_portico', s * 2.35, 1.75, -1.9, .24, 3.1, .24, 'pintura', NEGRO);
      // Hojas abiertas: marcos concéntricos de barras escalonadas.
      for (let k = 0; k < 6; k++) { const w = 1.9 - k * .32, h = 2.3 - k * .36, x = s * 2.35, q = .25 + .98; for (const e of [-1, 1]) { z.caja('Barra_escalonada_de_porton', x, .36 + h / 2, q + e * w / 2, .05, h, .05, 'metal', NEGRO, null, true); } z.caja('Barra_escalonada_de_porton', x, .36 + h, q, .05, .05, w, 'metal', NEGRO, null, true); } }
    z.caja('Cubierta_de_acceso', 0, 3.42, -.8, 6, .24, 4, 'concreto', '#eceae1', null, true); z.caja('Canto_guinda_de_cubierta', 0, 3.42, 1.22, 6.02, .24, .04, 'pintura', GUINDA, null, true); z.texto('Rotulo_de_acceso', 'ESCOM · IPN', 0, 3.82, 1.2, .5, 'pintura', GUINDA); for (const x of [-1.5, 1.5]) z.caja('Luminaria_de_acceso', x, 3.28, -.8, .3, .05, 1.2, 'pintura', '#fff4cf', null, true);
    // Caseta al costado del paso, sobre el jardín.
    const cx = 5.3; z.caja('Base_de_caseta', cx, .3, -.9, 3, .2, 3, 'concreto', CONCRETO); z.caja('Vidrio_esmerilado_de_caseta', cx, 1.62, -.9, 2.5, 2.4, 2.5, 'pintura', '#cfdad8'); for (const x of [-1.25, 0, 1.25]) for (const q of [-1.25, 1.25]) z.caja('Marco_negro_de_caseta', cx + x, 1.62, -.9 + q, .09, 2.42, .09, 'pintura', NEGRO); for (const y of [.5, 1.35, 2.78]) for (const q of [-1.26, 1.26]) { z.caja('Marco_negro_de_caseta', cx, y, -.9 + q, 2.58, .08, .06, 'pintura', NEGRO, null, true); z.caja('Marco_negro_de_caseta', cx + q, y, -.9, .06, .08, 2.58, 'pintura', NEGRO, null, true); } z.lamina('Ventanilla_de_caseta', cx - .6, 1.95, .37, .95, .85, 'vidrio', '#3b5058'); z.caja('Losa_blanca_de_caseta', cx, 2.98, -.9, 3.5, .22, 3.5, 'concreto', '#f0eee6', null, true); z.texto('Rotulo_de_caseta', 'CASETA', cx + .5, 2.5, .37, .2, 'pintura', NEGRO);
    z.marco(); // Rejas laterales negras y torniquetes no documentados: sólo se cierran los costados con seto bajo.
    for (const [x, q] of [[59.6, -44.6], [68.6, -33.6]]) farol(x, q)(z, {auto: true}); letrero(56.2, -42.6, .9, ['GOBIERNO', 'EXPLANADA', 'EDIFICIOS 1–5'])(z); seto(z, [57.6, -47.2], [62.2, -56.2], {}); seto(z, [65.4, -54], [70.2, -64], {}); botes(57.4, -38.4, .8)(z); bicis(54.4, -45.6, yaw + 1.57, 6)(z);
    // Techumbre blanca larga y firme azul al oriente del paso (satélite, 29 dic 2026); uso y altura por confirmar.
    z.marco(71.6, 0, -57.4, yaw); for (const q of [-7.6, -2.6, 2.6, 7.6]) for (const x of [-1.9, 1.9]) z.cilindro('Poste_de_techumbre', x, 1.5, q, .05, .06, 2.5, 'metal', '#8d9391', 7); for (let k = 0; k < 8; k++) z.caja('Techumbre_blanca', 0, 2.86, -7.35 + k * 2.1, 4.6, .1, 2.04, 'metal', '#f1f0ea', null, true); z.marco();
    // Segundo acceso con malla y caseta negra (p. 27).
    const s2 = [80.6, -54.4]; z.marco(...[s2[0], 0, s2[1]], yaw); z.caja('Caseta_negra_de_guardia', 0, 1.42, 0, 1.6, 2.4, 1.6, 'pintura', NEGRO); z.lamina('Ventana_de_guardia', 0, 1.75, .81, 1.1, .9, 'vidrio', '#6b8088'); z.caja('Techo_de_guardia', 0, 2.68, 0, 2.1, .14, 2.1, 'pintura', '#3a3f42', null, true); z.marco();
  }
  function andadorPrincipal() {
    const z = zona('18', 'Andador_del_acceso_principal', 'documentada', 'Plan integral de regreso 2020, pp. 26–28 (concreto estampado rosado, setos a ambos lados, bicicletas); luminarias y bancas ilustrativas');
    seto(z, [62, -29], [57.2, -19], {h: .95, w: .75}); seto(z, [55.4, -24.4], [52.4, -17.4], {h: .95, w: .75}); seto(z, [55.6, -15.6], [47, 2.4], {h: .8}); for (const [x, q] of [[57.4, -29.4], [56.6, -21.6], [52, -13.4]]) farol(x, q)(z); for (const [x, q] of [[58.6, -25.6], [55.4, -18.8], [50.6, -15.6], [48.2, -10.8]]) topiario(x, q, 3, .12)(z); for (const [x, q] of [[53.8, -20.6], [49.8, -12.8]]) flores(x, q, 1, .12)(z); bicis(54.2, -14.6, yaw + 1.57, 6, .12)(z); banca(57.8, -23.2, yaw - 1.57, .12)(z); botes(56, -26.8, yaw - 1.57, .12)(z); for (const [x, q] of [[51.8, -10.4], [50, -7.6], [47.4, -5]]) maguey(x, q, 1.1, .12)(z);
  }
  function jardinGobierno() {
    const z = zona('19', 'Jardin_Gobierno_estacionamiento', 'documentada', 'Plan integral de regreso 2020, p. 28 (setos, pirul y jardín frente a Gobierno); posición de piezas ilustrativa'), l = poli(data.lawns[1]);
    l.forEach((a, i) => { const b = l[(i + 1) % l.length], nf = normalFuera(l, i), d = -.5; seto(z, [a[0] + nf[0] * d, a[1] + nf[1] * d], [b[0] + nf[0] * d, b[1] + nf[1] * d], {h: .7}); }); for (const [x, q] of [[52, -66], [57, -72.6], [64, -70.6]]) flores(x, q, 1.3)(z); for (const [x, q, s] of [[54.6, -62, 1.3], [56.4, -60.4, 1], [53.6, -59.6, 1.1], [62, -66, 1.2]]) maguey(x, q, s)(z); for (const [x, q] of [[55.2, -60.8], [61, -67.6]]) piedra(x, q, 1.3)(z); for (const [x, q] of [[49, -60], [58.4, -76], [66.4, -68.2]]) topiario(x, q, 3)(z); for (const [x, q] of [[51, -57], [63.6, -72.4]]) farol(x, q)(z); banca(58.6, -57.4, yaw)(z); banca(54, -70, yaw + 1.57)(z);
    for (let k = 0; k < 9; k++) poner(z, 50.6 + k * 1.35, -63.4 + k * .5, .3, k, () => z.cilindro('Huella_de_piedra', 0, .31, 0, .42, .44, .06, 'piedra', k % 2 ? '#a49d8f' : '#b3ab9b', 9));
    // Bardín bajo tras el rótulo existente «ESCOM · IPN».
    const [sx, sz] = m(data.landmarks.find(l => l.id === 'identidad').point); z.marco(sx, 0, sz, yaw); z.caja('Base_del_rotulo_ESCOM', 0, .42, 0, 9.4, .6, .5, 'concreto', '#d2cebc'); z.caja('Marco_del_rotulo_ESCOM', 0, 3.8, 0, 9.3, .1, .16, 'metal', NEGRO, null, true); z.caja('Marco_del_rotulo_ESCOM', 0, 2, 0, 9.3, .1, .16, 'metal', NEGRO, null, true);
    // Fase 3: Monumento de letras volumétricas «IPN 90» frente al acceso peatonal de Biblioteca oriente.
    z.marco(58, 0, -56, yaw + Math.PI / 2);
    z.caja('Base_IPN90', 0, .34, 0, 4.4, .32, .85, 'concreto', '#3a3d40');
    z.texto('Letras_IPN_monumento', 'IPN', -.85, .95, 0, .92, 'pintura', '#6d1f35');
    z.texto('Letras_90_monumento', '90', 1.15, .95, 0, .92, 'pintura', '#1f4fa3');
    // Postes guinda de alumbrado en el andador hacia el Auditorio (Fase 7).
    for (const [gx, gz] of [[42.6, -94], [48.2, -88]]) { z.marco(gx, 0, gz, yaw); z.caja('Dado_guinda_AUD', 0, .3, 0, .38, .3, .38, 'concreto', CONCRETO); z.cilindro('Poste_guinda_AUD', 0, 2.2, 0, .055, .075, 3.8, 'metal', GUINDA_REJA, 7); z.caja('Brazo_guinda_AUD', 0, 4.1, 0, 1.3, .08, .12, 'metal', GUINDA_REJA); }
    z.marco();
  }
  function estacionamientoGobierno() {
    const z = zona('10', 'Estacionamiento_de_Gobierno', 'documentada', 'Huella y cajones del modelo base (OSM y Esri); Plan 2020, pp. 26–28 (guarnición amarilla y cajones azules); topes, numeración y alumbrado ilustrativos'), p = autos[1], r = data.parkingStalls.EST_N.map(poli);
    cajones(z, r, true, 1); p.forEach((a, i) => { const b = p[(i + 1) % 4]; guarnicion(z, a, b, normalFuera(p, i)); }); flecha(z, 76, -74, yaw + 1.57); flecha(z, 88, -70.4, yaw + 1.57); flecha(z, 99.4, -90.2, yaw - 1.57); for (const [x, q] of [[72.4, -86.6], [96, -68.8]]) reflector(x, q)(z); azul(z, r[0], r[1]); letrero(70.8, -79.4 + 2, yaw + 1.2, ['GOBIERNO', 'GESTIÓN ESCOLAR'])(z); for (const [x, q] of [[74.2, -109], [84, -104.6], [95, -99.6], [105, -95]]) maguey(x, q, 1.1, .12)(z); seto(z, [74.6, -107.6], [106.4, -93.2], {y: .1});
  }
  /** Paso peatonal con caseta desde la avenida: trazo de OSM (1063751727 y 1063751726), caseta vista en Street View (ene 2025). */
  function pasoAvenida() {
    const z = zona('10', 'Estacionamiento_de_Gobierno', 'documentada', ''), g = Math.atan2(7.2, 16.1);
    franja(z, [[110.4, -108.3], [103.2, -92.2], [96.4, -76.8]], 3, .288, '#c9bba8'); z.marco(106.2, 0, -91.4, -g);
    z.caja('Muro_de_caseta_peatonal', 0, 1.42, 0, 2.4, 2.4, 3, 'pintura', '#e4e1d6'); z.lamina('Ventana_de_caseta_peatonal', -1.21, 1.75, 0, 1.6, .9, 'vidrio', '#4a5d64', [0, -Math.PI / 2, 0]); z.caja('Techo_de_caseta_peatonal', 0, 2.72, 0, 3.2, .18, 3.8, 'concreto', '#cfc8b0', null, true); z.marco();
  }
  // ───── Piezas de estacionamiento ─────
  function cajones(z, rayas, encontrados, inicio) { let n = inicio;
    for (let i = 1; i < rayas.length; i++) { const [a, b] = [rayas[i - 1], rayas[i]], ancho = Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1]); if (ancho > 9) continue; const k = Math.max(1, Math.round(ancho / 2.6)), u = [a[1][0] - a[0][0], a[1][1] - a[0][1]], l = Math.hypot(...u), g = Math.atan2(u[0], u[1]);
      for (let j = 0; j < k; j++) { const t = (j + .5) / k, x = a[0][0] + (b[0][0] - a[0][0]) * t, q = a[0][1] + (b[0][1] - a[0][1]) * t; z.marco(x, 0, q, g); if (encontrados) { z.caja('Tope_de_cajon', 0, .31, l / 2 - .28, 1.7, .15, .16, 'concreto', '#cfccc0'); z.caja('Tope_de_cajon', 0, .31, l / 2 + .28, 1.7, .15, .16, 'concreto', '#cfccc0'); z.texto('Numero_de_cajon', String(n++), 0, .276, .55, .42, 'pintura', '#ded1a1', [-Math.PI / 2, 0, 0]); z.texto('Numero_de_cajon', String(n++), 0, .276, l - .55, .42, 'pintura', '#ded1a1', [-Math.PI / 2, 0, 0]); } else { z.caja('Tope_de_cajon', 0, .31, .42, 1.7, .15, .16, 'concreto', '#cfccc0'); z.texto('Numero_de_cajon', String(n++), 0, .276, l - .5, .42, 'pintura', '#ded1a1', [-Math.PI / 2, 0, 0]); }
        if (j) { z.marco(a[0][0] + (b[0][0] - a[0][0]) * j / k, 0, a[0][1] + (b[0][1] - a[0][1]) * j / k, g); z.losa('Raya_intermedia_de_cajon', 0, .272, l / 2, .08, l, 'pintura', '#ded1a1'); } } } z.marco(); return n; }
  function guarnicion(z, a, b, nf, d = .12) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2), g = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t - nf[0] * d, q = a[1] + (b[1] - a[1]) * t - nf[1] * d; if (aRuta(x, q) < 1.6 || Math.hypot(x - 107, q + 12.9) < 4.4 || Math.hypot(x - 113, q + 10.4) < 4.6 || andadores.some(l => aLinea(x, q, l) < 1.7) || en(x, q, edificios) || !dentro(x, q, poli(data.site))) continue; z.marco(x, 0, q, g); z.caja('Guarnicion_amarilla', 0, .28, 0, L / n - .04, .22, .2, 'pintura', i % 2 ? AMARILLO : '#e4e0d2'); } z.marco(); }
  function flecha(z, x, q, g, s = 1) { z.marco(x, 0, q, g); z.losa('Flecha_de_circulacion', 0, .274, -.7 * s, .22 * s, 2 * s, 'pintura', BLANCO); z.poligono('Punta_de_flecha', [[-.5 * s, .3 * s], [.5 * s, .3 * s], [0, 1.3 * s]], .274, 'pintura', BLANCO); z.marco(); }
  function azul(z, a, b) { const u = [a[1][0] - a[0][0], a[1][1] - a[0][1]], l = Math.min(5, Math.hypot(...u)), g = Math.atan2(u[0], u[1]), c = [(a[1][0] + b[1][0]) / 2, (a[1][1] + b[1][1]) / 2]; z.marco(c[0], 0, c[1], g); simbolo(z, -l / 2, 3.3, l); z.marco(); }
  function simbolo(z, q, w, l) { z.losa('Cajon_azul', 0, .271, q, w, l, 'pintura', '#2f6fb0'); z.losa('Simbolo_accesible', 0, .275, q - .55, .3, .3, 'pintura', BLANCO, .78); trazo(z, [[0, q - .35], [0, q + .25], [.45, q + .25], [.62, q + .75]], .275, .11, BLANCO); trazo(z, arco(-.05, q + .35, .52, .9, 5.2, 14), .275, .1, BLANCO); }

  function puentes(H) {
    const z = zona('28', 'Puentes_entre_edificios', 'documentada', 'Planos 2022 (enlaces en P1 y P2) y foto pública de Flickr 2014 (puentes sobre pilas altas); la llegada de los puentes 1 y 2 al Edificio 1 la confirmó Gabriel el 24 dic 2026 y el lugar del 2, en la unión con el Edificio 3, el 29 dic 2026; trazo y medida aproximados');
    data.bridges.forEach((b, i) => { const a = m(b.a), c = m(b.b), L = Math.hypot(c[0] - a[0], c[1] - a[1]), g = Math.atan2(c[0] - a[0], c[1] - a[1]), w = b.width; z.marco((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, g);
      for (const n of [1, 2]) { const y = n * H + .2; vestir(z, w, L, y, ladosDePuente(b, data.bridges)); }
      for (const t of L > 12 ? [-.28, .28] : [0]) { const [px, pq] = [(a[0] + c[0]) / 2 + Math.sin(g) * t * L, (a[1] + c[1]) / 2 + Math.cos(g) * t * L]; const s = [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.2, -3.2].find(s => [-1, 1].every(e => aRuta(px + Math.sin(g) * s + Math.cos(g) * e * (w / 2 - .2), pq + Math.cos(g) * s - Math.sin(g) * e * (w / 2 - .2)) > .95) && !en(px + Math.sin(g) * s, pq + Math.cos(g) * s, edificios, .4)); if (s === undefined) continue; for (const e of [-1, 1]) z.caja('Pila_de_puente', e * (w / 2 - .2), H + .1, t * L + s, .3, 2 * H - .1, .55, 'concreto', '#b7b5ad'); z.caja('Zapata_de_pila', 0, .34, t * L + s, w + .1, .16, .8, 'concreto', '#a7a59c'); } });
    z.marco();
  }
  function vestir(z, w, L, y, lados) {
    // Fases 4 y 5: bandas macizas techadas sin pasamanos ni montantes metálicos encima.
    for (const s of [-1, 1]) { z.caja('Trabe_de_puente', s * (w / 2 - .12), y - .27, 0, .24, .34, L, 'concreto', '#bfbdb4', null, true);
      for (const [z0, z1] of lados[s]) { for (let q = z0 + .6; q < z1; q += 1.5) z.lamina('Junta_de_antepecho', s * (w / 2 + .065), y + .5, q, .04, .92, 'concreto', '#94928a', [0, s * Math.PI / 2, 0]); } }
    for (let q = -L / 2 + 2; q < L / 2; q += 3.4) z.caja('Luminaria_de_puente', 0, y - .14, q, .34, .05, 1.0, 'pintura', '#fff4cf', null, true);
  }

  function patios() {
    const z = zona('39', 'Patios_poniente_y_oriente', 'documentada', 'Planos 2022 (patios entre edificios y Laboratorios); jardineras, bancas, juntas y luminarias ilustrativas');
    for (const p of [plazas[1], plazas[2]]) { const u = [p[1][0] - p[0][0], p[1][1] - p[0][1]], v = [p[3][0] - p[0][0], p[3][1] - p[0][1]], L = Math.hypot(...v), W = Math.hypot(...u), n = Math.floor(L / 2.4), P = (s, t) => [p[0][0] + u[0] * s + v[0] * t, p[0][1] + u[1] * s + v[1] * t];
      for (let k = 1; k < n; k++) { const [x, q] = P(.5, k / n); z.marco(x, 0, q, Math.atan2(v[0], v[1])); z.losa(k % 4 ? 'Junta_de_patio' : 'Banda_de_patio', 0, .256, 0, W - .3, k % 4 ? .05 : .5, 'concreto', k % 4 ? '#a5987d' : '#a1846f'); } for (const s of [.33, .67]) { const [x, q] = P(s, .5); z.marco(x, 0, q, Math.atan2(v[0], v[1])); z.losa('Junta_de_patio', 0, .257, 0, .05, L - .3, 'concreto', '#a5987d'); } z.marco();
      // Mobiliario en dos hileras paralelas a los edificios, siempre fuera de la red peatonal.
      const e = [Math.sin(yaw), Math.cos(yaw)], f = [Math.cos(yaw), -Math.sin(yaw)], o = p === plazas[1] ? [-36, 12] : [2, 22];
      for (let d = 0, k = 0; d < 36; d += 4.6, k++) for (const s of [0, -7.2]) { const x = o[0] + e[0] * d + f[0] * s, q = o[1] + e[1] * d + f[1] * s, i = (k + (s ? 1 : 0)) % 3; if (i === 0) poner(z, x, q, 1.15, yaw, () => { z.caja('Jardinera_de_patio', 0, .5, 0, 1.5, .5, 2.2, 'concreto', CLARO); z.caja('Tierra_de_jardinera', 0, .76, 0, 1.24, .05, 1.94, 'terracota', TIERRA); for (const [a, b] of [[-.3, -.6], [.25, 0], [-.2, .6]]) z.bola('Arbusto', a, 1.08, b, .46, .44, .46, 'follaje', VERDES[k % 4], a + x); z.caja('Asiento_de_jardinera', .92, .68, 0, .4, .08, 2, 'terracota', MADERA); z.caja('Apoyo_de_asiento', .92, .45, 0, .1, .4, 1.6, 'metal', NEGRO); }); else if (i === 1) farol(x, q, .2)(z); else banca(x, q, yaw + (s ? 1.57 : -1.57), .22)(z); }
      const [x, q] = P(.5, .97); botes(x, q, yaw + Math.PI, .25)(z); }
    for (const [x, q] of [[-49, 2], [-52, 8.6], [-55, 15]]) flores(x, q, .9, .12)(z); for (const [x, q] of [[-46.8, 14.4], [-50, 21.4], [-53.4, 28.6], [-56.8, 35.6]]) topiario(x, q, 2, .12)(z);
    // Alebrije de 5 cabezas sin pedestal en Edificio 4 / Posgrado PB mirando hacia Patio oriente (Google Maps 6KL7LWrT8bETqXLh7, Jaime Loza, nov 2019).
    z.marco(-4.5, 0, 62.5, yaw - Math.PI / 2);
    z.losa('Loseta_alebrije', 0, .252, 0, 4.4, 3.2, 'concreto', '#d9d8d3');
    for (const [px, pz] of [[-.38, .42], [.38, .42], [-.34, -.42], [.34, -.42]]) z.caja('Pata_alebrije', px, .58, pz, .18, .66, .2, 'pintura', '#3f3530');
    z.bola('Cuerpo_alebrije', 0, 1.05, 0, .44, .36, .62, 'pintura', '#4ab598');
    z.bola('Mancha_alebrije', -.26, 1.08, .12, .16, .16, .16, 'pintura', '#e86f2c');
    z.bola('Mancha_alebrije', .24, 1.12, -.1, .15, .15, .15, 'pintura', '#6d3ba8');
    z.bola('Mancha_alebrije', .06, 1.24, -.28, .14, .14, .14, 'pintura', '#1f5fd6');
    z.caja('Cola_alebrije', .28, 1.22, -.68, .14, .58, .14, 'pintura', '#e0a714', [.55, 0, 0]);
    for (const [hx, hy, hz, col] of [[-.44, 1.48, .46, '#e0a714'], [0, 1.46, .58, '#c93855'], [.44, 1.48, .46, '#238c7e'], [-.28, 1.88, .28, '#e86f2c'], [.28, 1.88, .28, '#4ab598']]) {
      z.bola('Cabeza_alebrije', hx, hy, hz, .2, .18, .24, 'pintura', col);
      z.caja('Cuerno_alebrije', hx, hy + .22, hz - .04, .06, .22, .06, 'pintura', '#f0cf4a', [-.3, 0, 0]);
    }
    // Mesa de ping-pong verde-azul al costado del alebrije.
    z.caja('Mesa_ping_pong', 2.6, 1.0, 0, 1.52, .06, 2.74, 'pintura', '#2a7a78', null, true);
    z.caja('Red_ping_pong', 2.6, 1.12, 0, 1.58, .16, .03, 'pintura', '#f2f2ee');
    for (const [tx, tz] of [[2.0, -1.0], [3.2, -1.0], [2.0, 1.0], [3.2, 1.0]]) z.caja('Pata_ping_pong', tx, .62, tz, .06, .74, .06, 'metal', '#2a2d30');
    z.marco();
  }

  // ───── Cafetería y andador techado ─────
  function cafeteria() {
    const z = zona('46', 'Cafeteria', 'documentada', 'Plan integral de regreso 2020, pp. 22–24 (cortinas magenta con ventana transparente, murete morado, cocina de tabique a dos aguas, 16 mesas con sillas metálicas de asiento azul); planta en L y techo rojizo según la vista satelital de Google Maps, sólo consultada, y la palabra de Gabriel del 29 dic 2026; medidas y acomodo aproximados'), b = data.buildings.find(b => b.id === 'CAF'), p = poli(b.polygons[0]), W = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), lado = (i, j) => Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]), D = lado(1, 2), K = lado(5, 0), c = lado(4, 5), H = data.storeyHeight; z.marco(p[0][0], 0, p[0][1], -Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]));
    // Cocina: hiladas de tabique, puerta, campana y barra de servicio.
    for (let y = .5; y < H; y += .22) { for (const [q, g] of [[-.012, Math.PI], [K + .012, 0]]) z.lamina('Hilada_de_tabique', c / 2, y, q, c, .025, 'terracota', '#7c4a3a', [0, g, 0]); z.lamina('Hilada_de_tabique', -.012, y, K / 2, K, .025, 'terracota', '#7c4a3a', [0, -Math.PI / 2, 0]); } z.caja('Puerta_de_cocina', c * .5, 1.35, K + .05, 1.1, 2.1, .08, 'pintura', '#5b6063'); z.caja('Campana_de_cocina', c * .35, H + 1.75, K * .3, .8, .9, .8, 'metal', '#b5bab8'); z.cilindro('Chimenea_de_cocina', c * .35, H + 2.5, K * .3, .2, .2, .9, 'metal', '#b5bab8', 9); z.caja('Tanque_de_gas', c * .7, H + 1.45, K * .7, 1.7, .6, .6, 'pintura', '#e8e9e4', null, true);
    z.caja('Vitrina_de_servicio', c + .62, .98, K * .5, .7, .95, 5.2, 'metal', '#cfd4d2'); z.caja('Cristal_de_vitrina', c + .62, 1.62, K * .5, .6, .34, 5, 'vidrio', '#a9c3c6'); z.lamina('Tablero_de_menu', c + .06, 2.72, K * .5, 5.4, .62, 'pintura', '#23302b', [0, Math.PI / 2, 0]); z.texto('Rotulo_de_menu', 'COMIDA CORRIDA', c + .08, 2.72, K * .5, .26, 'pintura', '#f3e3c3', [0, Math.PI / 2, 0]);
    // Murete morado y cortinas guinda (Fase 7) en los costados; el frente al andador queda abierto.
    for (const q of [.06, D - .06]) { z.caja('Murete_morado', (c + W) / 2, .62, q, W - c - .3, .7, .16, 'pintura', '#6d4a7c'); for (let k = 0; k < 4; k++) { const w = (W - c - .3) / 4, x = c + .15 + (k + .5) * w; z.caja('Cortina_guinda', x, 2.02, q, w - .06, 2.1, .04, 'pintura', '#7b223a', null, true); for (const s of [-1, 1]) z.lamina('Ventana_de_cortina', x, 2.1, q + s * .026, w * .68, 1.2, 'vidrio', '#c9d6d6', [0, s > 0 ? 0 : Math.PI, 0]); } }
    { const l = D - K - .2, m = K + .1 + l / 2; z.caja('Murete_morado', c + .1, .62, m, .16, .7, l, 'pintura', '#6d4a7c'); for (let k = 0; k < 5; k++) z.caja('Cortina_guinda', c + .1, 2.02, K + .1 + (k + .5) * l / 5, .04, 2.1, l / 5 - .06, 'pintura', '#7b223a', null, true); }
    for (let k = 0; k < 7; k++) { const w = D / 7, q = (k + .5) * w; z.caja('Cenefa_guinda', W + .02, H - .22, q, .04, .5, w - .04, 'pintura', '#7b223a', null, true); if (k !== 3 && k !== 5) z.caja('Murete_morado', W - .1, .62, q, .16, .7, w - .02, 'pintura', '#6d4a7c'); } z.texto('Rotulo_de_cafeteria', 'CAFETERÍA', W + .05, H - .2, D / 2, .34, 'pintura', '#ffffff', [0, Math.PI / 2, 0]);
    for (let i = 0; i < 2; i++) for (let k = 0; k < 8; k++) { const x = c + 2.5 + i * 2.35, q = 1.5 + k * (D - 3) / 7, colS = (i + k) % 2 ? '#2f63a3' : '#a83232'; z.caja('Mesa_de_comedor', x, 1.02, q, .85, .05, .85, 'pintura', '#e9e6da', null, true); z.cilindro('Pie_de_mesa', x, .65, q, .035, .035, .72, 'metal', NEGRO, 6); for (const [dx, dz] of [[-.68, 0], [.68, 0]]) { z.caja('Asiento_comedor', x + dx, .72, q + dz, .4, .05, .4, 'pintura', colS, null, true); z.caja('Respaldo_comedor', x + dx * 1.3, 1, q + dz, .04, .3, .38, 'pintura', colS, null, true); for (const s of [-.17, .17]) for (const e of [-.17, .17]) z.caja('Pata_de_silla', x + dx + s, .5, q + dz + e, .025, .43, .025, 'metal', '#8d9391'); } } for (const q of [D * .2, D * .5, D * .8]) z.caja('Luminaria_de_comedor', (c + W) / 2, H + .15, q, 3.6, .06, .16, 'pintura', '#fff4cf', null, true);
    for (let k = 1; k < 9; k++) z.losa('Junta_de_piso_de_comedor', (c + W) / 2, .295, k * D / 9, W - c, .035, 'concreto', '#8f8b7c'); z.marco();
    botes(-110.8, 70, yaw + 1.57)(z); farol(-116.8, 59.4)(z); farol(-119.6, 88.6)(z); bebedero(-113.2, 81.6, yaw + 1.57)(z); for (const [x, q] of [[-132.6, 57.8], [-137.4, 70]]) maguey(x, q, 1.1, .12)(z); for (const [x, q] of [[-126.4, 57], [-121.4, 58.6]]) topiario(x, q, 2, .12)(z);
  }
  function andadorTechado() {
    const z = zona('47', 'Andador_techado', 'documentada', 'Fase 7: cubierta translúcida oscura sobre postes de acero guinda entre cafetería y cancha, setos recortados y cipreses'), l = andadores[13].slice(0, 3);
    for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 2.9); z.marco((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, g);
      for (let k = 0; k <= n; k++) { const q = -L / 2 + .25 + k * (L - .5) / n; for (const s of [-1, 1]) { const x = (a[0] + b[0]) / 2 + Math.cos(g) * s * 1.5 + Math.sin(g) * q, y = (a[1] + b[1]) / 2 - Math.sin(g) * s * 1.5 + Math.cos(g) * q; if (aRuta(x, y) < .8 || andadores.some((o, j) => j !== 13 && aLinea(x, y, o) < 1.4)) continue; z.cilindro('Poste_guinda', s * 1.5, 1.6, q, .05, .06, 2.7, 'metal', '#741d3c', 7); } z.caja('Travesano_guinda', 0, 2.98, q, 3.5, .1, .08, 'metal', '#741d3c', [0, 0, .05], true); }
      for (const s of [-1.6, 0, 1.6]) z.caja('Larguero_guinda', s, 3.02 + s * .05, 0, .07, .08, L, 'metal', '#741d3c', null, true); for (let k = 0; k < Math.round(L / 1.1); k++) { const w = L / Math.round(L / 1.1); z.caja('Lamina_translucida', 0, 3.12, -L / 2 + (k + .5) * w, 3.7, .035, w - .05, 'vidrio', k % 2 ? '#5d6b6e' : '#6c7a7e', [0, 0, .05], true); } }
    z.marco(); seto(z, [-112.6, 89.4], [-111.9, 76], {h: .9}); seto(z, [-108.2, 88.6], [-107.5, 76], {h: .9}); seto(z, [-111.6, 73.6], [-109.9, 62.6], {h: .9}); seto(z, [-106.9, 73.6], [-105.2, 63], {h: .9}); for (const [x, q] of [[-104.8, 88.4], [-104.6, 83.4], [-104.2, 73.4], [-103.6, 68]]) cipres(x, q, 5.8, .12)(z); for (const [x, q] of [[-114.4, 90.4], [-105, 91 - 1.8]]) farol(x, q)(z); letrero(-113.6, 93.6 + 2.6, yaw + 2.6, ['CAFETERÍA', 'CANCHA'])(z);
  }

  // ───── Estacionamiento oriente ─────
  function estacionamientoOriente() {
    const z = zona('48', 'Estacionamiento_oriente_norte', 'documentada', 'Arbolado observado en Esri z19 (17 dic 2026) sobre la franja oriente; Plan 2020, pp. 26–28 (guarnición amarilla y cajones azules junto a la salida); contorno de isletas, topes, números y flechas ilustrativos'), s = zona('49', 'Estacionamiento_sur_y_terreno', 'documentada', 'Cajones del modelo base y arbolado observado en Esri z19 (17 dic 2026); isletas, topes, alumbrado y piezas de jardín ilustrativos'), r = data.parkingStalls.EST_E.map(poli), pon = r.filter((_, i) => i % 2 === 0), ori = r.filter((_, i) => i % 2).map(([a, b]) => [b, a]); // rayas alternadas poniente/oriente
    const mitad = l => l[0][1] < 14; let n = 21; for (const f of [pon, ori.map(([a, b]) => [b, a])]) { n = cajones(z, f.filter(mitad), false, n); n = cajones(s, f.filter((l, i) => !mitad(l) || !mitad(f[Math.min(i + 1, f.length - 1)])), false, n); }
    // Manzanas entre los carriles de OSM (vías 83450074, 189156256–189156259, 883759250 y 883789811): pasto al centro y cajones en ángulo.
    isla(z, [[117.4, -34.8], [122.6, -33], [113.3, -14.1], [108, -16.3]]); isla(z, [[110.1, -7.7], [99.6, 13.8], [93, 13.4], [104.8, -9.9]]); // el hueco es la entrada desde la calle interna isla(s, [[92, 15.4], [98.8, 15.4], [74, 63.4], [67.4, 65]]);
    [[[89.1, -55.5], [113.4, -44.6], [102.2, -14.9], [72.7, -27.7]], [[72.7, -27.7], [102.2, -14.9], [88.7, 14.1], [59.6, 1.6]], [[59.6, 1.6], [88.7, 14.1], [75.6, 43.1], [46.5, 30]], [[46.5, 30], [75.6, 43.1], [62.7, 69], [34, 57.6]]].forEach((q, k) => manzana(k < 2 ? z : s, q));
    // Fila del extremo sur, de cara al terreno (satélite de 2026); número de cajones aproximado.
    { const [b, a] = [autos[0][0], autos[0][1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], d = [u[1], -u[0]]; s.marco();
      for (let t = 4; t < L - 5; t += 2.6) { const x = a[0] + u[0] * (t + 1.3) + d[0] * 3.1, q = a[1] + u[1] * (t + 1.3) + d[1] * 3.1; s.losa('Raya_de_cajon_sur', a[0] + u[0] * t + d[0] * 3.1, .272, a[1] + u[1] * t + d[1] * 3.1, .12, 4.8, 'pintura', '#e0b93a', Math.atan2(d[0], d[1])); if (Math.hypot(x - 30, q - 70.6) > 2.6 && Math.hypot(x - 60.4, q - 78) > 2.6) (taller.cajones ??= []).push({x, z: q, dx: d[0], dz: d[1]}); } }
    const p = autos[0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], nf = normalFuera(p, i), c = (a[1] + b[1]) / 2; guarnicion(c < 14 && i !== 1 ? z : s, a, b, nf); });
    for (const [x, q, g] of [[66.2, -13, yaw], [96, -9 + 7, yaw + Math.PI], [96, -44 - 7.6, yaw + 1.57], [87, -21.3, yaw - 1.57]]) flecha(z, x, q, g, 1.2); for (const [x, q, g] of [[53, 16, yaw], [40.2, 43, yaw], [82, 28.6, yaw + Math.PI], [48, 65, yaw + 1.57]]) flecha(s, x, q, g, 1.2);
    for (const [x, q] of [[100, -18.4 + 8], [90.6, -30.4], [111, -22]]) reflector(x, q)(z); for (const [x, q] of [[88.4, 24], [78.4, 44], [30, 70.6], [60.4, 78]]) reflector(x, q)(s);
    // Cuatro cajones azules en fila junto a la techumbre blanca, por el oriente (p. 28 y cotejo XYZ, S10); antes iban 25 m más al sur.
    for (let k = 0; k < 4; k++) { const v = -5.2 + k * 2.8, x = 71.6 + 5.2 * Math.cos(yaw) + v * Math.sin(yaw), q = -57.4 - 5.2 * Math.sin(yaw) + v * Math.cos(yaw); z.marco(x, 0, q, yaw); z.caja('Firme_de_cajon_azul', 0, .18, 0, 5.4, .17, 2.82, 'concreto', '#a9a79d', null, true); z.marco(x, 0, q, yaw + 1.5708); simbolo(z, 0, 2.6, 4.8); } z.marco(); letrero(71, -29.2, yaw + 1.57, ['SALIDA PEATONAL'], {color: '#2b5f3c'})(z, {auto: true});
    // Terreno sureste: tierra compactada ajustada para no encimarse con el camino al estacionamiento subterráneo.
    s.marco(); s.poligono('Terreno_de_tierra', [[13, 80], [26, 84], [50, 97.5], [48, 108], [40, 126], [31, 139], [12, 138], [6, 128], [9, 112], [4, 98]], .13, 'terracota', '#84786a'); s.poligono('Terreno_de_tierra_clara', [[20, 89], [40, 97], [36, 114], [27, 130], [15, 130], [16, 110]], .134, 'terracota', '#928673'); s.marco(2.6, 0, 132.5, yaw); s.caja('Losa_suelta', 0, .17, 0, 4.2, .12, 9, 'concreto', '#c9c4b8', null, true);
    // Zona roja · Camino pavimentado y rampa descendente hacia el estacionamiento subterráneo bajo Edificio 4 / LAB / Edificio 5.
    {
      const rA = [62.2, 89.4], rB = [21.8, 70.6], rC = [5.6, 63.1];
      const lenR = Math.hypot(rB[0] - rA[0], rB[1] - rA[1]), gR = -Math.atan2(rB[1] - rA[1], rB[0] - rA[0]), wR = 5.4;
      s.marco((rA[0] + rB[0]) / 2, 0, (rA[1] + rB[1]) / 2, gR);
      s.caja('Camino_estacionamiento_subterraneo', 0, .16, 0, lenR, .12, wR, 'concreto', '#5b605e', null, true);
      for (const sz of [-1, 1]) s.caja('Guarnicion_camino_subterraneo', 0, .24, sz * (wR / 2 + .18), lenR, .22, .32, 'pintura', sz < 0 ? '#e0b93a' : CONCRETO);
      for (let rx = -lenR / 2 + 2; rx < lenR / 2 - 2; rx += 4.2) s.losa('Linea_camino_subterraneo', rx, .225, 0, 2.2, .14, 'pintura', '#e0b93a');
      for (const rx of [-12, 4, 15]) { s.losa('Flecha_camino_subterraneo', rx, .226, -1.25, 2.1, .2, 'pintura', BLANCO); s.losa('Flecha_camino_subterraneo', rx, .226, 1.25, 2.1, .2, 'pintura', BLANCO); }
      // Tope y marco de portón vehicular junto a la reja oriente.
      s.caja('Tope_acceso_subterraneo', -lenR / 2 + 2.8, .25, 0, .45, .08, wR - .5, 'pintura', '#e0b93a');
      for (const sz of [-1, 1]) s.caja('Pilar_porton_subterraneo', -lenR / 2 + .4, 1.45, sz * (wR / 2 + .35), .42, 2.7, .42, 'concreto', '#c8c6be');
      // Rampa descendente sobre rasante desde [21.8, 70.6] hasta [5.6, 63.1] (al ras de la fachada oriente del Edificio 4).
      const lenD = Math.hypot(rC[0] - rB[0], rC[1] - rB[1]), gD = -Math.atan2(rC[1] - rB[1], rC[0] - rB[0]);
      s.marco((rB[0] + rC[0]) / 2, 0, (rB[1] + rC[1]) / 2, gD);
      s.caja('Rampa_estacionamiento_subterraneo', 0, .14, 0, lenD, .08, wR, 'concreto', '#3a3f42', null, true);
      const tonosRampa = ['#505554', '#454a4a', '#3b4041', '#313538', '#262a2d', '#1c1f22'];
      for (let ti = 0; ti < tonosRampa.length; ti++) { const tLen = lenD / tonosRampa.length; s.caja('Tramo_rampa_subterranea', -lenD / 2 + (ti + .5) * tLen, .184, 0, tLen + .02, .016, wR - .08, 'concreto', tonosRampa[ti]); }
      for (let rx = -lenD / 2 + 1.1; rx < lenD / 2 - .8; rx += 1.2) s.caja('Estria_rampa_subterranea', rx, .19, 0, .1, .02, wR - .35, 'concreto', '#6d7372');
      // Rejilla pluvial metálica a ras del piso frente al portón.
      s.caja('Rejilla_pluvial_subterraneo', lenD / 2 - .45, .192, 0, .34, .03, wR - .2, 'metal', '#6d7372');
      for (const sz of [-1, 1]) {
        s.caja('Muro_contencion_rampa', 0, .95, sz * (wR / 2 + .18), lenD, 1.6, .32, 'concreto', '#b9b7ae', null, true);
        s.caja('Franja_precaucion_rampa', -lenD / 2 + .12, .85, sz * (wR / 2 + .18), .22, 1.3, .36, 'pintura', '#e0b93a');
        s.caja('Pasamanos_rampa', 0, 2.02, sz * (wR / 2 + .18), lenD, .06, .06, 'metal', '#7a7e80');
        for (let px = -lenD / 2 + .8; px <= lenD / 2 - .4; px += 2.2) s.caja('Poste_barandal_rampa', px, 1.88, sz * (wR / 2 + .18), .05, .32, .05, 'metal', '#7a7e80');
      }
      // Detalles reales de la foto del sótano bajo Edificio 4 (Antonio Martínez, feb 2022):
      // muro bajo de piedra braza oscura en el costado izquierdo/norte, isleta curva amarilla y 2 columnas blancas con base amarilla.
      s.caja('Muro_piedra_braza_rampa', lenD / 2 - 2.6, .78, -wR / 2 - .36, 4.6, 1.32, .42, 'piedra', '#56524b', null, true);
      s.caja('Isleta_columnas_rampa', lenD / 2 - 2.2, .18, -wR / 2 - 1.55, 5.2, .12, 2.1, 'concreto', '#d9d7cf', null, true);
      s.caja('Guarnicion_isleta_rampa', lenD / 2 - 2.2, .26, -wR / 2 - 2.6, 5.2, .16, .18, 'pintura', '#e0b93a');
      s.caja('Guarnicion_isleta_rampa', lenD / 2 - 4.8, .26, -wR / 2 - 1.55, .18, .16, 2.1, 'pintura', '#e0b93a');
      for (const cx of [lenD / 2 - 1.2, lenD / 2 - 3.3]) {
        s.caja('Columna_volado_rampa', cx, 1.65, -wR / 2 - 1.55, .36, 2.9, .36, 'concreto', '#ecebe6');
        s.caja('Base_amarilla_rampa', cx, .32, -wR / 2 - 1.55, .48, .2, .48, 'pintura', '#e0b93a');
      }
      // Espejo convexo vial en la entrada de la rampa (referencia real de Fase 2, foto #4).
      s.cilindro('Poste_espejo_rampa', -lenD / 2 + .6, 1.95, wR / 2 + .42, .045, .045, 2.2, 'metal', '#8d9391', 7);
      s.cilindro('Espejo_convexo_rampa', -lenD / 2 + .6, 2.95, wR / 2 + .35, .38, .38, .08, 'metal', '#d4d8d9', 14);
      // Boca / portal del estacionamiento subterráneo con portón doble de malla/cuadrícula negra y letrero rojo/blanco.
      s.caja('Boca_estacionamiento_subterraneo', lenD / 2 + .18, .92, 0, .4, 1.6, wR, 'pintura', '#14171a');
      s.caja('Porton_subterraneo', lenD / 2 - .12, .88, 0, .06, 1.48, wR - .2, 'metal', '#1f2326');
      for (let gz = -wR / 2 + .32; gz < wR / 2 - .2; gz += .32) s.caja('Barrote_porton_subterraneo', lenD / 2 - .16, .88, gz, .04, 1.46, .04, 'metal', '#0e1012');
      for (let gy = .32; gy < 1.56; gy += .28) s.caja('Travesano_porton_subterraneo', lenD / 2 - .16, gy, 0, .04, .04, wR - .24, 'metal', '#0e1012');
      s.lamina('Placa_porton_subterraneo', lenD / 2 - .22, 1.05, 0, 1.8, .72, 'pintura', '#a61f2c', [0, -Math.PI / 2, 0]);
      s.texto('Texto_porton_subterraneo', 'FAVOR DE', lenD / 2 - .24, 1.24, 0, .1, 'pintura', '#ffffff', [0, -Math.PI / 2, 0]);
      s.texto('Texto_porton_subterraneo', 'MANTENER LA PUERTA', lenD / 2 - .24, 1.05, 0, .09, 'pintura', '#ffffff', [0, -Math.PI / 2, 0]);
      s.texto('Texto_porton_subterraneo', 'CERRADA', lenD / 2 - .24, .86, 0, .1, 'pintura', '#ffffff', [0, -Math.PI / 2, 0]);
      s.caja('Dintel_subterraneo', lenD / 2 - .12, 2.08, 0, .6, .95, wR + .72, 'concreto', '#c8c6be', null, true);
      s.caja('Barra_altura_subterraneo', lenD / 2 - 2.2, 2.02, 0, .14, .16, wR - .1, 'pintura', '#e0b93a');
      s.lamina('Fondo_letrero_subterraneo', lenD / 2 - .43, 2.08, 0, 4.4, .58, 'pintura', '#1f5f86', [0, -Math.PI / 2, 0]);
      s.texto('Letrero_subterraneo', 'ESTACIONAMIENTO SUBTERRANEO', lenD / 2 - .45, 2.08, 0, .2, 'pintura', '#ffffff', [0, -Math.PI / 2, 0]);
      for (const lz of [-1.4, 1.4]) s.caja('Luminaria_tunel_subterraneo', lenD / 2 - .4, 1.6, lz, .5, .06, .18, 'pintura', '#fff4cf', null, true);
      // Postes solares; la rampa va en frenteSur5().
      for (const [sx, sz] of [[-78, 76], [-72, 92], [-28, 108]]) { s.marco(sx, 0, sz, yaw); s.cilindro('Poste_solar', 0, 2.4, 0, .055, .08, 4.4, 'metal', '#1f2326', 7); s.caja('Panel_solar_poste', 0, 4.75, 0, .85, .06, .58, 'metal', '#1d324d', [.35, 0, 0]); s.caja('Luminaria_solar', .48, 4.35, 0, .45, .08, .22, 'metal', '#d8dad6'); }
      s.marco();
    }
    // Zona azul · Camión blanco real tomado del catálogo carros/ (v03 · Autobús urbano recto, 11.2 × 2.5 × 3.1 m) + cobertizo azul.
    {
      const geoBus = vehiculo('v03', true).clone();
      const colBus = geoBus.attributes.color, acaBus = geoBus.attributes.acabado;
      if (colBus && acaBus) {
        const blanco = new THREE.Color('#f2f2ee');
        for (let i = 0; i < acaBus.count; i++) {
          if (acaBus.getX(i) === 1) colBus.setXYZ(i, colBus.getX(i) * blanco.r, colBus.getY(i) * blanco.g, colBus.getZ(i) * blanco.b);
        }
        colBus.needsUpdate = true;
        geoBus.deleteAttribute('acabado');
      }
      const camion = new THREE.Mesh(geoBus, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .42, metalness: .08, vertexColors: true}));
      camion.name = 'Camion_blanco';
      camion.castShadow = camion.receiveShadow = true;
      camion.userData.disposeMaterial = true;
      camion.position.set(15.0, .14, 87.6);
      camion.rotation.y = yaw + Math.PI / 2;
      s.grupo.add(camion);
    }
    s.marco(7.8, 0, 88.4, yaw); s.caja('Cobertizo_azul', 0, 2.1, 0, 3.6, .1, 2.2, 'metal', '#6f93b5', null, true); for (const x of [-1.6, 1.6]) for (const q of [-.9, .9]) s.cilindro('Poste_de_cobertizo', x, 1.1, q, .04, .04, 2, 'metal', '#8d9391', 6); s.marco();
  }
  /** Manzana de estacionamiento: q son los ejes de los carriles; el lado 1-2 ya trae los cajones del modelo base. */
  function manzana(z, q) {
    const c = q.reduce((v, p) => [v[0] + p[0] / 4, v[1] + p[1] / 4], [0, 0]), hacia = (p, k) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
    isla(z, q.map(p => hacia(p, .4)));
    for (const i of [0, 2, 3]) { const a = hacia(q[i], .77), b = hacia(q[(i + 1) % 4], .77), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], l = Math.hypot(...m), n = [-m[0] / l, -m[1] / l], d = [n[0] * .87 + u[0] * .5, n[1] * .87 + u[1] * .5];
      z.marco(); for (let t = 3; t < L - 5; t += 2.9) { if (t + 2.9 < L - 5) (taller.cajones ??= []).push({x: a[0] + u[0] * (t + 1.45) + d[0] * 2.4, z: a[1] + u[1] * (t + 1.45) + d[1] * 2.4, dx: d[0], dz: d[1]}); z.losa('Raya_en_angulo', a[0] + u[0] * t + d[0] * 2.4, .272, a[1] + u[1] * t + d[1] * 2.4, .15, 4.8, 'pintura', '#e0b93a', Math.atan2(d[0], d[1])); } }
    z.marco();
  }
  const elipse = (x, z, a, b, g) => Array.from({length: 18}, (_, i) => { const t = i / 18 * 6.2832, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * Math.cos(g) + v * Math.sin(g), z - u * Math.sin(g) + v * Math.cos(g)]; });
  /** Isleta ajardinada con guarnición amarilla y blanca: da suelo a las copas observadas. */
  function isla(z, p) { z.marco(); z.poligono('Isleta_ajardinada', p, .37, 'pasto', '#7fa364'); p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.8)); for (let k = 0; k < n; k++) { const t = (k + .5) / n; z.marco(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, -Math.atan2(b[1] - a[1], b[0] - a[0])); z.caja('Guarnicion_de_isleta', 0, .31, 0, L / n + .02, .24, .2, 'pintura', (k + i) % 2 ? '#e4e0d2' : AMARILLO); } }); z.marco(); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); for (let k = 0; k < p.length * 2; k++) { const a = p[k % p.length], f = k < p.length ? .82 : .55; if (p.length > 6 && k % 3) continue; const x = c[0] + (a[0] - c[0]) * f, q = c[1] + (a[1] - c[1]) * f; if (dentro(x, q, p)) maguey(x, q, 1, .37)(z, {auto: true}); } }

  // ───── Jardines junto a los edificios y lindero poniente ─────
  function jardines() {
    const z = zona('50', 'Jardin_poniente', 'observada', 'Cancha de concreto con líneas y arbustos observados en Esri z19 (17 dic 2026, referencia-zona-1.js, ±3–5 m); mobiliario ilustrativo'), w = andadores[13];
    for (let i = 3; i < w.length - 1; i++) { const [a, b] = [w[i], w[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; for (let s = 5; s < L; s += 13) { const x = a[0] + ux * s, q = a[1] + uz * s, k = Math.round(s + i); farol(x - uz * 1.75, q + ux * 1.75, .12)(z); banca(x + ux * 4 + uz * 2.2, q + uz * 4 - ux * 2.2, Math.atan2(-uz, ux), .12)(z); if (k % 2) botes(x + ux * 6.4 + uz * 2.1, q + uz * 6.4 - ux * 2.1, Math.atan2(-uz, ux), .12)(z); flores(x + ux * 8 - uz * 2.6, q + uz * 8 + ux * 2.6, .9, .12)(z); maguey(x + ux * 2 - uz * 3.4, q + uz * 2 + ux * 3.4, 1.1, .12)(z); piedra(x + ux * 2.9 - uz * 3.8, q + uz * 2.9 + ux * 3.8)(z); } }
    // Losa de concreto con líneas (observada): dentro de la barda, al poniente del andador.
    z.marco(-111.6, 0, 47, yaw); z.caja('Cancha_de_concreto', 0, .16, 0, 8.6, .18, 16.5, 'concreto', '#b9b5a8'); trazo(z, [[-3.9, -7.8], [3.9, -7.8], [3.9, 7.8], [-3.9, 7.8], [-3.9, -7.8]], .256, .07, BLANCO); trazo(z, [[-3.9, 0], [3.9, 0]], .256, .07, BLANCO); trazo(z, arco(0, 0, 1.4, 0, 6.2832, 20), .256, .07, BLANCO); for (const s of [-1, 1]) { trazo(z, [[-1.3, s * 7.8], [-1.3, s * 4.8], [1.3, s * 4.8], [1.3, s * 7.8]], .256, .07, BLANCO); canasta(z, 0, s * 8.5, s); } for (let k = -2; k <= 2; k++) z.losa('Junta_de_cancha', 0, .253, k * 3.3, 8.6, .04, 'concreto', '#918d80'); z.marco();
    // Enredadera y rodapié sobre la barda poniente.
    const a = m(data.site[4]), b = m(data.site[5]), L = Math.hypot(b[0] - a[0], b[1] - a[1]); z.marco(a[0], 0, a[1], -Math.atan2(b[1] - a[1], b[0] - a[0])); for (let s = 3; s < L - 3; s += 3) { const lado = 1; z.caja('Rodapie_de_barda', s, .45, lado * .14, 3, .7, .06, 'piedra', '#8d8272'); if (Math.sin(s * .23) > .1) for (let k = 0; k < 3; k++) z.bola('Enredadera_en_barda', s + k - 1, 1.25 + (k % 2) * .55, lado * .2, .75, .6, .16, 'follaje', VERDES[k], s + k); if (Math.sin(s * .23) > .75) z.bola('Bugambilia', s, 2.2, lado * .24, .6, .4, .2, 'follaje', '#b8407a', s); } z.marco();
    // Franja verde al pie de las fachadas exteriores: arbustos bajos alternados, sin tapar puertas.
    const PIE = {1: ['24', [11]], 2: ['27', [11]], 3: ['35', [6]], 4: ['37', [7, 8]], 5: ['', [9, 3, 6]], GOB: ['', []]}, NOM = {24: 'Edificio_1_poniente_jardin', 27: 'Edificio_2_oriente_jardin', 35: 'Edificio_3_poniente_jardin', 37: 'Edificio_4_oriente_jardin', 40: 'Edificio_5_poniente_jardin', 41: 'Edificio_5_oriente_jardin', 42: 'Edificio_5_sur_jardin'};
    for (const [id, [n, is]] of Object.entries(PIE)) { const p = poli(data.buildings.find(b => b.id === id).polygons[0]); for (const i of is) { const y = zona(n || {9: '40', 3: '41', 6: '42'}[i], NOM[n || {9: '40', 3: '41', 6: '42'}[i]], 'ilustrativa', 'Jardinera al pie de fachada, del repertorio visible en el Plan 2020'), l = Math.hypot(p[7][0] - p[6][0], p[7][1] - p[6][1]); alPie(y, p, i, id === '5' && i === 6 ? [l - RAMPA_5.baja - 3, l - RAMPA_5.vano[0] + 1] : null); } }
    frenteSur5();
    const pg = data.buildings.find(b => b.id === 'GOB').polygons.map(poli); alPie(zona('11', 'Gobierno_poniente_jardin', 'ilustrativa', 'Jardinera al pie de fachada, del repertorio visible en el Plan 2020'), pg[3], 0); alPie(zona('13', 'Gobierno_oriente_jardin', 'ilustrativa', 'Jardinera al pie de fachada, del repertorio visible en el Plan 2020'), pg[1], 0); const zn = zona('12', 'Gobierno_norte_jardin', 'ilustrativa', 'Jardinera al pie de fachada y jardín de acceso al Auditorio, del repertorio visible en el Plan 2020'); alPie(zn, pg[0], 0);
    seto(zn, [51.4, -88], [56.4, -77.6], {y: .1, h: .7}); for (const [x, q] of [[53.6, -77.2], [50.4, -84.6]]) topiario(x, q, 3, .12)(zn); for (const [x, q] of [[52.6, -80.4], [49.4, -87.6]]) flores(x, q, 1.1, .12)(zn); farol(54.6, -83.6, .12)(zn); banca(53.4, -86, yaw + 1.57, .12)(zn); for (const [x, q] of [[58, -81], [57, -86.4]]) maguey(x, q, 1.2, .12)(zn);
    // Franja entre el Edificio 4 y el estacionamiento.
    const zc = abiertas['37']; seto(zc, [27.6, 28], [18.4, 47.4], {y: .1}); seto(zc, [16.6, 51], [11.7, 61.4], {y: .1}); for (const [x, q] of [[23.6, 32], [18.6, 42.6], [13.6, 53]]) { topiario(x, q, 3, .12)(zc); flores(x - 1, q + 3.4, 1, .12)(zc); } for (const [x, q] of [[21.4, 37.2], [11.6, 58]]) { farol(x, q, .12)(zc); banca(x - .6, q + 2, yaw + 1.57, .12)(zc); } for (const [x, q] of [[16, 47.8]]) maguey(x, q, 1.2, .12)(zc);
  }
  /** Frente sur del Edificio 5, hacia el CIC: rampa con barandal negro, andador de adoquín rojo y cajón accesible. x a lo largo del frente desde el poniente, d hacia fuera. */
  function frenteSur5() {
    const z = zona('42', 'Edificio_5_sur_rampa_y_andador', 'documentada', 'Foto de Gabriel (31 dic 2026) y video del camino al Metro (rampa y adoquín); lugar exacto, medidas y despiece aproximados'), p = poli(data.buildings.find(b => b.id === '5').polygons[0]), a = p[7], b = p[6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    // Andador: base roja con piezas claras alternadas, sobre el trazo del modelo.
    const w = andadores[8]; for (let k = 2; k < w.length; k++) { const [m, n] = [w[k - 1], w[k]], l = Math.hypot(n[0] - m[0], n[1] - m[1]); z.marco((m[0] + n[0]) / 2, 0, (m[1] + n[1]) / 2, -Math.atan2(n[1] - m[1], n[0] - m[0])); z.caja('Andador_adoquin_rojo', 0, .29, 0, l + .9, .1, 2.7, 'concreto', '#b9766c');
      for (let x = -l / 2 + .3, j = 0; x < l / 2; x += .72, j++) { z.losa('Junta_de_adoquin', x + .36, .343, 0, .03, 2.66, 'concreto', '#9b5f57'); z.losa('Pieza_clara_de_adoquin', x, .345, [-.96, 0, .96, -.48, .48][j * 2 % 5], .4, .4, 'concreto', '#d3c5b4'); } for (const d of [-.72, -.24, .24, .72]) z.losa('Junta_de_adoquin', 0, .343, d, l, .025, 'concreto', '#9b5f57'); for (const d of [-1.4, 1.4]) z.caja('Guarnicion_de_andador', 0, .28, d, l + .9, .16, .12, 'concreto', '#d6d2c5'); }
    z.marco(a[0], 0, a[1], g);
    // Rampa pegada al antepecho: sube hacia el poniente y entra por el vano del corredor.
    const [v0, v1] = RAMPA_5.vano, x1 = RAMPA_5.baja, l = x1 - v1, d0 = .62, ancho = 1.7, d = d0 + ancho / 2, sube = .2;
    z.caja('Descanso_de_rampa_5', (v0 + v1) / 2, .2, d / 2 + ancho / 4, v1 - v0, .22, d + ancho / 2, 'concreto', '#c7c5bc'); z.caja('Rampa_sur_ed5', (v1 + x1) / 2, .2, d, l, .12, ancho, 'concreto', '#c7c5bc', [0, 0, -Math.atan2(sube, l)], true); z.caja('Muro_de_rampa_5', (v1 + x1) / 2, .2, d + ancho / 2 + .07, l, .34, .14, 'concreto', '#a9a79f');
    for (const e of [d0 + .1, d0 + ancho + .07]) { for (const y of [.62, 1.02]) z.caja('Pasamanos_rampa_ed5', (v1 + x1) / 2, y + .12, e, l + .5, .06, .06, 'metal', '#17191b', [0, 0, -Math.atan2(sube, l)], true); for (let x = v1; x <= x1 + .05; x += l / 6) z.caja('Poste_rampa_ed5', x, .66, e, .06, 1, .06, 'metal', '#17191b'); }
    for (const y of [.72, 1.12]) z.caja('Pasamanos_rampa_ed5', (v0 + v1) / 2, y, d0 + ancho + .07, v1 - v0, .06, .06, 'metal', '#17191b', null, true); for (const x of [v0 + .04]) z.caja('Poste_rampa_ed5', x, .68, d0 + ancho + .07, .06, .95, .06, 'metal', '#17191b');
    // Del andador a la rampa, y cajón accesible del otro lado del andador.
    z.caja('Andador_adoquin_rojo', x1 + .95, .22, 3.35, 2, .16, 5, 'concreto', '#b9766c');
    const cx = 18, cd = 9.45; z.caja('Cajon_accesible_5', cx, .27, cd, 4.8, .12, 2.2, 'pintura', '#1f62a8'); for (const [x, q, m, n] of [[cx, cd - 1.05, 4.8, .1], [cx, cd + 1.05, 4.8, .1], [cx - 2.35, cd, .1, 2.2], [cx + 2.35, cd, .1, 2.2]]) z.losa('Raya_de_cajon_accesible', x, .336, q, m, n, 'pintura', '#f4f4ef');
    const pieza = (x, q, m, n, t = 0) => z.losa('Simbolo_de_accesibilidad', cx + x, .338, cd + q, m, n, 'pintura', '#f4f4ef', t); pieza(0, -.68, .24, .24); pieza(0, -.25, .13, .62); pieza(.2, -.2, .4, .11); pieza(.2, .06, .42, .12); pieza(.42, .3, .12, .5); for (let k = 0; k < 9; k++) { const t = 1.1 + k * .52; pieza(-.02 + .42 * Math.cos(t), .28 + .42 * Math.sin(t), .1, .24, -t); }
    z.reservar(cx, cd, 3); z.reservar((v1 + x1) / 2, d, 1.5); z.marco();
  }
  function alPie(z, p, i, hueco) { const a = p[i], b = p[(i + 1) % p.length], nf = normalFuera(p, i), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, g = -Math.atan2(uz, ux); for (let s = 1.6, k = 0; s < L - 1; s += 1.55, k++) { if (hueco && s > hueco[0] && s < hueco[1]) continue; const x = a[0] + ux * s + nf[0] * 1.25, q = a[1] + uz * s + nf[1] * 1.25; if (!libre(x, q, .6, {auto: true, ruta: .7})) continue; if (en(x, q, autos)) continue; z.marco(x, 0, q, g); z.caja('Cama_de_tierra', 0, .15, 0, 1.56, .14, 1.1, 'terracota', '#7d6b50'); z.caja('Borde_de_jardinera', 0, .2, (nf[0] * -Math.sin(-g) + nf[1] * Math.cos(-g)) > 0 ? .58 : -.58, 1.56, .24, .1, 'concreto', '#d6d2c5'); const t = k % 6; if (t === 0) { z.bola('Arbusto_alto', 0, .95, 0, .55, .75, .5, 'follaje', VERDES[k % 4], k); } else if (t < 4) z.caja('Seto_recortado', 0, .52, 0, 1.5, .62 + (k % 3) * .04, .62, 'follaje', VERDES[k % 4]); else { for (const e of [-.4, .1, .5]) z.bola('Flor_de_jardinera', e, .42, 0, .26, .22, .26, 'follaje', t === 4 ? '#8c5a7c' : '#6d8a45', e + k); } } z.marco(); }

  function construir(H) {
    puntaNorte(); canchasNorte(); jardinNorte(); accesoVehicular(); estudios(); barraCafe(); andadorNorte(); estacionamientoGobierno(); pasoAvenida(); accesoPrincipal(); andadorPrincipal(); jardinGobierno(); construirExplanada({zona, data, X, Z, seto, aRuta}); puentes(H); patios(); cafeteria(); andadorTechado(); multicancha(); estacionamientoOriente(); jardines();
    for (const [n, nombre] of [['23', 'Andador_Edificio_1'], ['26', 'Andador_Edificio_2'], ['31', 'Andador_Laboratorios_oriente'], ['33', 'Andador_Edificio_3'], ['34', 'Andador_Edificio_4'], ['36', 'Andador_testeros']]) zona(n, nombre, 'ilustrativa', 'Trazo del andador del modelo base; juntas, guarnición, luminarias y bancas ilustrativas');
    const f = (n, l) => l.forEach(([x, q]) => farol(x, q, .12)(abiertas[n])); f('23', [[-27.6, -39], [-33.4, -26.4], [-38.8, -15]]); f('26', [[29.4, 6.4], [24, 18.6]]); f('33', [[-49.6, 21], [-55.2, 33.6]]); f('34', [[7, 53], [.6, 67.6]]); f('36', [[-73.4, 57.4], [-66.6, 63.8]]); f('41', [[-6.4, 82], [-13, 96.6]]); f('42', [[-54, 126.6], [-70, 116.8]]); f('40', [[-76, 66.4]]); f('24', [[-55, -47.6], [-61.6, -34]]); f('35', [[-73.6, -9.6], [-85.6, 15.8]]);
    for (const [n, x, q, g] of [['23', -22.6, -32.6, yaw - 1.57], ['26', 17.2, -7.4, yaw + 1.57], ['33', -44.6, 16.6, yaw - 1.57], ['34', -.2, 60, yaw + 1.57], ['36', -76.6, 56.4, yaw], ['41', -17.6, 77, yaw + 1.57], ['40', -73, 67, yaw + 1.57], ['42', -58, 122.6, yaw + Math.PI], ['31', 15.6, 34, yaw + 1.57], ['35', -76.4, 8.6, yaw + 1.57], ['24', -58, -30, yaw + 1.57], ['37', 22, 44, yaw - 1.57]]) { if (!abiertas[n]) continue; banca(x, q, g, .12)(abiertas[n]); botes(x + 1.1, q - 2.4, g, .12)(abiertas[n]); }
    for (const [n, x, q] of [['36', -78.6, 53], ['36', -74.4, 50.6], ['36', -80.4, 57.6], ['36', -70, 55.6]]) topiario(x, q, 3, .12)(abiertas[n]); for (const [x, q, s] of [[-80.4, 49.6, 1.2], [-82.4, 52.4, 1], [-77.4, 60.6, 1.1]]) maguey(x, q, s, .12)(abiertas['36']);
    pavimentos();
  }
  const cerrar = () => { for (const z of Object.values(abiertas)) z.cerrar(); return omitidas; };
  return {construir, cerrar, omitidas};
}
