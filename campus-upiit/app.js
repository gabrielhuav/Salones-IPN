// Visor de la UPIIT Tlaxcala, a partir de campus-upiip/app.js. Servido por servidor.mjs lee los JSON; Visor_UPIIT_autonomo.html los trae incrustados.
// El aviso de copyright es fijo: el visor no ofrece quitarlo.
import * as THREE from 'three';
import {crearRecorrido} from 'zonas-propias';
import {OrbitControls} from 'orbit';
import {GLTFExporter} from 'exporter';
import {ORIGEN, PLANO, EDIFICIOS, SUPERFICIES, DOMO, AGORA, CASETA, CALLE} from 'trazo';
import {centroide} from 'geometria';
import {construirMundo, construirIlustrativo, construirContexto, alturaRotulo, iluminar, material} from 'escena';
import {createEfectos, formatoHora} from 'efectos';
import {crearTraficoEscuela} from 'trafico-escuela';
import {datosDeTrafico} from 'trafico-datos';

const $ = id => document.getElementById(id);
const DATOS = window.UPIIT_EMBEBIDO ?? {vegetacion: await (await fetch('vegetacion.json')).json(), contexto: await (await fetch('contexto.json')).json(), zonas: await (await fetch('zonas.json')).json()};
const TEXTURAS = window.TEXTURAS_EMBEBIDAS ?? {concreto: '../campus-escom/texturas/concreto.jpg', asfalto: '../campus-escom/texturas/asfalto.jpg'};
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
escena.fog = new THREE.Fog('#dfe7e4', 380, 1100);
const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25);
const sol = new THREE.DirectionalLight('#fff4e0', 2.1);
sol.position.set(130, 210, 90);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.12;
Object.assign(sol.shadow.camera, {left: -190, right: 190, top: 190, bottom: -190, near: 1, far: 800});
escena.add(hemi, sol, sol.target);
const camara = new THREE.PerspectiveCamera(40, 1, 2, 4500);
const controles = new OrbitControls(camara, renderer.domElement);
controles.enableDamping = true;
controles.maxPolarAngle = THREE.MathUtils.degToRad(86);
controles.minDistance = 3;
controles.maxDistance = 620;

const mundo = construirMundo(DATOS.vegetacion), ilustrativo = construirIlustrativo(ZONAS.map(z => z.aPie.ojo)), contexto = construirContexto(DATOS.contexto);
escena.add(mundo, ilustrativo, contexto);
const trafico = crearTraficoEscuela({escena, control: $('cIlustrativo').closest('label')});
trafico.construir(datosDeTrafico(DATOS.contexto), {fuera: true});
const efectos = createEfectos({renderer, scene: escena, getCamera: () => camara, getSun: () => sol, hemi, fog: escena.fog,
  opciones: {horaInicial: 10, exposicion: 0.86, ambiente: 0.8, exposicionNoche: 1.9, ambienteNoche: 2.6, entornoIntensidad: 0.24, sitio: {lat: ORIGEN[0], lon: ORIGEN[1]}}});

// ── Noche: luminarias, sus halos y algunas ventanas encendidas. Es ilustrativo y no pasa al GLB ni al plano. ──
const encender = n => iluminar(ilustrativo, n);
efectos.onModoPlano = plano => encender(plano ? 0 : efectos.estado?.noche ?? 0);

// ── Texturas del suelo: sólo en la vista; al exportar se retiran. ──
const conTextura = {concreto: ['concreto', 1.4], explanada: ['concreto', 1.6], azotea: ['concreto', 0.9], muro: ['concreto', 1.6], muroClaro: ['concreto', 1.6], asfalto: ['asfalto', 1.2], calle: ['asfalto', 1.2]};
const mapas = {}, cargador = new THREE.TextureLoader();
for (const [clave, [t, escala]] of Object.entries(conTextura)) {
  const m = material(clave), tex = cargador.load(TEXTURAS[t]);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(escala, escala); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  mapas[clave] = tex; m.userData.plano = m.color.clone();
}
// La textura oscurece: se compensa el color para conservar el tono medido.
function vestir(si) { for (const [clave, tex] of Object.entries(mapas)) { const m = material(clave); m.map = si ? tex : null; m.color.copy(m.userData.plano); if (si) m.color.multiplyScalar(1.22); m.needsUpdate = true; } }
vestir(true);

// ── Rótulos ──
const capa = $('rotulos'), rotulos = [];
function rotulo(html, x, y, z, clase, tipo, cerca = Infinity) { const d = document.createElement('div'); d.className = `rotulo ${clase}`; d.innerHTML = html; capa.append(d); const r = {d, p: new THREE.Vector3(x, y, z), tipo, cerca}; rotulos.push(r); return r; }
for (const e of EDIFICIOS) if (!e.plataforma) { const [x, z] = centroide(e.contorno); rotulo(e.nombre, x, alturaRotulo(e), z + (e.id === 'gobierno' ? 14 : 0), e.id === 'gobierno' ? '' : 'dudoso', 'nombre', e.corto ? Infinity : 170); }
const LUGAR = {'patio-poniente': [-104, 8], explanada: [-36, 56], 'patio-maniobras': [10, -20], estacionamiento: [40, 6]};
for (const s of SUPERFICIES) rotulo(`${s.nombre} ≈`, LUGAR[s.id][0], 2, LUGAR[s.id][1], 'dudoso', 'nombre');
rotulo('Domo ≈', DOMO.centro[0], 21, DOMO.centro[1], 'dudoso', 'nombre', 260);
rotulo('Ágora ≈', AGORA.centro[0], 3.5, AGORA.centro[1], 'dudoso', 'nombre');
rotulo('Entrada principal ≈', CASETA.centro[0], 6, CASETA.centro[1], 'dudoso', 'nombre');
rotulo(CALLE.nombre, CALLE.puntos[0][0], 4, CALLE.puntos[0][1], '', 'nombre');
for (const [t, x, z] of [['Bulevar Guillermo Valle', 45, 34], ['Calle Justo Sierra', -124, 44], ['Calle Tepeticpac', 84, -36]]) rotulo(t, x, 1, z, 'calle', 'nombre', 420);

// ── Ficha ──
const PALABRA = {huella: 'Con huella', nombrada: 'Lugar aproximado', 'sin-dato': 'Sin dato'};
const etiqueta = c => `<span class="etq ${c}">${PALABRA[c]}</span>`;
function ficha(z) {
  if (!z) { const n = c => ZONAS.filter(q => q.clase === c).length; $('fichaZona').innerHTML = `<h3>Predio completo</h3><p>Unos 20 400 m² entre el bulevar Guillermo Valle, la calle Justo Sierra y la calle Tepeticpac.</p><p>${n('huella')} zonas tienen una huella real, ${n('nombrada')} sólo espacios de lugar aproximado y ${n('sin-dato')} no tienen dato.</p><p class="nota">Las fachadas y las alturas son supuestas. Elige una zona para ver qué hay y qué falta.</p>`; return; }
  const m2 = v => `${v.toLocaleString('es-MX')} m²`, li = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`;
  $('fichaZona').innerHTML = `<h3>${z.id} · ${z.nombre}</h3><p>${etiqueta(z.clase)}</p><p>${z.descripcion}</p><ul>${z.elementos.map(e => li(e.nombre + (e.precision === 'aproximado' ? ' ≈' : ''), m2(e.m2))).join('')}${z.sinCobertura_m2 > 20 ? li('Suelo sin confirmar', m2(z.sinCobertura_m2)) : ''}${z.copas ? li('Copas de árbol', z.copas) : ''}</ul><p class="nota">Falta: ${z.falta}</p>`;
}

// ── Cámara ──
let vuelo = null;
/** A pie se permite mirar un poco hacia arriba y acercarse más. */
function alPiso(si) { controles.maxPolarAngle = THREE.MathUtils.degToRad(si ? 104 : 86); camara.near = si ? 0.3 : 2; camara.updateProjectionMatrix(); }
function volar(pos, mira, ms = 1100) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
  vuelo = {t0: performance.now(), ms, p0: camara.position.clone(), m0: controles.target.clone(), p1: new THREE.Vector3(...pos), m1: new THREE.Vector3(...mira)};
  if (!ms) { camara.position.copy(vuelo.p1); controles.target.copy(vuelo.m1); vuelo = null; }
}
const VISTAS = {
  general: ['Predio completo', [78, 118, 176], [-28, 0, 4]], planta: ['Planta', [-22, 275, 5], [-22, 0, 4]],
  gobierno: ['Edificio de Gobierno', [-92, 34, 84], [-46, 4, 2]], entrada: ['Puerta principal', [-46, 5, 62], [-39, 4, 28]],
  domo: ['Domo', [-22, 27, 26], [-44, 8, -2]], explanada: ['Explanada', [6, 24, 92], [-36, 1, 48]],
  agora: ['Ágora', [38, 13, -28], [AGORA.centro[0], 1, AGORA.centro[1]]], norte: ['Edificio norte', [-104, 30, -34], [-44, 2, -48]],
  aulas: ['Zona oriente', [8, 34, 26], [50, 1, -26]], acceso: ['Acceso vehicular', [118, 18, 14], [60, 1, -10]],
};
let vistaActual = 'general', aPie = false;
function irVista(k, ms) { alPiso(false); vistaActual = k; const [, p, m] = VISTAS[k]; volar(p, m, ms); marcarVista(); }
function marcarVista() { for (const b of $('vistas').children) b.setAttribute('aria-pressed', String(b.dataset.v === vistaActual)); }
for (const [k, [nombre]] of Object.entries(VISTAS)) { const b = document.createElement('button'); b.textContent = nombre; b.dataset.v = k; b.onclick = () => { parar(); elegir('', false); irVista(k); }; $('vistas').append(b); }

const recorrido = crearRecorrido({
  zonas:ZONAS, camara, controles, informarZona:ficha,
  metodo:'Diez franjas del predio de Guillermo Valle, con cinco zonas de unos 409 m² por franja.',
  verTodo:ms => irVista('general', ms),
  mirar(posicion, objetivo, zona, ms) {
    vistaActual = '';
    marcarVista();
    alPiso(!!zona && aPie);
    if (zona && aPie) {
      const {ojo,mira} = zona.aPie;
      return volar([ojo[0],1.7,ojo[1]], mira, ms);
    }
    volar(posicion, objetivo, ms);
  }
});
const {elegir, parar} = recorrido;
$('pie').onclick = () => { aPie = !aPie; $('pie').setAttribute('aria-pressed', String(aPie)); const id = $('zona').value; if (id && id !== 'todas') elegir(id); else if (aPie) elegir('Z19'); };
// ── Buscador: zonas y lugares con nombre. ──
const DESTINOS = new Map([...ZONAS.map(z => [`${z.id} · ${z.nombre}`, z.id]), ...[...EDIFICIOS, ...SUPERFICIES, DOMO, AGORA, CASETA, CALLE].map(e => [e.nombre + (e.precision === 'dato' ? '' : ' ≈'), [...ZONAS].map(z => [z.elementos.find(q => q.id === e.id)?.m2 ?? 0, z.id]).sort((a, b) => b[0] - a[0])[0][1]])]);
for (const n of DESTINOS.keys()) $('destinos').append(new Option('', n));
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f≈]/g, '').toLowerCase().trim();
function buscar() { const q = llano($('buscar').value); if (!q) { $('hallado').textContent = ''; return; } const n = [...DESTINOS.keys()].find(k => llano(k) === q) ?? [...DESTINOS.keys()].find(k => llano(k).includes(q)); $('hallado').textContent = n ? '' : 'No hay un lugar con ese nombre en el mapa.'; if (n) { parar(); elegir(DESTINOS.get(n)); } }
$('buscar').onchange = buscar;
controles.addEventListener('start', () => { vuelo = null; parar(); vistaActual = ''; marcarVista(); });

// ── Capas ──
const COLOR_PRECISION = {dato: '#4f9d76', aproximado: '#e0912b', ilustrativo: '#7d8796'};
const tinte = Object.fromEntries(Object.entries(COLOR_PRECISION).map(([k, color]) => [k, new THREE.MeshStandardMaterial({color, roughness: 0.85, side: THREE.DoubleSide})]));
const precisionDe = o => { for (let p = o; p; p = p.parent) if (p.userData?.precision) return p.userData.precision; return null; };
function pintarPrecision(si) {
  for (const raiz of [mundo, ilustrativo]) raiz.traverse(o => {
    if (!o.isMesh || o.material.map?.isCanvasTexture || o.parent?.name === 'Marca_copyright_modelo') return;
    if (si) { const p = precisionDe(o); if (!p) return; o.userData.propio ??= o.material; o.material = tinte[p]; } else if (o.userData.propio) { o.material = o.userData.propio; delete o.userData.propio; }
  });
  $('leyenda').hidden = !si;
  $('leyenda').innerHTML = [['dato', 'Contorno de una base abierta'], ['aproximado', 'Lugar, fachada o altura supuestos'], ['ilustrativo', 'Ilustrativo: no sale de una fuente']].map(([k, t]) => `<div><i style="background:${COLOR_PRECISION[k]}"></i>${t}</div>`).join('');
}
$('cPrecision').onchange = () => pintarPrecision($('cPrecision').checked);
$('cContexto').onchange = () => { contexto.visible = $('cContexto').checked; };
$('cIlustrativo').onchange = () => { ilustrativo.visible = $('cIlustrativo').checked; trafico.ver($('cIlustrativo').checked); };
function ponerHora(h) { $('hora').value = h; efectos.setHora(+h); $('horaTxt').textContent = formatoHora(+h); encender(efectos.estado?.noche ?? 0); }
$('dia').onclick = () => ponerHora(11);
$('noche').onclick = () => ponerHora(20.5);
// La captura incluye la selección del visor. El plano exportable conserva sus capas propias.
$('foto').onclick = () => {
  cuadro();
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = renderer.domElement.width;
  c.height = renderer.domElement.height;
  x.drawImage(renderer.domElement, 0, 0);
  x.scale(c.width / lienzo.clientWidth, c.height / lienzo.clientHeight);
  x.lineJoin = 'round';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (const g of $('capaZonas').children) {
    const forma = g.querySelector('path'), numero = g.querySelector('text');
    const dibujo = new Path2D(forma.getAttribute('d')), estilo = getComputedStyle(forma);
    x.fillStyle = estilo.fill;
    x.globalAlpha = Number(estilo.fillOpacity);
    x.fill(dibujo, 'evenodd');
    x.globalAlpha = 1;
    x.strokeStyle = estilo.stroke;
    x.lineWidth = parseFloat(estilo.strokeWidth);
    x.stroke(dibujo);
    const letra = getComputedStyle(numero);
    if (letra.display === 'none') continue;
    x.font = letra.font;
    x.fillStyle = letra.fill;
    x.strokeStyle = letra.stroke;
    x.lineWidth = parseFloat(letra.strokeWidth);
    const sx = +numero.getAttribute('x'), sy = +numero.getAttribute('y');
    x.strokeText(numero.textContent, sx, sy);
    x.fillText(numero.textContent, sx, sy);
  }
  x.font = '700 16px "Segoe UI",Arial,sans-serif';
  x.textAlign = 'left';
  const t = 'copyright @gabrielhuav', a = x.measureText(t).width + 16;
  x.fillStyle = 'rgba(255,253,248,.92)';
  x.fillRect(lienzo.clientWidth - a - 10, lienzo.clientHeight - 38, a, 28);
  x.fillStyle = '#741d3c';
  x.fillText(t, lienzo.clientWidth - a - 2, lienzo.clientHeight - 24);
  const e = document.createElement('a');
  e.download = 'UPIIT_vista.png';
  e.href = c.toDataURL('image/png');
  e.click();
};
$('hora').oninput = () => ponerHora($('hora').value);

// ── Cuadro a cuadro ──
const v = new THREE.Vector3();
function acomodarRotulos() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight, conNombres = $('cRotulos').checked, ocupado = [];
  const orden = rotulos.map(r => { v.copy(r.p); r.dist = v.distanceTo(camara.position); v.project(camara); r.sx = (v.x + 1) / 2 * w; r.sy = (1 - v.y) / 2 * h; r.ve = v.z < 1 && conNombres && r.dist < r.cerca; return r; }).sort((a, b) => a.dist - b.dist);
  for (const r of orden) {
    if (r.ve) { r.w ||= r.d.offsetWidth; r.h ||= r.d.offsetHeight; const c = [r.sx - r.w / 2, r.sy - r.h, r.sx + r.w / 2, r.sy]; if (r.tipo === 'nombre' && ocupado.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])) r.ve = false; else if (r.tipo === 'nombre') ocupado.push(c); }
    r.d.style.visibility = r.ve ? 'visible' : 'hidden';
    if (r.ve) r.d.style.transform = `translate(${r.sx - r.w / 2}px,${r.sy - r.h}px)`;
  }
}
function ajustar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  renderer.setSize(w, h); efectos.resize(w, h, renderer.getPixelRatio());
  camara.aspect = w / h; camara.fov = w / h < 1 ? 58 : 40; camara.updateProjectionMatrix();
}
function cuadro() {
  if (vuelo) { const t = Math.min(1, (performance.now() - vuelo.t0) / vuelo.ms), k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; camara.position.lerpVectors(vuelo.p0, vuelo.p1, k); controles.target.lerpVectors(vuelo.m0, vuelo.m1, k); if (t >= 1) vuelo = null; }
  controles.update(); efectos.render(); acomodarRotulos(); recorrido.dibujar();
}
let animando = true, anterior = performance.now();
(function bucle() { requestAnimationFrame(bucle); const ahora = performance.now(); if (animando) { trafico.paso((ahora - anterior) / 1000, camara); cuadro(); } anterior = ahora; })();
addEventListener('resize', ajustar);

// ── Exportación: GLB y plano 2D, con y sin marca. Colores planos, sin cielo, contexto ni elementos ilustrativos. ──
async function planoPng(conMarca) {
  const {xMin, xMax, zMin, zMax, pxPorMetro} = PLANO, w = (xMax - xMin) * pxPorMetro, h = (zMax - zMin) * pxPorMetro;
  const salir = efectos.modoPlano(), niebla = escena.fog, vis = [ilustrativo.visible, contexto.visible];
  escena.fog = null; ilustrativo.visible = contexto.visible = false; trafico.plano(true); vestir(false);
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
  } finally { salir(); escena.fog = niebla; [ilustrativo.visible, contexto.visible] = vis; trafico.plano(false); marca.visible = true; vestir(true); }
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
  const marca = mundo.getObjectByName('Marca_copyright_modelo'), cambios = [];
  marca.visible = conMarca; vestir(false); encender(0);
  mundo.traverse(o => { if (o.isMesh) { cambios.push([o, o.geometry]); o.geometry = aligerar(o.geometry, !!o.material.map); } });
  try { return new Blob([await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true})], {type: 'model/gltf-binary'}); } finally { for (const [o, g] of cambios) o.geometry = g; marca.visible = true; vestir(true); encender(efectos.estado?.noche ?? 0); }
}

ajustar(); ponerHora(11); irVista('general', 0); recorrido.iniciar();
window.upiit = {THREE, camara, controles, elegir, irVista, volar, ponerHora, planoPng, glb, mundo, cuadro, VISTAS, ZONAS, PLANO, DESTINOS, encender, pausar: si => { animando = !si; }, info: () => renderer.info.render, listo: true};
