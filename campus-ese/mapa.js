window.MAPA_IPN = {
  nombre: "ESE",
  titulo: "Escuela Superior de Economía",
  descripcion: "Localiza los edificios A a J, los módulos, los estacionamientos y las áreas verdes del plano oficial. Se conserva la orientación de esa lámina.",
  fuente: "https://www.ese.ipn.mx/conocenos/instalaciones.html",
  ancho: 1481,
  alto: 1000,
  contorno: [[20,20],[1461,20],[1461,497],[20,980]],
  // Predios de la escuela, para dividirlos en 50 zonas (generador-planteles/zonas-predio.mjs).
  predios: [[[20,20],[1461,20],[1461,497],[20,980]]],
  elementos: [
    {
      id: "edificio-a", nombre: "Edificio A, Gobierno", tipo: "edificio", corto: "A",
      poligono: [[289,462],[363,462],[363,624],[396,624],[396,701],[417,701],[417,757],[396,757],[396,793],[289,793]],
      altura: 45, etiqueta: [339,646],
      niveles: 3, fuenteNiveles: "Contados en la foto institucional.",
      detalle: "Se une por el costado con el Auditorio Central. La fachada tiene muros blancos inclinados con vanos triangulares y zoclo guinda."
    },
    {
      id: "edificio-b", nombre: "Edificio B, Aulas", tipo: "edificio", corto: "B",
      poligono: [[411,406],[939,406],[939,548],[411,548]],
      altura: 30, etiqueta: [675,477],
      niveles: 2, fuenteNiveles: "Contados en la foto institucional.",
      detalle: "Cuerpo largo de aulas. Muros blancos con trabes guinda, una letra B sobre el muro ciego y mural en el extremo."
    },
    {
      id: "edificio-c", nombre: "Edificio C, Biblioteca", tipo: "edificio", corto: "C",
      poligono: [[451,157],[939,157],[939,193],[968,193],[968,236],[939,236],[939,287],[451,287]],
      altura: 30, etiqueta: [700,222],
      niveles: 2, fuenteNiveles: "Contados en la foto institucional.",
      detalle: "Paralelo al B, con jardín de por medio y andador techado de estructura guinda."
    },
    {
      id: "edificio-d", nombre: "Edificio D, Servicio Médico y Aulas", tipo: "edificio", corto: "D",
      poligono: [[1040,311],[1155,311],[1155,573],[1121,573],[1121,606],[1077,606],[1077,573],[1040,573]],
      altura: 45, etiqueta: [1098,449],
      niveles: 3, fuenteNiveles: "Contados en la foto institucional.",
      detalle: "Perpendicular a B y C. Ventanas corridas entre trabes y testero blanco con zoclo guinda."
    },
    {
      id: "edificio-e", nombre: "Edificio E, Almacenes", tipo: "edificio", corto: "E",
      poligono: [[187,40],[331,40],[331,25],[377,25],[377,70],[345,70],[345,127],[187,127]],
      altura: 24, etiqueta: [276,79],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Sobre el lindero opuesto a la avenida."
    },
    {
      id: "edificio-f", nombre: "Edificio F, Cafetería", tipo: "edificio", corto: "F",
      poligono: [[25,25],[153,25],[153,135],[114,135],[114,139],[62,139],[25,110]],
      altura: 24, etiqueta: [90,80],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "En la esquina, junto a los módulos y el estacionamiento."
    },
    {
      id: "edificio-g", nombre: "Edificio G, Salón de Usos Múltiples", tipo: "edificio", corto: "G",
      poligono: [[25,592],[113,592],[113,661],[25,661]],
      altura: 24, etiqueta: [69,626],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Entre los dos estacionamientos del extremo."
    },
    {
      id: "edificio-h", nombre: "Edificio H, Auditorio Central", tipo: "edificio", corto: "H",
      poligono: [[428,666],[559,699],[559,682],[585,682],[585,774],[559,774],[559,759],[428,792],[417,732]],
      altura: 24, etiqueta: [496,729],
      niveles: null, fuenteNiveles: "Sin dato en las fuentes consultadas; la altura del dibujo es ilustrativa.",
      detalle: "Planta en abanico unida al Edificio A."
    },
    {
      id: "edificio-i", nombre: "Edificio I, Canchas Deportivas", tipo: "referencia", corto: "I",
      poligono: [[999,72],[1207,72],[1207,292],[999,292]],
      altura: 0, etiqueta: [1103,182],
      detalle: "El plano le da letra de edificio, pero la leyenda dice canchas. Falta confirmar si tiene cubierta."
    },
    {
      id: "edificio-j", nombre: "Edificio J, Posgrado (SEPI)", tipo: "edificio", corto: "J",
      poligono: [[1241,57],[1265,57],[1265,62],[1439,62],[1439,57],[1458,57],[1458,183],[1440,183],[1440,175],[1261,175],[1261,185],[1240,185],[1240,156],[1226,156],[1226,121],[1241,121]],
      altura: 45, etiqueta: [1347,119],
      niveles: 3, fuenteNiveles: "Directorio de la SEPI ESE: planta baja, primer y segundo piso.",
      detalle: "Planta baja con oficinas, biblioteca y auditorio de posgrado; primer piso con salones 1 a 8; segundo piso con laboratorios y cubículos. Fachada de concreto claro con ventana corrida y rampa azul."
    },
    {
      id: "modulo-f1", nombre: "Módulo 1 junto a la Cafetería", tipo: "edificio", corto: "",
      poligono: [[34,159],[79,159],[79,214],[34,214]],
      altura: 15, etiqueta: [56,186],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-f2", nombre: "Módulo 2 junto a la Cafetería", tipo: "edificio", corto: "",
      poligono: [[34,225],[79,225],[79,280],[34,280]],
      altura: 15, etiqueta: [56,252],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-f3", nombre: "Módulo 3 junto a la Cafetería", tipo: "edificio", corto: "",
      poligono: [[34,284],[77,284],[77,339],[34,339]],
      altura: 15, etiqueta: [56,312],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-f4", nombre: "Módulo 4 junto a la Cafetería", tipo: "edificio", corto: "",
      poligono: [[99,225],[142,225],[142,280],[99,280]],
      altura: 15, etiqueta: [120,252],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-f5", nombre: "Módulo 5 junto a la Cafetería", tipo: "edificio", corto: "",
      poligono: [[99,284],[142,284],[142,339],[99,339]],
      altura: 15, etiqueta: [120,312],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j1", nombre: "Módulo 1 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1229,288],[1270,288],[1270,340],[1229,340]],
      altura: 15, etiqueta: [1250,314],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j2", nombre: "Módulo 2 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1284,288],[1324,288],[1324,340],[1284,340]],
      altura: 15, etiqueta: [1304,314],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j3", nombre: "Módulo 3 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1229,348],[1270,348],[1270,399],[1229,399]],
      altura: 15, etiqueta: [1250,374],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j4", nombre: "Módulo 4 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1284,348],[1324,348],[1324,399],[1284,399]],
      altura: 15, etiqueta: [1304,374],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j5", nombre: "Módulo 5 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1229,408],[1270,408],[1270,461],[1229,461]],
      altura: 15, etiqueta: [1250,434],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "modulo-j6", nombre: "Módulo 6 junto a Posgrado", tipo: "edificio", corto: "",
      poligono: [[1284,408],[1324,408],[1324,461],[1284,461]],
      altura: 15, etiqueta: [1304,434],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Módulo sin letra en el plano. Uso por confirmar."
    },
    {
      id: "estacionamiento-1", nombre: "Estacionamiento principal", tipo: "estacionamiento", corto: "E",
      poligono: [[151,167],[349,167],[349,449],[270,449],[270,556],[173,590],[173,583],[32,583],[32,352],[151,352]],
      altura: 0, etiqueta: [199,384],
      detalle: "Patio entre la Cafetería, los Almacenes y Gobierno."
    },
    {
      id: "estacionamiento-2", nombre: "Estacionamiento junto al Edificio G", tipo: "estacionamiento", corto: "E",
      poligono: [[34,670],[122,670],[122,912],[34,912]],
      altura: 0, etiqueta: [78,791],
      detalle: "Franja junto al lindero."
    },
    {
      id: "estacionamiento-3", nombre: "Estacionamiento de Posgrado", tipo: "estacionamiento", corto: "E",
      poligono: [[1353,210],[1446,210],[1446,410],[1422,432],[1422,501],[1389,512],[1387,469],[1353,469]],
      altura: 0, etiqueta: [1398,342],
      detalle: "Frente al Edificio J."
    },
    {
      id: "via-gobierno", nombre: "Vía de entrada junto a Gobierno", tipo: "andador", corto: "",
      poligono: [[135,583],[173,590],[173,921],[135,935]],
      altura: 0, etiqueta: [154,757],
      detalle: "Paso desde la avenida hacia el estacionamiento principal."
    },
    {
      id: "caseta-1", nombre: "Caseta de Posgrado", tipo: "edificio", corto: "",
      poligono: [[1359,483],[1386,483],[1386,507],[1359,507]],
      altura: 15, etiqueta: [1372,495],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Cuadro gris junto a la salida del estacionamiento de Posgrado; se lee como caseta."
    },
    {
      id: "caseta-2", nombre: "Caseta de Gobierno", tipo: "edificio", corto: "",
      poligono: [[99,919],[122,919],[122,939],[99,939]],
      altura: 15, etiqueta: [110,929],
      niveles: 1, fuenteNiveles: "Estimado por su tamaño.", identificado: false,
      detalle: "Cuadro gris junto a la entrada de vehículos; se lee como caseta."
    },
    {
      id: "jardin-1", nombre: "Jardín detrás de la Biblioteca", tipo: "jardin", corto: "",
      poligono: [[408,25],[987,25],[987,157],[451,157],[451,212],[408,212]],
      altura: 0, etiqueta: [689,94],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-2", nombre: "Jardín lateral de la Biblioteca", tipo: "jardin", corto: "",
      poligono: [[408,231],[451,231],[451,287],[623,287],[623,313],[408,313]],
      altura: 0, etiqueta: [490,288],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-3", nombre: "Jardín frente a la Biblioteca", tipo: "jardin", corto: "",
      poligono: [[667,287],[942,287],[942,311],[667,311]],
      altura: 0, etiqueta: [804,299],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-4", nombre: "Jardín entre B y C", tipo: "jardin", corto: "",
      poligono: [[408,325],[942,325],[942,394],[408,394]],
      altura: 0, etiqueta: [675,360],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-5", nombre: "Jardín grande de la avenida", tipo: "jardin", corto: "",
      poligono: [[971,325],[1040,325],[1040,573],[1077,573],[1077,606],[1121,606],[1121,573],[1155,573],[1155,309],[1223,309],[1223,469],[1359,469],[1359,507],[1385,507],[1385,520],[589,785],[589,657],[411,657],[411,552],[945,552],[945,486],[971,486]],
      altura: 0, etiqueta: [873,573],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-6", nombre: "Jardín de Gobierno, parte alta", tipo: "jardin", corto: "",
      poligono: [[190,599],[276,567],[276,709],[190,709]],
      altura: 0, etiqueta: [235,646],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-7", nombre: "Jardín de Gobierno, parte baja", tipo: "jardin", corto: "",
      poligono: [[190,723],[276,723],[276,888],[190,917]],
      altura: 0, etiqueta: [232,813],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-8", nombre: "Jardín del Auditorio", tipo: "jardin", corto: "",
      poligono: [[411,814],[437,812],[565,785],[589,788],[411,847]],
      altura: 0, etiqueta: [479,814],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-9", nombre: "Jardín de Posgrado", tipo: "jardin", corto: "",
      poligono: [[1268,32],[1437,32],[1437,55],[1268,55]],
      altura: 0, etiqueta: [1352,44],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-10", nombre: "Camellón de los módulos de Posgrado", tipo: "jardin", corto: "",
      poligono: [[1330,284],[1348,284],[1348,462],[1330,462]],
      altura: 0, etiqueta: [1339,373],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-11", nombre: "Jardín de la esquina", tipo: "jardin", corto: "",
      poligono: [[28,921],[98,917],[98,944],[28,971]],
      altura: 0, etiqueta: [60,939],
      detalle: "Área verde del plano."
    },
    {
      id: "jardin-12", nombre: "Seto del estacionamiento", tipo: "jardin", corto: "",
      poligono: [[123,676],[132,676],[132,886],[123,886]],
      altura: 0, etiqueta: [128,781],
      detalle: "Área verde del plano."
    },
    {
      id: "acceso-gobierno", nombre: "Acceso junto a Gobierno", tipo: "acceso", corto: "Acceso",
      poligono: [[135,924],[175,910],[179,921],[138,935]],
      altura: 0, etiqueta: [157,922],
      detalle: "La vía llega al lindero de la avenida en este punto. El plano no rotula los accesos."
    },
    {
      id: "acceso-posgrado", nombre: "Acceso junto a Posgrado", tipo: "acceso", corto: "Acceso",
      poligono: [[1387,508],[1424,497],[1428,507],[1390,519]],
      altura: 0, etiqueta: [1407,508],
      detalle: "La salida del estacionamiento llega aquí al lindero. El plano no rotula los accesos."
    }
  ]
};
