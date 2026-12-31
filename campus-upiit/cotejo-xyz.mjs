// Cotejo XYZ aplicado a la UPIIT. Puntos: revision-100-zonas/utl/hallazgos-xyz.md
// Las funciones de c son las de generador-planteles/cotejo.mjs. Google Maps sólo se miró: lugar y medida van a ojo.
import {aplicarCotejo} from 'cotejo';
import {AGORA, ANEXO, EDIFICIOS, PREDIO, SUPERFICIES} from 'trazo';

const sup = id => SUPERFICIES.find(s => s.id === id).contorno;
const grupos = c => {
  const g = -0.569, d = c.con(g), [ax, az] = AGORA.centro, arco = (r, a0, a1, n = 14) => c.rango(n + 1, i => { const a = a0 + (a1 - a0) * i / n; return [ax + r * Math.cos(a), az + r * Math.sin(a)]; });
  const muro = (pts, h, w = 0.35) => pts.slice(1).map((q, i) => ['k', 'blanco', ...pts[i], 0.1, ...q, 0.1, w, h]);
  const palmera = ([x, z], i) => { const h = 4.6 + (i % 3) * 0.6; return [['t', 'tronco', x, z, 0, 0.2, 0.14, h, 8], ['t', 'seto', x, z, h - 0.1, 0.5, 0.15, 0.6, 8], ...c.rango(7, k => { const a = k * 0.898 + i; return ['k', 'seto', x, z, h + 0.2, x + Math.cos(a) * 1.9, z + Math.sin(a) * 1.9, h - 0.45, 0.42, 0.08]; })]; };
  const V = [-73.3, 93.4], esquina = r => c.rango(13, i => { const a = -2.10 + i * (1.50 / 12); return [V[0] + r * Math.cos(a), V[1] + r * Math.sin(a)]; });
  return [
    ['explanada-reticula', 'Retícula de concreto en la explanada oriente y el patio', [...d.cuadricula(sup('estacionamiento'), 4, 'concreto', 0.16, 0.105), ...d.cuadricula(sup('patio-maniobras'), 4, 'concreto', 0.16, 0.115)], g],
    ['explanada-casetas', 'Muros y casetas blancas bajas junto a Av. Guillermo Valle', [...d.caseta([40.5, 10.5], 5, 3, {techo: 'blanco', muro: 'blanco', h: 2.3}), ...d.caseta([35.4, 14.2], 3.6, 3, {techo: 'blanco', muro: 'blanco', h: 2}), ...d.bloque([30.6, 17.2], 0.1, 5, 0.4, 1, 'blanco'), ...d.bloque([52, 7.8], 0.1, 14, 0.35, 0.9, 'blanco')], g],
    ['marquesina', 'Marquesina oscura de la fachada sur hacia la explanada', (() => { const m = c.con(0.215); return m.techo([-46.6, 41.4], 5.4, 18, 'oscuro', 3.4); })(), 0.215],
    ['esquina-curva', 'Remate curvo blanco con piso terracota en la esquina de Justo Sierra y Guillermo Valle', [...c.suelo([[V[0] + 0.2, V[1] - 1.4], ...esquina(12)], 'adoquin', 0.14), ...muro(esquina(12), 0.9, 0.4)]],
    ['jardin-poligonal', 'Jardín de pasto con bordo blanco entre el edificio nororiente y Gobierno', [...c.suelo([[-12.6, -8.8], [-5.6, 3], [2.4, -1.8], [-4.6, -13], [-7.6, -17.2]], 'pasto', 0.16), ...muro([[-5.6, 3], [2.4, -1.8], [-4.6, -13], [-7.6, -17.2]], 0.5)]],
    ['muro-curvo', 'Muro blanco curvo al suroriente de Gobierno', muro([[-15.6, 13.2], [-14.6, 17], [-11.6, 21], [-7.6, 23.6], [-3.4, 24]], 0.8)],
    ['palmeras', 'Hilera de palmeras junto a Av. Guillermo Valle', [...c.fila([-52, 76.6], [-28, 61.4], 7), ...c.fila([-15.5, 53.4], [20, 30.6], 9), ...c.fila([27, 25.8], [58, 5.8], 7)].flatMap(palmera)],
    ['arboles', 'Árboles junto a las dos avenidas', c.arboles([[-61, 80.4, 1.9], [-38, 66.4, 2.2], [-10, 48.4, 2.4], [3, 40.2, 2.4], [14, 32.8, 2.2], [64, 1.4, 2.2], [72, -4, 2.4], [78, -26, 2.2], [81, -20, 1.8], [-128, 4, 1.8], [-118, 19.6, 2], [-104, 41, 1.8], [-92, 60, 2]])],
    ['anexo-registro', 'Registro café en la esquina suroriente del techo terracota', d.bloque([12.4, -31.4], ANEXO.alto + 0.02, 2.6, 2.6, 0.8, 'pardo'), g],
    ['alero-equipos', 'Equipos chicos en el alero gris de Gobierno', [[-76.6, 8], [-73, 12.4], [-26, 14.6], [-24, 5]].flatMap(p => c.con(0.5).aire(p, 8.44, 1.5, 1.1, 0.8)), 0.5],
    ['agora-gradas', 'Gradas más amplias al poniente del ágora', c.rango(5, i => { const P = arco(11.4 + i * 1.15, 2.72, 3.75, 10); return P.slice(1).map((q, k) => ['k', i % 2 ? 'concretoClaro' : 'concreto', ...P[k], 0.1, ...q, 0.1, 1.05, 0.18 + i * 0.16]); }).flat()],
  ];
};
const m = {unidad: {slug: 'upiit'}, predio: [PREDIO], arboles: [], entorno: {}, caminos: [], edificios: [...EDIFICIOS.filter(e => !e.plataforma), ANEXO].map(e => ({id: e.id, poligonos: [{exterior: e.contorno, interiores: []}]}))};
aplicarCotejo(m, {giro: 0, grupos});
export const COTEJO = {detalleFino: m.cotejo};
/** Copas [x, z, radio, alto] que se suman a las de vegetacion.json. */
export const COPAS = (m.entorno.arbolesCotejo ?? []).map(([x, z, r]) => [x, z, r, 3.4 + r * 1.3]);
