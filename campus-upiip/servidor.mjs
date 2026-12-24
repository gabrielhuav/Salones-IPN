// Servidor local mínimo para el visor sin construir: node campus-upiip/servidor.mjs  →  http://127.0.0.1:5188/campus-upiip/
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.css': 'text/css'};
export const servir = (puerto = 5188) => new Promise(ok => {
  const s = http.createServer(async (q, r) => {
    let ruta = path.normalize(path.join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (ruta !== raiz && !ruta.startsWith(raiz + path.sep)) { r.writeHead(403).end(); return; }
    if (q.url.split('?')[0].endsWith('/')) ruta = path.join(ruta, 'index.html');
    try { const b = await fs.readFile(ruta); r.writeHead(200, {'content-type': TIPOS[path.extname(ruta)] ?? 'application/octet-stream', 'cache-control': 'no-store'}).end(b); } catch { r.writeHead(404).end('No existe'); }
  }).listen(puerto, '127.0.0.1', () => ok(s));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { await servir(); console.log('http://127.0.0.1:5188/campus-upiip/'); }
