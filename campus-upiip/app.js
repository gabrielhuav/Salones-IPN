// Visor de la UPIIP Palenque. Servido por servidor.mjs lee los JSON; Visor_UPIIP_autonomo.html (construir-visor.mjs) los trae incrustados.
// El aviso de copyright es fijo: el visor no ofrece quitarlo.
import * as THREE from 'three';
import {OrbitControls} from 'orbit';
import {GLTFExporter} from 'exporter';
import {ORIGEN, PLANO, EDIFICIOS, MENORES, SUPERFICIES, FUTBOL7, SOFTBOL, VAGON, ACCESO} from 'trazo';
import {centroide, huellas} from 'geometria';
import {arbolado, construirMundo, construirIlustrativo, construirContexto, alturaRotulo, material} from 'escena';
import {createEfectos, formatoHora} from 'efectos';

const $ = id => document.getElementById(id);
const DATOS = window.UPIIP_EMBEBIDO ?? {vegetacion: await (await fetch('vegetacion.json')).json(), zonas: await (await fetch('zonas.json')).json()};
const TEXTURAS = window.TEXTURAS_EMBEBIDAS ?? {concreto: '../campus-escom/texturas/concreto.jpg', pasto: '../campus-escom/texturas/pasto.jpg', asfalto: '../campus-escom/texturas/asfalto.jpg'};
const ZONAS = DATOS.zonas.zonas;

const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
lienzo.prepend(renderer.domElement);

const escena = new THREE.Scene();
escena.fog = new THREE.Fog('#dfe7e4', 700, 2100);
const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25);
const sol = new THREE.DirectionalLight('#fff4e0', 2.1);
sol.position.set(230, 330, 120);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.35;
Object.assign(sol.shadow.camera, {left: -330, right: 330, top: 330, bottom: -330, near: 1, far: 1600});
escena.add(hemi, sol, sol.target);
const camara = new THREE.PerspectiveCamera(40, 1, 2, 4500);
const controles = new OrbitControls(camara, renderer.domElement);
controles.enableDamping = true;
controles.maxPolarAngle = THREE.MathUtils.degToRad(86);
controles.minDistance = 12;
controles.maxDistance = 1300;

const mundo = construirMundo(DATOS.vegetacion), ilustrativo = construirIlustrativo(), contexto = construirContexto();
escena.add(mundo, ilustrativo, contexto);
const efectos = createEfectos({renderer, scene: escena, getCamera: () => camara, getSun: () => sol, hemi, fog: escena.fog,
  opciones: {horaInicial: 10, exposicion: 0.86, ambiente: 0.8, exposicionNoche: 1.9, ambienteNoche: 2.6, entornoIntensidad: 0.24, sitio: {lat: ORIGEN[0], lon: ORIGEN[1]}}});

// ── Texturas del suelo: sólo en la vista; al exportar se retiran. ──
const conTextura = {pasto: ['pasto', 0.5], pastoCancha: ['pasto', 0.6], entorno: ['pasto', 0.4], bosque: ['pasto', 0.5], andador: ['concreto', 1], losa: ['concreto', 0.8], losaAzotea: ['concreto', 0.8], concreto: ['concreto', 1], asfalto: ['asfalto', 1], terracota: ['concreto', 1.3], supuesto: ['concreto', 1.3]};
const mapas = {}, cargador = new THREE.TextureLoader();
for (const [clave, [t, escala]] of Object.entries(conTextura)) {
  const m = material(clave), tex = cargador.load(TEXTURAS[t]);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(escala, escala); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  mapas[clave] = tex; m.userData.plano = m.color.clone();
}
// La textura oscurece: se compensa el color para conservar el tono medido.
function vestir(si) { for (const [clave, tex] of Object.entries(mapas)) { const m = material(clave); m.map = si ? tex : null; m.color.copy(m.userData.plano); if (si) m.color.multiplyScalar(clave.startsWith('pasto') ? 2.5 : clave === 'entorno' || clave === 'bosque' ? 1.9 : 1.22); m.needsUpdate = true; } }
vestir(true);

// ── Zonas ──
const gZonas = new THREE.Group(); gZonas.visible = false; escena.add(gZonas);
const linea = (a, color, y, grosor) => {
  const f = new THREE.Shape(a.map(([x, z]) => new THREE.Vector2(x, -z))), c = centroide(a);
  f.holes.push(new THREE.Path(a.map(([x, z]) => { const l = Math.hypot(c[0] - x, c[1] - z), k = grosor / l; return new THREE.Vector2(x + (c[0] - x) * k, -(z + (c[1] - z) * k)); })));
  const g = new THREE.ShapeGeometry(f); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide, toneMapped: false})); m.renderOrder = 8; return m;
};
for (const z of ZONAS) gZonas.add(linea(z.contorno, '#741d3c', 0.4, 0.7));
let resalte = null;

// ── Rótulos ──
const capa = $('rotulos'), rotulos = [];
function rotulo(html, x, y, z, clase, tipo, cerca = Infinity) { const d = document.createElement('div'); d.className = `rotulo ${clase}`; d.innerHTML = html; capa.append(d); const r = {d, p: new THREE.Vector3(x, y, z), tipo, cerca}; rotulos.push(r); return r; }
const posNombre = {'norte-1': [24, -129], 'norte-3': [42, -48], 'norte-5': [134, -76], 'sur-1': [0, 57]};
for (const e of EDIFICIOS) { const [x, z] = posNombre[e.id] ?? (e.centro ? e.centro : centroide(huellas(e)[0])); rotulo(e.nombre, x, alturaRotulo(e), z, 'dudoso', 'nombre'); }
for (const s of [FUTBOL7, SUPERFICIES.find(s => s.id === 'cancha-usos-multiples'), SUPERFICIES.find(s => s.id === 'explanada-sur')]) { const [x, z] = centroide(s.contorno); rotulo(s.nombre, x, 2, z, '', 'nombre'); }
rotulo(SOFTBOL.nombre, -160, 2, -108, '', 'nombre');
rotulo(VAGON.nombre, VAGON.centro[0], 6, VAGON.centro[1], '', 'nombre', 420);
rotulo('Acceso principal', ACCESO.centro[0], 8.5, ACCESO.centro[1], '', 'nombre');
for (const m of MENORES) { const [x, z] = centroide(m.contorno); rotulo('Sin identificar', x, m.alto + 2, z, 'dudoso', 'nombre', 330); }
for (const z of ZONAS) rotulo(z.id.slice(1), z.centro[0], 1.5, z.centro[1], 'z', 'zona').zona = z.id;

// ── Ficha ──
const PALABRA = {medido: 'Contorno medido', aproximado: 'Aproximado', ilustrativo: 'Ilustrativo'};
const etiqueta = p => `<span class="etq ${p}">${PALABRA[p]}</span>`;
function ficha(z) {
  if (!z) { $('ficha').innerHTML = `<h3>Campus completo</h3><p>14.67 ha junto a la carretera 199. Un conjunto de aulas al norte, otro al sur, bosque en medio y canchas al noroeste.</p><p>${ZONAS.filter(q => q.construido_m2 >= 100).length} zonas tienen construcción; las demás son canchas, andadores, pasto o bosque.</p><p class="nota">Elige una zona para ver qué hay, cómo se midió y qué falta confirmar.</p>`; return; }
  const tipos = z.elementos.slice(0, 7).map(e => `<li><span>${e.nombre}${e.precision === 'aproximado' ? ' ≈' : ''}</span><span>${e.m2.toLocaleString('es-MX')} m²</span></li>`).join('');
  $('ficha').innerHTML = `<h3>${z.id} · ${z.nombre}</h3><p>${etiqueta(z.precision)}${z.precision === 'medido' && z.elementos.some(e => e.tipo === 'edificio' && e.m2 > 40) ? ' <span class="etq aproximado">Altura y uso aproximados</span>' : ''}</p><p>${z.descripcion}</p><ul>${tipos}${z.arboles ? `<li><span>Copas de árbol ≈</span><span>${z.arboles}</span></li>` : ''}</ul>`;
}
for (const z of ZONAS) $('zona').add(new Option(`${z.id} · ${z.nombre}`, z.id));

// ── Cámara ──
let vuelo = null;
function volar(pos, mira, ms = 1100) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
  vuelo = {t0: performance.now(), ms, p0: camara.position.clone(), m0: controles.target.clone(), p1: new THREE.Vector3(...pos), m1: new THREE.Vector3(...mira)};
  if (!ms) { camara.position.copy(vuelo.p1); controles.target.copy(vuelo.m1); vuelo = null; }
}
const VISTAS = {
  general: ['Campus completo', [330, 265, 395], [5, 0, 5]], planta: ['Planta', [0, 640, 12], [0, 0, 6]],
  acceso: ['Acceso', [292, 26, 46], [205, 3, 12]], anular: ['Edificio anular', [262, 58, 104], [190, 2, 34]],
  abanico: ['Abanico norte', [240, 32, 20], [180, 4, -36]], norte: ['Conjunto norte', [205, 92, 60], [62, 0, -85]],
  sur: ['Conjunto sur', [35, 120, 285], [40, 0, 82]], canchas: ['Canchas', [-60, 100, -20], [-160, 0, -140]],
  celosia: ['Celosía de N3', [16, 7, -22], [44, 4.5, -47]], vagon: ['Vagón del Metro', [189, 9, 138], [180, 2, 112]],
};
let vistaActual = 'general';
function irVista(k, ms) { vistaActual = k; const [, p, m] = VISTAS[k]; volar(p, m, ms); marcarVista(); }
function marcarVista() { for (const b of $('vistas').children) b.setAttribute('aria-pressed', String(b.dataset.v === vistaActual)); }
for (const [k, [nombre]] of Object.entries(VISTAS)) { const b = document.createElement('button'); b.textContent = nombre; b.dataset.v = k; b.onclick = () => { elegir('', false); irVista(k); }; $('vistas').append(b); }

function elegir(id, mover = true, ms) {
  const z = ZONAS.find(q => q.id === id) ?? null;
  $('zona').value = z ? z.id : '';
  if (resalte) { escena.remove(resalte); resalte.geometry.dispose(); resalte = null; }
  if (z) { resalte = linea(z.contorno, '#e8a92c', 0.6, 2.2); escena.add(resalte); }
  for (const r of rotulos) if (r.zona) r.d.classList.toggle('activa', r.zona === z?.id);
  ficha(z);
  if (!mover) return;
  if (!z) { irVista('general', ms); return; }
  vistaActual = ''; marcarVista();
  const [x, y] = z.centro, alto = z.construido_m2 > 300 ? 1 : 0.92;
  volar([x + 46 * alto, 66 * alto, y + 74 * alto], [x, 1, y + 3], ms);
}
const paso = d => { const i = ZONAS.findIndex(z => z.id === $('zona').value); elegir(ZONAS[(i + d + ZONAS.length + (i < 0 && d < 0 ? 1 : 0)) % ZONAS.length].id); };
let recorrido = 0;
function parar() { clearInterval(recorrido); recorrido = 0; $('tour').setAttribute('aria-pressed', 'false'); $('tour').textContent = 'Recorrer las 50 zonas'; }
$('antes').onclick = () => { parar(); paso(-1); };
$('despues').onclick = () => { parar(); paso(1); };
$('zona').onchange = () => { parar(); elegir($('zona').value); };
$('tour').onclick = () => { if (recorrido) { parar(); return; } $('tour').setAttribute('aria-pressed', 'true'); $('tour').textContent = 'Detener el recorrido'; paso(1); recorrido = setInterval(() => (($('zona').value === 'Z50') ? parar() : paso(1)), 4200); };
controles.addEventListener('start', () => { vuelo = null; parar(); vistaActual = ''; marcarVista(); });

// ── Capas ──
const COLOR_PRECISION = {medido: '#4f9d76', fotos: '#4a7fb5', aproximado: '#e0912b', ilustrativo: '#7d8796'};
// En un edificio sólo está medido el contorno de la cubierta; muros y altura vienen de fotos o son supuestos.
const TECHO = new Set(['cubierta', 'costilla', 'canto', 'losaAzotea', 'losaAzotea2', 'barandal']);
const tinte = Object.fromEntries(Object.entries(COLOR_PRECISION).map(([k, color]) => [k, new THREE.MeshStandardMaterial({color, roughness: 0.85, side: THREE.DoubleSide})]));
const precisionDe = o => { for (let p = o; p; p = p.parent) if (p.userData?.precision) return p.name.startsWith('Edificio_') && !TECHO.has(o.material.name) ? (p.userData.fachadaDeFotos ? 'fotos' : 'aproximado') : p.userData.precision; return null; };
function pintarPrecision(si) {
  for (const raiz of [mundo, ilustrativo]) raiz.traverse(o => {
    if (!o.isMesh || o.material.map?.isCanvasTexture || o.parent?.name === 'Marca_copyright_modelo') return;
    if (si) { const p = precisionDe(o); if (!p) return; o.userData.propio ??= o.material; o.material = tinte[p]; } else if (o.userData.propio) { o.material = o.userData.propio; delete o.userData.propio; }
  });
  $('leyenda').hidden = !si;
  $('leyenda').innerHTML = [['medido', 'Contorno medido en la imagen (±1 a 3 m)'], ['fotos', 'Fachada según fotos de 2024, altura estimada'], ['aproximado', 'Forma o fachada supuesta'], ['ilustrativo', 'Ilustrativo: no se ve en la fuente']].map(([k, t]) => `<div><i style="background:${COLOR_PRECISION[k]}"></i>${t}</div>`).join('');
}
$('cZonas').onchange = () => { gZonas.visible = $('cZonas').checked; };
$('cPrecision').onchange = () => pintarPrecision($('cPrecision').checked);
$('cArbolado').onchange = () => { mundo.getObjectByName('Arbolado').visible = $('cArbolado').checked; };
$('cIlustrativo').onchange = () => { ilustrativo.visible = $('cIlustrativo').checked; };
function ponerHora(h) { $('hora').value = h; efectos.setHora(+h); $('horaTxt').textContent = formatoHora(+h); }
$('hora').oninput = () => ponerHora($('hora').value);

// ── Cuadro a cuadro ──
const v = new THREE.Vector3();
function acomodarRotulos() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight, conNombres = $('cRotulos').checked, conZonas = $('cZonas').checked, ocupado = [];
  const orden = rotulos.map(r => { v.copy(r.p); r.dist = v.distanceTo(camara.position); v.project(camara); r.sx = (v.x + 1) / 2 * w; r.sy = (1 - v.y) / 2 * h; r.ve = v.z < 1 && (r.tipo === 'zona' ? conZonas || r.d.classList.contains('activa') : conNombres && r.dist < r.cerca); return r; }).sort((a, b) => a.dist - b.dist);
  for (const r of orden) {
    if (r.ve) { r.w ||= r.d.offsetWidth; r.h ||= r.d.offsetHeight; const c = [r.sx - r.w / 2, r.sy - r.h, r.sx + r.w / 2, r.sy]; if (r.tipo === 'nombre' && ocupado.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])) r.ve = false; else if (r.tipo === 'nombre') ocupado.push(c); }
    r.d.style.visibility = r.ve ? 'visible' : 'hidden';
    if (r.ve) r.d.style.transform = `translate(${r.sx - r.w / 2}px,${r.sy - r.h}px)`;
  }
}
function ajustar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  renderer.setSize(w, h); efectos.resize(w, h, renderer.getPixelRatio());
  camara.aspect = w / h; camara.fov = w / h < 1 ? 56 : 40; camara.updateProjectionMatrix();
}
function cuadro() {
  if (vuelo) { const t = Math.min(1, (performance.now() - vuelo.t0) / vuelo.ms), k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; camara.position.lerpVectors(vuelo.p0, vuelo.p1, k); controles.target.lerpVectors(vuelo.m0, vuelo.m1, k); if (t >= 1) vuelo = null; }
  controles.update(); efectos.render(); acomodarRotulos();
}
let animando = true;
(function bucle() { requestAnimationFrame(bucle); if (animando) cuadro(); })();
addEventListener('resize', ajustar);

// ── Exportación: GLB y plano 2D, con y sin marca. Colores planos, sin cielo, contexto ni elementos ilustrativos. ──
async function planoPng(conMarca) {
  const {xMin, xMax, zMin, zMax, pxPorMetro} = PLANO, w = (xMax - xMin) * pxPorMetro, h = (zMax - zMin) * pxPorMetro;
  const salir = efectos.modoPlano(), niebla = escena.fog, vis = [ilustrativo.visible, contexto.visible, gZonas.visible];
  escena.fog = null; ilustrativo.visible = contexto.visible = gZonas.visible = false; vestir(false);
  const marca = mundo.getObjectByName('Marca_copyright_modelo'); marca.visible = conMarca;
  try {
    const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
    r.setPixelRatio(1); r.setSize(w, h, false); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputColorSpace = renderer.outputColorSpace; r.toneMapping = renderer.toneMapping; r.toneMappingExposure = 1.15;
    const cam = new THREE.OrthographicCamera(xMin, xMax, -zMin, -zMax, 1, 2500); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
    r.render(escena, cam);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(r.domElement, 0, 0);
    if (conMarca) { x.font = '600 20px "Segoe UI",Arial,sans-serif'; const t = 'copyright @gabrielhuav', a = x.measureText(t).width + 16; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(w - a - 8, h - 38, a, 30); x.fillStyle = '#741d3c'; x.textBaseline = 'middle'; x.fillText(t, w - a, h - 23); }
    r.dispose(); r.forceContextLoss();
    return await new Promise(ok => c.toBlob(ok, 'image/png'));
  } finally { salir(); escena.fog = niebla; [ilustrativo.visible, contexto.visible, gZonas.visible] = vis; marca.visible = true; vestir(true); }
}
/** Une vértices iguales y descarta las UV sin textura: el GLB pesa cerca de la tercera parte. */
function aligerar(g, conUv) {
  if (g.index) return g;
  const p = g.getAttribute('position').array, n = g.getAttribute('normal').array, u = g.getAttribute('uv')?.array, ya = new Map(), P = [], N = [], U = [], idx = [];
  for (let i = 0; i < p.length / 3; i++) {
    const v = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]].map(x => Math.round(x * 1000) / 1000), m = [n[i * 3], n[i * 3 + 1], n[i * 3 + 2]].map(x => Math.round(x * 100) / 100), k = v.join() + '|' + m.join();
    let j = ya.get(k); if (j === undefined) { j = P.length / 3; ya.set(k, j); P.push(...v); N.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]); if (conUv) U.push(u[i * 2], u[i * 2 + 1]); } idx.push(j);
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (conUv) r.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); r.setIndex(idx);
  return r;
}
async function glb(conMarca) {
  const marca = mundo.getObjectByName('Marca_copyright_modelo'), denso = mundo.getObjectByName('Arbolado'), ligero = arbolado(DATOS.vegetacion, true), cambios = [];
  marca.visible = conMarca; vestir(false); mundo.remove(denso); mundo.add(ligero);
  ligero.traverse(o => { const c = o.geometry?.getAttribute('color'); if (c) { const b = new Uint8Array(c.count * 4); for (let i = 0; i < c.count; i++) b.set([c.getX(i), c.getY(i), c.getZ(i), 1].map(v => Math.round(Math.min(1, v) * 255)), i * 4); o.geometry.setAttribute('color', new THREE.BufferAttribute(b, 4, true)); } });
  mundo.traverse(o => { if (o.isMesh) { cambios.push([o, o.geometry]); o.geometry = aligerar(o.geometry, !!o.material.map); } });
  try { return new Blob([await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true})], {type: 'model/gltf-binary'}); } finally { for (const [o, g] of cambios) o.geometry = g; mundo.remove(ligero); mundo.add(denso); marca.visible = true; vestir(true); }
}

ajustar(); elegir('', false); ponerHora(10); irVista('general', 0);
window.upiip = {THREE, camara, controles, elegir, irVista, volar, ponerHora, planoPng, glb, mundo, cuadro, VISTAS, ZONAS, PLANO, pausar: si => { animando = !si; }, info: () => renderer.info.render, listo: true};
