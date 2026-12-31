// Cotejo XYZ aplicado a la ESIA Zacatenco. Puntos: revision-100-zonas/eia/hallazgos-xyz.md
import {inclinarCajones} from '../generador-planteles/cotejo.mjs';
export const giro = 0.18;
export function ajustar(m) { inclinarCajones(m, /^croquis\/estacionamiento-(poniente|central)/, 0.5); }
const PATIO = [[-94, -121.5], [-82.6, -131], [-63.6, -130], [-55.6, -121.6], [-61.5, -113.4], [-62.2, -104], [-86, -104], [-90, -113]];
export const grupos = c => {
  const mar = c.ed('laboratorio-costas'), pes = c.ed('laboratorios-pesados'), hid = c.ed('laboratorio-hidraulica'), cae = c.ed('cae');
  return [
    ['canchas-banda', 'Banda morada que une las dos canchas del norte', c.suelo([[-17.9, -82.4], [-14.3, -81], [-23.1, -57.2], [-26.7, -58.5]], 'morado', 0.17)],
    ['posgrado-patio', 'Patio de Posgrado con retícula y glorieta con jardineras curvas', [...c.cuadricula(PATIO, 3.4, 'concretoClaro', 0.2, 0.18), ...[0.4, 2, 3.55, 5.1].flatMap(a => c.seto(c.rango(5, i => [-75.6 + Math.cos(a + i * 0.22) * 8.4, -96 + Math.sin(a + i * 0.22) * 8.4]), 1, 0.6)), ...[0.4, 2, 3.55, 5.1].flatMap(a => c.linea(c.rango(5, i => [-75.6 + Math.cos(a + i * 0.22) * 6.9, -96 + Math.sin(a + i * 0.22) * 6.9]), 'concreto', 0.5, 0.45))]],
    ['maritima', 'Costillas claras y domos en Ingeniería Marítima, anexo blanco al sur y techo curvo al poniente', [...c.rango(9, i => c.bloque(mar.at((i - 4) / 4.6, 0), 6.7, 0.28, mar.W - 1.5, 0.45, 'crema')).flat(), ...c.domos(c.fila(mar.at(-0.75, 0.3), mar.at(0.75, 0.3), 6), 7, 0.7), ...c.caseta(mar.at(-0.05, 1, 0, 1.5), mar.L - 8, 2.8, {h: 2.7}), ...c.boveda(mar.at(-1, 0.35, -11), 19, 3.2, 'blanco', 2.5, 0.9)]],
    ['hidraulica-toldo', 'Toldo azul en la esquina norponiente de Hidráulica', c.techo(hid.at(-1, -1, 2.4, -2), 4.6, 3, 'azul', 2.7)],
    ['pesados-monitores', 'Seis tragaluces claros en la cumbrera de Pavimentos y Estructuras', c.fila(pes.at(-0.72, 0), pes.at(0.86, 0), 6).flatMap(p => c.tragaluz(p, 7, 5.4, 1.5, 'domo'))],
    ['quiosco', 'Quiosco café rojizo junto a la terraza de la biblioteca', c.caseta([-176.4, 50.4], 3, 3, {techo: 'rojo', h: 2.4, aguas: 0.6})],
    ['explanada', 'Recuadro al centro de la explanada y losa blanca junto a las sombrillas', [...c.borde([80, 113], 9, 9, 'concretoClaro', 0.5, 0.18), ...c.piso([80, 113], 5, 5, 'concreto', 0.17), ...c.piso([74, 131.6], 6, 3.4, 'concretoClaro', 0.17)]],
    ['lonas', 'Lona morada al norte del estacionamiento central y dos lonas chicas en su camellón', [...c.techo([-24.6, 95.6], 5, 2.6, 'morado', 2.5), ...c.techo([12.6, 110.4], 2.4, 2.2, 'verdeLona', 2.4), ...c.techo([18.6, 111.6], 2.4, 2.2, 'verdeLona', 2.4)]],
    ['cae-toldos', 'Dos toldos blancos al poniente del C.A.E.', [-0.45, 0.4].flatMap(b => c.techo(cae.at(-1, b, -1.8), 3.2, 3.2, 'blanco', 2.5))],
  ];
};
