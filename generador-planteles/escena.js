// Escena Three.js de un plantel a partir de campus-<slug>/maqueta.json.
// Convención de ESCOM: suelo X/Z en metros, altura Y; +X al este (derecha del plano) y −Z al norte (arriba del plano).
import * as THREE from 'three';
import {construirDetalleFino} from 'detalle-fino';
import {detallarEsimeAzcapotzalco} from 'detalle-esime-azcapotzalco';
import {edificioDetallado, gruposDePiezas} from 'detalle-arquitectonico';
import {crearArquitectura, marco} from 'arquitectura';

export const COLORES = {
  // Suelo sin pavimentar del predio con el mismo tono que ESCOM (`Predio_aproximado`, #b1be94); lo pavimentado va encima.
  suelo: '#b1be94', jardin: '#a3c27f', cancha: '#8db07a', canchaDura: '#9cc3c6', pista: '#c98d6f', alberca: '#8fc9dd',
  pavimentoObservado: '#c4c1b3', estacionamiento: '#bdbcac', plaza: '#e6dfcd', peatonal: '#e8e0cc', servicio: '#cfcbbd',
  muro: '#eee6d7', cubierta: '#b9644f', banda: '#d3c8b5', ventana: '#5c6e7d', cubiertaLigera: '#d8d4c8',
  tronco: '#76583b', copa: '#5d8e4c', copaIlustrativa: '#62914f', follaje: ['#55824a', '#648f4f', '#4b7546', '#739a58'],
  zocalo: '#bfb6a4', pretil: '#e3dccd', albardilla: '#cfc7b6', parteluz: '#d9d2c3',
  barda: '#d8d2c4', pilastra: '#c9c2b2', banqueta: '#d2ccbe', guarnicion: '#dcdad0', ejeVial: '#e0b43a', marquesina: '#e4e1d8',
  puerta: '#2d3a44', poste_luz: '#5f6a70', lampara: '#eef0ea', banca: '#8a6a4a', patas: '#4b5054', bote: '#3f6b4c', caseta: '#ecebe4',
  pluma: '#c8312b', tinaco: '#2a2b2d', cubo: '#cfcabd', ladrillo: '#a4553c', asta: '#d9dcdf', linea: '#f4f1e6', raya: '#f2efe4', poste: '#d9dcdf', tablero: '#f7f7f4',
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
function prisma(poligonos, base, alto, colorTapa, colorLado, nombre, esAzotea = false) {
  const g = new THREE.ExtrudeGeometry(poligonos.map(forma), {depth: alto, bevelEnabled: false});
  g.rotateX(-Math.PI / 2);
  g.translate(0, base, 0);
  const matTapa = esAzotea
    ? new THREE.MeshStandardMaterial({color: colorTapa, roughness: 0.92, metalness: 0, userData: {esAzotea: true}})
    : material(colorTapa);
  const m = new THREE.Mesh(g, [matTapa, material(colorLado)]);
  m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Tono de cubierta: el observado en la imagen aérea, aclarado porque la imagen es más oscura que los colores base de la maqueta. */
function tonoAzotea(observado) {
  if (!observado) return COLORES.cubierta;
  const c = new THREE.Color(observado), t = {h: 0, s: 0, l: 0};
  c.getHSL(t, THREE.SRGBColorSpace);
  c.setHSL(t.h, Math.min(0.55, t.s * 1.12), Math.min(0.8, Math.max(0.36, t.l * 1.06)), THREE.SRGBColorSpace);
  return '#' + c.getHexString(THREE.SRGBColorSpace);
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
function muro(tramos, grueso, base, alto, caraInferior = false) {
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
      // Cara de abajo: sin ella, lo que vuela sobre la fachada deja ver el cielo desde el suelo.
      if (caraInferior) cara([...q(a1, y0), ...q(b2, y0), ...q(b1, y0), ...q(a1, y0), ...q(a2, y0), ...q(b2, y0)], [0, -1, 0]);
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

/** Cajas con color propio [{x, z, ancho, fondo, base, alto, giro, color}] en una sola geometría con color por vértice. */
function cajasColor(lista) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const k of lista) {
    const g = new THREE.BoxGeometry(k.ancho, k.alto, k.fondo).toNonIndexed();
    g.rotateY(-(k.giro || 0));
    g.translate(k.x, (k.base || 0) + k.alto / 2, k.z);
    c.set(k.color);
    pos.push(...g.getAttribute('position').array); nor.push(...g.getAttribute('normal').array);
    for (let i = 0; i < g.getAttribute('position').count; i++) col.push(c.r, c.g, c.b);
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/** Cilindros verticales [{x, z, radio, base, alto}] en una sola geometría. */
function cilindros(lista, lados = 10) {
  const pos = [], nor = [];
  for (const k of lista) {
    const g = new THREE.CylinderGeometry(k.radio, k.radio, k.alto, lados).toNonIndexed();
    g.translate(k.x, (k.base || 0) + k.alto / 2, k.z);
    pos.push(...g.getAttribute('position').array); nor.push(...g.getAttribute('normal').array);
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

function malla(geo, color, nombre, {sombra = true, extra = {}} = {}) {
  const m = new THREE.Mesh(geo, material(color, extra));
  m.name = nombre; m.castShadow = sombra; m.receiveShadow = true;
  return m;
}

/** Textura de un rótulo (letras metálicas claras con sombra) para el testero de un edificio. */
function texturaRotulo(texto, color = '#d9dbdc') {
  const lienzo = document.createElement('canvas');
  lienzo.width = 512; lienzo.height = 192;
  const c = lienzo.getContext('2d');
  const lineas = texto.split('\n'), paso = 192 / lineas.length;
  c.font = `bold ${lineas.length > 1 ? Math.round(paso * 0.8) : 150}px "Segoe UI",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  lineas.forEach((l, i) => {
    const y = lineas.length > 1 ? paso * (i + 0.5) : 98, d = lineas.length > 1 ? 2 : 6;
    c.fillStyle = 'rgba(40,30,25,.55)'; c.fillText(l, 256 + d, y + d, 480);
    c.fillStyle = color; c.fillText(l, 256, y, 480);
  });
  const t = new THREE.CanvasTexture(lienzo);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Bandera de tres franjas verticales (verde, blanco, rojo), sin escudo. */
function texturaBandera() {
  const lienzo = document.createElement('canvas');
  lienzo.width = 210; lienzo.height = 120;
  const c = lienzo.getContext('2d');
  [['#006847', 0], ['#ffffff', 70], ['#ce1126', 140]].forEach(([color, x]) => { c.fillStyle = color; c.fillRect(x, 0, 70, 120); });
  const t = new THREE.CanvasTexture(lienzo);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Anillo desplazado hacia dentro, cerrado como polilínea (para pretiles). */
function contornoInterior(anillo, d) {
  const a = ensanchar(anillo, -d);
  return [...a, a[0]];
}

/**
 * Piezas propias de un plantel (detalles-zonas.json → piezas). Cada grupo es una malla de un color con cajas
 * [x, z, ancho, fondo, base, alto, giro], cilindros [x, z, radio, base, alto], prismas {p, base, alto}, planos {p, y} y
 * triángulos [x, y, z…]. Con `edificio` la malla entra en Edificio_<id>, para que se seleccione con él.
 */
function piezasDeZonas(piezas, mundo) {
  const suelto = new THREE.Group();
  suelto.name = 'Piezas_propias';
  for (const p of piezas) {
    const geos = [];
    if (p.cajas) geos.push(cajas(p.cajas.map(([x, z, ancho, fondo, base, alto, giro]) => ({x, z, ancho, fondo, base, alto, giro}))));
    if (p.cilindros) geos.push(cilindros(p.cilindros.map(([x, z, radio, base, alto]) => ({x, z, radio, base, alto})), 14));
    const solido = (q, base, alto) => {
      const s = [{exterior: q, interiores: []}].map(forma), geo = alto ? new THREE.ExtrudeGeometry(s, {depth: alto, bevelEnabled: false}) : new THREE.ShapeGeometry(s);
      geo.rotateX(-Math.PI / 2); geo.translate(0, base, 0);
      geos.push(geo.index ? geo.toNonIndexed() : geo);
    };
    for (const q of p.prismas ?? []) solido(q.p, q.base, q.alto);
    for (const q of p.planos ?? []) solido(q.p, q.y, 0);
    if (p.triangulos) {
      const t = new THREE.BufferGeometry();
      t.setAttribute('position', new THREE.Float32BufferAttribute(p.triangulos, 3));
      t.computeVertexNormals();
      geos.push(t);
    }
    const pos = [], nor = [];
    for (const geo of geos) { for (const v of geo.getAttribute('position').array) pos.push(v); for (const v of geo.getAttribute('normal').array) nor.push(v); geo.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const extra = {...(p.doble ? {side: THREE.DoubleSide} : {}), ...(p.rugosidad !== undefined ? {roughness: p.rugosidad} : {}), ...(p.metal !== undefined ? {metalness: p.metal} : {})};
    const m = malla(geo, p.azotea ? tonoAzotea(p.color) : p.color, p.nombre, {extra});
    if (p.azotea) m.material = new THREE.MeshStandardMaterial({color: tonoAzotea(p.color), roughness: 0.92, metalness: 0, ...extra, userData: {esAzotea: true}});
    ((p.edificio && mundo.getObjectByName(`Edificio_${p.edificio}`)) || suelto).add(m);
  }
  if (suelto.children.length) mundo.add(suelto);
}

/** Piezas de fachada declaradas en `estilo`: columnas, pisos de otro color, cristal y banda superior. */
function fachada(grupo, e, es, alto, alturaPiso) {
  // Banda de color bajo el pretil y pisos pintados: franjas pegadas al muro.
  if (es.bandaSuperior) grupo.add(malla(franjas(e.poligonos, [[alto - 0.45, alto]], 0.1), es.bandaSuperior, `Banda_superior_${e.id}`, {sombra: false, extra: {side: THREE.DoubleSide}}));
  for (const [piso, color] of Object.entries(es.pisosDeColor ?? {})) grupo.add(malla(franjas(e.poligonos, [[piso * alturaPiso, (Number(piso) + 1) * alturaPiso]], 0.03), color, `Piso_${piso}_color_${e.id}`, {sombra: false, extra: {side: THREE.DoubleSide}}));
  if (es.columnas) {
    const {color, cada = 6, ancho = 0.5, saliente = 0.35, pisos} = es.columnas, lista = [];
    for (const {exterior: a} of e.poligonos) for (let i = 0; i < a.length; i++) {
      const [x1, z1] = a[i], [x2, z2] = a[(i + 1) % a.length], largo = Math.hypot(x2 - x1, z2 - z1);
      if (largo < 5) continue;
      const n = Math.max(1, Math.round(largo / cada)), giro = Math.atan2(z2 - z1, x2 - x1);
      for (let k = 0; k <= n; k++) lista.push({x: x1 + (x2 - x1) * k / n, z: z1 + (z2 - z1) * k / n, ancho, fondo: saliente * 2, base: 0, alto: pisos ? pisos * alturaPiso : alto + 0.72, giro});
    }
    if (lista.length) grupo.add(malla(cajas(lista), color, `Columnas_fachada_${e.id}`));
  }
  // Muro cortina entre dos vértices consecutivos del contorno.
  if (es.cristal) {
    const v = [], m = [], {tramos, color} = es.cristal, a = e.poligonos[0].exterior, n = a.length;
    for (const [desde, hasta] of tramos) for (let i = desde; i !== hasta; i = (i + 1) % n) {
      const p = a[i], q = a[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), giro = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const caja = {x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, ancho: l + 0.12, giro};
      v.push({...caja, fondo: 0.5, base: 0.1, alto: alto - 0.1});
      for (let y = 1.7; y < alto; y += 1.7) m.push({...caja, fondo: 0.56, base: y, alto: 0.06});
      m.push({x: p[0], z: p[1], ancho: 0.1, fondo: 0.6, base: 0.1, alto: alto - 0.1, giro});
      m.push({...caja, fondo: 0.9, base: alto, alto: 0.9});
    }
    grupo.add(malla(cajas(v), color, `Vidrio_cortina_${e.id}`, {extra: {roughness: 0.12, metalness: 0.4}}), malla(cajas(m), es.cristal.marco ?? '#d9dcdf', `Marco_cortina_${e.id}`));
  }
}

/** Cubierta con forma sobre el rectángulo de la huella: dosaguas, cuatroaguas, boveda, dientes o lamina (un agua). c: {tipo, alto, vuelo, n, eje}. */
function cubiertaConForma(anillo, y0, c) {
  let m = marco(anillo);
  if (c.eje === 'v') m = {...m, L: m.W, W: m.L, P: (u, v) => marco(anillo).P(v, u)};
  const v = c.vuelo ?? 0.5, L = m.L / 2 + v, W = m.W / 2 + v, h = c.alto ?? 1.8, pos = [];
  const p = (a, b, y) => { const [x, z] = m.P(a, b); return [x, y0 + y, z]; };
  const cara = (...q) => { for (let i = 2; i < q.length; i++) pos.push(...q[0], ...q[i - 1], ...q[i]); };
  const perfil = q => { for (let i = 1; i < q.length; i++) cara(p(-L, q[i - 1][0], q[i - 1][1]), p(L, q[i - 1][0], q[i - 1][1]), p(L, q[i][0], q[i][1]), p(-L, q[i][0], q[i][1])); for (const s of [-1, 1]) cara(...q.map(([b, y]) => p(s * L, b, y)), ...(c.abierta ? [] : [p(s * L, W, 0), p(s * L, -W, 0)])); };
  if (c.tipo === 'cuatroaguas') {
    const t = Math.max(0, L - W);
    cara(p(-L, -W, 0), p(L, -W, 0), p(t, 0, h), p(-t, 0, h)); cara(p(L, W, 0), p(-L, W, 0), p(-t, 0, h), p(t, 0, h));
    cara(p(L, -W, 0), p(L, W, 0), p(t, 0, h)); cara(p(-L, W, 0), p(-L, -W, 0), p(-t, 0, h));
  } else if (c.tipo === 'boveda') perfil(Array.from({length: 13}, (_, i) => [-W + 2 * W * i / 12, h * Math.sin(Math.PI * i / 12)]));
  else if (c.tipo === 'dientes') {
    const n = c.n ?? Math.max(2, Math.round(m.L / 6)), d = 2 * L / n;
    for (let i = 0; i < n; i++) { const a = -L + d * i, b = a + d; cara(p(a, -W, h), p(b, -W, 0.1), p(b, W, 0.1), p(a, W, h)); cara(p(a, -W, 0), p(a, W, 0), p(a, W, h), p(a, -W, h)); for (const s of [-1, 1]) cara(p(a, s * W, 0), p(b, s * W, 0), p(a, s * W, h)); }
  } else if (c.tipo === 'lamina') perfil([[-W, 0.15], [W, h]]);
  else perfil([[-W, 0], [0, h], [W, 0]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}

/**
 * Cuerpo con fachada propia sobre cualquier huella (correspondencia.json → edificios[].fachada). Cada lado se elige por su orientación.
 * f: {muro, marco, antepecho, banda, zocalo, remate, lados: {n, s, e, o}, pb, modulo, entrepiso, cubierta, abierto, fuente}
 * Tratamientos: ventanas, cinta, reticula, corredor, vidrio, parteluces, ciego. `pb` cambia sólo la planta baja.
 */
function cuerpoConFachada(e, alturaPiso) {
  const f = e.fachada, g = new THREE.Group(), id = e.id, ep = f.entrepiso ?? alturaPiso, alto = e.pisos * ep;
  g.name = `Edificio_${id}`;
  g.userData = {id, nombre: e.nombre, pisos: e.pisos, ...(f.fuente ? {fuente: f.fuente} : {})};
  const muroColor = f.muro ?? COLORES.muro, marcoColor = f.marco ?? '#d9d3c6', techo = tonoAzotea(e.azotea), DOBLE = {extra: {side: THREE.DoubleSide}};
  if (f.abierto) {
    // Techumbre sobre apoyos, sin muros (kioscos, canchas techadas, sombras).
    const col = [];
    for (const p of e.poligonos) { const m = marco(p.exterior), sep = f.abierto.cada ?? 5, nu = Math.max(1, Math.round(m.L / sep)), nv = f.abierto.lados === 'largos' ? 1 : Math.max(1, Math.round(m.W / sep)), s = f.abierto.seccion ?? 0.35;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { if (i && i < nu && j && j < nv) continue; const [x, z] = m.P((i / nu - 0.5) * (m.L - s), (j / nv - 0.5) * (m.W - s)); col.push({x, z, ancho: s, fondo: s, base: 0, alto, giro: m.giro}); }
      g.add(malla(cubiertaConForma(p.exterior, alto, {tipo: 'boveda', ...f.cubierta, abierta: true}), f.cubierta?.color ?? techo, `Cubierta_forma_${id}`, DOBLE)); }
    g.add(malla(cajas(col), f.abierto.color ?? '#9a9d9f', `Apoyos_${id}`));
    if (f.piso) g.add(losa(e.poligonos, 0.16, f.piso, `plaza_piso_${id}`));
    return g;
  }
  g.add(prisma(e.poligonos, 0, alto, techo, muroColor, `Volumen_${id}`, true));
  const L = {vidrio: [], marco: [], ante: [], banda: [], col: [], perfil: [], puerta: [], losas: [], lama: [], junta: []};
  const superficie = e.poligonos.reduce((s, p) => s + Math.abs(areaAnillo(p.exterior)), 0);
  for (const p of e.poligonos) for (const anillo of [p.exterior, ...(p.interiores ?? [])]) for (let i = 0; i < anillo.length; i++) {
    const a = anillo[i], b = anillo[(i + 1) % anillo.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1.2) continue;
    const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, giro = Math.atan2(uz, ux);
    let nx = uz, nz = -ux;
    const q = [(a[0] + b[0]) / 2 + nx * 0.2, (a[1] + b[1]) / 2 + nz * 0.2];
    if (dentro(q, p.exterior) && !(p.interiores ?? []).some(h => dentro(q, h))) { nx = -nx; nz = -nz; }
    const lado = Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? 'e' : 'o') : (nz > 0 ? 's' : 'n');
    let s = f.lados?.[lado] ?? f.lados?.todos ?? 'ventanas';
    if (typeof s === 'string') s = {t: s};
    // Caja pegada al paño: t a lo largo, sale metros hacia fuera.
    const caja = (lista, t, largo, sale, grueso, y0, y1) => { if (largo > 0.03 && y1 > y0) lista.push({x: a[0] + ux * t + nx * (sale - grueso / 2), z: a[1] + uz * t + nz * (sale - grueso / 2), ancho: largo, fondo: grueso, base: y0, alto: y1 - y0, giro}); };
    const mod = s.modulo ?? f.modulo ?? 3.3, n = Math.max(1, Math.round(l / mod)), w = l / n, medio = l / 2;
    const corre = (lista, sale, grueso, y0, y1) => caja(lista, medio, l + (grueso > 0.5 ? 0 : 0.02), sale, grueso, y0, y1);
    for (let k = 0; k < e.pisos; k++) {
      const y = k * ep, yt = y + ep, t = k === 0 && (s.pb ?? f.pb) ? (s.pb ?? f.pb) : s.t;
      if (k) corre(L.banda, 0.12, 0.24, y - 0.2, y + 0.16);
      if (t === 'ciego' || l < 2.2) { if (k === 0 && l > 6 && s.junta !== false) for (let j = 1; j < Math.round(l / 6); j++) caja(L.junta, j * l / Math.round(l / 6), 0.06, 0.03, 0.06, 0.6, alto); continue; }
      if (t === 'vidrio') {
        caja(L.vidrio, medio, l - 0.3, 0.05, 0.1, y + 0.12, yt - 0.35);
        const c = Math.max(2, Math.round(l / 1.5)); for (let j = 0; j <= c; j++) caja(L.perfil, 0.15 + (l - 0.3) * j / c, 0.08, 0.1, 0.2, y + 0.12, yt - 0.35);
        for (const h of [0.95, 2.25]) caja(L.perfil, medio, l - 0.3, 0.1, 0.18, y + h, y + h + 0.07);
        continue;
      }
      if (t === 'cinta' || t === 'parteluces') {
        const y0 = y + (t === 'cinta' ? 1.0 : 0.7), y1 = yt - 0.55;
        caja(L.vidrio, medio, l - 0.5, 0.05, 0.1, y0, y1);
        if (t === 'cinta') { const c = Math.max(2, Math.round(l / 1.3)); for (let j = 0; j <= c; j++) caja(L.perfil, 0.25 + (l - 0.5) * j / c, j % 4 ? 0.06 : 0.2, 0.1, 0.18, y0, y1); caja(L.perfil, medio, l - 0.5, 0.1, 0.16, y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.62 + 0.06); }
        else { for (let h = y0 + 0.1; h < y1; h += 0.42) caja(L.lama, medio, l - 0.3, 0.32, 0.5, h, h + 0.07); for (let j = 0; j <= n; j++) caja(L.marco, Math.min(l - 0.12, Math.max(0.12, j * w)), 0.24, 0.3, 0.62, y, yt); }
        corre(L.ante, 0.08, 0.2, y0 - 0.12, y0); corre(L.ante, 0.08, 0.2, y1, y1 + 0.12);
        continue;
      }
      if (t === 'corredor') {
        const v = s.vuelo ?? 1.7;
        for (let j = 0; j < n; j++) { const c = (j + 0.5) * w; if (j % 2) caja(L.puerta, c - w * 0.28, 1, 0.04, 0.1, y + (k ? 0.16 : 0.1), y + 2.25); caja(L.vidrio, j % 2 ? c + w * 0.16 : c, j % 2 ? w * 0.5 : w - 0.5, 0.05, 0.1, y + 1.15, y + 2.45); }
        caja(L.losas, medio, l, v, v, yt - 0.28, yt - 0.02);
        for (let j = 0; j <= n; j++) caja(L.col, Math.min(l - 0.16, Math.max(0.16, j * w)), 0.3, v - 0.05, 0.32, y, yt - 0.28);
        if (k) { const r = v - 0.02; for (const h of [0.42, 0.74, 1.06]) caja(L.perfil, medio, l, r, 0.07, y + h, y + h + 0.06); const c = Math.round(l / 1.6); for (let j = 0; j <= c; j++) caja(L.perfil, Math.min(l - 0.04, Math.max(0.04, l * j / c)), 0.06, r, 0.06, y, y + 1.06); }
        continue;
      }
      if (t === 'reticula') {
        for (let j = 0; j < n; j++) { const c = (j + 0.5) * w; caja(L.ante, c, w - 0.3, 0.1, 0.2, y + (k ? 0.16 : 0), y + 1.0); caja(L.vidrio, c, w - 0.3, 0.05, 0.1, y + 1.0, yt - 0.5); for (const d of [-0.17, 0.17]) caja(L.perfil, c + w * d, 0.07, 0.1, 0.16, y + 1.0, yt - 0.5); caja(L.perfil, c, w - 0.3, 0.1, 0.16, y + 2.15, y + 2.21); }
        for (let j = 0; j <= n; j++) caja(L.marco, Math.min(l - 0.17, Math.max(0.17, j * w)), 0.34, 0.24, 0.5, y, yt);
        corre(L.marco, 0.2, 0.42, yt - 0.5, yt - 0.06);
        continue;
      }
      for (let j = 0; j < n; j++) {
        const c = (j + 0.5) * w, an = Math.min(w - 0.7, s.vano ?? 2.4), y0 = y + (superficie < 60 ? 1.1 : 1.0), y1 = Math.min(yt - 0.6, y0 + (s.altoVano ?? 1.5));
        if (an < 0.5) continue;
        if (k === 0 && s.puertas?.includes(j)) { caja(L.puerta, c, 1.8, 0.05, 0.1, 0.05, 2.4); caja(L.marco, c, 2.1, 0.12, 0.2, 2.4, 2.52); continue; }
        caja(L.vidrio, c, an, 0.05, 0.1, y0, y1);
        for (const d of [-0.5, 0, 0.5]) caja(L.perfil, c + an * d, 0.07, 0.09, 0.15, y0, y1);
        caja(L.marco, c, an + 0.24, 0.13, 0.26, y0 - 0.12, y0); caja(L.marco, c, an + 0.24, 0.1, 0.2, y1, y1 + 0.1);
      }
    }
  }
  const poner = (l, color, nombre, op) => { if (l.length) g.add(malla(cajas(l), color, nombre, op)); };
  poner(L.vidrio, f.vidrio ?? COLORES.ventana, `Ventanas_${id}`, {sombra: false, extra: {roughness: 0.35}});
  poner(L.ante, f.antepecho ?? muroColor, `Antepecho_${id}`); poner(L.marco, marcoColor, `Marco_concreto_${id}`);
  poner(L.banda, f.banda ?? COLORES.banda, `Losas_${id}`); poner(L.losas, f.losa ?? '#dcd7cb', `Losa_corredor_${id}`);
  poner(L.col, f.columna ?? marcoColor, `Columnas_${id}`); poner(L.perfil, f.perfil ?? '#c9cdcf', `Canceleria_perfil_${id}`, {sombra: false});
  poner(L.puerta, f.puerta ?? COLORES.puerta, `Puertas_${id}`); poner(L.lama, f.lama ?? '#4a4d50', `Parteluz_lama_${id}`); poner(L.junta, '#c9c2b4', `Junta_${id}`, {sombra: false});
  g.add(malla(franjas(e.poligonos, [[0, f.altoZocalo ?? 0.5]], 0.14), f.zocalo ?? COLORES.zocalo, `Zocalo_${id}`, {extra: {side: THREE.DoubleSide}}));
  if (f.cubierta) for (const p of e.poligonos) {
    if (f.cubierta.tipo === 'escalonada') { const n = f.cubierta.n ?? 3, d = f.cubierta.paso ?? 2.6, h = (f.cubierta.alto ?? 2.4) / n; for (let k = 1; k <= n; k++) g.add(prisma([{exterior: contornoInterior(p.exterior, d * k).slice(0, -1)}], alto + h * (k - 1), h, f.cubierta.color ?? techo, f.cubierta.canto ?? muroColor, `Cubierta_escalon_${id}_${k}`, true)); }
    else g.add(malla(cubiertaConForma(p.exterior, alto, f.cubierta), f.cubierta.color ?? techo, `Cubierta_forma_${id}`, DOBLE));
  }
  if (!f.cubierta || f.cubierta.tipo === 'escalonada') {
    const bordes = e.poligonos.map(p => contornoInterior(p.exterior, 0.13));
    g.add(malla(muro(bordes, 0.26, alto, f.altoPretil ?? 0.7), f.pretil ?? muroColor, `Pretil_${id}`), malla(muro(bordes, 0.4, alto + (f.altoPretil ?? 0.7), f.remate ? 0.28 : 0.07), f.remate ?? COLORES.albardilla, `Albardilla_${id}`));
  }
  return g;
}

function edificio(e, alturaPiso, cuerpoPropio = false, {pretilDentro = false} = {}) {
  if (typeof e.fachada === 'string') return edificioDetallado(e, alturaPiso); // CICS Milpa Alta
  if (e.fachada) return cuerpoConFachada(e, alturaPiso);
  const grupo = new THREE.Group();
  grupo.name = `Edificio_${e.id}`;
  grupo.userData = {id: e.id, nombre: e.nombre, pisos: e.pisos};
  if (e.modeloPropio) return grupo; // lo llena detallePropio()
  if (cuerpoPropio) return grupo; // lo dibuja detalle-fino.js
  if (e.volumenPropio) return grupo; // su volumen llega con las piezas propias del plantel
  if (e.tipo === 'cubierta') {
    grupo.add(prisma(e.poligonos, 3.2, 0.3, COLORES.cubiertaLigera, COLORES.banda, `Cubierta_${e.id}`));
    return grupo;
  }
  if (e.propio) return grupo; // su cuerpo llega en entorno.arquitecturaPropia (piezasPropias)
  const alto = e.pisos * alturaPiso;
  // Cuerpo propio (campus-<slug>/detalle-50-zonas.mjs): volúmenes retranqueados; las fachadas llegan con zonas50().
  if (e.cuerpo) {
    e.cuerpo.forEach((v, i) => grupo.add(prisma([{exterior: v.poligono}], v.base, v.alto, v.azotea ? tonoAzotea(e.azotea) : v.color ?? COLORES.muro, v.color ?? COLORES.muro, i ? `Volumen_${e.id}_${i}` : `Volumen_${e.id}`, !!v.azotea)));
    return grupo;
  }
  const es = e.estilo ?? {}; // colores y piezas de fachada documentados en correspondencia.json
  grupo.add(prisma(e.poligonos, 0, alto, es.azotea ?? tonoAzotea(e.azotea), es.muro ?? e.muro ?? COLORES.muro, `Volumen_${e.id}`, true));
  if (e.fachadaPropia) return grupo; // la fachada viene en detalle-propio.json (Culhuacán) o en entorno.piezas (campus-<slug>/detalle.mjs)
  fachada(grupo, e, es, alto, alturaPiso);
  const ventanas = [], cantos = [];
  for (let i = 0; i < e.pisos; i++) {
    if (!es.pisosCiegos?.includes(i)) ventanas.push([i * alturaPiso + 1.0, i * alturaPiso + 2.4]);
    if (i > 0) cantos.push([i * alturaPiso - (es.bandaAlto ?? 0.18), i * alturaPiso + (es.bandaAlto ?? 0.18)]);
  }
  // Paños de ventana con parteluz cada 1.8 m (antes era una franja corrida); las construcciones de menos de 40 m² no llevan ventanas.
  const superficie = e.poligonos.reduce((s, p) => s + Math.abs(areaAnillo(p.exterior)), 0);
  if (superficie >= 40 && es.ventanas !== false) {
    const v = new THREE.Mesh(panos(e.poligonos, ventanas, 0.05), material(es.ventana ?? COLORES.ventana, {roughness: 0.35, side: THREE.DoubleSide}));
    v.name = `Ventanas_${e.id}`;
    grupo.add(v);
  }
  if (cantos.length) {
    const c = new THREE.Mesh(franjas(e.poligonos, cantos, 0.09), material(es.banda ?? COLORES.banda, {side: THREE.DoubleSide}));
    c.name = `Losas_${e.id}`;
    grupo.add(c);
  }
  // Zócalo de 0.6 m al pie de la fachada.
  const z = new THREE.Mesh(franjas(e.poligonos, [[0, 0.6]], 0.07), material(COLORES.zocalo, {side: THREE.DoubleSide}));
  z.name = `Zocalo_${e.id}`;
  grupo.add(z);
  // Pretil de 0.7 m con albardilla sobre la azotea, metido 0.15 m del borde (supuesto: azoteas planas, como en ESCOM).
  // ensanchar() desplaza hacia dentro cuando d es positivo, así que el trazo anterior vuela unos 30 cm sobre la fachada.
  // La opción pretilDentro (planteles.json) lo mete al paño y le cierra la cara de abajo.
  const bordes = e.poligonos.map(p => contornoInterior(p.exterior, pretilDentro ? -0.15 : 0.15));
  const pretil = new THREE.Mesh(muro(bordes, 0.22, alto, 0.7, pretilDentro), material(es.pretil ?? COLORES.pretil));
  pretil.name = `Pretil_${e.id}`;
  pretil.castShadow = true;
  const albardilla = new THREE.Mesh(muro(bordes, 0.34, alto + 0.7, 0.06, pretilDentro), material(es.remate ?? COLORES.albardilla));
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

/** Arbolado observado en la imagen aérea o dibujado en el croquis: puntos [x, z, radio]. Mallas indexadas y con normales compartidas, porque son cientos por plantel. */
function arboladoObservado(puntos, fuente, nombre = 'Vegetacion_observada', nota = fuente ? `Copas estimadas (${fuente}); no son un inventario de árboles.` : 'Copas estimadas en Esri World Imagery; no son un inventario de árboles.') {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  grupo.userData = {nota};
  const base = new THREE.IcosahedronGeometry(1, 1).getAttribute('position'), verts = [], caras = [], indice = new Map();
  for (let i = 0; i < base.count; i++) {
    const v = [base.getX(i), base.getY(i), base.getZ(i)], k = v.map(n => n.toFixed(3)).join();
    if (!indice.has(k)) { indice.set(k, verts.length); verts.push(v); }
    caras.push(indice.get(k));
  }
  const tonos = COLORES.follaje.map(() => ({p: [], n: [], i: []})), T = {p: [], n: [], i: []};
  for (const [x, z, r, altura] of puntos) {
    const azar = azarDe(semillaDe([x, z])), C = tonos[Math.floor(azar() * tonos.length)];
    // Con altura medida (cuarto valor de la copa) el árbol llega a esa altura; sin ella se estima con el radio, como antes.
    const a1 = azar(), a2 = azar(), alto = altura ? Math.min(altura * 0.42, r * 1.55) : r * (0.78 + a2 * 0.3), tronco = altura ? Math.max(1.2, altura - alto * 1.7) : 1.6 + r * 0.55 + a1 * 0.8, cy = tronco + alto * 0.7, b0 = C.p.length / 3, giro = azar() * 6.28, c = Math.cos(giro), s = Math.sin(giro);
    for (const [vx, vy, vz] of verts) {
      const bulto = 0.84 + azar() * 0.3, px = (vx * c - vz * s) * bulto, pz = (vx * s + vz * c) * bulto, py = vy * bulto * (vy < 0 ? 0.62 : 1);
      C.p.push(x + px * r, cy + py * alto, z + pz * r);
      const l = Math.hypot(px, py, pz) || 1; C.n.push(px / l, py / l, pz / l);
    }
    for (const k of caras) C.i.push(b0 + k);
    const t0 = T.p.length / 3, g = 0.12 + r * 0.035;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a); T.p.push(x + cx * g * 1.3, 0, z + sz * g * 1.3, x + cx * g, tronco + alto * 0.3, z + sz * g); T.n.push(cx, 0, sz, cx, 0, sz); }
    for (let k = 0; k < 5; k++) { const a = t0 + k * 2, b = t0 + (k + 1) % 5 * 2; T.i.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const malla = (d, color, nombre, sombra) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3));
    g.setIndex(d.i);
    const m = new THREE.Mesh(g, material(color)); m.name = nombre; m.castShadow = sombra; m.receiveShadow = true; return m;
  };
  grupo.add(malla(T, COLORES.tronco, 'Troncos_observados', false));
  tonos.forEach((d, k) => { if (d.p.length) grupo.add(malla(d, COLORES.follaje[k], `Copas_observadas_${k}`, true)); });
  return grupo;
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

/** Cintas horizontales con la cara frontal hacia +Y, igual que la normal y la cámara del plano. */
function rayas(segmentos, ancho, y) {
  const pos = [], h = ancho / 2;
  for (const [x1, z1, x2, z2] of segmentos) {
    const l = Math.hypot(x2 - x1, z2 - z1);
    if (l < 0.01) continue;
    const nx = -(z2 - z1) / l * h, nz = (x2 - x1) / l * h;
    const [p1, p2, p3, p4] = [[x1 + nx, y, z1 + nz], [x2 + nx, y, z2 + nz], [x2 - nx, y, z2 - nz], [x1 - nx, y, z1 - nz]];
    pos.push(...p1, ...p2, ...p3, ...p1, ...p3, ...p4);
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
export function panelesMarca(predio, {anchoMaximo = 80, anchoMinimo = 28, separacion = 23} = {}) {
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
        if (ancho >= anchoMinimo) for (let k = 0; k < n; k++) paneles.push({x: inicio + 2 + (k + 0.5) * celda, z, ancho});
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
  // En un predio angosto, como el de la ENBA, los paneles normales no caben: se repite con otros más chicos.
  if (grandes.length + paneles.length < 5 && anchoMinimo > 14) return panelesMarca(predio, {anchoMaximo: 36, anchoMinimo: 14, separacion: 13});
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
  // En un predio chico no caben cinco paneles del tamaño normal: se usan más angostos y juntos.
  let paneles = panelesMarca(maqueta.predio, maqueta.entorno.rotulosPlano ? {anchoMaximo:140, separacion:90} : undefined);
  if (paneles.length < 5) paneles = panelesMarca(maqueta.predio, {anchoMaximo: 56, separacion: 14});
  for (const [i, p] of paneles.entries()) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p.ancho, p.ancho / 8), mat);
    m.name = `Copyright_integrado_${i}`;
    m.rotation.x = -Math.PI / 2;
    m.position.set(p.x, altura, p.z);
    m.renderOrder = 5;
    grupo.add(m);
  }
  return grupo;
}

/** Banqueta calculada en entorno.mjs: losa de 15 cm entre el pie del muro y el borde exterior, con su guarnición. */
function banquetaExterior({edificio, tramos}) {
  const g = new THREE.Group(), y = 0.15, piso = [], borde = [];
  g.name = `Banqueta_${edificio}`;
  const cuadro = (v, a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (const t of tramos) {
    for (let i = 1; i < t.length; i++) {
      const [[p, q], [r, s]] = [t[i - 1], t[i]];
      // Los vértices van en el orden que deja la cara hacia arriba, venga como venga trazado el contorno.
      const c = [p, q, s, r], giro = c.reduce((t2, [x1, z1], k) => t2 + x1 * c[(k + 1) % 4][1] - c[(k + 1) % 4][0] * z1, 0);
      cuadro(piso, ...(giro > 0 ? c.reverse() : c).map(([x, z]) => [x, y, z]));
      cuadro(borde, [q[0], 0, q[1]], [s[0], 0, s[1]], [s[0], y, s[1]], [q[0], y, q[1]]);
    }
    for (const [p, q] of [t[0], t.at(-1)]) cuadro(borde, [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]);
  }
  for (const [v, color, nombre] of [[piso, COLORES.banqueta, 'Piso'], [borde, COLORES.guarnicion, 'Borde']]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material(color, {side: THREE.DoubleSide}));
    m.name = `Banqueta_${nombre}_${edificio}`; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

/** Tercera ronda: lo derivado en entorno.mjs (entradas, banquetas, mobiliario, casetas, azoteas, guarniciones, autos, personas, testeros y asta). */
function entornoTres(maqueta, mundo) {
  const ent = maqueta.entorno ?? {}, alturaPiso = maqueta.alturaPiso;
  const porId = new Map(maqueta.edificios.map(e => [e.id, e]));
  const altoDe = e => (e.tipo === 'cubierta' ? 3.5 : e.pisos * alturaPiso);

  // Banquetas de 1.8 m y 15 cm alrededor de cada construcción (supuesto).
  if (ent.banquetas) {
    const g = new THREE.Group(); g.name = 'Banquetas'; g.userData = {nota: ent.banquetas.nota};
    if (ent.banquetas.tramos) for (const b of ent.banquetas.tramos) g.add(banquetaExterior(b));
    else for (const e of maqueta.edificios) {
      if (e.tipo === 'cubierta' || ent.arquitectura?.edificios?.[e.id]?.sinBanqueta) continue;
      const pol = e.poligonos.map(p => ({exterior: ensanchar(p.exterior, ent.banquetas.ancho), interiores: [p.exterior]}));
      g.add(prisma(pol, 0, 0.15, COLORES.banqueta, COLORES.guarnicion, `Banqueta_${e.id}`));
    }
    mundo.add(g);
  }

  // Entradas: puerta acristalada, marquesina y dos columnas donde un andador llega a la fachada.
  if (ent.entradas?.length) {
    const g = new THREE.Group(); g.name = 'Entradas'; g.userData = {nota: 'Donde un andador de OSM llega a la fachada; puerta y marquesina son supuestos.'};
    const puertas = [], marq = [], cols = [];
    for (const a of ent.entradas) {
      const e = porId.get(a.id); if (!e) continue;
      const alto = Math.min(3.0, altoDe(e) - 0.4);
      puertas.push({x: a.x + a.nx * 0.07, z: a.z + a.nz * 0.07, ancho: 2.6, fondo: 0.08, base: 0.15, alto: 2.45, giro: a.giro});
      marq.push({x: a.x + a.nx * 1.0, z: a.z + a.nz * 1.0, ancho: 4.2, fondo: 2.0, base: alto, alto: 0.2, giro: a.giro});
      const gx = Math.cos(a.giro), gz = Math.sin(a.giro);
      for (const s of [-1, 1]) cols.push({x: a.x + a.nx * 1.85 + gx * s * 1.9, z: a.z + a.nz * 1.85 + gz * s * 1.9, ancho: 0.16, fondo: 0.16, base: 0, alto, giro: a.giro});
    }
    g.add(malla(cajas(puertas), COLORES.puerta, 'Puertas_de_acceso', {extra: {roughness: 0.3}}), malla(cajas(marq), COLORES.marquesina, 'Marquesinas'), malla(cajas(cols), COLORES.poste, 'Columnas_marquesina'));
    mundo.add(g);
  }

  // Mobiliario: luminarias, bancas y botes de basura (ilustrativos).
  const mob = ent.mobiliario;
  if (mob) {
    const g = new THREE.Group(); g.name = 'Mobiliario'; g.userData = {nota: 'Luminarias cada 24 m y bancas cada 36 m a lo largo de los caminos de OSM: ilustrativas.'};
    if (mob.luminarias.length) {
      const postes = mob.luminarias.map(p => ({x: p.x, z: p.z, radio: 0.08, base: 0, alto: 6}));
      const brazos = [], lamparas = [];
      for (const p of mob.luminarias) {
        // El brazo apunta hacia el camino (la luminaria está a la izquierda del eje, así que el camino queda a su derecha).
        const dx = Math.sin(p.giro), dz = -Math.cos(p.giro);
        brazos.push({x: p.x + dx * 0.6, z: p.z + dz * 0.6, ancho: 0.08, fondo: 1.2, base: 5.85, alto: 0.08, giro: p.giro});
        lamparas.push({x: p.x + dx * 1.15, z: p.z + dz * 1.15, ancho: 0.3, fondo: 0.55, base: 5.72, alto: 0.14, giro: p.giro});
      }
      g.add(malla(cilindros(postes, 8), COLORES.poste_luz, 'Postes_luminaria'), malla(cajas(brazos), COLORES.poste_luz, 'Brazos_luminaria'), malla(cajas(lamparas), COLORES.lampara, 'Lamparas_luminaria'));
    }
    if (mob.bancas.length) {
      const asientos = [], patas = [];
      for (const p of mob.bancas) {
        const gx = Math.cos(p.giro), gz = Math.sin(p.giro), nx = -gz, nz = gx;
        asientos.push({x: p.x, z: p.z, ancho: 1.8, fondo: 0.45, base: 0.42, alto: 0.07, giro: p.giro});
        asientos.push({x: p.x - nx * 0.2, z: p.z - nz * 0.2, ancho: 1.8, fondo: 0.06, base: 0.52, alto: 0.38, giro: p.giro});
        for (const s of [-1, 1]) patas.push({x: p.x + gx * s * 0.75, z: p.z + gz * s * 0.75, ancho: 0.08, fondo: 0.45, base: 0, alto: 0.42, giro: p.giro});
      }
      g.add(malla(cajas(asientos), COLORES.banca, 'Bancas_asiento'), malla(cajas(patas), COLORES.patas, 'Bancas_patas'));
    }
    if (mob.botes.length) g.add(malla(cilindros(mob.botes.map(p => ({x: p.x, z: p.z, radio: 0.25, base: 0, alto: 0.9})), 10), COLORES.bote, 'Botes_de_basura'));
    mundo.add(g);
  }

  // Casetas de vigilancia y plumas en los accesos vehiculares de la barda.
  if (ent.casetas?.length) {
    const g = new THREE.Group(); g.name = 'Casetas_de_acceso'; g.userData = {nota: 'Una caseta y una pluma por acceso vehicular: supuesto.'};
    const cuerpos = [], techos = [], vent = [], postes = [], plumas = [];
    for (const c of ent.casetas) {
      cuerpos.push({x: c.x, z: c.z, ancho: 2.6, fondo: 2.6, base: 0, alto: 2.6, giro: c.giro});
      techos.push({x: c.x, z: c.z, ancho: 3.4, fondo: 3.4, base: 2.6, alto: 0.18, giro: c.giro});
      vent.push({x: c.x, z: c.z, ancho: 2.66, fondo: 2.66, base: 1.1, alto: 1.0, giro: c.giro});
      postes.push({x: c.pluma.x, z: c.pluma.z, ancho: 0.3, fondo: 0.3, base: 0, alto: 1.05, giro: c.giro});
      const gx = Math.cos(c.giro), gz = Math.sin(c.giro);
      plumas.push({x: c.pluma.x - gx * c.pluma.largo / 2, z: c.pluma.z - gz * c.pluma.largo / 2, ancho: c.pluma.largo, fondo: 0.08, base: 0.95, alto: 0.08, giro: c.giro});
    }
    g.add(malla(cajas(cuerpos), COLORES.caseta, 'Caseta_cuerpo'), malla(cajas(vent), COLORES.ventana, 'Caseta_ventanas', {extra: {roughness: 0.35}}), malla(cajas(techos), COLORES.marquesina, 'Caseta_techo'),
      malla(cajas(postes), COLORES.patas, 'Pluma_poste'), malla(cajas(plumas), COLORES.pluma, 'Pluma_brazo'));
    mundo.add(g);
  }

  // Azoteas: tinacos y cubo de escalera (ilustrativos).
  if (ent.azoteas?.length) {
    const g = new THREE.Group(); g.name = 'Equipos_de_azotea'; g.userData = {nota: 'Tinacos y cubos de escalera ilustrativos: no se observaron.'};
    const tin = [], bases = [], cubos = [];
    for (const a of ent.azoteas) {
      const e = porId.get(a.id); if (!e) continue;
      const y = altoDe(e);
      for (const [x, z] of a.tinacos) { bases.push({x, z, ancho: 1.5, fondo: 1.5, base: y, alto: 0.2, giro: 0}); tin.push({x, z, radio: 0.6, base: y + 0.2, alto: 1.3}); }
      if (a.escalera) cubos.push({x: a.escalera[0], z: a.escalera[1], ancho: 3.2, fondo: 2.6, base: y, alto: 2.7, giro: a.giro});
    }
    if (tin.length) g.add(malla(cilindros(tin, 12), COLORES.tinaco, 'Tinacos'), malla(cajas(bases), COLORES.cubo, 'Bases_de_tinaco'));
    if (cubos.length) g.add(malla(cajas(cubos), COLORES.cubo, 'Cubos_de_escalera'));
    mundo.add(g);
  }

  // Guarniciones de estacionamientos y vialidades, y eje amarillo discontinuo en los caminos de servicio.
  const gu = ent.guarniciones;
  if (gu) {
    const g = new THREE.Group(); g.name = 'Guarniciones'; g.userData = {nota: 'Guarnición de 15 cm en el borde de estacionamientos y vialidades de OSM: supuesto.'};
    if (gu.estacionamientos.length) g.add(malla(muro(gu.estacionamientos, 0.15, 0, 0.17), COLORES.guarnicion, 'Guarnicion_estacionamiento', {sombra: false}));
    if (gu.viales.length) g.add(malla(muro(gu.viales, 0.15, 0, 0.17), COLORES.guarnicion, 'Guarnicion_vial', {sombra: false}));
    const tramos = [];
    for (const pts of gu.ejes) {
      let d = 0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az);
        for (let t = d; t < l; t += 6) { const t1 = Math.min(l, t + 3); tramos.push([ax + (bx - ax) * t / l, az + (bz - az) * t / l, ax + (bx - ax) * t1 / l, az + (bz - az) * t1 / l]); }
        d = (6 - ((l - d) % 6)) % 6;
      }
    }
    if (tramos.length) g.add(malla(rayas(tramos, 0.12, 0.125), COLORES.ejeVial, 'Eje_vial', {sombra: false, extra: {side: THREE.DoubleSide}}));
    mundo.add(g);
  }

  // Autos y personas decorativos (como en los GLB de las unidades de la UAM): no son un conteo.
  const vd = ent.vida;
  if (vd) {
    const g = new THREE.Group(); g.name = 'Vida_decorativa'; g.userData = {nota: 'Autos en dos tercios de los cajones y personas en los andadores: decorativos.'};
    const AUTO = ['#e9e9e6', '#c9ccd0', '#8f959b', '#2e3236', '#1d2a44', '#7a1f24', '#d8d4c8', '#44535f', '#b8b2a5', '#5b6b53'];
    const carro = [], cab = [], llantas = [];
    for (const [x, z, giro, k] of vd.autos) {
      carro.push({x, z, ancho: 4.3, fondo: 1.78, base: 0.32, alto: 0.6, giro, color: AUTO[k % AUTO.length]});
      const dx = Math.cos(giro) * -0.25, dz = Math.sin(giro) * -0.25;
      cab.push({x: x + dx, z: z + dz, ancho: 2.3, fondo: 1.58, base: 0.92, alto: 0.5, giro});
      const gx = Math.cos(giro), gz = Math.sin(giro);
      for (const s of [-1, 1]) llantas.push({x: x + gx * s * 1.35, z: z + gz * s * 1.35, ancho: 0.66, fondo: 1.84, base: 0.1, alto: 0.6, giro});
    }
    if (carro.length) {
      const m = new THREE.Mesh(cajasColor(carro), material('#ffffff', {vertexColors: true, roughness: 0.45, metalness: 0.2}));
      m.name = 'Autos_carroceria'; m.material.userData.sinAcabado = true; m.castShadow = true; m.receiveShadow = true;
      g.add(m, malla(cajas(cab), '#26303a', 'Autos_cristales', {extra: {roughness: 0.25}}), malla(cajas(llantas), '#1b1c1e', 'Autos_llantas'));
    }
    const ROPA = ['#3d4a5c', '#59606b', '#7b2f33', '#2f4f46', '#8a8f96', '#c9c5bb', '#4a5d7a', '#6b5a48', '#1f2328', '#93744f', '#a8483e', '#d8d4cc'];
    const PANT = ['#27303d', '#1d1f24', '#3a4658', '#4b4f55', '#5b5142', '#2d3a4f', '#6f6a60'];
    const PIEL = ['#c99a78', '#b98562', '#a8734f', '#d6ab8b', '#96643f', '#c08f6a'];
    const piezas = [];
    for (const [x, z, giro, k] of vd.personas) {
      const alto = 1.55 + (k % 10) * 0.035, base = 0.15;
      piezas.push({x, z, ancho: 0.34, fondo: 0.22, base, alto: alto * 0.47, giro, color: PANT[k % PANT.length]});
      piezas.push({x, z, ancho: 0.46, fondo: 0.26, base: base + alto * 0.47, alto: alto * 0.36, giro, color: ROPA[(k * 7) % ROPA.length]});
      piezas.push({x, z, ancho: 0.2, fondo: 0.22, base: base + alto * 0.85, alto: alto * 0.15, giro, color: PIEL[(k * 3) % PIEL.length]});
    }
    if (piezas.length) {
      const m = new THREE.Mesh(cajasColor(piezas), material('#ffffff', {vertexColors: true, roughness: 0.8}));
      m.name = 'Personas'; m.material.userData.sinAcabado = true; m.castShadow = true; m.receiveShadow = true; g.add(m);
    }
    mundo.add(g);
  }

  // Testeros de ladrillo con su número (croquis de Zacatenco).
  for (const f of ent.fachadas ?? []) {
    const e = porId.get(f.id); if (!e) continue;
    const alto = altoDe(e), anillo = e.poligonos[0].exterior;
    const pos = [], nor = [];
    for (const t of f.testeros) {
      const [nx, nz] = (() => { const l = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]); let x = (t.b[1] - t.a[1]) / l, z = -(t.b[0] - t.a[0]) / l; const m = [(t.a[0] + t.b[0]) / 2 + x * 0.3, (t.a[1] + t.b[1]) / 2 + z * 0.3]; if (e.poligonos.some(p => dentro(m, p.exterior))) { x = -x; z = -z; } return [x, z]; })();
      const ax = t.a[0] + nx * 0.07, az = t.a[1] + nz * 0.07, bx = t.b[0] + nx * 0.07, bz = t.b[1] + nz * 0.07;
      pos.push(ax, 0.6, az, bx, 0.6, bz, bx, alto, bz, ax, 0.6, az, bx, alto, bz, ax, alto, az);
      for (let k = 0; k < 6; k++) nor.push(nx, 0, nz);
      // Un rótulo por extremo, en el testero más largo de ese extremo.
      const masLargo = f.testeros.filter(o => o.extremo === t.extremo).reduce((m, o) => (Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) > Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]) ? o : m));
      if (f.rotulo && masLargo === t) {
        const l = Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]), ancho = Math.min(l * 0.8, f.rotulo.length > 2 ? 7 : 2.6);
        // La posición va dentro de la geometría (no en el nodo) para que los límites del GLB queden en coordenadas de mundo.
        const geo = new THREE.PlaneGeometry(ancho, ancho * 192 / 512);
        geo.rotateY(Math.atan2(nx, nz));
        geo.translate((ax + bx) / 2 + nx * 0.03, alto - 2.0, (az + bz) / 2 + nz * 0.03);
        const r = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: texturaRotulo(f.rotulo), transparent: true, roughness: 0.4, metalness: 0.5}));
        r.name = `Rotulo_${f.id}`;
        mundo.add(r);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const m = new THREE.Mesh(geo, material(COLORES.ladrillo, {side: THREE.DoubleSide}));
    m.name = `Testero_ladrillo_${f.id}`; m.userData = {fuente: f.fuente};
    porId.has(f.id) && mundo.getObjectByName(`Edificio_${f.id}`)?.add(m);
  }

  // Asta bandera (croquis de UPIICSA).
  if (ent.asta) {
    const g = new THREE.Group(); g.name = 'Asta_bandera'; g.userData = {fuente: ent.asta.fuente};
    const [x, z] = ent.asta.punto;
    g.add(malla(cilindros([{x, z, radio: 0.11, base: 0, alto: ent.asta.alto}], 12), COLORES.asta, 'Asta'));
    g.add(malla(cajas([{x, z, ancho: 2.4, fondo: 2.4, base: 0, alto: 0.45, giro: 0}]), COLORES.banqueta, 'Base_asta'));
    const geo = new THREE.PlaneGeometry(3.6, 2.06);
    geo.translate(x + 1.9, ent.asta.alto - 1.2, z);
    const b = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: texturaBandera(), side: THREE.DoubleSide, roughness: 0.85}));
    b.name = 'Bandera';
    g.add(b);
    mundo.add(g);
  }

  // Revisión por 50 zonas (detalles-zonas.json): setos, superficies extra, anexos no trazados en OSM, equipos de azotea y singulares.
  const dz = ent.detallesZonas;
  if (dz) {
    const altoDeId = id => {
      const e = porId.get(id);
      if (e) return altoDe(e);
      const ax = (dz.anexosObservados ?? []).find(a => a.id === id);
      return ax ? (ax.tipo === 'cubierta' ? 3.5 : (ax.pisos ?? 1) * alturaPiso) : alturaPiso;
    };

    // 0. Piezas sueltas con su fuente (croquis-detalles.mjs): cajas, cilindros y prismas agrupados por elemento.
    if (dz.piezas?.length) {
      const g = new THREE.Group(); g.name = 'Piezas_del_croquis'; g.userData = {nota: dz.fuente};
      const porGrupo = new Map();
      for (const p of dz.piezas) { if (!porGrupo.has(p.grupo)) porGrupo.set(p.grupo, []); porGrupo.get(p.grupo).push(p); }
      for (const [nombre, lista] of porGrupo) {
        const sub = new THREE.Group(); sub.name = `Pieza_${nombre}`;
        for (const color of new Set(lista.map(p => p.color))) {
          const deColor = lista.filter(p => p.color === color), cj = deColor.filter(p => p.forma === 'caja'), ci = deColor.filter(p => p.forma === 'cilindro'), pr = deColor.filter(p => p.forma === 'prisma');
          if (cj.length) sub.add(malla(cajas(cj), color, `Pieza_${nombre}_cajas`));
          if (ci.length) sub.add(malla(cilindros(ci, 16), color, `Pieza_${nombre}_cilindros`));
          for (const p of pr) sub.add(prisma([{exterior: p.poligono}], p.base ?? 0, p.alto, color, color, `Pieza_${nombre}_prisma`));
        }
        g.add(sub);
      }
      mundo.add(g);
    }

    // 1. Setos bajos observados en Esri z19
    if (dz.setos?.length) {
      const cajasSeto = [];
      for (const [x0, z0, x1, z1, ancho = 1.4, alto = 1.2] of dz.setos) {
        const largo = Math.hypot(x1 - x0, z1 - z0);
        if (largo < 0.5) continue;
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, giro = Math.atan2(z1 - z0, x1 - x0);
        cajasSeto.push({x: cx, z: cz, ancho: largo, fondo: ancho, base: 0, alto, giro, color: COLORES.follaje[0]});
      }
      if (cajasSeto.length) {
        const m = new THREE.Mesh(cajasColor(cajasSeto), material('#ffffff', {vertexColors: true, roughness: 0.94}));
        m.name = 'Setos_observados'; m.castShadow = true; m.receiveShadow = true;
        mundo.add(m);
      }
    }

    // 2. Superficies extra observadas en Esri z19 (canchas, plazas, estacionamientos)
    if (dz.superficiesExtra?.length) {
      const g = new THREE.Group(); g.name = 'Superficies_observadas';
      g.userData = {nota: dz.notaSuperficies ?? 'Superficies observadas en Esri World Imagery z19 (revisión por 50 zonas); no trazadas en OSM.'};
      for (const s of dz.superficiesExtra) {
        const pol = [{exterior: s.poligono, interiores: []}];
        const y = s.y ?? CAPAS[s.tipo] ?? 0.09;
        const color = s.color ?? (s.tipo === 'cancha' ? (s.cesped ? COLORES.cancha : '#5678a8') : COLORES[s.tipo] ?? COLORES.plaza);
        g.add(losa(pol, y, color, `Superficie_obs_${s.tipo}_${s.id}`));
        // Marco terracota exterior en canchas deportivas de concreto/acrílico si se indica
        if (s.tipo === 'cancha' && s.borde) {
          g.add(losa([{exterior: ensanchar(s.poligono, 1.5), interiores: [s.poligono]}], y - 0.008, s.borde, `Superficie_obs_borde_${s.id}`));
        }
      }
      mundo.add(g);
    }

    // 3. Anexos/cubiertas observados en Esri z19 que OSM no traza
    if (dz.anexosObservados?.length) {
      const g = new THREE.Group(); g.name = 'Anexos_observados';
      g.userData = {nota: dz.notaAnexos ?? 'Construcciones o cubiertas observadas en Esri World Imagery z19 (revisión por 50 zonas); no trazadas en OSM.'};
      for (const a of dz.anexosObservados) {
        const pol = [{exterior: a.poligono, interiores: []}];
        const ga = new THREE.Group(); ga.name = `Anexo_obs_${a.id}`;
        ga.userData = {id: a.id, zona: a.zona, nota: a.nota};
        if (a.tipo === 'cubierta') {
          const altoC = a.alto ?? 3.4;
          ga.add(prisma(pol, altoC, 0.28, tonoAzotea(a.azotea || COLORES.cubiertaLigera), COLORES.banda, `Cubierta_obs_${a.id}`, true));
          // 4 postes ligeros en las esquinas
          const postes = a.poligono.slice(0, 8).map(([x, z]) => ({x, z, ancho: 0.24, fondo: 0.24, base: 0, alto: altoC, giro: 0}));
          ga.add(malla(cajas(postes), COLORES.poste, `Postes_obs_${a.id}`));
        } else {
          const pisos = a.pisos ?? 1, altoA = pisos * alturaPiso;
          ga.add(prisma(pol, 0, altoA, tonoAzotea(a.azotea), COLORES.muro, `Volumen_obs_${a.id}`, true));
          ga.add(malla(franjas(pol, [[0, 0.6]], 0.06), COLORES.zocalo, `Zocalo_obs_${a.id}`, {sombra: false, extra: {side: THREE.DoubleSide}}));
          const sup = Math.abs(areaAnillo(a.poligono));
          if (sup >= 60) {
            const niv = []; for (let i = 0; i < pisos; i++) niv.push([i * alturaPiso + 1.0, i * alturaPiso + 2.3]);
            ga.add(malla(panos(pol, niv, 0.05), COLORES.ventana, `Ventanas_obs_${a.id}`, {sombra: false, extra: {roughness: 0.35, side: THREE.DoubleSide}}));
          }
          const bordes = [contornoInterior(a.poligono, 0.15)];
          ga.add(malla(muro(bordes, 0.2, altoA, 0.45), COLORES.pretil, `Pretil_obs_${a.id}`));
          // Costillas/lucernarios simples en naves industriales (como Laboratorios Pesados II de Zacatenco)
          if (a.costillas && a.poligono.length >= 4) {
            const xs = a.poligono.map(p => p[0]), zs = a.poligono.map(p => p[1]);
            const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
            const lx = Math.max(...xs) - Math.min(...xs), lz = Math.max(...zs) - Math.min(...zs);
            const n = Math.max(2, Math.round(Math.max(lx, lz) / 11)), cst = [];
            const ang = a.giro ?? 0, co = Math.cos(ang), si = Math.sin(ang);
            for (let k = 0; k < n; k++) {
              const t = -0.38 + 0.76 * (k / Math.max(1, n - 1));
              const px = cx + (-si) * t * Math.max(lx, lz) * 0.88, pz = cz + co * t * Math.max(lx, lz) * 0.88;
              cst.push({x: px, z: pz, ancho: Math.min(lx, lz) * 0.78, fondo: 2.0, base: altoA + 0.02, alto: 0.55, giro: ang});
            }
            ga.add(malla(cajas(cst), COLORES.banda, `Lucernarios_obs_${a.id}`));
          }
        }
        g.add(ga);
      }
      mundo.add(g);
    }

    // 4. Equipos de azotea observados (paneles solares, domos, unidades de aire)
    if (dz.equiposAzoteaExtra?.length) {
      const g = new THREE.Group(); g.name = 'Equipos_azotea_observados';
      const paneles = [], marcos = [], bases = [], aires = [];
      for (const eq of dz.equiposAzoteaExtra) {
        const y = altoDeId(eq.edificioId);
        const giro = eq.giro ?? 0, gx = Math.cos(giro), gz = Math.sin(giro);
        if (eq.tipo === 'panel') {
          const filas = eq.filas ?? 1, sep = eq.sep ?? 2.4;
          for (let i = 0; i < filas; i++) {
            const off = (i - (filas - 1) / 2) * sep;
            const px = eq.x - gz * off, pz = eq.z + gx * off;
            bases.push({x: px, z: pz, ancho: eq.ancho * 0.9, fondo: Math.max(0.4, eq.fondo * 0.6), base: y, alto: 0.25, giro});
            marcos.push({x: px, z: pz, ancho: eq.ancho, fondo: eq.fondo, base: y + 0.25, alto: 0.08, giro});
            paneles.push({x: px, z: pz, ancho: eq.ancho * 0.95, fondo: eq.fondo * 0.88, base: y + 0.33, alto: 0.05, giro});
          }
        } else {
          aires.push({x: eq.x, z: eq.z, ancho: eq.ancho ?? 2.2, fondo: eq.fondo ?? 1.8, base: y, alto: eq.alto ?? 0.9, giro});
        }
      }
      if (bases.length) g.add(malla(cajas(bases), COLORES.cubo, 'Soportes_paneles'));
      if (marcos.length) g.add(malla(cajas(marcos), '#d6d9dc', 'Marcos_paneles'));
      if (paneles.length) g.add(malla(cajas(paneles), '#1d314a', 'Paneles_solares', {extra: {roughness: 0.25, metalness: 0.45}}));
      if (aires.length) g.add(malla(cajas(aires), '#d9dcda', 'Equipos_azotea_extra'));
      mundo.add(g);
    }

    // 5. Elementos singulares (aeronaves exhibidas en ESIME Ticomán)
    const aviones = (dz.singulares ?? []).filter(s => s.tipo === 'avion');
    if (aviones.length) {
      const g = new THREE.Group(); g.name = 'Aviones_exhibicion';
      g.userData = {nota: 'Aeronaves visibles en Esri World Imagery z19 (revisión por 50 zonas de ESIME Ticomán); geometría esquemática.'};
      const blanco = [], guinda = [], oscuro = [];
      for (const av of aviones) {
        const {x, z, giro = 0, largo = 14, envergadura = 12} = av;
        const co = Math.cos(giro), si = Math.sin(giro); // eje de avance (nariz) = (co, si)
        const P = (u, v) => [x + u * co - v * si, z + u * si + v * co];
        const radio = Math.max(0.55, largo * 0.048);
        const yFus = radio * 1.45 + 0.55;
        // Fuselaje (caja redondeada / esbelta) y cola vertical + estabilizador horizontal
        blanco.push({x, z, ancho: largo * 0.9, fondo: radio * 1.9, base: yFus - radio * 0.8, alto: radio * 1.65, giro});
        // Nariz cono
        const [nx, nz] = P(largo * 0.46, 0);
        blanco.push({x: nx, z: nz, ancho: largo * 0.12, fondo: radio * 1.2, base: yFus - radio * 0.55, alto: radio * 1.1, giro});
        // Cabina oscura
        const [cx, cz] = P(largo * 0.34, 0);
        oscuro.push({x: cx, z: cz, ancho: largo * 0.1, fondo: radio * 1.35, base: yFus + radio * 0.35, alto: radio * 0.55, giro});
        // Franja institucional guinda en los costados
        guinda.push({x, z, ancho: largo * 0.72, fondo: radio * 1.96, base: yFus + radio * 0.05, alto: radio * 0.32, giro});
        // Alas principales
        const [wx, wz] = P(largo * 0.04, 0);
        blanco.push({x: wx, z: wz, ancho: Math.max(1.8, largo * 0.14), fondo: envergadura, base: yFus - radio * 0.15, alto: Math.max(0.28, radio * 0.28), giro});
        // Estabilizador horizontal en cola
        const [tx, tz] = P(-largo * 0.41, 0);
        blanco.push({x: tx, z: tz, ancho: Math.max(1.0, largo * 0.08), fondo: envergadura * 0.34, base: yFus + radio * 0.25, alto: Math.max(0.18, radio * 0.2), giro});
        // Deriva vertical
        const [dx, dz] = P(-largo * 0.39, 0);
        guinda.push({x: dx, z: dz, ancho: Math.max(1.2, largo * 0.12), fondo: Math.max(0.22, radio * 0.22), base: yFus + radio * 0.65, alto: Math.max(1.8, largo * 0.14), giro});
        // Tren de aterrizaje apoyado en y = 0
        for (const [u, v] of [[largo * 0.32, 0], [-largo * 0.02, envergadura * 0.12], [-largo * 0.02, -envergadura * 0.12]]) {
          const [px, pz] = P(u, v);
          oscuro.push({x: px, z: pz, ancho: Math.max(0.35, radio * 0.45), fondo: Math.max(0.35, radio * 0.45), base: 0, alto: yFus - radio * 0.75, giro});
        }
      }
      g.add(
        malla(cajas(blanco), '#e6e8ea', 'Aviones_fuselaje'),
        malla(cajas(guinda), '#741d3c', 'Aviones_franja_ipn'),
        malla(cajas(oscuro), '#2e3842', 'Aviones_cabina_tren'),
      );
      mundo.add(g);
    }

    // 6. Rótulos adicionales sobre fachadas observadas (ej. «LABORATORIOS PESADOS II» en Zacatenco)
    for (const rt of dz.rotulosExtra ?? []) {
      const altoR = altoDeId(rt.edificioId);
      const ancho = rt.ancho ?? 12;
      const geo = new THREE.PlaneGeometry(ancho, ancho * 192 / 512);
      geo.rotateY(rt.giroY ?? 0);
      geo.translate(rt.x, altoR - (rt.bajada ?? 1.6), rt.z);
      const rm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: texturaRotulo(rt.texto, rt.color), transparent: true, roughness: 0.4, metalness: 0.5}));
      rm.name = `Rotulo_extra_${rt.edificioId}`;
      // Placa o puerta que lleva el texto, y su marquesina: cajas pegadas al muro.
      if (rt.placa) {
        const {ancho: w, alto: h, color, fondo = 0.3, marquesina, sube = 0} = rt.placa, sx = Math.sin(rt.giroY), sz = Math.cos(rt.giroY), y = altoR - rt.bajada + sube;
        const caja = (d, o) => cajas([{x: rt.x - sx * d, z: rt.z - sz * d, giro: -rt.giroY, ...o}]);
        mundo.add(malla(caja(fondo / 2 + 0.02, {ancho: w, fondo, base: y - h / 2, alto: h}), color, `Placa_${rt.edificioId}`));
        if (marquesina) mundo.add(malla(caja(-0.5, {ancho: w * 0.7, fondo: 1.6, base: y + h / 2 + 0.25, alto: 0.08}), marquesina, `Marquesina_${rt.edificioId}`));
      }
      mundo.add(rm);
    }

    // 7. Piezas propias del plantel (volúmenes, cubiertas, pisos y equipamiento que las reglas generales no describen)
    if (dz.piezas?.length) piezasDeZonas(dz.piezas, mundo);
  }
}

/**
 * Detalle propio de un plantel (campus-<slug>/detalle-propio.json, opcional). Un grupo por zona, `Zona50_NN_…`, y una malla por material.
 * Las piezas van como renglones de números separados por «;»:
 *   b caja      x,z,ancho,fondo,base,alto[,giro]          v barra    x1,y1,z1,x2,y2,z2,grueso
 *   c cilindro  x,z,radio,base,alto[,radioAlto[,lados]]   d domo     x,z,radio,base,alto[,lados]
 *   f follaje   x,z,radio,base,alto                       q cuadro   cuatro puntos x,y,z
 * y p = [{y, alto?, e: exterior, h?: huecos}] para losas (sin alto) y prismas.
 */
function detallePropio(det, mundo) {
  const filas = t => (t ? t.split(';').map(r => r.split(',').map(Number)) : []);
  const mats = new Map();
  const mat = k => {
    if (!mats.has(k)) { const d = det.materiales[k]; mats.set(k, new THREE.MeshStandardMaterial({color: d.color, roughness: d.rugosidad ?? 0.9, metalness: d.metal ?? 0, ...(d.doble ? {side: THREE.DoubleSide} : {}), ...(d.opacidad ? {transparent: true, opacity: d.opacidad} : {})})); }
    return mats.get(k);
  };
  const geometria = z => {
    const P = [], N = [], I = [];
    const cuadro = (a, b, c, d, n) => {
      if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l); }
      const k = P.length / 3; P.push(...a, ...b, ...c, ...d); N.push(...n, ...n, ...n, ...n); I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    for (const [x, zz, an, fo, y, al, g = 0] of filas(z.b)) {
      const c = Math.cos(g), s = Math.sin(g), Q = (u, v, h) => [x + u * an / 2 * c - v * fo / 2 * s, y + h * al, zz + u * an / 2 * s + v * fo / 2 * c];
      cuadro(Q(-1, 1, 0), Q(1, 1, 0), Q(1, 1, 1), Q(-1, 1, 1), [-s, 0, c]); cuadro(Q(1, -1, 0), Q(-1, -1, 0), Q(-1, -1, 1), Q(1, -1, 1), [s, 0, -c]);
      cuadro(Q(1, 1, 0), Q(1, -1, 0), Q(1, -1, 1), Q(1, 1, 1), [c, 0, s]); cuadro(Q(-1, -1, 0), Q(-1, 1, 0), Q(-1, 1, 1), Q(-1, -1, 1), [-c, 0, -s]);
      cuadro(Q(-1, 1, 1), Q(1, 1, 1), Q(1, -1, 1), Q(-1, -1, 1), [0, 1, 0]);
      if (y > 1.2) cuadro(Q(-1, -1, 0), Q(1, -1, 0), Q(1, 1, 0), Q(-1, 1, 0), [0, -1, 0]);
    }
    for (const [x1, y1, z1, x2, y2, z2, w] of filas(z.v)) {
      const d = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).normalize(), u = (Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).cross(d).normalize(), t = d.clone().cross(u);
      const Q = (a, b, f) => [(f ? x2 : x1) + (u.x * a + t.x * b) * w / 2, Math.max(0, (f ? y2 : y1) + (u.y * a + t.y * b) * w / 2), (f ? z2 : z1) + (u.z * a + t.z * b) * w / 2];
      for (const [a, b, c, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) cuadro(Q(a, b, 0), Q(c, e, 0), Q(c, e, 1), Q(a, b, 1));
    }
    const revolucion = (x, zz, anillos, lados, tapa, bulto) => {
      const k = P.length / 3;
      for (const [r, y, nr, ny] of anillos) for (let i = 0; i < lados; i++) { const a = i / lados * Math.PI * 2, f = bulto ? bulto() : 1; P.push(x + Math.cos(a) * r * f, y, zz + Math.sin(a) * r * f); N.push(Math.cos(a) * nr, ny, Math.sin(a) * nr); }
      for (let j = 0; j + 1 < anillos.length; j++) for (let i = 0; i < lados; i++) { const a = k + j * lados + i, b = k + j * lados + (i + 1) % lados; I.push(a, a + lados, b, b, a + lados, b + lados); }
      if (tapa === null) return;
      const c = P.length / 3; P.push(x, tapa, zz); N.push(0, 1, 0);
      const [r, y] = anillos.at(-1);
      for (let i = 0; i < lados; i++) { const a = i / lados * Math.PI * 2; P.push(x + Math.cos(a) * r, y, zz + Math.sin(a) * r); N.push(0, 1, 0); }
      for (let i = 0; i < lados; i++) I.push(c, c + 1 + (i + 1) % lados, c + 1 + i);
    };
    for (const [x, zz, r, y, al, r1 = r, lados = 10] of filas(z.c)) revolucion(x, zz, [[r, y, 1, 0], [r1, y + al, 1, 0]], lados, y + al);
    for (const [x, zz, r, y, al, lados = 8] of filas(z.d)) revolucion(x, zz, [0, 0.6, 1.1].map(t => [r * Math.cos(t), y + al * Math.sin(t), Math.cos(t), Math.sin(t)]), lados, y + al);
    for (const [x, zz, r, y, al] of filas(z.f)) {
      const azar = azarDe(semillaDe([x, zz]));
      revolucion(x, zz, [-1.25, -0.5, 0.25, 0.95].map(t => [r * Math.cos(t), y + al * (0.5 + 0.5 * Math.sin(t)), Math.cos(t), Math.sin(t)]), 7, y + al, () => 0.86 + azar() * 0.26);
    }
    for (const r of filas(z.q)) cuadro(r.slice(0, 3), r.slice(3, 6), r.slice(6, 9), r.slice(9, 12));
    for (const o of z.p ?? []) {
      const s = forma({exterior: o.e, interiores: o.h ?? []}), g = o.alto ? new THREE.ExtrudeGeometry(s, {depth: o.alto, bevelEnabled: false}) : new THREE.ShapeGeometry(s);
      g.rotateX(-Math.PI / 2);
      const a = g.getAttribute('position'), n = g.getAttribute('normal'), k = P.length / 3;
      for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i) + o.y, a.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); }
      if (g.index) for (const i of g.index.array) I.push(k + i); else for (let i = 0; i < a.count; i++) I.push(k + i);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    return g;
  };
  // Un letrero repetido (los números del campo y de los carriles) comparte textura: cada una pesa en el GLB.
  const letreros = new Map();
  const letrero = t => {
    const fuente = `${t.estilo ?? 'bold'} 96px "Segoe UI",Arial,sans-serif`, clave = [t.texto, t.color, fuente].join('|');
    if (letreros.has(clave)) return letreros.get(clave);
    const lienzo = document.createElement('canvas'), c0 = lienzo.getContext('2d');
    c0.font = fuente;
    lienzo.width = Math.ceil(c0.measureText(t.texto).width) + 24; lienzo.height = 128;
    const c = lienzo.getContext('2d');
    c.font = fuente; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = t.color; c.fillText(t.texto, lienzo.width / 2, 68);
    const mapa = new THREE.CanvasTexture(lienzo); mapa.colorSpace = THREE.SRGBColorSpace;
    const r = {lienzo, material: new THREE.MeshStandardMaterial({map: mapa, transparent: true, roughness: 0.7})};
    letreros.set(clave, r);
    return r;
  };
  const raizDetalle = new THREE.Group();
  raizDetalle.name = 'Detalle_propio';
  raizDetalle.userData = {nota: det.nota};
  for (const zona of det.zonas) {
    const grupo = new THREE.Group();
    grupo.name = zona.grupo;
    grupo.userData = {zona: zona.numero, nombre: zona.nombre};
    for (const [k, piezas] of Object.entries(zona.piezas)) {
      const m = new THREE.Mesh(geometria(piezas), mat(k));
      m.name = `${det.materiales[k].nombre}_z${zona.numero}`;
      m.castShadow = !det.materiales[k].sinSombra; m.receiveShadow = true;
      grupo.add(m);
    }
    for (const t of zona.textos ?? []) {
      const {lienzo, material: rotulo} = letrero(t), alto = t.ancho * lienzo.height / lienzo.width, g = new THREE.PlaneGeometry(t.ancho, alto);
      if (t.plano) g.rotateX(-Math.PI / 2);
      if (t.ladeo) g.rotateZ(t.ladeo);
      g.rotateY(t.giroY ?? 0); g.translate(t.x, t.y, t.z);
      const m = new THREE.Mesh(g, rotulo);
      m.name = `Rotulo_detalle_z${zona.numero}`;
      grupo.add(m);
    }
    raizDetalle.add(grupo);
  }
  mundo.add(raizDetalle);
}

/** Triángulos sueltos [x, y, z]…: cada cara con su normal; sólo comparten vértice los que coinciden en punto y normal. */
function mallaDe(tris) {
  const pos = [], nor = [], idx = [], vistos = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < tris.length; i += 9) {
    a.fromArray(tris, i); b.fromArray(tris, i + 3).sub(a); c.fromArray(tris, i + 6).sub(a); n.crossVectors(b, c);
    if (n.lengthSq() < 1e-12) continue; // cara sin área
    n.normalize();
    const sello = `${n.x.toFixed(3)},${n.y.toFixed(3)},${n.z.toFixed(3)}`;
    for (let k = i; k < i + 9; k += 3) {
      const llave = `${tris[k].toFixed(3)},${tris[k + 1].toFixed(3)},${tris[k + 2].toFixed(3)},${sello}`;
      let v = vistos.get(llave);
      if (v === undefined) { v = pos.length / 3; vistos.set(llave, v); pos.push(tris[k], tris[k + 1], tris[k + 2]); nor.push(n.x, n.y, n.z); }
      idx.push(v);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/** Caja orientada entre dos puntos 3D (seis caras). */
function barraTris([ax, ay, az, bx, by, bz, w, h], pos) {
  const d = new THREE.Vector3(bx - ax, by - ay, bz - az).normalize();
  const lado = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-d.z, 0, d.x).normalize();
  const alto = new THREE.Vector3().crossVectors(lado, d).normalize();
  const P = (x, y, z, s, t) => [x + lado.x * w / 2 * s + alto.x * h / 2 * t, y + lado.y * w / 2 * s + alto.y * h / 2 * t, z + lado.z * w / 2 * s + alto.z * h / 2 * t];
  const A = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => P(ax, ay, az, s, t)), B = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => P(bx, by, bz, s, t));
  const cara = (p, q, r, s) => pos.push(...p, ...q, ...r, ...p, ...r, ...s);
  for (let k = 0; k < 4; k++) cara(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]);
  cara(A[3], A[2], A[1], A[0]); cara(B[0], B[1], B[2], B[3]);
}

/**
 * Arquitectura propia de un plantel (entorno.arquitecturaPropia, escrita por campus-<slug>/arquitectura.mjs): fachadas, techos, aeronaves y
 * plazas en piezas por material. Los planteles sin ese archivo no pasan por aquí.
 */
function piezasPropias(maqueta, mundo) {
  const arq = maqueta.entorno?.arquitecturaPropia;
  if (!arq) return;
  const raiz = new THREE.Group(); raiz.name = 'Arquitectura_propia'; raiz.userData = {nota: arq.nota};
  for (const g of arq.grupos) {
    const grupo = new THREE.Group(); grupo.name = `Detalle_${g.id}`; grupo.userData = {zona: g.zona, nota: g.nota};
    for (const [mat, z] of Object.entries(g.piezas)) {
      const def = arq.materiales[mat], M = color => material(color, {roughness: def.r ?? 0.9, metalness: def.m ?? 0, side: THREE.DoubleSide});
      const nombre = `${def.n ?? mat}_${g.id}`, poner = (geo, sufijo = '') => { const m = new THREE.Mesh(geo, M(def.c)); m.name = nombre + sufijo; m.castShadow = !def.plano; m.receiveShadow = true; grupo.add(m); };
      const planas = [];
      for (const b of z.b ?? []) barraTris(b, planas);
      for (const [x1, z1, x2, z2, y0, y1] of z.q ?? []) planas.push(x1, y0, z1, x2, y0, z2, x2, y1, z2, x1, y0, z1, x2, y1, z2, x1, y1, z1);
      for (const m of (z.m ?? []).filter(m => !m.s)) for (const i of m.i) planas.push(m.v[i * 3], m.v[i * 3 + 1], m.v[i * 3 + 2]);
      for (const c of z.c ?? []) { const k = new THREE.BoxGeometry(c[2], c[5], c[3]).toNonIndexed(); k.rotateY(-c[6]); k.translate(c[0], c[4] + c[5] / 2, c[1]); planas.push(...k.getAttribute('position').array); k.dispose(); }
      for (const c of z.k ?? []) { const k = new THREE.CylinderGeometry(c[3], c[2], c[5], c[6]).toNonIndexed(); k.translate(c[0], c[4] + c[5] / 2, c[1]); planas.push(...k.getAttribute('position').array); k.dispose(); }
      if (planas.length) poner(mallaDe(planas));
      const suaves = (z.m ?? []).filter(m => m.s);
      if (suaves.length) {
        const v = [], idx = [];
        for (const m of suaves) { const b0 = v.length / 3; v.push(...m.v); for (const i of m.i) idx.push(b0 + i); }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        poner(geo, '_curva');
      }
      const porAltura = new Map();
      for (const s of z.s ?? []) { if (!porAltura.has(s.y)) porAltura.set(s.y, []); porAltura.get(s.y).push({exterior: s.a}); }
      for (const [y, pol] of porAltura) { const m = losa(pol, y, def.c, `${nombre}_losa_${Math.round(y * 1000)}`); m.castShadow = false; grupo.add(m); }
      for (const [k, p] of (z.p ?? []).entries()) grupo.add(prisma([{exterior: p.a}], p.y, p.h, arq.materiales[p.t].c, def.c, `${nombre}_cuerpo_${k}`));
    }
    for (const [k, t] of (g.textos ?? []).entries()) {
      const lienzo = document.createElement('canvas'); lienzo.width = 1024; lienzo.height = 128;
      const c = lienzo.getContext('2d'); c.font = 'bold 92px "Segoe UI",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = t.color; c.fillText(t.texto, 512, 68, 1000);
      const tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace;
      const geo = new THREE.PlaneGeometry(t.ancho, t.ancho / 8); geo.rotateY(Math.atan2(t.n[0], t.n[1])); geo.translate(t.x, t.y, t.z);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: 0.6})); m.name = `Letrero_${g.id}_${k}`; grupo.add(m);
    }
    (g.edificio && mundo.getObjectByName(`Edificio_${g.edificio}`) || raiz).add(grupo);
  }
  mundo.add(raiz);
}

/**
 * Piezas de detalle propias de un plantel (entorno.piezas, escritas por campus-<slug>/detalle.mjs). Cada pieza es una malla:
 *   {grupo | en, nombre, color, nota?, rugosidad?, metal?, opacidad?, sinSombra?, dosCaras?, cajas?, cilindros?, tubos?, esferas?, losas?, caras?}
 *   cajas [x, z, ancho, fondo, base, alto, giro] · cilindros [x, z, radioBase, radioAlto, base, alto, lados] · tubos [x1, y1, z1, x2, y2, z2, grosor]
 *   esferas [x, y, z, radio, aplastado] · losas {p: [[x, z]…], h?: [huecos], y} · caras [[x, y, z] × 3 o 4] (se orientan hacia arriba o según su orden).
 * «en» cuelga la pieza de Edificio_<id>; «grupo» la reúne con las del mismo nombre.
 */
function piezasDeDetalle(piezas, mundo) {
  const grupos = new Map(), materiales = new Map();
  for (const k of piezas ?? []) {
    const P = [], N = [], I = [];
    const sumar = (g, matriz) => {
      if (matriz) g.applyMatrix4(matriz);
      const b = P.length / 3, p = g.getAttribute('position'), n = g.getAttribute('normal');
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); }
      if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i);
      g.dispose();
    };
    for (const [x, z, ancho, fondo, base, alto, giro = 0] of k.cajas ?? []) sumar(new THREE.BoxGeometry(ancho, alto, fondo).rotateY(-giro).translate(x, base + alto / 2, z));
    for (const [x, z, r0, r1, base, alto, lados = 10] of k.cilindros ?? []) sumar(new THREE.CylinderGeometry(r1, r0, alto, lados).translate(x, base + alto / 2, z));
    for (const [x1, y1, z1, x2, y2, z2, g] of k.tubos ?? []) {
      const a = new THREE.Vector3(x1, y1, z1), d = new THREE.Vector3(x2, y2, z2).sub(a), l = d.length();
      if (l < 0.01) continue;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().divideScalar(l));
      sumar(new THREE.BoxGeometry(l, g, g), new THREE.Matrix4().compose(a.addScaledVector(d, 0.5), q, new THREE.Vector3(1, 1, 1)));
    }
    for (const [x, y, z, r, aplastado = 1] of k.esferas ?? []) sumar(new THREE.IcosahedronGeometry(r, 1).scale(1, aplastado, 1).translate(x, y, z));
    for (const {p, h = [], y} of k.losas ?? []) sumar(new THREE.ShapeGeometry(forma({exterior: p, interiores: h})).rotateX(-Math.PI / 2).translate(0, y, 0));
    for (const c of k.caras ?? []) {
      const b = P.length / 3, [p, q, r] = c, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(...n) || 1, alReves = n[1] / l < -0.05;
      n = n.map(v => (alReves ? -v : v) / l);
      for (const v of c) { P.push(...v); N.push(...n); }
      for (let i = 1; i < c.length - 1; i++) I.push(b, ...(alReves ? [b + i + 1, b + i] : [b + i, b + i + 1]));
    }
    if (!I.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    const opaca = (k.opacidad ?? 1) >= 1, dos = !opaca || k.dosCaras;
    // Un material por color y tipo de pieza (Ventanas_298 y Ventanas_302 lo comparten): el acabado del visor se elige por el nombre.
    const clave = JSON.stringify([k.nombre.replace(/_[A-Z0-9]+$/, ''), k.color, k.rugosidad, k.metal, k.opacidad, dos]);
    if (!materiales.has(clave)) materiales.set(clave, new THREE.MeshStandardMaterial({color: k.color, roughness: k.rugosidad ?? 0.9, metalness: k.metal ?? 0, ...(opaca ? {} : {transparent: true, opacity: k.opacidad}), ...(dos ? {side: THREE.DoubleSide} : {})}));
    const m = new THREE.Mesh(g, materiales.get(clave));
    m.name = k.nombre; m.castShadow = !k.sinSombra && opaca; m.receiveShadow = true;
    if (k.nota) m.userData = {nota: k.nota};
    let padre = k.en ? mundo.getObjectByName(`Edificio_${k.en}`) : grupos.get(k.grupo);
    if (!padre) { padre = new THREE.Group(); padre.name = k.grupo ?? 'Detalle'; grupos.set(k.grupo, padre); mundo.add(padre); }
    padre.add(m);
  }
}

/**
 * Detalle propio de un plantel (campus-<slug>/detalle-propio.mjs): primitivas agrupadas por material que ese archivo deja en
 * entorno.detallePropio. Los planteles sin ese archivo no pasan por aquí. Las listas llegan como texto «a b c;a b c».
 */
function detallePropioUpiicsa(maqueta, mundo) {
  const d = maqueta.entorno?.detallePropio;
  if (!d?.grupos) return; // formato de campus-upiicsa/detalle-propio.mjs; el de detalle-propio.json (Culhuacán) trae «zonas»
  const filas = s => (s ? s.split(';').map(t => t.split(' ').map(Number)) : []);
  const acumulador = () => ({p: [], n: [], i: []});
  const cara = (A, a, b, c, e) => { // cuadrilátero con normal propia, visible por ambos lados según el material
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, k = A.p.length / 3;
    A.p.push(...a, ...b, ...c, ...e); for (let q = 0; q < 4; q++) A.n.push(n[0] / l, n[1] / l, n[2] / l);
    A.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  const caja = (A, [x, z, an, fo, y, al, g = 0, caras = 0]) => { // caras: 0 todas, ±1 frente y costados, ±2 sólo el frente (−v; con signo menos, +v)
    const c = Math.cos(g), s = Math.sin(g), P = (u, v, h) => [x + u * c - v * s, y + h, z + u * s + v * c], a = an / 2, f = fo / 2;
    if (caras <= 0) cara(A, P(-a, f, 0), P(a, f, 0), P(a, f, al), P(-a, f, al));
    if (caras >= 0) cara(A, P(a, -f, 0), P(-a, -f, 0), P(-a, -f, al), P(a, -f, al));
    if (Math.abs(caras) === 2) return;
    cara(A, P(a, f, 0), P(a, -f, 0), P(a, -f, al), P(a, f, al)); cara(A, P(-a, -f, 0), P(-a, f, 0), P(-a, f, al), P(-a, -f, al));
    if (caras) return;
    cara(A, P(-a, f, al), P(a, f, al), P(a, -f, al), P(-a, -f, al)); if (y > 0.3) cara(A, P(-a, -f, 0), P(a, -f, 0), P(a, f, 0), P(-a, f, 0));
  };
  const sumar = (A, geo) => { // geometría de Three ya colocada
    const k = A.p.length / 3, g = geo.index ? geo : geo.clone(), n = g.getAttribute('position').count;
    A.p.push(...g.getAttribute('position').array); A.n.push(...g.getAttribute('normal').array);
    if (g.index) for (const i of g.index.array) A.i.push(k + i); else for (let i = 0; i < n; i++) A.i.push(k + i);
  };
  const geometria = A => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(A.n, 3)); g.setIndex(A.i); return g; };
  const poner = (nodo, A, mat, nombre, sombra = true) => { const m = new THREE.Mesh(geometria(A), mat); m.name = nombre; m.castShadow = sombra; m.receiveShadow = true; nodo.add(m); };

  for (const g of d.grupos) {
    let nodo = g.edificio && mundo.getObjectByName(`Edificio_${g.edificio}`);
    if (!nodo) { nodo = new THREE.Group(); nodo.name = `Detalle_${g.nombre}`; if (g.nota) nodo.userData = {nota: g.nota}; mundo.add(nodo); }
    const e = g.edificio && maqueta.edificios.find(x => x.id === g.edificio);
    for (const p of g.piezas) {
      const A = acumulador();
      for (const c of filas(p.cajas)) caja(A, c);
      for (const [x, z, r, y, al, r1] of filas(p.cilindros)) { const c = new THREE.CylinderGeometry(r1, r, al, r > 1.5 ? 16 : 8); c.translate(x, y + al / 2, z); sumar(A, c); c.dispose(); }
      for (const [x, y, z, r] of filas(p.esferas)) { const c = new THREE.SphereGeometry(r, 8, 6); c.translate(x, y, z); sumar(A, c); c.dispose(); }
      for (const [x1, z1, x2, z2, an, y] of filas(p.rayas)) { const l = Math.hypot(x2 - x1, z2 - z1) || 1, nx = -(z2 - z1) / l * an / 2, nz = (x2 - x1) / l * an / 2; cara(A, [x1 + nx, y, z1 + nz], [x2 + nx, y, z2 + nz], [x2 - nx, y, z2 - nz], [x1 - nx, y, z1 - nz]); }
      for (const q of filas(p.caras)) cara(A, q.slice(0, 3), q.slice(3, 6), q.slice(6, 9), q.slice(9, 12));
      for (const q of p.prismas ?? []) { const t = new THREE.ExtrudeGeometry([forma({exterior: q.e, interiores: q.i})], {depth: q.h, bevelEnabled: false}); t.rotateX(-Math.PI / 2); t.translate(0, q.b, 0); sumar(A, t); t.dispose(); }
      const {opacity, ...extra} = p.extra ?? {}, planas = p.rayas || p.caras;
      const mat = p.azotea ? new THREE.MeshStandardMaterial({color: tonoAzotea(e?.azotea), roughness: 0.92, metalness: 0, userData: {esAzotea: true}})
        : material(p.color, {...extra, ...(planas || opacity ? {side: THREE.DoubleSide} : {}), ...(opacity ? {transparent: true, opacity, depthWrite: false} : {})});
      poner(nodo, A, mat, p.nombre, !opacity);
    }
  }

  // Arbolado con copa de varios lóbulos: puntos «x z radio tono(0 verde, 1 jacaranda) encalado».
  if (d.arbolado) {
    const grupo = new THREE.Group(); grupo.name = 'Vegetacion_detallada'; grupo.userData = {nota: d.arbolado.nota};
    const molde = nivel => { const b = new THREE.IcosahedronGeometry(1, nivel).getAttribute('position'), v = [], c = [], ix = new Map(); for (let i = 0; i < b.count; i++) { const q = [b.getX(i), b.getY(i), b.getZ(i)], k = q.map(n => n.toFixed(3)).join(); if (!ix.has(k)) { ix.set(k, v.length); v.push(q); } c.push(ix.get(k)); } return {v, c}; };
    const M = [molde(1), molde(1), molde(0)], tonos = [...COLORES.follaje, '#a98bc0', '#b9a0cc'], copas = tonos.map(acumulador), T = acumulador(), B = acumulador();
    for (const [x, z, r, jacaranda, encalado] of filas(d.arbolado.puntos)) {
      const azar = azarDe(semillaDe([x, z])); azar();
      const C = copas[jacaranda ? 4 + Math.floor(azar() * 2) : Math.floor(azar() * 4)], tronco = 1.7 + r * 0.6 + azar() * 0.9, alto = r * (0.75 + azar() * 0.25);
      const lobulo = (cx, cy, cz, R, H, {v, c}) => { const k = C.p.length / 3; for (const [a, b, e] of v) { const t = 0.86 + azar() * 0.28; C.p.push(cx + a * R * t, cy + b * H * t * (b < 0 ? 0.6 : 1), cz + e * R * t); C.n.push(a, b, e); } for (const i of c) C.i.push(k + i); };
      const cy = tronco + alto * 0.6, a0 = azar() * 6.28;
      lobulo(x, cy + alto * 0.18, z, r * 0.74, alto * 0.86, M[0]);
      for (let k = 0; k < 3; k++) { const a = a0 + k * 2.09 + azar() * 0.5, q = r * 0.47; lobulo(x + Math.cos(a) * q, cy - alto * (0.05 + azar() * 0.18), z + Math.sin(a) * q, r * 0.5, alto * 0.55, M[2]); }
      const g = 0.11 + r * 0.035, tubo = (A, y0, y1, g0, g1) => { const k = A.p.length / 3; for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); A.p.push(x + c * g0, y0, z + s * g0, x + c * g1, y1, z + s * g1); A.n.push(c, 0, s, c, 0, s); } for (let q = 0; q < 6; q++) { const a = k + q * 2, b = k + (q + 1) % 6 * 2; A.i.push(a, a + 1, b, b, a + 1, b + 1); } };
      if (encalado) tubo(B, 0, 1.3, g * 1.42, g * 1.25);
      tubo(T, 0, cy, g * 1.35, g * 0.75);
    }
    poner(grupo, T, material(COLORES.tronco), 'Troncos_observados', false); if (B.p.length) poner(grupo, B, material('#efece4'), 'Troncos_encalados', false);
    copas.forEach((A, k) => { if (A.p.length) poner(grupo, A, material(tonos[k]), `Copas_observadas_${k < 4 ? k : 'jacaranda_' + (k - 4)}`); });
    mundo.add(grupo);
  }

  // Letreros de varias líneas sobre un muro.
  for (const c of d.carteles ?? []) {
    const lienzo = document.createElement('canvas'); lienzo.width = 1536; lienzo.height = Math.round(1536 * c.alto / c.ancho);
    const k = lienzo.getContext('2d'), total = c.lineas.reduce((s, [, t]) => s + t * 1.18, 0), f = lienzo.height / total; let y = 0;
    k.fillStyle = c.color; k.textAlign = 'center'; k.textBaseline = 'middle';
    for (const [texto, t] of c.lineas) { k.font = `bold ${Math.round(t * f)}px "Segoe UI",Arial,sans-serif`; k.fillText(texto, 768, (y + t * 0.59) * f, 1500); y += t * 1.18; }
    const tx = new THREE.CanvasTexture(lienzo); tx.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(c.ancho, c.alto); geo.rotateY(c.giroY); geo.translate(c.x, c.y, c.z);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: tx, transparent: true, roughness: 0.6})); m.name = c.nombre; mundo.add(m);
  }
}

/**
 * Detalle propio por zonas (entorno.zonas50, lo escribe campus-<slug>/detalle-50-zonas.mjs). Sin ese dato no dibuja nada.
 * Cada zona trae conjuntos {giro, edificio?, piezas: {material: {tipo: 'n,n,…;n,n,…'}}} en metros sobre ejes girados `giro` rad respecto de x/z:
 *   caja [u, v, largo u, largo v, base, alto] · placa [u, v, ancho, base, alto, lado 0..3 = +v, −v, +u, −u] · tapa [u, v, largo u, largo v, y]
 *   cil [u, v, radio, base, alto] · mata [u, v, y, radio, alto] · cara [cuatro esquinas u, y, v]
 */
function zonas50(datos, mundo) {
  const raizZonas = new THREE.Group();
  raizZonas.name = 'Detalle_50_zonas'; raizZonas.userData = {nota: datos.nota};
  const PARTES = {
    caja: ([u, v, a, f, b, h]) => new THREE.BoxGeometry(a, h, f).translate(u, b + h / 2, v),
    placa: ([u, v, a, b, h, l]) => new THREE.PlaneGeometry(a, h).rotateY([0, Math.PI, Math.PI / 2, -Math.PI / 2][l]).translate(u, b + h / 2, v),
    tapa: ([u, v, a, f, y]) => new THREE.PlaneGeometry(a, f).rotateX(-Math.PI / 2).translate(u, y, v),
    cil: ([u, v, r, b, h]) => new THREE.CylinderGeometry(r, r, h, r < 0.12 ? 6 : 12).translate(u, b + h / 2, v),
    mata: ([u, v, y, r, h]) => new THREE.IcosahedronGeometry(1, 1).scale(r, h / 2, r).translate(u, y + h / 2, v),
    cara: q => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
      return g;
    },
  };
  for (const zona of datos.zonas) {
    const gz = new THREE.Group();
    gz.name = `Zona50_${zona.id}`;
    gz.userData = {zona: zona.id, nombre: zona.nombre, condicion: zona.condicion, fuente: zona.fuente};
    for (const [k, c] of zona.conjuntos.entries()) {
      const destino = c.edificio ? mundo.getObjectByName(`Edificio_${c.edificio}`) ?? gz : gz;
      for (const [mat, tipos] of Object.entries(c.piezas)) {
        const pos = [], nor = [], ind = [], estilo = datos.materiales[mat];
        for (const [tipo, texto] of Object.entries(tipos)) for (const pieza of texto.split(';')) {
          const g = PARTES[tipo](pieza.split(',').map(Number)).rotateY(-c.giro), base = pos.length / 3, P = g.getAttribute('position'), N = g.getAttribute('normal');
          for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); }
          if (g.index) for (const i of g.index.array) ind.push(base + i); else for (let i = 0; i < P.count; i++) ind.push(base + i);
          g.dispose();
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        g.setIndex(ind);
        const {color, sombra = true, ...extra} = estilo;
        const m = malla(g, color, `Zona50_${zona.id}_${mat}${k ? '_' + k : ''}`, {sombra, extra: tipos.cara ? {side: THREE.DoubleSide, ...extra} : extra});
        m.userData = {zona: zona.id};
        destino.add(m);
      }
    }
    for (const [k, r] of (zona.rotulos ?? []).entries()) {
      const lienzo = document.createElement('canvas'); lienzo.width = 768; lienzo.height = Math.max(64, Math.round(768 * r.alto / r.ancho));
      const x = lienzo.getContext('2d');
      if (r.fondo) { x.fillStyle = r.fondo; x.fillRect(0, 0, lienzo.width, lienzo.height); }
      x.font = `bold ${Math.round(lienzo.height * 0.72)}px "Segoe UI",Arial,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = r.color; x.fillText(r.texto, lienzo.width / 2, lienzo.height * 0.54, lienzo.width * 0.94);
      const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace;
      const g = new THREE.PlaneGeometry(r.ancho, r.alto).rotateY([0, Math.PI, Math.PI / 2, -Math.PI / 2][r.lado]).translate(r.u, r.y, r.v).rotateY(-r.giro);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: t, transparent: !r.fondo, roughness: 0.6}));
      m.name = `Zona50_${zona.id}_rotulo_${k}`; m.userData = {zona: zona.id, texto: r.texto};
      gz.add(m);
    }
    raizZonas.add(gz);
  }
  mundo.add(raizZonas);
}

const CAPAS = {jardin: 0.06, estacionamiento: 0.08, plaza: 0.1, cancha: 0.14, pista: 0.12, alberca: 0.16};

const ARQUITECTURA = crearArquitectura({COLORES, cajas, cajasColor, cilindros, malla, muro, losa, prisma, cintas, material, tonoAzotea, dentro});

// Un paño recortado por alfa permite repetir miles de barrotes sin exportar una caja por barrote.
function panelesReja(b) {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 256;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#fff';
  for (let x = 0; x < 256; x += 32) ctx.fillRect(x + 11, 0, 9, 256);
  const map = new THREE.CanvasTexture(lienzo);
  map.wrapS = THREE.RepeatWrapping;
  const pos = [], uv = [], y = b.reja.murete;
  for (const [[x,z],[u,v]] of b.tramos) {
    const veces = Math.max(1, Math.round(Math.hypot(u-x,v-z)/1.6));
    pos.push(x,y,z, u,y,v, u,b.alto,v, x,y,z, u,b.alto,v, x,b.alto,z);
    uv.push(0,0, veces,0, veces,1, 0,0, veces,1, 0,1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return malla(geo, b.reja.color, 'Reja_barrotes', {extra:{map, alphaTest:0.4, side:THREE.DoubleSide}});
}

function rotulosPlanoGeneral(mundo, lista) {
  const grupo = new THREE.Group();
  grupo.name = 'Rotulos_plano_general';
  for (const {x,z,texto,id,giro=0} of lista) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = giro ? '#3b4755' : '#741d3c';
    ctx.fillRect(0,0,512,128);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 88px Arial';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto,256,68,476);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const ancho = giro ? 150 : Math.min(92, 20 + 11 * texto.length);
    const geometria = new THREE.PlaneGeometry(ancho,21).rotateX(-Math.PI/2).rotateY(-giro).translate(x,25,z);
    const placa = new THREE.Mesh(geometria,new THREE.MeshBasicMaterial({map,toneMapped:false,side:THREE.DoubleSide}));
    placa.name = 'Rotulo_' + id;
    grupo.add(placa);
  }
  mundo.add(grupo);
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
    if (fuera && !e.volumenPropio) mundo.add(losa(e.poligonos.map(p => ({exterior: ensanchar(p.exterior, 2)})), 0, COLORES.suelo, `Suelo_anexo_${e.id}`));
  }

  const capas = CAPAS;
  const superficies = new THREE.Group();
  superficies.name = 'Superficies';
  for (const s of maqueta.superficies) {
    const color = s.color ? s.color : s.tipo === 'cancha' ? (s.cesped ? COLORES.cancha : COLORES.canchaDura) : COLORES[s.tipo];
    superficies.add(losa(s.poligonos, capas[s.tipo] ?? 0.05, color, `${s.tipo}_${s.osm.replace('/', '_')}`));
  }
  mundo.add(superficies);

  const caminos = new THREE.Group();
  caminos.name = 'Caminos';
  for (const [tipo, ancho, y] of [['avenida', 9, 0.105], ['servicio', 5, 0.11], ['peatonal', 2.4, 0.13]]) {
    const tramos = maqueta.caminos.filter(c => c.tipo === tipo).map(c => c.puntos);
    if (!tramos.length) continue;
    const m = new THREE.Mesh(cintas(tramos, ancho, y), material(tipo === 'avenida' ? '#81878d' : COLORES[tipo], {side: THREE.DoubleSide}));
    m.name = `Caminos_${tipo}`;
    m.receiveShadow = true;
    caminos.add(m);
  }
  mundo.add(caminos);

  const edificios = new THREE.Group();
  edificios.name = 'Edificios';
  const arq = maqueta.entorno?.arquitectura;
  for (const e of maqueta.edificios) edificios.add((arq && ARQUITECTURA.edificio(e, arq)) || edificio(e, maqueta.alturaPiso, maqueta.detalleFino?.cuerpoPropio.includes(e.id), maqueta.opciones));
  mundo.add(edificios);
  const arboladoPropio = Boolean(maqueta.entorno?.detallePropio?.arbolado);
  if (!arboladoPropio) mundo.add(arboles(maqueta.arboles, 'Vegetacion', COLORES.copa));

  // Entorno derivado (entorno.mjs): aproximaciones a partir de OSM, cada una en su grupo para poder ocultarla o quitarla.
  const ent = maqueta.entorno ?? {};
  // Suelo observado en la imagen aérea: queda debajo de todas las superficies y caminos de OSM.
  for (const [lista, y, color, nombre] of [[ent.sueloObservado?.pavimento, 0.022, COLORES.pavimentoObservado, 'Pavimento_observado'], [ent.sueloObservado?.pasto, 0.042, COLORES.jardin, 'Pasto_observado']]) {
    if (lista?.length) superficies.add(losa(lista, y, color, nombre));
  }
  if (ent.arbolesObservados?.length && !arboladoPropio) mundo.add(arboladoObservado(ent.arbolesObservados, ent.fuenteCopas));
  if (ent.arbolesCroquis?.length) mundo.add(arboladoObservado(ent.arbolesCroquis, null, 'Vegetacion_del_croquis', 'Árboles dibujados en el croquis oficial del plantel, en posición aproximada; no son un inventario.'));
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
    const reja = b.reja, m = new THREE.Mesh(muro(b.tramos, b.grueso, 0, reja ? reja.murete ?? 0.6 : b.alto), material(reja?.colorMurete ?? COLORES.barda));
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
    const p = new THREE.Mesh(cajas(pil), material(reja?.paneles ? reja.color : COLORES.pilastra)); p.name = 'Pilastras'; p.castShadow = true;
    if (reja?.paneles) {
      g.add(panelesReja(b), malla(muro(b.tramos, 0.08, reja.murete + 0.15, 0.08), reja.color, 'Reja_larguero_bajo'),
        malla(muro(b.tramos, 0.08, b.alto - 0.2, 0.08), reja.color, 'Reja_larguero_alto'));
    } else if (reja) {
      // Reja: murete bajo, barrotes cada 40 cm y dos largueros.
      const y0 = reja.murete ?? 0.6, bar = [];
      for (const t of b.tramos) for (let i = 1; i < t.length; i++) { const [ax, az] = t[i - 1], [bx, bz] = t[i], l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / 0.4), giro = Math.atan2(bz - az, bx - ax); for (let k = 0; k <= n; k++) bar.push({x: ax + (bx - ax) * k / (n || 1), z: az + (bz - az) * k / (n || 1), ancho: 0.05, fondo: 0.05, base: y0, alto: b.alto - y0, giro}); }
      g.add(malla(cajas(bar), reja.color, 'Reja_barrotes'), malla(muro(b.tramos, 0.07, y0 + 0.15, 0.07), reja.color, 'Reja_larguero_bajo'), malla(muro(b.tramos, 0.07, b.alto - 0.2, 0.07), reja.color, 'Reja_larguero_alto'));
    }
    g.add(m, p);
    mundo.add(g);
  }

  if (ent.zonas50) zonas50(ent.zonas50, mundo);
  entornoTres(maqueta, mundo);
  if (ent.detallePropio?.zonas) detallePropio(ent.detallePropio, mundo);
  if (arq) mundo.add(ARQUITECTURA.conjunto(arq));

  piezasDeDetalle(ent.piezas, mundo);
  detallePropioUpiicsa(maqueta, mundo);
  construirDetalleFino(maqueta, mundo);

  detallarEsimeAzcapotzalco(mundo, maqueta, {material}); // sólo actúa en ese plantel
  if (maqueta.arquitectura) mundo.add(gruposDePiezas(maqueta));

  const alturaMaxima = Math.max(...maqueta.edificios.map(e => (e.base ?? 0) + (e.tipo === 'cubierta' ? 4 : e.pisos * maqueta.alturaPiso)));
  if (ent.rotulosPlano) rotulosPlanoGeneral(mundo, ent.rotulosPlano);
  mundo.add(marca(maqueta, Math.max(alturaMaxima, ent.rotulosPlano ? 25 : 0) + 4));
  piezasPropias(maqueta, mundo);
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
    return {id: e.id, texto: (e.corto || '') + (e.corto && e.aproximado ? ' ≈' : ''), nombre: e.nombre + (e.aproximado ? ' ≈' : ''), osm: e.osm.join(' '), identificado: e.identificado || !!e.rotuloCroquis,
      posicion: new THREE.Vector3(centro[0], (e.base ?? 0) + (e.tipo === 'cubierta' ? 4 : e.pisos * maqueta.alturaPiso + 1), centro[1])};
  });
}
