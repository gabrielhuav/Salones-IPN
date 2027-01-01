// por-dentro.js · Vista de los interiores de ESCOM: corte por nivel, entrada a cada edificio y recorrido a pie por pasillos, escaleras y puentes.
// Sólo cambia la cámara y el recorte del visor: no entra al GLB, al plano ni a rutas.json, y no es una ruta de evacuación.
import * as THREE from 'three';
import {INTERIORES} from 'plantas-interiores';
import {caminosInteriores, caminoInterior} from 'interiores-escom';

const PISO = .32, OJO = 1.62, PASO = 4.2; // altura del piso, de los ojos (m) y velocidad del recorrido (m/s)
const NIVEL = ['PB', 'P1', 'P2'];

/** `ver(ojo, mira)` coloca la cámara a nivel de piso; `aviso(texto)` informa. */
export function crearPorDentro({$, scene, renderer, rutas, edificios, H, sol, ver, aviso, camara, controles}) {
  const red = caminosInteriores(INTERIORES, rutas), plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); let corte = null, marcha = null, linea = null;
  const alto = n => PISO + n * H;
  // Un lugar por edificio y nivel: el nodo del pasillo más central.
  const lugares = []; for (const b of edificios) for (let k = 0; k < b.floors; k++) {
    const l = red.nodos.flatMap((n, i) => n.nivel === k && n.edificios.includes(b.id) ? [i] : []); if (!l.length) continue;
    const cx = l.reduce((s, i) => s + red.nodos[i].x, 0) / l.length, cz = l.reduce((s, i) => s + red.nodos[i].z, 0) / l.length, d = i => Math.hypot(red.nodos[i].x - cx, red.nodos[i].z - cz);
    lugares.push({clave: b.id + '|' + k, nombre: b.name + (b.floors > 1 ? ' · ' + NIVEL[k] : ''), nodo: l.reduce((m, i) => d(i) < d(m) ? i : m)});
  }
  for (const id of ['lugarInterior', 'destinoInterior']) $(id).append(...lugares.map(l => new Option(l.nombre, l.clave)));
  const lugar = id => lugares.find(l => l.clave === $(id).value);
  $('destinoInterior').value = '5|2';

  function cortar(k) { corte = k; $('nivelCorte').value = k === null ? '' : String(k); plano.constant = k === null ? 0 : .25 + (k + 1) * H - .34; sol().castShadow = k === null; renderer.shadowMap.needsUpdate = true; }
  function parar() { marcha = null; $('caminarInterior').textContent = 'Caminar'; if (linea) { scene.remove(linea); linea.geometry.dispose(); linea.material.dispose(); linea = null; } controles.enabled = true; }
  function entrar() {
    parar(); cortar(null); const l = lugar('lugarInterior'), n = red.nodos[l.nodo];
    // Mira hacia el tramo interior más largo que sale de ahí.
    const t = red.tramos.filter(t => (t.de === l.nodo || t.a === l.nodo) && red.nodos[t.de].nivel === red.nodos[t.a].nivel).sort((a, b) => b.metros - a.metros)[0], o = t ? {...red.nodos[t.de === l.nodo ? t.a : t.de]} : {x: n.x + 1, z: n.z}, y = alto(n.nivel) + OJO;
    const centro = l.clave === 'AUD|0' && edificios.find(b => b.id === 'AUD').polygons[0]; // el Auditorio se mira hacia el estrado, al fondo
    if (centro) { o.x = centro.reduce((s, p) => s + p[0], 0) / centro.length - 895; o.z = centro.reduce((s, p) => s + p[1], 0) / centro.length - 390; }
    const solo = ['CAF', 'CAFE'].includes(l.clave.split('|')[0]) ? -1 : 1; // aquí el tramo sale a la calle: se mira hacia dentro
    const d = Math.hypot(o.x - n.x, o.z - n.z) || 1;
    ver([n.x, y, n.z], [n.x + solo * (o.x - n.x) / d * 2.2, y - .05, n.z + solo * (o.z - n.z) / d * 2.2]); aviso('Estás en ' + l.nombre + '.');
  }
  function puntosDe(pasos) {
    const p = [], pon = (x, n, z) => { const q = new THREE.Vector3(x, alto(n), z); if (!p.length || p.at(-1).distanceTo(q) > .05) p.push(q); };
    for (const {de, a, t} of pasos) { const u = red.nodos[de], v = red.nodos[a]; pon(u.x, u.nivel, u.z); if (t.puntos) for (const [x, z, n] of t.de === de ? t.puntos : [...t.puntos].reverse()) pon(x, n, z); pon(v.x, v.nivel, v.z); }
    return p;
  }
  function caminar() {
    if (marcha) { parar(); return; } const a = lugar('lugarInterior'), b = lugar('destinoInterior'); if (a === b) { aviso('Elige dos lugares distintos.'); return; }
    const r = caminoInterior(red, a.nodo, b.nodo); if (!r) { aviso('No hay camino entre esos lugares.'); return; }
    parar(); cortar(null); const p = puntosDe(r.pasos), s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + p[i].distanceTo(p[i - 1]));
    linea = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p.map(q => q.clone().setY(q.y + .06))), new THREE.LineBasicMaterial({color: '#ffb02e', toneMapped: false})); linea.name = 'Recorrido_interior'; scene.add(linea);
    marcha = {p, s, d: 0, mira: null}; ver([p[0].x, p[0].y + OJO, p[0].z], [p[1].x, p[1].y + OJO, p[1].z]); controles.enabled = false; $('caminarInterior').textContent = 'Detener';
    aviso(`De ${a.nombre} a ${b.nombre}: unos ${Math.round(s.at(-1) / 5) * 5} m, ${r.pasos.filter(q => q.t.tipo === 'escalera').length} tramos de escalera y ${r.pasos.some(q => q.t.tipo === 'puente') ? 'pasando por los puentes' : 'sin pasar por los puentes'}.`);
  }
  const en = d => { const {p, s} = marcha; let i = 1; while (i < s.length - 1 && s[i] < d) i++; return p[i - 1].clone().lerp(p[i], Math.max(0, Math.min(1, (d - s[i - 1]) / (s[i] - s[i - 1] || 1)))); };
  /** Avanza el recorrido dt segundos. */
  function paso(dt) {
    if (!marcha) return; marcha.d += PASO * dt; const fin = marcha.s.at(-1), q = en(Math.min(marcha.d, fin)), m = en(Math.min(marcha.d + 2.4, fin)); q.y += OJO; m.y += OJO - .1;
    if (m.distanceTo(q) > .6) { marcha.mira = marcha.mira ? marcha.mira.lerp(m.clone().sub(q).normalize(), Math.min(1, dt * 3.5)) : m.clone().sub(q).normalize(); }
    const mira = marcha.mira || new THREE.Vector3(1, 0, 0), c = camara(); c.position.copy(q); controles.target.copy(q).addScaledVector(mira, 2.2); c.lookAt(controles.target);
    if (marcha.d >= fin) { parar(); aviso('Llegaste a ' + lugar('destinoInterior').nombre + '.'); }
  }
  $('nivelCorte').onchange = e => { parar(); cortar(e.target.value === '' ? null : Number(e.target.value)); };
  $('entrarInterior').onclick = entrar; $('caminarInterior').onclick = caminar;
  /** Dibuja con el recorte puesto y lo retira: las exportaciones y el mapa de suelo nunca lo ven. */
  return {paso, parar, cortar, lugares, dibujar(f) { if (corte === null) return f(); renderer.clippingPlanes = [plano]; try { return f(); } finally { renderer.clippingPlanes = []; } }, get cortado() { return corte !== null; }};
}
