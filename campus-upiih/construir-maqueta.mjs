// Construye maqueta.json, georreferencia.json y REVISION_50_ZONAS.md a partir de control.json, levantamiento.mjs y zonas.mjs.
// Uso: node campus-upiih/construir-maqueta.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {puntoEnAnillo, area} from '../generador-planteles/geometria.mjs';
import {ajustarCroquis, rectificarFoto} from './georreferenciar.mjs';
import * as L from './levantamiento.mjs';
import {NOMBRES_ZONAS} from './zonas.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const r2 = v => Math.round(v * 100) / 100;
const MARGEN = 10, PX_POR_METRO = 4, COLUMNAS = 10, FILAS = 5;
export const CERTEZAS = {A: 'documentado', B: 'parcial', C: 'aproximado', D: 'ilustrativo'};

function azarDe(semilla) { let s = semilla >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function distSeg([px, pz], [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}
const distAnillo = (p, a) => a.reduce((d, q, i) => Math.min(d, distSeg(p, q, a[(i + 1) % a.length])), Infinity);
const distLinea = (p, l) => { let d = Infinity; for (let i = 1; i < l.length; i++) d = Math.min(d, distSeg(p, l[i - 1], l[i])); return d; };

/** ¿El anillo toca el rectángulo? Vértices de uno en otro o cruce de aristas. */
function toca(anillo, [x0, z0, x1, z1], cerrado = true) {
  const caja = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], en = p => p[0] >= x0 && p[0] <= x1 && p[1] >= z0 && p[1] <= z1;
  if (anillo.some(en) || (cerrado && caja.some(p => puntoEnAnillo(p, anillo)))) return true;
  const cruza = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
  for (let i = 0; i < anillo.length - (cerrado ? 0 : 1); i++) for (let j = 0; j < 4; j++) if (cruza(anillo[i], anillo[(i + 1) % anillo.length], caja[j], caja[(j + 1) % 4])) return true;
  return false;
}

/** Arma los tres archivos en memoria; el verificador los compara con los versionados. */
export async function componer() {
  const control = JSON.parse(await fs.readFile(path.join(aqui, 'control.json'), 'utf8'));
  const croquis = ajustarCroquis(control), foto = rectificarFoto(control), pr = croquis.proyeccion;
  const M = p => croquis.aMetros(p).map(r2), k = croquis.escala;

  const [a0, , a2] = L.AMBITO.map(M);
  const amb = {xMin: Math.round(a0[0]), zMin: Math.round(a0[1]), xMax: Math.round(a2[0]), zMax: Math.round(a2[1])};
  // El recorte se ajusta a múltiplos de 10 y 5 m para que las zonas tengan medidas exactas.
  amb.xMax = amb.xMin + Math.round((amb.xMax - amb.xMin) / COLUMNAS) * COLUMNAS; amb.zMax = amb.zMin + Math.round((amb.zMax - amb.zMin) / FILAS) * FILAS;
  const ambito = [[amb.xMin, amb.zMin], [amb.xMax, amb.zMin], [amb.xMax, amb.zMax], [amb.xMin, amb.zMax]];
  const plano = {xMin: Math.floor((amb.xMin - MARGEN) / 5) * 5, xMax: Math.ceil((amb.xMax + MARGEN) / 5) * 5, zMin: Math.floor((amb.zMin - MARGEN) / 5) * 5, zMax: Math.ceil((amb.zMax + MARGEN) / 5) * 5, pxPorMetro: PX_POR_METRO};

  const edificios = L.EDIFICIOS.map(({poligono, portico, pergola, paneles, ...e}) => ({...e, poligonos: [{exterior: poligono.map(M), interiores: []}],
    ...(portico ? {portico: portico.map(M)} : {}), ...(pergola ? {pergola: pergola.map(M)} : {}),
    ...(paneles ? {paneles: paneles.map(([a, b]) => [M([poligono[0][0] + a, 0])[0], M([poligono[0][0] + b, 0])[0]])} : {})}));

  const osmSuelto = new Map(control.osm.sinCroquis.map(p => [p.id, pr.aModelo(p.grados).map(r2)]));
  const superficies = L.SUPERFICIES.map(({poligono, centroOsm, medidas, ...s}) => {
    if (!centroOsm) return {...s, poligono: poligono.map(M)};
    const [cx, cz] = osmSuelto.get(centroOsm), [w, d] = medidas.map(v => v / 2);
    return {...s, centro: [cx, cz], medidas, poligono: [[cx - w, cz - d], [cx + w, cz - d], [cx + w, cz + d], [cx - w, cz + d]].map(p => p.map(r2))};
  });
  const lineas = L.LINEAS.map(l => ({...l, puntos: l.puntos.map(M)}));
  // El portón ocupa todo el vano entre los dos tramos de reja, con hojas corredizas recogidas, pluma y vigilantes ilustrativos.
  {
    const de = id => lineas.find(l => l.id === id), a = de('reja-acceso').puntos.at(-1), b = de('reja-acceso-sur').puntos[0], porton = de('porton-vehicular');
    porton.puntos = [a, b]; const P = (x, z, giro) => [r2(a[0] - x), r2(a[1] + z), giro];
    porton.puertas = [{id: 'P01', centro: [a[0], r2((a[1] + b[1]) / 2)], a, b, dentro: [-1, 0], tipo: 'vehicular', hojas: 'corrediza', caseta: null, certeza: porton.certeza, piso: 0.1,
      pluma: {x: r2(a[0] - 4.6), z: r2(a[1] + 0.5), giro: 1.5708, largo: 7}, vigilantes: [P(1.5, 0.75, -1.5708), P(5.7, -1.2, 0)]}];
  }
  const isletas = L.ISLETAS.map(i => ({...i, poligono: i.poligono.map(M), jardineras: i.jardineras.map(x => M([x, 584]))}));

  // Cajones: filas del croquis con la inclinación que dibuja (unos 70°); el módulo de 2.6 m es un supuesto.
  const cajones = {modulo: 2.6, fondo: 5, desplome: 1.8, certeza: 'B', fuentes: ['F1'], nota: 'Las filas son las del croquis; el número de cajones es estimado.', filas: L.CAJONES.map(({a, b, y, s}) => {
    const [x0, z] = M([a, y]), [x1] = M([b, y]); return {x0, x1, z: r2(z + s * 0.25), s};
  })};
  const azar = azarDe(20261224), autos = [];
  for (const f of cajones.filas) for (let x = f.x0 + cajones.modulo / 2; x + cajones.modulo / 2 <= f.x1; x += cajones.modulo) {
    if (azar() > 0.55 || L.CAMIONES.puntos.some(p => { const q = M(p); return Math.abs(q[0] - x) < 3.4 && Math.abs(q[1] - f.z) < 8; })) continue;
    autos.push([r2(x + f.s * cajones.desplome * 0.5), r2(f.z + f.s * 2.6), r2(Math.atan2(f.s * cajones.fondo, f.s * cajones.desplome)), Math.floor(azar() * 10)]);
  }

  const plantas = Object.fromEntries(Object.entries(L.PLANTAS).map(([t, ps]) => [t, ps.map(M)]));
  const luminarias = [...L.LUMINARIAS.foto.map(p => ({p: M(p), certeza: 'B'})), ...L.LUMINARIAS.estimadas.map(p => ({p: M(p), certeza: 'C'}))];

  // Matorral: reparto determinista en el suelo natural, a distancia de todo lo demás. Ilustrativo.
  const duros = superficies.filter(s => s.tipo !== 'pasto').map(s => s.poligono), huellas = edificios.flatMap(e => e.poligonos.map(p => p.exterior)).concat(edificios.flatMap(e => [e.portico, e.pergola].filter(Boolean)));
  const matorral = [], paso = 5.2;
  for (let x = amb.xMin + 2; x < amb.xMax - 1; x += paso) for (let z = amb.zMin + 2; z < amb.zMax - 1; z += paso) {
    const p = [x + (azar() - 0.2) * paso, z + (azar() - 0.2) * paso], radio = 0.45 + azar() * 0.85, especie = azar();
    if (azar() < 0.18 || p[0] > amb.xMax - 1.5 || p[1] > amb.zMax - 1.5) continue;
    if (duros.some(a => puntoEnAnillo(p, a) || distAnillo(p, a) < 2)) continue;
    if (huellas.some(a => puntoEnAnillo(p, a) || distAnillo(p, a) < 5)) continue;
    if (lineas.some(l => distLinea(p, l.puntos) < (l.ancho ? l.ancho / 2 + 0.8 : 1.4))) continue;
    if (luminarias.some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 1.5)) continue;
    matorral.push([r2(p[0]), r2(p[1]), r2(radio), especie > 0.93 ? 'nopal' : especie > 0.86 ? 'maguey' : 'arbusto']);
  }

  // Personas sobre los andadores: ilustrativas.
  const personas = [];
  for (const s of superficies.filter(s => s.tipo === 'andador')) {
    const xs = s.poligono.map(p => p[0]), zs = s.poligono.map(p => p[1]), n = Math.min(14, Math.max(2, Math.round(area(s.poligono) / 130)));
    for (let i = 0; i < n; i++) for (let t = 0; t < 12; t++) {
      const p = [Math.min(...xs) + azar() * (Math.max(...xs) - Math.min(...xs)), Math.min(...zs) + azar() * (Math.max(...zs) - Math.min(...zs))];
      if (!puntoEnAnillo(p, s.poligono) || distAnillo(p, s.poligono) < 0.7 || huellas.some(a => puntoEnAnillo(p, a) || distAnillo(p, a) < 0.7) || superficies.some(o => ['tezontle', 'jardinera'].includes(o.tipo) && puntoEnAnillo(p, o.poligono))) continue;
      personas.push([r2(p[0]), r2(p[1]), r2(azar() * 6.28), Math.floor(azar() * 100)]); break;
    }
  }

  const senales = L.SENALES.map(s => ({...s, p: M(s.p)}));
  const letrero = {...L.LETRERO, renglones: L.LETRERO.renglones.map(([x, y, w]) => [...M([x, y]), r2(w * k)])};
  const camiones = {...L.CAMIONES, puntos: L.CAMIONES.puntos.map(M)};
  const cebra = {...L.CEBRA, a: M(L.CEBRA.a), b: M(L.CEBRA.b)};

  // Cincuenta zonas de 10 × 5 sobre el recorte. Cada una enumera lo que contiene y su certeza.
  const ancho = (amb.xMax - amb.xMin) / COLUMNAS, alto = (amb.zMax - amb.zMin) / FILAS;
  const catalogo = [
    ...edificios.map(e => ({id: e.id, clase: 'edificio', nombre: e.nombre, certeza: e.certeza, fuentes: e.fuentes, t: z => e.poligonos.some(p => toca(p.exterior, z)) || [e.portico, e.pergola].some(a => a && toca(a, z))})),
    ...superficies.map(s => ({id: s.id, clase: 'superficie', nombre: s.nombre, certeza: s.certeza, fuentes: s.fuentes, t: z => toca(s.poligono, z)})),
    ...lineas.map(l => ({id: l.id, clase: 'lineal', nombre: l.nombre, certeza: l.certeza, fuentes: l.fuentes, t: z => toca(l.puntos, z, false)})),
    ...isletas.map(i => ({id: i.id, clase: 'isleta', nombre: i.nombre, certeza: i.certeza, fuentes: i.fuentes, t: z => toca(i.poligono, z)})),
  ];
  const enZona = (p, [x0, z0, x1, z1]) => p[0] >= x0 && p[0] < x1 && p[1] >= z0 && p[1] < z1;
  const zonas = [];
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLUMNAS; c++) {
    const n = f * COLUMNAS + c, id = 'Z' + String(n + 1).padStart(2, '0');
    const caja = [amb.xMin + c * ancho, amb.zMin + f * alto, amb.xMin + (c + 1) * ancho, amb.zMin + (f + 1) * alto].map(r2);
    const dentro = catalogo.filter(o => o.t(caja));
    const cuenta = {
      luminarias: luminarias.filter(l => enZona(l.p, caja)).length, senales: senales.filter(s => enZona(s.p, caja)).length,
      plantas: Object.values(plantas).flat().filter(p => enZona(p, caja)).length, matorral: matorral.filter(p => enZona(p, caja)).length,
      autos: autos.filter(p => enZona(p, caja)).length,
    };
    const orden = 'ABCD', peor = dentro.length ? dentro.map(o => o.certeza).sort((a, b) => orden.indexOf(b) - orden.indexOf(a))[0] : 'D';
    const mejor = dentro.length ? dentro.map(o => o.certeza).sort()[0] : 'D';
    zonas.push({id, nombre: NOMBRES_ZONAS[n][0], trabajo: NOMBRES_ZONAS[n][1], limites: caja, elementos: dentro.map(o => o.id), cuenta, certeza: mejor === peor ? mejor : `${mejor}–${peor}`, fuentes: [...new Set(dentro.flatMap(o => o.fuentes))].sort()});
  }

  const {huellas: osm} = JSON.parse(await fs.readFile(path.join(aqui, 'contraste-osm.json'), 'utf8'));
  const fuera = L.FUERA.map(f => {
    const p = control.osm.sinCroquis.find(q => q.id === f.id);
    const huella = osm.find(o => o.way === f.way).grados.map(g => pr.aModelo(g).map(r2));
    return {...f, grados: p.grados, modelo: osmSuelto.get(f.id), huella};
  });
  const maqueta = {
    version: 1,
    unidad: {nombre: 'UPIIH', titulo: 'Unidad Profesional Interdisciplinaria de Ingeniería Campus Hidalgo', slug: 'upiih', glb: 'UPIIH_IPN.glb', acento: '#741d3c', origen: control.origen, plano,
      nota: 'Comparte el conjunto con el CECyT 16 «Hidalgo». El recorte cubre lo construido; el lindero del predio de 60 ha no se dibuja porque no se pudo consultar.'},
    ajuste: {croquis: {escala: Number(k.toFixed(5)), rmsMetros: r2(croquis.rms), controles: croquis.residuos.map(r => ({id: r.id, error: r2(r.error)}))}, foto: {rmsMetros: r2(foto.rmsPx * k), controles: foto.residuos.length},
      nota: 'El terreno se modela plano: el conjunto tiene desniveles documentados, pero ninguna fuente consultada da sus cotas.'},
    certezas: CERTEZAS, fuentes: L.FUENTES, ambito, edificios, superficies, lineas, isletas, cajones, luminarias, plantas, matorral, autos, personas, senales, letrero, camiones, cebra, fuera, zonas,
  };
  const esquina = (x, z) => pr.aGrados([x, z]).map(v => Number(v.toFixed(10)));
  const georreferencia = {
    descripcion: 'UPIIH · proyección local equirectangular desde el origen; croquis del IPN ajustado a ocho centros de OpenStreetMap, sin levantamiento.',
    plano: 'plano_2d.png', ancho: (plano.xMax - plano.xMin) * PX_POR_METRO, alto: (plano.zMax - plano.zMin) * PX_POR_METRO, metrosPorUnidad: 1,
    superiorIzquierda: esquina(plano.xMin, plano.zMin), superiorDerecha: esquina(plano.xMax, plano.zMin), inferiorIzquierda: esquina(plano.xMin, plano.zMax),
    calibracion: {metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. El croquis se lleva a metros con escala y traslación por mínimos cuadrados (georreferenciar.mjs).',
      origen: control.origen, encuadre: plano, rmsMetros: r2(croquis.rms), independiente: false, incertidumbreAbsolutaMetros: null,
      advertencia: 'El error de 2.6 m es interno al ajuste. La exactitud absoluta depende de OSM, que no se contrastó con imagen aérea ni con medidas de campo.'},
  };
  return {maqueta, archivos: {
    'maqueta.json': JSON.stringify(maqueta).replace(/("(?:edificios|superficies|lineas|zonas|fuentes|matorral|autos|personas|luminarias|plantas|isletas|cajones|senales|ajuste|unidad|ambito|fuera)":)/g, '\n$1') + '\n',
    'georreferencia.json': JSON.stringify(georreferencia, null, 2) + '\n',
    'REVISION_50_ZONAS.md': tabla(maqueta),
  }};
}

export async function construir() {
  const {maqueta, archivos} = await componer();
  for (const [nombre, texto] of Object.entries(archivos)) await fs.writeFile(path.join(aqui, nombre), texto, 'utf8');
  return maqueta;
}

function tabla(m) {
  const porId = new Map([...m.edificios, ...m.superficies, ...m.lineas, ...m.isletas].map(e => [e.id, e]));
  const fila = z => {
    const lista = z.elementos.map(id => `${porId.get(id).nombre.split(' · ')[0]} (${porId.get(id).certeza})`).join('; ') || 'Suelo natural (D)';
    return `| ${z.id} | ${z.nombre} | ${z.trabajo} | ${lista} | ${z.fuentes.join(', ') || '—'} | ${z.certeza} |`;
  };
  const [x0, z0] = m.ambito[0], [x1, z1] = m.ambito[2];
  return `# UPIIH · Revisión por 50 zonas

Rejilla de 10 columnas × 5 filas sobre el conjunto construido: x [${x0}, ${x1}], z [${z0}, ${z1}] m, con zonas de ${(x1 - x0) / 10} × ${(z1 - z0) / 5} m. Z01 es la esquina noroeste y Z50 la sureste. El x crece al este y el z al sur.

## Certeza

| Letra | Significado |
| --- | --- |
| A | Documentado: posición y forma del croquis oficial, aspecto de una foto oficial. |
| B | Parcial: posición documentada; alguna medida o el detalle es estimado. |
| C | Aproximado: una fuente muestra que existe, pero la posición o el tamaño están estimados. |
| D | Ilustrativo: matorral, autos y personas, sin fuente propia. |

La columna «Certeza» da la mejor y la peor de los elementos de la zona. En el mapa, lo C lleva contorno ámbar punteado y el visor puede colorear todo por certeza.

## Fuentes

${Object.entries(m.fuentes).map(([id, f]) => `- **${id}:** [${f.titulo}](${f.url}). ${f.uso}`).join('\n')}

## Zonas

| Zona | Lugar | Qué se hizo | Elementos (certeza) | Fuente | Certeza |
| --- | --- | --- | --- | --- | --- |
${m.zonas.map(fila).join('\n')}

## Evidencia por elemento

| Elemento | Certeza | Fuente | Evidencia |
| --- | --- | --- | --- |
${[...m.edificios, ...m.superficies, ...m.lineas, ...m.isletas].map(e => `| ${e.nombre} | ${e.certeza} | ${e.fuentes.join(', ')} | ${e.evidencia} |`).join('\n')}

## Ajuste

- F4 y F5 se usaron para el detalle y el contraste del 27 de diciembre. El [registro de fuentes](FUENTES.md) conserva el ajuste local de lectura y las diferencias de época. El encuadre y la calibración del plano se mantienen.
- Croquis a metros: ${m.ajuste.croquis.controles.length} centros de OSM, error medio cuadrático de ${m.ajuste.croquis.rmsMetros} m. Por edificio: ${m.ajuste.croquis.controles.map(c => `${c.id}, ${c.error} m`).join('; ')}.
- Foto aérea a croquis: ${m.ajuste.foto.controles} puntos, error medio cuadrático de ${m.ajuste.foto.rmsMetros} m.

Tabla generada por \`construir-maqueta.mjs\`; los cambios se hacen en \`levantamiento.mjs\` y \`zonas.mjs\`.
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const m = await construir();
  console.log(`UPIIH: ${m.edificios.length} construcciones, ${m.superficies.length} superficies, ${m.lineas.length} elementos lineales, ${m.matorral.length} matas, ${m.autos.length} autos, ${m.personas.length} personas, ${m.zonas.length} zonas · croquis ±${m.ajuste.croquis.rmsMetros} m, foto ±${m.ajuste.foto.rmsMetros} m`);
}
