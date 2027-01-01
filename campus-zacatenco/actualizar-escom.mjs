// Pasa lo nuevo de campus-escom al mapa completo de Zacatenco: 3D, plano 2D, croquis, rutas, zonas, GLB y copia de Pages.
//   NODO_GL=/carpeta/con/gl node campus-zacatenco/actualizar-escom.mjs
// Se ejecuta después de reconstruir ESCOM (su GLB y su campus_editado.json). `gl` y `@napi-rs/canvas` se instalan fuera del
// repositorio; ver generador-planteles/exportar-nodo.mjs. Con --sin-exportar deja pendientes el GLB y los PNG.
// Si un paso falla, se detiene ahí. Casi siempre es una puerta o una reja que cambió: revisa enlaces.mjs.
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), exportar = !process.argv.includes('--sin-exportar');
if (exportar && !process.env.NODO_GL) { console.error('Falta NODO_GL (carpeta donde están instalados gl y @napi-rs/canvas), o usa --sin-exportar.'); process.exit(1); }
const sinPantalla = process.platform === 'linux' && !process.env.DISPLAY;
const pasos = [
  ['ESCOM en 3D', 'campus-zacatenco/generar-escom-3d.mjs'],
  ['Maqueta y croquis', 'campus-zacatenco/construir-croquis.mjs'],
  ['Rutas a pie', 'campus-zacatenco/generar-rutas.mjs'],
  ['Zonas', 'generador-planteles/zonas.mjs', 'zacatenco'],
  ['Contraste de zonas', 'generador-planteles/contraste-zonas.mjs'],
  ['Zonas de las apps', 'generador-planteles/zonas-moviles.mjs'],
  ...(exportar ? [['GLB y plano 2D', 'generador-planteles/exportar-nodo.mjs', 'zacatenco']] : []),
  ['Ficha del mapa', 'generador-planteles/documentar.mjs', 'zacatenco'],
  ['Visor de maquetas', 'generador-planteles/construir-visor.mjs'],
  ['Copia de Pages', 'sitio-web/construir.mjs'],
  ['Comprobar rutas', 'campus-zacatenco/verificar-rutas.mjs'],
];
for (const [nombre, archivo, ...datos] of pasos) {
  console.log('\n── ' + nombre);
  const orden = [process.execPath, archivo, ...datos]; if (archivo.endsWith('exportar-nodo.mjs') && sinPantalla) orden.unshift('xvfb-run', '-a');
  const {status} = spawnSync(orden[0], orden.slice(1), {cwd: raiz, stdio: 'inherit'});
  if (status) { console.error(`\nSe detuvo en «${nombre}».`); process.exit(status); }
}
console.log('\nListo. Falta: node verificar-planteles-ipn.mjs y node sitio-web/verificar.mjs');
