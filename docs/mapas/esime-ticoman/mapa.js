window.MAPA_IPN = {
  nombre: "ESIME Ticomán",
  titulo: "Escuela Superior de Ingeniería Mecánica y Eléctrica, Unidad Ticomán",
  descripcion: "Localiza aulas, laboratorios y servicios en el croquis de la unidad. El Edificio C se divide en tres cuerpos. La entrada peatonal de ESIME está junto al Edificio B.",
  fuente: "https://www.esimetic.ipn.mx/conocenos/instalaciones.html",
  ancho: 1500,
  alto: 1000,
  elementos: [
    {
      id: "edificio-a", nombre: "Edificio A", tipo: "edificio", corto: "A",
      poligono: [[510,297],[649,246],[673,311],[535,365]],
      altura: 34, etiqueta: [605,302],
      detalle: "El directorio muestra aulas y academias en los pisos 1 a 3, y Desarrollo Empresarial y la Comisión de Situación Escolar en planta baja. El directorio también sitúa aquí Medicina y Dental, pero sus fichas de atención remiten a Laboratorios Ligeros."
    },
    {
      id: "cafeteria", nombre: "Cafetería", tipo: "edificio", corto: "Café",
      poligono: [[453,323],[507,303],[529,361],[475,382]],
      altura: 8, etiqueta: [492,343],
      detalle: "Ocupa el cuerpo intermedio entre los edificios D y A."
    },
    {
      id: "edificio-d", nombre: "Edificio D", tipo: "edificio", corto: "D",
      poligono: [[285,380],[450,319],[474,384],[310,447]],
      altura: 34, etiqueta: [381,382],
      detalle: "El directorio ubica salones desde planta baja hasta el tercer piso y Tutorías en el tercero. Para Gestión Escolar hay dos referencias: este croquis indica D, primer piso, y la página del departamento indica el extremo de Laboratorios Ligeros."
    },
    {
      id: "edificio-b", nombre: "Edificio B", tipo: "edificio", corto: "B",
      poligono: [[735,357],[756,349],[754,346],[789,334],[820,414],[764,436]],
      altura: 17, etiqueta: [780,385],
      detalle: "El croquis sitúa en planta baja la biblioteca Ing. Eduardo Patiño Nava y Servicios Estudiantiles. La biblioteca se reconoce por las puertas de vidrio bajo un remate acristalado con su nombre. Computación II, el auditorio y CELEX figuran en el primer piso."
    },
    {
      id: "edificio-c1", nombre: "Edificio C-1", tipo: "edificio", corto: "C-1",
      poligono: [[507,560],[531,551],[576,683],[554,691]],
      altura: 17, etiqueta: [536,610],
      detalle: "El primer cuerpo de C agrupa química, manufactura, termofluidos y el túnel de viento en planta baja. Física II y Electrónica figuran en el primer piso."
    },
    {
      id: "edificio-c2", nombre: "Edificio C-2", tipo: "edificio", corto: "C-2",
      poligono: [[533,550],[566,538],[613,669],[578,682]],
      altura: 10, etiqueta: [577,627],
      detalle: "El directorio reúne laboratorios de física, eléctrica, resistencia de materiales y térmicas, además del taller de materiales compuestos."
    },
    {
      id: "edificio-c3", nombre: "Edificio C-3", tipo: "edificio", corto: "C-3",
      poligono: [[594,528],[636,513],[679,652],[641,667]],
      altura: 10, etiqueta: [635,590],
      detalle: "Aquí se ubica el Departamento de Ingeniería en Sistemas Automotrices. La ficha también menciona hangares y el laboratorio de procesos de manufactura."
    },
    {
      id: "posgrado", nombre: "Posgrado", tipo: "edificio", corto: "Posgrado",
      poligono: [[906,120],[923,116],[924,104],[940,100],[941,89],[963,83],
        [977,122],[998,114],[1008,142],[1026,135],[1027,127],[1046,121],
        [1056,151],[1075,144],[1094,199],[1075,206],[1062,174],[1023,188],
        [1034,217],[1014,224],[1004,197],[985,203],[993,226],[974,233],
        [965,210],[948,215],[936,196],[937,179],[948,168],[940,148],
        [922,154],[917,145],[904,148],[900,135]],
      altura: 17, etiqueta: [992,166],
      detalle: "El croquis distingue Posgrado de D y sitúa la SEPI en planta baja. El informe escolar de 2022 usa el nombre Edificio D para Posgrado. La sección documenta cinco aulas, Aula Magna, sala de estudiantes y cubículos docentes. Su foto muestra una portada con marco verde."
    },
    {
      id: "pesados-hangar", nombre: "Pesados y Hangar", tipo: "edificio", corto: "Hangar",
      poligono: [[651,233],[774,188],[798,254],[676,299]],
      altura: 16, etiqueta: [714,246],
      detalle: "La flecha de Pesados y Hangar apunta a esta nave junto a la plataforma. La foto institucional muestra un vano ancho y un frente claro con remates verdes. En 2023 se renovó el piso del hangar y los pasillos de Pesados, con franjas para delimitar áreas de trabajo."
    },
    {
      id: "nave-contigua-hangar", nombre: "Nave contigua a Pesados y Hangar", tipo: "edificio", corto: "Nave",
      poligono: [[627,164],[739,123],[761,177],[741,184],[738,176],
        [715,185],[719,195],[651,219]],
      altura: 12, etiqueta: [689,171],
      detalle: "Segunda nave visible junto al conjunto de Pesados y Hangar. El plano deja abierto su uso específico."
    },
    {
      id: "plataforma", nombre: "Plataforma de aeronaves", tipo: "referencia", corto: "Plataforma",
      poligono: [[770,148],[818,128],[830,153],[840,183],[833,192],
        [823,211],[823,229],[837,248],[861,257],[857,276],[802,296],
        [792,269],[804,264],[778,183],[780,175]],
      altura: 0, etiqueta: [802,191],
      detalle: "El dibujo representa aeronaves en la superficie situada entre el hangar y el jardín de Posgrado. El contorno aproxima el espacio visible."
    },
    {
      id: "plaza-central", nombre: "Explanada entre A, D y C", tipo: "andador", corto: "Explanada",
      poligono: [[315,451],[472,392],[520,372],[583,354],[617,392],
        [638,416],[662,440],[680,455],[650,472],[622,470],[586,477],
        [540,491],[482,515],[425,536],[365,543],[337,520]],
      altura: 0, etiqueta: [484,446],
      detalle: "Espacio abierto de la fotografía entre las aulas y las naves de C. Se simplifica el borde del pavimento."
    },
    {
      id: "estacionamiento-b", nombre: "Estacionamiento junto a B", tipo: "estacionamiento", corto: "Estac.",
      poligono: [[694,443],[752,421],[761,440],[796,427],[811,465],[683,513],[674,488],[699,479]],
      altura: 0, etiqueta: [749,465],
      detalle: "El croquis muestra filas de cajones entre el Edificio B y la entrada peatonal de ESIME."
    },
    {
      id: "acceso-esime", nombre: "Acceso peatonal de ESIME Ticomán", tipo: "acceso", corto: "Entrada",
      poligono: [[801,476],[823,467],[828,479],[806,488]],
      altura: 0, etiqueta: [817,482],
      detalle: "El directorio lo marca con una flecha enfrente del estacionamiento, junto al Edificio B."
    },
    {
      id: "jardin-posgrado", nombre: "Jardín frente a Posgrado", tipo: "jardin", corto: "Jardín",
      poligono: [[837,155],[867,159],[888,170],[908,182],[925,201],
        [927,218],[915,235],[896,246],[872,252],[851,249],[836,240],
        [829,225],[830,210],[836,194],[845,184]],
      altura: 0, etiqueta: [877,205],
      detalle: "Isla verde curva que permite reconocer Posgrado frente a la plataforma de aeronaves."
    },
    {
      id: "area-verde-d", nombre: "Área verde junto a D", tipo: "jardin", corto: "Área verde",
      poligono: [[192,439],[262,413],[317,566],[242,594]],
      altura: 0, etiqueta: [255,498],
      detalle: "Franja rectangular visible en el costado del Edificio D. El directorio deja sin especificar su uso."
    },
    {
      id: "referencia-cecyt2", nombre: "Segunda flecha peatonal del directorio", tipo: "referencia", corto: "Referencia",
      poligono: [[254,675],[273,668],[278,679],[258,687]],
      altura: 0, etiqueta: [266,677],
      detalle: "El croquis señala un segundo paso en el extremo opuesto a B. Quedan pendientes el nombre de su destino y su uso actual. El acceso rotulado de ESIME está junto a B."
    }
  ]
};
