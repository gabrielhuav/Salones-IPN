// autos-recientes.js · Autos de los últimos treinta años que también ruedan en la Ciudad de México y no estaban en autos-base.js.
// Mismo formato que autos-clasicos.js. El comentario dice el auto real en que se inspira, sólo como nota: formas propias, sin marca ni emblema.
export const RECIENTES = [
  // De los noventa
  's05 497 189 141 287 c:.15 f:rasgado p:.36/.08/2 t:barra ep:1994 rr:1.7',  // Dodge Intrepid, 1993 a 1997
  's05 436 171 142 264 c:.1 f:redondo p:.3/.05/1 t:gota rr:1.7 ep:1996 w:tapon peso:1.4',  // Dodge Neon, 1995 a 1999
  's05 443 171 142 267 c:.15 f:almendra p:.4/.12/0/panal t:triangulo rr:1.7 ep:2001 peso:1.4',  // Dodge Neon, 2000 a 2005
  's05 476 182 138 274 c:.1 f:rasgado p:.42/.1/0/panal t:barra rr:1.8 ep:1997 peso:1.2',  // Dodge Stratus, 1995 a 2000
  's05 485 179 140 274 c:.15 f:almendra p:.5/.16/1/partida t:cuadro ep:2003 peso:1.2',  // Dodge Stratus, 2001 a 2006
  'c05 484 178 135 265 f:almendra p:.5/.14/1/partida t:gota ep:2002 rr:2.2',  // Dodge Stratus R/T cupé, 2001 a 2005
  's05 501 185 140 276 c:0 f:almendra p:.3/.12/1/marco t:triangulo ep:1997 rr:1.8 cola:.5',  // Ford Taurus, 1996 a 1999
  's05 467 175 138 270 c:.1 f:gota p:.36/.08/1/marco t:ancha ep:1996',  // Ford Contour y Mercury Mystique, 1995 a 2000
  's05 482 176 143 272 c:.35 f:rect p:.45/.09/2 t:ancha ep:1998',  // Chevrolet Malibu, 1997 a 2003
  's05 477 178 145 270 c:.45 f:cuadro p:.5/.14/1/partida t:cuadro ep:2005',  // Chevrolet Malibu, 2004 a 2007
  's05 487 179 145 285 c:.3 f:rasgado p:.44/.2/1/partida t:redonda2 ep:2009',  // Chevrolet Malibu, 2008 a 2012
  's05 510 185 142 273 c:.4 f:rect p:.45/.08/2 t:barra ep:1997',  // Chevrolet Lumina, 1995 a 2001
  's05 508 185 147 281 c:.3 f:almendra p:.4/.1/1 t:redonda3 ep:2003',  // Chevrolet Impala, 2000 a 2005
  'c05 459 173 135 264 f:gota p:.3/.04/1/lisa t:ancha rr:2.2 ep:1998 aleron peso:1.2',  // Pontiac Sunfire GT, 1995 a 2005
  's05 446 170 138 262 c:.4 f:rect p:.42/.08/2 t:ancha ep:1993 w:tapon',  // Honda Civic, 1992 a 1995
  's05 468 172 140 272 c:.45 f:rect p:.42/.08/2 t:ancha ep:1992',  // Honda Accord, 1990 a 1993
  's05 480 179 145 271 c:.35 f:cuadro p:.4/.12/3/marco t:ancha ep:2000',  // Honda Accord, 1998 a 2002
  's14 493 185 148 280 f:rasgado p:.42/.16/3/marco t:ele ep:2010',  // Honda Accord, 2008 a 2012
  's05 442 169 138 246 c:.5 f:rect p:.36/.09/2/marco t:ancha ep:1995 w:tapon',  // Toyota Corolla E100, 1993 a 1997
  's05 471 178 147 265 c:.35 f:redondo2 p:.4/.09/2 t:redonda ep:1999',  // Mercedes-Benz Clase C W203, 2000 a 2007
  's05 482 180 144 283 c:.15 f:redondo2 p:.34/.2/0/vertical t:gota ep:1999',  // Mercedes-Benz Clase E W210, 1995 a 2002
  's05 443 170 139 270 c:.55 f:cuadro p:.26/.14/0/vertical t:ancha ep:1994 cab:.42',  // BMW Serie 3 E36, 1991 a 1999
  's05 447 174 142 273 c:.35 f:rasgado p:.28/.15/0/vertical t:ele ep:2001 cab:.42 peso:1.4',  // BMW Serie 3 E46, 1998 a 2005
  's05 448 173 142 262 c:.3 f:cuadro p:.36/.12/3/marco t:cuadro ep:1997 peso:1.4',  // Audi A4 B5, 1995 a 2001
  's05 476 180 149 270 c:.25 f:cuadro p:.42/.13/3/marco t:cuadro ep:2000 rr:1.8 peso:1.4',  // Volkswagen Passat B5, 1998 a 2005
  's14 477 182 147 271 f:almendra p:.5/.32/3/marco t:redonda ep:2007 peso:1.2',  // Volkswagen Passat B6, 2005 a 2010
  'h05 372 164 142 244 f:almendra p:.34/.08/2 dos t:vertical ep:1998 peso:1.2',  // SEAT Ibiza II, 1993 a 2002
  's05 414 164 142 244 c:.3 f:almendra p:.36/.09/2 t:cuadro ep:1999 rr:1.3',  // SEAT Córdoba, 1993 a 2002
  'h05 418 174 144 251 f:cuadro p:.42/.13/0/panal t:cuadro ep:2002 peso:1.6 cl:.17',  // SEAT León I, 2001 a 2005
  'h05 432 177 146 258 f:gota p:.42/.2/0/panal t:gota c:.1 ep:2008 peso:1.6',  // SEAT León II, 2006 a 2012
  'h15 426 182 146 264 f:delgado p:.4/.2/0/panal t:delgada c:.4 ep:2015 peso:1.6',  // SEAT León III, 2013 a 2020
  'h05 428 177 155 258 f:gota p:.42/.2/0/panal t:gota c:.1 ep:2006',  // SEAT Altea, 2005 a 2015
  // De dos mil a la fecha
  's05 442 176 145 260 c:.2 f:gota p:.4/.12/1/partida t:triangulo ep:2006',  // Peugeot 307 sedán, 2005 a 2010
  'h05 384 165 143 244 f:gota p:.36/.08/1 t:gota ep:2003 peso:1.8 c:.15',  // Peugeot 206, 1999 a 2009
  'h05 421 176 151 261 f:gota p:.4/.1/1 t:vertical ep:2004 c:.2',  // Peugeot 307, 2002 a 2009
  's05 460 177 140 270 c:.2 f:rasgado p:.4/.09/2 t:triangulo ep:2000',  // Peugeot 406, 1996 a 2004
  's14 468 181 145 273 f:rasgado p:.46/.2/1/partida t:gota ep:2006',  // Peugeot 407, 2004 a 2011
  'h15 397 174 146 254 f:rasgado p:.36/.16/2/marco t:ce ep:2016',  // Peugeot 208, 2012 a 2019
  'h05 421 178 146 263 f:rasgado p:.12/.12/0/vertical t:vertical c:.35 ep:2005 rr:.2',  // Renault Mégane II, 2003 a 2009
  's14 462 181 148 270 f:almendra p:.36/.12/1/partida t:gota ep:2012',  // Renault Fluence, 2010 a 2017
  'h05 402 175 153 259 f:cuadro p:.44/.14/1/partida t:vertical ep:2010 peso:1.6',  // Renault Sandero, 2009 a 2015
  'h15 373 158 148 242 f:almendra p:.46/.18/2/marco t:cuadro c:.45 peso:2 cl:.22',  // Renault Kwid, desde 2019
  's21 448 170 145 260 f:almendra p:.4/.14/1/marco t:cuadro rr:1.6 cola:.5 ep:2018 c:.5',  // Suzuki Ciaz, 2015 a 2024
  'h15 385 173 149 245 f:gota p:.5/.24/0/panal t:ele ep:2018 techo',  // Suzuki Swift, 2018 a 2023
  'h05 414 173 159 250 f:almendra p:.36/.14/2 t:ce faldon ep:2008 barras',  // Suzuki SX4, 2007 a 2013
  'u13 418 178 161 250 f:rasgado p:.46/.18/2/marco t:cuadro ep:2016 techo',  // Suzuki Vitara, desde 2015
  'u04 450 181 170 264 f:cuadro p:.44/.14/2 t:vertical refaccion ep:2008',  // Suzuki Grand Vitara, 2006 a 2015
  's05 450 176 149 260 c:.3 f:rect p:.36/.14/1/partida t:triangulo ep:2010',  // Mitsubishi Lancer, 2002 a 2007
  's14 457 176 148 264 f:delgado p:.5/.34/1/partida t:triangulo ep:2011 c:.45',  // Mitsubishi Lancer, 2008 a 2017
  'u13 430 177 162 267 f:rasgado p:.5/.34/1/partida t:triangulo ep:2014',  // Mitsubishi ASX, 2011 a 2022
  'u22 470 181 171 267 f:partido p:.5/.26/2/partida t:ele ep:2019',  // Mitsubishi Outlander, 2016 a 2021
  'h05 435 183 148 271 f:rasgado p:.36/.24/3/panal t:gota c:0 ep:2011 peso:1.4',  // Mazda 3 hatchback, 2010 a 2013
  'u13 468 187 164 275 f:gota p:.4/.18/1/partida t:gota ep:2009',  // Mazda CX-7, 2007 a 2012
  'u13 507 194 173 288 f:rasgado p:.42/.2/2/panal t:delgada ep:2011',  // Mazda CX-9, 2007 a 2015
  'u22 506 197 175 293 f:delgado p:.5/.32/4/panal t:delgada ep:2019',  // Mazda CX-9, 2016 a 2023
  's05 425 169 146 240 c:.2 f:gota p:.4/.12/2 t:cuadro ep:2007 rr:1.4',  // Honda City, 2009 a 2013
  's21 455 175 147 260 f:delgado p:.6/.16/1/marco t:ele ep:2021',  // Honda City, desde 2020
  's21 468 180 141 273 f:delgado p:.56/.14/2 t:ele c:.4 ep:2022',  // Honda Civic, desde 2022
  'u22 457 184 162 265 f:delgado p:.5/.28/4 t:barra ep:2023',  // Honda HR-V, desde 2023
  's05 454 176 147 260 c:.2 f:rasgado p:.34/.22/1/partida t:ele c:.4 ep:2010',  // Toyota Corolla, 2009 a 2013
  's05 430 169 144 255 c:.25 f:almendra p:.36/.1/2 t:triangulo ep:2008',  // Toyota Yaris sedán, 2006 a 2016
  's05 481 182 147 278 c:.4 f:almendra p:.5/.2/4/partida t:cuadro cola:.58 ep:2008',  // Toyota Camry, 2007 a 2011
  'u04 460 182 169 266 f:almendra p:.42/.16/2/marco refaccion ep:2008 -barras',  // Toyota RAV4, 2006 a 2012
  'u13 457 185 166 266 f:delgado p:.5/.08/1/marco t:ele ep:2015',  // Toyota RAV4, 2013 a 2018
  'u22 427 177 162 252 f:rasgado p:.5/.22/2 t:ele ep:2023 c:.4',  // Toyota Raize, desde 2021
  'u04 480 189 190 279 f:cuadro p:.44/.2/0/vertical t:vertical c:.7 ep:2009',  // Toyota 4Runner, 2003 a 2009
  'u13 482 193 178 279 f:partido p:.52/.26/3/panal t:alta c:.6 ep:2017',  // Toyota 4Runner, 2010 a 2023
  's05 443 171 147 254 c:.45 f:almendra p:.36/.08/2 t:vertical cola:.62 rr:1.25 w:tapon ep:2003',  // Nissan Almera, 2001 a 2006
  's05 486 179 147 280 c:.1 f:gota p:.34/.18/1/partida t:redonda2 rr:2.1 cola:.46 ep:2004',  // Nissan Altima, 2002 a 2006
  's21 490 185 144 282 f:delgado p:.42/.3/3/marco t:delgada ep:2020',  // Nissan Altima, desde 2019
  'u22 430 180 161 262 f:partido p:.4/.26/2/panal t:triangulo ep:2025 techo',  // Nissan Kicks, desde 2025
  'u22 468 184 169 270 f:partido p:.42/.28/3/panal t:delgada ep:2022 c:.4',  // Nissan X-Trail, desde 2022
  'u13 482 188 172 282 f:gota p:.5/.2/1/partida t:gota ep:2010',  // Nissan Murano, 2009 a 2014
  'u04 479 185 177 270 f:cuadro p:.4/.2/1/partida t:vertical c:.6 ep:2001 -barras',  // Nissan Pathfinder R50, 1996 a 2004
  's05 424 168 150 253 c:.25 f:almendra p:.4/.14/1/marco t:cuadro ep:2010',  // Hyundai Accent, 2006 a 2011
  's21 444 173 145 258 f:partido p:.7/.36/0/panal t:barra rr:2.6 cola:.32 c:.7 ep:2019 peso:1.4',  // Hyundai Accent, desde 2018
  's21 468 183 142 272 f:delgado p:.65/.26/0/panal t:barra c:.5 ep:2021',  // Hyundai Elantra, desde 2021
  'u22 432 179 164 261 f:partido p:.6/.26/0/panal t:ce ep:2021 peso:1.6',  // Hyundai Creta, desde 2020
  'u22 463 187 167 276 f:partido p:.65/.3/0/panal t:barra ep:2022 c:.5 -barras',  // Hyundai Tucson, desde 2022
  'h15 407 173 145 258 f:rasgado p:.4/.09/1/marco t:gota ep:2017 peso:1.4',  // Kia Rio hatchback, 2017 a 2023
  's21 455 177 148 268 f:delgado p:.5/.2/2/panal t:ele ep:2024 peso:1.2',  // Kia K3, desde 2024
  'u13 468 188 169 270 f:almendra p:.4/.24/3/panal t:ele c:.45 -barras ep:2017',  // Kia Sorento, 2015 a 2020
  'u22 466 187 166 276 f:rasgado p:.76/.16/0/panal t:barra ep:2023 c:.55',  // Kia Sportage, desde 2023
];
