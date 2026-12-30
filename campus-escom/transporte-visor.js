// transporte-visor.js · Metro Politécnico (Línea 5) en su lugar real y trenes en movimiento. Sólo en la vista: no entra al GLB ni al plano 2D.
// Posición de la estación, vías y entradas: OpenStreetMap (accesos-escom.js). Trenes y pasos ilustrativos, sin horario oficial.
import * as THREE from 'three';
import {METRO} from 'accesos-escom';
import {dibujarMetro} from 'accesos-ipn';
import {curva} from 'trazo-calles';
import {crearTrenes, RIELES, VAGONES, PASO} from 'trenes-metro';

function vagon() {
  const pos = [], nor = [], col = [], c = new THREE.Color(), caja = (x0, x1, y0, y1, z0, z1, tono) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed(); c.set(tono); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); };
  const L = PASO / 2 - .3, w = 1.25; caja(-w + .15, w - .15, .32, 1, -L + .5, L - .5, '#2b2e31'); caja(-w, w, 1, 3.55, -L, L, '#dc5f1e'); caja(-w + .12, w - .12, 3.55, 3.75, -L + .2, L - .2, '#c9c6bd');
  for (const s of [-1, 1]) { const x = s * w; for (const z of [-5.7, -1.9, 1.9, 5.7]) caja(Math.min(x, x + s * .03), Math.max(x, x + s * .03), 1.1, 3.2, z - .65, z + .65, '#e7e3d8'); for (const z of [-7.1, -3.8, 0, 3.8, 7.1]) { const a = Math.abs(z) > 7 ? .55 : 1.1; caja(Math.min(x, x + s * .035), Math.max(x, x + s * .035), 2.05, 3, z - a, z + a, '#1d262c'); } for (const z of [-5.7, -1.9, 1.9, 5.7]) caja(Math.min(x, x + s * .045), Math.max(x, x + s * .045), 2.1, 3, z - .5, z + .5, '#1d262c'); }
  for (const s of [-1, 1]) caja(-w + .25, w - .25, 2, 3.2, s > 0 ? L : -L - .03, s > 0 ? L + .03 : -L, '#1d262c');
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

export function crearMetro() {
  const grupo = new THREE.Group(); grupo.name = 'Metro_del_visor';
  const {corredor, ...sinPlaza} = METRO, estacion = dibujarMetro({...sinPlaza, vias: RIELES}); estacion.position.y = .05; grupo.add(estacion);
  // Cama de las vías, entre las dos calzadas del Eje Central.
  { const c = curva(RIELES[0]), v = [], n = Math.ceil(c.largo / 12); for (let k = 0; k < n; k++) { const e = (s, d) => { const p = c.en(s, d); return [p[0], .03, p[1]]; }, s0 = c.largo * k / n, s1 = c.largo * (k + 1) / n, [a, b, d, f] = [e(s0, 5), e(s0, -10), e(s1, -10), e(s1, 5)]; v.push(...a, ...d, ...b, ...a, ...f, ...d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color: '#8f8a7f', roughness: 1, side: THREE.DoubleSide})); m.name = 'Metro_balasto'; m.receiveShadow = true; grupo.add(m); }
  const tren = new THREE.InstancedMesh(vagon(), new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: .55}), VAGONES * 6); tren.name = 'Metro_trenes'; tren.count = 0; tren.frustumCulled = false; tren.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grupo.add(tren);
  const sim = crearTrenes(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(); let activo = true;
  return {
    grupo, sim, get activo() { return activo; }, set activo(v) { activo = v; if (!v) sim.quitar(); },
    paso(dt) { if (activo) for (let r = dt; r > 1e-6; r -= .12) sim.avanzar(Math.min(.12, r)); tren.count = 0; sim.vagones((x, z, giro, s) => { if (tren.count < VAGONES * 6) tren.setMatrixAt(tren.count++, m.compose(p.set(x, .1, z), q.setFromAxisAngle(eje, giro), e.set(s, s, s))); }); tren.visible = tren.count > 0; tren.instanceMatrix.needsUpdate = true; },
  };
}
