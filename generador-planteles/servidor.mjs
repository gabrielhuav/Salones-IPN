// Servidor local del generador: sirve el repositorio en 127.0.0.1 y sólo escribe los cuatro archivos exportados y la referencia aérea
// de un plantel registrado en planteles.json. Uso: node generador-planteles/servidor.mjs
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {zonasVisor} from './zonas-visor.mjs';

const puerto = Number(process.env.PORT || 8796);
const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');
const planteles = JSON.parse(await fs.readFile(path.join(aqui, 'planteles.json'), 'utf8'));
const tipos = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css; charset=utf-8'};
const origenes = [`http://127.0.0.1:${puerto}`, `http://localhost:${puerto}`];

function nombreArchivo(slug, archivo) {
  const glb = planteles[slug]?.glb;
  if (!glb) return null;
  return {glb, 'glb-sin-marca': glb.replace(/\.glb$/, '_sin_marca.glb'), plano: 'plano_2d.png', 'plano-sin-marca': 'plano_2d_sin_marca.png', referencia: 'referencia-aerea.json'}[archivo] ?? null;
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${puerto}`);
    if (req.method === 'POST' && url.pathname === '/guardar') {
      if (req.headers.origin && !origenes.includes(req.headers.origin)) { res.writeHead(403); res.end('Origen no permitido'); return; }
      const slug = url.searchParams.get('plantel');
      const nombre = nombreArchivo(slug, url.searchParams.get('archivo'));
      if (!nombre) { res.writeHead(400); res.end('Plantel o archivo no permitido'); return; }
      const partes = [];
      let total = 0;
      for await (const c of req) { total += c.length; if (total > 60e6) throw new Error('Archivo demasiado grande'); partes.push(c); }
      const datos = Buffer.concat(partes);
      const esPng = datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const esGlb = datos.subarray(0, 4).toString('latin1') === 'glTF';
      if (nombre.endsWith('.json')) {
        // Datos derivados de muestreo-aereo.js: JSON con las listas esperadas.
        const r = JSON.parse(datos.toString('utf8'));
        if (!r.azoteas || !['copas', 'pasto', 'pavimento'].every(k => Array.isArray(r[k]))) { res.writeHead(400); res.end('Referencia incompleta'); return; }
      } else if (nombre.endsWith('.png') ? !esPng : !esGlb) { res.writeHead(400); res.end('Contenido inesperado'); return; }
      await fs.writeFile(path.join(raiz, `campus-${slug}`, nombre), datos);
      res.writeHead(200, {'Content-Type': 'application/json'});
      res.end(JSON.stringify({archivo: nombre, bytes: datos.length}));
      return;
    }
    if (req.method !== 'GET') { res.writeHead(405); res.end(); return; }
    if (url.pathname === '/generador-planteles/zonas-visor.json') {
      const slug = url.searchParams.get('plantel');
      if (!Object.hasOwn(planteles, slug)) { res.writeHead(404); res.end('Plantel no registrado'); return; }
      const archivo = path.join(raiz, 'campus-' + slug, 'maqueta.json');
      const catalogo = await zonasVisor(JSON.parse(await fs.readFile(archivo, 'utf8')));
      res.writeHead(200, {'Content-Type': tipos['.json'], 'Cache-Control': 'no-store'});
      res.end(JSON.stringify(catalogo));
      return;
    }
    if (url.pathname === '/') { res.writeHead(302, {Location: '/generador-planteles/index.html'}); res.end(); return; }
    const relativa = decodeURIComponent(url.pathname);
    const ruta = path.resolve(raiz, '.' + relativa);
    if (!ruta.startsWith(raiz + path.sep)) { res.writeHead(403); res.end(); return; }
    const bytes = await fs.readFile(ruta);
    res.writeHead(200, {'Content-Type': tipos[path.extname(ruta)] || 'application/octet-stream', 'Cache-Control': 'no-store'});
    res.end(bytes);
  } catch (e) {
    res.writeHead(404);
    res.end(String(e.message));
  }
}).listen(puerto, '127.0.0.1', () => console.log(`Generador de maquetas: http://127.0.0.1:${puerto}/generador-planteles/index.html`));
