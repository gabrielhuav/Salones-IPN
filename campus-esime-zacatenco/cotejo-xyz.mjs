// Cotejo XYZ aplicado a la ESIME Zacatenco. Puntos: revision-100-zonas/emz/hallazgos-xyz.md
export const giro = 0.18;
const T = 13.76;
export const grupos = c => [
  ['paneles-1', 'Las filas de paneles del Edificio 1 siguen hasta pasar el núcleo norte, a media azotea', c.paneles([-94.4, 114.8], T, 10.5, 3, 3, 1.9)],
  ['azotea-1', 'Tanque circular y antena en el extremo oriente del Edificio 1', [...c.tinaco([-55.6, 127.4], T, 'blanco', 0.8), ...c.bloque([-59, 126.6], T, 0.1, 0.1, 5, 'poste')]],
  ['edificio-2-toldo', 'Toldo curvo oscuro y pérgola acanalada sobre el patio del anexo del Edificio 2', [...c.bloque([-124.4, 56.4], 4.35, 11, 7, 0.1, 'pardo'), ...c.rango(9, i => c.bloque(c.mas([-129.2, 55.6], i * 1.2), 4.45, 0.35, 6.8, 0.06, 'beige')).flat(), ...c.boveda([-112.6, 60.6], 7, 4.6, 'oscuro', 4.3, 0.9, 0.1)]],
  ['cafeteria-2-patio', 'Patio con dibujo radial al oriente de la cafetería 2', [...c.disco([-36.6, 84.6], 4.6, 'concreto', 0.15), ...c.disco([-36.6, 84.6], 1.4, 'adoquin', 0.17), ...c.rango(8, i => c.linea([[-36.6 + Math.cos(i * Math.PI / 4) * 1.4, 84.6 + Math.sin(i * Math.PI / 4) * 1.4], [-36.6 + Math.cos(i * Math.PI / 4) * 4.5, 84.6 + Math.sin(i * Math.PI / 4) * 4.5]], 'concretoClaro', 0.22, 0.17)).flat()]],
  ['dae', 'Cubierta angosta al norte de la DAE, dos domos blancos en el ala nororiente y dos marquesinas al sur', [...c.techo([113, 148.6], 36, 2.2, 'gris', 3), ...c.domos([[146.6, 163.4], [152.4, 164.6]], 6.85, 1.1), ...c.techo([104.8, 199.4], 5.4, 4.2, 'blanco', 3), ...c.techo([118.2, 201.8], 5.4, 4.2, 'blanco', 3)]],
  ['andador-claro', 'Tramo de cubierta blanca que interrumpe el andador techado poniente entre los edificios 5 y 4', c.bloque([-124.2, -152.4], 2.9, 3.4, 5.4, 0.12, 'blanco')],
  ['andador-oriente', 'El andador techado del Edificio 1 sigue unos metros al oriente del cruce', [...c.ductos([[[-10, 134], [9.6, 137.6]]], 2.42, 2.7, 0.16, 'rojo'), ...[-1.1, 1.1].flatMap(d => c.fila(c.mas([-8, 134.4], 0, d), c.mas([8.6, 137.4], 0, d), 4).flatMap(p => c.bloque(p, 0.1, 0.14, 0.14, 2.6, 'poste')))]],
  ['callejon', 'Cobertizos y dos tanques blancos en el callejón entre Pesados 1 y 2', [...c.techo([64.6, 100.4], 11, 3, 'blanco', 2.8), ...c.techo([76.4, 102.8], 8, 2.8, 'gris', 2.8), ...[[84, 101], [86.6, 101.5]].flatMap(p => c.tinaco(p, 0.1, 'blanco', 1.05))]],
  ['udi', 'Cubierta acanalada y reticular de la Unidad de Informática', [...c.rango(7, i => c.bloque(c.mas([-10.4, 157], (i - 3) * 3.4), 4.06, 0.3, 24, 0.12, 'pardo')).flat(), ...c.rango(5, i => c.bloque(c.mas([-10.4, 157], 0, (i - 2) * 5), 4.06, 23, 0.25, 0.1, 'pardo')).flat()]],
  ['plaza-marcas', 'Marcas en cruz pintadas en los patios de los edificios 3 y 2', [...c.reunion([-27, 7.6], 1.5), ...c.reunion([28.6, 70.6], 1.5)]],
];
