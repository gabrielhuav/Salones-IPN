// Lleva al mapa general los tonos de azotea corregidos en cada escuela, emparejados por su huella de OSM.
//   node campus-zacatenco/tonos-escuelas.mjs     (antes de construir-croquis.mjs)
import {readFileSync, writeFileSync} from 'node:fs';
const url = f => new URL(f, import.meta.url), leer = f => JSON.parse(readFileSync(url(f), 'utf8')), lista = o => [o].flat().filter(Boolean);
const m = leer('maqueta.json'), texto = readFileSync(url('referencia-aerea.json'), 'utf8'), a = JSON.parse(texto), tono = new Map(); let n = 0;
// Una huella partida en secciones (edificio Z) toma el tono de su sección más grande.
const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
for (const s of ['esime-zacatenco', 'esiqie', 'esit', 'esfm', 'esia-zacatenco', 'encb-zacatenco', 'upiem']) for (const e of leer(`../campus-${s}/maqueta.json`).edificios) {
  const t = leer(`../campus-${s}/referencia-aerea.json`).azoteas[e.id], k = area(e.poligonos[0].exterior); if (!t || s === 'esit' && e.id !== 'cuerpo-principal') continue;
  for (const o of lista(e.osm)) if (!(tono.get(o)?.k > k)) tono.set(o, {t, k});
}
// ESCOM guarda los suyos en su propio visor.
const E = JSON.parse(readFileSync(url('../campus-escom/referencia-aerea.js'), 'utf8').match(/AZOTEAS = (\{.*?\});/s)[1]);
for (const [o, id] of [[753788859, 'GOB'], [293808593, 'LAB'], [293808596, '1'], [293808598, '2'], [1046691114, '3'], [1088051103, '4'], [1088051110, 'AUD']]) tono.set(`way/${o}`, {t: E[id]});
tono.set('way/293806675', {t: '#7d463d'}); // ESIT: la huella de OSM reúne las naves rojas y el edificio principal
tono.set('way/293804734', {t: '#84574c'}); // Pesados: mitad roja y mitad gris parda
for (const e of m.edificios) for (const o of lista(e.osm)) { const x = tono.get(o); if (x && a.azoteas[e.id] !== x.t) { a.azoteas[e.id] = x.t; n++; } }
const i = texto.indexOf('"azoteas"'), f = texto.indexOf('}', i) + 1;
writeFileSync(url('referencia-aerea.json'), texto.slice(0, i) + '"azoteas": ' + JSON.stringify(a.azoteas) + texto.slice(f)); console.log(n, 'azoteas al día');
