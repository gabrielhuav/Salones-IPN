// Metros de la maqueta de UPIBI, con el norte arriba, en el marco local de 600 × 270.
const puntoUPIBI = ([x, z]) => [300 + 0.4 * x, 135 + 0.4 * z];

window.MAPA_IPN = {
  nombre: "UPIBI",
  titulo: "Unidad Profesional Interdisciplinaria de Biotecnología",
  descripcion: "Los números 1 a 6 siguen el directorio de UPIBI. Las letras A a D identifican referencias exteriores del croquis. El norte queda arriba.",
  fuente: "https://www.upibi.ipn.mx/conocenos/instalaciones.html",
  atribucion: "Huellas © colaboradores de OpenStreetMap · ODbL",
  urlAtribucion: "https://www.openstreetmap.org/copyright",
  ancho: 600,
  alto: 270,
  escalaRotulos: 0.78,
  contorno: [[87.87,-302.82],[152.89,-249.63],[217.34,-188.84],[125.31,-84.44],[154.58,-39.12],[164.1,-22.09],
        [170.2,-9.85],[203.89,48.57],[217.61,76.26],[167.52,85.27],[39.47,302.82],[-190.2,94.52],
        [-217.61,70.08],[-211,57.13],[-185.81,63.04],[-171.04,41.93],[-169.73,34.99],[-89.3,-82.97]].map(puntoUPIBI),
  // Contexto sin número de UPIBI, incluidos el CIIEMAD, los andadores y la pista.
  fondo: [
    {tipo: "edificio", poligono: [[-76.29,0.41],[-62.22,11.6],[-41.89,-13.38],[-56.31,-24.85]].map(puntoUPIBI)},
    {tipo: "estacionamiento", poligono: [[-150.5,12.5],[-140,-3.6],[-132,-8.6],[-109,15.6],[-112,27],[-125,45.5],
        [-149,28.5]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[-97.6,-66.2],[-88,-76],[-82.4,-71.6],[-65,-58.6],[-61,-56.4],[-66.6,-35.4],
        [-76,-26.6],[-89.4,-37.4],[-93.6,-46.2],[-105.4,-56.6]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[-76,-26.6],[-82,-26.4],[-88.6,-22],[-90.6,-14],[-88,-8],[-107,14],
        [-104,16.4],[-83.6,-7.6],[-79,-11.4],[-75.6,-18],[-71.8,-31]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[-11.09,-161.67],[-63.16,-97.04],[-66.5,-86],[-59.5,-72.5],[-37,-54],[-29.5,-60],
        [-51.5,-77.5],[-55.6,-84],[-53.09,-96.63],[-4.78,-156.59]].map(puntoUPIBI)},
    {tipo: "estacionamiento", poligono: [[-5.94,-183.2],[-25.24,-157.66],[-15.41,-152.31],[5.65,-148.18],[18.2,-163.75]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[52,-194.4],[68,-181.6],[62,-170],[53.4,-157.4],[44,-159.4],[36.4,-168.6],
        [44.6,-181.4]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[162.74,-218.56],[123.94,-168.76],[121.26,-170.84],[160.06,-220.64]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[110.44,-138.62],[94.84,-117.82],[92.76,-119.38],[108.36,-140.18]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[80.59,-230.98],[65.39,-211.58],[63.81,-212.82],[79.01,-232.22]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[47.53,-195.35],[28.73,-162.55],[26.47,-163.85],[45.27,-196.65]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[9.99,-82.52],[3.59,-76.92],[2.41,-78.28],[8.81,-83.88]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[46.53,-58.85],[59.33,-68.25],[61.47,-65.35],[48.67,-55.95]].map(puntoUPIBI)},
    {tipo: "andador", poligono: [[-31,113.4],[-28.04,97.33],[-19.54,83.19],[-6.5,72.7],[9.49,67.11],[26.51,67.11],
        [42.5,72.7],[55.54,83.19],[64.04,97.33],[67,113.4],[67,197],[66.26,204.47],
        [60.44,218.5],[49.5,229.94],[34.76,237.41],[18,240],[1.24,237.41],[-13.5,229.94],
        [-24.44,218.5],[-30.26,204.47],[-31,197]].map(puntoUPIBI)},
    {tipo: "jardin", poligono: [[-20.4,114],[-18.05,101],[-11.3,89.57],[-0.95,81.09],[11.75,76.58],[25.25,76.58],
        [37.95,81.09],[48.3,89.57],[55.05,101],[57.4,114],[57.4,195],[56.81,201.08],
        [52.19,212.5],[43.5,221.81],[31.8,227.89],[18.5,230],[5.2,227.89],[-6.5,221.81],
        [-15.19,212.5],[-19.81,201.08],[-20.4,195]].map(puntoUPIBI)},
    {tipo: "estacionamiento", poligono: [[35.4,240],[42.4,238],[43.6,262],[47.4,276],[50,282.6],[40.6,298.6],
        [35.2,293.4]].map(puntoUPIBI)},
  ],
  elementos: [
    {
      id: "edificio-01", nombre: "01 · Gobierno y biblioteca", tipo: "edificio", corto: "1",
      poligono: [[106.8,-249.24],[92.46,-231.1],[132.28,-199.43],[146.63,-217.86]].map(puntoUPIBI),
      altura: 2.72, etiqueta: puntoUPIBI([119.57,-224.38]),
      detalle: "Junto al estacionamiento D, Gobierno corresponde al edificio 04 de infraestructura. En planta baja están la biblioteca, el auditorio, Gestión Escolar y el consultorio médico. El pasillo de Dirección figura en planta alta."
    },
    {
      id: "edificio-02", nombre: "02 · Laboratorios de Ciencia Básica", tipo: "edificio", corto: "2",
      poligono: [[59.66,-206.54],[52.77,-197.39],[75.57,-178.96],[71.2,-171.71],[84.01,-160.6],[106.95,-141.74],
        [119.27,-131.76],[114.41,-125.41],[137.2,-106.99],[144.24,-116.7],[141.98,-118.8],[143.96,-121.62],
        [147.47,-119.22],[154.23,-128.37],[130.87,-147.09],[130.38,-146.44],[118.21,-156.37],[114,-150.89],
        [91.02,-169.51],[95.41,-175.09],[82.31,-185.9],[82.74,-188.25]].map(puntoUPIBI),
      altura: 2.72, etiqueta: puntoUPIBI([99.03,-155.65]),
      detalle: "Laboratorios ocupa el edificio 70, entre Gobierno y Aulas. En planta baja figuran Biología y Ecología y Termodinámica. En planta alta aparecen Física y Electrónica, Fisicoquímica y Métodos Cuantitativos."
    },
    {
      id: "edificio-03", nombre: "03 · Aulas 1 a 26", tipo: "edificio", corto: "3",
      poligono: [[26.75,-161.44],[48.98,-143.42],[53.75,-149.2],[66.98,-138.5],[68.11,-139.21],[90.77,-121.34],
        [89.78,-120.21],[104.13,-109.23],[109.2,-115.99],[131.16,-97.98],[123.7,-88.83],[121.16,-90.8],
        [118.21,-87.01],[121.3,-84.19],[114.83,-76.31],[92.31,-94.74],[79.37,-106],[74.16,-99.11],
        [52.49,-117.68],[56.58,-123.31],[18.87,-151.87]].map(puntoUPIBI),
      altura: 2.72, etiqueta: puntoUPIBI([64.69,-125.91]),
      detalle: "Las dos alas del edificio 60 reúnen las aulas 1 a 26. El plano de planta baja identifica, entre otras, las aulas 5 a 8 y 10 a 13. En planta alta figuran Cómputo 2 y el aula didáctica de Cómputo."
    },
    {
      id: "edificio-04", nombre: "04 · Planta Piloto", tipo: "edificio", corto: "4",
      poligono: [[-13.08,-133.58],[13.65,-113.03],[-27.01,-62.09],[-52.48,-82.64]].map(puntoUPIBI),
      altura: 2.72, etiqueta: puntoUPIBI([-19.6,-97.94]),
      detalle: "La nave alargada al suroeste de Aulas corresponde al edificio 69. Una fotografía del IPN muestra la nave central y las galerías altas. Los planos distinguen los dos niveles de los laboratorios avanzados."
    },
    {
      id: "edificio-05", nombre: "05 · Aulas provisionales 27 a 32", tipo: "edificio", corto: "5",
      poligono: [[-7.31,-85.04],[-16.88,-72.94],[1.27,-57.88],[10.99,-70.25]].map(puntoUPIBI),
      altura: 1.36, etiqueta: puntoUPIBI([-2.95,-71.5]),
      detalle: "El número 05 agrupa las aulas provisionales 27 a 32. La UPIBI registra dos módulos de infraestructura, 61 y 62. La huella representa el conjunto. La asignación de cada aula a un módulo queda por confirmar."
    },
    {
      id: "edificio-06", nombre: "06 · Talleres y CAE", tipo: "edificio", corto: "6",
      poligono: [[13.09,-70.12],[36.87,-50.84],[57.41,-77.01],[34.06,-96.44]].map(puntoUPIBI),
      altura: 2.72, etiqueta: puntoUPIBI([35.32,-73.6]),
      detalle: "El plano del edificio 90 de Talleres señala al centro el CAE Carlos Casas Campillo. Su ficha institucional documenta la ludoteca, el servicio de copias y las computadoras con internet."
    },
    {
      id: "acceso-vehicular", nombre: "A · Acceso vehicular", tipo: "acceso", corto: "A",
      poligono: [[112.4,-282.4],[106.2,-287.4],[102.2,-282.6],[98.8,-279],[100.59,-277.16],[105.26,-273.4]].map(puntoUPIBI),
      altura: 0, etiqueta: puntoUPIBI([105,-281]),
      detalle: "El acceso vehicular por avenida Acueducto comunica con el estacionamiento norte. Confirma con la unidad los horarios y las condiciones de acceso."
    },
    {
      id: "campo-deportivo", nombre: "B · Campo deportivo", tipo: "jardin", corto: "B",
      poligono: [[115.51,-47.5],[178.88,19.35],[139.69,56.5],[76.32,-10.35]].map(puntoUPIBI),
      altura: 0, etiqueta: puntoUPIBI([127.6,4.5]),
      detalle: "El campo de futbol queda al sureste de Aulas y al norte de las canchas. La pista está al suroeste del campo."
    },
    {
      id: "canchas", nombre: "C · Canchas", tipo: "cancha", corto: "C",
      poligono: [[78,60],[152,61.6],[152.4,88],[146,98],[126.4,128],[122.6,158.6],
        [100.4,163],[100,191],[77,191.6]].map(puntoUPIBI),
      altura: 0, etiqueta: puntoUPIBI([105,117]),
      detalle: "Al este de la pista se agrupan las canchas de basquetbol, frontenis y voleibol."
    },
    {
      id: "estacionamiento", nombre: "D · Estacionamiento", tipo: "estacionamiento", corto: "D",
      poligono: [[105.26,-273.4],[100.59,-277.16],[88.42,-281.19],[76.88,-285.99],[-5.94,-183.2],[18.2,-163.75],
        [50.83,-204.25],[75.92,-235.39],[92.39,-254.23]].map(puntoUPIBI),
      altura: 0, etiqueta: puntoUPIBI([49,-226]),
      detalle: "El estacionamiento norte se extiende al oeste de Gobierno y Laboratorios, desde el acceso vehicular hasta el sector de Aulas."
    }
  ]
};
