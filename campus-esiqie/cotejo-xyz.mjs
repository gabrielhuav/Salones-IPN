// Cotejo XYZ aplicado a la ESIQIE. Puntos: revision-100-zonas/eqe/hallazgos-xyz.md
import {inclinarCajones, quitarGrupos} from '../generador-planteles/cotejo.mjs';
export const giro = 0.19;
export function ajustar(m) {
  quitarGrupos(m, /^paso-techado-944409220$/); // el ramal poniente del Edificio 7 no lleva techo: es una franja de concreto
  inclinarCajones(m, /^croquis\/estacionamiento/, -0.5);
}
const T = 13.76;
export const grupos = c => [
  ['franja-z', 'Franja rojiza a lo largo del lado poniente del Edificio Z y equipos sobre la losa gris', [...c.bloque([59.6, 56], T, 5.4, 66, 0.05, 'rojo'), ...c.aires([[69, 24], [62.4, 60], [55.2, 97]], T, 1.6, 1.2)]],
  ['cafeteria-7', 'Marco blanco grueso al poniente del techo rojo y equipos en su azotea', [...c.bloque([-11.6, 38.6], 3.95, 1.1, 14.6, 0.5, 'blanco'), ...c.bloque([-6, 34.4], 3.95, 10.4, 0.9, 0.4, 'blanco'), ...c.aires([[2.6, 41.6], [6.4, 42.4], [4.4, 46]], 3.75, 1.5, 1.2), ...c.domo([-1.6, 46.6], 3.75, 0.7)]],
  ['cafeteria-8', 'Volado claro alrededor del techo rojo de la cafetería 8', c.borde([16.6, -30], 13.4, 11.6, 'blanco', 0.7, 3.62)],
  ['paso-en-L', 'El paso techado del Edificio 6 da vuelta en L junto a la calle', [...c.ductos([[[-175, 66.6], [-172.8, 53]]], 2.42, 2.7, 0.16, 'rojo'), ...c.fila([-176, 64], [-174, 54], 3).flatMap(p => c.bloque(p, 0.1, 0.14, 0.14, 2.6, 'poste')), ...c.fila([-173.6, 64.4], [-171.6, 54.4], 3).flatMap(p => c.bloque(p, 0.1, 0.14, 0.14, 2.6, 'poste'))]],
  ['franja-7', 'Franja de concreto con murete entre los dos estacionamientos y punto de reunión', [...c.piso([-146.4, -0.6], 31, 6.2, 'concretoClaro', 0.12), ...c.bloque([-146.8, 2.4], 0.1, 30, 0.3, 0.7, 'muro'), ...c.piso([-126.4, 3.4], 7, 7, 'concretoClaro', 0.12), ...c.reunion([-126.4, 3.4], 2.2)]],
  ['parada', 'Losa y cubierta gris al sur del paso del Edificio 6, junto a la parada', [...c.piso([-163, 74], 27, 5.4, 'concreto', 0.12), ...c.techo([-170.6, 73.4], 9, 2.6, 'gris', 2.7)]],
  ['naves', 'Línea oscura al centro de cada claro de la cubierta de los laboratorios pesados', c.rango(11, i => c.bloque(c.mas([134.9, -10.5], 0, 3.3 + i * 6.6), 6.56, 46.6, 0.22, 0.1, 'pardo')).flat()],
  ['arboles', 'Árboles en las islas de los estacionamientos', c.arboles([[-129.6, -53], [-129, -34.6], [-152, -25.4], [-124, -22.2], [-146.4, 17.6], [-150.4, 28.6], [-159.6, 41.8], [-139.6, 46.6], [-160, -41], [-116.4, -44]].map(p => [...p, 3.2]))],
];
