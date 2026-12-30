// catalogo-carros.js · 220 diseños propios de autos, con las proporciones comunes en las calles de México. Sin three: lo usan el dibujo, el tráfico y las pruebas.
// Cada diseño parte de una clase y una época (cuadrado de los noventa, redondeado del 2000, afilado de hoy). En qué auto real se inspira cada uno está en AUTOS_DE_REFERENCIA.md; aquí y en el mapa van sin marca, emblema ni nombre comercial, y son formas propias, no réplicas.
//
// Medidas en metros: L largo, W ancho, H alto, b distancia entre ejes, vd voladizo delantero, r radio de rueda, cl altura libre.
// Alturas de la carrocería: yc base del parabrisas, yn nariz, yt cajuela. Ángulos de cristales: pr parabrisas y rr medallón (avance por metro de alto).
// c: 0 redondeado … 1 cuadrado. f: faros, p: parrilla [semiancho, alto, barras, estilo], t: calaveras, w: rines, x: detalles.

const CLASES = {
  sedan:  {base: 'sedan', L: 4.5, W: 1.74, H: 1.46, b: 2.62, vd: .88, r: .31, cl: .19, yc: .96, yn: .7, yt: 1.0, pr: 1.6, rr: 1.65, cab: .2, cola: .52, kc: 2.1, peso: 1.4},
  hatch:  {base: 'hatchback', L: 3.95, W: 1.69, H: 1.49, b: 2.48, vd: .8, r: .3, cl: .19, yc: .97, yn: .71, yt: 1.0, pr: 1.6, rr: .62, cab: .18, cola: .07, kc: 2.1, peso: 1.3},
  suv:    {base: 'suv', L: 4.4, W: 1.82, H: 1.66, b: 2.64, vd: .86, r: .35, cl: .24, yc: 1.07, yn: .84, yt: 1.09, pr: 1.5, rr: .7, cab: .2, cola: .1, kc: 2.6, peso: 1.1, faldon: true},
  vagon:  {base: 'hatchback', L: 4.5, W: 1.75, H: 1.49, b: 2.62, vd: .88, r: .31, cl: .19, yc: .96, yn: .71, yt: 1.0, pr: 1.6, rr: .75, cab: .2, cola: .1, kc: 2.1, peso: .5},
  cupe:   {base: 'sedan', L: 4.35, W: 1.79, H: 1.34, b: 2.56, vd: .88, r: .33, cl: .16, yc: .92, yn: .66, yt: .96, pr: 1.9, rr: 2.0, cab: .32, cola: .42, kc: 1.9, peso: .35, dos: true},
  minivan:{base: 'suv', L: 4.85, W: 1.92, H: 1.75, b: 2.95, vd: .95, r: .34, cl: .18, yc: 1.06, yn: .74, yt: 1.07, pr: 1.55, rr: .4, cab: -.02, cola: .08, kc: 1.7, peso: .5, tres: true},
  pickup: {base: 'pickup', L: 5.25, W: 1.84, H: 1.79, b: 3.1, vd: .95, r: .37, cl: .29, yc: 1.12, yn: .92, yt: 1.13, pr: 1.15, rr: .3, cab: .22, cola: 1.8, kc: 3, peso: .8, faldon: true},
  van:    {base: 'van', L: 4.95, W: 1.75, H: 2.03, b: 2.75, vd: 1.0, r: .33, cl: .2, yc: 1.05, yn: .78, yt: 1.05, pr: .9, rr: .15, cab: -.72, cola: .04, kc: 1.8, peso: .35, tres: true},
};
const N = 'negra', K = 'cromo';
/** [nombre, clase, cambios]. Los nombres dicen la forma y la época. */
const DISENOS = [
  // Sedanes
  ['Sedán cuadrado de los noventa', 'sedan', {L: 4.325, W: 1.65, H: 1.38, b: 2.43, vd: .84, r: .285, yc: .91, yn: .76, yt: .93, pr: 1.05, rr: 1.0, cola: .62, kc: 4, c: .95, f: 'rect', p: [.52, .13, 2], t: 'ancha', w: 'acero', d: N, x: 'moldura', peso: 9}],
  ['Sedán japonés de los noventa', 'sedan', {L: 4.34, W: 1.69, H: 1.385, b: 2.535, vd: .84, r: .285, yc: .91, yn: .72, yt: .93, pr: 1.35, rr: 1.3, cola: .56, kc: 2.8, c: .5, f: 'cuadro', p: [.42,.1,2,'marco'], t: 'cuadro', w: 'tapon', x: 'moldura', peso: 2.2}],
  ['Sedán alemán compacto ochentero', 'sedan', {L: 4.325, W: 1.645, H: 1.38, b: 2.57, vd: .74, r: .285, yc: .93, yn: .78, yt: .95, pr: .95, rr: .9, cola: .7, kc: 5, c: 1, f: 'doble', p: [.2,.14,0,'vertical'], t: 'cuadro', w: 'acero', d: K, x: 'moldura', peso: .8, cab: .34}],
  ['Sedán europeo de los noventa', 'sedan', {L: 4.4, W: 1.695, H: 1.43, b: 2.47, vd: .84, r: .295, yc: .95, yn: .8, yt: 1.02, pr: 1.15, rr: 1.05, cola: .66, kc: 3.6, c: .8, f: 'cuadro', p: [.5, .12, 3], t: 'cuadro', w: 'tapon', d: N, x: 'moldura', peso: 3}],
  ['Sedán europeo redondeado 2000', 'sedan', {L: 4.38, W: 1.735, H: 1.445, b: 2.51, vd: .86, r: .305, yc: .97, yn: .76, yt: 1.05, pr: 1.4, rr: 1.35, cola: .58, kc: 2.6, c: .35, f: 'almendra', p: [.42, .13, 3], t: 'cuadro', w: 'cinco', x: 'moldura', peso: 4}],
  ['Sedán europeo mediano 2006', 'sedan', {L: 4.55, W: 1.78, H: 1.46, b: 2.58, vd: .87, r: .32, yc: .99, yn: .74, yt: 1.06, pr: 1.55, rr: 1.55, cola: .5, kc: 2.2, c: .2, f: 'redondo2', p: [.4, .24, 4, 'marco'], t: 'redonda', w: 'cinco', peso: 2.5}],
  ['Sedán europeo recto 2012', 'sedan', {L: 4.64, W: 1.78, H: 1.45, b: 2.65, vd: .88, r: .32, yc: .98, yn: .77, yt: 1.05, pr: 1.6, rr: 1.6, cola: .54, kc: 2.8, c: .45, f: 'rect', p: [.5, .11, 3], t: 'cuadro', w: 'cinco', peso: 4}],
  ['Sedán europeo filoso 2020', 'sedan', {L: 4.7, W: 1.8, H: 1.46, b: 2.69, vd: .9, r: .33, yc: .98, yn: .76, yt: 1.05, pr: 1.7, rr: 2.1, cola: .4, kc: 2.6, c: .4, f: 'delgado', p: [.5, .23, 4, 'marco'], t: 'delgada', w: 'multi', peso: 3}],
  ['Sedán japonés suave 2002', 'sedan', {L: 4.51, W: 1.71, H: 1.41, b: 2.53, vd: .9, r: .3, yc: .92, yn: .72, yt: .97, pr: 1.6, rr: 1.45, cola: .54, c: .3, f: 'almendra', p: [.36, .12, 2, 'marco'], t: 'triangulo', w: 'tapon', peso: 3}],
  ['Sedán japonés alto 2008', 'sedan', {L: 4.57, W: 1.79, H: 1.51, b: 2.68, vd: .88, r: .315, yc: 1.0, yn: .78, yt: 1.06, pr: 1.6, rr: 1.55, cola: .5, c: .3, f: 'cuadro', p: [.44, .15, 2], t: 'cuadro', w: 'tapon', peso: 2.5}],
  ['Sedán japonés cromado 2014', 'sedan', {L: 4.62, W: 1.76, H: 1.49, b: 2.7, vd: .9, r: .32, yc: .99, yn: .75, yt: 1.03, pr: 1.7, rr: 1.75, cola: .46, c: .15, f: 'rasgado', p: [.42, .18, 2, 'marco'], t: 'triangulo', w: 'multi', peso: 4}],
  ['Sedán japonés bajo 2021', 'sedan', {L: 4.64, W: 1.81, H: 1.44, b: 2.71, vd: .9, r: .335, yc: .95, yn: .72, yt: 1.02, pr: 1.85, rr: 2.3, cola: .32, c: .2, f: 'delgado', p: [.44, .25, 4], t: 'delgada', w: 'negros', x: 'techo', peso: 3}],
  ['Sedán económico alto', 'sedan', {L: 4.46, W: 1.69, H: 1.51, b: 2.6, vd: .82, r: .295, yc: .99, yn: .76, yt: 1.03, pr: 1.6, rr: 1.5, cola: .46, c: .3, f: 'almendra', p: [.38, .15, 3, 'marco'], t: 'cuadro', w: 'tapon', peso: 5}],
  ['Sedán económico 2019', 'sedan', {L: 4.49, W: 1.74, H: 1.46, b: 2.62, vd: .86, r: .305, yc: .97, yn: .73, yt: 1.02, pr: 1.7, rr: 1.9, cola: .42, c: .2, f: 'rasgado', p: [.4, .24, 4], t: 'ele', w: 'cinco', peso: 5}],
  ['Sedán subcompacto 2010', 'sedan', {L: 4.31, W: 1.71, H: 1.5, b: 2.48, vd: .8, r: .29, yc: .99, yn: .77, yt: 1.04, pr: 1.6, rr: 1.45, cola: .46, c: .3, f: 'gota', p: [.42, .16, 1, 'partida'], t: 'cuadro', w: 'tapon', peso: 5}],
  ['Sedán subcompacto de los noventa', 'sedan', {L: 4.026, W: 1.608, H: 1.4, b: 2.44, vd: .76, r: .275, yc: .92, yn: .73, yt: .97, pr: 1.4, rr: 1.2, cola: .5, c: .5, f: 'gota', p: [.3, .08, 1], t: 'cuadro', w: 'acero', d: N, peso: 4}],
  ['Sedán americano 2005', 'sedan', {L: 4.45, W: 1.7, H: 1.43, b: 2.62, vd: .85, r: .3, yc: .95, yn: .75, yt: 1.02, pr: 1.5, rr: 1.4, cola: .5, c: .5, f: 'cuadro', p: [.32, .13, 1], t: 'triangulo', w: 'tapon', peso: 2}],
  ['Sedán americano compacto 2012', 'sedan', {L: 4.6, W: 1.8, H: 1.48, b: 2.69, vd: .92, r: .325, yc: 1.0, yn: .78, yt: 1.08, pr: 1.65, rr: 1.75, cola: .44, c: .35, f: 'rasgado', p: [.46, .26, 1, 'partida'], t: 'cuadro', w: 'cinco', peso: 3}],
  ['Sedán americano grande', 'sedan', {L: 5.08, W: 1.9, H: 1.48, b: 3.05, vd: .93, r: .345, yc: 1.01, yn: .84, yt: 1.09, pr: 1.5, rr: 1.6, cola: .6, kc: 3.2, c: .7, f: 'rect', p: [.5, .22, 3, 'panal'], t: 'ancha', w: 'negros', peso: .8}],
  ['Sedán ejecutivo clásico', 'sedan', {L: 4.72, W: 1.75, H: 1.43, b: 2.76, vd: .84, r: .32, yc: .93, yn: .78, yt: .98, pr: 1.35, rr: 1.35, cola: .6, cab: .36, kc: 3.2, c: .6, f: 'doble', p: [.3, .16, 0, 'vertical'], t: 'cuadro', w: 'multi', peso: 1}],
  ['Sedán ejecutivo moderno', 'sedan', {L: 4.72, W: 1.83, H: 1.44, b: 2.85, vd: .8, r: .34, yc: .97, yn: .77, yt: 1.04, pr: 1.7, rr: 1.85, cola: .42, cab: .44, c: .25, f: 'delgado', p: [.38, .26, 0, 'vertical'], t: 'ele', w: 'multi', peso: 1.2}],
  ['Sedán de lujo redondeado', 'sedan', {L: 4.69, W: 1.81, H: 1.45, b: 2.84, vd: .8, r: .345, yc: .98, yn: .76, yt: 1.03, pr: 1.75, rr: 2.0, cola: .4, cab: .4, c: .05, f: 'almendra', p: [.36, .28, 3, 'marco'], t: 'gota', w: 'multi', peso: .9}],
  ['Sedán familiar japonés 2005', 'sedan', {L: 4.82, W: 1.82, H: 1.46, b: 2.74, vd: .96, r: .325, yc: .96, yn: .76, yt: 1.03, pr: 1.6, rr: 1.55, cola: .52, c: .3, f: 'cuadro', p: [.4, .14, 3, 'marco'], t: 'triangulo', w: 'cinco', peso: 1.8}],
  ['Sedán familiar japonés 2018', 'sedan', {L: 4.88, W: 1.85, H: 1.44, b: 2.82, vd: .96, r: .34, yc: .96, yn: .72, yt: 1.04, pr: 1.8, rr: 2.2, cola: .34, c: .2, f: 'delgado', p: [.62, .14, 2], t: 'ele', w: 'negros', peso: 1.5}],
  ['Sedán coreano 2013', 'sedan', {L: 4.53, W: 1.77, H: 1.45, b: 2.7, vd: .86, r: .32, yc: .98, yn: .73, yt: 1.05, pr: 1.75, rr: 2.0, cola: .36, c: .1, f: 'gota', p: [.34, .27, 2, 'panal'], t: 'gota', w: 'multi', peso: 2.5}],
  ['Sedán coreano chico', 'sedan', {L: 4.38, W: 1.72, H: 1.46, b: 2.58, vd: .83, r: .3, yc: .98, yn: .74, yt: 1.03, pr: 1.7, rr: 1.75, cola: .4, c: .2, f: 'rasgado', p: [.44, .13, 1, 'panal'], t: 'gota', w: 'cinco', peso: 3.5}],
  ['Sedán chino reciente', 'sedan', {L: 4.67, W: 1.84, H: 1.48, b: 2.68, vd: .92, r: .33, yc: .99, yn: .76, yt: 1.06, pr: 1.75, rr: 2.15, cola: .34, c: .25, f: 'delgado', p: [.56, .3, 6, 'panal'], t: 'barra', w: 'multi', peso: 2.5}],
  ['Sedán eléctrico liso', 'sedan', {L: 4.7, W: 1.85, H: 1.44, b: 2.88, vd: .84, r: .345, yc: .96, yn: .72, yt: 1.04, pr: 2.0, rr: 2.6, cola: .26, c: 0, f: 'gota', p: [.4, .02, 0, 'lisa'], t: 'ele', w: 'negros', peso: 1}],
  ['Sedán francés 2008', 'sedan', {L: 4.235, W: 1.67, H: 1.46, b: 2.44, vd: .88, r: .295, yc: .98, yn: .74, yt: 1.02, pr: 1.7, rr: 1.4, cola: .5, c: .15, f: 'gota', p: [.5, .1, 0, 'panal'], t: 'triangulo', w: 'tapon', peso: 1.5}],
  ['Sedán francés económico', 'sedan', {L: 4.35, W: 1.73, H: 1.52, b: 2.63, vd: .8, r: .305, yc: 1.0, yn: .79, yt: 1.06, pr: 1.5, rr: 1.4, cola: .5, c: .45, f: 'cuadro', p: [.36, .16, 3], t: 'vertical2', w: 'tapon', peso: 1.8}],
  ['Sedán ochentero popular', 'sedan', {L: 4.125, W: 1.57, H: 1.34, b: 2.39, vd: .78, r: .28, yc: .92, yn: .82, yt: .96, pr: .9, rr: .95, cola: .62, kc: 5.5, c: 1, f: 'redondo', p: [.52, .14, 4], t: 'cuadro', w: 'acero', d: K, peso: .6}],
  ['Sedán deportivo compacto', 'sedan', {L: 4.6, W: 1.8, H: 1.475, b: 2.65, vd: .92, r: .335, yc: .95, yn: .72, yt: 1.02, pr: 1.7, rr: 1.75, cola: .44, c: .3, f: 'rasgado', p: [.4, .2, 0, 'panal'], t: 'ele', w: 'negros', x: 'aleron toma', peso: 1}],
  ['Sedán liftback', 'sedan', {L: 4.482, W: 1.706, H: 1.46, b: 2.602, vd: .9, r: .325, yc: .98, yn: .75, yt: 1.07, pr: 1.65, rr: 2.7, cola: .2, c: .4, f: 'rect', p: [.36, .18, 0, 'vertical'], t: 'ce', w: 'cinco', peso: .8}],
  ['Sedán italiano chico', 'sedan', {L: 4.186, W: 1.703, H: 1.48, b: 2.439, vd: .8, r: .285, yc: .96, yn: .76, yt: 1.02, pr: 1.45, rr: 1.25, cola: .5, c: .4, f: 'almendra', p: [.36, .09, 1], t: 'vertical2', w: 'tapon', d: N, peso: .8}],
  // Hatchbacks
  ['Hatchback español anguloso', 'hatch', {L: 4.06, W: 1.78, H: 1.44, b: 2.56, vd: .8, r: .32, yc: .97, yn: .73, yt: 1.03, pr: 1.65, rr: .8, c: .4, f: 'delgado', p: [.4, .16, 0, 'panal'], t: 'triangulo', w: 'negros', peso: 4}],
  ['Hatchback español 2004', 'hatch', {L: 3.95, W: 1.7, H: 1.44, b: 2.46, vd: .82, r: .305, yc: .96, yn: .72, yt: 1.01, pr: 1.6, rr: .75, c: .15, f: 'gota', p: [.34, .13, 0, 'panal'], t: 'gota', w: 'cinco', peso: 3.5}],
  ['Hatchback alemán chico 2003', 'hatch', {L: 3.9, W: 1.65, H: 1.47, b: 2.46, vd: .76, r: .295, yc: .97, yn: .77, yt: 1.03, pr: 1.5, rr: .55, c: .3, f: 'redondo2', p: [.42, .11, 2], t: 'cuadro', w: 'tapon', x: 'moldura', peso: 3.5}],
  ['Hatchback alemán chico 2016', 'hatch', {L: 3.98, W: 1.68, H: 1.46, b: 2.47, vd: .78, r: .31, yc: .97, yn: .75, yt: 1.03, pr: 1.6, rr: .6, kc: 2.8, c: .4, f: 'rect', p: [.48, .1, 2], t: 'cuadro', w: 'cinco', peso: 4.5}],
  ['Hatchback alemán chico 2022', 'hatch', {L: 4.05, W: 1.75, H: 1.45, b: 2.55, vd: .78, r: .32, yc: .97, yn: .76, yt: 1.03, pr: 1.65, rr: .65, kc: 2.8, c: .45, f: 'delgado', p: [.5, .11, 2, 'marco'], t: 'delgada', w: 'multi', peso: 3}],
  ['Hatchback alemán cuadrado', 'hatch', {L: 3.99, W: 1.67, H: 1.41, b: 2.47, vd: .76, r: .29, yc: .94, yn: .81, yt: .99, pr: 1.1, rr: .6, kc: 4.5, c: .95, f: 'redondo', p: [.58, .14, 4], t: 'cuadro', w: 'acero', d: N, x: 'moldura', peso: 1.6}],
  ['Hatchback alemán redondeado', 'hatch', {L: 4.15, W: 1.735, H: 1.44, b: 2.51, vd: .82, r: .31, yc: .97, yn: .77, yt: 1.03, pr: 1.4, rr: .6, kc: 2.8, c: .4, f: 'cuadro', p: [.42, .11, 3], t: 'cuadro', w: 'cinco', x: 'moldura', peso: 2, pilar: .52}],
  ['Hatchback alemán deportivo', 'hatch', {L: 4.26, W: 1.79, H: 1.45, b: 2.63, vd: .84, r: .335, yc: .98, yn: .76, yt: 1.04, pr: 1.65, rr: .7, c: .4, f: 'rect', p: [.5, .1, 1, 'panal'], t: 'cuadro', w: 'negros', x: 'aleron', peso: 2, pilar: .5}],
  ['Hatchback brasileño económico', 'hatch', {L: 3.9, W: 1.656, H: 1.46, b: 2.46, vd: .76, r: .285, yc: .96, yn: .75, yt: 1.02, pr: 1.5, rr: .6, c: .35, f: 'cuadro', p: [.4, .12, 2], t: 'cuadro', w: 'tapon', d: N, peso: 4.5}],
  ['Hatchback de los noventa', 'hatch', {L: 3.73, W: 1.6, H: 1.4, b: 2.44, vd: .74, r: .275, yc: .92, yn: .71, yt: .97, pr: 1.4, rr: .85, c: .3, f: 'gota', p: [.3, .07, 1], t: 'vertical2', w: 'acero', d: N, x: 'dos', peso: 4.5}],
  ['Hatchback noventero de 5 puertas', 'hatch', {L: 3.73, W: 1.6, H: 1.42, b: 2.44, vd: .74, r: .275, yc: .93, yn: .72, yt: .98, pr: 1.4, rr: .6, c: .35, f: 'cuadro', p: [.4,.12,1,'partida'], t: 'cuadro', w: 'cinco', d: N, peso: 3}],
  ['Citadino de cinco puertas', 'hatch', {L: 3.5, W: 1.5, H: 1.5, b: 2.34, vd: .66, r: .265, yc: .97, yn: .76, yt: 1.0, pr: 1.3, rr: .4, c: .4, f: 'gota', p: [.3, .09, 1], t: 'vertical2', w: 'tapon', peso: 3}],
  ['Citadino americano 2014', 'hatch', {L: 3.64, W: 1.6, H: 1.52, b: 2.38, vd: .72, r: .28, yc: 1.0, yn: .78, yt: 1.05, pr: 1.5, rr: .5, c: .2, f: 'gota', p: [.46, .24, 1, 'partida'], t: 'redonda', w: 'cinco', peso: 3.5}],
  ['Citadino económico coreano', 'hatch', {L: 3.765, W: 1.66, H: 1.5, b: 2.425, vd: .7, r: .28, yc: .98, yn: .75, yt: 1.03, pr: 1.55, rr: .5, c: .2, f: 'rasgado', p: [.5, .1, 0, 'panal'], t: 'ce', w: 'tapon', peso: 4}],
  ['Citadino ovalado', 'hatch', {L: 3.55, W: 1.63, H: 1.49, b: 2.3, vd: .66, r: .285, yc: .98, yn: .8, yt: 1.03, pr: 1.4, rr: .7, kc: 2.4, c: 0, f: 'redondo', p: [.3, .03, 0, 'lisa'], t: 'cuadro', w: 'multi', x: 'dos', peso: 1.2}],
  ['Hatchback chico de faro redondo', 'hatch', {L: 3.7, W: 1.69, H: 1.41, b: 2.47, vd: .64, r: .31, yc: .97, yn: .8, yt: 1.01, pr: 1.1, rr: .5, kc: 4, c: .5, f: 'redondo', p: [.42, .17, 2, 'marco'], t: 'vertical2', w: 'negros', x: 'dos techo', peso: 1.3}],
  ['Hatchback japonés 2012', 'hatch', {L: 3.9, W: 1.7, H: 1.51, b: 2.51, vd: .8, r: .3, yc: .98, yn: .74, yt: 1.03, pr: 1.7, rr: .55, c: .15, f: 'rasgado', p: [.5, .12, 1], t: 'gota', w: 'tapon', peso: 3}],
  ['Hatchback japonés económico', 'hatch', {L: 3.83, W: 1.67, H: 1.53, b: 2.45, vd: .78, r: .29, yc: 1.0, yn: .78, yt: 1.04, pr: 1.5, rr: .55, c: .2, f: 'almendra', p: [.36, .15, 2, 'marco'], t: 'ce', w: 'tapon', peso: 4.5}],
  ['Hatchback japonés versátil', 'hatch', {L: 4.07, W: 1.7, H: 1.53, b: 2.53, vd: .82, r: .3, yc: .98, yn: .72, yt: 1.04, pr: 1.95, rr: .5, cab: -.04, c: .2, f: 'rasgado', p: [.44, .15, 1], t: 'alta', w: 'cinco', peso: 2.5}],
  ['Hatchback japonés curvo', 'hatch', {L: 4.06, W: 1.7, H: 1.49, b: 2.57, vd: .78, r: .31, yc: .97, yn: .73, yt: 1.03, pr: 1.65, rr: .75, cab: .3, c: .05, f: 'delgado', p: [.4, .24, 4], t: 'redonda', w: 'multi', peso: 3, punta: .75}],
  ['Hatchback compacto curvo', 'hatch', {L: 4.46, W: 1.8, H: 1.44, b: 2.72, vd: .84, r: .335, yc: .97, yn: .73, yt: 1.05, pr: 1.7, rr: 1.0, cab: .36, c: .05, f: 'delgado', p: [.42, .26, 0, 'panal'], t: 'redonda', w: 'negros', peso: 2.5, punta: .8, pilar: .62}],
  ['Hatchback americano 2011', 'hatch', {L: 4.06, W: 1.72, H: 1.47, b: 2.49, vd: .82, r: .305, yc: .98, yn: .74, yt: 1.04, pr: 1.7, rr: .7, c: .2, f: 'gota', p: [.44, .11, 1], t: 'ce', w: 'cinco', peso: 3}],
  ['Hatchback americano 2013', 'hatch', {L: 4.04, W: 1.73, H: 1.52, b: 2.52, vd: .84, r: .31, yc: 1.0, yn: .78, yt: 1.06, pr: 1.6, rr: .6, c: .3, f: 'doble', p: [.42, .25, 1, 'partida'], t: 'redonda2', w: 'cinco', peso: 2.5}],
  ['Hatchback francés 2010', 'hatch', {L: 4.03, W: 1.748, H: 1.47, b: 2.54, vd: .86, r: .31, yc: .97, yn: .71, yt: 1.03, pr: 1.9, rr: .7, cab: .02, c: .05, f: 'gota', p: [.48, .12, 0, 'panal'], t: 'ce', w: 'cinco', peso: 1.5}],
  ['Hatchback francés cruzado', 'hatch', {L: 4.07, W: 1.74, H: 1.56, b: 2.59, vd: .82, r: .32, cl: .22, yc: 1.02, yn: .81, yt: 1.07, pr: 1.5, rr: .55, c: .4, f: 'cuadro', p: [.4, .17, 3], t: 'cuadro', w: 'negros', x: 'faldon barras', peso: 1.6}],
  ['Hatchback eléctrico', 'hatch', {L: 4.14, W: 1.77, H: 1.57, b: 2.7, vd: .78, r: .32, yc: 1.0, yn: .78, yt: 1.06, pr: 1.85, rr: .55, cab: .02, c: .05, f: 'gota', p: [.4, .02, 0, 'lisa'], t: 'barra', w: 'multi', peso: 1.3}],
  ['Hatchback alto familiar', 'hatch', {L: 4.1, W: 1.695, H: 1.53, b: 2.6, vd: .76, r: .3, yc: 1.0, yn: .78, yt: 1.04, pr: 1.7, rr: .4, c: .25, f: 'gota', p: [.44,.15,2,'marco'], t: 'alta', w: 'cinco', peso: 1.6}],
  // Crossover y SUV
  ['Crossover japonés chico', 'suv', {L: 4.3, W: 1.76, H: 1.59, b: 2.62, r: .335, cl: .21, yc: 1.04, yn: .82, yt: 1.08, rr: .85, c: .25, f: 'delgado', p: [.44, .24, 2, 'marco'], t: 'ele', w: 'negros', x: 'techo', peso: 4, flotante: true}],
  ['Crossover japonés con faro doble', 'suv', {L: 4.13, W: 1.77, H: 1.57, b: 2.53, r: .34, cl: .2, yc: 1.04, yn: .84, yt: 1.09, rr: 1.0, c: .1, f: 'redondo2', p: [.4, .15, 1], t: 'redonda2', w: 'multi', peso: 1.5}],
  ['Crossover americano chico', 'suv', {L: 4.25, W: 1.77, H: 1.65, b: 2.56, r: .34, yc: 1.07, yn: .88, yt: 1.12, rr: .55, c: .4, f: 'cuadro', p: [.44, .3, 1, 'partida'], t: 'cuadro', w: 'cinco', x: 'barras', peso: 3.5}],
  ['Crossover americano 2021', 'suv', {L: 4.27, W: 1.8, H: 1.63, b: 2.57, r: .345, yc: 1.05, yn: .85, yt: 1.1, rr: .75, c: .3, f: 'delgado', p: [.56, .22, 3, 'panal'], t: 'delgada', w: 'negros', x: 'barras', peso: 3}],
  ['Crossover brasileño con llanta atrás', 'suv', {L: 4.24, W: 1.77, H: 1.67, b: 2.52, r: .34, yc: 1.06, yn: .86, yt: 1.09, pr: 1.3, rr: .3, c: .6, f: 'cuadro', p: [.44, .22, 2], t: 'vertical2', w: 'cinco', x: 'barras refaccion', peso: 2.5}],
  ['Crossover coreano 2017', 'suv', {L: 4.27, W: 1.78, H: 1.63, b: 2.59, r: .34, cl: .22, yc: 1.05, yn: .84, yt: 1.09, rr: .65, c: .3, f: 'delgado', p: [.36, .3, 4, 'marco'], t: 'cuadro', w: 'multi', x: 'barras', peso: 3}],
  ['Crossover coreano 2022', 'suv', {L: 4.39, W: 1.8, H: 1.64, b: 2.63, r: .35, yc: 1.05, yn: .86, yt: 1.1, rr: .6, c: .5, f: 'delgado', p: [.6, .26, 0, 'panal'], t: 'barra', w: 'negros', x: 'barras', peso: 2.5, flotante: true}],
  ['Crossover alemán chico', 'suv', {L: 4.2, W: 1.76, H: 1.57, b: 2.65, vd: .8, r: .335, cl: .2, yc: 1.03, yn: .84, yt: 1.08, rr: .6, c: .45, f: 'rect', p: [.5, .18, 2, 'marco'], t: 'barra', w: 'cinco', x: 'barras', peso: 3}],
  ['Crossover chino 2022', 'suv', {L: 4.32, W: 1.809, H: 1.65, b: 2.61, r: .345, yc: 1.05, yn: .85, yt: 1.1, rr: .8, c: .2, f: 'delgado', p: [.58, .32, 5, 'panal'], t: 'barra', w: 'multi', x: 'techo', peso: 3}],
  ['SUV compacta japonesa 2008', 'suv', {L: 4.52, W: 1.82, H: 1.68, b: 2.62, r: .355, yc: 1.06, yn: .85, yt: 1.09, pr: 1.6, rr: .75, c: .15, f: 'almendra', p: [.42, .22, 2], t: 'alta', w: 'cinco', peso: 3}],
  ['SUV compacta japonesa 2019', 'suv', {L: 4.6, W: 1.855, H: 1.68, b: 2.69, r: .36, yc: 1.08, yn: .88, yt: 1.12, rr: .6, c: .5, f: 'delgado', p: [.44, .32, 3, 'panal'], t: 'delgada', w: 'negros', x: 'barras', peso: 3}],
  ['SUV compacta con cromo', 'suv', {L: 4.65, W: 1.84, H: 1.7, b: 2.7, r: .36, yc: 1.08, yn: .86, yt: 1.12, rr: .75, c: .2, f: 'rasgado', p: [.42, .26, 2, 'marco'], t: 'ele', w: 'multi', x: 'barras', peso: 3}],
  ['SUV compacta curva', 'suv', {L: 4.55, W: 1.84, H: 1.67, b: 2.7, r: .36, cl: .22, yc: 1.05, yn: .83, yt: 1.09, cab: .34, rr: .85, c: .05, f: 'delgado', p: [.44, .3, 0, 'panal'], t: 'redonda', w: 'negros', peso: 2.5, punta: .8}],
  ['SUV compacta alemana', 'suv', {L: 4.43, W: 1.81, H: 1.69, b: 2.604, r: .355, yc: 1.07, yn: .87, yt: 1.11, rr: .55, c: .5, f: 'rect', p: [.5, .19, 2, 'marco'], t: 'cuadro', w: 'cinco', x: 'barras', peso: 2.5}],
  ['SUV cuadrada de caja', 'suv', {L: 4.24, W: 1.8, H: 1.71, b: 2.57, r: .36, cl: .26, yc: 1.12, yn: .98, yt: 1.13, pr: .8, rr: .25, kc: 5, c: .95, f: 'redondo', p: [.5,.16,3], t: 'cuadro', w: 'cinco', d: N, x: 'barras', peso: 1.5}],
  ['Todo terreno de techo recto', 'suv', {L: 4.6, W: 1.87, H: 1.84, b: 2.94, vd: .7, r: .4, cl: .32, yc: 1.2, yn: 1.08, yt: 1.18, pr: .5, rr: .12, kc: 6, c: 1, cab: .45, f: 'redondo', p: [.46, .2, 3], t: 'cuadro', w: 'negros', d: N, x: 'refaccion', peso: 1.2}],
  ['SUV de los noventa', 'suv', {L: 4.45, W: 1.75, H: 1.72, b: 2.65, r: .36, cl: .27, yc: 1.09, yn: .95, yt: 1.1, pr: .95, rr: .35, kc: 5, c: .95, f: 'rect', p: [.5, .2, 5], t: 'cuadro', w: 'cinco', d: N, x: 'barras moldura', peso: 1.2}],
  ['SUV de siete plazas', 'suv', {L: 4.9, W: 1.925, H: 1.74, b: 2.79, vd: .92, r: .375, yc: 1.11, yn: .9, yt: 1.13, rr: .5, c: .4, f: 'delgado', p: [.5, .32, 4, 'marco'], t: 'delgada', w: 'multi', x: 'tres barras', peso: 1.8}],
  ['SUV grande americana', 'suv', {L: 5.18, W: 2.04, H: 1.89, b: 2.946, vd: 1.0, r: .41, cl: .28, yc: 1.24, yn: 1.08, yt: 1.24, pr: 1.1, rr: .25, kc: 4, c: .8, f: 'alto', p: [.56, .4, 3, 'marco'], t: 'vertical', w: 'multi', x: 'tres barras', peso: 1.2}],
  ['SUV de lujo cupé', 'suv', {L: 4.75, W: 1.918, H: 1.62, b: 2.86, vd: .86, r: .385, yc: 1.09, yn: .89, yt: 1.16, pr: 1.7, rr: 1.5, cab: .4, c: .2, f: 'delgado', p: [.44, .32, 0, 'vertical'], t: 'barra', w: 'negros', peso: .9}],
  ['SUV eléctrica lisa', 'suv', {L: 4.75, W: 1.92, H: 1.62, b: 2.89, vd: .8, r: .37, cl: .19, yc: 1.05, yn: .82, yt: 1.11, pr: 1.95, rr: 1.15, cab: 0, c: 0, f: 'delgado', p: [.4, .02, 0, 'lisa'], t: 'barra', w: 'multi', peso: 1.2}],
  ['SUV chica económica', 'suv', {L: 3.99, W: 1.758, H: 1.575, b: 2.5, vd: .78, r: .33, cl: .21, yc: 1.04, yn: .86, yt: 1.08, rr: .5, c: .35, f: 'almendra', p: [.42, .22, 1, 'marco'], t: 'ce', w: 'negros', x: 'barras techo', peso: 2.5}],
  // Vagonetas y cupés
  ['Vagoneta cuadrada', 'vagon', {L: 4.374, W: 1.64, H: 1.405, b: 2.43, vd: .84, r: .285, yc: .91, yn: .76, yt: .95, pr: 1.05, rr: .35, kc: 4, c: .95, f: 'rect', p: [.52, .13, 2], t: 'vertical', w: 'acero', d: N, x: 'moldura', peso: .6}],
  ['Vagoneta europea', 'vagon', {L: 4.56, W: 1.78, H: 1.5, b: 2.58, yc: .98, yn: .76, yt: 1.04, rr: .7, c: .35, f: 'rect', p: [.5, .11, 2], t: 'cuadro', w: 'cinco', x: 'barras', peso: .6}],
  ['Vagoneta alta', 'vagon', {L: 4.35, W: 1.775, H: 1.55, b: 2.6, yc: 1.0, yn: .78, yt: 1.04, pr: 1.6, rr: .3, cab: .02, c: .3, f: 'almendra', p: [.4, .13, 2], t: 'alta', w: 'tapon', x: 'barras', peso: .8}],
  ['Cupé clásico americano', 'cupe', {L: 5.02, W: 1.923, H: 1.448, b: 2.946, vd: .95, r: .35, yc: 1.02, yn: .86, yt: 1.07, pr: 1.5, rr: 1.9, cab: .52, kc: 3.4, c: .6, f: 'doble', p: [.5, .18, 0, 'panal'], t: 'vertical2', w: 'negros', peso: .9}],
  ['Cupé japonés', 'cupe', {L: 4.3, W: 1.69, H: 1.385, b: 2.535, yc: .9, yn: .66, yt: .96, c: .4, f: 'cuadro', p: [.4, .1, 0, 'panal'], t: 'cuadro', w: 'cinco', x: 'aleron', peso: .8}],
  ['Cupé cuadrado ochentero', 'cupe', {L: 4.5, W: 1.74, H: 1.33, b: 2.55, yc: .9, yn: .78, yt: .93, pr: 1.1, rr: 1.3, cola: .56, kc: 4.5, c: .95, f: 'rect', p: [.36, .1, 2], t: 'ancha', w: 'cinco', d: N, peso: .5}],
  ['Deportivo pequeño', 'cupe', {L: 4.0, W: 1.72, H: 1.25, b: 2.33, vd: .82, r: .32, cl: .14, yc: .86, yn: .64, yt: .92, pr: 1.6, rr: 1.2, cab: .5, cola: .6, c: .05, f: 'delgado', p: [.36, .08, 0, 'panal'], t: 'redonda', w: 'negros', peso: .4}],
  // Familiares
  ['Minivan americana', 'minivan', {L: 5.143, W: 1.99, H: 1.77, b: 3.078, c: .25, f: 'almendra', p: [.36, .2, 2, 'marco'], t: 'alta', w: 'cinco', x: 'barras', peso: .8}],
  ['Minivan japonesa', 'minivan', {L: 5.15, W: 2.01, H: 1.75, b: 3.0, yn: .78, c: .2, f: 'delgado', p: [.5, .26, 3], t: 'ele', w: 'multi', peso: .8}],
  ['Minivan de los noventa', 'minivan', {L: 4.53, W: 1.83, H: 1.67, b: 2.85, yn: .82, kc: 3, pr: 1.4, c: .6, f: 'rect', p: [.4, .13, 3], t: 'vertical', w: 'tapon', d: N, x: 'moldura', peso: .7, vd: .85}],
  ['Monovolumen compacto', 'minivan', {L: 4.27, W: 1.81, H: 1.62, b: 2.685, vd: .78, r: .315, yc: 1.03, yn: .78, pr: 1.7, cab: -.08, c: .2, f: 'cuadro', p: [.4, .16, 2], t: 'alta', w: 'tapon', x: 'barras', peso: 1.4}],
  ['Monovolumen económico', 'minivan', {L: 4.395, W: 1.73, H: 1.7, b: 2.74, vd: .8, r: .315, cl: .2, yc: 1.03, yn: .82, pr: 1.5, cab: .04, c: .3, f: 'rasgado', p: [.52, .22, 2, 'marco'], t: 'ele', w: 'cinco', peso: 1.6}],
  // Pickups
  ['Pickup japonesa doble cabina', 'pickup', {L: 5.26, W: 1.85, H: 1.81, b: 3.15, c: .35, f: 'cuadro', p: [.42, .28, 2, 'marco'], t: 'vertical', w: 'cinco', peso: 3}],
  ['Pickup de trabajo cabina sencilla', 'pickup', {L: 5.0, W: 1.69, H: 1.62, b: 2.95, r: .33, cl: .23, yc: 1.02, yn: .86, yt: 1.02, pr: .95, kc: 4.5, c: .9, f: 'rect', p: [.5, .15, 3], t: 'vertical', w: 'acero', d: N, x: 'sencilla', peso: 3}],
  ['Pickup de trabajo doble cabina', 'pickup', {L: 5.1, W: 1.76, H: 1.77, b: 3.0, r: .34, cl: .25, yc: 1.05, yn: .88, yt: 1.06, pr: 1.05, kc: 4, c: .7, f: 'cuadro', p: [.44, .2, 2, 'marco'], t: 'vertical', w: 'acero', d: K, peso: 2.5}],
  ['Pickup chica italiana', 'pickup', {L: 4.45, W: 1.66, H: 1.58, b: 2.72, vd: .82, r: .3, cl: .19, yc: 1.0, yn: .78, yt: 1.03, pr: 1.45, kc: 2.4, c: .3, f: 'almendra', p: [.42, .16, 1], t: 'vertical', w: 'tapon', x: 'sencilla', peso: 1.6}],
  ['Pickup urbana', 'pickup', {L: 5.072, W: 1.84, H: 1.75, b: 3.076, cl: .26, yc: 1.12, yn: .95, yt: 1.14, kc: 4, c: .6, f: 'cuadro', p: [.52, .24, 1, 'panal'], t: 'vertical', w: 'negros', peso: 1.2}],
  ['Pickup americana grande', 'pickup', {L: 5.89, W: 2.03, H: 1.95, b: 3.68, vd: 1.0, r: .41, cl: .33, yc: 1.27, yn: 1.12, yt: 1.29, kc: 4.5, c: .7, f: 'alto', p: [.56, .4, 2, 'marco'], t: 'vertical', w: 'multi', d: K, peso: 1.8}],
  ['Pickup americana negra', 'pickup', {L: 5.85, W: 2.06, H: 1.97, b: 3.67, vd: 1.0, r: .41, cl: .33, yc: 1.25, yn: 1.08, yt: 1.27, kc: 4, c: .6, f: 'delgado', p: [.6, .42, 0, 'panal'], t: 'vertical', w: 'negros', d: N, peso: 1.4}],
  ['Pickup americana de los noventa', 'pickup', {L: 5.4, W: 1.96, H: 1.8, b: 3.35, r: .38, cl: .29, yc: 1.16, yn: 1.02, yt: 1.16, pr: 1.0, kc: 5, c: .95, f: 'doble', p: [.46, .24, 2, 'marco'], t: 'vertical', w: 'multi', d: K, x: 'sencilla', peso: 1.5}],
  ['Pickup mediana americana', 'pickup', {L: 5.4, W: 1.89, H: 1.8, b: 3.26, yc: 1.16, yn: 1.0, yt: 1.18, c: .45, f: 'delgado', p: [.48, .3, 1, 'partida'], t: 'vertical', w: 'cinco', peso: 1.3}],
  // Vans
  ['Van de pasajeros recta', 'van', {L: 4.7, W: 1.69, H: 1.98, b: 2.415, vd: 1.05, yn: .84, pr: .7, cab: -.86, kc: 3.5, c: .75, f: 'cuadro', p: [.46, .14, 2], t: 'vertical', w: 'tapon', peso: 1.6}],
  ['Van de pasajeros larga', 'van', {L: 5.38, W: 1.88, H: 2.285, b: 3.1, vd: 1.05, r: .345, yc: 1.1, yn: .84, cab: -.7, c: .55, f: 'almendra', p: [.44, .2, 2], t: 'vertical', w: 'tapon', peso: 1.3}],
  ['Van europea de carga', 'van', {L: 5.3, W: 1.993, H: 2.44, b: 3.25, vd: 1.0, r: .35, yc: 1.14, yn: .86, pr: 1.0, cab: -.42, c: .45, f: 'gota', p: [.44, .22, 1], t: 'vertical', w: 'acero', d: N, x: 'carga', peso: .9}],
  ['Furgoneta chica de reparto', 'van', {L: 4.4, W: 1.81, H: 1.82, b: 2.7, vd: .88, r: .315, yc: 1.05, yn: .82, pr: 1.25, cab: .0, c: .35, f: 'cuadro', p: [.42, .16, 2], t: 'vertical', w: 'acero', d: N, x: 'carga', peso: 1.2}],
  // Segunda tanda: [nombre, clase, [largo, ancho, alto, entre ejes], cambios]; lo demás sale de la clase, a escala.
  ['Sedán económico alemán 2015', 'sedan', [4.384, 1.699, 1.466, 2.552], {c: .45, f: 'cuadro', p: [.48,.11,2], t: 'cuadro', w: 'tapon', peso: 5}],
  ['Sedán económico alemán 2020', 'sedan', [4.482, 1.751, 1.472, 2.651], {c: .4, f: 'delgado', p: [.5,.13,2,'marco'], t: 'ele', w: 'cinco', rr: 1.9, peso: 3}],
  ['Sedán alemán grande 2012', 'sedan', [4.868, 1.835, 1.487, 2.803], {c: .5, f: 'rect', p: [.5,.13,4,'marco'], t: 'cuadro', w: 'multi', cola: .6, peso: 1.6}],
  ['Sedán alemán cuadrado de los ochenta', 'sedan', [4.385, 1.68, 1.41, 2.475], {c: .95, kc: 4.5, yn: .8, yt: .99, pr: 1.05, rr: .95, cola: .68, f: 'redondo', p: [.52,.13,4], t: 'ancha', w: 'acero', d: N, x: 'moldura', peso: 1.6}],
  ['Sedán chico europeo 2000', 'sedan', [4.2, 1.64, 1.42, 2.44], {c: .5, f: 'cuadro', p: [.42,.1,2], t: 'cuadro', w: 'tapon', d: N, peso: 2}],
  ['Sedán cuadrado con cajuela alta', 'sedan', [4.19, 1.61, 1.41, 2.4], {c: 1, kc: 6, yn: .82, yt: 1.0, pr: .9, rr: .85, cola: .66, f: 'rect', p: [.46,.13,4], t: 'cuadro', w: 'acero', d: K, peso: 1}],
  ['Sedán chico franco japonés', 'sedan', [4.15, 1.639, 1.437, 2.473], {c: .3, yt: 1.04, cola: .5, f: 'gota', p: [.36,.12,2,'marco'], t: 'triangulo', w: 'tapon', peso: 3}],
  ['Sedán chico de techo alto', 'sedan', [4.25, 1.74, 1.525, 2.63], {c: .65, yn: .8, f: 'cuadro', p: [.38,.14,2,'marco'], t: 'vertical2', w: 'tapon', cola: .54, peso: 2}],
  ['Sedán compacto de techo alto', 'sedan', [4.458, 1.695, 1.535, 2.6], {c: .3, yc: 1.0, pr: 1.75, cab: .1, f: 'cuadro', p: [.42,.14,2], t: 'vertical2', w: 'cinco', cola: .5, peso: 3.5}],
  ['Sedán familiar japonés cromado', 'sedan', [4.863, 1.829, 1.471, 2.776], {c: .2, f: 'rasgado', p: [.42,.2,2,'marco'], t: 'delgada', w: 'multi', rr: 1.9, peso: 1.6}],
  ['Sedán japonés deportivo grande', 'sedan', [4.841, 1.86, 1.468, 2.776], {c: .15, yc: 1.0, f: 'gota', p: [.4,.2,2], t: 'gota', w: 'cinco', rr: 1.9, cola: .4, peso: .8}],
  ['Sedán cuadrado de fines de los ochenta', 'sedan', [4.255, 1.64, 1.38, 2.43], {c: 1, kc: 5, yn: .78, yt: .95, pr: .95, rr: .9, cola: .68, f: 'rect', p: [.46,.12,4], t: 'ancha', w: 'acero', d: N, x: 'moldura', peso: 1.8}],
  ['Sedán subcompacto 2019', 'sedan', [4.3, 1.735, 1.504, 2.5], {c: .3, f: 'rasgado', p: [.46,.24,1,'partida'], t: 'cuadro', w: 'cinco', peso: 3}],
  ['Sedán subcompacto 2021', 'sedan', [4.474, 1.73, 1.471, 2.6], {c: .3, f: 'rasgado', p: [.54,.2,3,'panal'], t: 'delgada', w: 'negros', rr: 2.1, cola: .36, peso: 4}],
  ['Sedán citadino 2018', 'sedan', [3.995, 1.597, 1.52, 2.375], {c: .25, cola: .42, f: 'gota', p: [.48,.24,1,'partida'], t: 'cuadro', w: 'tapon', peso: 3}],
  ['Sedán alemán americano 2003', 'sedan', [4.252, 1.709, 1.425, 2.61], {c: .5, f: 'cuadro', p: [.42,.1,1], t: 'triangulo', w: 'cinco', cola: .48, peso: 2}],
  ['Sedán chico americano 2004', 'sedan', [4.18, 1.646, 1.432, 2.491], {c: .4, f: 'cuadro', p: [.44,.13,1,'partida'], t: 'vertical2', w: 'tapon', cola: .5, peso: 2}],
  ['Sedán americano familiar 2016', 'sedan', [4.922, 1.855, 1.465, 2.83], {c: .2, f: 'delgado', p: [.52,.25,1,'partida'], t: 'delgada', w: 'multi', rr: 2.2, cola: .36, peso: 1}],
  ['Sedán americano de los noventa', 'sedan', [4.595, 1.727, 1.39, 2.644], {c: .45, yn: .66, f: 'rasgado', p: [.4,.05,0,'lisa'], t: 'ancha', w: 'tapon', pr: 1.7, x: 'moldura', peso: 2.2}],
  ['Sedán compacto 2018', 'sedan', [4.544, 1.779, 1.467, 2.6], {c: .3, f: 'rasgado', p: [.48,.25,1,'partida'], t: 'ce', w: 'cinco', peso: 2.2}],
  ['Sedán chico americano 2002', 'sedan', [4.14, 1.634, 1.42, 2.486], {c: .4, f: 'almendra', p: [.3,.12,2,'marco'], t: 'vertical2', w: 'tapon', cola: .48, peso: 2}],
  ['Sedán chico americano 2012', 'sedan', [4.41, 1.722, 1.47, 2.489], {c: .2, f: 'gota', p: [.5,.09,1], t: 'triangulo', w: 'cinco', pr: 1.8, rr: 1.9, cola: .36, peso: 2.4}],
  ['Sedán americano elegante', 'sedan', [4.872, 1.852, 1.476, 2.85], {c: .2, f: 'delgado', p: [.38,.24,4,'marco'], t: 'delgada', w: 'multi', rr: 2.2, cola: .34, peso: 1.3}],
  ['Sedán compacto ovalado', 'sedan', [4.44, 1.7, 1.36, 2.5], {c: .15, yn: .64, f: 'gota', p: [.26,.07,0,'lisa'], t: 'gota', w: 'tapon', peso: 1.4}],
  ['Sedán americano ochentero', 'sedan', [4.5, 1.735, 1.34, 2.537], {c: .75, yn: .72, pr: 1.3, rr: 1.3, f: 'rect', p: [.36,.1,3,'marco'], t: 'ancha', w: 'multi', d: K, x: 'moldura', peso: .9}],
  ['Sedán americano de lujo largo', 'sedan', [5.38, 1.98, 1.44, 2.91], {c: .75, yn: .8, yt: .98, vd: 1.05, pr: 1.3, rr: 1.3, cola: 1.0, f: 'rect', p: [.38,.16,0,'vertical'], t: 'ancha', w: 'multi', d: K, peso: .7}],
  ['Sedán japonés bajo de los noventa', 'sedan', [4.45, 1.705, 1.39, 2.62], {c: .35, yn: .66, yc: .89, f: 'rasgado', p: [.34,.07,1], t: 'triangulo', w: 'tapon', pr: 1.65, peso: 2}],
  ['Sedán japonés de cofre corto', 'sedan', [4.435, 1.715, 1.44, 2.62], {c: .3, yn: .7, pr: 1.75, cab: .1, f: 'cuadro', p: [.34,.12,2,'marco'], t: 'triangulo', w: 'tapon', peso: 2}],
  ['Sedán japonés de cuña', 'sedan', [4.489, 1.752, 1.435, 2.7], {c: .15, yn: .68, yc: .95, pr: 2.1, cab: -.02, rr: 1.9, f: 'delgado', p: [.46,.09,1], t: 'gota', w: 'cinco', cola: .32, peso: 2.4}],
  ['Sedán japonés de caída larga', 'sedan', [4.63, 1.799, 1.416, 2.7], {c: .3, yn: .72, yt: 1.03, rr: 2.6, cola: .22, f: 'delgado', p: [.6,.12,1], t: 'ce', w: 'negros', peso: 2.4}],
  ['Sedán chico japonés 2015', 'sedan', [4.44, 1.695, 1.48, 2.6], {c: .3, f: 'rasgado', p: [.5,.14,1,'marco'], t: 'ele', w: 'cinco', pr: 1.8, peso: 2.6}],
  ['Sedán japonés clásico 2004', 'sedan', [4.53, 1.702, 1.475, 2.6], {c: .3, yc: .98, f: 'almendra', p: [.34,.14,2,'marco'], t: 'gota', w: 'tapon', pr: 1.7, peso: 2.4}],
  ['Sedán japonés confiable 2015', 'sedan', [4.62, 1.775, 1.46, 2.7], {c: .25, f: 'rasgado', p: [.58,.13,2,'marco'], t: 'delgada', w: 'cinco', peso: 2.4}],
  ['Sedán japonés híbrido 2020', 'sedan', [4.63, 1.78, 1.435, 2.7], {c: .2, f: 'delgado', p: [.62,.24,4], t: 'ele', w: 'multi', rr: 2.0, cola: .36, peso: 2}],
  ['Sedán chico japonés 2019', 'sedan', [4.425, 1.73, 1.475, 2.55], {c: .25, f: 'rasgado', p: [.64,.26,4], t: 'gota', w: 'cinco', peso: 2.4}],
  ['Híbrido de caída aerodinámica', 'sedan', [4.54, 1.76, 1.47, 2.7], {c: .15, yn: .68, yt: 1.08, pr: 2.0, cab: 0, rr: 3.0, cola: .06, f: 'partido', p: [.24,.05,0,'lisa'], t: 'vertical2', w: 'multi', peso: 1.6}],
  ['Sedán compacto de proa curva', 'sedan', [4.58, 1.795, 1.455, 2.7], {c: .05, punta: .75, f: 'rasgado', p: [.42,.24,2,'marco'], t: 'redonda', w: 'multi', rr: 2.0, cab: .3, cola: .36, peso: 2.6}],
  ['Sedán compacto deportivo 2006', 'sedan', [4.49, 1.755, 1.465, 2.64], {c: .15, f: 'gota', p: [.38,.1,1], t: 'redonda', w: 'cinco', cola: .4, peso: 2}],
  ['Sedán familiar de proa curva', 'sedan', [4.865, 1.84, 1.45, 2.83], {c: .05, punta: .78, f: 'rasgado', p: [.46,.26,3,'marco'], t: 'delgada', w: 'multi', rr: 2.2, cab: .36, cola: .36, peso: 1.1}],
  ['Sedán económico coreano 2008', 'sedan', [4.28, 1.695, 1.47, 2.5], {c: .25, f: 'almendra', p: [.36,.11,2,'marco'], t: 'triangulo', w: 'tapon', peso: 2.6}],
  ['Sedán económico angosto 2016', 'sedan', [4.245, 1.67, 1.51, 2.55], {c: .3, yt: 1.06, f: 'cuadro', p: [.44,.13,2,'marco'], t: 'vertical2', w: 'tapon', cola: .44, peso: 3}],
  ['Sedán citadino coreano', 'sedan', [3.995, 1.66, 1.51, 2.425], {c: .25, cola: .36, yt: 1.05, f: 'rasgado', p: [.54,.15,0,'panal'], t: 'triangulo', w: 'tapon', peso: 3.6}],
  ['Sedán coreano 2019', 'sedan', [4.64, 1.8, 1.44, 2.7], {c: .25, f: 'delgado', p: [.46,.12,0,'panal'], t: 'barra', w: 'negros', rr: 2.2, cola: .32, peso: 2}],
  ['Hatchback brasileño redondeado', 'hatch', [3.81, 1.62, 1.41, 2.39], {c: .35, f: 'almendra', p: [.38,.09,2], t: 'vertical2', w: 'acero', d: N, x: 'dos', peso: 3}],
  ['Citadino alto alemán', 'hatch', [3.805, 1.64, 1.545, 2.465], {c: .3, yc: 1.02, rr: .4, f: 'redondo2', p: [.4,.1,1], t: 'cuadro', w: 'tapon', peso: 2}],
  ['Citadino cuadrado alemán', 'hatch', [3.6, 1.64, 1.5, 2.42], {c: .5, vd: .62, rr: .3, yn: .84, f: 'cuadro', p: [.36,.04,0,'lisa'], t: 'vertical2', w: 'cinco', peso: 1.4}],
  ['Hatchback alemán de los noventa', 'hatch', [4.02, 1.695, 1.425, 2.475], {c: .7, kc: 3.6, yn: .79, f: 'cuadro', p: [.5,.11,3], t: 'cuadro', w: 'tapon', d: N, x: 'moldura', pilar: .5, peso: 2.5}],
  ['Hatchback cuadrado de los ochenta', 'hatch', [3.815, 1.61, 1.41, 2.4], {c: 1, kc: 6, yn: .82, pr: .9, rr: .75, f: 'redondo', p: [.56,.13,4], t: 'ancha', w: 'acero', d: K, pilar: .48, peso: 1.3}],
  ['Hatchback compacto de techo alto', 'hatch', [4.205, 1.695, 1.535, 2.6], {c: .25, yc: 1.0, pr: 1.75, cab: .1, rr: .55, f: 'cuadro', p: [.42,.14,2], t: 'alta', w: 'cinco', peso: 2.2}],
  ['Hatchback económico indio', 'hatch', [3.886, 1.695, 1.525, 2.491], {c: .3, f: 'rasgado', p: [.44,.2,4,'marco'], t: 'alta', w: 'cinco', peso: 2.2}],
  ['Citadino ovalado de los noventa', 'hatch', [3.62, 1.639, 1.39, 2.446], {c: .1, vd: .62, rr: .85, f: 'gota', p: [.24,.05,0,'lisa'], t: 'triangulo', w: 'tapon', d: N, x: 'dos', peso: 1.6}],
  ['Hatchback compacto americano', 'hatch', [4.358, 1.823, 1.484, 2.648], {c: .25, f: 'rasgado', p: [.4,.2,4,'marco'], t: 'gota', w: 'multi', rr: .85, peso: 1.7}],
  ['Citadino alto coreano', 'hatch', [3.495, 1.495, 1.5, 2.38], {c: .35, vd: .6, yn: .82, pr: 1.1, rr: .35, f: 'redondo2', p: [.28,.08,1,'marco'], t: 'vertical2', w: 'tapon', peso: 2.4}],
  ['Hatchback japonés de techo flotante', 'hatch', [3.85, 1.695, 1.51, 2.43], {c: .3, yc: 1.0, pr: 1.1, f: 'gota', p: [.46,.13,1], t: 'vertical2', w: 'cinco', peso: 2.4}],
  ['Citadino cruzado japonés', 'hatch', [3.7, 1.66, 1.595, 2.435], {c: .55, cl: .2, yc: 1.06, yn: .86, rr: .35, f: 'cuadro', p: [.62,.17,1,'marco'], t: 'vertical2', w: 'negros', faldon: true, x: 'barras', peso: 1.5}],
  ['Hatchback francés 2005', 'hatch', [3.812, 1.639, 1.417, 2.473], {c: .2, f: 'almendra', p: [.42,.1,1,'partida'], t: 'triangulo', w: 'tapon', pr: 1.7, peso: 1.6}],
  ['SUV compacta alemana 2021', 'suv', [4.465, 1.841, 1.636, 2.68], {c: .45, f: 'delgado', p: [.54,.2,3,'marco'], t: 'ele', w: 'multi', x: 'barras', peso: 2.5}],
  ['SUV alemana de tres filas', 'suv', [5.036, 1.979, 1.769, 2.979], {c: .65, yn: .95, f: 'rect', p: [.52,.24,3,'marco'], t: 'ele', w: 'multi', x: 'tres barras', peso: 1.2}],
  ['Crossover cupé brasileño', 'suv', [4.266, 1.757, 1.493, 2.566], {c: .35, yc: 1.0, yt: 1.06, rr: 1.5, cl: .21, f: 'delgado', p: [.5,.16,2,'marco'], t: 'barra', w: 'negros', peso: 1.6}],
  ['SUV alemana de lujo', 'suv', [4.754, 1.928, 1.726, 2.855], {c: .35, f: 'redondo2', p: [.44,.22,3,'marco'], t: 'cuadro', w: 'cinco', x: 'barras', peso: .9}],
  ['SUV japonesa curva', 'suv', [4.77, 1.88, 1.69, 2.825], {c: .05, punta: .75, rr: 1.1, f: 'gota', p: [.62,.16,3,'marco'], t: 'alta', w: 'cinco', peso: .8}],
  ['SUV japonesa familiar', 'suv', [5.008, 1.96, 1.768, 2.9], {c: .35, f: 'rasgado', p: [.44,.27,2,'marco'], t: 'ele', w: 'multi', x: 'tres barras', peso: 1}],
  ['SUV cuadrada japonesa', 'suv', [4.51, 1.765, 1.675, 2.625], {c: .8, kc: 4, yn: .92, pr: 1.05, rr: .3, f: 'cuadro', p: [.44,.17,2,'marco'], t: 'alta', w: 'cinco', x: 'barras', peso: 1.8}],
  ['Crossover económico 2022', 'suv', [4.22, 1.74, 1.615, 2.55], {c: .4, f: 'partido', p: [.5,.26,3,'panal'], t: 'ele', w: 'negros', x: 'barras', peso: 2.2}],
  ['SUV americana 2009', 'suv', [4.576, 1.849, 1.704, 2.707], {c: .25, f: 'gota', p: [.44,.24,1,'partida'], t: 'vertical2', w: 'cinco', x: 'barras', peso: 1.6}],
  ['SUV americana compacta 2018', 'suv', [4.652, 1.843, 1.661, 2.725], {c: .25, f: 'delgado', p: [.5,.28,1,'partida'], t: 'ce', w: 'multi', rr: .9, x: 'barras', peso: 1.5}],
  ['SUV americana extralarga', 'suv', [5.7, 2.045, 1.89, 3.302], {c: .85, kc: 4.5, yc: 1.24, yn: 1.09, yt: 1.24, pr: 1.1, rr: .22, f: 'alto', p: [.54,.36,1,'partida'], t: 'vertical', w: 'multi', x: 'tres barras', peso: 1}],
  ['SUV americana de los noventa', 'suv', [4.65, 1.72, 1.64, 2.718], {c: .85, kc: 5, yn: .92, pr: 1.0, rr: .4, f: 'rect', p: [.46,.18,1,'partida'], t: 'vertical2', w: 'cinco', d: N, x: 'barras moldura', peso: 1.1}],
  ['SUV compacta americana 2014', 'suv', [4.524, 1.839, 1.684, 2.69], {c: .3, f: 'rasgado', p: [.44,.24,3,'marco'], t: 'ele', w: 'cinco', x: 'barras', peso: 1.6}],
  ['SUV compacta americana 2003', 'suv', [4.442, 1.79, 1.73, 2.62], {c: .8, kc: 4, yn: .94, pr: 1.1, rr: .3, f: 'cuadro', p: [.42,.16,2], t: 'vertical2', w: 'cinco', d: N, x: 'barras', peso: 1.6}],
  ['SUV americana de tres filas', 'suv', [5.006, 2.004, 1.803, 2.86], {c: .45, f: 'rect', p: [.5,.28,3,'marco'], t: 'ele', w: 'multi', x: 'tres barras', flotante: true, peso: 1.2}],
  ['SUV americana clásica', 'suv', [4.788, 1.783, 1.71, 2.832], {c: .75, kc: 4, yn: .94, pr: 1.2, rr: .35, f: 'cuadro', p: [.38,.16,2,'marco'], t: 'vertical2', w: 'cinco', d: N, x: 'barras moldura', peso: 1.2}],
  ['SUV americana ancha', 'suv', [4.717, 1.93, 1.702, 2.824], {c: .3, f: 'cuadro', p: [.52,.24,4,'marco'], t: 'cuadro', w: 'cinco', rr: .9, peso: .9}],
  ['SUV recta de aventura', 'suv', [4.387, 1.887, 1.785, 2.67], {c: .9, kc: 5, yn: 1.0, pr: .95, rr: .22, f: 'redondo', p: [.62,.18,2], t: 'vertical2', w: 'negros', x: 'barras techo', peso: 1}],
  ['Crossover japonés de cinco puertas', 'suv', [4.294, 1.772, 1.605, 2.61], {c: .2, f: 'rasgado', p: [.5,.16,1,'marco'], t: 'ele', w: 'multi', rr: 1.1, x: 'barras', peso: 2.2}],
  ['Crossover familiar de tres filas', 'suv', [4.456, 1.744, 1.655, 2.66], {c: .35, f: 'rasgado', p: [.5,.2,2,'marco'], t: 'ele', w: 'cinco', x: 'tres barras', peso: 1.5}],
  ['SUV japonesa de los noventa', 'suv', [4.47, 1.75, 1.69, 2.62], {c: .75, kc: 3.6, yn: .88, pr: 1.15, rr: .25, f: 'cuadro', p: [.4,.13,2], t: 'alta', w: 'cinco', d: N, x: 'barras refaccion', peso: 1.4}],
  ['SUV japonesa 2018', 'suv', [4.587, 1.855, 1.685, 2.66], {c: .3, f: 'delgado', p: [.52,.22,1,'marco'], t: 'alta', w: 'multi', x: 'barras', peso: 2}],
  ['SUV japonesa grande', 'suv', [4.94, 1.995, 1.773, 2.82], {c: .4, f: 'delgado', p: [.5,.24,1,'marco'], t: 'ele', w: 'multi', x: 'tres barras', peso: .9}],
  ['Crossover japonés de diamante', 'suv', [4.36, 1.795, 1.565, 2.64], {c: .1, yt: 1.1, rr: 1.4, f: 'delgado', p: [.44,.08,1], t: 'gota', w: 'negros', x: 'techo', peso: 1}],
  ['Crossover japonés híbrido', 'suv', [4.46, 1.825, 1.62, 2.64], {c: .35, f: 'delgado', p: [.46,.26,3,'panal'], t: 'delgada', w: 'multi', x: 'barras', peso: 2}],
  ['Crossover bajo de proa curva', 'suv', [4.275, 1.765, 1.545, 2.57], {c: .1, yn: .83, rr: 1.0, cab: .32, f: 'delgado', p: [.44,.24,4], t: 'redonda', w: 'negros', flotante: true, peso: 1.7}],
  ['Crossover curvo 2020', 'suv', [4.395, 1.795, 1.54, 2.655], {c: .05, yn: .82, rr: 1.2, cab: .36, f: 'delgado', p: [.42,.26,0,'panal'], t: 'redonda', w: 'multi', faldon: true, peso: 1.8}],
  ['SUV coreana compacta', 'suv', [4.475, 1.85, 1.65, 2.67], {c: .3, f: 'delgado', p: [.42,.28,3,'marco'], t: 'delgada', w: 'multi', x: 'barras', peso: 1.6}],
  ['SUV coreana redondeada', 'suv', [4.48, 1.855, 1.64, 2.67], {c: .1, punta: .72, yn: .9, f: 'gota', p: [.4,.2,0,'panal'], t: 'barra', w: 'cinco', x: 'barras', peso: 1.6}],
  ['Crossover cuadrado coreano', 'suv', [4.14, 1.8, 1.6, 2.57], {c: .6, kc: 3.4, cl: .18, yn: .88, pr: .95, rr: .25, f: 'cuadro', p: [.4,.06,0,'panal'], t: 'alta', w: 'negros', faldon: false, peso: 1.3}],
  ['Todoterreno chico cuadrado', 'suv', [3.48, 1.645, 1.72, 2.25], {c: 1, kc: 7, vd: .6, yc: 1.13, yn: 1.02, yt: 1.13, pr: .45, rr: .1, cab: .3, r: .345, f: 'redondo', p: [.44,.16,3], t: 'cuadro', w: 'negros', d: N, x: 'dos refaccion', peso: 1}],
  ['SUV francesa robusta', 'suv', [4.315, 1.822, 1.69, 2.673], {c: .6, kc: 3, yn: .92, rr: .5, f: 'cuadro', p: [.42,.18,2,'marco'], t: 'vertical2', w: 'cinco', x: 'barras', peso: 1.6}],
  ['Escarabajo clásico', 'cupe', [4.079, 1.539, 1.5, 2.4], {c: .05, punta: .8, colaCurva: .75, vd: .74, yc: .99, yn: .66, yt: .95, baja: .3, kc: 1.8, pr: .42, rr: 1.05, cab: .3, cola: .52, r: .32, cl: .2, tumba: .25, techoCae: .1, f: 'redondo', p: [.2,.03,0,'lisa'], t: 'vertical2', w: 'tapon', d: K, niebla: false, pilar: .34, salpicaderas: true, peso: 3.5}],
  ['Escarabajo moderno', 'cupe', [4.081, 1.724, 1.498, 2.508], {c: .05, punta: .8, colaCurva: .7, vd: .78, yc: 1.02, yn: .7, yt: 1.0, baja: .22, kc: 1.8, pr: 1.15, rr: 1.0, cab: .12, cola: .42, techoCae: .1, f: 'redondo', p: [.2,.03,0,'lisa'], t: 'redonda', w: 'cinco', pilar: .34, salpicaderas: true, peso: 1.4}],
  ['Cupé americano musculoso', 'cupe', [4.836, 1.918, 1.376, 2.852], {c: .35, yc: 1.0, yn: .8, yt: 1.04, pr: 1.6, rr: 2.0, cab: .5, r: .365, f: 'delgado', p: [.62,.16,0,'panal'], t: 'redonda2', w: 'negros', peso: .6}],
  ['Cupé americano reciente', 'cupe', [4.784, 1.916, 1.381, 2.72], {c: .25, yn: .78, yt: 1.02, rr: 2.4, cab: .5, cola: .3, r: .36, f: 'delgado', p: [.44,.2,0,'panal'], t: 'vertical2', w: 'negros', peso: .8}],
  ['Monovolumen chico', 'minivan', [4.042, 1.694, 1.624, 2.63], {c: .25, vd: .72, f: 'cuadro', p: [.44,.13,1,'partida'], t: 'alta', w: 'tapon', rr: .35, peso: 1.4}],
  ['Monovolumen de siete asientos', 'minivan', [4.317, 1.742, 1.65, 2.694], {c: .4, vd: .8, f: 'cuadro', p: [.42,.1,1], t: 'vertical', w: 'cinco', x: 'barras', peso: 1}],
  ['Monovolumen económico angosto', 'minivan', [4.14, 1.66, 1.695, 2.655], {c: .5, vd: .72, yn: .86, pr: 1.2, cab: .02, f: 'cuadro', p: [.42,.14,2,'marco'], t: 'vertical', w: 'tapon', peso: 2.4}],
  ['Minivan japonesa 2012', 'minivan', [5.085, 1.985, 1.77, 3.03], {c: .3, f: 'cuadro', p: [.4,.16,2,'marco'], t: 'vertical2', w: 'multi', x: 'barras', peso: 1.2}],
  ['Pickup chica alemana', 'pickup', [4.49, 1.713, 1.53, 2.753], {c: .45, r: .31, cl: .19, yc: .98, yn: .76, yt: 1.0, pr: 1.45, f: 'cuadro', p: [.46,.11,2], t: 'vertical', w: 'tapon', x: 'sencilla', peso: 2}],
  ['Pickup alemana doble cabina', 'pickup', [5.254, 1.95, 1.834, 3.095], {c: .6, f: 'rect', p: [.52,.17,2,'marco'], t: 'vertical', w: 'cinco', peso: 1}],
  ['Pickup japonesa de los dosmil', 'pickup', [5.0, 1.825, 1.715, 2.95], {c: .6, f: 'cuadro', p: [.4,.2,2,'marco'], t: 'vertical', w: 'cinco', d: K, x: 'moldura', peso: 1.8}],
  ['Pickup chica americana', 'pickup', [4.459, 1.646, 1.5, 2.714], {c: .4, r: .3, cl: .19, yc: .96, yn: .74, yt: 1.0, pr: 1.45, f: 'cuadro', p: [.42,.13,1,'partida'], t: 'vertical', w: 'tapon', x: 'sencilla', peso: 2.4}],
  ['Pickup americana 2020', 'pickup', [5.885, 2.063, 1.95, 3.745], {c: .55, kc: 4, f: 'partido', p: [.56,.36,2,'marco'], t: 'vertical', w: 'multi', d: K, peso: 1.2}],
  ['Pickup compacta de los noventa', 'pickup', [4.95, 1.725, 1.6, 2.9], {c: .7, yc: 1.02, yn: .88, yt: 1.04, f: 'rect', p: [.46,.18,1,'partida'], t: 'vertical', w: 'cinco', d: N, x: 'sencilla', peso: 1.4}],
  ['Pickup mediana doble cabina', 'pickup', [5.351, 1.85, 1.815, 3.22], {c: .45, f: 'cuadro', p: [.44,.28,3,'marco'], t: 'vertical', w: 'cinco', peso: 1.6}],
  ['Pickup chica europea', 'pickup', [4.457, 1.7, 1.49, 2.83], {c: .35, r: .295, cl: .18, yc: .95, yn: .72, yt: 1.02, pr: 1.5, f: 'gota', p: [.3,.08,1], t: 'vertical', w: 'acero', d: N, x: 'sencilla', peso: 1.4}],
  ['Pickup americana redondeada', 'pickup', [5.6, 2.0, 1.85, 3.52], {c: .3, yn: .98, f: 'cuadro', p: [.44,.26,3,'marco'], t: 'vertical', w: 'cinco', d: K, x: 'sencilla', peso: 1.3}],
  ['Pickup japonesa de trabajo 2017', 'pickup', [5.33, 1.855, 1.815, 3.085], {c: .4, f: 'delgado', p: [.46,.26,2,'marco'], t: 'vertical', w: 'cinco', peso: 2.4}],
  ['Pickup japonesa de aventura', 'pickup', [5.392, 1.9, 1.793, 3.236], {c: .5, yn: 1.0, f: 'cuadro', p: [.5,.3,3,'panal'], t: 'vertical', w: 'negros', peso: 1.4}],
  ['Furgoneta clásica de los setenta', 'van', [4.505, 1.72, 1.96, 2.4], {c: .35, vd: 1.05, cab: -.94, yc: 1.22, yn: 1.12, yt: 1.2, kc: 1.3, pr: .32, rr: .12, punta: .45, r: .33, f: 'redondo', p: [.2,.03,0,'lisa'], t: 'vertical', w: 'acero', d: K, niebla: false, peso: 1.8}],
  ['Van alemana de los noventa', 'van', [4.789, 1.84, 1.94, 2.92], {c: .7, vd: .88, cab: -.42, yn: .9, f: 'cuadro', p: [.46,.13,3], t: 'vertical', w: 'tapon', d: N, peso: 1.2}],
  ['Van alemana recta', 'van', [4.89, 1.904, 1.97, 3.0], {c: .55, vd: .9, cab: -.4, yn: .94, f: 'rect', p: [.5,.14,2], t: 'vertical', w: 'cinco', peso: 1}],
  ['Van americana de techo alto', 'van', [5.531, 2.059, 2.5, 3.3], {c: .45, vd: 1.0, cab: -.45, yc: 1.18, yn: .9, yt: 1.18, pr: .95, f: 'gota', p: [.4,.22,3], t: 'vertical', w: 'acero', d: N, peso: 1}],
  ['Van americana de cofre largo', 'van', [5.45, 2.015, 2.08, 3.505], {c: .75, vd: .78, cab: .02, yc: 1.2, yn: 1.06, yt: 1.18, pr: .75, kc: 4, f: 'rect', p: [.44,.2,3,'marco'], t: 'vertical', w: 'multi', d: K, peso: .8}],
];

const r3 = v => +v.toFixed(3);
/** Convierte los números de un diseño en contorno, cabina, puertas y ejes. */
function construir([nombre, clase, ...resto], n) {
  const cambios = resto.at(-1), k = CLASES[clase], base = {...k, c: .3};
  if (resto.length > 1) { const [L, W, H, b] = resto[0], h = H / k.H, v = (L - b) / (k.L - k.b); Object.assign(base, {L, W, H, b, vd: k.vd * v, cola: k.cola * v, r: k.r * (L / k.L) ** .6, yc: k.yc * h, yn: k.yn * h, yt: k.yt * h}); }
  const o = {...base, ...cambios}, x = new Set((o.x || '').split(' ').filter(Boolean)), M = o.L / 2, eD = M - o.vd, eT = eD - o.b, arco = o.r * 1.17, dos = o.dos || x.has('dos'), sencilla = x.has('sencilla'), pick = clase === 'pickup';
  const cp = eD - o.cab, cf = cp - (o.H - o.yc) * o.pr;
  const caja1 = -M + .13, cb = pick ? (sencilla ? cf - 1.12 : cf - 1.62) - (o.H - o.yt) * o.rr : -M + o.cola, ct = Math.min(cb + (o.H - o.yt) * o.rr, cf - .5);
  const baja = t => o.yc - (o.yc - o.yn) * t ** o.kc, larg = M - cp, frente = [.3, .55, .76, .9, .97].map(t => [cp + larg * t, baja(t)]), cinta = o.yt + (o.yc - o.yt) * .5;
  const cola = o.baja ? [[-M, o.yt - o.baja], [-M + .12, o.yt - o.baja * .55], [-M + .28, o.yt - o.baja * .18], [-M + .46, o.yt]] : clase === 'sedan' || clase === 'cupe' ? [[-M, o.yt - .15 + .06 * o.c], [-M + .05, o.yt - .035 + .02 * o.c], [-M + .16, o.yt]] : [[-M, o.yt - .1], [-M + .04, o.yt]];
  const medio = pick ? [[cb - .05, o.yt], [cb + .06, o.yt - .02]] : cb > -M + .3 ? [[cb, o.yt + .01]] : [];
  const perfil = [...cola, ...medio, [(cb + cp) / 2, cinta], [cp, o.yc], ...frente, [M, o.yn]].map(p => p.map(r3)).sort((a, b) => a[0] - b[0]);
  const zf = Math.min(cp - .28, eD - arco - .05), piso = zf - (o.b > 2.8 ? 1.06 : .98); let puertas, postes;
  if (x.has('carga')) { puertas = [zf - .95, zf]; postes = [zf - .95]; }
  else if (dos || sencilla) { const p = Math.max(sencilla ? cb + .12 : eT + arco + .1, zf - (sencilla ? 1.0 : 1.22)); puertas = [p, zf]; postes = sencilla ? [] : [p]; }
  else { const a = Math.max(eT + arco * .55, piso - .86, pick ? cb + .06 : -9); puertas = [a, piso, zf]; postes = o.tres || x.has('tres') ? [a - .04, piso] : [piso]; if (clase === 'van') postes = [a, piso, zf - .06]; }
  const [gw, gh, nb, estilo = 'barras'] = o.p;
  return ['d' + String(n + 1).padStart(3, '0'), {nombre, clase, base: o.base, largo: o.L, ancho: o.W, alto: o.H, rueda: o.r, ejes: [r3(eT), r3(eD)], claro: o.cl, perfil, cabina: [cb, ct, cf, cp].map(r3), postes: postes.filter(p => p > cb + .15 && p < cp - .15).map(r3), puertas: puertas.map(r3), cuadrado: o.c,
    faro: o.f, parrilla: [gw, gh, nb], rejilla: estilo, trasera: o.t, rines: o.w, defensa: o.d, faldon: !!o.faldon || x.has('faldon'), punta: o.punta, tumba: o.tumba, techoCae: o.techoCae, pilar: o.pilar, flotante: !!o.flotante, niebla: o.niebla, colaCurva: o.colaCurva, salpicaderas: !!o.salpicaderas, barras: x.has('barras'), moldura: x.has('moldura'), aleron: x.has('aleron'), toma: x.has('toma'), techoNegro: x.has('techo'), refaccion: x.has('refaccion'), ...(pick ? {caja: [r3(caja1), r3(cb - .12)]} : {}), ...(x.has('carga') ? {ciego: r3(zf - .95)} : {}), peso: o.peso}];
}
export const CATALOGO = Object.fromEntries(DISENOS.map(construir));
// Taxis de la Ciudad de México: rosa de la línea de las puertas hacia arriba, blanco abajo, rótulos TAXI y CDMX y copete blanco (manual de cromática de SEMOVI).
export const TAXIS = {taxi1: 'Sedán cuadrado de los noventa', taxi2: 'Sedán económico alto', taxi3: 'Sedán subcompacto 2010', taxi4: 'Sedán citadino coreano', taxi5: 'Sedán económico angosto 2016'};
for (const [id, de] of Object.entries(TAXIS)) CATALOGO[id] = {...Object.values(CATALOGO).find(e => e.nombre === de), nombre: 'Taxi · ' + de.toLowerCase(), moldura: false, defensa: undefined, peso: 0, taxi: true};

const mezcla = f => { const l = Object.entries(CATALOGO).map(([id, e]) => [id, f(e)]).filter(p => p[1] > 0), s = l.reduce((t, p) => t + p[1], 0); return l.map(([id, p]) => [id, p / s]); };
/** Reparto aproximado del parque: [diseño, probabilidad]. En la avenida hay taxis y más vehículos de trabajo. */
export const MEZCLA = mezcla(e => e.taxi ? .6 : e.peso * (e.base === 'van' ? .3 : 1)), MEZCLA_AVENIDA = mezcla(e => e.taxi ? 11 : e.peso * (e.base === 'van' ? 2 : e.base === 'pickup' ? 1.2 : 1));
export function tipoAlAzar(u, lista = MEZCLA) { for (const [tipo, peso] of lista) if ((u -= peso) < 0) return tipo; return lista[0][0]; }

/** Pinturas más comunes, repetidas según se ven en la calle (blancos, platas, grises y negros), y otras menos frecuentes. */
export const PINTURAS = ['#e9e9e5', '#eeeeea', '#e4e5e3', '#dfe2e2', '#b4b9bd', '#c0c4c6', '#a5aaae', '#8b9195', '#70767b', '#5c6166', '#44494e', '#1b1d20', '#24272b', '#101214', '#8f1a1f', '#b3262b', '#c23a2e', '#5b2127', '#243f6b', '#2f62a0', '#5b8db5', '#1f4a4f', '#3f5a43', '#6b7a5a', '#a99f8c', '#c9bda3', '#8a6f55', '#5a4636', '#b8622a', '#cf9a2e'];
const PESOS = [6, 5, 5, 4, 5, 4, 4, 3, 4, 3, 3, 4, 3, 3, 2, 2, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, .6], CLARAS = 7;
const elegirPintura = (u, n) => { let t = u * PESOS.slice(0, n).reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) if ((t -= PESOS[i]) < 0) return PINTURAS[i]; return PINTURAS[0]; };
/** Las camionetas de pasajeros y de carga casi siempre son claras. */
export const pinturaDe = (tipo, u) => CATALOGO[tipo]?.taxi ? '#ffffff' : elegirPintura(u, CATALOGO[tipo]?.base === 'van' ? CLARAS : PINTURAS.length);
