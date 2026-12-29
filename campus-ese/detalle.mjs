// La huella de Overture coincide con la cancha. En la consulta de Esri z19
// del 27/12/2026 se ven el piso azul y las líneas, sin cubierta opaca.
// Conservamos la clave I del IPN y los dos pisos deportivos de arquitectura.json.
export function detallar(m) {
  const e = m.edificios.find(e => e.id === 'edificio-i');
  delete e.fachada;
  e.volumenPropio = true;
  e.sinBanqueta = true; // la banqueta tapaba el piso de las canchas
  e.pisosFuente = 'Canchas a nivel de suelo';
  e.nota = 'Canchas abiertas según la imagen aérea consultada. Falta confirmar si hay una techumbre posterior.';
}
