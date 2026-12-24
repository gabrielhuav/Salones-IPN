// Exporta los GLB y los planos 2D, y dibuja capturas, sin abrir un navegador.
// Necesita dos paquetes de npm que no se versionan: gl (WebGL por software) y @napi-rs/canvas. Instálalos fuera del repositorio
// e indica su carpeta en UPIIH_NODO. En Linux sin pantalla se ejecuta con xvfb-run.
//   UPIIH_NODO=/ruta/con/node_modules xvfb-run -a node campus-upiih/exportar-nodo.mjs            GLB y PNG
//   … exportar-nodo.mjs capturas <carpeta> [nombre,nombre…]                                      capturas de vistas.json
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), escom = path.resolve(aqui, '../campus-escom');
const pedir = createRequire(path.join(process.env.UPIIH_NODO || aqui, 'x.js'));
const crearGL = pedir('gl'), {createCanvas, loadImage} = pedir('@napi-rs/canvas');

// Los módulos usan los mismos nombres que el importmap de index.html.
const mapa = JSON.parse((await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve: (nombre, ctx, sig) => (mapa[nombre] ? {url: pathToFileURL(path.resolve(aqui, mapa[nombre])).href, format: 'module', shortCircuit: true} : sig(nombre, ctx))});

// Lo mínimo del navegador que piden three.js, el exportador y los acabados.
globalThis.HTMLCanvasElement = createCanvas(1, 1).constructor; globalThis.HTMLImageElement = class {}; globalThis.ImageBitmap = class {};
globalThis.document = {createElement: t => { if (t !== 'canvas') throw Error('createElement ' + t); const c = createCanvas(300, 150); c.style = {}; Object.defineProperty(c, 'data', {value: undefined}); c.addEventListener = () => {}; c.toBlob = (f, tipo = 'image/png') => f(new Blob([c.toBuffer(tipo)], {type: tipo})); return c; },
  createElementNS: (_, t) => (t === 'img' ? new Imagen() : document.createElement(t))};
class Imagen { addEventListener(e, f) { (this.on ??= {})[e] = f; } removeEventListener() {} set src(u) { fs.readFile(u.startsWith('file:') ? fileURLToPath(u) : u).then(loadImage).then(i => { const c = createCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); this.on?.load?.call(c); }, e => this.on?.error?.call(this, e)); } }
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = `data:${b.type};base64,` + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };

const THREE = await import('three');
const {GLTFExporter} = await import('exporter');
const {construirMundo, materiales, COLOR_CERTEZA, COLOR_ENTORNO, rejillaZonas} = await import('modelo');
const {crearAcabado} = await import('acabado-planteles');
const maqueta = JSON.parse(await fs.readFile(path.join(aqui, 'maqueta.json'), 'utf8'));

export function crearRenderer(w, h) {
  const gl = crearGL(w, h, {antialias: true, preserveDrawingBuffer: true, alpha: true, stencil: false});
  if (!gl) throw Error('No hay WebGL: ejecuta con xvfb-run.');
  // headless-gl sólo recibe arreglos de bytes: los lienzos se convierten (y se voltean si hace falta) antes de subirlos.
  const subir = gl.texImage2D.bind(gl), pixel = gl.pixelStorei.bind(gl); let voltear = false;
  gl.pixelStorei = (p, v) => { if (p === gl.UNPACK_FLIP_Y_WEBGL) { voltear = !!v; return; } pixel(p, v); };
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
/** Lee el búfer y lo reduce `f` veces promediando (suavizado de bordes); devuelve un lienzo. */
function leer(gl, w, h, f) {
  const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const W = w / f, H = h / f, c = createCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), n = f * f;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < f; q++) for (let p = 0; p < f; p++) { const k = ((h - 1 - (j * f + q)) * w + i * f + p) * 4, al = px[k + 3]; r += px[k] * al; g += px[k + 1] * al; b += px[k + 2] * al; a += al; } const o = (j * W + i) * 4; if (a) { im.data[o] = r / a; im.data[o + 1] = g / a; im.data[o + 2] = b / a; } im.data[o + 3] = a / n; }
  x.putImageData(im, 0, 0); return c;
}
function escenaBase(mundo) {
  const s = new THREE.Scene(); s.add(mundo);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25), sol = new THREE.DirectionalLight('#fff4e0', 2.1);
  sol.position.set(-180, 320, -120); sol.castShadow = true; sol.shadow.mapSize.set(8192, 8192); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.12;
  const {xMin, xMax, zMin, zMax} = maqueta.unidad.plano, l = Math.max(xMax - xMin, zMax - zMin) * 0.62;
  sol.target.position.set((xMin + xMax) / 2, 0, (zMin + zMax) / 2); sol.position.add(sol.target.position); Object.assign(sol.shadow.camera, {left: -l, right: l, top: l, bottom: -l, near: 1, far: 900}); s.add(hemi, sol, sol.target);
  return {s, hemi, sol};
}

async function exportar() {
  const mundo = construirMundo(maqueta), marca = mundo.getObjectByName('Marca_copyright_modelo'), {xMin, xMax, zMin, zMax, pxPorMetro: k} = maqueta.unidad.plano, W = (xMax - xMin) * k, H = (zMax - zMin) * k;
  for (const [conMarca, sufijo] of [[true, ''], [false, '_sin_marca']]) {
    marca.visible = conMarca;
    const glb = Buffer.from(await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true}));
    const nombre = maqueta.unidad.glb.replace(/\.glb$/, sufijo + '.glb'); await fs.writeFile(path.join(aqui, nombre), glb);
    const {s} = escenaBase(mundo), f = 2, {r, gl} = crearRenderer(W * f, H * f);
    r.toneMappingExposure = 1.15; r.setClearColor(0, 0);
    const cam = new THREE.OrthographicCamera(xMin, xMax, -zMin, -zMax, 1, 2500); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); r.render(s, cam);
    const c = leer(gl, W * f, H * f, f), x = c.getContext('2d');
    if (conMarca) { const t = 'copyright @gabrielhuav'; x.font = '600 16px sans-serif'; const a = x.measureText(t).width + 12; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(W - a - 6, H - 32, a, 26); x.fillStyle = maqueta.unidad.acento; x.textBaseline = 'middle'; x.fillText(t, W - a, H - 19); }
    await fs.writeFile(path.join(aqui, `plano_2d${sufijo}.png`), c.toBuffer('image/png'));
    console.log(nombre, (glb.length / 1e6).toFixed(2), 'MB ·', `plano_2d${sufijo}.png`, W, '×', H);
    gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
}

async function capturas(salida, filtro) {
  const vistas = JSON.parse(await fs.readFile(path.join(aqui, 'vistas.json'), 'utf8')), mundo = construirMundo(maqueta);
  mundo.getObjectByName('Marca_copyright_modelo').visible = false;
  globalThis.TEXTURAS_RUTA = path.join(escom, 'texturas') + path.sep;
  await fs.mkdir(salida, {recursive: true});
  const {s, hemi, sol} = escenaBase(mundo), acabado = crearAcabado({scene: s}); acabado.entorno.material.color.set(COLOR_ENTORNO);
  for (const m of materiales()) { m.extensions = {derivatives: true}; acabado.vestir(m, m.userData.clase); }
  await new Promise(l => setTimeout(l, 1500));
  sol.position.copy(sol.target.position).add(new THREE.Vector3(-210, 250, 190)); sol.intensity = 2.9; hemi.intensity = 1.35; hemi.color.set('#dfeaf6'); hemi.groundColor.set('#a59a80');
  s.background = new THREE.Color('#bcd4e8'); s.fog = new THREE.Fog('#cfdde8', 500, 1900);
  const rej = rejillaZonas(maqueta); rej.visible = false; s.add(rej);
  const originales = new Map();
  for (const v of vistas.filter(v => !filtro || filtro.includes(v.nombre))) {
    const [w, h] = v.tamano ?? [1600, 900], f = 2, {r, gl} = crearRenderer(w * f, h * f); r.toneMappingExposure = 0.78;
    rej.visible = !!v.zonas;
    mundo.traverse(o => { if (!o.isMesh || !o.userData.certeza) return; if (v.certeza) { originales.set(o, o.material); o.material = new THREE.MeshStandardMaterial({color: COLOR_CERTEZA[o.userData.certeza], roughness: 0.9, side: THREE.DoubleSide}); } else if (originales.has(o)) { o.material = originales.get(o); originales.delete(o); } });
    let cam;
    if (v.planta) { const [x0, z0, x1, z1] = v.planta; cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 2000); cam.position.set(0, 900, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); }
    else { cam = new THREE.PerspectiveCamera(v.fov ?? 45, w / h, 0.3, 4000); cam.position.set(...v.camara); cam.lookAt(...v.objetivo); }
    r.render(s, cam);
    const c = leer(gl, w * f, h * f, f);
    if (v.zonas) {
      const x = c.getContext('2d'), [x0, z0, x1, z1] = v.planta; x.font = '700 22px sans-serif'; x.textBaseline = 'top'; x.lineWidth = 5; x.strokeStyle = '#fffdf8'; x.fillStyle = maqueta.unidad.acento;
      for (const z of maqueta.zonas) { const q = [(z.limites[0] - x0) / (x1 - x0) * w + 6, (z.limites[1] - z0) / (z1 - z0) * h + 6]; x.strokeText(z.id, ...q); x.fillText(z.id, ...q); }
    }
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), c.toBuffer('image/jpeg', 88));
    console.log(v.nombre, r.info.render.triangles, 'triángulos'); gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
}

const [orden, carpeta, nombres] = process.argv.slice(2);
if (orden === 'capturas') await capturas(path.resolve(carpeta), nombres?.split(',')); else await exportar();
process.exit(0);
