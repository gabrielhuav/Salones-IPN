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
  const respaldo = osm.fuente.includes('Politécnico Open World'); // extraer-osm-respaldo.mjs: sin Overpass y, por ahora, fuera de la app
  const conPlano = planteles[slug].planoConjunto ? await leer(planteles[slug].planoConjunto) : null;
  const {plano, origen, nombre, glb} = maqueta.unidad;
  const identificados = maqueta.edificios.filter(e => e.identificado);
  const sinIdentificar = maqueta.edificios.filter(e => !e.identificado);
  const fecha = (maqueta.fuentes.osm.base ?? '').slice(0, 10);
  // Textos propios del plantel cuando la frase general no se cumple (p. ej. huellas que no son de OSM).
  const propio = corr.documento ?? {};
  const lineas = [
    `# ${nombre} · mapa móvil`,
    '',
    ...(respaldo ? [
    `${respaldo ? `Los archivos cumplen el contrato de la app para las vistas Mapa, 2D y 3D, pero ${nombre} todavía no está integrado en la app Android ni en el sitio web.` : `La app muestra ${nombre} en las vistas Mapa, 2D y 3D.`} Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).`,
    '',
    '## Fuentes y precisión',
    '',
    respaldo ? `- **Geometría.** ${osm.fuente}. Las superficies con identificador «croquis/…» se colocaron a mano entre las huellas y son aproximadas. Datos de OSM, Google Open Buildings y Microsoft ML Buildings bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json)${conPlano ? ' · [Lectura de la planta oficial](plano-conjunto.json)' : ''} · [Licencia](https://www.openstreetmap.org/copyright).` : `- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del ${fecha}. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).`,
    `- **Identificación.** ${corr.fuente}`,
    ...(maqueta.fuentes.aereaResumen ? [`- **Arbolado.** ${maqueta.fuentes.aereaResumen} La maqueta dibuja ${maqueta.entorno.arbolesObservados.length}. [Datos derivados](referencia-aerea.json).`] : []),
    ...(maqueta.detalleFino ? [`- **Detalle.** ${maqueta.detalleFino.nota} [Piezas y fuente de cada una](detalle-50-zonas.json).`] : []),
    ...(maqueta.fuentes.aerea && !maqueta.fuentes.aereaResumen ? [`- **Imagen aérea.** ${maqueta.fuentes.aerea}. De ahí salen ${maqueta.entorno.arbolesObservados.length} árboles, las manchas de pasto y pavimento y el tono de ${maqueta.edificios.filter(e => e.azotea).length} azoteas. Son estimaciones; la imagen no se guarda. [Datos derivados](referencia-aerea.json).`] : []),
    ...(maqueta.fuentes.aerea ? [] : [`- **Arbolado.** Sin imagen aérea: ${maqueta.entorno.arbolesIlustrativos.length} árboles ilustrativos en las áreas verdes${maqueta.arboles.length ? ` y ${maqueta.arboles.length} de la planta oficial` : ''}. No son un inventario.`]),
    `- **Alturas.** Entrepiso estimado de ${maqueta.alturaPiso} m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.`,
    `- **Georreferencia.** Proyección local equirectangular con origen en ${origen[0]}, ${origen[1]}. ${conPlano ? conPlano.ajuste.resumen : 'El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar.'} La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.`,
    ] : [
    propio.intro ?? (planteles[slug].sinApp || planteles[slug].overture ? `La app Android todavía no incluye ${nombre}. Los archivos ya cumplen el contrato para agregarlo a las vistas Mapa, 2D y 3D. No tiene red peatonal ni galería de reconocimiento. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).` :
    `La app muestra ${nombre} en las vistas Mapa, 2D y 3D. Este plantel no tiene red peatonal ni galería de reconocimiento, así que no ofrece rutas ni cámara. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).`),
    '',
    '## Fuentes y precisión',
    '',
    propio.geometria ? `- **Geometría.** ${propio.geometria}` : maqueta.fuentes.osm.distribucion ? `- **Geometría.** Huellas, superficies, caminos y árboles de ${maqueta.fuentes.osm.distribucion}, que redistribuye OpenStreetMap y añade construcciones detectadas por Microsoft y Google. ${maqueta.fuentes.osm.licencia}. [Extracto](osm.json).` : `- **Geometría.** Huellas, superficies, caminos y árboles de OpenStreetMap, extracto con base del ${fecha}. Datos bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Licencia](https://www.openstreetmap.org/copyright).`,
    `- **Identificación.** ${corr.fuente}`,
    ...(maqueta.fuentes.aereaResumen ? [`- **Vegetación y suelo.** ${maqueta.fuentes.aereaResumen} [Datos derivados](referencia-aerea.json).`] : maqueta.fuentes.aerea ? [`- **Imagen aérea.** ${maqueta.fuentes.aerea}. De ahí salen ${maqueta.entorno.arbolesObservados.length} árboles, las manchas de pasto y pavimento y el tono de ${maqueta.edificios.filter(e => e.azotea).length} azoteas. Son estimaciones; la imagen no se guarda. [Datos derivados](referencia-aerea.json).`] : []),
    `- **Alturas.** Entrepiso estimado de ${maqueta.alturaPiso} m, el mismo que ESCOM. Cada construcción indica de dónde sale su número de niveles.`,
    `- **Georreferencia.** Proyección local equirectangular con origen en ${origen[0]}, ${origen[1]}. El plano y el GLB coinciden con OSM por construcción, por lo que no hay residuos internos que informar. ${propio.exactitud ?? 'La exactitud absoluta depende del trazado de OSM y no se contrastó con imagen ni con medidas de campo.'}`,
    ]),
    ...(maqueta.fuentes.predio ? [`- **Predio.** ${maqueta.fuentes.predio}`] : []),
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
      const extra = [e.incluye ? `Incluye ${e.incluye.join(', ')}.` : '', e.nota ?? ''].filter(Boolean).join(' ');
      lineas.push(`| \`${e.id}\` | ${celda(e.nombre)}${e.aproximado ? ' (aproximado)' : ''} | ${e.osm.map(enlaceOsm).join(' ') || (e.fuenteHuella ? celda(e.fuenteHuella) : 'No trazado; huella aproximada')} | ${e.pisos} | ${celda(e.pisosFuente)}${extra ? (planteles[slug].overture ? '. ' : ' ') + celda(extra) : ''} |`);
    }
  } else {
    lineas.push('Ninguna. Ver la sección siguiente.');
  }
  lineas.push('', '## Construcciones sin identificar', '');
  if (sinIdentificar.length) {
    lineas.push(propio.sinIdentificar ?? `La maqueta dibuja ${sinIdentificar.length} construcciones de OSM sin asignarles un ID del croquis. Su nombre, si lo tiene, es el de OSM${maqueta.entorno?.piezas ? ' o el de la fuente que cita entre paréntesis' : ''}.`, '',
      `| ${propio.sinIdentificar ? 'Huella' : 'OSM'} | Nombre | Niveles |`, '| --- | --- | ---: |');
    for (const e of sinIdentificar) lineas.push(`| ${e.osm.map(enlaceOsm).join(' ')} | ${celda(e.nombre)} | ${e.pisos} (${celda(e.pisosFuente)}) |`);
  } else {
    lineas.push('Ninguna: la maqueta sólo dibuja las construcciones identificadas.');
  }
  const pendientes = corr.omitidos ?? [];
  lineas.push('', '## Pendientes de campo', '');
  for (const o of pendientes) lineas.push(`- \`${o.id}\`: ${o.motivo}`);
  lineas.push('- Confirmar niveles, accesos y la identificación de las construcciones sin nombre.',
    '- Una red peatonal requiere trazar y validar caminos como en ESCOM antes de ofrecer rutas.', '');
  await fs.writeFile(path.join(dir, 'MAPA_MOVIL.md'), lineas.join('\n'), 'utf8');
  console.log(`${slug}: MAPA_MOVIL.md (${identificados.length} identificadas, ${sinIdentificar.length} sin identificar, ${pendientes.length} pendientes)`);
}

const pedido = process.argv[2];
if (!pedido) throw new Error('Indica un plantel o «todos».');
for (const slug of pedido === 'todos' ? Object.keys(planteles).filter(s => !planteles[s].propio) : [pedido]) await documentar(slug);
