// Construye generador-planteles/Visor_planteles_autonomo.html: el mismo visor que index.html, con Three.js,
// la escena y las maquetas incrustadas. Funciona al abrirlo como archivo, sin servidor; en ese modo
// la exportación descarga los archivos. Mismo esquema que campus-escom/build.mjs.
// Uso: node generador-planteles/construir-visor.mjs   (después de construir-maqueta.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {zonasVisor} from './zonas-visor.mjs';
import {importaciones} from '../carros/empaquetar.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const leer = ruta => fs.readFile(path.resolve(aqui, ruta), 'utf8');
const modulo = texto => 'data:text/javascript;base64,' + Buffer.from(texto).toString('base64');

export const VISOR_AUTONOMO = path.join(aqui, 'Visor_planteles_autonomo.html');

export async function construirVisor({escribir = true} = {}) {
  const planteles = JSON.parse(await leer('planteles.json'));
  const maquetas = {}, zonas = {}, escuelas = {};
  for (const slug of Object.keys(planteles)) {
    maquetas[slug] = JSON.parse(await fs.readFile(path.join(raiz, `campus-${slug}`, 'maqueta.json'), 'utf8'));
    zonas[slug] = await zonasVisor(maquetas[slug]);
    const detalle = maquetas[slug].entorno?.escuelaDetallada;
    if (detalle) escuelas[slug] = JSON.parse(await fs.readFile(path.join(raiz, `campus-${slug}`, detalle.archivo), 'utf8'));
  }
  const exportador = (await leer('../campus-escom/vendor/GLTFExporter.js')).replace("'./TextureUtils.js'", "'texture-utils'");
  if (exportador.includes("'./TextureUtils.js'")) throw new Error('GLTFExporter conserva una importación relativa');
  const imports = {
    three: modulo(await leer('../campus-escom/vendor/three.module.js')),
    orbit: modulo(await leer('../campus-escom/vendor/OrbitControls.js')),
    exporter: modulo(exportador),
    'texture-utils': modulo(await leer('../campus-escom/vendor/TextureUtils.js')),
    escena: modulo(await leer('escena.js')),
    'acabado-planteles': modulo(await leer('acabado-planteles.js')),
    ...importaciones(modulo),   // carros/: la misma carpeta de ESCOM y de Salones UAM
  };
  // Capa de vista de ESCOM (cielo, sol y postproceso) y los add-ons de three r160 que usa: los mismos nombres que en index.html.
  const vista = JSON.parse((await leer('index.html')).match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
  for (const [nombre, ruta] of Object.entries(vista)) if (!imports[nombre]) imports[nombre] = modulo(await leer(ruta));
  // Sin servidor el navegador bloquea las texturas locales: se incrustan como data: URI (acabado-planteles.js las busca en TEXTURAS_EMBEBIDAS).
  const texturas = {};
  for (const n of ['asfalto', 'concreto', 'pasto']) texturas[n] = 'data:image/jpeg;base64,' + (await fs.readFile(path.resolve(aqui, '../campus-escom/texturas', n + '.jpg'))).toString('base64');
  // «<» se escapa para que ningún texto de las maquetas cierre la etiqueta script.
  const datos = JSON.stringify({planteles, maquetas, zonas}).replaceAll('<', '\\u003c');
  const generador = await leer('generador.js');
  let plantilla = await leer('index.html');
  for (const [, ruta] of plantilla.matchAll(/<script data-ruta src="([^"]+)"><\/script>/g)) {
    const fuente = (await leer(ruta)).replace(/<\/script/gi, '<\\/script');
    plantilla = plantilla.replace(`<script data-ruta src="${ruta}"></script>`, () => `<script>${fuente}</script>`);
  }
  const html = plantilla
    .replace(/\s*<!--[^>]*visor autónomo[^>]*-->\s*<script data-solo-servido>[\s\S]*?<\/script>/, () => '')
    .replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({imports})}</script>`)
    .replace('<script type="module" src="generador.js"></script>',
      // ESCUELAS_EMBEBIDAS va en su propia etiqueta: sitio-web/construir.mjs la cambia por la dirección del archivo.
      () => `<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};</script>\n<script>window.ESCUELAS_EMBEBIDAS=${JSON.stringify(escuelas).replaceAll('<', '\\u003c')};</script>\n<script>window.PLANTELES_EMBEBIDOS=${datos};</script>\n<script type="module">${generador}</script>`)
    .replace('<title>Generador de maquetas · Salones IPN</title>', () => '<title>Maquetas de planteles · Salones IPN</title>');
  for (const [prueba, mensaje] of [
    [html.includes('data-solo-servido'), 'el redireccionamiento sigue en el visor autónomo'],
    [html.includes('src="generador.js"'), 'el visor autónomo aún carga generador.js'],
    [html.includes('<script data-ruta'), 'faltan datos o controles de la ruta'],
    [!html.includes('window.PLANTELES_EMBEBIDOS='), 'faltan los datos incrustados'],
  ]) if (prueba) throw new Error(`construir-visor: ${mensaje}`);
  if (escribir) {
    await fs.writeFile(VISOR_AUTONOMO, html, 'utf8');
    console.log(`Visor autónomo: ${path.relative(raiz, VISOR_AUTONOMO)} (${(html.length / 1e6).toFixed(1)} MB, ${Object.keys(maquetas).length} planteles)`);
  }
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await construirVisor();
