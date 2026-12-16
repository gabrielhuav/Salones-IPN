// lotes-vista.js · Dibuja en lotes instanciados las piezas repetidas del campus.
// Sólo vista: los lotes cuelgan de `scene`, no de `world`. El árbol del modelo, la edición y el GLB conservan una malla por pieza.
// Motivo: Azcapotzalco tiene unas 18 500 mallas; dibujadas una por una son ~30 000 llamadas por cuadro (con sombras) y el visor
// baja a 2 cuadros por segundo en gráficos integrados. Agrupadas por geometría y material quedan en unos pocos miles.
import * as THREE from 'three';

/** Capa a la que pasan las piezas agrupadas: siguen en el árbol, pero la cámara (capa 0) ya no las dibuja una por una. */
export const CAPA_PIEZAS = 1;

const apta = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry && o.material && !Array.isArray(o.material)
  && !o.material.transparent && o.material.depthWrite !== false && !o.morphTargetInfluences?.length && !o.userData.sinLote;

export function crearLotes({scene, minimo = 2}) {
  const grupo = new THREE.Group();
  grupo.name = 'Lotes_de_vista';
  scene.add(grupo);
  let raiz = null, lotes = [], sumaSueltas = NaN, estadistica = {piezas: 0, lotes: 0, sueltas: 0};

  function limpiar() {
    for (const lote of lotes) {
      for (const pieza of lote.piezas) { pieza.layers.set(0); delete pieza.__lote; }
      lote.malla.dispose();
    }
    grupo.clear(); lotes = []; raiz = null; sumaSueltas = NaN;
  }

  /** Llamar al terminar de generar el campus (y después de asignar materiales). */
  function preparar(mundo) {
    limpiar(); raiz = mundo; mundo.updateMatrixWorld(true);
    const porClave = new Map();
    let sueltas = 0;
    mundo.traverse(o => {
      if (!o.isMesh) return;
      // Las piezas reflejadas (determinante negativo) invierten el sentido de sus caras: se dibujan sueltas.
      if (!apta(o) || o.matrixWorld.determinant() <= 0) { sueltas++; return; }
      const clave = o.geometry.uuid + '|' + o.material.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder;
      let lista = porClave.get(clave);
      if (!lista) porClave.set(clave, lista = []);
      lista.push(o);
    });
    let piezasEnLote = 0;
    for (const piezas of porClave.values()) {
      if (piezas.length < minimo) { sueltas += piezas.length; continue; }
      const p = piezas[0], malla = new THREE.InstancedMesh(p.geometry, p.material, piezas.length);
      malla.name = 'Lote_' + (p.name || 'pieza');
      malla.castShadow = p.castShadow; malla.receiveShadow = p.receiveShadow; malla.renderOrder = p.renderOrder;
      malla.frustumCulled = false; malla.matrixAutoUpdate = false; malla.count = 0;
      malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const lote = {malla, piezas, datos: malla.instanceMatrix.array, n: 0, suma: 0, previa: NaN};
      for (const pieza of piezas) { pieza.layers.set(CAPA_PIEZAS); pieza.__lote = lote; }
      lotes.push(lote); grupo.add(malla); piezasEnLote += piezas.length;
    }
    estadistica = {piezas: piezasEnLote, lotes: lotes.length, sueltas};
    actualizar();
  }

  let acumulado = 0;
  function recorrer(o) {
    if (!o.visible) return;
    if (o.isMesh) {
      const e = o.matrixWorld.elements, lote = o.__lote;
      const s = e[12] * 1.13 + e[13] * 2.71 + e[14] * 3.37 + e[0] * 5.1 + e[5] * 7.7 + e[10] * 11.3 + e[2] * 13.7 + e[8] * 17.9;
      if (lote) {
        const a = lote.datos, k = lote.n * 16;
        for (let i = 0; i < 16; i++) a[k + i] = e[i];
        lote.n++; lote.suma += s;
      } else acumulado += s + 1;
    }
    const hijos = o.children;
    for (let i = 0; i < hijos.length; i++) recorrer(hijos[i]);
  }

  /**
   * Llamar antes de cada dibujo. Copia a los lotes las piezas visibles en ese momento (respeta capas, cortes y vistas de detalle
   * que ocultan nodos) y devuelve true si algo se movió, apareció o desapareció: sirve para saber cuándo recalcular las sombras.
   */
  function actualizar() {
    if (!raiz) return false;
    raiz.updateMatrixWorld();
    for (const lote of lotes) { lote.n = 0; lote.suma = 0; }
    acumulado = 0;
    let visible = true;
    for (let p = raiz.parent; p; p = p.parent) if (!p.visible) visible = false;
    if (visible) recorrer(raiz);
    let cambio = acumulado !== sumaSueltas;
    sumaSueltas = acumulado;
    for (const lote of lotes) {
      if (lote.n === lote.malla.count && lote.suma === lote.previa) continue;
      lote.malla.count = lote.n; lote.previa = lote.suma; lote.malla.instanceMatrix.needsUpdate = true; cambio = true;
    }
    return cambio;
  }

  return {
    grupo, preparar, actualizar, limpiar,
    /** {piezas, lotes, sueltas}: piezas agrupadas, llamadas de dibujo que las sustituyen y mallas que se siguen dibujando una por una. */
    get estadistica() { return {...estadistica}; },
  };
}
