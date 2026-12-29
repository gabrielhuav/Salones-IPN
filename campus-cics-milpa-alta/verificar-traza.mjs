// Revisión de la traza aproximada del CICS Milpa Alta. La llama verificar-planteles-ipn.mjs.
// Comprueba lo que Gabriel pide en todas las maquetas: nada flota, ningún árbol sobre canchas, calles ni edificios, y todo dentro del polígono.
import {readFileSync} from 'node:fs';
import {proyeccion, puntoEnAnillo} from '../generador-planteles/geometria.mjs';

export function verificarTraza(maqueta, assert) {
  const s = maqueta.unidad.slug, piezas = maqueta.arquitectura.grupos.flatMap(g => g.piezas.map(p => ({...p, grupo: g.nombre})));
  assert(maqueta.unidad.aviso.includes('aproximados'), `${s}: el aviso de posiciones aproximadas`);
  for (const g of maqueta.arquitectura.grupos) {
    assert(['documentado', 'foto', 'ilustrativo'].includes(g.certeza) && g.nota, `${s}: ${g.nombre} sin certeza o nota`);
    assert(g.certeza === 'ilustrativo' || g.fuente, `${s}: ${g.nombre} sin fuente`);
  }
  const numeros = d => (Array.isArray(d) ? d.flatMap(numeros) : d && typeof d === 'object' ? Object.values(d).filter(v => typeof v !== 'string').flatMap(numeros) : [d]);
  for (const p of piezas) assert(numeros(p.d).every(v => Number.isFinite(v)), `${s}: número inválido en ${p.grupo} / ${p.n}`);

  // Árboles: tronco apoyado en su nivel, dentro del polígono y fuera de canchas, estacionamiento, calles y construcciones.
  const conif = piezas.filter(p => p.t === 'coniferas').flatMap(p => p.d.map(k => [k[0], k[1], k[2], k[4]])), frond = piezas.filter(p => p.t === 'frondosas').flatMap(p => p.d);
  const troncos = piezas.filter(p => p.n === 'Tronco').flatMap(p => p.d), arboles = [...conif, ...frond];
  assert(arboles.length > 300, `${s}: arbolado`);
  assert.equal(troncos.length, arboles.length, `${s}: un tronco por árbol`);
  const vedadas = maqueta.superficies.filter(k => ['cancha', 'estacionamiento'].includes(k.tipo)).map(k => [k.osm, k.poligonos[0].exterior]);
  const dist = ([x, z], [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); };
  // Copas y cubiertas de Esri se guardan desde el origen anterior: se pasan al del modelo.
  const leer = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
  const aerea = leer('referencia-aerea.json'), osm = leer('osm.json'), pr = proyeccion(maqueta.unidad.origen);
  assert.equal(aerea.verdePorZona.length, 50, `${s}: contraste aéreo de las 50 zonas`);
  assert.equal(aerea.cubiertas.length, 5, `${s}: cinco cubiertas de referencia`);
  assert.deepEqual(aerea.desfaseOsmImagen, [0, 0], `${s}: no alinear con huellas hipotéticas`);
  for (const e of maqueta.edificios.filter(e => e.fachada.tipo === 'paneles')) {
    assert.equal(e.azotea, aerea.azoteas.comun, `${s}: tono de ${e.id}`);
  }
  const [ox, oz] = pr.aModelo(aerea.origen), r2 = v => Math.round(v * 100) / 100;
  // Las cinco cubiertas vistas en Esri, sin nombre, deben coincidir con las huellas abiertas de los cinco edificios.
  for (const {sector, limites: [a, b, c, d]} of aerea.cubiertas) {
    const p = [(a + c) / 2 + ox, (b + d) / 2 + oz];
    assert(maqueta.edificios.some(e => e.fachada.tipo === 'paneles' && puntoEnAnillo(p, e.poligonos[0].exterior)), `${s}: ningún edificio bajo la cubierta ${sector} de Esri`);
  }
  const huellas = leer('huellas-google.json').huellas, trazo = leer('traza.json');
  for (const e of trazo.edificios) {
    const q = maqueta.edificios.find(k => k.id === e.id).poligonos[0].exterior, h = huellas.find(k => k.id === e.huella).puntos.slice(0, -1).map(pr.aModelo);
    assert(q.length === h.length && q.every((p, i) => Math.hypot(p[0] - h[i][0], p[1] - h[i][1]) < .02), `${s}: ${e.id} fuera de su huella abierta`);
  }
  const contorno = osm.contornos.find(k => k.osm === 'way/673034514').puntos.map(pr.aModelo);
  for (const id of ['way/861038641', 'way/673035268']) {
    const eje = osm.elementos.find(k => k.osm === id).puntos.map(pr.aModelo), tramo = maqueta.caminos.find(k => k.osm === id);
    assert(tramo?.puntos.length >= 2 && tramo.puntos.every(p => eje.slice(1).some((b, i) => dist(p, eje[i], b) < .02)), `${s}: ${id} fuera de su eje de OSM`);
  }
  const candidatas = new Set(aerea.copas.map(([x, z, r]) => [r2(x + ox), r2(z + oz), r].join()));
  const observadas = conif.filter(p => candidatas.has(p.slice(0, 3).join()));
  assert(observadas.length >= 200, `${s}: faltan copas de referencia`);
  for (const p of observadas) {
    assert(puntoEnAnillo(p, contorno), `${s}: copa fuera del contorno de OSM`);
  }
  const borde = (p, anillo) => Math.min(...anillo.map((a, i) => dist(p, a, anillo[(i + 1) % anillo.length])));
  for (const [x, z, r, y] of arboles) {
    const q = [x, z], en = `en ${x}, ${z}`;
    assert(maqueta.predio.some(a => puntoEnAnillo(q, a)), `${s}: árbol fuera del polígono ${en}`);
    for (const [n, a] of vedadas) assert(!puntoEnAnillo(q, a) && borde(q, a) > r, `${s}: copa sobre ${n} ${en}`);
    for (const e of maqueta.edificios) assert(!puntoEnAnillo(q, e.poligonos[0].exterior) && borde(q, e.poligonos[0].exterior) > r * 0.9, `${s}: copa sobre ${e.nombre} ${en}`);
    for (const c of maqueta.caminos.filter(k => k.tipo === 'servicio')) for (let i = 1; i < c.puntos.length; i++) assert(dist(q, c.puntos[i - 1], c.puntos[i]) > 2.5 + 0.4, `${s}: tronco sobre ${c.osm} ${en}`);
    assert(troncos.some(t => t[0] === x && t[1] === z && t[3] <= y + 0.01), `${s}: árbol sin tronco ${en}`);
  }

  // Nada flota: cada caja o cilindro se apoya en un nivel de suelo, en la azotea o en otra pieza de su grupo o de un edificio.
  const cajas = piezas.filter(p => ['cajas', 'cilindros', 'barras', 'prismas', 'coniferas', 'frondosas'].includes(p.t)).flatMap(p => p.d.map(k => {
    if (p.t === 'cajas') { const g = k[6] ?? 0, c = Math.abs(Math.cos(g)), n = Math.abs(Math.sin(g)), w = (k[2] * c + k[3] * n) / 2, f = (k[2] * n + k[3] * c) / 2; return {p, x0: k[0] - w, x1: k[0] + w, z0: k[1] - f, z1: k[1] + f, y0: k[4], y1: k[4] + k[5]}; }
    if (p.t === 'cilindros') { const r = Math.max(k[2], k[5] ?? 0); return {p, x0: k[0] - r, x1: k[0] + r, z0: k[1] - r, z1: k[1] + r, y0: k[3], y1: k[3] + k[4]}; }
    if (p.t === 'barras') { const h = k[6] / 2; return {p, x0: Math.min(k[0], k[3]) - h, x1: Math.max(k[0], k[3]) + h, z0: Math.min(k[2], k[5]) - h, z1: Math.max(k[2], k[5]) + h, y0: Math.min(k[1], k[4]) - h, y1: Math.max(k[1], k[4]) + h}; }
    if (p.t === 'coniferas' || p.t === 'frondosas') return null;
    const xs = k.p.map(a => a[0]), zs = k.p.map(a => a[1]); return {p, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0: k.b, y1: k.b + k.a};
  })).filter(Boolean);
  for (const e of maqueta.edificios) { const a = e.poligonos[0].exterior, xs = a.map(k => k[0]), zs = a.map(k => k[1]); cajas.push({p: {n: e.id, grupo: 'Edificios'}, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0: e.base, y1: e.base + e.pisos * maqueta.alturaPiso, edificio: true}); }
  const tol = 0.12, toca = (a, b) => a.x0 <= b.x1 + tol && a.x1 >= b.x0 - tol && a.z0 <= b.z1 + tol && a.z1 >= b.z0 - tol && a.y0 <= b.y1 + tol && a.y1 >= b.y0 - tol;
  const apoyadas = new Set(cajas.filter(c => c.y0 <= 0.02 || c.edificio)), cola = [...apoyadas];
  while (cola.length) { const a = cola.pop(); for (const b of cajas) if (!apoyadas.has(b) && toca(a, b)) { apoyadas.add(b); cola.push(b); } }
  const sueltas = cajas.filter(c => !apoyadas.has(c));
  assert.equal(sueltas.length, 0, `${s}: piezas flotantes: ${[...new Set(sueltas.map(c => `${c.p.grupo}/${c.p.n} (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.z0.toFixed(1)})`))].slice(0, 8).join('; ')}`);
}
