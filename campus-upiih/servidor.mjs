// Servidor local del visor: sirve el repositorio en 127.0.0.1 y sólo escribe los cuatro archivos exportados.
// Uso: node campus-upiih/servidor.mjs   →   http://127.0.0.1:8797/campus-upiih/
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const puerto = Number(process.env.PORT || 8797), aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.resolve(aqui, '..');
const tipos = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary'};
const permitidos = new Set(['UPIIH_IPN.glb', 'UPIIH_IPN_sin_marca.glb', 'plano_2d.png', 'plano_2d_sin_marca.png']), origenes = [`http://127.0.0.1:${puerto}`, `http://localhost:${puerto}`];
http.createServer(async (pedido, respuesta) => {
  try {
    const url = new URL(pedido.url, origenes[0]);
    if (pedido.method === 'POST') {
      const nombre = url.searchParams.get('archivo');
      if (url.pathname !== '/guardar' || !permitidos.has(nombre) || (pedido.headers.origin && !origenes.includes(pedido.headers.origin))) { respuesta.writeHead(403).end('No permitido'); return; }
      const partes = []; let total = 0;
      for await (const p of pedido) { total += p.length; if (total > 60e6) { respuesta.writeHead(413).end('Demasiado grande'); return; } partes.push(p); }
      await fs.writeFile(path.join(aqui, nombre), Buffer.concat(partes)); respuesta.end('ok'); return;
    }
    let ruta = path.resolve(raiz, '.' + decodeURIComponent(url.pathname));
    if (url.pathname.endsWith('/')) ruta = path.join(ruta, 'index.html');
    if (!ruta.startsWith(raiz + path.sep)) { respuesta.writeHead(403).end(); return; }
    const bytes = await fs.readFile(ruta); respuesta.writeHead(200, {'Content-Type': tipos[path.extname(ruta)] ?? 'application/octet-stream', 'Cache-Control': 'no-store'}).end(bytes);
  } catch { respuesta.writeHead(404).end('No encontrado'); }
}).listen(puerto, '127.0.0.1', () => console.log(`Visor de la UPIIH: http://127.0.0.1:${puerto}/campus-upiih/`));
