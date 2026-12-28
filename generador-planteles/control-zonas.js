// Capa SVG exclusiva del visor. El lienzo WebGL y la escena exportable quedan intactos.
import * as THREE from 'three';

const $ = id => document.getElementById(id);
const svg = tipo => document.createElementNS('http://www.w3.org/2000/svg', tipo);
const texto = (tipo, valor) => Object.assign(document.createElement(tipo), {textContent: valor});
const categorias = {jardin: 'jardín', peatonal: 'andador', servicio: 'vía de servicio'};

// Recortar contra el plano cercano antes de proyectar. Evita invertir el trazo al acercar o girar.
function trazar(poligono, matriz, ancho, alto) {
  const puntos = poligono.map(([x, z]) => new THREE.Vector4(x, 0, z, 1).applyMatrix4(matriz));
  const pantalla = [];
  const agregar = p => pantalla.push([(1 + p.x / p.w) * ancho / 2, (1 - p.y / p.w) * alto / 2].map(v => v.toFixed(1)));
  let a = puntos.at(-1);
  for (const b of puntos) {
    const da = a.z + a.w, db = b.z + b.w;
    if (da * db < 0) agregar(a.clone().lerp(b, da / (da - db)));
    if (db >= 0) agregar(b);
    a = b;
  }
  return pantalla.length >= 3 ? 'M' + pantalla.join('L') + 'Z' : '';
}

export function crearControlZonas({lienzo, enfocar, ver3d, cambiarURL, informarZona}) {
  const estilo = document.createElement('style');
  estilo.textContent = `
    #panelZonas{margin:.75rem 0;border-block:1px solid #ddd7cc;padding:.5rem 0}
    #panelZonas label{margin:0;color:#741d3c;font-weight:650}
    .elegirZona{display:grid;grid-template-columns:2.3rem minmax(0,1fr) 2.3rem;gap:.3rem}
    .elegirZona button{text-align:center;padding:0;font-size:1.25rem}
    .elegirZona select{min-width:0}
    #fichaZona{font-size:.88rem;overflow-wrap:anywhere}
    #fichaZona p{margin:.25rem 0}
    #fichaZona small{display:block;color:#625a54;font-size:.8rem}
    #fichaZona ul{padding-left:1.2rem;margin:.4rem 0}
    #fichaZona code{display:block;color:#741d3c;font-size:.79rem}
    #capaZonas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}
    #capaZonas path{fill:#ffcb5a;fill-opacity:.09;stroke:#581939;stroke-width:1.25;stroke-linejoin:round}
    #capaZonas text{fill:#431128;font-size:12px;font-weight:700;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}
    #capaZonas .seleccion path{fill-opacity:.25;stroke-width:3}
    #capaZonas .seleccion text{font-size:18px;stroke-width:5px}
  `;
  document.head.append(estilo);
  const selector = $('zona'), capa = $('capaZonas'), ficha = $('fichaZona');
  const anterior = $('zonaAnterior'), siguiente = $('zonaSiguiente');
  let catalogo = null, edificios, trazos = [], inicio = null;

  function dibujar(camara) {
    if (!trazos.length) return;
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    const matriz = new THREE.Matrix4().multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse);
    for (const {zona, forma, numero} of trazos) {
      forma.setAttribute('d', zona.poligonos.map(p => trazar(p, matriz, w, h)).join(''));
      const p = new THREE.Vector3(zona.centro[0], 0, zona.centro[1]).applyMatrix4(matriz);
      numero.style.display = p.z >= -1 && p.z <= 1 ? '' : 'none';
      numero.setAttribute('x', (1 + p.x) * w / 2);
      numero.setAttribute('y', (1 - p.y) * h / 2);
    }
  }

  function informar(z) {
    const construcciones = z.edificios.map(id => edificios.get(id));
    ficha.append(texto('strong', [z.id, z.nombre, '≈ ' + z.area.toLocaleString('es-MX') + ' m²'].filter(Boolean).join(' · ')));
    const hay = [...z.superficies, ...z.vias].map(tipo => categorias[tipo] ?? tipo);
    if (z.copas) hay.push(z.copas === 1 ? '1 copa estimada' : z.copas + ' copas estimadas');
    if (z.detalle) hay.push(z.detalle === 1 ? '1 grupo de detalle' : z.detalle + ' grupos de detalle');
    if (hay.length) ficha.append(texto('p', hay.join(' · ')));
    if (construcciones.length) {
      const lista = document.createElement('ul');
      for (const e of construcciones) {
        const item = texto('li', (e.aproximado ? '≈ ' : '') + e.nombre);
        item.append(texto('code', e.id));
        lista.append(item);
      }
      ficha.append(lista);
    } else ficha.append(texto('p', 'Sin huellas de edificios en esta zona.'));
    if (z.registro?.length) {
      const detalles = document.createElement('details');
      detalles.append(texto('summary', 'Registro de la zona'), texto('p', z.registro.join(' · ')));
      detalles.open = !construcciones.length && !hay.length;
      ficha.append(detalles);
    }
    if (z.referencias?.length) ficha.append(texto('small', 'Revisión anterior · ' + z.referencias.join(', ')));
    ficha.append(texto('small', catalogo.metodo));
  }

  function seleccionar(id) {
    if (!catalogo) return;
    const numero = String(id).match(/^[ZUV]?(\d{1,2})$/i)?.[1].padStart(2, '0');
    const activa = catalogo.zonas.find(z => z.id === id || z.id.slice(-2) === numero);
    const todas = id === 'todas';
    selector.value = activa ? activa.id : todas ? 'todas' : '';
    capa.replaceChildren();
    ficha.replaceChildren();
    lienzo.classList.toggle('mostrarZonas', todas);
    trazos = (activa ? [activa] : todas ? catalogo.zonas : []).map(zona => {
      const g = svg('g'), forma = svg('path'), numero = svg('text');
      numero.textContent = activa ? zona.id : zona.id.slice(-2);
      forma.setAttribute('fill-rule', 'evenodd');
      g.dataset.zona = zona.id;
      if (activa) g.classList.add('seleccion');
      g.append(forma, numero);
      capa.append(g);
      return {zona, forma, numero};
    });
    if (informarZona) informarZona(activa || null, ficha);
    if (activa) {
      if (!informarZona) informar(activa);
      enfocar(activa.poligonos.flat());
    } else if (todas) {
      ficha.append(texto('p', 'Elige una zona en el plano o en la lista.'), texto('small', catalogo.metodo));
      if (catalogo.externos?.length) ficha.append(texto('small', 'Fuera del contorno · ' + catalogo.externos.join(', ')));
      enfocar(catalogo.zonas.flatMap(z => z.poligonos.flat()));
    }
    cambiarURL?.(selector.value);
  }

  function cargar(datos, maqueta, id) {
    catalogo = datos;
    edificios = new Map((maqueta?.edificios ?? []).map(e => [e.id, e]));
    $('panelZonas').hidden = !datos;
    selector.replaceChildren(new Option('Ver todo', ''), new Option('Ver las 50 zonas', 'todas'));
    for (const z of datos?.zonas ?? []) {
      const nombre = z.nombre || z.titulo || z.edificios?.map(k => edificios.get(k)).find(e => e?.identificado)?.nombre;
      selector.add(new Option([z.id, nombre].filter(Boolean).join(' · '), z.id));
    }
    capa.replaceChildren();
    ficha.replaceChildren();
    lienzo.classList.remove('mostrarZonas');
    trazos = [];
    if (datos) seleccionar(id);
  }

  function mover(d) {
    const zonas = catalogo.zonas, i = zonas.findIndex(z => z.id === selector.value);
    const posicion = i < 0 && d < 0 ? 0 : i;
    seleccionar(zonas[(posicion + d + zonas.length) % zonas.length].id);
  }
  selector.onchange = () => { seleccionar(selector.value); if (!selector.value) ver3d(); };
  anterior.onclick = () => mover(-1);
  siguiente.onclick = () => mover(1);
  // Un clic en el relleno selecciona la zona. OrbitControls conserva el arrastre y el zoom.
  lienzo.addEventListener('pointerdown', e => {
    inicio = selector.value === 'todas' && e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
  });
  lienzo.addEventListener('pointerup', e => {
    if (!inicio || Math.hypot(inicio[0] - e.clientX, inicio[1] - e.clientY) > 5) return;
    inicio = null;
    const rect = capa.getBoundingClientRect();
    const punto = new DOMPoint(e.clientX - rect.left, e.clientY - rect.top);
    const tocada = trazos.find(t => t.forma.isPointInFill(punto));
    if (tocada) seleccionar(tocada.zona.id);
  });
  return {cargar, seleccionar, dibujar, get datos() { return catalogo; }};
}
