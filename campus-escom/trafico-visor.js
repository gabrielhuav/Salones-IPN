// trafico-visor.js · Dibuja el tráfico de trafico-escom.js en el visor y atiende sus controles. Sólo en la vista: no entra al GLB ni al plano 2D.
// Los vehículos se mueven con mallas instanciadas y sombra de contacto propia, para no recalcular el mapa de sombras del campus en cada cuadro.
import * as THREE from 'three';
import {BASE_ROUTES} from 'route-data';
import {TRANSPORTE} from 'accesos-escom';
import {CAMINO} from 'calles-escom';
import {tallerDeCarros} from 'carros-dibujo';
import {pinturaDe} from 'catalogo-carros';
import {VEHICULOS, tipoEnVia, motoAlAzar, esMoto, largoDeTipo, pinturaDeVehiculo} from 'catalogo-vehiculos';
import {vehiculo} from 'vehiculos-dibujo';
import {crearSimulacion, SEMAFOROS, luz, CUPO, PASO_TROLEBUS} from 'trafico-escom';
import {crearMetro} from 'transporte-visor';

const CERCA = 55;
const PIEL = ['#c99a78', '#b98562', '#a8734f', '#d6ab8b', '#96643f'], ROPA = ['#3d4a5c', '#7b2f33', '#2f4f46', '#c9c5bb', '#4a5d7a', '#93744f', '#1f2328', '#a8483e', '#d8d4cc', '#5d6f52'], PANTALON = ['#27303d', '#1d1f24', '#3a4658', '#5b5142', '#2d3a4f'], MOCHILA = ['#1c1d20', '#2b3340', '#5a2326', '#33402f'];
const de = (l, u) => l[Math.floor(u * l.length) % l.length];

function unir(piezas) {
  const pos = [], nor = [], col = [], v = new THREE.Vector3(), n = new THREE.Vector3(), N = new THREE.Matrix3();
  for (const [geo, m, c = [1, 1, 1]] of piezas) { const g = geo.index ? geo.toNonIndexed() : geo; N.getNormalMatrix(m); for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m); n.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(N).normalize(); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(...c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), new THREE.Vector3(sx, sy, sz));
/** Caminante de 1,70 m que mira a +z. La pierna cuelga de la cadera (y = 0) para poder balancearla. */
function figura() {
  const C = THREE.CylinderGeometry;
  return {
    pierna: unir([[new C(.088, .062, .8, 6, 1, true), M(0, -.4, 0)], [new THREE.BoxGeometry(.1, .075, .25), M(0, -.832, .055), [.16, .15, .15]]]),
    torso: unir([[new C(.185, .15, .62, 7), M(0, 1.135, 0, 1, 1, .6)], [new C(.05, .04, .6, 5), M(-.225, 1.12, 0, 1, 1, 1, -.1)], [new C(.05, .04, .6, 5), M(.225, 1.12, 0, 1, 1, 1, .1)]]),
    cabeza: unir([[new C(.05, .058, .1, 6, 1, true), M(0, 1.47, 0)], [new THREE.SphereGeometry(.104, 8, 6), M(0, 1.6, .005, .95, 1.16, 1)], [new THREE.SphereGeometry(.113, 8, 3, 0, 6.2832, 0, 1.76), M(0, 1.612, -.018, .97, 1.13, 1.02), [.2, .15, .13]]]),
    mochila: unir([[new THREE.BoxGeometry(.27, .38, .13), M(0, 1.18, -.165)]]),
  };
}
function sombra() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), im = x.createImageData(64, 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const u = Math.abs(i / 31.5 - 1), v = Math.abs(j / 31.5 - 1), s = q => { const t = Math.max(0, Math.min(1, (1 - q) / .34)); return t * t * (3 - 2 * t); }; im.data[(j * 64 + i) * 4 + 3] = 150 * s(u) * s(v); }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c);
  return {geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})};
}

export function crearTrafico({scene, lugaresLibres = () => [], mundo = () => null, enfocar = null}) {
  const grupo = new THREE.Group(); grupo.name = 'Trafico_del_visor'; scene.add(grupo);
  const $ = id => document.getElementById(id), taller = tallerDeCarros(), color = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(), tmp = new THREE.Matrix4(), pose = {}, pieza = {};
  const instancias = (geo, mat, cupo, nombre) => { const x = new THREE.InstancedMesh(geo, mat, cupo); x.name = nombre; x.count = 0; x.frustumCulled = false; x.receiveShadow = true; x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grupo.add(x); return x; };
  // Cada diseño tiene una malla de cerca y otra ligera para lo que está lejos de la cámara; se crean la primera vez que ese diseño circula.
  const flota = new Map(), circulante = (tipo, lejos, parte = 0) => { const k = tipo + (parte ? '_remolque' : '') + (lejos ? '_lejos' : ''); let x = flota.get(k); if (!x) { flota.set(k, x = instancias(VEHICULOS[tipo] ? vehiculo(tipo, !lejos, parte) : taller.geometria(tipo, !lejos), taller.mat, CUPO.vehiculos, 'Trafico_' + k)); x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CUPO.vehiculos * 3).fill(1), 3); x.instanceColor.setUsage(THREE.DynamicDrawUsage); } return x; };
  const {geo: gs, mat: ms} = sombra(), sombras = instancias(gs, ms, CUPO.vehiculos * 2 + CUPO.peatones, 'Trafico_sombra'); sombras.receiveShadow = false; sombras.renderOrder = 1;
  const cuerpo = figura(), mg = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: .9, vertexColors: true}), gente = {pierna: instancias(cuerpo.pierna, mg, CUPO.peatones * 2, 'Peatones_piernas'), torso: instancias(cuerpo.torso, mg, CUPO.peatones, 'Peatones_torso'), cabeza: instancias(cuerpo.cabeza, mg, CUPO.peatones, 'Peatones_cabeza'), mochila: instancias(cuerpo.mochila, mg, CUPO.peatones, 'Peatones_mochila')};
  let buses = null;
  // ── Semáforos: postes fijos y una lámpara encendida por cabeza. ──
  const postes = new THREE.Group(); postes.name = 'Semaforos'; grupo.add(postes);
  const oscuro = new THREE.MeshStandardMaterial({color: '#2c3134', roughness: .6}), TONOS = {rojo: ['#ff3b30', 3.36], amarillo: ['#ffc02e', 3.02], verde: ['#3ddc6b', 2.68]}, cabezas = SEMAFOROS.map(s => {
    const [x, z, ux, uz] = s.en, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-ux, -uz); postes.add(g);
    const pieza = (geo, y, zz = 0, mat = oscuro) => { const o = new THREE.Mesh(geo, mat); o.position.set(0, y, zz); g.add(o); return o; };
    pieza(new THREE.CylinderGeometry(.07, .09, 2.5, 8), 1.25); pieza(new THREE.BoxGeometry(.42, 1.15, .3), 3.02);
    const lampara = pieza(new THREE.CircleGeometry(.14, 16), 3.36, .156, new THREE.MeshBasicMaterial({color: '#ff3b30'})); for (const y of [3.36, 3.02, 2.68]) pieza(new THREE.CircleGeometry(.14, 16), y, .153, new THREE.MeshStandardMaterial({color: '#454b4e', roughness: .4}));
    return {s, lampara, ultimo: ''}; });

  // ── Transporte ── el Metro funciona aparte del nivel de tráfico.
  let metro = null; try { metro = crearMetro(); grupo.add(metro.grupo); } catch (error) { console.error('Metro no disponible', error); }
  const segundos = (id, porDefecto) => +$(id).value || porDefecto, espera = n => n === null ? 'sin servicio' : n < 1 ? 'en la parada' : `en ${Math.max(5, Math.round(n / 5) * 5)} s`;
  const ESCOM = {ET: TRANSPORTE?.paradas.find(p => p.ref === '24'), WT: TRANSPORTE?.paradas.find(p => p.ref === '13')}; let aviso = 0;
  function avisar() {
    const t = id => ESCOM[id] && sim ? espera(sim.proximoTrolebus(id, ESCOM[id].x, ESCOM[id].z)) : 'sin parada';
    $('avisoTrolebus').textContent = $('trolebusTrafico').checked ? `Próximo en ESCOM: hacia el oriente, ${t('ET')}; hacia el poniente, ${t('WT')}.` : 'Trolebús detenido.';
    $('avisoMetro').textContent = metro?.activo ? `Próxima llegada, ${espera(metro.sim.proximo(0)).replace('parada', 'estación')}; próxima salida, ${espera(metro.sim.proximo(1)).replace('parada', 'estación')}.` : 'Trenes detenidos.';
  }

  let sim = null;
  const leer = () => ({nivel: $('nivelTrafico').value || 'bajo', motos: $('motosTrafico').checked, maniobras: $('maniobrasTrafico').checked, trolebus: $('trolebusTrafico').checked, cadaTrole: segundos('pasoTrolebus', PASO_TROLEBUS.inicial), peatones: $('peatonesTrafico').checked, nivelPeatones: $('nivelPeatones').value || 'bajo'});
  function controles() {
    const a = leer(), apagado = a.nivel === 'apagado'; for (const id of ['motosTrafico', 'maniobrasTrafico']) $(id).disabled = apagado; $('pasoTrolebus').disabled = $('mandarTrolebus').disabled = !a.trolebus; $('pasoTrolebusTxt').textContent = a.cadaTrole + ' s';
    if (metro) { const on = $('metroTrafico').checked, cada = segundos('pasoMetro', 90); metro.activo = on; metro.sim.ajustar(cada); $('pasoMetroTxt').textContent = cada + ' s'; $('pasoMetro').disabled = $('mandarMetro').disabled = !on; } $('controlNivelPeatones').hidden = !a.peatones;
    postes.visible = $('semaforosTrafico').checked; sim?.ajustar(a);
    // El trolebús detenido de la maqueta se aparta mientras circulan los del tráfico (sigue en el GLB y el plano).
    const fijo = mundo()?.getObjectByName('Trolebus_unidad'), rotulo = mundo()?.getObjectByName('Trolebus_ruta'); for (const o of [fijo, rotulo]) if (o) o.layers.set(a.trolebus ? CAPA : 0); aviso = 0;
  }
  let CAPA = 5;
  for (const id of ['nivelTrafico', 'motosTrafico', 'maniobrasTrafico', 'semaforosTrafico', 'trolebusTrafico', 'peatonesTrafico', 'nivelPeatones', 'metroTrafico']) $(id).onchange = controles;
  for (const id of ['pasoTrolebus', 'pasoMetro']) $(id).oninput = controles;
  for (const [id, sitio] of [['verParada', 'parada'], ['verMetro', 'metro'], ['verAndador', 'andador']]) $(id).onclick = () => enfocar?.(sitio);
  $('mandarTrolebus').onclick = () => { sim?.mandarTrolebus(); aviso = 0; }; $('mandarMetro').onclick = () => { metro?.sim.mandar(); aviso = 0; };
  $('verAvenida').onclick = () => enfocar?.('avenida'); $('verInterna').onclick = () => enfocar?.('interna');

  const poner = (malla, x, y, z, giro, sx, sy = sx, sz = sx) => { q.setFromAxisAngle(eje, giro); m.compose(p.set(x, y, z), q, e.set(sx, sy, sz)); malla.setMatrixAt(malla.count++, m); };
  function dibujar(camara) {
    const todas = [sombras, ...Object.values(gente), ...flota.values(), ...(buses || [])]; for (const x of todas) x.count = 0;
    const cx = camara?.isPerspectiveCamera ? camara.position : null, anchoDe = v => v.tipo === 'trolebus' ? 2.9 : v.moto ? .8 : VEHICULOS[v.tipo] ? VEHICULOS[v.tipo].ancho + .45 : 2.25;
    for (const v of sim.vehiculos) {
      sim.pose(v, pose); const {x, y, z, giro, escala: s} = pose;
      if (v.tipo === 'trolebus') { if (buses) for (const b of buses) poner(b, x, y, z, giro - Math.PI / 2, s); }
      else { const lejos = !cx || (cx.x - x) ** 2 + (cx.y - y) ** 2 + (cx.z - z) ** 2 > CERCA * CERCA ? 1 : 0, piezas = VEHICULOS[v.tipo]?.partes;
        if (piezas?.length > 1) { piezas.forEach(([centro, largo], parte) => { const q = sim.posePieza(v, centro, largo, pieza), malla = circulante(v.tipo, lejos, parte); malla.setColorAt(malla.count, color.set(pinturaDeVehiculo(v.tipo, v.tono, parte))); poner(malla, q.x, q.y, q.z, q.giro, q.escala); poner(sombras, q.x, q.y + .012, q.z, q.giro, anchoDe(v) * q.escala, 1, (largo + .7) * q.escala); }); continue; }
        const auto = circulante(v.tipo, lejos); auto.setColorAt(auto.count, color.set(piezas ? pinturaDeVehiculo(v.tipo, v.tono) : pinturaDe(v.tipo, v.tono))); poner(auto, x, y, z, giro, s); }
      poner(sombras, x, y + .012, z, giro, anchoDe(v) * s, 1, (v.L + .7) * s);
    }
    for (const g of sim.gente) {
      const a = Math.sin(g.paso) * .5 * g.andando, h = g.alto; q.setFromAxisAngle(eje, g.giro); m.compose(p.set(g.x, g.y, g.z), q, e.set(h, h, h));
      for (const lado of [-1, 1]) { tmp.makeRotationX(-a * lado).setPosition(lado * .092, .87, 0); tmp.premultiply(m); gente.pierna.setMatrixAt(gente.pierna.count, tmp); gente.pierna.setColorAt(gente.pierna.count++, color.set(de(PANTALON, g.tonos[0]))); }
      gente.torso.setMatrixAt(gente.torso.count, m); gente.torso.setColorAt(gente.torso.count++, color.set(de(ROPA, g.tonos[1]))); gente.cabeza.setMatrixAt(gente.cabeza.count, m); gente.cabeza.setColorAt(gente.cabeza.count++, color.set(de(PIEL, g.tonos[2])));
      if (g.tonos[3] < .6) { gente.mochila.setMatrixAt(gente.mochila.count, m); gente.mochila.setColorAt(gente.mochila.count++, color.set(de(MOCHILA, g.tonos[3] / .6))); }
      poner(sombras, g.x, g.y + .012, g.z, g.giro, .75, 1, .75);
    }
    for (const x of todas) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }
    for (const c of cabezas) { const l = luz(c.s.id, c.s.fase, sim.tiempo); if (l !== c.ultimo) { c.ultimo = l; c.lampara.material.color.set(TONOS[l][0]); c.lampara.position.y = TONOS[l][1]; } }
  }
  return {
    grupo, get simulacion() { return sim; },
    /** Se llama cada vez que se reconstruye el campus: cambian los cajones libres y el trolebús que sirve de molde. */
    construir({capa = 5} = {}) {
      CAPA = capa; sim = crearSimulacion({cajones: lugaresLibres(), rutas: BASE_ROUTES, camino: CAMINO.puntos, paradas: TRANSPORTE?.paradas ?? [], tipoDe: tipoEnVia, motoDe: motoAlAzar, esMoto, largoDe: largoDeTipo});
      const molde = mundo()?.getObjectByName('Trolebus_unidad'), rotulo = mundo()?.getObjectByName('Trolebus_ruta');
      if (molde && !buses) { buses = [instancias(molde.geometry.clone(), molde.material, 12, 'Trafico_trolebus')]; if (rotulo) buses.push(instancias(rotulo.geometry.clone().translate(5.98, 2.72, 0), rotulo.material, 12, 'Trafico_trolebus_ruta')); }
      controles(); dibujar(null);
    },
    paso(dt, camara) { if (!sim || !grupo.visible) return; const n = Math.min(.12, dt); if (n > .06) { sim.avanzar(n / 2); sim.avanzar(n / 2); } else sim.avanzar(n); dibujar(camara); metro?.paso(n); if ((aviso -= n) <= 0) { aviso = .5; avisar(); } },
  };
}
