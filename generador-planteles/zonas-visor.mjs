// Catálogo de consulta para el visor 3D. No se escribe en la maqueta ni en las exportaciones.
import fs from 'node:fs/promises';
import {area, centroide, puntoEnAnillo, proyeccion, recortarPolilinea} from './geometria.mjs';
import {cortar, dividir, porCentros, tocan, TOTAL} from './zonas.mjs';

const superficie = anillos => anillos.reduce((s, p) => s + area(p), 0);
const numero = n => String(n).padStart(2, '0');

function franja(anillos, eje, cortes, i) {
  if (i) anillos = cortar(anillos, eje, cortes[i - 1], -1);
  if (i < cortes.length) anillos = cortar(anillos, eje, cortes[i], 1);
  return anillos;
}

// Misma proyección, orden de franjas y signo que revisar-zonas.mjs.
function porCortes(predio, {eje, signoCelda, franjas, celdas}, i) {
  const transversal = [-eje[1] * signoCelda, eje[0] * signoCelda];
  const fila = Math.floor(i / 5);
  return franja(franja(predio, eje, franjas, fila), transversal, celdas[fila], i % 5);
}

function porFilas(predio, columnas) {
  const limites = (eje, n) => {
    const v = predio.flat().map(p => p[eje]), a = Math.min(...v), b = Math.max(...v);
    return Array.from({length: n - 1}, (_, i) => a + (b - a) * (i + 1) / n);
  };
  const x = limites(0, columnas), z = limites(1, TOTAL / columnas);
  return Array.from({length: TOTAL}, (_, i) => {
    const fila = franja(predio, [0, 1], z, Math.floor(i / columnas));
    return {id: 'Z' + numero(i + 1), poligonos: franja(fila, [1, 0], x, i % columnas)};
  });
}

// En Culhuacán la ficha agrupa piezas del GLB, sin dibujar un perímetro.
// Los centros se calculan con el formato local de detalle/piezas.mjs.
function centroGrupo(piezas) {
  const puntos = [];
  for (const material of Object.values(piezas)) for (const [tipo, lista] of Object.entries(material)) {
    if (tipo === 'p') {
      for (const pieza of lista) puntos.push(centroide(pieza.e));
    } else for (const fila of lista.split(';')) {
      const p = fila.split(',').map(Number);
      if (tipo === 'q' || tipo === 'v') {
        for (let i = 0; i + 2 < p.length; i += 3) puntos.push([p[i], p[i + 2]]);
      } else puntos.push(p.slice(0, 2));
    }
  }
  return [0, 1].map(k => puntos.reduce((s, p) => s + p[k], 0) / puntos.length);
}

async function registro({predio, entorno, unidad: {slug}}) {
  const dir = new URL('../campus-' + slug + '/', import.meta.url);
  const archivo = (await fs.readdir(dir)).find(n => /^zonas(-50)?\.json$/.test(n));
  const {zonas, cortes} = archivo ? JSON.parse(await fs.readFile(new URL(archivo, dir), 'utf8')) : {};
  if (cortes) return {
    metodo: 'Cortes de las diez franjas del registro de la escuela.',
    fichas: zonas.map((z, i) => ({...z, poligonos: porCortes(predio, cortes, i)})),
  };
  if (zonas?.[0].poligonos || zonas?.[0].poligono) return {
    metodo: 'Límites del registro de 50 zonas.',
    fichas: zonas.map(z => ({...z, id: z.id ?? z.zona, poligonos: z.poligonos ?? [z.poligono]})),
  };
  if (slug === 'cics-milpa-alta') return {
    metodo: 'Retícula sobre el rectángulo de trabajo. Edificios con huellas de datos abiertos; exteriores aproximados.',
    fichas: porFilas(predio, 10).map((z, i) => ({...z, nombre: zonas[i].hay})),
  };
  if (slug === 'esime-zacatenco') {
    const fichas = porFilas(predio, 5);
    // El recorte de la ESIT retiró toda la Z05 histórica, que no tenía piezas propias.
    // Conservar los otros 48 cortes y repartir el último tramo de la primera fila.
    if (!fichas[4].poligonos.length) {
      const norte = fichas[3].poligonos, xs = norte.flat().map(p => p[0]);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2;
      fichas[3].poligonos = cortar(norte, [1, 0], x, 1);
      fichas[4].poligonos = cortar(norte, [1, 0], x, -1);
    }
    return {
      metodo: 'Retícula del registro, recortada al predio. Z04 y Z05 se reparten el extremo norte tras excluir la ESIT.',
      fichas,
    };
  }
  if (slug === 'esime-ticoman' || slug === 'esime-azcapotzalco') {
    // La retícula anterior dejaba celdas enteras fuera de la escuela. Se distinguen ambas numeraciones.
    const previas = porFilas(predio, 5);
    return {
      metodo: 'V01–V50 reparten el predio en partes de igual área. Las referencias Z corresponden a la revisión histórica.',
      fichas: dividir(predio).map(f => ({
        ...f, id: f.id.replace('Z', 'V'),
        referencias: previas.filter(z => z.poligonos.some(p => f.poligonos.some(q => tocan(p, q)))).map(z => z.id),
      })),
    };
  }
  let centros = zonas;
  if (slug === 'esime-culhuacan') centros = entorno.detallePropio.zonas.map(z => ({
    id: numero(z.numero), nombre: z.nombre, centro: centroGrupo(z.piezas),
  }));
  if (slug === 'upiita') centros = entorno.zonas50.zonas.map(z => {
    const p = z.limites.split(', ').map(q => q.split(' ').map(Number));
    // Pesados 21 (testeros) y 22 (azotea) son concéntricas. Usar para 21 el testero
    // de la escalera dibujada en u1 en campus-upiita/detalle-50-zonas.mjs.
    const centro = z.id === '21' ? p[1].map((n, i) => (n + p[2][i]) / 2) : centroide(p);
    return {id: z.id, nombre: z.nombre, centro};
  });
  if (!centros?.every(z => z.centro?.every(Number.isFinite))) throw Error(slug + ': faltan centros de las zonas');
  return {
    metodo: slug === 'upiicsa' ? 'Zonas por cercanía a cada centro del registro.' :
      'Límites aproximados por cercanía a los centros de las fichas de detalle.',
    fichas: porCentros(predio, centros),
  };
}

// El centroide de una zona cóncava puede quedar fuera. Buscar un punto interior para su etiqueta.
function etiqueta({centro, poligonos}) {
  if (centro && poligonos.some(p => puntoEnAnillo(centro, p))) return centro;
  const mayor = poligonos.reduce((a, b) => area(a) > area(b) ? a : b);
  const c = centroide(mayor);
  if (puntoEnAnillo(c, mayor)) return c;
  for (const p of mayor) for (let i = 1; i <= 64; i++) {
    const q = c.map((u, j) => u + (p[j] - u) * i / 65);
    if (puntoEnAnillo(q, mayor)) return q;
  }
  throw Error('No se encontró un punto interior para la etiqueta');
}

const categorias = {jardin: 'jardín', peatonal: 'andador', servicio: 'vía de servicio'};
function tituloZona(z, m) {
  if (z.nombre) return z.nombre;
  const construcciones = z.edificios.map(id => m.edificios.find(e => e.id === id));
  const principal = construcciones.find(e => e.identificado);
  if (principal) return (principal.aproximado ? '≈ ' : '') + principal.nombre;
  if (construcciones.length) return construcciones[0].nombre;
  const sitios = [...z.superficies, ...z.vias].map(tipo => categorias[tipo] ?? tipo);
  if (z.copas) sitios.push('arbolado');
  const titulo = sitios.slice(0, 2).join(' y ') || z.registro?.[0]?.replaceAll('-', ' ') || 'Sin huellas en el modelo';
  return titulo[0].toUpperCase() + titulo.slice(1);
}

// En un sector con varios edificios debe poder encontrarse la llegada de la ruta
// aunque el primer edificio del inventario pertenezca a otra escuela.
const escuelasConRed = new Set(['esime-zacatenco','esia-zacatenco','encb-zacatenco','esfm','esiqie','esit','upiem']);
async function rotularLlegadas(m, zonas) {
  const {slug, origen} = m.unidad;
  if (slug !== 'zacatenco' && !escuelasConRed.has(slug)) return;
  const red = JSON.parse(await fs.readFile(new URL('../campus-zacatenco/rutas.json', import.meta.url), 'utf8'));
  const nodos = new Map(red.nodos.map(n => [n.id, n]));
  const {aModelo} = proyeccion(origen);
  const nombres = new Map();
  for (const d of red.destinos) {
    if (slug !== 'zacatenco' && d.id !== slug) continue;
    const n = nodos.get(d.nodo);
    const punto = slug === 'zacatenco' ? [n.x,n.z] : aModelo([n.lat,n.lon]);
    const zona = zonas.find(z => z.poligonos.some(p => puntoEnAnillo(punto,p)));
    if (!zona) throw Error('Llegada fuera de los sectores de '+slug+' · '+d.id);
    if (!nombres.has(zona)) nombres.set(zona, []);
    nombres.get(zona).push(slug === 'zacatenco' ? d.rotulo : d.nombre);
  }
  for (const [zona, destinos] of nombres) zona.nombre = destinos.join(' · ');
}

export async function zonasVisor(m) {
  const {fichas, metodo} = await registro(m), slug = m.unidad.slug;
  if (fichas.length !== TOTAL || new Set(fichas.map(f => f.id)).size !== TOTAL) throw Error(slug + ': registro incompleto');
  const zonas = fichas.map(f => {
    const {id, poligonos} = f;
    if (!id || !(superficie(poligonos) > 0)) throw Error(slug + ': zona vacía ' + id);
    const ocupa = e => e.poligonos.some(p => poligonos.some(q =>
      tocan(p.exterior, q) && !p.interiores?.some(h => q.every(v => puntoEnAnillo(v, h)))));
    const edificios = m.edificios.filter(ocupa).map(e => e.id);
    const superficies = [...new Set(m.superficies.filter(ocupa).map(s => s.tipo))];
    const vias = [...new Set(m.caminos.filter(c => recortarPolilinea(c.puntos, poligonos).length).map(c => c.tipo))];
    const copas = m.entorno.arbolesObservados?.filter(p => poligonos.some(a => puntoEnAnillo(p, a))).length;
    const detalle = m.detalleFino?.grupos.filter(g => g.zonas.includes(id)).length;
    const registro = Array.isArray(f.hay) ? f.hay : f.hay ? f.hay.split('; ') : [];
    const piezas = (f.contenido?.piezas ?? f.piezas ?? f.objetos ?? []).map(p => p.id ?? p);
    const referencias = [...new Set([...registro, ...piezas])].filter(p => !edificios.includes(p) && p !== f.nombre);
    return {id, nombre: f.nombre ?? f.lugar, referencias: f.referencias, centro: etiqueta(f), poligonos,
      area: Math.round(superficie(poligonos)), edificios, superficies, vias, copas, detalle,
      ...(referencias.length ? {registro: referencias} : {})};
  });
  const total = zonas.reduce((s, z) => s + superficie(z.poligonos), 0);
  if (Math.abs(total / superficie(m.predio) - 1) > .001) throw Error(slug + ': las zonas no cubren el predio');
  await rotularLlegadas(m, zonas);
  for (const zona of zonas) zona.titulo = tituloZona(zona, m);
  const cubiertos = new Set(zonas.flatMap(z => z.edificios));
  const externos = m.edificios.filter(e => !cubiertos.has(e.id)).map(e => e.id);
  return {metodo, zonas, externos};
}
