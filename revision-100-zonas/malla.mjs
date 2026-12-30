// Divide el predio de una escuela en 100 zonas de igual superficie y parte en cuatro las que caen en un lugar importante.
//   node revision-100-zonas/malla.mjs ESC      escribe esc/malla.json
// Coordenadas: x, z en metros del modelo. Los cortes siguen el giro de los edificios (campusYaw).
import {existsSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
// Dos planteles con motor propio describen su trazo en un módulo y no en maqueta.json.
const TRAZOS = {'campus-upiip': await import('../campus-upiip/trazo.mjs'), 'campus-upiit': await import('../campus-upiit/trazo.mjs')}, {huellas} = await import('../campus-upiip/geometria.mjs');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.dirname(AQUI), leer = p => JSON.parse(readFileSync(p, 'utf8')), r3 = v => Math.round(v * 1000) / 1000;
export const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** Parte del polígono con s·(p[eje] − c) ≤ 0. */
const medio = (p, eje, c, s) => { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = s * (a[eje] - c), db = s * (b[eje] - c); if (da <= 0) q.push(a); if (da < 0 && db > 0 || da > 0 && db < 0) { const t = da / (da - db); q.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }); return q; };
export const recorte = (p, [x0, y0, x1, y1]) => [[0, x0, -1], [1, y0, -1], [0, x1, 1], [1, y1, 1]].reduce((q, [e, c, s]) => q.length ? medio(q, e, c, s) : q, p);
const caja = p => [0, 1].flatMap(e => [Math.min(...p.map(v => v[e]))]).concat([0, 1].map(e => Math.max(...p.map(v => v[e]))));
const giro = a => { const c = Math.cos(a), s = Math.sin(a); return ([x, z]) => [x * c - z * s, x * s + z * c]; };
export const centroide = p => { let s = 0, x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; s += k; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }); return s ? [x / 3 / s, y / 3 / s] : p[0]; };

function* dividir(p, n) {
  if (n === 1) { yield p; return; }
  const b = caja(p), eje = b[2] - b[0] > b[3] - b[1] ? 0 : 1, k = n >> 1, meta = area(p) * k / n; let i = b[eje], j = b[eje + 2];
  for (let v = 0; v < 40; v++) { const c = (i + j) / 2; area(medio(p, eje, c, 1)) < meta ? i = c : j = c; }
  const c = (i + j) / 2; yield* dividir(medio(p, eje, c, 1), k); yield* dividir(medio(p, eje, c, -1), n - k);
}

/** Planteles del generador común: el predio puede traer varios polígonos; se usa el mayor. El giro sale de su edificio más grande. */
function deMaqueta(e, cod, geo, d) {
  const m = d.unidad.plano, px = ([x, z]) => [(x - m.xMin) * m.pxPorMetro, (z - m.zMin) * m.pxPorMetro], {superiorIzquierda: A, superiorDerecha: B, inferiorIzquierda: C} = geo;
  const latlon = p => { const [u, v] = px(p); return [0, 1].map(i => A[i] + (B[i] - A[i]) * u / geo.ancho + (C[i] - A[i]) * v / geo.alto); };
  const anillo = p => p.exterior || p, predio = d.predio.map(anillo).sort((a, b) => area(b) - area(a))[0], edificios = d.edificios.map(b => ({id: b.id, nombre: b.nombre, poligonos: b.poligonos.map(anillo)}));
  const mayor = edificios.flatMap(b => b.poligonos).sort((a, b) => area(b) - area(a))[0], lado = mayor.map((a, i) => { const b = mayor[(i + 1) % mayor.length]; return [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.atan2(b[1] - a[1], b[0] - a[0])]; }).sort((a, b) => b[0] - a[0])[0][1], cuarto = Math.PI / 2;
  return {...e, cod, yaw: -(lado - Math.round(lado / cuarto) * cuarto), predio, px, latlon, ancho: geo.ancho, alto: geo.alto, edificios};
}
/** Modelo de una escuela con la forma de maqueta.json. En UPIIH, que no tiene lindero, el predio es el recorte de trabajo. */
export function modelo(carpeta) {
  const T = TRAZOS[carpeta], dir = path.join(RAIZ, carpeta);
  if (T) return {unidad: {plano: T.PLANO}, predio: [T.PREDIO], edificios: [...T.EDIFICIOS, ...(T.ANEXO ? [T.ANEXO] : [])].map(e => ({id: e.id, nombre: e.nombre, poligonos: (T.ANEXO ? [e.contorno] : huellas(e)).map(exterior => ({exterior}))})), copas: (v => v.arboles ?? v.copas)(leer(path.join(dir, 'vegetacion.json')))};
  const m = leer(path.join(dir, 'maqueta.json')), aerea = path.join(dir, 'referencia-aerea.json');
  return {...m, predio: m.predio ?? [m.ambito], copas: existsSync(aerea) ? leer(aerea).copas ?? [] : []};
}
/** Lee el predio, los edificios y la escala de una escuela. */
export function campus(cod) {
  const e = leer(path.join(AQUI, 'escuelas.json'))[cod], dir = path.join(RAIZ, e.carpeta), geo = leer(path.join(dir, 'georreferencia.json'));
  if (TRAZOS[e.carpeta] || existsSync(path.join(dir, 'maqueta.json'))) return deMaqueta(e, cod, geo, modelo(e.carpeta));
  const d = leer(path.join(dir, 'campus_editado.json')), m = geo.calibracion.encuadre, k = d.metersPerPixel, w = ([x, y]) => [(x - 895) * k, (y - 390) * k];
  const px = ([x, z]) => [(x - m.xMin) * m.pxPorMetro, (z - m.zMin) * m.pxPorMetro];
  const {superiorIzquierda: A, superiorDerecha: B, inferiorIzquierda: C} = geo;
  const latlon = p => { const [u, v] = px(p); return [0, 1].map(i => A[i] + (B[i] - A[i]) * u / geo.ancho + (C[i] - A[i]) * v / geo.alto); };
  return {...e, cod, yaw: d.campusYaw || 0, predio: d.site.map(w), px, latlon, ancho: geo.ancho, alto: geo.alto, edificios: d.buildings.map(b => ({id: b.id, nombre: b.name, poligonos: b.polygons.map(p => p.map(w))}))};
}

export function malla(cod) {
  const c = campus(cod), ida = giro(c.yaw), vuelta = giro(-c.yaw), P = c.predio.map(ida), salida = [];
  const lugares = c.importantes.map(l => ({...l, g: l.poligono ? l.poligono.map(ida) : Array.from({length: 24}, (_, i) => ida([l.centro[0] + l.radio * Math.cos(i * Math.PI / 12), l.centro[1] + l.radio * Math.sin(i * Math.PI / 12)]))}));
  const ficha = (id, p, lugar) => {
    const b = caja(p), centro = vuelta(centroide(p)), en = [];
    for (const e of c.edificios) { const a = e.poligonos.reduce((s, q) => s + area(recorte(q.map(ida), b)), 0) / area(p); if (a > .03) en.push([e.id, Math.round(a * 100)]); }
    const [lat, lon] = c.latlon(centro);
    return {id, lugar, m2: Math.round(area(p)), centro: centro.map(r3), lat: +lat.toFixed(6), lon: +lon.toFixed(6), edificios: Object.fromEntries(en.sort((a, b) => b[1] - a[1])), poligono: p.map(vuelta).map(q => q.map(r3))};
  };
  let i = 0;
  for (const p of dividir(P, 100)) {
    const id = cod + '-' + String(++i).padStart(3, '0'), b = caja(p), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    const toca = lugares.map(l => [l.nombre, area(recorte(l.g, b)) / Math.min(area(p), area(l.g))]).filter(l => l[1] >= .25).sort((a, b) => b[1] - a[1])[0];
    if (!toca) { salida.push(ficha(id, p, '')); continue; }
    [[b[0], b[1], cx, cy], [cx, b[1], b[2], cy], [b[0], cy, cx, b[3]], [cx, cy, b[2], b[3]]].forEach((r, k) => { const q = recorte(p, r); if (q.length > 2 && area(q) > 4) salida.push(ficha(id + 'abcd'[k], q, toca[0])); });
  }
  const total = salida.reduce((s, z) => s + area(z.poligono), 0);
  if (Math.abs(total / area(P) - 1) > .001) throw Error('La malla no cubre el predio: ' + total + ' de ' + area(P));
  return {escuela: c.nombre, base: 100, zonas: salida};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) for (const cod of process.argv.slice(2)) {
  const m = malla(cod), dir = path.join(AQUI, cod.toLowerCase()); mkdirSync(dir, {recursive: true});
  writeFileSync(path.join(dir, 'malla.json'), '{"escuela":' + JSON.stringify(m.escuela) + ',"base":100,"zonas":[\n' + m.zonas.map(z => JSON.stringify(z)).join(',\n') + '\n]}\n');
  const n = {}; m.zonas.forEach(z => n[z.lugar || 'base'] = (n[z.lugar || 'base'] || 0) + 1); console.log(cod, m.zonas.length, 'zonas', n, 'm² base', m.zonas.find(z => !z.lugar).m2);
}
