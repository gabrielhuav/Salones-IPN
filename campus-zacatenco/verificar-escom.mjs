// Comprueba que la ESCOM del plano general es la de campus-escom y que nada quedó dibujado dos veces. Lo llama verificar-planteles-ipn.mjs.
import {trazoEscom, ID} from './escom.mjs';
import {puntoEnAnillo, centroide} from '../generador-planteles/geometria.mjs';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function verificarEscom(m, detalle, nombres, assert) {
  const t = trazoEscom(m.unidad.origen), ids = new Set(Object.values(ID)), propios = m.edificios.filter(e => ids.has(e.id));
  assert.equal(propios.length, ids.size, 'Zacatenco: faltan edificios de ESCOM');
  for (const e of propios) {
    const q = t.edificios.find(x => x.id === e.id);
    assert.deepEqual(e.poligonos, q.poligonos, `Zacatenco: la huella de ${e.id} no es la de campus-escom (node campus-zacatenco/actualizar-escom.mjs)`);
    assert.equal(e.pisos, q.pisos, 'Zacatenco: pisos de ' + e.id);
  }
  // Ninguna construcción, árbol o lugar de auto de la versión anterior sigue debajo.
  for (const e of m.edificios) if (!ids.has(e.id)) assert(!t.enPredio(centroide(e.poligonos[0].exterior)), 'Zacatenco: construcción repetida en ESCOM: ' + e.id);
  for (const p of [...m.arboles, ...m.entorno.arbolesObservados]) assert(!t.cubre(p), 'Zacatenco: árbol repetido en ESCOM: ' + p);
  const plazas = m.entorno.cajones.flatMap(c => c.plazas), suyas = m.entorno.cajones.find(c => c.osm === 'escom/estacionamientos').plazas;
  assert.deepEqual(suyas, detalle.plazas, 'Zacatenco: lugares de auto de ESCOM');
  for (const p of suyas) assert(plazas.every(q => q === p || dist(p, q) > 1.5), 'Zacatenco: autos encimados en ' + p);
  const huellas = m.edificios.flatMap(e => e.poligonos.map(p => p.exterior));
  for (const [x, z] of suyas) assert(!huellas.some(h => puntoEnAnillo([x, z], h)), 'Zacatenco: auto dentro de un edificio en ' + [x, z]);
  // Sus puertas y su reja, completas; la cancha hundida y la rampa, abiertas en el suelo.
  assert.deepEqual(m.entorno.puertas.filter(p => p.id.startsWith('ESCOM-')).map(p => p.centro), t.puertas.map(p => p.centro), 'Zacatenco: puertas de ESCOM');
  for (const l of t.rejas) assert(m.entorno.barda.tramos.some(([a]) => dist(a, l[0]) < .01), 'Zacatenco: falta reja de ESCOM');
  assert.deepEqual(m.entorno.escuelaDetallada.huecos, detalle.huecos);
  for (const g of new Set(detalle.mallas.map(q => q.grupo))) assert(g === 'exterior' || m.edificios.some(e => e.id === g && e.propia), 'Zacatenco: grupo sin edificio ' + g);
  for (const n of nombres) for (const pieza of ['Escuela_detallada', 'Vegetacion_escom', 'Escom_concreto_escom_1', 'Escom_vidrio_cic_1']) assert(n.has(pieza), 'Zacatenco: falta ' + pieza + ' en el GLB');
}
