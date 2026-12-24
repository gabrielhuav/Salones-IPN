window.MAPA_IPN = {
  nombre: "ESCA Santo Tomás",
  titulo: "Escuela Superior de Comercio y Administración, Unidad Santo Tomás",
  descripcion: "Localiza los edificios A a H, el auditorio, la biblioteca y los pasillos techados. El plano oficial es una vista en perspectiva; aquí se lleva a planta, así que las proporciones son aproximadas.",
  fuente: "https://www.escasto.ipn.mx/conocenos/instalaciones.html",
  ancho: 1257,
  alto: 1000,
  contorno: [[144,20],[1237,20],[1237,975],[168,975],[160,769],[20,765],[42,582],[144,578]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[144,20],[1237,20],[1237,975],[168,975],[160,769],[20,765],[42,582],[144,578]]],
  elementos: [
    {
      id: "edificio-a", nombre: "Edificio A", tipo: "edificio", corto: "A",
      poligono: [[1113,293],[1172,293],[1172,803],[1113,803]],
      altura: 45, etiqueta: [1142,548],
      niveles: 3, fuenteNiveles: "Planta baja y dos pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Auditorio Fernando Diez Barroso, Servicios Estudiantiles, Titulación, cafetería y salones abajo; auditorio Lázaro Cárdenas en el segundo piso. Fachada oscura de parteluces horizontales."
    },
    {
      id: "edificio-b", nombre: "Edificio B", tipo: "edificio", corto: "B",
      poligono: [[991,191],[1075,191],[1075,845],[991,845]],
      altura: 45, etiqueta: [1033,518],
      niveles: 3, fuenteNiveles: "Planta baja y dos pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Salones, con danza y taekwondo en planta baja. Pasillos abiertos con barandal blanco y columnas guinda."
    },
    {
      id: "edificio-c", nombre: "Edificio C, Gobierno", tipo: "edificio", corto: "C",
      poligono: [[363,845],[1075,845],[1113,803],[1101,838],[1072,865],[1026,884],[964,896],[884,900],[833,893],[363,893]],
      altura: 45, etiqueta: [718,868],
      niveles: 3, fuenteNiveles: "Planta baja y dos pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Dirección, subdirecciones y auditorios Raúl Niño Álvarez e Ignacio Cerisola abajo; CELEX y Tutorías arriba. Remata en curva al oriente. Torre de concreto con el escudo del IPN junto a la entrada."
    },
    {
      id: "edificio-d", nombre: "Edificio D", tipo: "edificio", corto: "D",
      poligono: [[734,477],[838,477],[838,797],[734,797]],
      altura: 60, etiqueta: [786,637],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Unidad de Informática, laboratorios A a K, auditorio María Guerrero y laboratorios ANFECA en el tercer piso."
    },
    {
      id: "edificio-e", nombre: "Edificio E", tipo: "edificio", corto: "E",
      poligono: [[385,290],[991,290],[991,376],[626,376],[626,438],[534,438],[534,376],[385,376]],
      altura: 60, etiqueta: [677,340],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Gestión Escolar, CoSIE y Campus Virtual abajo; salones arriba. Cubo de escalera acristalado al frente y muro rojo con el emblema de la escuela."
    },
    {
      id: "edificio-f", nombre: "Edificio F", tipo: "edificio", corto: "F",
      poligono: [[208,267],[298,267],[298,483],[208,483]],
      altura: 45, etiqueta: [253,375],
      niveles: 3, fuenteNiveles: "Planta baja y dos pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Consultorio dental, almacén y mantenimiento abajo; sindicatos y Archivo Histórico arriba. Muros claros y ventanas corridas."
    },
    {
      id: "edificio-g", nombre: "Edificio G, Posgrado", tipo: "edificio", corto: "G",
      poligono: [[207,539],[290,539],[290,699],[207,699]],
      altura: 60, etiqueta: [248,619],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Jefatura de la SEPI y Gestión Escolar de Posgrado abajo; Aula Magna en el primer piso y salones arriba."
    },
    {
      id: "edificio-h", nombre: "Edificio H, Posgrado", tipo: "edificio", corto: "H",
      poligono: [[68,685],[162,685],[162,745],[68,745]],
      altura: 60, etiqueta: [115,715],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESCA.",
      detalle: "Biblioteca de Posgrado abajo; laboratorio de informática, maestrías y doctorado arriba. Fachada clara con pórtico guinda."
    },
    {
      id: "auditorio", nombre: "Auditorio Principal Armando Cuspinera", tipo: "edificio", corto: "Auditorio",
      poligono: [[386,742],[547,742],[547,793],[386,793]],
      altura: 30, etiqueta: [466,768],
      niveles: 2, fuenteNiveles: "Altura dibujada en la lámina; por confirmar.",
      detalle: "Trescientos lugares, al centro de la unidad. Vestíbulo acristalado hacia el Edificio C."
    },
    {
      id: "biblioteca", nombre: "Biblioteca", tipo: "edificio", corto: "Biblioteca",
      poligono: [[385,575],[550,575],[550,637],[385,637]],
      altura: 15, etiqueta: [468,606],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.",
      detalle: "Entre la cancha y el Auditorio."
    },
    {
      id: "cuerpo-d", nombre: "Cuerpo bajo junto a D", tipo: "edificio", corto: "",
      poligono: [[692,563],[733,563],[733,635],[692,635]],
      altura: 15, etiqueta: [712,599],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen bajo pegado al Edificio D, sin letra."
    },
    {
      id: "cuerpo-patio", nombre: "Cuerpo bajo del patio D y B", tipo: "edificio", corto: "",
      poligono: [[851,730],[905,730],[905,761],[851,761]],
      altura: 15, etiqueta: [878,746],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen pequeño en el jardín, sin letra."
    },
    {
      id: "cuerpo-b-a", nombre: "Cuerpo entre A y B", tipo: "edificio", corto: "",
      poligono: [[1082,649],[1116,649],[1116,732],[1082,732]],
      altura: 15, etiqueta: [1099,690],
      niveles: 1, fuenteNiveles: "Altura dibujada en la lámina; por confirmar.", identificado: false,
      detalle: "Volumen de enlace entre A y B, sin letra."
    },
    {
      id: "caseta-1", nombre: "Caseta 1", tipo: "edificio", corto: "",
      poligono: [[164,909],[203,909],[203,925],[164,925]],
      altura: 15, etiqueta: [184,917],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen pequeño junto a una entrada; se lee como caseta."
    },
    {
      id: "caseta-2", nombre: "Caseta 2", tipo: "edificio", corto: "",
      poligono: [[281,964],[303,964],[303,972],[281,972]],
      altura: 15, etiqueta: [292,968],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen pequeño junto a una entrada; se lee como caseta."
    },
    {
      id: "caseta-3", nombre: "Caseta 3", tipo: "edificio", corto: "",
      poligono: [[740,965],[762,965],[762,978],[740,978]],
      altura: 15, etiqueta: [751,972],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen pequeño junto a una entrada; se lee como caseta."
    },
    {
      id: "caseta-4", nombre: "Caseta 4", tipo: "edificio", corto: "",
      poligono: [[802,965],[823,965],[823,978],[802,978]],
      altura: 15, etiqueta: [812,972],
      niveles: 1, fuenteNiveles: "Un nivel dibujado en la lámina.", identificado: false,
      detalle: "Volumen pequeño junto a una entrada; se lee como caseta."
    },
    {
      id: "cancha", nombre: "Cancha de basquetbol y voleibol", tipo: "referencia", corto: "Cancha",
      poligono: [[380,453],[547,453],[547,543],[380,543]],
      altura: 0, etiqueta: [464,498],
      detalle: "La memoria del programa la describe como cancha compartida."
    },
    {
      id: "plaza-bandera", nombre: "Plaza cívica con asta bandera", tipo: "referencia", corto: "Asta",
      poligono: [[1177,767],[1224,767],[1204,896],[1140,888]],
      altura: 0, etiqueta: [1186,833],
      detalle: "Jardineras curvas y asta en la esquina suroriente."
    },
    {
      id: "andador-poniente", nombre: "Pasillo techado F, G y C", tipo: "andador", corto: "",
      poligono: [[340,427],[377,427],[377,740],[340,740]],
      altura: 0, etiqueta: [358,584],
      detalle: "Pasillo cubierto de losa guinda con columnas, según la lámina."
    },
    {
      id: "andador-central", nombre: "Pasillo techado E y Auditorio", tipo: "andador", corto: "",
      poligono: [[593,356],[623,356],[623,777],[593,777]],
      altura: 0, etiqueta: [608,566],
      detalle: "Pasillo cubierto de losa guinda con columnas, según la lámina."
    },
    {
      id: "andador-transversal", nombre: "Pasillo techado Auditorio, D y B", tipo: "andador", corto: "",
      poligono: [[517,667],[1084,667],[1084,678],[517,678]],
      altura: 0, etiqueta: [800,672],
      detalle: "Pasillo cubierto de losa guinda con columnas, según la lámina."
    },
    {
      id: "andador-e", nombre: "Pasillo techado frente a E", tipo: "andador", corto: "",
      poligono: [[654,411],[880,411],[880,434],[654,434]],
      altura: 0, etiqueta: [767,422],
      detalle: "Pasillo cubierto de losa guinda con columnas, según la lámina."
    },
    {
      id: "andador-h", nombre: "Pasillo techado G y H", tipo: "andador", corto: "",
      poligono: [[163,706],[345,729],[350,742],[166,719]],
      altura: 0, etiqueta: [256,724],
      detalle: "Pasillo cubierto de losa guinda con columnas, según la lámina."
    },
    {
      id: "estacionamiento-sur-1", nombre: "Estacionamiento sur, poniente", tipo: "estacionamiento", corto: "E",
      poligono: [[351,933],[704,933],[704,949],[351,949]],
      altura: 0, etiqueta: [528,941],
      detalle: "Frente al Edificio C."
    },
    {
      id: "estacionamiento-sur-2", nombre: "Estacionamiento sur, oriente", tipo: "estacionamiento", corto: "E",
      poligono: [[851,933],[1133,933],[1133,949],[851,949]],
      altura: 0, etiqueta: [992,941],
      detalle: "Frente a la curva de C."
    },
    {
      id: "estacionamiento-poniente", nombre: "Estacionamiento poniente", tipo: "estacionamiento", corto: "E",
      poligono: [[183,747],[306,747],[316,909],[201,950]],
      altura: 0, etiqueta: [249,838],
      detalle: "Entre el Edificio H y el C."
    },
    {
      id: "jardin-1", nombre: "Jardín norte", tipo: "jardin", corto: "",
      poligono: [[147,25],[1233,25],[1233,186],[308,186],[308,260],[147,260]],
      altura: 0, etiqueta: [660,113],
      detalle: "Área verde de la lámina."
    },
    {
      id: "jardin-2", nombre: "Jardín entre E y D", tipo: "jardin", corto: "",
      poligono: [[627,438],[730,438],[730,639],[627,639]],
      altura: 0, etiqueta: [678,538],
      detalle: "Área verde de la lámina."
    },
    {
      id: "jardin-3", nombre: "Jardín entre D y B", tipo: "jardin", corto: "",
      poligono: [[842,438],[988,438],[988,794],[842,794]],
      altura: 0, etiqueta: [915,616],
      detalle: "Área verde de la lámina."
    },
    {
      id: "jardin-4", nombre: "Jardín entre B y A", tipo: "jardin", corto: "",
      poligono: [[1079,293],[1109,293],[1109,774],[1079,774]],
      altura: 0, etiqueta: [1094,534],
      detalle: "Área verde de la lámina."
    },
    {
      id: "jardin-5", nombre: "Jardín oriente", tipo: "jardin", corto: "",
      poligono: [[1176,293],[1233,293],[1233,913],[786,913],[786,904],[889,904],[968,901],[1031,889],[1076,870],[1105,842],[1115,807],[1176,807]],
      altura: 0, etiqueta: [1204,550],
      detalle: "Área verde de la lámina."
    },
    {
      id: "jardin-6", nombre: "Jardín entre C y el Auditorio", tipo: "jardin", corto: "",
      poligono: [[381,796],[730,796],[730,839],[381,839]],
      altura: 0, etiqueta: [556,818],
      detalle: "Área verde de la lámina."
    },
    {
      id: "acceso-carpio", nombre: "Acceso por Prolongación de Carpio", tipo: "acceso", corto: "Acceso",
      poligono: [[763,970],[804,970],[805,980],[763,980]],
      altura: 0, etiqueta: [784,975],
      detalle: "Entre las dos casetas centrales del frente sur."
    },
    {
      id: "acceso-poniente", nombre: "Acceso del estacionamiento poniente", tipo: "acceso", corto: "Poniente",
      poligono: [[159,933],[171,933],[170,961],[158,961]],
      altura: 0, etiqueta: [164,947],
      detalle: "Junto a la caseta poniente. Falta confirmar si es para vehículos."
    }
  ]
};
