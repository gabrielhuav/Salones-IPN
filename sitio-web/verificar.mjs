// Comprueba la copia de GitHub Pages antes de publicarla.
//
//   node sitio-web/verificar.mjs
//
// Arma el sitio en una carpeta temporal y exige: aviso de copyright fijo y sin casilla en ESCOM, las tres
// piezas del bloqueo en su app.js, que el visor no lea la URL ni el almacenamiento del navegador, que la
// página publicada lleve el app.js vigente, sólo los archivos esperados por carpeta, nada *_sin_marca,
// que la portada enlace todos los planteles y que docs/mapas/ versionado sea idéntico al recién construido.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {ARCHIVOS_ESPERADOS, PLANTELES, construir, lf, raiz, SALIDA_PREDETERMINADA} from './construir.mjs';

const leer = async (...partes) => lf(await fs.readFile(path.join(...partes), 'utf8'));
const salida = await fs.mkdtemp(path.join(os.tmpdir(), 'mapas-ipn-'));

async function listar(carpeta, base = carpeta) {
  const lista = [];
  for (const entrada of await fs.readdir(carpeta, {withFileTypes: true})) {
    const ruta = path.join(carpeta, entrada.name);
    if (entrada.isDirectory()) lista.push(...await listar(ruta, base));
    else lista.push(path.relative(base, ruta).split(path.sep).join('/'));
  }
  return lista.sort();
}

try {
  await construir(salida);

  // ESCOM · maqueta 3D con el aviso fijo.
  const app = await leer(raiz, 'campus-escom', 'app.js');
  const fuente = await leer(raiz, 'campus-escom', 'index.html');
  const pagina = await leer(salida, 'escom', 'index.html');
  assert.match(fuente, /<input id="copyrightToggle" type="checkbox" checked>/, 'ESCOM: el visor local perdió su casilla');
  assert.doesNotMatch(pagina, /<input[^>]*id="copyrightToggle"/, 'ESCOM: la copia publicada conserva la casilla');
  assert.match(pagina, /^<!doctype html><html lang="es" data-copyright="fijo">/, 'ESCOM: falta la marca de copia publicada');
  assert.ok(pagina.includes('<div id="watermark">copyright @gabrielhuav</div>'), 'ESCOM: falta el aviso de esquina');
  assert.ok(pagina.includes('<a href="../"'), 'ESCOM: falta el enlace de regreso');
  assert.ok(app.includes("function copyrightLocked(){return document.documentElement.dataset.copyright==='fijo'||!(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname));}"), 'ESCOM: falta copyrightLocked');
  assert.ok(app.includes('function copyrightEnabled(){return copyrightLocked()||data.showCopyright!==false;}'), 'ESCOM: los datos guardados podrían apagar el aviso');
  assert.ok(app.includes("if(copyrightLocked())$('copyrightToggle')?.closest('label')?.remove();else $('copyrightToggle').onchange="), 'ESCOM: la casilla no se retira al publicar');
  assert.equal((app.match(/data\.showCopyright(?!\s*=[^=])/g) || []).length, 1, 'ESCOM: showCopyright sólo debe leerse dentro de copyrightEnabled');
  assert.doesNotMatch(app, /location\.(search|hash|href)|URLSearchParams|searchParams|localStorage|sessionStorage|document\.cookie/, 'ESCOM: el visor lee la URL o el almacenamiento del navegador');
  // La página publicada lleva el app.js vigente (si falla, falta node campus-escom/build.mjs).
  const abre = '<script type="module">';
  const inicio = pagina.lastIndexOf(abre) + abre.length;
  assert.equal(pagina.slice(inicio, pagina.indexOf('</script>', inicio)), app, 'ESCOM: Visor_ESCOM_autonomo.html no corresponde a app.js');

  // Croquis SVG · visor común con el aviso fijo y rutas a ../comun/.
  const visorComun = await leer(salida, 'comun', 'visor.js');
  const estilos = await leer(salida, 'comun', 'visor.css');
  assert.ok(visorComun.includes('<p class="marca-copyright">copyright @gabrielhuav</p>'), 'Croquis: falta el aviso fijo');
  assert.match(estilos, /\.marca-copyright\{position:absolute;[^}]*\}/, 'Croquis: falta el estilo del aviso');
  assert.doesNotMatch(estilos.match(/\.marca-copyright\{[^}]*\}/)[0], /display:none|visibility:hidden|opacity:0[;}]/, 'Croquis: el aviso no debe ocultarse');
  assert.ok(visorComun.includes('<a href="../">Mapas del IPN</a>') && !visorComun.includes('mapas-ipn'), 'Croquis: el regreso debe ir a la portada publicada');
  for (const {slug, tipo} of PLANTELES.filter(p => p.tipo === 'svg')) {
    const html = await leer(salida, slug, 'index.html');
    assert.ok(html.includes('href="../comun/visor.css"') && html.includes('src="../comun/visor.js"'), `${slug}: rutas al visor común`);
    assert.ok(!html.includes('mapas-ipn'), `${slug}: quedan rutas a mapas-ipn`);
    assert.deepEqual((await fs.readdir(path.join(salida, slug))).sort(), ARCHIVOS_ESPERADOS[tipo], `${slug}: archivos inesperados`);
  }
  assert.deepEqual((await fs.readdir(path.join(salida, 'escom'))).sort(), ARCHIVOS_ESPERADOS['3d'], 'escom: archivos inesperados');
  assert.deepEqual((await fs.readdir(path.join(salida, 'comun'))).sort(), ['visor.css', 'visor.js'], 'comun: archivos inesperados');

  // Planteles con visor 3D propio · aviso fijo, sin exportar ni casilla de marca.
  for (const {slug, tipo} of PLANTELES.filter(p => p.tipo === 'visor')) {
    const html = await leer(salida, slug, 'index.html');
    assert.match(html, /<html lang="es" data-copyright="fijo">/, `${slug}: falta la marca de copia publicada`);
    assert.ok(html.includes('<div id="watermark">copyright @gabrielhuav</div>') && html.includes('<a href="../"'), `${slug}: falta el aviso o el regreso`);
    assert.ok(!html.includes('id="exportar"') && !html.includes('id="conMarca"'), `${slug}: no se publica la exportación ni la casilla de marca`);
    assert.ok(html.includes("const PUBLICADO = document.documentElement.dataset.copyright === 'fijo';"), `${slug}: falta el bloqueo de exportación`);
    assert.deepEqual(await fs.readdir(path.join(salida, slug)), ARCHIVOS_ESPERADOS[tipo], `${slug}: archivos inesperados`);
  }

  // Portada · enlaza todos los planteles y cada enlace existe.
  const portada = await leer(salida, 'index.html');
  const enlaces = [...portada.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|\.\.\/|comun\/)/.test(h));
  assert.deepEqual([...new Set(enlaces)].sort(), [...PLANTELES.map(p => p.slug + '/'), 'modelos/'].sort(), 'La portada debe enlazar todos los planteles y los modelos 3D');
  for (const enlace of enlaces) await fs.access(path.join(salida, enlace, 'index.html'));
  assert.ok(portada.includes('copyright @gabrielhuav'), 'La portada muestra el aviso');

  // Cambio de plantel desde cualquier mapa: selector en ESCOM y en el visor de los croquis, con rutas publicadas.
  assert.ok(pagina.includes('id="cambiarPlantel"') && PLANTELES.filter(p => p.tipo === 'svg').every(p => pagina.includes(`value="../${p.slug}/"`)), 'ESCOM: falta el selector de planteles');
  assert.ok(visorComun.includes('id="cambiarPlantel"') && PLANTELES.every(p => visorComun.includes(`'../${p.slug}/'`)), 'Croquis: falta el selector de planteles');
  // Modelos 3D de los siete croquis: aviso fijo, sin exportar ni casilla de marca.
  const modelos = await leer(salida, 'modelos', 'index.html');
  assert.match(modelos, /<html lang="es" data-copyright="fijo">/, 'Modelos: falta la marca de copia publicada');
  assert.ok(!modelos.includes('id="exportar"') && !modelos.includes('id="conMarca"'), 'Modelos: no se publica la exportación ni la casilla de marca');
  assert.ok(modelos.includes("const PUBLICADO = document.documentElement.dataset.copyright === 'fijo';"), 'Modelos: falta el bloqueo de exportación');
  assert.deepEqual(await fs.readdir(path.join(salida, 'modelos')), ARCHIVOS_ESPERADOS.modelos, 'modelos: archivos inesperados');

  // Todo el sitio · sin variantes sin marca, modelos sueltos ni carpetas que Jekyll ignoraría.
  const todos = await listar(salida);
  for (const nombre of todos.filter(n => /\.(html|js)$/.test(n))) assert.ok(!/\.\.\/(campus-[a-z-]+\/(index|Visor)|mapas-ipn\/|generador-planteles\/)/.test(await leer(salida, nombre)), nombre + ': quedan rutas de la copia local');
  assert.ok(todos.every(n => !n.includes('sin_marca') && !n.endsWith('.glb')), 'No se publican GLB ni variantes sin marca');
  assert.ok(todos.every(n => n.split('/').every(parte => !parte.startsWith('_') && !parte.startsWith('.'))), 'Jekyll ignora carpetas con _ o .');

  // docs/mapas/ versionado es idéntico byte a byte al recién construido.
  const versionados = await listar(SALIDA_PREDETERMINADA).catch(() => []);
  assert.deepEqual(versionados, todos, 'docs/mapas/ no tiene los mismos archivos: ejecuta node sitio-web/construir.mjs');
  for (const nombre of todos) {
    const [a, b] = await Promise.all([fs.readFile(path.join(salida, nombre)), fs.readFile(path.join(SALIDA_PREDETERMINADA, nombre))]);
    assert.ok(a.equals(b), `docs/mapas/${nombre} difiere del sitio recién construido: ejecuta node sitio-web/construir.mjs`);
  }

  // Raíz de docs/ · la política de privacidad sigue en su dirección y la portada enlaza mapas y privacidad.
  await fs.access(path.join(raiz, 'docs', 'privacidad.html'));
  const raizSitio = await leer(raiz, 'docs', 'index.html');
  assert.ok(raizSitio.includes('href="mapas/"') && raizSitio.includes('href="privacidad.html"'), 'docs/index.html debe enlazar mapas/ y privacidad.html');

  console.log(`Sitio de mapas correcto: ${PLANTELES.length} planteles, ${todos.length} archivos, aviso de copyright fijo.`);
} finally {
  await fs.rm(salida, {recursive: true, force: true});
}
