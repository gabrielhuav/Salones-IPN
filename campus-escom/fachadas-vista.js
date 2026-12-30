// fachadas-vista.js · Remates y equipos de azotea (en ESCOM se hornean al exportar GLB y se dibujan en el plano 2D).
// Copiado de Salones UAM (campus/fachadas-vista.js, rama feature/azc-realismo) y adaptado a ESCOM:
//  · Las huellas de ESCOM son polígonos girados (campusYaw ≈ −25,8°), no rectángulos: los bordes se recorren arista por arista y
//    las piezas llevan su propio giro.
//  · Remates: se mide el modelo ya generado (altura de cada azotea y de su borde, con rayos verticales). En ESCOM el pretil del
//    modelo (`Pretil_continuo`, architecture.js) queda por fuera de la huella y apenas asoma 13 cm sobre la cubierta: se mide
//    también 20 cm por fuera del borde. Pretil bajo (< 35 cm): se levanta hasta 55 cm y se le pone albardilla. Pretil alto: sólo
//    albardilla. Losa que llega al borde sin pretil: pretil y albardilla. Las cubiertas que no son planas no reciben nada.
//  · Equipos: tabla OBSERVADO con lo que se distingue sobre cada azotea en la imagen aérea. Son estimaciones visuales; no es
//    un levantamiento. Los edificios que no aparecen en la tabla sólo llevan remate.
import * as THREE from 'three';

// Por edificio: `piezas` en metros de mundo. Pieza: [tipo, x, z, ancho, fondo, extra, giro]; el giro (radianes) es el del
// edificio si se omite. Fila de piezas iguales: ['fila', tipo, x0, z0, x1, z1, cuántas, ancho, fondo].
//  domo     ventila o domo pequeño (ancho = diámetro)      aire    equipo de aire claro          equipo  equipo oscuro
//  marco    tubería en cuadro sobre soportes, con un equipo al centro (extra = 0: sólo la tubería)
//  cubo     cubo de escalera o cuarto (extra = altura)     registro  caja baja de concreto        ducto   ducto o tubería gruesa
//  tanque   tanque horizontal                              boveda  tragaluz de cañón             tragaluz  tragaluz plano
// Equipos observados en Esri World Imagery z19 (revisión de 50 zonas, 23 dic 2026). Estimaciones visuales ±2 m.
// Orientación principal de ESCOM: campusYaw ≈ −0.4502 rad (−25.8°).
const YAW_ESCOM = -0.4502;
const OBSERVADO = {
  LAB: {
    giro: YAW_ESCOM,
    piezas: [
      // Arreglo fotovoltaico de ocho filas mirando al sur, en la mitad sur de Laboratorios y cargado al poniente (revisión de 100 zonas)
      ['fila', 'panel', -22.5, 22.9, -27.5, 41.6, 8, 14.5, 1.6, 0, 0],
      // Z28: equipos y ducto central visibles en el eje de Laboratorios
      ['ducto', -11.5, 5.5, 2.2, 16.0, 0, YAW_ESCOM],
      ['aire', -16.5, 13.0, 2.4, 2.0, 0, YAW_ESCOM],
      ['aire', -12.0, 14.5, 2.0, 1.8, 0, YAW_ESCOM],
      ['registro', -15.0, -2.5, 2.2, 1.6, 0, YAW_ESCOM],
    ],
  },
  '1': {
    giro: YAW_ESCOM,
    piezas: [
      // Z22: registro claro y unidad de equipo en el extremo sur de Edificio 1
      ['registro', -40.5, -30.5, 2.4, 1.8, 0, YAW_ESCOM],
      ['aire', -45.0, -15.5, 3.0, 2.2, 0, YAW_ESCOM],
      ['domo', -31.0, -51.0, 1.8, 1.8, 0, YAW_ESCOM],
    ],
  },
  '2': {
    giro: YAW_ESCOM,
    piezas: [
      // Z29/Z34: equipos en extremo sur y registro en ala norte de Edificio 2
      ['aire', 21.5, 15.5, 3.2, 2.2, 0, YAW_ESCOM],
      ['registro', 38.0, -28.0, 2.5, 1.8, 0, YAW_ESCOM],
      ['domo', 26.5, -8.5, 1.8, 1.8, 0, YAW_ESCOM],
    ],
  },
  '3': {
    giro: YAW_ESCOM,
    piezas: [
      // Z27/Z32: ventilas/registros en eje de Edificio 3
      ['domo', -54.0, 16.0, 1.8, 1.8, 0, YAW_ESCOM],
      ['registro', -61.5, 32.0, 2.2, 1.6, 0, YAW_ESCOM],
    ],
  },
  '4': {
    giro: YAW_ESCOM,
    piezas: [
      // Z33/Z38: registro claro y unidad de equipo en Edificio 4
      ['registro', 15.5, 32.5, 2.6, 1.8, 0, YAW_ESCOM],
      ['aire', -3.0, 68.0, 2.6, 2.0, 0, YAW_ESCOM],
    ],
  },
  '5': {
    giro: YAW_ESCOM,
    piezas: [
      // Z37/Z42: registros claros sobre la cubierta terracota de Edificio 5
      ['registro', -48.0, 96.0, 2.6, 2.0, 0, YAW_ESCOM],
      ['domo', -38.0, 68.0, 1.8, 1.8, 0, YAW_ESCOM],
    ],
  },
  GOB: {
    giro: YAW_ESCOM,
    piezas: [
      // Z13/Z18/Z19: cubo de escalera/cuarto, equipo y tragaluz en Gobierno
      ['cubo', 1.5, -59.0, 3.4, 2.6, 2.4, YAW_ESCOM],
      ['registro', 38.5, -62.5, 2.6, 2.0, 0, YAW_ESCOM],
      ['aire', 18.0, -78.0, 2.8, 2.0, 0, YAW_ESCOM],
    ],
  },
  AUD: {
    giro: YAW_ESCOM,
    piezas: [
      // Z19: equipo de aire sobre Auditorio
      ['aire', 31.0, -87.0, 2.8, 2.2, 0, YAW_ESCOM],
    ],
  },
};
// Cubiertas que no son azotea transitable: la lámina a dos aguas de la cafetería y la losa volada de la barra de café.
const SIN_REMATE = new Set(['CAF', 'CAFE']);
// El pretil de estos edificios ya va en el modelo (detalle-edificios.js, 24 dic 2026).
const CON_PRETIL = new Set(['1', '2', '3', '4', '5', 'LAB', 'GOB', 'AUD']);
/** Centros [x, z, radio] de los equipos observados, para no encimar tinacos ni extractores ilustrativos. */
export function equiposObservados() { return Object.values(OBSERVADO).flatMap(o => o.piezas.flatMap(p => p[0] === 'fila' ? Array.from({length: p[6]}, (_, i) => { const t = i / (p[6] - 1); return [p[2] + (p[4] - p[2]) * t, p[3] + (p[5] - p[3]) * t, 5.6]; }) : [[p[1], p[2], Math.hypot(p[3], p[4]) / 2]])); }

const GRIS_PRETIL = '#c2c5b7', GRIS_REMATE = '#d3d5ca', GRIS_BASE = '#b4b7ab', CLARO = '#dcdfda', OSCURO = '#565d60', TUBO = '#3f4548', VIDRIO = '#3b4a4f', PANEL_SOLAR = '#1d314a';
const NO_ES_TECHO = /copa|[áa]rbol|follaje|jacaranda|palmera|tronco|rama|seto|arbusto|copyright/i;
const CELDA = 4, PASO = 1.25, ALTO_PRETIL = .5, GRUESO_PRETIL = .25, PRETIL_ESCOM = {fuera: .2, ancho: .45, alto: .55};

const dentroDe = (x, z, poli) => { let v = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const a = poli[i], b = poli[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) v = !v; } return v; };
const aBorde = (x, z, poli) => { let d = Infinity; for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)); } return d; };
const caja = poli => [Math.min(...poli.map(p => p[0])), Math.min(...poli.map(p => p[1])), Math.max(...poli.map(p => p[0])), Math.max(...poli.map(p => p[1]))];

/** Alturas del modelo vistas desde arriba: altura(x, z) → y de la primera cara que toca un rayo vertical (−∞ si no hay nada, +∞ si lo más alto es una pieza que no se mide). */
function medirModelo(mundo, rects) {
  mundo.updateMatrixWorld(true);
  const celdas = new Map(), bbox = new THREE.Box3(), rayo = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), toques = [];
  const cerca = b => rects.some(r => b.max.x > r[0] - 1.5 && b.min.x < r[2] + 1.5 && b.max.z > r[1] - 1.5 && b.min.z < r[3] + 1.5);
  (function recorrer(o) {
    if (!o.visible || NO_ES_TECHO.test(o.name) || /^Zona50_/.test(o.name)) return;   // el detalle por zonas no cuenta como cubierta
    if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position) {
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      bbox.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      if (bbox.max.y > 2.5 && cerca(bbox)) {
        // Una caja alineada con los ejes del mundo coincide con su envolvente: su tapa se conoce sin lanzar el rayo.
        const e = o.matrixWorld.elements; let exacta = g.type === 'BoxGeometry';
        for (let c = 0; exacta && c < 3; c++) { let n = 0; for (let f = 0; f < 3; f++) if (Math.abs(e[c * 4 + f]) > 1e-5) n++; exacta = n === 1; }
        const dato = {x0: bbox.min.x, x1: bbox.max.x, z0: bbox.min.z, z1: bbox.max.z, y: bbox.max.y, exacta, malla: o};
        for (let i = Math.floor(dato.x0 / CELDA); i <= Math.floor(dato.x1 / CELDA); i++) for (let j = Math.floor(dato.z0 / CELDA); j <= Math.floor(dato.z1 / CELDA); j++) {
          const k = i * 4096 + j; let lista = celdas.get(k); if (!lista) celdas.set(k, lista = []); lista.push(dato);
        }
      }
    }
    for (const hijo of o.children) recorrer(hijo);
  })(mundo);
  for (const lista of celdas.values()) lista.sort((a, b) => b.y - a.y);
  return (x, z) => {
    const lista = celdas.get(Math.floor(x / CELDA) * 4096 + Math.floor(z / CELDA)); let mejor = -Infinity;
    if (lista) for (const d of lista) {
      if (d.y <= mejor) break;
      if (x < d.x0 || x > d.x1 || z < d.z0 || z > d.z1) continue;
      if (d.exacta) { mejor = d.y; break; }
      // Geometrías grandes: no se miden; el punto se da por ocupado (+∞) y ahí no se pone nada ni cuenta como azotea plana.
      // En ESCOM las cubiertas son extrusiones de pocos vértices (≤ 160): sí se miden con el rayo.
      if (d.malla.geometry.attributes.position.count > 160) return Infinity;
      rayo.ray.origin.set(x, 200, z); rayo.ray.direction.copy(abajo); toques.length = 0; d.malla.raycast(rayo, toques);
      for (const t of toques) if (t.point.y > mejor) mejor = t.point.y;
    }
    return mejor;
  };
}

/** Altura de la azotea de un polígono si es plana y horizontal en la mayor parte; null si no (cubierta inclinada, patio, cancha…). */
function planoDeAzotea(altura, poli) {
  const [x0, z0, x1, z1] = caja(poli), ys = [];
  const nx = Math.max(3, Math.min(40, Math.round((x1 - x0) / 2.5))), nz = Math.max(3, Math.min(40, Math.round((z1 - z0) / 2.5)));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (x1 - x0) * (i + .5) / nx, z = z0 + (z1 - z0) * (j + .5) / nz;
    if (dentroDe(x, z, poli) && aBorde(x, z, poli) > 1.2) ys.push(altura(x, z));
  }
  if (ys.length < 4) return null;
  ys.sort((a, b) => a - b);
  let mejor = 0, desde = 0;
  for (let a = 0, b = 0; a < ys.length; a++) { while (b < ys.length && ys[b] - ys[a] <= .12) b++; if (b - a > mejor) { mejor = b - a; desde = a; } }
  const y = ys[desde + (mejor >> 1)];
  return mejor / ys.length >= .55 && y > 2.8 && y < 60 ? y : null;
}

export function crearFachadas({scene, acabado}) {
  const grupo = new THREE.Group(); grupo.name = 'Fachadas_de_vista'; scene.add(grupo);
  const geoCaja = new THREE.BoxGeometry(1, 1, 1), geoCilindro = new THREE.CylinderGeometry(.5, .5, 1, 12), geoDomo = new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  // En ESCOM el tono de azotea sólo va a la clase 'azotea' (acabado-vista.js), así que el color provisional de AZC no hace falta;
  // se conserva el mismo vestido para que el grano y la intemperie sean los de las demás piezas.
  const material = (clase, rugosidad, metal) => {
    const m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: rugosidad, metalness: metal});
    acabado?.vestir?.(m, clase); return m;
  };
  const tipos = {
    concreto: {geo: geoCaja, mat: material('concreto', .88, 0), nombre: 'Remates_y_cuartos_de_azotea'},
    remate: {geo: geoCaja, mat: material('piedra', .9, 0), nombre: 'Albardillas_de_azotea'},
    metal: {geo: geoCaja, mat: material('metal', .45, .5), nombre: 'Equipos_de_azotea'},
    cilindro: {geo: geoCilindro, mat: material('pintura', .55, 0), nombre: 'Tanques_de_azotea'},
    domo: {geo: geoDomo, mat: material('pintura', .3, .1), nombre: 'Domos_de_azotea'},
  };
  let resumen = {};

  function vaciar() { for (const m of grupo.children) m.dispose?.(); grupo.clear(); }

  /** ctx: {world, data, edificios: [{id, datos, rects, poligonos}], PLANO, X, Z, esVerde, autos}. Puede llamarse varias veces. */
  function construir(ctx) {
    vaciar();
    const inicio = performance.now(), listas = {concreto: [], remate: [], metal: [], cilindro: [], domo: []};
    // pieza = [x, y (centro), z, sx, sy, sz, color, giro alrededor de y, acostada a lo largo de z]
    const pon = (lista, x, y, z, sx, sy, sz, color, giro = 0, acostada = 0) => listas[lista].push([x, y, z, sx, sy, sz, color, giro, acostada]);
    let giroActual = 0;
    const zocalo = (x, y, z, w, d, alto = .12) => pon('concreto', x, y + alto / 2 - .01, z, w, alto + .02, d, GRIS_BASE, giroActual);
    const unidad = (x, y, z, w, d, alto, color) => {
      zocalo(x, y, z, w + .2, d + .2);
      pon('metal', x, y + .12 + alto / 2, z, w, alto, d, color, giroActual);
      pon('metal', x, y + .12 + alto + .015, z, w * .68, .03, d * .68, TUBO, giroActual);                     // rejilla del ventilador
    };
    // Piezas esquemáticas en el marco del edificio: (u, v) a lo largo y a lo ancho; se llevan al mundo con el giro.
    const enMundo = (x, z, du, dv) => [x + du * Math.cos(giroActual) + dv * Math.sin(giroActual), z - du * Math.sin(giroActual) + dv * Math.cos(giroActual)];
    const PIEZAS = {
      domo(x, y, z, w) { zocalo(x, y, z, w + .2, w + .2, .2); pon('domo', x, y + .2, z, w / 2, w * .3, w / 2, CLARO); },
      aire(x, y, z, w, d) { unidad(x, y, z, w, d, 1, CLARO); },
      equipo(x, y, z, w, d) { unidad(x, y, z, w, d, 1.15, OSCURO); },
      marco(x, y, z, w, d, conEquipo = 1) {
        for (const i of [-1, 1]) {
          const [ax, az] = enMundo(x, z, 0, i * d / 2), [bx, bz] = enMundo(x, z, i * w / 2, 0);
          pon('metal', ax, y + .32, az, w, .12, .12, TUBO, giroActual);
          pon('metal', bx, y + .32, bz, .12, .12, d + .12, TUBO, giroActual);
          for (const j of [-1, 1]) { const [a, b] = enMundo(x, z, i * w / 2, j * d / 2); pon('concreto', a, y + .13, b, .3, .28, .3, GRIS_BASE, giroActual); }   // dados de apoyo
        }
        if (conEquipo) unidad(x, y, z, Math.min(2.4, w * .4), Math.min(2, d * .4), 1.3, OSCURO);
      },
      cubo(x, y, z, w, d, alto = 2.5) {
        pon('concreto', x, y + alto / 2 - .01, z, w, alto + .02, d, GRIS_PRETIL, giroActual);
        pon('remate', x, y + alto + .08, z, w + .3, .16, d + .3, GRIS_REMATE, giroActual);
        const alFrente = w >= d, [a, b] = enMundo(x, z, alFrente ? -w * .22 : w / 2 + .02, alFrente ? d / 2 + .02 : -d * .22);   // puerta en un lado largo
        pon('metal', a, y + 1.02, b, alFrente ? .9 : .05, 2, alFrente ? .05 : .9, OSCURO, giroActual);
      },
      registro(x, y, z, w, d) { pon('concreto', x, y + .34, z, w, .7, d, GRIS_BASE, giroActual); pon('remate', x, y + .72, z, w + .16, .08, d + .16, GRIS_REMATE, giroActual); },
      ducto(x, y, z, w, d) {
        const alto = Math.min(.8, Math.min(w, d) * .8), largoEnU = w >= d, largo = Math.max(w, d);
        pon('metal', x, y + .3 + alto / 2, z, w, alto, d, CLARO, giroActual);
        for (let n = Math.max(2, Math.round(largo / 3)), i = 0; i < n; i++) { const t = (i + .5) / n - .5, [a, b] = enMundo(x, z, largoEnU ? t * w : 0, largoEnU ? 0 : t * d); pon('concreto', a, y + .14, b, .3, .3, .3, GRIS_BASE, giroActual); }
      },
      tanque(x, y, z, w, d) {                                                                                  // acostado a lo largo de v
        pon('cilindro', x, y + .25 + w / 2, z, w, d, w, CLARO, giroActual, 1);
        for (const i of [-1, 1]) { const [a, b] = enMundo(x, z, 0, i * d * .3); pon('concreto', a, y + .2, b, w * .9, .4, .3, GRIS_BASE, giroActual); }
      },
      boveda(x, y, z, w, d) { zocalo(x, y, z, w + .3, d + .3, .3); pon('domo', x, y + .3, z, w / 2, d * .36, d / 2, VIDRIO, giroActual); },
      tragaluz(x, y, z, w, d) { zocalo(x, y, z, w + .24, d + .24, .3); pon('metal', x, y + .34, z, w, .08, d, VIDRIO, giroActual); },
      panel(x, y, z, w, d) {
        // Bastidor bajo + módulo fotovoltaico oscuro (observado en Esri z19 sobre LAB, zona Z33).
        for (const s of [-0.36, 0.36]) {
          const [ax, az] = enMundo(x, z, s * w, 0);
          pon('concreto', ax, y + .18, az, .26, .36, Math.max(.35, d * .85), GRIS_BASE, giroActual);
        }
        pon('metal', x, y + .40, z, w, .07, d, CLARO, giroActual);
        pon('metal', x, y + .45, z, w * .96, .04, d * .90, PANEL_SOLAR, giroActual);
      },
    };
    const todas = ctx.edificios.flatMap(e => e.rects), altura = medirModelo(ctx.world, todas);
    const cuenta = {pretiles: 0, levantados: 0, albardillas: 0, equipos: 0, omitidos: 0, sinAzoteaPlana: []}, porEdificio = {};

    for (const edificio of ctx.edificios) {
      if (SIN_REMATE.has(edificio.id)) { porEdificio[edificio.id] = null; continue; }
      const planos = edificio.poligonos.map(p => planoDeAzotea(altura, p));
      porEdificio[edificio.id] = planos.map(y => y === null ? null : +y.toFixed(2));
      if (planos.every(y => y === null)) cuenta.sinAzoteaPlana.push(edificio.id);
      if (!CON_PRETIL.has(edificio.id)) edificio.poligonos.forEach((p, k) => { if (planos[k] !== null) rematar(p, planos[k]); });
      const obs = OBSERVADO[edificio.id];
      if (obs) equipar(edificio, planos, obs);
    }

    /** Recorre las aristas de un polígono: albardilla sobre el pretil del modelo, pretil levantado si es bajo, o pretil nuevo donde falta. */
    function rematar(poli, H) {
      let area = 0; for (let i = 0; i < poli.length; i++) { const a = poli[i], b = poli[(i + 1) % poli.length]; area += a[0] * b[1] - b[0] * a[1]; }
      for (let e = 0; e < poli.length; e++) {
        const [ox, oz] = poli[e], [bx, bz] = poli[(e + 1) % poli.length], largo = Math.hypot(bx - ox, bz - oz);
        if (largo < 1) continue;
        const dx = (bx - ox) / largo, dz = (bz - oz) / largo;
        let nx = dz, nz = -dx; if (area < 0) { nx = -nx; nz = -nz; }                                              // normal hacia fuera
        if (dentroDe(ox + dx * largo / 2 + nx * .3, oz + dz * largo / 2 + nz * .3, poli)) { nx = -nx; nz = -nz; }
        const giro = Math.atan2(-dz, dx), n = Math.max(1, Math.round(largo / PASO)), paso = largo / n;
        let tipo = 0, cota = 0, desde = 0;
        const cerrar = hasta => {
          if (!tipo) return;
          const a = Math.max(0, desde * paso), b = Math.min(largo, hasta * paso), medio = (a + b) / 2, l = b - a;
          if (tipo === 1) {                                         // la losa llega al borde sin pretil: pretil nuevo
            const cx = ox + dx * medio, cz = oz + dz * medio;
            pon('concreto', cx, cota + ALTO_PRETIL / 2 - .01, cz, l + GRUESO_PRETIL, ALTO_PRETIL + .02, GRUESO_PRETIL, GRIS_PRETIL, giro); cuenta.pretiles++;
            pon('remate', cx, cota + ALTO_PRETIL + .03, cz, l + GRUESO_PRETIL + .13, .08, GRUESO_PRETIL + .13, GRIS_REMATE, giro); cuenta.albardillas++;
            return;
          }
          // Pretil del modelo, por fuera de la huella: se levanta si es bajo y se remata.
          const f = PRETIL_ESCOM, cx = ox + dx * medio + nx * f.fuera, cz = oz + dz * medio + nz * f.fuera;
          let tope = cota;
          if (tipo === 3) { const alto = H + f.alto - cota; pon('concreto', cx, cota + alto / 2 - .01, cz, l + f.ancho, alto + .02, f.ancho, GRIS_PRETIL, giro); tope = H + f.alto; cuenta.levantados++; }
          pon('remate', cx, tope + .03, cz, l + f.ancho + .1, .08, f.ancho + .13, GRIS_REMATE, giro); cuenta.albardillas++;
        };
        for (let i = 0; i < n; i++) {
          const t = (i + .5) * paso, px = ox + dx * t, pz = oz + dz * t;
          const borde = altura(px - nx * .05, pz - nz * .05), pretil = altura(px + nx * PRETIL_ESCOM.fuera, pz + nz * PRETIL_ESCOM.fuera);
          const dentro = Math.max(altura(px - nx * .35, pz - nz * .35), altura(px - nx * .7, pz - nz * .7));
          let ahora = 0, y = 0;
          if (Math.abs(borde - H) < .1 && Math.abs(dentro - H) < .1 && pretil > H + .05 && pretil < H + 1.5) { ahora = pretil < H + .35 ? 3 : 2; y = pretil; }
          else if (borde > H + .2 && borde < H + 1.5 && borde >= dentro - .02) { ahora = 2; y = borde; }      // pretil dentro de la huella
          else if (Math.abs(borde - H) < .1 && Math.abs(dentro - H) < .1 && altura(px + nx * .6, pz + nz * .6) < H - .3) { ahora = 1; y = H; }
          if (ahora !== tipo || Math.abs(y - cota) > .04) { cerrar(i); tipo = ahora; cota = y; desde = i; }
        }
        cerrar(n);
      }
    }

    /** Coloca las piezas observadas de un edificio; se omite la que no cae entera sobre una azotea plana y despejada. */
    function equipar(edificio, planos, obs) {
      const sueltas = [];
      for (const p of obs.piezas) {
        if (p[0] !== 'fila') { sueltas.push(p); continue; }
        const [, tipo, xa, za, xb, zb, n, ...resto] = p;
        for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; sueltas.push([tipo, xa + (xb - xa) * t, za + (zb - za) * t, ...resto]); }
      }
      for (const [tipo, x, z, w0, d0, extra, giro] of sueltas) {
        const w = w0 ?? 1, d = d0 ?? w;
        giroActual = giro ?? obs.giro ?? 0;
        const r = Math.hypot(w, d) / 2 + .4;
        const k = edificio.poligonos.findIndex((p, i) => planos[i] !== null && dentroDe(x, z, p) && aBorde(x, z, p) > r);
        const H = k < 0 ? null : planos[k];
        // La pieza debe apoyar entera en la losa: ni sobre algo que el modelo ya tiene ahí, ni volando sobre un patio.
        const libre = H !== null && [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].every(([i, j]) => { const [a, b] = enMundo(x, z, i * w * .48, j * d * .48); return Math.abs(altura(a, b) - H) < .1; });
        if (!libre) { cuenta.omitidos++; continue; }
        cuenta.equipos++;
        PIEZAS[tipo](x, H, z, w, d, extra);
      }
      giroActual = 0;
    }

    function armar() {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), acostada = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
      let triangulos = 0, mallas = 0;
      for (const [clave, lista] of Object.entries(listas)) {
        if (!lista.length) continue;
        const {geo, mat, nombre} = tipos[clave], malla = new THREE.InstancedMesh(geo, mat, lista.length);
        lista.forEach(([x, y, z, sx, sy, sz, color, giro, tumbada], i) => {
          q.setFromAxisAngle(eje, giro); if (tumbada) q.multiply(acostada);
          m.compose(p.set(x, y, z), q, s.set(sx, sy, sz)); malla.setMatrixAt(i, m); malla.setColorAt(i, c.set(color));
        });
        malla.name = nombre; malla.castShadow = true; malla.receiveShadow = true; malla.frustumCulled = false;
        malla.instanceMatrix.needsUpdate = true; if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
        grupo.add(malla); mallas++; triangulos += lista.length * (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      }
      return {mallas, triangulos};
    }

    resumen = {...cuenta, ...armar(), piezas: Object.values(listas).reduce((n, l) => n + l.length, 0), alturas: porEdificio, ms: +(performance.now() - inicio).toFixed(1)};
    grupo.userData.resumen = resumen;
  }

  return {grupo, construir, get resumen() { return resumen; }};
}
