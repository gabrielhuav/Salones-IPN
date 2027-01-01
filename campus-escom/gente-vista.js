// gente-vista.js · Personas decorativas en andadores y plazas (en ESCOM se hornean al exportar GLB y se dibujan en el plano 2D).
// Figuras estáticas y sobrias repartidas sobre la red peatonal del proyecto (aristas exteriores de `route-data`), con más
// densidad en plazas y accesos. Cuatro mallas instanciadas en total: piernas, torso, cabeza y mochila.
// Copiado de Salones UAM (campus/gente-vista.js, rama feature/azc-realismo) y adaptado a ESCOM: todas las huellas son polígonos
// girados (route-space `obstacles`), así que se descartan con el polígono y un anillo de 70 cm en lugar de rectángulos.
import * as THREE from 'three';
import {BASE_ROUTES} from 'route-data';
import {obstacles, pointInside} from 'route-space';

const MAXIMO = 200;                 // tope de figuras (188 triángulos cada una, 200 con mochila: menos de 40 000 en total)
const SEMILLA = 20261216;
const ROPA = ['#3d4a5c', '#59606b', '#7b2f33', '#2f4f46', '#8a8f96', '#c9c5bb', '#4a5d7a', '#6b5a48', '#1f2328', '#93744f', '#5d6f52', '#a8483e', '#d8d4cc', '#35506b'];
const PANTALON = ['#27303d', '#1d1f24', '#3a4658', '#4b4f55', '#5b5142', '#2d3a4f', '#6f6a60', '#22262c'];
const PIEL = ['#c99a78', '#b98562', '#a8734f', '#d6ab8b', '#96643f', '#c08f6a'];
const MOCHILA = ['#1c1d20', '#2b3340', '#5a2326', '#33402f', '#4a4d52', '#27303d'];

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/** Une piezas [{geo, matriz, color}] en una geometría sin índice con posición, normal y, si se pide, color por vértice. */
function unir(piezas, conColor = false) {
  const pos = [], nor = [], col = [], v = new THREE.Vector3(), n = new THREE.Vector3(), normal = new THREE.Matrix3();
  for (const pieza of piezas) {
    const g = pieza.geo.index ? pieza.geo.toNonIndexed() : pieza.geo, p = g.attributes.position, q = g.attributes.normal, c = pieza.color || [1, 1, 1];
    normal.getNormalMatrix(pieza.matriz);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(pieza.matriz); pos.push(v.x, v.y, v.z);
      n.fromBufferAttribute(q, i).applyMatrix3(normal).normalize(); nor.push(n.x, n.y, n.z);
      if (conColor) col.push(c[0], c[1], c[2]);
    }
    if (g !== pieza.geo) g.dispose();
    pieza.geo.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (conColor) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

/** Figura de 1,70 m con los pies en y = 0 y mirando a +z; cada instancia se escala a su estatura. */
function geometriasDeFigura() {
  const M = (x, y, z, sx = 1, sy = 1, sz = 1, rz = 0, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz));
  const oscuro = [.16, .15, .15];
  // Piernas (pantalón) y zapatos; una pierna va medio paso adelante para que no parezca un poste.
  const piernas = unir([
    {geo: new THREE.CylinderGeometry(.088, .062, .8, 5, 1, true), matriz: M(-.092, .47, .02, 1, 1, 1, 0, .05)},
    {geo: new THREE.CylinderGeometry(.088, .062, .8, 5, 1, true), matriz: M(.092, .47, -.02, 1, 1, 1, 0, -.05)},
    {geo: new THREE.BoxGeometry(.1, .075, .25), matriz: M(-.092, .0375, .075), color: oscuro},
    {geo: new THREE.BoxGeometry(.1, .075, .25), matriz: M(.092, .0375, .035), color: oscuro},
  ], true);
  // Torso de hombros más anchos que la cadera, aplanado de frente a espalda, y brazos caídos.
  const torso = unir([
    {geo: new THREE.CylinderGeometry(.185, .15, .62, 6), matriz: M(0, 1.135, 0, 1, 1, .6)},
    {geo: new THREE.CylinderGeometry(.05, .04, .6, 4), matriz: M(-.225, 1.12, 0, 1, 1, 1, -.1)},
    {geo: new THREE.CylinderGeometry(.05, .04, .6, 4), matriz: M(.225, 1.12, 0, 1, 1, 1, .1)},
  ]);
  // Cuello, cabeza y cabello: el cabello lleva un color por vértice oscuro que multiplica al tono de piel de la instancia.
  const pelo = [.2, .15, .13];
  const cabeza = unir([
    {geo: new THREE.CylinderGeometry(.05, .058, .1, 5, 1, true), matriz: M(0, 1.47, 0)},
    {geo: new THREE.SphereGeometry(.104, 6, 4), matriz: M(0, 1.6, .005, .95, 1.16, 1)},
    {geo: new THREE.SphereGeometry(.113, 6, 2, 0, Math.PI * 2, 0, Math.PI * .56), matriz: M(0, 1.612, -.014, .97, 1.13, 1.02, 0, -.32), color: pelo},
    {geo: new THREE.BoxGeometry(.07, .08, .05), matriz: M(-.262, .8, 0)},
    {geo: new THREE.BoxGeometry(.07, .08, .05), matriz: M(.262, .8, 0)},
  ], true);
  const mochila = unir([{geo: new THREE.BoxGeometry(.27, .38, .13), matriz: M(0, 1.18, -.165)}]);
  return {piernas, torso, cabeza, mochila};
}

export function crearGente({scene, acabado}) {
  const grupo = new THREE.Group(); grupo.name = 'Gente_de_vista'; scene.add(grupo);
  // Geometrías y materiales se crean una vez; cada reconstrucción sólo renueva las mallas instanciadas.
  const geo = geometriasDeFigura();
  const material = vertexColors => new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .9, metalness: 0, vertexColors});
  const mat = {piernas: material(true), torso: material(false), cabeza: material(true), mochila: material(false)};
  const rayo = new THREE.Raycaster(); rayo.layers.enableAll();
  const ABAJO = new THREE.Vector3(0, -1, 0), ALTO_RAYO = 2.6;

  function vaciar() { for (const m of grupo.children) m.dispose?.(); grupo.clear(); }

  /** Malla hash de puntos [x, z, radio] para consultas «¿hay algo a menos de su radio?». */
  function rejilla(paso) {
    const celdas = new Map(), clave = (i, j) => i * 4096 + j;
    return {
      meter(x, z, r, dato) { const k = clave(Math.round(x / paso), Math.round(z / paso)); let c = celdas.get(k); if (!c) celdas.set(k, c = []); c.push([x, z, r, dato]); },
      toca(x, z, extra = 0) { const cx = Math.round(x / paso), cz = Math.round(z / paso);
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of celdas.get(clave(cx + i, cz + j)) || []) if ((e[0] - x) ** 2 + (e[1] - z) ** 2 < (e[2] + extra) ** 2) return true;
        return false; },
      celda(i, j) { return celdas.get(clave(i, j)); },
      paso,
    };
  }

  /** Candidatos: grupos de 1 a 3 figuras a lo largo de las aristas exteriores, dentro de las plazas y junto a los accesos. */
  function candidatos(ctx, azar) {
    const {data, X, Z} = ctx, nodos = new Map(BASE_ROUTES.nodos.map(n => [n.id, n])), lista = [];
    const corrillo = (x, z, giro, n) => {
      if (n === 1) { lista.push([{x, z, giro: giro + (azar() - .5) * .7}]); return; }
      const radio = n === 2 ? .42 : .55, inicio = azar() * Math.PI * 2, miembros = [];
      for (let i = 0; i < n; i++) { const a = inicio + i * Math.PI * 2 / n + (azar() - .5) * .25; miembros.push({x: x + Math.sin(a) * radio, z: z + Math.cos(a) * radio, giro: a + Math.PI + (azar() - .5) * .3}); }
      lista.push(miembros);
    };
    const tamano = (pareja, trio) => { const t = azar(); return t < trio ? 3 : t < trio + pareja ? 2 : 1; };
    // 1) Plazas: puntos al azar dentro de cada rectángulo, con más corrillos que en los andadores.
    for (const plaza of data.plazas || []) {
      const r = plaza.rect, x0 = X(r[0]), z0 = Z(r[1]), x1 = X(r[2]), z1 = Z(r[3]), cuantos = Math.max(4, Math.round((x1 - x0) * (z1 - z0) / 210));
      for (let i = 0; i < cuantos; i++) corrillo(x0 + 1.5 + azar() * (x1 - x0 - 3), z0 + 1.5 + azar() * (z1 - z0 - 3), azar() * Math.PI * 2, tamano(.4, .25));
    }
    // 2) Accesos peatonales y vehiculares con paso de gente: unas cuantas figuras entrando o esperando.
    for (const n of BASE_ROUTES.nodos) if (n.tipo === 'acceso') {
      // Los accesos están en el perímetro: lo que caiga fuera del predio o sobre la calle se descarta después.
      for (let i = 0; i < 7; i++) corrillo(n.x + (azar() - .5) * 20, n.z + (azar() - .5) * 16, azar() * Math.PI * 2, tamano(.35, .15));
    }
    // 3) Andadores: un grupo cada ~24 m de arista exterior, con desplazamiento lateral pequeño y sin tapar las puertas.
    for (const arista of BASE_ROUTES.aristas) {
      if (arista.tipo !== 'exterior') continue;
      const a = nodos.get(arista.de), b = nodos.get(arista.a); if (!a || !b) continue;
      const dx = b.x - a.x, dz = b.z - a.z, largo = Math.hypot(dx, dz); if (largo < 3) continue;
      const libreA = a.tipo === 'entrada' ? 2.2 : .8, libreB = b.tipo === 'entrada' ? 2.2 : .8, util = largo - libreA - libreB;
      let cuantos = Math.floor(largo / 24); if (azar() < largo / 24 - cuantos) cuantos++;
      for (let i = 0; i < cuantos && util > 0; i++) {
        const t = (libreA + azar() * util) / largo, lado = (azar() - .5) * 2.4, sentido = azar() < .5 ? 0 : Math.PI;
        corrillo(a.x + dx * t - dz / largo * lado, a.z + dz * t + dx / largo * lado, Math.atan2(dx, dz) + sentido, tamano(.24, .08));
      }
    }
    return lista;
  }

  /** ctx: {world, data, edificios, PLANO, X, Z, esVerde, autos}. Debe poder llamarse varias veces (reconstruye). */
  function construir(ctx) {
    vaciar();
    const {world, data, X, Z, esVerde, PLANO} = ctx, azar = azarDe(SEMILLA);
    const predio = (data.site || []).map(p => ({x: X(p[0]), z: Z(p[1])}));
    // Huellas: en ESCOM todas son polígonos girados (route-space); el margen de 70 cm se prueba con un anillo de puntos.
    const girados = obstacles(data).map(o => o.poly), anillo = [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7], [.5, .5], [-.5, .5], [.5, -.5], [-.5, -.5]];
    const calles = (data.driveAisles || []).map(r => [X(r[0]) - .5, Z(r[1]) - .5, X(r[2]) + .5, Z(r[3]) + .5]);
    // Estorbos puntuales: autos estacionados, árboles del modelo y arbolado observado de la vista.
    const estorbos = rejilla(8), p = new THREE.Vector3(), m4 = new THREE.Matrix4();
    for (const a of ctx.autos || []) estorbos.meter(a[0], a[1], Math.max(a[2] || 0, 2.9));
    for (const arbol of world.getObjectByName('Vegetación')?.children || []) estorbos.meter(arbol.position.x, arbol.position.z, 1.4);
    // Mobiliario y obra de las 50 zonas (taller-zonas.js): se prueba la huella girada de cada pieza con 32 cm de holgura.
    const obra = (ctx.estorbos || []).map(({p}) => ({p: p.map(([x, z]) => ({x, z})), x0: Math.min(...p.map(q => q[0])) - .32, x1: Math.max(...p.map(q => q[0])) + .32, z0: Math.min(...p.map(q => q[1])) - .32, z1: Math.max(...p.map(q => q[1])) + .32}));
    const cuerpo = [[0, 0], [.32, 0], [-.32, 0], [0, .32], [0, -.32]], enObra = (x, z) => obra.some(o => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && cuerpo.some(([i, j]) => pointInside({x: x + i, z: z + j}, o.p)));
    const troncos = scene.getObjectByName('Troncos_observados');
    if (troncos?.isInstancedMesh) for (let i = 0; i < troncos.count; i++) { troncos.getMatrixAt(i, m4); p.setFromMatrixPosition(m4); estorbos.meter(p.x, p.z, 1.5); }

    const libre = (x, z) => {
      if (x < PLANO.xMin + 2 || x > PLANO.xMax - 2 || z < PLANO.zMin + 2 || z > PLANO.zMax - 2) return false;
      if (predio.length > 2 && !pointInside({x, z}, predio, true)) return false;
      for (const r of calles) if (x > r[0] && x < r[2] && z > r[1] && z < r[3]) return false;
      for (const poly of girados) if (anillo.some(([dx, dz]) => pointInside({x: x + dx, z: z + dz}, poly))) return false;
      // Pasto o tierra: se prueba el punto y un pequeño anillo para no pisar el borde del jardín.
      if (esVerde(x, z) || esVerde(x + .5, z) || esVerde(x - .5, z) || esVerde(x, z + .5) || esVerde(x, z - .5)) return false;
      return !estorbos.toca(x, z) && !enObra(x, z);
    };

    // Primera criba (barata) y separación entre figuras de grupos distintos.
    const puestos = rejilla(3), figuras = [];
    for (const miembros of candidatos(ctx, azar)) {
      if (!miembros.every(f => libre(f.x, f.z) && !puestos.toca(f.x, f.z))) continue;
      const id = figuras.length;
      for (const f of miembros) { f.grupo = id; figuras.push(f); }
      for (const f of miembros) puestos.meter(f.x, f.z, 1.1);
    }

    // Suelo: un rayo corto hacia abajo por figura, pero sólo contra las mallas del modelo cuya caja envolvente queda bajo
    // alguna figura (el campus tiene ~17 000 mallas: probarlas todas con cada rayo tardaría demasiado). Las matrices de mundo
    // ya vienen al día: app.js las actualiza al preparar los lotes y estacionar los autos, justo antes de llamar aquí.
    const porCelda = rejilla(6); figuras.forEach((f, i) => { f.mallas = []; porCelda.meter(f.x, f.z, 0, i); });
    const a = {x: 0, z: 0}, b = {x: 0, z: 0}, HOLGURA = .32;        // holgura: medio cuerpo alrededor del punto de apoyo
    if (figuras.length) world.traverse(o => {
      if (!o.isMesh || !o.geometry?.attributes?.position || (/^Z\d\d_/.test(o.name) && !/^Z\d\d_(concreto|suelo)/.test(o.name))) return;
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      // Caja de mundo sin objetos intermedios: centro transformado ± |matriz| · semiejes.
      const e = o.matrixWorld.elements, lo = g.boundingBox.min, hi = g.boundingBox.max;
      const cx = (lo.x + hi.x) / 2, cy = (lo.y + hi.y) / 2, cz = (lo.z + hi.z) / 2, hx = (hi.x - lo.x) / 2, hy = (hi.y - lo.y) / 2, hz = (hi.z - lo.z) / 2;
      const y = e[1] * cx + e[5] * cy + e[9] * cz + e[13], ry = Math.abs(e[1]) * hx + Math.abs(e[5]) * hy + Math.abs(e[9]) * hz;
      if (!(y - ry <= ALTO_RAYO) || y + ry < -1.2) return;
      const x = e[0] * cx + e[4] * cy + e[8] * cz + e[12], rx = Math.abs(e[0]) * hx + Math.abs(e[4]) * hy + Math.abs(e[8]) * hz;
      const z = e[2] * cx + e[6] * cy + e[10] * cz + e[14], rz = Math.abs(e[2]) * hx + Math.abs(e[6]) * hy + Math.abs(e[10]) * hz;
      a.x = x - rx - HOLGURA; b.x = x + rx + HOLGURA; a.z = z - rz - HOLGURA; b.z = z + rz + HOLGURA;
      let reg = null;                                             // la ficha de la malla sólo se crea si queda bajo alguna figura
      const ficha = () => reg || (reg = {o, x0: x - rx, x1: x + rx, z0: z - rz, z1: z + rz, y0: y - ry, y1: y + ry, ancho: Math.min(rx, rz) * 2});
      const i0 = Math.round(a.x / 6), i1 = Math.round(b.x / 6), j0 = Math.round(a.z / 6), j1 = Math.round(b.z / 6);
      if ((i1 - i0 + 1) * (j1 - j0 + 1) > figuras.length) { for (const f of figuras) if (f.x >= a.x && f.x <= b.x && f.z >= a.z && f.z <= b.z) f.mallas.push(ficha()); return; }
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const e of porCelda.celda(i, j) || []) if (e[0] >= a.x && e[0] <= b.x && e[1] >= a.z && e[1] <= b.z) figuras[e[3]].mallas.push(ficha());
    });
    const visible = o => { for (let n = o; n && n !== world.parent; n = n.parent) if (!n.visible) return false; return true; };
    const golpes = [], malos = new Set();
    for (const f of figuras) {
      rayo.set(p.set(f.x, ALTO_RAYO, f.z), ABAJO); rayo.near = 0; rayo.far = ALTO_RAYO + 1.3;
      golpes.length = 0;
      for (const r of f.mallas) if (f.x >= r.x0 && f.x <= r.x1 && f.z >= r.z0 && f.z <= r.z1 && visible(r.o)) r.o.raycast(rayo, golpes);
      let y = -Infinity, tope = null; for (const g of golpes) if (g.point.y > y) { y = g.point.y; tope = g.object; }
      const ancho = tope ? f.mallas.find(r => r.o === tope).ancho : 0;
      f.y = y;
      // Sin suelo debajo, o con un estorbo (banca, jardinera, escalón, muro, arbusto) a más de 45 cm: el grupo entero se descarta.
      // Las terrazas elevadas (p. ej. la de COSEI, a 1,08 m) sí valen: son superficies anchas, no muebles.
      // Tampoco se deja a nadie parado en un carril de autos.
      if (!(y > -1.2) || (y > .45 && !(y < 1.3 && ancho >= 5)) || /carril|vial/i.test(tope.name)) malos.add(f.grupo);
      // Cuerpo: ninguna pieza angosta (poste, muro, banca, barandal, caseta) puede ocupar el hueco de la figura.
      else for (const r of f.mallas) if (r.ancho <= 2.5 && r.y1 > y + .5 && r.y0 < y + 1.6 && visible(r.o)) { malos.add(f.grupo); break; }
      f.mallas = null;
    }
    const lista = figuras.filter(f => !malos.has(f.grupo));
    if (lista.length > MAXIMO) {                                   // recorte determinista y parejo, por grupos completos
      const grupos = [...new Set(lista.map(f => f.grupo))], quitar = new Set(), sobra = lista.length - MAXIMO;
      for (let k = 0, fuera = 0; fuera < sobra && k < grupos.length; k++) { const g = grupos[(k * 7919) % grupos.length]; if (quitar.has(g)) continue; quitar.add(g); fuera += lista.filter(f => f.grupo === g).length; }
      for (let i = lista.length - 1; i >= 0; i--) if (quitar.has(lista[i].grupo)) lista.splice(i, 1);
    }
    if (!lista.length) return;

    // Mallas instanciadas: una por parte del cuerpo; la mochila sólo para quienes la llevan.
    const variado = azarDe(SEMILLA + 7), conMochila = [];
    for (const f of lista) {
      f.alto = (1.53 + variado() * .3) / 1.7; f.ancho = f.alto * (.92 + variado() * .2);
      f.ropa = ROPA[Math.floor(variado() * ROPA.length)]; f.pantalon = PANTALON[Math.floor(variado() * PANTALON.length)];
      f.piel = PIEL[Math.floor(variado() * PIEL.length)]; f.matiz = .9 + variado() * .2;
      if (variado() < .5) { f.mochila = MOCHILA[Math.floor(variado() * MOCHILA.length)]; conMochila.push(f); }
    }
    const q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), c = new THREE.Color();
    const malla = (nombre, parte, quienes, color) => {
      if (!quienes.length) return;
      const im = new THREE.InstancedMesh(geo[parte], mat[parte], quienes.length);
      quienes.forEach((f, i) => {
        q.setFromAxisAngle(eje, f.giro);
        m4.compose(p.set(f.x, f.y, f.z), q, s.set(f.ancho, f.alto, f.ancho)); im.setMatrixAt(i, m4);
        im.setColorAt(i, c.set(color(f)).multiplyScalar(f.matiz));
      });
      im.name = nombre; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      grupo.add(im);
    };
    malla('Gente_piernas', 'piernas', lista, f => f.pantalon);
    malla('Gente_torsos', 'torso', lista, f => f.ropa);
    malla('Gente_cabezas', 'cabeza', lista, f => f.piel);
    malla('Gente_mochilas', 'mochila', conMochila, f => f.mochila);
    grupo.userData.cuenta = {figuras: lista.length, mochilas: conMochila.length};
  }
  return {grupo, construir};
}
