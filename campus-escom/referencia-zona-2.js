// referencia-zona-2.js · Vegetación observada a mano en la franja central de ESCOM, x de −50 a 50 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Se hornea junto con referencia-aerea.js al exportar ESCOM_IPN.glb y plano_2d.png (coincide con GitHub Pages).

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [
  [26.7, 92.8, 4.5],                     // Z43: árbol aislado en el terreno de tierra al sureste, junto a la calle oriente
  [14.9, 113.9, 4.0],                    // Z43/Z48: árbol aislado en la esquina sureste del terreno de tierra
  [-12.0, 128.0, 3.6],                   // Z48: copa junto al talud sur del estacionamiento (revisión 50 zonas)
];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  [-5, 66, 30, 104],                     // Z38/Z43: terreno de tierra desnuda al sur del edificio 4: en la imagen no hay copas salvo los dos árboles de arriba
  [-28, -42, 8, -12],                    // Z23: adoquín despejado de la explanada central entre GOB y LAB (revisión 50 zonas)
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
  [-20, 126, 8, 134, 1.4, 1.1],          // Z48: borde de arbustos bajos en el talud sur (revisión 50 zonas)
];
