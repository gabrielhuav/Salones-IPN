// Cada escuela proporciona sus polígonos en las coordenadas de su croquis.
(() => {
  'use strict';
  const mapa = window.MAPA_IPN;
  // Los mapas del IPN, para cambiar de plantel desde cualquiera. Rutas de la copia local; sitio-web/construir.mjs
  // las cambia por las del sitio publicado. El último campo es el slug del modelo 3D (Visor_planteles_autonomo.html).
  const PLANTELES_IPN = [
    ['CICS Milpa Alta', '../campus-cics-milpa-alta/index.html', 'cics-milpa-alta'],
    ['ESCOM', '../campus-escom/Visor_ESCOM_autonomo.html', ''],
    ['ESCA Tepepan', '../campus-esca-tepepan/index.html', 'esca-tepepan'],
    ['ESIA Tecamachalco', '../campus-esia-tecamachalco/index.html', 'esia-tecamachalco'],
    ['ESIME Azcapotzalco', '../campus-esime-azcapotzalco/index.html', 'esime-azcapotzalco'],
    ['ESIME Culhuacán', '../campus-esime-culhuacan/index.html', 'esime-culhuacan'],
    ['ESIME Ticomán', '../campus-esime-ticoman/index.html', 'esime-ticoman'],
    ['ESIME Zacatenco', '../campus-esime-zacatenco/index.html', 'esime-zacatenco'],
    ['ESIA Ticomán', '../campus-esia-ticoman/index.html', 'esia-ticoman'],
    ['EST', '../campus-est/index.html', 'est'],
    ['ENMyH', '../campus-enmyh/index.html', 'enmyh'],
    ['ENBA', '../campus-enba/index.html', 'enba'],
    ['UPIBI', '../campus-upibi/index.html', 'upibi'],
    ['UPIICSA', '../campus-upiicsa/index.html', 'upiicsa'],
    ['UPIITA', '../campus-upiita/index.html', 'upiita'],
    ['UPIIG Guanajuato', '../campus-upiig/index.html', 'upiig'],
    ['UPIIT Tlaxcala (3D)', '../campus-upiit/Visor_UPIIT_autonomo.html', ''],
    ['UPIIH', '../campus-upiih/Visor_UPIIH_autonomo.html', ''],
    ['UPIIP Palenque (3D)', '../campus-upiip/Visor_UPIIP_autonomo.html', ''],
    ['UPIIZ', '../campus-upiiz/index.html', 'upiiz'],
    ['ENCB Santo Tomás', '../campus-encb-santo-tomas/index.html', 'encb-santo-tomas'],
    ['ESCA Santo Tomás', '../campus-esca-santo-tomas/index.html', 'esca-santo-tomas'],
    ['ESE', '../campus-ese/index.html', 'ese'],
    ['ESEO', '../campus-eseo/index.html', 'eseo'],
    ['ESM', '../campus-esm/index.html', 'esm'],
    ['CICS Santo Tomás', '../campus-cics-santo-tomas/index.html', 'cics-santo-tomas'],
    ['ENCB Zacatenco', '../campus-encb-zacatenco/index.html', 'encb-zacatenco'],
    ['ESFM', '../campus-esfm/index.html', 'esfm'],
    ['ESIA Zacatenco', '../campus-esia-zacatenco/index.html', 'esia-zacatenco'],
    ['ESIQIE', '../campus-esiqie/index.html', 'esiqie'],
    ['ESIT', '../campus-esit/index.html', 'esit'],
    ['UPIEM', '../campus-upiem/index.html', 'upiem'],
  ];
  // Un plantel que todavía no está en la lista publicada se añade a sí mismo, con su modelo 3D si ya lo tiene.
  if (mapa.slug && !PLANTELES_IPN.some(([nombre]) => nombre === mapa.nombre)) PLANTELES_IPN.push([mapa.nombre, 'index.html', mapa.slug]);
  const MODELOS_3D = '../generador-planteles/Visor_planteles_autonomo.html';
  const principal = document.getElementById('visor');
  principal.innerHTML = `
    <header><p class="navegacion"><a href="../mapas-ipn/index.html">Mapas del IPN</a><label>Cambiar de plantel <select id="cambiarPlantel"></select></label><a id="modelo3d">Ver en 3D</a></p><h1></h1><p class="introduccion"></p></header>
    <section class="mesa"><div class="lamina">
      <div class="controles" aria-label="Vista del mapa">
        <button id="planta" aria-pressed="true">Planta</button>
        <button id="relieve" aria-pressed="false">Relieve</button>
        <span></span><button id="menos" aria-label="Alejar">−</button>
        <button id="mas" aria-label="Acercar">+</button><button id="encajar">Vista completa</button>
      </div>
      <svg id="plano" role="img" aria-label="Croquis del plantel"></svg>
      <p class="marca-copyright">copyright @gabrielhuav</p>
    </div><aside><label for="lugar">Lugares del plantel</label>
      <select id="lugar"></select><div aria-live="polite"><h2 id="nombre"></h2>
      <p id="detalle"></p></div><a id="fuente">Consultar la fuente</a></aside></section>`;
  const porId = id => document.getElementById(id);
  const actual = PLANTELES_IPN.find(([nombre]) => nombre === mapa.nombre);
  for (const [nombre, ruta] of PLANTELES_IPN) porId('cambiarPlantel').add(new Option(nombre, ruta, false, nombre === mapa.nombre));
  porId('cambiarPlantel').onchange = evento => { location.href = evento.target.value; };
  if (actual && actual[2]) porId('modelo3d').href = MODELOS_3D + '?plantel=' + actual[2]; else porId('modelo3d').remove();
  principal.querySelector('h1').textContent = mapa.nombre;
  principal.querySelector('.introduccion').textContent = mapa.descripcion;
  porId('fuente').href = mapa.fuente;
  if (mapa.atribucion && mapa.urlAtribucion) {
    const atribucion = document.createElement('a');
    atribucion.href = mapa.urlAtribucion;
    atribucion.textContent = mapa.atribucion;
    porId('fuente').after(document.createElement('br'), atribucion);
  }
  const svg = porId('plano');
  const lista = porId('lugar');
  const elementos = mapa.elementos;
  const tipos = {edificio:'Edificio', acceso:'Acceso', andador:'Andador', jardin:'Área verde',
    estacionamiento:'Estacionamiento', referencia:'Referencia'};
  lista.add(new Option('Elegir un lugar…', ''));
  const ordenados = [...elementos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', {numeric:true}));
  for (const item of ordenados) lista.add(new Option(item.nombre, item.id));
  let relieve = false;
  let aumento = 1;
  let centro;
  let limites;
  const proyectar = ([x, y], h = 0) => relieve ? [x - y * .48, y * .64 + x * .13 - h] : [x, y];
  function nodo(tipo, atributos) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tipo);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    return el;
  }
  function ancla(e) {
    if (e.etiqueta) return e.etiqueta;
    return [0, 1].map(i => e.poligono.reduce((s, p) => s + p[i], 0) / e.poligono.length);
  }
  function encuadrar() {
    const [x, y, ancho, alto] = limites;
    const w = ancho / aumento, h = alto / aumento;
    const [cx, cy] = centro || [x + ancho / 2, y + alto / 2];
    svg.setAttribute('viewBox', [cx - w / 2, cy - h / 2, w, h].join(' '));
    porId('menos').disabled = aumento <= 1;
    porId('mas').disabled = aumento >= 5;
  }
  function dibujar() {
    svg.replaceChildren();
    const todos = [];
    const rotulos = [];
    if (mapa.contorno) {
      const marco = mapa.contorno.map(p => proyectar(p));
      todos.push(...marco);
      svg.append(nodo('polygon', {points:marco.join(' '),fill:'#edeada',stroke:'#bbb6a5'}));
    }
    const frente = e => Math.max(...e.poligono.map(p => proyectar(p)[1]));
    const capas = {jardin:0, estacionamiento:1, andador:2, referencia:3, acceso:4, edificio:5};
    const capa = e => e.altura > 0 ? 6 : capas[e.tipo];
    const orden = [...elementos].sort((a,b) => capa(a) - capa(b) || frente(a) - frente(b));
    for (const e of orden) {
      const base = e.poligono.map(p => proyectar(p));
      const techo = e.poligono.map(p => proyectar(p, e.altura || 0));
      todos.push(...base, ...techo);
      const g = nodo('g', {'data-id':e.id, class:'lugar ' + e.tipo + (lista.value === e.id ? ' activo' : '')});
      const title = nodo('title', {});
      title.textContent = e.nombre;
      g.append(title);
      if (relieve && e.altura) {
        const lados = base.map((p,i) => {
          const j = (i + 1) % base.length;
          return {puntos:[p,base[j],techo[j],techo[i]], fondo:(p[1]+base[j][1])/2};
        }).sort((a,b) => a.fondo - b.fondo);
        for (const l of lados) g.append(nodo('polygon', {points:l.puntos.join(' '),class:'lado'}));
      }
      g.append(nodo('polygon', {points:techo.join(' ')}));
      svg.append(g);
      if (e.corto && (e.tipo === 'edificio' || e.id === lista.value || e.tipo === 'acceso')) {
        const [x,y] = proyectar(ancla(e), e.altura || 0);
        const texto = nodo('text', {x,y,'text-anchor':'middle','dominant-baseline':'middle'});
        texto.textContent = e.corto;
        rotulos.push(texto);
      }
    }
    const xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;
    const pad = Math.max(w,h)*.045;
    limites = [x-pad,y-pad,w+pad*2,h+pad*2];
    const etiquetas = nodo('g', {class:'etiquetas','font-size':Math.max(w,h)*.019});
    etiquetas.append(...rotulos);
    svg.append(etiquetas);
    encuadrar();
  }
  function seleccionar(id) {
    const e = elementos.find(item => item.id === id);
    lista.value = e ? e.id : '';
    porId('nombre').textContent = e ? e.nombre : 'Vista general';
    porId('detalle').textContent = e ? (e.detalle || tipos[e.tipo]) : 'Selecciona un lugar en el plano o en la lista.';
    centro = e && aumento > 1 ? proyectar(ancla(e), e.altura || 0) : undefined;
    dibujar();
  }
  svg.addEventListener('click', ev => {
    const item = ev.target.closest('[data-id]');
    if (item) seleccionar(item.getAttribute('data-id'));
  });
  lista.onchange = () => seleccionar(lista.value);
  for (const id of ['planta','relieve']) porId(id).onclick = () => {
    relieve = id === 'relieve';
    porId('planta').setAttribute('aria-pressed', String(!relieve));
    porId('relieve').setAttribute('aria-pressed', String(relieve));
    seleccionar(lista.value);
  };
  function zoom(factor) {
    aumento = Math.max(1, Math.min(5, aumento*factor));
    const e = elementos.find(item => item.id === lista.value);
    if (e) centro = proyectar(ancla(e), e.altura || 0);
    if (aumento === 1) centro = undefined;
    encuadrar();
  }
  porId('mas').onclick = () => zoom(1.5);
  porId('menos').onclick = () => zoom(1/1.5);
  porId('encajar').onclick = () => {aumento = 1; seleccionar('');};
  seleccionar('');
})();
