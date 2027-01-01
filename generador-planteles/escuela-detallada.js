// escuela-detallada.js · Una escuela con su propio modelo dentro de un plano general. Hoy, ESCOM en Zacatenco.
// Lee el archivo que indica entorno.escuelaDetallada (campus-zacatenco/generar-escom-3d.mjs) ya puesto en maqueta.escuelaDetallada.
// Lo que la maqueta marca con `propia` es la versión sencilla de lo mismo: sólo se dibuja si falta ese archivo.
import * as THREE from 'three';

const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Uint16Array(b.buffer); };
const ACABADO = {pasto: {roughness: .95}, asfalto: {roughness: .95}, vidrio: {roughness: .25, metalness: .2}, follaje: {roughness: .95}, lamina: {roughness: .6, side: THREE.DoubleSide}, pintura: {roughness: .6}, concreto: {roughness: .9}};
/** Estos acabados se mezclan con el tono del material: cada tono lleva su malla. */
const POR_TONO = new Set(['pasto', 'asfalto', 'vidrio']);

/** Malla con normal por cara. Comparte los vértices que tienen la misma posición, normal y color. */
function geometria(d, m, vertices, indices, desde, hasta, color) {
  const esc = [0, 1, 2].map(k => (d.max[k] - d.min[k]) / 65535), P = (i, k) => d.min[k] + vertices[i * 3 + k] * esc[k];
  const pos = [], nor = [], col = [], idx = [], vistos = new Map(), c = new THREE.Color();
  let t = desde, corrida = 0, acumulado = 0; for (const [, n] of m.tonos) { if (acumulado + n > desde) break; acumulado += n; corrida++; }
  for (; t < hasta; t++) {
    while (t >= acumulado + m.tonos[corrida][1]) { acumulado += m.tonos[corrida][1]; corrida++; }
    const [a, b, e] = [indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2]], ax = P(a, 0), ay = P(a, 1), az = P(a, 2);
    const ux = P(b, 0) - ax, uy = P(b, 1) - ay, uz = P(b, 2) - az, wx = P(e, 0) - ax, wy = P(e, 1) - ay, wz = P(e, 2) - az;
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const clave = (corrida * 101 + Math.round(nx * 50) + 50) * 10201 + (Math.round(ny * 50) + 50) * 101 + Math.round(nz * 50) + 50;
    for (const i of [a, b, e]) {
      const k = clave * 65536 + i; let j = vistos.get(k);
      if (j === undefined) { vistos.set(k, j = pos.length / 3); pos.push(P(i, 0), P(i, 1), P(i, 2)); nor.push(nx, ny, nz); if (color) { c.set(m.tonos[corrida][0]); col.push(c.r * 65535, c.g * 65535, c.b * 65535); } }
      idx.push(j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (color) g.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(col), 3, true));
  g.setIndex(idx); return g;
}

/** Repite en un lienzo los trazos que generar-escom-3d.mjs anotó del letrero original. */
function letrero(r) {
  const c = document.createElement('canvas'); [c.width, c.height] = r.px; const x = c.getContext('2d');
  for (const [que, ...a] of r.pasos) if (typeof x[que] === 'function') x[que](...a); else x[que] = a[0];
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const mt = new THREE.MeshStandardMaterial({map: t, roughness: .7, ...(r.doble ? {side: THREE.DoubleSide} : {})}); mt.userData.sinAcabado = true;
  const m = new THREE.Mesh(r.disco ? new THREE.CircleGeometry(r.ancho / 2, 24) : new THREE.PlaneGeometry(r.ancho, r.alto), mt);
  m.name = `Escom_letrero_${r.nombre}`; m.position.set(r.x, r.y, r.z); m.rotation.y = r.giro; return m;
}

/** mundo: grupo de construirMundo(), con sus nodos Edificio_<id>. arbolado: la función de escena.js que dibuja copas [x, z, radio]. */
export function dibujarEscuelaDetallada(d, mundo, arbolado) {
  const fuera = new THREE.Group(); fuera.name = 'Escuela_detallada'; fuera.userData = {nota: d.nota, sinDetalle: d.sinDetalle};
  const materiales = new Map(), material = (acabado, tono) => { const k = acabado + tono; if (!materiales.has(k)) materiales.set(k, new THREE.MeshStandardMaterial({color: tono || '#ffffff', metalness: 0, ...ACABADO[acabado], ...(tono ? {} : {vertexColors: true})})); return materiales.get(k); };
  const cuenta = {};
  for (const m of d.mallas) {
    const destino = m.grupo === 'exterior' ? fuera : mundo.getObjectByName(`Edificio_${m.grupo}`);
    if (!destino) throw new Error(`La maqueta no tiene Edificio_${m.grupo}`);
    const v = bytes(m.vertices), i = bytes(m.indices), total = i.length / 3;
    const poner = (desde, hasta, tono) => { const nombre = `Escom_${m.acabado}_${m.grupo}`, n = cuenta[nombre] = (cuenta[nombre] ?? 0) + 1, malla = new THREE.Mesh(geometria(d, m, v, i, desde, hasta, !tono), material(m.acabado, tono)); malla.name = nombre + '_' + n; malla.castShadow = !['pasto', 'asfalto'].includes(m.acabado); malla.receiveShadow = true; destino.add(malla); };
    if (POR_TONO.has(m.acabado)) { let t = 0; for (const [tono, n] of m.tonos) { poner(t, t + n, tono); t += n; } } else poner(0, total, '');
  }
  for (const r of d.rotulos) fuera.add(letrero(r));
  if (d.arboles.length) fuera.add(arbolado(d.arboles, 'mapa de ESCOM', 'Vegetacion_escom', 'Árboles en el mismo lugar que en el mapa de ESCOM.'));
  mundo.add(fuera); return fuera;
}
