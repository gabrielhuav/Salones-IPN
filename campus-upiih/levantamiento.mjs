// Inventario del plantel en unidades del croquis del IPN (píxeles de control.json; x al este, y al sur).
// construir-maqueta.mjs lo convierte a metros. Cada elemento lleva su certeza y sus fuentes:
//   A  documentado: posición y forma salen del croquis oficial (contrastado con OSM) y el aspecto, de una foto oficial.
//   B  parcial: posición documentada; alguna medida o el detalle constructivo es estimado.
//   C  aproximado: una fuente oficial muestra que existe, pero la posición o el tamaño están estimados.
//   D  ilustrativo: ambientación sin fuente propia (matorral, autos, personas).

export const FUENTES = {
  F1: {titulo: 'Programa Interno de Protección Civil 2024-2025, CECyT 16 «Hidalgo», IPN', url: 'https://www.test.desarrolloweb.ipn.mx/assets/files/cecyt16/docs/2024/Proteccion%20Civil/programa-interno-pc-2024-25.pdf', uso: 'Croquis del conjunto (fig. 5.1), tabla de edificios y niveles (tabla 1), foto aérea (fig. 3.2) y fotos de fachadas y accesos (figs. 3.3 a 3.12).'},
  F2: {titulo: 'OpenStreetMap, centros de 13 objetos vistos en sus fichas de Mapcarta', url: 'https://mapcarta.com/W731794876', uso: 'Georreferencia, alturas y posición de las canchas y del arcotecho. © colaboradores de OpenStreetMap, ODbL 1.0.'},
  F4: {titulo: 'Esri World Imagery z19', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer', uso: 'Cubiertas, malla y pavimento interpretados el 27 dic 2026. Fecha de toma desconocida.'},
  F5: {titulo: 'OpenStreetMap, polígono 731794876 y huellas', url: 'https://www.openstreetmap.org/way/731794876', uso: 'Contraste del conjunto, canchas y cafetería exterior. © colaboradores de OpenStreetMap, ODbL 1.0.'},
  F3: {titulo: 'La Jornada, 13 de julio de 2021', url: 'https://www.jornada.com.mx/notas/2021/07/13/estados/desde-hace-2-anos-el-ipn-pachuca-sufre-robos-de-equipo-especializado/', uso: 'Barda perimetral inconclusa, predio de 60 ha y paneles solares retirados del Edificio 5.'},
};

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const circulo = (cx, cy, r, n = 48) => Array.from({length: n}, (_, i) => [cx + r * Math.cos(i / n * Math.PI * 2), cy + r * Math.sin(i / n * Math.PI * 2)]);

/** Recorte de trabajo: el conjunto construido y su orilla. No es el lindero del predio de 60 ha, que no se pudo consultar. */
export const AMBITO = rect(249, 15, 1343, 803);

/** Bloque de aulas: 183 × 29.5 unidades con el cubo de escaleras saliente al norte, igual en los cinco edificios del croquis. */
const aulas = (x0, ySur) => {
  const y1 = ySur, y0 = ySur - 29.5;
  return [[x0, y0], [x0 + 62, y0], [x0 + 62, y0 + 3], [x0 + 84, y0 + 3], [x0 + 84, y0 - 13], [x0 + 102, y0 - 13], [x0 + 102, y0 + 3], [x0 + 125, y0 + 3], [x0 + 125, y0], [x0 + 183, y0], [x0 + 183, y1], [x0, y1]];
};

export const EDIFICIOS = [
  {id: '1', nombre: 'Edificio 1 · Aulas y oficinas (CECyT 16)', corto: '1', tipo: 'aulas', pisos: 4, alto: 12, poligono: aulas(924.5, 449.5), certeza: 'A', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaAulas',
    evidencia: 'Croquis fig. 5.1; 4 niveles en tabla 1; fachada sur en figs. 3.2 y 3.3, norte y testero poniente en fig. 3.6.'},
  {id: '2', nombre: 'Edificio 2 · Aulas y oficinas (CECyT 16)', corto: '2', tipo: 'aulas', pisos: 4, alto: 12, poligono: aulas(601.5, 446.5), certeza: 'A', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaAulas', paneles: [[8, 78], [108, 176]],
    evidencia: 'Croquis fig. 5.1; 4 niveles y elevador en operación; fachada sur y paneles solares en fig. 3.2, testero oriente en fig. 3.5.'},
  {id: '3', nombre: 'Edificio 3 · Aulas, laboratorios y oficinas (CECyT 16 y UPIIH)', corto: '3', tipo: 'aulas', pisos: 4, alto: 12, poligono: aulas(601.5, 340.5), certeza: 'A', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaAulas',
    evidencia: 'Croquis fig. 5.1; 4 niveles, responsable UPIIH; fachada norte en fig. 3.6, sur en fig. 3.2.'},
  {id: '4', nombre: 'Edificio 4 · Salas de cómputo y oficinas (CECyT 16 y UPIIH)', corto: '4', tipo: 'aulas', pisos: 3, alto: 9, poligono: aulas(596.5, 220.5), certeza: 'A', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaClara',
    evidencia: 'Croquis fig. 5.1; 3 niveles en tabla 1; fachada norte en fig. 3.7, cubierta en fig. 3.2.'},
  {id: '5', nombre: 'Edificio 5 · Aulas, laboratorios y oficinas (UPIIH)', corto: '5', tipo: 'aulas', pisos: 4, alto: 12, poligono: aulas(632.5, 147.5), certeza: 'A', fuentes: ['F1', 'F2', 'F3'], techo: 'azoteaAulas', paneles: [[6, 60], [104, 178]], filasPanel: 2,
    evidencia: 'Croquis fig. 5.1; 4 niveles y elevador en operación; pórtico sur y escalera central en fig. 3.7. F3 informa que los paneles fueron retirados en 2021; la revisión del 29 dic 2026 vio otra vez dos hileras. Número estimado.'},
  {id: '6', nombre: 'Edificio 6 · Laboratorios Pesados (CECyT 16)', corto: '6', tipo: 'pesados', pisos: 2, alto: 8, poligono: [[332.5, 316.5], [450.5, 316.5], [450.5, 342.5], [482.5, 342.5], [482.5, 429.5], [332.5, 429.5]], portico: rect(450.5, 316.5, 482.5, 342.5), certeza: 'B', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaLab',
    evidencia: 'Croquis fig. 5.1; 2 niveles; pórtico de acceso en esquina en fig. 3.8 y tono rojizo en F4; la cubierta blanca se vio en la revisión del 29 dic 2026. El fondo del pórtico (11 × 9 m) y la esquina noreste se dedujeron de la foto aérea y de la ruta de evacuación.'},
  {id: '7', nombre: 'Edificio 7 · Laboratorios Ligeros y oficinas (CECyT 16)', corto: '7', tipo: 'ligeros', pisos: 2, alto: 8, poligono: [[358, 114.5], [387, 114.5], [387, 100], [432, 100], [432, 114.5], [453.5, 114.5], [453.5, 231], [426, 231], [426, 245], [379, 245], [379, 231], [358, 231], [358, 194], [344, 194], [344, 148], [358, 148]], pergola: rect(453.5, 114.5, 480, 231.5), certeza: 'A', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaLigeros',
    evidencia: 'Croquis fig. 5.1 con pérgola al oriente; 2 niveles; pérgola y fachada oriente en fig. 3.10, sur y cubierta en fig. 3.2.'},
  {id: '8', nombre: 'Edificio 8 · Cafetería', corto: '8', tipo: 'cafeteria', pisos: 2, alto: 7, poligono: [[505, 38], [551, 38], [551, 86], [522, 86], [522, 71], [505, 71]], certeza: 'B', fuentes: ['F1', 'F2', 'F4'], techo: 'azoteaCafe',
    evidencia: 'Croquis fig. 5.1; 2 niveles; fachada oriente en fig. 3.9. Altura de 7 m estimada: OSM no la da.'},
  {id: 'arcotecho', nombre: 'Arcotecho de la explanada de laboratorios', corto: 'Arcotecho', tipo: 'arcotecho', pisos: 1, alto: 6, poligono: rect(499, 121, 554, 206), certeza: 'B', fuentes: ['F1', 'F2', 'F4', 'F5'],
    evidencia: 'Bóveda de lámina sobre columnas blancas en fig. 3.10; 6 m de alto en OSM. Medidas de 19 × 29 m por la huella 983728378 y F4.'},
  {id: 'velaria', nombre: 'Velaria de la cafetería', corto: '', tipo: 'velaria', pisos: 1, alto: 5, poligono: rect(560, 88, 606, 122), certeza: 'C', fuentes: ['F1', 'F4'],
    evidencia: 'Membrana blanca de dos puntas frente a la cafetería en figs. 3.9 y 3.10. Extensión estimada en F4 al sur de la cafetería.'},
  {id: 'caseta-5', nombre: 'Casetas junto al Edificio 5 · Oficinas (UPIIH)', corto: 'Casetas', tipo: 'casetas', pisos: 1, alto: 2.7, poligono: rect(820, 122, 902, 142), certeza: 'C', fuentes: ['F1'],
    evidencia: 'Rótulo «Caseta» del croquis y tabla 1 (1 nivel, oficinas). El recuadro puede estar agrandado para que quepa el letrero; aspecto supuesto.'},
  {id: 'caseta-oriente', nombre: 'Casetas al oriente · Oficinas', corto: 'Casetas', tipo: 'casetas', pisos: 1, alto: 2.7, poligono: rect(870, 151, 888, 248), certeza: 'C', fuentes: ['F1', 'F4'],
    evidencia: 'Rótulo vertical «Caseta» del croquis y tabla 1. Primera de dos hileras en F4. Aspecto supuesto.'},
  {id: 'caseta-1', nombre: 'Casetas junto al Edificio 1 · Oficinas', corto: 'Casetas', tipo: 'casetas', pisos: 1, alto: 2.7, poligono: rect(1116, 420, 1177, 448), certeza: 'C', fuentes: ['F1', 'F4'],
    evidencia: 'Rótulo «Caseta» del croquis; la foto aérea muestra dos franjas de cubierta al pie del testero. Alturas y aspecto supuestos.'},
  {id: 'taller-isisa', nombre: 'Taller mecánico de ISISA (UPIIH)', corto: 'Taller ISISA', tipo: 'taller', pisos: 1, alto: 6.2, poligono: rect(1209, 708, 1293, 736), certeza: 'C', fuentes: ['F1', 'F4'],
    evidencia: 'Muros de block aparente, cubierta curva y portón azul en fig. 3.11; 1 nivel en tabla 1. Se ajusta a la cubierta larga que muestra F4 al pie de la reja. La asociación sigue por confirmar.'},
  {id: 'vigilancia', nombre: 'Caseta de vigilancia del acceso', corto: 'Acceso', tipo: 'vigilancia', pisos: 1, alto: 3, poligono: rect(1276, 545, 1290, 555), certeza: 'C', fuentes: ['F1'],
    evidencia: 'Caseta con marquesina blanca junto a la reja en fig. 3.12. Posición y tamaño estimados.'},
  // F4: sólo se conocen las cubiertas. Los apoyos y las alturas son aproximaciones.
  ...[
    ['hilera-oriente', 'Segunda hilera junto al andador oriente', 892, 151, 912, 245],
    ['anexo-plaza', 'Cubierta junto a la plaza circular', 930, 304, 968, 357],
    ['anexo-taller', 'Cubierta al norte del taller', 1257, 680, 1293, 706],
    ['anexo-pesados-1', 'Anexo sur de Pesados, poniente', 374, 440, 404, 461],
    ['anexo-pesados-2', 'Anexo sur de Pesados, oriente', 460, 440, 483, 470],
    ['cubierta-frontal', 'Cubierta del andador frontal', 600, 526, 715, 548],
    // Cuatro filas, cada una con dos cubiertas separadas por una franja oscura.
    ...[940, 995, 1046, 1098].flatMap((x, i) => [0, 1].map(j => {
      const y = 160 - i * 4 + j * 55;
      return ['modulo-' + (i + 1) + '-' + (j + 1), 'Cubierta noreste ' + (i + 1) + (j ? ' sur' : ' norte'), x, y, x + 43, y + 51, (i === 0 && j === 1) || (i === 2 && j === 0)];
    })),
  ].map(([id, nombre, a, b, c, d, rojiza]) => ({
    id, nombre, corto: '', tipo: 'cubierta', pisos: 1, alto: 3.2, techo: rojiza ? 'guinda' : 'lamina',
    poligono: rect(a, b, c, d), certeza: 'C', fuentes: ['F4'],
    evidencia: 'Contorno aproximado de cubierta en la imagen aérea. Uso, cerramientos y altura sin confirmar. Los apoyos son esquemáticos.',
  })),
];

/** Se conserva la huella de OSM fuera de la escena para no alterar el encuadre móvil. */
export const FUERA = [
  {id: 'cafeteria-upiih', nombre: 'Cafetería UPIIH', way: 983728636, nota: 'A unos 410 m al noreste del origen. Huella de F5 fuera del plano. Recorrido sin confirmar.'},
];

export const SUPERFICIES = [
  // Estacionamiento en tres niveles y sus islas.
  {id: 'estacionamiento', nombre: 'Estacionamiento', tipo: 'estacionamiento', poligono: [[493, 560], [1300, 560], [1300, 620], [1206, 620], [1190, 630], [1190, 638], [1250, 638], [1250, 685], [1290, 685], [1290, 737], [493, 737]], certeza: 'A', fuentes: ['F1'], evidencia: 'Contorno del croquis fig. 5.1; tres niveles en el texto; pavimento de concreto en figs. 3.2 a 3.4.'},
  {id: 'cruce-peatonal', nombre: 'Franja azul del cruce peatonal', tipo: 'azul', poligono: [[766, 562], [900, 562], [900, 577], [766, 577]], certeza: 'B', fuentes: ['F1'], evidencia: 'Pintura azulada con cruce de cebra en la foto aérea, rectificada.'},
  // Andadores de concreto estampado con franjas rojas.
  {id: 'andador-frontal', nombre: 'Andador frontal', tipo: 'andador', poligono: [[510, 560], [510, 548], [594, 548], [602, 526], [1158, 526], [1158, 560]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; piso con retícula roja en figs. 3.2 y 3.3.'},
  {id: 'eje-central', nombre: 'Eje de acceso a la plaza', tipo: 'andador', poligono: rect(823, 473, 884, 526), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; figs. 3.2 y 3.6.'},
  {id: 'plaza-sur', nombre: 'Explanada entre edificios 1 y 2', tipo: 'andador', poligono: rect(808, 413, 898, 473), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis (puesto de mando); piso en fig. 3.5.'},
  {id: 'andador-e2', nombre: 'Andador sur del Edificio 2', tipo: 'andador', poligono: rect(600, 450.5, 808, 473), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; banqueta ancha en fig. 3.2.'},
  {id: 'andador-e1', nombre: 'Andador sur del Edificio 1', tipo: 'andador', poligono: [[898, 453], [1130, 453], [1130, 473], [1037, 473], [1037, 486], [1003, 486], [1003, 473], [898, 473]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis con descanso al centro; fig. 3.2.'},
  {id: 'eje-plaza', nombre: 'Tramo entre explanada y plaza', tipo: 'andador', poligono: rect(836, 378, 873, 413), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; fig. 3.6.'},
  {id: 'plaza-circular', nombre: 'Plaza circular', tipo: 'andador', poligono: circulo(853.5, 323, 59), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; anillo pavimentado en figs. 3.2 y 3.6.'},
  {id: 'andador-e3', nombre: 'Andador sur del Edificio 3', tipo: 'andador', poligono: [[558, 344.5], [800, 344.5], [812, 366], [558, 366]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis fig. 5.1.'},
  {id: 'eje-plaza-norte', nombre: 'Tramo norte de la plaza', tipo: 'andador', poligono: rect(836, 248, 873, 270), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; fig. 3.6.'},
  {id: 'andador-e4', nombre: 'Andador sur del Edificio 4', tipo: 'andador', poligono: rect(588, 225, 866, 248), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; rampa y barandal en fig. 3.6.'},
  {id: 'andador-oriente', nombre: 'Andador oriente', tipo: 'andador', poligono: rect(827, 151, 866, 225), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; fig. 3.2.'},
  {id: 'andador-e5', nombre: 'Andador sur del Edificio 5', tipo: 'andador', poligono: [[588, 113], [628, 113], [628, 151.5], [827, 151.5], [827, 166], [588, 166]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; pórtico con escalones en fig. 3.7.'},
  {id: 'espina', nombre: 'Andador norte-sur', tipo: 'andador', poligono: [[556, 36], [609, 36], [609, 113], [588, 113], [588, 344.5], [558, 344.5], [558, 113], [556, 113]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; fig. 3.10.'},
  {id: 'plaza-laboratorios', nombre: 'Explanada de laboratorios', tipo: 'andador', poligono: [[480, 113], [558, 113], [558, 208], [514, 208], [514, 236], [480, 236]], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; piso con franjas rojas en fig. 3.10.'},
  {id: 'andador-e6', nombre: 'Andador al Edificio 6', tipo: 'andador', poligono: rect(450.5, 321, 558, 342.5), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; piso del pórtico en fig. 3.8.'},
  {id: 'andador-e7', nombre: 'Andador sur del Edificio 7', tipo: 'andador', poligono: rect(350, 249, 496, 264), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis fig. 5.1.'},
  {id: 'paso-poniente', nombre: 'Paso a la explanada poniente', tipo: 'terraceria', poligono: rect(323, 264, 558, 276), certeza: 'B', fuentes: ['F1'], evidencia: 'Ruta de evacuación del croquis, sin piso dibujado.'},
  {id: 'explanada-poniente', nombre: 'Explanada poniente (punto de reunión)', tipo: 'concreto', poligono: rect(264, 219, 323, 305), certeza: 'B', fuentes: ['F1'], evidencia: 'Croquis y texto; acabado supuesto.'},
  {id: 'paso-e1-a', nombre: 'Paso poniente del jardín del Edificio 1', tipo: 'terraceria', poligono: rect(977, 473, 984, 526), certeza: 'B', fuentes: ['F1'], evidencia: 'Ruta del croquis.'},
  {id: 'paso-e1-b', nombre: 'Paso oriente del jardín del Edificio 1', tipo: 'terraceria', poligono: rect(1058, 473, 1065, 526), certeza: 'B', fuentes: ['F1'], evidencia: 'Ruta del croquis y vereda en la foto aérea.'},
  // Jardines de tezontle.
  {id: 'tezontle-e1', nombre: 'Jardín de tezontle del Edificio 1', tipo: 'tezontle', poligono: [[888, 477], [1001, 477], [1001, 488], [1039, 488], [1039, 477], [1112, 476], [1116, 452], [1165, 452], [1162, 492], [1150, 523], [888, 523]], certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea fig. 3.2 rectificada (±3 m) y fig. 3.3.'},
  {id: 'tezontle-plaza', nombre: 'Jardín central de la plaza', tipo: 'tezontle', poligono: circulo(853.5, 323, 40), certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; tezontle y letras en figs. 3.2 y 3.6.'},
  {id: 'tezontle-plaza-se', nombre: 'Jardinera junto al Edificio 1', tipo: 'tezontle', poligono: [[878, 388], [898, 374], [906, 384], [906, 409], [878, 409]], certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada.'},
  {id: 'tezontle-plaza-no', nombre: 'Jardín entre edificios 3 y 4', tipo: 'tezontle', poligono: [[745, 252], [830, 252], [830, 268], [806, 285], [796, 300], [745, 292]], certeza: 'B', fuentes: ['F1'], evidencia: 'Tezontle al pie de la rampa en fig. 3.6; contorno estimado.'},
  {id: 'tezontle-4-5', nombre: 'Jardín entre edificios 4 y 5', tipo: 'tezontle', poligono: rect(600, 169, 822, 186), certeza: 'B', fuentes: ['F1'], evidencia: 'Piso rojizo entre ambos edificios en fig. 3.7; contorno estimado.'},
  {id: 'jardinera-eje', nombre: 'Jardinera del eje de acceso', tipo: 'jardinera', poligono: rect(836, 496, 866, 512), certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada.'},
  {id: 'jardinera-explanada', nombre: 'Jardinera de la explanada', tipo: 'jardinera', poligono: rect(824, 430, 874, 446), certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada.'},
  {id: 'jardin-arcotecho', nombre: 'Jardín de yucas y agaves', tipo: 'tezontle', poligono: rect(482, 210, 512, 234), certeza: 'C', fuentes: ['F1'], evidencia: 'Yucas y agaves frente a la pérgola en fig. 3.10; contorno estimado.'},
  {id: 'pasto-frontal', nombre: 'Talud con pasto al norte del estacionamiento', tipo: 'pasto', poligono: [[443, 512], [500, 502], [600, 497], [700, 497], [800, 478], [806, 500], [785, 520], [596, 522], [580, 542], [478, 542]], certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada.'},
  {id: 'terraza-cafeteria', nombre: 'Terraza de la cafetería', tipo: 'concreto', poligono: [[522, 86], [551, 86], [556, 86], [556, 111], [522, 111]], certeza: 'B', fuentes: ['F1'], evidencia: 'Recuadro del croquis; terraza con muro en fig. 3.9.'},
  // Canchas: centro de OSM, medidas reglamentarias supuestas (28 × 15 m).
  {id: 'losa-deportiva', nombre: 'Losa de las dos canchas', tipo: 'concreto', poligono: rect(366, 636, 487, 745), certeza: 'B', fuentes: ['F4', 'F5'], evidencia: 'Superficie común de aproximadamente 41 × 37 m en F4 y las huellas de las dos canchas de OSM.'},
  {id: 'cancha-poniente', nombre: 'Cancha de básquetbol poniente', tipo: 'cancha', centroOsm: 'cancha-poniente', medidas: [15, 28], certeza: 'B', fuentes: ['F2'], evidencia: 'Centro y deporte en OSM; medidas reglamentarias supuestas.'},
  {id: 'cancha-oriente', nombre: 'Cancha de básquetbol oriente', tipo: 'cancha', centroOsm: 'cancha-oriente', medidas: [15, 28], certeza: 'B', fuentes: ['F2'], evidencia: 'Centro y deporte en OSM; medidas reglamentarias supuestas.'},
];

/** Elementos lineales: [tipo, puntos, alto (m)]. */
export const LINEAS = [
  ...[[533, 703], [752, 923], [961, 1131]].flatMap(([a, b], k) => [[627, 'superior'], [682, 'inferior']].map(([y, n]) => (
    {id: `muro-${n}-${k + 1}`, nombre: `Muro ${n} del estacionamiento, tramo ${k + 1}`, tipo: 'muro', puntos: [[a, y], [b, y]], alto: 1.2, grueso: 0.5, certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; muros blancos en fig. 3.2. Altura estimada.'}))),
  {id: 'muro-sur', nombre: 'Muro sur del estacionamiento', tipo: 'muro', puntos: [[493, 738], [1290, 738]], alto: 1.5, grueso: 0.5, certeza: 'B', fuentes: ['F1'], evidencia: 'Muro blanco corrido en figs. 3.2 y 3.4. Altura estimada.'},
  {id: 'malla-sur', nombre: 'Malla verde al sur', tipo: 'malla', puntos: [[500, 768], [690, 767], [878, 761], [1290, 758]], alto: 2, certeza: 'C', fuentes: ['F1'], evidencia: 'Foto aérea; el tramo oriente se prolongó.'},
  {id: 'malla-frontal', nombre: 'Malla verde al norte del estacionamiento', tipo: 'malla', puntos: [[461, 556], [477, 516], [504, 499], [574, 495], [646, 494], [708, 492], [788, 488]], alto: 2, certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada.'},
  {id: 'malla-poniente', nombre: 'Malla verde poniente', tipo: 'malla', puntos: [[300, 508], [401, 506], [477, 516]], alto: 2, certeza: 'C', fuentes: ['F1'], evidencia: 'Foto aérea; el tramo fuera de cuadro se prolongó.'},
  {id: 'malla-e6', nombre: 'Malla verde del Edificio 6', tipo: 'malla', puntos: [[486, 426], [486, 350]], alto: 2, certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea y fig. 3.8.'},
  {id: 'malla-noreste', nombre: 'Malla verde noreste', tipo: 'malla', puntos: [[932, 146], [1040, 138], [1175, 126]], alto: 2, certeza: 'B', fuentes: ['F1', 'F4'], evidencia: 'Cierre lineal al norte de los módulos en F4. Se conserva el material de la foto del IPN.'},
  {id: 'malla-e5', nombre: 'Malla verde al norte del Edificio 5', tipo: 'malla', puntos: [[620, 60], [720, 62], [820, 78], [912, 116]], alto: 2, certeza: 'C', fuentes: ['F1'], evidencia: 'Mallas al norte en figs. 3.2 y 3.9; trazo estimado.'},
  {id: 'barda-noreste', nombre: 'Barda perimetral construida (tramo visible)', tipo: 'barda', puntos: [[1167, 101], [1193, 182], [1194, 210], [1205, 283]], alto: 2.5, grueso: 0.3, certeza: 'C', fuentes: ['F1', 'F3'], evidencia: 'Tramo blanco en la foto aérea. El programa y F3 confirman que la barda está inconclusa; no se dibuja el resto.'},
  {id: 'reja-acceso', nombre: 'Reja de acceso', tipo: 'reja', puntos: [[1300, 505], [1300, 562]], alto: 2.8, certeza: 'C', fuentes: ['F1'], evidencia: 'Reja sobre rodapié en fig. 3.12; posición en la flecha de acceso del croquis. Acabado guinda con siglas IPN según la foto de 2026.'},
  {id: 'reja-acceso-sur', nombre: 'Reja de acceso, tramo sur', tipo: 'reja', puntos: [[1300, 592], [1300, 737]], alto: 2.8, certeza: 'C', fuentes: ['F1'], evidencia: 'Figs. 3.11 y 3.12; trazo estimado. Acabado guinda con siglas IPN según la foto de 2026.'},
  {id: 'porton-vehicular', nombre: 'Portón vehicular', tipo: 'porton', puntos: [[1300, 566], [1300, 588]], alto: 2.6, certeza: 'C', fuentes: ['F1'], evidencia: 'Portón corredizo en fig. 3.12, dibujado abierto. Pluma y vigilantes ilustrativos.'},
  {id: 'vereda-noreste', nombre: 'Vereda al noreste', tipo: 'vereda', puntos: [[922, 280], [922, 202], [918, 126], [925, 60], [935, 20]], ancho: 3.2, certeza: 'B', fuentes: ['F1'], evidencia: 'Foto aérea rectificada; el extremo norte se prolongó hacia la Cafetería UPIIH.'},
  {id: 'vereda-monte', nombre: 'Vereda del monte', tipo: 'vereda', puntos: [[935, 20], [972, 26], [1042, 121], [1154, 109]], ancho: 2, certeza: 'C', fuentes: ['F1'], evidencia: 'Foto aérea; a esa distancia el error crece.'},
  {id: 'vereda-oriente', nombre: 'Vereda oriente', tipo: 'vereda', puntos: [[1100, 362], [1127, 363], [1178, 394], [1192, 421], [1192, 460], [1168, 482], [1160, 526]], ancho: 2.6, certeza: 'B', fuentes: ['F1', 'F4'], evidencia: 'Foto aérea rectificada y desvío al este de las casetas de F4.'},
  {id: 'banca-pergola', nombre: 'Banca corrida de la pérgola', tipo: 'banca', puntos: [[484, 206], [484, 122]], alto: 0.5, grueso: 0.5, certeza: 'C', fuentes: ['F1'], evidencia: 'Bancas blancas de concreto en fig. 3.10; largo estimado.'},
];

/** Isletas con guarnición amarilla del primer nivel del estacionamiento (croquis; plantas en fig. 3.2). */
export const ISLETAS = [[546, 567], [688, 709], [755, 777], [897, 918], [970, 1133]].map(([a, b], i) => (
  {id: `isleta-${i + 1}`, nombre: `Isleta ${i + 1}`, poligono: rect(a, 579, b, 589), jardineras: i === 4 ? [1006, 1034, 1061, 1088] : [], certeza: 'A', fuentes: ['F1'], evidencia: 'Croquis; guarnición amarilla en fig. 3.2.'}));

/** Filas de cajones: [x inicial, x final, y del frente, sentido (+1 al sur, −1 al norte)]. */
export const CAJONES = [[533, 703], [752, 923], [961, 1131]].flatMap(([a, b]) => [[626, -1], [628, 1], [681, -1], [683, 1], [736, -1]].map(([y, s]) => ({a, b, y, s})));

/** Señales del croquis. */
export const SENALES = [
  ...[[294, 242], [294, 281], [622, 586], [730, 586], [837, 600], [997, 604], [1055, 604]].map((p, i) => ({id: `reunion-${i + 1}`, tipo: 'reunion', p})),
  {id: 'mando', tipo: 'mando', p: [890, 466]}, {id: 'auxilio-1', tipo: 'auxilio', p: [303, 316]}, {id: 'auxilio-2', tipo: 'auxilio', p: [930, 556]},
].map(s => ({...s, certeza: 'B', fuentes: ['F1']}));

/** Luminarias solares leídas en las fotos (F: fig. 3.2 rectificada; el resto, separación estimada). */
export const LUMINARIAS = {
  foto: [[563, 566], [645, 566], [689, 566], [776, 524], [907, 566], [946, 526], [979, 566], [1057, 526], [1117, 524], [800, 372], [905, 372], [806, 262], [880, 258]],
  estimadas: [[1010, 566], [1090, 566], [1158, 566], [1230, 566], [560, 655], [640, 655], [725, 655], [800, 655], [880, 655], [945, 655], [1020, 655], [1100, 655], [1165, 655], [560, 710], [725, 710], [880, 710], [945, 710], [1100, 710], [1180, 700], [554, 95], [592, 200], [554, 240], [592, 290], [554, 320], [650, 169], [740, 169], [820, 172], [670, 252], [760, 252], [640, 370], [720, 370], [650, 476], [740, 476], [500, 318], [430, 266], [380, 246], [330, 300], [960, 476], [1050, 490], [1120, 476], [484, 242]],
};

/** Vegetación reconocible en las fotos: tipo por foto, posición estimada (C). El matorral se reparte con una regla (D). */
export const PLANTAS = {
  cipres: [[876, 372], [896, 420], [902, 440], [818, 480], [816, 500], [890, 480], [890, 500], [1090, 484], [806, 402], [796, 412]],
  // Grupos de copas pequeñas en F4, con posición y altura aproximadas.
  jovenes: [[593, 487], [617, 490], [635, 485], [669, 487], [707, 484], [728, 486], [600, 504], [623, 502], [643, 502], [662, 503], [682, 501], [765, 491], [773, 477], [753, 478], [918, 497], [941, 503], [972, 504], [993, 491], [1027, 490], [1048, 490], [1067, 514], [1097, 499], [1120, 493], [1142, 496]],
  arbolito: [[930, 486], [955, 490], [1000, 510], [1020, 505], [1046, 512], [1075, 500], [1100, 508], [1125, 500], [780, 262], [800, 272], [760, 284], [776, 254], [612, 176], [660, 178], [720, 176], [790, 178], [842, 504], [858, 504], [838, 438], [860, 438], [900, 392], [540, 215], [530, 240], [560, 470], [575, 480], [700, 506], [740, 498]],
  yuca: [[486, 214], [494, 216], [503, 214], [509, 222], [490, 228], [1158, 572], [1160, 575], [1156, 577]],
  agave: [[488, 221], [497, 224], [505, 230], [493, 232], [510, 212], [500, 220]],
};

/** Letras blancas sobre el jardín central (figs. 3.2 y 3.6): volumen, sin texto, porque la foto no deja leerlo. */
export const LETRERO = {id: 'letras-plaza', renglones: [[838, 316, 14], [848, 326, 24]], certeza: 'C', fuentes: ['F1']};
export const CAMIONES = {puntos: [[663, 694], [675, 694], [687, 694]], certeza: 'C', fuentes: ['F1'], evidencia: 'Tres camiones estacionados en la foto aérea.'};
export const CEBRA = {a: [772, 569.5], b: [894, 569.5], certeza: 'B', fuentes: ['F1']};
