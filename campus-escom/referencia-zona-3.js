// referencia-zona-3.js · Vegetación observada a mano en la franja oriente de ESCOM, x de 50 a 155 m (z de −185 a 170).
// Fuente: Esri World Imagery z19 (Esri, Maxar, Earthstar Geographics) en muestreo-aereo.html, consulta del 17 dic 2026, con rejilla
// del modelo y window.enModelo(). Sólo datos derivados en metros del modelo (x ≈ este, z ≈ sur); lectura ±3–5 m. No es un inventario.
// Se hornea junto con referencia-aerea.js al exportar ESCOM_IPN.glb y plano_2d.png (coincide con GitHub Pages).

/** Hileras de árboles: [x0, z0, x1, z1, separación, radio de copa]. */
export const HILERAS = [
  [47.4, -124.2, 98.5, -90.8, 7, 4.2],   // Z09/Z14: fila continua de copas junto a la barda nororiente, paralela a la avenida
  [89, -68.3, 74.6, -14.8, 7.5, 4.0],    // Z20/Z25: fila de árboles en el borde oriente del estacionamiento, junto a la barda
];
/** Árboles sueltos que se plantan tal cual: [x, z, radio de copa]. */
export const ARBOLES = [
  [31.0, 132.0, 3.8],                    // Z49: copa aislada dentro de la esquina sureste junto a la barda (revisión 50 zonas)
];
/** Rectángulos sin árboles automáticos: [x0, z0, x1, z1]. */
export const CLAROS = [
  [50, -68, 74, -46],                    // Z20/Z25: bahía despejada de circulación del acceso de Gobierno (revisión 50 zonas)
];
/** Setos bajos: [x0, z0, x1, z1, ancho, alto]. */
export const SETOS = [];
