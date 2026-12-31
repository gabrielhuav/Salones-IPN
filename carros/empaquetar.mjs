// empaquetar.mjs · Para mapas de un solo archivo: da los módulos de la carpeta con sus importaciones relativas cambiadas a 'carros/archivo.js', listos para un import map con esas claves.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url));
export const MODULOS = ['piezas', 'flotilla', 'construir', 'autos-base', 'autos-clasicos', 'autos-recientes', 'autos-modernos', 'autos-rehechos', 'autos-servicio', 'frecuencia', 'catalogo-carros', 'vehiculos-pasaje', 'vehiculos-motos', 'vehiculos-carga', 'catalogo-vehiculos', 'antiguos-dibujo', 'modernos-dibujo', 'carros-dibujo', 'pasaje-dibujo', 'motos-dibujo', 'carga-dibujo', 'servicio-dibujo', 'vehiculos-dibujo'].map(n => n + '.js');
/** {'carros/piezas.js': código, …}. Quita los comentarios de renglón completo y las notas del final de cada diseño: así el mapa publicado no lleva los nombres de los vehículos reales. */
export function modulos() { const m = Object.fromEntries(MODULOS.map(f => [`carros/${f}`, fs.readFileSync(path.join(aqui, f), 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/([,;{(\]}])[ ]{2,}\/\/ .*$/gm, '$1').replace(/^\s*\/\*\*.*\*\/\s*$/gm, '').replace(/\n{2,}/g, '\n').replace(/from '\.\/([\w-]+\.js)'/g, "from 'carros/$1'")]));
  // Un módulo sin empacar deja el mapa en blanco: mejor que falle aquí.
  for (const [k, t] of Object.entries(m)) for (const [, n] of t.matchAll(/from '(carros\/[\w-]+\.js)'/g)) if (!m[n]) throw new Error(`${k} importa ${n} y no está en MODULOS (carros/empaquetar.mjs)`);
  return m;
}
/** Entradas para el import map de un mapa de un solo archivo: los módulos y los cuatro nombres cortos que usan los visores. `uri` convierte código en dirección (data:). */
export function importaciones(uri) { const m = Object.fromEntries(Object.entries(modulos()).map(([k, v]) => [k, uri(v)])); for (const n of ['catalogo-carros', 'catalogo-vehiculos', 'modernos-dibujo', 'carros-dibujo', 'vehiculos-dibujo']) m[n] = uri(`export * from 'carros/${n}.js';\n`); return m; }
/** Falla si a un mapa de un solo archivo le falta alguno de los módulos de carros/ que sus propios módulos importan: con uno solo que falte, el mapa no abre. */
export function paqueteCompleto(html, nombre = 'mapa') {
  const m = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, codigo = u => { const i = u.indexOf(','); return u.slice(0, i).includes('base64') ? Buffer.from(u.slice(i + 1), 'base64').toString() : decodeURIComponent(u.slice(i + 1)); };
  if (!m['carros/piezas.js']) throw new Error(`${nombre}: no trae la carpeta carros/`);
  for (const [k, u] of Object.entries(m)) if (u.startsWith('data:')) for (const [, n] of codigo(u).matchAll(/from '(carros\/[\w-]+\.js)'/g)) if (!m[n]) throw new Error(`${nombre}: ${k} importa ${n} y no va en el archivo`);
}
