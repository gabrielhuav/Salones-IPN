// Revisión por 50 zonas de las escuelas del Casco de Santo Tomás, en metros y sobre la maqueta terminada.
// Escribe campus-<slug>/zonas.json, REVISION_50_ZONAS.md y plano_50_zonas.svg.
// Uso: node casco-santo-tomas/zonas.mjs <slug> [<slug> …] [--comprobar]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {area, puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {dividirPredio} from './zonas-predio.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const comprobar = process.argv.includes('--comprobar');
const slugs = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!slugs.length) throw new Error('Indica uno o más planteles.');
const unicos = l => [...new Set(l.filter(Boolean))];
const mayus = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const pct = v => `${Math.round(v * 100)} %`;
const SUELO = {jardin: 'césped', cancha: 'cancha con sus líneas', estacionamiento: 'piso y cajones', plaza: 'piso', alberca: 'alberca', pista: 'pista'};
const FACHADA = {cinta: 'ventana corrida', reticula: 'retícula de marcos', corredor: 'pasillos abiertos con barandal', vidrio: 'cancel de vidrio', parteluces: 'parteluces', ventanas: 'ventanas', ciego: 'muros ciegos'};
const claves = t => unicos([/OpenStreetMap/.test(t) && 'OSM', /Google Open/.test(t) && 'Google', /Microsoft/.test(t) && 'Microsoft', /plano oficial/i.test(t) && 'Plano', /[Ff]otograf|\bfoto\b/.test(t) && 'Fotos', /Meta/.test(t) && 'Meta/WRI', /Memoria|[Dd]irectorio|programa interno|Programa interno/.test(t) && 'Documentos']);

for (const slug of slugs) {
  const carpeta = path.join(raiz, `campus-${slug}`), leer = async n => JSON.parse(await fs.readFile(path.join(carpeta, n), 'utf8'));
  const [m, corr, arq, plano] = await Promise.all(['maqueta.json', 'correspondencia.json', 'arquitectura.json', 'huellas-plano.json'].map(leer));
  const ctx = {window: {}}; vm.runInNewContext(await fs.readFile(path.join(carpeta, 'mapa.js'), 'utf8'), ctx);
  const croquis = new Map(ctx.window.MAPA_IPN.elementos.map(e => [e.id, e]));
  const origen = new Map(plano.elementos.map(e => [e.osm, e.etiquetas.source ?? '']));
  const zonas = dividirPredio(m.predio, 50), total = m.predio.reduce((s, a) => s + area(a), 0);
  assert.equal(zonas.length, 50, `${slug}: debe haber 50 zonas`);
  assert.ok(Math.abs(zonas.reduce((s, z) => s + z.area, 0) - total) < total * 1e-6, `${slug}: las zonas no suman el predio`);
  const en = (p, pol) => puntoEnAnillo(p, pol.exterior) && !(pol.interiores ?? []).some(h => puntoEnAnillo(p, h));
  const supId = s => s.osm.replace(/^plano\//, '').replace(/-(\d+)$/, (t, n) => (croquis.has(s.osm.slice(6)) ? t : ''));
  const piezas = arq.piezas.filter(p => !['decorativo'].includes(p.certeza) && !/^(piso-general|rotulo|linea-)|-(piso|borde)$/.test(p.id));
  const largoBarda = z => { let n = 0; for (const t of m.entorno.barda?.tramos ?? []) for (let i = 1; i < t.length; i++) { const l = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); for (let d = 0.5; d < l; d++) { const p = [t[i - 1][0] + (t[i][0] - t[i - 1][0]) * d / l, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * d / l]; if ([[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => puntoEnAnillo([p[0] + a, p[1] + b], z.anillo))) n++; } } return n; };
  const paso = Math.sqrt(total / 50) / 36;
  const salida = zonas.map(z => {
    const xs = z.anillo.map(p => p[0]), zs = z.anillo.map(p => p[1]); let n = 0, ed = 0; const cuenta = new Map(), suma = k => cuenta.set(k, (cuenta.get(k) ?? 0) + 1);
    for (let x = Math.min(...xs) + paso / 2; x < Math.max(...xs); x += paso) for (let y = Math.min(...zs) + paso / 2; y < Math.max(...zs); y += paso) {
      const p = [x, y]; if (!puntoEnAnillo(p, z.anillo)) continue; n++;
      const e = m.edificios.find(k => k.poligonos.some(q => en(p, q))); if (e) { ed++; suma(e); }
      for (const s of m.superficies) if (s.poligonos.some(q => en(p, q))) suma(s);
      for (const q of piezas) if (q.poligono && puntoEnAnillo(p, q.poligono)) suma(q);
    }
    for (const q of piezas) if (!cuenta.has(q)) { const pts = q.puntos ?? (q.p ? [q.p] : (q.eje ?? []).slice(1).flatMap((b, i) => { const a = q.eje[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(l / 2)); return Array.from({length: k + 1}, (_, j) => [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); })); if (pts.some(p => puntoEnAnillo(p, z.anillo))) cuenta.set(q, n); }
    const vivos = [...cuenta].filter(([, c]) => c / n >= 0.01).map(([k]) => k);
    const edif = vivos.filter(k => k.pisos), sup = vivos.filter(k => k.osm && !k.pisos), pz = vivos.filter(k => k.certeza);
    const arboles = [...(m.entorno.arbolesObservados ?? []), ...m.arboles].filter(a => puntoEnAnillo([a[0], a[1]], z.anillo)).length;
    const autos = (m.entorno.vida?.autos ?? []).filter(a => puntoEnAnillo([a[0], a[1]], z.anillo)).length, barda = largoBarda(z);
    const hay = [], hizo = [], fu = [], falta = [];
    for (const e of edif) {
      const f = e.fachada, lados = f ? unicos(Object.values(f.lados ?? {t: 'ventanas'}).map(s => s.t ?? s)).filter(t => t !== 'ciego') : [];
      hay.push(e.nombre); hizo.push(f?.abierto ? 'techumbre sobre apoyos' : `volumen de ${e.pisos} nivel${e.pisos > 1 ? 'es' : ''}${lados.length ? ' con ' + unicos(lados.map(t => FACHADA[t])).join(' y ') : f ? ' de muros ciegos' : ''}`);
      fu.push(...claves([e.nota, f?.fuente, e.pisosFuente, ...e.osm.map(o => origen.get(o) ?? (/^(way|relation)/.test(o) ? 'OpenStreetMap' : ''))].join(' ')));
      if (!e.identificado) { falta.push('uso de la construcción sin identificar'); fu.push(e.osm[0].startsWith('overture') ? 'Overture' : 'OSM'); }
      else { const c = e.nombre; if (/^(Estimado|Aproximado)/.test(e.pisosFuente)) falta.push(`niveles de «${c}»`); if (/[Aa]proximada/.test(f?.fuente ?? '')) falta.push(`fachada de «${c}»`); if (croquis.get(e.id)?.identificado === false) falta.push(`uso de «${e.nombre}»`); }
    }
    for (const s of sup) { hay.push(croquis.get(supId(s))?.nombre ?? {jardin: 'Área verde', cancha: 'Cancha', estacionamiento: 'Estacionamiento', plaza: 'Plaza'}[s.tipo] ?? s.tipo); hizo.push(SUELO[s.tipo] ?? s.tipo); fu.push(...claves(origen.get(s.osm) ?? 'OpenStreetMap')); }
    for (const p of pz) { hay.push(p.nombre ?? mayus(p.id.replaceAll('-', ' '))); fu.push(...claves(p.fuente)); if (p.certeza === 'aproximado' || p.certeza === 'foto') falta.push(`lugar exacto de ${(p.nombre ?? p.id.replaceAll('-', ' ')).toLowerCase()}`); }
    if (arboles) { hay.push(`${arboles} árbol${arboles > 1 ? 'es' : ''}`); hizo.push('copas con altura medida'); fu.push('Meta/WRI'); }
    if (barda > 2) { hay.push('barda'); hizo.push(m.entorno.barda.reja ? 'reja' : 'barda'); fu.push('OSM'); }
    if (!hay.length) { hay.push('Piso sin construcciones'); hizo.push('piso duro'); fu.push('Plano'); falta.push('material del piso'); }
    return {id: z.id, area: Number(z.area.toFixed(1)), poligono: z.anillo.map(p => p.map(v => Number(v.toFixed(2)))), centro: z.centro.map(v => Number(v.toFixed(2))), edificado: Number((ed / n).toFixed(2)), arboles, autos, hay: unicos(hay), hecho: unicos(hizo), fuentes: unicos(fu), falta: unicos(falta)};
  });
  const pend = salida.filter(z => z.falta.length).length, X = m.unidad.plano, s = 4, U = ([x, z]) => `${((x - X.xMin) * s).toFixed(0)},${((z - X.zMin) * s).toFixed(0)}`;
  const json = JSON.stringify({plantel: slug, unidades: 'metros desde el origen de maqueta.json; x al este y z al sur', superficiePredio: Math.round(total), superficiePorZona: Number((total / 50).toFixed(1)), metodo: 'Bisección sucesiva del predio en partes de igual superficie. Ninguna zona sale del lindero.', zonas: salida}, null, 1) + '\n';
  const W = (X.xMax - X.xMin) * s, H = (X.zMax - X.zMin) * s;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Segoe UI,Arial,sans-serif"><rect width="100%" height="100%" fill="#fbfaf6"/>`
    + salida.map((z, i) => `<polygon points="${z.poligono.map(U).join(' ')}" fill="${['#e3ead6', '#d3e0c0', '#ebe4d3', '#dfe7e6'][i % 4]}" stroke="#7d7568" stroke-width="1.5"/>`).join('')
    + m.edificios.flatMap(e => e.poligonos.map(p => `<polygon points="${p.exterior.map(U).join(' ')}" fill="${e.identificado ? '#741d3c' : '#9a938a'}" fill-opacity=".6" stroke="#4d1228"/>`)).join('')
    + salida.map(z => { const [x, y] = U(z.centro).split(','), at = `x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${Math.max(16, Math.min(30, Math.sqrt(z.area) * s / 4)).toFixed(0)}" font-weight="700"`, n = Number(z.id.slice(1)); return `<text ${at} fill="#fff" stroke="#fff" stroke-width="4">${n}</text><text ${at} fill="#1d1d1b">${n}</text>`; }).join('')
    + `<text x="${W - 10}" y="${H - 10}" text-anchor="end" font-size="14" fill="#741d3c">copyright @gabrielhuav · datos © colaboradores de OpenStreetMap</text></svg>\n`;
  const md = `# ${m.unidad.nombre} · revisión por 50 zonas

El predio (${Math.round(total).toLocaleString('es-MX')} m²) se dividió en 50 zonas de ${Math.round(total / 50).toLocaleString('es-MX')} m². Todas quedan dentro del lindero y juntas lo cubren completo.

![Mapa de las 50 zonas](plano_50_zonas.svg)

- **Ajuste del plano oficial:** error medio de ${plano.ajuste.medio} m contra ${plano.ajuste.pares} huellas (${plano.ajuste.metodo}).
- **Zonas con algo por confirmar:** ${pend} de 50.
- **Fuentes:** OSM, Google y Microsoft son huellas abiertas vía Overture Maps. Plano, Fotos y Documentos son del IPN. Meta/WRI es la altura de los árboles. El detalle está en [FUENTES.md](FUENTES.md).
- **Datos:** [zonas.json](zonas.json).

| Zona | Edificado | Qué hay | Qué se hizo | Fuente | Qué falta |
| --- | ---: | --- | --- | --- | --- |
${salida.map(z => `| ${z.id} | ${pct(z.edificado)} | ${mayus(z.hay.join('; '))} | ${mayus(z.hecho.join('; '))} | ${z.fuentes.join(', ')} | ${mayus(z.falta.join('; ')) || 'Nada propio de la zona'} |`).join('\n')}

En todo el plantel falta contrastar con imagen aérea y con una visita: alturas reales, puertas, escaleras, rampas y desniveles. Autos y personas son decorativos.

Se regenera con \`node casco-santo-tomas/zonas.mjs ${slug}\`.
`;
  for (const [archivo, texto] of [['zonas.json', json], ['REVISION_50_ZONAS.md', md], ['plano_50_zonas.svg', svg]]) {
    const destino = path.join(carpeta, archivo);
    if (comprobar) assert.equal((await fs.readFile(destino, 'utf8')).replace(/\r\n/g, '\n'), texto, `${slug}: ${archivo} no corresponde a la maqueta; vuelve a generarlo`);
    else await fs.writeFile(destino, texto, 'utf8');
  }
  console.log(`${slug}: 50 zonas de ${(total / 50).toFixed(0)} m², ${pend} con algo por confirmar`);
}
