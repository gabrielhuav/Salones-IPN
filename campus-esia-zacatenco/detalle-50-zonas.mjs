// Detalle fino de la ESIA Zacatenco: escribe detalle-50-zonas.json. Uso: node campus-esia-zacatenco/detalle-50-zonas.mjs
import {abrirObra, intervalos, cinta, ciego, muroNave, dosAguas, parasolesVerticales, tramoCorto, techado, cafeteria, palapa, rango, aLocal, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  P: 'Plano oficial de instalaciones de la ESIA', A: 'Foto aérea del edificio principal en esiaz.ipn.mx, Instalaciones', G: 'Foto de la sección de posgrado en esiaz.ipn.mx (img-0057)',
  J: 'Foto del jardín y los laboratorios en esiaz.ipn.mx (img-0052)', O: 'OpenStreetMap (planta)', M: 'Microsoft ML Buildings (planta)', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026',
};
const o = await abrirObra('esia-zacatenco'), {ed} = o;
Object.assign(o.materiales, {rojoTecho: {...o.materiales.rojoTecho, color: '#84493f'}, losaGris: {nombre: 'Cubierta_andador_gris', color: '#8c766e'}, laminaRosada: {nombre: 'Cubierta_nave_rosada', color: '#a58d80'}, techoOscuro: {nombre: 'Cubierta_nave_oscura', color: '#5a4a44'}, laminaAmarilla: {nombre: 'Cubierta_amarilla', color: '#cdb368'}, laminaAzul: {nombre: 'Cubierta_azul', color: '#66699a'}}); // tonos vistos en satélite

{ // Edificio principal: cuatro niveles, estructura oscura, parasoles verticales grises en los tres pisos altos del frente
  const e = ed['edificio-principal'], m = {clase: 'observado', fuente: [F.A, F.P, F.O]}, H = 4 * N;
  o.cuerpo(e, {...m, que: 'Cuerpo de cuatro niveles y seis torres al norte; en 2026 la cubierta se ve gris rosada, salvo el extremo oriente'}, {alto: H, pretil: 0.5, remate: 'cejaRoja'});
  o.fachadas(e, {...m, que: 'Frente sur con parasoles verticales grises en los tres pisos altos y planta baja de paneles blancos; ventana corrida al norte y torres casi ciegas'}, f => {
    if (f.L > 30 && f.rumbo === 'sur') return [...cinta(f, {pisos: 1, vano: 4.7, mod: 4, muro: 'panelBlanco', antepecho: 1.1}), ...cinta(f, {y0: N, pisos: 3, vano: 4.7, mod: 3, travesano: 0}), ...parasolesVerticales(f, {y0: N, pisos: 3, paso: 1.175})];
    if (f.L > 12) return cinta(f, {pisos: 4, vano: 4.7, mod: 4});
    const c = (f.u0 + f.u1) / 2; // torres y testeros
    return [...ciego(f, {pisos: 4, muro: 'panelBlanco'}), ['c', 'vidrio', c, f.v + f.d * 0.1, 1.2, Math.min(1.4, f.L * 0.3), 0.1, 1.5, [1, 0, 4, N]]];
  });
  o.entradas(e, {clase: 'ilustrativo', fuente: [F.O, 'puerta donde llega el andador'], que: 'Entrada al edificio principal'}, {ancho: 3.4, marquesina: 'cejaRoja', marco: 'posteBlanco'});
  o.equipo(e, {alto: H, extractores: 14});
  { const {M, L, W} = o.rect(e); o.grupo('edificio-principal-extremo-rojo', {marco: M, edificio: e.id, clase: 'observado', fuente: [F.V, 'largo estimado'], que: 'Extremo oriente de la cubierta, todavía rojo'}, [['c', 'rojoTecho', L - 9.5, W - 6, H + 0.05, 17, 10.5, 0.07]]); }
  // Números de los tramos, sobre el frente sur y a la altura en que el plano los escribe.
  const R = o.rect(e), refs = o.corr.croquis.referencias.filter(r => /^edificio-1/.test(r.id));
  o.grupo('edificio-principal-numeros', {marco: R.M, edificio: e.id, clase: 'ilustrativo', fuente: [F.P, 'el plano da el número de cada tramo; el rótulo en la fachada es supuesto'], que: 'Números 12, 11 y 10 de los tramos'}, refs.flatMap(r => { const u = aLocal(R.M, o.aModelo(r.punto))[0]; return [['c', 'panelBlanco', u, R.W + 0.95, 1.5 * N + 0.2, 2.2, 0.08, 1.9], ['r', r.corto, u, R.W + 1.02, 1.5 * N + 0.35, 2, 1.6, Math.PI / 2, '#6c1d45', '#ecebe6']]; }));
  // Pasillo techado rojo sobre postes blancos: la foto lo muestra al frente; se coloca en los andadores que llegan a la fachada.
  o.base.caminos.filter(c => ['way/425972291', 'way/425972292'].includes(c.osm)).forEach(c => {
    o.grupo(`pasillo-rojo-${c.osm.split('/')[1]}`, {clase: 'analogia', fuente: [F.A, F.O, 'la foto muestra el pasillo; el andador exacto es supuesto'], que: 'Pasillo techado sobre postes blancos'}, techado(c.puntos, {ancho: 2.6, y: 2.8, poste: 'posteBlanco', losa: 'losaGris', viga: 'posteBlanco', paso: 4})); o.despejar(c.puntos);
  });
}
{ // Pasillo techado del borde poniente de la explanada: del frente del edificio a la calle
  const p = o.base.superficies.find(s => s.osm === 'croquis/explanada-principal').poligonos[0].exterior, pts = [p[0], p[6], p[5]];
  o.grupo('pasillo-explanada', {clase: 'observado', fuente: [F.V, 'trazo aproximado sobre el borde de la explanada del plano'], que: 'Pasillo techado que une la calle con el Edificio principal junto a la explanada'}, techado(pts, {ancho: 2.8, y: 2.8, poste: 'posteBlanco', losa: 'losaGris', viga: 'posteBlanco', paso: 4})); o.despejar(pts);
}
{ // Terraza entre la biblioteca y el Edificio principal, con sombrillas blancas
  const e = ed.biblioteca.poligonos[0].exterior, a = e[1], b = e[3], n = [Math.cos(0.18), Math.sin(0.18)], w = 21, P = [a, [a[0] + n[0] * w, a[1] + n[1] * w], [b[0] + n[0] * w, b[1] + n[1] * w], b].map(q => [q[0] + n[0] * 0.4, q[1] + n[1] * 0.4]), S = [['s', 'adoquinPardo', P, 0.1, 0.05]];
  o.materiales.adoquinPardo = {nombre: 'Terraza_adoquin', color: '#85756b', textura: 'loseta', sinSombra: true};
  for (const [k, t] of [[0.25, 0.12], [0.55, 0.2], [0.3, 0.38], [0.68, 0.42], [0.2, 0.6], [0.5, 0.62], [0.8, 0.66], [0.3, 0.85], [0.62, 0.88]]) { const x = a[0] + (b[0] - a[0]) * t + n[0] * w * k, z = a[1] + (b[1] - a[1]) * t + n[1] * w * k; S.push(...palapa(x, z, {r: 1.4, techo: 'panelBlanco'})); o.despejar([[x, z], [x + 0.1, z]], 2); }
  o.grupo('terraza-biblioteca', {clase: 'observado', fuente: [F.V, 'borde y lugar de las sombrillas aproximados'], que: 'Terraza de adoquín pardo con mesas y sombrillas blancas'}, S);
}
{ // Posgrado: precolado crema de tres niveles con bandas horizontales y portal acristalado hacia la plaza
  const e = ed.posgrado, m = {clase: 'observado', fuente: [F.G, F.P, F.O]}, H = 3 * N;
  o.cuerpo(e, {...m, que: 'Cuerpo en V de tres niveles, de concreto precolado crema'}, {alto: H, muro: 'precolado', pretil: 0.9, remate: 'precolado'});
  const banda = f => cinta(f, {pisos: 3, vano: 6, mod: 4, muro: 'precolado', canto: 'precolado', marco: 'precoladoSombra', antepecho: 1.25, columna: 0, travesano: 0});
  const centro = f => f.rumbo === 'sur' && f.L > 14 && f.L < 24;
  o.fachadas(e, {...m, que: 'Bandas horizontales de precolado y ventana corrida; portal de vidrio con el letrero de la sección'}, f => {
    if (!centro(f)) return [...banda(f), ['c', 'precolado', f.u0 + 0.3, f.v + f.d * 0.14, 0, 0.6, 0.3, H, [2, f.L - 0.6]]];
    const c = (f.u0 + f.u1) / 2, w = Math.min(9, f.L - 6), y = k => f.v + f.d * k;
    return [...banda(f), ['c', 'precolado', c - w / 2 - 0.5, y(0.6), 0, 1, 1.4, H + 0.6, [2, w + 1]], ['c', 'precolado', c, y(0.6), H - 1.4, w, 1.4, 2], ['c', 'vidrio', c, y(0.35), 0.1, w, 0.12, H - 1.5], ['q', 'acero', c - w / 2 + w / 6, y(0.43), 0.1, 0.09, H - 1.5, f.d, [5, w / 6]], ['c', 'acero', c, y(0.43), 2.6, w, 0.1, 0.12, [1, 0, 3, 2.2]],
      ['c', 'puerta', c, y(0.46), 0.1, 2.4, 0.08, 2.4], ['c', 'concreto', c, y(2.2), 0, w + 2, 3, 0.16], ['r', 'SECCIÓN DE POSGRADO\nE INVESTIGACIÓN', c, y(1.34), H - 1.1, w - 0.6, 1.5, f.d * Math.PI / 2, '#4b4437']];
  }, {corto: tramoCorto({pisos: 3, muro: 'precolado', marco: 'precoladoSombra', antepecho: 1.25})});
  o.equipo(e, {alto: H});
}
// Laboratorios: naves de block crema con pilastras grises, borde oscuro y cubierta roja con nervaduras.
const TECHO = {'laboratorio-costas': ['rojoTecho', 'lamina', 7], 'laboratorio-hidraulica': ['laminaRosada', 'rojoTecho', 3], 'laboratorios-pesados': ['techoOscuro', 'acero', 4]};
for (const [id, naves, fuente] of [['laboratorio-costas', 3, [F.J, F.P, F.O]], ['laboratorio-hidraulica', 2, [F.J, F.P, F.O]], ['laboratorios-pesados', 1, [F.J, F.P, F.M]]]) {
  const e = ed[id], m = {clase: 'analogia', fuente: [...fuente, 'la foto muestra este tipo de nave sin decir cuál es']}, alto = 6;
  o.cuerpo(e, {...m, que: 'Nave de laboratorio'}, {alto, muro: 'blockCrema', pretil: 0, techo: TECHO[id][0]});
  o.fachadas(e, {...m, que: 'Muros de block crema con pilastras grises, ventana alta corrida y ceja oscura'}, f => muroNave(f, {alto, vano: 5.6, pilastra: 'lamaGris', porton: f.L > 25 ? 0.5 : null}));
  const {M, L, W, poli} = o.rect(e.poligonos[0].exterior), corte = [0.2, 0.5, 0.8].map(k => intervalos(poli, W * k)[0]), a = Math.max(...corte.map(c => c[0])), b = Math.min(...corte.map(c => c[1])); // la cubierta no sale de la huella
  o.grupo(`${id}-cubierta`, {...m, marco: M, edificio: id, que: 'Cubierta de lámina a dos aguas con nervaduras y canalón'}, [...dosAguas({u0: a, u1: b, v0: 0, v1: W}, {bajo: alto, alto: alto + 1.1, naves, techo: TECHO[id][0], nervio: TECHO[id][1], paso: TECHO[id][2]}), ...rango(naves, k => ['c', 'domo', L * 0.12, W * (k + 0.25) / naves, alto + 0.62, 1.1, 2, 0.12, [Math.max(2, Math.round(L / 9)), 9 * 0.95]])]);
  o.entradas(e, {clase: 'ilustrativo', fuente: [F.O, 'puerta donde llega el andador'], que: 'Entrada a la nave'});
}
{ const e = ed['laboratorio-hidraulica'], {M, L, W} = o.rect(e.poligonos[0].exterior);
  o.grupo('laboratorio-hidraulica-laminas', {marco: M, edificio: e.id, clase: 'observado', fuente: [F.V, 'tamaño estimado'], que: 'Láminas amarilla y azul en el extremo oriente de la cubierta'}, [['c', 'laminaAmarilla', L - 7, W * 0.3, 7.25, 8, W * 0.5, 0.08], ['c', 'laminaAzul', L - 6.5, W * 0.78, 7.25, 4.5, W * 0.34, 0.08]]); }
{ const e = ed['laboratorios-pesados'], {M, L} = o.rect(e.poligonos[0].exterior);
  o.grupo('laboratorios-pesados-rotulo', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.P, 'posición del rótulo supuesta'], que: 'Rótulo de la nave'}, [['r', 'LABORATORIOS PESADOS', L * 0.6, -0.35, 5.05, 9, 0.7, -Math.PI / 2, '#5b2a24']]); }

// Edificios sin foto propia: ventana corrida con la estructura oscura del conjunto.
for (const [id, pisos, muro, fuente] of [['biblioteca', 2, 'panelBlanco', F.O], ['edificio-gobierno', 2, 'panelBlanco', F.M], ['gestion-escolar', 2, 'panelBlanco', F.O], ['mantenimiento-almacen', 1, 'blockCrema', F.O], ['cae', 1, 'panelBlanco', F.O]]) {
  const e = ed[id], m = {clase: 'ilustrativo', fuente: [fuente, F.P, 'sin foto de la fachada; se usa el lenguaje del conjunto']};
  o.cuerpo(e, {...m, que: `Volumen de ${e.nombre}`}, {alto: pisos * N, muro});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho claro y estructura oscura'}, f => [...cinta(f, {pisos, vano: 5, mod: 4, muro}), ...(f.rumbo === 'sur' && pisos > 1 && f.L > 12 ? parasolesVerticales(f, {y0: N, pisos: pisos - 1, paso: 1.25}) : [])], {corto: tramoCorto({pisos, muro})});
  o.entradas(e, {...m, que: 'Entrada donde llega el andador'}); o.equipo(e, {alto: pisos * N});
}
{ const {M, L, W} = o.rect(ed.biblioteca); o.grupo('biblioteca-patios', {marco: M, edificio: 'biblioteca', clase: 'ilustrativo', fuente: [F.V, 'tamaño y lugar estimados; se marcan sobre la azotea'], que: 'Dos patios con plantas dentro de la biblioteca'}, [0.33, 0.68].flatMap(k => [['c', 'remate', L * k, W / 2, 2 * N, 6.6, 4.6, 0.5], ['c', 'seto', L * k, W / 2, 2 * N + 0.02, 6, 4, 0.5]])); }
for (const id of ['cafeteria-central', 'cafeteria-oriente']) cafeteria(o, ed[id], {clase: 'ilustrativo', fuente: [id.endsWith('central') ? F.M : F.O, F.P, 'sin foto; barra, toldos y mesas supuestos']});
{ // Plaza circular del plano: jardinera central y bancas
  const c = o.base.superficies.find(s => s.osm === 'croquis/explanada-posgrado').poligonos[0].exterior, x = c.reduce((s, p) => s + p[0], 0) / c.length, z = c.reduce((s, p) => s + p[1], 0) / c.length;
  o.grupo('plaza-posgrado', {marco: [x, z, 0.2], clase: 'analogia', fuente: [F.P, F.O, 'el plano dibuja la plaza circular; jardinera y bancas supuestas'], que: 'Plaza circular con jardinera y bancas'}, [['t', 'concreto', 0, 0, 0, 3.2, 3.2, 0.45, 24], ['t', 'seto', 0, 0, 0.4, 2.8, 2.6, 0.35, 20], ...rango(8, i => { const a = i * Math.PI / 4, r = 6.2; return ['c', 'concreto', Math.cos(a) * r, Math.sin(a) * r, 0, 1.1, 1.1, 0.45]; })]);
  o.despejar([[x - 5, z], [x + 5, z]], 4);
}
o.andadores();
await o.guardar('Detalle fino de la ESIA Zacatenco por 50 zonas. Planta de OpenStreetMap y Microsoft ML Buildings, nombres del plano oficial y fachadas según fotos oficiales. Cada grupo indica si es observado, por analogía o ilustrativo. Sin levantamiento de campo.');
