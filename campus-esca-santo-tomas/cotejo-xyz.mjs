// Cotejo XYZ aplicado a la ESCA Santo Tomás. Puntos: revision-100-zonas/ecs/hallazgos-xyz.md
export const giro = 0.155;
export const grupos = c => {
  const a = c.ed('edificio-a'), b = c.ed('edificio-b'), q = c.ed('auditorio'), T = 10.25, U = 9.02;
  return [
    ['conector-tragaluces', 'Dos tragaluces claros en paralelo donde el Edificio B llega al cuerpo curvo', [-0.4, 0.3].flatMap(k => c.tragaluz(b.at(k, 0.9), T, 1.9, 8, 'domo'))],
    ['cuerpos-rojizos', 'Los dos cuerpos rojizos quedan pegados a la cara poniente de los edificios A y B', [[26.8, -14.6], [56, -9.6]].flatMap(p => [...c.bloque(p, 0.1, 3.4, 7.6, 11.1, 'muroCrema'), ...c.bloque(p, 11.2, 3.4, 7.6, 0.16, 'rojo')])],
    ['azotea-a', 'Línea blanca transversal en la azotea del Edificio A', c.bloque(a.at(0, 0.18), T, a.W > a.L ? a.L - 1 : a.L - 1, 0.5, 0.12, 'blanco')],
    ['auditorio-marco', 'Marco rojizo alrededor del techo beige del Auditorio Armando Cuspinera', [...[-1, 1].flatMap(k => c.bloque(q.at(0, k * 0.86), U, q.L * 0.86, 2, 0.14, 'rojo')), ...[-1, 1].flatMap(k => c.bloque(q.at(k * 0.86, 0), U, 2, q.W * 0.86, 0.14, 'rojo'))]],
    ['estacionamiento-suroriente', 'Isla clara y franja cubierta al norte del estacionamiento suroriente', [...c.piso([46, 75], 20, 2.2, 'concretoClaro', 0.17), ...c.techo([42, 62.6], 24, 4.6, 'crema', 2.7)]],
    ['plazoleta-cruz', 'Cruz clara en la plazoleta circular', [...c.bloque([67.7, 48.7], 0.16, 7, 0.9, 0.03, 'blanco'), ...c.bloque([67.7, 48.7], 0.16, 0.9, 7, 0.035, 'blanco')]],
    ['toldo-norponiente', 'Toldo claro entre los edificios F y G', c.techo([-62.6, -72.6], 13, 3, 'crema', 3)],
  ];
};
