// Escribe el croquis web (campus-<slug>/mapa.js e index.html) de un plantel que no tiene croquis dibujado a mano:
// las huellas de osm.json con los nombres, siglas y detalles de correspondencia.json, en metros (x al este, y al sur).
// Uso: node generador-planteles/croquis-desde-osm.mjs <slug>
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {proyeccion, abrir, recortarPolilinea} from './geometria.mjs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const leer = async ruta => JSON.parse(await fs.readFile(ruta, 'utf8'));
const planteles = await leer(path.join(aqui, 'planteles.json'));

for (const slug of process.argv.slice(2)) {
  const plantel = planteles[slug], dir = path.join(raiz, `campus-${slug}`);
  const osm = await leer(path.join(dir, 'osm.json')), corr = await leer(path.join(dir, 'correspondencia.json'));
  const c = corr.croquis;
  if (!c) throw new Error(`${slug}: correspondencia.json no tiene la sección «croquis»`);
  const lats = plantel.poligono.map(p => p[0]), lons = plantel.poligono.map(p => p[1]);
  // Origen en la esquina noroeste del predio: el croquis queda en coordenadas positivas.
  const pr = proyeccion([Math.max(...lats), Math.min(...lons)]);
  const m = p => pr.aModelo(p).map(v => Math.round(v * 10) / 10);
  const contorno = plantel.poligono.map(m);
  const porOsm = new Map(osm.elementos.map(e => [e.osm, e]));
  const elementos = [];
  for (const s of corr.superficiesDelCroquis?.lista ?? []) if (s.poligono) {
    elementos.push({id: s.id, nombre: s.nombre, corto: '', tipo: s.tipo === 'plaza' ? 'andador' : s.tipo, altura: 0, detalle: s.nota, poligono: s.poligono.map(m)});
  }
  for (const e of osm.elementos) if (e.etiquetas.amenity === 'parking') {
    elementos.push({id: e.osm.split('/')[1], nombre: 'Estacionamiento ' + e.osm.split('-').pop(), corto: '', tipo: 'estacionamiento', altura: 0, detalle: 'Cajones de la planta de conjunto oficial.', poligono: abrir(e.puntos).map(m)});
  }
  // Andadores principales: el eje de OSM ensanchado a 3 m.
  for (const a of c.andadores ?? []) {
    const eje = a.osm.flatMap(id => recortarPolilinea(porOsm.get(id).puntos.map(m), [contorno], {decimales: 1}))[0];
    const lado = d => eje.map((p, i) => {
      const q = eje[Math.max(0, i - 1)], r = eje[Math.min(eje.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1;
      return [p[0] - (r[1] - q[1]) / l * d, p[1] + (r[0] - q[0]) / l * d].map(v => Math.round(v * 10) / 10);
    });
    elementos.push({id: a.id, nombre: a.nombre, corto: '', tipo: 'andador', altura: 0, detalle: a.detalle, poligono: [...lado(1.5), ...lado(-1.5).reverse()]});
  }
  for (const e of corr.edificios) {
    const huellas = e.osm.map(id => abrir(porOsm.get(id).puntos).map(m));
    const niveles = e.pisos ?? (Number.parseInt(porOsm.get(e.osm[0]).etiquetas['building:levels']) || 2);
    // Un lugar del croquis tiene un solo polígono: en los grupos (palapas, gradas) el resto se dibuja como partes.
    huellas.forEach((poligono, i) => elementos.push({id: i ? `${e.id}-parte-${i + 1}` : e.id, nombre: i ? `${e.nombre} (parte ${i + 1})` : e.nombre,
      corto: i ? '' : e.corto, tipo: 'edificio', altura: Math.round(niveles * 3.4 * 10) / 10, detalle: e.detalle, poligono}));
  }
  for (const r of c.referencias ?? []) {
    const [x, y] = m(r.punto);
    elementos.push({id: r.id, nombre: r.nombre, corto: r.corto, tipo: r.tipo ?? 'referencia', altura: 0, detalle: r.detalle, poligono: [[x - 2.5, y - 2.5], [x + 2.5, y - 2.5], [x + 2.5, y + 2.5], [x - 2.5, y + 2.5]].map(p => p.map(v => Math.round(v * 10) / 10))});
  }
  const mapa = {nombre: plantel.nombre, titulo: plantel.nombre, slug, descripcion: c.descripcion, fuente: c.fuente,
    atribucion: '© colaboradores de OpenStreetMap', urlAtribucion: 'https://www.openstreetmap.org/copyright', contorno, elementos};
  const cuerpo = JSON.stringify(mapa, null, 1).replace(/\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]/g, '[$1, $2]');
  await fs.writeFile(path.join(dir, 'mapa.js'), `// Generado por generador-planteles/croquis-desde-osm.mjs a partir de osm.json y correspondencia.json. No editar a mano.\nwindow.MAPA_IPN = ${cuerpo};\n`, 'utf8');
  await fs.writeFile(path.join(dir, 'index.html'), `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mapa de ${plantel.nombre} · IPN</title>
  <link rel="stylesheet" href="../mapas-ipn/visor.css">
  <script defer src="mapa.js"></script>
  <script defer src="../mapas-ipn/visor.js"></script>
</head>
<body>
  <main id="visor"></main>
</body>
</html>
`, 'utf8');
  console.log(`${slug}: ${elementos.length} lugares en el croquis`);
}
