// Cruza los registros del predio con la maqueta actual sin cambiar la numeración de cada escuela.
// Uso: node generador-planteles/contraste-zonas.mjs [--comprobar]
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {centroide, puntoEnAnillo} from './geometria.mjs';

const leer = async (dir, f) => JSON.parse(await fs.readFile(new URL(dir+f, import.meta.url), 'utf8'));
const planteles = await leer('./','planteles.json');
const salida = new URL('./CONTRASTE_POR_ZONA.md', import.meta.url);
const lineas = ['# Contraste por zona con el mapa móvil', '',
  'Esta tabla acompaña al [registro de revisión](REVISION_50_ZONAS_2026-12-27.md). Se genera con `node generador-planteles/contraste-zonas.mjs` para las escuelas con polígonos o cortes por zona en metros del modelo.',
  '', 'Cada fila conserva la numeración del registro original. Se cuentan los centros de los edificios con tono asignado, los puntos de copa estimados que sobrevivieron al filtrado y la longitud aproximada de las rejas nuevas en metros. Los tonos pueden proceder de muestras anteriores. Se excluyen los árboles de OSM y las piezas ilustrativas del recuento de copas. Un guion indica que no se ha modelado una reja de Zacatenco. Las celdas sin datos conservan su ficha original.', ''];
for (const [slug,p] of Object.entries(planteles)) {
  const dir = '../campus-'+slug+'/';
  const archivo = (await fs.readdir(new URL(dir,import.meta.url))).find(n=>/^zonas(-50)?\.json$/.test(n));
  if (!archivo) continue;
  const {zonas,cortes} = await leer(dir,archivo);
  if (!cortes && !zonas[0].poligonos && !zonas[0].poligono) continue;
  const m = await leer(dir,'maqueta.json');
  const filas = zonas.map(z=>({id:z.id ?? z.zona, tonos:[], copas:0, reja:0}));
  assert.equal(filas.length, 50,slug);
  assert.equal(new Set(filas.map(f=>f.id)).size,50,slug);
  const zona = ([x,z]) => {
    if (cortes) {
      const [c,s] = cortes.eje;
      const u = x*c+z*s, v = (z*c-x*s)*cortes.signoCelda;
      const franja = cortes.franjas.filter(k=>u>=k).length;
      return filas[franja*5+cortes.celdas[franja].filter(k=>v>=k).length];
    }
    const i = zonas.findIndex(q=>(q.poligonos ?? [q.poligono]).some(a=>puntoEnAnillo([x,z],a)));
    return filas[i];
  };
  const fuera = {tonos:[],copas:0,reja:0};
  for (const e of m.edificios) if (e.azotea && !(slug==='ese' && e.id==='edificio-i')) {
    (zona(centroide(e.poligonos[0].exterior)) ?? fuera).tonos.push(e.id);
  }
  for (const a of m.entorno.arbolesObservados) (zona(a) ?? fuera).copas++;
  if (p.rejasZacatenco) for (const [[x,z],[u,v]] of m.entorno.barda.tramos) {
    const l = Math.hypot(u-x,v-z), n = Math.ceil(l);
    for (let j=0;j<n;j++) {
      const k = (j+.5)/n;
      (zona([x+k*(u-x),z+k*(v-z)]) ?? fuera).reja += l/n;
    }
  }
  if (fuera.tonos.length || fuera.copas || fuera.reja) filas.push({...fuera,id:'Borde o fuera de las celdas'});
  assert.equal(filas.reduce((n,f)=>n+f.copas,0),m.entorno.arbolesObservados.length);
  assert(fuera.copas < Math.max(2,m.entorno.arbolesObservados.length*.01),slug+' · revisar marco de las zonas');
  lineas.push('## '+m.unidad.nombre,'','[Zonas]('+dir+archivo+') · [Muestreo]('+dir+'referencia-aerea.json) · [Maqueta]('+dir+'MAPA_MOVIL.md)','',
    '| Zona | Edificios con tono asignado | Copas | Reja (m) |','| --- | --- | ---: | ---: |',
    ...filas.map(f=>'| '+[f.id,f.tonos.join(', ') || '—',f.copas,p.rejasZacatenco ? Math.round(f.reja) : '—'].join(' | ')+' |'),'');
}
const texto = lineas.join('\n');
if (process.argv.includes('--comprobar')) assert.equal((await fs.readFile(salida,'utf8')).replaceAll('\r\n','\n'), texto, 'Regenera CONTRASTE_POR_ZONA.md');
else await fs.writeFile(salida,texto);
console.log('Registros contrastados por zona:',lineas.filter(l=>l.startsWith('## ')).length);
