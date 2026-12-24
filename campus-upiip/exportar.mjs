// Exporta UPIIP_Palenque_IPN.glb, plano_2d.png y sus variantes sin marca con un navegador sin ventana.
// Uso: node campus-upiip/exportar.mjs   (necesita Playwright; CHROMIUM apunta a un navegador si no usa el suyo).
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {servir} from './servidor.mjs';
const {chromium} = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH + '/' : import.meta.url)('playwright');
const s = await servir(5189), b = await chromium.launch({executablePath: process.env.CHROMIUM || undefined, args: ['--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--headless=new']});
try {
  const p = await b.newPage({viewport: {width: 500, height: 320}}); p.setDefaultTimeout(240000);
  await p.goto('http://127.0.0.1:5189/campus-upiip/'); await p.waitForFunction(() => window.upiip?.listo); await p.evaluate(() => upiip.pausar(true));
  for (const [archivo, f, marca] of [['plano_2d.png', 'planoPng', true], ['plano_2d_sin_marca.png', 'planoPng', false], ['UPIIP_Palenque_IPN.glb', 'glb', true], ['UPIIP_Palenque_IPN_sin_marca.glb', 'glb', false]]) {
    const d = await p.evaluate(async ([g, m]) => { const u = new Uint8Array(await (await upiip[g](m)).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); }, [f, marca]);
    const bytes = Buffer.from(d, 'base64'); await fs.writeFile(new URL(archivo, import.meta.url), bytes); console.log(archivo, (bytes.length / 1e6).toFixed(2), 'MB');
  }
} finally { await b.close(); s.close(); }
