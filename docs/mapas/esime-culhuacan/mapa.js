// Coordenadas locales de la lámina institucional. Véase README.md para el encuadre.
window.MAPA_IPN = {
  nombre: 'ESIME Culhuacán',
  titulo: 'Escuela Superior de Ingeniería Mecánica y Eléctrica, Unidad Culhuacán',
  descripcion: 'Los números del 1 al 10 siguen el croquis de instalaciones del IPN. Selecciona un edificio para consultar su función.',
  fuente: 'https://www.esimecu.ipn.mx/conocenos/instalaciones.html',
  ancho: 810,
  alto: 345,
  contorno: [
    [15,268], [25,258], [58,245], [110,256], [118,238], [98,231], [97,226], [112,208],
    [147,199], [169,196], [216,199], [260,190], [288,186], [306,169], [340,159], [344,151],
    [352,142], [397,135], [408,124], [431,118], [435,99], [439,94], [477,91], [481,85],
    [478,81], [498,60], [522,55], [527,46], [560,39], [565,34], [626,19], [644,14],
    [657,14], [720,29], [715,37], [728,44], [719,56], [742,60], [748,66], [748,74],
    [741,81], [758,85], [779,91], [782,97], [798,102], [788,126], [784,148], [775,166],
    [768,162], [751,201], [751,233], [735,273], [713,277], [666,264], [599,251], [556,256],
    [501,274], [478,271], [444,274], [379,294], [315,308], [304,305], [283,312], [226,322],
    [169,330], [110,334], [74,329], [43,325], [66,286], [24,274]
  ],
  elementos: [
    {
      id: "edificio-01", nombre: "1 · Edificio de Gobierno", tipo: "edificio",
      poligono: [[147,222],[153,217],[167,213],[181,214],[191,217],[202,216],[210,222],[202,230],[201,240],[175,241],[160,237],[151,232],[148,228]], altura: 8,
      etiqueta: [175,227], corto: "1",
      detalle: "Busca el extremo redondeado entre la biblioteca y el patio del 4. Una fotografía de 2016 documenta una escultura frente a Gobierno."
    },
    {
      id: "edificio-02", nombre: "2 · Edificio de Posgrado", tipo: "edificio",
      poligono: [[206,262],[221,248],[231,249],[234,245],[266,253],[273,257],[268,262],[276,264],[268,271],[264,277],[234,272],[220,276],[215,273],[203,270]], altura: 8,
      etiqueta: [239,260], corto: "2",
      detalle: "Entre la biblioteca e Informática se encuentra Posgrado. La SEPI documenta laboratorios de investigación y cubículos de estudio en su sección."
    },
    {
      id: "edificio-03", nombre: "3 · Edificio de Informática y Comedor", tipo: "edificio",
      poligono: [[279,257],[294,233],[341,245],[327,277],[295,271],[292,273],[277,267]], altura: 8,
      etiqueta: [308,255], corto: "3",
      detalle: "El croquis identifica el 3 como Informática y Comedor, junto a Posgrado. La convocatoria de cafetería de 2026 sitúa su local en el edificio 14, en el ala sur de Gobierno."
    },
    {
      id: "edificio-04", nombre: "4 · Jefatura y laboratorios (ICA-ISISA)", tipo: "edificio",
      poligono: [[328,187],[342,163],[343,154],[360,143],[416,163],[391,206],[367,197],[359,213],[338,207],[342,199],[325,194]], altura: 8,
      etiqueta: [372,177], corto: "4",
      detalle: "El índice identifica aquí la jefatura y los laboratorios. Es el primer edificio numerado del conjunto escalonado que continúa con el 5 y el 6."
    },
    {
      id: "edificio-05", nombre: "5 · Jefatura y laboratorios (IC-ISISA)", tipo: "edificio",
      poligono: [[418,141],[438,105],[440,97],[476,107],[462,152],[437,159],[414,149]], altura: 8,
      etiqueta: [449,128], corto: "5",
      detalle: "Edificio intermedio entre el 4 y el 6. El plano sitúa aquí la jefatura y los laboratorios de IC-ISISA."
    },
    {
      id: "edificio-06", nombre: "6 · Aulas (IM-ISISA)", tipo: "edificio",
      poligono: [[480,107],[496,78],[501,66],[550,79],[540,99],[542,102],[525,126],[495,129],[474,118]], altura: 8,
      etiqueta: [513,100], corto: "6",
      detalle: "Bloque de aulas situado entre el edificio 5 y el patio que lo separa del edificio 7."
    },
    {
      id: "edificio-07", nombre: "7 · Jefatura y laboratorios (IM-ISISA)", tipo: "edificio",
      poligono: [[593,71],[608,46],[625,35],[669,43],[642,88],[615,93],[590,81]], altura: 8,
      etiqueta: [628,64], corto: "7",
      detalle: "El edificio ocupa la parte superior del croquis, con un patio hacia el edificio 6 y el edificio 8 al lado opuesto."
    },
    {
      id: "edificio-08", nombre: "8 · Servicio Médico, Servicio Social y Observatorio", tipo: "edificio",
      poligono: [[669,116],[692,83],[706,86],[720,66],[746,73],[741,83],[772,91],[781,98],[768,119],[759,139],[699,121],[683,129]], altura: 8,
      etiqueta: [728,104], corto: "8",
      detalle: "El croquis reúne los tres servicios en el edificio 8, junto al extremo superior derecho del conjunto."
    },
    {
      id: "edificio-09", nombre: "9 · Edificio de Actividades Culturales", tipo: "edificio",
      poligono: [[588,236],[612,237],[622,234],[703,248],[734,253],[725,269],[713,274],[687,267],[668,263],[663,259],[606,249],[588,245]], altura: 8,
      etiqueta: [667,251], corto: "9",
      detalle: "La franja alargada del edificio cultural bordea las canchas en el extremo inferior derecho del croquis."
    },
    {
      id: "edificio-10", nombre: "10 · Edificio de Biblioteca", tipo: "edificio",
      poligono: [[74,296],[89,274],[103,266],[119,262],[145,266],[157,255],[176,260],[182,252],[192,257],[181,274],[163,272],[149,286],[133,283],[119,303],[100,307],[84,305]], altura: 8,
      etiqueta: [112,285], corto: "10",
      detalle: "La biblioteca ocupa el volumen escalonado bajo Gobierno, a la izquierda del croquis. El IPN anuncia consulta en sala con estantería abierta y préstamo a domicilio."
    },
    {
      id: "patio-gobierno", nombre: "Patio entre Gobierno y el edificio 4", tipo: "andador",
      poligono: [[212,217],[247,206],[275,197],[287,198],[296,191],[319,185],[326,197],[339,201],[332,207],[298,213],[284,221],[253,230],[218,229],[211,225]], altura: 0,
      etiqueta: [267,213], corto: "Patio",
      detalle: "Espacio abierto que se distingue entre el extremo de Gobierno y el edificio 4. Los elementos menores del patio se han simplificado."
    },
    {
      id: "patio-6-7", nombre: "Patio entre los edificios 6 y 7", tipo: "andador",
      poligono: [[551,82],[574,77],[580,79],[588,78],[590,83],[610,94],[603,105],[582,111],[575,118],[548,110],[542,106]], altura: 0,
      etiqueta: [570,95], corto: "Patio 6–7",
      detalle: "El croquis deja un patio abierto entre los dos bloques, con una pequeña figura cuadrangular en su interior."
    },
    {
      id: "andador-central", nombre: "Andador frente a los edificios 4, 5 y 6", tipo: "andador",
      poligono: [[394,204],[413,169],[429,162],[455,159],[470,150],[482,130],[493,132],[528,129],[538,118],[544,121],[534,131],[498,138],[488,139],[475,157],[460,164],[434,168],[420,176],[403,207]], altura: 0,
      etiqueta: [457,161], corto: "Andador",
      detalle: "Franja de circulación que bordea la hilera de edificios y el área abierta central. El trazo recoge la posición aproximada del paso en el croquis."
    },
    {
      id: "jardin-central", nombre: "Jardinera del patio central", tipo: "jardin",
      poligono: [[430,194],[441,180],[456,172],[468,173],[484,168],[501,165],[516,159],[540,157],[548,159],[563,153],[595,158],[617,165],[623,173],[587,182],[569,182],[551,178],[529,184],[513,185],[486,196],[458,201]], altura: 0,
      etiqueta: [527,172], corto: "Jardinera",
      detalle: "Banda con trama vegetal en el patio que separa los edificios académicos de las canchas."
    },
    {
      id: "jardin-sur", nombre: "Jardinera inferior del croquis", tipo: "jardin",
      poligono: [[342,264],[356,253],[377,249],[389,244],[400,246],[415,240],[431,244],[448,248],[444,255],[427,260],[412,264],[392,264],[377,271],[356,274],[341,271]], altura: 0,
      etiqueta: [393,257], corto: "Jardinera",
      detalle: "La trama vegetal aparece entre el edificio de Informática y Comedor y el espacio deportivo."
    },
    {
      id: "canchas-centrales", nombre: "Canchas centrales", tipo: "referencia",
      poligono: [[480,218],[549,196],[590,205],[568,238]], altura: 0,
      etiqueta: [537,216], corto: "Canchas",
      detalle: "El croquis muestra líneas de juego en este patio. En marzo de 2026 el IPN informó que reubicó las canchas exteriores de baloncesto y voleibol. La posición de cada cancha tras la obra queda pendiente de confirmar."
    },
    {
      id: "cancha-junto-al-9", nombre: "Cancha junto al edificio 9", tipo: "referencia",
      poligono: [[595,206],[645,218],[634,234],[582,224]], altura: 0,
      etiqueta: [618,220], corto: "Cancha",
      detalle: "Esta cancha figura junto al edificio 9 en la lámina. La nota del IPN sobre las obras de 2026 confirma nuevos espacios deportivos sin localizar las disciplinas en el croquis."
    }
  ]
};
