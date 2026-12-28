// Puertas, vigilantes y trolebús de la vista de ESCOM. build.mjs escribe con esto accesos-escom.js.
// Las puertas ocupan los vanos que ya tenía la reja; los dos accesos documentados conservan su portón y su caseta y sólo reciben vigilantes.
import fs from 'node:fs/promises';
import {ORIGINAL as d} from './model-data.js';
import {tramosReja} from './reja-escom.js';
import {colocarPuertas} from '../generador-planteles/puertas-ipn.mjs';
import {transporte} from '../campus-zacatenco/trolebus.mjs';

export async function accesosEscom() {
  const geo = JSON.parse(await fs.readFile(new URL('./georreferencia.json', import.meta.url), 'utf8'));
  const M = ([u, v]) => [(u - 895) * d.metersPerPixel, (v - 390) * d.metersPerPixel], sitio = d.site.map(M), tramos = tramosReja(d);
  // Vano que dejan dos tramos vecinos del mismo lado, o los dos remetidos de la cafetería.
  const vanos = []; for (let i = 0; i < tramos.length; i++) for (let j = 0; j < tramos.length; j++) {
    const [a, b] = tramos[i], [p, q] = tramos[j], l = Math.hypot(p[0] - b[0], p[1] - b[1]), u = [(b[0] - a[0]), (b[1] - a[1])], n = Math.hypot(...u);
    if (i !== j && l > 1.6 && l < 14.5 && ((p[0] - b[0]) * u[0] + (p[1] - b[1]) * u[1]) / n / l > 0.97) vanos.push({x: (b[0] + p[0]) / 2, z: (b[1] + p[1]) / 2, ancho: l, tipo: 'peatonal'});
  }
  const caminos = d.walkways.map(w => ({tipo: 'peatonal', puntos: w.map(M)})), poligonos = l => (l ?? []).map(p => ({exterior: (p.polygon ?? p).map(M)}));
  const m = {unidad: {plano: d.unit.plan}, predio: [sitio], caminos, arboles: d.explicitTrees.map(M), edificios: d.buildings.map(b => ({poligonos: poligonos(b.polygons)})),
    superficies: [{tipo: 'cancha', poligonos: [...poligonos(d.courts), ...poligonos(d.parkingPolygons)]}], entorno: {barda: {tramos, accesos: vanos}}};
  const puertas = colocarPuertas(m, {soloVehicular: true, propias: [{x: 133.15, z: -58.7, hojas: null}]});
  const documentada = (id, vigilantes) => { const c = M(d.gates.find(g => g.id === id).point); return {id: id === 'GOBIERNO' ? 'Gobierno' : 'Principal', centro: c, a: c, b: c, dentro: [0, 1], tipo: id === 'GOBIERNO' ? 'vehicular' : 'peatonal', hojas: null, columnas: false, caseta: null, pluma: null, vigilantes,
    certeza: 'documentada', fuente: 'Plan integral de regreso 2020, pp. 26–28: portón y caseta. Vigilantes ilustrativos.', piso: 0.34}; };
  // Gobierno: junto a la pluma y en la caseta. Principal: a un lado del pórtico y ante la ventanilla.
  const [a, b] = [sitio[1], sitio[2]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], G = (t, v, giro) => [a[0] + u[0] * t - u[1] * v, a[1] + u[1] * t + u[0] * v, Math.atan2(u[1], u[0]) + Math.PI + giro].map(n => Math.round(n * 1000) / 1000);
  const c = M(d.gates.find(g => g.id === 'PRINCIPAL').point), g = 0.76, P = (x, z, giro) => [c[0] + x * Math.cos(g) - z * Math.sin(g), c[1] + x * Math.sin(g) + z * Math.cos(g), g + giro].map(n => Math.round(n * 1000) / 1000);
  puertas.unshift(documentada('PRINCIPAL', [P(-1.7, 0.9, 0.3), P(4.6, 1.1, -0.2)]), documentada('GOBIERNO', [G(6.3, 1.6, 0.3), G(3.5, 6.2, Math.PI)]));
  // La misma línea que en el plano general, llevada al marco propio de ESCOM con su calibración.
  const [[xe, xn], [ze, zn], [ce, cn]] = geo.calibracion.matrizAfinEsteNorte, o = geo.calibracion.origen, R = 6378137, rad = Math.PI / 180, D = xe * zn - xn * ze;
  const aModelo = ([lat, lon]) => { const e = (lon - o[1]) * rad * R * Math.cos(o[0] * rad) - ce, n = (lat - o[0]) * rad * R - cn; return [(e * zn - n * ze) / D, (n * xe - e * xn) / D]; };
  return {puertas, transporte: transporte({aModelo, plano: d.unit.plan, edificios: [...m.edificios.flatMap(e => e.poligonos.map(p => p.exterior)), [[1.6, 1.6], [5.4, 1.6], [5.4, 6.4], [1.6, 6.4]].map(([t, v]) => G(t, v, 0).slice(0, 2))], rejas: tramos, caminos, puertas, unidades: 1})};
}
