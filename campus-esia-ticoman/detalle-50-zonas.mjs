// Detalle fino de la ESIA Ticomán: escribe detalle-50-zonas.json. Uso: node campus-esia-ticoman/detalle-50-zonas.mjs
import {abrirObra, cinta, ciego, dosAguas, franjas, letrasBloque, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {W: 'Fotos de la ESIA Ticomán vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('esia-ticoman'), {ed} = o;
Object.assign(o.materiales, {
  crema: {nombre: 'Precolado_gobierno', color: '#e3ddcf'}, cremaJunta: {nombre: 'Junta_gobierno', color: '#c6bfb0'}, cristal: {nombre: 'Muro_cortina_azul', color: '#1f5577', roughness: 0.18, metalness: 0.2}, montante: {nombre: 'Montante_azul', color: '#6f9db4', roughness: 0.4},
  oscuro: {nombre: 'Ventanas', color: '#33424c', roughness: 0.3}, juntaTecho: {nombre: 'Junta_azotea', color: '#4d2425'}, setoAmarillo: {nombre: 'Setos_amarillos', color: '#9c9a38'}, tanque: {nombre: 'Torre_de_agua', color: '#e6e5df'}, azulIpn: {nombre: 'Franja_azul', color: '#1f4a94'},
  techoNave: {nombre: 'Cubierta_nave_crema', color: '#cfc4b1', roughness: 0.6}, nervioNave: {nombre: 'Nervadura_nave_crema', color: '#b4a996'}, zonaAzul: {nombre: 'Zona_azul_cancha', color: '#5a6b93', sinSombra: true}, plazaRoja: {nombre: 'Junta_plaza_roja', color: '#83706a', sinSombra: true}, plazaVerde: {nombre: 'Emblema_plaza', color: '#6f9a80', sinSombra: true},
  lona: {nombre: 'Lona_gris_azul', color: '#6f7f8c'}, follaje: {nombre: 'Setos_arco', color: '#55783f'},
});

{ // Gobierno y Biblioteca
  const e = ed.gobierno, {M} = o.rect(e), H = 3 * N, m = {edificio: e.id, fuente: [F.W, F.V, 'huella de OpenStreetMap', F.T]};
  o.cuerpo(e, {...m, clase: 'observado', que: 'Muros de precolado crema'}, {muro: 'crema', remate: 'crema', pretil: 0.6});
  const chicas = (u, v, d) => rango(4, i => ['c', 'oscuro', u + i * 1.9, v + d * 0.02, 1.55 + (i % 2 ? -0.45 : 0.25), 0.42, 0.12, 0.42, [1, 0, 3, N]]);
  o.fachadas(e, {...m, clase: 'analogia', fuente: 'Costados y espalda supuestos como el frente; las fotos sólo muestran el frente', que: 'Precolado con ventanas chicas'}, f => f.rumbo === 'norte' ? [] : f.L < 8 ? [['c', 'cremaJunta', (f.u0 + f.u1) / 2, f.v + f.d * 0.02, N - 0.04, f.L, 0.06, 0.06, [1, 0, 2, N]]] : f.rumbo === 'sur' ? franjas(f, {pisos: 3, vano: 7, muro: 'crema'}) : [...chicas(f.u0 + 2, f.v, f.d), ...chicas(f.u1 - 7.7, f.v, f.d), ['c', 'cremaJunta', (f.u0 + f.u1) / 2, f.v + f.d * 0.02, N - 0.04, f.L, 0.06, 0.06, [1, 0, 2, N]]]);
  const v = 3.75, R = 10.1, cu = 25.05, cv = 9.6, arco = (r, n, a) => rango(n + 1, i => { const t = -a + 2 * a * i / n; return [cu + r * Math.sin(t), cv - r * Math.cos(t)]; }), A = arco(R, 10, 0.76), tubo = arco(R + 0.2, 10, 0.76), seto = arco(R + 1.3, 8, 0.7);
  o.grupo('gobierno-frente', {...m, marco: M, clase: 'observado', que: 'Frente: ventanas chicas salteadas y ventanas largas junto al muro cortina'}, [
    ...chicas(1.6, v, -1), ...chicas(40.8, 3.42, -1).slice(0, 3),
    ...[[13.2, 5.6], [36.9, 5.6]].flatMap(([u, w]) => [['c', 'cremaJunta', u, v - 0.02, N + 0.95, w + 0.7, 0.14, 1.5, [1, 0, 2, N]], ['c', 'oscuro', u, v - 0.08, N + 1.2, w, 0.1, 0.95, [1, 0, 2, N]], ['c', 'posteBlanco', u - w / 2 + w / 6, v - 0.14, N + 1.2, 0.06, 0.05, 0.95, [5, w / 6, 2, N]], ['c', 'oscuro', u, v - 0.08, 0.15, w, 0.1, 2.5], ['c', 'posteBlanco', u - w / 2 + w / 6, v - 0.14, 0.15, 0.08, 0.05, 2.5, [5, w / 6]], ['c', 'concreto', u, v - 0.9, 0, w + 2, 1.8, 0.15]]),
    ...[N, 2 * N].flatMap(y => [['c', 'cremaJunta', 5, v + 0.01, y - 0.04, 10, 0.06, 0.05], ['c', 'cremaJunta', 43, 3.4, y - 0.04, 6.6, 0.06, 0.05]]), ['c', 'cremaJunta', 2.5, v + 0.01, 0.2, 0.05, 0.06, H - 0.2, [4, 2.5]], ['c', 'cremaJunta', 40.6, 3.42, 0.2, 0.05, 0.06, H - 0.2, [3, 2.5]],
    ['k', 'metal', 0.6, v - 1.4, 0.9, 9.6, v - 1.4, 0.9, 0.05, 0.05], ['c', 'metal', 0.6, v - 1.4, 0, 0.05, 0.05, 0.9, [7, 1.5]],
  ]);
  o.grupo('gobierno-cristal', {...m, marco: M, clase: 'observado', que: 'Muro cortina azul curvo, pilastras claras, tubo de remate y seto'}, [
    ...A.slice(1).flatMap((b, i) => { const a = A[i]; return [['k', 'cristal', ...a, 0.3, ...b, 0.3, 0.1, H + 0.2], ...rango(6, k => ['k', 'montante', a[0], a[1], 1.9 + k * 1.5, b[0], b[1], 1.9 + k * 1.5, 0.16, 0.05])]; }),
    ...A.map(p => ['c', 'montante', ...p, 0.3, 0.13, 0.2, H + 0.2]), ...[17, 33.1].map(u => ['c', 'crema', u, 2.2, 0, 1.7, 1.6, H + 0.6]), ...[17, 33.1].flatMap(u => [['c', 'cremaJunta', u, 2.2, 1.7, 1.72, 1.62, 0.04, [1, 0, 6, 1.6]]]),
    ...[[15.8, 2], ...tubo, [34.3, 2]].slice(1).flatMap((b, i, l) => { const a = i ? l[i - 1] : [15.8, 2]; return [['k', 'crema', ...a, H + 0.5, ...b, H + 0.5, 1.1, 0.75], ['k', 'crema', ...a, H + 0.36, ...b, H + 0.36, 0.7, 1.03]]; }),
    ...seto.slice(1).map((b, i) => ['k', 'setoAmarillo', ...seto[i], 0.1, ...b, 0.1, 1, 0.85]),
  ]);
  o.grupo('gobierno-azotea', {...m, marco: M, clase: 'observado', fuente: [F.V, F.T], que: 'Volumen claro con ranuras tras el muro cortina y juntas de la azotea roja'}, [
    ['c', 'crema', 25, 5.9, H, 15.4, 6.4, 0.95], ['c', 'negro', 22.6, 6.1, H + 0.93, 0.35, 4.6, 0.05, [3, 2.4]],
    ['c', 'juntaTecho', 8.2, 11.6, H + 0.05, 0.3, 15, 0.12, [2, 31.2]], ['c', 'juntaTecho', 24.6, 14, H + 0.05, 0.3, 9.4, 0.12], ['c', 'juntaTecho', 23.8, 9.4, H + 0.05, 31, 0.3, 0.12],
    ['c', 'panelBlanco', 6, 6, H + 0.05, 0.9, 0.9, 0.6, [2, 34]], ['c', 'panelBlanco', 20.4, 18.2, H + 0.05, 1.2, 0.8, 0.7, [2, 5]],
  ]);
  o.grupo('letras-ipn', {...m, marco: M, clase: 'observado', fuente: [F.W, 'lugar aproximado', F.T], que: 'Letras IPN al pie del muro cortina'}, letrasBloque('IPN', {u: 22.6, v: -2.7, sentido: -1, alto: 1.7, ancho: 1, paso: 1.35}));
  // Plaza: cuadrícula de franjas rojizas, emblema y asta
  const P = o.base.superficies.find(s => s.osm === 'way/1088053650').poligonos[0].exterior, g = M[2], loc = ([x, z]) => { const a = x - M[0], b = z - M[1]; return [a * Math.cos(g) + b * Math.sin(g), -a * Math.sin(g) + b * Math.cos(g)]; }, L = P.map(loc);
  const cortes = (k, c) => { const s = []; L.forEach((a, i) => { const b = L[(i + 1) % L.length]; if ((a[k] - c) * (b[k] - c) < 0) s.push(a[1 - k] + (b[1 - k] - a[1 - k]) * (c - a[k]) / (b[k] - a[k])); }); s.sort((a, b) => a - b); return rango(s.length >> 1, i => [s[2 * i], s[2 * i + 1]]).filter(([a, b]) => b - a > 1.5); }, ext = k => [Math.min(...L.map(p => p[k])), Math.max(...L.map(p => p[k]))], tiras = [];
  for (const k of [0, 1]) { const [a, b] = ext(k); for (let c = a + 2.4; c < b - 0.5; c += 4.8) for (const [p, q] of cortes(k, c)) if (k || p < 2.8) { const lim = k ? q : Math.min(q, 2.8); tiras.push(k ? ['w', 'plazaRoja', [[p + 0.2, c], [lim - 0.2, c]], 0.4, 0.158] : ['w', 'plazaRoja', [[c, p + 0.2], [c, lim - 0.2]], 0.4, 0.16]); } }
  o.grupo('plaza-pavimento', {marco: M, clase: 'observado', fuente: [F.W, F.V, 'paso de la cuadrícula estimado'], que: 'Pavimento gris con franjas rojizas en cuadrícula'}, tiras.filter(t => t[2].every(p => p[1] < 2.9)));
}
const disco = (x, z, r, n = 24) => rango(n, i => [x + r * Math.cos(i * 2 * Math.PI / n), z + r * Math.sin(i * 2 * Math.PI / n)]);
o.grupo('plaza-asta', {clase: 'observado', fuente: [F.V, F.W, F.T], que: 'Base redonda con el asta y emblema verde en el piso de la plaza'}, [['t', 'concreto', 1, -5.8, 0.1, 1.5, 1.5, 0.35, 20], ['t', 'panelBlanco', 1, -5.8, 0.45, 0.9, 0.9, 0.3, 16], ['t', 'metal', 1, -5.8, 0.7, 0.09, 0.05, 13, 8], ['s', 'plazaVerde', disco(-3.2, 5.6, 2.4), 0.165, 0.01], ['w', 'emblemaPiso', [...disco(-3.2, 5.6, 1.5), disco(-3.2, 5.6, 1.5)[0]], 0.35, 0.18]].map(p => p[1] === 'emblemaPiso' ? ['w', 'losetaClara', ...p.slice(2)] : p));

{ // Torre de agua
  const [x, z] = [-0.3, -41], b = 13.4, P = rango(6, i => i * Math.PI / 3 + 0.3), en = (r, a) => [x + r * Math.cos(a), z + r * Math.sin(a)];
  o.grupo('torre-de-agua', {clase: 'observado', fuente: ['Lugar: OSM way/1034620559', F.W, 'altura estimada al comparar con Gobierno en la foto aérea'], que: 'Tanque claro con anillo y cúpula sobre seis patas inclinadas'}, [
    ...P.flatMap(a => [['k', 'tanque', ...en(4, a), 0, ...en(2.35, a), b + 2.3, 0.5, 0.5], ['c', 'concreto', ...en(4, a), 0, 1.1, 1.1, 0.35]]), ...P.flatMap((a, i) => [['k', 'tanque', ...en(3.45, a), 5, ...en(3.45, P[(i + 1) % 6] + (i === 5 ? 2 * Math.PI : 0)), 5, 0.3, 0.35]]),
    ['t', 'tanque', x, z, 0, 0.22, 0.22, b + 0.6, 10], ['t', 'tanque', x, z, b, 0.7, 1.9, 0.9, 24], ['t', 'tanque', x, z, b + 0.9, 1.9, 2.5, 1.3, 24], ['t', 'concreto', x, z, b + 2.2, 3, 3, 0.18, 24], ['t', 'tanque', x, z, b + 2.3, 2.6, 2.6, 1.7, 28], ['t', 'tanque', x, z, b + 4, 2.6, 1.9, 0.9, 28], ['t', 'tanque', x, z, b + 4.9, 1.9, 0.5, 0.6, 28], ['t', 'metal', x, z, b + 5.5, 0.35, 0.35, 0.2, 10],
    ['t', 'metal', x, z, b + 3.25, 3, 3, 0.05, 24].slice(0, 0), ['k', 'metal', ...en(3.7, 1.9), 0.3, ...en(2.95, 1.9), b + 2.3, 0.45, 0.08], ...[0.35, 3.5].flatMap(a => [['r', 'ESIA UNIDAD TICOMÁN', ...en(2.66, a), b + 3.35, 3.2, 0.42, a, '#2c7fa3'], ['r', 'CIENCIAS DE LA TIERRA', ...en(2.66, a), b + 2.8, 3.2, 0.42, a, '#2c7fa3']]),
  ].filter(p => p.length));
}
{ // Posgrado y auditorio: nave larga con techo crema a dos aguas
  const e = ed.posgrado, {M, L, W} = o.rect(e), H = 4.4, m = {edificio: e.id, fuente: [F.V, 'huella de OpenStreetMap', F.T]};
  o.cuerpo(e, {...m, clase: 'analogia', que: 'Nave de muros blancos'}, {alto: H, muro: 'panelBlanco', pretil: 0});
  o.fachadas(e, {...m, clase: 'analogia', fuente: 'Fachada supuesta con ventana corrida y franja azul, como Aulas y Laboratorios', que: 'Ventana corrida y franja azul'}, f => [...(f.L > 30 ? cinta(f, {piso: H - 0.5, muro: 'panelBlanco', antepecho: 1.3, travesano: 0}) : ciego(f, {piso: H - 0.5, muro: 'panelBlanco', marco: 'remate'})), ['c', 'azulIpn', (f.u0 + f.u1) / 2, f.v + f.d * 0.08, H - 0.5, f.L, 0.2, 0.5]]);
  o.grupo('posgrado-techo', {...m, clase: 'observado', marco: M, que: 'Techo crema a dos aguas con la cumbrera a lo largo'}, [...dosAguas({u0: 0, u1: L, v0: 0, v1: W}, {bajo: H, alto: H + 1.7, techo: 'techoNave', nervio: 'nervioNave', muro: 'panelBlanco', paso: 3.6}), ...[L * 0.33, L * 0.72].flatMap(u => [['k', 'nervioNave', u, 0, H + 0.12, u, W / 2, H + 1.86, 0.35, 0.12], ['k', 'nervioNave', u, W, H + 0.12, u, W / 2, H + 1.86, 0.35, 0.12]])]);
}
{ // Azoteas de Aulas y Laboratorios
  const a = o.rect(ed.aulas), l = o.rect(ed.laboratorios), y = 4 * N + 0.06, m = {clase: 'observado', fuente: [F.V, F.T]};
  o.grupo('aulas-azotea', {...m, marco: a.M, edificio: 'aulas', que: 'Junta que parte la azotea en dos y tragaluces'}, [['c', 'negro', 26.4, a.W / 2, y, 0.4, a.W - 0.6, 0.16], ['c', 'domo', 31, 7, y, 0.8, 5, 0.55, [6, 1.05]], ['t', 'metal', 12, 6, y, 0.5, 0.5, 0.8, 12]]);
  o.grupo('laboratorios-azotea', {...m, marco: l.M, edificio: 'laboratorios', que: 'Junta de la azotea y equipos'}, [['c', 'juntaTecho', 28.4, l.W / 2, y, 0.35, l.W - 0.6, 0.16], ['c', 'panelBlanco', 5.5, 5, y, 2.6, 1.6, 0.9], ['c', 'panelBlanco', 17, 4.6, y, 2.8, 2.6, 0.7]]);
}
{ // Cafetería: media cubierta de lona gris azulada
  const {M, L, W} = o.rect(ed.cafeteria);
  o.grupo('cafeteria-lona', {marco: M, edificio: 'cafeteria', clase: 'observado', fuente: [F.V, F.T], que: 'Lona gris azulada sobre la mitad norte y techo rojizo en la otra'}, [['c', 'lona', L / 2, W * 0.27, N + 0.75, L * 0.86, W * 0.5, 0.12], ['c', 'posteBlanco', L * 0.08, 0.3, N, 0.12, 0.12, 0.8, [5, L * 0.21]], ['c', 'tejaRoja', L / 2, W * 0.77, N + 0.5, L * 0.98, W * 0.44, 0.14]]);
}
// Canchas: concreto con las zonas de tiro azules
const media = ([x, z], [dx, dz], r = 6) => { const g = Math.atan2(dz, dx); return rango(17, i => { const t = g - Math.PI / 2 + Math.PI * i / 16; return [x + r * Math.cos(t), z + r * Math.sin(t)]; }); }, eje = [-0.546, 0.838];
o.grupo('canchas-zonas', {clase: 'observado', fuente: [F.V, F.T], que: 'Medias lunas azules en las zonas de tiro, sobre concreto'}, [[[57.4, 59.9], 1], [[39.7, 86.7], -1], [[74.4, 71.2], 1], [[57, 97.5], -1]].map(([p, s]) => ['s', 'zonaAzul', media(p, [eje[0] * s, eje[1] * s]), 0.15, 0.01]));
{ // Andador de los arcos
  const a = [77.6, 86], b = [108.4, 126.9], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 17, d = L / (n - 1), w = 1.5, M = [...a, Math.atan2(b[1] - a[1], b[0] - a[0])];
  o.grupo('andador-arcos', {marco: M, clase: 'observado', fuente: ['Página de Instalaciones de la escuela: andador con arcos de follaje', F.V, 'lugar aproximado', F.T], que: 'Arcos sobre el andador al sur de las canchas'}, [['c', 'follaje', 0, -w, 0, 0.3, 0.3, 2.1, [n, d, 1, 0, 2, 2 * w]], ['k', 'follaje', 0, -w, 2, 0, -w * 0.55, 2.75, 0.3, 0.3, [n, d]], ['k', 'follaje', 0, -w * 0.55, 2.75, 0, w * 0.55, 2.75, 0.3, 0.3, [n, d]], ['k', 'follaje', 0, w * 0.55, 2.75, 0, w, 2, 0.3, 0.3, [n, d]]]);
  o.despejar([a, b], 1.8);
}
await o.guardar('Detalle de la ESIA Ticomán: Gobierno con muro cortina, plaza, torre de agua, nave de Posgrado, canchas y arcos.');
