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
//   mapas/upiih/, upiit/ y upiip/  Visores propios con regreso y selector de plantel
//   mapas/modelos/            Maquetas 3D de los croquis; el detalle de ESCOM para Zacatenco va aparte y sólo baja al abrir ese plano
//   mapas/<plantel>/          index.html + mapa.js de cada croquis SVG
//   mapas/zacatenco/rutas.js  Red peatonal del plano general
//   mapas/comun/              visor.js, visor.css y ruta-peatonal.js de los croquis SVG
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const raiz = path.resolve(aqui, '..');
export const SALIDA_PREDETERMINADA = path.join(raiz, 'docs', 'mapas');

// Cada maqueta del generador cuenta también con un croquis SVG.
const generados = JSON.parse(await fs.readFile(path.join(raiz, 'generador-planteles', 'planteles.json'), 'utf8'));
const zacatenco = JSON.parse(await fs.readFile(path.join(raiz, 'campus-zacatenco', 'correspondencia.json'), 'utf8'));
export const PLANTELES = [
  {slug: 'escom', nombre: 'ESCOM', tipo: '3d', archivo: 'Visor_ESCOM_autonomo.html'},
  {slug: 'upiih', nombre: 'UPIIH Hidalgo', tipo: 'visor', archivo: 'Visor_UPIIH_autonomo.html'},
  {slug: 'upiip', nombre: 'UPIIP Palenque', tipo: 'visor', archivo: 'Visor_UPIIP_autonomo.html'},
  {slug: 'upiit', nombre: 'UPIIT Tlaxcala', tipo: 'visor', archivo: 'Visor_UPIIT_autonomo.html'},
  ...Object.entries(generados).map(([slug, {nombre}]) => ({slug, nombre, tipo: 'svg', archivo: 'index.html'})),
].map(p => ({...p, carpeta: 'campus-' + p.slug})).sort((a, b) => a.slug.localeCompare(b.slug, 'es'));
export const ARCHIVOS_ESPERADOS = {'3d': ['index.html'], svg: ['index.html', 'mapa.js'], visor: ['index.html'], modelos: ['escom-detallada.json', 'index.html']};

// Rutas de la copia local que llevan a otro mapa → rutas del sitio publicado (selectores, portada y enlaces 3D).
const RUTAS_PUBLICADAS = [
  ['../generador-planteles/Visor_planteles_autonomo.html', '../modelos/'],
  ...PLANTELES.map(p => [`../${p.carpeta}/${p.archivo}`, `../${p.slug}/`]),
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

function opciones(planteles, activo) {
  return planteles.map(({slug, nombre}) =>
    `<option value="../${slug}/"${slug === activo ? ' selected' : ''}>${nombre}</option>`).join('');
}

function selector(activo) {
  return '<select id="cambiarPlantel" aria-label="Cambiar de plantel" onchange="location.href=this.value" style="width:100%;padding:6px;margin-bottom:8px">' +
    opciones(PLANTELES, activo) + '</select>';
}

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
  // En teléfonos el panel de 235 px dejaría muy poco espacio al modelo. «Ampliar vista» oculta el panel.
  html = unaVez(html, '</style>', `
    @media(max-width:760px){
      #hud{bottom:2rem;padding:6px 9px;font-size:10px}
      #watermark{right:10px;bottom:6px}
      #status{left:10px;right:10rem;font-size:11px}
    }
    @media(max-width:560px){
      aside{inset:56% 0 0;width:100%;border-top:1px solid #dce2db}
      .actions{grid-template-columns:repeat(2,minmax(0,1fr))}
      #viewport{inset:0}
      aside:not([hidden]) + #viewport{bottom:44%}
    }
  </style>`, 'los estilos de ESCOM');
  if (!html.includes('<div id="watermark">copyright @gabrielhuav</div>')) throw Error('Falta el aviso de copyright.');
  if (!html.includes('function copyrightLocked()')) throw Error('El visor no trae el bloqueo del aviso: reconstruye el visor autónomo.');
  html = unaVez(html, /<select id="cambiarPlantel"[^>]*>.*?<\/select>/gs, selector('escom') +
    '<a href="../zacatenco/">Ver todo Zacatenco</a>', 'el selector de ESCOM');
  // El sitio no publica referencias.html. La ficha de fuentes enlaza los mismos planos.
  return html.replaceAll('href="./referencias.html"', 'href="https://github.com/gabrielhuav/Salones-IPN/blob/main/campus-escom/FUENTES.md"');
}

/** Visor 3D autónomo propio de un plantel: copia publicada con aviso fijo, sin exportación ni casilla de marca (si las trae) y con regreso a la portada. */
export function publicarVisorPropio(html, slug) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', `la etiqueta <html> de ${slug}`);
  html = html.replace(/<label class="capa"><input id="conMarca"[^>]*>[^<]*<\/label>/g, '').replace('<button id="exportar">Exportar GLB y PNG</button>', '');
  html = unaVez(html, '<aside>', '<aside>' + VOLVER + selector(slug), `el panel de ${slug}`);
  if (!html.includes('copyright @gabrielhuav</div>')) throw Error(`Falta el aviso de copyright en ${slug}.`);
  return html;
}

/** Portada: mapas-ipn/index.html con enlaces a las carpetas publicadas. */
export function publicarPortada(html) {
  html = lf(html).replaceAll('href="../docs/index.html"', 'href="../"').replaceAll('href="../docs/', 'href="../');
  return publicarRutas(html, 'la portada', {desdeLaPortada: true});
}

/** Croquis SVG: misma página, con el visor común en ../comun/. */
export function publicarCroquis(html) {
  html = unaVez(lf(html), '../mapas-ipn/visor.css', '../comun/visor.css', 'la hoja de estilos del croquis');
  html = html.replace('../mapas-ipn/ruta-peatonal.js', '../comun/ruta-peatonal.js');
  return unaVez(html, '../mapas-ipn/visor.js', '../comun/visor.js', 'el visor del croquis');
}

export const publicarVisorComun = js => publicarRutas(unaVez(lf(js), '../mapas-ipn/index.html', '../', 'el regreso a la portada'), 'el selector de los croquis');

/** Maquetas 3D de los croquis: aviso fijo, sin exportación ni casilla de marca, con regreso a la portada. */
export function publicarModelos(html) {
  html = unaVez(lf(html), '<html lang="es">', '<html lang="es" data-copyright="fijo">', 'la etiqueta <html> de los modelos');
  html = unaVez(html, '<label><input id="conMarca" type="checkbox" checked>Marca en la maqueta</label>', '', 'la casilla de la marca');
  html = unaVez(html, '<button id="exportar">Exportar GLB y PNG</button>', '', 'el botón de exportar');
  html = unaVez(html, '<h1>Generador de maquetas</h1>', '<h1>Maquetas 3D de los planteles</h1>', 'el título de los modelos');
  const propios = opciones(PLANTELES.filter(p => p.tipo !== 'svg'));
  // El visor ya actualiza el enlace al croquis al cargar cada maqueta.
  const escuelas = zacatenco.edificios.filter(({id}) => generados[id]).map(({id}) => `[href="../${id}/"]`);
  html = unaVez(html, '</style>', `#todoZacatenco{display:none}
    #croquis:is(${escuelas.join(',')}) + #todoZacatenco{display:block;margin-bottom:.7rem;color:#741d3c;font-weight:650}
  </style>`, 'los estilos de los modelos');
  html = unaVez(html, '<aside>', '<aside>' + VOLVER + ' · <a id="croquis">Ver croquis</a>' +
    '<a id="todoZacatenco" href="?plantel=zacatenco">Ver todo Zacatenco</a>' +
    `<template id="otrosVisores"><optgroup label="Otros visores 3D">${propios}</optgroup></template>`, 'el panel de los modelos');
  return html.replace('<p style="font-size:.8rem;color:#6b665f">', () => '<p style="font-size:.8rem;color:#741d3c;font-weight:650">copyright @gabrielhuav</p><p style="font-size:.8rem;color:#6b665f">');
}

const ESCUELAS = /<script>window\.ESCUELAS_EMBEBIDAS=(.*?);<\/script>/gs;
/** Saca del visor el modelo de ESCOM que usa el plano general: pesa más que todas las maquetas y sólo hace falta ahí. */
export function separarEscuelas(html) {
  const [e] = [...html.matchAll(ESCUELAS)], datos = JSON.parse(e?.[1] ?? '{}');
  if (Object.keys(datos).join() !== 'zacatenco') throw Error('El visor de modelos debe traer el detalle de ESCOM para Zacatenco, y sólo ése.');
  const texto = JSON.stringify(datos.zacatenco), version = crypto.createHash('sha256').update(texto).digest('hex').slice(0, 10);
  return {html: unaVez(html, ESCUELAS, `<script>window.ESCUELAS_EMBEBIDAS=${JSON.stringify({zacatenco: 'escom-detallada.json?v=' + version})};</script>`, 'el detalle de ESCOM'), texto};
}

export async function construir(salida = SALIDA_PREDETERMINADA) {
  await fs.rm(salida, {recursive: true, force: true});
  await fs.mkdir(path.join(salida, 'comun'), {recursive: true});
  await escribir(path.join(salida, 'index.html'), publicarPortada(await leer(raiz, 'mapas-ipn', 'index.html')));
  await escribir(path.join(salida, 'comun', 'visor.css'), await leer(raiz, 'mapas-ipn', 'visor.css'));
  await escribir(path.join(salida, 'comun', 'visor.js'), publicarVisorComun(await leer(raiz, 'mapas-ipn', 'visor.js')));
  await escribir(path.join(salida, 'comun', 'ruta-peatonal.js'), await leer(raiz, 'mapas-ipn', 'ruta-peatonal.js'));
  for (const {slug, carpeta, tipo, archivo} of PLANTELES) {
    const destino = path.join(salida, slug);
    await fs.mkdir(destino);
    if (tipo === '3d') {
      await escribir(path.join(destino, 'index.html'), publicarVisor(await leer(raiz, carpeta, archivo)));
    } else if (tipo === 'visor') {
      await escribir(path.join(destino, 'index.html'), publicarVisorPropio(await leer(raiz, carpeta, archivo), slug));
    } else {
      await escribir(path.join(destino, 'index.html'), publicarCroquis(await leer(raiz, carpeta, 'index.html')));
      await escribir(path.join(destino, 'mapa.js'), await leer(raiz, carpeta, 'mapa.js'));
      if (slug === 'zacatenco') await escribir(path.join(destino, 'rutas.js'), await leer(raiz, carpeta, 'rutas.js'));
    }
  }
  await fs.mkdir(path.join(salida, 'modelos'));
  const modelos = separarEscuelas(publicarModelos(await leer(raiz, 'generador-planteles', 'Visor_planteles_autonomo.html')));
  await escribir(path.join(salida, 'modelos', 'index.html'), modelos.html);
  await escribir(path.join(salida, 'modelos', 'escom-detallada.json'), modelos.texto + '\n');
  return salida;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const salida = path.resolve(process.argv[2] || SALIDA_PREDETERMINADA);
  await construir(salida);
  console.log('Sitio de mapas escrito en ' + salida);
}
