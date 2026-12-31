// trafico-escuela.js · Dibuja los vehículos de carros/ en los visores de las escuelas: los que circulan (red-escuela.js) y los estacionados.
// Sólo vista: nada entra al GLB ni al plano 2D, que conservan los autos sencillos de la maqueta. Lo usan generador.js, UPIIH, UPIIP y UPIIT.
import * as THREE from 'three';
import {tallerDeCarros} from 'carros-dibujo';
import {pinturaDe, tipoAlAzar} from 'catalogo-carros';
import {VEHICULOS, tipoEnVia, motoAlAzar, esMoto, largoDeTipo, soloCentral, pinturaDeVehiculo} from 'catalogo-vehiculos';
import {vehiculo} from 'vehiculos-dibujo';
import {construirRed, crearSimulacion, azarDe} from 'red-escuela';

/** Capa donde se guardan los autos sencillos de la maqueta mientras se ven los de carros/. */
const CAPA = 5, CERCA = 48, MAX_QUIETOS = 520;
const anchoDe = t => (esMoto(t) ? .8 : VEHICULOS[t] ? VEHICULOS[t].ancho + .45 : 2.25);

function sombra() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), im = x.createImageData(64, 64), s = q => { const t = Math.max(0, Math.min(1, (1 - q) / .34)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) im.data[(j * 64 + i) * 4 + 3] = 150 * s(Math.abs(i / 31.5 - 1)) * s(Math.abs(j / 31.5 - 1));
  x.putImageData(im, 0, 0);
  return {geo: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat: new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})};
}

/** escena: donde se cuelga el grupo. control: elemento donde va el selector de tráfico. */
export function crearTraficoEscuela({escena, control = null, nivel = 'medio'}) {
  const grupo = new THREE.Group(); grupo.name = 'Trafico_del_visor'; escena.add(grupo);
  const taller = tallerDeCarros(), {geo: gs, mat: ms} = sombra(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(), color = new THREE.Color();
  // Un grupo corto de diseños por visita: cada diseño distinto es una malla más que dibujar.
  const azar = azarDe(Math.floor(Math.random() * 1e9)), auto = () => { for (let i = 0; i < 40; i++) { const t = tipoAlAzar(azar()); if (!VEHICULOS[t] && (!foraneo || /^d\d/.test(t))) return t; } return 'd001'; };
  // Fuera del Valle de México no circulan los taxis, las patrullas ni los micros de aquí: `foraneo` deja sólo autos y motos comunes.
  let foraneo = false, AUTOS, MOTOS, AVENIDA; const surtir = () => { AUTOS = Array.from({length: 24}, auto); MOTOS = Array.from({length: 3}, () => motoAlAzar(azar())); AVENIDA = Array.from({length: 26}, () => { for (let i = 0; i < 20 && !foraneo; i++) { const t = tipoEnVia(azar(), 'avenida'); if (!soloCentral(t)) return t; } return auto(); }); };
  const de = (l, u) => l[Math.min(l.length - 1, Math.floor(u * l.length))], tipoDe = (u, via) => via === 'avenida' ? de(AVENIDA, u) : via === 'calle' && u < .08 ? de(MOTOS, u / .08) : de(AUTOS, u);
  const pintura = (t, u) => VEHICULOS[t] ? pinturaDeVehiculo(t, u) : pinturaDe(t, u), geometria = (t, fino) => VEHICULOS[t] ? vehiculo(t, fino, 0) : taller.geometria(t, fino);

  const mallas = new Map(); let sim = null, red = null, quietos = [], sencillos = [], ultima = null, pausa = 0, enPlano = false, cupoM = 46, tapete = null;
  function malla(clase, tipo, fino, cupo) {
    const k = `${clase}|${tipo}|${fino}`; let x = mallas.get(k); if (x) return x;
    x = new THREE.InstancedMesh(geometria(tipo, fino), taller.mat, cupo); x.name = `Trafico_${tipo}`; x.frustumCulled = false; x.receiveShadow = true; x.count = 0; x.userData.clase = clase;
    x.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 3).fill(1), 3); if (clase === 'anda') { x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.instanceColor.setUsage(THREE.DynamicDrawUsage); } grupo.add(x); mallas.set(k, x); return x;
  }
  const tapeteDe = (n, clase) => { const x = new THREE.InstancedMesh(gs, ms, n); x.name = 'Trafico_sombra'; x.frustumCulled = false; x.count = 0; x.renderOrder = 1; x.userData.clase = clase; if (clase === 'anda') x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); grupo.add(x); return x; };
  const poner = (x, a, b, c, giro, sx, sy = sx, sz = sx) => { q.setFromAxisAngle(eje, giro); m.compose(p.set(a, b, c), q, e.set(sx, sy, sz)); x.setMatrixAt(x.count++, m); };
  const pintar = (x, t, u) => x.setColorAt(x.count, color.set(pintura(t, u)));
  const cerrar = clase => { for (const x of mallas.values()) if (x.userData.clase === clase) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = x.instanceColor.needsUpdate = true; } };
  const distancia = (cam, x, y, z) => cam?.isPerspectiveCamera ? Math.hypot(cam.position.x - x, cam.position.y - y, cam.position.z - z) : Infinity;

  /** Los estacionados sólo se rehacen cuando la cámara se movió: el resto del tiempo no cuestan nada en el procesador. */
  function dibujarQuietos(cam) {
    for (const x of mallas.values()) if (x.userData.clase === 'quieto') x.count = 0; tapete.quieto.count = 0;
    const lista = quietos.map(f => [distancia(cam, f.x, f.y, f.z), f]); if (lista.length > MAX_QUIETOS && cam?.isPerspectiveCamera) lista.sort((a, b) => a[0] - b[0]);
    for (const [d, f] of lista.slice(0, MAX_QUIETOS)) { const x = malla('quieto', f.tipo, d < CERCA, quietos.length); pintar(x, f.tipo, f.tono); poner(x, f.x, f.y, f.z, f.giro, 1); poner(tapete.quieto, f.x, f.y + .012, f.z, f.giro, anchoDe(f.tipo), 1, f.L + .7); }
    cerrar('quieto'); tapete.quieto.visible = tapete.quieto.count > 0; tapete.quieto.instanceMatrix.needsUpdate = true;
  }
  function dibujar(cam) {
    for (const x of mallas.values()) if (x.userData.clase === 'anda') x.count = 0; const s = tapete.anda; s.count = 0;
    for (const v of sim.vehiculos) { if (v.escala < .03) continue; const x = malla('anda', v.tipo, distancia(cam, v.x, v.y, v.z) < CERCA, cupoM + 4), g = Math.atan2(v.ux, v.uz); if (x.count >= cupoM + 4) continue; pintar(x, v.tipo, v.tono); poner(x, v.x, v.y, v.z, g, v.escala); poner(s, v.x, v.y + .012, v.z, g, anchoDe(v.tipo) * v.escala, 1, (v.L + .7) * v.escala); }
    cerrar('anda'); s.visible = s.count > 0; s.instanceMatrix.needsUpdate = true;
  }
  const mostrar = () => { grupo.visible = !enPlano; for (const o of sencillos) o.layers.set(enPlano ? 0 : CAPA); };

  let selector = null;
  if (control) {
    const l = document.createElement('label'); l.className = 'capa'; l.append('Tráfico '); selector = document.createElement('select'); selector.id = 'nivelTrafico'; selector.setAttribute('aria-label', 'Cantidad de tráfico'); selector.style.cssText = 'width:auto;flex:1;margin:0';
    for (const [v, t] of [['apagado', 'Sólo estacionados'], ['bajo', 'Poco'], ['medio', 'Normal'], ['alto', 'Mucho']]) selector.add(new Option(t, v)); selector.value = nivel; selector.onchange = () => { nivel = selector.value; sim?.ajustar(nivel); }; l.append(selector); control.after(l);
  }
  return {
    grupo, get simulacion() { return sim; }, get red() { return red; }, get quietos() { return quietos.length; },
    /** datos: lo que pide construirRed. ocultar: mallas de los autos sencillos. yQuietos: altura del piso de los cajones. tope: máximo de vehículos. fuera: la escuela no está en el Valle de México. */
    construir(datos, {ocultar = [], yQuietos = .095, tope = 46, fuera = false} = {}) {
      foraneo = fuera; surtir();
      for (const x of [...grupo.children]) { grupo.remove(x); x.dispose(); } mallas.clear();
      sencillos = ocultar.filter(Boolean); red = construirRed(datos); cupoM = tope;
      quietos = red.fijos.map((f, i) => { const u = azar(), t = u < .04 ? de(MOTOS, u / .04) : de(AUTOS, azar()), ang = Math.atan2(Math.cos(f[2]), Math.sin(f[2])); return {x: f[0], y: f[4] ?? yQuietos, z: f[1], giro: ang + (i % 5 ? 0 : Math.PI), tipo: t, tono: azar(), L: largoDeTipo(t) ?? 4.4}; });
      tapete = {quieto: tapeteDe(Math.max(1, Math.min(MAX_QUIETOS, quietos.length)), 'q'), anda: tapeteDe(tope + 4, 'a')};
      sim = crearSimulacion(red, {tipoDe, largoDe: largoDeTipo, semilla: Math.floor(azar() * 1e9), tope}); sim.ajustar(nivel);
      if (selector) selector.disabled = !sim.cupo() && nivel !== 'apagado'; ultima = null; mostrar(); dibujarQuietos(null); dibujar(null);
    },
    /** Mientras se exporta el plano 2D vuelven los autos sencillos. */
    plano(si) { enPlano = si; mostrar(); },
    ver(si) { grupo.visible = si && !enPlano; },
    paso(dt, cam) {
      if (!sim || !grupo.visible) return; const n = Math.min(.12, Math.max(0, dt)); if (n > .06) { sim.avanzar(n / 2); sim.avanzar(n / 2); } else if (n) sim.avanzar(n); dibujar(cam);
      if ((pausa -= n) <= 0) { pausa = .4; const c = cam?.position; if (!ultima || !c || ultima.distanceToSquared(c) > 9) { ultima = c ? c.clone() : null; dibujarQuietos(cam); } }
    },
  };
}
