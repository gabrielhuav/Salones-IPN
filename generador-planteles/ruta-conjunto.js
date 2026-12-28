// Representación en pantalla de la misma ruta que usan el croquis y Android.
// No se añaden objetos al mundo que se exporta a GLB y PNG.
(() => {
  const panel = document.getElementById('panelRuta');
  const datos = window.RUTAS_IPN;
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg',tag);
  const capa = svg('svg');
  capa.id = 'trazoRuta';
  capa.setAttribute('aria-hidden','true');
  capa.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  document.getElementById('aviso').before(capa);
  const borde = svg('path'), linea = svg('path'), salida = svg('circle'), llegada = svg('circle');
  for (const p of [borde,linea]) {
    p.setAttribute('fill','none');
    p.setAttribute('stroke',p===linea?'#0057ad':'white');
    p.setAttribute('stroke-width',p===linea?4:8);
    p.setAttribute('stroke-linecap','round');
    p.setAttribute('stroke-linejoin','round');
  }
  for (const c of [salida,llegada]) {
    c.setAttribute('r',6);
    c.setAttribute('fill',c===salida?'#007455':'#86113c');
    c.setAttribute('stroke','white');
    c.setAttribute('stroke-width',2);
  }
  panel.innerHTML = `<details><summary style="cursor:pointer;font-weight:bold;color:#741d3c;padding:.45rem 0">Ruta peatonal</summary>
    <label>Origen<select id="origen3d"></select></label>
    <label>Destino<select id="destino3d"></select></label>
    <div style="display:flex;gap:.3rem"><button type="button" id="trazar3d">Trazar ruta</button><button type="button" id="quitar3d">Limpiar</button></div>
    <p aria-live="polite" style="font-size:.9em"></p>
    <small>Ruta orientativa entre accesos o andadores próximos. Confirma en sitio los portones abiertos y los cruces habilitados.</small></details>`;
  const $ = id => document.getElementById(id);
  const desde = $('origen3d'), hasta = $('destino3d'), mensaje = panel.querySelector('p');
  for (const d of [...datos.destinos].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))) {
    desde.add(new Option(d.nombre,d.id));
    hasta.add(new Option(d.nombre,d.id));
  }
  let ruta;
  function dibujar(camara) {
    if (!ruta) return;
    const {clientWidth:w,clientHeight:h} = capa;
    const puntos = ruta.nodos.map(({x,z})=>camara.position.clone().set(x,.85,z).applyMatrix4(camara.matrixWorldInverse));
    const proyectar = p=>{
      const v=p.clone().applyMatrix4(camara.projectionMatrix);
      return [w*(v.x+1)/2,h*(1-v.y)/2];
    };
    let d='';
    for(let i=1;i<puntos.length;i++) {
      let a=puntos[i-1], b=puntos[i];
      const da=-camara.near-a.z, db=-camara.near-b.z;
      if(da<0 && db<0)continue;
      if(da<0)a=a.clone().lerp(b,da/(da-db));
      if(db<0)b=b.clone().lerp(a,db/(db-da));
      d+='M'+proyectar(a)+'L'+proyectar(b);
    }
    for(const p of [borde,linea])p.setAttribute('d',d);
    for(const [c,p] of [[salida,puntos[0]],[llegada,puntos.at(-1)]]) {
      c.style.display=p.z > -camara.near ? 'none' : '';
      const [x,y]=proyectar(p);
      c.setAttribute('cx',x);c.setAttribute('cy',y);
    }
  }
  function guardarURL() {
    const url=new URL(location.href);
    for(const [k,v] of [['origen',desde.value],['destino',hasta.value]]) {
      if(ruta)url.searchParams.set(k,v);
      else url.searchParams.delete(k);
    }
    try { history.replaceState(null,'',url); } catch { /* archivo local */ }
    const croquis = $('croquis');
    if(croquis && window.generador.plantel==='zacatenco') {
      const destino = new URL(croquis.href);
      destino.search = ruta ? new URLSearchParams({origen:desde.value,destino:hasta.value}) : '';
      croquis.href=destino;
    }
  }
  function limpiar() {
    ruta=null;
    capa.replaceChildren();
    mensaje.textContent='';
    guardarURL();
  }
  function trazar() {
    limpiar();
    if(desde.value===hasta.value) {mensaje.textContent='Elige dos lugares diferentes.'; return;}
    ruta=window.rutaPeatonal(datos,desde.value,hasta.value);
    if(!ruta) {mensaje.textContent='No hay un recorrido disponible entre esos lugares.';return;}
    const cruces=ruta.aristas.filter((a,i,t)=>a.cruce && a.cruce!==t[i-1]?.cruce).map(a=>a.cruce);
    mensaje.textContent='≈ '+Math.round(ruta.metros).toLocaleString('es-MX')+' m.'+
      (cruces.length?' Cruces por '+cruces.join(', ')+'.':'');
    window.generador.seleccionarZona('');
    capa.replaceChildren(borde,linea,salida,llegada);
    window.generador.enfocar(ruta.nodos.map(n=>[n.x,n.z]));
    guardarURL();
  }
  $('trazar3d').onclick=trazar;
  $('quitar3d').onclick=()=>{limpiar();window.generador.ver3d();};
  desde.onchange=hasta.onchange=limpiar;
  window.addEventListener('vistacambiada',e=>dibujar(e.detail.camara));
  window.addEventListener('plantelcargado',e=>{
    panel.hidden=e.detail.slug!=='zacatenco';
    const params=new URLSearchParams(location.search);
    limpiar();
    if(panel.hidden)return;
    desde.value=params.get('origen') || 'escom';
    hasta.value=params.get('destino') || 'direccion-general';
    if(params.has('origen') && params.has('destino') && desde.value && hasta.value) {
      panel.querySelector('details').open=true;
      trazar();
    }
  });
})();
