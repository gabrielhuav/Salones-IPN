window.MAPA_IPN = {
  nombre: "ESEO",
  titulo: "Escuela Superior de Enfermería y Obstetricia",
  descripcion: "Localiza aulas, gobierno, auditorio, biblioteca y servicios con las claves de la planta de conjunto oficial. El acceso es por Prolongación de Carpio.",
  fuente: "https://www.eseo.ipn.mx/conocenos/instalaciones.html",
  ancho: 1101,
  alto: 1000,
  metrosPorUnidad: 0.1151, // superficie de terreno del plano, 9573.04 m², entre el área del contorno
  contorno: [[552,39],[1065,20],[1081,824],[899,833],[899,851],[820,851],[822,975],[63,975],[20,910]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[552,39],[1065,20],[1081,824],[899,833],[899,851],[820,851],[822,975],[63,975],[20,910]]],
  elementos: [
    {
      id: "050", nombre: "Edificio de Aulas", tipo: "edificio", corto: "050",
      poligono: [[588,253],[658,253],[658,232],[737,232],[740,528],[744,685],[744,805],[740,828],[604,830],[592,794],[590,675],[589,466]],
      altura: 35, etiqueta: [666,536],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Cuerpo largo de norte a sur que une Gobierno, Auditorio y Biblioteca. La foto institucional muestra un pasillo interior ancho con muros claros y franja rosa. El plano no da niveles."
    },
    {
      id: "060", nombre: "Edificio de Gobierno", tipo: "edificio", corto: "060",
      poligono: [[321,680],[590,675],[592,794],[321,801]],
      altura: 35, etiqueta: [456,738],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Ala poniente, frente a los estacionamientos delantero y posterior. El plano no da niveles."
    },
    {
      id: "070", nombre: "Auditorio", tipo: "edificio", corto: "070",
      poligono: [[744,686],[829,686],[1023,651],[1040,731],[1029,819],[840,803],[744,803]],
      altura: 35, etiqueta: [899,741],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Ala oriente en abanico. El programa de licenciatura le da 250 lugares."
    },
    {
      id: "080", nombre: "Biblioteca", tipo: "edificio", corto: "080",
      poligono: [[546,75],[738,75],[738,170],[658,170],[658,253],[588,253],[588,218],[528,221],[485,188]],
      altura: 35, etiqueta: [615,150],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Remata el Edificio de Aulas al norte, con un corte paralelo a Plan de Ayala."
    },
    {
      id: "090", nombre: "Sala de Audiovisual", tipo: "edificio", corto: "090",
      poligono: [[658,170],[738,170],[738,232],[658,232]],
      altura: 35, etiqueta: [698,201],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Recinto dentro del extremo norte, entre la Biblioteca y las aulas."
    },
    {
      id: "040", nombre: "Área Sindical", tipo: "edificio", corto: "040",
      poligono: [[549,221],[588,218],[588,304],[553,304]],
      altura: 35, etiqueta: [570,261],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Local angosto al poniente del Edificio de Aulas."
    },
    {
      id: "cuerpo-poniente-040", nombre: "Cuerpo contiguo al Área Sindical", tipo: "edificio", corto: "",
      poligono: [[483,189],[528,221],[549,221],[553,304],[452,304],[452,237]],
      altura: 35, etiqueta: [501,257],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "El plano lo dibuja con muros gruesos y sin clave. Uso por confirmar."
    },
    {
      id: "014", nombre: "Cafetería", tipo: "edificio", corto: "014",
      poligono: [[817,285],[898,282],[900,349],[829,351],[829,305],[817,305]],
      altura: 22, etiqueta: [862,316],
      niveles: 1, fuenteNiveles: "Un nivel visible en la foto institucional.",
      detalle: "Local bajo junto a la cancha de voleibol, con pérgola en la foto institucional."
    },
    {
      id: "002", nombre: "Cuadrilátero", tipo: "edificio", corto: "002",
      poligono: [[984,361],[1070,361],[1070,457],[984,457]],
      altura: 22, etiqueta: [1027,409],
      niveles: 1, fuenteNiveles: "Un nivel visible en la foto institucional.",
      detalle: "Local de un piso con escalones al norte y al sur."
    },
    {
      id: "017", nombre: "Gimnasio", tipo: "edificio", corto: "017",
      poligono: [[974,479],[1073,477],[1073,565],[975,567]],
      altura: 35, etiqueta: [1024,522],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Junto al lindero con Canal Once."
    },
    {
      id: "025", nombre: "Mantenimiento", tipo: "edificio", corto: "025",
      poligono: [[1045,574],[1073,574],[1076,729],[1046,729]],
      altura: 35, etiqueta: [1060,652],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Franja angosta sobre el lindero oriente."
    },
    {
      id: "000", nombre: "Kiosco", tipo: "referencia", corto: "Kiosco",
      poligono: [[936,530],[926,554],[902,564],[878,554],[868,530],[878,506],[902,496],[926,506]],
      altura: 26, etiqueta: [902,530],
      detalle: "Kiosco octagonal con cubierta de teja y pilares de ladrillo."
    },
    {
      id: "046", nombre: "Subestación Eléctrica", tipo: "edificio", corto: "046",
      poligono: [[349,372],[387,394],[356,448],[317,426]],
      altura: 22, etiqueta: [352,410],
      niveles: 1, fuenteNiveles: "Instalación de un nivel; estimado.",
      detalle: "Sobre Plan de Ayala."
    },
    {
      id: "049", nombre: "Contenedor de Basura", tipo: "referencia", corto: "049",
      poligono: [[394,304],[444,304],[444,379],[387,394],[349,372]],
      altura: 0, etiqueta: [405,349],
      detalle: "Patio de residuos con salida a Plan de Ayala."
    },
    {
      id: "036", nombre: "Caseta de Vigilancia", tipo: "edificio", corto: "036",
      poligono: [[173,926],[203,926],[203,960],[173,960]],
      altura: 22, etiqueta: [188,943],
      niveles: 1, fuenteNiveles: "Un nivel visible en la foto institucional.",
      detalle: "Caseta rosa y blanca junto al acceso."
    },
    {
      id: "024", nombre: "CAE", tipo: "edificio", corto: "CAE",
      poligono: [[469,926],[523,926],[523,971],[469,971]],
      altura: 22, etiqueta: [496,948],
      niveles: 1, fuenteNiveles: "Un nivel visible en la foto institucional.",
      detalle: "Módulo del Centro de Apoyo a Estudiantes en el estacionamiento delantero."
    },
    {
      id: "035", nombre: "Cancha de fútbol y baloncesto", tipo: "referencia", corto: "Cancha",
      poligono: [[910,22],[1066,21],[1062,297],[915,297]],
      altura: 0, etiqueta: [988,158],
      detalle: "Dos juegos marcados sobre el mismo piso."
    },
    {
      id: "037", nombre: "Cancha de voleibol", tipo: "referencia", corto: "Voleibol",
      poligono: [[786,356],[966,355],[964,460],[786,460]],
      altura: 0, etiqueta: [876,408],
      detalle: "Cancha con franja perimetral azul en el plano."
    },
    {
      id: "038", nombre: "Estacionamiento delantero", tipo: "estacionamiento", corto: "038",
      poligono: [[185,884],[265,840],[337,840],[337,875],[520,875],[520,856],[583,856],[585,880],[602,880],[602,855],[820,851],[822,975],[210,975],[209,931]],
      altura: 0, etiqueta: [514,916],
      detalle: "Frente a Prolongación de Carpio. El programa le da 30 lugares."
    },
    {
      id: "039", nombre: "Estacionamiento posterior", tipo: "estacionamiento", corto: "039",
      poligono: [[312,490],[486,609],[486,656],[321,661],[321,703],[267,703],[231,719],[211,760],[211,874],[185,884],[180,745],[195,704],[195,656],[182,652],[228,574],[256,589]],
      altura: 0, etiqueta: [309,638],
      detalle: "Se llega por la rampa curva del poniente. El programa le da 15 lugares."
    },
    {
      id: "032-1", nombre: "Jardín norte, franja de Plan de Ayala", tipo: "jardin", corto: "032",
      poligono: [[552,39],[738,33],[738,75],[546,75],[452,237],[446,302],[396,302]],
      altura: 0, etiqueta: [491,156],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-2", nombre: "Jardín norte, junto a la cancha", tipo: "jardin", corto: "032",
      poligono: [[738,33],[910,25],[914,349],[900,349],[898,282],[817,285],[817,305],[829,305],[829,351],[779,354],[779,252],[738,252]],
      altura: 0, etiqueta: [827,168],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-3", nombre: "Jardín al sur de la cancha", tipo: "jardin", corto: "032",
      poligono: [[981,302],[1068,302],[1068,346],[981,346]],
      altura: 0, etiqueta: [1024,324],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-4", nombre: "Jardín de Plan de Ayala", tipo: "jardin", corto: "032",
      poligono: [[479,339],[486,607],[291,465],[317,426],[356,448],[387,394],[444,379],[444,339]],
      altura: 0, etiqueta: [419,470],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-5", nombre: "Jardín poniente de Aulas", tipo: "jardin", corto: "032",
      poligono: [[491,337],[584,336],[590,655],[496,656]],
      altura: 0, etiqueta: [540,496],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-6", nombre: "Jardín junto al Kiosco", tipo: "jardin", corto: "032",
      poligono: [[784,466],[854,463],[855,565],[784,568]],
      altura: 0, etiqueta: [819,516],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-7", nombre: "Jardín norte del Auditorio, poniente", tipo: "jardin", corto: "032",
      poligono: [[786,582],[866,580],[868,686],[786,686]],
      altura: 0, etiqueta: [827,634],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-8", nombre: "Jardín norte del Auditorio, oriente", tipo: "jardin", corto: "032",
      poligono: [[881,581],[986,578],[987,660],[941,667],[938,650],[883,656]],
      altura: 0, etiqueta: [936,619],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-9", nombre: "Jardín frente a Gobierno", tipo: "jardin", corto: "032",
      poligono: [[350,801],[520,796],[520,858],[350,861]],
      altura: 0, etiqueta: [435,829],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-10", nombre: "Jardín de la esquina Carpio y Plan de Ayala", tipo: "jardin", corto: "032",
      poligono: [[182,652],[195,656],[195,704],[180,745],[182,879],[209,931],[209,975],[63,975],[20,910]],
      altura: 0, etiqueta: [128,860],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "032-11", nombre: "Jardín frente al Auditorio", tipo: "jardin", corto: "032",
      poligono: [[773,851],[845,825],[899,827],[898,849]],
      altura: 0, etiqueta: [850,839],
      detalle: "Área verde 032 del plano."
    },
    {
      id: "acceso-carpio", nombre: "Acceso por Prolongación de Carpio", tipo: "acceso", corto: "Acceso",
      poligono: [[213,966],[248,966],[248,980],[213,980]],
      altura: 0, etiqueta: [230,973],
      detalle: "Única puerta rotulada como acceso en el plano."
    },
    {
      id: "puerta-plan-de-ayala", nombre: "Puerta a Plan de Ayala", tipo: "acceso", corto: "Puerta",
      poligono: [[378,302],[398,302],[392,324],[370,318]],
      altura: 0, etiqueta: [385,312],
      detalle: "El plano dibuja una puerta junto al contenedor de basura, sin rótulo."
    }
  ]
};
