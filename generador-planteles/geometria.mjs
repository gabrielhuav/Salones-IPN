// Geometría común del generador: proyección local, anillos y medidas. Sin dependencias.

const RADIO = 6_378_137;

/** Proyección local equirectangular: x hacia el este y z hacia el sur, en metros. Es afín en grados. */
export function proyeccion(origen) {
  const [lat0, lon0] = origen;
  const kx = Math.PI / 180 * RADIO * Math.cos(lat0 * Math.PI / 180);
  const kz = Math.PI / 180 * RADIO;
  return {
    aModelo: ([lat, lon]) => [(lon - lon0) * kx, -(lat - lat0) * kz],
    aGrados: ([x, z]) => [lat0 - z / kz, lon0 + x / kx],
  };
}

export function areaFirmada(anillo) {
  let s = 0;
  for (let i = 0; i < anillo.length; i++) {
    const [x1, y1] = anillo[i];
    const [x2, y2] = anillo[(i + 1) % anillo.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

export const area = anillo => Math.abs(areaFirmada(anillo));

export function centroide(anillo) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < anillo.length; i++) {
    const [x1, y1] = anillo[i];
    const [x2, y2] = anillo[(i + 1) % anillo.length];
    const f = x1 * y2 - x2 * y1;
    a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
  }
  if (Math.abs(a) < 1e-9) return anillo[0];
  return [cx / (3 * a), cy / (3 * a)];
}

/** Quita el punto final repetido de un anillo cerrado. */
export function abrir(puntos) {
  const p = puntos.slice();
  if (p.length > 1 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) p.pop();
  return p;
}

/** Une tramos de un multipolígono en anillos cerrados. */
export function unirTramos(tramos) {
  const pendientes = tramos.map(t => t.slice());
  const anillos = [];
  const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (pendientes.length) {
    let actual = pendientes.shift();
    let crecio = true;
    while (!igual(actual[0], actual.at(-1)) && crecio) {
      crecio = false;
      for (let i = 0; i < pendientes.length; i++) {
        const t = pendientes[i];
        if (igual(actual.at(-1), t[0])) actual = actual.concat(t.slice(1));
        else if (igual(actual.at(-1), t.at(-1))) actual = actual.concat(t.slice(0, -1).reverse());
        else continue;
        pendientes.splice(i, 1);
        crecio = true;
        break;
      }
    }
    if (igual(actual[0], actual.at(-1))) anillos.push(abrir(actual));
  }
  return anillos;
}

/** Anillos exteriores e interiores de un elemento del extracto (way cerrado o multipolígono). */
export function anillosDe(elemento) {
  if (elemento.puntos) {
    const p = elemento.puntos;
    const cerrado = p.length > 3 && p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1];
    return cerrado ? {exteriores: [abrir(p)], interiores: []} : null;
  }
  const exteriores = unirTramos(elemento.miembros.filter(m => m.rol !== 'inner').map(m => m.puntos));
  const interiores = unirTramos(elemento.miembros.filter(m => m.rol === 'inner').map(m => m.puntos));
  return exteriores.length ? {exteriores, interiores} : null;
}

export function puntoEnAnillo([x, y], anillo) {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i];
    const [xj, yj] = anillo[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/** Recorta un anillo (x, z) a la franja zMin ≤ z ≤ zMax (Sutherland–Hodgman con dos semiplanos). */
export function recortarZ(anillo, zMin, zMax) {
  const corte = (puntos, dentroDe, zCorte) => {
    const salida = [];
    for (let i = 0; i < puntos.length; i++) {
      const a = puntos[i], b = puntos[(i + 1) % puntos.length];
      const da = dentroDe(a), db = dentroDe(b);
      if (da) salida.push(a);
      if (da !== db) {
        const t = (zCorte - a[1]) / (b[1] - a[1]);
        salida.push([Math.round((a[0] + (b[0] - a[0]) * t) * 100) / 100, zCorte]);
      }
    }
    return salida;
  };
  return corte(corte(anillo, p => p[1] >= zMin, zMin), p => p[1] <= zMax, zMax);
}

/** Rectángulo mínimo orientado (por las aristas del casco): largo, ancho y ángulo en grados. */
export function rectanguloMinimo(anillo) {
  let mejor = null;
  for (let i = 0; i < anillo.length; i++) {
    const [x1, y1] = anillo[i];
    const [x2, y2] = anillo[(i + 1) % anillo.length];
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const c = Math.cos(ang), s = Math.sin(ang);
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (const [x, y] of anillo) {
      const u = x * c + y * s, v = -x * s + y * c;
      minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v);
    }
    const a = (maxU - minU) * (maxV - minV);
    if (!mejor || a < mejor.area) mejor = {area: a, largo: Math.max(maxU - minU, maxV - minV), ancho: Math.min(maxU - minU, maxV - minV), angulo: ang * 180 / Math.PI};
  }
  return mejor;
}

/**
 * Recorta una polilínea (x, z) al interior de los anillos: corta cada segmento donde cruza un borde
 * y conserva sólo los pedazos cuyo punto medio queda dentro. Devuelve uno o más tramos.
 */
export function recortarPolilinea(puntos, anillos, {decimales = 2} = {}) {
  const r = v => Math.round(v * 10 ** decimales) / 10 ** decimales;
  const dentro = p => anillos.some(a => puntoEnAnillo(p, a));
  const tramos = [];
  let tramo = [];
  const cerrar = () => { if (tramo.length > 1) tramos.push(tramo); tramo = []; };
  const agregar = p => { const q = [r(p[0]), r(p[1])]; const u = tramo[tramo.length - 1]; if (!u || u[0] !== q[0] || u[1] !== q[1]) tramo.push(q); };
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1], b = puntos[i], dx = b[0] - a[0], dz = b[1] - a[1];
    const cortes = [0, 1];
    for (const anillo of anillos) {
      for (let k = 0; k < anillo.length; k++) {
        const c = anillo[k], d = anillo[(k + 1) % anillo.length], ex = d[0] - c[0], ez = d[1] - c[1];
        const den = dx * ez - dz * ex;
        if (Math.abs(den) < 1e-12) continue;
        const t = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / den, u = ((c[0] - a[0]) * dz - (c[1] - a[1]) * dx) / den;
        if (t > 1e-9 && t < 1 - 1e-9 && u >= 0 && u <= 1) cortes.push(t);
      }
    }
    cortes.sort((x, y) => x - y);
    const en = t => [a[0] + dx * t, a[1] + dz * t];
    for (let k = 1; k < cortes.length; k++) {
      const t0 = cortes[k - 1], t1 = cortes[k];
      if (t1 - t0 < 1e-9) continue;
      if (dentro(en((t0 + t1) / 2))) { if (!tramo.length) agregar(t0 === 0 ? a : en(t0)); agregar(t1 === 1 ? b : en(t1)); }
      else cerrar();
    }
  }
  cerrar();
  return tramos;
}
