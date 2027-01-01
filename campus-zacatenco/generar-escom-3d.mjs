// Lleva al plano general de Zacatenco la ESCOM en 3D de campus-escom, con el CIC y el camino al Metro. No necesita navegador ni WebGL.
//   node campus-zacatenco/generar-escom-3d.mjs             escribe campus-zacatenco/escom-detallada.json
//   node campus-zacatenco/generar-escom-3d.mjs --comprobar  dice si ESCOM cambió y este archivo quedó viejo
// De dónde sale cada cosa:
//   ESCOM_IPN_sin_marca.glb        edificios por fuera, puentes, patios, canchas, subterráneo, explanada y jardines
//   vialidades-escom.js            calles de alrededor
//   entorno-metro.js, cic-escom.js CIC, su estacionamiento, el andador techado y lo que se ve hasta el Metro
// La reja y las puertas las pone rejas.mjs; los árboles y los autos los dibuja el visor del conjunto en los mismos lugares.
// Se quedan sólo en el mapa de ESCOM: salones por dentro, personas y muebles muy chicos.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {aConjunto, ID} from './escom.mjs';
import {puntoEnAnillo, centroide} from '../generador-planteles/geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), escom = path.resolve(aqui, '../campus-escom'), SALIDA = path.join(aqui, 'escom-detallada.json');
const FUENTES = ['ESCOM_IPN_sin_marca.glb', 'campus_editado.json', 'georreferencia.json', 'calles-escom.js', 'trazo-calles.js', 'vialidades-escom.js', 'entorno-metro.js', 'cic-escom.js', 'reja-escom.js', 'accesos-escom.js', 'subsuelo-escom.js'];
const huellas = Object.fromEntries(await Promise.all(FUENTES.map(async f => { let b = await fs.readFile(path.join(escom, f)); if (!f.endsWith('.glb')) b = b.toString('utf8').replace(/\r\n/g, '\n'); return [f, crypto.createHash('sha256').update(b).digest('hex').slice(0, 16)]; })));
if (process.argv.includes('--comprobar')) {
  const antes = JSON.parse(await fs.readFile(SALIDA, 'utf8')).fuentes, viejos = FUENTES.filter(f => antes[f] !== huellas[f]);
  // Aviso y no error: subir cambios de ESCOM no debe quedar detenido por el mapa grande.
  if (viejos.length) console.log(`::warning title=Mapa completo de Zacatenco::ESCOM cambió (${viejos.join(', ')}). Para que se vea en el mapa completo: node campus-zacatenco/actualizar-escom.mjs`);
  else console.log('ok: el mapa completo de Zacatenco lleva la ESCOM vigente.');
  process.exit(0);
}

// ── Three y los módulos de ESCOM sin navegador: los lienzos anotan lo que se les dibuja para repetirlo en el visor ──
const mapa = JSON.parse((await fs.readFile(path.join(escom, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (n, ctx, sig) => (mapa[n] ? {url: pathToFileURL(path.resolve(escom, mapa[n])).href, format: 'module', shortCircuit: true} : sig(n, ctx))});
const PROPIEDADES = ['fillStyle', 'font', 'textAlign', 'textBaseline'], METODOS = ['fillRect', 'fillText', 'beginPath', 'arc', 'fill'];
globalThis.document = {createElement() {
  const c = {width: 300, height: 150, style: {}, pasos: [], getContext: () => c.ctx}, x = c.ctx = {createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}), putImageData() {}, measureText: t => ({width: t.length * 8})};
  for (const p of PROPIEDADES) Object.defineProperty(x, p, {set: v => c.pasos.push([p, v]), get: () => ''});
  for (const m of METODOS) x[m] = (...a) => c.pasos.push([m, ...a]);
  return c;
}};
const THREE = await import('three');
const {origen} = JSON.parse(await fs.readFile(path.join(aqui, 'maqueta.json'), 'utf8')).unidad, a = aConjunto(origen), M = a.m;
const predio = JSON.parse(await fs.readFile(path.join(aqui, 'maqueta.json'), 'utf8')).predio[0], plano = JSON.parse(await fs.readFile(path.join(aqui, 'maqueta.json'), 'utf8')).unidad.plano;

// ── Bolsas de triángulos por grupo, acabado y color ──
const porNombre = new Map(); let actual = '';
const bolsas = new Map(), rotulos = [], arboles = [], color = new THREE.Color();
const hex = c => '#' + c.getHexString(THREE.SRGBColorSpace);
function poner(grupo, acabado, tono, t) { const k = grupo + '|' + acabado; if (!bolsas.has(k)) bolsas.set(k, new Map()); const b = bolsas.get(k); if (!b.has(tono)) b.set(tono, []); b.get(tono).push(t); }
const resta = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cruz = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const DENTRO = [plano.xMin + 2, plano.xMax - 2, plano.zMin + 2, plano.zMax - 2];
/** Añade un triángulo en metros de ESCOM. */
function triangulo(grupo, acabado, tono, p, q, r, {dy = 0, doble = false} = {}) {
  const t = [p, q, r].map(([x, y, z]) => [M[0] * x + M[1] * z + M[2], y + dy, M[3] * x + M[4] * z + M[5]]), n = cruz(resta(t[1], t[0]), resta(t[2], t[0])), area = Math.hypot(...n) / 2;
  if (area < 1e-5 || t.some(([x,, z]) => x < DENTRO[0] || x > DENTRO[1] || z < DENTRO[2] || z > DENTRO[3])) return;
  // Caras que miran al piso y quedan pegadas a él: nunca se ven.
  if (!doble && n[1] / area / 2 < -.98 && Math.max(t[0][1], t[1][1], t[2][1]) < .6 && Math.min(t[0][1], t[1][1], t[2][1]) > -.4) return;
  { if (!porNombre.has(actual)) porNombre.set(actual, [0, 0]); const c = porNombre.get(actual); c[0] += doble ? 2 : 1; c[1] += area; }
  poner(grupo, acabado, tono, t); if (doble) poner(grupo, acabado, tono, [t[0], t[2], t[1]]);
}

// ── 1. GLB de ESCOM ──
const b = await fs.readFile(path.join(escom, 'ESCOM_IPN_sin_marca.glb')), nj = b.readUInt32LE(12), G = JSON.parse(b.subarray(20, 20 + nj)), bin = b.subarray(20 + nj + 8);
const TIPO = {5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array}, CUANTOS = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4};
const leidos = new Map(); function leer(i) { if (leidos.has(i)) return leidos.get(i); const s = G.accessors[i], v = G.bufferViews[s.bufferView], T = TIPO[s.componentType], n = CUANTOS[s.type], ini = (v.byteOffset ?? 0) + (s.byteOffset ?? 0), paso = v.byteStride ?? T.BYTES_PER_ELEMENT * n, o = new T(s.count * n); for (let k = 0; k < s.count; k++) o.set(new T(bin.buffer.slice(bin.byteOffset + ini + k * paso, bin.byteOffset + ini + k * paso + n * T.BYTES_PER_ELEMENT)), k * n); leidos.set(i, o); return o; }
// Interiores, personas y autos se quedan en ESCOM; calles, reja, puertas y trolebús los pone el conjunto.
const SIN = /^(Base maqueta|Barda_perimetral|Puertas_y_vigilancia|Trolebus_linea_8|Vialidades|Autos_estacionados|Gente_.*|Copas_observadas.*|Troncos_observados|Setos_observados|Acceso_.*|Zona50_\d+_Interior_.*)$/;
// Piezas que a la escala del conjunto no se distinguen.
const CHICO = /Junta_|junta|Numero_de_cajon|Placa_|Extintor|extintor|Senal_|Contacto|Aparejo_adoquin/;
const VIDRIO = /ventan|vidrio|cristal|acristal|cancel|domo|tragaluz|lucernario/i, NO_VIDRIO = /marco|montante|perfil|parteluz|nervio|travesa|z[oó]calo|antepecho|dintel|repisa/i;
function acabadoDe(nombres, tono) {
  const n = nombres.at(-1), todo = nombres.join('/'); new THREE.Color(tono).getHSL(hsl, THREE.SRGBColorSpace);
  if (/^Predio_aproximado$|Jardín|_pasto_/.test(n)) return 'pasto';
  if (/follaje|hoja_|Seto/i.test(n)) return 'follaje';
  if (/Asfalto|_asfalto_/.test(n) || (/^Estacionamiento_/.test(nombres[1] ?? '') && !/Línea|Cajón/.test(n))) return 'asfalto';
  if (/_vidrio_/.test(n) || (VIDRIO.test(n) && !NO_VIDRIO.test(n) && hsl.l < .66 && hsl.s < .45)) return 'vidrio';
  return /_metal_|_pintura_|Línea|Pintura|Cancha/.test(todo) ? 'pintura' : 'concreto';
}
const hsl = {h: 0, s: 0, l: 0}, v3 = new THREE.Vector3(), autosGLB = [], aristasDe = [];
/** Partes sueltas de una malla indexada: listas de vértices. */
function partes(idx, n) { const p = Int32Array.from({length: n}, (_, i) => i), raiz = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; }; for (let i = 0; i < idx.length; i += 3) { p[raiz(idx[i])] = raiz(idx[i + 1]); p[raiz(idx[i + 1])] = raiz(idx[i + 2]); } const g = new Map(); for (let i = 0; i < n; i++) { const r = raiz(i); if (!g.has(r)) g.set(r, []); g.get(r).push(i); } return [...g.values()]; }
const caja = (pos, l) => { const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const i of l) for (let k = 0; k < 3; k++) { m[k] = Math.min(m[k], pos[i * 3 + k]); m[k + 3] = Math.max(m[k + 3], pos[i * 3 + k]); } return m; };
/** Octaedro del tamaño de una caja. */
function octaedro([x0, y0, z0, x1, y1, z1]) { const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], e = [[x1, c[1], c[2]], [c[0], c[1], z1], [x0, c[1], c[2]], [c[0], c[1], z0]]; return [0, 1, 2, 3].flatMap(k => [[[c[0], y1, c[2]], e[(k + 1) % 4], e[k]], [[c[0], y0, c[2]], e[k], e[(k + 1) % 4]]]); }
function mata(m, tono) { for (const t of octaedro(m)) triangulo('exterior', 'follaje', tono, ...t); }

(function seguir(ids, matriz, nombres, nivelGrupo) {
  for (const id of ids) {
    const n = G.nodes[id], nombre = n.name ?? '', lista = [...nombres, nombre], w = matriz.clone();
    w.multiply(n.matrix ? new THREE.Matrix4().fromArray(n.matrix) : new THREE.Matrix4().compose(new THREE.Vector3(...(n.translation ?? [0, 0, 0])), new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(n.scale ?? [1, 1, 1]))));
    const grupo = /^Edificio_/.test(nombre) ? ID[nombre.slice(9)] ?? nivelGrupo : nivelGrupo;
    if (n.mesh !== undefined) for (const p of G.meshes[n.mesh].primitives) {
      const pos = leer(p.attributes.POSITION), idx = p.indices !== undefined ? leer(p.indices) : Uint32Array.from({length: pos.length / 3}, (_, i) => i), mat = G.materials[p.material];
      if (nombre === 'Autos_estacionados') { aristasDe.push([pos, idx, w]); continue; }
      if (nombre === 'Troncos_observados') { for (const l of partes(idx, pos.length / 3)) { const [x0, y0, z0, x1, y1, z1] = caja(pos, l), g = (x1 - x0 + z1 - z0) / 4; arboles.push([(x0 + x1) / 2, (z0 + z1) / 2, Math.max(1.2, Math.min(6, (g - .12) / .03)), 0]); } continue; }
      if (nombre === 'Setos_observados') { const col = leer(p.attributes.COLOR_0), e = CUANTOS[G.accessors[p.attributes.COLOR_0].type], f = col instanceof Float32Array ? 1 : 255; for (const l of partes(idx, pos.length / 3)) mata(caja(pos, l), hex(color.setRGB(...[0, 1, 2].map(k => col[l[0] * e + k] / f), THREE.LinearSRGBColorSpace))); continue; }
      if (nombre === 'Árbol_tronco') { v3.setFromMatrixPosition(w); arboles.push([v3.x, v3.z, 2.9, 0]); continue; }
      if (/^Árbol_editable$/.test(nombres.at(-1) ?? '') && /^$|Icosa|copa/i.test(nombre)) continue; // la copa de ese árbol
      actual = lista.slice(-2).join('/').replace(/\d+/g, '#');
      if (SIN.test(nombre) || CHICO.test(nombre) || lista.some(q => SIN.test(q))) continue;
      const [r, g, bl] = mat.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1], col = p.attributes.COLOR_0 !== undefined ? leer(p.attributes.COLOR_0) : null, e = col && CUANTOS[G.accessors[p.attributes.COLOR_0].type], f = col instanceof Float32Array ? 1 : 255;
      if (mat.pbrMetallicRoughness?.baseColorTexture) continue; // rótulos con imagen: van aparte
      const fijo = hex(color.setRGB(r, g, bl, THREE.LinearSRGBColorSpace)), acabado = acabadoDe(lista, fijo), al = w.determinant() < 0, P = i => { v3.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(w); return [v3.x, v3.y, v3.z]; };
      for (let i = 0; i < idx.length; i += 3) { const [q, s, t] = al ? [idx[i], idx[i + 2], idx[i + 1]] : [idx[i], idx[i + 1], idx[i + 2]], tono = col ? hex(color.setRGB(...[0, 1, 2].map(k => col[q * e + k] / f * [r, g, bl][k]), THREE.LinearSRGBColorSpace)) : fijo; triangulo(grupo, acabado, tono, P(q), P(s), P(t), {doble: !!mat.doubleSided && /hoja/.test(nombre)}); }
    }
    if (n.children && !(SIN.test(nombre) && nombre !== 'Detalles_observados_ESCOM')) seguir(n.children, w, lista, grupo);
  }
})(G.scenes[G.scene ?? 0].nodes, new THREE.Matrix4(), [], 'exterior');

// ── 2. Calles de alrededor, CIC y camino al Metro ──
const {SUPERFICIES, ENTORNO} = await import('calles-escom');
// Las canchas vecinas y las construcciones del predio ya están en el conjunto. Del entorno sólo falta lo de la calle y el CIC.
for (let i = SUPERFICIES.length; i--;) if (SUPERFICIES[i].tipo !== 'motos') SUPERFICIES.splice(i, 1);
for (let i = ENTORNO.length; i--;) { const e = ENTORNO[i]; if (e.tipo !== 'cic' && puntoEnAnillo(a(centroide(e.puntos)), predio)) ENTORNO.splice(i, 1); }
const {crearVialidades} = await import(pathToFileURL(path.join(escom, 'vialidades-escom.js')).href), {crearEntornoMetro} = await import(pathToFileURL(path.join(escom, 'entorno-metro.js')).href);
const calles = crearVialidades({plano: JSON.parse(await fs.readFile(path.join(escom, 'campus_editado.json'), 'utf8')).unit.plan}), metro = crearEntornoMetro();
const LEJOS = [-340, 175, -215, 520]; // rectángulo de ESCOM que se lleva al conjunto
function mallaThree(o, grupo, acabado, op = {}) { actual = 'three ' + o.name;
  const g = o.geometry, pos = g.attributes.position, col = g.attributes.color, idx = g.index, n = idx ? idx.count : pos.count; o.updateWorldMatrix(true, false);
  const base = o.material.color ? o.material.color : color.set('#ffffff').clone(), P = i => { v3.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); return [v3.x, v3.y, v3.z]; };
  for (let i = 0; i < n; i += 3) { const [q, r, s] = [0, 1, 2].map(k => (idx ? idx.getX(i + k) : i + k)), t = [P(q), P(r), P(s)], cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cz = (t[0][2] + t[1][2] + t[2][2]) / 3;
    if (cx < LEJOS[0] || cx > LEJOS[1] || cz < LEJOS[2] || cz > LEJOS[3] || op.salvo?.(t, cx, cz)) continue;
    const c = color.setRGB(1, 1, 1).copy(base); if (col) c.multiply(new THREE.Color(col.getX(q), col.getY(q), col.getZ(q))); triangulo(grupo, acabado, hex(c), ...t, op); }
}
const CLASE = {asfalto: 'asfalto', pintura: 'pintura', banqueta: 'concreto', pasto: 'pasto'};
for (const g of [calles.dentro, calles.fuera]) g.traverse(o => { if (o.isMesh && !o.isInstancedMesh) mallaThree(o, 'exterior', CLASE[o.name.replace('Calle_', '')] ?? 'concreto', {dy: .03}); }); // sobre el suelo observado del conjunto
const enCic = (() => { const p = ENTORNO.find(e => e.tipo === 'cic').puntos, c = centroide(p); return (x, z) => Math.hypot(x - c[0], z - c[1]) < 46 && (puntoEnAnillo([x, z], p) || p.some((q, i) => { const r = p[(i + 1) % p.length], dx = r[0] - q[0], dz = r[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - q[0] - t * dx, z - q[1] - t * dz) < 1.6; })); })();
const bajo = t => t.every(p => p[1] < -.1 && p[1] > -.14); // los jardines de relleno de aquel visor: aquí ya hay suelo
const m4 = new THREE.Matrix4();
metro.updateMatrixWorld(true);
metro.traverse(o => {
  if (o.name === 'Entorno_copas') { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; arboles.push([e[12], e[14], 2.5 * Math.hypot(e[0], e[1], e[2]) * .95, 0]); } return; }
  if (!o.isMesh || o.isInstancedMesh) return;
  if (o.name === 'Entorno_autos_CIC') { aristasDe.push([o.geometry.attributes.position.array, o.geometry.index?.array ?? Uint32Array.from({length: o.geometry.attributes.position.count}, (_, i) => i), o.matrixWorld]); return; }
  const lienzo = o.material.map?.image;
  if (lienzo?.pasos) {
    const {width, height} = o.geometry.parameters, disco = o.geometry.type === 'CircleGeometry', r = o.geometry.parameters.radius, e = o.matrixWorld.elements, [x, z] = a([e[12], e[14]]);
    rotulos.push({nombre: o.name || 'Letrero', x: +x.toFixed(2), y: +e[13].toFixed(2), z: +z.toFixed(2), giro: +(Math.atan2(e[8], e[10]) - a.giro).toFixed(4), ancho: disco ? 2 * r : width, alto: disco ? 2 * r : height, ...(disco ? {disco} : {}), doble: o.material.side === THREE.DoubleSide, px: [lienzo.width, lienzo.height], pasos: lienzo.pasos});
    return;
  }
  const vidrio = o.name === 'Entorno_vidrio_CIC', techo = o.name === 'Entorno_techo_andador', op = {dy: .045, salvo: bajo};
  if (vidrio) { mallaThree(o, 'cic', 'vidrio', op); return; }
  if (techo) { mallaThree(o, 'exterior', 'lamina', op); return; }
  if (o.name === 'Entorno_construcciones') { mallaThree(o, 'cic', 'concreto', {...op, salvo: (t, x, z) => bajo(t) || !enCic(x, z)}); mallaThree(o, 'exterior', 'concreto', {...op, salvo: (t, x, z) => bajo(t) || enCic(x, z)}); return; }
  mallaThree(o, o.name.startsWith('CIC_') ? 'cic' : 'exterior', 'concreto', op);
});

// ── 3. Lugares de autos: el centro y el rumbo de cada auto estacionado de ESCOM ──
const plazas = [];
for (const [pos, idx, w] of aristasDe) {
  const C = .25, celdas = new Map(), P = i => { v3.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(w); return [v3.x, v3.y, v3.z]; };
  for (let i = 0; i < idx.length; i += 3) { const t = [P(idx[i]), P(idx[i + 1]), P(idx[i + 2])]; if (t[0][1] < -.5) continue; for (let k = 0; k < 3; k++) { const p = t[k], q = t[(k + 1) % 3], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / C)); for (let s = 0; s <= n; s++) celdas.set(Math.round((p[0] + (q[0] - p[0]) * s / n) / C) + ',' + Math.round((p[2] + (q[2] - p[2]) * s / n) / C), false); } }
  for (const [k, visto] of celdas) {
    if (visto) continue; const pila = [k], l = []; celdas.set(k, true);
    while (pila.length) { const [x, z] = pila.pop().split(',').map(Number); l.push([x * C, z * C]); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = (x + i) + ',' + (z + j); if (celdas.get(q) === false) { celdas.set(q, true); pila.push(q); } } }
    const c = [0, 1].map(j => l.reduce((s, q) => s + q[j], 0) / l.length); let xx = 0, xz = 0, zz = 0; for (const [x, z] of l) { xx += (x - c[0]) ** 2; xz += (x - c[0]) * (z - c[1]); zz += (z - c[1]) ** 2; }
    const g = Math.atan2(2 * xz, xx - zz) / 2, u = [Math.cos(g), Math.sin(g)], rango = (ux, uz) => { const s = l.map(q => q[0] * ux + q[1] * uz); return [Math.min(...s), Math.max(...s)]; }, [l0, l1] = rango(u[0], u[1]), [a0, a1] = rango(-u[1], u[0]);
    if (l1 - l0 < 3 || l1 - l0 > 6.6 || a1 - a0 > 2.7 || a1 - a0 < 1.2) continue; // motos, pesados y autos que se tocan
    const s = (l0 + l1) / 2, t = (a0 + a1) / 2, [x, z] = a([u[0] * s - u[1] * t, u[1] * s + u[0] * t]); plazas.push([+x.toFixed(2), +z.toFixed(2), +(g + a.giro).toFixed(3)]);
  }
}

// ── 4. Aligerar: a la escala del conjunto no se distinguen las piezas de menos de un metro, y cada mata de follaje cabe en un octaedro ──
const MINIMO = {vidrio: .6, follaje: .95, concreto: .95, pintura: .95}, antes = new Map(), despues = new Map();
for (const [clave, tonos] of bolsas) {
  const acabado = clave.split('|')[1], minimo = MINIMO[acabado]; antes.set(clave, [...tonos.values()].reduce((s, l) => s + l.length, 0));
  if (minimo) for (const [tono, lista] of tonos) {
    const ids = new Map(), p = [], raiz = i => { while (p[i] !== i) i = p[i] = p[p[i]]; return i; }, de = q => { const k = q.map(n => Math.round(n * 500)).join(); if (!ids.has(k)) { ids.set(k, p.length); p.push(p.length); } return ids.get(k); };
    const t3 = lista.map(t => { const [i, j, k] = t.map(de); p[raiz(i)] = raiz(j); p[raiz(j)] = raiz(k); return i; }), piezas = new Map();
    lista.forEach((t, n) => { const r = raiz(t3[n]); if (!piezas.has(r)) piezas.set(r, {t: [], m: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]}); const q = piezas.get(r); q.t.push(t); for (const v of t) for (let k = 0; k < 3; k++) { q.m[k] = Math.min(q.m[k], v[k]); q.m[k + 3] = Math.max(q.m[k + 3], v[k]); } });
    tonos.set(tono, [...piezas.values()].flatMap(({t, m}) => {
      const d = Math.hypot(m[3] - m[0], m[4] - m[1], m[5] - m[2]); if (d < minimo) return [];
      return acabado === 'follaje' && t.length > 12 && d < 9 ? octaedro(m) : t; }));
  }
  // Pasto, asfalto y vidrio llevan un material por tono: los tonos con muy poca superficie toman el principal más parecido.
  if (['pasto', 'asfalto', 'vidrio'].includes(acabado)) {
    const area = l => l.reduce((s, t) => s + Math.hypot(...cruz(resta(t[1], t[0]), resta(t[2], t[0]))) / 2, 0), a = [...tonos].map(([t, l]) => [t, area(l)]).sort((p, q) => q[1] - p[1]), total = a.reduce((s, q) => s + q[1], 0), c = t => { const q = new THREE.Color(t); return q.getRGB({}, THREE.SRGBColorSpace); };
    const principales = a.filter((q, i) => !i || (i < 4 && q[1] > total * .03)).map(q => q[0]);
    for (const [t] of a) if (!principales.includes(t)) { const o = c(t), [cerca] = principales.map(p => [p, c(p)]).sort((p, q) => Math.hypot(p[1].r - o.r, p[1].g - o.g, p[1].b - o.b) - Math.hypot(q[1].r - o.r, q[1].g - o.g, q[1].b - o.b))[0]; tonos.get(cerca).push(...tonos.get(t)); tonos.delete(t); }
  }
  despues.set(clave, [...tonos.values()].reduce((s, l) => s + l.length, 0));
}

// Calles que ESCOM dibuja fuera de su predio, en celdas de 2 m: ahí el conjunto no pinta las suyas encima.
const asfalto = new Set();
for (const [tono, l] of bolsas.get('exterior|asfalto')) for (const t of l) { const xs = t.map(p => p[0]), zs = t.map(p => p[2]); for (let i = Math.floor(Math.min(...xs) / 2); i <= Math.max(...xs) / 2; i++) for (let j = Math.floor(Math.min(...zs) / 2); j <= Math.max(...zs) / 2; j++) if (puntoEnAnillo([i * 2 + 1, j * 2 + 1], t.map(p => [p[0], p[2]]))) asfalto.add(i + ',' + j); }
const calles2m = {}; for (const k of asfalto) { const [i, j] = k.split(',').map(Number); (calles2m[j] ??= []).push(i); }
for (const j in calles2m) calles2m[j] = calles2m[j].sort((p, q) => p - q).reduce((l, i) => { if (l.at(-1)?.[1] === i - 1) l.at(-1)[1] = i; else l.push([i, i]); return l; }, []);

// ── 5. Empacar: vértices de 16 bits sobre un mismo marco, índices y tonos por corrida ──
const todos = [...bolsas.values()].flatMap(m => [...m.values()].flat(2)), min = [0, 1, 2].map(k => Math.min(...[todos.reduce((s, p) => Math.min(s, p[k]), 1e9)])), max = [0, 1, 2].map(k => todos.reduce((s, p) => Math.max(s, p[k]), -1e9));
const mallas = []; let triangulos = 0;
for (const [clave, tonos] of [...bolsas].sort(([p], [q]) => p.localeCompare(q))) {
  const [grupo, acabado] = clave.split('|'); let v = [], ids = new Map(), i = [], corridas = [];
  const cerrar = () => { if (!i.length) return; mallas.push({grupo, acabado, tonos: corridas, vertices: Buffer.from(Uint16Array.from(v).buffer).toString('base64'), indices: Buffer.from(Uint16Array.from(i).buffer).toString('base64')}); v = []; ids = new Map(); i = []; corridas = []; };
  for (const [tono, lista] of [...tonos].sort(([p], [q]) => p.localeCompare(q))) for (const t of lista) {
    if (ids.size > 65000) cerrar();
    const q = t.map(p => p.map((n, k) => Math.round((n - min[k]) / (max[k] - min[k]) * 65535))), ks = q.map(p => p.join()); if (new Set(ks).size < 3) continue;
    q.forEach((p, k) => { if (!ids.has(ks[k])) { ids.set(ks[k], ids.size); v.push(...p); } i.push(ids.get(ks[k])); });
    if (corridas.at(-1)?.[0] !== tono) corridas.push([tono, 0]); corridas.at(-1)[1]++; triangulos++;
  }
  cerrar();
}
const {EXCAVADO} = await import('subsuelo-escom');
const salida = {
  nota: 'Generado por campus-zacatenco/generar-escom-3d.mjs a partir de campus-escom. No se edita a mano.',
  sinDetalle: 'Los salones por dentro, las personas y los muebles chicos se ven sólo en el mapa de ESCOM.',
  fuentes: huellas, min: min.map(n => +n.toFixed(4)), max: max.map(n => +n.toFixed(4)), triangulos,
  huecos: EXCAVADO.map(p => p.map(q => a(q).map(n => +n.toFixed(2)))),
  calles: calles2m,
  arboles: arboles.map(([x, z, r]) => [...a([x, z]).map(n => +n.toFixed(2)), +r.toFixed(2)]).filter(([x, z, r]) => x - 1.3 * r > DENTRO[0] && x + 1.3 * r < DENTRO[1] && z - 1.3 * r > DENTRO[2] && z + 1.3 * r < DENTRO[3]), plazas, rotulos, mallas,
};
const texto = '{\n' + Object.entries(salida).map(([k, v]) => JSON.stringify(k) + ': ' + (k === 'mallas' ? '[\n' + v.map(m => JSON.stringify(m)).join(',\n') + '\n]' : JSON.stringify(v))).join(',\n') + '\n}\n';
await fs.writeFile(SALIDA, texto, 'utf8');
if (process.argv.includes('--desglose')) { console.log([...porNombre].sort((p, q) => q[1][0] - p[1][0]).slice(0, 130).map(([k, [n, ar]]) => `${n} ${ar.toFixed(1)} ${k}`).join('\n')); console.log([...antes].map(([k, n]) => `${k}: ${n} → ${despues.get(k)}`).join('\n')); }
console.log(`ESCOM para el conjunto: ${triangulos} triángulos, ${salida.arboles.length} árboles, ${plazas.length} lugares de auto, ${rotulos.length} letreros, ${(texto.length / 1e6).toFixed(2)} MB`);
