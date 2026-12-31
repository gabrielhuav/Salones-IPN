// Detalle fino de la ESFM: escribe detalle-50-zonas.json. Uso: node campus-esfm/detalle-50-zonas.mjs
import {abrirObra, pabellon, cinta, ciego, toldos, persianas, pasosTechados, tramoCorto, cuatroAguas, patio, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const V = 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', O = 'OpenStreetMap (planta)', B = 'Fotos del sitio oficial de la ESFM y del IPN vistas en Bing Imágenes, sólo para mirar', T = 'tamaño estimado', Z = 'fotos y croquis del IPN del conjunto de ESIME Zacatenco';
const o = await abrirObra('esfm'), {ed} = o;
o.materiales.techoAnexo = {...o.materiales.techoAnexo, color: '#8c766e'}; // gris rosado, visto en satélite
o.materiales.emblema = {...o.materiales.emblema, nombre: 'Emblema_ESFM', color: '#d9862b'};
{ // Edificio 9: testeros de tabique claro con el emblema, lámina crema entre la barra y el anexo, y toldos rojos al sur
  const {M, L, W, anexo: {x0, x1, h}} = pabellon(o, ed['edificio-9'], {numero: 9, testero: 'vidriado', siglas: 'ESFM', fuente: `${B} · ${O}`, patios: [[0.24, 0.33], [0.56, 0.66]], inicioPatio: 5.4}), e = 'edificio-9', m = {marco: M, edificio: e, clase: 'observado', fuente: [V, T]};
  o.grupo(`${e}-lamina-crema`, {...m, que: 'Cubierta de lámina crema entre la barra alta y el anexo'}, [['c', 'laminaCrema', (x0 + x1) / 2, W + 2.65, h + 0.3, x1 - x0, 5.1, 0.12], ['c', 'laminaNervio', x0 + 1.2, W + 2.65, h + 0.42, 0.14, 5.1, 0.06, [Math.floor((x1 - x0 - 1) / 2.4), 2.4]]]);
  o.grupo(`${e}-alero-claro`, {...m, que: 'Orilla blanca de la azotea por el lado sur'}, [['c', 'panelBlanco', L / 2, W + 0.35, 4 * N + 0.3, L + 0.6, 0.7, 0.12]]);
  o.grupo(`${e}-toldos-rojos`, {...m, que: 'Siete toldos rojos en la planta baja, frente a la cafetería'}, [['c', 'tejaRoja', L - 25, W + 1.75, 2.7, 2.7, 2.6, 0.12, [7, 3.55]], ['c', 'acero', L - 26.2, W + 2.95, 0, 0.09, 0.09, 2.7, [7, 3.55]], ['c', 'acero', L - 23.8, W + 2.95, 0, 0.09, 0.09, 2.7, [7, 3.55]]]);
  o.grupo(`${e}-pizarron-exterior`, {marco: M, clase: 'observado', fuente: [B, 'posición y tamaño estimados'], que: 'Tablero negro de avisos frente al testero poniente'}, [['c', 'negro', -6, W / 2 + 0.6, 0.5, 0.25, 7.6, 2.7], ['c', 'acero', -6, W / 2 - 3.2, 0, 0.3, 0.2, 3.3, [1, 0, 1, 0, 2, 7.6]]]);
}
{
  const e = ed.biblioteca, m = {clase: 'ilustrativo', fuente: [O, 'sin foto de la fachada; se usa el lenguaje de los edificios vecinos']};
  o.cuerpo(e, {...m, que: 'Volumen de la biblioteca'}, {alto: 2 * N, muro: 'ladrillo'});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho de tabique y estructura de acero'}, f => cinta(f, {pisos: 2, vano: 5, mod: 4, muro: 'ladrillo'}), {corto: tramoCorto({pisos: 2})});
  o.entradas(e, {...m, que: 'Entrada de la biblioteca'}); o.equipo(e);
  const {M, L, W} = o.rect(e); o.grupo('biblioteca-cubierta-central', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [V, 'tamaño estimado dentro de la huella de OSM'], que: 'Cuerpo alto con techo rojo al centro de la azotea gris rosada'}, [['c', 'ladrillo', L / 2, W / 2, 2 * N + 0.05, L * 0.62, W * 0.42, 1.5], ['c', 'losaRoja', L / 2, W / 2, 2 * N + 1.55, L * 0.62 + 0.3, W * 0.42 + 0.3, 0.16]]);
}
{ // Laboratorios: dos niveles, toldos claros inclinados y testero de tabique oscuro con el emblema
  const e = ed.laboratorios, m = {clase: 'observado', fuente: [B, V, O]};
  o.cuerpo(e, {...m, que: 'Volumen de dos niveles de los laboratorios en su huella escalonada'}, {alto: 2 * N, muro: 'tabiqueOscuro'});
  o.fachadas(e, {...m, que: 'Marcos de acero negro, paneles claros, ventana corrida y toldos claros inclinados al oriente'}, f => f.L > 15 ? [...cinta(f, {pisos: 2, vano: 4.7, mod: 4, muro: 'panelBlanco'}), ...(f.rumbo === 'oriente' ? toldos(f, {pisos: 2, vano: 4.7, vuelo: 1.3, mat: 'carpa'}) : [])] : ciego(f, {pisos: 2, muro: 'tabiqueOscuro', cortes: [f.u0 + f.L * 0.35]}), {corto: tramoCorto({pisos: 2})});
  const norte = o.caras(e).filter(k => k.rumbo === 'norte' && k.L > 9).sort((p, q) => p.a[1] + p.b[1] - q.a[1] - q.b[1])[0], g = Math.atan2(norte.b[1] - norte.a[1], norte.b[0] - norte.a[0]), G = [(norte.a[0] + norte.b[0]) / 2, (norte.a[1] + norte.b[1]) / 2, Math.abs(g) > Math.PI / 2 ? g - Math.sign(g) * Math.PI : g];
  o.grupo('laboratorios-emblema', {marco: G, edificio: e.id, clase: 'observado', fuente: [B, 'testero elegido por la fachada con toldos; tamaño estimado'], que: 'Emblema de la ESFM en el testero norte'}, [['c', 'emblema', 2.6, -0.24, N + 0.7, 1.5, 0.08, 1.9], ['c', 'panelBlanco', 2.6, -0.29, N + 0.8, 1.3, 0.06, 1.7], ['c', 'emblema', 2.6, -0.34, N + 0.9, 0.9, 0.05, 0.95], ['r', 'ESFM', 2.6, -0.38, N + 2.15, 1.2, 0.4, -Math.PI / 2, '#3a3a3a']]);
  // En la azotea: franja roja sobre el cuerpo largo y ventilas en retícula sobre el ala poniente
  const largo = [[148.14, 25.37], [138.53, 84.47]], P = t => largo[0].map((v, i) => v + (largo[1][i] - v) * t), [q0, q1] = [P(0.16), P(0.62)];
  o.grupo('laboratorios-franja-roja', {edificio: e.id, clase: 'observado', fuente: [V, T], que: 'Franja roja en la azotea del cuerpo largo'}, [['w', 'losaRoja', [[q0[0] + 1.9, q0[1] + 0.3], [q1[0] + 3.4, q1[1] + 0.5]], 2.4, 2 * N + 0.12]]);
  const a0 = [123.92, 40.75], aw = Math.atan2(44.37 - 40.75, 144.86 - 123.92);
  o.grupo('laboratorios-ventilas', {marco: [...a0, aw], edificio: e.id, clase: 'observado', fuente: [V, T], que: 'Ventilas en retícula sobre el ala poniente'}, [['c', 'domoRosa', 1.8, 2.6, 2 * N + 0.05, 0.7, 0.7, 0.35, [5, 2.6, 1, 0, 7, 3.4]]]);
  o.equipo(e);
}
{ // Cafetería 9: dos techos claros de cuatro aguas, faldón claro al sur, orilla roja y patio al oriente
  const e = ed['cafeteria-9'], R = o.rect(e), {M, L, W} = R, m = {clase: 'observado', fuente: [V, 'altura estimada']}, u1 = L - 4.3, h = 3.1, en = (u, v) => [M[0] + u * Math.cos(M[2]) - v * Math.sin(M[2]), M[1] + u * Math.sin(M[2]) + v * Math.cos(M[2])];
  const x = {...e, poligonos: [{exterior: [en(0, 0), en(u1, 0), en(u1, W), en(0, W)], interiores: []}]};
  o.cuerpo(x, {...m, que: 'Volumen bajo de la cafetería'}, {alto: h, muro: 'panel', pretil: 0, techo: 'laminaCrema'});
  o.fachadas(x, {...m, clase: 'ilustrativo', que: 'Antepecho y ventana corrida, sin foto de cerca'}, f => cinta(f, {piso: h, vano: 3.6, mod: 3, travesano: 0, columna: 0.2}), {minimo: 1.8, corto: tramoCorto({pisos: 1})});
  for (const i of [0, 1]) cuatroAguas(o, `cafeteria-9-techo-${i + 1}`, M, {u: u1 * (0.25 + i / 2), v: u1 / 4, lado: u1 / 2, y: h + 0.35, alto: 1.7, mat: 'laminaCrema'}, {...m, que: 'Techo claro de cuatro aguas'});
  o.grupo('cafeteria-9-orilla', {...m, marco: M, que: 'Orilla de lámina roja al poniente y al sur, con postes'}, [['c', 'tejaRoja', -1.5, W / 2, 2.75, 3, W, 0.12], ['c', 'tejaRoja', u1 / 2 - 0.5, W + 1.6, 2.65, u1 + 1, 3.2, 0.12], ['c', 'posteVino', -2.8, 0.5, 0, 0.1, 0.1, 2.75, [1, 0, 1, 0, 4, (W - 1) / 3]], ['c', 'posteVino', 0.5, W + 3, 0, 0.1, 0.1, 2.65, [5, (u1 - 1) / 4]]]);
  o.grupo('cafeteria-9-patio', {...m, marco: M, que: 'Patio de piso claro al oriente, con cobertizo rojo y mesas'}, [['s', 'laminaCrema', [[u1, 0], [L, 0], [L, W], [u1, W]], 0.08, 0.08], ['c', 'tejaRoja', u1 + 1, W * 0.55, 2.6, 2, 5.5, 0.12], ['c', 'negro', u1 + 2.8, 2.6, 0.75, 1.2, 2, 0.06, [1, 0, 1, 0, 2, 8]], ['c', 'acero', u1 + 2.8, 2.6, 0.15, 0.12, 0.12, 0.6, [1, 0, 1, 0, 2, 8]]]);
  patio(o, 'cafeteria-9-asfalto', M, [-13, L + 4.5, -7.6, -0.3], {...m, que: 'Patio de asfalto entre el Edificio 9 y la cafetería'}, {mat: 'asfaltoPatio'});
  patio(o, 'cafeteria-9-cajones', M, [-13, -4.2, -0.3, 12], {...m, que: 'Patio pavimentado al poniente de la cafetería'}, {mat: 'asfaltoPatio'});
}
{ const p = o.base.caminos.find(c => c.osm === 'way/293890226'); p.puntos = p.puntos.slice(0, 2); } // cotejo XYZ: el andador forma una T hacia el oriente, sin brazo corto al poniente
pasosTechados(o, ['way/293890213', 'way/293890226'], [], [V, Z, O], {losa: 'losaRoja', clase: 'observado', ancho: 3.6, domos: true});
o.andadores();
await o.guardar('Detalle fino de la ESFM por 50 zonas. Planta de OpenStreetMap; el edificio 9 se dibuja con fotos y por analogía con los edificios gemelos de ESIME Zacatenco; cada grupo dice si es observado, por analogía o ilustrativo. Sin levantamiento de campo.');
