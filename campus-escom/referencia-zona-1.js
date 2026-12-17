// referencia-zona-1.js · Vegetación observada a mano en la franja poniente de ESCOM, x de −150 a −50 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Sólo afecta la vista del visor: nada de esto entra al GLB ni al plano 2D.

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [-130.3, 65.7, -88.3, 81.3, 7, 3.2],   // árboles bajos y arbustos junto al andador sur, entre CAF y el edificio 5
];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  [-124.3, 36.7, -105.7, 57.5],          // cancha de concreto con líneas al poniente del edificio 5
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
  [-139, 64.9, -130, 28.5, 1.6, 1.4],     // línea oscura de arbustos sobre la cerca al poniente de la cancha, desde CAF hacia el norte
];
