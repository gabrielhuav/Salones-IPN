(() => {
  function rectangulo(id, nombre, corto, tipo, x, y, ancho, fondo, altura, detalle) {
    return {
      id, nombre, corto, tipo, altura, detalle,
      poligono: [[x, y], [x + ancho, y], [x + ancho, y + fondo], [x, y + fondo]],
      etiqueta: [x + ancho / 2, y + fondo / 2]
    };
  }

  const aulas = [
    [1, 475, 'Busca las letras metálicas ESIME y el número 1 sobre ladrillo. La Dirección y Gestión Escolar atienden en planta baja.'],
    [2, 379, 'El número 2 se ve en el muro de ladrillo del extremo. En planta baja están CELEX, el auditorio y las jefaturas de Ingeniería Eléctrica y de Control y Automatización.'],
    [3, 283, 'La biblioteca de licenciatura y los laboratorios de computación 3001 a 3004 están en planta baja. La biblioteca digital ocupa la planta alta del anexo.'],
    [4, 187, 'El auditorio y los laboratorios de computación 4001 a 4004 están en planta baja. Los cubículos docentes del anexo 4 están en el primer piso.'],
    [5, 91, 'El número 5 identifica el muro de ladrillo del extremo. En planta baja están la biblioteca de posgrado y el auditorio. La SEPI atiende en el ala oriente del tercer piso.']
  ];

  const seccionesZ = [
    [1, 382, 128, 'Sección sur del edificio longitudinal de laboratorios, del lado del edificio 1. El croquis institucional la identifica como Z-1.'],
    [2, 301, 78, 'Aquí se encuentran las academias de Física, Cibernética y Acústica, además de sus laboratorios.'],
    [3, 193, 105, 'Esta sección reúne, entre otras, las academias de Electrotecnia, Circuitos, Electrónica y Comunicaciones.'],
    [4, 69, 121, 'Aloja la Academia de Química, Ingeniería Fotónica y áreas de posgrado. Queda en el extremo próximo al edificio 5.']
  ];

  const jardines = [1, 2, 3, 4].map(numero => {
    const nombre = 'Jardín entre edificios ' + numero + ' y ' + (numero + 1);
    return rectangulo('jardin-' + numero, nombre, 'Jardín', 'jardin', 64,
      421 - (numero - 1) * 96, 75, 45, 0,
      'Franja de césped entre los pabellones de aulas, del lado poniente del conjunto.');
  });

  // La figura 2.2 muestra césped en ambos extremos de los dos patios centrales.
  const jardinesOriente = [2, 3].map(numero =>
    rectangulo('jardin-oriente-' + numero, 'Jardín oriental entre edificios ' + numero + ' y ' + (numero + 1),
      'Jardín', 'jardin', 199, 327 - (numero - 2) * 96, 45, 42, 0,
      'Paño de césped en el extremo del patio próximo al edificio Z.'));

  const pasosCentrales = [1, 2, 3, 4].map(numero =>
    rectangulo('paso-central-' + numero, 'Paso central entre edificios ' + numero + ' y ' + (numero + 1),
      'Paso', 'andador', 152, 415 - (numero - 1) * 96, 8, 60, 0,
      'Tramo exterior del eje peatonal que atraviesa el patio entre pabellones. Su anchura es aproximada.'));

  window.MAPA_IPN = {
    nombre: 'ESIME Zacatenco',
    titulo: 'ESIME Zacatenco',
    descripcion: 'Los cinco edificios de aulas quedan al poniente. Hacia el oriente están el edificio Z y las naves de laboratorios pesados. Norte aproximado arriba.',
    fuente: 'https://www.esimez.ipn.mx/conocenos/instalaciones.html',
    ancho: 630,
    alto: 565,
    elementos: [
      ...jardines,
      ...jardinesOriente,
      ...pasosCentrales,
      rectangulo('andador-z-aulas', 'Andador entre aulas y edificio Z', 'Andador', 'andador',
        250, 84, 9, 427, 0, 'Paso longitudinal entre las cabeceras de los edificios de aulas y el frente del edificio Z.'),
      rectangulo('corredor-laboratorios', 'Corredor de laboratorios', 'Corredor', 'andador',
        300, 126, 11, 368, 0, 'Corredor al oriente del edificio Z, hacia los talleres y laboratorios pesados.'),
      ...aulas.map(([numero, y, detalle]) => rectangulo('edificio-' + numero, 'Edificio ' + numero,
        'E' + numero, 'edificio', 62, y, 184, 36, 24, detalle)),
      ...seccionesZ.map(([numero, y, fondo, detalle]) => rectangulo('edificio-z' + numero, 'Edificio Z-' + numero,
        'Z' + numero, 'edificio', 264, y, 29, fondo, 24, detalle)),
      rectangulo('pesados-1', 'Laboratorios Pesados 1', 'P1', 'edificio', 425, 360, 102, 115, 15,
        'Nave de Control y Automatización, Ingeniería Eléctrica y Sistemas Automotrices. Se localiza entre el edificio Z-1 y la Dirección de Administración Escolar.'),
      rectangulo('pesados-2', 'Laboratorios Pesados 2', 'P2', 'edificio', 425, 199, 103, 108, 15,
        'El frente lleva el letrero de Laboratorios Pesados II. La nave aloja prácticas de Ingeniería Eléctrica.'),
      rectangulo('pesados-3', 'Laboratorios Pesados 3', 'P3', 'edificio', 425, 133, 103, 60, 15,
        'Sector de posgrado en Mecánica. Aquí están el Laboratorio de Ingeniería Térmica e Hidráulica Aplicada (LABINTHAP) y el Laboratorio de Superficies.'),
      rectangulo('udi', 'Unidad de Informática', 'UDI', 'edificio', 264, 522, 31, 29, 10,
        'Al sur del edificio Z, entre el edificio 1 y Pesados 1. Las salas Diseño y Pabellón prestan equipo de cómputo. Aquí trabaja también la unidad de tecnología educativa.'),
      rectangulo('aulas-modulares', 'Aulas modulares', 'AM', 'referencia', 372, 313, 29, 22, 0,
        'Ubicación aproximada del conjunto de aulas modulares entre el edificio Z y las naves.'),
      rectangulo('lanta', 'Laboratorio Nacional en Telecomunicaciones y Antenas', 'LaNTA', 'referencia',
        537, 278, 27, 22, 0, 'Situado al oriente de Pesados 2, junto al sector de posgrado. El símbolo indica su ubicación en el croquis.'),
      rectangulo('posgrado', 'Posgrado', 'Posg.', 'referencia', 570, 289, 30, 23, 0,
        'Sector que el croquis identifica como Posgrado, al lado de LaNTA.'),
      rectangulo('dae', 'Dirección de Administración Escolar del IPN', 'DAE', 'referencia',
        553, 420, 40, 29, 0, 'Oficina del Instituto situada al oriente de Pesados 1, hacia la avenida Instituto Politécnico Nacional.')
    ]
  };
})();
