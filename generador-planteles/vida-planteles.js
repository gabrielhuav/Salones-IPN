// vida-planteles.js · Autos en los cajones y personas en los andadores, sólo para la vista.
// Cuelga de `scene`, no del mundo del plantel: no entra al GLB ni al plano 2D. Todo es decorativo y determinista:
// no es un conteo de autos ni de personas. Misma idea que vida-vista.js y gente-vista.js de ESCOM, en versión compacta.
import * as THREE from 'three';

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const COLORES_AUTO = ['#e9e9e6', '#c9ccd0', '#8f959b', '#2e3236', '#1d2a44', '#7a1f24', '#d8d4c8', '#44535f', '#b8b2a5', '#5b6b53'];
const ROPA = ['#3d4a5c', '#59606b', '#7b2f33', '#2f4f46', '#8a8f96', '#c9c5bb', '#4a5d7a', '#6b5a48', '#1f2328', '#93744f', '#a8483e', '#d8d4cc'];
const PANTALON = ['#27303d', '#1d1f24', '#3a4658', '#4b4f55', '#5b5142', '#2d3a4f', '#6f6a60'];
const PIEL = ['#c99a78', '#b98562', '#a8734f', '#d6ab8b', '#96643f', '#c08f6a'];

function dentro([x, z], anillo) {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, zi] = anillo[i], [xj, zj] = anillo[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) si = !si;
  }
  return si;
}

export function crearVidaPlanteles({scene}) {
  const grupo = new THREE.Group();
  grupo.name = 'Vida_de_vista';
  scene.add(grupo);
  const vaciar = () => { for (const m of grupo.children) { m.geometry?.dispose(); } grupo.clear(); };

  function instanciado(geo, colores, matrices, nombre) {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness: 0.6, metalness: 0.1}), matrices.length);
    matrices.forEach((mat, i) => { m.setMatrixAt(i, mat); m.setColorAt(i, new THREE.Color(colores[i])); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.name = nombre;
    m.userData.sinAcabado = true;
    grupo.add(m);
    return m;
  }

  /** maqueta: la de maqueta.json; mundo: el grupo de escena.js ya construido. */
  function construir(maqueta, mundo) {
    vaciar();
    const azar = azarDe(20261219);
    // Autos: dos tercios de los cajones, con color y pequeño desvío propios.
    const plazas = mundo.getObjectByName('Rayas_cajon')?.userData.plazas ?? [];
    const cuerpo = [], cabina = [], llantas = [], cCuerpo = [], cCabina = [], cLlantas = [];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [x, z, ang] of plazas) {
      if (azar() > 0.66) continue;
      const largo = 4.1 + azar() * 0.6, ancho = 1.75 + azar() * 0.15, giro = ang + (azar() - 0.5) * 0.06 + (azar() < 0.5 ? Math.PI : 0);
      e.set(0, -giro, 0); q.setFromEuler(e);
      const color = COLORES_AUTO[Math.floor(azar() * COLORES_AUTO.length)];
      m.compose(new THREE.Vector3(x, 0.09 + 0.2, z), q, new THREE.Vector3(largo * 0.86, 0.36, ancho * 0.96)); llantas.push(m.clone()); cLlantas.push('#1b1c1e');
      m.compose(new THREE.Vector3(x, 0.09 + 0.6, z), q, new THREE.Vector3(largo, 0.5, ancho)); cuerpo.push(m.clone()); cCuerpo.push(color);
      const dx = Math.cos(giro) * -0.25, dz = Math.sin(giro) * -0.25;
      m.compose(new THREE.Vector3(x + dx, 0.09 + 1.07, z + dz), q, new THREE.Vector3(largo * 0.52, 0.46, ancho * 0.88)); cabina.push(m.clone()); cCabina.push('#26303a');
    }
    if (cuerpo.length) {
      instanciado(new THREE.BoxGeometry(1, 1, 1), cCuerpo, cuerpo, 'Autos_carroceria');
      instanciado(new THREE.BoxGeometry(1, 1, 1), cCabina, cabina, 'Autos_cabina');
      instanciado(new THREE.BoxGeometry(1, 1, 1), cLlantas, llantas, 'Autos_bajos');
    }
    // Personas: sobre los andadores peatonales, cada ~14 m en promedio, fuera de las construcciones.
    const huellas = maqueta.edificios.flatMap(ed => ed.poligonos.map(p => p.exterior));
    const cuerpos = [], cabezas = [], piernas = [], cRopa = [], cPiel = [], cPant = [];
    const tramos = maqueta.caminos.filter(c => c.tipo === 'peatonal').map(c => c.puntos);
    for (const a of maqueta.entorno?.barda?.accesos ?? []) tramos.push([[a.x - 1, a.z], [a.x + 1, a.z]]);
    for (const t of tramos) {
      for (let i = 1; i < t.length; i++) {
        const [ax, az] = t[i - 1], [bx, bz] = t[i], l = Math.hypot(bx - ax, bz - az);
        for (let d = azar() * 14; d < l; d += 8 + azar() * 14) {
          const lado = (azar() - 0.5) * 1.6, nx = -(bz - az) / (l || 1), nz = (bx - ax) / (l || 1);
          const x = ax + (bx - ax) * d / l + nx * lado, z = az + (bz - az) * d / l + nz * lado;
          if (huellas.some(h => dentro([x, z], h))) continue;
          const alto = 1.55 + azar() * 0.3;
          e.set(0, azar() * Math.PI * 2, 0); q.setFromEuler(e);
          // Piernas hasta el 47 % de la estatura, torso hasta el 84 % y cabeza encima (proporciones de gente-vista.js de ESCOM).
          m.compose(new THREE.Vector3(x, 0.14 + alto * 0.235, z), q, new THREE.Vector3(0.3, alto * 0.47, 0.2)); piernas.push(m.clone()); cPant.push(PANTALON[Math.floor(azar() * PANTALON.length)]);
          m.compose(new THREE.Vector3(x, 0.14 + alto * 0.655, z), q, new THREE.Vector3(0.44, alto * 0.37, 0.25)); cuerpos.push(m.clone()); cRopa.push(ROPA[Math.floor(azar() * ROPA.length)]);
          m.compose(new THREE.Vector3(x, 0.14 + alto * 0.92, z), q, new THREE.Vector3(0.21, 0.24, 0.22)); cabezas.push(m.clone()); cPiel.push(PIEL[Math.floor(azar() * PIEL.length)]);
          if (cuerpos.length >= 220) break;
        }
      }
    }
    if (cuerpos.length) {
      instanciado(new THREE.BoxGeometry(1, 1, 1), cPant, piernas, 'Personas_piernas');
      instanciado(new THREE.CapsuleGeometry(0.5, 0.4, 3, 8).scale(1, 1 / 1.4, 1), cRopa, cuerpos, 'Personas_torso');
      instanciado(new THREE.SphereGeometry(0.5, 10, 8), cPiel, cabezas, 'Personas_cabeza');
    }
    return {autos: cuerpo.length, personas: cuerpos.length};
  }
  return {grupo, construir};
}
