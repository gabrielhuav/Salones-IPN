import {RECORTES} from './recortes-reja.js';

// Donde la banqueta de OSM corre sobre el lindero (lado de Gobierno y esquina de la cafetería) la reja va remetida hacia el predio, para
// que el frente no quede sin reja y el paso siga libre: [lado de site, [avance desde su inicio, metros hacia dentro] …]. Retiro aproximado.
const REMETIDOS = [
  [1, [24.4, 3.2], [29.8, 3.2]],
  // El hueco de 70 a 78 m es la entrada al estacionamiento (vía de servicio 83450088 de OSM).
  [1, [35.4, 3.2], [70, 3.2]],
  [1, [78, 3.2], [138.4, 3.2], [139.1, 0]],
  [3, [3, 3.4], [58.2, 3.4]],
  [3, [68.2, 3.4], [84.6, 3.4]],
];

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
  for (const [i,...puntos] of REMETIDOS) {
    const a = sitio[i], b = sitio[(i+1)%sitio.length], largo = Math.hypot(b[0]-a[0],b[1]-a[1]);
    const u = [(b[0]-a[0])/largo, (b[1]-a[1])/largo];
    const linea = puntos.map(([t,r]) => [a[0]+u[0]*t-u[1]*r, a[1]+u[1]*t+u[0]*r]);
    for (let k=1;k<linea.length;k++) tramos.push([linea[k-1],linea[k]]);
  }
  return tramos;
}
