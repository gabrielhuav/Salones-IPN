// construir.js · Convierte unas cuantas medidas en el contorno, la cabina, las puertas y los ejes de un auto. Sin three.
// Medidas en metros: L largo, W ancho, H alto, b distancia entre ejes, vd voladizo delantero, r radio de rueda, cl altura libre.
// Alturas de la carrocería: yc base del parabrisas, yn nariz, yt cajuela. Ángulos de cristales: pr parabrisas y rr medallón (avance por metro de alto).
// cab: del eje delantero a la base del parabrisas; cola: largo de la cajuela; kc: qué tan recto es el cofre; c: 0 redondeado … 1 cuadrado.
// f: faros, p: parrilla [semiancho, alto, barras, estilo], t: calaveras, w: rines, d: defensas, x: detalles.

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
const N = 'negra', K = 'cromo', C = {d: K, moderno: false};
/** Estilos por época. Cada renglón de autos-clasicos.js y autos-recientes.js parte de uno: toma sus proporciones, las ajusta a sus medidas y cambia lo que lo distingue. */
const ESTILOS = {
  // Sedanes grandes americanos
  us50: ['sedan', {L: 4.95, W: 1.9, H: 1.6, b: 2.92, vd: .8, r: .36, cl: .2, yc: 1.09, yn: .93, yt: 1.03, pr: .72, rr: .85, cab: .36, cola: 1.0, kc: 3, c: .2, f: 'redondo', p: [.6, .2, 3, 'marco'], t: 'chica', w: 'cara', ...C, ep: 1950}],
  us55: ['sedan', {L: 5.0, W: 1.88, H: 1.54, b: 2.92, vd: .82, r: .35, cl: .19, yc: 1.05, yn: .94, yt: 1.02, pr: .7, rr: .8, cab: .4, cola: 1.12, kc: 4, c: .42, f: 'redondo', p: [.7, .2, 3, 'marco'], t: 'aleta', w: 'cara', ...C, x: 'cromada', aleta: .06, ep: 1955}],
  us59: ['sedan', {L: 5.36, W: 2.0, H: 1.42, b: 3.02, vd: .86, r: .35, cl: .17, yc: .98, yn: .84, yt: .93, pr: .8, rr: .85, cab: .5, cola: 1.3, kc: 5.5, c: .85, f: 'doble', p: [.72, .16, 3, 'marco'], t: 'aleta', w: 'cara', ...C, x: 'cromada', aleta: .14, ep: 1959}],
  us62: ['sedan', {L: 5.3, W: 2.0, H: 1.41, b: 3.02, vd: .84, r: .35, cl: .17, yc: .96, yn: .85, yt: .93, pr: 1.0, rr: 1.0, cab: .52, cola: 1.25, kc: 6, c: .95, f: 'doble', p: [.62, .17, 4, 'marco'], t: 'redonda', w: 'copa', ...C, x: 'cromada', ep: 1962}],
  us66: ['sedan', {L: 5.35, W: 2.0, H: 1.41, b: 3.02, vd: .84, r: .35, cl: .17, yc: .97, yn: .87, yt: .95, pr: 1.15, rr: 1.15, cab: .52, cola: 1.25, kc: 5.5, c: .85, f: 'doble', p: [.62, .18, 4, 'marco'], t: 'ancha', w: 'copa', ...C, ep: 1966}],
  us70: ['sedan', {L: 5.5, W: 2.02, H: 1.4, b: 3.05, vd: .9, r: .355, cl: .17, yc: .98, yn: .88, yt: .96, pr: 1.35, rr: 1.35, cab: .58, cola: 1.25, kc: 5, c: .8, f: 'doble', p: [.64, .2, 4, 'marco'], t: 'ancha', w: 'copa', ...C, ep: 1970}],
  us76: ['sedan', {L: 5.6, W: 2.02, H: 1.4, b: 3.05, vd: .94, r: .355, cl: .17, yc: .98, yn: .9, yt: .97, pr: 1.35, rr: 1.2, cab: .6, cola: 1.25, kc: 6, c: .95, f: 'doblec', p: [.42, .24, 0, 'vertical'], t: 'vertical', w: 'copa', ...C, x: 'moldura', ep: 1976}],
  us82: ['sedan', {L: 5.38, W: 1.95, H: 1.43, b: 2.95, vd: .94, r: .35, cl: .17, yc: .98, yn: .88, yt: .99, pr: 1.2, rr: 1.0, cab: .56, cola: 1.15, kc: 6, c: 1, f: 'doblec', p: [.46, .22, 0, 'vertical'], t: 'vertical', w: 'copa', ...C, x: 'moldura', ep: 1982}],
  us92: ['sedan', {L: 5.0, W: 1.86, H: 1.4, b: 2.76, vd: 1.0, r: .325, cl: .17, yc: .93, yn: .72, yt: .99, pr: 1.6, rr: 1.55, cab: .3, cola: .72, kc: 2.6, c: .3, f: 'rasgado', p: [.4, .08, 1], t: 'ancha', w: 'cinco', x: 'moldura', ep: 1992}],
  // Compactos americanos
  co62: ['sedan', {L: 4.65, W: 1.79, H: 1.38, b: 2.72, vd: .76, r: .325, cl: .18, yc: .95, yn: .83, yt: .92, pr: 1.0, rr: 1.0, cab: .46, cola: .98, kc: 5.5, c: .85, f: 'redondo', p: [.62, .16, 4, 'marco'], t: 'redonda', w: 'copa', ...C, ep: 1962}],
  co70: ['sedan', {L: 4.85, W: 1.81, H: 1.37, b: 2.78, vd: .82, r: .33, cl: .18, yc: .95, yn: .84, yt: .93, pr: 1.2, rr: 1.15, cab: .5, cola: 1.0, kc: 5.5, c: .85, f: 'redondo', p: [.62, .16, 3, 'marco'], t: 'ancha', w: 'copa', ...C, ep: 1970}],
  co79: ['sedan', {L: 4.92, W: 1.82, H: 1.38, b: 2.72, vd: .9, r: .33, cl: .18, yc: .95, yn: .84, yt: .95, pr: 1.2, rr: 1.05, cab: .5, cola: 1.0, kc: 6, c: 1, f: 'rect', p: [.6, .17, 4, 'marco'], t: 'ancha', w: 'copa', ...C, x: 'moldura', ep: 1979}],
  co85: ['sedan', {L: 4.55, W: 1.74, H: 1.36, b: 2.6, vd: .94, r: .305, cl: .18, yc: .92, yn: .79, yt: .94, pr: 1.2, rr: 1.05, cab: .26, cola: .78, kc: 4.5, c: .95, f: 'rect', p: [.55, .13, 4], t: 'ancha', w: 'tapon', d: N, x: 'moldura', ep: 1985}],
  // Cupés americanos
  cu50: ['cupe', {L: 5.0, W: 1.9, H: 1.55, b: 2.92, vd: .82, r: .355, cl: .19, yc: 1.05, yn: .92, yt: 1.0, pr: .75, rr: 1.0, cab: .42, cola: 1.15, kc: 4.4, c: .5, f: 'redondo', p: [.65, .2, 3, 'marco'], t: 'chica', w: 'cara', ...C, x: 'hardtop cromada', ep: 1952}],
  cu60: ['cupe', {L: 5.3, W: 2.0, H: 1.39, b: 3.02, vd: .84, r: .35, cl: .17, yc: .95, yn: .85, yt: .93, pr: 1.05, rr: 1.35, cab: .54, cola: 1.35, kc: 5.5, c: .88, f: 'doble', p: [.62, .17, 4, 'marco'], t: 'redonda', w: 'copa', ...C, x: 'hardtop cromada', ep: 1963}],
  cu67: ['cupe', {L: 4.65, W: 1.8, H: 1.3, b: 2.74, vd: .8, r: .335, cl: .16, yc: .91, yn: .81, yt: .9, pr: 1.25, rr: 1.4, cab: .66, cola: .92, kc: 5, c: .75, f: 'redondo', p: [.6, .16, 0, 'panal'], t: 'cuadro', w: 'copa', ...C, x: 'hardtop', ep: 1967}],
  cu71: ['cupe', {L: 5.1, W: 1.95, H: 1.33, b: 2.92, vd: .9, r: .35, cl: .16, yc: .94, yn: .83, yt: .94, pr: 1.5, rr: 1.9, cab: .66, cola: .85, kc: 4, c: .55, f: 'doble', p: [.6, .15, 0, 'panal'], t: 'ancha', w: 'cinco', ...C, x: 'hardtop', ep: 1971}],
  cu77: ['cupe', {L: 5.35, W: 1.97, H: 1.34, b: 2.92, vd: .98, r: .35, cl: .16, yc: .96, yn: .88, yt: .96, pr: 1.5, rr: 1.3, cab: .74, cola: 1.1, kc: 5.5, c: .85, f: 'doblec', p: [.4, .24, 0, 'vertical'], t: 'vertical', w: 'copa', ...C, x: 'moldura', pilar: .5, ep: 1977}],
  cu84: ['cupe', {L: 4.75, W: 1.8, H: 1.32, b: 2.58, vd: .98, r: .325, cl: .16, yc: .91, yn: .75, yt: .95, pr: 1.6, rr: 1.9, cab: .5, cola: .6, kc: 3.8, c: .8, f: 'doblec', p: [.42, .1, 3], t: 'ancha', w: 'cinco', d: undefined, x: 'moldura', ep: 1984}],
  cu95: ['cupe', {L: 4.55, W: 1.78, H: 1.32, b: 2.58, vd: .95, r: .32, cl: .15, yc: .9, yn: .65, yt: .96, pr: 1.75, rr: 2.1, cab: .32, cola: .48, kc: 2.2, c: .2, f: 'rasgado', p: [.4, .06, 1], t: 'ancha', w: 'cinco', ep: 1995}],
  // Europeos y japoneses
  eu54: ['sedan', {L: 4.2, W: 1.6, H: 1.5, b: 2.45, vd: .72, r: .32, cl: .18, yc: 1.02, yn: .88, yt: .95, pr: .7, rr: .85, cab: .34, cola: .78, kc: 3, c: .3, f: 'redondo', p: [.4, .2, 4, 'marco'], t: 'chica', w: 'copa', ...C, ep: 1955}],
  eu64: ['sedan', {L: 4.1, W: 1.55, H: 1.42, b: 2.42, vd: .72, r: .3, cl: .18, yc: .95, yn: .82, yt: .92, pr: .95, rr: .95, cab: .36, cola: .78, kc: 5, c: .9, f: 'redondo', p: [.6, .14, 4, 'marco'], t: 'cuadro', w: 'copa', ...C, ep: 1965}],
  eu74: ['sedan', {L: 4.25, W: 1.6, H: 1.4, b: 2.46, vd: .76, r: .3, cl: .18, yc: .94, yn: .81, yt: .93, pr: 1.15, rr: 1.15, cab: .38, cola: .76, kc: 4.5, c: .8, f: 'doble', p: [.62, .14, 4, 'marco'], t: 'cuadro', w: 'copa', ...C, ep: 1974}],
  eu84: ['sedan', {L: 4.4, W: 1.68, H: 1.4, b: 2.55, vd: .82, r: .3, cl: .18, yc: .93, yn: .78, yt: .94, pr: 1.15, rr: 1.1, cab: .3, cola: .72, kc: 4.5, c: .9, f: 'rect', p: [.55, .12, 4], t: 'ancha', w: 'tapon', d: N, x: 'moldura', ep: 1984}],
  eu93: ['sedan', {L: 4.5, W: 1.7, H: 1.41, b: 2.62, vd: .86, r: .305, cl: .17, yc: .93, yn: .73, yt: .97, pr: 1.4, rr: 1.4, cab: .26, cola: .62, kc: 2.8, c: .45, f: 'cuadro', p: [.42, .1, 2, 'marco'], t: 'cuadro', w: 'tapon', x: 'moldura', ep: 1993}],
  // Hatchbacks
  hb62: ['hatch', {L: 3.6, W: 1.48, H: 1.45, b: 2.3, vd: .62, r: .285, cl: .18, yc: .97, yn: .82, yt: .98, pr: .8, rr: .35, cab: .2, cola: .07, kc: 3.4, c: .6, f: 'redondo', p: [.5, .14, 4, 'marco'], t: 'chica', w: 'copa', ...C, ep: 1962}],
  hb75: ['hatch', {L: 3.8, W: 1.58, H: 1.38, b: 2.4, vd: .72, r: .285, cl: .18, yc: .93, yn: .78, yt: .97, pr: 1.15, rr: .95, cab: .26, cola: .1, kc: 4, c: .75, f: 'redondo', p: [.55, .13, 4], t: 'cuadro', w: 'acero', d: K, ep: 1975}],
  hb86: ['hatch', {L: 3.85, W: 1.6, H: 1.39, b: 2.42, vd: .76, r: .285, cl: .18, yc: .93, yn: .75, yt: .97, pr: 1.25, rr: .7, cab: .2, cola: .08, kc: 3.4, c: .75, f: 'rect', p: [.45, .1, 3], t: 'cuadro', w: 'tapon', d: N, x: 'moldura', ep: 1986}],
  hb95: ['hatch', {L: 3.9, W: 1.67, H: 1.42, b: 2.48, vd: .78, r: .29, cl: .17, yc: .94, yn: .71, yt: 1.0, pr: 1.45, rr: .65, cab: .18, cola: .08, kc: 2.4, c: .3, f: 'gota', p: [.36, .07, 1], t: 'vertical', w: 'tapon', d: N, ep: 1995}],
  // Vagonetas
  va56: ['vagon', {L: 4.95, W: 1.9, H: 1.58, b: 2.92, vd: .82, r: .355, cl: .19, yc: 1.06, yn: .93, yt: 1.03, pr: .75, rr: .5, cab: .4, cola: .1, kc: 4.6, c: .6, f: 'redondo', p: [.68, .2, 3, 'marco'], t: 'chica', w: 'cara', ...C, x: 'tres cromada', ep: 1956}],
  va66: ['vagon', {L: 5.3, W: 1.98, H: 1.46, b: 3.0, vd: .84, r: .35, cl: .18, yc: .98, yn: .87, yt: .98, pr: 1.05, rr: .55, cab: .5, cola: .1, kc: 5.5, c: .9, f: 'doble', p: [.62, .17, 4, 'marco'], t: 'vertical', w: 'copa', ...C, x: 'tres barras', ep: 1966}],
  va80: ['vagon', {L: 4.85, W: 1.82, H: 1.42, b: 2.7, vd: .92, r: .325, cl: .18, yc: .95, yn: .83, yt: .97, pr: 1.2, rr: .5, cab: .4, cola: .1, kc: 5, c: .95, f: 'rect', p: [.56, .15, 4], t: 'vertical', w: 'copa', ...C, x: 'tres barras moldura', ep: 1980}],
  // Convertibles
  ro55: ['cupe', {L: 4.3, W: 1.66, H: 1.26, b: 2.5, vd: .74, r: .32, cl: .15, yc: .88, yn: .72, yt: .84, pr: .85, rr: 1.2, cab: .72, cola: .95, kc: 3, c: .3, f: 'redondo', p: [.36, .16, 0, 'vertical'], t: 'chica', w: 'rayos', ...C, x: 'abierto', ep: 1957}],
  ro65: ['cupe', {L: 4.7, W: 1.84, H: 1.33, b: 2.76, vd: .82, r: .335, cl: .16, yc: .92, yn: .82, yt: .91, pr: 1.1, rr: 1.4, cab: .6, cola: 1.0, kc: 5, c: .8, f: 'doble', p: [.6, .16, 3, 'marco'], t: 'cuadro', w: 'cara', ...C, x: 'abierto cromada', ep: 1965}],
  ro95: ['cupe', {L: 4.2, W: 1.74, H: 1.3, b: 2.45, vd: .82, r: .315, cl: .14, yc: .86, yn: .64, yt: .9, pr: 1.5, rr: 1.6, cab: .42, cola: .7, kc: 2.4, c: .2, f: 'almendra', p: [.36, .08, 1], t: 'gota', w: 'cinco', x: 'abierto', ep: 1998}],
  // Todoterreno
  tt60: ['suv', {L: 3.9, W: 1.68, H: 1.85, b: 2.35, vd: .55, r: .38, cl: .3, yc: 1.2, yn: 1.08, yt: 1.18, pr: .22, rr: .08, cab: .36, cola: .05, kc: 7, c: 1, f: 'redondo', p: [.42, .3, 0, 'vertical'], t: 'chica', w: 'acero', ...C, faldon: false, tumba: .08, ep: 1965}],
  tt78: ['suv', {L: 4.7, W: 1.98, H: 1.82, b: 2.7, vd: .82, r: .39, cl: .3, yc: 1.2, yn: 1.1, yt: 1.2, pr: .7, rr: .3, cab: .42, cola: .08, kc: 6, c: 1, f: 'rect', p: [.56, .22, 3, 'marco'], t: 'vertical', w: 'copa', ...C, faldon: false, tumba: .15, x: 'moldura', ep: 1978}],
  tt92: ['suv', {L: 4.5, W: 1.76, H: 1.72, b: 2.6, vd: .78, r: .36, cl: .26, yc: 1.1, yn: .92, yt: 1.12, pr: 1.1, rr: .4, cab: .3, cola: .08, kc: 3.6, c: .75, f: 'rect', p: [.46, .16, 3], t: 'vertical', w: 'cinco', d: N, faldon: false, x: 'moldura barras', ep: 1992}],
  // Pickups
  pi62: ['pickup', {L: 4.95, W: 1.95, H: 1.8, b: 2.98, vd: .8, r: .38, cl: .27, yc: 1.2, yn: 1.06, yt: 1.13, pr: .5, rr: .15, cab: .2, kc: 6, c: .8, f: 'redondo', p: [.72, .2, 2, 'marco'], t: 'chica', w: 'copa', ...C, faldon: false, tumba: .13, x: 'sencilla', ep: 1962}],
  pi72: ['pickup', {L: 5.1, W: 1.98, H: 1.78, b: 3.0, vd: .86, r: .385, cl: .27, yc: 1.2, yn: 1.07, yt: 1.14, pr: .75, rr: .15, cab: .24, kc: 6, c: .85, f: 'redondo', p: [.66, .22, 2, 'marco'], t: 'vertical', w: 'copa', ...C, faldon: false, tumba: .15, x: 'sencilla', ep: 1972}],
  pi84: ['pickup', {L: 5.0, W: 1.98, H: 1.78, b: 2.98, vd: .86, r: .385, cl: .27, yc: 1.18, yn: 1.05, yt: 1.15, pr: .8, rr: .15, cab: .24, kc: 6, c: 1, f: 'rect', p: [.64, .24, 3, 'marco'], t: 'vertical', w: 'copa', ...C, faldon: false, tumba: .15, x: 'sencilla moldura', ep: 1984}],
  pi75: ['pickup', {L: 4.35, W: 1.6, H: 1.56, b: 2.6, vd: .74, r: .33, cl: .23, yc: 1.02, yn: .88, yt: .98, pr: .85, rr: .15, cab: .2, kc: 5, c: .85, f: 'doble', p: [.6, .15, 3, 'marco'], t: 'vertical', w: 'acero', ...C, faldon: false, tumba: .14, x: 'sencilla', ep: 1976}],
  // Camionetas cerradas
  vn62: ['van', {L: 4.3, W: 1.75, H: 1.95, b: 2.35, vd: 1.0, r: .33, cl: .2, yc: 1.2, yn: 1.08, yt: 1.2, pr: .3, rr: .06, cab: -.9, cola: .04, kc: 1.4, c: .4, f: 'redondo', p: [.4, .1, 2], t: 'chica', w: 'copa', ...C, niebla: false, ep: 1963}],
  vn76: ['van', {L: 4.9, W: 2.02, H: 2.05, b: 2.9, vd: .8, r: .36, cl: .22, yc: 1.24, yn: 1.08, yt: 1.22, pr: .62, rr: .1, cab: -.06, cola: .04, kc: 5, c: .85, f: 'redondo', p: [.55, .2, 3, 'marco'], t: 'vertical', w: 'copa', ...C, ep: 1976}],
  // Actuales
  s05: ['sedan', {c: .3, f: 'almendra', p: [.42, .13, 2, 'marco'], t: 'cuadro', w: 'cinco', ep: 2005}],
  s14: ['sedan', {c: .22, pr: 1.7, rr: 1.85, cola: .44, f: 'rasgado', p: [.44, .2, 3, 'marco'], t: 'ele', w: 'multi', ep: 2014}],
  s21: ['sedan', {c: .28, pr: 1.8, rr: 2.3, cola: .32, f: 'delgado', p: [.56, .24, 4, 'panal'], t: 'barra', w: 'multi', ep: 2021}],
  h05: ['hatch', {c: .25, f: 'gota', p: [.42, .13, 1, 'partida'], t: 'vertical', w: 'cinco', ep: 2005}],
  h15: ['hatch', {c: .25, f: 'rasgado', p: [.44, .2, 2, 'panal'], t: 'gota', w: 'multi', ep: 2015}],
  vagon05: ['vagon', {c: .3, f: 'cuadro', p: [.44, .14, 2], t: 'vertical', w: 'cinco', x: 'barras', ep: 2006}],
  u04: ['suv', {c: .5, f: 'cuadro', p: [.46, .18, 2, 'marco'], t: 'vertical', w: 'cinco', x: 'barras', ep: 2004}],
  u13: ['suv', {c: .3, f: 'rasgado', p: [.46, .2, 2, 'marco'], t: 'ele', w: 'cinco', x: 'barras', ep: 2013}],
  u22: ['suv', {c: .35, f: 'partido', p: [.6, .28, 4, 'panal'], t: 'barra', w: 'negros', x: 'barras', ep: 2022}],
  c05: ['cupe', {c: .25, f: 'almendra', p: [.42, .12, 1], t: 'gota', w: 'cinco', ep: 2005}],
  c18: ['cupe', {c: .2, f: 'delgado', p: [.5, .22, 0, 'panal'], t: 'barra', w: 'negros', ep: 2018}],
  m05: ['minivan', {c: .3, f: 'cuadro', p: [.42, .13, 2], t: 'vertical2', w: 'cinco', ep: 2005}],
  p05: ['pickup', {c: .55, f: 'cuadro', p: [.48, .24, 2, 'marco'], t: 'vertical', w: 'cinco', d: K, ep: 2005}],
  p20: ['pickup', {c: .5, f: 'partido', p: [.56, .34, 3, 'marco'], t: 'vertical', w: 'multi', ep: 2020}],
  v05: ['van', {c: .5, f: 'cuadro', p: [.44, .15, 2], t: 'vertical', w: 'tapon', d: N, ep: 2005}],
};

/** Claves de modernos-dibujo.js que puede llevar un renglón. */
const RASGOS = ['d', 'lin', 'clad', 'antena', 'quemacocos', 'nervios', 'estribo', 'tapa', 'rollbar', 'camper', 'pl', 'pil', 'redilas', 'contra', 'lat', 'boca', 'ala', 'alaN'];

const r3 = v => +v.toFixed(3);
/** Convierte los números de un diseño en contorno, cabina, puertas y ejes. */
export function construir([nombre, clase, ...resto], base0 = CLASES[clase]) {
  const cambios = resto.at(-1), k = base0, base = {...k, c: k.c ?? .3};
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
  if (x.has('hardtop')) postes = [];
  const extra = {}; for (const k of ['cromada', 'abierto', 'faldillas', 'hardtop', 'dentro', 'oculto']) if (x.has(k)) extra[k] = true; for (const [k, v] of [['aleta', o.aleta], ['techoTono', o.tt], ['bitono', o.bi], ['madera', o.ma], ['franjas', o.fr], ['epoca', o.ep], ['moderno', o.moderno], ['canastilla', x.has('canastilla') || undefined]]) if (v !== undefined) extra[k] = v;
  return {nombre, clase, base: o.base, largo: o.L, ancho: o.W, alto: o.H, rueda: o.r, ejes: [r3(eT), r3(eD)], claro: o.cl, perfil, cabina: [cb, ct, cf, cp].map(r3), postes: postes.filter(p => p > cb + .15 && p < cp - .15).map(r3), puertas: puertas.map(r3), cuadrado: o.c,
    faro: o.f, parrilla: [gw, gh, nb], rejilla: estilo, trasera: o.t, rines: o.w, defensa: o.d, faldon: !!o.faldon || x.has('faldon'), punta: o.punta, tumba: o.tumba, techoCae: o.techoCae, pilar: o.pilar, flotante: !!o.flotante, niebla: o.niebla, colaCurva: o.colaCurva, salpicaderas: !!o.salpicaderas, barras: x.has('barras'), moldura: x.has('moldura'), aleron: x.has('aleron'), toma: x.has('toma'), techoNegro: x.has('techo'), refaccion: x.has('refaccion'), ...(pick ? {caja: [r3(caja1), r3(cb - .12)]} : {}), ...(x.has('carga') ? {ciego: r3(zf - .95)} : {}), peso: o.peso, ...extra, ...(o.rasgos ? {rasgos: o.rasgos} : {})};
}

/** Autos de los años veinte a los cincuenta con salpicaderas separadas (antiguos-dibujo.js). cofre: del radiador al parabrisas; wr: semiancho del radiador; yh: alto del cofre; yb: base de los cristales. */
const ANTIGUOS = {
  an20: {L: 3.5, W: 1.65, H: 1.95, b: 2.54, r: .38, vd: .42, cofre: .82, wr: .3, wc: .62, yh: 1.12, yb: 1.18, zt: .5, salp: 'plana', faro: 'suelto', rejilla: 'vertical', rin: '#1d1f22', radio: .07, cae: .02, caeR: .02, ventanas: 2, ep: 1922, tonos: 'antiguos'},
  an30: {L: 3.95, W: 1.7, H: 1.78, b: 2.63, r: .36, vd: .48, cofre: 1.0, wr: .3, wc: .64, yh: 1.12, yb: 1.16, zt: .52, salp: 'plana', faro: 'suelto', rejilla: 'vertical', rin: '#d8cfae', radio: .1, cae: .05, caeR: .06, ventanas: 2, ep: 1930, tonos: 'antiguos'},
  an36: {L: 4.6, W: 1.78, H: 1.72, b: 2.85, r: .36, vd: .62, cofre: 1.22, wr: .3, wc: .7, yh: 1.14, yb: 1.14, zt: .62, salp: 'gota', faro: 'suelto', rejilla: 'vertical', rin: '#d8cfae', radio: .2, cae: .16, caeR: .4, ventanas: 2, punta: .22, cajuela: true, ep: 1936, tonos: 'antiguos'},
  an41: {L: 4.95, W: 1.86, H: 1.68, b: 2.95, r: .36, vd: .82, cofre: 1.2, wr: .5, wc: .76, yh: 1.1, yb: 1.12, zt: .8, salp: 'bulto', faro: 'salpicadera', rejilla: 'ancha', rin: '#a9b0b5', radio: .24, cae: .24, caeR: .5, ventanas: 2, punta: .2, cajuela: true, ep: 1946, tonos: 'antiguos'},
  pk50: {L: 4.85, W: 1.9, H: 1.85, b: 2.92, r: .38, vd: .78, cofre: 1.12, wr: .52, wc: .76, yh: 1.22, yb: 1.26, salp: 'bulto', faro: 'salpicadera', rejilla: 'ancha', rin: '#a9b0b5', radio: .2, cae: .14, caeR: .03, ventanas: 1, cuerpo: 'pickup', cabina: 1.0, punta: .12, ep: 1950, tonos: 'antiguos'},
};
function construirAntiguo(k, o) {
  const [L, W, H, b] = o.medidas, e = {...k, ...o}, M = L / 2, h = H / k.H, f = (L - b) / (k.L - k.b); for (const c of ['yh', 'yb']) if (o[c] === undefined) e[c] = k[c] * h; for (const c of ['vd', 'zt']) if (o[c] === undefined && k[c]) e[c] = k[c] * f; for (const c of ['wr', 'wc']) if (o[c] === undefined) e[c] = k[c] * W / k.W; if (o.cofre === undefined) e.cofre = k.cofre * b / k.b;
  const eD = M - e.vd, eT = eD - b, zr = eD + e.r * (e.salp === 'bulto' ? 1.25 : e.salp === 'gota' ? .75 : .15), zc = zr - e.cofre, zt = e.cuerpo === 'pickup' || e.cuerpo === 'redilas' ? zc - (e.cabina ?? 1.0) : -M + e.zt;
  return {clase: 'antiguo', base: 'antiguo', largo: L, ancho: W, alto: H, rueda: e.r, ejes: [r3(eT), r3(eD)], claro: .3, cabina: [zt, zt + e.caeR, zc - e.cae, zc].map(r3), cuerpo: e.cuerpo ?? 'sedan', salpica: e.salp, zr: r3(zr), wr: r3(e.wr), wc: r3(e.wc), yh: r3(e.yh), yb: r3(e.yb), faro: e.faro, rejilla: e.rejilla, rin: e.rin, radio: e.radio, cae: e.cae, caeR: e.caeR, ventanas: e.ventanas, punta: e.punta ?? .02, cajuela: !!e.cajuela, blanca: !!e.blanca, refaccion: !!e.refaccion, techoTono: e.tt, bitono: e.bi, madera: e.ma, epoca: e.ep, peso: e.peso};
}

const TIPOS = {sedan: 'Sedán', hatch: 'Auto de cinco puertas', suv: 'Camioneta', vagon: 'Vagoneta', cupe: 'Cupé', minivan: 'Minivan', pickup: 'Pickup', van: 'Camioneta cerrada', antiguo: 'Auto antiguo'}, LISTAS = {p: true}, NUMERO = /^-?\d*\.?\d+$/;
/** Lee un renglón: «estilo largo ancho alto entre-ejes(cm) clave:valor marca marca». Las marcas sueltas son detalles; con «-» delante se quita uno del estilo. */
export function desdeRenglon(texto, numero) {
  const [estilo, L, W, H, b, ...resto] = texto.trim().split(/\s+/), medidas = [L, W, H, b].map(v => v / 100), o = {}, pone = [], quita = [];
  for (const t of resto) { const i = t.indexOf(':'); if (i < 0) { if (t[0] === '-') quita.push(t.slice(1)); else pone.push(t); continue; } const k = t.slice(0, i), v = t.slice(i + 1); o[k] = k === 'p' ? v.split('/').map(q => NUMERO.test(q) ? +q : q) : NUMERO.test(v) ? +v : v === 'no' ? undefined : v; }
  const nombrar = (clase, ep) => `${pone.includes('abierto') || /^ro/.test(estilo) ? 'Convertible' : estilo === 'pk50' ? 'Pickup' : TIPOS[clase]} de ${ep} · ${numero}`;
  if (ANTIGUOS[estilo]) { const k = ANTIGUOS[estilo], e = construirAntiguo(k, {...o, medidas, ...Object.fromEntries(pone.map(q => [q, true]))}); e.nombre = nombrar('antiguo', e.epoca); e.peso ??= .5; return e; }
  const [clase, cambios] = ESTILOS[estilo] ?? (() => { throw Error('Estilo desconocido: ' + texto); })(), base = {...CLASES[clase], ...cambios}, x = new Set([...(cambios.x ?? '').split(' '), ...pone]); for (const q of quita) x.delete(q); o.x = [...x].join(' '); const ep = o.ep ?? base.ep;
  o.peso ??= ep < 1960 ? .5 : ep < 1975 ? .8 : ep < 1990 ? 1 : 1.2; return construir([nombrar(clase, ep), clase, medidas, o], base);
}
export const estiloDe = texto => texto.trim().split(/\s+/)[0];

/**
 * Auto definido por lo que se ve en sus fotos (autos-modernos.js): «clase largo ancho alto entre-ejes(cm) clave:valor marca marca».
 * s: silueta de perfil, nariz/parabrisas/techo adelante/techo atrás/medallón/cola. Cada punto es recorrido.altura en % del largo (desde la punta) y del alto; nariz y cola sólo llevan altura.
 * m altura de la cintura a la mitad (%) · vd voladizo delantero · r radio de rueda · cl altura libre · pf y pt qué tan curvas son en planta la punta y la cola (cm) · c 0 redondo … 1 recto · kc forma del cofre
 * v poste trasero (cm) · w rines · d piezas del frente y la cola (modernos-dibujo.js) · pl altura de las placas, frente.cola (%). Marcas: dos, tres, hardtop, flotante, techo, barras, abierto, aleron, refaccion, moldura, cromo, negra, y las de RASGOS.
 * tt color del techo · bi segundo color · fr franjas sobre el cofre · ma costados de madera · fijo color único (los que sólo existieron en uno)
 */
export function desdeFoto(texto, numero) {
  const [clase, L, W, H, b, ...resto] = texto.trim().split(/\s+/), o = {}, x = new Set(); for (const t of resto) { const i = t.indexOf(':'); if (i < 0) x.add(t); else { const v = t.slice(i + 1); o[t.slice(0, i)] = NUMERO.test(v) ? +v : v; } }
  const base = CLASES[clase], [l, a, h, w] = [L, W, H, b].map(v => v / 100), M = l / 2, cm = (k, d) => (o[k] ?? d) / 100, r = cm('r', base.r * 100), cl = cm('cl', base.cl * 100), eD = M - cm('vd', 88), eT = eD - w, arco = r * 1.17, [n, pA, pB, pD, pE, f] = o.s.split('/').map(p => p.split('.').map(Number)), Z = q => M - q / 100 * l, Yh = y => y / 100 * h;
  const cp = Z(pA[0]), cf = Z(pB[0]), ct = Z(pD[0]), cb = Z(pE[0]), yA = Yh(pA[1]), yE = Yh(pE[1]), yN = Yh(n[0]), yT = Yh(f[0]), kc = o.kc ?? 2.2, red = o.c ?? .22, larg = M - cp, pick = clase === 'pickup', hueco = cb < -M + .3;
  const cofre = [.25, .5, .72, .87, .95].map(t => [cp + larg * t, yA - (yA - yN) * t ** kc - (o.chata ? 0 : .035 * (1 - red) * Math.max(0, (t - .8) / .2) ** 2)]), cola = hueco && !pick ? [[-M, yT - .06], [-M + .05, yT]] : [[-M, yT - .05 - .06 * (1 - red)], [-M + .05, yT - .012], [-M + .16, yT]];
  const perfil = [...cola, ...(cb > -M + .2 ? [[cb, yE], ...(pick ? [[cb - .06, yT]] : [])] : []), ...(o.cin ? o.cin.split(',').map(p => p.split('.').map(Number)).map(([q, y]) => [Z(q), Yh(y)]) : [[(cb + cp) / 2, o.m ? Yh(o.m) : (yA + yE) / 2]]), [cp, yA], ...cofre, [M, yN - .02]].map(p => p.map(r3)).sort((p, q) => p[0] - q[0]);
  const dos = x.has('dos'), sencilla = x.has('sencilla'), zf = Math.min(cp - .3, eD - arco - .05), piso = zf - (w > 2.8 ? 1.06 : .98); let puertas, postes; if (x.has('carga')) { puertas = [zf - .95, zf]; postes = [zf - .95]; } else if (dos || sencilla) { const p = Math.max(sencilla ? cb + .12 : eT + arco + .1, zf - (sencilla ? 1.0 : 1.25)); puertas = [p, zf]; postes = sencilla ? [] : [p]; } else { const q = Math.max(eT + arco * .55, piso - .88, pick ? cb + .06 : -9); puertas = [q, piso, zf]; postes = x.has('tres') ? [q - .04, piso] : [piso]; if (clase === 'van') postes = x.has('tres') ? [q, piso, zf - .06] : [piso]; } if (x.has('hardtop')) postes = [];
  const rasgos = {}; for (const k of RASGOS) if (o[k] !== undefined) rasgos[k] = o[k]; else if (x.has(k)) rasgos[k] = true; const si = (k, v = true) => x.has(k) ? {[k]: v} : {}, ep = o.ep ?? 2015;
  return {nombre: `${x.has('abierto') ? 'Convertible' : TIPOS[clase]} de ${ep} · ${numero}`, clase, base: base.base, largo: l, ancho: a, alto: h, rueda: r, ejes: [r3(eT), r3(eD)], claro: cl, perfil, cabina: [cb, ct, cf, cp].map(r3), postes: postes.filter(p => p > cb + .15 && p < cp - .15).map(r3), puertas: puertas.map(r3), cuadrado: red, foto: true,
    faro: 'nada', parrilla: [.4, .02, 0], rejilla: 'lisa', trasera: o.t ?? 'nada', rines: o.w ?? 'cinco', defensa: x.has('cromo') ? K : x.has('negra') ? N : undefined, faldon: x.has('faldon') || !!o.clad, punta: cm('pf', 34), colaCurva: cm('pt', 24), tumba: o.tumba ? o.tumba / 100 : undefined, techoCae: r3(h - Yh(pD[1])), pilar: o.v ? o.v / 100 : undefined, flotante: x.has('flotante'), niebla: false, salpicaderas: x.has('salpicaderas'), barras: x.has('barras'), moldura: x.has('moldura'), aleron: x.has('aleron'), techoNegro: x.has('techo'), refaccion: x.has('refaccion'), peso: o.peso ?? 1, epoca: ep, moderno: ep >= 1998,
    ...(o.ven ? {ventana: o.ven.split(',').map(p => p.split('.').map(Number)).map(([q, a, b]) => [r3(Z(q)), a / 100, b / 100])} : {}), ...(x.has('vc') ? {ventanaCromo: true} : {}), ...(o.nar !== undefined ? {nariz: o.nar / 100} : {}), ...(o.tra !== undefined ? {remate: o.tra / 100} : {}), ...(o.ceja ? {ceja: o.ceja / 100} : {}), ...(x.has('cuadrados') ? {arcoCuadrado: true} : {}),
    ...(o.tt ? {techoTono: o.tt} : {}), ...(o.bi ? {bitono: o.bi} : {}), ...(o.fr ? {franjas: o.fr} : {}), ...(o.fijo ? {fijo: o.fijo} : {}), ...(o.ma ? {madera: o.ma} : {}), ...(o.aleta ? {aleta: o.aleta / 100} : {}), ...si('abierto'), ...si('cromada'), ...si('canastilla'), ...(pick ? {caja: [r3(-M + .13), r3(cb - .12)]} : {}), ...(x.has('carga') ? {ciego: r3(zf - .95)} : {}), rasgos};
}
