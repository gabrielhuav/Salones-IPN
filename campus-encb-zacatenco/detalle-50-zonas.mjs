// Detalle fino de la ENCB Zacatenco: escribe detalle-50-zonas.json. Uso: node campus-encb-zacatenco/detalle-50-zonas.mjs
import {abrirObra, cinta, ciego, toldos, parasolesVerticales, prefabricado, tramoCorto, cafeteria, palapa, pasosTechados, rango, aLocal, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {
  C: 'Croquis oficial de la ENCB (agosto de 2026)', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', O: 'OpenStreetMap (planta y niveles)', B: 'Foto de obra del comunicado 191 de 2019 del IPN (estructura de acero rojiza)', J: 'La Jornada, 1 de octubre de 2016 (dos niveles, elevador y cuarto de máquinas)', S: 'no se encontró foto de la fachada terminada',
};
const o = await abrirObra('encb-zacatenco'), {ed, base} = o;

for (const id of ['edificio-14', 'edificio-15']) { // Gemelos de tres niveles con un cuerpo curvo en cada extremo
  const e = ed[id], m = {clase: 'ilustrativo', fuente: [F.O, F.B, F.S]}, H = 3 * N;
  o.cuerpo(e, {...m, que: 'Edificio de tres niveles con un cuerpo curvo en cada extremo, en su huella de OSM'}, {alto: H, muro: 'panelBlanco'});
  o.fachadas(e, {...m, que: 'Ventana corrida entre columnas de acero rojizas; cuerpos curvos de vidrio'}, f => [...cinta(f, {pisos: 3, vano: 6, mod: 5, muro: 'panelBlanco', marco: 'rojoAcero'}), ...(f.rumbo === 'sur' && f.L > 20 ? parasolesVerticales(f, {y0: 0, pisos: 3, paso: 1.5, mat: 'lama', vuelo: 0.5}) : [])], {minimo: 3.2, corto: tramoCorto({pisos: 3, antepecho: 0.3, marco: 'rojoAcero'})});
  o.entradas(e, {...m, que: 'Entrada donde llega el andador'}, {marco: 'rojoAcero'}); o.equipo(e, {alto: H, extractores: 8});
  const {M, L, W} = o.rect(e); o.grupo(`${id}-ductos`, {marco: M, edificio: id, clase: 'ilustrativo', fuente: 'Equipo habitual de laboratorios; las fuentes no lo muestran', que: 'Ductos de extracción de laboratorio'}, rango(5, i => [['t', 'metal', L * (0.3 + i * 0.1), W * 0.5, H, 0.22, 0.22, 1.8, 8], ['t', 'metal', L * (0.3 + i * 0.1), W * 0.5, H + 1.8, 0.4, 0.1, 0.35, 8]]).flat());
}
{ // Farmacia y Fisiología: cuatro alas de tres niveles
  const e = ed['edificio-7'], m = {clase: 'ilustrativo', fuente: [F.O, F.C, F.S]}, H = 3 * N;
  o.cuerpo(e, {...m, que: 'Edificio de cuatro alas y tres niveles'}, {alto: H, muro: 'panel'});
  o.fachadas(e, {...m, que: 'Ventana corrida con antepecho claro; testeros de tabique al final de cada ala'}, f => (f.L < 17 && f.L > 9 ? [...ciego(f, {pisos: 3, cortes: [(f.u0 + f.u1) / 2]}), ['c', 'vidrio', (f.u0 + f.u1) / 2, f.v + f.d * 0.1, 0.9, 1.3, 0.1, 1.7, [1, 0, 3, N]]] : cinta(f, {pisos: 3, vano: 5, mod: 4})), {corto: tramoCorto({pisos: 3})});
  o.entradas(e, {...m, que: 'Entrada donde llega el andador'}); o.equipo(e, {alto: H, extractores: 10});
}
{ // Ingeniería Bioquímica: dos niveles; la nota de prensa menciona cuarto de máquinas, vapor y gases
  const e = ed['edificio-33'], m = {clase: 'ilustrativo', fuente: [F.O, F.J, F.S]}, H = 2 * N;
  o.cuerpo(e, {...m, que: 'Edificio de dos niveles de laboratorios y plantas piloto'}, {alto: H, muro: 'panelBlanco'});
  o.fachadas(e, {...m, que: 'Ventana corrida, antepechos claros y toldos al sur'}, f => [...cinta(f, {pisos: 2, vano: 6, mod: 5, muro: 'panelBlanco'}), ...(f.rumbo === 'sur' && f.L > 9 ? toldos(f, {pisos: 2, vano: 6}) : [])], {corto: tramoCorto({pisos: 2, muro: 'panelBlanco'})});
  o.entradas(e, {...m, que: 'Entrada donde llega el andador'}); o.equipo(e, {alto: H, extractores: 10});
  const {M, L, W} = o.rect(e); o.grupo('edificio-33-maquinas', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.J, 'posición supuesta'], que: 'Equipos de vapor, vacío y aire en la azotea'}, [['c', 'lamaGris', L * 0.42, W * 0.35, H, 2.6, 1.6, 1.7, [4, 3.6]], ['t', 'metal', L * 0.42, W * 0.6, H, 0.3, 0.3, 3, 8, [2, 3.6]], ['k', 'metal', L * 0.4, W * 0.48, H + 0.4, L * 0.72, W * 0.48, H + 0.4, 0.35, 0.35]]);
}
{ // Servicios 8 a 13: locales con puerta hacia el patio
  const e = ed['servicios-8-13'], m = {clase: 'ilustrativo', fuente: [F.C, F.O, F.S]};
  o.cuerpo(e, {...m, que: 'Bloque bajo de servicios'}, {alto: 3.6, muro: 'blockCrema', pretil: 0.35});
  o.fachadas(e, {...m, que: 'Muro de block con puertas metálicas y ventila alta por local'}, f => { const n = Math.max(1, Math.round(f.L / 5)), b = f.L / n; return [...ciego(f, {piso: 3.6, muro: 'blockCrema', marco: 'lamaGris'}), ['c', 'puerta', f.u0 + b * 0.35, f.v + f.d * 0.1, 0.05, 1.8, 0.08, 2.3, [n, b]], ['c', 'vidrio', f.u0 + b * 0.75, f.v + f.d * 0.1, 1.9, b * 0.3, 0.08, 0.7, [n, b]]]; });
  o.equipo(e, {alto: 3.6, extractores: 2});
}
cafeteria(o, ed['cafeteria-3'], {clase: 'ilustrativo', fuente: [F.C, F.O, F.S]}, {mesas: 3});
for (const e of base.edificios.filter(x => /^(aula-|cae-19|sseis-20|aulas-21)/.test(x.id))) { // Aulas provisionales
  const R = o.rect(e), fr = o.frente(R), aulas = e.id.startsWith('aulas-21') ? 3 : 1; o.propios.add(e.id);
  o.grupo(`${e.id}-modulo`, {marco: R.M, edificio: e.id, clase: 'analogia', fuente: [F.C, F.O, 'el croquis las llama provisionales; la forma sigue la de las aulas externas de la ESIT'], que: 'Módulo provisional de un nivel con techo de lámina'}, [...prefabricado(R, {aulas, frente: fr, marco: 'lamaGris', zocalo: 'concreto'}), ...rango(aulas, i => ['r', aulas > 1 ? String(21 + i) : (e.nombre.match(/^\d+/)?.[0] ?? e.corto), R.L * (i + 0.82) / aulas, fr > 0 ? R.W + 0.12 : -0.12, 2.25, 0.9, 0.45, fr * Math.PI / 2, '#ffffff', '#2c6b3f'])]);
}
for (const id of ['palapas-4', 'palapas-5']) { // Sombrillas con mesa, una por huella
  const e = ed[id], p = e.poligonos.map(q => { const a = q.exterior; return [a.reduce((s, x) => s + x[0], 0) / a.length, a.reduce((s, x) => s + x[1], 0) / a.length]; }); o.propios.add(id);
  o.grupo(`${id}-mesas`, {edificio: id, clase: 'observado', fuente: [F.C, F.O], que: 'Palapas con mesa y bancos en cada huella de OSM'}, p.flatMap(([x, z]) => palapa(x, z))); for (const [x, z] of p) o.despejar([[x, z], [x + 0.1, z]], 1.8);
}
{ // Pórtico curvo de la entrada
  const e = ed['portico-entrada'], a = e.poligonos[0].exterior, c = [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length], M = [...c, 0], p = a.map(q => aLocal(M, q)); o.propios.add(e.id);
  const S = [['s', 'losaTecho', p, 3.7, 0.4], ['s', 'plafon', p.map(([x, z]) => [x * 0.96, z * 0.96]), 3.62, 0.08]]; let acum = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); acum += l; if (acum > 4.5) { S.push(['t', 'concreto', q[0] * 0.92, q[1] * 0.92, 0, 0.22, 0.22, 3.65, 12]); acum = 0; } });
  o.grupo('portico-entrada-cubierta', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.O, 'OSM sólo da la planta; altura y columnas supuestas'], que: 'Cubierta curva sobre columnas en la entrada peatonal'}, S); o.despejar([c, [c[0] + 0.1, c[1]]], 8);
}
{ // Gradas a los dos lados de la cancha
  const e = ed.gradas, cancha = base.superficies.find(s => s.tipo === 'cancha')?.poligonos[0].exterior, cc = cancha && [cancha.reduce((s, p) => s + p[0], 0) / cancha.length, cancha.reduce((s, p) => s + p[1], 0) / cancha.length]; o.propios.add(e.id);
  e.poligonos.forEach((q, i) => { const R = o.rect(q.exterior), dentro = cc ? Math.sign(aLocal(R.M, cc)[1] - R.W / 2) : 1, n = Math.max(3, Math.round(R.W / 0.9)), t = R.W / n; o.grupo(`gradas-${i + 1}`, {marco: R.M, edificio: e.id, clase: 'analogia', fuente: [F.O, F.C, 'escalones supuestos'], que: 'Grada de concreto que sube al alejarse de la cancha'}, rango(n, k => ['c', k % 2 ? 'concreto' : 'remate', R.L / 2, dentro > 0 ? R.W - t * (k + 0.5) : t * (k + 0.5), 0, R.L, t, 0.42 * (k + 1)])); });
}
{ // Plancha 18: cubierta ligera sobre columnas
  const e = ed['plancha-18'], {M, L, W} = o.rect(e), n = Math.max(2, Math.round(L / 6)); o.propios.add(e.id);
  o.grupo('plancha-18-cubierta', {marco: M, edificio: e.id, clase: 'ilustrativo', fuente: [F.V, F.C, F.O, 'postes supuestos'], que: 'Plancha con cubierta roja sobre postes'}, [['c', 'concreto', L / 2, W / 2, 0, L, W, 0.15], ['c', 'losaRoja', L / 2, W / 2, 3.4, L + 0.6, W + 0.6, 0.12], ['t', 'metal', 0.4, 0.4, 0.15, 0.09, 0.09, 3.25, 8, [n, (L - 0.8) / (n - 1), 1, 0, 3, (W - 0.8) / 2]], ['c', 'lamaGris', L / 2, 0.4, 3.2, L, 0.12, 0.2, [1, 0, 1, 0, 3, (W - 0.8) / 2]]]);
}
// Los dos andadores techados que salen de la entrada: el largo junto a los edificios 15, 14 y 33 y el que va al edificio 7.
pasosTechados(o, ['way/424472065', 'way/424472073'], [], [F.V, F.O], {clase: 'observado'});
o.andadores({ancho: 2.8});
await o.guardar('Detalle fino de la ENCB Zacatenco por 50 zonas. Planta, niveles, plazas y bardas de OpenStreetMap; usos del croquis oficial. Las fachadas son ilustrativas: sólo se encontró una foto de la obra. Sin levantamiento de campo.');
