// entorno-metro.js · Lo que se ve al caminar de ESCOM al Metro Politécnico: CIC, CIDETEC, gasolinera, agencias y construcciones vecinas. Sólo en la vista.
// Huellas: Overture Maps (calles-escom.js). Alturas, colores y equipo ilustrativos; los negocios van con nombre genérico y sin marcas.
import * as THREE from 'three';
import {ENTORNO, CAMINO} from 'calles-escom';
import {curva, EJE} from 'trazo-calles';
import {dibujarCIC, dibujarEstacionamiento, dibujarAndador, TECHUMBRES} from 'cic-escom';

const MUROS = {cic: '#d9d4c6', cidetec: '#cfcabb', cendi: '#c98f63', agencia: '#eceae4', gasolinera: '#f1efe9'}, NAVES = ['#b9b4a9', '#a8a49b', '#c4bfb2', '#9d8f84', '#b3aca0'], CASAS = ['#cbbfa9', '#b9ab97', '#d3cbbb', '#bfa58c', '#a9a69c'], TECHOS = ['#8d8a84', '#a39e94', '#7e4b40', '#c9c6be', '#98928a'];

class Malla {
  constructor() { this.pos = []; this.col = []; this.c = new THREE.Color(); }
  tri(a, b, d, tono) { this.c.set(tono); this.pos.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) this.col.push(this.c.r, this.c.g, this.c.b); }
  cuad(a, b, c, d, tono) { this.tri(a, b, c, tono); this.tri(a, c, d, tono); }
  /** Prisma con la base en un polígono X/Z; se orienta solo. */
  prisma(p, y0, y1, muro, techo) {
    const s = p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0), q = s > 0 ? [...p].reverse() : p;
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; this.cuad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], muro); });
    const v = q.map(a => new THREE.Vector2(a[0], a[1])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = [q[i], q[j], q[k]], arriba = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; const h = n => [n[0], y1, n[1]]; if (arriba) this.tri(h(a), h(b), h(c), techo); else this.tri(h(a), h(c), h(b), techo); }
  }
  caja(x, z, ux, uz, l, w, y0, y1, muro, techo = muro) { const e = (a, b) => [x + ux * a - uz * b, z + uz * a + ux * b]; this.prisma([e(-l / 2, -w / 2), e(l / 2, -w / 2), e(l / 2, w / 2), e(-l / 2, w / 2)], y0, y1, muro, techo); }
  /** Bandas de ventanas por piso en los muros de más de 5 m. */
  ventanas(p, pisos, h, tono) {
    const s = p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0), q = s > 0 ? [...p].reverse() : p;
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 5) return; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * .06, u[0] * .06], k = Math.max(1, Math.round(l / 5.4)), e = l / k;
      for (let j = 0; j < pisos; j++) for (let m = 0; m < k; m++) { const [s0, s1] = [m * e + .55, (m + 1) * e - .55], P = (t, y) => [a[0] + u[0] * t + n[0], y, a[1] + u[1] * t + n[1]], y0 = j * h + 1.15, y1 = j * h + 2.75; this.cuad(P(s0, y0), P(s1, y0), P(s1, y1), P(s0, y1), tono); } });
  }
  malla(nombre, material) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.name = nombre; m.receiveShadow = true; return m; }
}

function letrero(texto, fondo, tinta, ancho, alto) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * alto / ancho); const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${Math.round(c.height * .62)}px sans-serif`; x.fillText(texto, 512, c.height * .53, 960);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({map: t, side: THREE.DoubleSide}));
}

/** Señal redonda de dos renglones. */
function disco(a, b) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f1f0ea'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill(); x.fillStyle = '#23303a'; x.textAlign = 'center'; x.font = 'bold 74px sans-serif'; x.fillText(a, 256, 200); x.font = 'bold 112px sans-serif'; x.fillText(b, 256, 320);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.CircleGeometry(.95, 28), new THREE.MeshStandardMaterial({map: t, roughness: .7}));
}

/** Rótulos para el visor: [texto, x, altura, z]. */
export const ROTULOS_METRO = [['Andador al Metro', -168, 5, 139], ['CIC', -92, 14.5, 172], ['CIDETEC', -16, 14, 194], ['Gasolinera', -257, 9, 277], ['Agencias de autos', -214, 12, 347], ['Metro Politécnico', -257, 13, 456]];

export function crearEntornoMetro() {
  const grupo = new THREE.Group(); grupo.name = 'Entorno_del_Metro'; grupo.userData = {aproximado: true, fuente: 'Huellas de Overture Maps (OSM y Microsoft, ODbL 1.0; Google Open Buildings, CC BY 4.0). Alturas y equipo ilustrativos.'};
  const M = new Malla(), vidrio = new Malla(), lamina = new Malla(), material = new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: .9});
  // Suelos: jardines del CIC y del centro infantil, patio de la gasolinera y camellón de las agencias.
  const suelo = (p, y, tono) => { const v = p.map(a => new THREE.Vector2(...a)); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = [p[i], p[j], p[k]], h = n => [n[0], y, n[1]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) M.tri(h(a), h(b), h(c), tono); else M.tri(h(a), h(c), h(b), tono); } };
  suelo([[25, 183], [-3.5, 165.5], [-107, 118], [-121, 145], [-164, 231], [-172, 238], [-190, 226], [-214, 262], [-38.7, 337.4], [-16, 291], [12, 232]], -.12, '#7f8f63');
  suelo([[-128, 110], [-133, 105], [-137, 106], [-173, 186], [-190, 219], [-168, 227]], -.12, '#7f8f63');
  suelo([[-285, 252], [-246, 236], [-236, 262], [-229, 262], [-262, 316], [-272, 288]], .03, '#a9a69e');
  ENTORNO.forEach((e, n) => {
    const {tipo, alto: h, puntos: p} = e;
    if (tipo === 'gasolinera') { // Techumbre sobre columnas con bombas; banda azul sin logotipo.
      M.prisma(p, h - .9, h, '#2456a6', '#e9e7e1'); const c = [0, 1].map(j => p.reduce((s, q) => s + q[j], 0) / p.length), pares = p.length > 6 ? [[-261.5, 268.8], [-257.8, 277.8], [-254.4, 286.6]] : [c];
      for (const [x, z] of pares) { M.caja(x, z, .93, .37, 6.4, 1.3, .03, .2, '#d8c35a', '#cfccc2'); for (const d of [-2, 2]) { M.caja(x + .93 * d, z + .37 * d, .93, .37, .4, .4, .2, h - .9, '#e8e6e0'); M.caja(x + .93 * d * .35, z + .37 * d * .35, .93, .37, .9, .6, .2, 1.95, '#3b4046', '#2456a6'); } } return; }
    if (TECHUMBRES.has(e.id)) return;
    if (tipo === 'cic') { dibujarCIC({M, V: vidrio, grupo, p}); return; }
    const muro = MUROS[tipo] ?? (tipo === 'nave' ? NAVES : CASAS)[n % 5]; M.prisma(p, -.4, h, muro, tipo === 'cic' || tipo === 'cidetec' ? '#a9a59b' : tipo === 'cendi' ? '#9a5f45' : TECHOS[(n * 3 + 1) % 5]);
    if (tipo === 'cic' || tipo === 'cidetec' || tipo === 'cendi') M.ventanas(p, Math.round(h / 3.4), 3.4, '#33434d'); else if (tipo === 'casa' && h > 4) M.ventanas(p, 1, 3.4, '#3f4a50');
    if (tipo === 'agencia') { const f = 1.0; M.prisma(p, h, h + f, '#5d6468', '#8d9194'); M.ventanas(p.map(q => q), 1, 3.6, '#24323b'); }
  });
  // Isleta de Cerrada Venus con palmas y bolardos, vista a pie de calle.
  for (let k = 0; k < 7; k++) M.caja(-258.5 + k * .95, 317.5 + k * 1.15, 1, 0, .2, .2, 0, .85, '#54595c');
  // Barda baja de la zona del IPN junto al andador, y portón abierto por donde pasa la gente.
  const andador = curva(CAMINO.andador), s0 = andador.cerca(-190, 187), sP = andador.largo;
  for (const l of [-1, 1]) { const p = andador.en(sP - .3, l * 2.1); M.caja(p[0], p[1], 1, 0, .55, .55, 0, 2.9, '#8a3340', '#c9c4b7'); }
  // El techo empieza en la entrada suroeste del predio: de ahí al oriente no hay andador techado (Gabriel y tomas con dron).
  const sA = andador.cerca(-114.9, 103.4);
  // Antes del portón, barda blanca de un lado y cactos del otro; el resto va bajo techo.
  const sT = sP - 17, isletas = dibujarEstacionamiento({M, grupo, andador}); dibujarAndador({M, T: lamina, andador, s0: sA, s1: sT});
  for (let s = sT; s < sP - 1; s += 3) { const p = andador.en(s + 1.5, 2.3); M.caja(p[0], p[1], p[2], p[3], 3, .2, -.1, 2.3, '#e4e1d8', '#b9b5aa'); }
  for (let k = 0; k < 6; k++) { const p = andador.en(sT + 2.5 + k * 2.1, -2.5), h = [3.6, 2.2, 2.9, 1.6, 3.2, 2][k]; for (const [a, b, e] of [[0, 0, 1], [.32, .1, .7], [-.25, .25, .55]]) M.caja(p[0] + a, p[1] + b, p[2], p[3], .24, .24, 0, h * e, '#5d8455', '#6c9562'); M.caja(p[0], p[1], p[2], p[3], 1.9, 1, -.1, .5, '#4f7a45', '#5f8a4c'); }
  // Señal redonda del sendero, en dos postes con luminaria solar.
  for (const l of [-.55, .55]) M.caja(-256.2 + l * .7, 322.4 + l * .7, 1, 0, .1, .1, 0, 4.6, '#c9cdcb'); M.caja(-256.2, 322.4, .707, .707, 1.5, .6, 0, .75, '#a8a397'); M.caja(-256.2, 322.4, .707, .707, 2.2, .5, 5.3, 5.4, '#2c3a4a'); M.caja(-256.2, 322.4, 1, 0, .1, .1, 4.4, 5.3, '#c9cdcb');
  const malla = M.malla('Entorno_construcciones', material); malla.castShadow = false; grupo.add(malla);
  const cristal = vidrio.malla('Entorno_vidrio_CIC', new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: .16, metalness: .25})); grupo.add(cristal);
  const techo = lamina.malla('Entorno_techo_andador', new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, transparent: true, opacity: .42, roughness: .6, emissive: '#6f6a58', emissiveIntensity: .55, side: THREE.DoubleSide, depthWrite: false})); techo.receiveShadow = false; grupo.add(techo);
  const pon = (m, x, y, z, giro) => { m.position.set(x, y, z); m.rotation.y = giro; grupo.add(m); };
  // Letreros genéricos, de cara al Eje Central.
  const eje = Math.atan2(-.94, .34); pon(letrero('GASOLINERA', '#2456a6', '#ffffff', 9, .8), -264.9, 4.95, 276.9, eje); pon(letrero('AGENCIA DE AUTOS', '#5d6468', '#ffffff', 13, 1.1), -232.6, 6.6, 375.6, eje); pon(letrero('SERVICIO', '#5d6468', '#ffffff', 6, .9), -248.6, 6.6, 331.2, eje);
  for (const l of [1, -1]) pon(disco('SENDERO', 'ESCOM'), -256.2 + l * .06, 4, 322.4 - l * .06, -Math.PI / 4 + (l > 0 ? Math.PI / 2 + Math.PI / 2 : 0));
  pon(letrero('METRO  →', '#e2a51c', '#14161a', 2.6, .5), -119.3, 2.9, 101.4, Math.atan2(-.42, -.9)); M.pos.length = 0;
  // Arbolado del andador y del camellón del Eje Central: ilustrativo.
  const lugares = [], libre = (x, z, r) => !ENTORNO.some(e => { let v = false; const l = e.puntos; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { if ((l[i][1] > z) !== (l[j][1] > z) && x < (l[j][0] - l[i][0]) * (z - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) v = !v; const dx = l[j][0] - l[i][0], dz = l[j][1] - l[i][1], t = Math.max(0, Math.min(1, ((x - l[i][0]) * dx + (z - l[i][1]) * dz) / (dx * dx + dz * dz))); if (Math.hypot(x - l[i][0] - t * dx, z - l[i][1] - t * dz) < r) return true; } return v; });
  for (let s = sA + 8, k = 0; s < sP - 6; s += 9.5, k++) { const p = andador.en(s, 5.2 + (k % 3) * .5); if (libre(p[0], p[1], 2.4) && EJE.corredor && distancia(EJE.corredor, p) > 5) lugares.push([p[0], p[1], 1 + (k * 7 % 5) * .09]); }
  for (let s = 10, k = 0; s < EJE.cardenasSur.largo - 10; s += 10, k++) for (const d of k % 2 ? [-11.5] : [-11, 13]) { const p = EJE.cardenasSur.en(s, d); if (libre(p[0], p[1], 3) && Math.hypot(p[0] + 300, p[1] - 497) > 14) lugares.push([p[0], p[1], 1.1 + (k * 5 % 4) * .12]); }
  for (const [x, z] of [[-60, 212], [-40, 226], [-30, 240], ...isletas.map(q => q.slice(0, 2)), [-120, 262], [-132, 275], [-45, 280], [-20, 232], [-55, 312]]) if (libre(x, z, 3)) lugares.push([x, z, 1.15]);
  const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(.16, .24, 3.4, 6), new THREE.MeshStandardMaterial({color: '#6f5c49', roughness: 1}), lugares.length), copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.5, 1), new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1, flatShading: true}), lugares.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  tronco.name = 'Entorno_troncos'; copa.name = 'Entorno_copas'; lugares.forEach(([x, z, e], i) => { tronco.setMatrixAt(i, m.compose(new THREE.Vector3(x, 1.6, z), q.identity(), new THREE.Vector3(e, e, e))); copa.setMatrixAt(i, m.compose(new THREE.Vector3(x, 4.7 * e, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.7), new THREE.Vector3(e * 1.05, e * 1.2, e))); copa.setColorAt(i, c.set(['#4f7a45', '#5b8650', '#446c40', '#668c55'][i % 4])); }); copa.receiveShadow = true; grupo.add(tronco, copa);
  // Palmas de la isleta.
  const P = new Malla(); for (const [x, z] of [[-259.5, 312.5], [-257, 309.5], [-261, 309]]) { P.caja(x, z, 1, 0, .4, .4, 0, 2.6, '#7a6852'); for (let k = 0; k < 9; k++) { const a = k * .698, u = [Math.cos(a), Math.sin(a)], w = [-u[1] * .35, u[0] * .35]; P.cuad([x + w[0], 2.6, z + w[1]], [x - w[0], 2.6, z - w[1]], [x + u[0] * 1.5 - w[0], 3.5, z + u[1] * 1.5 - w[1]], [x + u[0] * 1.5 + w[0], 3.5, z + u[1] * 1.5 + w[1]], '#5f8a48'); P.tri([x + u[0] * 1.5 + w[0], 3.5, z + u[1] * 1.5 + w[1]], [x + u[0] * 1.5 - w[0], 3.5, z + u[1] * 1.5 - w[1]], [x + u[0] * 2.6, 2.7, z + u[1] * 2.6], '#5f8a48'); } }
  grupo.add(P.malla('Entorno_palmas', new THREE.MeshStandardMaterial({color: '#ffffff', vertexColors: true, roughness: 1, side: THREE.DoubleSide})));
  return grupo;
}
function distancia(eje, p) { const q = eje.en(eje.cerca(p[0], p[1])); return Math.hypot(q[0] - p[0], q[1] - p[1]); }

/** Línea del recorrido: cinta sobre el piso con flechas. puntos: [[x, z]…]. */
export function dibujarRuta(puntos) {
  const c = curva(puntos), M = new Malla(), y = .62, n = Math.ceil(c.largo / 2);
  for (let k = 0; k < n; k++) { const [a, b] = [c.largo * k / n, c.largo * (k + 1) / n], P = (s, d) => { const q = c.en(s, d); return [q[0], y, q[1]]; }; M.cuad(P(a, -.9), P(a, .9), P(b, .9), P(b, -.9), '#0072b2'); }
  for (let s = 6; s < c.largo - 3; s += 9) { const P = (t, d) => { const q = c.en(s + t, d); return [q[0], y + .03, q[1]]; }; M.tri(P(0, -.65), P(0, .65), P(1.8, 0), '#ffffff'); }
  const m = M.malla('Ruta_al_Metro', new THREE.MeshBasicMaterial({color: '#ffffff', vertexColors: true, side: THREE.DoubleSide, toneMapped: false})); m.receiveShadow = false; m.userData.metros = c.largo; return m;
}
