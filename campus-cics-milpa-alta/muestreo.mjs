// En la consola de muestreo-aereo.html?plantel=cics-milpa-alta&z=18,
// una vez listo el mosaico: (await import('../campus-cics-milpa-alta/muestreo.mjs')).medir()
// Revisar resultado y ejecutar await guardar(). Sólo se conservan los datos derivados.
export function medir() {
  const params = new URLSearchParams(location.search);
  const c = document.getElementById('c');
  if (!window.listo || params.get('plantel') !== 'cics-milpa-alta' || params.get('z') !== '18' || c.width !== 1024 || c.height !== 1024) {
    throw new Error('Se necesita el mosaico del CICS Milpa Alta a z18.');
  }
  // Sin huellas OSM, maximizar el contraste de los edificios esquemáticos daría
  // un desplazamiento espurio. Muestreamos el mosaico original sin capas.
  window.ajustar([0, 0]);
  window.capas(false);
  const {fuente, copas} = window.resultado;
  const {data} = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  const rgb = (u, v) => {
    const i = (Math.round(v) * c.width + Math.round(u)) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  // Recorte z18 desde la tesela (59011,116913). El origen anterior, guardado en referencia-aerea.json,
  // se proyecta a (429.7534,476.2292) y cada píxel mide unos 0.56436 m.
  const ox = 429.7534, oz = 476.2292, m = 0.56436;
  const mediana = valores => valores.sort((a, b) => a - b)[valores.length >> 1];
  const color = muestras => '#' + [0, 1, 2].map(i => mediana(muestras.map(p => p[i])).toString(16).padStart(2, '0')).join('');
  // Ventanas de lectura visual. No se sabe qué dependencia ocupa cada techo.
  const cubiertas = [
    ['poniente', 149, 154, 205, 242], ['centro', 290, 229, 343, 286], ['noreste', 381, 186, 434, 243],
    ['sureste', 333, 319, 386, 376], ['sur', 281, 589, 334, 647],
  ].map(([sector, a, b, x, z]) => {
    const tonos = [];
    for (let u = a + 4; u <= x - 4; u++) for (let v = b + 4; v <= z - 4; v++) tonos.push(rgb(u, v));
    return {sector, limites: [a - ox, b - oz, x - ox, z - oz].map(q => Math.round(q * m)), tono: color(tonos)};
  });
  const comun = color(cubiertas.map(k => k.tono.slice(1).match(/../g).map(h => parseInt(h, 16))));
  // Exceso de verde sobre la cuadrícula completa, sin las máscaras del croquis.
  const verdePorZona = Array.from({length: 50}, (_, i) => {
    let verdes = 0;
    for (let a = 0; a < 40; a++) for (let b = 0; b < 64; b++) {
      const x = i % 10 * 40 - 200 + a + .5, z = Math.floor(i / 10) * 64 - 160 + b + .5;
      const [r, g, b0] = rgb(ox + x / m, oz + z / m);
      if (g > r && g > b0 && 2 * g - r - b0 > .085 * (r + g + b0)) verdes++;
    }
    return Math.round(100 * verdes / (40 * 64));
  });
  return window.resultado = {
    fuente, nota: 'Sin corrección de desfase. El tono común es la mediana de las cinco muestras, sin asignar nombres a las cubiertas.',
    desfaseOsmImagen: [0, 0], cubiertas, azoteas: {comun}, verdePorZona, copas, pasto: [], pavimento: [],
  };
}
