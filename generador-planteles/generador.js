// Visor y exportador de maquetas. Exporta con el mismo contrato que el editor de ESCOM:
// <GLB> y <GLB>_sin_marca, plano_2d.png y plano_2d_sin_marca.png (cámara ortográfica fija, RGBA transparente).
// Servido por servidor.mjs lee planteles.json y cada maqueta.json, y guarda en campus-<slug>/.
// En Visor_planteles_autonomo.html (construir-visor.mjs) los datos vienen incrustados y la exportación descarga los archivos.
import * as THREE from 'three';
import {OrbitControls} from 'orbit';
import {GLTFExporter} from 'exporter';
import {construirMundo, rotulos as calcularRotulos} from 'escena';
import {createEfectos} from 'efectos';
import {crearAcabado} from 'acabado-planteles';
import {crearControlZonas} from 'control-zonas';
import {crearTraficoEscuela} from 'trafico-escuela';
import {autosDeCajas, datosDeMaqueta} from 'red-escuela';

const EMBEBIDOS = window.PLANTELES_EMBEBIDOS ?? null;
// Copia publicada (sitio-web/construir.mjs): sin exportación y con la marca siempre visible.
const PUBLICADO = document.documentElement.dataset.copyright === 'fijo';

const $ = id => document.getElementById(id);
const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor('#edf1ed');
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
lienzo.prepend(renderer.domElement);

const escena = new THREE.Scene();
// Niebla, cielo y acabados son sólo de la vista (como en ESCOM): no entran al GLB ni al plano 2D. Autos y personas van en el GLB, como en la UAM.
const nieblaVista = new THREE.Fog('#edf1ed', 1400, 2600);
escena.fog = nieblaVista;
const hemi = new THREE.HemisphereLight('#ffffff', '#8b8f7a', 1.25);
escena.add(hemi);
const sol = new THREE.DirectionalLight('#fff4e0', 2.1);
sol.position.set(-180, 320, -120);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.5;
escena.add(sol, sol.target);

const perspectiva = new THREE.PerspectiveCamera(42, 1, 1, 4000);
const ortografica = new THREE.OrthographicCamera(-100, 100, 100, -100, 1, 2500);
let camara = perspectiva;
const controles = new OrbitControls(camara, renderer.domElement);
const acabado = crearAcabado({scene: escena});
const efectos = createEfectos({renderer, scene: escena, getCamera: () => camara, getSun: () => sol, hemi, fog: escena.fog,
  opciones: {exposicion: 0.8, ambiente: 0.72, exposicionNoche: 1.9, ambienteNoche: 2.6, entornoIntensidad: 0.2}});
controles.enableDamping = true;
controles.maxPolarAngle = THREE.MathUtils.degToRad(80);

const trafico = crearTraficoEscuela({escena, control: $('conOsm').closest('label')});

let maqueta = null, mundo = null, rotulos = [];
let rotulosIntegrados, planoGeneral = false;
const planteles = EMBEBIDOS ? EMBEBIDOS.planteles : await fetch('planteles.json').then(r => r.json());
for (const [slug, p] of Object.entries(planteles)) $('plantel').add(new Option(p.nombre, slug));
// Pages añade al final los planteles que tienen un visor 3D independiente.
if ($('otrosVisores')) $('plantel').append($('otrosVisores').content);
const pedido = new URLSearchParams(location.search).get('plantel');
if (pedido && planteles[pedido]) $('plantel').value = pedido;
if (EMBEBIDOS && $('exportar')) $('exportar').textContent = 'Descargar GLB y PNG';

function estado(texto) { $('estado').textContent = texto; }

function actualizarURL(slug, zona) {
  const url = new URL(location.href);
  if (url.searchParams.get('plantel') !== slug) {
    url.searchParams.delete('origen');
    url.searchParams.delete('destino');
  }
  url.searchParams.set('plantel', slug);
  if (zona) url.searchParams.set('zona', zona);
  else url.searchParams.delete('zona');
  if (url.href !== location.href) {
    try { history.replaceState(null, '', url); }
    catch (error) { if (location.protocol !== 'file:') throw error; }
  }
}

const zonas = crearControlZonas({lienzo, enfocar, ver3d, cambiarURL: id => {
  actualizarURL(maqueta.unidad.slug, id);
  vistaPendiente = true;
}});

async function leerZonas(slug) {
  if (EMBEBIDOS) return EMBEBIDOS.zonas[slug];
  const r = await fetch('zonas-visor.json?plantel=' + encodeURIComponent(slug), {cache: 'no-store'});
  if (!r.ok) throw new Error('No se pudieron cargar las zonas de ' + slug);
  return r.json();
}

async function leerMaqueta(slug) {
  const m = await leerMaquetaBase(slug), e = m.entorno?.escuelaDetallada;
  if (e) try { m.escuelaDetallada = await leerEscuela(slug, e.archivo); }
  catch (error) { console.warn('Sin el detalle de la escuela: se dibuja su versión sencilla.', error); }
  return m;
}

/** Escuela con modelo propio dentro del plano general (escuela-detallada.js). Incrustada en el visor autónomo; en Pages es un archivo aparte que sólo baja quien abre ese plano. */
async function leerEscuela(slug, archivo) {
  const e = window.ESCUELAS_EMBEBIDAS?.[slug];
  if (e && typeof e === 'object') return e;
  const r = await fetch(e ?? `../campus-${slug}/${archivo}`, e ? {} : {cache: 'no-store'});
  if (!r.ok) throw new Error(`Falta ${archivo}`);
  return r.json();
}

async function leerMaquetaBase(slug) {
  if (EMBEBIDOS) {
    if (!EMBEBIDOS.maquetas[slug]) throw new Error(`El visor no incluye ${slug}`);
    return structuredClone(EMBEBIDOS.maquetas[slug]);
  }
  const r = await fetch(`../campus-${slug}/maqueta.json`, {cache: 'no-store'});
  if (!r.ok) throw new Error(`Falta campus-${slug}/maqueta.json`);
  return r.json();
}

// Si se cambia de plantel antes de que termine una carga, gana la última elección.
let ultimaCarga = 0;
let enfoque = null, vistaPendiente = true;

async function cargar(slug) {
  const esta = ++ultimaCarga;
  estado('Cargando…');
  const [nueva, catalogo] = await Promise.all([leerMaqueta(slug), leerZonas(slug).catch(e => {
    console.warn(e);
    return null;
  })]);
  if (esta !== ultimaCarga) return;
  $('plantel').value = slug;
  maqueta = nueva;
  if (mundo) escena.remove(mundo);
  mundo = construirMundo(maqueta);
  escena.add(mundo);
  acabado.azoteas(
    maqueta.edificios.filter(e => e.tipo !== 'cubierta').map(e => ({
      id: e.id,
      color: e.azotea || null,
      porDefecto: '#b9644f',
      poligonos: e.poligonos.map(p => p.exterior),
    })),
    maqueta.unidad.plano,
  );
  acabado.aplicar(mundo);
  trafico.construir(datosDeMaqueta(maqueta), {ocultar: autosDeCajas(mundo, slug), tope: slug === 'zacatenco' ? 120 : 46, fuera: ['upiig', 'upiiz'].includes(slug)});
  const {xMin, xMax, zMin, zMax} = maqueta.unidad.plano;
  const lado = Math.max(xMax - xMin, zMax - zMin);
  planoGeneral = slug === 'zacatenco';
  // El plano general mide casi dos kilómetros. La niebla de las escuelas lo taparía por completo.
  escena.fog = planoGeneral ? null : nieblaVista;
  efectos.onCambio = planoGeneral ? () => sol.position.setLength(lado) : null;
  efectos.setHora(efectos.getHora());
  Object.assign(sol.shadow.camera, {left: -lado, right: lado, top: lado, bottom: -lado, near: 1, far: planoGeneral ? lado * 2 : 1600});
  sol.shadow.camera.updateProjectionMatrix();
  rotulosIntegrados = mundo.getObjectByName('Rotulos_plano_general');
  rotulos = calcularRotulos(maqueta);
  $('rotulos').replaceChildren(...rotulos.map(r => {
    const d = document.createElement('div');
    d.className = 'rotulo';
    r.elemento = d;
    return d;
  }));
  actualizarRotulos();
  mundo.getObjectByName('Marca_copyright_modelo').visible = PUBLICADO || ($('conMarca')?.checked ?? true);
  ver3d();
  const zona = esta === 1 ? new URLSearchParams(location.search).get('zona') : '';
  actualizarURL(slug, zona);
  zonas.cargar(catalogo, maqueta, zona);
  if ($('croquis')) $('croquis').href = `../${slug}/`;
  const ident = maqueta.edificios.filter(e => e.identificado || e.incluye?.length).length;
  const aviso = maqueta.entorno?.detallesZonas?.aviso ?? maqueta.unidad.aviso ?? planteles[slug]?.aviso;
  estado(`${maqueta.unidad.nombre}: ${maqueta.edificios.length} construcciones, ${ident} identificadas en el croquis.\nPNG ${(xMax - xMin) * maqueta.unidad.plano.pxPorMetro}×${(zMax - zMin) * maqueta.unidad.plano.pxPorMetro}.` + (aviso ? `\n${aviso}` : ''));
  if (!catalogo) $('estado').textContent += '\nZonas no disponibles. Abre el visor autónomo o usa servidor.mjs.';
  window.dispatchEvent(new CustomEvent('plantelcargado', {detail: {slug}}));
}

function actualizarRotulos() {
  const osm = $('conOsm').checked, croquis = $('conRotulos').checked;
  if (rotulosIntegrados) rotulosIntegrados.visible = croquis;
  for (const r of rotulos) {
    const texto = [croquis && !rotulosIntegrados && r.identificado ? (r.texto || r.nombre) : '', osm ? r.osm : ''].filter(Boolean).join(' · ');
    r.elemento.textContent = texto;
    r.elemento.hidden = !texto;
    r.elemento.classList.toggle('osm', !r.identificado);
  }
}

function ajustar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  renderer.setSize(w, h);
  efectos.resize(w, h, renderer.getPixelRatio());
  perspectiva.aspect = w / h;
  perspectiva.updateProjectionMatrix();
  if (maqueta) encuadrarOrtografica(w / h);
  if (enfoque && camara === perspectiva) enfocar(enfoque);
  else if (planoGeneral && camara === perspectiva) ver3d();
  vistaPendiente = true;
}

function encuadrarOrtografica(aspecto) {
  const {xMin, xMax, zMin, zMax} = maqueta.unidad.plano;
  let ancho = xMax - xMin, alto = zMax - zMin;
  if (ancho / alto < aspecto) ancho = alto * aspecto; else alto = ancho / aspecto;
  const cx = (xMin + xMax) / 2, cz = (zMin + zMax) / 2;
  Object.assign(ortografica, {left: cx - ancho / 2, right: cx + ancho / 2, top: -(cz - alto / 2), bottom: -(cz + alto / 2)});
  ortografica.position.set(0, 1000, 0);
  ortografica.up.set(0, 0, -1);
  ortografica.lookAt(0, 0, 0);
  ortografica.updateProjectionMatrix();
}

function ver3d() {
  enfoque = null;
  vistaPendiente = true;
  const {xMin, xMax, zMin, zMax} = maqueta.unidad.plano;
  const lado = Math.max(xMax - xMin, zMax - zMin);
  camara = perspectiva;
  controles.object = camara;
  controles.enabled = true;
  const cx = (xMin + xMax) / 2, cz = (zMin + zMax) / 2;
  controles.target.set(cx, 0, cz);
  if (planoGeneral) {
    // Mirar al norte desde el sur. El borde más cercano determina la distancia
    // necesaria para que quepan tanto el ancho como el alto proyectado del plano.
    const angulo = THREE.MathUtils.degToRad(25);
    const horizontal = Math.sin(angulo), vertical = Math.cos(angulo);
    const semialto = (zMax - zMin) / 2;
    const radio = Math.max(semialto * vertical, (xMax - xMin) / (2 * camara.aspect));
    const distancia = semialto * horizontal + radio * 1.07 / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    camara.position.set(cx, distancia * vertical, cz + distancia * horizontal);
    controles.maxDistance = distancia * 1.5;
    camara.far = controles.maxDistance + lado;
  } else {
    const lejos = perspectiva.aspect >= 1 ? 1 : Math.max(1, (xMax - xMin) / lado * 1.55 / perspectiva.aspect);
    camara.position.set(cx - lado * 0.36 * lejos, lado * 0.77 * lejos, cz + lado * 0.93 * lejos);
    controles.maxDistance = Infinity;
    camara.far = 4000;
  }
  camara.updateProjectionMatrix();
  controles.update();
  $('vista3d').setAttribute('aria-pressed', 'true');
  $('planta').setAttribute('aria-pressed', 'false');
}

// Enfocar en metros del modelo. El ancho tiene en cuenta el formato vertical del móvil.
function enfocar(puntos) {
  if (!puntos?.length) return;
  ver3d();
  enfoque = puntos;
  const xs = puntos.map(p => p[0]), zs = puntos.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
  const angulo = THREE.MathUtils.degToRad(18), vertical = Math.cos(angulo), horizontal = Math.sin(angulo);
  const radio = Math.max((x1 - x0) / camara.aspect, (z1 - z0) * vertical) / 2;
  const distancia = Math.max(45, (z1 - z0) * horizontal / 2 + (radio * 1.16 + 6) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)));
  controles.maxDistance = Math.max(controles.maxDistance, distancia * 1.4);
  camara.far = Math.max(camara.far, distancia * 2);
  camara.position.set(x, distancia * vertical, z + distancia * horizontal);
  controles.target.set(x, 0, z);
  camara.updateProjectionMatrix();
  controles.update();
}

function verPlanta() {
  vistaPendiente = true;
  camara = ortografica;
  controles.enabled = false;
  encuadrarOrtografica(lienzo.clientWidth / lienzo.clientHeight);
  $('vista3d').setAttribute('aria-pressed', 'false');
  $('planta').setAttribute('aria-pressed', 'true');
}

const v = new THREE.Vector3();
controles.addEventListener('change', () => { vistaPendiente = true; });
let anterior = performance.now();
function dibujar() {
  requestAnimationFrame(dibujar);
  const ahora = performance.now(); trafico.paso((ahora - anterior) / 1000, camara); anterior = ahora;
  if (controles.enabled) controles.update();
  // De lejos, las capas del suelo quedan a centímetros unas de otras: acercar el plano inicial a lo más alto del mapa evita que parpadeen.
  const cerca = planoGeneral ? Math.max(1, Math.round((perspectiva.position.y - 35) / 12) * 5) : 1;
  if (perspectiva.near !== cerca) { perspectiva.near = cerca; perspectiva.updateProjectionMatrix(); }
  efectos.render();
  if (vistaPendiente) {
    vistaPendiente = false;
    zonas.dibujar(camara);
    window.dispatchEvent(new CustomEvent('vistacambiada', {detail: {camara}}));
  }
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  for (const r of rotulos) {
    if (r.elemento.hidden) continue;
    v.copy(r.posicion).project(camara);
    r.elemento.style.left = `${(v.x + 1) / 2 * w}px`;
    r.elemento.style.top = `${(1 - v.y) / 2 * h}px`;
    r.elemento.style.visibility = v.z < 1 ? 'visible' : 'hidden';
  }
}

/** PNG del encuadre fijo del plano, como planoBlob() del editor de ESCOM. */
async function planoPng(conMarca) {
  const {xMin, xMax, zMin, zMax, pxPorMetro} = maqueta.unidad.plano;
  const w = (xMax - xMin) * pxPorMetro, h = (zMax - zMin) * pxPorMetro;
  // El plano conserva los colores planos y la luz de referencia: sin cielo, niebla ni acabados.
  const salirPlano = efectos.modoPlano(), niebla = escena.fog;
  if (planoGeneral) sol.position.setLength(Math.max(xMax - xMin, zMax - zMin));
  acabado.activar(false); escena.fog = null; trafico.plano(true);
  try {
  const r = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.setClearColor(0, 0);
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.outputColorSpace = renderer.outputColorSpace;
  r.toneMapping = renderer.toneMapping;
  r.toneMappingExposure = renderer.toneMappingExposure;
  const cam = new THREE.OrthographicCamera(xMin, xMax, -zMin, -zMax, 1, 2500);
  cam.position.set(0, 1000, 0);
  cam.up.set(0, 0, -1);
  cam.lookAt(0, 0, 0);
  acabado.sinInyeccion(true);
  try { r.render(escena, cam); } finally { acabado.sinInyeccion(false); }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.drawImage(r.domElement, 0, 0);
  if (conMarca) {
    // Rótulo de esquina, como en ESCOM.
    const texto = 'copyright @gabrielhuav';
    ctx.font = `600 ${Math.round(13 * pxPorMetro / 4 + 3)}px "Segoe UI",Arial,sans-serif`;
    const ancho = ctx.measureText(texto).width + 12, alto = Math.round(13 * pxPorMetro / 4 + 3) + 10;
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.fillRect(w - ancho - 6, h - alto - 6, ancho, alto);
    ctx.fillStyle = maqueta.unidad.acento;
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, w - ancho, h - alto / 2 - 6);
  }
  r.dispose();
  r.forceContextLoss();
  return await new Promise((listo, falla) => c.toBlob(b => (b ? listo(b) : falla(new Error('No se pudo crear el PNG'))), 'image/png'));
  } finally { salirPlano(); acabado.activar(true); escena.fog = niebla; trafico.plano(false); }
}

async function glb() {
  const resultado = await new GLTFExporter().parseAsync(mundo, {binary: true, onlyVisible: true});
  return new Blob([resultado], {type: 'model/gltf-binary'});
}

const NOMBRES = {
  glb: () => maqueta.unidad.glb,
  'glb-sin-marca': () => maqueta.unidad.glb.replace(/\.glb$/, '_sin_marca.glb'),
  plano: () => 'plano_2d.png',
  'plano-sin-marca': () => 'plano_2d_sin_marca.png',
};

/** Sin servidor (visor autónomo) los archivos se descargan para copiarlos a campus-<slug>/. */
function descargar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

async function guardar(blob, archivo) {
  const slug = maqueta.unidad.slug;
  if (EMBEBIDOS) {
    const nombre = NOMBRES[archivo]();
    descargar(blob, nombre);
    return {archivo: nombre, bytes: blob.size};
  }
  const r = await fetch(`/guardar?plantel=${encodeURIComponent(slug)}&archivo=${encodeURIComponent(archivo)}`, {method: 'POST', body: blob});
  if (!r.ok) throw new Error(`${archivo}: ${await r.text()}`);
  return r.json();
}

async function exportar() {
  if (PUBLICADO) return;
  const boton = $('exportar');
  boton.disabled = true;
  const marca = mundo.getObjectByName('Marca_copyright_modelo');
  const visible = marca.visible;
  const etiquetas = rotulosIntegrados;
  const mostrarEtiquetas = etiquetas?.visible;
  try {
    if (etiquetas) etiquetas.visible = true;
    estado('Exportando con marca…');
    marca.visible = true;
    const r1 = await guardar(await glb(), 'glb');
    const r2 = await guardar(await planoPng(true), 'plano');
    estado('Exportando sin marca…');
    marca.visible = false;
    const r3 = await guardar(await glb(), 'glb-sin-marca');
    const r4 = await guardar(await planoPng(false), 'plano-sin-marca');
    estado(`${EMBEBIDOS ? 'Descargados para' : 'Guardados en'} campus-${maqueta.unidad.slug}/:\n` + [r1, r2, r3, r4].map(r => `${r.archivo} (${r.bytes} bytes)`).join('\n'));
  } catch (e) {
    estado(`Error: ${e.message}`);
  } finally {
    marca.visible = visible;
    if (etiquetas) etiquetas.visible = mostrarEtiquetas;
    boton.disabled = false;
  }
}

$('plantel').onchange = () => {
  const elegido = $('plantel').value;
  if (PUBLICADO && elegido.startsWith('../')) location.href = elegido;
  else cargar(elegido).catch(e => estado(e.message));
};
$('vista3d').onclick = () => enfoque ? enfocar(enfoque) : ver3d();
$('planta').onclick = verPlanta;
if ($('conMarca')) $('conMarca').onchange = () => { mundo.getObjectByName('Marca_copyright_modelo').visible = PUBLICADO || $('conMarca').checked; };
$('conRotulos').onchange = actualizarRotulos;
$('conOsm').onchange = actualizarRotulos;
if ($('exportar')) $('exportar').onclick = exportar;
addEventListener('resize', ajustar);
window.generador = {
  exportar, cargar, verPlanta, ver3d, enfocar, seleccionarZona: zonas.seleccionar,
  get maqueta() { return maqueta; }, get plantel() { return maqueta?.unidad.slug; },
  get camara() { return camara; }, get mundo() { return mundo; }, get zonas() { return zonas.datos; },
  escena, lienzo, controles, trafico,
};
ajustar();
await cargar($('plantel').value).catch(e => estado(e.message));
ajustar();
dibujar();
