// Croquis de ESIME Ticomán. Coordenadas: 4 unidades por metro del modelo 3D, x = (X + 170) · 4 y y = (Z + 195) · 4, igual que plano_2d.png.
// Nombres y ubicación: plano del directorio que publica el IPN (consulta del 24 de diciembre de 2026). Huellas: maqueta.json.
window.MAPA_IPN = {
  nombre: "ESIME Ticomán",
  titulo: "Escuela Superior de Ingeniería Mecánica y Eléctrica, Unidad Ticomán",
  descripcion: "Localiza edificios, laboratorios y servicios de la unidad. El norte queda hacia arriba, igual que en el mapa 3D. El plano del IPN se publica con el sur arriba.",
  fuente: "https://www.esimetic.ipn.mx/conocenos/instalaciones.html",
  atribucion: "© colaboradores de OpenStreetMap",
  urlAtribucion: "https://www.openstreetmap.org/copyright",
  ancho: 1360,
  alto: 1560,
  contorno: [[446,328],[611,430],[726,261],[838,61],[1001,336],[1129,510],[1301,816],[1326,874],
        [1228,1040],[1161,1023],[1122,993],[1018,1153],[995,1195],[885,1428],[811,1499],
        [704,1437],[450,1243],[59,1009],[96,950]],
  elementos: [
    {
      id: "edificio-a", nombre: "Edificio A · Gobierno", tipo: "edificio", corto: "A",
      poligono: [[813,928],[801,947],[790,965],[637,868],[649,849],[677,805],[713,828],[731,840],[714,865]],
      altura: 28, etiqueta: [719,885],
      detalle: "Edificio de Gobierno, de dos niveles, entre el hangar y la Biblioteca. El plano actual no detalla qué oficina hay en cada piso."
    },
    {
      id: "edificio-b", nombre: "Edificio B", tipo: "edificio", corto: "B",
      poligono: [[607,1043],[630,1007],[729,1071],[706,1107]],
      altura: 28, etiqueta: [668,1057],
      detalle: "Edificio de dos niveles entre el A y el C. La Biblioteca ya no aparece aquí: tiene su propio edificio, al oriente del A."
    },
    {
      id: "edificio-c", nombre: "Edificio C", tipo: "edificio", corto: "C",
      poligono: [[501,1127],[527,1090],[599,1136],[695,1196],[674,1232],[599,1186],[592,1192],[584,1195],
        [576,1190],[573,1182],[576,1173]],
      altura: 32, etiqueta: [597,1161],
      detalle: "Edificio de dos niveles, gemelo del D, con una plaza circular hacia el B. El plano actual muestra un solo cuerpo en lugar de C-1, C-2 y C-3."
    },
    {
      id: "posgrado", nombre: "Edificio D · Posgrado (SEPI)", tipo: "edificio", corto: "D · Posgrado",
      poligono: [[703,1249],[774,1296],[772,1304],[773,1315],[781,1320],[792,1318],[799,1313],[872,1361],
        [896,1323],[726,1213]],
      altura: 32, etiqueta: [799,1288],
      detalle: "Aquí está Posgrado, la SEPI. Se reconoce por la portada con marco verde. La sección documenta cinco aulas, Aula Magna, sala de estudiantes y cubículos docentes. El plano lo rotula Edificio D."
    },
    {
      id: "edificio-e", nombre: "Edificio E", tipo: "edificio", corto: "E",
      poligono: [[799,1166],[825,1126],[934,1197],[907,1238]],
      altura: 28, etiqueta: [867,1182],
      detalle: "Edificio de dos niveles frente al D. El informe escolar de 2022 ubica aquí cinco laboratorios de cómputo."
    },
    {
      id: "biblioteca", nombre: "Biblioteca Ing. Eduardo Patiño Nava", tipo: "edificio", corto: "Biblioteca",
      poligono: [[923,928],[968,917],[972,937],[1005,958],[1037,951],[1049,1007],[1018,1014],[1006,1050],
        [1011,1070],[963,1083],[957,1060],[929,1035],[897,1043],[883,990],[914,982],[928,948]],
      altura: 22, etiqueta: [967,999],
      detalle: "Edificio en forma de cruz con una bóveda clara. La entrada tiene puertas de vidrio y da a la explanada. Tiene sala de lectura, cubículos para grupos y casilleros."
    },
    {
      id: "laboratorios-ligeros", nombre: "Laboratorios Ligeros", tipo: "edificio", corto: "Ligeros",
      poligono: [[972,753],[947,794],[918,840],[971,873],[1163,992],[1217,905]],
      altura: 18, etiqueta: [1068,873],
      detalle: "Nave larga de un nivel. Las páginas de la escuela sitúan aquí Gestión Escolar, Servicios Estudiantiles y los consultorios médico y dental."
    },
    {
      id: "pesados-hangar", nombre: "Laboratorios Pesados y Hangar", tipo: "edificio", corto: "Hangar",
      poligono: [[422,737],[292,953],[455,1051],[585,836],[555,818]],
      altura: 36, etiqueta: [438,894],
      detalle: "La nave más grande de la unidad. El hangar abre al norte con un vano ancho y remates verdes. En 2023 se renovó su piso y el de los pasillos de Pesados."
    },
    {
      id: "edificio-f", nombre: "Edificio F", tipo: "edificio", corto: "F",
      poligono: [[553,1254],[453,1192],[476,1154],[576,1216]],
      altura: 12, etiqueta: [515,1204],
      detalle: "Edificio de un nivel al sur del C. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "edificio-g", nombre: "Edificio G", tipo: "edificio", corto: "G",
      poligono: [[1192,1010],[1285,861],[1318,881],[1225,1031]],
      altura: 12, etiqueta: [1255,946],
      detalle: "Edificio angosto de un nivel junto a Laboratorios Ligeros, del lado de Calzada Ticomán. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "edificio-h", nombre: "Edificio H", tipo: "edificio", corto: "H",
      poligono: [[269,828],[210,791],[227,764],[285,800]],
      altura: 12, etiqueta: [250,790],
      detalle: "Edificio de un nivel al poniente del hangar. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "salon-espejos", nombre: "Salón de los espejos", tipo: "edificio", corto: "Espejos",
      poligono: [[241,874],[211,856],[226,830],[256,849]],
      altura: 11, etiqueta: [238,847],
      detalle: "Caseta junto a la cancha de basquetbol. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "fomento-deportivo", nombre: "Fomento Deportivo", tipo: "edificio", corto: "Fomento",
      poligono: [[220,910],[193,893],[210,865],[237,882]],
      altura: 11, etiqueta: [212,898],
      detalle: "Caseta junto a la cancha de basquetbol. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "cafeteria", nombre: "Cafetería", tipo: "edificio", corto: "Cafetería",
      poligono: [[451,336],[505,369],[470,426],[416,393]],
      altura: 13, etiqueta: [461,381],
      detalle: "El plano la marca junto al estacionamiento chico, del lado de Aceros Ticomán. Ya no está entre el A y el D. Falta confirmar su lugar exacto. Su contorno es aproximado: OpenStreetMap no lo traza."
    },
    {
      id: "acceso-esime", nombre: "Acceso de ESIME Ticomán", tipo: "acceso", corto: "Acceso",
      poligono: [[1087,508],[1055,487],[1046,502],[1078,523]],
      altura: 0, etiqueta: [1067,505],
      detalle: "Pórtico de entrada por Calzada Ticomán. De aquí sale el andador principal hacia la Biblioteca y el Edificio A."
    },
    {
      id: "andador-principal", nombre: "Andador principal", tipo: "andador", corto: "Andador",
      poligono: [[1052,449],[1071,483],[1062,495],[940,684],[894,754],[890,761],[848,826],[863,836],
        [905,771],[909,764],[955,694],[1077,504],[1090,479],[1067,440]],
      altura: 0, etiqueta: [977,640],
      detalle: "Lleva del acceso a la Biblioteca y al Edificio A, entre árboles."
    },
    {
      id: "andador-aulas", nombre: "Andador entre los edificios D, E, C y B", tipo: "andador", corto: "Andador",
      poligono: [[585,1064],[634,1095],[721,1149],[838,1221],[903,1262],[912,1248],[846,1208],[730,1135],
        [642,1081],[593,1051]],
      altura: 0, etiqueta: [748,1156],
      detalle: "Une las dos plazas circulares y los cuatro edificios de aulas."
    },
    {
      id: "explanada-biblioteca", nombre: "Explanada de la Biblioteca", tipo: "andador", corto: "Explanada",
      poligono: [[866,1042],[806,1005],[863,905],[900,922],[909,928],[880,978],[879,1051]],
      altura: 0, etiqueta: [859,975],
      detalle: "Espacio abierto frente a la entrada de la Biblioteca."
    },
    {
      id: "plaza-d-e", nombre: "Plaza entre D y E", tipo: "andador", corto: "Plaza",
      poligono: [[862,1233],[860,1241],[857,1250],[852,1257],[845,1262],[837,1265],[828,1266],[819,1265],
        [811,1262],[804,1257],[799,1250],[796,1241],[794,1233],[796,1224],[799,1216],[804,1209],
        [811,1204],[819,1200],[828,1199],[837,1200],[845,1204],[852,1209],[857,1216],[860,1224]],
      altura: 0, etiqueta: [828,1233],
      detalle: "Plaza circular frente a la portada de Posgrado."
    },
    {
      id: "plaza-c-b", nombre: "Plaza entre C y B", tipo: "andador", corto: "Plaza",
      poligono: [[666,1112],[665,1120],[661,1128],[656,1134],[650,1139],[642,1143],[634,1144],[625,1143],
        [618,1139],[611,1134],[606,1128],[603,1120],[602,1112],[603,1103],[606,1096],[611,1089],
        [618,1084],[625,1081],[634,1080],[642,1081],[650,1084],[656,1089],[661,1096],[665,1103]],
      altura: 0, etiqueta: [634,1112],
      detalle: "Plaza circular entre los edificios C y B."
    },
    {
      id: "plataforma-hangar", nombre: "Plataforma del hangar", tipo: "andador", corto: "Plataforma",
      poligono: [[419,734],[587,837],[626,854],[636,813],[438,694]],
      altura: 0, etiqueta: [529,775],
      detalle: "Superficie de concreto frente al vano del hangar."
    },
    {
      id: "plataforma", nombre: "Plataforma del Boeing 727", tipo: "andador", corto: "Plataforma",
      poligono: [[340,1101],[196,1012],[241,935],[292,953],[385,1024]],
      altura: 0, etiqueta: [291,1015],
      detalle: "Superficie donde está el avión escuela, al sur del hangar."
    },
    {
      id: "boeing-727", nombre: "Laboratorio Boeing 727", tipo: "referencia", corto: "Boeing 727",
      poligono: [[377,1031],[366,1036],[356,1035],[300,1024],[235,1070],[228,1068],[269,1018],[224,1006],
        [203,1018],[196,1017],[205,999],[194,994],[206,994],[204,974],[212,976],[227,995],
        [273,1002],[254,939],[262,941],[304,1008],[359,1020],[369,1023]],
      altura: 0, etiqueta: [275,1010],
      detalle: "Avión de enseñanza. El plano lo llama Laboratorio Integral de Sistemas del Boeing B-727."
    },
    {
      id: "airbus-a320", nombre: "Airbus A320", tipo: "referencia", corto: "A320",
      poligono: [[1070,646],[1080,653],[1085,662],[1100,700],[1171,716],[1174,724],[1110,724],[1117,748],
        [1141,758],[1144,766],[1121,768],[1126,786],[1117,770],[1098,784],[1095,776],[1107,753],
        [1095,730],[1048,774],[1045,767],[1086,706],[1070,668],[1068,658]],
      altura: 0, etiqueta: [1102,724],
      detalle: "Avión en exhibición entre Laboratorios Ligeros y Calzada Ticomán. El plano lo dibuja sin nombre; la prensa de 2015 lo identifica como Airbus A320."
    },
    {
      id: "cancha-basquetbol", nombre: "Cancha de basquetbol", tipo: "jardin", corto: "Basquetbol",
      poligono: [[136,1024],[201,916],[147,884],[82,991]],
      altura: 0, etiqueta: [141,954],
      detalle: "Cancha al poniente del Boeing 727, junto a Fomento Deportivo."
    },
    {
      id: "cancha-futbol", nombre: "Cancha de futbol", tipo: "jardin", corto: "Futbol",
      poligono: [[480,529],[489,623],[663,606],[654,512]],
      altura: 0, etiqueta: [572,568],
      detalle: "Cancha al norte del hangar."
    },
    {
      id: "estacionamiento", nombre: "Estacionamiento principal", tipo: "estacionamiento", corto: "E",
      poligono: [[1030,464],[965,418],[1001,371],[878,177],[830,95],[727,267],[615,436],[648,458],
        [857,599],[933,650],[1041,473]],
      altura: 0, etiqueta: [824,380],
      detalle: "Estacionamiento grande junto al acceso."
    },
    {
      id: "estacionamiento-cafeteria", nombre: "Estacionamiento chico", tipo: "estacionamiento", corto: "E",
      poligono: [[546,485],[648,458],[467,346],[424,415]],
      altura: 0, etiqueta: [523,424],
      detalle: "Estacionamiento junto a la cafetería. Una parte queda bajo el contorno aproximado de la cafetería."
    }
  ]
};
