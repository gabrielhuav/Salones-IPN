// Escena Three.js de un plantel a partir de campus-<slug>/maqueta.json.
// Convención de ESCOM: suelo X/Z en metros, altura Y; +X al este (derecha del plano) y −Z al norte (arriba del plano).
import * as THREE from 'three';

export const COLORES = {
  suelo: '#dcdcc2', jardin: '#bccf95', cancha: '#8db07a', canchaDura: '#9cc3c6', pista: '#c98d6f', alberca: '#8fc9dd',
  estacionamiento: '#bdbcac', plaza: '#e6dfcd', peatonal: '#e8e0cc', servicio: '#cfcbbd',
  muro: '#eee6d7', cubierta: '#b9644f', banda: '#d3c8b5', ventana: '#5c6e7d', cubiertaLigera: '#d8d4c8',
  tronco: '#76583b', copa: '#5d8e4c', copaIlustrativa: '#62914f',
  zocalo: '#bfb6a4', pretil: '#e3dccd', albardilla: '#cfc7b6', parteluz: '#d9d2c3',
  barda: '#d8d2c4', pilastra: '#c9c2b2', linea: '#f4f1e6', raya: '#f2efe4', poste: '#d9dcdf', tablero: '#f7f7f4',
};

const material = (() => {
  const cache = new Map();
  return (color, extra = {}) => {
    const clave = color + JSON.stringify(extra);
    if (!cache.has(clave)) cache.set(clave, new THREE.MeshStandardMaterial({color, roughness: 0.92, metalness: 0, ...extra}));
    return cache.get(clave);
  };
})();

/** Shape de Three a partir de un polígono {exterior, interiores} en (x, z). La forma usa (x, −z). */
function forma({exterior, interiores = []}) {
  const s = new THREE.Shape(exterior.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of interiores) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  return s;
}

/** Losa horizontal a la altura y. */
function losa(poligonos, y, color, nombre) {
  const g = new THREE.ShapeGeometry(poligonos.map(forma));
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  const m = new THREE.Mesh(g, material(color));
  m.name = nombre;
  m.receiveShadow = true;
  return m;
}

/** Prisma desde base hasta base + alto: tapas con cubierta y lados con muro. */
function prisma(poligonos, base, alto, colorTapa, colorLado, nombre) {
  const g = new THREE.ExtrudeGeometry(poligonos.map(forma), {depth: alto, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  g.translate(0, base, 0);
  const m = new THREE.Mesh(g, [material(colorTapa), material(colorLado)]);
  m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function areaAnillo(a) { let s = 0; for (let i = 0; i < a.length; i++) { const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length]; s += x1 * z2 - x2 * z1; } return s / 2; }

function dentro([x, z], anillo) {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, zi] = anillo[i], [xj, zj] = anillo[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) si = !si;
  }
  return si;
}

/** Anillo desplazado `d` metros hacia fuera (bisectriz de las normales de las aristas). */
function ensanchar(anillo, d) {
  let a2 = 0;
  for (let i = 0; i < anillo.length; i++) { const [x1, z1] = anillo[i], [x2, z2] = anillo[(i + 1) % anillo.length]; a2 += x1 * z2 - x2 * z1; }
  const s = a2 > 0 ? -1 : 1, n = anillo.length;
  const normal = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return [s * dz / l, -s * dx / l]; };
  return anillo.map((p, i) => {
    const n1 = normal(anillo[(i - 1 + n) % n], p), n2 = normal(p, anillo[(i + 1) % n]);
    const bx = n1[0] + n2[0], bz = n1[1] + n2[1], l = Math.hypot(bx, bz) || 1, c = Math.max(0.5, (bx * n1[0] + bz * n1[1]) / l);
    return [p[0] + bx / l * d / c, p[1] + bz / l * d / c];
  });
}

/** Franjas verticales pegadas a las fachadas (ventanas o cantos de losa), separadas `sep` metros hacia fuera. */
function franjas(poligonos, niveles, sep) {
  const pos = [], nor = [];
  const anillos = poligonos.flatMap(p => [{a: p.exterior, hueco: false}, ...(p.interiores || []).map(a => ({a, hueco: true}))]);
  for (const {a, hueco} of anillos) {
    for (let i = 0; i < a.length; i++) {
      const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length];
      const largo = Math.hypot(x2 - x1, z2 - z1);
      if (largo < 0.5) continue;
      let nx = (z2 - z1) / largo, nz = -(x2 - x1) / largo;
      const medio = [(x1 + x2) / 2 + nx * 0.2, (z1 + z2) / 2 + nz * 0.2];
      // La normal apunta fuera de la construcción: fuera del anillo exterior o dentro de un patio.
      if (dentro(medio, a) !== hueco) { nx = -nx; nz = -nz; }
      const ax = x1 + nx * sep, az = z1 + nz * sep, bx = x2 + nx * sep, bz = z2 + nz * sep;
      for (const [y0, y1] of niveles) {
        pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
        for (let k = 0; k < 6; k++) nor.push(nx, 0, nz);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Paños de ventana separados por parteluces: como franjas(), pero cortadas cada `modulo` metros con un hueco de `parteluz`. */
function panos(poligonos, niveles, sep, modulo = 1.8, parteluz = 0.22) {
  const pos = [], nor = [];
  const anillos = poligonos.flatMap(p => [{a: p.exterior, hueco: false}, ...(p.interiores || []).map(a => ({a, hueco: true}))]);
  for (const {a, hueco} of anillos) {
    for (let i = 0; i < a.length; i++) {
      const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length];
      const largo = Math.hypot(x2 - x1, z2 - z1);
      if (largo < 2.2) continue;
      let nx = (z2 - z1) / largo, nz = -(x2 - x1) / largo;
      const medio = [(x1 + x2) / 2 + nx * 0.2, (z1 + z2) / 2 + nz * 0.2];
      if (dentro(medio, a) !== hueco) { nx = -nx; nz = -nz; }
      const ux = (x2 - x1) / largo, uz = (z2 - z1) / largo;
      // Margen de 0.6 m en cada esquina; los módulos se reparten centrados en lo que queda.
      const util = largo - 1.2, n = Math.max(1, Math.floor(util / modulo)), m = util / n;
      for (let k = 0; k < n; k++) {
        const t0 = 0.6 + k * m + parteluz / 2, t1 = 0.6 + (k + 1) * m - parteluz / 2;
        const ax = x1 + ux * t0 + nx * sep, az = z1 + uz * t0 + nz * sep, bx = x1 + ux * t1 + nx * sep, bz = z1 + uz * t1 + nz * sep;
        for (const [y0, y1] of niveles) {
          pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
          for (let q = 0; q < 6; q++) nor.push(nx, 0, nz);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Muro de `grueso` metros sobre una polilínea (abierta), de base a base + alto. Cada tramo se alarga medio grueso para cerrar las esquinas. */
function muro(tramos, grueso, base, alto) {
  const pos = [], nor = [];
  const cara = (p, n) => { pos.push(...p); for (let k = 0; k < 6; k++) nor.push(...n); };
  const y0 = base, y1 = base + alto, h = grueso / 2;
  for (const puntos of tramos) {
    for (let i = 1; i < puntos.length; i++) {
      let [ax, az] = puntos[i - 1], [bx, bz] = puntos[i];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 0.05) continue;
      const ux = (bx - ax) / l, uz = (bz - az) / l, nx = -uz, nz = ux;
      ax -= ux * h; az -= uz * h; bx += ux * h; bz += uz * h;
      const P = (x, z, sx, y) => [x + nx * h * sx, y, z + nz * h * sx];
      const [a1, b1, a2, b2] = [P(ax, az, 1, 0), P(bx, bz, 1, 0), P(ax, az, -1, 0), P(bx, bz, -1, 0)];
      const q = (p, y) => [p[0], y, p[2]];
      cara([...q(a1, y0), ...q(b1, y0), ...q(b1, y1), ...q(a1, y0), ...q(b1, y1), ...q(a1, y1)], [nx, 0, nz]);
      cara([...q(b2, y0), ...q(a2, y0), ...q(a2, y1), ...q(b2, y0), ...q(a2, y1), ...q(b2, y1)], [-nx, 0, -nz]);
      cara([...q(a1, y1), ...q(b1, y1), ...q(b2, y1), ...q(a1, y1), ...q(b2, y1), ...q(a2, y1)], [0, 1, 0]);
      cara([...q(a2, y0), ...q(a1, y0), ...q(a1, y1), ...q(a2, y0), ...q(a1, y1), ...q(a2, y1)], [-ux, 0, -uz]);
      cara([...q(b1, y0), ...q(b2, y0), ...q(b2, y1), ...q(b1, y0), ...q(b2, y1), ...q(b1, y1)], [ux, 0, uz]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Cajas sueltas [{x, z, ancho, fondo, base, alto, giro}] en una sola geometría. */
function cajas(lista) {
  const geos = lista.map(c => {
    const g = new THREE.BoxGeometry(c.ancho, c.alto, c.fondo);
    g.rotateY(-(c.giro || 0));
    g.translate(c.x, (c.base || 0) + c.alto / 2, c.z);
    return g.toNonIndexed();
  });
  const pos = [], nor = [];
  for (const g of geos) { pos.push(...g.getAttribute('position').array); nor.push(...g.getAttribute('normal').array); g.dispose(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

/** Anillo desplazado hacia dentro, cerrado como polilínea (para pretiles). */
function contornoInterior(anillo, d) {
  const a = ensanchar(anillo, -d);
  return [...a, a[0]];
}

function edificio(e, alturaPiso) {
  const grupo = new THREE.Group();
  grupo.name = `Edificio_${e.id}`;
  grupo.userData = {id: e.id, nombre: e.nombre, pisos: e.pisos};
  if (e.tipo === 'cubierta') {
    grupo.add(prisma(e.poligonos, 3.2, 0.3, COLORES.cubiertaLigera, COLORES.banda, `Cubierta_${e.id}`));
    return grupo;
  }
  const alto = e.pisos * alturaPiso;
  grupo.add(prisma(e.poligonos, 0, alto, COLORES.cubierta, COLORES.muro, `Volumen_${e.id}`));
  const ventanas = [], cantos = [];
  for (let i = 0; i < e.pisos; i++) {
    ventanas.push([i * alturaPiso + 1.0, i * alturaPiso + 2.4]);
    if (i > 0) cantos.push([i * alturaPiso - 0.18, i * alturaPiso + 0.18]);
  }
  // Paños de ventana con parteluz cada 1.8 m (antes era una franja corrida); las construcciones de menos de 40 m² no llevan ventanas.
  const superficie = e.poligonos.reduce((s, p) => s + Math.abs(areaAnillo(p.exterior)), 0);
  if (superficie >= 40) {
    const v = new THREE.Mesh(panos(e.poligonos, ventanas, 0.05), material(COLORES.ventana, {roughness: 0.35, side: THREE.DoubleSide}));
    v.name = `Ventanas_${e.id}`;
    grupo.add(v);
  }
  if (cantos.length) {
    const c = new THREE.Mesh(franjas(e.poligonos, cantos, 0.09), material(COLORES.banda, {side: THREE.DoubleSide}));
    c.name = `Losas_${e.id}`;
    grupo.add(c);
  }
  // Zócalo de 0.6 m al pie de la fachada.
  const z = new THREE.Mesh(franjas(e.poligonos, [[0, 0.6]], 0.07), material(COLORES.zocalo, {side: THREE.DoubleSide}));
  z.name = `Zocalo_${e.id}`;
  grupo.add(z);
  // Pretil de 0.7 m con albardilla sobre la azotea, metido 0.15 m del borde (supuesto: azoteas planas, como en ESCOM).
  const bordes = e.poligonos.map(p => contornoInterior(p.exterior, 0.15));
  const pretil = new THREE.Mesh(muro(bordes, 0.22, alto, 0.7), material(COLORES.pretil));
  pretil.name = `Pretil_${e.id}`;
  pretil.castShadow = true;
  const albardilla = new THREE.Mesh(muro(bordes, 0.34, alto + 0.7, 0.06), material(COLORES.albardilla));
  albardilla.name = `Albardilla_${e.id}`;
  grupo.add(pretil, albardilla);
  return grupo;
}

/** Cintas para caminos, con discos en los vértices para que las uniones no se abran. */
function cintas(tramos, ancho, y) {
  const pos = [];
  const media = ancho / 2;
  const disco = (x, z) => {
    const n = 10;
    for (let k = 0; k < n; k++) {
      const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
      pos.push(x, y, z, x + Math.cos(a1) * media, y, z + Math.sin(a1) * media, x + Math.cos(a0) * media, y, z + Math.sin(a0) * media);
    }
  };
  for (const puntos of tramos) {
    for (let i = 1; i < puntos.length; i++) {
      const [x1, z1] = puntos[i - 1], [x2, z2] = puntos[i];
      const l = Math.hypot(x2 - x1, z2 - z1);
      if (l < 0.01) continue;
      const nx = -(z2 - z1) / l * media, nz = (x2 - x1) / l * media;
      pos.push(x1 + nx, y, z1 + nz, x2 + nx, y, z2 + nz, x2 - nx, y, z2 - nz, x1 + nx, y, z1 + nz, x2 - nx, y, z2 - nz, x1 - nx, y, z1 - nz);
    }
    for (const [x, z] of puntos) disco(x, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  // Las caras pueden quedar con cualquier sentido: se fija la normal hacia arriba y se dibujan por ambos lados.
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const semillaDe = ([x, z]) => (Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663);

/** Copa irregular: icosaedro con vértices desplazados (como vida-vista.js de ESCOM). */
function geometriaCopa() {
  const geo = new THREE.IcosahedronGeometry(1, 1), p = geo.getAttribute('position'), v = new THREE.Vector3(), azar = azarDe(4711), bultos = new Map();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const clave = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
    if (!bultos.has(clave)) bultos.set(clave, 0.8 + azar() * 0.42);
    v.multiplyScalar(bultos.get(clave)); if (v.y < 0) v.y *= 0.72;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  const g = geo.toNonIndexed();
  g.computeVertexNormals();
  return g;
}

/** Árboles en dos mallas (troncos y copas), con tamaño y giro propios de cada punto. */
function arboles(puntos, nombre, colorCopa) {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  if (!puntos.length) return grupo;
  const tronco = new THREE.CylinderGeometry(0.18, 0.28, 1, 7).toNonIndexed(), copa = geometriaCopa();
  const pt = [], nt = [], pc = [], nc = [];
  const m = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const volcar = (geo, matriz, P, N) => {
    n3.getNormalMatrix(matriz);
    const a = geo.getAttribute('position'), b = geo.getAttribute('normal');
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(matriz); P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(b, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z);
    }
  };
  for (const punto of puntos) {
    const azar = azarDe(semillaDe(punto));
    const altoTronco = 2.2 + azar() * 1.4, radio = 2.0 + azar() * 1.5, giro = azar() * Math.PI * 2;
    m.compose(new THREE.Vector3(punto[0], altoTronco / 2, punto[1]), q.identity(), new THREE.Vector3(1 + radio * 0.08, altoTronco, 1 + radio * 0.08));
    volcar(tronco, m, pt, nt);
    e.set(0, giro, 0); q.setFromEuler(e);
    m.compose(new THREE.Vector3(punto[0], altoTronco + radio * 0.72, punto[1]), q, new THREE.Vector3(radio, radio * (0.85 + azar() * 0.25), radio));
    volcar(copa, m, pc, nc);
  }
  const malla = (P, N, color, nom, sombra) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const mm = new THREE.Mesh(g, material(color)); mm.name = nom; mm.castShadow = sombra; mm.receiveShadow = true; return mm;
  };
  grupo.add(malla(pt, nt, COLORES.tronco, 'Troncos', false), malla(pc, nc, colorCopa, 'Copas', true));
  return grupo;
}

/** Segmentos [[x1, z1, x2, z2]] como cintas planas de `ancho` metros a la altura y. */
function rayas(segmentos, ancho, y) {
  const pos = [], h = ancho / 2;
  for (const [x1, z1, x2, z2] of segmentos) {
    const l = Math.hypot(x2 - x1, z2 - z1);
    if (l < 0.01) continue;
    const nx = -(z2 - z1) / l * h, nz = (x2 - x1) / l * h;
    pos.push(x1 + nx, y, z1 + nz, x2 - nx, y, z2 - nz, x2 + nx, y, z2 + nz, x1 + nx, y, z1 + nz, x1 - nx, y, z1 - nz, x2 - nx, y, z2 - nz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

/** Líneas de juego y equipamiento de una cancha (medidas reglamentarias escaladas al rectángulo de OSM). */
function cancha(c, y) {
  const {largo: L, ancho: W, angulo} = c, [cx, cz] = c.centro, co = Math.cos(angulo), si = Math.sin(angulo);
  const P = (u, v) => [cx + u * co - v * si, cz + u * si + v * co];
  const seg = [], pzs = [];
  const linea = (u1, v1, u2, v2) => seg.push([...P(u1, v1), ...P(u2, v2)]);
  const rect = (u1, v1, u2, v2) => { linea(u1, v1, u2, v1); linea(u2, v1, u2, v2); linea(u2, v2, u1, v2); linea(u1, v2, u1, v1); };
  const arco = (u, v, r, a0 = 0, a1 = Math.PI * 2, n = 28) => { for (let k = 0; k < n; k++) { const t0 = a0 + (a1 - a0) * k / n, t1 = a0 + (a1 - a0) * (k + 1) / n; linea(u + r * Math.cos(t0), v + r * Math.sin(t0), u + r * Math.cos(t1), v + r * Math.sin(t1)); } };
  const caja = (u, v, a, f, base, alto) => { const [x, z] = P(u, v); pzs.push({x, z, ancho: a, fondo: f, base, alto, giro: angulo}); };
  const m = 0.6, l = L / 2 - m, w = W / 2 - m;
  if (!c.rectangular || l < 4 || w < 3) return {seg, pzs, tableros: []};
  rect(-l, -w, l, w);
  const tableros = [];
  const d = c.deporte || '';
  if (/soccer|futbol|american_football|multi/.test(d)) {
    linea(0, -w, 0, w);
    arco(0, 0, Math.min(9.15, w * 0.27));
    const fa = Math.min(16.5, l * 0.3), aa = Math.min(40.3, w * 1.2), fc = Math.min(5.5, l * 0.1), ac = Math.min(18.3, w * 0.55);
    if (!/american/.test(d)) for (const s of [-1, 1]) {
      rect(s * l, -aa / 2, s * (l - fa), aa / 2); rect(s * l, -ac / 2, s * (l - fc), ac / 2);
      // Portería: dos postes y travesaño (7.32 × 2.44 en campo grande; 3 × 2 en uno chico).
      const ap = l > 30 ? 7.32 : 3, hp = l > 30 ? 2.44 : 2;
      for (const t of [-1, 1]) caja(s * (l + 0.06), t * ap / 2, 0.12, 0.12, 0, hp);
      const [x, z] = P(s * (l + 0.06), 0); pzs.push({x, z, ancho: 0.12, fondo: ap + 0.12, base: hp - 0.12, alto: 0.12, giro: angulo});
    } else for (let k = 1; k < 10; k++) linea(-l + 2 * l * k / 10, -w, -l + 2 * l * k / 10, w);
  } else if (/basket/.test(d)) {
    linea(0, -w, 0, w); arco(0, 0, Math.min(1.8, w * 0.25));
    const fl = Math.min(5.8, l * 0.42), al = Math.min(4.9, w * 0.68);
    for (const s of [-1, 1]) {
      rect(s * l, -al / 2, s * (l - fl), al / 2); arco(s * (l - fl), 0, al / 2 * 0.74, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, 16);
      // Aro: poste detrás de la línea de fondo y tablero a 2.9 m.
      caja(s * (l + 1.0), 0, 0.16, 0.16, 0, 3.95);
      const [x, z] = P(s * (l - 0.2), 0); tableros.push({x, z, ancho: 0.06, fondo: 1.8, base: 2.9, alto: 1.05, giro: angulo});
      caja(s * (l - 0.6), 0, 0.8, 0.1, 3.6, 0.08);
    }
  } else if (/tennis|volley/.test(d)) {
    linea(0, -w, 0, w);
    const sv = Math.min(6.4, l * 0.53);
    for (const s of [-1, 1]) linea(s * sv, -w, s * sv, w);
    linea(-sv, 0, sv, 0);
    for (const t of [-1, 1]) caja(0, t * (w + 0.4), 0.1, 0.1, 0, 1.07);
    const [x, z] = P(0, 0); tableros.push({x, z, ancho: 0.03, fondo: 2 * w + 0.8, base: 0.15, alto: 0.92, giro: angulo});
  }
  return {seg, pzs, tableros};
}

/** Paneles de la marca repartidos en filas dentro del predio (mismo criterio que copyright-layout.js de ESCOM). */
export function panelesMarca(predio, {anchoMaximo = 80, separacion = 23} = {}) {
  const xs = predio.flat().map(p => p[0]), zs = predio.flat().map(p => p[1]);
  const [xmin, xmax, zmin, zmax] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const margen = anchoMaximo / 16 + 2;
  const enPredio = (x, z) => predio.some(a => dentro([x, z], a));
  const paneles = [];
  for (let z = zmin + margen; z < zmax - margen; z += separacion) {
    let inicio = null;
    const cerrar = fin => {
      if (inicio === null) return;
      const tramo = fin - inicio - 4, n = Math.ceil(tramo / (anchoMaximo + 10));
      if (n > 0) {
        const celda = tramo / n, ancho = Math.min(anchoMaximo, celda - 8);
        if (ancho >= 28) for (let k = 0; k < n; k++) paneles.push({x: inicio + 2 + (k + 0.5) * celda, z, ancho});
      }
      inicio = null;
    };
    for (let x = xmin; x <= xmax + 2; x += 2) {
      const cabe = x <= xmax && [-margen, 0, margen].every(dz => enPredio(x, z + dz));
      if (cabe) { if (inicio === null) inicio = x; } else cerrar(x - 2);
    }
  }
  // Hasta tres bandas grandes, para leer la marca de lejos.
  const grandes = [];
  for (const f of [0.28, 0.5, 0.72]) {
    const z = zmin + (zmax - zmin) * f;
    const fila = [];
    for (let x = xmin; x <= xmax; x += 2) if (enPredio(x, z)) fila.push(x);
    if (fila.length < 2) continue;
    const ancho = Math.min(170, (fila.at(-1) - fila[0]) * 0.8);
    const x = (fila[0] + fila.at(-1)) / 2;
    if (ancho >= 60 && [-ancho / 2, 0, ancho / 2].every(dx => enPredio(x + dx, z))) grandes.push({x, z, ancho});
  }
  return [...grandes, ...paneles];
}

function marca(maqueta, altura) {
  const grupo = new THREE.Group();
  grupo.name = 'Marca_copyright_modelo';
  grupo.userData = {texto: 'copyright @gabrielhuav', color: maqueta.unidad.acento};
  const lienzo = document.createElement('canvas');
  lienzo.width = 1536; lienzo.height = 192;
  const c = lienzo.getContext('2d');
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 112px sans-serif'; c.lineWidth = 9;
  c.strokeStyle = '#fff8e9'; c.strokeText('copyright @gabrielhuav', 768, 96, 1470);
  c.fillStyle = maqueta.unidad.acento; c.fillText('copyright @gabrielhuav', 768, 96, 1470);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({map: textura, transparent: true, opacity: 0.84, toneMapped: false, side: THREE.DoubleSide, depthWrite: false});
  for (const [i, p] of panelesMarca(maqueta.predio).entries()) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.ancho, p.ancho / 8), mat);
    m.name = `Copyright_integrado_${i}`;
    m.rotation.x = -Math.PI / 2;
    m.position.set(p.x, altura, p.z);
    m.renderOrder = 5;
    grupo.add(m);
  }
  return grupo;
}

const CAPAS = {jardin: 0.06, estacionamiento: 0.08, plaza: 0.1, cancha: 0.14, pista: 0.12, alberca: 0.16};

/** Construye el mundo del plantel. Devuelve el grupo exportable y datos para el visor. */
export function construirMundo(maqueta) {
  const mundo = new THREE.Group();
  mundo.name = `Plantel_${maqueta.unidad.slug}`;
  const suelo = losa(maqueta.predio.map(exterior => ({exterior})), 0, COLORES.suelo, 'Suelo_predio');
  mundo.add(suelo);
  // Una construcción del croquis que OSM deja fuera del contorno no debe quedar sobre el vacío: se apoya en un suelo propio de 2 m alrededor.
  for (const e of maqueta.edificios) {
    const fuera = e.poligonos.some(p => p.exterior.some(q => !maqueta.predio.some(a => dentro(q, a))));
    if (fuera) mundo.add(losa(e.poligonos.map(p => ({exterior: ensanchar(p.exterior, 2)})), 0, COLORES.suelo, `Suelo_anexo_${e.id}`));
  }

  const capas = CAPAS;
  const superficies = new THREE.Group();
  superficies.name = 'Superficies';
  for (const s of maqueta.superficies) {
    const color = s.tipo === 'cancha' ? (s.cesped ? COLORES.cancha : COLORES.canchaDura) : COLORES[s.tipo];
    superficies.add(losa(s.poligonos, capas[s.tipo] ?? 0.05, color, `${s.tipo}_${s.osm.replace('/', '_')}`));
  }
  mundo.add(superficies);

  const caminos = new THREE.Group();
  caminos.name = 'Caminos';
  for (const [tipo, ancho, y] of [['servicio', 5, 0.11], ['peatonal', 2.4, 0.13]]) {
    const tramos = maqueta.caminos.filter(c => c.tipo === tipo).map(c => c.puntos);
    if (!tramos.length) continue;
    const m = new THREE.Mesh(cintas(tramos, ancho, y), material(COLORES[tipo], {side: THREE.DoubleSide}));
    m.name = `Caminos_${tipo}`;
    m.receiveShadow = true;
    caminos.add(m);
  }
  mundo.add(caminos);

  const edificios = new THREE.Group();
  edificios.name = 'Edificios';
  for (const e of maqueta.edificios) edificios.add(edificio(e, maqueta.alturaPiso));
  mundo.add(edificios);
  mundo.add(arboles(maqueta.arboles, 'Vegetacion', COLORES.copa));

  // Entorno derivado (entorno.mjs): aproximaciones a partir de OSM, cada una en su grupo para poder ocultarla o quitarla.
  const ent = maqueta.entorno ?? {};
  if (ent.arbolesIlustrativos?.length) {
    const g = arboles(ent.arbolesIlustrativos, 'Vegetacion_ilustrativa', COLORES.copaIlustrativa);
    g.userData = {nota: 'Árboles ilustrativos repartidos en los jardines de OSM; no son un inventario.'};
    mundo.add(g);
  }
  const deportes = new THREE.Group();
  deportes.name = 'Lineas_de_juego';
  const todas = {seg: [], pzs: [], tableros: []};
  for (const c of ent.canchas ?? []) {
    const sup = maqueta.superficies.find(s => s.osm === c.osm);
    const r = cancha(c, (capas[sup?.tipo] ?? 0.14) + 0.012);
    todas.seg.push(...r.seg); todas.pzs.push(...r.pzs); todas.tableros.push(...r.tableros);
  }
  if (todas.seg.length) { const m = new THREE.Mesh(rayas(todas.seg, 0.1, 0.155), material(COLORES.linea, {side: THREE.DoubleSide})); m.name = 'Lineas_cancha'; deportes.add(m); }
  if (todas.pzs.length) { const m = new THREE.Mesh(cajas(todas.pzs), material(COLORES.poste, {roughness: 0.5, metalness: 0.3})); m.name = 'Porterias_y_postes'; m.castShadow = true; deportes.add(m); }
  if (todas.tableros.length) { const m = new THREE.Mesh(cajas(todas.tableros), material(COLORES.tablero)); m.name = 'Tableros_y_redes'; m.castShadow = true; deportes.add(m); }
  mundo.add(deportes);
  if (ent.cajones?.length) {
    const g = new THREE.Group();
    g.name = 'Cajones_estacionamiento';
    const m = new THREE.Mesh(rayas(ent.cajones.flatMap(c => c.rayas), 0.12, 0.093), material(COLORES.raya, {side: THREE.DoubleSide}));
    m.name = 'Rayas_cajon';
    m.userData = {plazas: ent.cajones.flatMap(c => c.plazas)};
    g.add(m);
    mundo.add(g);
  }
  if (ent.barda?.tramos?.length) {
    const b = ent.barda, g = new THREE.Group();
    g.name = 'Barda_perimetral';
    g.userData = {nota: b.supuesto, accesos: b.accesos};
    const m = new THREE.Mesh(muro(b.tramos, b.grueso, 0, b.alto), material(COLORES.barda));
    m.name = 'Barda'; m.castShadow = true; m.receiveShadow = true;
    // Pilastras cada 4 m a lo largo de cada tramo.
    const pil = [];
    for (const t of b.tramos) {
      let resto = 0;
      for (let i = 1; i < t.length; i++) {
        const [ax, az] = t[i - 1], [bx, bz] = t[i], l = Math.hypot(bx - ax, bz - az), giro = Math.atan2(bz - az, bx - ax);
        for (let d = resto; d <= l; d += 4) pil.push({x: ax + (bx - ax) * d / l, z: az + (bz - az) * d / l, ancho: 0.42, fondo: 0.42, alto: b.alto + 0.15, giro});
        resto = (4 - ((l - resto) % 4)) % 4;
      }
      const [x, z] = t[t.length - 1]; pil.push({x, z, ancho: 0.42, fondo: 0.42, alto: b.alto + 0.15, giro: 0});
    }
    const p = new THREE.Mesh(cajas(pil), material(COLORES.pilastra)); p.name = 'Pilastras'; p.castShadow = true;
    g.add(m, p);
    mundo.add(g);
  }

  const alturaMaxima = Math.max(...maqueta.edificios.map(e => (e.tipo === 'cubierta' ? 4 : e.pisos * maqueta.alturaPiso)));
  mundo.add(marca(maqueta, alturaMaxima + 4));
  return mundo;
}

/** Centro y rótulo de cada construcción identificada, para las etiquetas del visor. */
export function rotulos(maqueta) {
  return maqueta.edificios.map(e => {
    const anillo = e.poligonos[0].exterior;
    let a = 0, cx = 0, cz = 0;
    for (let i = 0; i < anillo.length; i++) {
      const [x1, z1] = anillo[i], [x2, z2] = anillo[(i + 1) % anillo.length];
      const f = x1 * z2 - x2 * z1;
      a += f; cx += (x1 + x2) * f; cz += (z1 + z2) * f;
    }
    const centro = Math.abs(a) > 1e-6 ? [cx / (3 * a), cz / (3 * a)] : anillo[0];
    return {id: e.id, texto: e.corto || '', nombre: e.nombre, osm: e.osm.join(' '), identificado: e.identificado,
      posicion: new THREE.Vector3(centro[0], e.tipo === 'cubierta' ? 4 : e.pisos * maqueta.alturaPiso + 1, centro[1])};
  });
}
