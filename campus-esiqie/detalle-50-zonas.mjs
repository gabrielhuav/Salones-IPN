// Detalle fino de la ESIQIE: escribe detalle-50-zonas.json. Uso: node campus-esiqie/detalle-50-zonas.mjs
import {abrirObra, pabellon, tramoZ, muroNave, sierra, cinta, toldos, pasosTechados, tramoCorto, cafeteria, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  T: 'Foto de testero con emblema en esiqie.ipn.mx, Instalaciones', P: 'Fotos del interior y del frente de los laboratorios pesados en esiqie.ipn.mx', D: 'Directorio oficial de la ESIQIE, mayo de 2026',
  O: 'OpenStreetMap (planta)', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', Z: 'fotos y croquis del IPN del conjunto de ESIME Zacatenco',
};
const o = await abrirObra('esiqie'), {ed} = o;
for (const n of [6, 7, 8]) pabellon(o, ed[`edificio-${n}`], {numero: n, testero: 'vidriado', siglas: 'ESIQIE', fuente: [F.T, F.O].join(' · ')});
tramoZ(o, ed['edificio-z5'], {letra: 'Z-5', saliente: true, fuente: F.O});
tramoZ(o, ed['edificio-z6'], {letra: 'Z-6', saliente: true, fuente: F.O});
tramoZ(o, ed['edificio-z-norte'], {letra: null, saliente: false, fuente: F.O, remate: 'norte'});

{ // Laboratorios pesados: nave de dientes de sierra con frente de dos niveles y toldos hacia el oriente
  const e = ed['laboratorios-pesados'], bajo = 5.7, m = {clase: 'analogia', fuente: [F.P, F.Z, F.V, F.O]};
  o.cuerpo(e, {...m, que: 'Nave de laboratorios pesados'}, {alto: bajo, muro: 'naveLadrillo', pretil: 0, techo: 'pardoTecho'});
  const {M, L, W} = o.rect(e), S = o.marcoSur(e); // la cubierta sube hacia el sur, como en las naves vecinas
  o.grupo('laboratorios-pesados-cubierta', {...m, marco: S.M, edificio: e.id, que: 'Cubierta de dientes de sierra con ventanas altas, como la que se ve por dentro en las fotos'}, sierra(S.poli, {bajo, alto: 7.2, paso: 6.8, techo: 'pardoTecho'}));
  o.fachadas(e, {...m, que: 'Muros de ladrillo con marcos de acero; al oriente, frente de dos niveles con ventanas y toldos claros'}, f => f.rumbo === 'oriente'
    ? [...cinta(f, {pisos: 2, piso: 2.85, vano: 4.9, mod: 5, travesano: 0}), ...toldos(f, {pisos: 2, piso: 2.85, vano: 4.9, vuelo: 1})]
    : muroNave(f, {alto: bajo, vano: 6, muro: 'naveLadrillo', pilastra: 'acero', porton: f.rumbo === 'norte' || f.rumbo === 'sur' ? 0.5 : 0.25}));
  o.grupo('laboratorios-pesados-rotulo', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.O, 'posición del rótulo supuesta'], que: 'Rótulo de la nave'}, [['r', 'LABORATORIOS PESADOS · ESIQIE', ...(Math.abs(Math.cos(M[2])) > 0.7 ? [L / 2, -0.35] : [L / 2, W + 0.35]), 4.95, 12, 0.7, Math.abs(Math.cos(M[2])) > 0.7 ? -Math.PI / 2 : Math.PI / 2, '#e4e5e2']]);
  o.entradas(e, {clase: 'ilustrativo', fuente: [F.O, 'puerta donde llega el andador'], que: 'Entrada de la nave'});
}
{ // Biblioteca: planta de OSM; la fachada no tiene foto
  const e = ed.biblioteca, m = {clase: 'ilustrativo', fuente: [F.O, 'sin foto de la fachada; se usa el lenguaje de los edificios vecinos']};
  o.cuerpo(e, {...m, que: 'Volumen de la biblioteca'}, {alto: 2 * N, muro: 'vidriado'});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho claro y estructura de acero'}, f => cinta(f, {pisos: 2, vano: 5, mod: 4, antepecho: 0.9}), {corto: tramoCorto({pisos: 2})});
  o.entradas(e, {...m, que: 'Entrada de la biblioteca'}); o.equipo(e);
  const {M, L, W} = o.rect(e); o.grupo('biblioteca-cubierta-central', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.V, 'tamaño estimado dentro de la huella de OSM'], que: 'Paño rojizo al centro de la azotea parda'}, [['c', 'losaRoja', L / 2, W / 2, 2 * N + 0.06, L * 0.42, W * 0.42, 0.35]]);
}
for (const n of [6, 7, 8]) cafeteria(o, ed[`cafeteria-${n}`], {clase: 'ilustrativo', fuente: [F.O, 'sin foto; barra, toldos y mesas supuestos']});
// Pasos techados de cubierta roja: el andador poniente completo, sus ramales de la calle a cada testero y los dos pasos al edificio Z. Trazo de OSM.
pasosTechados(o, ['way/293890213', 'way/293890215', 'way/293890216', 'way/293890225', 'way/293890227', 'way/293890228', 'way/944409215', 'way/944409219', 'way/944409220'], [], [F.V, F.Z, F.O], {losa: 'losaRoja', clase: 'observado'});
o.andadores();
await o.guardar('Detalle fino de la ESIQIE por 50 zonas. Planta de OpenStreetMap; fachadas según fotos oficiales de la ESIQIE y del conjunto gemelo de ESIME Zacatenco. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo.');
