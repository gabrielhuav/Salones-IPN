// Escena Three.js de un plantel a partir de campus-<slug>/maqueta.json.
// Convención de ESCOM: suelo X/Z en metros, altura Y; +X al este (derecha del plano) y −Z al norte (arriba del plano).
import * as THREE from 'three';

export const COLORES = {
  suelo: '#dcdcc2', jardin: '#bccf95', cancha: '#8db07a', canchaDura: '#9cc3c6', pista: '#c98d6f', alberca: '#8fc9dd',
  estacionamiento: '#bdbcac', plaza: '#e6dfcd', peatonal: '#e8e0cc', servicio: '#cfcbbd',
  muro: '#eee6d7', cubierta: '#b9644f', banda: '#d3c8b5', ventana: '#5c6e7d', cubiertaLigera: '#d8d4c8',
  tronco: '#76583b', copa: '#5d8e4c',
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
  const v = new THREE.Mesh(franjas(e.poligonos, ventanas, 0.05), material(COLORES.ventana, {roughness: 0.35, side: THREE.DoubleSide}));
  v.name = `Ventanas_${e.id}`;
  grupo.add(v);
  if (cantos.length) {
    const c = new THREE.Mesh(franjas(e.poligonos, cantos, 0.09), material(COLORES.banda, {side: THREE.DoubleSide}));
    c.name = `Losas_${e.id}`;
    grupo.add(c);
  }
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

function arboles(puntos) {
  const tronco = new THREE.CylinderGeometry(0.22, 0.3, 2.6, 6).toNonIndexed();
  const copa = new THREE.IcosahedronGeometry(2.1, 0).toNonIndexed();
  const juntar = (base, dy, lista) => {
    const pos = [], nor = [];
    const p = base.getAttribute('position'), n = base.getAttribute('normal');
    for (const [x, z] of lista) {
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i) + x, p.getY(i) + dy, p.getZ(i) + z);
        nor.push(n.getX(i), n.getY(i), n.getZ(i));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return g;
  };
  const grupo = new THREE.Group();
  grupo.name = 'Vegetacion';
  if (!puntos.length) return grupo;
  const t = new THREE.Mesh(juntar(tronco, 1.3, puntos), material(COLORES.tronco));
  t.name = 'Troncos';
  const c = new THREE.Mesh(juntar(copa, 4.4, puntos), material(COLORES.copa));
  c.name = 'Copas';
  c.castShadow = true;
  grupo.add(t, c);
  return grupo;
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

  const capas = {jardin: 0.06, estacionamiento: 0.08, plaza: 0.1, cancha: 0.14, pista: 0.12, alberca: 0.16};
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
  mundo.add(arboles(maqueta.arboles));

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
