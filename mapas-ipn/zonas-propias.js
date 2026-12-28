// UPIIH, UPIIP y UPIIT conservan sus fichas y cámaras. El trazo se dibuja en
// la misma capa SVG que los otros planteles, fuera de la escena y del GLB.
import {crearControlZonas} from 'control-zonas';

const $ = id => document.getElementById(id);

export function crearRecorrido({zonas, metodo, camara, controles, informarZona, verTodo, mirar}) {
  const selector = $('zona'), casilla = $('cZonas') ?? $('conZonas'), tour = $('tour');
  const datos = {metodo, zonas:zonas.map(z => ({...z, poligonos:[z.contorno]}))};
  let activa, temporizador, duracion, ultimaVista, pendiente = true;

  function enfocar(puntos) {
    // Ajustar la extensión de cada polígono también en pantallas verticales.
    const xs = puntos.map(p => p[0]), zs = puntos.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const x = (x0 + x1)/2, z = (z0 + z1)/2;
    const angulo = Math.PI / 10, radio = Math.max((x1-x0)/camara.aspect, (z1-z0)*Math.cos(angulo))/2;
    const distancia = Math.max(45, (z1-z0)*Math.sin(angulo)/2 + (radio*1.16 + 6)/Math.tan(camara.fov*Math.PI/360));
    controles.maxDistance = Math.max(controles.maxDistance, distancia * 1.4);
    mirar([x, distancia*Math.cos(angulo), z + distancia*Math.sin(angulo)], [x,0,z], activa, duracion);
  }

  const control = crearControlZonas({
    lienzo:$('lienzo'), enfocar, ver3d:verTodo,
    informarZona(z) {
      activa = z;
      casilla.checked = selector.value === 'todas';
      if (!casilla.checked) informarZona(z);
    },
    cambiarURL(id) {
      pendiente = true;
      const url = new URL(location.href);
      if (id) url.searchParams.set('zona', id);
      else url.searchParams.delete('zona');
      if (url.href !== location.href) {
        try { history.replaceState(null, '', url); }
        catch (error) { if (location.protocol !== 'file:') throw error; }
      }
    }
  });
  function elegir(id, mover = true, ms) {
    duracion = ms;
    control.seleccionar(id);
    if (mover && !selector.value) verTodo(ms);
    duracion = undefined;
  }
  function parar() {
    clearInterval(temporizador);
    temporizador = null;
    tour.setAttribute('aria-pressed', 'false');
    tour.textContent = 'Recorrer las 50 zonas';
  }
  function avanzar() {
    const i = zonas.findIndex(z => z.id === selector.value);
    elegir(zonas[(i+1) % zonas.length].id);
    if (selector.value === zonas.at(-1).id) parar();
  }
  tour.onclick = () => {
    if (temporizador) return parar();
    tour.setAttribute('aria-pressed', 'true');
    tour.textContent = 'Detener el recorrido';
    temporizador = setInterval(avanzar, 4200);
    avanzar();
  };
  casilla.onchange = () => { parar(); elegir(casilla.checked ? 'todas' : ''); };
  for (const id of ['zonaAnterior','zonaSiguiente']) $(id).addEventListener('click', parar, true);
  selector.addEventListener('change', parar, true);
  controles.addEventListener('start', parar);
  controles.addEventListener('change', () => { pendiente = true; });
  window.addEventListener('resize', () => {
    pendiente = true;
    // En la planta ortográfica de Hidalgo el visor ajusta su propia cámara.
    if (selector.value && controles.enabled) requestAnimationFrame(() => elegir(selector.value, true, 0));
  });
  return {
    elegir, parar,
    iniciar() { control.cargar(datos, null, new URLSearchParams(location.search).get('zona')); },
    dibujar(vista = camara) {
      if (!pendiente && vista === ultimaVista) return;
      control.dibujar(vista);
      ultimaVista = vista;
      pendiente = false;
    }
  };
}
