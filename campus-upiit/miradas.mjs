// Cámara a nivel de piso para cada zona: ojos a 1.7 m, fuera de edificios, copas y casetas, con la vista libre hasta la zona.
import * as T from './trazo.mjs';
import {dentro, distancia, entre, ensanchar} from './geometria.mjs';

export const OJOS = 1.7;
const alSegmento = (q, a, b) => { const l = distancia(a, b), t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / l / l)); return distancia(q, entre(a, b, t)); };
const red = v => Math.round(v * 10) / 10;
/** Primera distancia a la que el segmento entra en un edificio, o Infinity. */
export function choque(a, b) { const l = distancia(a, b), n = Math.ceil(l / 0.25); for (let i = 1; i <= n; i++) if (T.EDIFICIOS.some(e => dentro(entre(a, b, i / n), e.contorno))) return l * i / n; return Infinity; }
export function ojoLibre(p, copas, holgura = 2) {
  return dentro(p, T.PREDIO) && !T.EDIFICIOS.some(e => dentro(p, ensanchar(e.contorno, holgura))) && copas.every(c => distancia(p, c) > c[2] + 1.5) && distancia(p, T.AGORA.centro) > T.AGORA.radio + 1.5 && distancia(p, T.CASETA.centro) > 7;
}
export function mirada(zona, copas) {
  const m = zona.centro, techado = T.EDIFICIOS.some(e => dentro(m, e.contorno)); let mejor = null;
  for (const holgura of [2, 1]) { if (mejor) break; for (const r of [9, 12, 15, 18, 22, 27, 33, 40, 48]) for (let k = 0; k < 36; k++) {
    const t = k / 18 * Math.PI, p = [m[0] + r * Math.cos(t), m[1] + r * Math.sin(t)]; if (!ojoLibre(p, copas, holgura)) continue;
    const c = choque(p, m); let nota = -Math.abs(r - 16) * 0.35;
    if (T.LUMINARIAS.some(q => distancia(q, p) < 14 && alSegmento(q, p, m) < 1.5)) nota -= 8;
    if (T.PREDIO.some((a, i) => alSegmento(p, a, T.PREDIO[(i + 1) % T.PREDIO.length]) < 3)) nota -= 5;
    if (techado) { if (c < 8 || c === Infinity) continue; nota -= Math.abs(c - 15) * 0.6 + Math.abs(r - c) * 0.25; }
    else { if (c !== Infinity) continue; const f = choque(m, entre(p, m, 1 + 40 / r)); nota += f === Infinity ? 0 : 6 - f * 0.08; }
    if (!mejor || nota > mejor.nota) mejor = {nota, p, techado};
  } }
  if (!mejor) throw Error(`Sin mirada a pie: ${zona.id}`);
  return {ojo: mejor.p.map(red), mira: [m[0], techado ? 3 : 1.4, m[1]]};
}
