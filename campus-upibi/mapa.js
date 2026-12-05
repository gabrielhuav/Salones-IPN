window.MAPA_IPN = {
  nombre: "UPIBI",
  titulo: "Unidad Profesional Interdisciplinaria de Biotecnología",
  descripcion: "Ubica los seis edificios de la Unidad Profesional Interdisciplinaria de Biotecnología. Los números y las letras corresponden al plano de ubicación del IPN.",
  fuente: "https://www.upibi.ipn.mx/conocenos/instalaciones.html",
  atribucion: "Ver el plano de ubicación de la UPIBI",
  urlAtribucion: "https://upibi.ipn.mx/assets/files/upibi/assets/uploads/mapaubicacion_600x600_transformed_1.jpeg",
  ancho: 600,
  alto: 270,
  elementos: [
    {
      id: "edificio-01", nombre: "01 · Gobierno y biblioteca", tipo: "edificio", corto: "1",
      poligono: [[152,26],[179,26],[181,29],[185,29],[185,54],[181,55],
        [181,60],[154,60],[154,56],[148,56],[148,31],[152,31]],
      altura: 4, etiqueta: [166,43],
      detalle: "Junto al estacionamiento D, Gobierno corresponde al edificio 04 de infraestructura. En planta baja están la biblioteca, el auditorio, Gestión Escolar y el consultorio médico. El pasillo de Dirección figura en planta alta."
    },
    {
      id: "edificio-02", nombre: "02 · Laboratorios de Ciencia Básica", tipo: "edificio", corto: "2",
      poligono: [[88,87],[102,87],[111,96],[111,107],[102,117],[89,117],[80,108],[80,96]],
      altura: 4, etiqueta: [96,102],
      detalle: "El octágono a la izquierda de las aulas es el edificio 70. En planta baja figuran Biología y Ecología y Termodinámica. En planta alta aparecen Física y Electrónica, Fisicoquímica y Métodos Cuantitativos."
    },
    {
      id: "edificio-03", nombre: "03 · Aulas 1 a 26", tipo: "edificio", corto: "3",
      poligono: [[164,126],[201,126],[201,135],[191,135],[191,149],[218,149],
        [218,157],[164,157],[164,149],[186,149],[186,135],[164,135]],
      altura: 4, etiqueta: [188,140],
      detalle: "Las dos alas del edificio 60 reúnen las aulas 1 a 26. El plano de planta baja identifica, entre otras, las aulas 5 a 8 y 10 a 13. En planta alta figuran Cómputo 2 y el aula didáctica de Cómputo."
    },
    {
      id: "edificio-04", nombre: "04 · Planta Piloto", tipo: "edificio", corto: "4",
      poligono: [[258,111],[270,111],[270,114],[271,114],[271,146],[269,146],
        [269,149],[257,149],[257,115],[258,115]],
      altura: 4, etiqueta: [264,130],
      detalle: "La nave alargada entre Aulas y las canchas corresponde al edificio 69. Una fotografía del IPN muestra la nave central y las galerías altas. Los planos distinguen los dos niveles de los laboratorios avanzados."
    },
    {
      id: "edificio-05", nombre: "05 · Aulas provisionales 27 a 32", tipo: "edificio", corto: "5",
      poligono: [[166,239],[203,239],[203,248],[166,248]],
      altura: 2, etiqueta: [184,244],
      detalle: "El número 05 agrupa las aulas provisionales 27 a 32. La UPIBI registra dos módulos de infraestructura, 61 y 62. La franja representa el conjunto. La asignación de cada aula a un módulo queda por confirmar."
    },
    {
      id: "edificio-06", nombre: "06 · Talleres y CAE", tipo: "edificio", corto: "6",
      poligono: [[231,211],[251,211],[252,224],[248,225],[248,228],[231,228]],
      altura: 3, etiqueta: [241,219],
      detalle: "El plano del edificio 90 de Talleres señala al centro el CAE Carlos Casas Campillo. Su ficha institucional documenta la ludoteca, el servicio de copias y las computadoras con internet."
    },
    {
      id: "acceso-vehicular", nombre: "A · Acceso vehicular", tipo: "acceso", corto: "A",
      poligono: [[478,48],[488,39],[492,43],[482,52]],
      altura: 0, etiqueta: [485,45],
      detalle: "La flecha A identifica la aproximación vehicular por el extremo superior derecho del plano. Su posición es una referencia gráfica. El horario y la operación del acceso requieren confirmación con la unidad."
    },
    {
      id: "campo-deportivo", nombre: "B · Campo deportivo", tipo: "jardin", corto: "B",
      poligono: [[374,99],[436,99],[435,130],[374,130]],
      altura: 0, etiqueta: [405,115],
      detalle: "El rótulo B sitúa el campo deportivo a la derecha de las canchas. El polígono aproxima la superficie representada alrededor de la letra."
    },
    {
      id: "canchas", nombre: "C · Canchas", tipo: "referencia", corto: "C",
      poligono: [[284,103],[342,103],[342,125],[284,125]],
      altura: 0, etiqueta: [310,115],
      detalle: "La letra C identifica el sector de canchas, entre la Planta Piloto y el campo B. El plano distingue este conjunto del campo deportivo."
    },
    {
      id: "estacionamiento", nombre: "D · Estacionamiento", tipo: "estacionamiento", corto: "D",
      poligono: [[216,28],[278,28],[278,31],[294,32],[294,51],[219,51],
        [211,45],[211,36]],
      altura: 0, etiqueta: [253,39],
      detalle: "La letra D marca el estacionamiento en la franja superior, a la derecha de Gobierno. Se representa el sector rotulado en la lámina."
    }
  ]
};
