// Trazo de la UPIIT, sede de Guillermo Valle (Tlaxcala). Es la fuente de todo lo demás: escena, plano, GLB, zonas y tabla.
// Coordenadas locales en metros desde ORIGEN: +x al este, +z al sur (misma convención que los demás planteles).
//
// `precision` de cada pieza:
//   'dato'         contorno tomado de una base abierta (osm.json); alturas y fachadas aparte
//   'aproximado'   una fuente dice que existe, pero su lugar, forma o altura son estimados
//   'ilustrativo'  no sale de ninguna fuente; sólo da contexto y se puede ocultar en el visor
// Las alturas son estimadas. El conjunto blanco sigue fotos publicadas y Street View, consultados sólo para mirar el 29 de diciembre de 2026. Ver FUENTES.md.

export const ORIGEN = [19.3233, -98.2333];
export const NOMBRE = 'UPIIT';
export const TITULO = 'Unidad Profesional Interdisciplinaria de Ingeniería, campus Tlaxcala';

/** Encuadre fijo de plano_2d.png y de georreferencia.json: el predio con 12 m de margen, en múltiplos de 5. */
export const PLANO = {xMin: -155, xMax: 110, zMin: -100, zMax: 110, pxPorMetro: 6};

/** Contorno completo de OpenStreetMap (way/96166907). Incluye el parque de la fuente, al otro lado de la calle Tepeticpac. */
export const CONTORNO_OSM = [[-139.2, -9.4], [-73.3, 93.4], [23.7, 31.3], [93.0, -13.1], [148.3, -58.0], [116.4, -96.8], [72.3, -62.8], [22.4, -26.1], [-17.0, -87.7]];
/** Predio del mapa: el contorno de OSM cortado 4 m antes del eje de la calle Tepeticpac (way/904217532). El corte es aproximado. */
export const PREDIO = [[-139.2, -9.4], [-73.3, 93.4], [23.7, 31.3], [93.0, -13.1], [95.0, -14.7], [90.5, -22.0], [75.5, -41.5], [66.5, -52.8], [61.4, -54.8], [22.4, -26.1], [-17.0, -87.7]];

export const EDIFICIOS = [
  {id: 'gobierno', nombre: 'Edificio de Gobierno', corto: 'G', osm: 'way/324526718', precision: 'dato', niveles: 2, entrepiso: 4.2, pretil: 0.9,
    nivelesFuente: 'Planta baja y primer nivel en la página de instalaciones de la UPIIT. Los metros son supuestos.',
    uso: 'Es la huella mayor. Se identifica con el Edificio de Gobierno por su tamaño y por la dirección; ninguna fuente lo rotula sobre un plano.',
    // Cubierta clara de la sala mayor, más alta que el resto (vista satelital de Google Maps, sólo para mirar; contorno estimado).
    cubiertaClara: [[-70,-2],[-71.5,-11.5],[-65.5,-18],[-55,-22.5],[-44,-24.5],[-30,-13],[-28,-5],[-28.5,4],[-33,13],[-39,19.5],[-53,16],[-64,9.5]],
    contorno: [[-84.9, 3.9], [-78.6, 13.0], [-71.1, 19.2], [-63.0, 24.2], [-52.1, 27.0], [-42.7, 30.0], [-35.1, 33.0], [-29.7, 34.6], [-19.2, 21.4], [-20.3, 19.0], [-17.5, 12.0], [-6.8, 3.8], [-14.3, -8.6], [-8.1, -19.0], [-13.8, -25.2], [-30.4, -40.6], [-40.3, -31.5], [-40.0, -28.4], [-48.4, -27.7], [-56.0, -25.7], [-67.8, -21.0], [-74.9, -14.5], [-71.5, -3.8]]},
  {id: 'norte', nombre: 'Edificio norte', corto: 'N', osm: 'way/324526719', precision: 'dato', niveles: 1, entrepiso: 4.6, pretil: 0.7,
    nivelesFuente: 'Sin dato: un nivel supuesto.', uso: 'Uso por confirmar.',
    contorno: [[-63.4, -52.0], [-50.4, -30.0], [-23.1, -47.7], [-35.8, -68.6]]},
  {id: 'oriente', nombre: 'Plataforma oriente', corto: 'O', osm: 'Google Open Buildings 76F38QF8+CV9V', precision: 'aproximado', plataforma: true, niveles: 1, entrepiso: 0.12, pretil: 0,
    nivelesFuente: 'Plataforma abierta a ras de suelo, espesor supuesto.', uso: 'La huella de Google Open Buildings (confianza 0.78) coincide con las gradas curvas visibles en Esri. Posible ágora.',
    contorno: [[42.5, -16.3], [51.4, -16.8], [51.5, -14.7], [61.5, -15.2], [61.4, -17.2], [67.6, -17.5], [66.5, -40.8], [46.5, -39.9], [47.0, -29.4], [41.9, -29.2]]},
  {id: 'menor-noreste', nombre: 'Construcción menor del lindero norte', corto: '', osm: 'Google Open Buildings 76F38QF8+HJ8J', precision: 'dato', ligera: true, niveles: 1, entrepiso: 2.8, pretil: 0,
    nivelesFuente: 'Sin dato: un nivel supuesto.', uso: 'Volumen de 20 m² que sólo detecta Google Open Buildings (confianza 0.70). Uso por confirmar.',
    contorno: [[-14.9, -65.5], [-10.9, -67.1], [-12.7, -71.5], [-16.6, -69.9]]},
];

/** Lo que las fuentes nombran sin decir dónde está. Su lugar es una propuesta. */
export const SUPERFICIES = [
  {id: 'patio-poniente', nombre: 'Patio poniente', precision: 'aproximado', y: 0.09,
    nota: 'Esri muestra piso claro con dos franjas junto a Justo Sierra. La detección de Microsoft se interpreta como pavimento, con continuidad hasta la esquina sur.',
    franjas: [[[-114, 18], [-105, 12.5], [-79, 54], [-88, 59.5]], [[-103, 11.6], [-100.6, 10.1], [-74.6, 51.6], [-77, 53.1]]],
    contorno: [[-136, -9.5], [-93, -32.5], [-90.6, -29.8], [-81.8, -8.1], [-89, -5], [-86.4, 2], [-66, 45], [-66, 58], [-55.5, 80.5], [-74, 89], [-83, 73], [-88.8, 59.8], [-120, 18.5]]},
  {id: 'explanada', nombre: 'Explanada frontal', precision: 'aproximado', y: 0.1,
    nota: 'La nombran la página de instalaciones y la memoria 2023. Se coloca entre el edificio y el bulevar; su borde es supuesto.',
    contorno: [[-66, 23], [-29, 33], [-20, 21], [6, 35], [5, 42], [-55, 80.5], [-66, 58]]},
  {id: 'patio-maniobras', nombre: 'Patio de maniobras', precision: 'aproximado', y: 0.09,
    nota: 'La página de instalaciones lo sitúa en la zona de aulas. Aquí va entre Gobierno y el ágora, que es una suposición.',
    contorno: [[-5, -7], [-12.5, -9], [-6.5, -19], [-9, -27], [10, -41], [22.5, -21.5], [40, -34], [40, -14], [9, 3]]},
  {id: 'estacionamiento', nombre: 'Estacionamiento', precision: 'aproximado', y: 0.08, cajones: true,
    nota: 'La memoria 2023 lo menciona con cajones para personas con discapacidad. Se coloca al final del acceso vehicular de OSM; tamaño y cajones supuestos. En la vista satelital de 2026 es una explanada de concreto sin autos.',
    contorno: [[9, 5], [40, -11.5], [66, -12.5], [80, -10], [62, 4.2], [26, 27.5]]},
];
/** Acceso vehicular: way/324526720. */
export const CALLE = {id: 'acceso-vehicular', nombre: 'Acceso vehicular', precision: 'dato', ancho: 5, osm: 'way/324526720', puntos: [[93.3, -11.7], [65.9, -7.7], [38.3, 6.1]]};
/** Filas de cajones [inicio, fin, lado]. Número y lugar supuestos. */
export const CAJONES = [{a: [17, 7.2], b: [36, -3.2], lado: 1, discapacidad: 2}];

/** Luminarias ilustrativas del visor: no salen de ninguna fuente. */
export const LUMINARIAS = [[-60, 52], [-44, 66], [-14, 50], [-100, -20], [-108, 20], [-84, 40], [6, -30], [30, -18], [24, 20], [48, 6]];

export const DOMO = {id: 'domo', nombre: 'Domo', precision: 'aproximado', centro: [-24.5, -13], radio: 3.4,
  nota: 'Torre cilíndrica blanca rematada en domo, visible en fotos y en la vista satelital. Que sea el domo que nombra el IPN es una suposición; medidas estimadas.'};
export const AGORA = {id: 'agora', nombre: 'Ágora', precision: 'aproximado', centro: [56.8, -28], radio: 9.4,
  nota: 'La UPIIT menciona un ágora al aire libre. Ubicación aproximada por las gradas semicirculares que se ven en Esri hacia Tepeticpac.'};
export const CASETA = {id: 'caseta', nombre: 'Entrada principal y caseta', precision: 'aproximado', centro: [-22.5, 56.5], giro: -0.569,
  nota: 'La memoria 2024 habla de una caseta de vigilancia en la entrada principal. El lugar sobre el bulevar es supuesto.'};
/** Puerta del Edificio de Gobierno, frente a la escalinata curva. Lugar aproximado. */
export const PUERTA = {lado: 7, precision: 'aproximado'};

/** Cuerpos altos y anexo que muestran la vista satelital, Street View y fotos publicadas. Contornos y alturas estimados a ojo, sin calco. */
export const VOLUMENES = {
  sala: {alto: 13}, torre: {alto: 19, contorno: [[-39.2, -30.6], [-30.4, -39.2], [-15.8, -25.6], [-24.6, -17.4]]},
  cilindro: {alto: 18, centro: DOMO.centro, radio: DOMO.radio}, chimenea: {alto: 17, centro: [-36.5, 9], radio: 2.5},
  escalinata: {centro: [-34.5, 20], r0: 11, r1: 21, a0: -0.12, a1: 1.02, franjas: 9},
};
export const ANEXO = {id: 'nororiente', nombre: 'Edificio nororiente', precision: 'aproximado', alto: 6.4, contorno: [[-22, -50.5], [-6.5, -66], [20.5, -27], [14, -22.8], [5, -20.2], [-5, -20]], tragaluz: [[-16.6, -40.5], [-6.6, -49], [2, -38], [-8, -29.6]],
  nota: 'Edificio de techo rojizo con tragaluz oscuro y frente blanco curvo, visible en la vista satelital y en Street View. No está en OpenStreetMap: contorno estimado a ojo. Uso por confirmar.'};
