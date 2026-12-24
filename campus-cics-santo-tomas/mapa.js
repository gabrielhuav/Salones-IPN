window.MAPA_IPN = {
  nombre: "CICS Santo Tomás",
  titulo: "Centro Interdisciplinario de Ciencias de la Salud, Unidad Santo Tomás",
  descripcion: "Localiza aulas, clínicas, posgrado, biblioteca y canchas con las letras del plano oficial. El acceso principal es por Avenida de los Maestros.",
  fuente: "https://www.cics-sto.ipn.mx/conocenos/instalaciones.html",
  ancho: 1500,
  alto: 984,
  contorno: [[83,20],[481,20],[534,78],[596,107],[668,126],[1354,197],[1480,203],[1474,277],[1415,963],[404,863],[438,455],[60,414]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[83,20],[481,20],[534,78],[596,107],[668,126],[1354,197],[1480,203],[1474,277],[1415,963],[404,863],[438,455],[60,414]]],
  elementos: [
    {
      id: "edificio-a", nombre: "Edificio A, Salones de Psicología", tipo: "edificio", corto: "A",
      poligono: [[92,164],[468,212],[455,310],[82,263]],
      altura: 45, etiqueta: [274,237],
      niveles: 3, fuenteNiveles: "Tres niveles según el programa interno de protección civil.",
      detalle: "Quince aulas. Bloque largo junto a Calzada de los Gallos."
    },
    {
      id: "edificio-b", nombre: "Edificio B, Posgrado", tipo: "edificio", corto: "B",
      poligono: [[81,275],[166,285],[157,374],[193,378],[188,424],[69,413]],
      altura: 45, etiqueta: [124,355],
      niveles: 3, fuenteNiveles: "Tres niveles según el programa interno de protección civil.",
      detalle: "Detrás de la biblioteca. Laboratorios 1 y 2 y coordinaciones en planta baja; salones 4 a 8 en los pisos altos."
    },
    {
      id: "edificio-c", nombre: "Edificio C, Biblioteca y Servicios Educativos", tipo: "edificio", corto: "C",
      poligono: [[229,297],[449,326],[437,444],[214,418]],
      altura: 15, etiqueta: [332,371],
      niveles: 1, fuenteNiveles: "Un nivel según el programa interno de protección civil.",
      detalle: "Biblioteca, Extensión y Apoyos Educativos y ludoteca con Orientación Juvenil al fondo."
    },
    {
      id: "edificio-d", nombre: "Edificio D, Aulas de Optometría y Odontología", tipo: "edificio", corto: "D",
      poligono: [[537,163],[643,177],[601,552],[491,540]],
      altura: 45, etiqueta: [568,359],
      niveles: 3, fuenteNiveles: "Tres niveles según el programa interno de protección civil.",
      detalle: "Trece aulas y dos laboratorios de optometría. Retícula guinda con muros blancos y la letra D en el testero."
    },
    {
      id: "edificio-e", nombre: "Edificio E, Gobierno", tipo: "edificio", corto: "E",
      poligono: [[485,592],[617,607],[597,828],[463,812]],
      altura: 45, etiqueta: [541,710],
      niveles: 3, fuenteNiveles: "Tres niveles según el programa interno de protección civil.",
      detalle: "Gestión Escolar en planta baja; Tutorías, Posgrado, UPIS y Titulación en el primer piso; Informática en el segundo."
    },
    {
      id: "edificio-f", nombre: "Edificio F, CAPPSI y Clínica Anexa de Odontología", tipo: "edificio", corto: "F",
      poligono: [[745,198],[897,212],[861,566],[644,542],[652,469],[716,476]],
      altura: 24, etiqueta: [793,392],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Clínica de psicología y anexo de odontología. El programa interno no da sus niveles."
    },
    {
      id: "edificio-g", nombre: "Edificio G, Clínicas de Odontología y Optometría", tipo: "edificio", corto: "G",
      poligono: [[993,208],[1142,226],[1128,357],[1148,361],[1144,393],[1124,389],[1101,596],[948,577]],
      altura: 30, etiqueta: [1047,402],
      niveles: 2, fuenteNiveles: "Dos niveles para la Clínica de Optometría; el de Odontología no consta.",
      detalle: "Centro de atención a pacientes."
    },
    {
      id: "edificio-h", nombre: "Edificio H, Auditorio", tipo: "edificio", corto: "H",
      poligono: [[969,606],[1091,622],[1066,856],[945,840]],
      altura: 24, etiqueta: [1018,731],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Frente a las canchas, junto al acceso principal."
    },
    {
      id: "edificio-i", nombre: "Edificio I, Optometría", tipo: "edificio", corto: "I",
      poligono: [[1189,366],[1356,384],[1303,920],[1143,899],[1159,663],[1101,655],[1109,581],[1169,587]],
      altura: 24, etiqueta: [1242,640],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "El bloque más grande, a un costado del acceso."
    },
    {
      id: "edificio-j", nombre: "Edificio J, Ciencias Visuales", tipo: "edificio", corto: "J",
      poligono: [[1150,235],[1471,265],[1463,333],[1142,304]],
      altura: 24, etiqueta: [1306,284],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Al fondo, junto al Estadio Casillero Jacinto Licea."
    },
    {
      id: "edificio-k", nombre: "Edificio K", tipo: "edificio", corto: "K",
      poligono: [[647,184],[741,194],[734,263],[639,251]],
      altura: 24, etiqueta: [690,223],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "El plano de zonificación lo rotula, pero el directorio de inducción llega hasta la J. Uso por confirmar."
    },
    {
      id: "cuerpo-f-g", nombre: "Cuerpo entre F y G", tipo: "edificio", corto: "",
      poligono: [[902,210],[986,216],[984,249],[900,243]],
      altura: 24, etiqueta: [943,230],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "Dibujado sin letra. Uso por confirmar."
    },
    {
      id: "portico-acceso", nombre: "Pórtico de acceso", tipo: "edificio", corto: "Pórtico",
      poligono: [[1048,879],[1134,888],[1134,914],[1188,920],[1185,943],[1043,929]],
      altura: 15, etiqueta: [1105,913],
      niveles: 1, fuenteNiveles: "Un nivel visible en la foto institucional.",
      detalle: "Entrada principal sobre Avenida de los Maestros, con letras IPN, CICS y UST en celosía."
    },
    {
      id: "caseta-gallos", nombre: "Caseta de Calzada de los Gallos", tipo: "edificio", corto: "",
      poligono: [[98,103],[151,108],[147,132],[96,127]],
      altura: 15, etiqueta: [123,117],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Volumen pequeño junto a la entrada lateral; se lee como caseta."
    },
    {
      id: "caseta-maestros", nombre: "Caseta de Avenida de los Maestros", tipo: "edificio", corto: "",
      poligono: [[1393,902],[1414,904],[1407,956],[1387,954]],
      altura: 15, etiqueta: [1400,929],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Volumen pequeño junto a la entrada de vehículos; se lee como caseta."
    },
    {
      id: "cancha-1", nombre: "Cancha 1 de la explanada", tipo: "referencia", corto: "Cancha",
      poligono: [[663,575],[787,586],[766,831],[638,818]],
      altura: 0, etiqueta: [714,703],
      detalle: "Explanada principal, con piso verde y líneas de varios deportes."
    },
    {
      id: "cancha-2", nombre: "Cancha 2 de la explanada", tipo: "referencia", corto: "Cancha",
      poligono: [[787,586],[918,602],[893,845],[766,831]],
      altura: 0, etiqueta: [841,715],
      detalle: "Explanada principal, con piso verde y líneas de varios deportes."
    },
    {
      id: "cenlex-02", nombre: "CENLEX 02 (vecino)", tipo: "referencia", corto: "CENLEX",
      poligono: [[61,418],[435,458],[425,556],[50,516]],
      altura: 0, etiqueta: [243,487],
      detalle: "Pertenece al Centro de Lenguas Extranjeras, no al CICS. Se dibuja como referencia, fuera del predio."
    },
    {
      id: "cenlex", nombre: "CENLEX, cuerpo central (vecino)", tipo: "referencia", corto: "CENLEX",
      poligono: [[325,554],[417,563],[407,689],[313,679]],
      altura: 0, etiqueta: [366,621],
      detalle: "Pertenece al Centro de Lenguas Extranjeras, no al CICS. Se dibuja como referencia, fuera del predio."
    },
    {
      id: "cenlex-01", nombre: "CENLEX 01 (vecino)", tipo: "referencia", corto: "CENLEX",
      poligono: [[31,657],[404,699],[394,796],[20,756]],
      altura: 0, etiqueta: [212,727],
      detalle: "Pertenece al Centro de Lenguas Extranjeras, no al CICS. Se dibuja como referencia, fuera del predio."
    },
    {
      id: "estacionamiento-1", nombre: "Estacionamiento, marca 1", tipo: "estacionamiento", corto: "E",
      poligono: [[223,139],[202,161],[180,139],[202,118]],
      altura: 0, etiqueta: [202,139],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-2", nombre: "Estacionamiento, marca 2", tipo: "estacionamiento", corto: "E",
      poligono: [[418,172],[397,193],[376,172],[397,151]],
      altura: 0, etiqueta: [397,172],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-3", nombre: "Estacionamiento, marca 3", tipo: "estacionamiento", corto: "E",
      poligono: [[507,326],[486,347],[465,326],[486,305]],
      altura: 0, etiqueta: [486,326],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-4", nombre: "Estacionamiento, marca 4", tipo: "estacionamiento", corto: "E",
      poligono: [[461,683],[440,704],[419,683],[440,662]],
      altura: 0, etiqueta: [440,683],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-5", nombre: "Estacionamiento, marca 5", tipo: "estacionamiento", corto: "E",
      poligono: [[1315,350],[1293,371],[1272,350],[1293,328]],
      altura: 0, etiqueta: [1293,350],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-6", nombre: "Estacionamiento, marca 6", tipo: "estacionamiento", corto: "E",
      poligono: [[1429,478],[1408,499],[1387,478],[1408,457]],
      altura: 0, etiqueta: [1408,478],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-7", nombre: "Estacionamiento, marca 7", tipo: "estacionamiento", corto: "E",
      poligono: [[1402,792],[1381,813],[1359,792],[1381,771]],
      altura: 0, etiqueta: [1381,792],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "acceso-principal", nombre: "Acceso principal", tipo: "acceso", corto: "Acceso",
      poligono: [[1112,922],[1188,930],[1187,949],[1109,940]],
      altura: 0, etiqueta: [1149,935],
      detalle: "Por Avenida de los Maestros."
    },
    {
      id: "acceso-vehicular", nombre: "Entrada de vehículos", tipo: "acceso", corto: "Autos",
      poligono: [[1298,938],[1379,946],[1377,964],[1296,955]],
      altura: 0, etiqueta: [1338,951],
      detalle: "Flecha del plano sobre Avenida de los Maestros."
    },
    {
      id: "acceso-gallos", nombre: "Entrada por Calzada de los Gallos", tipo: "acceso", corto: "Gallos",
      poligono: [[70,113],[91,144],[60,183],[62,116]],
      altura: 0, etiqueta: [71,145],
      detalle: "Flecha del plano sobre Calzada de los Gallos."
    }
  ]
};
