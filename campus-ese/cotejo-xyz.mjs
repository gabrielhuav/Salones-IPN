// Cotejo XYZ aplicado a la ESE. Puntos: revision-100-zonas/esn/hallazgos-xyz.md
import {tono} from '../generador-planteles/cotejo.mjs';
export const giro = 0.13;
export function ajustar(m) { tono(m, /^(plano\/)?cancha-[12](-piso)?$/, '#8c97a8'); }
export const grupos = c => {
  const j = c.ed('edificio-j'), h = c.ed('edificio-h');
  return [
    ['norte-lamina', 'Cubierta de lámina acanalada seguida al sur del patio norte', [...c.bloque([7.8, -85.6], 3.7, 26, 7.8, 0.14, 'gris'), ...c.rango(17, i => c.bloque(c.mas([7.8, -85.6], (i - 8) * 1.55), 3.84, 0.14, 7.8, 0.07, 'crema')).flat()]],
    ['norte-cajon-azul', 'Cajón de discapacidad en el estacionamiento norte', c.piso([4.4, -104.2], 2.5, 4.7, 'cajonAzul', 0.16)],
    ['sepi-volumen', 'Cuerpo que sobresale en la fachada sur de Posgrado', [...c.bloque(j.at(0.1, 1, 0, 0.9), 0.1, 8, 2, 10.1, 'muroCrema'), ...c.bloque(j.at(0.1, 1, 0, 0.9), 10.2, 8.2, 2.2, 0.2, 'pardo')]],
    ['auditorio-cubierta', 'Cubierta curva clara pegada al norte del auditorio', c.boveda(h.at(-0.1, -1, 0, -2.8), 10, 4.8, 'blanco', 3, 1)],
    ['sur-lamina', 'Techo largo de lámina acanalada sobre la fila sur de cajones', [...c.techo([-3.6, 92.4], 28, 4.8, 'gris', 2.7), ...c.rango(18, i => c.bloque(c.mas([-3.6, 92.4], (i - 8.5) * 1.55), 2.95, 0.14, 4.8, 0.07, 'crema')).flat()]],
  ];
};
