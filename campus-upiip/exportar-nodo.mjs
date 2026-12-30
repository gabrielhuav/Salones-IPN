// Exporta los GLB y los planos 2D, y dibuja capturas, sin abrir un navegador. Parte de campus-upiih/exportar-nodo.mjs.
// Necesita dos paquetes de npm que no se versionan: gl (WebGL por software) y @napi-rs/canvas. Instálalos fuera del repositorio
// e indica su carpeta en UPIIP_NODO. En Linux sin pantalla se ejecuta con xvfb-run.
//   UPIIP_NODO=/carpeta xvfb-run -a node campus-upiip/exportar-nodo.mjs                                   GLB y PNG
//   UPIIP_NODO=/carpeta xvfb-run -a node campus-upiip/exportar-nodo.mjs capturas <salida> <vistas.json>   capturas
// Con navegador: node campus-upiip/servidor.mjs y, en la consola del visor, upiip.glb(true) y upiip.planoPng(true).
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), pedir = createRequire(path.join(process.env.UPIIP_NODO || aqui, 'x.js'));
const crearGL = pedir('gl'), {createCanvas, loadImage} = pedir('@napi-rs/canvas');
const mapa = JSON.parse((await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (nombre, ctx, sig) => (mapa[nombre] ? {url: pathToFileURL(path.resolve(aqui, mapa[nombre])).href, format: 'module', shortCircuit: true} : sig(nombre, ctx))});

// Lo mínimo del navegador que piden three.js y el exportador.
globalThis.HTMLCanvasElement = createCanvas(1, 1).constructor; globalThis.HTMLImageElement = class {}; globalThis.ImageBitmap = class {};
const lienzo = () => { const c = createCanvas(300, 150); c.style = {}; Object.defineProperty(c, 'data', {value: undefined}); c.addEventListener = () => {}; c.toBlob = (f, tipo = 'image/png') => f(new Blob([c.toBuffer(tipo)], {type: tipo})); return c; };
globalThis.document = {createElement: lienzo, createElementNS: lienzo};
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = `data:${b.type};base64,` + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };

const THREE = await import('three'), {GLTFExporter} = await import('exporter'), E = await import('escena'), {PLANO, PREDIO} = await import('trazo');
const J = async n => JSON.parse(await fs.readFile(path.join(aqui, n), 'utf8')), vegetacion = await J('vegetacion.json');

function crearRenderer(w, h) {
  const gl = crearGL(w, h, {antialias: true, preserveDrawingBuffer: true, alpha: true, stencil: false});
  if (!gl) throw Error('No hay WebGL: ejecuta con xvfb-run.');
  // headless-gl sólo recibe arreglos de bytes: los lienzos se convierten antes de subirlos.
  const subir = gl.texImage2D.bind(gl), pixel = gl.pixelStorei.bind(gl); let voltear = false;
  gl.pixelStorei = (p, v) => { if (p === gl.UNPACK_FLIP_Y_WEBGL) voltear = !!v; else pixel(p, v); };
  gl.texImage2D = (...a) => {
    if (a.length !== 6 || !a[5]?.getContext) return subir(...a);
    const {width: W, height: H} = a[5], d = a[5].getContext('2d').getImageData(0, 0, W, H).data, b = new Uint8Array(d.length);
    for (let y = 0; y < H; y++) b.set(d.subarray(y * W * 4, (y + 1) * W * 4), (voltear ? H - 1 - y : y) * W * 4);
    return subir(a[0], a[1], a[2], W, H, 0, a[3], a[4], b);
  };
  const canvas = {width: w, height: h, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl};
  const r = new THREE.WebGLRenderer({canvas, context: gl, antialias: true, alpha: true, preserveDrawingBuffer: true});
  r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  return {r, gl};
}
/** Lee el búfer y lo reduce `f` veces promediando, para suavizar los bordes. */
function leer(gl, w, h, f) {
  const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const W = w / f, H = h / f, c = createCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), n = f * f;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < f; q++) for (let p = 0; p < f; p++) { const k = ((h - 1 - (j * f + q)) * w + i * f + p) * 4, al = px[k + 3]; r += px[k] * al; g += px[k + 1] * al; b += px[k + 2] * al; a += al; } const o = (j * W + i) * 4; if (a) { im.data[o] = r / a; im.data[o + 1] = g / a; im.data[o + 2] = b / a; } im.data[o + 3] = a / n; }
  x.putImageData(im, 0, 0); return c;
}
function escenaBase(...grupos) {
  const s = new THREE.Scene(), hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25), sol = new THREE.DirectionalLight('#fff4e0', 2.1), c = [(PLANO.xMin + PLANO.xMax) / 2, (PLANO.zMin + PLANO.zMax) / 2];
  sol.target.position.set(c[0], 0, c[1]); sol.position.set(c[0] + 230, 330, c[1] + 120); sol.castShadow = true; sol.shadow.mapSize.set(8192, 8192); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.12;
  Object.assign(sol.shadow.camera, {left: -330, right: 330, top: 330, bottom: -330, near: 1, far: 1200}); s.add(...grupos, hemi, sol, sol.target); return {s, hemi, sol};
}
const cenital = ([x0, x1, z0, z1]) => { const c = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 2500); c.position.set(0, 1000, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0); return c; };

/** Une vértices iguales y descarta las UV sin textura. */
function aligerar(g, conUv) {
  if (g.index) return g;
  const p = g.getAttribute('position').array, n = g.getAttribute('normal').array, u = g.getAttribute('uv')?.array, ya = new Map(), P = [], N = [], U = [], idx = [];
  for (let i = 0; i < p.length / 3; i++) { const v = [0, 1, 2].map(k => Math.round(p[i * 3 + k] * 1000) / 1000), k = v.join() + '|' + [0, 1, 2].map(q => Math.round(n[i * 3 + q] * 100)).join(); let j = ya.get(k); if (j === undefined) { j = P.length / 3; ya.set(k, j); P.push(...v); N.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); if (conUv) U.push(u[i * 2], u[i * 2 + 1]); } idx.push(j); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (conUv) r.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); r.setIndex(idx); return r;
}

async function exportar() {
  const mundo = E.construirMundo(vegetacion), marca = mundo.getObjectByName('Marca_copyright_modelo'), {xMin, xMax, zMin, zMax, pxPorMetro: k} = PLANO, W = (xMax - xMin) * k, H = (zMax - zMin) * k;
  const {s} = escenaBase(mundo);
  for (const [conMarca, sufijo] of [[true, ''], [false, '_sin_marca']]) {
    marca.visible = conMarca; const f = 2, {r, gl} = crearRenderer(W * f, H * f); r.toneMappingExposure = 1.15; r.setClearColor(0, 0); r.render(s, cenital([xMin, xMax, zMin, zMax]));
    const c = leer(gl, W * f, H * f, f), x = c.getContext('2d');
    if (conMarca) { const t = 'copyright @gabrielhuav'; x.font = '600 20px sans-serif'; const a = x.measureText(t).width + 16; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(W - a - 8, H - 38, a, 30); x.fillStyle = '#741d3c'; x.textBaseline = 'middle'; x.fillText(t, W - a, H - 23); }
    await fs.writeFile(path.join(aqui, `plano_2d${sufijo}.png`), c.toBuffer('image/png')); console.log(`plano_2d${sufijo}.png`, W, '×', H); gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
  // Copas ligeras para el GLB, con el color por vértice en bytes, igual que en app.js.
  mundo.remove(mundo.getObjectByName('Arbolado')); const ligero = E.arbolado(vegetacion, true); mundo.add(ligero);
  ligero.traverse(o => { const c = o.geometry?.getAttribute('color'); if (c) { const b = new Uint8Array(c.count * 4); for (let i = 0; i < c.count; i++) b.set([c.getX(i), c.getY(i), c.getZ(i), 1].map(v => Math.round(Math.min(1, v) * 255)), i * 4); o.geometry.setAttribute('color', new THREE.BufferAttribute(b, 4, true)); } });
  mundo.traverse(o => { if (o.isMesh) o.geometry = aligerar(o.geometry, !!o.material.map); });
  for (const [conMarca, sufijo] of [[true, ''], [false, '_sin_marca']]) { marca.visible = conMarca; const b = Buffer.from(await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true})); await fs.writeFile(path.join(aqui, `UPIIP_Palenque_IPN${sufijo}.glb`), b); console.log(`UPIIP_Palenque_IPN${sufijo}.glb`, (b.length / 1e6).toFixed(2), 'MB'); }
}

const TINTE = {dato: '#4f9d76', aproximado: '#e0912b', ilustrativo: '#7d8796'};
async function capturas(salida, archivo) {
  const vistas = JSON.parse(await fs.readFile(archivo, 'utf8')), {zonas} = await J('zonas.json'), mundo = E.construirMundo(vegetacion), ilustrativo = E.construirIlustrativo(), contexto = E.construirContexto();
  mundo.getObjectByName('Marca_copyright_modelo').visible = false; await fs.mkdir(salida, {recursive: true});
  const {s, hemi, sol} = escenaBase(mundo, ilustrativo, contexto); hemi.color.set('#dfeaf6'); hemi.groundColor.set('#a59a80'); hemi.intensity = 1.35; sol.intensity = 2.6; s.background = new THREE.Color('#bcd4e8'); s.fog = new THREE.Fog('#cfdde8', 380, 1100);
  const propios = new Map();
  for (const v of vistas) {
    const [w, h] = v.tamano ?? [1600, 900], f = 2, {r, gl} = crearRenderer(w * f, h * f); r.toneMappingExposure = v.noche ? 1.1 : 0.85; hemi.intensity = v.noche ? 0.3 : 1.35; sol.intensity = v.noche ? 0.2 : 2.6; s.background.set(v.noche ? '#1b2536' : '#bcd4e8'); s.fog.color.set(v.noche ? '#1b2536' : '#cfdde8'); ilustrativo.visible = v.ilustrativo !== false; contexto.visible = v.contexto !== false; s.fog.far = v.planta ? 9000 : 1100; s.fog.near = v.planta ? 8000 : 380;
    for (const g of [mundo, ilustrativo]) g.traverse(o => { if (!o.isMesh || o.material.map) return; if (v.certeza) { let p = o; while (p && !p.userData.precision) p = p.parent; if (!p) return; propios.set(o, o.material); o.material = new THREE.MeshStandardMaterial({color: TINTE[p.userData.precision], roughness: 0.9, side: THREE.DoubleSide}); } else if (propios.has(o)) { o.material = propios.get(o); propios.delete(o); } });
    let cam; if (v.planta) cam = cenital(v.planta); else { cam = new THREE.PerspectiveCamera(v.fov ?? 40, w / h, 0.5, 4000); cam.position.set(...v.camara); cam.lookAt(...v.objetivo); }
    r.render(s, cam); const c = leer(gl, w * f, h * f, f), x = c.getContext('2d'), P = ([a, b], y = 0.3) => { const q = new THREE.Vector3(a, y, b).project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
    x.lineJoin = 'round';
    if (v.zonas) for (const z of zonas) {
      const sel = Array.isArray(v.zonas), esta = !sel || v.zonas.includes(z.id); if (!esta) continue;
      const p = z.contorno.map(q => P(q)); x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); x.lineWidth = sel ? 4 : 2.5; x.strokeStyle = sel ? '#e8a92c' : '#741d3c'; x.stroke();
      const [a, b] = P(z.centro, sel ? 1 : 0.3); x.font = `700 ${v.letra ?? 24}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6; x.strokeStyle = '#fffdf8'; x.strokeText(z.id, a, b); x.fillStyle = '#741d3c'; x.fillText(z.id, a, b);
    }
    x.font = '600 17px sans-serif'; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; const t = 'copyright @gabrielhuav', a = x.measureText(t).width + 16; x.fillStyle = 'rgba(255,253,248,.85)'; x.fillRect(w - a - 8, h - 36, a, 27); x.fillStyle = '#741d3c'; x.fillText(t, w - 16, h - 16);
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), c.toBuffer('image/jpeg', 90)); console.log(v.nombre, r.info.render.triangles, 'triángulos'); gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
}
const [orden, carpeta, archivo] = process.argv.slice(2);
if (orden === 'capturas') await capturas(path.resolve(carpeta), path.resolve(archivo)); else await exportar();
process.exit(0);
