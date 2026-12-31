// muestrario.mjs · Lee el catálogo completo con la nota del vehículo real de cada diseño. Lo usan las láminas, la lista AUTOS_DE_REFERENCIA.md y las pruebas; no va en el mapa.
import fs from 'node:fs';
import {CATALOGO, CUANTOS, TAXIS, TAXIS_DE_EPOCA, pinturaDe} from './catalogo-carros.js';
import {VEHICULOS, pinturaDeVehiculo} from './catalogo-vehiculos.js';
import {tallerDeCarros} from './carros-dibujo.js';
import {vehiculo} from './vehiculos-dibujo.js';
const leer = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').split('\n').map(l => /^\s*[['].*[\]'],\s+\/\/ (.+)$/.exec(l)?.[1].trim()).filter(Boolean);
const notas = new Map(), carros = [...leer('./autos-base.js'), ...leer('./autos-clasicos.js'), ...leer('./autos-recientes.js')], otros = [...leer('./catalogo-vehiculos.js'), ...leer('./vehiculos-pasaje.js'), ...leer('./vehiculos-motos.js'), ...leer('./vehiculos-carga.js')];
Object.keys(CATALOGO).filter(id => /^d/.test(id)).forEach((id, i) => notas.set(id, carros[i])); Object.keys(VEHICULOS).forEach((id, i) => notas.set(id, otros[i]));
for (const id in CATALOGO) if (CATALOGO[id].taxi) notas.set(id, notas.get(CATALOGO[id].de));
export const ANOTADOS = {carros: carros.length, vehiculos: otros.length};
export const todos = () => [...Object.keys(CATALOGO), ...Object.keys(VEHICULOS)], datoDe = id => CATALOGO[id] ?? VEHICULOS[id];
/** [vehículo real, años]. */
export function notaDe(id) { const n = notas.get(id); if (!n) return [datoDe(id).nombre, 'librea']; const i = n.search(/, (?=desde|hasta|años|[12]\d{3})/); return i < 0 ? [n, ''] : [n.slice(0, i), n.slice(i + 2)]; }
export const notaCompleta = id => notas.get(id);
export const geometriaDe = (id, fino, parte = 0) => CATALOGO[id] ? tallerDeCarros().geometria(id, fino) : vehiculo(id, fino, parte), materialDe = () => tallerDeCarros().mat;
export const pinturaDeTipo = (id, u, parte = 0) => CATALOGO[id] ? pinturaDe(id, u) : pinturaDeVehiculo(id, u, parte), parteDe = id => VEHICULOS[id] ? VEHICULOS[id].partes.map(([z], k) => [k, z]) : [[0, 0]];
export {CATALOGO, VEHICULOS, CUANTOS, TAXIS, TAXIS_DE_EPOCA};
