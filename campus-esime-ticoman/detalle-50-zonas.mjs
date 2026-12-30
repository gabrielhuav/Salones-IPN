// Detalle fino de la ESIME Ticomán: escribe detalle-50-zonas.json. Uso: node campus-esime-ticoman/detalle-50-zonas.mjs
// Los edificios se dibujan en arquitectura.mjs; aquí va lo que se agregó en la revisión de 100 zonas.
import {abrirObra} from '../generador-planteles/piezas-fachada.mjs';

const F = {V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', S: 'Street View de Google Maps, calzada Ticomán, mayo de 2026, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('esime-ticoman'), {ed} = o, PI = Math.PI;
Object.assign(o.materiales, {
  panelBlanco: {nombre: 'Panel_blanco', color: '#ece9e2'}, guinda: {nombre: 'Marco_guinda', color: '#6d1f36'}, sombra: {nombre: 'Sombra_crema', color: '#e6d9a6'}, poste: {nombre: 'Poste_metal', color: '#8b8f90'},
  tezontle: {nombre: 'Piso_tezontle', color: '#82554a', sinSombra: true}, borde: {nombre: 'Borde_concreto', color: '#a79c88'}, blanco: {nombre: 'Lamina_blanca', color: '#dcdcd6'}, muroClaro: {nombre: 'Muro_claro', color: '#cfcabd'}, techoGris: {nombre: 'Techo_gris', color: '#77706a'}, vidrioOscuro: {nombre: 'Ventanas', color: '#53626a', roughness: 0.25},
});

{ // Letrero de la escuela junto a la entrada peatonal
  const g = Math.atan2(47.29, -30.61) + PI / 2, m = [103.1, -64.6, g];
  const lineas = [['INSTITUTO POLITÉCNICO NACIONAL', 0.3], ['ESCUELA SUPERIOR DE INGENIERÍA', 0.24], ['MECÁNICA Y ELÉCTRICA', 0.24], ['UNIDAD TICOMÁN', 0.24], ['AERONÁUTICA', 0.32]];
  o.grupo('letrero-entrada', {marco: m, clase: 'observado', fuente: [F.S, 'un arbusto tapa parte del texto', 'sin copiar los emblemas', F.T], que: 'Letrero blanco con marco guinda y el nombre de la escuela, junto a la puerta peatonal'}, [
    ['c', 'guinda', 0, 0, 0.5, 5.2, 0.16, 2.1], ['c', 'panelBlanco', 0, 0, 0.58, 5.04, 0.2, 1.94], ['c', 'borde', 0, 0, 0, 5.4, 0.5, 0.45],
    ...lineas.map(([t, h], i) => ['r', t, 0.35, 0.115, 2.25 - i * 0.36, Math.min(4.1, t.length * h * 0.55), h, PI / 2, '#6d1f36']),
  ]);
  o.despejar([[100, -66.6], [106.2, -62.6]], 1.6);
}
{ // Sombras cuadradas color crema en los jardines
  const p = [[-12.7, 87], [0.2, 95.4], [0, 100.6], [44.4, 83.6], [48.4, 126.6], [60, 129.6]];
  p.forEach(([x, z], i) => o.grupo(`sombra-${i + 1}`, {marco: [x, z, 0.57], clase: 'observado', fuente: [F.V, 'mesa y poste supuestos', F.T], que: 'Sombra cuadrada color crema en el jardín'}, [['c', 'poste', 0, 0, 0, 0.1, 0.1, 2.4], ['t', 'sombra', 0, 0, 2.35, 1.35, 0.1, 0.5, 4], ['t', 'borde', 0, 0, 0, 0.5, 0.5, 0.72, 10]]));
}
{ // Andador curvo de tezontle al sureste del Edificio D y su tramo recto
  const a = [[35.9, 143.4], [38.1, 145.4], [40.4, 147], [42.6, 148], [44.8, 148.3], [47.1, 147.9], [49.3, 146.7], [51, 144.9], [52.3, 143], [56, 136.4]], b = [[24.8, 151.2], [17.7, 158.4]];
  o.grupo('andador-tezontle', {clase: 'observado', fuente: [F.V, 'material por confirmar', F.T], que: 'Franja rojiza curva con borde claro alrededor del Edificio D'}, [a, b].flatMap(p => [['w', 'borde', p, 1.9, 0.12], ['w', 'tezontle', p, 1.35, 0.14]]));
  for (const p of [a, b]) o.despejar(p, 1.2);
}
{ // Aletas claras al pie de la fachada sur del Edificio D
  const {M, L} = o.rect(ed.posgrado);
  o.grupo('edificio-d-aletas', {marco: M, edificio: 'posgrado', clase: 'observado', fuente: [F.V, 'altura supuesta', F.T], que: 'Fila de aletas claras al pie de la fachada sur, del cuerpo curvo hacia el oriente'}, [['c', 'panelBlanco', 31, 12.2, 2.9, 0.14, 1.5, 0.28, [11, 1.75]]]);
  void L;
}
// Piso de tezontle entre la cancha de futbol y el lindero norte
o.grupo('piso-tezontle', {clase: 'observado', fuente: [F.V, 'contorno aproximado', 'uso por confirmar'], que: 'Terreno rojizo con autos al norte de la cancha de futbol'}, [['s', 'tezontle', [[-46, -93], [-31, -88], [-18.6, -82.6], [-12.4, -79.6], [-12.8, -72.4], [-31, -69.4], [-46.6, -76.4], [-50.6, -84.6]], 0.14, 0.03]]);
{ // Construcciones chicas que faltaban
  const casa = (id, marco, l, w, h, techo, que, fuente) => o.grupo(id, {marco, clase: 'observado', fuente: [F.V, ...fuente, F.T], que}, [['c', 'muroClaro', 0, 0, 0, l, w, h], ['c', techo, 0, 0, h, l + 0.5, w + 0.5, 0.18], ['c', 'vidrioOscuro', -l / 4, w / 2 + 0.02, 1.1, l / 4, 0.06, 1], ['c', 'vidrioOscuro', l / 4, w / 2 + 0.02, 0.05, 0.95, 0.06, 2.1]]);
  casa('caseta-jardin', [43.9, 6.3, 0.57], 4.6, 4.2, 2.7, 'techoGris', 'Caseta cuadrada de techo oscuro entre el Edificio A y Ligeros', ['muros y uso supuestos']);
  casa('modulo-massieu', [-91.6, 90.6, 0.57], 11.5, 3.4, 2.7, 'blanco', 'Módulo alargado de techo blanco junto al lindero sur', ['muros y uso supuestos']);
  casa('modulo-hangar', [-90.6, 45.4, 0.57], 7.5, 4.6, 3, 'blanco', 'Módulo de techo blanco pegado a la esquina suroeste del Hangar', ['muros y uso supuestos']);
  for (const [x, z] of [[43.9, 6.3], [-91.6, 90.6]]) o.despejar([[x - 3, z - 2], [x + 3, z + 2]], 2.6);
  o.grupo('jardinera-biblioteca', {marco: [95.8, 59, 0], clase: 'observado', fuente: [F.V, F.T], que: 'Jardinera redonda y registro con muro bajo al oriente de la Biblioteca'}, [['t', 'borde', 0, 0, 0, 1.7, 1.6, 0.5, 18], ['t', 'tezontle', 0, 0, 0.5, 1.35, 1.35, 0.04, 18], ['c', 'borde', 7.7, -4.3, 0, 4.4, 4.4, 0.6], ['c', 'techoGris', 7.7, -4.3, 0.6, 3.8, 3.8, 0.05]]);
}
await o.guardar('Detalle de la ESIME Ticomán: letrero de la entrada, sombras del jardín, andador curvo, piso de tezontle y construcciones chicas.');
