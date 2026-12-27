// Comprueba los mapas móviles del generador y las exportaciones de los visores propios.
// Uso: node verificar-planteles-ipn.mjs
import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {distAnillo} from './generador-planteles/entorno.mjs';
import {comprobar} from './generador-planteles/zonas.mjs';
import {leerGlb, verificarPlanos} from './generador-planteles/verificar-exportaciones.mjs';
import {proyeccion, puntoEnAnillo} from './generador-planteles/geometria.mjs';

const raiz = new URL('./', import.meta.url);
const leer = ruta => fs.readFile(new URL(ruta, raiz));
const leerJson = async ruta => JSON.parse((await leer(ruta)).toString('utf8'));
const planteles = await leerJson('generador-planteles/planteles.json');

let texturas = 0;
async function revisarExportaciones(slug, nombre, geo) {
  const dir = `campus-${slug}/`;
  const nombreSin = nombre.replace(/\.glb$/, '_sin_marca.glb');
  const glb = leerGlb(await leer(dir + nombre), nombre);
  const glbSin = leerGlb(await leer(dir + nombreSin), nombreSin);
  assert.equal(glb.images.length, (glbSin.images?.length ?? 0) + 1, `${slug}: sólo se quita la textura de copyright`);
  texturas += glb.images.length + (glbSin.images?.length ?? 0);
  verificarPlanos(slug, geo, await leer(dir + 'plano_2d.png'), await leer(dir + 'plano_2d_sin_marca.png'));
  return {glb, glbSin};
}

function limitesDePosiciones(gltf) {
  const lim = {min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity]};
  for (const malla of gltf.meshes) for (const p of malla.primitives) {
    const acc = gltf.accessors[p.attributes.POSITION];
    for (let k = 0; k < 3; k++) { lim.min[k] = Math.min(lim.min[k], acc.min[k]); lim.max[k] = Math.max(lim.max[k], acc.max[k]); }
  }
  return lim;
}

// Visor autónomo: debe abrirse como archivo, así que todo va incrustado y al día con las maquetas.
const visor = (await leer('generador-planteles/Visor_planteles_autonomo.html')).toString('utf8');
const mapaDeImportacion = JSON.parse(visor.match(/<script type="importmap">(.*?)<\/script>/s)[1]);
assert(Object.values(mapaDeImportacion.imports).every(u => u.startsWith('data:text/javascript;base64,')), 'Visor autónomo: módulos incrustados');
assert(!/<script[^>]+src=/.test(visor) && !visor.includes('data-solo-servido'), 'Visor autónomo: sin scripts externos ni redirección');
const incrustados = JSON.parse(visor.match(/window\.PLANTELES_EMBEBIDOS=(.*?);<\/script>/s)[1]);
assert.deepEqual(incrustados.planteles, planteles, 'Visor autónomo: planteles al día (node generador-planteles/construir-visor.mjs)');

/** Planteles de Overture: 50 zonas que cubren el predio, árboles fuera de canchas, piezas apoyadas y huellas con fuente. */
async function revisarOverture(slug, maqueta, arboles) {
  const {zonas} = await leerJson(`campus-${slug}/zonas.json`);
  const area = a => Math.abs(a.reduce((s, [x1, z1], i) => { const [x2, z2] = a[(i + 1) % a.length]; return s + x1 * z2 - x2 * z1; }, 0)) / 2;
  assert.equal(zonas.length, 50, `${slug}: 50 zonas`);
  const total = maqueta.predio.reduce((s, a) => s + area(a), 0), cubierto = zonas.reduce((s, z) => s + z.areaM2, 0);
  assert(Math.abs(total - cubierto) < total * 0.01 && zonas.every(z => z.areaM2 > 0), `${slug}: las zonas cubren el predio`);
  const detalles = maqueta.entorno.detallesZonas;
  const canchas = [...maqueta.superficies.filter(s => ['cancha', 'pista'].includes(s.tipo)).flatMap(s => s.poligonos.map(p => p.exterior)), ...detalles.superficiesExtra.filter(s => s.tipo === 'cancha').map(s => s.poligono)];
  for (const p of arboles) assert(!canchas.some(c => puntoEnAnillo(p, c)), `${slug}: árbol sobre una cancha en ${p}`);
  for (const e of maqueta.edificios) assert(e.osm.length || (e.fuenteHuella && e.aproximado), `${slug}: ${e.id} sin fuente de huella`);
  // Banquetas por fuera: dentro del predio, sin pisar canchas ni otras construcciones.
  for (const b of maqueta.entorno.banquetas.tramos ?? []) for (const t of b.tramos) for (const [, q] of t) {
    assert(maqueta.predio.some(a => puntoEnAnillo(q, a)), `${slug}: banqueta de ${b.edificio} fuera del predio en ${q}`);
    assert(!canchas.some(c => puntoEnAnillo(q, c)), `${slug}: banqueta de ${b.edificio} sobre una cancha en ${q}`);
    assert(!maqueta.edificios.some(e => e.poligonos.some(p => puntoEnAnillo(q, p.exterior))), `${slug}: banqueta de ${b.edificio} dentro de una construcción en ${q}`);
  }
  // Nada flota: cada pieza toca el suelo, una azotea u otra pieza de su grupo.
  const techos = new Set([0, ...maqueta.edificios.map(e => e.pisos * maqueta.alturaPiso)].map(y => y.toFixed(2)));
  for (const p of detalles.piezas ?? []) {
    const base = p.base ?? 0;
    const apoyo = techos.has(base.toFixed(2)) || p.adosada || detalles.piezas.some(q => q !== p && q.grupo === p.grupo && (q.base ?? 0) <= base + 0.01 && (q.base ?? 0) + q.alto >= base - 0.02);
    assert(apoyo, `${slug}: pieza flotante en ${p.grupo}`);
  }
}

const resumen = [];
for (const [slug, plantel] of Object.entries(planteles)) {
  const dir = `campus-${slug}/`;
  const maqueta = await leerJson(dir + 'maqueta.json');
  assert.deepEqual(incrustados.maquetas[slug], maqueta, `${slug}: el visor autónomo no está al día (node generador-planteles/construir-visor.mjs)`);
  const geo = await leerJson(dir + 'georreferencia.json');
  const texto = JSON.stringify(maqueta);
  assert(!/[ÃÂ]/.test(texto), `${slug}: texto UTF-8 sin caracteres mal decodificados`);
  assert.equal(maqueta.unidad.slug, slug);
  assert.equal(maqueta.unidad.glb, plantel.glb);

  // IDs únicos y, si se identificaron, presentes en el croquis web del plantel.
  const ctx = {window: {}};
  vm.runInNewContext((await leer(dir + 'mapa.js')).toString('utf8'), ctx);
  const delCroquis = new Set(ctx.window.MAPA_IPN.elementos.map(e => e.id));
  const correspondencia = await leerJson(dir + 'correspondencia.json');
  const fuera = new Set((correspondencia.edificios ?? []).filter(e => e.fueraDelCroquis).map(e => e.id));
  const ids = maqueta.edificios.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, `${slug}: IDs de construcciones únicos`);
  for (const e of maqueta.edificios) {
    if (e.identificado) assert(delCroquis.has(e.id) || fuera.has(e.id), `${slug}: ${e.id} no está en el croquis`);
    for (const id of e.incluye ?? []) assert(delCroquis.has(id), `${slug}: ${id} no está en el croquis`);
    assert(Number.isInteger(e.pisos) && e.pisos >= 1, `${slug}: pisos de ${e.id}`);
    assert(e.poligonos.length && e.poligonos.every(p => p.exterior.length >= 3), `${slug}: huella de ${e.id}`);
  }

  // Referencia aérea: la maqueta sale de la observación vigente y ningún tronco queda dentro de una construcción ni fuera del predio.
  // Un plantel con generador propio (planteles.json → «propio») no tiene imagen aérea: se revisa su traza aproximada.
  if (plantel.propio) {
    const {verificarTraza} = await import(new URL(plantel.propio.replace('construir.mjs', 'verificar-traza.mjs'), raiz));
    verificarTraza(maqueta, assert);
  } else {
    const aerea = await leerJson(dir + 'referencia-aerea.json');
    const obs = maqueta.entorno.arbolesObservados;
    if (plantel.overture) {
      assert(!maqueta.entorno.arbolesCroquis?.length && !maqueta.entorno.arbolesIlustrativos?.length, slug + ': árboles duplicados');
      await revisarOverture(slug, maqueta, [...maqueta.arboles, ...obs]);
    }
    // Un predio sin copas observadas (UPIIZ, en zona semiárida) no lleva árboles.
    assert(obs && (obs.length || !aerea.copas.length) && obs.length <= aerea.copas.length, `${slug}: arbolado observado`);
    assert.deepEqual(maqueta.entorno.sueloObservado, {pasto: aerea.pasto, pavimento: aerea.pavimento}, `${slug}: suelo observado al día (construir-maqueta.mjs)`);
    for (const e of maqueta.edificios) assert.equal(e.azotea, aerea.azoteas[e.id], `${slug}: tono de azotea de ${e.id}`);
    for (const p of obs) {
      assert(maqueta.predio.some(a => puntoEnAnillo(p, a)), `${slug}: árbol fuera del predio en ${p}`);
      assert(!maqueta.edificios.some(e => e.poligonos.some(q => puntoEnAnillo(p, q.exterior) && !q.interiores.some(h => puntoEnAnillo(p, h)))), `${slug}: árbol dentro de una construcción en ${p}`);
    }
  }

  // Georreferencia: mismo contrato que ESCOM y esquinas reproducibles desde el origen y el encuadre.
  const {xMin, xMax, zMin, zMax, pxPorMetro} = maqueta.unidad.plano;
  assert.equal(geo.ancho, (xMax - xMin) * pxPorMetro);
  assert.equal(geo.alto, (zMax - zMin) * pxPorMetro);
  const pr = proyeccion(maqueta.unidad.origen);
  for (const [clave, x, z] of [['superiorIzquierda', xMin, zMin], ['superiorDerecha', xMax, zMin], ['inferiorIzquierda', xMin, zMax]]) {
    const [lat, lon] = pr.aGrados([x, z]);
    assert(Math.abs(geo[clave][0] - lat) < 1e-8 && Math.abs(geo[clave][1] - lon) < 1e-8, `${slug}: esquina ${clave}`);
  }
  const [vuelta] = [pr.aModelo(pr.aGrados([xMax, zMax]))];
  assert(Math.abs(vuelta[0] - xMax) < 1e-6 && Math.abs(vuelta[1] - zMax) < 1e-6, `${slug}: transformación inversa`);
  assert(geo.superiorIzquierda[0] > geo.inferiorIzquierda[0], `${slug}: el norte queda arriba del plano`);

  // Las dos variantes deben conservar los edificios, las texturas y el encuadre.
  const {glb, glbSin} = await revisarExportaciones(slug, plantel.glb, geo);
  const nombres = g => new Set(g.nodes.map(n => n.name));
  const n1 = nombres(glb), n2 = nombres(glbSin);
  for (const id of ids) {
    assert(n1.has(`Edificio_${id}`), `${slug}: Edificio_${id} en el GLB`);
    assert(n2.has(`Edificio_${id}`), `${slug}: Edificio_${id} en el GLB sin marca`);
  }
  if (plantel.rejasZacatenco) {
    const b = maqueta.entorno.barda;
    assert(b.tramos.length && b.reja.paneles && b.reja.murete < b.alto, slug + ': reja sobre murete');
    for (const n of [n1,n2]) for (const pieza of ['Reja_barrotes','Reja_larguero_bajo','Reja_larguero_alto']) assert(n.has(pieza), slug + ': ' + pieza);
    for (const {x,z,ancho} of b.accesos) assert(b.tramos.every(t => distAnillo([x,z],t) > ancho/2), slug + ': vano libre');
    if (slug === 'zacatenco') {
      comprobar(maqueta, (await leerJson(dir + 'zonas-50.json')).zonas);
      for (const id of ['escom','esime-zacatenco','esia-zacatenco','esfm','esit','encb-zacatenco','esiqie','upiem',
                        'direccion-general','cenac','secretaria-academica','dae','cic','cidetec','planetario','estadio']) {
        assert(delCroquis.has(id), 'Falta en el conjunto de Zacatenco ' + id);
      }
      assert(maqueta.caminos.some(c => c.tipo === 'avenida') && n1.has('Rotulos_plano_general'), 'Avenidas y rótulos del conjunto');
      const encb = await leerJson('campus-encb-zacatenco/maqueta.json');
      for (const {x,z,ancho} of encb.entorno.barda.accesos) {
        const p = pr.aModelo(proyeccion(encb.unidad.origen).aGrados([x,z]));
        assert(b.tramos.every(t => distAnillo(p,t) > ancho/2), 'Zacatenco · acceso compartido de ENCB');
      }
    }
  }
  const marcas = [...n1].filter(n => n?.startsWith('Copyright_integrado_'));
  assert(n1.has('Marca_copyright_modelo') && marcas.length >= 5, `${slug}: marca integrada`);
  assert(![...n2].some(n => n?.startsWith('Copyright_integrado_') || n === 'Marca_copyright_modelo'), `${slug}: variante sin marca`);
  assert.deepEqual([...n1].filter(n => !/^(Copyright_integrado_|Marca_copyright_modelo)/.test(n ?? '')).sort(), [...n2].sort(),
    `${slug}: las variantes sólo difieren en la marca`);
  const lim = limitesDePosiciones(glbSin);
  assert(lim.min[0] >= xMin - 1 && lim.max[0] <= xMax + 1 && lim.min[2] >= zMin - 1 && lim.max[2] <= zMax + 1, `${slug}: geometría dentro del encuadre`);
  assert(lim.min[1] >= -0.01, `${slug}: nada bajo el suelo`);

  resumen.push({plantel: slug, construcciones: ids.length, identificadas: maqueta.edificios.filter(e => e.identificado).length,
    png: `${geo.ancho}×${geo.alto}`, marcas: marcas.length, alturaMaxima: Number(lim.max[1].toFixed(1))});
}
// Las cuatro maquetas con visor propio también se empaquetan en la app.
const propios = {escom: 'ESCOM_IPN.glb', upiih: 'UPIIH_IPN.glb', upiip: 'UPIIP_Palenque_IPN.glb', upiit: 'UPIIT_Tlaxcala_IPN.glb'};
for (const [slug, nombre] of Object.entries(propios)) {
  await revisarExportaciones(slug, nombre, await leerJson(`campus-${slug}/georreferencia.json`));
}
console.table(resumen);
console.log(`ok: ${texturas} texturas y marcas 2D en ${resumen.length + Object.keys(propios).length} mapas, ambas variantes comprobadas.`);
console.log(`ok: ${resumen.length} planteles cumplen el contrato de georreferencia, PNG y GLB, y el visor autónomo está al día.`);
