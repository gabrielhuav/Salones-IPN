// Vista previa local de docs/ con la misma ruta base que GitHub Pages.
//
//   node sitio-web/construir.mjs
//   node sitio-web/servir.mjs        →  http://127.0.0.1:8793/Salones-IPN/mapas/
//
// Sirve docs/ como https://gabrielhuav.github.io/Salones-IPN/. Sólo lectura.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const puerto = Number(process.env.PORT || 8793);
const base = '/Salones-IPN';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const tipos = {'.html': 'text/html; charset=utf-8', '.json': 'application/json', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8'};

http.createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (rel === '/' || rel === base) { res.writeHead(302, {Location: base + '/'}); res.end(); return; }
    if (!rel.startsWith(base + '/')) { res.writeHead(404); res.end('Fuera del sitio'); return; }
    rel = rel.slice(base.length);
    let archivo = path.resolve(raiz, '.' + rel);
    if (archivo !== raiz && !archivo.startsWith(raiz + path.sep)) { res.writeHead(403); res.end(); return; }
    const info = await fs.stat(archivo);
    if (info.isDirectory()) {
      // GitHub Pages redirige las carpetas sin diagonal final.
      if (!rel.endsWith('/')) { res.writeHead(301, {Location: base + rel + '/'}); res.end(); return; }
      archivo = path.join(archivo, 'index.html');
    }
    const bytes = await fs.readFile(archivo);
    res.writeHead(200, {'Content-Type': tipos[path.extname(archivo)] || 'application/octet-stream'});
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end('No encontrado');
  }
}).listen(puerto, '127.0.0.1', () => console.log(`Vista previa: http://127.0.0.1:${puerto}${base}/mapas/`));
