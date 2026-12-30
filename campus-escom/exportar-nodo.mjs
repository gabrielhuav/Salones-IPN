// Ejecuta el visor de ESCOM (app.js) sin navegador para guardar los GLB, los planos 2D y capturas. Misma idea que generador-planteles/exportar-nodo.mjs.
// Necesita `gl` (WebGL por software) y `@napi-rs/canvas`, que no se versionan: instálalos fuera del repositorio e indica su carpeta en NODO_GL.
//   NODO_GL=/ruta xvfb-run -a node campus-escom/exportar-nodo.mjs                       GLB, PNG, campus_editado.json y rutas.json
//   … exportar-nodo.mjs --salida /tmp/prueba                                            lo mismo, en otra carpeta
//   … exportar-nodo.mjs capturas <vistas.json> <carpeta>                                [{nombre, camara, objetivo, fov, tamano} | {nombre, planta:[x0,z0,x1,z1]}]; opcionales: trafico:{nivelTrafico:'alto'…} y segundos
//   … exportar-nodo.mjs medir                                                          costo del tráfico: ms de cálculo, llamadas de dibujo y triángulos por nivel
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';

const aqui = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), orden = ['capturas', 'medir'].includes(args[0]) ? args[0] : 'exportar';
const salida = path.resolve(orden === 'medir' ? '.' : orden === 'capturas' ? args[2] : args[0] === '--salida' ? args[1] : aqui);
const pedir = createRequire(path.join(process.env.NODO_GL || aqui, 'x.js')), crearGL = pedir('gl'), {createCanvas, loadImage} = pedir('@napi-rs/canvas');
await fs.mkdir(salida, {recursive: true});

const mapa = JSON.parse((await fs.readFile(path.join(aqui, 'index.html'), 'utf8')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
const APP = pathToFileURL(path.join(aqui, 'app.js')).href;
registerHooks({
  resolve: (n, ctx, sig) => (mapa[n] ? {url: pathToFileURL(path.resolve(aqui, mapa[n])).href, format: 'module', shortCircuit: true} : sig(n, ctx)),
  // El módulo no exporta nada: se le añade una línea que deja a la mano la escena y las funciones de guardado.
  load: (url, ctx, sig) => (url === APP ? {format: 'module', shortCircuit: true, source: readFileSync(new URL(url), 'utf8') + '\n;globalThis.__escom={THREE,vida,scene,renderer,efectos,lotes,saveEditorChanges,get world(){return world;},get trafico(){return trafico;},get camera(){return camera;},set camera(c){camera=c;},get listo(){return !!routeEditor;},renderViewport};'} : sig(url, ctx)),
});

// ── Lo mínimo del navegador ──
class Nodo {
  constructor(tipo = 'div') { this.tagName = tipo.toUpperCase(); this.style = {setProperty() {}}; this.dataset = {}; this.children = []; this.options = []; this.value = ''; this.checked = true; this.textContent = ''; this.classList = {add() {}, remove() {}, toggle() {}, contains: () => false}; this.hijos = {}; }
  append(...h) { this.children.push(...h); } add(h) { this.children.push(h); } prepend(...h) { this.children.unshift(...h); } appendChild(h) { this.children.push(h); return h; } insertBefore(h) { this.children.push(h); return h; } insertAdjacentElement() {} insertAdjacentHTML() {} after() {} before() {} replaceWith() {}
  replaceChildren(...h) { this.children = h; } remove() {} removeChild() {} addEventListener() {} removeEventListener() {} dispatchEvent() {} setAttribute(k, v) { this[k] = v; } getAttribute(k) { return this[k] ?? null; } removeAttribute() {} hasAttribute() { return false; } toggleAttribute() {}
  querySelector(q) { return this.hijos[q] ??= new Nodo(); } querySelectorAll() { return []; } closest() { return null; } contains() { return false; } focus() {} blur() {} click() {} setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } scrollIntoView() {} getRootNode() { return document; } get ownerDocument() { return document; }
  getBoundingClientRect() { return {left: 0, top: 0, width: 1280, height: 720, right: 1280, bottom: 720}; } get clientWidth() { return 1280; } get clientHeight() { return 720; } get offsetWidth() { return 100; } get offsetHeight() { return 20; } get parentElement() { return raiz; } get firstChild() { return this.children[0]; }
}
const raiz = new Nodo(), porId = {}, Lienzo = createCanvas(1, 1).constructor, Ctx = createCanvas(1, 1).getContext('2d').constructor;
const SS = 2; // sobremuestreo del búfer principal: gl no suaviza bordes
function contextoGL(c) {
  const gl = crearGL(c.width * SS, c.height * SS, {alpha: true, antialias: false, preserveDrawingBuffer: true, stencil: true}); if (!gl) throw Error('No hay WebGL: ejecuta con xvfb-run.');
  let principal = true, voltear = false; const viewport = gl.viewport.bind(gl), scissor = gl.scissor.bind(gl), marco = gl.bindFramebuffer.bind(gl), subir = gl.texImage2D.bind(gl), pixel = gl.pixelStorei.bind(gl);
  gl.viewport = (...v) => viewport(...(principal ? v.map(n => n * SS) : v)); gl.scissor = (...v) => scissor(...(principal ? v.map(n => n * SS) : v)); gl.bindFramebuffer = (t, f) => { principal = !f; marco(t, f); };
  gl.pixelStorei = (p, v) => { if (p === gl.UNPACK_FLIP_Y_WEBGL) { voltear = !!v; return; } pixel(p, v); };
  gl.texImage2D = (...a) => { if (a.length !== 6 || !a[5]?.width) return subir(...a);
    let img = a[5]; if (!img.__2d && !(img instanceof Lienzo)) { const t = createCanvas(img.width, img.height); t.getContext('2d').drawImage(img, 0, 0); img = t; }
    const {width: W, height: H} = img, d = (img.__2d || img.getContext('2d')).getImageData(0, 0, W, H).data, b = new Uint8Array(d.length); for (let y = 0; y < H; y++) b.set(d.subarray(y * W * 4, (y + 1) * W * 4), (voltear ? H - 1 - y : y) * W * 4); return subir(a[0], a[1], a[2], W, H, 0, a[3], a[4], b); };
  gl.getContextAttributes = () => ({alpha: true, antialias: false, preserveDrawingBuffer: true}); return gl;
}
/** Copia el búfer principal, promediando el sobremuestreo, a un lienzo 2D del tamaño pedido. */
function foto(c) {
  const gl = c.__gl, w = c.width, h = c.height, W = w * SS, H = h * SS, px = new Uint8Array(W * H * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const t = createCanvas(w, h), x = t.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  // El búfer trae color premultiplicado por alfa; el lienzo lo espera sin premultiplicar.
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < SS; q++) for (let p = 0; p < SS; p++) { const k = ((H - 1 - (j * SS + q)) * W + i * SS + p) * 4; r += px[k]; g += px[k + 1]; b += px[k + 2]; a += px[k + 3]; } const o = (j * w + i) * 4, m = a ? 255 / a : 0; d[o] = Math.min(255, r * m); d[o + 1] = Math.min(255, g * m); d[o + 2] = Math.min(255, b * m); d[o + 3] = a / (SS * SS); }
  x.putImageData(im, 0, 0); return t;
}
const dibujar = Ctx.prototype.drawImage; Ctx.prototype.drawImage = function (img, ...r) { return dibujar.call(this, img?.__gl ? foto(img) : img, ...r); };
function lienzo() {
  const c = createCanvas(300, 150), previo = c.getContext.bind(c), n = new Nodo('canvas'), an = Object.getOwnPropertyDescriptor(Lienzo.prototype, 'width'), al = Object.getOwnPropertyDescriptor(Lienzo.prototype, 'height');
  for (const k of ['style', 'dataset', 'classList']) c[k] = n[k]; for (const k of ['addEventListener', 'removeEventListener', 'setAttribute', 'getAttribute', 'remove', 'getRootNode', 'getBoundingClientRect', 'closest', 'setPointerCapture', 'releasePointerCapture']) c[k] = n[k].bind(n);
  Object.defineProperties(c, {clientWidth: {get: () => 1280}, clientHeight: {get: () => 720}, parentElement: {get: () => raiz}, ownerDocument: {get: () => document}, data: {value: undefined}});
  let gl = null, w = 300, h = 150; const medir = () => gl?.getExtension('STACKGL_resize_drawingbuffer')?.resize(w * SS, h * SS);
  Object.defineProperties(c, {width: {get: () => w, set: v => { w = v | 0; if (gl) medir(); else an.set.call(c, w); }}, height: {get: () => h, set: v => { h = v | 0; if (gl) medir(); else al.set.call(c, h); }}});
  c.getContext = (t, a) => { if (t === '2d') return (c.__2d ??= previo('2d', a)); if (t !== 'webgl') return null; if (!gl) { gl = contextoGL(c); c.__gl = gl; } return gl; };
  c.toBlob = (f, tipo = 'image/png') => { const t = c.__gl ? foto(c) : c; f(new Blob([Lienzo.prototype.toBuffer.call(t, tipo)], {type: tipo})); };
  return c;
}
class Imagen { addEventListener(e, f) { (this.on ??= {})[e] = f; } removeEventListener() {} set src(u) { const r = u.startsWith('data:') ? Buffer.from(u.split(',')[1], 'base64') : readFileSync(u.startsWith('file:') ? fileURLToPath(u) : path.resolve(aqui, u)); loadImage(r).then(i => { const c = createCanvas(i.width, i.height), x = c.getContext('2d'); x.drawImage(i, 0, 0); c.__2d = x; this.width = i.width; this.height = i.height; const cb = this.on?.load; cb?.call(c); }).catch(e => this.on?.error?.call(this, e)); } }
Object.assign(globalThis, {Option: class extends Nodo { constructor(t, v) { super('option'); this.textContent = t; this.value = v; } }, HTMLElement: Nodo, HTMLCanvasElement: Lienzo, HTMLImageElement: class {}, ImageBitmap: class {}, OffscreenCanvas: undefined, devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, matchMedia: () => ({matches: false, addEventListener() {}}), getComputedStyle: () => ({getPropertyValue: () => ''}), ResizeObserver: class { observe() {} disconnect() {} }, localStorage: {getItem: () => null, setItem() {}, removeItem() {}}});
globalThis.window = globalThis; globalThis.self = globalThis; globalThis.location = new URL('http://localhost:8782/index.html');
globalThis.document = Object.assign(new Nodo('document'), {documentElement: new Nodo('html'), head: new Nodo('head'), body: raiz, getElementById: id => (porId[id] ??= Object.assign(new Nodo(), {id})), createElement: t => (t === 'canvas' ? lienzo() : t === 'img' ? new Imagen() : new Nodo(t)), createElementNS: (_, t) => document.createElement(t), createTextNode: t => t});
for (const id of ['zona', 'hora', 'nublado']) document.getElementById(id).value = '';
document.getElementById('names').checked = false;
globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then(r => { this.result = r; this.onloadend?.(); }); } readAsDataURL(b) { b.arrayBuffer().then(r => { this.result = `data:${b.type};base64,` + Buffer.from(r).toString('base64'); this.onloadend?.(); }); } };
const NOMBRES = {glb: 'ESCOM_IPN.glb', json: 'campus_editado.json', plano: 'plano_2d.png', rutas: 'rutas.json', 'glb-sin-marca': 'ESCOM_IPN_sin_marca.glb', 'plano-sin-marca': 'plano_2d_sin_marca.png'}, guardados = [];
globalThis.fetch = async (u, o) => {
  if (o?.method === 'POST') { const n = NOMBRES[String(u).split('/').pop()], b = Buffer.from(await o.body.arrayBuffer()); await fs.writeFile(path.join(salida, n), b); guardados.push(`${n} ${(b.length / 1e6).toFixed(2)} MB`); return {ok: true, json: async () => ({saved: n})}; }
  try { const b = await fs.readFile(path.resolve(aqui, String(u))); return {ok: true, json: async () => JSON.parse(b)}; } catch { return {ok: false}; }
};

await import(APP);
for (let i = 0; i < 400 && !globalThis.__escom?.listo; i++) await new Promise(r => setTimeout(r, 50));
await new Promise(r => setTimeout(r, 1500));
const e = globalThis.__escom; if (!e?.listo) throw Error('El visor no terminó de cargar.');
if (orden === 'exportar') {
  await e.saveEditorChanges(true); if (guardados.length !== 6) throw Error('Exportación incompleta: ' + guardados.join(', ') + ' · ' + document.getElementById('status').textContent); console.log(guardados.join('\n'));
} else if (orden === 'medir') {
  const {THREE} = e, cam = new THREE.PerspectiveCamera(42, 16 / 9, .3, 3000), el = id => document.getElementById(id); cam.position.set(150, 60, -40); cam.lookAt(60, 0, -60); cam.updateMatrixWorld(); e.camera = cam; e.lotes.actualizar();
  for (const nivel of ['apagado', 'bajo', 'medio', 'alto']) {
    el('nivelTrafico').value = nivel; el('nivelPeatones').value = nivel === 'apagado' ? 'bajo' : nivel; el('peatonesTrafico').checked = nivel !== 'apagado'; el('nivelTrafico').onchange();
    const ms = [], max = [0, 0], estados = {}; for (let k = 0; k < 3600; k++) { const t = performance.now(); e.trafico.paso(1 / 30, cam); ms.push(performance.now() - t); const s = e.trafico.simulacion; max[0] = Math.max(max[0], s.vehiculos.length); max[1] = Math.max(max[1], s.gente.length); for (const v of s.vehiculos) estados[v.estado] = (estados[v.estado] || 0) + 1; }
    ms.sort((a, b) => a - b); e.renderer.info.reset(); e.renderViewport(); const i = e.renderer.info.render;
    console.log(`${nivel}: hasta ${max[0]} vehículos y ${max[1]} peatones · ${ms[1800].toFixed(2)} ms por cuadro (p95 ${ms[3420].toFixed(2)}) · ${i.calls} llamadas · ${i.triangles} triángulos · lugares ${e.trafico.simulacion.lugares.length} · ${JSON.stringify(estados)}`);
  }
} else {
  const {THREE} = e, marca = e.world.getObjectByName('Marca_copyright_modelo');
  for (const v of JSON.parse(await fs.readFile(path.resolve(args[1]), 'utf8'))) {
    const [w, h] = v.tamano ?? [1280, 720]; e.renderer.setSize(w, h, false); marca.visible = false; let cam;
    if (v.planta) { const [x0, z0, x1, z1] = v.planta; cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 1, 2000); cam.position.set(0, 900, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); }
    else { cam = new THREE.PerspectiveCamera(v.fov ?? 50, w / h, .3, 3000); cam.position.set(...v.camara); cam.lookAt(...v.objetivo); }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); e.lotes.actualizar(); e.renderer.shadowMap.needsUpdate = true; e.renderer.setRenderTarget(null); e.camera = cam;
    if (v.trafico) { for (const [id, valor] of Object.entries(v.trafico)) document.getElementById(id)[typeof valor === 'boolean' ? 'checked' : 'value'] = valor; for (const id of new Set(['nivelTrafico', ...Object.keys(v.trafico)])) document.getElementById(id).onchange?.(); }
    for (let k = 0; k < (v.segundos ?? 0) * 10; k++) e.trafico?.paso(.1, cam); e.trafico?.paso(0, cam); e.vida.detalle(cam, true); e.renderViewport();
    await fs.writeFile(path.join(salida, v.nombre + '.jpg'), Lienzo.prototype.toBuffer.call(foto(e.renderer.domElement), 'image/jpeg', 90)); console.log(v.nombre, e.renderer.info.render.triangles, 'triángulos');
  }
}
process.exit(0);
