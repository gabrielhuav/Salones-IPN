// El croquis y la maqueta usan la misma red exterior, también al abrirlos desde file://.
// Dijkstra sobre tramos peatonales de doble sentido. Se conserva el cruce de cada tramo.
window.rutaPeatonal = function rutaPeatonal(red, idOrigen, idDestino) {
  const inicio = red.destinos.find(d => d.id === idOrigen)?.nodo;
  const fin = red.destinos.find(d => d.id === idDestino)?.nodo;
  const nodos = new Map(red.nodos.map(n => [n.id, n]));
  if (!nodos.has(inicio) || !nodos.has(fin) || inicio === fin) return null;
  const vecinos = new Map(red.nodos.map(n => [n.id, []]));
  for (const tramo of red.aristas) {
    const {de, a, metros} = tramo;
    if (!vecinos.has(de) || !vecinos.has(a) || !Number.isFinite(metros) || metros <= 0) continue;
    vecinos.get(de).push(tramo);
    vecinos.get(a).push({...tramo, de:a, a:de});
  }

  const distancias = new Map([[inicio, 0]]);
  const pendientes = new Set([inicio]);
  const anterior = new Map();
  while (pendientes.size) {
    let actual = pendientes.values().next().value;
    for (const id of pendientes) if (distancias.get(id) < distancias.get(actual)) actual = id;
    if (actual === fin) break;
    pendientes.delete(actual);
    for (const tramo of vecinos.get(actual)) {
      const distancia = distancias.get(actual) + tramo.metros;
      if (distancia >= (distancias.get(tramo.a) ?? Infinity)) continue;
      distancias.set(tramo.a, distancia);
      anterior.set(tramo.a, tramo);
      pendientes.add(tramo.a);
    }
  }
  if (!anterior.has(fin)) return null;
  const aristas = [];
  for (let id = fin; id !== inicio; id = anterior.get(id).de) aristas.push(anterior.get(id));
  aristas.reverse();
  return {
    nodos: [nodos.get(inicio), ...aristas.map(t => nodos.get(t.a))],
    aristas,
    metros: distancias.get(fin)
  };
};
