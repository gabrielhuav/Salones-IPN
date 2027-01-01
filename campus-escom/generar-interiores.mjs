// Calcula las plantas interiores y las guarda en plantas-interiores.js. Lo ejecuta build.mjs.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {ORIGINAL} from './model-data.js';
import {plantasInteriores} from './interiores-escom.js';
export async function generarInteriores() {
  const r = plantasInteriores(ORIGINAL);
  const texto = '// Generado por generar-interiores.mjs a partir de interiores-escom.js. Metros del modelo.\nexport const INTERIORES=' + JSON.stringify(r) + ';\n';
  await fs.writeFile(new URL('./plantas-interiores.js', import.meta.url), texto); return {texto, r};
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const {texto, r} = await generarInteriores(); console.log((texto.length / 1024).toFixed(0) + ' KB', JSON.stringify(r.avisos), r.red.nodos.length, 'nodos', r.red.tramos.length, 'tramos'); }
