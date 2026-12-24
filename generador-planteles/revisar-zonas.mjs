// Divide el predio de un plantel en 50 zonas de la misma superficie, todas dentro del predio, y escribe la ficha de cada una.
// Uso: node generador-planteles/revisar-zonas.mjs <slug> [<slug> …]
//   Con maqueta.json: campus-<slug>/REVISION_50_ZONAS_<fecha>.md, con lo que hay en cada zona, avisos automáticos y pendientes.
//   Sin maqueta (planteles-pendientes.json): la misma división a partir del polígono, para revisar cuando haya huellas.
// Las zonas quedan en campus-<slug>/zonas-50.json: 10 franjas a lo largo del predio y 5 celdas por franja.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, puntoEnAnillo, rectanguloMinimo, centroide} from './geometria.mjs';

const FECHA = '2026-12-24', FRANJAS = 10, CELDAS = 5;
const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const leer = async ruta => JSON.parse(await fs.readFile(ruta, 'utf8'));
const listos = await leer(path.join(aqui, 'planteles.json')), pendientes = await leer(path.join(aqui, 'planteles-pendientes.json')).catch(() => ({}));
const r1 = v => Math.round(v * 10) / 10;

/** Cortes que dejan la misma cantidad de muestras en cada parte. */
const cortes = (valores, n) => { const v = [...valores].sort((a, b) => a - b); return Array.from({length: n - 1}, (_, k) => v[Math.floor(v.length * (k + 1) / n)]); };

export function dividir(predio) {
  const caja = predio.flat(), xs = caja.map(p => p[0]), zs = caja.map(p => p[1]);
  const paso = 0.5, muestras = [];
  for (let x = Math.min(...xs) + paso / 2; x < Math.max(...xs); x += paso) for (let z = Math.min(...zs) + paso / 2; z < Math.max(...zs); z += paso) if (predio.some(a => puntoEnAnillo([x, z], a))) muestras.push([x, z]);
  // Ejes del predio: u a lo largo de su lado mayor. Las franjas se numeran de norte a sur (o de poniente a oriente).
  const r = rectanguloMinimo(predio[0]);
  let ang = r.angulo * Math.PI / 180;
  const ancho = a => { const u = caja.map(([x, z]) => x * Math.cos(a) + z * Math.sin(a)); return Math.max(...u) - Math.min(...u); };
  if (ancho(ang + Math.PI / 2) > ancho(ang)) ang += Math.PI / 2;
  let c = Math.cos(ang), s = Math.sin(ang);
  if (Math.abs(s) > Math.abs(c) ? s < 0 : c < 0) { c = -c; s = -s; }
  const U = ([x, z]) => x * c + z * s, V = ([x, z]) => -x * s + z * c;
  const cu = cortes(muestras.map(U), FRANJAS);
  const franja = p => cu.filter(k => U(p) >= k).length;
  const porFranja = Array.from({length: FRANJAS}, () => []);
  for (const m of muestras) porFranja[franja(m)].push(m);
  const invertir = Math.abs(s) > Math.abs(c); // con el eje hacia el sur, v crece hacia el poniente: se numera de poniente a oriente
  const cv = porFranja.map(l => cortes(l.map(p => (invertir ? -V(p) : V(p))), CELDAS));
  const zona = p => { const f = franja(p), v = invertir ? -V(p) : V(p); return f * CELDAS + cv[f].filter(k => v >= k).length; };
  const lista = Array.from({length: FRANJAS * CELDAS}, (_, i) => ({id: 'Z' + String(i + 1).padStart(2, '0'), n: 0, x: 0, z: 0}));
  for (const m of muestras) { const q = lista[zona(m)]; q.n++; q.x += m[0]; q.z += m[1]; }
  return {zona, lista: lista.map(q => ({id: q.id, centro: [r1(q.x / q.n), r1(q.z / q.n)], area: Math.round(q.n * paso * paso)})), cortes: {eje: [c, s].map(v => Math.round(v * 1e5) / 1e5), franjas: cu.map(r1), celdas: cv.map(l => l.map(r1)), signoCelda: invertir ? -1 : 1}};
}

/** Puntos repartidos dentro de un polígono, para saber qué zonas toca. */
function tocadas(anillo, zona, dentro) {
  const xs = anillo.map(p => p[0]), zs = anillo.map(p => p[1]), t = new Map(), d = Math.max(0.5, Math.min(2, (Math.max(...xs) - Math.min(...xs)) / 12));
  for (let x = Math.min(...xs) + d / 2; x < Math.max(...xs); x += d) for (let z = Math.min(...zs) + d / 2; z < Math.max(...zs); z += d) if (puntoEnAnillo([x, z], anillo) && dentro([x, z])) { const k = zona([x, z]); t.set(k, (t.get(k) ?? 0) + d * d); }
  return t;
}

async function revisar(slug) {
  const plantel = listos[slug] ?? pendientes[slug], dir = path.join(raiz, `campus-${slug}`);
  if (!plantel) throw new Error(`Plantel desconocido: ${slug}`);
  const maqueta = listos[slug] ? await leer(path.join(dir, 'maqueta.json')) : null;
  const lats = plantel.poligono?.map(p => p[0]), lons = plantel.poligono?.map(p => p[1]);
  const origen = maqueta?.unidad.origen ?? [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2].map(v => Number(v.toFixed(7)));
  const pr = proyeccion(origen);
  const predio = maqueta?.predio ?? [plantel.poligono.map(p => pr.aModelo(p))];
  const {zona, lista, cortes: k} = dividir(predio);
  for (const z of lista) z.latLon = pr.aGrados(z.centro).map(v => Number(v.toFixed(6)));
  await fs.writeFile(path.join(dir, 'zonas-50.json'), JSON.stringify({plantel: slug, fecha: FECHA, origen, nota: 'Metros del modelo: x al este, z al sur. u = x·c + z·s con eje = [c, s]; v = (−x·s + z·c)·signoCelda. Todas las zonas miden lo mismo.', cortes: k, zonas: lista}, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]') + '\n');

  const corr = await leer(path.join(dir, 'correspondencia.json'));
  const filas = lista.map(() => ({edificios: [], superficies: [], camino: 0, arboles: 0, cajones: 0, notas: []}));
  const dentro = p => predio.some(a => puntoEnAnillo(p, a));
  for (const o of corr.omitidos ?? []) if (o.punto) filas[zona(pr.aModelo(o.punto))].notas.push(`**Pendiente** \`${o.id}\`: ${o.motivo}`);
  if (maqueta) {
    const nombres = new Map((corr.superficiesDelCroquis?.lista ?? []).map(s => [`croquis/${s.id}`, s]));
    const huellas = maqueta.edificios.flatMap(e => e.poligonos.map(p => ({id: e.id, tipo: e.tipo, a: p.exterior})));
    for (const h of huellas) for (const [i, m2] of tocadas(h.a, zona, dentro)) if (m2 >= 4 || h.tipo === 'cubierta' || Math.abs(m2) > 0 && huellas.length > 30) if (!filas[i].edificios.includes(h.id)) filas[i].edificios.push(h.id);
    for (const s of maqueta.superficies) for (const p of s.poligonos) {
      const nombre = nombres.get(s.osm)?.nombre ?? s.osm;
      for (const [i, m2] of tocadas(p.exterior, zona, dentro)) if (m2 >= 15 && !filas[i].superficies.includes(nombre)) filas[i].superficies.push(nombre);
    }
    const largoDentro = new Map();
    for (const c of maqueta.caminos) for (let j = 1; j < c.puntos.length; j++) {
      const [a, b] = [c.puntos[j - 1], c.puntos[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l));
      for (let t = 0; t < n; t++) {
        const p = [a[0] + (b[0] - a[0]) * (t + 0.5) / n, a[1] + (b[1] - a[1]) * (t + 0.5) / n], i = zona(p);
        filas[i].camino += l / n;
        const h = huellas.find(q => q.tipo !== 'cubierta' && puntoEnAnillo(p, q.a));
        if (h) { const q = `${i}|${h.id}`; largoDentro.set(q, (largoDentro.get(q) ?? 0) + l / n); }
      }
    }
    const arboles = [...maqueta.arboles, ...(maqueta.entorno.arbolesIlustrativos ?? []), ...(maqueta.entorno.arbolesObservados ?? [])];
    for (const p of arboles) { const i = zona(p); filas[i].arboles++; const h = huellas.find(q => puntoEnAnillo(p, q.a)); if (h) filas[i].notas.push(`**Aviso**: un árbol cae dentro de \`${h.id}\`.`); }
    for (const c of maqueta.entorno.cajones) for (const p of c.plazas) filas[zona(p)].cajones++;
    for (const [q, m] of largoDentro) if (m > 3) { const [i, id] = q.split('|'); filas[i].notas.push(`Un camino entra ${Math.round(m)} m bajo \`${id}\` (paso cubierto o trazo de OSM); se dibuja y queda oculto por el edificio.`); }
    for (const a of maqueta.entorno.detallesZonas?.anexosObservados ?? []) { const i = zona(centroide(a.poligono)); filas[i].notas.push(`Se añadió \`${a.id}\`: ${a.nota}`); }
    for (const s of corr.superficiesDelCroquis?.lista ?? []) if (s.poligono) { const i = zona(centroide(s.poligono.map(p => pr.aModelo(p)))); filas[i].notas.push(`Se añadió «${s.nombre}». ${s.nota}`); }
    for (const e of corr.edificios) { const h = huellas.find(q => q.id === e.id); if (h && e.nota) filas[zona(centroide(h.a))].notas.push(`\`${e.id}\`: ${e.nota}`); }
  }
  const conDatos = filas.filter(f => f.edificios.length || f.superficies.length || f.camino > 1).length;
  const L = [`# ${plantel.nombre} · Revisión por 50 zonas · 24 de diciembre de 2026`, '',
    `El predio se divide en **50 zonas de unos ${lista[0].area} m²**, todas dentro de sus límites: 10 franjas a lo largo del predio y 5 celdas por franja. Límites y centros en [zonas-50.json](zonas-50.json).`, '',
    ...(maqueta ? [`- **Con qué se revisó.** ${corr.fuente}`, '- **Google Maps** se usó sólo para mirar y comparar; no se calcó ni se midió nada en él. Esri World Imagery y Overpass estaban bloqueados en esta sesión.',
      `- **Resultado.** ${conDatos} zonas tienen construcciones, superficies o caminos; ${filas.filter(f => f.notas.some(n => /^Se añadió/.test(n))).length} recibieron elementos nuevos. Zonas con pendiente: ${filas.filter(f => f.notas.some(n => n.startsWith('**Pendiente'))).length}. Avisos de árboles dentro de construcciones: ${filas.flatMap(f => f.notas).filter(n => n.startsWith('**Aviso')).length}.`, '',
      '| Zona | Centro (lat, lon) | Construcciones | Superficies | Caminos | Árboles | Cajones | Revisión |', '| --- | --- | --- | --- | ---: | ---: | ---: | --- |',
      ...lista.map((z, i) => { const f = filas[i]; return `| \`${z.id}\` | ${z.latLon.join(', ')} | ${f.edificios.map(e => `\`${e}\``).join(', ') || '—'} | ${f.superficies.join(', ') || '—'} | ${Math.round(f.camino)} m | ${f.arboles} | ${f.cajones} | ${f.notas.join(' ') || (f.edificios.length || f.superficies.length || f.camino > 1 ? 'Se dibuja lo que trae la fuente; sin cambios.' : 'La fuente no trae nada aquí: suelo sin clasificar.')} |`; }),
      '', '## Límites', '', '- Los árboles son ilustrativos salvo los de una planta oficial; los cajones y las superficies añadidas son aproximados.', '- Falta repetir la revisión con imagen aérea y con una visita.', ''] : [
      '- **Estado.** Sólo están la división y los datos conocidos. Faltan huellas para dibujar el plantel: ver [README.md](README.md).', '',
      '| Zona | Centro (lat, lon) | Por revisar |', '| --- | --- | --- |', ...lista.map((z, i) => `| \`${z.id}\` | ${z.latLon.join(', ')} | ${filas[i].notas.join(' ') || 'Sin revisar.'} |`), ''])];
  await fs.writeFile(path.join(dir, `REVISION_50_ZONAS_${FECHA}.md`), L.join('\n'), 'utf8');
  const areas = lista.map(z => z.area);
  console.log(`${slug}: 50 zonas de ${Math.min(...areas)} a ${Math.max(...areas)} m²` + (maqueta ? ` · ${conDatos} con datos · avisos ${filas.flatMap(f => f.notas).filter(n => n.startsWith('**Aviso')).length}` : ''));
}

for (const slug of process.argv.slice(2)) await revisar(slug);
