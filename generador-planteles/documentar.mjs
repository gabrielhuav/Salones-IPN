// Escribe campus-<slug>/MAPA_MOVIL.md a partir de maqueta.json, correspondencia.json y georreferencia.json.
// Uso: node generador-planteles/documentar.mjs <slug>   (o «todos»)
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8'));
// Las huellas que no son de OSM (p. ej. «overture/…») se citan sin enlace.
const enlaceOsm = id => (/^(node|way|relation)\//.test(id) ? `[${id}](https://www.openstreetmap.org/${id})` : `\`${id}\``);
const celda = texto => String(texto ?? '').replaceAll('|', '\\|');

async function documentar(slug) {
  if (planteles[slug]?.propio) throw new Error(`${slug} se documenta con su generador propio: node ${planteles[slug].propio}`);
  const dir = path.join(raiz, `campus-${slug}`);
  const leer = async nombre => JSON.parse(await fs.readFile(path.join(dir, nombre), 'utf8'));
  const [maqueta, corr, geo, osm] = await Promise.all([leer('maqueta.json'), leer('correspondencia.json'), leer('georreferencia.json'), leer('osm.json')]);
  const {contraste} = await leer('referencia-aerea.json');
  const respaldo = osm.fuente.includes('Politécnico Open World');
  const conPlano = planteles[slug].planoConjunto ? await leer(planteles[slug].planoConjunto) : null;
  const {plano, origen, nombre, glb} = maqueta.unidad;
  const tieneNombre = e => e.identificado || e.incluye?.length;
  const identificados = maqueta.edificios.filter(tieneNombre);
  const sinIdentificar = maqueta.edificios.filter(e => !tieneNombre(e));
  const fecha = (maqueta.fuentes.osm.base ?? '').slice(0, 10);
  // Textos propios del plantel cuando la frase general no se cumple (p. ej. huellas que no son de OSM).
  const propio = corr.documento ?? {};
  const lineas = [
    `# ${nombre} · mapa móvil`,
    '',
    `La app muestra ${nombre} en las vistas Mapa, 2D y 3D, ${slug==='zacatenco' ? 'con [rutas a pie entre los 49 destinos](RUTAS.md)' : 'sin rutas ni cámara en este mapa'}. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).`,
    '',
    '## Fuentes y precisión',
    '',
    respaldo ? `- **Geometría.** ${osm.fuente}. Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json)${conPlano ? ' · [Lectura de la planta oficial](plano-conjunto.json)' : ''} · [Licencia](https://www.openstreetmap.org/copyright).` :
    propio.geometria ? `- **Geometría.** ${propio.geometria}` : maqueta.fuentes.osm.distribucion ? `- **Geometría.** Huellas, superficies, caminos y árboles de ${maqueta.fuentes.osm.distribucion}, que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ${maqueta.fuentes.osm.licencia}. [Extracto](osm.json).` : `- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del ${fecha}. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).`,
    `- **Identificación.** ${corr.fuente}`,
    ...(maqueta.fuentes.aereaResumen ? [`- **Vegetación y suelo.** ${maqueta.fuentes.aereaResumen} [Datos derivados](referencia-aerea.json).`] : maqueta.fuentes.aerea ? [`- **Imagen aérea.** ${maqueta.fuentes.aerea}. Se estiman ${maqueta.entorno.arbolesObservados.length} árboles, las manchas de pasto y pavimento y el tono de ${maqueta.edificios.filter(e => e.azotea).length} azoteas.${contraste?.tonos?.length ? ` De estas últimas, ${contraste.tonos.length} se recuperaron con ${contraste.fuente}.` : ''} Son estimaciones. La imagen no se guarda. [Datos derivados](referencia-aerea.json).`] : []),
    ...(maqueta.entorno.arbolesIlustrativos?.length ? [`- **Vegetación ilustrativa.** Se añaden ${maqueta.entorno.arbolesIlustrativos.length} árboles de ambientación, separados del recuento observado.`] : []),
    ...(maqueta.detalleFino ? [`- **Detalle.** ${maqueta.detalleFino.nota} [Piezas y fuente de cada una](detalle-50-zonas.json).`] : []),
    `- **Alturas.** Entrepiso estimado de ${maqueta.alturaPiso} m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.`,
    `- **Georreferencia.** Proyección local equirectangular con origen en ${origen[0]}, ${origen[1]}. ${conPlano ? conPlano.ajuste.resumen : "El plano y el GLB comparten el mismo encuadre."} ${propio.exactitud ?? "El contraste aéreo permite estimar acabados y vegetación. La precisión de las huellas depende de la cartografía de origen y falta comprobarla en campo."}`,
    ...(planteles[slug].rejasZacatenco ? [`- **Cerramiento.** ${maqueta.entorno.barda.tramos.length} tramos de reja con murete. [Trazos, vanos y límites de la estimación](../campus-zacatenco/FUENTES.md).`] : []),
    ...((puertas => puertas.length ? [`- **Puertas.** ${puertas.length} accesos con reja abierta, ${puertas.filter(p => p.caseta).length} casetas y ${puertas.reduce((s, p) => s + p.vigilantes.length, 0)} vigilantes ilustrativos${(d => d ? `; ${d} accesos tienen fuente y el resto es aproximado` : '; su lugar es aproximado')(puertas.filter(p => p.certeza === 'documentada').length)}. [Criterio](../generador-planteles/README.md#rejas-puertas-y-vigilancia).`] : [])((maqueta.entorno.puertas ?? []).filter(p => p.tipo !== 'caseta'))),
    ...(maqueta.entorno.transporte ? [`- **Transporte.** Trolebús Línea 8${maqueta.entorno.transporte.metro ? ' y Metro Politécnico' : ''}. [Fuentes y límites](../campus-zacatenco/TROLEBUS.md).`] : []),
    ...(maqueta.fuentes.predio ? [`- **Predio.** ${maqueta.fuentes.predio}`] : []),
    '',
    '[Revisión por zonas y pendientes de campo](../generador-planteles/REVISION_50_ZONAS_2026-12-27.md)',
    '',
    '## Archivos',
    '',
    `| Archivo | Contenido |`,
    `| --- | --- |`,
    `| [maqueta.json](maqueta.json) | Predio, construcciones, superficies y caminos en metros locales (x al este, z al sur). |`,
    `| [correspondencia.json](correspondencia.json) | Qué huella de OSM corresponde a cada ID del croquis. |`,
    `| [georreferencia.json](georreferencia.json) | Esquinas de \`plano_2d.png\` (${geo.ancho} × ${geo.alto} px, ${plano.pxPorMetro} px/m). |`,
    `| \`${glb}\` y \`${glb.replace(/\.glb$/, '_sin_marca.glb')}\` | Modelo 3D con y sin marca. |`,
    `| \`plano_2d.png\` y \`plano_2d_sin_marca.png\` | Plano 2D con y sin marca. |`,
    '',
    `Encuadre: x de ${plano.xMin} a ${plano.xMax} m y z de ${plano.zMin} a ${plano.zMax} m respecto del origen.`,
    '',
    '## Construcciones identificadas',
    '',
  ];
  if (identificados.length) {
    lineas.push('| ID del croquis | Nombre | OSM | Niveles | Origen de los niveles |', '| --- | --- | --- | ---: | --- |');
    for (const e of identificados) {
      const extra = [!e.identificado ? `ID de la maqueta: ${e.id}.` : e.incluye ? `Incluye ${e.incluye.join(', ')}.` : '', e.nota ?? ''].filter(Boolean).join(' ');
      lineas.push(`| \`${e.identificado ? e.id : e.incluye[0]}\` | ${celda(e.nombre)}${e.aproximado ? ' (aproximado)' : ''} | ${e.osm.map(enlaceOsm).join(' ') || (e.fuenteHuella ? celda(e.fuenteHuella) : 'No trazado; huella aproximada')} | ${e.pisos} | ${celda(e.pisosFuente)}${extra ? (/[.?!]$/.test(e.pisosFuente) ? ' ' : '. ') + celda(extra) : ''} |`);
    }
  } else {
    lineas.push('Ninguna. Ver la sección siguiente.');
  }
  lineas.push('', '## Construcciones sin identificar', '');
  if (sinIdentificar.length) {
    lineas.push(propio.sinIdentificar ?? `La maqueta dibuja ${sinIdentificar.length} construcciones sin asignarles un ID del croquis. La primera columna indica la procedencia de cada huella.`, '',
      `| Huella | Nombre | Niveles |`, '| --- | --- | ---: |');
    for (const e of sinIdentificar) lineas.push(`| ${e.osm.map(enlaceOsm).join(' ')} | ${celda(e.nombre)} | ${e.pisos} (${celda(e.pisosFuente)}) |`);
  } else {
    lineas.push('Ninguna: la maqueta sólo dibuja las construcciones identificadas.');
  }
  const incluidos = new Set(identificados.flatMap(e => e.incluye ?? []));
  const pendientes = (corr.omitidos ?? []).filter(o => !incluidos.has(o.id) || /requiere|pendiente|falta/i.test(o.motivo));
  lineas.push('', '## Pendientes de campo', '');
  for (const o of pendientes) lineas.push(`- \`${o.id}\`: ${o.motivo}`);
  lineas.push('- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.',
    slug==='zacatenco' ? '- Confirmar los horarios de los accesos, los cruces, las rampas y los [enlaces estimados](RUTAS.md).' : '- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.', '');
  await fs.writeFile(path.join(dir, 'MAPA_MOVIL.md'), lineas.join('\n'), 'utf8');
  console.log(`${slug}: MAPA_MOVIL.md (${identificados.length} identificadas, ${sinIdentificar.length} sin identificar, ${pendientes.length} pendientes)`);
}

const pedido = process.argv[2];
if (!pedido) throw new Error('Indica un plantel o «todos».');
for (const slug of pedido === 'todos' ? Object.keys(planteles).filter(s => !planteles[s].propio) : [pedido]) await documentar(slug);
