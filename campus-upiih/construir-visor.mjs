// Construye Visor_UPIIH_autonomo.html: el mismo visor que index.html con Three.js, la escena, las texturas y la maqueta incrustadas.
// Se abre como archivo, sin servidor. Uso: node campus-upiih/construir-visor.mjs   (después de construir-maqueta.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {importaciones} from '../carros/empaquetar.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const leer = async ruta => (await fs.readFile(path.resolve(aqui, ruta), 'utf8')).replace(/\r\n/g, '\n');
const modulo = texto => 'data:text/javascript;base64,' + Buffer.from(texto).toString('base64');

export async function armarVisor() {
  const fuente = await leer('index.html'), rutas = JSON.parse(fuente.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, imports = {}, texturas = {};
  for (const [nombre, ruta] of Object.entries(rutas)) imports[nombre] = modulo((await leer(ruta)).replace("'./TextureUtils.js'", "'texture-utils'"));
  imports['texture-utils'] = modulo(await leer('../campus-escom/vendor/TextureUtils.js')); Object.assign(imports, importaciones(modulo)); // carros/
  for (const n of ['asfalto', 'concreto', 'pasto']) texturas[n] = 'data:image/jpeg;base64,' + (await fs.readFile(path.resolve(aqui, '../campus-escom/texturas', n + '.jpg'))).toString('base64');
  // «<» se escapa para que ningún texto de la maqueta cierre la etiqueta script.
  const datos = JSON.stringify(JSON.parse(await leer('maqueta.json'))).replaceAll('<', '\\u003c'), visor = await leer('visor.js');
  const html = fuente
    .replace(/\s*<!--[^>]*visor autónomo[^>]*-->\s*<script data-solo-servido>[\s\S]*?<\/script>/, () => '')
    .replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({imports})}</script>`)
    .replace('<script type="module" src="visor.js"></script>', () => `<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};</script>\n<script>window.UPIIH_EMBEBIDA=${datos};</script>\n<script type="module">\n${visor}</script>`);
  if (html.includes('data-solo-servido') || html.includes('src="visor.js"') || !html.includes('window.UPIIH_EMBEBIDA=')) throw Error('El visor autónomo quedó incompleto.');
  return html;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = await armarVisor();
  await fs.writeFile(path.join(aqui, 'Visor_UPIIH_autonomo.html'), html, 'utf8');
  console.log(`Visor_UPIIH_autonomo.html: ${(html.length / 1e6).toFixed(1)} MB`);
}
