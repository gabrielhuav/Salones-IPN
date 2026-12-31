// Regenera los derivados de la UPIIP: zonas.json, georreferencia.json, Visor_UPIIP_autonomo.html y la tabla de revisión.
// Uso: node campus-upiip/construir.mjs     El GLB y los PNG salen del navegador: ver «Regenerar» en README.md.
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {importaciones} from '../carros/empaquetar.mjs';
import {PLANO, ORIGEN, NOMBRE} from './trazo.mjs';
import {proyeccion} from './geometria.mjs';
import {construirZonas} from './dividir-zonas.mjs';

const leer = p => fs.readFile(new URL(p, import.meta.url), 'utf8');
const escribir = (p, t) => fs.writeFile(new URL(p, import.meta.url), t, 'utf8');
const uri = t => 'data:text/javascript;base64,' + Buffer.from(t.replace(/\r\n/g, '\n')).toString('base64');

export function georreferencia() {
  const pr = proyeccion(ORIGEN), {xMin, xMax, zMin, zMax, pxPorMetro} = PLANO, g = (x, z) => pr.aGrados([x, z]).map(v => +v.toFixed(10));
  return {descripcion: `${NOMBRE} · proyección local equirectangular desde el origen; trazo propio sobre imagen satelital, sin levantamiento.`, plano: 'plano_2d.png', ancho: (xMax - xMin) * pxPorMetro, alto: (zMax - zMin) * pxPorMetro, metrosPorUnidad: 1,
    superiorIzquierda: g(xMin, zMin), superiorDerecha: g(xMax, zMin), inferiorIzquierda: g(xMin, zMax),
    calibracion: {metodo: 'x = (lon − lon0)·k·cos(lat0), z = −(lat − lat0)·k, con k = π·6378137/180. Los contornos se midieron en la cuadrícula Web Mercator de Esri World Imagery (nivel 18) y se pasaron a metros con la misma fórmula.', origen: ORIGEN, encuadre: PLANO, base: 'Esri World Imagery, consulta del 2026-12-24; fecha de captura no indicada', independiente: false, contraste: 'El eje de la carretera federal 199 en OpenStreetMap y en la imagen difieren unos 4 m junto al predio.', incertidumbreAbsolutaMetros: null, advertencia: 'Sin puntos de control en campo. El error de trazo se estima en 1 a 3 m, más el desplazamiento propio de la imagen.'}};
}

const num = n => n.toLocaleString('es-MX');
/** Tabla de las 50 zonas para REVISION_50_ZONAS.md. */
export function tabla(zonas) {
  const filas = zonas.map(z => {
    const m = z.elementos.map(e => `${e.nombre.replace(/, sin identificar$/, ' (sin identificar)')}${e.precision === 'aproximado' ? ' ≈' : ''} ${num(e.m2)} m²`); if (z.arboles) m.push(`${z.arboles} copas ≈`);
    const norte = z.elementos.some(e => /^(norte-|abanico-norte|edificio-anular|acceso)/.test(e.id)), ed = z.elementos.some(e => e.tipo === 'edificio'), sur = z.elementos.some(e => /^(sur-|nave-|anexo-|abanico-sur)/.test(e.id));
    const fuente = ['Esri', norte && 'fotos 2024', z.elementos.some(e => e.id === 'vagon-metro') && 'Memoria 2024', z.elementos.some(e => e.tipo === 'cancha') && 'Comunicado 78/2023'].filter(Boolean).join(' + ');
    const p = z.precision === 'aproximado' ? 'Aproximado' : ed ? `Contorno medido. ${sur && !norte ? 'Altura, uso y fachada supuestos' : sur ? 'Altura y uso aproximados; fachada sur supuesta' : 'Altura y uso aproximados'}` : 'Medido';
    return `| ${z.id} | **${z.nombre}.** ${z.descripcion} | ${m.join('; ') || 'Suelo y pasto'} | ${fuente} | ${p} |`;
  });
  return ['| Zona | Qué hay | Qué se modeló | Fuente | Exacto o aproximado |', '| --- | --- | --- | --- | --- |', ...filas].join('\n');
}

export async function visorAutonomo(zonas) {
  const html = await leer('index.html'), mapa = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, imports = {};
  for (const [nombre, ruta] of Object.entries(mapa)) imports[nombre] = uri((await leer(ruta)).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/, "'texture-utils'"));
  imports['texture-utils'] = uri(await leer('../campus-escom/vendor/TextureUtils.js')); Object.assign(imports, importaciones(uri)); // carros/
  const texturas = {}; for (const t of ['asfalto', 'concreto', 'pasto']) texturas[t] = 'data:image/jpeg;base64,' + (await fs.readFile(new URL(`../campus-escom/texturas/${t}.jpg`, import.meta.url))).toString('base64');
  const datos = JSON.stringify({vegetacion: JSON.parse(await leer('vegetacion.json')), zonas: {zonas}}).replaceAll('<', '\\u003c'), app = (await leer('app.js')).replace(/\r\n/g, '\n');
  const salida = html.replace(/\r\n/g, '\n').replace(/<!-- Abierto como archivo[\s\S]*?<\/script>\n/, () => '').replace(/<script type="importmap">[\s\S]*?<\/script>/, () => `<script type="importmap">${JSON.stringify({imports})}</script>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};window.UPIIP_EMBEBIDO=${datos};</script>\n<script type="module">${app}</script>`);
  if (salida.includes('data-solo-servido') || salida.includes('src="app.js"')) throw new Error('El visor autónomo conserva piezas del visor servido');
  return salida;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const zonas = await construirZonas();
  await escribir('zonas.json', '{\n  "nota": "50 zonas de igual superficie dentro del límite aproximado del predio. m2 son metros cuadrados en planta dentro de la zona.",\n  "zonas": [\n' + zonas.map(z => '    ' + JSON.stringify(z)).join(',\n') + '\n  ]\n}\n');
  await escribir('georreferencia.json', JSON.stringify(georreferencia(), null, 2) + '\n');
  const v = await visorAutonomo(zonas); await escribir('Visor_UPIIP_autonomo.html', v);
  const rev = await leer('REVISION_50_ZONAS.md').catch(() => null);
  if (rev) await escribir('REVISION_50_ZONAS.md', rev.replace(/<!-- tabla -->[\s\S]*<!-- \/tabla -->/, () => `<!-- tabla -->\n${tabla(zonas)}\n<!-- /tabla -->`));
  console.log(`50 zonas, georreferencia y visor autónomo (${(v.length / 1e6).toFixed(1)} MB).`);
}
