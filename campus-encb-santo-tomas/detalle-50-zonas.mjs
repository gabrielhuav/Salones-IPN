// Detalle fino de la ENCB Santo Tomás: escribe detalle-50-zonas.json. Uso: node campus-encb-santo-tomas/detalle-50-zonas.mjs
// La planta y las demás piezas salen de casco-santo-tomas/encb_santo_tomas.py.
import {abrirObra, celosiaTubos, rango, N} from '../generador-planteles/piezas-fachada.mjs';

const F = {B: 'Fotos de la ENCB vistas en Bing Imágenes, sólo para mirar', V: 'Vista satelital de Google Maps, sólo para mirar, diciembre de 2026', T: 'medidas estimadas'};
const o = await abrirObra('encb-santo-tomas'), {ed} = o, eje = (a, b) => [...a, Math.atan2(b[1] - a[1], b[0] - a[0])], largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Estructura blanca de tubos que refuerza las fachadas: al sur de Gobierno y al poniente del edificio 15
for (const [id, a, b, fondo, n, que] of [
  ['edificio-1', [-127.5, 66.3], [-45.6, 78.8], 8.4, 12, 'Estructura blanca de tubos inclinados frente a la fachada sur de Gobierno'],
  ['edificio-15', [-138.3, 17.6], [-143.3, 49.2], 3.2, 5, 'Estructura blanca de tubos en la fachada poniente, tramo norte'],
  ['edificio-15', [-145.5, 63.5], [-149.7, 95.5], 3.2, 5, 'Estructura blanca de tubos en la fachada poniente, tramo sur']]) {
  const L = largo(a, b), M = eje(a, b); o.grupo(`${id}-tubos-${Math.round(a[1])}`, {marco: M, edificio: id, clase: 'observado', fuente: [F.V, F.B, F.T], que}, celosiaTubos({L, fondo, n}));
  o.despejar([a, b].map(p => [p[0] - fondo / 2 * Math.sin(M[2]), p[1] + fondo / 2 * Math.cos(M[2])]), fondo / 2 + 1);
}
{ // Entrada principal: cubierta blanca, faldón guinda y letras plateadas encima, reja blanca
  const a = [-92.3, 116.9], b = [-73.3, 119.7], L = largo(a, b);
  o.grupo('entrada-principal', {marco: eje(a, b), clase: 'observado', fuente: [F.B, 'lugar entre los edificios 2 y 3, según el plano oficial', F.T], que: 'Cubierta blanca con faldón guinda, nombre de la escuela en letras plateadas y reja blanca'}, [
    ['c', 'panelBlanco', L / 2, -1.6, 3.1, L, 5.6, 0.35], ['c', 'muroMorado', L / 2, 1.25, 3.05, L + 0.6, 0.35, 1.15], ['c', 'panelBlanco', L / 2, 1.3, 2.9, L + 0.6, 0.45, 0.18],
    ['r', 'ESCUELA NACIONAL DE CIENCIAS BIOLOGICAS', L / 2, 1.3, 4.15, L - 1.2, 0.8, Math.PI / 2, '#c9cdd0'], ['r', 'ESCUELA NACIONAL DE CIENCIAS BIOLOGICAS', L / 2, 1.2, 4.15, L - 1.2, 0.8, -Math.PI / 2, '#c9cdd0'],
    ['c', 'panelBlanco', 0.2, -0.4, 0, 0.5, 3, 3.1], ['c', 'panelBlanco', L - 0.2, -0.4, 0, 0.5, 3, 3.1], ['c', 'panelBlanco', 6.3, 0.45, 0, 0.35, 0.35, 3.1],
    ['c', 'panelBlanco', 6.6, 0.45, 0.15, 0.09, 0.09, 2.7, [Math.floor((L - 7) / 0.28), 0.28]], ['c', 'panelBlanco', (L + 6.2) / 2, 0.45, 0.15, L - 6.4, 0.1, 0.12], ['c', 'panelBlanco', (L + 6.2) / 2, 0.45, 2.7, L - 6.4, 0.1, 0.12],
    ['r', 'IPN', (L + 6.2) / 2, 0.56, 0.7, 3.6, 1.3, Math.PI / 2, '#4a2530']]);
  o.despejar([a, b], 3);
}
for (const id of ['edificio-4', 'edificio-6']) { // Costillas rojas sobre la azotea
  const {M, L, W} = o.rect(ed[id]), n = 6; o.grupo(`${id}-costillas`, {marco: M, edificio: id, clase: 'observado', fuente: [F.V, F.B, 'número aproximado'], que: 'Costillas a lo ancho de la azotea roja'}, [L > W ? ['c', 'tejaRoja', L * 0.12, W / 2, 3 * N + 0.05, 0.5, W * 0.55, 0.45, [n, L * 0.76 / (n - 1)]] : ['c', 'tejaRoja', L / 2, W * 0.12, 3 * N + 0.05, L * 0.55, 0.5, 0.45, [1, 0, 1, 0, n, W * 0.76 / (n - 1)]]]);
}
{ // Azoteas de la zona anexa
  o.grupo('edificio-52-cubo', {marco: [208, -112.5, 0.145], edificio: 'edificio-52', clase: 'observado', fuente: [F.V, F.T], que: 'Cubo rojo sobre la azotea'}, [['c', 'tejaRoja', 0, 0, 2 * N, 6, 5.2, 2.4]]);
  o.grupo('edificio-50-anexo-techo', {edificio: 'edificio-50', clase: 'observado', fuente: [F.V], que: 'Techo rojizo del anexo oriente'}, [['s', 'tejaRoja', ed['edificio-50'].poligonos[1].exterior, 2 * N + 0.08, 0.06]]);
}
await o.guardar('Detalle fino de la ENCB Santo Tomás. La planta sale de OpenStreetMap, Overture y el plano oficial; la estructura blanca, la entrada y los techos siguen fotos públicas y la vista satelital, con medidas estimadas. Sin levantamiento de campo.');
