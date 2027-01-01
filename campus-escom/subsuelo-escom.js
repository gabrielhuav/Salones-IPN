// subsuelo-escom.js · Lo que queda por debajo del nivel del terreno: estacionamiento bajo el Edificio 4, su rampa, el patio vehicular hacia el
// Edificio 5 y la multicancha hundida. Módulo puro (sin three). Metros del modelo; cotas, anchos y extensión del sótano aproximados.
// Fuentes: fotos del corpus estudiantil y tomas con dron (sólo consultadas): portón de malla en la fachada poniente del Edificio 4, patio curvo
// con muro y barandal hacia el Edificio 5, y cancha al pie de un talud con escalinata de adoquín.

const marcoDe = (o, e, s) => ({o, e, s, a: (x, z) => [o[0] + e[0] * x + s[0] * z, o[1] + e[1] * x + s[1] * z], de: (x, z) => [(x - o[0]) * e[0] + (z - o[1]) * e[1], (x - o[0]) * s[0] + (z - o[1]) * s[1]], giro: -Math.atan2(e[1], e[0])});

/** Multicancha: x hacia el oriente (Edificio 5) y z hacia el sur. `piso` es la cota de la cancha; `borde`, el contorno hundido. */
export const CANCHA = {...marcoDe([-87.9, 81], [.9014, .433], [-.433, .9014]), piso: -.9, w: 8.15, l: 15.1, borde: {x0: -11.6, x1: 13.4, z0: -20.4, z1: 20.2}, camino: {x0: 8.3, x1: 11.8, z0: -18.5, rampa: 10}, escalera: {x0: 8.4, x1: 10.8, z0: -20.4, z1: -18.5}};
/** Edificio 4: x desde la fachada del patio hacia el oriente y z hacia el sur a lo largo del cuerpo. */
export const SOTANO = {...marcoDe([5.2, 31.2], [.8988, .4384], [-.4384, .8988]), piso: -2.6, techo: -.28, x0: .35, x1: 13.9, z0: 6, z1: 42.5, rampa: {z: 28.3, ancho: 5.4, boca: 16.6, alta: 35}, porton: {z: 36.9, ancho: 5.8}};
const E4 = SOTANO.a, m = SOTANO.rampa.ancho / 2 + .3;
/** Patio vehicular a cielo abierto entre los edificios 4 y 5, bardeado: de ahí no se pasa a pie a la escuela. */
export const PATIO = [E4(-.35, 32.6), [-15.75, 62.25], [-21.15, 59.85], [-23.5, 65.1], [-22.9, 68], [-20.6, 69.9], [-17.6, 70.4], [-14.8, 69.4], E4(-.35, 40.9)];
/** Huecos del terreno (contornos horizontales). */
const r = CANCHA.borde;
export const HUECOS = {
  cancha: [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]].map(q => CANCHA.a(...q)),
  rampa: [[SOTANO.x1, 28.3 - m], [SOTANO.rampa.alta, 28.3 - m], [SOTANO.rampa.alta, 28.3 + m], [SOTANO.x1, 28.3 + m]].map(q => E4(...q)),
  patio: PATIO,
};
/** Contorno único de todo lo excavado junto al Edificio 4 (sótano, rampa, portón y patio), para la base de la maqueta. */
const pz = [SOTANO.porton.z - SOTANO.porton.ancho / 2, SOTANO.porton.z + SOTANO.porton.ancho / 2];
export const EXCAVADO = [HUECOS.cancha, [[SOTANO.x0, SOTANO.z0], [SOTANO.x1, SOTANO.z0], [SOTANO.x1, 28.3 - m], [SOTANO.rampa.alta, 28.3 - m], [SOTANO.rampa.alta, 28.3 + m], [SOTANO.x1, 28.3 + m], [SOTANO.x1, SOTANO.z1], [SOTANO.x0, SOTANO.z1], [SOTANO.x0, pz[1]], [-.35, pz[1]]].map(q => E4(...q)).concat([...PATIO].reverse(), [[-.35, pz[0]], [SOTANO.x0, pz[0]]].map(q => E4(...q)))];
const dentro = (x, z, p) => { let v = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; };
const aBorde = (x, z, p) => Math.min(...p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); }));
/** Si el punto cae en un hueco a cielo abierto (cancha, rampa o patio), con `margen` metros alrededor. */
export const enHueco = (x, z, margen = 0) => [HUECOS.cancha, HUECOS.rampa, HUECOS.patio].some(p => dentro(x, z, p) || margen > 0 && aBorde(x, z, p) < margen);
export const enFoso = (x, z, margen = 0) => [HUECOS.rampa, HUECOS.patio].some(p => dentro(x, z, p) || margen > 0 && aBorde(x, z, p) < margen);
/** Cota del pasto alrededor de la cancha, en su marco local: talud suave al norte y más corto en los demás lados. */
export function cotaCancha(x, z) {
  const b = CANCHA.borde, t = Math.max((-x - 9.2) / (-b.x0 - 9.2), (x - 12) / (b.x1 - 12), (-z - 16) / (-b.z0 - 16), (z - 16) / (b.z1 - 16), 0), s = Math.min(1, t);
  return CANCHA.piso - .03 + (.1 - CANCHA.piso + .03) * s * s * (3 - 2 * s);
}
/** Cota del camino rojo junto a la cancha: plano y luego rampa hasta el andador sur. */
export const cotaCamino = z => { const {rampa} = CANCHA.camino, t = Math.max(0, (z - rampa) / (CANCHA.borde.z1 - rampa)); return CANCHA.piso + .04 + t * (.16 - CANCHA.piso - .04); };

/** Partes de un triángulo [[x, y, z]…] fuera de un contorno (sin importar si es cóncavo): se parte por triángulos del contorno. */
export function restarContorno(tri, convexos) {
  let quedan = [tri];
  for (const c of convexos) { const sig = []; for (const p of quedan) { let resto = p; for (let i = 0; i < c.length && resto; i++) { const a = c[i], b = c[(i + 1) % c.length], f = q => (b[0] - a[0]) * (q[2] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), corta = s => { const l = []; resto.forEach((q, k) => { const o = resto[(k + 1) % resto.length], u = f(q) * s, v = f(o) * s; if (u >= 0) l.push(q); if (u * v < 0) { const t = u / (u - v); l.push(q.map((n, h) => n + (o[h] - n) * t)); } }); return l.length > 2 ? l : null; }; const fuera = corta(-1); if (fuera) sig.push(fuera); resto = corta(1); } } quedan = sig; }
  return quedan;
}
