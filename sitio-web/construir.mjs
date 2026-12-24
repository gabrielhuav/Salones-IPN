// Arma la copia de GitHub Pages de los mapas web del IPN.
//
//   node sitio-web/construir.mjs [carpeta de salida]
//
// Sin argumento escribe en docs/mapas/, que GitHub Pages publica desde main:/docs en
// https://gabrielhuav.github.io/Salones-IPN/mapas/. Sólo vacía y reescribe esa carpeta: el resto de
// docs/ (privacidad.html, la portada y los .md) no se toca. Parte del constructor de Salones UAM.
//
//   mapas/index.html          portada, hecha de mapas-ipn/index.html con enlaces «<slug>/»
//   mapas/escom/index.html    Visor_ESCOM_autonomo.html con el aviso fijo, sin casilla y con «volver»
//   mapas/upiit/index.html    Visor_UPIIT_autonomo.html con enlace de regreso (su aviso ya es fijo)
//   mapas/upiip/index.html    Visor_UPIIP_autonomo.html con enlace de regreso (su aviso ya es fijo)
//   mapas/<plantel>/          index.html + mapa.js de cada croquis SVG
//   mapas/comun/              visor.js y visor.css de los croquis SVG
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const raiz = path.resolve(aqui, '..');
export const SALIDA_PREDETERMINADA = path.join(raiz, 'docs', 'mapas');

// ESCOM es la maqueta 3D; los demás son croquis SVG o, los de tipo «visor», traen su propio visor 3D autónomo. ESCOM no pide JSON por fetch fuera de
// http: (en Pages usa los datos incrustados), así que su carpeta sólo lleva index.html.
export const PLANTELES = [
  {slug: 'escom', carpeta: 'campus-escom', tipo: '3d'},
  {slug: 'esca-tepepan', carpeta: 'campus-esca-tepepan', tipo: 'svg', nombre: 'ESCA Tepepan'},
  {slug: 'cics-milpa-alta', carpeta: 'campus-cics-milpa-alta', tipo: 'svg', nombre: 'CICS Milpa Alta'},
  {slug: 'esia-tecamachalco', carpeta: 'campus-esia-tecamachalco', tipo: 'svg'},
  {slug: 'esime-azcapotzalco', carpeta: 'campus-esime-azcapotzalco', tipo: 'svg'},
  {slug: 'esime-culhuacan', carpeta: 'campus-esime-culhuacan', tipo: 'svg'},
  {slug: 'esime-ticoman', carpeta: 'campus-esime-ticoman', tipo: 'svg'},
  {slug: 'esime-zacatenco', carpeta: 'campus-esime-zacatenco', tipo: 'svg'},
  {slug: 'esia-ticoman', carpeta: 'campus-esia-ticoman', tipo: 'svg'},
  {slug: 'est', carpeta: 'campus-est', tipo: 'svg'},
  {slug: 'enmyh', carpeta: 'campus-enmyh', tipo: 'svg'},
  {slug: 'enba', carpeta: 'campus-enba', tipo: 'svg'},
  {slug: 'upibi', carpeta: 'campus-upibi', tipo: 'svg'},
  {slug: 'upiicsa', carpeta: 'campus-upiicsa', tipo: 'svg'},
  {slug: 'upiita', carpeta: 'campus-upiita', tipo: 'svg'},
  {slug: 'upiig', carpeta: 'campus-upiig', tipo: 'svg'},
  {slug: 'upiit', carpeta: 'campus-upiit', tipo: 'visor', archivo: 'Visor_UPIIT_autonomo.html'},
  {slug: 'upiih', carpeta: 'campus-upiih', tipo: 'visor', archivo: 'Visor_UPIIH_autonomo.html'},
  {slug: 'upiip', carpeta: 'campus-upiip', tipo: 'visor', archivo: 'Visor_UPIIP_autonomo.html'},
  {slug: 'upiiz', carpeta: 'campus-upiiz', tipo: 'svg'},
  {slug: 'encb-santo-tomas', carpeta: 'campus-encb-santo-tomas', tipo: 'svg'},
  {slug: 'esca-santo-tomas', carpeta: 'campus-esca-santo-tomas', tipo: 'svg'},
  {slug: 'ese', carpeta: 'campus-ese', tipo: 'svg'},
  {slug: 'eseo', carpeta: 'campus-eseo', tipo: 'svg'},
  {slug: 'esm', carpeta: 'campus-esm', tipo: 'svg'},
  {slug: 'cics-santo-tomas', carpeta: 'campus-cics-santo-tomas', tipo: 'svg'},
  {slug: 'encb-zacatenco', carpeta: 'campus-encb-zacatenco', tipo: 'svg'},
  {slug: 'esfm', carpeta: 'campus-esfm', tipo: 'svg'},
  {slug: 'esia-zacatenco', carpeta: 'campus-esia-zacatenco', tipo: 'svg'},
  {slug: 'esiqie', carpeta: 'campus-esiqie', tipo: 'svg'},
  {slug: 'esit', carpeta: 'campus-esit', tipo: 'svg'},
  {slug: 'upiem', carpeta: 'campus-upiem', tipo: 'svg'},
];
export const ARCHIVOS_ESPERADOS = {'3d': ['index.html'], svg: ['index.html', 'mapa.js'], visor: ['index.html'], modelos: ['index.html']};

// Rutas de la copia local que llevan a otro mapa → rutas del sitio publicado (selectores, portada y enlaces 3D).
const RUTAS_PUBLICADAS = [
  ['../campus-escom/Visor_ESCOM_autonomo.html', '../escom/'],
  ['../generador-planteles/Visor_planteles_autonomo.html', '../modelos/'],
  ...PLANTELES.filter(p => p.tipo === 'visor').map(p => [`../${p.carpeta}/${p.archivo}`, `../${p.slug}/`]),
  ...PLANTELES.filter(p => p.tipo === 'svg').map(p => [`../campus-${p.slug}/index.html`, `../${p.slug}/`]),
];
/** Cambia todas las rutas locales a otros mapas; exige que aparezca al menos una. */
function publicarRutas(texto, que, {desdeLaPortada = false} = {}) {
  let cambios = 0;
  for (const [local, publicada] of RUTAS_PUBLICADAS) {
    const veces = texto.split(local).length - 1;
    cambios += veces;
    texto = texto.split(local).join(desdeLaPortada ? publicada.slice(3) : publicada);
  }
  if (!cambios) throw Error('No hay enlaces a otros mapas en ' + que + '.');
  return texto;
}

const CASILLA = /<label class="toggle"><input id="copyrightToggle"[^>]*>[^<]*<\/label>/g;
const VOLVER = '<a href="../" style="display:inline-block;margin-bottom:14px;font-size:12px">← Planteles del IPN</a>';

function unaVez(texto, patron, reemplazo, que) {
  const veces = typeof patron === 'string' ? texto.split(patron).length - 1 : (texto.match(patron) || []).length;
  if (veces !== 1) throw Error(`Se esperaba una sola coincidencia de ${que} y hay ${veces}.`);
  return texto.replace(patron, () => reemplazo);
}

// El sitio sale igual desde Windows (CRLF al clonar) que desde el CI (LF).
export const lf = texto => texto.replace(/\r\n/g, '\n');
const leer = async (...partes) => lf(await fs.readFile(path.join(...partes), 'utf8'));
const escribir = (destino, texto) => fs.writeFile(destino, texto, 'utf8');

/** Visor autónomo de ESCOM → página publicada: aviso fijo, sin casilla y con enlace de regreso. */
export function publicarVisor(html) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', 'la etiqueta <html>');
  html = unaVez(html, CASILLA, '', 'la casilla del copyright');
  html = unaVez(html, '<aside>', '<aside>' + VOLVER, 'el panel lateral');
  if (!html.includes('<div id="watermark">copyright @gabrielhuav</div>')) throw Error('Falta el aviso de copyright.');
  if (!html.includes('function copyrightLocked()')) throw Error('El visor no trae el bloqueo del aviso: reconstruye el visor autónomo.');
  // Planteles que el selector de ESCOM aún no trae: se agregan al publicar, para no regenerar su visor.
  const modelos = '<option value="../generador-planteles/Visor_planteles_autonomo.html">';
  const faltan = PLANTELES.filter(p => p.nombre && !html.includes(`value="../${p.carpeta}/index.html"`));
  if (faltan.length) html = unaVez(html, modelos, faltan.map(p => `<option value="../${p.carpeta}/index.html">${p.nombre}</option>`).join('') + modelos, 'los modelos 3D del selector de ESCOM');
  // Los planteles con `nombre` se agregan aquí al selector de ESCOM, sin tocar su maqueta.
  for (const p of PLANTELES.filter(k => k.nombre && !html.includes(`../campus-${k.slug}/index.html`))) {
    const primera = '<option value="" selected>ESCOM</option>';
    html = unaVez(html, primera, `${primera}<option value="../campus-${p.slug}/index.html">${p.nombre}</option>`, 'la primera opción del selector de ESCOM');
  }
  return publicarRutas(html, 'el selector de ESCOM');
}

/** Visor 3D autónomo propio de un plantel: copia publicada con aviso fijo, sin exportación ni casilla de marca (si las trae) y con regreso a la portada. */
export function publicarVisorPropio(html, slug) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', `la etiqueta <html> de ${slug}`);
  html = html.replace(/<label class="capa"><input id="conMarca"[^>]*>[^<]*<\/label>/g, '').replace('<button id="exportar">Exportar GLB y PNG</button>', '');
  html = unaVez(html, '<aside>', '<aside>' + VOLVER, `el panel de ${slug}`);
  if (!html.includes('copyright @gabrielhuav</div>')) throw Error(`Falta el aviso de copyright en ${slug}.`);
  return html;
}

/** Portada: mapas-ipn/index.html con enlaces a las carpetas publicadas. */
export function publicarPortada(html) {
  html = unaVez(lf(html), 'href="visor.css"', 'href="comun/visor.css"', 'la hoja de estilos de la portada');
  html = publicarRutas(html, 'la portada', {desdeLaPortada: true});
  return unaVez(html, '<header><p>Salones IPN</p>', '<header><p><a href="../">Salones IPN</a></p>', 'el encabezado de la portada');
}

/** Croquis SVG: misma página, con el visor común en ../comun/. */
export function publicarCroquis(html) {
  html = unaVez(lf(html), '../mapas-ipn/visor.css', '../comun/visor.css', 'la hoja de estilos del croquis');
  return unaVez(html, '../mapas-ipn/visor.js', '../comun/visor.js', 'el visor del croquis');
}

export const publicarVisorComun = js => publicarRutas(unaVez(lf(js), '../mapas-ipn/index.html', '../', 'el regreso a la portada'), 'el selector de los croquis');

/** Maquetas 3D de los croquis: aviso fijo, sin exportación ni casilla de marca, con regreso a la portada. */
export function publicarModelos(html) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', 'la etiqueta <html> de los modelos');
  html = unaVez(html, '<label><input id="conMarca" type="checkbox" checked>Marca en la maqueta</label>', '', 'la casilla de la marca');
  html = unaVez(html, '<button id="exportar">Exportar GLB y PNG</button>', '', 'el botón de exportar');
  html = unaVez(html, '<h1>Generador de maquetas</h1>', '<h1>Maquetas 3D de los planteles</h1>', 'el título de los modelos');
  html = unaVez(html, '<aside>', '<aside><a href="../" style="display:inline-block;margin-bottom:10px;font-size:13px">← Planteles del IPN</a> · <a href="../escom/" style="font-size:13px">ESCOM 3D</a>', 'el panel de los modelos');
  return html.replace('<p style="font-size:.8rem;color:#6b665f">', () => '<p style="font-size:.8rem;color:#741d3c;font-weight:650">copyright @gabrielhuav</p><p style="font-size:.8rem;color:#6b665f">');
}

export async function construir(salida = SALIDA_PREDETERMINADA) {
  await fs.rm(salida, {recursive: true, force: true});
  await fs.mkdir(path.join(salida, 'comun'), {recursive: true});
  await escribir(path.join(salida, 'index.html'), publicarPortada(await leer(raiz, 'mapas-ipn', 'index.html')));
  await escribir(path.join(salida, 'comun', 'visor.css'), await leer(raiz, 'mapas-ipn', 'visor.css'));
  await escribir(path.join(salida, 'comun', 'visor.js'), publicarVisorComun(await leer(raiz, 'mapas-ipn', 'visor.js')));
  for (const {slug, carpeta, tipo, archivo} of PLANTELES) {
    const destino = path.join(salida, slug);
    await fs.mkdir(destino);
    if (tipo === '3d') {
      await escribir(path.join(destino, 'index.html'), publicarVisor(await leer(raiz, carpeta, 'Visor_ESCOM_autonomo.html')));
    } else if (tipo === 'visor') {
      await escribir(path.join(destino, 'index.html'), publicarVisorPropio(await leer(raiz, carpeta, archivo), slug));
    } else {
      await escribir(path.join(destino, 'index.html'), publicarCroquis(await leer(raiz, carpeta, 'index.html')));
      await escribir(path.join(destino, 'mapa.js'), await leer(raiz, carpeta, 'mapa.js'));
    }
  }
  await fs.mkdir(path.join(salida, 'modelos'));
  await escribir(path.join(salida, 'modelos', 'index.html'), publicarModelos(await leer(raiz, 'generador-planteles', 'Visor_planteles_autonomo.html')));
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const salida = path.resolve(process.argv[2] || SALIDA_PREDETERMINADA);
  await construir(salida);
  console.log('Sitio de mapas escrito en ' + salida);
}
