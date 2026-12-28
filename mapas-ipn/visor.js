// Cada escuela proporciona sus polígonos en las coordenadas de su croquis.
(() => {
  'use strict';
  const mapa = window.MAPA_IPN;
  // Los mapas del IPN, para cambiar de plantel desde cualquiera. Rutas de la copia local; sitio-web/construir.mjs
  // las cambia por las del sitio publicado. El último campo es el slug del modelo 3D (Visor_planteles_autonomo.html).
  const PLANTELES_IPN = [
    ['Zacatenco · Plano general', '../campus-zacatenco/index.html', 'zacatenco'],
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
    ['UPIIT Tlaxcala', '../campus-upiit/Visor_UPIIT_autonomo.html', ''],
    ['UPIIH Hidalgo', '../campus-upiih/Visor_UPIIH_autonomo.html', ''],
    ['UPIIP Palenque', '../campus-upiip/Visor_UPIIP_autonomo.html', ''],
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
  const corresponde = ([nombre,, slug]) => mapa.slug ? slug === mapa.slug : nombre === mapa.nombre;
  if (mapa.slug && !PLANTELES_IPN.some(corresponde)) PLANTELES_IPN.push([mapa.nombre, 'index.html', mapa.slug]);
  PLANTELES_IPN.sort(([a], [b]) => a.localeCompare(b, 'es'));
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
  const actual = PLANTELES_IPN.find(corresponde);
  const general = PLANTELES_IPN.find(([,, slug]) => slug === 'zacatenco');
  // Los ocho destinos del plano general usan el ID de la escuela. ESCOM tiene visor propio, sin slug de maqueta.
  const croquisZacatenco = ['encb-zacatenco', 'esia-zacatenco', 'esime-zacatenco', 'esfm', 'esiqie', 'esit', 'upiem'];
  const escuelas = new Map(PLANTELES_IPN
    .filter(([nombre,, slug]) => nombre === 'ESCOM' || croquisZacatenco.includes(slug))
    .map(([nombre, ruta, slug]) => [slug || 'escom', {nombre, ruta}]));
  for (const entrada of PLANTELES_IPN) porId('cambiarPlantel').add(new Option(entrada[0], entrada[1], false, entrada === actual));
  porId('cambiarPlantel').onchange = evento => { location.href = evento.target.value; };
  if (escuelas.has(actual?.[2])) {
    const enlace = document.createElement('a');
    enlace.href = general[1];
    enlace.textContent = 'Ver todo Zacatenco';
    porId('modelo3d').before(enlace);
  }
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
  const soloPlantel = document.createElement('a');
  if (actual === general) {
    soloPlantel.id = 'soloPlantel';
    porId('nombre').before(soloPlantel);
    const leyenda = document.createElement('p');
    leyenda.className = 'leyenda-rejas';
    leyenda.textContent = 'Rejas de trazo aproximado';
    porId('fuente').before(leyenda);
    const transporte = document.createElement('p');
    transporte.className = 'leyenda-transporte';
    transporte.textContent = 'Trolebús Línea 8 y sus paradas; en amarillo, Metro Politécnico';
    porId('fuente').before(transporte);
  }
  const elementos = mapa.elementos;
  const zoomMaximo = mapa.fondo ? 20 : 5;
  const tipos = {edificio:'Edificio', acceso:'Acceso', andador:'Andador', jardin:'Área verde',
    estacionamiento:'Estacionamiento', referencia:'Referencia', cancha:'Cancha', calle:'Calle'};
  lista.add(new Option('Elegir un lugar…', ''));
  const ordenados = [...elementos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', {numeric:true}));
  for (const item of ordenados) lista.add(new Option(item.nombre, item.id));
  let relieve = false;
  let aumento = 1;
  let centro;
  let limites;
  let tamanoRotulos;
  const red = actual === general && window.RUTAS_IPN?.unidad === 'zacatenco' ? window.RUTAS_IPN : null;
  let ruta;
  let rutaCentrada = false;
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
  function puntosRuta() {
    return ruta.nodos.map(({x,z}) => proyectar([x - red.plano.xMin, z - red.plano.zMin]));
  }
  function dibujarRuta() {
    const puntos = puntosRuta();
    const grupo = nodo('g', {class:'trayecto', 'pointer-events':'none', 'aria-hidden':'true'});
    for (const clase of ['halo','camino']) {
      grupo.append(nodo('polyline', {class:clase, points:puntos.join(' ')}));
    }
    ruta.aristas.forEach(({cruce}, i) => {
      if (cruce) grupo.append(nodo('polyline', {class:'cruce', points:[puntos[i],puntos[i+1]].join(' ')}));
    });
    [puntos[0], puntos.at(-1)].forEach(([x,y], i) => {
      const marca = nodo('g', {transform:'translate('+x+' '+y+')'});
      const pin = nodo('g', {class:i ? 'pin fin' : 'pin'});
      pin.append(nodo('path', {d:'M0,0 L-9,-11 A12,12 0 1 1 9,-11 Z'}));
      const letra = nodo('text', {x:0,y:-14,'text-anchor':'middle'});
      letra.textContent = i ? 'B' : 'A';
      pin.append(letra);
      marca.append(pin);
      grupo.append(marca);
    });
    svg.append(grupo);
  }
  function encuadrar() {
    const [x, y, ancho, alto] = limites;
    if (ruta && rutaCentrada) {
      // El encuadre cambia al girar el teléfono o pasar a relieve. Dejar espacio para ambos pines.
      const puntos = puntosRuta();
      for (const id of [porId('origen').value, porId('destino').value]) {
        const lugar = elementos.find(e => e.id === id);
        if (lugar) puntos.push(proyectar(ancla(lugar), lugar.altura || 0));
      }
      const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const base = Math.min(svg.clientWidth / ancho, svg.clientHeight / alto);
      const escala = Math.min((svg.clientWidth-88) / (x1-x0 || 1), (svg.clientHeight-88) / (y1-y0 || 1));
      aumento = Math.max(1, Math.min(zoomMaximo, escala / base));
      centro = [(x0+x1)/2, (y0+y1)/2];
    }
    const w = ancho / aumento, h = alto / aumento;
    const [cx, cy] = centro || [x + ancho / 2, y + alto / 2];
    svg.setAttribute('viewBox', [cx - w / 2, cy - h / 2, w, h].join(' '));
    if (mapa.fondo) {
      svg.classList.toggle('ampliado', aumento > 1);
      // Mantener la lectura al alejar y revelar más nombres al acercar.
      // El desplazamiento no cambia la escala ni las colisiones entre rótulos.
      const unidadesPorPixel = 1 / svg.getScreenCTM().a;
      if (ruta) for (const pin of svg.querySelectorAll('.pin')) pin.setAttribute('transform', 'scale('+unidadesPorPixel+')');
      const grupo = svg.querySelector('.etiquetas');
      const tamano = Math.max(10.5 * unidadesPorPixel, Math.min(tamanoRotulos, 18 * unidadesPorPixel));
      if (grupo.dataset.tamano !== String(tamano)) {
        grupo.dataset.tamano = tamano;
        grupo.setAttribute('font-size', tamano);
        const pines = new Map();
        if (ruta) {
          const puntos = puntosRuta();
          pines.set(porId('origen').value, puntos[0]);
          pines.set(porId('destino').value, puntos.at(-1));
        }
        const prioridad = id => {
          if (id === lista.value || pines.has(id)) return 0;
          if (escuelas.has(id) || ['direccion-general','cenac','dae'].includes(id)) return 1;
          return id === 'secretaria-academica' ? 2 : 3;
        };
        const textos = [...grupo.children].sort((a,b)=>prioridad(a.dataset.lugar)-prioridad(b.dataset.lugar));
        const margen = tamano * .4, ocupados = [];
        for (const texto of textos) {
          const pin = pines.get(texto.dataset.lugar);
          if (pin) {
            const [x,y] = pin;
            texto.removeAttribute('dy');
            const b = texto.getBBox(), u = unidadesPorPixel;
            if (b.x < x+15*u && b.x+b.width > x-15*u && b.y < y+4*u && b.y+b.height > y-33*u)
              texto.setAttribute('dy', y-33*u-b.y-b.height);
          }
          const caja = texto.getBBox();
          const choca = ocupados.some(b => caja.x < b.x+b.width+margen && caja.x+caja.width+margen > b.x &&
              caja.y < b.y+b.height+margen && caja.y+caja.height+margen > b.y);
          texto.style.visibility = choca ? 'hidden' : 'visible';
          if (!choca) ocupados.push(caja);
        }
      }
    }
    porId('menos').disabled = aumento <= 1;
    porId('mas').disabled = aumento >= zoomMaximo;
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
    // El contexto es sólo visual. El contorno y los destinos definen el encuadre.
    if (mapa.fondo) {
      const fondo = nodo('g', {class:'fondo', 'pointer-events':'none', 'aria-hidden':'true'});
      for (const {tipo, poligono, texto, encuadre} of mapa.fondo) {
        const puntos = poligono.map(p => proyectar(p));
        fondo.append(nodo('polygon', {class:tipo, points:puntos.join(' ')}));
        if (encuadre) todos.push(...puntos);
        if (texto) {
          const [x, y] = [0, 1].map(i => puntos.reduce((s, p) => s + p[i], 0) / puntos.length);
          const rotulo = nodo('text', {x, y, class:'rotulo-contexto', 'text-anchor':'middle', 'dominant-baseline':'middle'});
          rotulo.textContent = texto;
          fondo.append(rotulo);
        }
      }
      svg.append(fondo);
    }
    const frente = e => Math.max(...e.poligono.map(p => proyectar(p)[1]));
    const capas = {jardin:0, estacionamiento:1, calle:1, andador:2, cancha:2, referencia:3, acceso:4, edificio:5};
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
        if (mapa.fondo) texto.dataset.lugar = e.id;
        texto.textContent = e.corto;
        rotulos.push(texto);
      }
    }
    const xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs)-x, h = Math.max(...ys)-y;
    const pad = Math.max(w,h)*.045;
    limites = [x-pad,y-pad,w+pad*2,h+pad*2];
    tamanoRotulos = Math.max(w,h)*.019 / (mapa.escalaRotulos || 1);
    const etiquetas = nodo('g', {class:'etiquetas','font-size':tamanoRotulos});
    etiquetas.append(...rotulos);
    svg.append(etiquetas);
    if (ruta) dibujarRuta();
    encuadrar();
  }
  function seleccionar(id, centrar = false) {
    rutaCentrada = centrar;
    const e = elementos.find(item => item.id === id);
    lista.value = e ? e.id : '';
    if (actual === general) {
      const escuela = escuelas.get(lista.value);
      soloPlantel.hidden = !escuela;
      if (red) porId('usarLugar').hidden = !red.destinos.some(d => d.id === lista.value);
      if (escuela) {
        soloPlantel.textContent = 'Ver solo ' + escuela.nombre;
        soloPlantel.href = escuela.ruta;
      }
    }
    porId('nombre').textContent = e ? e.nombre : 'Vista general';
    porId('detalle').textContent = e ? (e.detalle || tipos[e.tipo]) : 'Selecciona un lugar en el plano o en la lista.';
    centro = e && aumento > 1 ? proyectar(ancla(e), e.altura || 0) : undefined;
    dibujar();
  }
  let arrastrado = false;
  if (mapa.fondo) {
    svg.classList.add('general');
    let inicio;
    svg.addEventListener('pointerdown', ev => {
      if (!ev.isPrimary || ev.button !== 0) return;
      arrastrado = false;
      if (aumento <= 1) return;
      const {x, y, width, height} = svg.viewBox.baseVal;
      inicio = {x:ev.clientX, y:ev.clientY, cx:x + width/2, cy:y + height/2, escala:svg.getScreenCTM().a};
      ev.target.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener('pointermove', ev => {
      if (!inicio || !ev.isPrimary) return;
      const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
      if (!arrastrado && Math.hypot(dx, dy) < 4) return;
      arrastrado = true;
      rutaCentrada = false;
      const [x, y, w, h] = limites;
      centro = [Math.max(x, Math.min(x + w, inicio.cx - dx / inicio.escala)),
        Math.max(y, Math.min(y + h, inicio.cy - dy / inicio.escala))];
      encuadrar();
    });
    svg.addEventListener('lostpointercapture', ev => { if (ev.isPrimary) inicio = undefined; });
    window.addEventListener('resize', encuadrar);
  }
  svg.addEventListener('click', ev => {
    if (arrastrado) return;
    const item = ev.target.closest('[data-id]');
    if (item) seleccionar(item.getAttribute('data-id'));
  });
  lista.onchange = () => seleccionar(lista.value);
  for (const id of ['planta','relieve']) porId(id).onclick = () => {
    relieve = id === 'relieve';
    porId('planta').setAttribute('aria-pressed', String(!relieve));
    porId('relieve').setAttribute('aria-pressed', String(relieve));
    seleccionar(lista.value, !!ruta);
  };
  function zoom(factor) {
    rutaCentrada = false;
    aumento = Math.max(1, Math.min(zoomMaximo, aumento*factor));
    const e = elementos.find(item => item.id === lista.value);
    if (e && !centro) centro = proyectar(ancla(e), e.altura || 0);
    if (aumento === 1) centro = undefined;
    encuadrar();
  }
  porId('mas').onclick = () => zoom(1.5);
  porId('menos').onclick = () => zoom(1/1.5);
  porId('encajar').onclick = () => {aumento = 1; seleccionar('');};
  function prepararRutas() {
    principal.querySelector('.mesa').before(porId('rutaZacatenco').content);
    porId('detalle').after(porId('usarLugar'));
    const origen = porId('origen'), destino = porId('destino');
    const parametros = new URLSearchParams(location.search);
    const nombres = red.destinos.map(({id,nombre}) => {
      const corto = elementos.find(e => e.id === id)?.corto;
      if (escuelas.has(id)) nombre = [corto, nombre.split(' · ')[1]].filter(Boolean).join(' · ');
      else if (corto && /^[A-Z]{2,}/.test(corto) && !nombre.includes(corto)) nombre = corto + ' · ' + nombre;
      else if (corto?.includes('≈')) nombre += ' ≈';
      return {id,nombre};
    }).sort((a,b) => a.nombre.localeCompare(b.nombre, 'es', {numeric:true}));
    for (const campo of [origen, destino]) {
      campo.add(new Option('Elige un lugar…', ''));
      for (const grupo of ['Escuelas', 'Otros lugares']) {
        const opciones = document.createElement('optgroup');
        opciones.label = grupo;
        for (const {id,nombre} of nombres) {
          if (escuelas.has(id) === (grupo === 'Escuelas')) opciones.append(new Option(nombre, id));
        }
        if (opciones.childElementCount) campo.append(opciones);
      }
      campo.value = parametros.get(campo.id) ?? (campo === origen ? 'escom' : 'direccion-general');
      if (!campo.value) campo.value = '';
      campo.onchange = () => actualizar(!!ruta);
    }
    function actualizar(trazar) {
      const de = origen.value, a = destino.value;
      const iguales = de && de === a;
      const valido = de && a && !iguales;
      ruta = trazar && valido ? window.rutaPeatonal(red, de, a) : null;
      const resultado = porId('resultadoRuta');
      resultado.textContent = iguales ? 'Elige dos lugares distintos.' : '';
      if (ruta) {
        const cruces = [...new Set(ruta.aristas.map(t => t.cruce).filter(Boolean))];
        resultado.textContent = 'A pie · ≈ ' + Math.round(ruta.metros).toLocaleString('es-MX') + ' m';
        if (cruces.length) {
          const aviso = document.createElement('span');
          aviso.textContent = (cruces.length === 1 ? 'Cruce en ' : 'Cruces en ') + cruces.join(', ');
          resultado.append(' ', aviso);
        }
        const distancias = [de,a].map(id => red.destinos.find(d => d.id === id).distanciaFachada);
        const retiros = distancias.map((metros,i) => metros > 0 ? (i ? 'Destino ' : 'Origen ') + metros + ' m' : '').filter(Boolean);
        if (retiros.length) resultado.append(Object.assign(document.createElement('small'), {
          textContent:'Distancia del andador al lugar · ' + retiros.join(' · ')
        }));
      } else if (trazar && valido) resultado.textContent = 'La red no conecta estos lugares. Elige otro recorrido.';
      porId('trazar').textContent = ruta ? 'Centrar ruta' : 'Trazar ruta';
      porId('trazar').disabled = !valido;
      porId('limpiar').disabled = !de && !a;
      const consulta = ruta ? new URLSearchParams({origen:de,destino:a}).toString() : '';
      porId('modelo3d').href = MODELOS_3D + '?plantel=zacatenco' + (consulta ? '&'+consulta : '');
      const url = new URL(location.href);
      for (const campo of [origen, destino]) {
        if (ruta) url.searchParams.set(campo.id, campo.value);
        else url.searchParams.delete(campo.id);
      }
      if (url.href !== location.href && location.protocol !== 'file:') history.replaceState(null, '', url);
      if (!ruta) aumento = 1;
      seleccionar(lista.value, !!ruta);
    }
    porId('ruta').onsubmit = ev => {
      ev.preventDefault();
      actualizar(true);
      if (ruta) svg.scrollIntoView({block:'nearest'});
    };
    porId('limpiar').onclick = () => { origen.value = destino.value = ''; actualizar(false); };
    porId('invertir').onclick = () => { [origen.value,destino.value] = [destino.value,origen.value]; actualizar(!!ruta); };
    for (const [id,campo] of [['desdeAqui', origen],['hastaAqui', destino]]) {
      porId(id).onclick = () => {
        campo.value = lista.value;
        actualizar(true);
        porId('ruta').scrollIntoView({block:'nearest'});
      };
    }
    actualizar(parametros.has('origen') && parametros.has('destino'));
    if (ruta) svg.scrollIntoView({block:'nearest'});
  }
  if (red) prepararRutas();
  else seleccionar('');
})();
