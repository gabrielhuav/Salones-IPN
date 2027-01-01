import {importaciones} from '../carros/empaquetar.mjs';
import fs from 'node:fs/promises';
import {ORIGINAL} from './model-data.js';
import {ZONAS_ESCOM} from './zonas-escom.js';
import {area,centroide,puntoEnAnillo} from '../generador-planteles/geometria.mjs';
import {porCentros,TOTAL} from '../generador-planteles/zonas.mjs';
import {recortesReja} from './recortar-reja.mjs';
import {generarInteriores} from './generar-interiores.mjs';
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const read=p=>fs.readFile(new URL(p,import.meta.url),'utf8');
// Sólo para el visor. Las fichas conservan sus centros y sus cámaras de detalle.
const anillo=ORIGINAL.site.map(([u,v])=>[(u-895)*ORIGINAL.metersPerPixel,(v-390)*ORIGINAL.metersPerPixel]);
const recortes=recortesReja(anillo,JSON.parse(await read('./georreferencia.json')));
const reja='// Generado por build.mjs. Intervalos desde el inicio de cada lado de site, en metros del modelo.\nexport const RECORTES='+JSON.stringify(recortes)+';\n';
await fs.writeFile(new URL('./recortes-reja.js',import.meta.url),reja);
// Se importa después de escribir los recortes: las puertas ocupan los vanos que dejan.
const {accesosEscom}=await import('./generar-accesos.mjs'),{puertas,transporte,metro}=await accesosEscom();
const accesos='// Generado por build.mjs con generar-accesos.mjs. Puertas y Línea 8 del Trolebús, en X/Z del modelo.\nexport const PUERTAS='+JSON.stringify(puertas)+';\nexport const METRO='+JSON.stringify(metro)+';\nexport const TRANSPORTE='+JSON.stringify(transporte)+';\n';
await fs.writeFile(new URL('./accesos-escom.js',import.meta.url),accesos);
const {callesEscom}=await import('./generar-calles.mjs'),{calles,superficies:vecinas,camino,entorno}=await callesEscom();
await fs.writeFile(new URL('./calles-escom.js',import.meta.url),'// Generado por build.mjs con generar-calles.mjs. © colaboradores de OpenStreetMap, ODbL 1.0. Metros del modelo.\nexport const CALLES='+JSON.stringify(calles)+';\nexport const SUPERFICIES='+JSON.stringify(vecinas)+';\n/** Camino a pie al Metro Politécnico y construcciones que lo rodean (Overture Maps: OSM y Microsoft, ODbL; Google Open Buildings, CC BY 4.0). Alturas estimadas. */\nexport const CAMINO='+JSON.stringify(camino)+';\nexport const ENTORNO='+JSON.stringify(entorno)+';\n');
const sectores=porCentros([anillo],ZONAS_ESCOM);
const superficies=sectores.map(z=>z.poligonos.reduce((s,p)=>s+area(p),0));
if(sectores.length!==TOTAL || new Set(sectores.map(z=>z.id)).size!==TOTAL ||
   sectores.some((z,i)=>!superficies[i] || !z.poligonos.some(p=>puntoEnAnillo(z.centro,p))) ||
   Math.abs(superficies.reduce((a,b)=>a+b,0)-area(anillo))>1e-5) throw Error('Sectores de ESCOM incompletos');
const contornos=Object.fromEntries(sectores.map(({id,poligonos},i)=>[id,{
  rotulo:centroide(poligonos[0]).map(n=>+n.toFixed(4)),
  area:Math.round(superficies[i]),poligonos:poligonos.map(p=>p.map(q=>q.map(n=>+n.toFixed(4)))),
}]));
const capa='// Generado por build.mjs a partir de zonas-escom.js y el predio. Sólo para la vista.\nexport const SECTORES='+JSON.stringify(contornos)+';\n';
await fs.writeFile(new URL('./sectores-escom.js',import.meta.url),capa);
await fs.writeFile(new URL('./route-data.js',import.meta.url),'export const ROUTE_GEO='+await read('./georreferencia.json')+';\nexport const BASE_ROUTES='+await read('./rutas.json')+';\n');
const imports={'route-space':uri(await read('./route-space.js')),'route-editor':uri(await read('./route-editor.js')),'route-data':uri(await read('./route-data.js')),'copyright-layout':uri(await read('./copyright-layout.js')),'escom-architecture':uri(await read('./architecture.js')),three:uri(await read('./vendor/three.module.js')),orbit:uri(await read('./vendor/OrbitControls.js')),exporter:uri((await read('./vendor/GLTFExporter.js')).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/,"'texture-utils'")),'texture-utils':uri(await read('./vendor/TextureUtils.js')),'model-data':uri(await read('./model-data.js'))};
await generarInteriores(); // plantas-interiores.js
// Capa de vista (cielo, acabados, lotes, arbolado, autos, remates y personas): módulos propios y add-ons de three r160 con nombres
// planos (vendor/). No entra al GLB ni al plano; el portátil la incrusta igual que el resto para abrirse sin servidor.
const VISTA={'subsuelo-escom':'./subsuelo-escom.js','calles-escom':'./calles-escom.js','trazo-calles':'./trazo-calles.js','vialidades-escom':'./vialidades-escom.js','trafico-escom':'./trafico-escom.js','trafico-visor':'./trafico-visor.js','transporte-visor':'./transporte-visor.js','trenes-metro':'./trenes-metro.js','entorno-metro':'./entorno-metro.js','cic-escom':'./cic-escom.js','efectos':'./efectos.js','efectos-solar':'./efectos-solar.js','lotes-vista':'./lotes-vista.js','acabado-vista':'./acabado-vista.js','vida-vista':'./vida-vista.js','fachadas-vista':'./fachadas-vista.js','gente-vista':'./gente-vista.js','taller-zonas':'./taller-zonas.js','interiores-escom':'./interiores-escom.js','por-dentro':'./por-dentro.js','plantas-interiores':'./plantas-interiores.js','detalle-edificios':'./detalle-edificios.js','detalle-exteriores':'./detalle-exteriores.js','explanada-escom':'./explanada-escom.js','zonas-escom':'./zonas-escom.js','referencia-aerea':'./referencia-aerea.js','sky':'./vendor/Sky.js','post-composer':'./vendor/EffectComposer.js','post-pass':'./vendor/Pass.js','post-shader':'./vendor/ShaderPass.js','post-mask':'./vendor/MaskPass.js','post-render':'./vendor/RenderPass.js','post-gtao':'./vendor/GTAOPass.js','post-bloom':'./vendor/UnrealBloomPass.js','post-output':'./vendor/OutputPass.js','post-smaa':'./vendor/SMAAPass.js','shader-copy':'./vendor/CopyShader.js','shader-gtao':'./vendor/GTAOShader.js','shader-poisson':'./vendor/PoissonDenoiseShader.js','shader-luminosity':'./vendor/LuminosityHighPassShader.js','shader-output':'./vendor/OutputShader.js','shader-smaa':'./vendor/SMAAShader.js','simplex-noise':'./vendor/SimplexNoise.js'};
// Las referencias por zona (referencia-zona-*.js) entran si existen; referencia-aerea.js las importa con nombre plano.
for(const f of await fs.readdir(new URL('./',import.meta.url)))if(/^referencia-zona-\d+\.js$/.test(f))VISTA[f.slice(0,-3)]='./'+f;
for(const [name,file] of Object.entries(VISTA))imports[name]=uri(await read(file));
Object.assign(imports,importaciones(uri));   // carros/: la carpeta independiente con los mil diseños
imports['sectores-escom']=uri(capa);
imports['reja-escom']=uri((await read('./reja-escom.js')).replace("'./recortes-reja.js'","'"+uri(reja)+"'"));
imports['accesos-escom']=uri(accesos);
imports['accesos-ipn']=uri(await read('../generador-planteles/accesos-ipn.js'));
imports['control-zonas']=uri(await read('../generador-planteles/control-zonas.js'));
// Sin servidor el navegador bloquea las texturas locales: se incrustan como data: URI (acabado-vista.js las busca en TEXTURAS_EMBEBIDAS).
const texturas={};for(const f of await fs.readdir(new URL('./texturas/',import.meta.url)))if(f.endsWith('.jpg'))texturas[f.slice(0,-4)]='data:image/jpeg;base64,'+(await fs.readFile(new URL('./texturas/'+f,import.meta.url))).toString('base64');
let html=await read('./index.html');html=html.replace(/<script type="importmap">[\s\S]*?<\/script>/,`<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};</script><script type="importmap">${JSON.stringify({imports})}</script>`).replace('<script type="module" src="./app.js"></script>',`<script type="module">${await read('./app.js')}</script>`);
await fs.writeFile(new URL('./Visor_ESCOM_autonomo.html',import.meta.url),html);await fs.writeFile(new URL('./campus_base.json',import.meta.url),JSON.stringify(ORIGINAL,null,2));
// La versión servida también resuelve la utilidad de exportación en la carpeta local.
const exporter=await read('./vendor/GLTFExporter.js');await fs.writeFile(new URL('./vendor/GLTFExporter.js',import.meta.url),exporter.replace("'./../utils/TextureUtils.js'","'./TextureUtils.js'"));
console.log('Visor autónomo y datos base creados.');
