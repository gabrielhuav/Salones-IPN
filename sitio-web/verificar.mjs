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
import {runInNewContext} from 'node:vm';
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
  assert.ok(pagina.includes('<a href="../zacatenco/">Ver todo Zacatenco</a>'), 'ESCOM: falta el acceso al plano general');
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
    const archivos = [...ARCHIVOS_ESPERADOS[tipo]];
    if (slug === 'zacatenco') {
      archivos.push('rutas.js');
      assert.match(html, /src="rutas\.js"[\s\S]+src="\.\.\/comun\/ruta-peatonal\.js"[\s\S]+src="\.\.\/comun\/visor\.js"/);
      for (const id of ['origen', 'destino', 'trazar', 'invertir', 'limpiar', 'avisoRuta']) assert.ok(html.includes(`id="${id}"`));
    } else assert.doesNotMatch(html, /src="(?:rutas|\.\.\/comun\/ruta-peatonal)\.js"/);
    assert.deepEqual((await fs.readdir(path.join(salida, slug))).sort(), archivos, `${slug}: archivos inesperados`);
  }
  assert.deepEqual((await fs.readdir(path.join(salida, 'escom'))).sort(), ARCHIVOS_ESPERADOS['3d'], 'escom: archivos inesperados');
  assert.deepEqual((await fs.readdir(path.join(salida, 'comun'))).sort(), ['ruta-peatonal.js', 'visor.css', 'visor.js'], 'comun: archivos inesperados');

  // Visores 3D propios de un plantel · aviso fijo, regreso, sin exportación ni casilla de marca, y un solo archivo.
  for (const {slug, tipo} of PLANTELES.filter(p => p.tipo === 'visor')) {
    const html = await leer(salida, slug, 'index.html');
    assert.match(html, /<html lang="es" data-copyright="fijo">/, `${slug}: falta la marca de copia publicada`);
    assert.ok(html.includes('copyright @gabrielhuav</div>') && html.includes('<a href="../"'), `${slug}: falta el aviso o el regreso`);
    assert.ok(!html.includes('id="exportar"') && !html.includes('id="conMarca"'), `${slug}: no se publica la exportación ni la casilla de marca`);
    assert.doesNotMatch(html, /<script[^>]+src=/, `${slug}: no debe cargar archivos externos`);
    const {imports} = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]);
    for (const modulo of ['control-zonas','zonas-propias']) {
      assert.ok(imports[modulo]?.startsWith('data:text/javascript;base64,'), `${slug}: falta incrustar ${modulo}`);
    }
    for (const id of ['zona','zonaAnterior','zonaSiguiente','capaZonas','fichaZona','tour']) {
      assert.ok(html.includes(`id="${id}"`), `${slug}: falta ${id}`);
    }
    assert.deepEqual((await fs.readdir(path.join(salida, slug))).sort(), ARCHIVOS_ESPERADOS[tipo], `${slug}: archivos inesperados`);
  }

  // La portada enlaza una vez cada croquis o visor y, desde la misma tarjeta, su modelo.
  const portada = await leer(salida, 'index.html');
  const enlaces = [...portada.matchAll(/href="([^"]+)"/g)].map(m => m[1]).filter(h => !/^(https?:|mailto:|\.\.\/)/.test(h));
  const croquis = PLANTELES.filter(p => p.tipo === 'svg');
  const propios = PLANTELES.filter(p => p.tipo !== 'svg');
  const esperados = [...PLANTELES.map(p => p.slug + '/'), 'modelos/', ...croquis.map(p => 'modelos/?plantel=' + p.slug)];
  assert.deepEqual(enlaces.sort(), esperados.sort(), 'La portada debe enlazar cada mapa y sus modelos 3D');
  for (const enlace of enlaces) await fs.access(path.join(salida, enlace.split('?')[0], 'index.html'));
  assert.equal(PLANTELES.filter(p => p.slug !== 'zacatenco').length, 32, 'Deben estar las 32 escuelas');
  assert.ok(enlaces.includes('zacatenco/'), 'Falta el plano general de Zacatenco');
  assert.ok(portada.includes('href="../"') && portada.includes('href="../privacidad.html"') && portada.includes('href="../estilo.css"'), 'Mapas: faltan portada, privacidad o estilos');
  for (const {slug} of croquis) {
    const tarjeta = portada.split(`href="${slug}/"`)[1].split('</li>')[0];
    assert.ok(tarjeta.includes(`href="modelos/?plantel=${slug}"`), `${slug}: enlace al modelo equivocado`);
  }
  assert.ok(portada.includes('copyright @gabrielhuav'), 'La portada muestra el aviso');

  // Los cuatro visores propios deben permitir cambiar a cualquier mapa, incluido Zacatenco.
  for (const {slug} of propios) {
    const html = await leer(salida, slug, 'index.html');
    const selector = html.match(/<select id="cambiarPlantel"[^>]*>(.*?)<\/select>/s)?.[1];
    assert.ok(selector?.includes(`value="../${slug}/" selected`), `${slug}: el selector debe indicar el plantel actual`);
    const opciones = [...selector.matchAll(/value="\.\.\/([^"]+)\/"/g)].map(m => m[1]);
    assert.deepEqual(opciones.sort(), PLANTELES.map(p => p.slug).sort(), `${slug}: selector incompleto`);
  }
  assert.ok(visorComun.includes('id="cambiarPlantel"') && PLANTELES.every(p => visorComun.includes(`'../${p.slug}/'`)), 'Croquis: falta el selector de planteles');

  // Los destinos del plano general deben coincidir con los siete croquis enlazados y el visor propio de ESCOM.
  const plano = JSON.parse((await leer(salida, 'zacatenco', 'mapa.js')).split('window.MAPA_IPN = ')[1].trim().replace(/;$/, ''));
  const escuelas = PLANTELES.filter(p => plano.elementos.some(e => e.id === p.slug));
  const escuelasConCroquis = escuelas.filter(p => p.tipo === 'svg').map(p => p.slug).sort();
  assert.equal(escuelasConCroquis.length, 7, 'Zacatenco: faltan escuelas con croquis en el plano general');
  assert.deepEqual(escuelas.filter(p => p.tipo !== 'svg').map(p => p.slug), ['escom'], 'Zacatenco: falta ESCOM');
  const lista = visorComun.match(/const croquisZacatenco = \[([^\]]+)\]/)?.[1] ?? '';
  assert.deepEqual([...lista.matchAll(/'([^']+)'/g)].map(m => m[1]).sort(), escuelasConCroquis, 'Zacatenco: accesos de los croquis');
  assert.ok(visorComun.includes('Ver todo Zacatenco') && visorComun.includes('Ver solo '), 'Zacatenco: faltan los enlaces directos de ida y vuelta');
  assert.ok(plano.fondo.some(e => e.tipo === 'reja') && estilos.includes('.fondo .reja') && visorComun.includes('leyenda-rejas'), 'Zacatenco: faltan las rejas o su leyenda');

  // Ejecutar los mismos scripts que carga el croquis, sin navegador ni archivos externos.
  const ventana = {};
  runInNewContext(await leer(salida, 'zacatenco', 'rutas.js'), {window:ventana});
  runInNewContext(await leer(salida, 'comun', 'ruta-peatonal.js'), {window:ventana});
  const red = JSON.parse(await leer(raiz, 'campus-zacatenco', 'rutas.json'));
  assert.deepEqual(JSON.parse(JSON.stringify(ventana.RUTAS_IPN)), red, 'Zacatenco: la red web difiere de la app');
  const marco = JSON.parse(await leer(raiz, 'campus-zacatenco', 'georreferencia.json')).calibracion.encuadre;
  assert.equal(red.unidad, 'zacatenco');
  for (const eje of ['xMin','zMin']) assert.equal(red.plano[eje], marco[eje], 'Zacatenco: origen de la red desplazado');
  for (const d of red.destinos) assert.ok(plano.elementos.some(e => e.id === d.id), 'Zacatenco: falta ' + d.id);
  const {rutaPeatonal} = ventana;
  // La arista directa es más larga que el rodeo. Un tramo se recorre al revés.
  const prueba = {
    nodos:[{id:0},{id:1},{id:2}],
    destinos:[{id:'a', nodo:0},{id:'b', nodo:2}],
    aristas:[{de:0,a:2,metros:9}, {de:1,a:0,metros:2,cruce:'Prueba'}, {de:1,a:2,metros:3}]
  };
  const corta = rutaPeatonal(prueba, 'a', 'b');
  assert.equal(corta.metros, 5);
  assert.equal(corta.aristas[0].cruce, 'Prueba');
  assert.equal(corta.aristas[0].de, 0);
  assert.equal(prueba.aristas[1].de, 1, 'El cálculo no puede alterar la red original');
  for (const {slug} of escuelas) {
    const ruta = rutaPeatonal(red, slug, 'direccion-general');
    assert.ok(ruta?.metros > 0, 'Zacatenco: falta el recorrido a Dirección General desde ' + slug);
    assert.equal(ruta.nodos[0].id, red.destinos.find(d => d.id === slug).nodo);
    assert.equal(ruta.nodos.at(-1).id, red.destinos.find(d => d.id === 'direccion-general').nodo);
    assert.equal(ruta.aristas.length + 1, ruta.nodos.length);
    assert.equal(ruta.metros, ruta.aristas.reduce((s,t) => s + t.metros, 0));
    ruta.aristas.forEach((t,i) => {
      assert.equal(t.de, ruta.nodos[i].id);
      assert.equal(t.a, ruta.nodos[i+1].id);
      assert.ok(red.aristas.some(e => e.metros === t.metros && e.cruce === t.cruce &&
        ((e.de === t.de && e.a === t.a) || (e.de === t.a && e.a === t.de))), 'Zacatenco: tramo ajeno a la red');
    });
  }
  assert.equal(rutaPeatonal({...red, aristas:[]}, 'escom', 'direccion-general'), null);
  assert.equal(rutaPeatonal(red, 'escom', 'escom'), null);
  assert.equal(rutaPeatonal(red, 'escom', 'inexistente'), null);

  // Modelos 3D de los croquis: aviso fijo, sin exportar ni casilla de marca.
  const modelos = await leer(salida, 'modelos', 'index.html');
  const incrustada = modelos.match(/<script>window\.RUTAS_IPN = (.*?);\s*<\/script>/s);
  assert.ok(incrustada, 'Falta la red peatonal del visor 3D');
  assert.deepEqual(JSON.parse(incrustada[1]), red, 'La red del visor 3D no coincide con la de Android');
  assert.ok(modelos.includes('href="?plantel=zacatenco">Ver todo Zacatenco</a>'), 'Modelos: falta el acceso a Zacatenco');
  const visibles = modelos.match(/#croquis:is\(([^)]+)\) \+ #todoZacatenco/)?.[1] ?? '';
  assert.deepEqual([...visibles.matchAll(/href="\.\.\/([^"]+)\/"/g)].map(m => m[1]).sort(), escuelasConCroquis, 'Modelos: acceso a Zacatenco desde sus escuelas');
  assert.match(modelos, /<html lang="es" data-copyright="fijo">/, 'Modelos: falta la marca de copia publicada');
  assert.ok(!modelos.includes('id="exportar"') && !modelos.includes('id="conMarca"'), 'Modelos: no se publica la exportación ni la casilla de marca');
  assert.ok(modelos.includes("const PUBLICADO = document.documentElement.dataset.copyright === 'fijo';"), 'Modelos: falta el bloqueo de exportación');
  assert.ok(propios.every(p => modelos.includes(`value="../${p.slug}/"`)) && modelos.includes('id="croquis"'), 'Modelos: faltan los visores propios o el regreso al croquis');
  const incrustados = JSON.parse(modelos.match(/window\.PLANTELES_EMBEBIDOS=(.*?);<\/script>/s)[1]);
  assert.deepEqual(Object.keys(incrustados.maquetas).sort(), croquis.map(p => p.slug).sort(), 'Modelos: el catálogo y los modelos incluidos no coinciden');
  const general = incrustados.maquetas.zacatenco;
  for (const e of general.edificios.filter(e => e.identificado)) {
    const lugar = plano.elementos.find(p => p.id === e.id);
    assert.equal(lugar?.altura, e.pisos * general.alturaPiso, 'Zacatenco: distinta altura en el croquis y la maqueta de ' + e.id);
  }
  assert.deepEqual((await fs.readdir(path.join(salida, 'modelos'))).sort(), ARCHIVOS_ESPERADOS.modelos, 'modelos: archivos inesperados');
  // El plano general toma de un archivo aparte la ESCOM de campus-escom.
  const detalle = JSON.parse(await leer(salida, 'modelos', 'escom-detallada.json'));
  assert.deepEqual(detalle, JSON.parse(await leer(raiz, 'campus-zacatenco', 'escom-detallada.json')), 'Modelos: la ESCOM del plano general no está al día');
  assert.match(modelos, /window\.ESCUELAS_EMBEBIDAS=\{"zacatenco":"escom-detallada\.json\?v=[0-9a-f]{10}"\};/, 'Modelos: falta la dirección del detalle de ESCOM');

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
  assert.ok(raizSitio.includes('href="mapas/zacatenco/"') && raizSitio.includes('href="estilo.css"'), 'Inicio: faltan el plano general o los estilos');
  await fs.access(path.join(raiz, 'docs', 'estilo.css'));
  const tiendas = ['https://play.google.com/store/apps/details?id=ovh.gabrielhuav.salonesipn', 'https://apps.apple.com/mx/iphone/search?term=Salones%20IPN'];
  for (const url of tiendas) {
    for (const html of [raizSitio, portada]) assert.ok(html.includes(`href="${url}"`), `Falta el enlace de Salones IPN a ${url}`);
  }
  for (const archivo of ['google-play.svg', 'app-store.svg']) {
    assert.ok(raizSitio.includes(`src="tiendas/${archivo}"`), `Falta el distintivo ${archivo}`);
    assert.match(await leer(raiz, 'docs', 'tiendas', archivo), /<svg\b/);
  }

  console.log(`Sitio correcto: ${PLANTELES.length} mapas, ${todos.length} archivos de mapas, aviso de copyright fijo y enlaces a ambas tiendas.`);
} finally {
  await fs.rm(salida, {recursive: true, force: true});
}
