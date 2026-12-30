// Detalle fino de la EST: escribe detalle-50-zonas.json. Uso: node campus-est/detalle-50-zonas.mjs
import {abrirObra, aMundo, cinta, ciego, letrasBloque, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos de la EST vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', S: 'Street View de Google Maps, Miguel Bernard, mayo de 2026, sólo para mirar', T: 'medidas estimadas'};
const o = await abrirObra('est'), {ed} = o, PI = Math.PI;
Object.assign(o.materiales, {
  crema: {nombre: 'Muro_crema', color: '#d8ceb8'}, marcoClaro: {nombre: 'Herreria_clara', color: '#b9b2a2'}, rojo: {nombre: 'Remate_rojo', color: '#8a3f3b'}, guinda: {nombre: 'Piso_guinda', color: '#6d1f36'}, juntaTecho: {nombre: 'Junta_azotea', color: '#5a2829'}, ventanal: {nombre: 'Ventanas', color: '#7d929b', roughness: 0.2},
  verdePunto: {nombre: 'Punto_de_reunion', color: '#2f5f4d', sinSombra: true}, blancoPiso: {nombre: 'Pintura_blanca', color: '#dedfda', sinSombra: true}, terracota: {nombre: 'Piso_terracota', color: '#824543', sinSombra: true}, naranja: {nombre: 'Circulo_cancha', color: '#8a5a52', sinSombra: true}, sombrilla: {nombre: 'Sombrilla', color: '#b9c3cf'}, toldoVerde: {nombre: 'Paso_techado_verde', color: '#4a5650', roughness: 0.6},
});

{ // Edificio A: dos barras largas unidas por el centro, con dos patios alargados
  const e = ed['edificio-a'], {M} = o.rect(e), H = 4 * N, L = [[0, 23.8], [0, 32.7], [87.9, 32.6], [87.9, 21.6], [50, 21.6], [50, 14.7], [87.3, 14.7], [87.3, 0], [0.6, 0], [0.6, 13.6], [33, 13.6], [33, 23.8]];
  const a = {...e, poligonos: [{exterior: L.map(p => aMundo(M, ...p)), interiores: []}]}, m = {edificio: e.id, fuente: [F.V, F.W, 'huella del plano oficial', 'largo de los patios estimado']};
  o.cuerpo(a, {...m, clase: 'observado', que: 'Dos barras de cuatro niveles unidas al centro'}, {muro: 'crema', remate: 'rojo', pretil: 0.6});
  o.fachadas(a, {...m, clase: 'observado', fuente: [F.W, 'la foto sólo muestra un lado'], que: 'Ventana corrida entre antepechos crema y remate rojo'}, f => f.L < 16 && ['oriente', 'poniente'].includes(f.rumbo) ? ciego(f, {pisos: 4, muro: 'crema', marco: 'crema'}) : cinta(f, {pisos: 4, muro: 'crema', canto: 'crema', marco: 'marcoClaro', columna: 0.4}));
  o.grupo('edificio-a-patios', {...m, marco: M, clase: 'observado', fuente: [F.V, F.T], que: 'Escaleras que cruzan los dos patios'}, [[17.6, 13.6, 23.8], [66.5, 14.7, 21.6]].flatMap(([u, v0, v1]) => [['c', 'crema', u, (v0 + v1) / 2, 0, 5.4, v1 - v0, H + 1.2], ['c', 'rojo', u, (v0 + v1) / 2, H + 1.2, 5.8, v1 - v0 + 0.4, 0.2], ...[-1, 1].map(s => ['c', 'vidrio', u + s * 2.72, (v0 + v1) / 2, 1.2, 0.06, v1 - v0 - 2, 1.4, [1, 0, 4, N]])]));
  o.grupo('edificio-a-azotea', {...m, marco: M, clase: 'observado', fuente: [F.V, F.T], que: 'Juntas de la azotea roja, tinacos en fila y equipos'}, [['c', 'juntaTecho', 33, 7, H + 0.06, 0.3, 13, 0.14, [2, 17]], ['c', 'juntaTecho', 33, 28, H + 0.06, 0.3, 8, 0.14, [2, 17]], ['c', 'juntaTecho', 44, 14, H + 0.06, 86, 0.25, 0.14].slice(0, 0), ['t', 'negro', 41, 16.4, H + 0.1, 0.6, 0.6, 1.3, 10, [1, 0, 1, 0, 5, 1.6]], ['c', 'panelBlanco', 4, 28, H + 0.06, 1.1, 5, 1, [1, 0]], ['c', 'panelBlanco', 60, 6, H + 0.06, 3, 2.2, 1, [2, 14]]].filter(p => p.length));
}
{ // Edificio B: mismo tratamiento supuesto
  const e = ed['edificio-b'], {M} = o.rect(e), H = 4 * N, m = {edificio: e.id, clase: 'analogia', fuente: ['Color supuesto como el del Edificio A', 'huella de OpenStreetMap']};
  o.cuerpo(e, {...m, que: 'Cuerpo de cuatro niveles'}, {muro: 'crema', remate: 'crema', pretil: 0.6});
  o.fachadas(e, {...m, que: 'Ventana corrida entre antepechos crema'}, f => f.L < 13.5 ? ciego(f, {pisos: 4, muro: 'crema', marco: 'crema'}) : cinta(f, {pisos: 4, muro: 'crema', canto: 'crema', marco: 'marcoClaro', columna: 0.4}));
  o.grupo('edificio-b-azotea', {edificio: e.id, marco: M, clase: 'observado', fuente: [F.V, F.T], que: 'Equipos claros en la azotea'}, [['c', 'panelBlanco', 3, 2.6, H + 0.06, 2, 2, 1.5, [2, 3]], ['c', 'concreto', 27, 12, H + 0.06, 3, 2.4, 1.2], ['c', 'lamina', 33, 13.6, H + 0.06, 1.6, 1.6, 0.7, [2, 5]]]);
}
{ // Gobierno: frente a la plaza (lado poniente del marco)
  const e = ed.gobierno, {M, W} = o.rect(e), y = N - 0.1, h = 3.9, u = -0.3, m = {marco: M, edificio: e.id, clase: 'observado', fuente: [F.W, F.T]}, a = 8.6, b = 22.8, c = (a + b) / 2;
  o.grupo('gobierno-frente', {...m, que: 'Franja guinda con ventanal al centro y planta baja de cristal remetida entre columnas'}, [
    ['c', 'guinda', u, a / 2, y, 0.5, a, h], ['c', 'guinda', u, (b + W) / 2, y, 0.5, W - b, h], ['c', 'guinda', u, c, y, 0.5, b - a, 0.75], ['c', 'guinda', u, c, y + h - 0.75, 0.5, b - a, 0.75],
    ['c', 'ventanal', u + 0.08, c, y + 0.75, 0.16, b - a, h - 1.5], ['c', 'posteBlanco', u - 0.04, a, y + 0.75, 0.14, 0.09, h - 1.5, [1, 0, 1, 0, 13, (b - a) / 12]], ['c', 'posteBlanco', u - 0.04, c, y + 0.75, 0.14, b - a, 0.09, [1, 0, 3, (h - 1.6) / 2]],
    ['c', 'ventanal', -0.22, W / 2, 0.25, 0.1, W - 1, N - 0.5], ['c', 'acero', -0.3, 0.9, 0.2, 0.08, 0.07, N - 0.4, [1, 0, 1, 0, 20, (W - 1.8) / 19]], ['c', 'concreto', -1.1, W / 2, 0, 2.2, W, 0.16], ['c', 'panelBlanco', -0.5, 0.6, 0, 0.5, 0.6, N - 0.1, [1, 0, 1, 0, 6, (W - 1.2) / 5]],
  ]);
  o.grupo('gobierno-rotulos', {...m, fuente: [F.W, 'sin copiar los emblemas', F.T], que: 'Rótulos blancos del Instituto y de la Escuela, y letras EST e IPN en la plaza'}, [
    ...['INSTITUTO', 'POLITÉCNICO', 'NACIONAL'].map((t, i) => ['r', t, u - 0.27, 5.4, y + 2.6 - i * 0.72, 4.4, 0.6, PI, '#f3f1ec']), ['c', 'panelBlanco', u - 0.27, 2.85, y + 0.85, 0.05, 0.07, 2.2],
    ...['ESCUELA', 'SUPERIOR DE', 'TURISMO'].map((t, i) => ['r', t, u - 0.27, 28.2, y + 2.6 - i * 0.72, 4.4, 0.6, PI, '#f3f1ec']), ['c', 'panelBlanco', u - 0.27, 25.7, y + 0.85, 0.05, 0.07, 2.2],
    ...letrasBloque('EST', {eje: 'v', u: -5, v: 6.5}), ...letrasBloque('IPN', {eje: 'v', u: -6.5, v: 21, alto: 2.2, ancho: 1.3, paso: 1.7}),
  ]);
}
// Plaza: dos puntos de reunión y la línea blanca del borde
for (const [i, [x, z]] of [[-59.8, 16.2], [-47.4, 23.8]].entries()) o.grupo(`punto-reunion-${i + 1}`, {marco: [x, z, 0.54], clase: 'observado', fuente: [F.V, F.T], que: 'Cuadro verde de punto de reunión con flechas blancas'}, [['c', 'verdePunto', 0, 0, 0.13, 4.6, 4.6, 0.02], ['c', 'blancoPiso', 0, 0, 0.15, 3.4, 0.55, 0.012], ['c', 'blancoPiso', 0, 0, 0.15, 0.55, 3.4, 0.012], ['c', 'verdePunto', 0, 0, 0.162, 1.1, 1.1, 0.01], ['c', 'blancoPiso', 0, 0, 0.172, 0.6, 0.6, 0.01]]);
o.grupo('plaza-linea', {clase: 'observado', fuente: [F.V, F.W, F.T], que: 'Línea blanca en el borde sur de la plaza'}, [['w', 'blancoPiso', [[-66, 34], [-64.6, 32.2], [-43.8, 44.8]], 0.3, 0.14]]);
// Canchas: cuatro de basquetbol con zonas de tiro y círculo central rojizos, y franja gris entre ellas
{ const media = (u, v, r, s) => rango(13, i => [u + s * r * Math.sin(i * PI / 12), v - r * Math.cos(i * PI / 12)]), disco = (u, v, r) => rango(24, i => [u + r * Math.cos(i * PI / 12), v + r * Math.sin(i * PI / 12)]);
  o.grupo('canchas-basquetbol', {marco: [24.1, -153.1, Math.atan2(15.2, 24.9)], clase: 'observado', fuente: [F.V, 'cuatro canchas contadas desde arriba', F.T], que: 'Zonas de tiro y círculos rojizos en cuatro canchas, con franja gris entre ellas'}, rango(4, k => 16.66 * k + 8.3).flatMap((v, k) => [
    ['s', 'naranja', disco(14.6, v, 1.8), 0.15, 0.01], ...[[0.9, 1], [28.3, -1]].flatMap(([u, s]) => [['s', 'naranja', [[u, v - 2.45], [u + s * 5.8, v - 2.45], [u + s * 5.8, v + 2.45], [u, v + 2.45]], 0.15, 0.01], ['s', 'naranja', media(u + s * 5.8, v, 1.8, s), 0.152, 0.01]]),
    ...(k < 3 ? [['c', 'concreto', 14.6, v + 8.33, 0.1, 28, 0.9, 0.06]] : [])]));
}
o.grupo('piso-terracota', {clase: 'observado', fuente: [F.V, 'contorno aproximado', 'uso por confirmar'], que: 'Piso terracota entre los árboles, junto a las canchas'}, [['s', 'terracota', [[-3.5, -85], [-0.5, -85.3], [5.5, -75.3], [10, -73.8], [8.5, -69.3], [4, -70], [-2, -78.2]], 0.1, 0.05]]);
{ // Deportes: tragaluces
  const {M, L, W} = o.rect(ed.deportes);
  o.grupo('deportes-tragaluces', {marco: M, edificio: 'deportes', clase: 'observado', fuente: [F.V, F.T], que: 'Tragaluces claros en la azotea'}, [['c', 'domo', L * 0.18, W * 0.2, N + 0.05, 0.9, 0.9, 0.35, [4, L * 0.21, 1, 0, 3, W * 0.3]]]);
}
// Mesas con sombrilla entre el Edificio B y el campo
o.grupo('mesas-campo', {marco: [39, -34.6, 0.6], clase: 'observado', fuente: [F.V, 'número y lugar aproximados'], que: 'Mesas con sombrilla junto al campo'}, [['t', 'concreto', 0, 0, 0.1, 0.12, 0.12, 0.65, 8, [8, 4.6]], ['t', 'concreto', 0, 0, 0.75, 0.6, 0.6, 0.07, 12, [8, 4.6]], ['t', 'metal', 0, 0, 0.8, 0.04, 0.04, 1.5, 6, [8, 4.6]], ['t', 'sombrilla', 0, 0, 2.15, 1.25, 0.05, 0.45, 8, [8, 4.6]], ['c', 'concreto', 0, -1.05, 0.1, 1.2, 0.35, 0.42, [8, 4.6, 1, 0, 2, 2.1]]]);
{ // Paso techado de la entrada
  const pts = [[-127.5, 32], [-105, 17.4], [-91, 7.6]], s = [];
  pts.slice(1).forEach((b, i) => { const a = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.round(L / 3.4), arco = rango(7, k => { const t = PI * k / 6; return [-1.6 * Math.cos(t), 2.5 + 0.75 * Math.sin(t)]; });
    o.grupo(`paso-entrada-${i + 1}`, {marco: [...a, g], clase: 'observado', fuente: [F.S, 'trazo tierra adentro supuesto', F.T], que: 'Paso con techo curvo verde oscuro desde la puerta de Miguel Bernard'}, [['p', 'toldoVerde', [...arco, ...arco.toReversed().map(([v, y]) => [v * 0.97, y - 0.08])], 0, L], ['c', 'acero', 0.2, -1.5, 0, 0.1, 0.1, 2.6, [n + 1, (L - 0.4) / n, 1, 0, 2, 3]], ['c', 'concreto', L / 2, 0, 0.05, L, 3, 0.1]]); });
  o.despejar(pts, 1.8);
}
await o.guardar('Detalle de la EST: Edificio A con sus dos patios, frente de Gobierno, plaza, canchas y paso de la entrada.');
