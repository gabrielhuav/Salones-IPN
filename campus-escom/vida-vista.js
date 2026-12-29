// vida-vista.js · Arbolado observado en la imagen aérea y autos en los cajones del modelo.
// En ESCOM, al exportar el GLB y el plano 2D, app.js hornea estos elementos para que coincidan con la vista web.
//  · Arbolado: puntos de copa de referencia-aerea.js, plantados donde el modelo tiene área verde o suelo sin pavimentar del predio (ver `esVerde.plantable` en app.js).
//    No es un inventario: da la densidad y la distribución que se observan desde arriba.
//  · Autos: decorativos y deterministas, en los cajones del modelo con una ocupación parcial. No son un conteo de plazas.
// Copiado de Salones UAM (campus/vida-vista.js, rama feature/azc-realismo) y adaptado a ESCOM: el modelo no tiene topes de
// cajón; los autos se colocan entre las rayas de cajón de los estacionamientos (mallas `Línea` de EST_E y EST_N y `Cajón`
// de los paños rectangulares), así siguen también a un estacionamiento movido o girado con el editor. Sin autobuses ni motos.
import * as THREE from 'three';

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/** Copa irregular: icosaedro con los vértices desplazados (misma geometría para todas las copas; cada una gira y se escala distinto). */
function geometriaCopa(detalle = 0) {
  const base = new THREE.IcosahedronGeometry(1, detalle).getAttribute('position');
  const verts = [], indices = [], mapa = new Map(), v = new THREE.Vector3(), azar = azarDe(4711);
  for (let i = 0; i < base.count; i++) {
    v.fromBufferAttribute(base, i);
    const clave = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
    if (!mapa.has(clave)) {
      mapa.set(clave, verts.length / 3);
      v.multiplyScalar(.82 + azar() * .38); if (v.y < 0) v.y *= .72;
      verts.push(v.x, v.y, v.z);
    }
    indices.push(mapa.get(clave));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Prisma de un perfil lateral [[z, y]…] (sentido antihorario visto desde +x), de ancho 1 y centrado en x. Varias piezas se unen en una geometría. */
function geometriaAuto(piezas) {
  const pos = [], idx = [];
  for (const {perfil, a = -.5, b = .5, arriba = 1} of piezas) {
    const n = perfil.length, tapa = THREE.ShapeUtils.triangulateShape(perfil.map(p => new THREE.Vector2(p[0], p[1])), []), alto = Math.max(...perfil.map(p => p[1])), bajo = Math.min(...perfil.map(p => p[1]));
    const x = (s, y) => ((a + b) / 2 + s * (b - a) / 2 * (1 - (1 - arriba) * (y - bajo) / (alto - bajo || 1)));
    for (const s of [1, -1]) { const k = pos.length / 3; for (const [z, y] of perfil) pos.push(x(s, y), y, z); for (const t of tapa) s > 0 ? idx.push(k + t[0], k + t[2], k + t[1]) : idx.push(k + t[0], k + t[1], k + t[2]); }
    for (let i = 0; i < n; i++) { const p = perfil[i], q = perfil[(i + 1) % n], k = pos.length / 3; pos.push(x(1, p[1]), p[1], p[0], x(1, q[1]), q[1], q[0], x(-1, q[1]), q[1], q[0], x(-1, p[1]), p[1], p[0]); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const RUEDA = z => Array.from({length: 10}, (_, i) => [z + Math.cos(i * .6283) * .078, .165 + Math.sin(i * .6283) * .165]);
// Alturas en fracción de 1,45 m (sedán) y largos en fracción del largo del auto: carrocería, cristales y ruedas.
const AUTO = {
  carroceria: [{perfil: [[-.5, .26], [-.47, .16], [.47, .16], [.5, .28], [.49, .44], [.3, .56], [.17, .6], [-.36, .62], [-.49, .56]]}, {perfil: [[-.28, .96], [.02, .965], [.05, .99], [-.02, 1], [-.24, 1], [-.31, .97]], arriba: .96, a: -.4, b: .4}],
  cristales: [{perfil: [[-.4, .6], [.19, .59], [.03, .965], [-.29, .965]], arriba: .84, a: -.47, b: .47}],
  bajos: [...[-.3, .31].flatMap(z => [{perfil: RUEDA(z), a: .36, b: .505}, {perfil: RUEDA(z), a: -.505, b: -.36}]), {perfil: [[-.46, .1], [.46, .1], [.46, .2], [-.46, .2]], a: -.44, b: .44}, {perfil: [[.494, .36], [.503, .36], [.496, .44], [.485, .44]], a: -.42, b: .42}, {perfil: [[-.503, .4], [-.49, .4], [-.488, .5], [-.5, .5]], a: -.42, b: .42}],
};

const VERDES = ['#2f5630', '#3a6634', '#35602f', '#44703a', '#2c4f2d', '#4d7440', '#3f6a3c', '#5a7a3e', '#36592b', '#476f36'];
const AUTOS = ['#e8e8e4', '#e8e8e4', '#c9ccd0', '#c9ccd0', '#8e9399', '#55595f', '#2c2f33', '#2c2f33', '#8c1f24', '#b3262b', '#1f3f73', '#3a5f8f', '#d8d2c2', '#6e2a2a', '#3d5a45'];

export function crearVida({scene, vestir = null}) {
  const grupo = new THREE.Group(); grupo.name = 'Vida_del_visor'; scene.add(grupo);
  const arboles = new THREE.Group(); arboles.name = 'Arbolado_observado'; grupo.add(arboles);
  const autos = new THREE.Group(); autos.name = 'Autos_decorativos'; grupo.add(autos);
  const copa = geometriaCopa(), copaFina = geometriaCopa(1), tronco = new THREE.CylinderGeometry(.75, 1, 1, 6, 1, true), geoCarro = geometriaAuto(AUTO.carroceria), geoCristal = geometriaAuto(AUTO.cristales), geoBajos = geometriaAuto(AUTO.bajos);
  const matCopa = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .95, metalness: 0});
  const matTronco = new THREE.MeshStandardMaterial({color: '#84705a', roughness: .97, metalness: 0});
  const matCarro = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .38, metalness: .35});
  const matCabina = new THREE.MeshStandardMaterial({color: '#1d2429', roughness: .12, metalness: .6});
  const matBajo = new THREE.MeshStandardMaterial({color: '#17181a', roughness: .9, metalness: 0});
  vestir?.(matCopa, 'copa');
  let cuenta = {arboles: 0, autos: 0};

  function vaciar(g) { for (const m of g.children) m.dispose?.(); g.clear(); }

  /**
   * puntos: Int16Array con x, z, radio en decímetros. esVerde(x, z) → true donde el modelo tiene área verde.
   * evitar: [[x, z, distancia]…] (árboles del modelo, autos…) para no encimar troncos.
   * fijos: [[x, z, radio]…] en metros, observados a mano: se plantan tal cual (sólo se omiten si chocan con `evitar`).
   * sinCancha(x, z, r) → {x, z, r}: aparta de las canchas el tronco y la copa (o reduce la copa) antes de plantar.
   * claros: [[x0, z0, x1, z1]…] o polígonos [[x, z]…] donde no se plantan puntos automáticos. setos: [[x0, z0, x1, z1, ancho, alto]…].
   */
  function plantar(puntos, esVerde, evitar = [], {fijos = [], claros = [], setos = [], sinCancha = (x, z, r) => ({x, z, r})} = {}) {
    vaciar(arboles);
    const azar = azarDe(20261216), lista = [];
    const celdas = new Map(), clave = (x, z) => Math.round(x / 6) + ',' + Math.round(z / 6);
    for (const e of evitar) { const k = clave(e[0], e[1]); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push(e); }
    const ocupado = (x, z) => { const cx = Math.round(x / 6), cz = Math.round(z / 6);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of celdas.get((cx + i) + ',' + (cz + j)) || []) if (Math.hypot(e[0] - x, e[1] - z) < e[2]) return true;
      return false; };
    const registrar = (x, z, d) => { const k = clave(x, z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push([x, z, d]); };
    const enPoligono = (x, z, p) => { let v = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) v = !v; return v; };
    const enClaro = (x, z) => claros.some(c => Array.isArray(c[0]) ? enPoligono(x, z, c) : x >= Math.min(c[0], c[2]) && x <= Math.max(c[0], c[2]) && z >= Math.min(c[1], c[3]) && z <= Math.max(c[1], c[3]));
    for (const [xo, zo, radio] of fijos) {
      const {x, z, r} = sinCancha(xo, zo, radio * .9);
      if (r < 1.2 || ocupado(x, z)) continue;
      lista.push({x, z, r, a: [azar(), azar(), azar(), azar()]}); registrar(x, z, Math.max(2.4, radio * .75));   // los automáticos no se enciman
    }
    for (let i = 0; i < puntos.length; i += 3) {
      let x = puntos[i] / 10, z = puntos[i + 1] / 10;
      if (enClaro(x, z)) continue;
      let r = puntos[i + 2] / 10 * .82; const a = [azar(), azar(), azar(), azar()];
      ({x, z, r} = sinCancha(x, z, r)); if (r < 1.2) continue;
      if (!esVerde(x, z)) {
        // La copa se observa sobre pavimento: el tronco va en el verde más próximo (camellón, jardinera), si lo hay.
        const c = esVerde.cercano?.(x, z, 4.5); if (!c) continue;
        [x, z] = c; const s = sinCancha(x, z, r); if (Math.hypot(s.x - x, s.z - z) > .01 || s.r < 1.2) continue; r = s.r;
        if (ocupado(x, z)) continue;
        const k = clave(x, z); if (!celdas.has(k)) celdas.set(k, []); celdas.get(k).push([x, z, 3.4]);   // no encimar los que se acercan al mismo camellón
      } else if (ocupado(x, z)) continue;
      lista.push({x, z, r, a});
    }
    const M = 5, nCopas = lista.length * (M - 1), mTroncos = new THREE.InstancedMesh(tronco, matTronco, lista.length), mCopas = new THREE.InstancedMesh(copa, matCopa, nCopas), mCentros = new THREE.InstancedMesh(copaFina, matCopa, lista.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    lista.forEach((t, i) => {
      const alto = 3.7 + t.r * .5 + t.a[0] * 2.2, grueso = .12 + t.r * .03;                        // fuste alto: la copa empieza arriba de la vista peatonal
      m.compose(p.set(t.x, alto / 2, t.z), q.identity(), s.set(grueso, alto, grueso)); mTroncos.setMatrixAt(i, m);
      const base = VERDES[Math.floor(t.a[1] * VERDES.length) % VERDES.length];
      for (let k = 0; k < M; k++) {
        // Una mancha central y cuatro alrededor a distinta altura: silueta irregular también de cerca.
        const u = t.a[k % 4], w = t.a[(k + 1) % 4], giro = t.a[2] * 6.283 + k * 1.571, fuera = k ? t.r * (.4 + u * .16) : 0, rr = t.r * (k ? .5 + w * .16 : .8);
        e.set((u - .5) * .6, giro * 1.7, (w - .5) * .6); q.setFromEuler(e);
        m.compose(p.set(t.x + Math.cos(giro) * fuera, alto + rr * (k ? .25 + u * .5 : .7), t.z + Math.sin(giro) * fuera), q, s.set(rr, rr * (.72 + u * .22), rr));
        const [malla, n] = k ? [mCopas, i * (M - 1) + k - 1] : [mCentros, i]; malla.setMatrixAt(n, m);
        malla.setColorAt(n, c.set(base).multiplyScalar(.8 + ((u * 7.3 + k * .37) % 1) * .38));
      }
    });
    for (const malla of [mTroncos, mCopas, mCentros]) { malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceMatrix.needsUpdate = true; arboles.add(malla); }
    mTroncos.name = 'Troncos_observados'; mCopas.name = 'Copas_observadas'; mCentros.name = 'Copas_observadas_centro'; if (mCentros.instanceColor) mCentros.instanceColor.needsUpdate = true;
    if (mCopas.instanceColor) mCopas.instanceColor.needsUpdate = true;
    cuenta.arboles = lista.length;
    // Setos bajos: una fila de manchas de follaje achatadas a lo largo de cada trazo.
    const piezas = [];
    for (const [x0, z0, x1, z1, ancho = 1.2, alto = 1.1] of setos) {
      const largo = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(largo / (ancho * .8)));
      for (let i = 0; i <= n; i++) piezas.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, ancho, alto, azar(), azar()]);
    }
    if (piezas.length) {
      const mSetos = new THREE.InstancedMesh(copa, matCopa, piezas.length);
      piezas.forEach(([x, z, ancho, alto, u, w], i) => {
        e.set(0, u * 6.283, 0); q.setFromEuler(e);
        m.compose(p.set(x, alto * .5, z), q, s.set(ancho * (.6 + u * .12), alto * (.62 + w * .14), ancho * (.6 + w * .12))); mSetos.setMatrixAt(i, m);
        mSetos.setColorAt(i, c.set(VERDES[Math.floor(u * VERDES.length) % VERDES.length]).multiplyScalar(.78 + w * .3));
      });
      mSetos.name = 'Setos_observados'; mSetos.castShadow = true; mSetos.receiveShadow = true; mSetos.frustumCulled = false; mSetos.instanceMatrix.needsUpdate = true;
      if (mSetos.instanceColor) mSetos.instanceColor.needsUpdate = true;
      arboles.add(mSetos);
    }
    cuenta.setos = piezas.length;
    return lista.length;
  }

  /**
   * Coloca autos entre las rayas de cajón del modelo, con ocupación parcial y determinista. Rayas: mallas `Línea` o `Cajón` cuyo
   * padre es un grupo `Estacionamiento_*` (EST_E, EST_N o los paños rectangulares de app.js). Cada raya es una caja larga en su
   * eje z local; dos rayas paralelas y vecinas de la misma fila delimitan un claro que cabe uno o más autos (cada ~2,55 m), y una
   * raya larga (> 8 m, cajones encontrados) admite dos autos a lo largo. Devuelve [[x, z, radio]…] para no encimar árboles.
   */
  function estacionar(mundo, ocupacion = .68) {
    vaciar(autos);
    mundo.updateMatrixWorld(true);
    const rayas = [], e3 = new THREE.Vector3(), t = new THREE.Vector3();
    mundo.traverse(o => {
      if (!o.isMesh || !(o.name === 'Línea' || o.name === 'Cajón') || !/^Estacionamiento_/.test(o.parent?.name || '')) return;
      const e = o.matrixWorld.elements; e3.set(e[8], 0, e[10]); const largo = e3.length(); if (largo < 2) return;
      t.setFromMatrixPosition(o.matrixWorld); e3.divideScalar(largo);
      rayas.push({x: t.x, z: t.z, dx: e3.x, dz: e3.z, largo});
    });
    // Filas: rayas casi paralelas encadenadas con una vecina (a menos de 8 m) cuyo centro queda a la par, no adelantado.
    const filas = [], vecina = (r, m) => Math.abs(m.dx * r.dx + m.dz * r.dz) > .995 && Math.abs((r.x - m.x) * m.dx + (r.z - m.z) * m.dz) < 1 && Math.hypot(r.x - m.x, r.z - m.z) < 8;
    for (const r of rayas) {
      const fila = filas.find(f => f.rayas.some(m => vecina(r, m)));
      if (fila) fila.rayas.push(r); else filas.push({x: r.x, z: r.z, dx: r.dx, dz: r.dz, rayas: [r]});
    }
    const azar = azarDe(1151055), lista = [];
    for (const f of filas) {
      const px = -f.dz, pz = f.dx, pos = r => (r.x - f.x) * px + (r.z - f.z) * pz;
      f.rayas.sort((a, b) => pos(a) - pos(b));
      for (let i = 1; i < f.rayas.length; i++) {
        const a = f.rayas[i - 1], b = f.rayas[i], hueco = pos(b) - pos(a);
        if (hueco < 2.2 || hueco > 8) continue;
        const n = Math.max(1, Math.round(hueco / 2.55)), largo = Math.min(a.largo, b.largo), fondo = largo > 8 ? 2 : 1;
        for (let k = 0; k < n; k++) for (let j = 0; j < fondo; j++) {
          const s = (k + .5) / n, cx = a.x + (b.x - a.x) * s, cz = a.z + (b.z - a.z) * s, dl = fondo === 2 ? (j ? 1 : -1) * largo / 4 : 0;
          const r = [azar(), azar(), azar(), azar()];
          if (r[0] > ocupacion) continue;
          const sentido = (fondo === 2 ? j : r[3] > .5) ? 1 : -1;               // encontrados: cada uno mira a su pasillo
          lista.push({x: cx + f.dx * dl, z: cz + f.dz * dl, giro: Math.atan2(f.dx * sentido, f.dz * sentido), a: r});
        }
      }
    }
    const mBajo = new THREE.InstancedMesh(geoBajos, matBajo, lista.length), mCarro = new THREE.InstancedMesh(geoCarro, matCarro, lista.length), mCabina = new THREE.InstancedMesh(geoCristal, matCabina, lista.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
    lista.forEach((auto, i) => {
      const largo = 3.9 + auto.a[1] * .8, ancho = 1.68 + auto.a[2] * .14, alta = auto.a[3] > .7;      // algunos son camionetas
      const frente = (auto.a[2] - .5) * .5;                                                           // no todos quedan igual de metidos
      const cx = auto.x + Math.sin(auto.giro) * frente, cz = auto.z + Math.cos(auto.giro) * frente;
      q.setFromAxisAngle(eje, auto.giro);
      m.compose(p.set(cx, .24, cz), q, s.set(ancho, alta ? 1.68 : 1.45, largo)); for (const malla of [mBajo, mCarro, mCabina]) malla.setMatrixAt(i, m);
      mCarro.setColorAt(i, c.set(AUTOS[Math.floor(auto.a[1] * 97) % AUTOS.length]));
    });
    for (const malla of [mBajo, mCarro, mCabina]) { malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false; malla.instanceMatrix.needsUpdate = true; autos.add(malla); }
    mBajo.name = 'Autos_bajos'; mCarro.name = 'Autos_carroceria'; mCabina.name = 'Autos_cabina';
    if (mCarro.instanceColor) mCarro.instanceColor.needsUpdate = true;
    cuenta.autos = lista.length; cuenta.rayas = rayas.length; cuenta.filas = filas.length;
    return lista.map(a => [a.x, a.z, 3.2]);
  }

  return {grupo, arboles, autos, plantar, estacionar, get cuenta() { return {...cuenta}; }};
}
