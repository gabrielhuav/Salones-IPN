window.MAPA_IPN = {
  nombre: "ESM",
  titulo: "Escuela Superior de Medicina",
  descripcion: "Localiza edificios, aulas prefabricadas, auditorio y estacionamientos con la numeración oficial. La entrada principal está en la esquina de Plan de San Luis y Salvador Díaz Mirón.",
  fuente: "https://www.esm.ipn.mx/conocenos/instalaciones.html",
  ancho: 1078,
  alto: 1000,
  contorno: [[48,36],[1044,20],[1051,626],[1058,626],[1058,978],[81,961],[20,881]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[48,36],[1044,20],[1051,626],[1058,626],[1058,978],[81,961],[20,881]]],
  elementos: [
    {
      id: "070", nombre: "Edificio de Laboratorios", tipo: "edificio", corto: "70",
      poligono: [[161,101],[800,142],[794,265],[670,257],[668,316],[603,311],[607,253],[341,236],[339,294],[281,288],[281,231],[155,224]],
      altura: 56, etiqueta: [478,191],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESM.",
      detalle: "Servicio Médico en planta baja; laboratorios, academias y aulas 036 a 073 en los tres pisos altos; Educación Quirúrgica arriba. Fachada con cuatro hileras de ventanas y dos cuerpos de acceso salientes."
    },
    {
      id: "004", nombre: "Edificio de Gobierno", tipo: "edificio", corto: "04",
      poligono: [[239,503],[331,507],[330,579],[376,603],[403,658],[483,659],[474,803],[215,780],[224,576],[234,575]],
      altura: 56, etiqueta: [331,678],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESM.",
      detalle: "Planta en L. Gestión Escolar y Titulación abajo, Dirección y subdirecciones en el primer piso, auditorio Rosa María Puente Prieto en el segundo y cómputo en el tercero. Muro claro con el escudo de la escuela en la esquina de la entrada."
    },
    {
      id: "071", nombre: "Edificio de Posgrado", tipo: "edificio", corto: "71",
      poligono: [[496,656],[684,667],[674,820],[487,807]],
      altura: 56, etiqueta: [585,737],
      niveles: 4, fuenteNiveles: "Planta baja y tres pisos. Directorio de instalaciones de la ESM.",
      detalle: "Medicina del Deporte y Biología Molecular en planta baja; Informática, Control Escolar y auditorio Dr. Ricardo Yáñez en el segundo piso. Ventana corrida entre franjas claras."
    },
    {
      id: "060", nombre: "Anexo Aulas (Anexo II)", tipo: "edificio", corto: "60",
      poligono: [[250,313],[344,318],[337,442],[245,436]],
      altura: 42, etiqueta: [294,377],
      niveles: 3, fuenteNiveles: "Planta baja y dos pisos. Directorio de instalaciones de la ESM.",
      detalle: "Aulas 016 a 032 en tres niveles."
    },
    {
      id: "011", nombre: "Biblioteca", tipo: "edificio", corto: "11",
      poligono: [[71,261],[175,268],[165,419],[161,476],[58,469]],
      altura: 28, etiqueta: [116,368],
      niveles: 2, fuenteNiveles: "Planta baja y primer piso. Directorio de instalaciones de la ESM.",
      detalle: "Acervo, sala de consulta y Servicios Estudiantiles abajo; aulas de informática arriba. Entrada acristalada."
    },
    {
      id: "011-terraza", nombre: "Vestíbulo exterior de la Biblioteca", tipo: "andador", corto: "",
      poligono: [[166,419],[178,420],[172,503],[111,498],[113,476],[161,476]],
      altura: 0, etiqueta: [170,448],
      detalle: "Piso de acceso al costado y al sur de la Biblioteca."
    },
    {
      id: "008", nombre: "Auditorio Principal Dr. Mariano Vázquez Rodríguez", tipo: "edificio", corto: "08",
      poligono: [[457,388],[573,322],[638,388],[623,407],[586,516],[557,554],[496,534],[451,483],[425,421],[453,411]],
      altura: 28, etiqueta: [535,437],
      niveles: 2, fuenteNiveles: "El directorio cita planta de acceso y primer piso.",
      detalle: "Planta en abanico con pórtico curvo de columnas y cubierta escalonada. Difusión Cultural está en el primer piso."
    },
    {
      id: "008-escalinata", nombre: "Escalinata del Auditorio", tipo: "andador", corto: "",
      poligono: [[450,491],[486,521],[392,621],[364,600]],
      altura: 0, etiqueta: [425,556],
      detalle: "Une el pórtico del Auditorio con el Edificio de Gobierno."
    },
    {
      id: "046", nombre: "Servicios Generales", tipo: "edificio", corto: "46",
      poligono: [[843,145],[925,149],[919,273],[837,268]],
      altura: 28, etiqueta: [881,209],
      niveles: 2, fuenteNiveles: "Planta baja y primer piso. Directorio de instalaciones de la ESM.",
      detalle: "Aulas 046 a 048 y 069 y Diplomados abajo; laboratorios de biomedicina arriba. Muros de piedra oscura y ventana corrida."
    },
    {
      id: "048", nombre: "Subestación Eléctrica", tipo: "edificio", corto: "48",
      poligono: [[753,76],[801,80],[798,119],[751,116]],
      altura: 14, etiqueta: [776,98],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "El mapa 2026 la sitúa entre los edificios 70 y 46."
    },
    {
      id: "061-1", nombre: "Aulas prefabricadas 61, módulo 1", tipo: "edificio", corto: "",
      poligono: [[934,156],[975,158],[972,213],[932,211]],
      altura: 14, etiqueta: [953,184],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-2", nombre: "Aulas prefabricadas 61, módulo 2", tipo: "edificio", corto: "",
      poligono: [[976,187],[1016,189],[1014,241],[974,239]],
      altura: 14, etiqueta: [995,214],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-3", nombre: "Aulas prefabricadas 61, módulo 3", tipo: "edificio", corto: "",
      poligono: [[931,217],[972,220],[969,272],[929,269]],
      altura: 14, etiqueta: [950,244],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-4", nombre: "Aulas prefabricadas 61, módulo 4", tipo: "edificio", corto: "",
      poligono: [[972,243],[1013,245],[1010,296],[969,294]],
      altura: 14, etiqueta: [991,270],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-5", nombre: "Aulas prefabricadas 61, módulo 5", tipo: "edificio", corto: "",
      poligono: [[928,274],[968,277],[966,329],[926,326]],
      altura: 14, etiqueta: [947,302],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-6", nombre: "Aulas prefabricadas 61, módulo 6", tipo: "edificio", corto: "61",
      poligono: [[880,277],[928,279],[926,326],[878,324]],
      altura: 14, etiqueta: [903,302],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "061-7", nombre: "Aulas prefabricadas 61, módulo 7", tipo: "edificio", corto: "",
      poligono: [[969,298],[1010,300],[1008,352],[967,349]],
      altura: 14, etiqueta: [989,325],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas 049 a 054. El croquis dibuja siete módulos y no rotula cada uno."
    },
    {
      id: "062", nombre: "Aulas prefabricadas 62", tipo: "edificio", corto: "62",
      poligono: [[685,361],[721,363],[715,499],[680,495]],
      altura: 14, etiqueta: [700,429],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Nave angosta entre el Auditorio y Cirugía. El número sale del mapa 2026."
    },
    {
      id: "022", nombre: "Cirugía", tipo: "edificio", corto: "22",
      poligono: [[732,365],[804,370],[795,519],[724,513]],
      altura: 14, etiqueta: [764,442],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Departamento de Cirugía, a un lado del Bioterio. El número sale del mapa 2026."
    },
    {
      id: "009", nombre: "Bioterio", tipo: "edificio", corto: "09",
      poligono: [[831,370],[914,376],[904,614],[818,607]],
      altura: 14, etiqueta: [867,492],
      niveles: 1, fuenteNiveles: "Un nivel alto en el mapa 2026; por confirmar.",
      detalle: "Nave larga junto a Cirugía. El número sale del mapa 2026."
    },
    {
      id: "009-anexos", nombre: "Cuerpos contiguos al Bioterio", tipo: "edificio", corto: "",
      poligono: [[923,378],[979,381],[967,617],[910,613]],
      altura: 14, etiqueta: [945,498],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.", identificado: false,
      detalle: "El croquis los dibuja sin número y el mapa 2026 muestra volúmenes bajos."
    },
    {
      id: "073", nombre: "Laboratorios 73", tipo: "edificio", corto: "73",
      poligono: [[661,544],[790,554],[787,597],[659,586]],
      altura: 14, etiqueta: [725,570],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Al sur de Cirugía. El número sale del mapa 2026."
    },
    {
      id: "020", nombre: "Mantenimiento y Servicio", tipo: "edificio", corto: "20",
      poligono: [[680,499],[713,502],[709,545],[676,542]],
      altura: 14, etiqueta: [694,522],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Al sur de las aulas 62. El número sale del mapa 2026."
    },
    {
      id: "025", nombre: "Talleres", tipo: "edificio", corto: "25",
      poligono: [[538,564],[642,577],[640,654],[537,647]],
      altura: 14, etiqueta: [589,610],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Conjunto de cuartos entre el Auditorio y Posgrado. El número sale del mapa 2026."
    },
    {
      id: "014", nombre: "Cafetería", tipo: "edificio", corto: "14",
      poligono: [[241,457],[334,462],[331,507],[239,502]],
      altura: 28, etiqueta: [286,482],
      niveles: 2, fuenteNiveles: "Altura dibujada en el mapa 2026; por confirmar.",
      detalle: "Entre el Anexo Aulas y Gobierno. El número sale del mapa 2026."
    },
    {
      id: "cuarto-basura", nombre: "Cuarto de Recolección de Basura", tipo: "edificio", corto: "C",
      poligono: [[963,651],[1014,655],[1008,728],[959,725]],
      altura: 14, etiqueta: [986,689],
      niveles: 1, fuenteNiveles: "Un nivel en el mapa 2026.",
      detalle: "Al final del andador quebrado, junto a Avenida de los Maestros."
    },
    {
      id: "cuerpo-maestros", nombre: "Construcción junto a Avenida de los Maestros", tipo: "edificio", corto: "",
      poligono: [[977,452],[1036,456],[1032,526],[974,521]],
      altura: 14, etiqueta: [1005,489],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Dibujada sin número. Uso por confirmar."
    },
    {
      id: "072-1", nombre: "Aulas prefabricadas nuevas 72, módulo 1", tipo: "edificio", corto: "",
      poligono: [[588,832],[629,832],[629,866],[588,866]],
      altura: 14, etiqueta: [608,849],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-2", nombre: "Aulas prefabricadas nuevas 72, módulo 2", tipo: "edificio", corto: "",
      poligono: [[635,833],[678,833],[678,869],[635,869]],
      altura: 14, etiqueta: [656,851],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-3", nombre: "Aulas prefabricadas nuevas 72, módulo 3", tipo: "edificio", corto: "",
      poligono: [[635,877],[678,877],[678,912],[635,912]],
      altura: 14, etiqueta: [656,894],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-4", nombre: "Aulas prefabricadas nuevas 72, módulo 4", tipo: "edificio", corto: "",
      poligono: [[684,836],[726,836],[726,872],[684,872]],
      altura: 14, etiqueta: [705,854],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-5", nombre: "Aulas prefabricadas nuevas 72, módulo 5", tipo: "edificio", corto: "72",
      poligono: [[684,880],[726,880],[726,917],[684,917]],
      altura: 14, etiqueta: [705,898],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-6", nombre: "Aulas prefabricadas nuevas 72, módulo 6", tipo: "edificio", corto: "",
      poligono: [[684,923],[726,923],[726,960],[684,960]],
      altura: 14, etiqueta: [705,942],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-7", nombre: "Aulas prefabricadas nuevas 72, módulo 7", tipo: "edificio", corto: "",
      poligono: [[732,838],[775,838],[775,874],[732,874]],
      altura: 14, etiqueta: [754,856],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-8", nombre: "Aulas prefabricadas nuevas 72, módulo 8", tipo: "edificio", corto: "",
      poligono: [[732,882],[775,882],[775,919],[732,919]],
      altura: 14, etiqueta: [754,900],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "072-9", nombre: "Aulas prefabricadas nuevas 72, módulo 9", tipo: "edificio", corto: "",
      poligono: [[732,927],[775,927],[775,965],[732,965]],
      altura: 14, etiqueta: [754,946],
      niveles: 1, fuenteNiveles: "Sólo planta baja. Directorio de instalaciones de la ESM.",
      detalle: "Grupo de aulas A, B y C. El croquis dibuja nueve módulos y no rotula cada uno."
    },
    {
      id: "caseta-entrada", nombre: "Caseta de la entrada principal", tipo: "edificio", corto: "",
      poligono: [[64,882],[92,912],[66,936],[40,905]],
      altura: 14, etiqueta: [66,909],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Volumen pequeño en la esquina de Plan de San Luis y Díaz Mirón. El mapa 2026 pone la caseta A sobre Plan de San Luis."
    },
    {
      id: "cancha", nombre: "Cancha", tipo: "referencia", corto: "Cancha",
      poligono: [[726,660],[823,667],[813,838],[717,832]],
      altura: 0, etiqueta: [770,749],
      detalle: "Cancha con tableros, al oriente de Posgrado."
    },
    {
      id: "estacionamiento-a", nombre: "Estacionamiento A", tipo: "estacionamiento", corto: "A",
      poligono: [[186,281],[233,285],[213,669],[30,667],[125,631],[134,498],[172,503],[178,420]],
      altura: 0, etiqueta: [179,515],
      detalle: "Treinta cajones para autoridades, con acceso por Plan de San Luis."
    },
    {
      id: "estacionamiento-b", nombre: "Estacionamiento B", tipo: "estacionamiento", corto: "B",
      poligono: [[265,806],[484,823],[586,829],[586,869],[632,872],[632,928],[530,923],[473,920],[236,906],[263,851]],
      altura: 0, etiqueta: [433,870],
      detalle: "Cincuenta y cuatro cajones, con acceso por Salvador Díaz Mirón. Se dividió después del sismo de 2017."
    },
    {
      id: "estacionamiento-c", nombre: "Estacionamiento C", tipo: "estacionamiento", corto: "C",
      poligono: [[780,841],[934,849],[934,875],[1036,879],[1047,890],[1043,943],[780,936]],
      altura: 0, etiqueta: [900,897],
      detalle: "Cuarenta y un cajones, con acceso por Salvador Díaz Mirón."
    },
    {
      id: "plaza-entrada", nombre: "Plaza de la entrada principal", tipo: "andador", corto: "Plaza",
      poligono: [[212,738],[262,785],[81,948],[35,894]],
      altura: 0, etiqueta: [147,842],
      detalle: "Andador diagonal desde la esquina hasta el vestíbulo de Gobierno, con jardineras redondas."
    },
    {
      id: "andador-central", nombre: "Andador central", tipo: "andador", corto: "",
      poligono: [[234,285],[281,288],[339,294],[603,311],[1026,333],[1044,335],[1044,357],[1006,355],[688,335],[344,315],[234,310]],
      altura: 0, etiqueta: [640,322],
      detalle: "Pasillo techado de oriente a poniente al sur del Edificio 70."
    },
    {
      id: "jardin-1", nombre: "Jardín norte, poniente", tipo: "jardin", corto: "",
      poligono: [[48,38],[644,28],[641,131],[161,101],[155,224],[136,242],[74,257],[39,259]],
      altura: 0, etiqueta: [300,100],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-2", nombre: "Jardín norte, oriente", tipo: "jardin", corto: "",
      poligono: [[666,28],[1044,20],[1047,331],[1022,329],[1020,160],[934,153],[843,143],[835,268],[803,314],[809,143],[660,132]],
      altura: 0, etiqueta: [873,109],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-3", nombre: "Patio del 70, poniente", tipo: "jardin", corto: "",
      poligono: [[359,237],[473,245],[471,300],[356,293]],
      altura: 0, etiqueta: [415,269],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-4", nombre: "Patio del 70, centro", tipo: "jardin", corto: "",
      poligono: [[485,246],[606,253],[602,310],[482,301]],
      altura: 0, etiqueta: [544,277],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-5", nombre: "Patio del 70, oriente", tipo: "jardin", corto: "",
      poligono: [[671,258],[794,266],[791,321],[668,314]],
      altura: 0, etiqueta: [731,290],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-6", nombre: "Jardín del Auditorio, poniente", tipo: "jardin", corto: "",
      poligono: [[351,318],[397,321],[425,421],[451,488],[364,597],[332,578],[337,442]],
      altura: 0, etiqueta: [380,458],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-7", nombre: "Jardín del Auditorio, oriente", tipo: "jardin", corto: "",
      poligono: [[638,388],[678,411],[674,493],[647,513],[591,513],[623,407]],
      altura: 0, etiqueta: [640,458],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-8", nombre: "Jardín oriente", tipo: "jardin", corto: "",
      poligono: [[1026,362],[1049,362],[1052,644],[1014,648],[970,636],[969,617],[979,530],[1034,530],[1038,456],[1024,450]],
      altura: 0, etiqueta: [1020,547],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-9", nombre: "Jardín suroriente", tipo: "jardin", corto: "",
      poligono: [[832,669],[868,641],[944,756],[995,756],[1018,730],[1057,693],[1058,882],[1036,875],[936,872],[936,847],[817,838]],
      altura: 0, etiqueta: [936,781],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-10", nombre: "Jardín poniente", tipo: "jardin", corto: "",
      poligono: [[28,700],[93,689],[189,747],[35,887],[20,881]],
      altura: 0, etiqueta: [82,773],
      detalle: "Área verde del croquis."
    },
    {
      id: "jardin-11", nombre: "Jardín de la entrada sur", tipo: "jardin", corto: "",
      poligono: [[240,808],[263,851],[234,908],[473,923],[473,968],[81,961],[78,950]],
      altura: 0, etiqueta: [261,922],
      detalle: "Área verde del croquis."
    },
    {
      id: "acceso-principal", nombre: "Entrada principal", tipo: "acceso", corto: "Entrada",
      poligono: [[25,888],[39,897],[80,949],[68,955]],
      altura: 0, etiqueta: [55,926],
      detalle: "Esquina de Plan de San Luis y Salvador Díaz Mirón."
    },
    {
      id: "acceso-san-luis", nombre: "Acceso al Estacionamiento A", tipo: "acceso", corto: "San Luis",
      poligono: [[23,659],[37,659],[37,700],[22,700]],
      altura: 0, etiqueta: [30,680],
      detalle: "Por Plan de San Luis."
    },
    {
      id: "acceso-diaz-miron", nombre: "Acceso al Estacionamiento B", tipo: "acceso", corto: "Mirón",
      poligono: [[475,960],[528,961],[528,974],[475,973]],
      altura: 0, etiqueta: [502,967],
      detalle: "Por Salvador Díaz Mirón, con pluma en el croquis."
    },
    {
      id: "acceso-diaz-miron-2", nombre: "Acceso al Estacionamiento C", tipo: "acceso", corto: "Mirón",
      poligono: [[838,964],[886,965],[886,980],[838,979]],
      altura: 0, etiqueta: [862,972],
      detalle: "Por Salvador Díaz Mirón."
    },
    {
      id: "acceso-carpio", nombre: "Escalera a Manuel Carpio", tipo: "acceso", corto: "Carpio",
      poligono: [[277,22],[297,22],[297,63],[277,63]],
      altura: 0, etiqueta: [287,42],
      detalle: "Escalera del Edificio 70 hacia Manuel Carpio. Falta confirmar si está en uso."
    },
    {
      id: "acceso-maestros", nombre: "Paso a Avenida de los Maestros", tipo: "acceso", corto: "Maestros",
      poligono: [[1036,337],[1049,337],[1049,356],[1036,356]],
      altura: 0, etiqueta: [1042,346],
      detalle: "El andador central llega aquí al lindero. Falta confirmar si está en uso."
    }
  ]
};
