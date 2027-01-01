// taller-zonas.js · Constructor de piezas para el detalle de las 50 zonas de ESCOM (revisión del 24 dic 2026).
// Cada zona junta sus piezas en pocas mallas (una por clase de acabado y color) dentro de un grupo `Zona50_NN_…`. Así el GLB
// gana detalle sin sumar miles de nodos. El grupo guarda en `userData` qué piezas lleva, de qué fuente salen y si su posición
// está documentada, observada o es ilustrativa.
import * as THREE from 'three';

const CARAS = [ // normal y cuatro esquinas (signos) de una caja unitaria; la 3 (cara inferior) se puede omitir
  [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
  [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
  [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]],
];
// Trazos de cada carácter en una cuadrícula de 4 × 6: pares «xy», una barra levanta el trazo.
const TRAZOS = {
  0: '10 30 41 45 36 16 05 01 10', 1: '14 26 20/10 30', 2: '05 16 36 45 44 00 40', 3: '05 16 36 45 44 33 42 41 30 10 01/13 33', 4: '30 36 02 42',
  5: '46 06 03 33 42 41 30 10 01', 6: '45 36 16 05 01 10 30 41 42 33 03', 7: '06 46 10', 8: '13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33', 9: '01 10 30 41 45 36 16 05 04 13 43',
  A: '00 26 40/12 32', B: '00 06 36 45 44 33 03/33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '00 06 26 45 41 20 00', E: '46 06 00 40/03 33', F: '46 06 00/03 33',
  G: '45 36 16 05 01 10 30 41 43 23', H: '00 06/40 46/03 43', I: '26 20', J: '46 41 30 10 01', L: '06 00 40', M: '00 06 23 46 40', N: '00 06 40 46', O: '10 01 05 16 36 45 41 30 10',
  P: '00 06 36 45 44 33 03', Q: '10 01 05 16 36 45 41 30 10/22 40', R: '00 06 36 45 44 33 03/23 40', S: '45 36 16 05 04 13 33 42 41 30 10 01', T: '06 46/26 20', U: '06 01 10 30 41 46',
  V: '06 20 46', W: '06 10 23 30 46', X: '00 46/06 40', Y: '06 23 46/23 20', Z: '06 46 00 40', '-': '13 33', '·': '22 23', '.': '20 21', '–': '03 43',
};

export function crearTaller() {
  const materiales = new Map();
  function materialDe(clase, color) {
    const k = clase + color; let m = materiales.get(k);
    if (!m) { m = new THREE.MeshStandardMaterial({color, roughness: clase === 'vidrio' ? .25 : clase === 'metal' ? .5 : .88, side: clase === 'hoja' ? THREE.DoubleSide : THREE.FrontSide}); m.name = clase + '_' + color.slice(1); materiales.set(k, m); }
    return m;
  }
  // Esfera facetada con vértices compartidos (42 o 12): seis veces menos datos en el GLB que la geometría suelta de three.
  const esferaDe = detalle => { const p = new THREE.IcosahedronGeometry(1, detalle).attributes.position, v = [], i = [], m = new Map(); for (let k = 0; k < p.count; k++) { const q = [p.getX(k), p.getY(k), p.getZ(k)], c = q.map(n => n.toFixed(3)).join(); if (!m.has(c)) { m.set(c, v.length); v.push(q); } i.push(m.get(c)); } return {v, i}; };
  const esferas = [esferaDe(0), esferaDe(1)];
  const estorbos = [];

  /** datos: {evidencia: 'documentada' | 'observada' | 'ilustrativa', fuente: texto}. */
  function zona(numero, nombre, padre, datos = {}) {
    const grupo = new THREE.Group(); grupo.name = 'Zona50_' + numero + '_' + nombre; padre.add(grupo);
    const cubos = new Map(), cuenta = {}, M = new THREE.Matrix4(), L = new THREE.Matrix4(), T = new THREE.Matrix4(), N = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), n = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1);
    const cubo = (clase, color) => { const k = clase + '|' + color; let c = cubos.get(k); if (!c) cubos.set(k, c = {clase, color, pos: [], nor: [], idx: []}); return c; };
    const anotar = nombre => { cuenta[nombre] = (cuenta[nombre] || 0) + 1; };
    const colocar = (x, y, z, giros) => { const [rx = 0, ry = 0, rz = 0] = giros || []; e.set(rx, ry, rz, 'YXZ'); L.compose(v.set(x, y, z), q.setFromEuler(e), UNO); T.multiplyMatrices(M, L); N.getNormalMatrix(T); };
    const vert = (c, x, y, z, nx, ny, nz) => { v.set(x, y, z).applyMatrix4(T); n.set(nx, ny, nz).applyMatrix3(N).normalize(); c.pos.push(v.x, v.y, v.z); c.nor.push(n.x, n.y, n.z); };
    const estorbo = (w, h, d) => { // huella en planta de lo que ocupa la altura de una persona
      let y0 = Infinity, y1 = -Infinity; const p = [];
      for (const s of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const j of [-1, 1]) { v.set(s[0] * w / 2, j * h / 2, s[1] * d / 2).applyMatrix4(T); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); if (j < 0) p.push([v.x, v.z]); }
      if (y0 < 1.9 && y1 > .55) estorbos.push({zona: numero, p, y0, y1});
    };
    const z = {
      grupo, numero,
      /** Marco local: origen (x, y, z) y giro alrededor de y. */
      marco(x = 0, y = 0, zz = 0, giro = 0) { e.set(0, giro, 0); M.compose(v.set(x, y, zz), q.setFromEuler(e), UNO); return z; },
      marcoActual: () => M.clone(),
      /** Recorre un marco guardado x metros sobre su eje local. */
      correr(marco, x) { M.copy(marco).multiply(L.makeTranslation(x, 0, 0)); return z; },
      /** Marco sobre la arista a–b de una huella: x local a lo largo, z local hacia fuera. Devuelve el largo. */
      arista(a, b, haciaFuera) {
        let [p, r] = [a, b]; const nx = -(r[1] - p[1]), nz = r[0] - p[0];
        if (nx * haciaFuera[0] + nz * haciaFuera[1] < 0) [p, r] = [b, a];
        z.marco(p[0], 0, p[1], -Math.atan2(r[1] - p[1], r[0] - p[0]));
        return Math.hypot(r[0] - p[0], r[1] - p[1]);
      },
      caja(nombre, x, y, zz, w, h, d, clase, color, giros, abajo) {
        if (!(w > 0 && h > 0 && d > 0)) return z;
        colocar(x, y, zz, giros); const c = cubo(clase, color);
        CARAS.forEach(([nn, esq], i) => { if (i === 3 && !abajo && y - h / 2 < .7 && !giros?.[0] && !giros?.[2]) return; const k = c.pos.length / 3; for (const s of esq) vert(c, s[0] * w / 2, s[1] * h / 2, s[2] * d / 2, ...nn); c.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
        anotar(nombre); estorbo(w, h, d); return z;
      },
      /** Sólo la cara superior: juntas, bandas y pintura al ras. */
      losa(nombre, x, y, zz, w, d, clase, color, giro = 0) {
        colocar(x, y, zz, [0, giro, 0]); const c = cubo(clase, color), k = c.pos.length / 3;
        for (const s of CARAS[2][1]) vert(c, s[0] * w / 2, 0, s[2] * d / 2, 0, 1, 0); c.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); anotar(nombre); return z;
      },
      /** Sólo la cara que mira a +z: juntas y rótulos al ras de un muro. */
      lamina(nombre, x, y, zz, w, h, clase, color, giros) {
        colocar(x, y, zz, giros); const c = cubo(clase, color), k = c.pos.length / 3;
        for (const s of CARAS[4][1]) vert(c, s[0] * w / 2, s[1] * h / 2, 0, 0, 0, 1); c.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); anotar(nombre); return z;
      },
      cilindro(nombre, x, y, zz, r0, r1, h, clase, color, lados = 8, giros) { // r0 arriba, r1 abajo
        colocar(x, y, zz, giros); const c = cubo(clase, color), m = Math.atan2(r1 - r0, h), cy = Math.sin(m), cr = Math.cos(m);
        for (let i = 0; i < lados; i++) { const a = i / lados * 6.28319, b = (i + 1) / lados * 6.28319, k = c.pos.length / 3;
          vert(c, r1 * Math.cos(a), -h / 2, r1 * Math.sin(a), cr * Math.cos(a), cy, cr * Math.sin(a)); vert(c, r0 * Math.cos(a), h / 2, r0 * Math.sin(a), cr * Math.cos(a), cy, cr * Math.sin(a));
          vert(c, r0 * Math.cos(b), h / 2, r0 * Math.sin(b), cr * Math.cos(b), cy, cr * Math.sin(b)); vert(c, r1 * Math.cos(b), -h / 2, r1 * Math.sin(b), cr * Math.cos(b), cy, cr * Math.sin(b)); c.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
        if (r0 > .03) { const k = c.pos.length / 3; vert(c, 0, h / 2, 0, 0, 1, 0); for (let i = 0; i <= lados; i++) { const a = i / lados * 6.28319; vert(c, r0 * Math.cos(a), h / 2, r0 * Math.sin(a), 0, 1, 0); } for (let i = 0; i < lados; i++) c.idx.push(k, k + 2 + i, k + 1 + i); }
        anotar(nombre); estorbo(r1 * 1.8, h, r1 * 1.8); return z;
      },
      /** Bola de follaje, piedra o globo. */
      bola(nombre, x, y, zz, rx, ry, rz, clase, color, semilla = 0) {
        colocar(x, y, zz, [0, semilla * 1.7, 0]); const c = cubo(clase, color), k = c.pos.length / 3, {v: puntos, i: caras} = esferas[Math.max(rx, ry, rz) < .3 ? 0 : 1];
        for (const [px, py, pz] of puntos) { const f = clase === 'follaje' ? .86 + .28 * Math.abs(Math.sin(px * 7.1 + py * 5.3 + pz * 9.7 + semilla)) : 1; vert(c, px * rx * f, py * ry * f, pz * rz * f, px, py, pz); } for (const j of caras) c.idx.push(k + j);
        anotar(nombre); estorbo(rx * 1.6, ry * 1.6, rz * 1.6); return z;
      },
      /** Polígono horizontal en coordenadas del marco: [[x, z]…]. */
      poligono(nombre, puntos, y, clase, color) {
        T.copy(M); N.getNormalMatrix(T); const c = cubo(clase, color), k = c.pos.length / 3, tri = THREE.ShapeUtils.triangulateShape(puntos.map(p => new THREE.Vector2(p[0], -p[1])), []);
        for (const p of puntos) vert(c, p[0], y, p[1], 0, 1, 0);
        for (const t of tri) { const [a, b, d] = t.map(i => puntos[i]), s = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); s < 0 ? c.idx.push(k + t[0], k + t[1], k + t[2]) : c.idx.push(k + t[0], k + t[2], k + t[1]); }
        anotar(nombre); return z;
      },
      /** Cara plana en el espacio (rampas, taludes, muros): [[x, y, z]…] convexa; `hacia` orienta la normal. */
      cara(nombre, puntos, clase, color, hacia = [0, 1, 0]) {
        T.copy(M); N.getNormalMatrix(T); const c = cubo(clase, color), k = c.pos.length / 3, [a, b, d] = puntos, u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(), al = u.x * hacia[0] + u.y * hacia[1] + u.z * hacia[2] < 0; if (al) u.negate();
        for (const p of puntos) vert(c, ...p, u.x, u.y, u.z); for (let i = 2; i < puntos.length; i++) al ? c.idx.push(k, k + i, k + i - 1) : c.idx.push(k, k + i - 1, k + i); anotar(nombre); return z;
      },
      /** Triángulo de dos caras (hojas de maguey, frondas). */
      hoja(nombre, a, b, d, color) {
        T.copy(M); N.getNormalMatrix(T); const c = cubo('hoja', color), k = c.pos.length / 3; const u = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), w = new THREE.Vector3(...d).sub(new THREE.Vector3(...a)); u.cross(w).normalize(); if (u.y < 0) u.negate();
        for (const p of [a, b, d]) vert(c, ...p, u.x, u.y, u.z); c.idx.push(k, k + 1, k + 2); anotar(nombre); return z;
      },
      /** Rótulo de trazos planos mirando a +z, centrado en x; alto = altura de la letra. */
      texto(nombre, cadena, x, y, zz, alto, clase, color, giros, grueso = .7) {
        colocar(x, y, zz, giros); const c = cubo(clase, color), u = alto / 6, paso = 5.6, ancho = (cadena.length - 1) * paso + 4;
        [...cadena].forEach((letra, i) => { const base = letra.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), t = TRAZOS[letra] || TRAZOS[base]; if (!t) return;
          for (const trazo of t.split('/')) { const p = trazo.split(' ').map(s => [(i * paso + +s[0] - ancho / 2) * u, (+s[1] - 3) * u]);
            for (let j = 1; j < p.length; j++) { const [ax, ay] = p[j - 1], [bx, by] = p[j], l = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / l * u * grueso / 2, dy = (by - ay) / l * u * grueso / 2, k = c.pos.length / 3;
              vert(c, ax - dx + dy, ay - dy - dx, 0, 0, 0, 1); vert(c, bx + dx + dy, by + dy - dx, 0, 0, 0, 1); vert(c, bx + dx - dy, by + dy + dx, 0, 0, 0, 1); vert(c, ax - dx - dy, ay - dy + dx, 0, 0, 0, 1); c.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); } } });
        anotar(nombre); return z;
      },
      /** Evita que alguien camine o se plante un árbol donde no se dibujó un volumen (p. ej. una mesa ya existente). */
      reservar(x, zz, r) { v.set(x, 0, zz).applyMatrix4(M); reservas.push([v.x, v.z, r]); return z; },
      cerrar() {
        for (const c of cubos.values()) {
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.nor, 3)); g.setIndex(c.idx);
          const m = new THREE.Mesh(g, materialDe(c.clase, c.color)); m.name = 'Z' + numero + '_' + c.clase + '_' + c.color.slice(1); m.castShadow = c.clase !== 'suelo' && c.clase !== 'pasto'; m.receiveShadow = true; grupo.add(m);
        }
        grupo.userData = {zona: +numero, aproximado: true, evidencia: datos.evidencia || 'ilustrativa', fuente: datos.fuente || '', piezas: cuenta};
        return grupo;
      },
    };
    return z;
  }
  const reservas = [];
  return {zona, estorbos, reservas};
}
