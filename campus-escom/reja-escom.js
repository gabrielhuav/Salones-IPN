import {RECORTES} from './recortes-reja.js';

// Ejes de los tramos dibujados, en X/Z del modelo. El visor y la comprobación
// de rutas de Zacatenco consumen exactamente la misma geometría.
export function tramosReja(data) {
  const modelo = ([u,v]) => [(u-895)*data.metersPerPixel, (v-390)*data.metersPerPixel];
  const sitio = data.site.map(modelo);
  const accesos = [
    ...data.gates.map(g=>[modelo(g.point), g.id==='GOBIERNO' ? 9 : 3.6]),
    ...data.walkways.flatMap(w=>[[modelo(w[0]),3.6],[modelo(w.at(-1)),3.6]]),
  ];
  const tramos = [];
  for (const [i,a] of sitio.entries()) {
    const b = sitio[(i+1)%sitio.length];
    const largo = Math.hypot(b[0]-a[0],b[1]-a[1]);
    const ux = (b[0]-a[0])/largo, uz = (b[1]-a[1])/largo;
    const punto = t => [a[0]+t*ux, a[1]+t*uz];
    const cortes = [...RECORTES[i]];
    // Conservar los vanos del editor en los accesos y extremos de andadores.
    for (const [[x,z],ancho] of accesos) {
      const t = (x-a[0])*ux+(z-a[1])*uz, d = Math.abs((x-a[0])*uz-(z-a[1])*ux);
      if (d<6 && t>-1 && t<largo+1) cortes.push([t-ancho/2,t+ancho/2]);
    }
    // Solapar 12,5 cm en las esquinas y omitir los restos de panel junto a los pasos.
    let desde = -.125;
    for (const [inicio,fin] of cortes.sort((a,b)=>a[0]-b[0])) {
      if (inicio-desde>=1.5) tramos.push([punto(desde),punto(inicio)]);
      desde = Math.max(desde,fin);
    }
    if (largo+.125-desde>=1.5) tramos.push([punto(desde),punto(largo+.125)]);
  }
  return tramos;
}
