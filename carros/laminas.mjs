// laminas.mjs · Dibuja láminas de los diseños para revisarlos a ojo, con el auto real en que se inspira cada uno (sólo aquí, en AUTOS_DE_REFERENCIA.md y en el código).
//   NODO_GL=/ruta/con/gl/y/@napi-rs/canvas THREE_JS=/ruta/three.module.js xvfb-run -a node carros/laminas.mjs <carpeta> <prefijo> <id,id…|desde-hasta> [columnas] [título]
//   TRES=1 pone bajo cada auto una vista de lado y otra de atrás.
import fs from 'node:fs/promises';
import path from 'node:path';
import {existsSync} from 'node:fs';
import {createRequire, registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), tres = process.env.THREE_JS || [path.join(aqui, '../campus/vendor/three.module.min.js'), path.join(aqui, '../campus-escom/vendor/three.module.js')].find(existsSync);
registerHooks({resolve: (n, ctx, sig) => n === 'three' ? {url: pathToFileURL(tres).href, format: 'module', shortCircuit: true} : sig(n, ctx)});
const pedir = createRequire(path.join(process.env.NODO_GL || aqui, 'x.js')), crearGL = pedir('gl'), {createCanvas, ImageData} = pedir('@napi-rs/canvas');
const THREE = await import('three'), {todos, datoDe, notaDe, geometriaDe, materialDe, pinturaDeTipo, parteDe} = await import('./muestrario.mjs');
const [salida, prefijo, cuales, columnas = '6', titulo = ''] = process.argv.slice(2), lista = todos(), ids = cuales.includes('-') ? lista.slice(lista.indexOf(cuales.split('-')[0]), lista.indexOf(cuales.split('-')[1]) + 1) : cuales.split(',');
const G = +(process.env.ESCALA ?? 1), W = Math.round(300 * G), H = Math.round(190 * G), PIE = 44, TRES = process.env.TRES === '1', H2 = TRES ? Math.round(H * .56) : 0, SS = 2, nc = +columnas, POR = nc * 9;
const lienzo = {width: W * SS, height: H * SS, style: {}, addEventListener() {}, removeEventListener() {}}, gl = crearGL(W * SS, H * SS, {preserveDrawingBuffer: true, antialias: true});
const r = new THREE.WebGLRenderer({canvas: lienzo, context: gl}); r.setSize(W * SS, H * SS, false); r.setClearColor('#cdcdca'); r.outputColorSpace = THREE.SRGBColorSpace;
const escena = new THREE.Scene(); escena.add(new THREE.HemisphereLight('#ffffff', '#8c8c86', 1.9)); const sol = new THREE.DirectionalLight('#ffffff', 2.4); sol.position.set(3, 6, 4); escena.add(sol);
await fs.mkdir(salida, {recursive: true});
for (let p = 0; p * POR < ids.length; p++) {
  const parte = ids.slice(p * POR, (p + 1) * POR), filas = Math.ceil(parte.length / nc), alto = filas * (H + H2 + PIE) + 40, c = createCanvas(W * nc, alto), x = c.getContext('2d'); x.fillStyle = '#cdcdca'; x.fillRect(0, 0, W * nc, alto); x.fillStyle = '#1c2422'; x.font = 'bold 18px "DejaVu Sans"'; x.fillText(`${titulo}  ${p + 1}/${Math.ceil(ids.length / POR)}`, 12, 26);
  parte.forEach((id, i) => {
    const e = datoDe(id), grupo = new THREE.Group(); let R = 0; for (const [k, z] of parteDe(id)) { const g = geometriaDe(id, process.env.SENCILLO !== '1', k), m = new THREE.Mesh(g, materialDe()); m.position.z = z; const inst = new THREE.InstancedMesh(g, materialDe(), 1); inst.setMatrixAt(0, new THREE.Matrix4().setPosition(0, 0, z)); inst.setColorAt(0, new THREE.Color(pinturaDeTipo(id, (i * .381 + .13) % 1, k))); grupo.add(inst); } R = e.largo;
    escena.add(grupo); const cam = new THREE.PerspectiveCamera(20, W / H, .1, 200), d = Math.max(R, e.clase === "moto" ? 3.1 : (e.alto ?? e.H ?? 1.5) * 1.6) * 2.35, X = i % nc * W, Y = 40 + Math.floor(i / nc) * (H + H2 + PIE);
    const foto = (a, dx, dy, w, h, alza = .36, lejos = 1) => { cam.position.set(Math.sin(a) * d * .93 * lejos, d * alza * lejos, Math.cos(a) * d * .93 * lejos); cam.lookAt(0, (e.clase === "moto" ? .82 : (e.alto ?? e.H ?? 1.2) * .42), 0); r.render(escena, cam);
    const b = new Uint8Array(W * SS * H * SS * 4), im = new Uint8ClampedArray(b.length); gl.readPixels(0, 0, W * SS, H * SS, gl.RGBA, gl.UNSIGNED_BYTE, b); const f = W * SS * 4; for (let y = 0; y < H * SS; y++) im.set(b.subarray(y * f, (y + 1) * f), (H * SS - 1 - y) * f);
    const t = createCanvas(W * SS, H * SS); t.getContext('2d').putImageData(new ImageData(im, W * SS, H * SS), 0, 0); x.drawImage(t, dx, dy, w, h); };
    foto(process.env.ATRAS === '1' ? Math.PI + .75 : process.env.LADO === '1' ? 1.5 : .8, X, Y, W, H, process.env.LADO === '1' ? .16 : .36); if (TRES) { foto(1.5, X, Y + H, W / 2, H2 * .9, .14, .93); foto(Math.PI + .75, X + W / 2, Y + H, W / 2, H2 * .9, .3, .93); } escena.remove(grupo);
    const [n, años] = notaDe(id); x.textAlign = 'center'; x.fillStyle = '#1c2422'; let tam = 14; do x.font = `bold ${tam}px "DejaVu Sans"`; while (x.measureText(n).width > W - 8 && --tam > 7); x.fillText(n, X + W / 2, Y + H + H2 + 14); tam = 12; do x.font = `${--tam}px "DejaVu Sans"`; while (x.measureText(`${años} · ${id}`).width > W - 8 && tam > 7); x.fillStyle = '#4f5855'; x.fillText(`${años} · ${id}`, X + W / 2, Y + H + H2 + 29); x.textAlign = 'left';
  });
  await fs.writeFile(path.join(salida, `${prefijo}_${String(p + 1).padStart(2, '0')}.jpg`), c.toBuffer('image/jpeg', 84));
}
process.exit(0);
