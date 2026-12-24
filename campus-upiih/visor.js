// visor.js · Visor 3D de la UPIIH: vista 3D y planta, fichas por edificio y por zona, certeza de cada elemento y exportación.
// Servido por servidor.mjs lee maqueta.json; en Visor_UPIIH_autonomo.html los datos vienen incrustados.
import * as THREE from 'three';
import {OrbitControls} from 'orbit';
import {GLTFExporter} from 'exporter';
import {construirMundo, materiales, rotulos as calcularRotulos, rejillaZonas, COLOR_CERTEZA, COLOR_ENTORNO} from 'modelo';
import {createEfectos} from 'efectos';
import {crearAcabado} from 'acabado-planteles';

const $ = id => document.getElementById(id);
// Copia publicada (sitio-web/construir.mjs): sin exportación y con la marca siempre visible.
const PUBLICADO = document.documentElement.dataset.copyright === 'fijo';
const maqueta = window.UPIIH_EMBEBIDA ?? await fetch('maqueta.json', {cache: 'no-store'}).then(r => r.json());

const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
lienzo.prepend(renderer.domElement);

const escena = new THREE.Scene();
escena.fog = new THREE.Fog('#edf1ed', 1100, 2600);
const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25), sol = new THREE.DirectionalLight('#fff4e0', 2.1);
const {xMin, xMax, zMin, zMax, pxPorMetro} = maqueta.unidad.plano, lado = Math.max(xMax - xMin, zMax - zMin), centro = [(xMin + xMax) / 2, (zMin + zMax) / 2];
sol.position.set(-180, 320, -120); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.2;
Object.assign(sol.shadow.camera, {left: -lado * 0.75, right: lado * 0.75, top: lado * 0.75, bottom: -lado * 0.75, near: 1, far: 1600});
escena.add(hemi, sol, sol.target);

const perspectiva = new THREE.PerspectiveCamera(45, 1, 0.5, 5000), ortografica = new THREE.OrthographicCamera(-100, 100, 100, -100, 1, 2500);
let camara = perspectiva;
const controles = new OrbitControls(camara, renderer.domElement);
controles.enableDamping = true; controles.maxPolarAngle = THREE.MathUtils.degToRad(88); controles.minDistance = 4; controles.maxDistance = 900;

const acabado = crearAcabado({scene: escena});
acabado.entorno.material.color.set(COLOR_ENTORNO);
const [lat, lon] = maqueta.unidad.origen;
const efectos = createEfectos({renderer, scene: escena, getCamera: () => camara, getSun: () => sol, hemi, fog: escena.fog,
  opciones: {exposicion: 0.78, ambiente: 0.72, exposicionNoche: 1.9, ambienteNoche: 2.6, entornoIntensidad: 0.2, sitio: {lat, lon}}});

const mundo = construirMundo(maqueta);
escena.add(mundo);
for (const m of materiales()) acabado.vestir(m, m.userData.clase);
const rejilla = rejillaZonas(maqueta); rejilla.visible = false; escena.add(rejilla);
const marca = mundo.getObjectByName('Marca_copyright_modelo');
const resalte = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: '#741d3c', transparent: true, opacity: 0.16, depthWrite: false}));
resalte.visible = false; escena.add(resalte);

// ── Certeza: cambia el material de cada malla por el color de su letra y lo devuelve al quitar la casilla ──
const originales = new Map(), planos = Object.fromEntries(Object.entries(COLOR_CERTEZA).map(([k, c]) => [k, new THREE.MeshStandardMaterial({color: c, roughness: 0.95, side: THREE.DoubleSide})]));
function verCerteza(si) {
  mundo.traverse(o => { if (!o.isMesh || !o.userData.certeza) return; if (si && !originales.has(o)) { originales.set(o, o.material); o.material = planos[o.userData.certeza]; } else if (!si && originales.has(o)) { o.material = originales.get(o); originales.delete(o); } });
}

// ── Rótulos de edificios y de zonas ──
const cajaRotulos = $('rotulos');
const etiqueta = (texto, clase, posicion, titulo) => { const d = document.createElement('div'); d.className = 'rotulo ' + clase; d.textContent = texto; if (titulo) d.title = titulo; cajaRotulos.append(d); return {elemento: d, posicion}; };
const deEdificios = calcularRotulos(maqueta).map(r => etiqueta(r.texto, r.certeza, r.posicion, r.nombre));
const deZonas = maqueta.zonas.map(z => etiqueta(z.id, 'zona', new THREE.Vector3((z.limites[0] + z.limites[2]) / 2, 1, (z.limites[1] + z.limites[3]) / 2), z.nombre));

// ── Fichas ──
const porId = new Map([...maqueta.edificios, ...maqueta.superficies, ...maqueta.lineas, ...maqueta.isletas].map(e => [e.id, e]));
const nodo = (tipo, texto, clase) => { const n = document.createElement(tipo); if (texto) n.textContent = texto; if (clase) n.className = clase; return n; };
const chip = letra => { const n = nodo('span', `${letra} · ${maqueta.certezas[letra]}`, 'chip'); n.style.background = COLOR_CERTEZA[letra]; if (letra === 'D' || letra === 'C') n.style.color = '#2b2620'; return n; };
function ficha(...hijos) { $('ficha').replaceChildren(...hijos); }
function fichaGeneral() { ficha(nodo('h3', 'Todo el conjunto'), nodo('p', `${maqueta.edificios.length} construcciones en 50 zonas. Error interno del croquis: ${maqueta.ajuste.croquis.rmsMetros} m.`), nodo('p', 'Elige una zona o toca un edificio para ver su fuente y su certeza.')); }
function fichaElemento(e) { const p = nodo('p'); p.append(chip(e.certeza)); ficha(nodo('h3', e.nombre), p, nodo('p', e.pisos ? `${e.pisos} ${e.pisos === 1 ? 'nivel' : 'niveles'}, ${e.alto} m de alto. ${e.evidencia}` : e.evidencia), nodo('p', 'Fuente: ' + e.fuentes.join(', '), 'nota')); }
function fichaZona(z) {
  const lista = nodo('ul');
  for (const id of z.elementos) { const e = porId.get(id); lista.append(nodo('li', `${e.nombre.split(' · ')[0]} (${e.certeza})`)); }
  if (!z.elementos.length) lista.append(nodo('li', 'Suelo natural (D)'));
  ficha(nodo('h3', `${z.id} · ${z.nombre}`), nodo('p', z.trabajo), lista, nodo('p', `Certeza ${z.certeza}. Fuente: ${z.fuentes.join(', ') || 'ninguna'}.`, 'nota'));
}
for (const z of maqueta.zonas) $('zona').add(new Option(`${z.id} · ${z.nombre}`, z.id));
$('leyenda').append(...Object.entries({A: 'Documentado: croquis y foto oficiales', B: 'Parcial: alguna medida es estimada', C: 'Aproximado: posición o tamaño estimados', D: 'Ilustrativo: sin fuente propia'}).map(([k, t]) => { const li = nodo('li'), i = nodo('i'); i.style.background = COLOR_CERTEZA[k]; li.append(i, `${k} · ${t}`); return li; }));
$('fuentes').append(...Object.entries(maqueta.fuentes).map(([k, f]) => { const p = nodo('p', `${k}: `), a = nodo('a', f.titulo); a.href = f.url; a.rel = 'noopener'; a.target = '_blank'; p.append(a); return p; }));

// ── Cámara ──
function encuadrar(aspecto) {
  let w = xMax - xMin, h = zMax - zMin; if (w / h < aspecto) w = h * aspecto; else h = w / aspecto;
  Object.assign(ortografica, {left: centro[0] - w / 2, right: centro[0] + w / 2, top: -(centro[1] - h / 2), bottom: -(centro[1] + h / 2)});
  ortografica.position.set(0, 1000, 0); ortografica.up.set(0, 0, -1); ortografica.lookAt(0, 0, 0); ortografica.updateProjectionMatrix();
}
function modo(tresD) { camara = tresD ? perspectiva : ortografica; controles.object = perspectiva; controles.enabled = tresD; if (!tresD) encuadrar(lienzo.clientWidth / lienzo.clientHeight); $('vista3d').setAttribute('aria-pressed', String(tresD)); $('planta').setAttribute('aria-pressed', String(!tresD)); }
function mirar(posicion, objetivo) { modo(true); perspectiva.position.set(...posicion); controles.target.set(...objetivo); controles.update(); }
const verTodo = () => mirar([centro[0] + 8, 130, centro[1] + 215], [centro[0], 0, centro[1] - 5]);
function irAZona(id) {
  const z = maqueta.zonas.find(q => q.id === id); resalte.visible = !!z;
  if (!z) { verTodo(); fichaGeneral(); return; }
  const [x0, z0, x1, z1] = z.limites, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  resalte.scale.set(x1 - x0, 1, z1 - z0); resalte.position.set(cx, 0.3, cz); mirar([cx + 14, 34, cz + 58], [cx, 2, cz]); fichaZona(z);
}
function ajustar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h); efectos.resize(w, h, renderer.getPixelRatio()); perspectiva.aspect = w / h; perspectiva.updateProjectionMatrix(); encuadrar(w / h);
}

// Tocar un edificio muestra su ficha (sólo si no fue un arrastre).
const rayo = new THREE.Raycaster(); let bajo = null;
renderer.domElement.addEventListener('pointerdown', e => { bajo = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!bajo || Math.hypot(e.clientX - bajo[0], e.clientY - bajo[1]) > 5) return;
  const r = renderer.domElement.getBoundingClientRect(); rayo.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camara);
  for (const {object} of rayo.intersectObject(mundo, true)) {
    let g = object; while (g && !/^(Edificio|Superficie|Lineal|Isleta)_/.test(g.name ?? '')) g = g.parent;
    if (g && g.parent !== null) { while (g.isMesh) g = g.parent; const e2 = porId.get(g.name.replace(/^[^_]+_/, '')); if (e2) { fichaElemento(e2); return; } }
  }
});

// ── Dibujo ──
const v = new THREE.Vector3();
function colocar(lista, ver) {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  for (const r of lista) { r.elemento.hidden = !ver; if (!ver) continue; v.copy(r.posicion).project(camara); const fuera = v.z >= 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05; r.elemento.style.visibility = fuera ? 'hidden' : 'visible'; r.elemento.style.left = `${(v.x + 1) / 2 * w}px`; r.elemento.style.top = `${(1 - v.y) / 2 * h}px`; }
}
function cuadro() { if (controles.enabled) controles.update(); efectos.render(); colocar(deEdificios, $('conRotulos').checked); colocar(deZonas, $('conZonas').checked); }
function dibujar() { requestAnimationFrame(dibujar); cuadro(); }

// ── Exportación: mismo contrato que los demás planteles ──
async function planoPng(conMarca) {
  const w = (xMax - xMin) * pxPorMetro, h = (zMax - zMin) * pxPorMetro, salir = efectos.modoPlano(), niebla = escena.fog;
  acabado.activar(false); escena.fog = null;
  try {
    const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
    r.setPixelRatio(1); r.setSize(w, h, false); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = renderer.outputColorSpace; r.toneMapping = renderer.toneMapping; r.toneMappingExposure = renderer.toneMappingExposure;
    const cam = new THREE.OrthographicCamera(xMin, xMax, -zMin, -zMax, 1, 2500); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
    acabado.sinInyeccion(true); try { r.render(escena, cam); } finally { acabado.sinInyeccion(false); }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0);
    if (conMarca) { const t = 'copyright @gabrielhuav'; x.font = '600 16px "Segoe UI",Arial,sans-serif'; const a = x.measureText(t).width + 12; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(w - a - 6, h - 32, a, 26); x.fillStyle = maqueta.unidad.acento; x.textBaseline = 'middle'; x.fillText(t, w - a, h - 19); }
    r.dispose(); r.forceContextLoss();
    return await new Promise((si, no) => c.toBlob(b => (b ? si(b) : no(Error('No se pudo crear el PNG'))), 'image/png'));
  } finally { salir(); acabado.activar(true); escena.fog = niebla; }
}
async function guardar(blob, nombre) {
  if (!window.UPIIH_EMBEBIDA) { const r = await fetch('/guardar?archivo=' + encodeURIComponent(nombre), {method: 'POST', body: blob}); if (!r.ok) throw Error(`${nombre}: ${await r.text()}`); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function exportar() {
  if (PUBLICADO) return;
  const boton = $('exportar'), antes = [marca.visible, $('conCerteza').checked, rejilla.visible, resalte.visible], ocultos = ['Autos_ilustrativos', 'Personas_ilustrativas', 'Matorral_ilustrativo'].map(n => mundo.getObjectByName(n)), visibles = ocultos.map(o => o.visible);
  boton.disabled = true; boton.textContent = 'Exportando…'; verCerteza(false); rejilla.visible = resalte.visible = false; ocultos.forEach(o => { o.visible = true; });
  try {
    for (const [con, suf] of [[true, ''], [false, '_sin_marca']]) { marca.visible = con; await guardar(new Blob([await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true})], {type: 'model/gltf-binary'}), maqueta.unidad.glb.replace(/\.glb$/, suf + '.glb')); await guardar(await planoPng(con), `plano_2d${suf}.png`); }
    ficha(nodo('h3', 'Exportación lista'), nodo('p', 'Se guardaron dos GLB y dos planos PNG, con y sin marca.'));
  } catch (e) { ficha(nodo('h3', 'No se pudo exportar'), nodo('p', e.message)); } finally {
    [marca.visible, , rejilla.visible, resalte.visible] = antes; verCerteza(antes[1]); ocultos.forEach((o, i) => { o.visible = visibles[i]; }); boton.disabled = false; boton.textContent = 'Exportar GLB y PNG';
  }
}

$('vista3d').onclick = () => modo(true); $('planta').onclick = () => modo(false);
$('zona').onchange = () => irAZona($('zona').value);
$('conZonas').onchange = () => { rejilla.visible = $('conZonas').checked; };
$('conCerteza').onchange = () => verCerteza($('conCerteza').checked);
$('conVida').onchange = () => { for (const n of ['Autos_ilustrativos', 'Personas_ilustrativas']) mundo.getObjectByName(n).visible = $('conVida').checked; };
$('conMatorral').onchange = () => { mundo.getObjectByName('Matorral_ilustrativo').visible = $('conMatorral').checked; };
$('hora').oninput = () => { const h = Number($('hora').value); efectos.setHora(h); $('horaTexto').textContent = `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`; };
if (PUBLICADO) { $('exportar')?.remove(); $('conMarca')?.closest('label')?.remove(); } else { $('exportar').onclick = exportar; $('conMarca').onchange = () => { marca.visible = $('conMarca').checked; }; }
addEventListener('resize', ajustar);
ajustar(); verTodo(); fichaGeneral(); dibujar();
window.visorUpiih = {exportar, irAZona, modo, cuadro, maqueta, mundo};
