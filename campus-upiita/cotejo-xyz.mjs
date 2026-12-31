// Cotejo XYZ aplicado a la UPIITA. Puntos: revision-100-zonas/uta/hallazgos-xyz.md
import {despejar, quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.76;
export function ajustar(m) {
  quitarAutos(m, [[-172, -118], [-118, -118], [-104, -84], [-136, -52], [-172, -70]]); // el estacionamiento norponiente se ve vacío
  despejar(m, [[78, -72], [120, -60], [148, -34], [141, -4], [124, 12], [112, 18], [118, 2], [130, -10], [134, -30], [114, -50], [80, -64]]); despejar(m, [[143, -10], [148, -5], [128, 20], [122, 14]]);
  despejar(m, [[-100, -84], [-86, -88], [-82, -80], [-104, -58], [-112, -66]]);
}
export const grupos = c => {
  const eg = c.ed('eg'), lc = c.ed('lc'), a1 = c.ed('a1'), a3 = c.ed('a3'), a4 = c.ed('a4'), ep = c.ed('ep'), caf = c.ed('cafeteria'), t = [-45.6, -31.6];
  const hvac = (e, ps, y) => ps.flatMap(([a, b]) => c.aire(e.at(a, b), y, 2.2, 1.6, 1.2)), via = [[82, -68], [104, -61], [119, -54], [134, -42], [141, -30], [139, -16], [132, -6], [120, 6], [111, 14]];
  return [
    ['patio-jardineras', 'Jardineras circulares chicas en el patio central', [[-6, -6], [6, -6], [-6, 6], [6, 6]].flatMap(([p, q]) => c.disco(c.mas(eg.centro, p, q), 1, 'seto', 0.2, 0.7))],
    ['tianguis-domos', 'Cuatro domos blancos en las esquinas del patio del tianguis', [[-7.5, -7.5], [7.5, -7.5], [-7.5, 7.5], [7.5, 7.5]].flatMap(([p, q]) => c.domo(c.mas(t, p, q), 0.2, 1.4, 'blanco'))],
    ['pesados-azotea', 'Tragaluz gris grande, cinco ventilas y cuatro mástiles en Laboratorios Pesados', [...c.bloque([107.6, -25], 6.86, 7, 8.4, 0.7, 'gris'), ...c.bloque([107.6, -25], 7.56, 6.2, 7.6, 0.1, 'vidrio'), ...c.fila(ep.at(-0.75, -0.55), ep.at(0.1, -0.55), 5).flatMap(p => c.domo(p, 6.86, 0.6)), ...[[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.7]].flatMap(([a, b]) => c.bloque(ep.at(a, b), 6.8, 0.16, 0.16, 7, 'poste'))]],
    ['oriente-via', 'Vía curva pavimentada en la franja junto a Av. Acueducto', c.senda(via, 5, 'asfalto', 0.16)],
    ['oriente-equis', 'Marca X blanca al norte de la vía', [...c.con(giro + 0.785).piso([118.6, -54.2], 4.4, 0.6, 'raya', 0.19), ...c.con(giro + 0.785).piso([118.6, -54.2], 0.6, 4.4, 'raya', 0.2)], giro + 0.785],
    ['oriente-cajones', 'Cajones diagonales vacíos junto a la vía', c.cajones([129, -13.5], 6, {eje: 'v', paso: 2.8, largo: 4.6, ocupa: 0, inclina: 0.45})],
    ['oriente-techo', 'Techo crema angosto paralelo a la avenida', c.techo([134.6, 5.4], 2.6, 24, 'crema', 2.7)],
    ['explanada-tierra', 'Explanada de tierra entre el estacionamiento y Aulas 4', c.suelo([[-100, -83], [-88, -87], [-83, -79], [-92, -68], [-103, -59], [-111, -66], [-107, -76]], 'tierra', 0.15)],
    ['cafeteria-estructura', 'Estructura metálica descubierta en el tramo sureste de la Cafetería', [...c.rango(6, i => c.bloque(c.mas(caf.at(1, 0), 1.2 + i * 1.5), 2.9, 0.16, 6.4, 0.18, 'poste')).flat(), ...[-3.1, 3.1].flatMap(v => [...c.bloque(c.mas(caf.at(1, 0), 5, v), 3.08, 9, 0.16, 0.18, 'poste'), ...c.bloque(c.mas(caf.at(1, 0), 9, v), 0.1, 0.16, 0.16, 2.9, 'poste')])]],
    ['aulas-1-cubierta', 'Cubierta acanalada en Aulas 1', c.rango(26, i => c.bloque(a1.at(-0.96 + i * 0.064, 0), 10.26, 0.24, a1.W * 0.5, 0.12, 'gris')).flat()],
    ['aulas-equipos', 'Más equipos y ductos en Aulas 3, Aulas 4 y Laboratorios', [...hvac(a3, [[-0.7, -0.1], [-0.35, 0.12], [0.3, -0.1]], 10.25), ...hvac(a4, [[-0.75, 0.1], [-0.5, -0.12], [0.35, 0.1], [0.55, -0.1]], 10.25), ...hvac(lc, [[-0.6, 0.5], [-0.35, 0.5], [0.1, 0.5], [0.35, 0.5]], 10.25), ...c.ductos([[a3.at(-0.7, -0.1), a3.at(-0.1, -0.1)], [a4.at(-0.5, -0.12), a4.at(0.1, -0.12)], [lc.at(-0.6, 0.62), lc.at(0.35, 0.62)]], 10.25, 0.7, 0.6)]],
    ['sae-pasto-seco', 'Pasto seco y registros cuadrados entre SAE y el edificio principal', [...c.suelo([[28, 36], [61, 67], [54, 76], [40, 68], [24, 50]], 'pastoSeco', 0.13), ...[[34, 48], [42, 57], [51, 66]].flatMap(p => c.bloque(p, 0.14, 1.2, 1.2, 0.1, 'concreto'))]],
  ];
};
