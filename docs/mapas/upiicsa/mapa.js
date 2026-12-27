// Coordenadas del croquis de instalaciones de la SEPI. Los edificios se identifican
// con el directorio de la UTEyCV y la clave histórica se documenta en README.md.
window.MAPA_IPN = {
  nombre: "UPIICSA",
  titulo: "Unidad Profesional Interdisciplinaria de Ingeniería y Ciencias Sociales y Administrativas",
  descripcion: "En la UPIICSA, la Plaza Techada permite ubicar Sociales, Ingeniería y Básicas. El croquis está girado. El norte queda hacia Canela, a la izquierda. En el mapa móvil el norte está arriba.",
  fuente: "https://www.sites.upiicsa.ipn.mx/uteycv/mapa_interactivo/",
  atribucion: "Ver el croquis de instalaciones de Posgrado",
  urlAtribucion: "https://www.sepi.upiicsa.ipn.mx/conocenos/instalaciones.html",
  ancho: 1081,
  alto: 802,
  contorno: [[57,44],[240,47],[558,102],[990,98],[991,652],[966,656],[107,732],[58,730]],
  elementos: [
    {
      id: "gobierno", nombre: "Edificio de Gobierno", tipo: "edificio", corto: "Gobierno",
      poligono: [[423,467],[450,494],[422,522],[394,494]], altura: 12, etiqueta: [422,494],
      detalle: "El edificio cuadrado, girado respecto de la avenida Té, se reconoce junto al asta bandera. Gestión Escolar está en planta baja y la Dirección en el primer piso."
    },
    {
      id: "culturales", nombre: "Edificio de Actividades Culturales", tipo: "edificio", corto: "Cultural",
      poligono: [[216,354],[276,354],[276,469],[216,469],[216,461],[207,464],
        [195,463],[185,458],[177,449],[174,438],[178,425],[185,416],[195,411],[216,411]],
      altura: 12, etiqueta: [245,409],
      detalle: "En planta baja están la biblioteca, la cafetería y los auditorios A (Víctor Bravo Ahuja) y B (Generalísimo Morelos). Para la Unidad de Informática, sube por la escalera oriente al primer piso."
    },
    {
      id: "sociales", nombre: "Estudios Profesionales Genéricos (Sociales)", tipo: "edificio", corto: "Sociales",
      poligono: [[576,340],[625,340],[625,345],[657,345],[657,350],[679,350],
        [679,354],[705,354],[705,358],[735,358],[735,384],[684,384],
        [684,380],[648,380],[648,375],[626,375],[626,369],[599,369],[599,365],[576,365]],
      altura: 18, etiqueta: [659,363],
      detalle: "La barra escalonada al oriente de la Plaza Techada se extiende hacia Resina. Aquí se encuentran las academias de Administración, Economía y Finanzas."
    },
    {
      id: "basicas", nombre: "Edificio de Formación Básica", tipo: "edificio", corto: "Básicas",
      poligono: [[523,573],[563,557],[560,550],[588,539],[586,533],[614,522],
        [614,517],[642,506],[639,499],[683,481],[692,505],[651,521],[654,527],
        [628,538],[630,543],[602,554],[604,561],[574,573],[576,578],[532,595]],
      altura: 18, etiqueta: [609,538],
      detalle: "Básicas forma una diagonal entre Gobierno y los Laboratorios Ligeros. La jefatura comparte el edificio con las academias de Matemáticas, Física y Química."
    },
    {
      id: "ligeros", nombre: "Laboratorios Ligeros", tipo: "edificio", corto: "Ligeros",
      poligono: [[760,381],[814,381],[814,566],[760,566]], altura: 10, etiqueta: [787,472],
      detalle: "El pabellón largo entre Básicas y Resina alberga laboratorios de Física y Química. Los laboratorios 1 a 6 están en planta baja. Los números 7 a 12 y la Sala Modelo se encuentran en el primer piso."
    },
    {
      id: "graduados", nombre: "Edificio de Graduados (SEPI)", tipo: "edificio", corto: "SEPI",
      poligono: [[833,584],[858,584],[858,545],[890,545],[890,605],[897,608],
        [900,614],[898,620],[892,625],[834,625]], altura: 15, etiqueta: [875,590],
      detalle: "Posgrado queda hacia la esquina de Resina y avenida Té. La biblioteca de Graduados y el auditorio G están en planta baja. La Sala de Consejo y el aula de cómputo Siglo XXI están en el segundo piso."
    },
    {
      id: "ingenieria", nombre: "Desarrollo Profesional Específico (Ingeniería)", tipo: "edificio", corto: "Ingeniería",
      poligono: [[278,268],[296,252],[327,279],[332,274],[354,294],[358,291],
        [380,311],[384,307],[404,325],[408,321],[449,359],[432,378],
        [398,347],[393,352],[372,333],[367,337],[346,317],[341,320],[321,301],[317,305]],
      altura: 18, etiqueta: [365,316],
      detalle: "Desde la nave de Pesados, el bloque escalonado de Ingeniería se extiende en diagonal hacia la plaza. Aquí se agrupan academias de Producción, Computación e Ingeniería Industrial."
    },
    {
      id: "pesados", nombre: "Competencias Integrales e Institucionales (Pesados)", tipo: "edificio", corto: "Pesados",
      poligono: [[301,197],[480,197],[480,252],[301,252]], altura: 10, etiqueta: [390,225],
      detalle: "La nave rectangular queda entre el campo deportivo y el extremo occidental de Ingeniería. Sus academias incluyen manufactura, automatización y sistemas automotrices."
    },
    {
      id: "gimnasio", nombre: "Gimnasio", tipo: "edificio", corto: "Gimnasio",
      poligono: [[196,80],[307,80],[307,138],[196,138]], altura: 15, etiqueta: [253,109],
      detalle: "El gimnasio queda al norte de Pesados, hacia Azafrán y Canela. La sala de pesas y la de trofeos están en planta baja. Cardio y el salón de usos múltiples ocupan el primer piso. La cancha cubierta cuenta con gradas retráctiles."
    },
    {
      id: "plaza-techada", nombre: "Plaza Techada", tipo: "andador", corto: "Plaza",
      poligono: [[503,401],[550,401],[550,442],[503,442]], altura: 0, etiqueta: [526,422],
      detalle: "El croquis de Posgrado rotula este espacio rectangular en el centro de las tres barras escalonadas de aulas. La superficie dibujada representa la plaza bajo la cubierta."
    },
    {
      id: "explanada-asta", nombre: "Explanada del asta bandera", tipo: "andador", corto: "Explanada",
      poligono: [[301,456],[368,456],[368,493],[303,493]], altura: 0, etiqueta: [335,475],
      detalle: "El asta bandera aparece entre Culturales y Gobierno. La perspectiva de la UTEyCV muestra la explanada abierta y su relación con el frente de ambos edificios."
    },
    {
      id: "paso-asta", nombre: "Andador junto al asta bandera", tipo: "andador", corto: "Andador",
      poligono: [[311,363],[321,363],[321,436],[344,436],[344,456],[329,456],[329,446],[311,446]],
      altura: 0, etiqueta: [316,410],
      detalle: "El andador discurre junto al costado de Culturales y enlaza con la explanada del asta. El croquis de la SEPI marca un itinerario por este sector."
    },
    {
      id: "llegada-canela", nombre: "Llegada de Canela a Culturales", tipo: "andador", corto: "Llegada",
      poligono: [[78,382],[199,382],[199,348],[321,348],[321,363],[311,363],
        [311,354],[208,354],[208,390],[78,390]],
      altura: 0, etiqueta: [142,386],
      detalle: "El acceso dibujado por la SEPI lleva desde Canela hasta el costado de Culturales, bordea el edificio y continúa por el andador hacia el asta bandera."
    },
    {
      id: "puerta-canela", nombre: "Puerta de acceso de Canela", tipo: "acceso", corto: "Canela",
      poligono: [[61,361],[78,361],[78,405],[61,405]], altura: 0, etiqueta: [70,383],
      detalle: "El croquis de la SEPI señala esta puerta en el lindero de Canela, al norte de Culturales. El horario y las condiciones de ingreso requieren confirmación del plantel."
    },
    {
      id: "campo-deportivo", nombre: "Campo deportivo ovalado", tipo: "referencia", corto: "Campo",
      poligono: [[735,116],[795,116],[826,121],[853,133],[874,149],[891,168],
        [902,190],[905,212],[902,235],[892,253],[877,269],[850,282],[820,289],
        [786,293],[752,293],[719,289],[691,280],[666,266],[649,248],[640,225],
        [640,198],[647,176],[661,156],[682,137],[710,123]],
      altura: 0, etiqueta: [771,205],
      detalle: "El óvalo de Resina y Azafrán contiene el campo de futbol americano según la lámina actual de la SEPI y OpenStreetMap."
    },
    {
      id: "jardin-ingenieria", nombre: "Jardín entre Ingeniería y la Plaza Techada", tipo: "jardin", corto: "Jardín",
      poligono: [[410,280],[434,273],[488,267],[529,267],[535,281],[546,290],
        [546,377],[523,377],[501,371],[478,356],[452,331],[426,303]],
      altura: 0, etiqueta: [494,317],
      detalle: "La perspectiva de la UTEyCV muestra una zona arbolada en el interior de la diagonal de Ingeniería. El polígono aproxima su parte central entre los andadores."
    },
    {
      id: "estacionamiento-cultural", nombre: "Estacionamiento junto a Culturales", tipo: "estacionamiento", corto: "Estac.",
      poligono: [[71,495],[254,495],[254,582],[166,582],[166,596],[254,596],
        [254,629],[124,629],[124,608],[72,608]],
      altura: 0, etiqueta: [167,540],
      detalle: "Los cajones dibujados entre Canela y Culturales permiten reconocer este estacionamiento. Los límites siguen las hileras visibles en el croquis de Posgrado."
    }
  ]
};
