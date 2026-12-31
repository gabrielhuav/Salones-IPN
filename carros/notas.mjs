// notas.mjs · Lee el catálogo completo con la nota del vehículo real de cada diseño, sin dibujar nada. Lo usan muestrario.mjs y mas-vistos.mjs; no va en el mapa.
import fs from 'node:fs';
import {CATALOGO, CUANTOS, TAXIS, TAXIS_DE_EPOCA} from './catalogo-carros.js';
import {VEHICULOS} from './catalogo-vehiculos.js';
const leer = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').map(l => /^\s*[['].*[\]'],\s+\/\/ (.+)$/.exec(l)?.[1].trim().split(' | ')[0]).filter(Boolean);
const notas = new Map(), carros = [...leer('./autos-base.js'), ...leer('./autos-clasicos.js'), ...leer('./autos-recientes.js'), ...leer('./autos-modernos.js')], servicio = leer('./autos-servicio.js'), otros = [...leer('./catalogo-vehiculos.js'), ...leer('./vehiculos-pasaje.js'), ...leer('./vehiculos-motos.js'), ...leer('./vehiculos-carga.js')];
Object.keys(CATALOGO).filter(id => /^d/.test(id)).forEach((id, i) => notas.set(id, carros[i])); Object.keys(VEHICULOS).forEach((id, i) => notas.set(id, otros[i]));
Object.keys(CATALOGO).filter(id => /^s/.test(id)).forEach((id, i) => notas.set(id, servicio[i]));
for (const id in CATALOGO) if (CATALOGO[id].taxi) notas.set(id, notas.get(CATALOGO[id].de));
export const ANOTADOS = {carros: carros.length, servicio: servicio.length, vehiculos: otros.length};
export const todos = () => [...Object.keys(CATALOGO), ...Object.keys(VEHICULOS)], datoDe = id => CATALOGO[id] ?? VEHICULOS[id];
/** [vehículo real, años]. */
export function notaDe(id) { const n = notas.get(id); if (!n) return [datoDe(id).nombre, 'librea']; const i = n.search(/, (?=desde|hasta|años|[12]\d{3})/); return i < 0 ? [n, ''] : [n.slice(0, i), n.slice(i + 2)]; }
export const notaCompleta = id => notas.get(id);
export {CATALOGO, VEHICULOS, CUANTOS, TAXIS, TAXIS_DE_EPOCA};
/** Fotos que se miraron para cada diseño de autos-modernos.js, en el orden del archivo: páginas de Wikimedia Commons. */
const fotosDe = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').map(l => /^\s*'.*',\s+\/\/ (.+)$/.exec(l)?.[1]).filter(Boolean).map(l => l.split(' | ').slice(1).map(x => x.trim()));
export const FOTOS = new Map(fotosDe('./autos-modernos.js').map((l, i) => ['d' + String(CUANTOS.hasta + i + 1).padStart(3, '0'), l]));
for (const [, id, f] of fs.readFileSync(new URL('./autos-rehechos.js', import.meta.url), 'utf8').matchAll(/^\s*(d\d+): '.*',\s+\/\/ (.+)$/gm)) FOTOS.set(id, f.split(' | ').map(x => x.trim()));
/** Clásicos que se quitaron por parecerse demasiado a otro: [clave, qué era y a cuál se parecía]. */
export const RETIRADOS = [...fs.readFileSync(new URL('./autos-clasicos.js', import.meta.url), 'utf8').matchAll(/\/\/ retirado (d\d+): (.+)$/gm)].map(m => [m[1], m[2]]);
