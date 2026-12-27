window.MAPA_IPN = {
  nombre: 'UPIITA',
  titulo: 'Unidad Profesional Interdisciplinaria en Ingeniería y Tecnologías Avanzadas',
  descripcion: 'Aulas, laboratorios y accesos de la unidad en Ticomán. El noreste queda hacia arriba y las alturas son esquemáticas.',
  fuente: 'https://www.upiita.ipn.mx/adjuntos/instalaciones/planos%202025.pdf',
  atribucion: '© colaboradores de OpenStreetMap',
  urlAtribucion: 'https://www.openstreetmap.org/copyright',
  ancho: 820,
  alto: 650,
  contorno: [[19,415],[57,583],[176,590],[216,586],[238,586],[581,594],[586,594],[705,596],[776,598],[780,596],[785,200],[770,116],[734,37],[706,51],[438,198],[394,221],[59,394]],
  elementos: [
    {
      id: 'verde-exterior', nombre: 'Área verde exterior', tipo: 'jardin', altura: 0,
      poligono: [[65,392],[73,406],[170,407],[170,563],[197,557],[197,538],[187,538],[188,505],[318,507],[319,487],[307,487],[309,398],[322,398],[323,374],[191,372],[192,340],[201,341],[201,331],[359,335],[360,308],[467,310],[468,274],[400,272],[401,243],[409,243],[410,234],[563,237],[585,234],[589,247],[609,247],[608,271],[735,267],[731,434],[591,434],[596,479],[704,485],[705,596],[776,598],[779,501],[790,203],[785,153],[733,50],[438,198]],
      etiqueta: [486,209], detalle: 'Superficie verde cartografiada que bordea los bloques de aulas y el sector de laboratorios.'
    },
    {
      id: 'estacionamiento', nombre: 'Estacionamiento', tipo: 'estacionamiento', altura: 0,
      poligono: [[416,446],[417,481],[394,499],[394,537],[412,539],[410,550],[377,564],[350,559],[216,564],[197,557],[170,563],[170,407],[73,406],[65,392],[19,415],[57,583],[176,590],[216,586],[238,586],[581,594],[575,561],[577,452],[558,450]],
      etiqueta: [488,515], corto: 'E', detalle: 'La franja de aparcamiento se prolonga junto a A1 y A3. Su salida vehicular está señalada junto al borde inferior del plano.'
    },
    {
      id: 'jardin-a2', nombre: 'Jardín entre A2 y Laboratorios 1', tipo: 'jardin', altura: 0,
      poligono: [[488,309],[529,308],[490,274]],
      etiqueta: [500,297], detalle: 'Área verde entre la fachada de A2 y el edificio central. El contorno está simplificado.'
    },
    {
      id: 'jardin-a3', nombre: 'Jardín junto a A3', tipo: 'jardin', altura: 0,
      poligono: [[354,486],[351,549],[350,559],[377,564],[410,550],[412,539],[394,537],[394,499],[393,485]],
      etiqueta: [373,522], detalle: 'Jardín situado entre el extremo de A3 y el estacionamiento.'
    },
    {
      id: 'enlace-upibi', nombre: 'Paso hacia UPIBI', tipo: 'andador', altura: 0,
      poligono: [[51,561],[111,566],[110,572],[52,567]],
      etiqueta: [81,566], detalle: 'Tramo del paso UPIBI–UPIITA que atraviesa el extremo del estacionamiento. Su anchura gráfica está ampliada para facilitar la lectura.'
    },
    {
      id: 'a1', nombre: 'Aulas 1', corto: 'A1', tipo: 'edificio', altura: 29,
      poligono: [[398,409],[398,442],[405,442],[405,446],[558,450],[560,391],[529,391],[530,412]],
      etiqueta: [477,430], detalle: 'Bloque de aulas y salas de profesores. El directorio de la unidad ubica aquí el Aula Magna de Posgrado (A-110).'
    },
    {
      id: 'a2', nombre: 'Aulas 2', corto: 'A2', tipo: 'edificio', altura: 29,
      poligono: [[401,243],[409,243],[410,234],[563,237],[562,296],[530,296],[490,274],[468,274],[400,272]],
      etiqueta: [477,255], detalle: 'Bloque de aulas, salas de cómputo y laboratorios, incluidos los espacios CIM A-205 y A-206.'
    },
    {
      id: 'a3', nombre: 'Aulas 3', corto: 'A3', tipo: 'edificio', altura: 29,
      poligono: [[197,538],[197,547],[351,549],[354,486],[319,487],[318,507],[188,505],[187,538]],
      etiqueta: [273,528], detalle: 'El plano de 2025 ubica Electrónica 3 en A-300, el laboratorio SASMEX de posgrado en A-304 y la sala de juntas de posgrado en A-315.'
    },
    {
      id: 'a4', nombre: 'Aulas 4', corto: 'A4', tipo: 'edificio', altura: 29,
      poligono: [[201,331],[201,341],[192,340],[191,372],[323,374],[323,393],[357,394],[358,373],[359,335]],
      etiqueta: [266,352], detalle: 'Bloque con laboratorios y espacios de posgrado. Su extremo derecho se encuentra junto a Laboratorios 1.'
    },
    {
      id: 'lc', nombre: 'Laboratorios 1', corto: 'LC', tipo: 'edificio', altura: 29,
      poligono: [[360,308],[359,335],[358,373],[511,377],[513,310],[488,309],[467,310],[371,307]],
      etiqueta: [432,344], detalle: 'Edificio central con biblioteca en los dos sectores. El Laboratorio de Cómputo Móvil (LC-110) está en el ala poniente-sur, junto a la Academia de Telemática.'
    },
    {
      id: 'eg', nombre: 'Edificio de Gobierno', corto: 'EG', tipo: 'edificio', altura: 20,
      poligono: [[579,274],[731,276],[729,418],[576,412]],
      etiqueta: [653,343], detalle: 'La planta baja reúne Gestión Escolar, auditorio y servicios de atención. La Dirección se encuentra en el primer piso.'
    },
    {
      id: 'ep', nombre: 'Laboratorios Pesados', corto: 'EP', tipo: 'edificio', altura: 20,
      poligono: [[707,208],[709,135],[578,132],[574,208]],
      etiqueta: [642,171], detalle: 'Edificio de manufactura y robótica industrial. La guía identifica también laboratorios de cálculo y simulación en el primer piso.'
    },
    {
      id: 'osm-way-1429062168', nombre: 'Taller Baja SAE', corto: 'SAE', tipo: 'edificio', altura: 10,
      poligono: [[698,526],[667,526],[667,510],[699,510]],
      etiqueta: [683,518], detalle: 'Asociación SAE-Minibaja en los anexos 05 y 06 de la guía de 2022. Volumen aproximado.'
    },
    {
      id: 'cafeteria', nombre: 'Cafetería', corto: '8', tipo: 'edificio', altura: 10,
      poligono: [[642,564],[642,589],[686,590],[686,565]],
      etiqueta: [663,577], detalle: 'OpenStreetMap sitúa aquí la Cafetería Garden Zen. El IPN identifica una cafetería con el número 8 en el plano general. La correspondencia exacta de la huella queda por verificar.'
    },
    {
      id: 'cae', nombre: 'CAE', corto: 'CAE', tipo: 'edificio', altura: 10,
      poligono: [[204,599],[204,615],[139,615],[140,599]],
      etiqueta: [172,607], detalle: 'Anexo junto al estacionamiento. Figura como 9 en el plano general de 2022. La edición 2025 enumera los espacios del CAE en su lámina de anexos.'
    },
    {
      id: 'bicicletas', nombre: 'Estacionamiento de bicicletas', corto: 'Bici', tipo: 'estacionamiento', altura: 0,
      poligono: [[718,471],[768,473],[764,422],[723,443]],
      etiqueta: [746,454], detalle: 'Referencia para bicicletas próxima al paso peatonal. OpenStreetMap rotula esta instalación como Ecobici.'
    },
    {
      id: 'acceso-peatonal', nombre: 'Paso peatonal de entrada', corto: 'Entrada', tipo: 'acceso', altura: 0,
      poligono: [[705,596],[779,501],[780,596]],
      etiqueta: [754,570], detalle: 'Acceso junto a la cafetería. El triángulo representa la superficie del paso peatonal cartografiado.'
    },
    {
      id: 'salida-vehicular', nombre: 'Salida vehicular', tipo: 'acceso', altura: 0,
      poligono: [[350,573],[351,579],[264,586],[377,607],[375,613],[237,589],[232,586],[238,583]],
      etiqueta: [245,586], detalle: 'El portón está en el quiebre de la vialidad de sentido único que sale del estacionamiento. El ancho del trazo es esquemático.'
    }
  ]
};
