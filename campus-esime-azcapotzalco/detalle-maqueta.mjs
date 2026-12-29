// Detalle propio de ESIME Azcapotzalco: qué se añade a la maqueta y DÓNDE va (la forma la dibuja
// generador-planteles/detalle-esime-azcapotzalco.js). Lo llama construir-maqueta.mjs si existe este archivo.
//
// De dónde sale cada cosa:
//   · Que algo existe: lámina oficial del IPN (instalaciones/mapa33.jpg) y consulta visual de Google Maps y Street View.
//     Esas imágenes sólo se miraron: aquí no hay coordenadas medidas sobre ellas ni copias suyas.
//   · Dónde va: huellas, contorno y caminos de OSM, manchas de pavimento de Esri que ya estaban en el repositorio y
//     relaciones entre huellas («entre el 2 y el 3», «centrado al sur del 5»). Por eso la posición es aproximada.
// Funciones puras y deterministas: misma entrada, misma salida.
import {puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import * as E from '../generador-planteles/entorno.mjs';

const r2 = v => Math.round(v * 100) / 100;
export const LAMINA = 'Lámina oficial de instalaciones del IPN';
const MAPS = 'consulta visual de Google Maps y Street View (2025-2026)';

/** Marco local de una huella de cuatro esquinas: u de poniente a oriente, v de norte a sur, en metros. */
export function marco(anillo) {
  const ex = f => anillo.reduce((m, p) => (f(p) > f(m) ? p : m));
  const no = ex(p => -p[0] - p[1]), ne = ex(p => p[0] - p[1]), so = ex(p => p[1] - p[0]), se = ex(p => p[0] + p[1]);
  const lu = Math.hypot(ne[0] - no[0], ne[1] - no[1]), lv = Math.hypot(so[0] - no[0], so[1] - no[1]);
  const U = [(ne[0] - no[0]) / lu, (ne[1] - no[1]) / lu], V = [(so[0] - no[0]) / lv, (so[1] - no[1]) / lv];
  return {no, ne, so, se, lu, lv, U, V, p: (u, v) => [no[0] + U[0] * u + V[0] * v, no[1] + U[1] * u + V[1] * v]};
}

/** x del contorno en la arista cuyo tramo contiene z, del lado pedido ('min' poniente, 'max' oriente). */
function borde(anillo, z, lado) {
  const xs = [];
  for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length];
    if ((a[1] <= z) !== (b[1] <= z)) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]));
  }
  return lado === 'min' ? Math.min(...xs) : Math.max(...xs);
}
/** z del contorno en x, del lado pedido ('min' norte, 'max' sur). */
const bordeZ = (anillo, x, lado) => borde(anillo.map(([a, b]) => [b, a]), x, lado);

/** Rectángulo de largo×fondo centrado en c con los ejes de un marco. */
const rect = (c, F, du, dv) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [
  r2(c[0] + F.U[0] * a * du / 2 + F.V[0] * b * dv / 2), r2(c[1] + F.U[1] * a * du / 2 + F.V[1] * b * dv / 2)]);
const medio = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function ajustar({predio, edificios, superficies, caminos, caminosCompletos, arboles, entorno, aerea, detalles}) {
  const [P1, P2] = predio;                               // plantel principal y predio de posgrado
  const ed = id => edificios.find(e => e.id === id);
  const F = id => marco(ed(id).poligonos[0].exterior);
  const F1 = F('edificio-1'), F2 = F('edificio-2'), F3 = F('edificio-3'), F4 = F('edificio-4'), F5 = F('edificio-5'), F6 = F('edificio-6'),
    F8 = F('edificio-8'), F10 = F('edificio-10'), FP = F('posgrado'), FL = F('osm-way-352202060');
  const nave = marco(detalles.anexosObservados.find(a => a.id === 'nave-norte').poligono);

  // ── Construcciones que la lámina o la vista aérea muestran y OSM no traza ──
  const anexos = [];
  const anexo = (id, nombre, estilo, poligono, pisos, fuente, posicion, extra = {}) => anexos.push({id, nombre, estilo, pisos, poligono: poligono.map(p => p.map(r2)), fuente, posicion, ...extra});

  // Aulas C: la «U» de la lámina. Un brazo ya estaba (nave-norte); faltan el brazo sur y la unión.
  const medioBrazo = medio(nave.p(nave.lu / 2, nave.lv), FL.p(FL.lu / 2, 0));
  const brazo = rect(medioBrazo, FL, FL.lu * 0.95, 7);
  anexo('aulas-c-brazo-sur', 'Aulas C · brazo sur', 'prefabricada', brazo, 1, LAMINA + ' y ' + MAPS, 'Centrado entre la nave norte (Esri) y los Laboratorios (OSM), con el largo de éstos.');
  const mb = marco(brazo), un1 = nave.p(0, nave.lv), un2 = mb.p(0, 0);
  anexo('aulas-c-union', 'Aulas C · unión poniente', 'prefabricada', rect(medio(un1, un2), FL, 4.5, Math.hypot(un2[0] - un1[0], un2[1] - un1[1]) + 0.6), 1, LAMINA, 'Cierra la «U» por el poniente; bajo árboles en la vista aérea.', {});
  // Sanitarios: volumen suelto al sur del estacionamiento de alumnos, entre el 2 y el 3.
  const gapS = medio(F3.p(F3.lu, F3.lv * 0.84), F2.p(0, F2.lv), 0.62);
  anexo('sanitarios', 'Sanitarios', 'servicio', rect([gapS[0] + 1.5, gapS[1] + 4.5], F2, 9, 11), 1, LAMINA + ' y ' + MAPS, 'Entre el Edificio 2 y el 3, al sur de la vuelta de la vialidad de OSM.');
  // Subestación: al norte del 2, camino del acceso principal.
  const n2 = F2.p(F2.lu * 0.52, 0), c2 = [n2[0], bordeZ(P1, n2[0], 'min')];
  anexo('subestacion', 'Subestación eléctrica', 'servicio', rect(medio(n2, c2, 0.36), F2, 11, 7), 1, LAMINA + ' (símbolo de riesgo) y ' + MAPS, 'Entre el Edificio 2 y la reja norte, a un tercio del claro.');
  // Decanato y archivo histórico (la lámina marca ahí el lactario): al norte del acceso de Granjas.
  const zD = F1.so[1] + 6, xD = borde(P1, zD, 'max');
  anexo('decanato', 'Decanato y Archivo Histórico', 'decanato', rect([xD - 9.5, zD], F1, 11, 9), 1, 'Rótulo leído en Street View (feb 2025); la lámina rotula ahí el lactario', 'Junto a la reja de Granjas, al sur del Edificio 1 y al norte del acceso vehicular.');
  // La lámina dibuja un edificio más al sur del que OSM llama 8.
  const sur8 = medio(F8.p(F8.lu / 2, F8.lv), F6.p(F6.lu * 0.9, 0), 0.5);
  anexo('construccion-sur-8', 'Construcción entre el 8 y el 6 (la lámina la rotula 8)', 'curvo', rect([sur8[0] - 1.5, sur8[1] - 1.5], F8, 13, 18), 2, LAMINA + ' y ' + MAPS, 'Centrada entre el Edificio 8 de OSM y el 6.');
  // Al sur del 5 y del 4, contra el lindero.
  const s5 = F5.p(F5.lu * 0.42, F5.lv), z5 = bordeZ(P1, s5[0], 'max');
  anexo('lpaic', 'LPAIC · Laboratorio de Química', 'nave-baja', rect([s5[0], (s5[1] + z5) / 2 - 0.4], F5, F5.lu * 0.8, z5 - s5[1] - 4.6), 1, LAMINA + ' y ' + MAPS, 'Llena el claro entre el Edificio 5 y el lindero sur, con 2 m libres por lado.');
  const s4 = F4.p(F4.lu * 0.42, F4.lv), z4 = bordeZ(P1, s4[0], 'max');
  anexo('gimnasio-lamina', 'Gimnasio', 'nave-baja', rect([s4[0], (s4[1] + z4) / 2 - 0.2], F4, F4.lu * 0.8, z4 - s4[1] - 4.4), 1, LAMINA + ' y ' + MAPS, 'Entre el Edificio 4 y el lindero sur.');
  const s10 = F10.p(F10.lu / 2, F10.lv);
  anexo('salon-musica', 'Salón de Música', 'servicio', rect([s10[0] - 13.2, s10[1] - 1.2], F10, 7, 6.5), 1, LAMINA, 'Entre los Edificios 4 y 10, en su extremo sur.');
  // Predio de posgrado: naves ligeras del Centro de Apoyo a Estudiantes, pegadas al lindero de Granjas.
  const FW = (() => { const a = P2[0], b = P2[3], l = Math.hypot(b[0] - a[0], b[1] - a[1]), V = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return {V, U: [-V[1] * -1, V[0] * -1]}; })();
  const juntoP2 = (z0, z1, ancho) => { const z = (z0 + z1) / 2, x = borde(P2, z, 'min'); return rect([x + 0.8 + ancho / 2, z], FW, ancho, z1 - z0); };
  anexo('cae-norte', 'Centro de Apoyo a Estudiantes · nave norte', 'lamina', juntoP2(-70, -31, 7.5), 1, MAPS, 'Pegada al contorno poniente del predio de posgrado, al sur del estacionamiento.');
  anexo('cae-sur', 'Anexo del Centro de Apoyo a Estudiantes', 'lamina', juntoP2(-4, 29, 8), 1, MAPS, 'Pegada al contorno poniente del predio de posgrado.');

  // ── Accesos y vialidad que OSM no trae ──
  const zG = F1.so[1] + 17.5, zGs = 64, zC = F4.no[1] - 7.5;
  const pG = [borde(P1, zG, 'max'), zG], pGs = [borde(P1, zGs, 'max'), zGs], pC = [borde(P1, zC, 'min'), zC];
  const pN = medio(P1[4], P1[5], 0.36);                  // arista norte, al oriente del acceso vehicular
  const extras = [
    {p: pN, ancho: 7, tipo: 'peatonal'},
    {p: pG, ancho: 6.5, tipo: 'servicio'}, {p: pGs, ancho: 5, tipo: 'servicio'}, {p: pC, ancho: 6, tipo: 'servicio'},
  ];
  // Estacionamiento de trabajadores: la vialidad corre por el costado poniente del lote de OSM y los cajones por el oriente.
  const viaLote = (t, du = 2.9) => { const [a, b] = [[32.95, -51.67], [18.97, 51.11]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), v = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + (b[0] - a[0]) * t - v[1] * -1 * du, a[1] + (b[1] - a[1]) * t - v[0] * du]; };
  const nuevos = [
    {tipo: 'servicio', osm: 'lamina/acceso-cecati', puntos: [pC, [-132.73, 34.99]].map(p => p.map(r2))},
    {tipo: 'servicio', osm: 'lamina/acceso-granjas', puntos: [pG, [41.5, pG[1] + 0.8], [36.6, pG[1] + 3], [35, -45], viaLote(1)].map(p => p.map(r2))},
    {tipo: 'servicio', osm: 'lamina/acceso-granjas-sur', puntos: [pGs, [31, 61.5], [25, 56], viaLote(1)].map(p => p.map(r2))},
  ];
  // Andadores: la lámina dibuja los pasos alrededor de los edificios y los que cruzan el jardín central; van paralelos a las fachadas.
  const lado = (f, u0, v0, u1, v1) => [f.p(u0, v0), f.p(u1, v1)];
  const senda = (id, pts) => nuevos.push({tipo: 'peatonal', osm: 'lamina/' + id, puntos: pts.map(p => p.map(r2))});
  senda('explanada-principal', [[pN[0] + 0.6, pN[1] + 2], F2.p(F2.lu * 0.25, -20), F2.p(F2.lu * 0.25, -4.2)]);
  senda('norte-del-2', [F2.p(4, -4.2), F2.p(F2.lu + 5.5, -4.2)]);
  senda('oriente-del-2', lado(F2, F2.lu + 5.5, -4.2, F2.lu + 5.5, F2.lv + 5));
  senda('hacia-el-1', [F2.p(F2.lu + 5.5, 6), F1.p(-3.4, F1.lv * 0.62)]);
  senda('plaza-del-1', [F1.p(F1.lu + 1.2, F1.lv * 0.59), F1.p(F1.lu + 17, F1.lv * 0.59), [pG[0] - 18, pG[1] - 7]]);
  senda('sur-del-2', [F2.p(4, F2.lv + 5), F2.p(F2.lu + 5.5, F2.lv + 5)]);
  senda('jardin-cruce-1', [F2.p(9, F2.lv + 5), F5.p(F5.lu + 5, 6)]);
  senda('jardin-cruce-2', [F2.p(F2.lu - 6, F2.lv + 5), F5.p(8, -4.5)]);
  senda('norte-del-5', [F5.p(-2.2, -4.5), F5.p(F5.lu + 5, -4.5), F5.p(F5.lu + 5, 19)]);
  senda('plaza-del-6', [F5.p(F5.lu + 5, 19), F6.p(F6.lu * 0.42, -24), F6.p(F6.lu * 0.42, -3)]);
  senda('hacia-el-8', [F5.p(F5.lu + 5, 6), F8.p(-4, F8.lv * 0.9), F8.p(-4, 4)]);
  senda('frente-del-6', [F6.p(4, -3), F6.p(F6.lu + 4, -3), [pGs[0] - 12, pGs[1] + 3]]);
  senda('entre-4-y-10', [[-100.6, 35], F10.p(-5.2, 4), F10.p(-5.2, F10.lv - 13)]);
  senda('entre-10-y-5', [F10.p(F10.lu + 5.5, -1.2), F10.p(F10.lu + 5.5, F10.lv * 0.36)]);
  senda('biblioteca', [F4.p(-4, -3.4), F4.p(F4.lu + 2.5, -3.4)]);
  senda('posgrado', [[112, -80], [111.2, -98.6]]);
  const conNuevos = [...caminosCompletos, ...nuevos];
  caminos.push(...nuevos);

  // ── Superficies ──
  const plazas = [];
  const sup = (id, tipo, poligono, nota, color) => plazas.push({id, tipo, nota, color, poligono: poligono.map(p => p.map(r2))});
  // El patio enlosado que se ve junto al 5 ya aparece como mancha de pavimento en Esri; aquí toma su forma regular.
  sup('patio-5-6', 'losetas', [F5.p(F5.lu + 1, 21), [F5.p(F5.lu + 1, 21)[0] + 25, F5.p(F5.lu + 1, 21)[1] + 3.4], F6.p(28, -1.6), F6.p(2.4, -1.6)], 'Patio enlosado entre el 5 y el 6 (Esri y Google).', '#cfc9ba');
  sup('explanada-principal', 'losetas', [[pN[0] - 8, pN[1] + 3.6], [pN[0] + 8, pN[1] + 0.8], [pN[0] + 9, pN[1] + 13], [pN[0] - 6, pN[1] + 15]], 'Llegada del acceso principal.', '#cbc4b4');
  sup('plaza-del-1', 'losetas', [F1.p(F1.lu + 1.8, F1.lv * 0.44), F1.p(F1.lu + 15, F1.lv * 0.44), F1.p(F1.lu + 15, F1.lv * 0.74), F1.p(F1.lu + 1.8, F1.lv * 0.74)], 'Plaza frente a la puerta del 1 (Esri y Street View).', '#d3cdbe');
  sup('motos', 'asfalto', [[-73.9, -121.8], [-67.6, -122.3], [-67.4, -109], [-73.9, -108.6]], 'Patio de asfalto oscuro entre la nave norte y la torre (Google Maps, sólo para mirar, diciembre de 2026); el uso para motocicletas es de la lámina.', '#6a6663');
  // Cajones de posgrado: dentro de la vuelta de la vialidad de OSM.
  const lote = [[93.6, -92], [128.2, -88], [126.2, -77.4], [92.4, -81.2]];
  superficies.push({tipo: 'estacionamiento', osm: 'relacion/estacionamiento-posgrado', poligonos: [{exterior: lote, interiores: []}]});

  // ── Todo lo derivado se recalcula con lo nuevo a la vista ──
  const obst = [...edificios, ...anexos.map(a => ({id: a.id, tipo: 'edificio', poligonos: [{exterior: a.poligono, interiores: []}]})),
    ...detalles.anexosObservados.map(a => ({id: a.id, tipo: a.tipo, poligonos: [{exterior: a.poligono, interiores: []}]}))];
  const barda = E.barda(predio, conNuevos, {extras});
  entorno.barda = barda;
  // El frente poniente del Edificio 3 es un muro de ladrillo (Street View): no lleva reja.
  Object.assign(barda, separarMuro(barda.tramos, P1, [r2(F3.no[1] - 1), r2(zC - 3)]));
  // El acceso principal sube por escalones: sus hojas se recogen a los lados y no lleva otra caseta.
  barda.propias = [{x: pN[0], z: pN[1], hojas: 'corrediza', caseta: null}];
  entorno.cajones = E.cajones(superficies, obst).map(c => {
    // Sin cajones sobre las vialidades ni frente a los accesos.
    const libre = ([x, z]) => !caminos.some(k => k.tipo === 'servicio' && distPoli([x, z], k.puntos) < 4.6) && !barda.accesos.some(a => Math.hypot(a.x - x, a.z - z) < 7);
    const plazasOk = c.plazas.filter(libre);
    return {...c, plazas: plazasOk, rayas: c.rayas.filter(([x1, z1, x2, z2]) => plazasOk.some(([x, z]) => Math.hypot((x1 + x2) / 2 - x, (z1 + z2) / 2 - z) < 1.5))};
  }).filter(c => c.plazas.length && c.osm !== 'way/479146992');
  {
    const ang = Math.atan2(51.11 + 51.67, 18.97 - 32.95), plazasT = [], rayasT = [];
    for (let k = 0; k < 34; k++) {
      const t0 = 0.09 + k * 2.6 / 103.7, c = viaLote(t0 + 1.3 / 103.7, 8.1);
      if (t0 > 0.96) break;
      plazasT.push([...c.map(r2), Math.round((ang + Math.PI / 2) * 1e4) / 1e4]);
      for (const t of [t0, t0 + 2.6 / 103.7]) { const q = [...viaLote(t, 5.6), ...viaLote(t, 10.6)].map(r2); if (!rayasT.some(x => Math.abs(x[0] - q[0]) + Math.abs(x[1] - q[1]) < 0.1)) rayasT.push(q); }
    }
    entorno.cajones.push({osm: 'way/479146992', rayas: rayasT, plazas: plazasT});
  }
  const torre = {punto: medio(nave.p(nave.lu, nave.lv * 0.8), [-51.5, -112], 0.55).map(r2), radio: 1.5, alto: 13,
    fuente: 'Street View (ene 2025) y ' + LAMINA, posicion: 'Entre la nave norte y la vialidad de acceso; altura estimada.'};
  const mesas = [[0.3, 13], [0.52, 17], [0.72, 12], [0.46, 23]].map(([s, v]) => F2.p(F2.lu * s, F2.lv + v).map(r2));
  const cipreses = [0.16, 0.32, 0.5, 0.68, 0.84].map(t => medio([93, -86.6], [127, -82.8], t).map(r2));
  const letrero = {punto: [r2(borde(P1, zD + 1, 'max') - 1.6), r2(zD + 1)], largo: 8, fuente: 'Street View (feb 2025)'};
  const puntuales = [[...torre.punto, 3.4], ...mesas.map(m => [...m, 2.6]), ...cipreses.map(c => [...c, 2]), [...letrero.punto, 4.6]];

  if (aerea) {
    entorno.arbolesObservados = E.arbolesObservados(aerea.copas, {
      predio, edificios, caminos, arbolesOsm: arboles, accesos: barda.accesos,
      superficies: superficies.filter(s => s.tipo === 'cancha'), plazas: entorno.cajones.flatMap(c => c.plazas), claros: detalles.claros,
      anexos: [...detalles.anexosObservados, ...anexos.map(a => ({...a, tipo: 'edificio'}))],
    }).filter(([x, z]) => !puntuales.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) && !plazas.some(s => puntoEnAnillo([x, z], s.poligono))
      && !superficies.some(s => s.tipo === 'estacionamiento' && s.osm !== 'way/479146994' && s.poligonos.some(p => puntoEnAnillo([x, z], p.exterior))));
  }
  // Ninguna copa vuela sobre una cancha: si la observada llega a la línea, se reduce; si el tronco queda a menos de 1.6 m, se omite.
  const juego = superficies.filter(s => s.tipo === 'cancha').flatMap(s => s.poligonos.map(p => p.exterior));
  const aCancha = p => Math.min(...juego.map(a => distPoli(p, [...a, a[0]])));
  entorno.arbolesObservados = entorno.arbolesObservados.filter(([x, z]) => aCancha([x, z]) > 1.6)
    .map(([x, z, r]) => [x, z, r2(Math.min(r, (aCancha([x, z]) - 0.1) / 1.14))]);

  // Setos recortados y palmas que se ven desde Granjas y Cecati; posición por relación con las fachadas.
  const setos = [
    [...F8.p(F8.lu + 2.3, 7), ...F8.p(F8.lu + 2.3, F8.lv * 0.45 - 3)], [...F8.p(F8.lu + 2.3, F8.lv * 0.45 + 3), ...F8.p(F8.lu + 2.3, F8.lv - 1)],
    [...F1.p(F1.lu + 2.6, F1.lv * 0.76), ...F1.p(F1.lu + 2.6, F1.lv - 2)], [...F1.p(F1.lu + 2.6, 3), ...F1.p(F1.lu + 2.6, F1.lv * 0.42)],
    [pG[0] - 13, pG[1] - 4.6, pG[0] - 3.5, pG[1] - 4.6], [...F6.p(F6.lu * 0.6, -4.8), ...F6.p(F6.lu - 1, -4.8)],
    [...FP.p(3, FP.lv + 2.3), ...FP.p(FP.lu * 0.42, FP.lv + 2.3)], [...F4.p(-3.2, F4.lv * 0.3), ...F4.p(-3.2, F4.lv * 0.9)],
  ].map(q => q.map(r2));
  const candidatas = [F1.p(F1.lu + 9, F1.lv * 0.4), F1.p(F1.lu + 7, F1.lv * 0.8), F1.p(F1.lu + 14, F1.lv * 0.3), [pG[0] - 6.5, 3], [pG[0] - 8.6, 22], [pG[0] - 9.5, 38], F4.p(-9, 14), F4.p(-10, 30), F8.p(-7, 20), F6.p(F6.lu + 5, 10)];
  const palmas = candidatas.map(p => p.map(r2)).filter(p => predio.some(a => puntoEnAnillo(p, a)) && !obst.some(o => o.poligonos.some(q => puntoEnAnillo(p, q.exterior) || distPoli(p, [...q.exterior, q.exterior[0]]) < 2))
    && !caminos.some(k => distPoli(p, k.puntos) < 3.2) && !entorno.cajones.some(c => c.plazas.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3.6)));
  const libreDe = (p, r) => !setos.some(([a, b, c, d]) => distPoli(p, [[a, b], [c, d]]) < r) && !palmas.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < r + 1.6);
  entorno.arbolesObservados = entorno.arbolesObservados.filter(([x, z]) => libreDe([x, z], 1.1));

  entorno.casetas = E.casetas(barda, predio, obst, superficies);
  entorno.guarniciones = E.guarniciones(superficies, caminos, predio);
  // Puertas por relación con la fachada: [edificio, cara, posición a lo largo, evidencia].
  const PUERTAS = [
    ['edificio-1', 'E', 0.59, 'Street View'], ['edificio-1', 'O', 0.62, 'supuesto'],
    ['edificio-2', 'E', 0.3, 'supuesto'], ['edificio-2', 'E', 0.72, 'supuesto'], ['edificio-2', 'N', 0.78, 'supuesto'],
    ['edificio-3', 'E', 0.2, 'supuesto'], ['edificio-3', 'E', 0.62, 'supuesto'],
    ['edificio-4', 'N', 0.5, 'lámina: biblioteca'], ['edificio-5', 'E', 0.18, 'supuesto'], ['edificio-5', 'N', 0.85, 'supuesto'],
    ['edificio-6', 'N', 0.52, 'supuesto'], ['edificio-8', 'E', 0.45, 'Street View'], ['edificio-8', 'O', 0.6, 'supuesto'],
    ['edificio-10', 'E', 0.4, 'supuesto'], ['posgrado', 'S', 0.45, 'supuesto'],
  ];
  entorno.entradas = PUERTAS.map(([id, cara, t, evidencia]) => {
    const f = F(id), [a, b, n] = {N: [f.no, f.ne, [-f.V[0], -f.V[1]]], S: [f.so, f.se, f.V], E: [f.ne, f.se, f.U], O: [f.no, f.so, [-f.U[0], -f.U[1]]]}[cara];
    const p = medio(a, b, t);
    return {id, x: r2(p[0]), z: r2(p[1]), nx: r2(n[0]), nz: r2(n[1]), giro: Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 1e4) / 1e4, evidencia};
  });
  const mob = E.mobiliario({predio, edificios: obst, superficies, caminos, entradas: entorno.entradas, barda});
  const limpio = p => !puntuales.some(([a, b, r]) => Math.hypot(a - p.x, b - p.z) < r) && !entorno.arbolesObservados.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 0.9) && libreDe([p.x, p.z], 0.9);
  entorno.mobiliario = {luminarias: mob.luminarias.filter(limpio), bancas: mob.bancas.filter(limpio), botes: mob.botes.filter(limpio)};
  entorno.vida = E.vida({entorno, caminos, edificios: obst});
  entorno.vida.personas = entorno.vida.personas.filter(([x, z]) => predio.some(a => puntoEnAnillo([x, z], a)) && limpio({x, z}));
  // Tinacos y cubos genéricos sólo donde no hay azotea propia.
  entorno.azoteas = entorno.azoteas.filter(a => a.id === 'osm-way-353889874');

  entorno.detalleEsimeAzcapotzalco = {
    nota: 'Volúmenes, fachadas y exteriores según la lámina del IPN y consulta visual de Google; posiciones por relación con huellas de OSM. Sin levantamiento.',
    anexos, plazas, torre, letrero, mesas, cipreses, setos, palmas,
    // Tramos del perímetro con reja o muro según Street View; el resto conserva la barda aproximada.
    perimetro: {reja: ['norte', 'oriente', 'poniente-sur'], ladrillo: ['poniente-edificio-3'], fuente: 'Street View (ene y feb 2025, jun 2026)',
      zLadrillo: [r2(F3.no[1] - 1), r2(zC - 3)], zPosgrado: -78},
    accesos: {principal: pN.map(r2), granjas: pG.map(r2), granjasSur: pGs.map(r2), cecati: pC.map(r2)},
  };
}

/** Separa de la reja los tramos del lado poniente de `anillo` entre dos valores de z. */
function separarMuro(tramos, anillo, [z0, z1]) {
  const cx = (Math.min(...anillo.map(p => p[0])) + Math.max(...anillo.map(p => p[0]))) / 2, salida = {tramos: [], muros: []};
  const esMuro = ([x, z]) => x < cx && z > z0 && z < z1 && distPoli([x, z], [...anillo, anillo[0]]) < 0.3;
  for (const t of tramos) {
    let actual = null;
    for (let i = 1; i < t.length; i++) {
      const [a, b] = [t[i - 1], t[i]], en = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      const cortes = [0, ...[z0, z1].map(z => (z - a[1]) / (b[1] - a[1])).filter(k => k > 0 && k < 1).sort((p, q) => p - q), 1];
      for (let k = 1; k < cortes.length; k++) {
        const [p, q] = [en(cortes[k - 1]), en(cortes[k])].map(v => v.map(r2)), clase = esMuro(en((cortes[k - 1] + cortes[k]) / 2)) ? 'muros' : 'tramos';
        if (actual?.clase === clase) actual.linea.push(q); else salida[clase].push((actual = {clase, linea: [p, q]}).linea);
      }
    }
  }
  return salida;
}

function distPoli([px, pz], l) {
  let d = Infinity;
  for (let i = 1; i < l.length; i++) {
    const [ax, az] = l[i - 1], [bx, bz] = l[i], dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
    const t = q ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / q)) : 0;
    d = Math.min(d, Math.hypot(px - ax - dx * t, pz - az - dz * t));
  }
  return d;
}
