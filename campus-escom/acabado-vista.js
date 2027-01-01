// acabado-vista.js · Acabados de la vista: grano fotográfico en concreto, asfalto y pasto; vidrio que refleja el cielo;
// pintura con algo de brillo; manchas suaves de intemperie y un suelo neutro hasta el horizonte.
// Sólo vista: todo se inyecta en el sombreador o cuelga de `scene`. Las propiedades de los materiales (color, rugosidad, metal)
// no cambian, de modo que el GLB y el plano 2D conservan sus colores planos. Ver activar(false) para el plano.
// Copiado de Salones UAM (campus/acabado-vista.js, rama feature/azc-realismo) y adaptado a ESCOM:
//  · reglas por nombre de malla de ESCOM (architecture.js y app.js) antes de las de color;
//  · el tono de azotea sólo va a las cubiertas (`*_cubierta`): en ESCOM los antepechos y losas de las galerías quedan dentro
//    de la huella a media altura y con la cubierta terracota se pintaban franjas rojizas;
//  · las huellas son polígonos girados (campusYaw), no rectángulos: el mapa de azoteas los pinta orientados.
import * as THREE from 'three';

const interruptor = {value: 1}; // 0 mientras se exporta el plano 2D
const blanca = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
blanca.needsUpdate = true;

// Texturas CC0 de ambientCG (texturas/LICENCIA.txt). Si no cargan, el visor conserva el color plano.
const texturas = new Map();
function textura(nombre) {
  if (texturas.has(nombre)) return texturas.get(nombre);
  const t = {tex: {value: blanca}, media: {value: new THREE.Vector3(1, 1, 1)}, lista: {value: 0}};
  texturas.set(nombre, t);
  if (typeof document === 'undefined') return t;
  new THREE.TextureLoader().load(globalThis.TEXTURAS_EMBEBIDAS?.[nombre] || './texturas/' + nombre + '.jpg', img => {
    img.wrapS = img.wrapT = THREE.RepeatWrapping; img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = 8;
    const c = document.createElement('canvas'); c.width = c.height = 8;
    const x = c.getContext('2d'); x.drawImage(img.image, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4 * 255;
    t.media.value.set(...[r, g, b].map(v => Math.pow(v / n, 2.2)));
    t.tex.value = img; t.lista.value = 1;
  }, undefined, () => {});
  return t;
}

// clase: [textura, fuerza del grano, metros por repetición, rugosidad (-1 = la del material), metal (-1), variación amplia, suciedad en la base, tipo]
const CLASES = {
  pasto:     ['pasto',    .85, 7,  .97, -1, .22, 0,   2],
  follaje:   ['pasto',    .7,  2.4, .95, -1, .10, 0,  4],
  copa:      ['pasto',    .7,  2.4, .95, -1, .10, 0,  0],   // copas propias de la vista: ya traen su tono
  asfalto:   ['asfalto',  .8,  6,  .95, -1, .16, 0,   0],
  piedra:    ['asfalto',  .6,  3,  .92, -1, .10, .10, 0],
  concreto:  ['concreto', .6,  5,  .86, -1, .12, .14, 0],
  azotea:    ['concreto', .5,  5,  .9,  -1, .12, 0,   3],   // cubiertas: toman el tono del mapa de azoteas
  terracota: ['concreto', .5,  4,  .82, -1, .14, .10, 0],
  pintura:   [null,       0,   1,  .5,  -1, .04, 0,   0],
  metal:     [null,       0,   1,  .38, .55, .03, 0,  0],
  vidrio:    [null,       0,   1,  .1,  .6,  0,   0,  1],
};

const ES_VIDRIO = /ventan|vidrio|cristal|acristal|cancel|domo|lucernario|tragaluz|mampara|vitrina/i;
const NO_VIDRIO = /marco|montante|perfil|parteluz|junta|luz_visible|nervio|travesa|z[oó]calo|antepecho|fald[oó]n|dintel|reja|barrote|pretil|losa|repisa|manija|cubierta_del/i;
const ES_SUELO_VIAL = /asfalto|carril|eje_5|av_san_pablo|vialidad|arroyo|estacionamiento_w_r/i;
const NO_PASTO = /cancha|pista|duela|l[ií]nea|malla|red_|poste|franja|marca|tablero|porter[ií]a|rotulo|r[oó]tulo|letra|bandera|caj[oó]n|tope|sint[eé]tic|f7_|f[uú]tbol|multicancha|superficie_dep/i;
const ES_FOLLAJE = /copa|árbol|arbol|palmera|seto|arbusto|follaje|hoja|jacaranda|planta|maceta/i;
const ES_ACERO = /barandal|pasamanos|tubo|cercha|diagonal|costilla|cord[oó]n|poste|malla|reja|barrote|herrer|luminaria|asta|m[aá]stil|canal[oó]n|bajada|perfil|montante|marco/i;

// ESCOM: piezas que se reconocen por su nombre (todas las mallas que comparten el material deben cumplirlo).
const POR_NOMBRE_ESCOM = [
  // Detalle de las 50 zonas (taller-zonas.js): el nombre ya dice el acabado.
  ...['concreto', 'vidrio', 'metal', 'pintura', 'piedra', 'terracota', 'pasto', 'follaje', 'asfalto'].map(c => [new RegExp('^Z\\d\\d_' + c + '_'), c]),
  [/^Z\d\d_hoja_/, 'follaje'], [/^Z\d\d_(azotea|suelo)_/, 'pintura'],
  [/_cubierta$/, 'azotea'],                 // cubiertas de los edificios (renderBuilding de architecture.js)
  [/^Base maqueta$/, 'piedra'],             // base de la maqueta fuera del predio: suelo neutro, no pasto
  [/_cuerpo_\d+$/, 'concreto'],            // cuerpos de los edificios
  [/^Banda_retranqueada$/, 'vidrio'],       // franja oscura de ventanas detrás de los antepechos de las galerías
  [/^Calle_banqueta$/, 'concreto'], [/^Calle_asfalto$/, 'asfalto'], [/^Calle_pasto$/, 'pasto'], [/^Calle_pintura$/, 'pintura'],   // vialidades-escom.js
  [/^EST_/, 'asfalto'],                     // estacionamientos poligonales EST_E y EST_N
  [/^Cancha_\d+$/, 'pintura'],              // canchas pintadas
  [/^Bandera_/, 'pintura'],
  [/^Puertas_de_acceso$/, 'pintura'],
];
const hsl = {h: 0, s: 0, l: 0};
function clasificar(material, nombres) {
  for (const [re, clase] of POR_NOMBRE_ESCOM) if (nombres.length && nombres.every(x => re.test(x))) return clase;
  material.color.getHSL(hsl, THREE.SRGBColorSpace);
  const h = hsl.h * 360, s = hsl.s, l = hsl.l, n = nombres.join(' ');
  if (ES_VIDRIO.test(n) && !nombres.every(x => NO_VIDRIO.test(x)) && l < .66 && s < .45) return 'vidrio';
  if (ES_SUELO_VIAL.test(n)) return 'asfalto';
  if (h > 55 && h < 175 && s > .1 && l > .18 && l < .78) return NO_PASTO.test(n) ? 'pintura' : !n.trim() || ES_FOLLAJE.test(n) ? 'follaje' : 'pasto';
  if (s > .42 && l > .15 && l < .8) return ES_ACERO.test(n) ? 'metal' : 'pintura';
  if (ES_ACERO.test(n) && s < .2) return 'metal';
  if ((h < 32 || h > 340) && s > .18 && l > .28 && l < .72) return 'terracota';
  if (s < .14 && l < .5) return l < .22 ? 'pintura' : 'piedra';
  if (l >= .5 && s < .34) return 'concreto';
  return 'concreto';
}

const VERT_COMUN = `#include <common>
varying vec3 avWp; varying vec3 avWn; varying vec2 avCopa; // avCopa: (es copa, semilla por árbol)
uniform vec3 avB; uniform float avVista;
float avAzarV(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`;
const VERT_POS = `#include <begin_vertex>
avCopa = vec2(0.0);
if (avVista > 0.0 && avB.z > 1.5 && (avB.z < 2.5 || avB.z > 3.5)) {
  // Las copas del modelo son esferas que comparten material con el pasto: se reconocen por tener el centro elevado.
  vec3 avCentro = vec3(modelMatrix[3]);
  #ifdef USE_INSTANCING
  avCentro = (modelMatrix * vec4(vec3(instanceMatrix[3]), 1.0)).xyz;
  #endif
  if (avCentro.y > 1.2) {
    // Abultado por dirección desde el centro: los vértices coincidentes se mueven igual y no se abren grietas.
    vec3 avDir = floor(normalize(position + 1e-4) * 2.2 + 0.5);
    transformed *= 1.0 + 0.42 * (avAzarV(avDir + floor(avCentro.xzx * 0.7)) - 0.5);
    avCopa = vec2(1.0, avAzarV(floor(avCentro.xzx * 0.7) + 5.0));
  }
}
vec4 avPos = vec4(transformed, 1.0); vec3 avNor = objectNormal;
#ifdef USE_INSTANCING
avPos = instanceMatrix * avPos; avNor = mat3(instanceMatrix) * avNor;
#endif
avWp = (modelMatrix * avPos).xyz; avWn = normalize(mat3(modelMatrix) * avNor);`;
const FRAG_COMUN = `#include <common>
varying vec2 avCopa;
varying vec3 avWp; varying vec3 avWn;
uniform sampler2D avTex; uniform vec3 avMedia; uniform float avLista; uniform float avVista;
uniform vec4 avA; // x grano, y metros por repetición, z rugosidad, w metal
uniform vec3 avB; // x variación amplia, y suciedad en la base, z tipo (1 vidrio, 2 pasto, 3 concreto con azotea)
uniform sampler2D avTecho; uniform vec4 avMarco; // mapa cenital de azoteas y su marco (xMin, zMin, 1/ancho, 1/fondo)
// Dispersión sin seno (Hoskins): la versión con sin() deja rayas en algunos controladores.
float avAzar(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float avRuido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(avAzar(i), avAzar(i + vec2(1.0, 0.0)), f.x), mix(avAzar(i + vec2(0.0, 1.0)), avAzar(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const FRAG_COLOR = `#include <map_fragment>
float avMate = 0.0;
if (avVista > 0.0) {
  vec3 avN = normalize(avWn);
  vec3 avW = pow(abs(avN), vec3(4.0)); avW /= (avW.x + avW.y + avW.z);
  if (avCopa.x > 0.5) {
    // Copa de árbol del modelo: verde oscuro con variación por árbol, como el arbolado observado.
    float avVerdeC = step(diffuseColor.r * 1.05, diffuseColor.g) * step(diffuseColor.b * 1.05, diffuseColor.g);
    vec3 avTono = mix(vec3(0.028, 0.085, 0.03), vec3(0.075, 0.16, 0.05), avCopa.y) * (0.85 + 0.4 * fract(avCopa.y * 7.3)); // lineal
    diffuseColor.rgb = mix(diffuseColor.rgb, avTono, 0.85 * avVerdeC * avVista);
  } else if (avB.z > 3.5) {
    // Follaje del modelo: se acerca al verde oscuro del arbolado observado (los tonos que no son verdes, como la jacaranda, se quedan).
    float avVerde = step(diffuseColor.r * 1.05, diffuseColor.g) * step(diffuseColor.b * 1.05, diffuseColor.g);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.62, 0.42), avVerde * avVista);
  } else if (avB.z > 2.5) {
    // Azotea: las caras altas que miran al cielo toman el tono observado en la referencia aérea.
    vec4 avTc = texture2D(avTecho, (avWp.xz - avMarco.xy) * avMarco.zw);
    diffuseColor.rgb = mix(diffuseColor.rgb, avTc.rgb, avTc.a * smoothstep(0.86, 0.97, avN.y) * smoothstep(2.6, 3.4, avWp.y) * avVista);
  } else if (avB.z > 1.5) {
    // Pasto: más apagado y con manchones secos, como en la temporada de la imagen de referencia.
    float avSeco = avRuido(avWp.xz * 0.035 + 3.7) * 0.65 + avRuido(avWp.xz * 0.14) * 0.35;
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * vec3(0.72, 0.8, 0.62), vec3(0.4, 0.34, 0.19), smoothstep(0.45, 0.8, avSeco) * 0.6), avVista);
  }
  float avK = avA.x * avLista * avVista;
  if (avK > 0.0) {
    vec3 avT = texture2D(avTex, avWp.zy / avA.y).rgb * avW.x + texture2D(avTex, avWp.xz / avA.y).rgb * avW.y + texture2D(avTex, avWp.xy / avA.y).rgb * avW.z;
    diffuseColor.rgb *= mix(vec3(1.0), clamp(avT / avMedia, 0.4, 1.8), avK);
  }
  // Manchas amplias de intemperie y humedad en la base de los muros.
  float avMancha = avRuido(avWp.xz * 0.045 + avWp.y * 0.11) * 0.6 + avRuido(avWp.xz * 0.19 + avWp.y * 0.37) * 0.4;
  diffuseColor.rgb *= 1.0 + avB.x * (avMancha - 0.5) * avVista;
  diffuseColor.rgb *= 1.0 - avB.y * (1.0 - avW.y) * (1.0 - smoothstep(0.1, 1.7, avWp.y)) * avVista;
  if (avB.z > 0.5 && avB.z < 1.5) {
    // Vidrio: cada paño varía un poco y algunos tienen la persiana o la cortina bajada.
    vec2 avPano = floor(vec2((avWp.x + avWp.z) / 1.45, avWp.y / 1.65));
    float avR = avAzar(avPano);
    diffuseColor.rgb *= mix(1.0, 0.72 + 0.5 * avAzar(avPano + 7.3), avVista);
    vec2 avUV = vec2((avWp.x + avWp.z) / 1.45, avWp.y / 1.65), avF = fract(avUV), avPx = fwidth(avUV);
    float avMarcoV = (1.0 - smoothstep(0.035, 0.035 + avPx.x, min(avF.x, 1.0 - avF.x))) * (1.0 - smoothstep(0.12, 0.45, avPx.x));
    float avMarcoH = (1.0 - smoothstep(0.04, 0.04 + avPx.y, min(avF.y, 1.0 - avF.y))) * (1.0 - smoothstep(0.12, 0.45, avPx.y));
    float avCancel = max(avMarcoV, avMarcoH) * (1.0 - avW.y) * avVista;
    if (avR > 0.84) { avMate = avVista; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.54, 0.47) * (0.75 + 0.4 * avAzar(avPano + 3.1)), 0.8 * avVista); }
    // Cancelería de aluminio entre paños.
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.21, 0.22), 0.85 * avCancel); avMate = max(avMate, avCancel);
  }
}`;
// Las copas se ven facetadas (normal por cara) para que no parezcan esferas lisas.
const FRAG_NORMAL = `#include <normal_fragment_begin>
if (avCopa.x > 0.5 && avVista > 0.0) normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));`;
const FRAG_RUG = `#include <roughnessmap_fragment>
if (avA.z >= 0.0) roughnessFactor = mix(roughnessFactor, mix(avA.z, 0.85, avMate), avVista);`;
const FRAG_MET = `#include <metalnessmap_fragment>
if (avA.w >= 0.0) metalnessFactor = mix(metalnessFactor, avA.w * (1.0 - avMate), avVista);`;

const techo = {tex: {value: blanca}, marco: {value: new THREE.Vector4(0, 0, 0, 0)}};
const tratados = new WeakSet();
// Mientras `crudo` es true los programas que se compilen NO llevan la inyección: el render del plano 2D usa su propio
// WebGLRenderer y así sus sombreadores son exactamente los originales (un sombreador distinto cambia por redondeo algunos
// píxeles de bordes coplanares, aunque el acabado esté apagado).
let crudo = false;
function inyectar(material, clase) {
  const [tex, grano, metros, rug, met, mancha, base, tipo] = CLASES[clase];
  const t = textura(tex || 'concreto');
  // En AZC cualquier material gris o blanco tomaba el tono de azotea en sus caras altas; en ESCOM sólo las cubiertas
  // (clase 'azotea'), porque los antepechos de las galerías quedan dentro de la huella a media altura.
  const azotea = tipo;
  const A = {value: new THREE.Vector4(tex ? grano : 0, metros, rug, met)}, B = {value: new THREE.Vector3(mancha, base, azotea)};
  material.onBeforeCompile = sh => {
    if (crudo) return;
    Object.assign(sh.uniforms, {avTex: t.tex, avMedia: t.media, avLista: t.lista, avVista: interruptor, avA: A, avB: B, avTecho: techo.tex, avMarco: techo.marco});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT_COMUN).replace('#include <begin_vertex>', VERT_POS);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', FRAG_COMUN).replace('#include <map_fragment>', FRAG_COLOR).replace('#include <normal_fragment_begin>', FRAG_NORMAL)
      .replace('#include <roughnessmap_fragment>', FRAG_RUG).replace('#include <metalnessmap_fragment>', FRAG_MET);
  };
  material.customProgramCacheKey = () => crudo ? 'acabado-crudo' : 'acabado-vista-escom-1';
  material.needsUpdate = true;
}

/**
 * Mapa cenital de azoteas (2 px por metro): cada huella se rellena con el tono observado en la referencia aérea y se le añaden
 * pretil, juntas, manchas y equipos esquemáticos. Sólo es una textura de la vista; los edificios del modelo no cambian.
 * ESCOM: cada huella es una lista de polígonos [[x, z]…] en metros de mundo; juntas y equipos siguen la arista más larga.
 * Las huellas sin tono observado (o con un muestreo en sombra) usan `porDefecto` de la huella (el color de cubierta del modelo).
 */
function pintarAzoteas(huellas, marco) {
  const px = 2, lienzo = document.createElement('canvas');
  lienzo.width = Math.round((marco.xMax - marco.xMin) * px); lienzo.height = Math.round((marco.zMax - marco.zMin) * px);
  const g = lienzo.getContext('2d'), c = new THREE.Color(), tono = {h: 0, s: 0, l: 0};
  for (const {id, color, porDefecto = '#8f9479', poligonos} of huellas) {
    let semilla = 7; for (const ch of id) semilla = (semilla * 131 + ch.charCodeAt(0)) >>> 0;
    const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
    c.set(color || porDefecto).getHSL(tono, THREE.SRGBColorSpace);
    if (tono.l < .29) c.set(porDefecto).getHSL(tono, THREE.SRGBColorSpace);
    const hsl = (dl, ds = 0, a = 1) => 'hsla(' + Math.round(tono.h * 360) + ',' + Math.round(Math.min(1, Math.max(0, tono.s + ds)) * 100) + '%,' + Math.round(Math.min(1, Math.max(0, tono.l + dl)) * 100) + '%,' + a + ')';
    for (const poli of poligonos) {
      const pts = poli.map(([x, z]) => [(x - marco.xMin) * px, (z - marco.zMin) * px]);
      // Marco local: eje u a lo largo de la arista más larga.
      let ang = 0, mayor = 0;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > mayor) { mayor = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
      const cs = Math.cos(ang), sn = Math.sin(ang), loc = pts.map(([x, y]) => [x * cs + y * sn, -x * sn + y * cs]);
      const u0 = Math.min(...loc.map(p => p[0])) - 2, v0 = Math.min(...loc.map(p => p[1])) - 2, w = Math.max(...loc.map(p => p[0])) + 2 - u0, h = Math.max(...loc.map(p => p[1])) + 2 - v0;
      const trazo = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
      g.save();
      trazo(); g.lineWidth = 4; g.strokeStyle = hsl(0); g.stroke();                 // 1 m de margen: la huella cubre su pretil
      trazo(); g.clip();
      g.setTransform(cs, sn, -sn, cs, 0, 0);                                          // dibujo en el marco local (u, v)
      g.fillStyle = hsl(0); g.fillRect(u0, v0, w, h);
      for (let i = 0, n = Math.round(w * h / 26); i < n; i++) {                       // manchas de intemperie
        g.fillStyle = hsl((azar() - .55) * .16, 0, .35); const r = 1 + azar() * 5;
        g.beginPath(); g.arc(u0 + azar() * w, v0 + azar() * h, r, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = hsl(-.07, 0, .5); g.lineWidth = 1;                             // juntas de la impermeabilización
      for (let k = u0 + 14 + azar() * 6; k < u0 + w - 6; k += 15 + azar() * 4) { g.beginPath(); g.moveTo(k, v0 + 2); g.lineTo(k, v0 + h - 2); g.stroke(); }
      for (let i = 0, n = Math.round(w * h / 2600); i < n; i++) {                     // equipos y registros esquemáticos
        const ex = u0 + 6 + azar() * (w - 14), ey = v0 + 6 + azar() * (h - 14), ew = 3 + azar() * 4, eh = 3 + azar() * 3;
        g.fillStyle = 'rgba(40,42,38,.45)'; g.fillRect(ex + 1.5, ey + 1.5, ew, eh);
        g.fillStyle = azar() < .5 ? '#b9bbb3' : '#8d8f88'; g.fillRect(ex, ey, ew, eh);
      }
      g.restore();
      trazo(); g.strokeStyle = hsl(.16, -.08); g.lineWidth = 2; g.stroke();            // pretil
    }
  }
  const mapa = new THREE.CanvasTexture(lienzo);
  mapa.flipY = false; mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8; mapa.generateMipmaps = true;
  techo.tex.value?.dispose?.(); techo.tex.value = mapa;
  techo.marco.value.set(marco.xMin, marco.zMin, 1 / (marco.xMax - marco.xMin), 1 / (marco.zMax - marco.zMin));
}

/** Suelo neutro hasta el horizonte: evita que la maqueta flote en el cielo. No representa las manzanas vecinas. */
// `hueco`: la base de la maqueta cubre ese rectángulo; sin recortarlo, este suelo taparía el sótano y la cancha hundida.
function crearEntorno(hueco) {
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 512;
  const g = lienzo.getContext('2d');
  let semilla = 20261216;
  const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
  g.fillStyle = '#9c9b93'; g.fillRect(0, 0, 512, 512);
  // Manchas amplias y tenues (se repiten en los bordes para que el mosaico no muestre costuras).
  for (let i = 0; i < 900; i++) {
    const x = azar() * 512, y = azar() * 512, r = 6 + azar() * 46, tono = 140 + Math.floor(azar() * 44);
    g.fillStyle = 'rgba(' + tono + ',' + (tono - 2) + ',' + (tono - 9) + ',' + (.05 + azar() * .09) + ')';
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); g.fill(); }
  }
  const mapa = new THREE.CanvasTexture(lienzo);
  mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping; mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 4;
  const radio = 4200, periodo = 340;                                              // metros que cubre una repetición
  mapa.repeat.set(radio * 2 / periodo, radio * 2 / periodo);
  const suelo = new THREE.Mesh(disco(radio, hueco), new THREE.MeshStandardMaterial({map: mapa, roughness: 1, metalness: 0}));
  suelo.name = 'Entorno_neutro_del_visor'; suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.35; suelo.receiveShadow = true;
  suelo.userData = {aproximado: true, uso: 'Contexto visual del visor; no representa las manzanas vecinas.'};
  return suelo;
}

function disco(radio, hueco) {
  if (!hueco) return new THREE.CircleGeometry(radio, 72);
  const s = new THREE.Shape(); s.absarc(0, 0, radio, 0, Math.PI * 2); const {xMin: a, xMax: b, zMin: c, zMax: d} = hueco, m = 1.5;
  s.holes.push(new THREE.Path([[a + m, c + m], [b - m, c + m], [b - m, d - m], [a + m, d - m]].map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ShapeGeometry(s, 36), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / radio + 1) / 2, (p.getY(i) / radio + 1) / 2);
  return g;
}

export function crearAcabado({scene, norte = null, hueco = null} = {}) {
  let entorno = null;
  if (scene && typeof document !== 'undefined') {
    entorno = crearEntorno(hueco);
    if (norte && Number.isFinite(norte.x) && Number.isFinite(norte.z)) entorno.rotation.z = Math.atan2(norte.x, -norte.z);
    scene.add(entorno);
  }
  return {
    entorno,
    /** Recorre el campus recién generado y da acabado de vista a cada material opaco sin textura propia. */
    aplicar(mundo) {
      const usos = new Map();
      mundo.traverse(o => {
        if (!o.isMesh) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (!m?.isMeshStandardMaterial || tratados.has(m) || m.map || m.transparent || m.userData.sinAcabado) continue;
          let nombres = usos.get(m);
          if (!nombres) usos.set(m, nombres = []);
          if (nombres.length < 12 && !nombres.includes(o.name)) nombres.push(o.name || '');
        }
      });
      const cuenta = {};
      for (const [m, nombres] of usos) {
        const clase = clasificar(m, nombres);
        inyectar(m, clase); tratados.add(m); cuenta[clase] = (cuenta[clase] || 0) + 1;
      }
      return cuenta;
    },
    /** Da acabado de una clase ('follaje', 'pintura', 'metal'…) a un material propio de la vista. */
    vestir(material, clase) { if (!tratados.has(material) && CLASES[clase]) { inyectar(material, clase); tratados.add(material); } return material; },
    /** huellas: [{id, color, porDefecto, poligonos: [[[x, z]…]…]}] en metros del modelo; marco: {xMin, xMax, zMin, zMax}. */
    azoteas(huellas, marco) { if (typeof document !== 'undefined') pintarAzoteas(huellas, marco); },
    /** false mientras se exporta el plano 2D: colores planos y sin suelo de entorno. */
    activar(valor) { interruptor.value = valor ? 1 : 0; if (entorno) entorno.visible = !!valor; },
    /** true mientras se dibuja el plano 2D con su propio renderer: sus programas se compilan sin la inyección. */
    sinInyeccion(valor) { crudo = !!valor; },
    orientar(n) { if (entorno && n && Number.isFinite(n.x) && Number.isFinite(n.z)) entorno.rotation.z = Math.atan2(n.x, -n.z); },
    get activo() { return interruptor.value > 0; },
  };
}
