// catalogo-carros.js · Más de cien diseños propios de autos, con las proporciones comunes en las calles de México. Sin three: lo usan el dibujo, el tráfico y las pruebas.
// Cada diseño parte de una clase y una época (cuadrado de los noventa, redondeado del 2000, afilado de hoy). No lleva marca, emblema ni nombre comercial, y no copia un modelo concreto.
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
  ['Sedán cuadrado de los noventa', 'sedan', {L: 4.32, W: 1.64, H: 1.38, b: 2.43, vd: .84, r: .285, yc: .91, yn: .76, yt: .93, pr: 1.05, rr: 1.0, cola: .62, kc: 4, c: .95, f: 'rect', p: [.52, .13, 2], t: 'ancha', w: 'acero', d: N, x: 'moldura', peso: 5}],
  ['Sedán cuadrado con tapones', 'sedan', {L: 4.32, W: 1.64, H: 1.385, b: 2.43, vd: .84, r: .285, yc: .91, yn: .77, yt: .93, pr: 1.05, rr: 1.0, cola: .62, kc: 4, c: .9, f: 'rect', p: [.5, .12, 3, 'marco'], t: 'ancha', w: 'tapon', x: 'moldura', peso: 4}],
  ['Sedán cuadrado ochentero', 'sedan', {L: 4.38, W: 1.66, H: 1.4, b: 2.4, vd: .86, r: .285, yc: .93, yn: .82, yt: .97, pr: .95, rr: .9, cola: .7, kc: 5, c: 1, f: 'doble', p: [.4, .15, 5], t: 'cuadro', w: 'acero', d: K, x: 'moldura', peso: 1.2}],
  ['Sedán europeo de los noventa', 'sedan', {L: 4.38, W: 1.7, H: 1.43, b: 2.47, vd: .84, r: .295, yc: .95, yn: .8, yt: 1.02, pr: 1.15, rr: 1.05, cola: .66, kc: 3.6, c: .8, f: 'cuadro', p: [.5, .12, 3], t: 'cuadro', w: 'tapon', d: N, x: 'moldura', peso: 3}],
  ['Sedán europeo redondeado 2000', 'sedan', {L: 4.38, W: 1.735, H: 1.445, b: 2.51, vd: .86, r: .305, yc: .97, yn: .76, yt: 1.05, pr: 1.4, rr: 1.35, cola: .58, kc: 2.6, c: .35, f: 'almendra', p: [.42, .13, 3], t: 'cuadro', w: 'cinco', x: 'moldura', peso: 4}],
  ['Sedán europeo mediano 2006', 'sedan', {L: 4.55, W: 1.78, H: 1.46, b: 2.58, vd: .87, r: .32, yc: .99, yn: .74, yt: 1.06, pr: 1.55, rr: 1.55, cola: .5, kc: 2.2, c: .2, f: 'redondo2', p: [.4, .24, 4, 'marco'], t: 'redonda', w: 'cinco', peso: 2.5}],
  ['Sedán europeo recto 2012', 'sedan', {L: 4.64, W: 1.78, H: 1.45, b: 2.65, vd: .88, r: .32, yc: .98, yn: .77, yt: 1.05, pr: 1.6, rr: 1.6, cola: .54, kc: 2.8, c: .45, f: 'rect', p: [.5, .11, 3], t: 'cuadro', w: 'cinco', peso: 4}],
  ['Sedán europeo filoso 2020', 'sedan', {L: 4.7, W: 1.8, H: 1.46, b: 2.69, vd: .9, r: .33, yc: .98, yn: .76, yt: 1.05, pr: 1.7, rr: 2.1, cola: .4, kc: 2.6, c: .4, f: 'delgado', p: [.5, .23, 4, 'marco'], t: 'delgada', w: 'multi', peso: 3}],
  ['Sedán japonés suave 2002', 'sedan', {L: 4.51, W: 1.71, H: 1.41, b: 2.53, vd: .9, r: .3, yc: .92, yn: .72, yt: .97, pr: 1.6, rr: 1.45, cola: .54, c: .3, f: 'almendra', p: [.36, .12, 2, 'marco'], t: 'triangulo', w: 'tapon', peso: 3}],
  ['Sedán japonés alto 2008', 'sedan', {L: 4.57, W: 1.79, H: 1.51, b: 2.68, vd: .88, r: .315, yc: 1.0, yn: .78, yt: 1.06, pr: 1.6, rr: 1.55, cola: .5, c: .3, f: 'cuadro', p: [.44, .15, 2], t: 'cuadro', w: 'tapon', peso: 2.5}],
  ['Sedán japonés cromado 2014', 'sedan', {L: 4.62, W: 1.76, H: 1.49, b: 2.7, vd: .9, r: .32, yc: .99, yn: .75, yt: 1.03, pr: 1.7, rr: 1.75, cola: .46, c: .15, f: 'rasgado', p: [.42, .18, 2, 'marco'], t: 'triangulo', w: 'multi', peso: 4}],
  ['Sedán japonés bajo 2021', 'sedan', {L: 4.64, W: 1.81, H: 1.44, b: 2.71, vd: .9, r: .335, yc: .95, yn: .72, yt: 1.02, pr: 1.85, rr: 2.3, cola: .32, c: .2, f: 'delgado', p: [.44, .25, 4], t: 'delgada', w: 'negros', x: 'techo', peso: 3}],
  ['Sedán económico alto', 'sedan', {L: 4.29, W: 1.69, H: 1.51, b: 2.55, vd: .82, r: .295, yc: .99, yn: .76, yt: 1.03, pr: 1.6, rr: 1.5, cola: .46, c: .3, f: 'almendra', p: [.38, .15, 3, 'marco'], t: 'cuadro', w: 'tapon', peso: 5}],
  ['Sedán económico 2019', 'sedan', {L: 4.49, W: 1.74, H: 1.46, b: 2.62, vd: .86, r: .305, yc: .97, yn: .73, yt: 1.02, pr: 1.7, rr: 1.9, cola: .42, c: .2, f: 'rasgado', p: [.4, .24, 4], t: 'ele', w: 'cinco', peso: 5}],
  ['Sedán subcompacto 2010', 'sedan', {L: 4.24, W: 1.68, H: 1.5, b: 2.48, vd: .8, r: .29, yc: .99, yn: .77, yt: 1.04, pr: 1.6, rr: 1.45, cola: .46, c: .3, f: 'gota', p: [.42, .16, 1, 'partida'], t: 'cuadro', w: 'tapon', peso: 5}],
  ['Sedán subcompacto de los noventa', 'sedan', {L: 4.0, W: 1.6, H: 1.4, b: 2.44, vd: .76, r: .275, yc: .92, yn: .73, yt: .97, pr: 1.4, rr: 1.2, cola: .5, c: .5, f: 'gota', p: [.3, .08, 1], t: 'cuadro', w: 'acero', d: N, peso: 4}],
  ['Sedán americano 2005', 'sedan', {L: 4.45, W: 1.7, H: 1.43, b: 2.62, vd: .85, r: .3, yc: .95, yn: .75, yt: 1.02, pr: 1.5, rr: 1.4, cola: .5, c: .5, f: 'cuadro', p: [.32, .13, 1], t: 'triangulo', w: 'tapon', peso: 2}],
  ['Sedán americano compacto 2012', 'sedan', {L: 4.6, W: 1.8, H: 1.48, b: 2.69, vd: .92, r: .325, yc: 1.0, yn: .78, yt: 1.08, pr: 1.65, rr: 1.75, cola: .44, c: .35, f: 'rasgado', p: [.46, .26, 1, 'partida'], t: 'cuadro', w: 'cinco', peso: 3}],
  ['Sedán americano grande', 'sedan', {L: 5.1, W: 1.88, H: 1.48, b: 2.9, vd: 1.0, r: .345, yc: 1.01, yn: .84, yt: 1.09, pr: 1.5, rr: 1.6, cola: .6, kc: 3.2, c: .7, f: 'rect', p: [.5, .22, 3, 'panal'], t: 'ancha', w: 'negros', peso: .8}],
  ['Sedán ejecutivo clásico', 'sedan', {L: 4.7, W: 1.75, H: 1.43, b: 2.72, vd: .84, r: .32, yc: .93, yn: .78, yt: .98, pr: 1.35, rr: 1.35, cola: .6, cab: .36, kc: 3.2, c: .6, f: 'doble', p: [.3, .16, 0, 'vertical'], t: 'cuadro', w: 'multi', peso: 1}],
  ['Sedán ejecutivo moderno', 'sedan', {L: 4.72, W: 1.83, H: 1.44, b: 2.85, vd: .8, r: .34, yc: .97, yn: .77, yt: 1.04, pr: 1.7, rr: 1.85, cola: .42, cab: .44, c: .25, f: 'delgado', p: [.38, .26, 0, 'vertical'], t: 'ele', w: 'multi', peso: 1.2}],
  ['Sedán de lujo redondeado', 'sedan', {L: 4.84, W: 1.85, H: 1.45, b: 2.88, vd: .84, r: .345, yc: .98, yn: .76, yt: 1.03, pr: 1.75, rr: 2.0, cola: .4, cab: .4, c: .05, f: 'almendra', p: [.36, .28, 3, 'marco'], t: 'gota', w: 'multi', peso: .9}],
  ['Sedán familiar japonés 2005', 'sedan', {L: 4.82, W: 1.82, H: 1.46, b: 2.74, vd: .96, r: .325, yc: .96, yn: .76, yt: 1.03, pr: 1.6, rr: 1.55, cola: .52, c: .3, f: 'cuadro', p: [.4, .14, 3, 'marco'], t: 'triangulo', w: 'cinco', peso: 1.8}],
  ['Sedán familiar japonés 2018', 'sedan', {L: 4.88, W: 1.85, H: 1.44, b: 2.82, vd: .96, r: .34, yc: .96, yn: .72, yt: 1.04, pr: 1.8, rr: 2.2, cola: .34, c: .2, f: 'delgado', p: [.62, .14, 2], t: 'ele', w: 'negros', peso: 1.5}],
  ['Sedán coreano 2013', 'sedan', {L: 4.53, W: 1.77, H: 1.45, b: 2.7, vd: .86, r: .32, yc: .98, yn: .73, yt: 1.05, pr: 1.75, rr: 2.0, cola: .36, c: .1, f: 'gota', p: [.34, .27, 2, 'panal'], t: 'gota', w: 'multi', peso: 2.5}],
  ['Sedán coreano chico', 'sedan', {L: 4.38, W: 1.72, H: 1.46, b: 2.58, vd: .83, r: .3, yc: .98, yn: .74, yt: 1.03, pr: 1.7, rr: 1.75, cola: .4, c: .2, f: 'rasgado', p: [.44, .13, 1, 'panal'], t: 'gota', w: 'cinco', peso: 3.5}],
  ['Sedán chino reciente', 'sedan', {L: 4.67, W: 1.81, H: 1.48, b: 2.7, vd: .92, r: .33, yc: .99, yn: .76, yt: 1.06, pr: 1.75, rr: 2.15, cola: .34, c: .25, f: 'delgado', p: [.56, .3, 6, 'panal'], t: 'barra', w: 'multi', peso: 2.5}],
  ['Sedán eléctrico liso', 'sedan', {L: 4.7, W: 1.85, H: 1.44, b: 2.88, vd: .84, r: .345, yc: .96, yn: .72, yt: 1.04, pr: 2.0, rr: 2.6, cola: .26, c: 0, f: 'gota', p: [.4, .02, 0, 'lisa'], t: 'ele', w: 'negros', peso: 1}],
  ['Sedán francés 2008', 'sedan', {L: 4.3, W: 1.71, H: 1.46, b: 2.44, vd: .88, r: .295, yc: .98, yn: .74, yt: 1.02, pr: 1.7, rr: 1.4, cola: .5, c: .15, f: 'gota', p: [.5, .1, 0, 'panal'], t: 'triangulo', w: 'tapon', peso: 1.5}],
  ['Sedán francés económico', 'sedan', {L: 4.35, W: 1.73, H: 1.52, b: 2.63, vd: .8, r: .305, yc: 1.0, yn: .79, yt: 1.06, pr: 1.5, rr: 1.4, cola: .5, c: .45, f: 'cuadro', p: [.36, .16, 3], t: 'vertical2', w: 'tapon', peso: 1.8}],
  ['Sedán ochentero popular', 'sedan', {L: 4.15, W: 1.6, H: 1.4, b: 2.36, vd: .78, r: .28, yc: .92, yn: .82, yt: .96, pr: .9, rr: .95, cola: .62, kc: 5.5, c: 1, f: 'redondo', p: [.52, .14, 4], t: 'cuadro', w: 'acero', d: K, peso: .8}],
  ['Sedán deportivo compacto', 'sedan', {L: 4.6, W: 1.8, H: 1.42, b: 2.67, vd: .92, r: .335, yc: .95, yn: .72, yt: 1.02, pr: 1.7, rr: 1.75, cola: .44, c: .3, f: 'rasgado', p: [.4, .2, 0, 'panal'], t: 'ele', w: 'negros', x: 'aleron toma', peso: 1}],
  ['Sedán liftback', 'sedan', {L: 4.67, W: 1.81, H: 1.46, b: 2.68, vd: .9, r: .325, yc: .98, yn: .75, yt: 1.07, pr: 1.65, rr: 2.7, cola: .2, c: .4, f: 'rect', p: [.36, .18, 0, 'vertical'], t: 'ce', w: 'cinco', peso: .8}],
  ['Sedán italiano chico', 'sedan', {L: 4.14, W: 1.65, H: 1.43, b: 2.37, vd: .8, r: .285, yc: .96, yn: .76, yt: 1.02, pr: 1.45, rr: 1.25, cola: .5, c: .4, f: 'almendra', p: [.36, .09, 1], t: 'vertical2', w: 'tapon', d: N, peso: .8}],
  // Hatchbacks
  ['Hatchback español anguloso', 'hatch', {L: 4.06, W: 1.78, H: 1.44, b: 2.56, vd: .8, r: .32, yc: .97, yn: .73, yt: 1.03, pr: 1.65, rr: .8, c: .4, f: 'delgado', p: [.4, .16, 0, 'panal'], t: 'triangulo', w: 'negros', peso: 4}],
  ['Hatchback español 2004', 'hatch', {L: 3.95, W: 1.7, H: 1.44, b: 2.46, vd: .82, r: .305, yc: .96, yn: .72, yt: 1.01, pr: 1.6, rr: .75, c: .15, f: 'gota', p: [.34, .13, 0, 'panal'], t: 'gota', w: 'cinco', peso: 3.5}],
  ['Hatchback alemán chico 2003', 'hatch', {L: 3.9, W: 1.65, H: 1.47, b: 2.46, vd: .76, r: .295, yc: .97, yn: .77, yt: 1.03, pr: 1.5, rr: .55, c: .3, f: 'redondo2', p: [.42, .11, 2], t: 'cuadro', w: 'tapon', x: 'moldura', peso: 3.5}],
  ['Hatchback alemán chico 2016', 'hatch', {L: 3.98, W: 1.68, H: 1.46, b: 2.47, vd: .78, r: .31, yc: .97, yn: .75, yt: 1.03, pr: 1.6, rr: .6, kc: 2.8, c: .4, f: 'rect', p: [.48, .1, 2], t: 'cuadro', w: 'cinco', peso: 4.5}],
  ['Hatchback alemán chico 2022', 'hatch', {L: 4.05, W: 1.75, H: 1.45, b: 2.55, vd: .78, r: .32, yc: .97, yn: .76, yt: 1.03, pr: 1.65, rr: .65, kc: 2.8, c: .45, f: 'delgado', p: [.5, .11, 2, 'marco'], t: 'delgada', w: 'multi', peso: 3}],
  ['Hatchback alemán cuadrado', 'hatch', {L: 3.99, W: 1.67, H: 1.41, b: 2.47, vd: .76, r: .29, yc: .94, yn: .81, yt: .99, pr: 1.1, rr: .6, kc: 4.5, c: .95, f: 'redondo', p: [.58, .14, 4], t: 'cuadro', w: 'acero', d: N, x: 'moldura', peso: 1.6}],
  ['Hatchback alemán redondeado', 'hatch', {L: 4.15, W: 1.735, H: 1.44, b: 2.51, vd: .82, r: .31, yc: .97, yn: .77, yt: 1.03, pr: 1.4, rr: .6, kc: 2.8, c: .4, f: 'cuadro', p: [.42, .11, 3], t: 'cuadro', w: 'cinco', x: 'moldura', peso: 2}],
  ['Hatchback alemán deportivo', 'hatch', {L: 4.26, W: 1.79, H: 1.45, b: 2.63, vd: .84, r: .335, yc: .98, yn: .76, yt: 1.04, pr: 1.65, rr: .7, c: .4, f: 'rect', p: [.5, .1, 1, 'panal'], t: 'cuadro', w: 'negros', x: 'aleron', peso: 2}],
  ['Hatchback brasileño económico', 'hatch', {L: 3.82, W: 1.64, H: 1.46, b: 2.46, vd: .76, r: .285, yc: .96, yn: .75, yt: 1.02, pr: 1.5, rr: .6, c: .35, f: 'cuadro', p: [.4, .12, 2], t: 'cuadro', w: 'tapon', d: N, peso: 4.5}],
  ['Hatchback de los noventa', 'hatch', {L: 3.73, W: 1.6, H: 1.4, b: 2.44, vd: .74, r: .275, yc: .92, yn: .71, yt: .97, pr: 1.4, rr: .85, c: .3, f: 'gota', p: [.3, .07, 1], t: 'vertical2', w: 'acero', d: N, x: 'dos', peso: 4.5}],
  ['Hatchback noventero de 5 puertas', 'hatch', {L: 3.73, W: 1.6, H: 1.42, b: 2.44, vd: .74, r: .275, yc: .93, yn: .72, yt: .98, pr: 1.4, rr: .6, c: .35, f: 'almendra', p: [.32, .08, 2], t: 'cuadro', w: 'tapon', d: N, peso: 3}],
  ['Citadino de cinco puertas', 'hatch', {L: 3.5, W: 1.5, H: 1.5, b: 2.34, vd: .66, r: .265, yc: .97, yn: .76, yt: 1.0, pr: 1.3, rr: .4, c: .4, f: 'gota', p: [.3, .09, 1], t: 'vertical2', w: 'tapon', peso: 3}],
  ['Citadino americano 2014', 'hatch', {L: 3.64, W: 1.6, H: 1.52, b: 2.38, vd: .72, r: .28, yc: 1.0, yn: .78, yt: 1.05, pr: 1.5, rr: .5, c: .2, f: 'gota', p: [.46, .24, 1, 'partida'], t: 'redonda', w: 'cinco', peso: 3.5}],
  ['Citadino económico coreano', 'hatch', {L: 3.68, W: 1.6, H: 1.5, b: 2.38, vd: .7, r: .28, yc: .98, yn: .75, yt: 1.03, pr: 1.55, rr: .5, c: .2, f: 'rasgado', p: [.5, .1, 0, 'panal'], t: 'ce', w: 'tapon', peso: 4}],
  ['Citadino ovalado', 'hatch', {L: 3.55, W: 1.63, H: 1.49, b: 2.3, vd: .66, r: .285, yc: .98, yn: .8, yt: 1.03, pr: 1.4, rr: .7, kc: 2.4, c: 0, f: 'redondo', p: [.3, .03, 0, 'lisa'], t: 'cuadro', w: 'multi', x: 'dos', peso: 1.2}],
  ['Hatchback chico de faro redondo', 'hatch', {L: 3.7, W: 1.69, H: 1.41, b: 2.47, vd: .64, r: .31, yc: .97, yn: .8, yt: 1.01, pr: 1.1, rr: .5, kc: 4, c: .5, f: 'redondo', p: [.42, .17, 2, 'marco'], t: 'vertical2', w: 'negros', x: 'dos techo', peso: 1.3}],
  ['Hatchback japonés 2012', 'hatch', {L: 3.9, W: 1.7, H: 1.51, b: 2.51, vd: .8, r: .3, yc: .98, yn: .74, yt: 1.03, pr: 1.7, rr: .55, c: .15, f: 'rasgado', p: [.5, .12, 1], t: 'gota', w: 'tapon', peso: 3}],
  ['Hatchback japonés económico', 'hatch', {L: 3.83, W: 1.67, H: 1.53, b: 2.45, vd: .78, r: .29, yc: 1.0, yn: .78, yt: 1.04, pr: 1.5, rr: .55, c: .2, f: 'almendra', p: [.36, .15, 2, 'marco'], t: 'ce', w: 'tapon', peso: 4.5}],
  ['Hatchback japonés versátil', 'hatch', {L: 4.07, W: 1.7, H: 1.53, b: 2.53, vd: .82, r: .3, yc: .98, yn: .72, yt: 1.04, pr: 1.95, rr: .5, cab: -.04, c: .2, f: 'rasgado', p: [.44, .15, 1], t: 'alta', w: 'cinco', peso: 2.5}],
  ['Hatchback japonés curvo', 'hatch', {L: 4.06, W: 1.7, H: 1.49, b: 2.57, vd: .78, r: .31, yc: .97, yn: .73, yt: 1.03, pr: 1.65, rr: .75, cab: .3, c: .05, f: 'delgado', p: [.4, .24, 4], t: 'redonda', w: 'multi', peso: 3}],
  ['Hatchback compacto curvo', 'hatch', {L: 4.46, W: 1.8, H: 1.44, b: 2.72, vd: .84, r: .335, yc: .97, yn: .73, yt: 1.05, pr: 1.7, rr: 1.0, cab: .36, c: .05, f: 'delgado', p: [.42, .26, 0, 'panal'], t: 'redonda', w: 'negros', peso: 2.5}],
  ['Hatchback americano 2011', 'hatch', {L: 3.97, W: 1.72, H: 1.47, b: 2.49, vd: .82, r: .305, yc: .98, yn: .74, yt: 1.04, pr: 1.7, rr: .7, c: .2, f: 'gota', p: [.44, .11, 1], t: 'ce', w: 'cinco', peso: 3}],
  ['Hatchback americano 2013', 'hatch', {L: 4.04, W: 1.73, H: 1.52, b: 2.52, vd: .84, r: .31, yc: 1.0, yn: .78, yt: 1.06, pr: 1.6, rr: .6, c: .3, f: 'doble', p: [.42, .25, 1, 'partida'], t: 'redonda2', w: 'cinco', peso: 2.5}],
  ['Hatchback francés 2010', 'hatch', {L: 4.03, W: 1.73, H: 1.47, b: 2.54, vd: .86, r: .31, yc: .97, yn: .71, yt: 1.03, pr: 1.9, rr: .7, cab: .02, c: .05, f: 'gota', p: [.48, .12, 0, 'panal'], t: 'ce', w: 'cinco', peso: 1.5}],
  ['Hatchback francés cruzado', 'hatch', {L: 4.07, W: 1.74, H: 1.56, b: 2.59, vd: .82, r: .32, cl: .22, yc: 1.02, yn: .81, yt: 1.07, pr: 1.5, rr: .55, c: .4, f: 'cuadro', p: [.4, .17, 3], t: 'cuadro', w: 'negros', x: 'faldon barras', peso: 1.6}],
  ['Hatchback eléctrico', 'hatch', {L: 4.14, W: 1.77, H: 1.57, b: 2.7, vd: .78, r: .32, yc: 1.0, yn: .78, yt: 1.06, pr: 1.85, rr: .55, cab: .02, c: .05, f: 'gota', p: [.4, .02, 0, 'lisa'], t: 'barra', w: 'multi', peso: 1.3}],
  ['Hatchback alto familiar', 'hatch', {L: 3.99, W: 1.68, H: 1.6, b: 2.55, vd: .76, r: .3, yc: 1.02, yn: .78, yt: 1.04, pr: 1.5, rr: .4, c: .35, f: 'cuadro', p: [.4, .13, 2], t: 'alta', w: 'tapon', peso: 1.6}],
  // Crossover y SUV
  ['Crossover japonés chico', 'suv', {L: 4.3, W: 1.76, H: 1.59, b: 2.62, r: .335, cl: .21, yc: 1.04, yn: .82, yt: 1.08, rr: .85, c: .25, f: 'delgado', p: [.44, .24, 2, 'marco'], t: 'ele', w: 'negros', x: 'techo', peso: 4}],
  ['Crossover japonés con faro doble', 'suv', {L: 4.13, W: 1.77, H: 1.57, b: 2.53, r: .34, cl: .2, yc: 1.04, yn: .84, yt: 1.09, rr: 1.0, c: .1, f: 'redondo2', p: [.4, .15, 1], t: 'redonda2', w: 'multi', peso: 1.5}],
  ['Crossover americano chico', 'suv', {L: 4.25, W: 1.77, H: 1.65, b: 2.56, r: .34, yc: 1.07, yn: .88, yt: 1.12, rr: .55, c: .4, f: 'cuadro', p: [.44, .3, 1, 'partida'], t: 'cuadro', w: 'cinco', x: 'barras', peso: 3.5}],
  ['Crossover americano 2021', 'suv', {L: 4.35, W: 1.8, H: 1.63, b: 2.6, r: .345, yc: 1.05, yn: .85, yt: 1.1, rr: .75, c: .3, f: 'delgado', p: [.56, .22, 3, 'panal'], t: 'delgada', w: 'negros', x: 'barras', peso: 3}],
  ['Crossover brasileño con llanta atrás', 'suv', {L: 4.24, W: 1.77, H: 1.67, b: 2.49, r: .34, yc: 1.06, yn: .86, yt: 1.09, pr: 1.3, rr: .3, c: .6, f: 'cuadro', p: [.44, .22, 2], t: 'vertical2', w: 'cinco', x: 'barras refaccion', peso: 2.5}],
  ['Crossover coreano 2017', 'suv', {L: 4.27, W: 1.78, H: 1.63, b: 2.59, r: .34, cl: .22, yc: 1.05, yn: .84, yt: 1.09, rr: .65, c: .3, f: 'delgado', p: [.36, .3, 4, 'marco'], t: 'cuadro', w: 'multi', x: 'barras', peso: 3}],
  ['Crossover coreano 2022', 'suv', {L: 4.39, W: 1.8, H: 1.64, b: 2.63, r: .35, yc: 1.05, yn: .86, yt: 1.1, rr: .6, c: .5, f: 'delgado', p: [.6, .26, 0, 'panal'], t: 'barra', w: 'negros', x: 'barras', peso: 2.5}],
  ['Crossover alemán chico', 'suv', {L: 4.2, W: 1.76, H: 1.57, b: 2.65, vd: .8, r: .335, cl: .2, yc: 1.03, yn: .84, yt: 1.08, rr: .6, c: .45, f: 'rect', p: [.5, .18, 2, 'marco'], t: 'barra', w: 'cinco', x: 'barras', peso: 3}],
  ['Crossover chino 2022', 'suv', {L: 4.32, W: 1.83, H: 1.65, b: 2.61, r: .345, yc: 1.05, yn: .85, yt: 1.1, rr: .8, c: .2, f: 'delgado', p: [.58, .32, 5, 'panal'], t: 'barra', w: 'multi', x: 'techo', peso: 3}],
  ['SUV compacta japonesa 2008', 'suv', {L: 4.52, W: 1.82, H: 1.68, b: 2.62, r: .355, yc: 1.06, yn: .85, yt: 1.09, pr: 1.6, rr: .75, c: .15, f: 'almendra', p: [.42, .22, 2], t: 'alta', w: 'cinco', peso: 3}],
  ['SUV compacta japonesa 2019', 'suv', {L: 4.6, W: 1.855, H: 1.68, b: 2.69, r: .36, yc: 1.08, yn: .88, yt: 1.12, rr: .6, c: .5, f: 'delgado', p: [.44, .32, 3, 'panal'], t: 'delgada', w: 'negros', x: 'barras', peso: 3}],
  ['SUV compacta con cromo', 'suv', {L: 4.65, W: 1.84, H: 1.7, b: 2.7, r: .36, yc: 1.08, yn: .86, yt: 1.12, rr: .75, c: .2, f: 'rasgado', p: [.42, .26, 2, 'marco'], t: 'ele', w: 'multi', x: 'barras', peso: 3}],
  ['SUV compacta curva', 'suv', {L: 4.55, W: 1.84, H: 1.67, b: 2.7, r: .36, cl: .22, yc: 1.05, yn: .83, yt: 1.09, cab: .34, rr: .85, c: .05, f: 'delgado', p: [.44, .3, 0, 'panal'], t: 'redonda', w: 'negros', peso: 2.5}],
  ['SUV compacta alemana', 'suv', {L: 4.49, W: 1.84, H: 1.66, b: 2.68, r: .355, yc: 1.07, yn: .87, yt: 1.11, rr: .55, c: .5, f: 'rect', p: [.5, .19, 2, 'marco'], t: 'cuadro', w: 'cinco', x: 'barras', peso: 2.5}],
  ['SUV cuadrada de caja', 'suv', {L: 4.24, W: 1.8, H: 1.71, b: 2.57, r: .36, cl: .26, yc: 1.12, yn: .98, yt: 1.13, pr: .8, rr: .25, kc: 5, c: .95, f: 'cuadro', p: [.5, .2, 0, 'vertical'], t: 'cuadro', w: 'cinco', d: N, x: 'barras', peso: 1.5}],
  ['Todo terreno de techo recto', 'suv', {L: 4.3, W: 1.87, H: 1.84, b: 2.5, vd: .7, r: .4, cl: .32, yc: 1.2, yn: 1.08, yt: 1.18, pr: .5, rr: .12, kc: 6, c: 1, cab: .45, f: 'redondo', p: [.46, .2, 3], t: 'cuadro', w: 'negros', d: N, x: 'refaccion', peso: 1.2}],
  ['SUV de los noventa', 'suv', {L: 4.45, W: 1.75, H: 1.72, b: 2.65, r: .36, cl: .27, yc: 1.09, yn: .95, yt: 1.1, pr: .95, rr: .35, kc: 5, c: .95, f: 'rect', p: [.5, .2, 5], t: 'cuadro', w: 'cinco', d: N, x: 'barras moldura', peso: 1.2}],
  ['SUV de siete plazas', 'suv', {L: 4.9, W: 1.93, H: 1.76, b: 2.86, vd: .92, r: .375, yc: 1.11, yn: .9, yt: 1.13, rr: .5, c: .4, f: 'delgado', p: [.5, .32, 4, 'marco'], t: 'delgada', w: 'multi', x: 'tres barras', peso: 1.8}],
  ['SUV grande americana', 'suv', {L: 5.3, W: 2.04, H: 1.92, b: 3.02, vd: 1.0, r: .41, cl: .28, yc: 1.24, yn: 1.08, yt: 1.24, pr: 1.1, rr: .25, kc: 4, c: .8, f: 'alto', p: [.56, .4, 3, 'marco'], t: 'vertical', w: 'multi', x: 'tres barras', peso: 1.2}],
  ['SUV de lujo cupé', 'suv', {L: 4.75, W: 1.95, H: 1.62, b: 2.86, vd: .86, r: .385, yc: 1.09, yn: .89, yt: 1.16, pr: 1.7, rr: 1.5, cab: .4, c: .2, f: 'delgado', p: [.44, .32, 0, 'vertical'], t: 'barra', w: 'negros', peso: .9}],
  ['SUV eléctrica lisa', 'suv', {L: 4.55, W: 1.88, H: 1.62, b: 2.8, vd: .8, r: .37, cl: .19, yc: 1.05, yn: .82, yt: 1.11, pr: 1.95, rr: 1.15, cab: 0, c: 0, f: 'delgado', p: [.4, .02, 0, 'lisa'], t: 'barra', w: 'multi', peso: 1.2}],
  ['SUV chica económica', 'suv', {L: 3.99, W: 1.74, H: 1.6, b: 2.5, vd: .78, r: .33, cl: .21, yc: 1.04, yn: .86, yt: 1.08, rr: .5, c: .35, f: 'almendra', p: [.42, .22, 1, 'marco'], t: 'ce', w: 'negros', x: 'barras techo', peso: 2.5}],
  // Vagonetas y cupés
  ['Vagoneta cuadrada', 'vagon', {L: 4.25, W: 1.64, H: 1.42, b: 2.43, vd: .84, r: .285, yc: .91, yn: .76, yt: .95, pr: 1.05, rr: .35, kc: 4, c: .95, f: 'rect', p: [.52, .13, 2], t: 'vertical', w: 'acero', d: N, x: 'moldura', peso: .6}],
  ['Vagoneta europea', 'vagon', {L: 4.56, W: 1.75, H: 1.47, b: 2.58, yc: .98, yn: .76, yt: 1.04, rr: .7, c: .35, f: 'rect', p: [.5, .11, 2], t: 'cuadro', w: 'cinco', x: 'barras', peso: .6}],
  ['Vagoneta alta', 'vagon', {L: 4.4, W: 1.72, H: 1.62, b: 2.6, yc: 1.0, yn: .78, yt: 1.04, pr: 1.6, rr: .3, cab: .02, c: .3, f: 'almendra', p: [.4, .13, 2], t: 'alta', w: 'tapon', x: 'barras', peso: .8}],
  ['Cupé clásico americano', 'cupe', {L: 4.7, W: 1.84, H: 1.36, b: 2.7, vd: .86, r: .35, yc: .97, yn: .82, yt: 1.02, pr: 1.5, rr: 1.9, cab: .52, kc: 3.4, c: .6, f: 'doble', p: [.5, .18, 0, 'panal'], t: 'vertical2', w: 'negros', peso: .9}],
  ['Cupé japonés', 'cupe', {L: 4.4, W: 1.76, H: 1.35, b: 2.6, yc: .9, yn: .66, yt: .96, c: .2, f: 'gota', p: [.4, .1, 0, 'panal'], t: 'redonda2', w: 'cinco', x: 'aleron', peso: .8}],
  ['Cupé cuadrado ochentero', 'cupe', {L: 4.4, W: 1.68, H: 1.35, b: 2.45, yc: .9, yn: .78, yt: .93, pr: 1.1, rr: 1.3, cola: .56, kc: 4.5, c: .95, f: 'rect', p: [.36, .1, 2], t: 'ancha', w: 'cinco', d: N, peso: .5}],
  ['Deportivo pequeño', 'cupe', {L: 4.0, W: 1.74, H: 1.25, b: 2.33, vd: .82, r: .32, cl: .14, yc: .86, yn: .64, yt: .92, pr: 1.6, rr: 1.2, cab: .5, cola: .6, c: .05, f: 'delgado', p: [.36, .08, 0, 'panal'], t: 'redonda', w: 'negros', peso: .4}],
  // Familiares
  ['Minivan americana', 'minivan', {L: 5.1, W: 1.99, H: 1.77, b: 3.05, c: .25, f: 'almendra', p: [.36, .2, 2, 'marco'], t: 'alta', w: 'cinco', x: 'barras', peso: .8}],
  ['Minivan japonesa', 'minivan', {L: 5.1, W: 1.98, H: 1.75, b: 3.0, yn: .78, c: .2, f: 'delgado', p: [.5, .26, 3], t: 'ele', w: 'multi', peso: .8}],
  ['Minivan de los noventa', 'minivan', {L: 4.75, W: 1.92, H: 1.72, b: 2.88, yn: .82, kc: 3, pr: 1.4, c: .6, f: 'rect', p: [.4, .13, 3], t: 'vertical', w: 'tapon', d: N, x: 'moldura', peso: .7}],
  ['Monovolumen compacto', 'minivan', {L: 4.27, W: 1.74, H: 1.68, b: 2.7, vd: .78, r: .315, yc: 1.03, yn: .78, pr: 1.7, cab: -.08, c: .2, f: 'cuadro', p: [.4, .16, 2], t: 'alta', w: 'tapon', x: 'barras', peso: 1.4}],
  ['Monovolumen económico', 'minivan', {L: 4.45, W: 1.73, H: 1.7, b: 2.74, vd: .8, r: .315, cl: .2, yc: 1.03, yn: .82, pr: 1.5, cab: .04, c: .3, f: 'rasgado', p: [.52, .22, 2, 'marco'], t: 'ele', w: 'cinco', peso: 1.6}],
  // Pickups
  ['Pickup japonesa doble cabina', 'pickup', {L: 5.26, W: 1.85, H: 1.81, b: 3.15, c: .35, f: 'cuadro', p: [.42, .28, 2, 'marco'], t: 'vertical', w: 'cinco', peso: 3}],
  ['Pickup de trabajo cabina sencilla', 'pickup', {L: 5.0, W: 1.72, H: 1.62, b: 2.95, r: .33, cl: .23, yc: 1.02, yn: .86, yt: 1.02, pr: .95, kc: 4.5, c: .9, f: 'rect', p: [.5, .15, 3], t: 'vertical', w: 'acero', d: N, x: 'sencilla', peso: 3}],
  ['Pickup de trabajo doble cabina', 'pickup', {L: 5.2, W: 1.76, H: 1.68, b: 3.0, r: .34, cl: .25, yc: 1.05, yn: .88, yt: 1.06, pr: 1.05, kc: 4, c: .7, f: 'cuadro', p: [.44, .2, 2, 'marco'], t: 'vertical', w: 'acero', d: K, peso: 2.5}],
  ['Pickup chica italiana', 'pickup', {L: 4.45, W: 1.66, H: 1.58, b: 2.72, vd: .82, r: .3, cl: .19, yc: 1.0, yn: .78, yt: 1.03, pr: 1.45, kc: 2.4, c: .3, f: 'almendra', p: [.42, .16, 1], t: 'vertical', w: 'tapon', x: 'sencilla', peso: 1.6}],
  ['Pickup urbana', 'pickup', {L: 4.98, W: 1.84, H: 1.75, b: 3.0, cl: .26, yc: 1.12, yn: .95, yt: 1.14, kc: 4, c: .6, f: 'cuadro', p: [.52, .24, 1, 'panal'], t: 'vertical', w: 'negros', peso: 1.2}],
  ['Pickup americana grande', 'pickup', {L: 5.7, W: 2.02, H: 1.95, b: 3.55, vd: 1.0, r: .41, cl: .33, yc: 1.27, yn: 1.12, yt: 1.29, kc: 4.5, c: .7, f: 'alto', p: [.56, .4, 2, 'marco'], t: 'vertical', w: 'multi', d: K, peso: 1.8}],
  ['Pickup americana negra', 'pickup', {L: 5.65, W: 2.02, H: 1.94, b: 3.5, vd: 1.0, r: .41, cl: .33, yc: 1.25, yn: 1.08, yt: 1.27, kc: 4, c: .6, f: 'delgado', p: [.6, .42, 0, 'panal'], t: 'vertical', w: 'negros', d: N, peso: 1.4}],
  ['Pickup americana de los noventa', 'pickup', {L: 5.4, W: 1.96, H: 1.8, b: 3.35, r: .38, cl: .29, yc: 1.16, yn: 1.02, yt: 1.16, pr: 1.0, kc: 5, c: .95, f: 'doble', p: [.46, .24, 2, 'marco'], t: 'vertical', w: 'multi', d: K, x: 'sencilla', peso: 1.5}],
  ['Pickup mediana americana', 'pickup', {L: 5.4, W: 1.89, H: 1.8, b: 3.26, yc: 1.16, yn: 1.0, yt: 1.18, c: .45, f: 'delgado', p: [.48, .3, 1, 'partida'], t: 'vertical', w: 'cinco', peso: 1.3}],
  // Vans
  ['Van de pasajeros recta', 'van', {L: 4.84, W: 1.69, H: 1.98, b: 2.57, vd: 1.05, yn: .84, pr: .7, cab: -.86, kc: 3.5, c: .75, f: 'cuadro', p: [.46, .14, 2], t: 'vertical', w: 'tapon', peso: 1.6}],
  ['Van de pasajeros larga', 'van', {L: 5.55, W: 1.9, H: 2.24, b: 3.1, vd: 1.05, r: .345, yc: 1.1, yn: .84, cab: -.7, c: .55, f: 'almendra', p: [.44, .2, 2], t: 'vertical', w: 'tapon', peso: 1.3}],
  ['Van europea de carga', 'van', {L: 5.4, W: 1.95, H: 2.4, b: 3.2, vd: 1.0, r: .35, yc: 1.14, yn: .86, pr: 1.0, cab: -.42, c: .45, f: 'gota', p: [.44, .22, 1], t: 'vertical', w: 'acero', d: N, x: 'carga', peso: .9}],
  ['Furgoneta chica de reparto', 'van', {L: 4.4, W: 1.78, H: 1.82, b: 2.7, vd: .88, r: .315, yc: 1.05, yn: .82, pr: 1.25, cab: .0, c: .35, f: 'cuadro', p: [.42, .16, 2], t: 'vertical', w: 'acero', d: N, x: 'carga', peso: 1.2}],
];

const r3 = v => +v.toFixed(3);
/** Convierte los números de un diseño en contorno, cabina, puertas y ejes. */
function construir([nombre, clase, cambios], n) {
  const o = {...CLASES[clase], c: .3, ...cambios}, x = new Set((o.x || '').split(' ').filter(Boolean)), M = o.L / 2, eD = M - o.vd, eT = eD - o.b, arco = o.r * 1.17, dos = o.dos || x.has('dos'), sencilla = x.has('sencilla'), pick = clase === 'pickup';
  const cp = eD - o.cab, cf = cp - (o.H - o.yc) * o.pr;
  const caja1 = -M + .13, cb = pick ? (sencilla ? cf - 1.12 : cf - 1.62) - (o.H - o.yt) * o.rr : -M + o.cola, ct = Math.min(cb + (o.H - o.yt) * o.rr, cf - .5);
  const baja = t => o.yc - (o.yc - o.yn) * t ** o.kc, larg = M - cp, frente = [.3, .55, .76, .9, .97].map(t => [cp + larg * t, baja(t)]), cinta = o.yt + (o.yc - o.yt) * .5;
  const cola = clase === 'sedan' || clase === 'cupe' ? [[-M, o.yt - .15 + .06 * o.c], [-M + .05, o.yt - .035 + .02 * o.c], [-M + .16, o.yt]] : [[-M, o.yt - .1], [-M + .04, o.yt]];
  const medio = pick ? [[cb - .05, o.yt], [cb + .06, o.yt - .02]] : cb > -M + .3 ? [[cb, o.yt + .01]] : [];
  const perfil = [...cola, ...medio, [(cb + cp) / 2, cinta], [cp, o.yc], ...frente, [M, o.yn]].map(p => p.map(r3)).sort((a, b) => a[0] - b[0]);
  const zf = Math.min(cp - .28, eD - arco - .05), piso = zf - (o.b > 2.8 ? 1.06 : .98); let puertas, postes;
  if (x.has('carga')) { puertas = [zf - .95, zf]; postes = [zf - .95]; }
  else if (dos || sencilla) { const p = Math.max(sencilla ? cb + .12 : eT + arco + .1, zf - (sencilla ? 1.0 : 1.22)); puertas = [p, zf]; postes = sencilla ? [] : [p]; }
  else { const a = Math.max(eT + arco * .55, piso - .86, pick ? cb + .06 : -9); puertas = [a, piso, zf]; postes = o.tres || x.has('tres') ? [a - .04, piso] : [piso]; if (clase === 'van') postes = [a, piso, zf - .06]; }
  const [gw, gh, nb, estilo = 'barras'] = o.p;
  return ['d' + String(n + 1).padStart(3, '0'), {nombre, clase, base: o.base, largo: o.L, ancho: o.W, alto: o.H, rueda: o.r, ejes: [r3(eT), r3(eD)], claro: o.cl, perfil, cabina: [cb, ct, cf, cp].map(r3), postes: postes.filter(p => p > cb + .15 && p < cp - .15).map(r3), puertas: puertas.map(r3), cuadrado: o.c,
    faro: o.f, parrilla: [gw, gh, nb], rejilla: estilo, trasera: o.t, rines: o.w, defensa: o.d, faldon: !!o.faldon || x.has('faldon'), barras: x.has('barras'), moldura: x.has('moldura'), aleron: x.has('aleron'), toma: x.has('toma'), techoNegro: x.has('techo'), refaccion: x.has('refaccion'), ...(pick ? {caja: [r3(caja1), r3(cb - .12)]} : {}), ...(x.has('carga') ? {ciego: r3(zf - .95)} : {}), peso: o.peso}];
}
export const CATALOGO = Object.fromEntries(DISENOS.map(construir));
// Taxis: dos sedanes del catálogo con los colores de la Ciudad de México.
for (const [id, de] of [['taxi1', 'Sedán cuadrado de los noventa'], ['taxi2', 'Sedán económico alto'], ['taxi3', 'Sedán subcompacto 2010']]) CATALOGO[id] = {...Object.values(CATALOGO).find(e => e.nombre === de), nombre: 'Taxi · ' + de.toLowerCase(), tonos: ['#c9246b', '#efeee9'], copete: true, peso: 0, taxi: true};

const mezcla = f => { const l = Object.entries(CATALOGO).map(([id, e]) => [id, f(e)]).filter(p => p[1] > 0), s = l.reduce((t, p) => t + p[1], 0); return l.map(([id, p]) => [id, p / s]); };
/** Reparto aproximado del parque: [diseño, probabilidad]. En la avenida hay taxis y más vehículos de trabajo. */
export const MEZCLA = mezcla(e => e.taxi ? .7 : e.peso * (e.base === 'van' ? .3 : 1)), MEZCLA_AVENIDA = mezcla(e => e.taxi ? 6 : e.peso * (e.base === 'van' ? 2 : e.base === 'pickup' ? 1.2 : 1));
export function tipoAlAzar(u, lista = MEZCLA) { for (const [tipo, peso] of lista) if ((u -= peso) < 0) return tipo; return lista[0][0]; }

/** Pinturas más comunes, repetidas según se ven en la calle (blancos, platas, grises y negros), y otras menos frecuentes. */
export const PINTURAS = ['#e9e9e5', '#eeeeea', '#e4e5e3', '#dfe2e2', '#b4b9bd', '#c0c4c6', '#a5aaae', '#8b9195', '#70767b', '#5c6166', '#44494e', '#1b1d20', '#24272b', '#101214', '#8f1a1f', '#b3262b', '#c23a2e', '#5b2127', '#243f6b', '#2f62a0', '#5b8db5', '#1f4a4f', '#3f5a43', '#6b7a5a', '#a99f8c', '#c9bda3', '#8a6f55', '#5a4636', '#b8622a', '#cf9a2e'];
const PESOS = [6, 5, 5, 4, 5, 4, 4, 3, 4, 3, 3, 4, 3, 3, 2, 2, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, .6], CLARAS = 7;
const elegirPintura = (u, n) => { let t = u * PESOS.slice(0, n).reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) if ((t -= PESOS[i]) < 0) return PINTURAS[i]; return PINTURAS[0]; };
/** Las camionetas de pasajeros y de carga casi siempre son claras. */
export const pinturaDe = (tipo, u) => CATALOGO[tipo]?.taxi ? '#ffffff' : elegirPintura(u, CATALOGO[tipo]?.base === 'van' ? CLARAS : PINTURAS.length);
