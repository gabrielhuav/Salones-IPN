// referencia-zona-2.js · Vegetación observada a mano en la franja central de ESCOM, x de −50 a 50 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Se hornea junto con referencia-aerea.js al exportar ESCOM_IPN.glb y plano_2d.png (coincide con GitHub Pages).

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [
  // Revisión de 100 zonas (29 dic 2026): árboles pequeños y sueltos del jardín norte y copas grandes de las isletas del estacionamiento.
  // Posición aproximada, elegida sobre el jardín y las isletas de OSM; no se midió en ninguna imagen.
  [24.0, -128.5, 2.3], [35.0, -118.5, 2.5], [46.5, -112.0, 2.5], [92.0, -31.0, 3.6], [98.0, -40.5, 3.2], [77.0, -10.5, 4.6], [85.5, -3.0, 4.2], [64.0, 26.0, 4.8], [73.5, 20.0, 4.4], [49.5, 47.5, 3.2], [62.0, 53.5, 4.6],

  [-12.0, 128.0, 3.6],                   // Z48: copa junto al talud sur del estacionamiento (revisión 50 zonas)
];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  // Revisión de 100 zonas: el jardín norte es pasto abierto y el terreno sureste, tierra con orillas de pasto.
  [[-3, -119], [16, -152], [74, -109], [58, -91], [49, -89]],
  [[8, 74], [57, 97], [33, 144], [-6, 140], [-2, 104]],

  [-5, 66, 30, 104],                     // Z38/Z43: terreno de tierra desnuda al sur del edificio 4: en la imagen no hay copas salvo los dos árboles de arriba
  [-28, -42, 8, -12],                    // Z23: adoquín despejado de la explanada central entre GOB y LAB (revisión 50 zonas)
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
  [-20, 126, 8, 134, 1.4, 1.1],          // Z48: borde de arbustos bajos en el talud sur (revisión 50 zonas)
];
