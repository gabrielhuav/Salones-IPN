// Pruebas del tráfico de las escuelas, sin navegador: nadie atraviesa un edificio, casi nadie se encima, nadie se queda atorado y los controles obedecen.
// La ejecuta verificar-planteles-ipn.mjs. Con un slug revisa sólo esa escuela.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {registerHooks} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {construirRed, crearSimulacion, datosDeMaqueta} from './red-escuela.js';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '..'), json = async r => JSON.parse(await fs.readFile(path.join(raiz, r), 'utf8'));
// UPIIP y UPIIT nombran sus módulos como en el importmap de su index.html.
registerHooks({resolve: (n, c, sig) => (/^(trazo|geometria)$/.test(n) ? {url: pathToFileURL(path.join(path.dirname(fileURLToPath(c.parentURL)), n + '.mjs')).href, shortCircuit: true} : sig(n, c))});
/** Escuelas sin ningún camino para autos en su maqueta: ahí sólo hay autos estacionados. */
const SIN_CAMINOS = ['enba', 'esit'];

export function revisar(slug, datos, {tope = 46, segundos = 150} = {}) {
  const red = construirRed(datos), sim = crearSimulacion(red, {tipoDe: () => 'auto', largoDe: () => 4.4, semilla: 5, tope});
  for (const f of red.fijos) assert(datos.fijos.includes(f), `${slug}: los estacionados salen de la maqueta`);
  if (SIN_CAMINOS.includes(slug)) { assert.equal(sim.vehiculos.length, 0); return {slug, andan: 0, quietos: red.fijos.length}; }
  let andan = 0, encima = 0, muros = 0, atorados = 0, vistos = 0, lejos = 0; const previos = new Map();
  for (let i = 0; i < segundos * 15; i++) {
    sim.avanzar(1 / 15); const V = sim.vehiculos;
    for (const v of V) { assert(Number.isFinite(v.x + v.z + v.y + v.ux + v.uz + v.escala), `${slug}: posición válida`); const p = previos.get(v.id); if (p && Math.hypot(p[0] - v.x, p[1] - v.z) > 1.2) lejos++; previos.set(v.id, [v.x, v.z]); }
    if (i % 8) continue; vistos = Math.max(vistos, V.length);
    for (const v of V) if (v.fase !== 'quieto') { andan++; if (v.fase === 'anda' && !v.meta && red.enMuro(v.x, v.z, v.ux, v.uz, 1.8, .75)) muros++; if (v.alto > 16) atorados++; }
    for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) if (V[a].escala > .5 && V[b].escala > .5 && (V[a].x - V[b].x) ** 2 + (V[a].z - V[b].z) ** 2 < 2.9) encima++;
  }
  assert(vistos > 0 && andan > 0, `${slug}: circula al menos un auto`); assert.equal(muros, 0, `${slug}: un auto atraviesa un edificio`); assert.equal(lejos, 0, `${slug}: un auto salta de lugar`);
  assert(encima / andan < .05, `${slug}: autos encimados ${(encima / andan * 100).toFixed(1)} %`); assert(atorados / andan < .02, `${slug}: autos atorados`); assert(vistos <= tope, `${slug}: respeta el tope`);
  sim.ajustar('apagado'); sim.avanzar(.1); assert.equal(sim.vehiculos.length, 0, `${slug}: «Sólo estacionados» quita el tráfico`); sim.ajustar('medio'); assert(sim.vehiculos.length > 0 || sim.cupo() > 0, `${slug}: vuelve el tráfico`);
  return {slug, andan: vistos, quietos: red.fijos.length};
}

export async function verificarTrafico(solo = null) {
  const planteles = Object.keys(await json('generador-planteles/planteles.json')), r = [];
  for (const slug of planteles) if (!solo || slug === solo) r.push(revisar(slug, datosDeMaqueta(await json(`campus-${slug}/maqueta.json`)), slug === 'zacatenco' ? {tope: 120, segundos: 40} : {}));
  for (const [slug, dato] of [['upiih', () => json('campus-upiih/maqueta.json')], ['upiip', () => []], ['upiit', () => json('campus-upiit/contexto.json')]]) if (!solo || slug === solo) r.push(revisar(slug, (await import(`../campus-${slug}/trafico.js`)).datosDeTrafico(await dato())));
  return r;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const r = await verificarTrafico(process.argv[2]); for (const q of r) console.log(q.slug.padEnd(20), 'circulan hasta', String(q.andan).padStart(3), ' estacionados', q.quietos); console.log(`Tráfico correcto en ${r.length} escuelas.`); }
