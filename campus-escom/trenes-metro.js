// trenes-metro.js · Movimiento de los trenes en Metro Politécnico. Sin three: transporte-visor.js los dibuja y verificar-trafico.mjs los prueba.
// Vías: OpenStreetMap. Velocidades, paradas y tiempos ilustrativos.
import {METRO} from 'accesos-escom';
import {CAMINO} from 'calles-escom';
import {curva} from 'trazo-calles';

export const VAGONES = 9, PASO = 16.2;
const V = 13, FRENO = 1.05, PARADA = 16;
// Politécnico es terminal: los trenes llegan por la vía oriente, siguen a la cola de maniobras y salen por la poniente.
// Las vías siguen al norte de la estación por el camellón (OSM, por Overture Maps): ahí esperan los trenes antes de regresar.
const cola = id => CAMINO.calles.find(v => v.id === id).puntos;
export const RIELES = [[...METRO.vias[0], ...cola('w43836862').slice(1)], [...cola('w320892188').slice(0, -1), ...METRO.vias[1]]];
const VIAS = RIELES.map((p, i) => { const c = curva(p), [x, z] = i ? METRO.estacion[3] : METRO.estacion[1]; return {c, alto: c.cerca(x, z) - .6}; });

/** Movimiento de los trenes. `cada`: segundos entre llegadas. */
export function crearTrenes() {
  const trenes = []; let cada = 90, sigue = [6, 6 + 45];
  return {
    trenes,
    ajustar(segundos) { cada = Math.max(45, segundos); sigue = sigue.map((s, i) => Math.min(s, cada * (i ? .5 : 1) + 4)); },
    mandar() { sigue = sigue.map((s, i) => Math.min(s, i ? 25 : 0)); },
    quitar() { trenes.length = 0; },
    /** Segundos aproximados para que el próximo tren se detenga en el andén de la vía i; 0 = está en el andén. */
    proximo(i) {
      const a = VIAS[i].alto, frenar = V / FRENO / 2, l = trenes.filter(t => t.via === i && t.fase < 2).map(t => t.fase === 1 ? 0 : (a - t.s) / V + frenar);
      return l.length ? Math.min(...l) : Math.max(0, sigue[i]) + a / V + frenar;
    },
    avanzar(dt) {
      VIAS.forEach((via, i) => { if ((sigue[i] -= dt) > 0) return; if (trenes.some(t => t.via === i && t.fase < 2)) { sigue[i] = 2; return; } trenes.push({via: i, s: 0, v: V, fase: 0, espera: 0}); sigue[i] = cada; });
      for (const t of [...trenes]) { const {c, alto} = VIAS[t.via];
        if (t.fase === 0) { t.v = Math.min(V, Math.max(.25, Math.sqrt(2 * FRENO * Math.max(0, alto - t.s)))); if (t.s >= alto - .06) { t.s = alto; t.v = 0; t.fase = 1; } }
        else if (t.fase === 1) { if ((t.espera += dt) > PARADA) t.fase = 2; } else t.v = Math.min(V, t.v + FRENO * dt);
        t.s += t.v * dt; if (t.s > c.largo + VAGONES * PASO) trenes.splice(trenes.indexOf(t), 1); }
    },
    /** Posición de cada vagón: fn(x, z, giro, escala). Aparecen y desaparecen al final de las vías dibujadas. */
    vagones(fn) { for (const t of trenes) { const {c} = VIAS[t.via]; for (let k = 0; k < VAGONES; k++) { const s = t.s - PASO * (k + .5); if (s < 0 || s > c.largo) continue; const a = c.en(Math.max(0, s - 5)), b = c.en(Math.min(c.largo, s + 5)); fn((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), Math.max(.02, Math.min(1, s / 9, (c.largo - s) / 9))); } } },
  };
}
