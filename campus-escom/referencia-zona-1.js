// referencia-zona-1.js · Vegetación observada a mano en la franja poniente de ESCOM, x de −150 a −50 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Se hornea junto con referencia-aerea.js al exportar ESCOM_IPN.glb y plano_2d.png (coincide con GitHub Pages).

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [-124.0, 66.5, -88.3, 81.3, 7, 3.2],   // Z36/Z37: árboles bajos y arbustos junto al andador sur, entre CAF y el edificio 5
  [-116.0, 96.0, -86.0, 114.0, 9, 3.8],  // Z41/Z42: linde sur entre cafetería y acceso sur de Edificio 5 (revisión 50 zonas)
];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [
  [-86.0, 15.0, 4.2],                    // Z27: copa aislada en el jardín poniente frente a Edificio 3 (revisión 50 zonas)
];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  [-124.3, 36.7, -105.7, 57.5],          // Z31/Z36: cancha de concreto con líneas al poniente del edificio 5
  [-98.0, 32.0, -76.0, 56.0],            // Z32: franja abierta de circulación junto al patio poniente (revisión 50 zonas)
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [
  [-125.0, 64.5, -109.5, 28.5, 1.6, 1.4], // Z31/Z36: línea oscura de arbustos dentro de la barda poniente, desde CAF hacia el norte
  [-53.0, -101.0, -60.5, -84.0, 1.4, 1.2], // Z12: seto dentro del borde poniente del área verde norte (revisión 50 zonas)
];
