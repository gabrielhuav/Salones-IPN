// Puertas, vigilantes y trolebús de la vista de ESCOM. build.mjs escribe con esto accesos-escom.js.
// Las puertas ocupan los vanos que ya tenía la reja; los dos accesos documentados conservan su portón y su caseta y sólo reciben vigilantes.
import fs from 'node:fs/promises';
import {ORIGINAL as d} from './model-data.js';
import {tramosReja, juntoALaAvenida} from './reja-escom.js';
import {enFoso} from './subsuelo-escom.js';
import {colocarPuertas} from '../generador-planteles/puertas-ipn.mjs';
import {transporte} from '../campus-zacatenco/trolebus.mjs';

export async function accesosEscom() {
  const geo = JSON.parse(await fs.readFile(new URL('./georreferencia.json', import.meta.url), 'utf8'));
  const M = ([u, v]) => [(u - 895) * d.metersPerPixel, (v - 390) * d.metersPerPixel], sitio = d.site.map(M), tramos = tramosReja(d);
  // Vano que dejan dos tramos vecinos del mismo lado, o los dos remetidos de la cafetería.
  const vanos = []; for (let i = 0; i < tramos.length; i++) for (let j = 0; j < tramos.length; j++) {
    const [a, b] = tramos[i], [p, q] = tramos[j], l = Math.hypot(p[0] - b[0], p[1] - b[1]), u = [(b[0] - a[0]), (b[1] - a[1])], n = Math.hypot(...u);
    if (i !== j && l > 1.6 && l < 14.5 && ((p[0] - b[0]) * u[0] + (p[1] - b[1]) * u[1]) / n / l > 0.97) vanos.push({x: (b[0] + p[0]) / 2, z: (b[1] + p[1]) / 2, ancho: l, tipo: Math.hypot((b[0] + p[0]) / 2 - 56.4, (b[1] + p[1]) / 2 - 102.2) < 4 ? 'servicio' : 'peatonal'});
  }
  const caminos = d.walkways.map(w => ({tipo: 'peatonal', puntos: w.map(M)})), poligonos = l => (l ?? []).map(p => ({exterior: (p.polygon ?? p).map(M)}));
  const m = {unidad: {plano: d.unit.plan}, predio: [sitio], caminos, arboles: d.explicitTrees.map(M), edificios: d.buildings.map(b => ({poligonos: poligonos(b.polygons)})),
    superficies: [{tipo: 'cancha', poligonos: [...poligonos(d.courts), ...poligonos(d.parkingPolygons)]}], entorno: {barda: {tramos, accesos: vanos}}};
  const puertas = colocarPuertas(m, {soloVehicular: true}).filter(p => !enFoso(...p.centro)); // el vano sobre la rampa del subterráneo no lleva puerta
  const documentada = (id, vigilantes) => { const c = M(d.gates.find(g => g.id === id).point); return {id: id === 'GOBIERNO' ? 'Gobierno' : 'Principal', centro: c, a: c, b: c, dentro: [0, 1], tipo: id === 'GOBIERNO' ? 'vehicular' : 'peatonal', hojas: null, columnas: false, caseta: null, pluma: null, vigilantes,
    certeza: 'documentada', fuente: 'Plan integral de regreso 2020, pp. 26–28: portón y caseta. Vigilantes ilustrativos.', piso: 0.34}; };
  // Gobierno: junto a la pluma y en la caseta. Principal: a un lado del pórtico y ante la ventanilla.
  const [a, b] = [sitio[1], sitio[2]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], G = (t, v, giro) => [a[0] + u[0] * t - u[1] * v, a[1] + u[1] * t + u[0] * v, Math.atan2(u[1], u[0]) + Math.PI + giro].map(n => Math.round(n * 1000) / 1000);
  const c = M(d.gates.find(g => g.id === 'PRINCIPAL').point), g = 0.76, P = (x, z, giro) => [c[0] + x * Math.cos(g) - z * Math.sin(g), c[1] + x * Math.sin(g) + z * Math.cos(g), g + giro].map(n => Math.round(n * 1000) / 1000);
  puertas.unshift(documentada('PRINCIPAL', [P(-1.7, 0.9, 0.3), P(4.6, 1.1, -0.2)]), documentada('GOBIERNO', [G(6.3, 1.6, 0.3), G(3.5, 6.2, Math.PI)]));
  // Puerta de OSM node/9770785820 en la reja de la avenida: access=no, así que se dibuja cerrada, sólo con sus columnas.
  { const A = juntoALaAvenida(d, 128.7, 9.9), B = juntoALaAvenida(d, 132.1, 9.9), C = juntoALaAvenida(d, 130.4, 9.9), D2 = juntoALaAvenida(d, 130.4, 10.9), r = p => p.map(v => Math.round(v * 100) / 100); puertas.push({id: 'Avenida', centro: r(C), a: r(A), b: r(B), dentro: r([D2[0] - C[0], D2[1] - C[1]]), tipo: 'peatonal', hojas: null, caseta: null, pluma: null, vigilantes: [], certeza: 'documentada', fuente: 'OpenStreetMap node/9770785820, access=no. Se dibuja cerrada.'}); }
  // La misma línea que en el plano general, llevada al marco propio de ESCOM con su calibración.
  const [[xe, xn], [ze, zn], [ce, cn]] = geo.calibracion.matrizAfinEsteNorte, o = geo.calibracion.origen, R = 6378137, rad = Math.PI / 180, D = xe * zn - xn * ze;
  const aModelo = ([lat, lon]) => { const e = (lon - o[1]) * rad * R * Math.cos(o[0] * rad) - ce, n = (lat - o[0]) * rad * R - cn; return [(e * zn - n * ze) / D, (n * xe - e * xn) / D]; };
  // El trolebús circula por su carril, junto a la banqueta, y no por el eje de la calzada: se recorre con sus postes, paradas y cables.
  const alCarril = t => { const lado = (l, d) => l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / n * d, p[1] + (b[0] - a[0]) / n * d].map(v => Math.round(v * 100) / 100); });
    const atras = (o, d) => { o[0] = Math.round((o[0] + Math.sin(o[2]) * d) * 100) / 100; o[1] = Math.round((o[1] - Math.cos(o[2]) * d) * 100) / 100; };
    // Postes a un metro de la guarnición, con el brazo hacia la calle.
    t.postes = t.postes.map(([x, z]) => { let m = [Infinity]; for (const l of t.tramos) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], s = Math.max(0, Math.min(L, (x - a[0]) * u[0] + (z - a[1]) * u[1])), q = [a[0] + u[0] * s, a[1] + u[1] * s], d = Math.hypot(q[0] - x, q[1] - z), r = l[0][0] > l.at(-1)[0] ? 5.9 : 5.5; if (d < m[0]) m = [d, q[0] - u[1] * r, q[1] + u[0] * r, Math.atan2(-u[1], -u[0])]; } return m.slice(1).map((v, i) => +v.toFixed(i < 2 ? 2 : 4)); });
    t.tramos = t.tramos.map(l => lado(l, l[0][0] > l.at(-1)[0] ? 3.3 : 2.9));
    for (const p of t.paradas) { const q = [p.x, p.z, p.giro]; atras(q, Math.abs(p.giro) < 1.57 ? 1.1 : 1);
      // El parabús se arrima a la banqueta: a lo más 4,7 m del carril.
      const d = Math.min(...t.tramos.flatMap(l => l.slice(1).map((b, i) => { const a = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(0, Math.min(L, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L)); return Math.hypot(a[0] + (b[0] - a[0]) * s / L - q[0], a[1] + (b[1] - a[1]) * s / L - q[1]); }))); if (d > 4.7) atras(q, 4.7 - d); [p.x, p.z] = q; }
    t.unidades = t.unidades.map(([x, z, g]) => [Math.round((x - Math.sin(g) * 2.9) * 100) / 100, Math.round((z + Math.cos(g) * 2.9) * 100) / 100, g]); return t; };
  // El Metro Politécnico queda fuera del plano de ESCOM, a unos 340 m de su puerta sur: sólo lo dibuja el visor, en su lugar real.
  const {metro} = transporte({aModelo, plano: {xMin: -700, xMax: 700, zMin: -600, zMax: 900}, unidades: 0});
  return {puertas, metro, transporte: alCarril(transporte({aModelo, plano: d.unit.plan, edificios: [...m.edificios.flatMap(e => e.poligonos.map(p => p.exterior)), [[1.6, 1.6], [5.4, 1.6], [5.4, 6.4], [1.6, 6.4]].map(([t, v]) => G(t, v, 0).slice(0, 2))], rejas: tramos, caminos, puertas, unidades: 1}))};
}
