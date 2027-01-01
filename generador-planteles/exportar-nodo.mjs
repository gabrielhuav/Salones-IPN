// Exporta los GLB y los planos 2D de un plantel, y dibuja capturas, sin abrir un navegador. Adaptado de campus-upiih/exportar-nodo.mjs.
// Necesita dos paquetes de npm que no se versionan: gl (WebGL por software) y @napi-rs/canvas. Instálalos fuera del repositorio
// e indica su carpeta en NODO_GL. En Linux sin pantalla se ejecuta con xvfb-run.
//   NODO_GL=/ruta/del/proyecto xvfb-run -a node generador-planteles/exportar-nodo.mjs <slug>                     GLB y PNG
//   … exportar-nodo.mjs <slug> capturas <carpeta> [nombre,nombre…]     vistas de campus-<slug>/vistas.json (o del archivo que diga VISTAS), con el tráfico
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {leerGlb, verificarPlanos} from './verificar-exportaciones.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), escom = path.resolve(aqui, '../campus-escom');
const [slug, orden, carpeta, nombres] = process.argv.slice(2);
if (!slug) throw new Error('Indica un plantel.');
const campus = path.resolve(aqui, `../campus-${slug}`);
const pedir = createRequire(path.join(process.env.NODO_GL || aqui, 'x.js'));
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
const {construirMundo} = await import('escena');
const maqueta = JSON.parse(await fs.readFile(path.join(campus, 'maqueta.json'), 'utf8'));
if (maqueta.entorno?.escuelaDetallada) maqueta.escuelaDetallada = JSON.parse(await fs.readFile(path.join(campus, maqueta.entorno.escuelaDetallada.archivo), 'utf8'));
const {xMin, xMax, zMin, zMax, pxPorMetro} = maqueta.unidad.plano;

function crearRenderer(w, h) {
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
/** Luz de referencia del visor (generador.js): la misma para el plano 2D. */
function escenaBase(mundo) {
  const s = new THREE.Scene(); s.add(mundo);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25), sol = new THREE.DirectionalLight('#fff4e0', 2.1), lado = Math.max(xMax - xMin, zMax - zMin);
  sol.position.set(-180, 320, -120); sol.castShadow = true; sol.shadow.mapSize.set(8192, 8192); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.3;
  Object.assign(sol.shadow.camera, {left: -lado * .62, right: lado * .62, top: lado * .62, bottom: -lado * .62, near: 1, far: 1600}); s.add(hemi, sol, sol.target);
  return {s, hemi, sol};
}

async function exportar() {
  const mundo = construirMundo(maqueta), marca = mundo.getObjectByName('Marca_copyright_modelo'), W = (xMax - xMin) * pxPorMetro, H = (zMax - zMin) * pxPorMetro;
  // Algunos entornos de canvas producen PNG transparentes al copiar la textura
  // al GLB. Validar los bytes finales de las cuatro salidas antes de sustituir nada.
  const salidas = new Map();
  for (const [conMarca, sufijo] of [[true, ''], [false, '_sin_marca']]) {
    marca.visible = conMarca;
    const glb = Buffer.from(await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true}));
    const nombre = maqueta.unidad.glb.replace(/\.glb$/, sufijo + '.glb');
    leerGlb(glb, nombre);
    salidas.set(nombre, glb);
    const {s} = escenaBase(mundo), f = 2, {r, gl} = crearRenderer(W * f, H * f);
    r.toneMappingExposure = 1.15; r.setClearColor(0, 0);
    const cam = new THREE.OrthographicCamera(xMin, xMax, -zMin, -zMax, 1, 2500); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); r.render(s, cam);
    const c = leer(gl, W * f, H * f, f), x = c.getContext('2d');
    if (conMarca) {
      const t = 'copyright @gabrielhuav', cuerpo = Math.round(13 * pxPorMetro / 4 + 3), alto = cuerpo + 10;
      x.font = `600 ${cuerpo}px sans-serif`; const a = x.measureText(t).width + 12;
      x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(W - a - 6, H - alto - 6, a, alto); x.fillStyle = maqueta.unidad.acento; x.textBaseline = 'middle'; x.fillText(t, W - a, H - alto / 2 - 6);
    }
    salidas.set(`plano_2d${sufijo}.png`, c.toBuffer('image/png'));
    gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
  verificarPlanos(slug, {ancho: W, alto: H}, salidas.get('plano_2d.png'), salidas.get('plano_2d_sin_marca.png'));
  for (const [nombre, bytes] of salidas) {
    await fs.writeFile(path.join(campus, nombre), bytes);
    console.log(nombre, (bytes.length / 1e6).toFixed(2), 'MB');
  }
}

/** vistas.json: [{nombre, camara, objetivo, fov} | {nombre, planta: [x0, z0, x1, z1], zonas}], con tamano opcional. */
async function capturas(salida, filtro) {
  const {crearAcabado} = await import('acabado-planteles');
  const vistas = JSON.parse(await fs.readFile(process.env.VISTAS || path.join(campus, 'vistas.json'), 'utf8')), mundo = construirMundo(maqueta);
  mundo.getObjectByName('Marca_copyright_modelo').visible = false;
  globalThis.TEXTURAS_RUTA = path.join(escom, 'texturas') + path.sep;
  await fs.mkdir(salida, {recursive: true});
  const {s, hemi, sol} = escenaBase(mundo), acabado = crearAcabado({scene: s});
  acabado.azoteas(maqueta.edificios.filter(e => e.tipo !== 'cubierta').map(e => ({id: e.id, color: e.azotea || null, porDefecto: '#b9644f', poligonos: e.poligonos.map(p => p.exterior)})), maqueta.unidad.plano);
  acabado.aplicar(mundo);
  const {crearTraficoEscuela} = await import('trafico-escuela'), {autosDeCajas, datosDeMaqueta} = await import('red-escuela'), trafico = crearTraficoEscuela({escena: s});
  trafico.construir(datosDeMaqueta(maqueta), {ocultar: autosDeCajas(mundo, slug), tope: slug === 'zacatenco' ? 120 : 46});
  for (let i = 0; i < 300; i++) trafico.simulacion.avanzar(.066);
  mundo.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) if (m.isMeshStandardMaterial) m.extensions = {derivatives: true}; });
  await new Promise(l => setTimeout(l, 1500));
  sol.position.set(-210, 260, 190); sol.intensity = 2.9; hemi.intensity = 1.35; hemi.color.set('#dfeaf6'); hemi.groundColor.set('#a59a80');
  s.background = new THREE.Color('#bcd4e8'); s.fog = new THREE.Fog('#cfdde8', 700, 2600);
  const zonas = await fs.readFile(path.join(campus, 'zonas-50.json'), 'utf8').then(t => JSON.parse(t).zonas, () => []);
  for (const v of vistas.filter(q => !filtro || filtro.includes(q.nombre))) {
    const [w, h] = v.tamano ?? [1600, 900], f = 2, {r, gl} = crearRenderer(w * f, h * f); r.toneMappingExposure = 0.8;
    let cam;
    if (v.planta) { const [x0, z0, x1, z1] = v.planta; cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 2000); cam.position.set(0, 900, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); }
    else { cam = new THREE.PerspectiveCamera(v.fov ?? 45, w / h, 0.5, 5000); cam.position.set(...v.camara); cam.lookAt(...v.objetivo); }
    trafico.paso(.5, cam); r.render(s, cam);
    const c = leer(gl, w * f, h * f, f);
    if (v.zonas) {
      const x = c.getContext('2d'), [x0, z0, x1, z1] = v.planta, P = ([a, b]) => [(a - x0) / (x1 - x0) * w, (b - z0) / (z1 - z0) * h];
      x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${v.letra ?? 20}px sans-serif`;
      for (const z of zonas) {
        x.strokeStyle = '#fffdf8'; x.lineWidth = 2.5;
        for (const p of z.poligonos) { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); x.closePath(); x.stroke(); }
        x.lineWidth = 5; x.fillStyle = maqueta.unidad.acento; x.strokeText(z.id, ...P(z.centro)); x.fillText(z.id, ...P(z.centro));
      }
    }
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), c.toBuffer('image/jpeg', 88));
    console.log(v.nombre, r.info.render.triangles, 'triángulos'); gl.getExtension('STACKGL_destroy_context')?.destroy();
  }
}

if (orden === 'capturas') await capturas(path.resolve(carpeta), nombres?.split(',')); else await exportar();
process.exit(0);
