// Detalle fino de la UPIEM: escribe detalle-50-zonas.json. Uso: node campus-upiem/detalle-50-zonas.mjs
import {abrirObra, cinta, ciego, prefabricado, tramoCorto, cafeteria, N} from '../generador-planteles/piezas-fachada.mjs';

const P = 'Planta de conjunto oficial de la UPIEM', D = 'Diagnóstico ambiental de la UPIEM (cubiertas de lámina de aluminio)', S = 'no se encontró ninguna foto de las fachadas', V = 'Vista satelital y Street View de Google Maps, sólo para mirar, diciembre de 2026';
const o = await abrirObra('upiem'), {ed} = o;
Object.assign(o.materiales, {lamina: {...o.materiales.lamina, color: '#cdc0aa', metalness: 0.05, roughness: 0.8}, laminaNervio: {...o.materiales.laminaNervio, color: '#b8ab95', metalness: 0.05, roughness: 0.8}}); // techos crema, vistos en satélite
for (const e of o.base.edificios.filter(x => /^edificio-(6\d|7[01])$/.test(x.id))) {
  const R = o.rect(e), lab = /7[01]$/.test(e.id), aulas = Math.max(1, Math.round(R.L / (lab ? 10 : 8))), fr = o.frente(R); o.propios.add(e.id);
  o.grupo(`${e.id}-modulo`, {marco: R.M, edificio: e.id, clase: 'ilustrativo', fuente: [P, D, V, S], que: `Módulo de ${lab ? 'laboratorio' : 'aulas'} con techo de lámina a dos aguas, puertas y ventanas`}, [
    ...prefabricado(R, {alto: 3, cumbrera: 0.7, aulas, frente: fr, marco: 'lamaGris', zocalo: 'concreto'}), ['r', `EDIFICIO ${e.corto}`, R.L / 2, fr > 0 ? R.W + 0.14 : -0.14, 2.5, 3.2, 0.42, fr * Math.PI / 2, '#ffffff', '#741d3c']]);
}
for (const id of ['edificio-04', 'edificio-50']) {
  const e = ed[id], m = {clase: 'ilustrativo', fuente: [P, S]};
  o.cuerpo(e, {...m, que: 'Volumen de oficinas de gobierno'}, {alto: N, muro: 'panelBlanco', pretil: 0.4});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho claro'}, f => cinta(f, {vano: 4, mod: 3, muro: 'panelBlanco', marco: 'lamaGris', columna: 0.22}), {corto: tramoCorto({muro: 'panelBlanco', marco: 'lamaGris'})}); o.equipo(e, {alto: N, extractores: 2});
}
cafeteria(o, ed['edificio-14'], {clase: 'ilustrativo', fuente: [P, S]}, {mesas: 0, alto: 3.2});
for (const id of ['edificio-36', 'edificio-48', 'edificio-49', 'sanitarios-oriente']) {
  const e = ed[id], m = {clase: 'ilustrativo', fuente: [P, S]};
  o.cuerpo(e, {...m, que: `Volumen bajo: ${e.nombre}`}, {alto: 2.8, muro: 'panelBlanco', pretil: 0.2});
  o.fachadas(e, {...m, que: 'Muro liso con ventila o ventana'}, f => [...ciego(f, {piso: 2.8, muro: 'panelBlanco', marco: 'lamaGris'}), ['c', 'vidrio', (f.u0 + f.u1) / 2, f.v + f.d * 0.1, id === 'edificio-36' ? 1.1 : 1.9, Math.max(0.6, f.L * 0.45), 0.08, id === 'edificio-36' ? 1.2 : 0.5]], {minimo: 1.6, corto: tramoCorto({piso: 2.8, muro: 'panelBlanco', marco: 'lamaGris', vidrio: false})});
}
{ // Cuarto 49: muro guinda con el nombre de la unidad, hacia la entrada de autos
  const {M, L, W} = o.rect(ed['edificio-49']); o.grupo('letrero-upiem', {marco: M, edificio: 'edificio-49', clase: 'observado', fuente: [V, 'medidas estimadas'], que: 'Muro guinda con las letras UPIEM, visible desde la reja'}, [['c', 'cejaRoja', L / 2, W + 0.16, 0, L, 0.2, 3.1], ['r', 'UPIEM', L / 2, W + 0.3, 1.5, L * 0.75, 1.1, Math.PI / 2, '#ffffff']]);
}
{ // Paneles solares al poniente del módulo 63 y sobre los laboratorios 70 y 71
  for (const [id, u, n] of [['edificio-63', 0.09, 3], ['edificio-70', 0.45, 3], ['edificio-71', 0.6, 6]]) { const {M, L, W} = o.rect(ed[id]); o.grupo(`${id}-paneles`, {marco: M, edificio: id, clase: 'observado', fuente: [V, 'número y lugar aproximados'], que: 'Paneles solares sobre el techo'}, [['c', 'vidrio', L * u, W * 0.27, 3.75, 1.7, 1, 0.08, [n, 1.85, 1, 0, 1, 0]], ['c', 'vidrio', L * u, W * 0.27 + 1.1, 3.9, 1.7, 1, 0.08, [n, 1.85, 1, 0, 1, 0]]]); }
}
{ // Cisterna 46: tapa y registros sobre la superficie que marca la planta
  const s = o.base.superficies.find(x => x.osm === 'plano/cisterna-46'); if (s) { const R = o.rect(s.poligonos[0].exterior); o.grupo('cisterna-46', {marco: R.M, clase: 'analogia', fuente: [P, 'la planta marca la cisterna; tapas supuestas'], que: 'Losa y registros de la cisterna'}, [['c', 'concreto', R.L / 2, R.W / 2, 0.08, R.L - 0.4, R.W - 0.4, 0.14], ['c', 'metal', R.L * 0.25, R.W * 0.3, 0.22, 0.9, 0.9, 0.06, [2, R.L * 0.5]]]); }
}
o.andadores({ancho: 1.9, fuente: P});
await o.guardar('Detalle fino de la UPIEM por 50 zonas. Planta, números y usos de la planta de conjunto oficial; las fachadas son ilustrativas porque no se encontró ninguna foto de la escuela. Sin levantamiento de campo.');
