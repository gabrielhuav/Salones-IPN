// Cotejo XYZ aplicado a la ESIME Ticomán. Puntos: revision-100-zonas/emt/hallazgos-xyz.md
import {quitarAutos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.555;
export function ajustar(m) { quitarAutos(m, [[52, -54], [72, -44], [68, -36], [48, -46]]); }
export const grupos = c => {
  const l = c.ed('laboratorios-ligeros');
  const fuselaje = (p, q, r) => c.tanque(p, q, r);
  return [
    ['fuselaje-727', 'Fuselaje blanco sin alas al norte del ala del avión grande', fuselaje([-101.6, 27.5], [-105, 41], 1.1)],
    ['fuselaje-hangar', 'Fuselaje blanco chico junto al hangar', fuselaje([-61.6, -14.6], [-55.8, -10.6], 0.75)],
    ['ligeros-canaleta', 'Canaleta oscura a lo largo del techo de Ligeros', c.bloque(l.centro, 6.16, l.L * 1, 0.9, 0.16, 'oscuro')],
    ['techo-motos', 'Techo claro para motocicletas en la orilla sur del estacionamiento norte', c.techo([60, -45], 12, 3.6, 'crema', 2.4)],
  ];
};
