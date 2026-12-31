// Detalle fino de la ESIQIE: escribe detalle-50-zonas.json. Uso: node campus-esiqie/detalle-50-zonas.mjs
import {abrirObra, pabellon, tramoZ, muroNave, sierra, cinta, toldos, pasosTechados, tramoCorto, cafeteria, cuatroAguas, patio, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  T: 'Foto de testero con emblema en esiqie.ipn.mx, Instalaciones; fotos del Edificio 6 vistas en Bing, sólo para mirar', P: 'Fotos del interior y del frente de los laboratorios pesados en esiqie.ipn.mx', D: 'Directorio oficial de la ESIQIE, mayo de 2026',
  O: 'OpenStreetMap (planta)', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', Z: 'fotos y croquis del IPN del conjunto de ESIME Zacatenco',
};
const o = await abrirObra('esiqie'), {ed} = o; o.materiales.emblema = {nombre: 'Emblema_azul', color: '#4a5a9c', roughness: 0.5};
for (const n of [6, 7, 8]) pabellon(o, ed[`edificio-${n}`], {numero: n, testero: 'vidriado', siglas: 'ESIQIE', fuente: [F.T, F.O].join(' · '), ...(n === 6 ? {} : {patios: n === 7 ? [[0.25, 0.33], [0.58, 0.67]] : [[0.27, 0.35], [0.6, 0.71]]})}); // dos patios en los anexos 7 y 8 (cotejo XYZ)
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
o.grupo('biblioteca-cuerpo-alto', {marco: [79.2, -62.8, 0.167], edificio: e.id, clase: 'observado', fuente: [F.V, 'tamaño y altura estimados dentro de la huella de OSM'], que: 'Cuerpo alto de techo rojo sobre la azotea rosada, con ventana corrida'}, [['c', 'vidriado', 0, 0, 2 * N, 10.8, 19.6, 1.5], ['c', 'vidrio', 0, 0, 2 * N + 0.45, 10.9, 19.7, 0.7], ['c', 'tejaRoja', 0, 0, 2 * N + 1.5, 11.6, 20.4, 0.22]]);
}
for (const n of [6, 7, 8]) cafeteria(o, ed[`cafeteria-${n}`], {clase: 'ilustrativo', fuente: [F.O, 'sin foto; barra, toldos y mesas supuestos']});
{ // Techos y patios de las cafeterías, vistos desde arriba
  const m = {clase: 'observado', fuente: [F.V, 'tamaño y altura estimados']}, R = n => o.rect(ed[`cafeteria-${n}`]), r6 = R(6), r7 = R(7), r8 = R(8), c = r => [r.L / 2, r.W / 2];
  cuatroAguas(o, 'cafeteria-6-techo', r6.M, {u: c(r6)[0], v: c(r6)[1], lado: 12.8, y: 3.75, alto: 2.1, mat: 'tejaRoja'}, {...m, que: 'Techo rojo de cuatro aguas de la cafetería 6'});
  patio(o, 'cafeteria-6-patio', [-9.73, 112.9, 0.18], [-19, 12, -9.5, 8.6], {...m, que: 'Patio de concreto alrededor de la cafetería 6'}, {juntas: 3});
  o.grupo('edificio-6-toldos-sur', {...m, marco: [-24, 100.6, 0.198], que: 'Dos cubiertas pequeñas, clara y gris, pegadas a la fachada sur del Edificio 6'}, [['c', 'laminaCrema', 0, 0, 2.9, 6, 2.6, 0.1], ['c', 'techoGris', 6.2, 0.1, 2.8, 5.6, 2.4, 0.1], ['c', 'acero', -2.8, 1.2, 0, 0.1, 0.1, 2.9, [4, 3.9]]]);
  o.grupo('cafeteria-7-lamina', {...m, marco: r7.M, edificio: 'cafeteria-7', que: 'Lámina crema en forma de C por el poniente y las dos esquinas de la cafetería 7'}, [['c', 'laminaCrema', 0.6, r7.W / 2, 3.78, 3.4, r7.W + 1.6, 0.14], ['c', 'laminaCrema', 4.6, 0.5, 3.78, 4.8, 2.6, 0.14], ['c', 'laminaCrema', 4.2, r7.W - 0.5, 3.78, 4, 2.6, 0.14]]);
  patio(o, 'cafeteria-7-patio', r7.M, [-1, r7.L + 5, -6.2, -0.4], {...m, que: 'Piso de concreto entre el Edificio 7 y la cafetería'});
  o.grupo('cafeteria-8-franjas', {...m, marco: r8.M, edificio: 'cafeteria-8', que: 'Franjas rosadas de lámina al poniente y al sur del techo rojo de la cafetería 8'}, [['c', 'rosaTecho', 1.6, r8.W / 2, 3.78, 4, r8.W + 1.2, 0.12], ['c', 'rosaTecho', r8.L / 2 + 1.8, r8.W - 1.2, 3.78, r8.L - 3.6, 3.4, 0.12]]);
  patio(o, 'cafeteria-8-patio', r8.M, [-22, r8.L + 9, -8.6, -0.4], {...m, que: 'Patio de losas de concreto entre el Edificio 8 y la cafetería'}, {juntas: 3});
}
// Pasos techados de cubierta roja: el andador poniente completo, sus ramales de la calle a cada testero y los dos pasos al edificio Z. Trazo de OSM.
pasosTechados(o, ['way/293890213', 'way/293890215', 'way/293890216', 'way/293890225', 'way/293890227', 'way/293890228', 'way/944409215', 'way/944409219', 'way/944409220'], [], [F.V, F.Z, F.O], {losa: 'losaRoja', clase: 'observado'});
o.andadores();
await o.guardar('Detalle fino de la ESIQIE por 50 zonas. Planta de OpenStreetMap; fachadas según fotos oficiales de la ESIQIE y del conjunto gemelo de ESIME Zacatenco. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo.');
