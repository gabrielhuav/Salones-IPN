// Construye campus-esime-culhuacan/detalle-propio.json: las 50 zonas del plantel con sus piezas.
// Uso: node campus-esime-culhuacan/detalle/construir-detalle.mjs   (y después node generador-planteles/construir-maqueta.mjs esime-culhuacan)
import fs from 'node:fs/promises';
import {MATERIALES} from './piezas.mjs';
import {zonasAulas} from './aulas.mjs';

const modulos = [zonasAulas];
for (const m of ['laboratorios', 'gobierno', 'deportes', 'centro']) {
  const f = await import(`./${m}.mjs`).catch(e => { if (e.code === 'ERR_MODULE_NOT_FOUND') return null; throw e; });
  if (f) modulos.push(f.default);
}
const zonas = modulos.flatMap(f => f()).sort((a, b) => a.numero - b.numero);
const usados = new Set(zonas.flatMap(z => Object.keys(z.piezas)));
const salida = {
  nota: 'Detalle propio de ESIME Culhuacán por 50 zonas. Origen y alcance de cada pieza en REVISION_50_ZONAS_DETALLE.md: lo observado y lo aproximado van por separado. Generado con campus-esime-culhuacan/detalle/construir-detalle.mjs.',
  sustituye: {
    fachadas: ['edificio-10', 'osm-way-80893856', 'osm-way-174786397', 'osm-way-174786398', 'osm-way-174786399', 'osm-way-174786400', 'osm-way-174786402', 'osm-way-174786403', 'osm-way-174786404', 'osm-way-174786405', 'osm-way-174786406', 'osm-way-526167596', 'osm-way-627699231'],
    canchas: ['way/174786408', 'way/174786411'],
  },
  accesos: [{p: [20, 232.6], ancho: 9.5, tipo: 'peatonal'}],
  huellas: zonas.flatMap(z => z.huellas),
  materiales: Object.fromEntries(Object.entries(MATERIALES).filter(([k]) => usados.has(k))),
  zonas: zonas.map(z => z.salida()),
};
// Un renglón por zona: el archivo se puede comparar en git sin crecer una línea por número.
const {zonas: lista, huellas, ...resto} = salida;
const texto = JSON.stringify(resto, null, 1).replace(/\n\}$/, '') + ',\n "huellas": ' + JSON.stringify(huellas) + ',\n "zonas": [\n' + lista.map(z => '  ' + JSON.stringify(z)).join(',\n') + '\n ]\n}\n';
JSON.parse(texto);
await fs.writeFile(new URL('../detalle-propio.json', import.meta.url), texto, 'utf8');
console.log(`${zonas.length} zonas, ${huellas.length} huellas, ${(texto.length / 1024).toFixed(0)} KB`);
