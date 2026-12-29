// Une la malla y el registro escrito a mano, y arma el atlas de cada escuela.
//   node revision-100-zonas/registro.mjs ESC               escribe esc/index.html y esc/resumen.json
//   node revision-100-zonas/registro.mjs ESC --comprobar   sólo revisa que todo coincida
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {campus, malla} from './malla.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), ESTADOS = ['visible', 'parcial', 'dudosa', 'sin cobertura'], CAMPOS = ['zona', 'satelite', 'vista_satelite', 'street_view', 'vista_calle', 'observado', 'cambio'];
const csv = t => { const filas = []; let f = [''], q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f[f.length - 1] += c; i++; } else q = false; } else f[f.length - 1] += c; } else if (c === '"') q = true; else if (c === ',') f.push(''); else if (c === '\n') { filas.push(f); f = ['']; } else f[f.length - 1] += c; } return filas; };
const args = process.argv.slice(2), comprobar = args.includes('--comprobar');
for (const cod of args.filter(a => !a.startsWith('--'))) {
  const dir = path.join(AQUI, cod.toLowerCase()), lee = f => readFileSync(path.join(dir, f), 'utf8'), m = malla(cod), c = campus(cod), v = JSON.parse(lee('vistas.json')), [cab, ...filas] = csv(lee('registro.csv')), falla = t => { throw Error(cod + ': ' + t); };
  if (cab.join() !== CAMPOS.join()) falla('columnas del registro');
  if (JSON.stringify(JSON.parse(lee('malla.json')).zonas) !== JSON.stringify(m.zonas)) falla('malla.json no está al día');
  const reg = new Map(filas.map(f => [f[0], Object.fromEntries(CAMPOS.map((k, i) => [k, f[i]]))]));
  if (filas.some(f => f.length !== CAMPOS.length)) falla('una fila tiene columnas de más o de menos');
  if (reg.size !== m.zonas.length || filas.length !== reg.size) falla('el registro debe tener una fila por zona');
  const cuenta = k => Object.fromEntries(ESTADOS.map(e => [e, 0]).map(([e]) => [e, [...reg.values()].filter(r => r[k] === e).length]));
  for (const z of m.zonas) { const r = reg.get(z.id) || falla('falta ' + z.id); for (const k of ['satelite', 'street_view']) if (!ESTADOS.includes(r[k])) falla(z.id + ' estado ' + r[k]);
    if ((r.satelite !== 'sin cobertura') !== !!v.satelite.vistas[r.vista_satelite] || (r.street_view !== 'sin cobertura') !== !!v.calle[r.vista_calle]) falla(z.id + ' estado y vista no concuerdan'); if (!r.observado) falla(z.id + ' sin observación'); }
  // Forma: se añadió, quitó, abrió, movió o rehízo algo. Lo demás sólo cambió de color.
  const FORMA = /añad|se puso la cubierta|se abri|rehi[zc]|se quit|se marc|se dibuj|se retir|se mov|cambió la forma|se cerr|a tierra|se corrigió la forma|rehech|movid|reubic|girad|cambiadas por|ensanchad|rampas|isletas|fachada corregida|en lugar de|banqueta/i, corr = [...reg.values()].filter(r => r.cambio && !/^(Pendiente|Sin cambio)/.test(r.cambio));
  const resumen = {escuela: m.escuela, base: m.base, zonas: m.zonas.length, satelite: cuenta('satelite'), street_view: cuenta('street_view'), corregidas: corr.length, corregidas_forma: corr.filter(r => FORMA.test(r.cambio)).length, corregidas_solo_tono: corr.filter(r => !FORMA.test(r.cambio)).length, pendientes: [...reg.values()].filter(r => r.cambio.includes('Pendiente')).length};
  const datos = m.zonas.map(z => ({...z, poligono: z.poligono.map(p => c.px(p).map(n => +n.toFixed(1))), ...reg.get(z.id)}));
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${m.escuela} · revisión por zonas</title>
<style>body{margin:0;font:15px/1.45 system-ui,sans-serif;color:#26302c;background:#f4f2ec;display:grid;grid-template-columns:minmax(0,1fr) 340px;height:100vh}#m{overflow:auto}svg{display:block;width:100%;min-width:700px}polygon{fill:#fff0;stroke:#0a7f8c;stroke-width:1.5;cursor:pointer}polygon.i{stroke:#b06a00}polygon.p{fill:#c8372d40}polygon:hover,polygon.s{fill:#ffd40066}text{font:600 11px system-ui;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#fff;stroke-width:3px}aside{padding:18px;overflow:auto;background:#fff}h1{font-size:19px;margin:0 0 6px}h2{font-size:17px;margin:18px 0 4px}a{color:#075e78}select{font:inherit;width:100%;padding:6px}dt{font-weight:600;margin-top:8px}dd{margin:0}@media(max-width:800px){body{grid-template-columns:1fr;grid-template-rows:58vh auto;height:auto}}</style>
<div id="m"><svg viewBox="0 0 ${c.ancho} ${c.alto}"><image href="../../${c.carpeta}/plano_2d.png" width="${c.ancho}" height="${c.alto}"/><g id="g"></g></svg></div>
<aside><h1>${m.escuela} · ${m.zonas.length} zonas</h1><p>Toca una zona para ver qué se observó. En rojo, lo que falta confirmar. Para pedir un cambio, di su código.</p><select id="f" aria-label="Filtro"><option value="">Todas</option><option value="p">Con pendiente</option><option value="c">Vistas en Street View</option></select><div id="d"></div></aside>
<script>const Z=${JSON.stringify(datos)},V=${JSON.stringify(v)},N='http://www.w3.org/2000/svg',g=document.getElementById('g'),d=document.getElementById('d'),f=document.getElementById('f');
const e=(t,a,p)=>{const n=document.createElementNS(N,t);for(const k in a)n.setAttribute(k,a[k]);p.append(n);return n},h=(t,x,p)=>{const n=document.createElement(t);n.textContent=x;p.append(n);return n};
function ver(z){location.hash=z.id;for(const p of g.querySelectorAll('polygon'))p.classList.toggle('s',p.dataset.id===z.id);d.replaceChildren();h('h2',z.id+(z.lugar?' · '+z.lugar:''),d);const l=h('dl','',d),q=(a,b)=>{h('dt',a,l);return h('dd',b,l)};q('Se observó',z.observado);if(z.cambio)q('En el modelo',z.cambio);q('Satélite',z.satelite+' ('+z.vista_satelite+')');q('Street View',z.street_view+(z.vista_calle?' ('+z.vista_calle+', '+V.calle[z.vista_calle].fecha+')':''));q('Superficie',z.m2+' m²');
const a=(t,u)=>{const n=h('a',t,h('p','',d));n.href=u;n.target='_blank';n.rel='noopener'};a('Abrir el satélite de Google Maps','https://www.google.com/maps/@'+z.lat+','+z.lon+',61m/data=!3m1!1e3');const c=V.calle[z.vista_calle];if(c)a('Abrir la vista de calle','https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+c.punto+'&heading='+c.rumbo)}
function pinta(){g.replaceChildren();for(const z of Z){const pe=z.cambio.includes('Pendiente');if(f.value==='p'&&!pe||f.value==='c'&&z.street_view==='sin cobertura')continue;const p=e('polygon',{points:z.poligono.map(q=>q.join()).join(' '),class:(z.lugar?'i ':'')+(pe?'p':''),'data-id':z.id},g);p.onclick=()=>ver(z);const n=z.poligono.length,t=e('text',{x:z.poligono.reduce((s,q)=>s+q[0]/n,0),y:z.poligono.reduce((s,q)=>s+q[1]/n,0)+4},g);t.textContent=z.id.slice(4)}}
f.onchange=pinta;pinta();ver(Z.find(z=>z.id===location.hash.slice(1))||Z.find(z=>z.lugar)||Z[0]);</script></html>
`;
  const salida = {'resumen.json': JSON.stringify(resumen, null, 2) + '\n', 'index.html': html};
  for (const [n, t] of Object.entries(salida)) if (comprobar) { if (lee(n) !== t) falla(n + ' no está al día'); } else writeFileSync(path.join(dir, n), t);
  console.log(cod, comprobar ? 'correcto' : 'escrito', JSON.stringify(resumen));
}
