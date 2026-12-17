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
//   mapas/<plantel>/          index.html + mapa.js de cada croquis SVG
//   mapas/comun/              visor.js y visor.css de los croquis SVG
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const raiz = path.resolve(aqui, '..');
export const SALIDA_PREDETERMINADA = path.join(raiz, 'docs', 'mapas');

// ESCOM es la maqueta 3D; los otros siete son croquis SVG. ESCOM no pide JSON por fetch fuera de
// http: (en Pages usa los datos incrustados), así que su carpeta sólo lleva index.html.
export const PLANTELES = [
  {slug: 'escom', carpeta: 'campus-escom', tipo: '3d'},
  {slug: 'esime-azcapotzalco', carpeta: 'campus-esime-azcapotzalco', tipo: 'svg'},
  {slug: 'esime-culhuacan', carpeta: 'campus-esime-culhuacan', tipo: 'svg'},
  {slug: 'esime-ticoman', carpeta: 'campus-esime-ticoman', tipo: 'svg'},
  {slug: 'esime-zacatenco', carpeta: 'campus-esime-zacatenco', tipo: 'svg'},
  {slug: 'upibi', carpeta: 'campus-upibi', tipo: 'svg'},
  {slug: 'upiicsa', carpeta: 'campus-upiicsa', tipo: 'svg'},
  {slug: 'upiita', carpeta: 'campus-upiita', tipo: 'svg'},
];
export const ARCHIVOS_ESPERADOS = {'3d': ['index.html'], svg: ['index.html', 'mapa.js']};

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
  return html;
}

/** Portada: mapas-ipn/index.html con enlaces a las carpetas publicadas. */
export function publicarPortada(html) {
  html = unaVez(lf(html), 'href="visor.css"', 'href="comun/visor.css"', 'la hoja de estilos de la portada');
  html = unaVez(html, 'href="../campus-escom/Visor_ESCOM_autonomo.html"', 'href="escom/"', 'el enlace de ESCOM');
  for (const {slug, tipo} of PLANTELES) {
    if (tipo === 'svg') html = unaVez(html, `href="../campus-${slug}/index.html"`, `href="${slug}/"`, `el enlace de ${slug}`);
  }
  return unaVez(html, '<header><p>Salones IPN</p>', '<header><p><a href="../">Salones IPN</a></p>', 'el encabezado de la portada');
}

/** Croquis SVG: misma página, con el visor común en ../comun/. */
export function publicarCroquis(html) {
  html = unaVez(lf(html), '../mapas-ipn/visor.css', '../comun/visor.css', 'la hoja de estilos del croquis');
  return unaVez(html, '../mapas-ipn/visor.js', '../comun/visor.js', 'el visor del croquis');
}

export const publicarVisorComun = js => unaVez(lf(js), '../mapas-ipn/index.html', '../', 'el regreso a la portada');

export async function construir(salida = SALIDA_PREDETERMINADA) {
  await fs.rm(salida, {recursive: true, force: true});
  await fs.mkdir(path.join(salida, 'comun'), {recursive: true});
  await escribir(path.join(salida, 'index.html'), publicarPortada(await leer(raiz, 'mapas-ipn', 'index.html')));
  await escribir(path.join(salida, 'comun', 'visor.css'), await leer(raiz, 'mapas-ipn', 'visor.css'));
  await escribir(path.join(salida, 'comun', 'visor.js'), publicarVisorComun(await leer(raiz, 'mapas-ipn', 'visor.js')));
  for (const {slug, carpeta, tipo} of PLANTELES) {
    const destino = path.join(salida, slug);
    await fs.mkdir(destino);
    if (tipo === '3d') {
      await escribir(path.join(destino, 'index.html'), publicarVisor(await leer(raiz, carpeta, 'Visor_ESCOM_autonomo.html')));
    } else {
      await escribir(path.join(destino, 'index.html'), publicarCroquis(await leer(raiz, carpeta, 'index.html')));
      await escribir(path.join(destino, 'mapa.js'), await leer(raiz, carpeta, 'mapa.js'));
    }
  }
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const salida = path.resolve(process.argv[2] || SALIDA_PREDETERMINADA);
  await construir(salida);
  console.log('Sitio de mapas escrito en ' + salida);
}
