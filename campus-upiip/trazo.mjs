// Trazo propio de la UPIIP Palenque. Es la fuente de todo lo demás: escena, plano, GLB, zonas y tabla de revisión.
// Coordenadas locales en metros desde ORIGEN: +x al este, +z al sur (misma convención que los demás planteles).
//
// De dónde sale: contornos de cubiertas, andadores y canchas medidos a ojo sobre Esri World Imagery (nivel 18, 0.57 m por píxel,
// consulta del 24 dic 2026). No se guarda ninguna imagen. OpenStreetMap no tiene el plantel. Fuentes completas en FUENTES.md.
//
// `precision` de cada pieza:
//   'medido'       contorno visible y nítido en la imagen; error estimado de 1 a 3 m, más el de la propia imagen
//   'aproximado'   se ve, pero la forma, la altura o el uso son estimados
//   'ilustrativo'  no se ve en la fuente; se dibuja para dar contexto y se dice en el visor

export const ORIGEN = [17.5349, -91.9940];
export const NOMBRE = 'UPIIP';
export const TITULO = 'Unidad Profesional Interdisciplinaria de Ingeniería, campus Palenque';

/** Encuadre fijo de plano_2d.png y de georreferencia.json. */
export const PLANO = {xMin: -250, xMax: 250, zMin: -215, zMax: 228, pxPorMetro: 4};

/** Contorno aproximado: ver «Predio» en FUENTES.md. Los lados siguen el claro norte, la carretera 199 y el camino al aeropuerto; cierra en 14.67 ha. */
export const PREDIO = [[-231, -204.3], [236.4, -117.8], [217.7, 217.0], [-240.6, 88.2]];

// Alturas en metros: `bajo` es el alero de la fachada de cristal y `alto` el de la fachada de celosía.
// Dos niveles y techo de un agua: se cuentan en las fotos del conjunto norte. Los metros son estimados (sombras y niveles).
const AULA = {niveles: 2, bajo: 7.0, alto: 10.0};
const POR_CONFIRMAR = 'Uso por confirmar.';
const NORTE = 'Conjunto norte. La memoria 2024 de la unidad da en servicio los edificios de Aulas 1, 2 y 3 y Gobierno, pero ninguna fuente dice cuál es cuál.';
const SUR = 'Conjunto sur, aún con tierra alrededor en la imagen. Fachadas supuestas: sólo se ve la cubierta.';

/**
 * Barras: cada tramo es [bajoA, bajoB, altoB, altoA]: la arista A–B del alero bajo y, enfrente, la del alero alto.
 * `enlace` es el cubo acristalado que une dos tramos.
 */
export const EDIFICIOS = [
  {id: 'norte-1', nombre: 'Edificio norte 1', corto: 'N1', forma: 'barra', ...AULA, precision: 'medido', fotos: true, zonaUso: NORTE,
    tramos: [[[-30.5, -147], [24.2, -137], [22.9, -122.2], [-33.6, -132]], [[24.7, -136.8], [81.9, -136], [83.8, -120.6], [23.5, -121.7]]]},
  {id: 'norte-2', nombre: 'Edificio norte 2', corto: 'N2', forma: 'barra', ...AULA, precision: 'medido', fotos: true, zonaUso: NORTE,
    tramos: [[[20.6, -98.2], [84.5, -88], [82.2, -73.2], [18.1, -83.7]]]},
  {id: 'norte-3', nombre: 'Edificio norte 3', corto: 'N3', forma: 'barra', ...AULA, precision: 'medido', fotos: true, zonaUso: NORTE,
    tramos: [[[-23.3, -94.8], [39.3, -58.6], [33.6, -45.5], [-30.6, -84.2]], [[45.4, -53.5], [85.8, -50], [87.7, -34.3], [44.7, -38.6]]],
    enlace: [[39.3, -58.6], [45.4, -54], [44.7, -39.7], [33.6, -45.5]]},
  {id: 'norte-4', nombre: 'Edificio norte 4', corto: 'N4', forma: 'barra', ...AULA, precision: 'medido', fotos: true, zonaUso: NORTE,
    tramos: [[[91.9, -92.9], [135.9, -124.5], [146.4, -113.7], [102.5, -82]]]},
  {id: 'norte-5', nombre: 'Edificio norte 5', corto: 'N5', forma: 'barra', ...AULA, celosia: 'inclinada', precision: 'medido', fotos: true, zonaUso: NORTE,
    tramos: [[[100.4, -66], [125.2, -79.4], [133.6, -67.9], [111.1, -53]], [[133.6, -85.2], [173.5, -112.2], [182.4, -100.2], [142.9, -73]]],
    enlace: [[125.2, -79.4], [133.6, -85.2], [142.9, -73], [133.6, -67.9]]},

  {id: 'abanico-norte', nombre: 'Edificio en abanico norte', corto: 'AN', forma: 'abanico-norte', niveles: 2, bajo: 8.6, alto: 10.2, precision: 'medido', fotos: true,
    zonaUso: 'Junto al acceso. Cubierta curva, muros color terracota y armaduras de acero al sureste. ' + POR_CONFIRMAR,
    curva: [[145.9, -25.3], [152.2, -39.5], [160, -50.1], [170, -59], [178.9, -64.6], [187.9, -68.5], [194, -70.7]],
    frente: [[159.5, -20], [167.8, -25], [179, -33.4], [190.1, -41.7], [201, -47.3]],
    porche: [[178.8, -1.5], [184.6, -12.6], [190.4, -22.8], [196.4, -32.4], [202.4, -40.5]]},
  {id: 'edificio-anular', nombre: 'Edificio anular', corto: 'EA', forma: 'anillo', niveles: 1, bajo: 3.4, alto: 3.4, precision: 'medido', fotos: true,
    zonaUso: 'Anillo bajo con azotea transitable y patio al centro, frente al acceso. ' + POR_CONFIRMAR,
    centro: [189.7, 36.4], radio: 27.9, patio: 14.6,
    huecos: [{c: [184.7, 12.3], a: 9.2, f: 5}, {c: [174.4, 46.4], a: 6.6, f: 6}]},
  {id: 'abanico-sur', nombre: 'Edificio en abanico sur', corto: 'AS', forma: 'abanico-sur', niveles: 2, bajo: 8.0, alto: 9.4, precision: 'medido', fotos: false,
    zonaUso: SUR + ' ' + POR_CONFIRMAR,
    concava: [[144.1, 57.7], [150, 61.4], [160, 66.7], [170, 70.9], [182.3, 73.9], [196.8, 76.4], [216.5, 78.3]],
    convexa: [[152.2, 91.2], [160, 94.3], [170, 98.2], [182.3, 101.7], [196.8, 104.3], [213, 105.7]]},

  {id: 'sur-1', nombre: 'Edificio sur 1', corto: 'S1', forma: 'barra', ...AULA, precision: 'medido', fotos: false, zonaUso: SUR + ' ' + POR_CONFIRMAR,
    tramos: [[[-103.3, 38.4], [-57, 38.4], [-58.4, 55.3], [-104.9, 55.4]], [[-56.6, 38.4], [101.7, 63.9], [98, 81.8], [-58.1, 55.9]]]},
  {id: 'sur-2', nombre: 'Edificio sur 2', corto: 'S2', forma: 'barra', ...AULA, precision: 'medido', fotos: false, zonaUso: SUR + ' ' + POR_CONFIRMAR,
    tramos: [[[-110.9, 71.3], [-54.6, 71.3], [-54.9, 88.4], [-112.2, 88.5]]]},
  {id: 'sur-3', nombre: 'Edificio sur 3', corto: 'S3', forma: 'nave', niveles: 1, bajo: 4.6, alto: 5.8, precision: 'aproximado', fotos: false,
    zonaUso: SUR + ' El arbolado tapa su borde sur. ' + POR_CONFIRMAR,
    contorno: [[-117.6, 102.9], [-65.1, 113.5], [-69.2, 130.4], [-120.4, 119.2]]},
  {id: 'nave-poniente', nombre: 'Nave poniente', corto: 'NP', forma: 'nave', niveles: 1, bajo: 6.6, alto: 8.6, precision: 'medido', fotos: false,
    zonaUso: SUR + ' Por su fondo de 25 m podría alojar laboratorios pesados; es una suposición.',
    contorno: [[-19.7, 87.4], [94, 87.4], [73.8, 122.4], [51.2, 122.4], [51.2, 112.7], [-21.2, 112.4]]},
  {id: 'nave-oriente', nombre: 'Nave oriente', corto: 'NO', forma: 'nave', niveles: 1, bajo: 6.6, alto: 8.6, precision: 'medido', fotos: false,
    zonaUso: SUR + ' Por su fondo de 24 m podría alojar laboratorios pesados; es una suposición.',
    contorno: [[90.9, 98.6], [159.7, 98.7], [164, 118.8], [130.6, 118.8], [129.5, 122.6], [76.6, 122.6]]},
  {id: 'anexo-oriente', nombre: 'Anexo de la nave oriente', corto: 'AO', forma: 'nave', niveles: 1, bajo: 3.8, alto: 4.2, precision: 'medido', fotos: false,
    zonaUso: SUR + ' ' + POR_CONFIRMAR, contorno: [[134.3, 119.6], [165, 119.6], [168.3, 131], [133.5, 131]]},
];

/** Construcciones menores que se ven en la imagen y no se pudieron identificar. */
export const MENORES = [
  {id: 'equipo-central', nombre: 'Construcción baja sin identificar', precision: 'aproximado', alto: 2.4, contorno: [[111, 86.5], [129.2, 86.5], [129.2, 95.6], [111, 95.6]], color: '#b7b2a2'},
  {id: 'instalacion-bosque', nombre: 'Instalación entre los árboles, sin identificar', precision: 'aproximado', alto: 1.8, contorno: [[-127.7, -19.4], [-105.4, -16.6], [-106.2, -9.8], [-128.4, -12.8]], color: '#cfcfca'},
  {id: 'estructura-canchas', nombre: 'Estructura ligera junto a las canchas, sin identificar', precision: 'aproximado', alto: 2.4, contorno: [[-213.5, -135], [-200.6, -129.6], [-203.4, -125], [-215, -130.8]], color: '#d8d8d2'},
];

/** Vagón del Metro de la Ciudad de México entregado a la unidad (memoria 2024 e informe 2024). Se ve como una pieza naranja. */
export const VAGON = {id: 'vagon-metro', nombre: 'Vagón del Metro', centro: [180.8, 112.4], largo: 17.2, ancho: 2.5, alto: 3.6, giro: 0.03, via: 27, precision: 'medido'};
export const PATIO_REJA = {id: 'patio-reja', nombre: 'Patio con reja', contorno: [[168.4, 116.2], [198.2, 115.2], [198.6, 130.4], [169.2, 131]], precision: 'aproximado'};

/** Superficies de concreto y canchas. */
export const SUPERFICIES = [
  {id: 'explanada-triangular', nombre: 'Explanada entre N1 y N2', tipo: 'concreto', precision: 'medido', contorno: [[74.5, -120.4], [83.4, -120.4], [91, -88], [89, -72], [83, -72.6], [84.8, -88], [70.2, -90.4]]},
  {id: 'andador-n3', nombre: 'Andador al sur de N3', tipo: 'concreto', precision: 'medido', contorno: [[-34.6, -83.4], [-30.4, -83.8], [33.4, -44.9], [44.6, -38], [88, -33.6], [97.6, -38.4], [103.8, -36.4], [101, -30.2], [90, -28], [45, -32.4], [36, -36.4], [-20, -70.6]]},
  {id: 'plaza-acceso', nombre: 'Plaza de acceso', tipo: 'concreto', precision: 'medido', contorno: [[210.2, 7.6], [216, 6.6], [222.4, 3], [227.4, 4.4], [226.6, 14], [227.6, 25], [227.8, 36.8], [218, 36.8], [216.4, 26], [212.4, 17]]},
  {id: 'glorieta-sur', nombre: 'Encuentro de andadores al sureste', tipo: 'concreto', precision: 'medido', contorno: [[212.4, 112.4], [219.4, 109.4], [225, 112.6], [221.8, 118], [217.6, 126], [212.6, 123]]},
  {id: 'explanada-sur', nombre: 'Explanada de concreto sur', tipo: 'concreto', precision: 'medido', contorno: [[32.3, 127], [151.6, 155.6], [142.7, 173.4], [100.3, 166.7], [40.1, 153.3]],
    // Paños aproximados [u inicial, u final, v inicial, v final, acabado] sobre las cuatro esquinas exteriores.
    tonos: [[0.56, 0.58, 0.03, 0.96, 'junta'], [0.60, 0.97, 0.63, 0.95, 'concretoClaro']],
    nota: 'La franja transversal se distingue por el tono de la losa. El estacionamiento anunciado en 2023 sigue sin localizarse. No se ven cajones pintados.'},
  {id: 'cancha-usos-multiples', nombre: 'Cancha de usos múltiples', tipo: 'cancha-concreto', precision: 'medido', contorno: [[-130, -186.4], [-88, -170.4], [-101.4, -137.6], [-141.6, -158.4]],
    tonos: [[0.25, 0.45, 0.04, 0.85, 'concreto'], [0.51, 0.73, 0.03, 0.70, 'concretoClaro']],
    nota: 'Cambios de tono sobre el concreto, de extensión aproximada. No se distinguen líneas de juego.'},
  {id: 'andador-canchas', nombre: 'Andador entre futbol 7 y softbol', tipo: 'concreto', precision: 'medido', contorno: [[-178, -178], [-169.6, -165.4], [-196.4, -127.4], [-200.8, -128.6], [-190.6, -150]]},
];
export const FUTBOL7 = {id: 'futbol-7', nombre: 'Cancha de futbol 7', contorno: [[-207, -189], [-178.4, -177], [-200, -131], [-226, -143.6]], precision: 'medido'};
export const SOFTBOL = {id: 'softbol', nombre: 'Campo de softbol', precision: 'medido', home: [-171, -156], izquierda: [-211, -92], derecha: [-106.4, -112],
  jardin: [[-211, -92], [-203.5, -84.5], [-193, -80], [-180, -78.4], [-164, -79.4], [-149, -82.4], [-134, -88.6], [-121, -97.4], [-112.4, -105.6], [-106.4, -112]],
  cuadro: [[-171, -155], [-149, -134.5], [-162, -115.5], [-182, -129]], pista: 4.6};

/** Andadores: línea central y ancho en metros. */
export const ANDADORES = [
  {id: 'eje-canchas-norte', nombre: 'Andador norte de futbol 7', ancho: 4, precision: 'medido', puntos: [[-207, -192.4], [-177.4, -179.6]]},
  {id: 'eje-canchas-poniente', nombre: 'Andador poniente de futbol 7', ancho: 3.4, precision: 'medido', puntos: [[-207.6, -192.2], [-217, -170.6], [-228.4, -144.4]]},
  {id: 'eje-canchas', nombre: 'Andador principal de las canchas', ancho: 9.4, precision: 'medido', puntos: [[-174, -174], [-140, -149.6], [-106, -126.4]]},
  {id: 'eje-canchas-oriente', nombre: 'Llegada a las canchas', ancho: 5, precision: 'medido', puntos: [[-106, -124.6], [-97.6, -117], [-84, -110.6], [-67, -105.4]]},
  {id: 'eje-canchas-ramal', nombre: 'Ramal de la cancha de usos múltiples', ancho: 5, precision: 'medido', puntos: [[-106, -131.4], [-94, -129.6], [-82, -119], [-67, -105.4]]},
  {id: 'eje-canchas-aulas', nombre: 'Andador entre canchas y aulas', ancho: 3.2, precision: 'medido', puntos: [[-67, -105.4], [-51, -97], [-34, -83.4]]},
  {id: 'borde-softbol-poniente', nombre: 'Borde poniente del softbol', ancho: 3.6, precision: 'medido', puntos: [[-198.6, -128], [-209, -112], [-221, -94]]},
  {id: 'borde-softbol-sur', nombre: 'Borde curvo del softbol', ancho: 5, precision: 'medido', puntos: [[-220.4, -94], [-206, -84], [-196.6, -75], [-189.4, -73.6], [-166, -74.6], [-146, -78.4], [-130, -85], [-119, -92.4], [-108.6, -103.4], [-99, -115.6]]},
  {id: 'paso-poniente-n1', nombre: 'Paso poniente de N1', ancho: 2.4, precision: 'medido', puntos: [[-36, -131], [-39.6, -112], [-51, -98]]},
  {id: 'banqueta-norte-n1', nombre: 'Banqueta norte de N1', ancho: 1.8, precision: 'medido', puntos: [[-33.4, -149.2], [24.4, -139.4], [79.6, -138.4]]},
  {id: 'paso-n1-n2', nombre: 'Paso entre N1 y N2', ancho: 3.4, precision: 'medido', puntos: [[23.8, -121], [29.4, -98]]},
  {id: 'banqueta-sur-n1', nombre: 'Banqueta sur de N1', ancho: 3.4, precision: 'medido', puntos: [[26, -118.2], [56.4, -118.2]]},
  {id: 'banqueta-norte-n2', nombre: 'Banqueta norte de N2', ancho: 1.6, precision: 'medido', puntos: [[20.4, -100], [70, -91.8]]},
  {id: 'paso-n2-n3', nombre: 'Paso entre N2 y N3', ancho: 3, precision: 'medido', puntos: [[27.8, -81], [30, -74.6], [46.6, -65.4], [41.6, -57.4]]},
  {id: 'eje-norte', nombre: 'Andador central del conjunto norte', ancho: 5, precision: 'medido', puntos: [[86.4, -76], [91.4, -56], [98.4, -36.4]]},
  {id: 'paso-n4', nombre: 'Llegada a N4', ancho: 3, precision: 'medido', puntos: [[88.4, -76.4], [100, -82.4]]},
  {id: 'paso-n5', nombre: 'Llegada a N5', ancho: 3.8, precision: 'medido', puntos: [[106.4, -50.6], [101, -36]]},
  {id: 'puente', nombre: 'Paso entre los conjuntos norte y sur', ancho: 7, precision: 'aproximado', puente: true, puntos: [[99.4, -34.6], [106, -21.6], [113.4, -8.4]]},
  {id: 'circuito-norte', nombre: 'Andador curvo al acceso', ancho: 4.2, precision: 'medido', puntos: [[113, -7.4], [118.6, -9.6], [127, -12], [136, -12.6], [143.6, -11.2], [150.4, -7], [157, -2.4], [164.4, 1.2], [173, 2.7], [184, 2.5], [195, 2.2], [203.4, 3.6], [212, 8.4]]},
  {id: 'circuito-poniente', nombre: 'Andador curvo al conjunto sur', ancho: 4.2, precision: 'medido', puntos: [[113, -6.6], [110.4, 0], [109.4, 9], [109.5, 18.6], [107.8, 29], [104, 38.4], [103.6, 46], [105.6, 56], [107.4, 64], [107.4, 77], [106, 87], [101, 93.2], [91, 94.4]]},
  {id: 'paso-abanico', nombre: 'Andador del abanico norte', ancho: 3, precision: 'medido', puntos: [[209.6, 4], [200, -5], [185.6, -14.6]]},
  {id: 'borde-acceso-sur', nombre: 'Andador del acceso hacia el sur', ancho: 4, precision: 'medido', puntos: [[221.6, 36], [222, 55], [219.8, 76], [218, 96], [217.4, 112]]},
  {id: 'curva-anular-1', nombre: 'Andador curvo interior junto al anular', ancho: 3, precision: 'medido', puntos: [[174.4, 65], [183, 68.6], [192, 69.2], [202, 66.6], [210.6, 61], [217.6, 53.6], [220.6, 47]]},
  {id: 'curva-anular-2', nombre: 'Andador curvo exterior junto al anular', ancho: 3, precision: 'medido', puntos: [[192, 73], [200.6, 72.4], [208.6, 68], [215.4, 61.4], [220.6, 53.6]]},
  {id: 'llegada-explanada', nombre: 'Llegada a la explanada sur', ancho: 5.4, precision: 'medido', puntos: [[216.4, 119], [209, 128.6], [197, 132.4], [181, 137], [169, 141], [160, 147.6], [150.4, 156.6]]},
  {id: 'banqueta-s1', nombre: 'Banqueta sur de S1', ancho: 2.6, precision: 'medido', puntos: [[-54.6, 58.8], [20, 71.4], [97.6, 84.4]]},
  {id: 'paso-s1-s2', nombre: 'Paso entre S1 y S2', ancho: 1.8, precision: 'aproximado', puntos: [[-109.6, 57], [-113.6, 69]]},
  {id: 'paso-s2-s3', nombre: 'Paso entre S2 y S3', ancho: 1.9, precision: 'aproximado', puntos: [[-119.6, 88], [-120.2, 101]]},
  {id: 'camino-norte', nombre: 'Camino de tierra del noreste', ancho: 5.6, precision: 'medido', tierra: true, puntos: [[184, -119], [199, -117], [212, -112], [218, -104], [219.4, -86], [217, -62], [213.6, -41], [216.6, -26], [218, -8], [217.4, 4]]},
  {id: 'vereda-bosque', nombre: 'Vereda a la instalación entre los árboles', ancho: 2.6, precision: 'aproximado', tierra: true, puntos: [[-117, -10], [-119, 8], [-113, 22], [-107, 32]]},
];

/** Acceso: caseta, letrero y portones sobre la carretera 199. Lugar visible en la imagen; forma tomada de fotos. */
export const ACCESO = {centro: [229.2, 16.4], ancho: 21, precision: 'aproximado'};

/** Contexto fuera del predio. Sólo se dibuja en el visor: no entra al GLB ni al plano. */
export const CONTEXTO = [
  {id: 'carretera-199', nombre: 'Carretera federal 199', ancho: 17, puntos: [[262, -300], [254.6, -118], [246, 20], [237, 190], [231, 330]]},
  {id: 'camino-aeropuerto', nombre: 'Camino al aeropuerto', ancho: 9, puntos: [[-420, 97], [-239, 147.8], [-35.4, 205], [120, 249], [236, 281]]},
  {id: 'vialidad-oriente', nombre: 'Vialidad al oriente de la carretera', ancho: 15, puntos: [[250, 4], [330, 14], [470, 34]]},
];
