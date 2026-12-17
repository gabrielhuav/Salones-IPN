// referencia-aerea.js · Datos derivados de la imagen aérea del predio de ESCOM (sólo vista).
// Pendiente de muestreo: mientras estas listas estén vacías, las azoteas usan el color de cubierta del modelo y la vista sólo
// planta los árboles observados a mano. Se regenera con muestreo-aereo.html. La imagen nunca se guarda en el repositorio.
export const FUENTE_AEREA = '';
export const AZOTEAS = {};
// x, z y radio de copa en decímetros del modelo, tres valores por punto.
export const ARBOLADO = new Int16Array(0);
// [x0, z0, x1, z1, separación, radio de copa] en metros del modelo.
export const HILERAS = [];
// [x, z, radio de copa] en metros; [x0, z0, x1, z1] sin árboles automáticos; [x0, z0, x1, z1, ancho, alto] de setos bajos.
export const ARBOLES = [];
export const CLAROS = [];
export const SETOS = [];
