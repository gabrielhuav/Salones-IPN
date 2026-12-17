// referencia-zona-2.js · Vegetación observada a mano en la franja central de ESCOM, x de −50 a 50 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Sólo afecta la vista del visor: nada de esto entra al GLB ni al plano 2D.

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [
  [26.7, 92.8, 4.5],                     // árbol aislado en el terreno de tierra al sureste, junto a la calle oriente
  [14.9, 113.9, 4.0],                    // árbol aislado en la esquina sureste del terreno de tierra
];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  [-5, 66, 30, 104],                     // terreno de tierra desnuda al sur del edificio 4: en la imagen no hay copas salvo los dos árboles de arriba
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [];
