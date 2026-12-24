window.MAPA_IPN = {
  nombre: "ENCB Santo Tomás",
  titulo: "Escuela Nacional de Ciencias Biológicas, Unidad Santo Tomás",
  descripcion: "Localiza los 52 números del plano oficial en sus dos predios: el conjunto principal y el área anexa, unidos por el puente peatonal sobre Plan de Ayala.",
  fuente: "https://www.encb.ipn.mx/conocenos/instalaciones.html",
  ancho: 1500,
  alto: 997,
  contorno: [[20,916],[341,576],[358,559],[642,269],[1089,266],[1094,274],[923,550],[1003,569],[1325,20],[1480,20],[1480,198],[1427,198],[1427,395],[1476,395],[1476,569],[1003,569],[923,550],[864,635],[667,970],[20,970]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[20,916],[341,576],[358,559],[642,269],[1089,266],[1094,274],[923,550],[864,635],[667,970],[20,970]],[[1325,20],[1480,20],[1480,198],[1427,198],[1427,395],[1476,395],[1476,569],[1003,569]]],
  elementos: [
    {
      id: "edificio-1", nombre: "Edificio de Gobierno", tipo: "edificio", corto: "1",
      poligono: [[459,784],[611,784],[611,829],[459,829]],
      altura: 16, etiqueta: [535,806],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Vestíbulo principal con mural, Dirección, Capital Humano y Recursos Materiales. Frente a la entrada principal."
    },
    {
      id: "edificio-2", nombre: "Oficialía de Partes", tipo: "edificio", corto: "2",
      poligono: [[516,921],[538,921],[538,960],[516,960]],
      altura: 10, etiqueta: [527,940],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Módulo junto a la entrada principal."
    },
    {
      id: "edificio-3", nombre: "Reloj Checador", tipo: "edificio", corto: "3",
      poligono: [[604,922],[626,922],[626,961],[604,961]],
      altura: 10, etiqueta: [615,942],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Módulo junto a la entrada principal."
    },
    {
      id: "edificio-4", nombre: "Salones y Recursos Financieros", tipo: "edificio", corto: "4",
      poligono: [[459,682],[503,682],[503,784],[459,784]],
      altura: 30, etiqueta: [481,733],
      niveles: 3, fuenteNiveles: "Al menos tres niveles: la leyenda cita un segundo piso.",
      detalle: "Ala que sale de Gobierno hacia el norte. Recursos Financieros está en el segundo piso."
    },
    {
      id: "edificio-5", nombre: "Cafetería", tipo: "edificio", corto: "5",
      poligono: [[535,728],[570,728],[570,774],[535,774]],
      altura: 10, etiqueta: [552,751],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "En el patio entre los edificios 4 y 6. La guía de inducción 2026 dice que la sede ya no tiene cafetería."
    },
    {
      id: "edificio-6", nombre: "Gestión Escolar, Subdirecciones y salones", tipo: "edificio", corto: "6",
      poligono: [[572,673],[611,673],[611,784],[572,784]],
      altura: 30, etiqueta: [592,728],
      niveles: 3, fuenteNiveles: "Al menos tres niveles: la leyenda cita un segundo piso.",
      detalle: "Las subdirecciones están en el segundo piso."
    },
    {
      id: "edificio-7", nombre: "Pagaduría", tipo: "edificio", corto: "7",
      poligono: [[396,784],[459,784],[459,829],[396,829]],
      altura: 16, etiqueta: [428,806],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Extremo poniente del cuerpo de Gobierno."
    },
    {
      id: "cuerpo-1-9", nombre: "Cuerpo entre Gobierno y Química", tipo: "edificio", corto: "",
      poligono: [[611,784],[684,784],[684,829],[611,829]],
      altura: 16, etiqueta: [648,806],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "Mismo color que los cuerpos 7 y 9 y sin número. Uso por confirmar."
    },
    {
      id: "edificio-8", nombre: "Sombrillas y Ciber Espacio Dinámico de Aprendizaje", tipo: "andador", corto: "8",
      poligono: [[611,673],[684,673],[684,784],[611,784]],
      altura: 0, etiqueta: [648,728],
      detalle: "Patio con sombrillas entre los edificios 6 y 9."
    },
    {
      id: "edificio-9", nombre: "Química Orgánica e Inorgánica", tipo: "edificio", corto: "9",
      poligono: [[684,579],[741,579],[741,829],[684,829]],
      altura: 16, etiqueta: [712,704],
      niveles: null, fuenteNiveles: "El plano cita sótano, sin decir cuántos pisos.",
      detalle: "Cuerpo largo paralelo a Plan de Ayala, con Mantenimiento en el sótano."
    },
    {
      id: "edificio-10", nombre: "Piscicultura", tipo: "edificio", corto: "10",
      poligono: [[784,652],[824,680],[797,723],[754,695]],
      altura: 16, etiqueta: [790,688],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Junto a Plan de Ayala."
    },
    {
      id: "edificio-11", nombre: "Biofísica y Laboratorio Central de Instrumentación", tipo: "edificio", corto: "11",
      poligono: [[823,581],[867,608],[828,671],[784,646]],
      altura: 16, etiqueta: [825,626],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Junto a Plan de Ayala."
    },
    {
      id: "edificio-12", nombre: "Salones", tipo: "edificio", corto: "12",
      poligono: [[595,591],[684,591],[684,646],[595,646]],
      altura: 16, etiqueta: [640,618],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Une el edificio 9 con los laboratorios 13."
    },
    {
      id: "edificio-13-1", nombre: "Laboratorios 13, módulo 1", tipo: "edificio", corto: "",
      poligono: [[489,598],[510,598],[510,641],[489,641]],
      altura: 10, etiqueta: [500,620],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Laboratorios, salón de tae kwon do y cubículo de consejeros alumnos."
    },
    {
      id: "edificio-13-2", nombre: "Laboratorios 13, módulo 2", tipo: "edificio", corto: "13",
      poligono: [[516,598],[537,598],[537,641],[516,641]],
      altura: 10, etiqueta: [526,620],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Laboratorios, salón de tae kwon do y cubículo de consejeros alumnos."
    },
    {
      id: "edificio-13-3", nombre: "Laboratorios 13, módulo 3", tipo: "edificio", corto: "",
      poligono: [[542,598],[563,598],[563,641],[542,641]],
      altura: 10, etiqueta: [552,620],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Laboratorios, salón de tae kwon do y cubículo de consejeros alumnos."
    },
    {
      id: "edificio-13-4", nombre: "Laboratorios 13, módulo 4", tipo: "edificio", corto: "",
      poligono: [[568,598],[586,598],[586,641],[568,641]],
      altura: 10, etiqueta: [577,620],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Laboratorios, salón de tae kwon do y cubículo de consejeros alumnos."
    },
    {
      id: "edificio-14", nombre: "Salones", tipo: "edificio", corto: "14",
      poligono: [[410,627],[459,627],[459,682],[410,682]],
      altura: 16, etiqueta: [434,654],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Junto a la escalera de caracol del edificio 4."
    },
    {
      id: "edificio-15", nombre: "Fisiología y Morfología", tipo: "edificio", corto: "15",
      poligono: [[334,647],[389,647],[389,918],[334,918],[334,820],[325,820],[325,764],[334,764]],
      altura: 16, etiqueta: [360,783],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "También aloja Servicios Estudiantiles, CEGET, Seguridad, UDIMEB y almacén general. Tiene dos escaleras exteriores al oriente."
    },
    {
      id: "edificio-16", nombre: "Área de Producción de Tintas", tipo: "edificio", corto: "16",
      poligono: [[88,889],[119,922],[202,922],[202,960],[136,960],[57,953],[41,931]],
      altura: 16, etiqueta: [121,935],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "En la esquina de Prolongación de Carpio y Ferrocarril de Cuernavaca."
    },
    {
      id: "edificio-17", nombre: "Sanitarios del área de Tintas", tipo: "edificio", corto: "17",
      poligono: [[115,860],[129,881],[106,904],[89,888]],
      altura: 10, etiqueta: [110,883],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 17 del plano oficial."
    },
    {
      id: "edificio-18", nombre: "Becas, IMSS y Seguro", tipo: "edificio", corto: "18",
      poligono: [[164,817],[180,840],[129,882],[115,860]],
      altura: 16, etiqueta: [147,850],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Número 18 del plano oficial."
    },
    {
      id: "edificio-19", nombre: "Análisis Clínicos, Servicio Médico y Dental", tipo: "edificio", corto: "19",
      poligono: [[291,699],[325,741],[210,859],[176,816],[216,778],[202,761],[239,728],[251,741]],
      altura: 16, etiqueta: [248,776],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Servicio externo de análisis clínico, servicio médico y dental, orientación juvenil y apoyo psicológico."
    },
    {
      id: "edificio-20", nombre: "Subestación derivada de 500 kVA", tipo: "edificio", corto: "20",
      poligono: [[374,544],[382,553],[375,559],[366,550]],
      altura: 10, etiqueta: [374,551],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 20 del plano oficial."
    },
    {
      id: "edificio-21", nombre: "Subestación", tipo: "edificio", corto: "21",
      poligono: [[426,496],[439,509],[421,526],[405,517]],
      altura: 10, etiqueta: [423,512],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 21 del plano oficial."
    },
    {
      id: "edificio-22", nombre: "Insectario", tipo: "edificio", corto: "22",
      poligono: [[450,473],[464,489],[446,506],[432,494]],
      altura: 10, etiqueta: [448,490],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 22 del plano oficial."
    },
    {
      id: "edificio-23", nombre: "Bioterio de Bioquímica", tipo: "edificio", corto: "23",
      poligono: [[476,447],[488,460],[469,482],[454,472]],
      altura: 10, etiqueta: [472,465],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 23 del plano oficial."
    },
    {
      id: "edificio-24", nombre: "Hidroneumático", tipo: "edificio", corto: "24",
      poligono: [[495,488],[515,507],[504,519],[499,516],[479,537],[456,531]],
      altura: 10, etiqueta: [487,514],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 24 del plano oficial."
    },
    {
      id: "edificio-25", nombre: "Cisterna", tipo: "referencia", corto: "25",
      poligono: [[551,548],[547,561],[538,570],[525,574],[511,570],[502,561],[498,548],[502,534],[511,525],[525,521],[538,525],[547,534]],
      altura: 10, etiqueta: [525,548],
      detalle: "Tanque circular del plano."
    },
    {
      id: "edificio-26", nombre: "Extensión y Apoyos Educativos, Servicio Social", tipo: "edificio", corto: "26",
      poligono: [[604,446],[649,446],[649,547],[604,547]],
      altura: 16, etiqueta: [626,496],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Número 26 del plano oficial."
    },
    {
      id: "edificio-27", nombre: "Edificio 27", tipo: "edificio", corto: "27",
      poligono: [[650,446],[747,446],[747,547],[650,547]],
      altura: 16, etiqueta: [698,496],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "La leyenda deja el número 27 en blanco. Uso por confirmar."
    },
    {
      id: "edificio-28", nombre: "Edificio 28", tipo: "edificio", corto: "28",
      poligono: [[749,446],[806,446],[806,547],[749,547]],
      altura: 16, etiqueta: [778,496],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.", identificado: false,
      detalle: "La leyenda deja el número 28 en blanco. Uso por confirmar."
    },
    {
      id: "edificio-29", nombre: "Bioterio Central", tipo: "edificio", corto: "29",
      poligono: [[836,446],[876,446],[876,547],[836,547]],
      altura: 16, etiqueta: [856,496],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Número 29 del plano oficial."
    },
    {
      id: "edificio-30", nombre: "C.Q.B. Química Orgánica", tipo: "edificio", corto: "30",
      poligono: [[746,581],[771,581],[771,610],[746,610]],
      altura: 10, etiqueta: [758,596],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "La leyenda no desarrolla la abreviatura C.Q.B."
    },
    {
      id: "edificio-31", nombre: "Cárcamo", tipo: "edificio", corto: "31",
      poligono: [[775,583],[792,583],[792,600],[775,600]],
      altura: 10, etiqueta: [784,592],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 31 del plano oficial."
    },
    {
      id: "edificio-32", nombre: "Innovación Educativa y jefaturas de carrera", tipo: "edificio", corto: "32",
      poligono: [[588,329],[620,363],[530,463],[497,431]],
      altura: 16, etiqueta: [559,396],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Jefaturas de Q.B.P., Q.F.I., I.B.Q. y Biología, UPIS y laboratorio de Ingeniería Bioquímica."
    },
    {
      id: "edificio-32-2", nombre: "Cuerpo oriente del edificio 32", tipo: "edificio", corto: "",
      poligono: [[601,377],[623,397],[631,384],[638,437],[586,437],[591,428],[576,416]],
      altura: 16, etiqueta: [609,413],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Volumen triangular unido al edificio 32."
    },
    {
      id: "edificio-33", nombre: "Incinerador", tipo: "edificio", corto: "33",
      poligono: [[614,311],[629,328],[610,343],[596,328]],
      altura: 10, etiqueta: [612,327],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 33 del plano oficial."
    },
    {
      id: "edificio-34", nombre: "Contenedor de Basura", tipo: "edificio", corto: "34",
      poligono: [[631,291],[647,306],[629,322],[614,306]],
      altura: 10, etiqueta: [630,306],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 34 del plano oficial."
    },
    {
      id: "edificio-35", nombre: "Almacén Temporal de Residuos", tipo: "edificio", corto: "35",
      poligono: [[648,271],[664,284],[647,300],[632,287]],
      altura: 10, etiqueta: [648,285],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 35 del plano oficial."
    },
    {
      id: "edificio-36", nombre: "Calderas", tipo: "edificio", corto: "36",
      poligono: [[716,355],[751,355],[751,393],[716,393]],
      altura: 10, etiqueta: [734,374],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 36 del plano oficial."
    },
    {
      id: "edificio-37", nombre: "Biblioteca, SEPI e Informática", tipo: "edificio", corto: "37",
      poligono: [[776,287],[923,287],[923,433],[776,433]],
      altura: 20, etiqueta: [850,360],
      niveles: 2, fuenteNiveles: "Planta baja y primer piso en la leyenda.",
      detalle: "Biblioteca en planta baja; Sección de Posgrado y Unidad de Informática en el primer piso."
    },
    {
      id: "edificio-38", nombre: "Área de Composteo", tipo: "referencia", corto: "38",
      poligono: [[1069,265],[1088,265],[1088,287],[1078,287]],
      altura: 0, etiqueta: [1081,275],
      detalle: "Esquina de Eligio Ancona y Plan de Ayala."
    },
    {
      id: "edificio-39", nombre: "Subestación principal de 500 kVA", tipo: "edificio", corto: "39",
      poligono: [[921,509],[941,522],[932,536],[912,525]],
      altura: 10, etiqueta: [926,523],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Junto a la Puerta 7."
    },
    {
      id: "edificio-40", nombre: "Departamento de Microbiología", tipo: "edificio", corto: "40",
      poligono: [[1088,446],[1256,446],[1256,525],[1088,525]],
      altura: 16, etiqueta: [1172,486],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Área anexa, al otro lado de Plan de Ayala."
    },
    {
      id: "edificio-41", nombre: "Botánica y Zoología", tipo: "edificio", corto: "41",
      poligono: [[1273,446],[1453,446],[1453,525],[1273,525]],
      altura: 16, etiqueta: [1363,486],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Área anexa."
    },
    {
      id: "edificio-42-1", nombre: "Invernadero 42, módulo 1", tipo: "edificio", corto: "42",
      poligono: [[1392,526],[1409,526],[1409,542],[1392,542]],
      altura: 10, etiqueta: [1400,534],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-42-2", nombre: "Invernadero 42, módulo 2", tipo: "edificio", corto: "",
      poligono: [[1425,526],[1442,526],[1442,542],[1425,542]],
      altura: 10, etiqueta: [1434,534],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-43-1", nombre: "Invernadero 43, módulo 1", tipo: "edificio", corto: "43",
      poligono: [[1456,453],[1473,453],[1473,469],[1456,469]],
      altura: 10, etiqueta: [1464,461],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-43-2", nombre: "Invernadero 43, módulo 2", tipo: "edificio", corto: "",
      poligono: [[1456,478],[1473,478],[1473,495],[1456,495]],
      altura: 10, etiqueta: [1464,486],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-44", nombre: "Invernadero 44", tipo: "edificio", corto: "44",
      poligono: [[1343,385],[1395,385],[1395,433],[1343,433]],
      altura: 10, etiqueta: [1369,409],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-45", nombre: "Invernadero 45", tipo: "edificio", corto: "45",
      poligono: [[1147,366],[1164,366],[1164,385],[1147,385]],
      altura: 10, etiqueta: [1156,376],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-46", nombre: "Invernadero 46", tipo: "edificio", corto: "46",
      poligono: [[1107,399],[1123,399],[1123,416],[1117,416],[1117,437],[1101,437],[1101,418],[1107,418]],
      altura: 10, etiqueta: [1112,418],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Invernadero del área anexa."
    },
    {
      id: "edificio-47", nombre: "Subestación de 400 kVA", tipo: "edificio", corto: "47",
      poligono: [[1142,428],[1159,428],[1159,444],[1142,444]],
      altura: 10, etiqueta: [1150,436],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 47 del plano oficial."
    },
    {
      id: "edificio-48", nombre: "Colecciones", tipo: "edificio", corto: "48",
      poligono: [[1135,385],[1287,385],[1287,425],[1135,425]],
      altura: 16, etiqueta: [1211,405],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Área anexa."
    },
    {
      id: "edificio-49", nombre: "Archivo Histórico", tipo: "edificio", corto: "49",
      poligono: [[1191,325],[1235,325],[1235,364],[1191,364]],
      altura: 16, etiqueta: [1213,344],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Área anexa."
    },
    {
      id: "edificio-50", nombre: "Parasitología, Inmunología y Factor de Transferencia", tipo: "edificio", corto: "50",
      poligono: [[1268,172],[1394,172],[1394,257],[1268,257]],
      altura: 16, etiqueta: [1331,214],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Área anexa, al norte del estacionamiento."
    },
    {
      id: "edificio-51", nombre: "Subestación receptora", tipo: "edificio", corto: "51",
      poligono: [[1252,148],[1265,148],[1265,163],[1252,163]],
      altura: 10, etiqueta: [1258,156],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.",
      detalle: "Número 51 del plano oficial."
    },
    {
      id: "edificio-52", nombre: "Departamento de Bioquímica", tipo: "edificio", corto: "52",
      poligono: [[1320,72],[1480,72],[1480,150],[1320,150]],
      altura: 16, etiqueta: [1400,111],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Extremo norte del área anexa."
    },
    {
      id: "puente-peatonal", nombre: "Puente peatonal sobre Plan de Ayala", tipo: "andador", corto: "Puente",
      poligono: [[823,552],[888,555],[950,552],[1008,557],[1076,564],[1071,589],[1005,583],[950,574],[888,579],[823,576]],
      altura: 28, etiqueta: [951,568],
      detalle: "Une el conjunto principal con el área anexa."
    },
    {
      id: "sombrillas-1", nombre: "Área recreativa con sombrillas 1", tipo: "jardin", corto: "",
      poligono: [[595,460],[587,478],[568,486],[550,478],[542,460],[550,441],[568,433],[587,441]],
      altura: 0, etiqueta: [568,460],
      detalle: "El plano la marca con círculos azules, sin contorno."
    },
    {
      id: "sombrillas-2", nombre: "Área recreativa con sombrillas 2", tipo: "jardin", corto: "",
      poligono: [[923,456],[915,475],[897,482],[878,475],[870,456],[878,437],[897,430],[915,437]],
      altura: 0, etiqueta: [897,456],
      detalle: "El plano la marca con círculos azules, sin contorno."
    },
    {
      id: "sombrillas-3", nombre: "Área recreativa con sombrillas 3", tipo: "jardin", corto: "",
      poligono: [[1306,544],[1298,563],[1279,571],[1261,563],[1253,544],[1261,526],[1279,518],[1298,526]],
      altura: 0, etiqueta: [1279,544],
      detalle: "El plano la marca con círculos azules, sin contorno."
    },
    {
      id: "sombrillas-4", nombre: "Área recreativa con sombrillas 4", tipo: "jardin", corto: "",
      poligono: [[1449,164],[1441,182],[1422,190],[1404,182],[1396,164],[1404,145],[1422,137],[1441,145]],
      altura: 0, etiqueta: [1422,164],
      detalle: "El plano la marca con círculos azules, sin contorno."
    },
    {
      id: "estacionamiento-1", nombre: "Estacionamiento, marca 1", tipo: "estacionamiento", corto: "E",
      poligono: [[285,916],[280,927],[269,932],[258,927],[253,916],[258,904],[269,900],[280,904]],
      altura: 0, etiqueta: [269,916],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-2", nombre: "Estacionamiento, marca 2", tipo: "estacionamiento", corto: "E",
      poligono: [[468,925],[463,936],[452,941],[441,936],[436,925],[441,913],[452,909],[463,913]],
      altura: 0, etiqueta: [452,925],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-3", nombre: "Estacionamiento, marca 3", tipo: "estacionamiento", corto: "E",
      poligono: [[478,577],[473,588],[462,593],[450,588],[445,577],[450,565],[462,561],[473,565]],
      altura: 0, etiqueta: [462,577],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-4", nombre: "Estacionamiento, marca 4", tipo: "estacionamiento", corto: "E",
      poligono: [[720,315],[715,326],[704,331],[692,326],[688,315],[692,304],[704,299],[715,304]],
      altura: 0, etiqueta: [704,315],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-5", nombre: "Estacionamiento, marca 5", tipo: "estacionamiento", corto: "E",
      poligono: [[995,366],[991,377],[979,382],[968,377],[963,366],[968,354],[979,350],[991,354]],
      altura: 0, etiqueta: [979,366],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-6", nombre: "Estacionamiento, marca 6", tipo: "estacionamiento", corto: "E",
      poligono: [[1454,43],[1450,55],[1438,60],[1427,55],[1422,43],[1427,32],[1438,27],[1450,32]],
      altura: 0, etiqueta: [1438,43],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-7", nombre: "Estacionamiento, marca 7", tipo: "estacionamiento", corto: "E",
      poligono: [[1303,135],[1298,146],[1287,151],[1275,146],[1271,135],[1275,124],[1287,119],[1298,124]],
      altura: 0, etiqueta: [1287,135],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "estacionamiento-8", nombre: "Estacionamiento, marca 8", tipo: "estacionamiento", corto: "E",
      poligono: [[1341,320],[1336,332],[1325,336],[1313,332],[1309,320],[1313,309],[1325,304],[1336,309]],
      altura: 0, etiqueta: [1325,320],
      detalle: "El plano marca aquí estacionamiento con una letra E, sin contorno."
    },
    {
      id: "entrada-principal", nombre: "Entrada principal", tipo: "acceso", corto: "Entrada",
      poligono: [[552,961],[596,961],[596,977],[552,977]],
      altura: 0, etiqueta: [574,969],
      detalle: "Por Prolongación de Carpio, frente al Edificio de Gobierno."
    },
    {
      id: "puerta-1", nombre: "Puerta 1", tipo: "acceso", corto: "P1",
      poligono: [[443,963],[464,963],[464,977],[443,977]],
      altura: 0, etiqueta: [454,970],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-2", nombre: "Puerta 2", tipo: "acceso", corto: "P2",
      poligono: [[254,963],[276,963],[276,977],[254,977]],
      altura: 0, etiqueta: [265,970],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-3", nombre: "Puerta 3", tipo: "acceso", corto: "P3",
      poligono: [[341,569],[349,561],[361,572],[352,580]],
      altura: 0, etiqueta: [351,571],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-4", nombre: "Puerta 4", tipo: "acceso", corto: "P4",
      poligono: [[683,262],[705,262],[705,276],[683,276]],
      altura: 0, etiqueta: [694,269],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-5", nombre: "Puerta 5", tipo: "acceso", corto: "P5",
      poligono: [[1149,309],[1164,284],[1174,290],[1159,315]],
      altura: 0, etiqueta: [1162,300],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-6", nombre: "Puerta 6", tipo: "acceso", corto: "P6",
      poligono: [[1008,574],[1019,557],[1029,563],[1018,579]],
      altura: 0, etiqueta: [1019,568],
      detalle: "Numeración del plano oficial."
    },
    {
      id: "puerta-7", nombre: "Puerta 7", tipo: "acceso", corto: "P7",
      poligono: [[945,500],[955,484],[964,489],[954,506]],
      altura: 0, etiqueta: [954,495],
      detalle: "Numeración del plano oficial."
    }
  ]
};
