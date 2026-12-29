// Escribe registro.csv de una escuela a partir de notas.json: lo que se vio de cada edificio, andador y superficie, dicho en palabras.
//   node revision-100-zonas/redactar.mjs EQE
// Cada zona junta las notas de lo que contiene. `zonas` en notas.json manda sobre lo automático. La cobertura de copas
// (altura de dosel de Meta/WRI, ya en el modelo) decide si el suelo se ve o queda parcial; no se mide nada en Google.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {campus, malla} from './malla.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), dentro = ([x, z], a) => { let s = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > z) !== (a[j][1] > z) && x < (a[j][0] - a[i][0]) * (z - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) s = !s; return s; };
const campo = t => /[",\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
for (const cod of process.argv.slice(2)) {
  const dir = path.join(AQUI, cod.toLowerCase()), lee = f => JSON.parse(readFileSync(path.join(dir, f), 'utf8')), n = lee('notas.json'), v = lee('vistas.json'), c = campus(cod);
  const m = JSON.parse(readFileSync(path.join(AQUI, '..', c.carpeta, 'maqueta.json'), 'utf8')), copas = JSON.parse(readFileSync(path.join(AQUI, '..', c.carpeta, 'referencia-aerea.json'), 'utf8')).copas ?? [];
  const filas = malla(cod).zonas.map(z => {
    const xs = z.poligono.map(p => p[0]), zs = z.poligono.map(p => p[1]), pts = [];
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1.5) for (let y = Math.min(...zs); y <= Math.max(...zs); y += 1.5) if (dentro([x, y], z.poligono)) pts.push([x, y]);
    const parte = f => pts.filter(f).length / Math.max(1, pts.length), obs = [], cam = [], pon = t => { if (!t) return; const [o, k] = [t].flat(); if (o && !obs.includes(o)) obs.push(o); if (k && !cam.includes(k)) cam.push(k); };
    const pisa = [];
    for (const e of m.edificios) { const p = parte(q => e.poligonos.some(a => dentro(q, a.exterior))); if (p > 0.04) { pisa.push(e); pon(n.edificios[e.id] ?? (() => { throw Error('sin nota: ' + e.id); })()); } }
    for (const [ids, nota] of n.caminos ?? []) if (m.caminos.some(k => ids.includes(k.osm) && k.puntos.slice(1).some((b, i) => { const a = k.puntos[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.ceil(L / 1.5); for (let j = 1; j < N; j++) if (dentro([a[0] + (b[0] - a[0]) * j / N, a[1] + (b[1] - a[1]) * j / N], z.poligono)) return true; return false; }))) pon(nota);
    for (const [tipo, nota] of Object.entries(n.superficies ?? {})) if (parte(q => m.superficies.some(s => s.tipo === tipo && s.poligonos.some(a => dentro(q, a.exterior)))) > 0.08) pon(nota);
    for (const l of n.lugares ?? []) if (dentro(l.punto, z.poligono) || l.poligono && parte(q => dentro(q, l.poligono)) > 0.1) pon(l.nota);
    const libre = parte(q => pisa.some(e => e.poligonos.some(a => dentro(q, a.exterior)))), sombra = parte(q => copas.some(([x, y, r]) => Math.hypot(q[0] - x, q[1] - y) < r));
    if (sombra > 0.5) pon(n.arbolado); else if (sombra > 0.12) pon(n.arboles); else if (!obs.length) pon(n.claro);
    const cerca = Object.entries(v.satelite.vistas).map(([k, [la, lo]]) => [k, Math.hypot(la - z.lat, (lo - z.lon) * 0.943)]).sort((a, b) => a[1] - b[1])[0][0];
    const k = (n.calle ?? []).find(q => Math.hypot(q.punto[0] - z.centro[0], q.punto[1] - z.centro[1]) <= q.radio), calle = k ? {street_view: k.estado ?? 'parcial', vista_calle: k.vista} : {}; // lo que alcanza a verse desde la calle
    const f = {satelite: sombra > 0.5 && libre < 0.5 ? 'parcial' : 'visible', vista_satelite: cerca, street_view: 'sin cobertura', vista_calle: '', ...calle, observado: obs.join(' '), cambio: cam.join(' '), ...n.zonas?.[z.id]};
    return [z.id, f.satelite, f.vista_satelite, f.street_view, f.vista_calle, f.observado, f.cambio].map(campo).join();
  });
  writeFileSync(path.join(dir, 'registro.csv'), ['zona,satelite,vista_satelite,street_view,vista_calle,observado,cambio', ...filas].join('\n') + '\n'); console.log(cod, filas.length, 'zonas');
}
