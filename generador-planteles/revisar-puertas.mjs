// Comprueba que puertas, casetas, vigilantes, paradas y entradas del metro no atraviesen ninguna otra pieza de la maqueta.
// Construye la escena en Node, sin dibujarla y sin paquetes externos.
//   node generador-planteles/revisar-puertas.mjs [slug …]      falla si algo se encima
//   node generador-planteles/revisar-puertas.mjs --ajustar […]  anota los puntos ocupados en puertas-obstaculos.json; después hay que
//                                                               repetir construir-maqueta.mjs, que busca otro lugar para cada pieza
import fs from 'node:fs/promises';
import path from 'node:path';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), ajustar = args.includes('--ajustar');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8')), slugs = args.filter(a => !a.startsWith('--'));
const mapa = JSON.parse((await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (n, ctx, sig) => (mapa[n] ? {url: pathToFileURL(path.resolve(aqui, mapa[n])).href, format: 'module', shortCircuit: true} : sig(n, ctx))});
// Lienzo mudo: los rótulos no importan aquí, sólo su lugar.
const mudo = new Proxy(() => {}, {get: (_, k) => (k === 'measureText' ? () => ({width: 10}) : mudo), set: () => true, apply: () => mudo});
globalThis.document = {createElement: () => ({width: 1, height: 1, style: {}, getContext: () => mudo}), createElementNS: () => ({width: 1, height: 1, style: {}, addEventListener() {}, getContext: () => mudo})};
const THREE = await import('three'), {construirMundo} = await import('escena');

const recta = (x, z, giro, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [x + u * Math.cos(giro) - v * Math.sin(giro), z + u * Math.sin(giro) + v * Math.cos(giro)]);
/** Lo que se comprueba, con su huella convexa y su intervalo de alturas. */
function piezas(ent) {
  const lista = [];
  for (const p of ent.puertas ?? []) {
    for (const c of [p.caseta].filter(Boolean)) lista.push({que: `${p.id} caseta`, puerta: p, huella: recta(c.x, c.z, c.giro, -c.lado / 2 - 0.1, c.lado / 2 + 0.1, -c.lado / 2 - 0.1, c.lado / 2 + 0.1), y: [0.35, 2.6]});
    for (const [x, z, g] of p.vigilantes) lista.push({que: `${p.id} vigilante`, puerta: p, huella: recta(x, z, g, -0.25, 0.25, -0.18, 0.18), y: [0.4, 1.8]});
    if (p.pluma) lista.push({que: `${p.id} pluma`, puerta: p, huella: recta(p.pluma.x, p.pluma.z, p.pluma.giro, -0.17, 0.17, -0.17, 0.17), y: [0.3, 1]});
    if (!p.hojas) continue;
    const [a, b] = [p.a, p.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = p.dentro, w = Math.min((l - 0.5) / 2, 4);
    for (const [q, s] of [[a, 1], [b, -1]]) {
      const d = p.hojas === 'corrediza' ? [-s * u[0], -s * u[1]] : [n[0] * 0.985 + s * u[0] * 0.17, n[1] * 0.985 + s * u[1] * 0.17], e = p.hojas === 'corrediza' ? 0.32 : 0.27;
      lista.push({que: `${p.id} hoja ${p.hojas}`, puerta: p, huella: recta(q[0] + n[0] * e, q[1] + n[1] * e, Math.atan2(d[1], d[0]), 0.3, w, -0.05, 0.05), y: [0.35, 2.6]});
    }
  }
  const t = ent.transporte;
  for (const p of t?.paradas ?? []) lista.push({que: `parada ${p.ref}`, transporte: true, huella: p.senal ? recta(p.x, p.z, p.giro, -1.05, 1.05, -0.06, 0.06) : recta(p.x, p.z, p.giro, -2, 2, -0.66, 0.3), y: [0.35, 2.5]});
  for (const [x, z, g] of t?.unidades ?? []) lista.push({que: 'unidad', transporte: true, huella: recta(x, z, g, -5.9, 5.9, -1.2, 1.2), y: [0.5, 3]});
  for (const e of t?.metro?.entradas ?? []) lista.push({que: `metro ${e.id}`, transporte: true, huella: recta(e.x, e.z, e.giro, -2, 2, -3.5, 3.5), y: [0.35, 3]});
  return lista;
}
const cortar = (pol, f) => { const r = []; pol.forEach((a, i) => { const b = pol[(i + 1) % pol.length], fa = f(a), fb = f(b); if (fa >= 0) r.push(a); if ((fa >= 0) !== (fb >= 0)) r.push(a.map((v, k) => v + (b[k] - v) * fa / (fa - fb))); }); return r; };
const NO = /^(Barda_perimetral|Puertas_y_vigilancia|Trolebus_linea_8|Metro_Politecnico|Marca_copyright_modelo|Rotulos_plano_general)$/, HOJAS = /copa|follaje|hojas|vegetacion_observada_copas/i;

const registro = JSON.parse(await fs.readFile(path.join(aqui, 'puertas-obstaculos.json'), 'utf8')); let total = 0, comprobadas = 0;
for (const slug of slugs.length ? slugs : Object.keys(planteles)) {
  const maqueta = JSON.parse(await fs.readFile(path.join(aqui, `../campus-${slug}/maqueta.json`), 'utf8')), lista = piezas(maqueta.entorno), choques = []; comprobadas += lista.length;
  const mundo = construirMundo(maqueta); mundo.updateMatrixWorld(true);
  for (const p of lista) { const xs = p.huella.map(q => q[0]), zs = p.huella.map(q => q[1]); p.caja = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]; }
  const v = [0, 1, 2].map(() => new THREE.Vector3()), casetas = [];
  (function recorrer(o) {
    if (NO.test(o.name)) return;
    if (/caseta|vigilancia/i.test(o.name) && !/azotea|escalera/i.test(o.name)) { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); if (s.x < 9 && s.z < 9 && s.y > 1.8) casetas.push([c.x, c.z, o.name]); }
    if (o.isMesh && o.geometry?.attributes.position && !HOJAS.test(o.name)) {
      const caja = new THREE.Box3().setFromObject(o), cerca = lista.filter(p => p.caja[0] < caja.max.x && p.caja[1] > caja.min.x && p.caja[2] < caja.max.z && p.caja[3] > caja.min.z && p.y[0] < caja.max.y && p.y[1] > caja.min.y);
      if (cerca.length) for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        const M = o.matrixWorld.clone(); if (o.isInstancedMesh) { const i = new THREE.Matrix4(); o.getMatrixAt(k, i); M.multiply(i); }
        const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
        for (let i = 0; i < n; i += 3) {
          for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(pos, idx ? idx.getX(i + j) : i + j).applyMatrix4(M);
          const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z);
          for (const p of cerca) {
            if (p.caja[0] > x1 || p.caja[1] < x0 || p.caja[2] > z1 || p.caja[3] < z0) continue;
            let pol = v.map(q => [q.x, q.y, q.z]); pol = cortar(cortar(pol, q => q[1] - p.y[0]), q => p.y[1] - q[1]);
            for (let e = 0; e < 4 && pol.length; e++) { const a = p.huella[e], b = p.huella[(e + 1) % 4]; pol = cortar(pol, q => (b[0] - a[0]) * (q[2] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); }
            if (pol.length) choques.push({p, malla: o.name || o.parent?.name, punto: [0, 2].map(c => pol.reduce((s, q) => s + q[c], 0) / pol.length)});
          }
        }
      }
    }
    for (const h of o.children) recorrer(h);
  })(mundo);
  const dobles = maqueta.entorno.puertas?.filter(p => p.caseta && casetas.some(c => Math.hypot(c[0] - p.centro[0], c[1] - p.centro[1]) < 13)) ?? [];
  const por = new Map(); for (const c of choques) { if (!por.has(c.p.que)) por.set(c.p.que, new Set()); por.get(c.p.que).add(c.malla); }
  for (const [que, mallas] of por) console.log(`${slug}: ${que} se encima con ${[...mallas].slice(0, 4).join(', ')}`);
  for (const p of dobles) console.log(`${slug}: ${p.id} ya tiene caseta propia (${casetas.find(c => Math.hypot(c[0] - p.centro[0], c[1] - p.centro[1]) < 13)[2]})`);
  total += por.size + dobles.length;
  if (ajustar && (choques.length || dobles.length)) {
    const r = registro[slug] ??= {}, red = p => p.map(n => Math.round(n * 10) / 10);
    for (const c of choques) if (!c.p.transporte) { r.ocupado ??= []; const q = red(c.punto); if (!r.ocupado.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 0.45)) r.ocupado.push(q); }
    for (const p of dobles) (r.casetaPropia ??= []).push(red(p.centro));
  }
}
if (ajustar) await fs.writeFile(path.join(aqui, 'puertas-obstaculos.json'), '{\n' + Object.entries(registro).map(([k, r]) => ` ${JSON.stringify(k)}: ${JSON.stringify(r)}`).join(',\n') + '\n}\n', 'utf8');
if (total && !ajustar) { console.error(`${total} choques.`); process.exitCode = 1; } else console.log(ajustar ? `${total} choques anotados.` : `ok: ${comprobadas} piezas de acceso y transporte sin choques en ${(slugs.length ? slugs : Object.keys(planteles)).length} mapas.`);
