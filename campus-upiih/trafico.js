// trafico.js · Pasillos por los que circulan los autos en el estacionamiento de la UPIIH. Sólo vista.
// Las filas, los muros, las isletas y el portón vehicular salen de maqueta.json (croquis de la fuente F1); los pasillos son los huecos que dejan y sus sentidos, supuestos.
export function datosDeTrafico(m) {
  const {filas, modulo} = m.cajones, plazas = [], caja = (x, z, a, b) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
  for (const f of filas) { const z = m.autos.find(a => Math.abs(a[1] - (f.z + f.s * 2.6)) < .4)?.[1]; const giro = m.autos.find(a => a[1] === z)?.[2]; if (giro === undefined) continue; for (let x = f.x0 + .4; x < f.x1; x += modulo) plazas.push([x, z, giro]); }
  const via = puntos => ({puntos, tipo: 'servicio', y: .066, carril: 1.5}), [n, c, s] = [96.4, 115.1, 134];
  return {
    vias: [via([[203, 88.6], [190, 88.8], [172, 91], [156, 95.4], [150, n], [77.5, n], [4, n], [-69.5, n]]), via([[-69.5, c], [4, c], [77.5, c], [150, c]]), via([[-69.5, s], [4, s], [77.5, s], [150, s]]), ...[-69.5, 4, 77.5, 150].map(x => via([[x, n], [x, c], [x, s]]))],
    muros: [...m.isletas.map(i => i.poligono), ...m.camiones.puntos.map(([x, z]) => caja(x, z, 1.4, 4.9))], fijos: m.autos, plazas, predio: [], puertas: [[200.1, 88.6]], soloPuertas: true,
  };
}
