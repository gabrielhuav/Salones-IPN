// Detalle fino de la ESIT: escribe detalle-50-zonas.json. Uso: node campus-esit/detalle-50-zonas.mjs
import {abrirObra, cinta, ciego, toldos, muroNave, sierra, prefabricado, tramoCorto, cafeteria, pasosTechados, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  E: 'Recorrido 360 oficial de la ESIT (Panoraven), entrada principal', A: 'Recorrido 360 oficial de la ESIT (Panoraven), aulas externas', C: 'Croquis oficial de aulas y laboratorios de la ESIT (2026-2)', O: 'OpenStreetMap (contorno)', B: 'Fotos de la entrada de la ESIT vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026',
};
const o = await abrirObra('esit'), {ed, base} = o;
o.materiales.rojoTecho = {...o.materiales.rojoTecho, color: '#84493f'}; o.materiales.rojoNervio = {...o.materiales.rojoNervio, color: '#733e35'}; // tono visto en satélite

{ // Edificio principal: tres niveles, columnas oscuras, paneles crema, toldos claros y borde rojo
  const e = ed['cuerpo-principal'], m = {clase: 'observado', fuente: [F.E, F.C, F.O]}, H = 3 * N;
  o.cuerpo(e, {...m, que: 'Cuerpo de tres niveles con borde rojo en la azotea'}, {alto: H, pretil: 0.5, remate: 'cejaRoja'});
  o.fachadas(e, {...m, que: 'Columnas de acero oscuras, antepechos de panel crema, ventana corrida y toldos inclinados claros'}, f => (f.L > 20
    ? [...cinta(f, {pisos: 3, vano: 5.2, mod: 4, muro: 'precolado'}), ...(f.rumbo === 'oriente' ? toldos(f, {pisos: 3, vano: 5.2, vuelo: 1.1}) : [])] : ciego(f, {pisos: 3, muro: 'ladrillo', cortes: [(f.u0 + f.u1) / 2]})));
  o.equipo(e, {alto: H, extractores: 6});
  // Entrada: cubierta azul de estructura espacial sobre dos columnas redondas, letrero, jardineras y asta.
  const x = base.entorno.entradas.find(q => q.id === e.id);
  if (x) {
    const d = Math.sign(-x.nx * Math.sin(x.giro) + x.nz * Math.cos(x.giro)) || 1, M = [x.x, x.z, x.giro], a = 6.4, f = 5.3, y = 4.3, h = 1, nu = 5, nf = 4, S = [];
    for (const [k, r] of [[0, 0.07], [h, 0.07]]) { for (let i = 0; i <= nu; i++) S.push(['k', 'azulAcero', -a / 2 + a * i / nu, d * 0.4, y + k, -a / 2 + a * i / nu, d * (0.4 + f), y + k, r, r]); for (let j = 0; j <= nf; j++) S.push(['k', 'azulAcero', -a / 2, d * (0.4 + f * j / nf), y + k, a / 2, d * (0.4 + f * j / nf), y + k, r, r]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nf; j++) { const u = -a / 2 + a * i / nu, v = d * (0.4 + f * j / nf), du = a / nu, dv = d * f / nf; S.push(['k', 'azulAcero', u, v, y + h, u + du, v + dv, y, 0.05, 0.05], ['k', 'azulAcero', u + du, v, y, u, v + dv, y + h, 0.05, 0.05]); }
    S.push(['c', 'losaTecho', 0, d * (0.4 + f / 2), y + h + 0.08, a + 0.4, f + 0.4, 0.08], ['t', 'azulAcero', -a * 0.34, d * (f - 0.8), 0, 0.28, 0.28, y, 14, [2, a * 0.68]], ['t', 'azulAcero', -a * 0.34, d * (f - 0.8), y - 0.35, 0.3, 0.75, 0.4, 14, [2, a * 0.68]]);
    o.grupo('entrada-cubierta-azul', {marco: M, clase: 'observado', fuente: F.E, que: 'Cubierta azul de estructura espacial sobre dos columnas redondas frente a la puerta principal; ancho reducido para no encimarla con el aula E-28'}, S);
    o.grupo('entrada-puerta', {marco: M, edificio: e.id, clase: 'observado', fuente: F.E, que: 'Puerta de cancel, letrero de la escuela y piso de acceso'}, [
      ['c', 'negro', 0, d * 0.1, 0.05, 5.4, 0.24, 2.9], ['c', 'vidrio', 0, d * 0.22, 0.12, 5.1, 0.08, 2.7], ['c', 'acero', -2.6, d * 0.24, 0.05, 0.1, 0.12, 2.85, [5, 1.3]], ['c', 'acero', 0, d * 0.24, 2.2, 5.2, 0.12, 0.08], ['c', 'adoquin', 0, d * (f / 2 + 1), 0.02, a + 1, f + 2, 0.13], ['r', 'ESCUELA SUPERIOR DE INGENIERÍA TEXTIL', 0, d * 0.45, 3.2, 6, 0.45, d * Math.PI / 2, '#f1efe8', '#7a2432']]);
    o.grupo('entrada-jardineras', {marco: M, clase: 'observado', fuente: [F.E, 'medidas aproximadas'], que: 'Jardineras blancas con seto a los lados de la entrada y asta'}, [
      ...[-1, 1].flatMap(s => [['c', 'panelBlanco', s * (a / 2 + 4.2), d * 3.4, 0, 6, 1.6, 0.6], ['c', 'seto', s * (a / 2 + 4.2), d * 3.4, 0.6, 5.6, 1.2, 0.6]]), ['c', 'concreto', a / 2 + 9, d * 7, 0, 1.6, 1.6, 0.4], ['t', 'metal', a / 2 + 9, d * 7, 0.4, 0.07, 0.04, 10, 8]]);
    o.materiales.acentoAmarillo = {nombre: 'Guarnicion_amarilla', color: '#d8b13a'};
    o.grupo('entrada-muro-nombre', {marco: M, clase: 'observado', fuente: [F.B, 'tamaño y lugar estimados'], que: 'Muro crema con el nombre de la escuela en letras negras y emblema redondo azul, con setos al pie'}, [
      ['c', 'blockCrema', a / 2 + 5.6, d * 1.5, 0, 10, 0.35, 2.9], ['c', 'remate', a / 2 + 5.6, d * 1.5, 2.9, 10.2, 0.5, 0.12], ...['ESCUELA SUPERIOR', 'DE INGENIERÍA', 'TEXTIL'].map((t, i) => ['r', t, a / 2 + 4.6, d * 1.72, 2.35 - i * 0.62, 5.6, 0.56, d * Math.PI / 2, '#1f2022']),
      ['c', 'panelBlanco', a / 2 + 9.2, d * 1.72, 0.95, 1.5, 0.06, 1.5], ['c', 'azulAcero', a / 2 + 9.2, d * 1.76, 1.1, 1.2, 0.05, 1.2], ['r', 'ESIT', a / 2 + 9.2, d * 1.8, 1.7, 1.05, 0.42, d * Math.PI / 2, '#ffffff'],
      ['t', 'seto', a / 2 + 1.6, d * 2.3, 0, 0.42, 0.3, 0.75, 8, [6, 1.6]]]);
    o.grupo('entrada-rampa', {marco: M, clase: 'observado', fuente: [F.B, F.V, 'tamaño estimado'], que: 'Rampa azul con guarnición amarilla y macetas rojas frente a la puerta'}, [
      ['c', 'azulAcero', -a / 2 - 0.3, d * 7.9, 0.1, 1.6, 2.2, 0.07], ['c', 'acentoAmarillo', 0, d * 9.05, 0, a + 1.6, 0.18, 0.18], ['t', 'tejaRoja', -a / 2 - 0.9, d * 1.3, 0.12, 0.3, 0.38, 0.5, 8, [2, a + 1.8, 1, 0, 1, 0]], ['t', 'seto', -a / 2 - 0.9, d * 1.3, 0.62, 0.45, 0.15, 0.7, 7, [2, a + 1.8]]]);
    o.despejar([[x.x, x.z], [x.x + x.nx * 9, x.z + x.nz * 9]], 6);
  }
}
{ // Junto al edificio principal: seto y banqueta del lado oriente, y juntas de la azotea
  const e = ed['cuerpo-principal'], R = o.rect(e), n = o.caras(e).find(k => k.rumbo === 'oriente' && k.L > 20), g = R.M[2], s = Math.sign(-n.n[0] * Math.sin(g) + n.n[1] * Math.cos(g)), v = k => (s > 0 ? R.W : 0) + s * k, m = {marco: R.M, clase: 'observado'};
  o.grupo('principal-juntas-azotea', {...m, edificio: e.id, fuente: [F.V, 'separación estimada'], que: 'Juntas transversales de la azotea'}, [['c', 'junta', 4.4, R.W / 2, 3 * N + 0.052, 0.12, R.W - 0.8, 0.02, [Math.floor((R.L - 4) / 4.4), 4.4]]]);
  o.grupo('principal-seto-oriente', {...m, fuente: [F.V, F.B, 'ancho estimado'], que: 'Seto bajo a lo largo de la fachada oriente, interrumpido en la entrada'}, (([x]) => { const u = (x.x - R.M[0]) * Math.cos(g) + (x.z - R.M[1]) * Math.sin(g); return [[1, u - 9], [u + 16, R.L - 1]].filter(([a, b]) => b - a > 3).map(([a, b]) => ['c', 'seto', (a + b) / 2, v(1.7), 0, b - a, 1.1, 0.7]); })(base.entorno.entradas.filter(q => q.id === e.id)));
}
pasosTechados(o, ['way/293890224'], [], [F.V, F.O, 'ancho estimado'], {losa: 'losaTecho', clase: 'observado', ancho: 3.4}); // corredor de losa gris hacia los laboratorios del norte
// Naves: dientes de sierra, como se ven detrás de las aulas externas; los locales bajos llevan losa plana.
const NAVES = ['taller-hilatura', 'taller-calada', 'taller-tejido-punto', 'taller-hilatura-lana', 'taller-confeccion', 'laboratorio-acabados', 'almacenes', 'servicios-estudiantiles', 'vestibulo', 'aulas-102-103'], alto = 4.8; // los tres últimos, por el cotejo XYZ: la sierra llega hasta el sur
for (const id of [...NAVES, 'biblioteca', 'area-corte']) {
  const e = ed[id], nave = NAVES.includes(id), m = {clase: nave ? 'observado' : 'ilustrativo', fuente: nave ? [F.A, F.C, F.O] : [F.C, F.O, 'altura supuesta']};
  o.cuerpo(e, {...m, que: nave ? 'Nave del taller, en los muros del croquis' : 'Local bajo entre las naves y el edificio principal'}, {alto: nave ? alto : 4, muro: 'naveLadrillo', pretil: nave ? 0 : 0.3, ...(nave ? {techo: 'rojoTecho'} : {})});
  if (nave) { const S = o.marcoSur(e); o.grupo(`${id}-cubierta`, {...m, marco: S.M, edificio: id, que: 'Cubierta de dientes de sierra'}, sierra(S.poli, {bajo: alto, alto: alto + 1.5, paso: 6})); }
  else o.equipo(e, {alto: 4, extractores: 2});
  o.fachadas(e, {clase: 'ilustrativo', fuente: [F.O, 'muros de tabique y ventana alta supuestos, como en las naves vecinas de ESIME'], que: 'Muros de tabique con marcos de acero y ventana alta'}, f => muroNave(f, {alto: nave ? alto : 4, vano: 5.5, muro: 'naveLadrillo', pilastra: 'acero', ventana: [2.6, 1.2], porton: f.L > 20 ? 0.4 : null}));
}
// Aulas externas: paneles blancos, marco azul con contraventeo, base roja y techo bajo a dos aguas.
for (const e of base.edificios.filter(x => x.id.startsWith('aula-e'))) {
  const R = o.rect(e), m = {clase: 'observado', fuente: [F.A, F.C, F.V, 'posición aproximada']}; o.propios.add(e.id);
  o.grupo(`${e.id}-modulo`, {...m, marco: R.M, edificio: e.id, que: 'Aula prefabricada de panel blanco con marco azul contraventeado, base roja y techo rojo bajo a dos aguas'}, [...prefabricado(R, {aulas: 1, frente: o.frente(R), cruz: true, techo: 'rojoTecho', nervio: 'rojoNervio'}), ['r', e.corto, R.L - 0.9, o.frente(R) > 0 ? R.W + 0.12 : -0.12, 2.25, 1, 0.42, o.frente(R) * Math.PI / 2, '#ffffff', '#2f63a8']]);
}
cafeteria(o, ed.cafeteria, {clase: 'ilustrativo', fuente: [F.C, 'sin foto']}, {mesas: 0, alto: 3});
for (const id of ['banos-exteriores', 'bodega-norte']) { const e = ed[id], m = {clase: 'ilustrativo', fuente: [F.C, 'sin foto']}; o.cuerpo(e, {...m, que: 'Volumen bajo'}, {alto: 3, muro: 'panelBlanco', pretil: 0.25}); o.fachadas(e, {...m, que: 'Muro con ventila alta'}, f => [...ciego(f, {piso: 3, muro: 'panelBlanco', marco: 'lamaGris'}), ['c', 'vidrio', (f.u0 + f.u1) / 2, f.v + f.d * 0.1, 2.05, Math.max(0.6, f.L * 0.5), 0.08, 0.45]], {corto: tramoCorto({piso: 3, muro: 'panelBlanco', marco: 'lamaGris', vidrio: false})}); }
{ // Patio de aulas: adoquín rojo hexagonal en los andadores
  const l = base.caminos.filter(c => c.tipo === 'peatonal'); o.grupo('andadores', {clase: 'observado', fuente: [F.A, 'trazo aproximado'], que: 'Andadores de adoquín rojo'}, l.flatMap((c, i) => [['w', 'guarnicion', c.puntos, 2.9, 0.142 + i * 0.001], ['w', 'adoquin', c.puntos, 2.5, 0.15 + i * 0.0012]]));
}
await o.guardar('Detalle fino de la ESIT por 50 zonas. Contorno de OpenStreetMap, muros del croquis oficial y fachadas según el recorrido 360 oficial. Cada grupo indica si es observado o ilustrativo. Sin levantamiento de campo.');
