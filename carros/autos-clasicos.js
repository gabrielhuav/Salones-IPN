// autos-clasicos.js · Autos clásicos: de los años veinte a los primeros noventa, con mucho peso en los que se vieron en la Ciudad de México.
// Un renglón por diseño: estilo (construir.js), largo, ancho, alto y distancia entre ejes en centímetros, y lo que lo distingue. El comentario dice el auto real en que se inspira, sólo como nota.
// Son formas propias, sin marca ni emblema. Medidas y años son aproximados; «probable» marca lo que no se pudo confirmar.
export const CLASICOS = [
  // Antes de la guerra
  'an20 340 168 210 254 cuerpo:faeton peso:.4',  // Ford Modelo T Touring, 1915 a 1925
  'an20 345 168 200 254 cuerpo:sedan ventanas:2 tt:#1b1c1e',  // Ford Modelo T Tudor, 1923 a 1927
  'an20 350 165 193 262 cuerpo:sedan ventanas:3 rin:#7a5a34 cofre:.95',  // Dodge Brothers sedán, 1922 a 1926
  'an30 386 170 179 263 peso:.7',  // Ford Modelo A Tudor, 1928 a 1931
  'an30 380 170 178 263 cuerpo:faeton refaccion rin:#c9a23a',  // Ford Modelo A Phaeton, 1928 a 1931
  'an30 384 170 180 263 cuerpo:pickup zt:0 cabina:.98',  // Ford Modelo A pickup, 1928 a 1931
  'an30 392 170 181 272 ventanas:3 rin:#b5433a',  // Chevrolet AD Universal sedán, 1930
  'an30 430 175 175 277 ventanas:3 cofre:1.15 refaccion blanca ep:1932',  // Chevrolet Confederate, 1932
  'an30 419 173 173 269 cofre:1.12 cae:.1 refaccion ep:1932',  // Ford Modelo B y 18 Tudor, 1932
  'an36 465 180 170 284 cajuela:no refaccion ep:1934',  // Ford V8 modelo 40 Fordor, 1933 y 1934
  'an36 463 177 174 285 ventanas:3 rin:#e0d6b4 ep:1935',  // Ford modelo 48, 1935
  'an36 470 178 172 287 cae:.18 blanca ep:1937',  // Chevrolet Master Deluxe, 1937
  'an36 459 179 173 285 cae:.2 caeR:.55 wr:.26 punta:.3 ep:1937',  // Ford modelo 78 Fordor, 1937
  'an36 500 188 170 325 cofre:1.5 cae:.22 caeR:.6 punta:.32 blanca ep:1937',  // Lincoln Zephyr, 1936 a 1940
  'an36 505 185 175 302 cofre:1.4 ventanas:3 blanca refaccion ep:1936',  // Packard One-Twenty, 1935 a 1937
  'an36 470 180 172 292 punta:.12 yh:1.2 ep:1938',  // Dodge D8 sedán, 1938
  'an36 475 180 168 296 cuerpo:cupe ventanas:1 zt:1.35 caeR:.55 blanca ep:1939',  // Plymouth P8 cupé, 1939
  'an36 485 182 170 287 cuerpo:cupe ventanas:1 zt:1.4 cae:.22 punta:.34 ep:1939',  // Ford De Luxe cupé, 1939 y 1940
  'an36 473 180 178 287 cuerpo:pickup yh:1.18 ep:1938',  // Ford pickup de 1938, 1938 y 1939
  'an36 475 182 182 288 cuerpo:pickup punta:.16 radio:.16 rin:#1d1f22 ep:1939',  // Chevrolet Master pickup, 1937 a 1940
  // Los cuarenta
  'an41 497 186 169 295 peso:.7',  // Chevrolet Fleetmaster, 1946 a 1948
  'an41 503 186 166 295 caeR:1.2 zt:.35 cajuela:no blanca',  // Chevrolet Fleetline Aerosedan, 1942 a 1948
  'an41 497 186 174 290 cae:.2 rejilla:ancha wr:.56',  // Ford Super Deluxe Fordor, 1946 a 1948
  'an41 497 186 170 290 cuerpo:cupe ventanas:1 zt:1.5 caeR:.6',  // Ford Super Deluxe cupé, 1946 a 1948
  'an41 499 188 171 297 cae:.18 wr:.54 ventanas:3',  // Plymouth P15 Special De Luxe, 1946 a 1948
  'an41 520 193 170 303 cae:.2 wr:.58 punta:.28 blanca',  // Dodge D24 Custom, 1946 a 1948
  'an41 527 196 168 315 rejilla:vertical wr:.5 punta:.3 caeR:.95 blanca',  // Buick Super, 1946 a 1948
  'an41 516 193 168 302 wr:.6 caeR:.7 cofre:1.35',  // Pontiac Streamliner, 1946 a 1948
  'an41 549 205 175 328 wr:.62 cofre:1.5 blanca tt:#2a2c2f',  // Cadillac Serie 62, 1946 y 1947
  'an41 500 185 172 290 ma:#7a4a2a ventanas:3 zt:.12 caeR:.05 cajuela:no radio:.12',  // Ford Super Deluxe Woodie, 1946 a 1948
  'an41 383 157 151 240 rin:#d8cfae wr:.36 punta:.24 cofre:.95 yh:.95 radio:.2 ep:1948',  // Fiat 1100, 1946 a 1953
  'an41 361 143 144 210 wr:.2 punta:.42 caeR:.9 rin:#d8cfae yh:.9 yb:.92 cofre:.62 cajuela:no ep:1950 peso:.6',  // Renault 4CV, 1947 a 1961
  'an41 415 156 160 239 rejilla:vertical wr:.3 punta:.1 ventanas:3 cofre:1.05 ep:1947',  // MG Y-Type, 1947 a 1953
  'an30 354 142 135 239 cuerpo:faeton sinToldo refaccion cofre:1.2 yh:.98 yb:1.0 r:.33 rin:#c9ced1 ep:1949',  // MG TC y TD, 1945 a 1953
  'an36 445 177 156 291 wr:.28 punta:.2 ventanas:2 caeR:.75 yh:1.0 yb:1.04 cofre:1.35 rin:#e8d58a ep:1947',  // Citroën Traction Avant 11 B, 1934 a 1957
  // Pickups y paneles de los cuarenta y cincuenta
  'pk50 498 190 191 295 peso:1',  // Chevrolet 3100 Advance Design, 1947 a 1955
  'pk50 495 193 190 290 wr:.62 radio:.24 cae:.18 punta:.06 peso:.9',  // Ford F-1, 1948 a 1952
  'pk50 482 185 185 274 wr:.6 cae:.3 yh:1.16 punta:.05 ep:1954 peso:.9',  // Ford F-100, 1953 a 1956
  'pk50 497 190 187 274 wr:.55 radio:.28 cae:.12 ep:1950',  // Dodge Serie B, 1948 a 1953
  'pk50 500 186 188 292 wr:.5 rejilla:vertical radio:.18 cae:.08 yh:1.26',  // International Serie L, 1950 a 1952
  'pk50 525 183 186 300 rejilla:vertical wr:.4 radio:.1 cae:.05 rin:#1d1f22 punta:.08',  // Willys Jeep Truck, 1947 a 1965
  'pk50 502 192 192 295 cuerpo:panel zt:.1 ventanas:1',  // Chevrolet 3105 Panel, 1948 a 1954
  'pk50 505 193 190 290 cuerpo:sedan ventanas:3 zt:.1 wr:.55 blanca',  // Chevrolet Suburban, 1947 a 1955
  'pk50 570 200 195 330 cuerpo:redilas r:.42 cabina:1.0',  // Chevrolet 3800 de redilas, 1947 a 1954
  'pk50 560 203 193 325 cuerpo:redilas wr:.62 cae:.2 r:.42 rin:#b5433a',  // Ford F-3 de redilas, 1948 a 1952
  'pk50 470 178 180 274 rejilla:ancha wr:.44 cae:.22 punta:.22 radio:.26 yh:1.1',  // Studebaker 2R, 1949 a 1953
  // Los cincuenta: americanos
  'us50 500 188 166 292 peso:.8',  // Chevrolet Styleline De Luxe, 1949 a 1952
  'us50 497 191 162 290 c:.4 f:redondo p:.3/.14/1/partida t:chica cola:1.05 peso:.7',  // Ford Custom «Shoebox», 1949 a 1951
  'us50 502 189 158 292 c:.35 bi:#e9e3d0 cromada pr:.8',  // Ford Crestline y Customline, 1952 a 1954
  'us50 498 190 160 292 t:aleta cromada tt:#ece8d8 kc:3.6',  // Chevrolet Bel Air, 1953 y 1954
  'us50 484 186 162 295 kc:4 p:.5/.12/2/marco c:.3 cab:.3 yn:1.0',  // Plymouth Cranbrook, 1951 a 1953
  'us50 507 189 162 303 p:.66/.14/3/marco c:.3 yn:1.0 t:redonda',  // Dodge Coronet, 1949 a 1952
  0,  // retirado d273: Buick Special, 1950 a 1953; se parecía a d279, Mercury Eight, 1949 a 1951 (0.98)
  'us50 502 192 161 292 yn:.9 c:.15 p:.4/.24/1/partida t:chica punta:.95 ep:1951',  // Studebaker Champion, 1950 y 1951
  'us50 528 196 153 315 faldillas rr:1.3 cola:.7 c:.1 yn:.95 p:.6/.2/2/marco ep:1950',  // Hudson Commodore, 1948 a 1952
  'us50 509 197 162 285 faldillas salpicaderas:no rr:1.6 cola:.6 c:.1 p:.5/.24/4/marco ep:1950',  // Nash Ambassador Airflyte, 1949 a 1951
  'us50 550 203 158 320 aleta:.05 t:aleta cromada p:.74/.22/3/marco',  // Cadillac Serie 62, 1950 a 1953
  'us50 540 201 159 313 p:.7/.2/0/vertical f:saltones cromada blanca t:redonda',  // Lincoln Cosmopolitan, 1949 a 1951
  'us50 526 195 159 300 bi:#e9e3d0 t:chica p:.66/.2/2/marco cromada',  // Mercury Eight, 1949 a 1951
  'us55 497 188 154 292 bi:#ece8d8 p:.6/.19/4/marco t:aleta peso:1',  // Chevrolet Bel Air, 1955
  0,  // retirado d281: Chevrolet 210, 1956; se parecía a d283, Ford Fairlane, 1955 y 1956 (0.79)
  'us55 508 188 151 292 aleta:.1 p:.95/.22/2/marco dentro tt:#ece8d8 peso:1',  // Chevrolet Bel Air, 1957
  'us55 504 193 153 293 t:redonda f:redondo p:.75/.2/3/panal tt:#ece8d8 aleta:.03',  // Ford Fairlane, 1955 y 1956
  'us55 527 196 143 300 t:redonda aleta:.08 p:.8/.15/2/marco c:.6 yc:.99',  // Ford Fairlane 500, 1957
  0,  // retirado d285: Ford Fairlane 500, 1958; se parecía a d299, Ford Galaxie, 1959 (0.67)
  'us55 518 190 152 292 p:.6/.2/1/partida t:aleta aleta:.07 bi:#ece8d8 c:.5',  // Plymouth Belvedere, 1955 y 1956
  'us59 524 199 138 300 aleta:.2 f:redondo p:.7/.14/3/marco t:aleta',  // Plymouth Belvedere y Savoy, 1957 y 1958
  'us55 538 189 153 305 p:.66/.17/2/partida t:redonda2 aleta:.05 bi:#b5433a',  // Dodge Coronet y Royal, 1955 y 1956
  'us59 537 200 143 310 aleta:.19 f:doble p:.7/.18/3/marco t:redonda2 bi:#ece8d8',  // Dodge Coronet, 1957 a 1959
  'us55 522 193 155 310 p:.6/.28/0/vertical t:aleta aleta:.05 bi:#ece8d8',  // Buick Special, 1955 y 1956
  'us59 533 203 142 300 aleta:0 faldillas p:.8/.24/0/panal t:aleta cromada',  // Buick Special, 1958
  'us55 523 190 154 310 p:.3/.16/0/vertical t:redonda bi:#7fb7b0 aleta:.03',  // Pontiac Chieftain, 1955 a 1957
  'us55 517 195 153 310 p:.72/.2/2/marco f:redondo t:redonda bi:#ece8d8 cola:1.2',  // Oldsmobile 88, 1954 a 1956
  'us59 556 203 148 328 aleta:.17 p:.8/.22/4/panal t:aleta cab:.6',  // Cadillac Serie 62, 1957 y 1958
  'us59 570 204 143 330 aleta:.3 p:.8/.18/4/panal faldillas t:redonda',  // Cadillac Serie 62, 1959
  'us59 531 203 143 295 t:redonda aleta:.0 bi:#ece8d8 p:.75/.2/2/marco',  // Chevrolet Bel Air, 1958
  'us59 536 203 142 302 aleta:.1 t:gota p:.8/.1/2/marco cola:1.45 peso:.9',  // Chevrolet Biscayne y Bel Air, 1959
  'us59 536 205 142 302 aleta:.08 t:redonda3 p:.85/.15/3/marco dentro c:.95',  // Chevrolet Impala sedán, 1960
  'us59 529 196 143 300 t:redonda tt:#ece8d8 aleta:.03 p:.8/.17/2/panal c:.95',  // Ford Galaxie, 1959
  'us59 543 207 140 302 aleta:.05 t:aleta p:.75/.18/4/marco c:.7',  // Ford Fairlane y Galaxie, 1960
  'us59 532 200 139 300 aleta:.24 p:.75/.2/4/panal t:redonda cab:.6',  // Plymouth Fury, 1960
  'us59 555 200 142 310 aleta:.21 t:aleta p:.55/.24/3/panal',  // Chrysler Windsor, 1957 a 1959
  'co62 490 183 146 274 p:.7/.18/4/marco f:doble t:aleta aleta:.05 tt:#ece8d8 ep:1958',  // Rambler Six y Rebel, 1958 a 1960
  'co62 447 185 146 254 c:.45 f:redondo p:.4/.18/3/marco t:chica w:cara ep:1956',  // Nash Rambler, 1954 a 1958
  // Los cincuenta: cupés y vagonetas
  'cu50 497 188 153 292 aleta:.03 bi:#ece8d8',  // Chevrolet Bel Air de techo duro, 1955
  'cu50 508 188 150 292 aleta:.1 p:.95/.22/2/marco dentro t:aleta tt:#ece8d8 ep:1957 peso:.8',  // Chevrolet Bel Air cupé, 1957
  'cu50 503 193 150 293 tt:#b5433a bi:#b5433a t:redonda p:.75/.18/3/panal ep:1955',  // Ford Crown Victoria, 1955 y 1956
  'cu50 512 180 143 305 c:.15 pr:1.1 rr:1.6 yn:.8 p:.3/.1/2/marco t:chica ep:1954',  // Studebaker Commander Starliner, 1953 a 1955
  'cu50 445 178 130 259 p:.6/.18/0/panal aleta:.06 t:redonda faldillas cab:.95 cola:1.25 ep:1956 -hardtop',  // Ford Thunderbird, 1955 a 1957
  'cu60 521 196 133 287 aleta:.05 t:redonda2 p:.75/.18/0/panal ep:1959',  // Ford Thunderbird, 1958 a 1960
  'va56 501 188 153 292 -tres dos tt:#ece8d8',  // Chevrolet Nomad, 1955 a 1957
  'va56 503 189 162 292 tt:#ece8d8 bi:#ece8d8 p:.66/.18/3/marco barras',  // Chevrolet Handyman, 1953 a 1956
  'va56 505 193 158 293 ma:#7a4a2a t:redonda',  // Ford Country Squire, 1955 y 1956
  'va56 444 183 188 265 c:.8 yc:1.12 yn:1.05 pr:.35 p:.4/.3/0/vertical -cromada w:acero bi:#d8c98f ep:1950',  // Willys Station Wagon, 1946 a 1965
  // Los cincuenta: europeos
  'eu54 394 152 144 227 t:aleta aleta:.03 p:.1/.02/0/lisa cola:.95 c:.2 peso:.8',  // Renault Dauphine, 1956 a 1967
  'eu54 430 170 148 260 c:.25 p:.5/.2/4/marco t:chica tt:#ece8d8',  // Borgward Isabella, 1954 a 1970
  'eu54 443 162 149 254 p:.6/.14/3/marco t:aleta aleta:.03 bi:#ece8d8 cromada peso:.7',  // Opel Rekord P1, 1957 a 1960
  'eu54 424 164 155 249 yn:.95 p:.4/.18/4/panal c:.25',  // Opel Olympia Rekord, 1953 a 1957
  'eu54 385 157 146 245 yn:.92 c:.15 p:.36/.16/3/marco dos',  // Opel Kadett A, 1962 a 1965
  'eu54 446 174 156 265 p:.26/.3/0/vertical f:redondo t:chica c:.2',  // Mercedes-Benz 180 y 190 Ponton, 1953 a 1962
  'eu54 392 146 148 234 p:.4/.16/0/vertical c:.35 aleta:.02',  // Fiat 1100/103, 1953 a 1962
  'eu54 447 162 151 265 cola:.7 rr:1.5 c:.1 p:.4/.24/4/panal t:chica',  // Volvo PV544, 1958 a 1965
  'eu54 445 169 146 265 p:.5/.2/4/marco t:vertical aleta:.03 cromada dos',  // Volvo 121 y 122 «Amazon», 1956 a 1970
  'eu54 425 163 151 240 p:.44/.2/4/marco c:.4 aleta:.02 tt:#ece8d8',  // Ford Taunus 17M P2, 1957 a 1960
  'eu54 427 162 144 251 p:.4/.18/3/marco c:.3 t:aleta',  // Simca Aronde P60, 1958 a 1963
  'eu54 435 160 155 249 p:.36/.22/0/vertical t:chica yn:.95',  // Austin A50 Cambridge, 1954 a 1957
  'eu54 376 155 152 218 yn:.95 c:.1 p:.34/.18/0/vertical dos',  // Morris Minor, 1948 a 1971
  'eu54 383 151 151 229 p:.36/.17/3/marco c:.4 dos',  // Ford Anglia 100E, 1953 a 1959
  'eu54 423 169 147 235 c:.1 p:.44/.12/2/marco rr:1.5 cola:.6 faldillas dos t:chica',  // DKW 3=6, 1953 a 1959
  'eu54 446 169 153 274 p:.4/.2/0/vertical t:aleta aleta:.02 tres:1',  // Peugeot 403, 1955 a 1966
  'eu54 450 167 156 270 cola:.45 rr:1.9 c:.1 p:.2/.1/2 t:chica ep:1951',  // Peugeot 203, 1948 a 1960
  'eu54 483 180 147 312 c:0 pr:1.1 rr:1.5 cola:1.05 yn:.62 p:.3/.03/0/lisa t:alta faldillas d:no ep:1960',  // Citroën DS 19, 1955 a 1975
  'hb62 287 138 134 184 yn:.88 c:.1 dos p:.3/.03/0/lisa cola:.5 rr:1.3 ep:1958 peso:.4',  // Fiat 500 Nuova, 1957 a 1975
  'hb62 322 138 141 200 yn:.86 c:.15 dos p:.3/.03/0/lisa cola:.6 rr:1.4 ep:1958',  // Fiat 600, 1955 a 1969
  // Los sesenta: americanos grandes
  'us62 531 201 141 302 t:redonda2 p:.7/.15/4/marco c:.85 peso:1',  // Chevrolet Bel Air y Biscayne, 1961 y 1962
  'us62 533 200 140 302 t:redonda3 p:.72/.17/3/marco tt:#ece8d8 peso:1.2',  // Chevrolet Impala, 1963
  0,  // retirado d337: Chevrolet Bel Air, 1964; se parecía a d335, Chevrolet Bel Air y Biscayne, 1961 y 1962 (0.97)
  'us66 541 202 140 302 t:redonda3 c:.5 p:.8/.17/3/marco peso:1.2 ep:1965',  // Chevrolet Impala, 1965
  'us66 542 203 141 302 t:ancha c:.65 p:.85/.18/4/marco dentro ep:1967 cromada',  // Chevrolet Biscayne, 1966 y 1967
  'us66 544 203 141 302 t:redonda3 c:.6 p:.9/.16/3/marco dentro yt:.98 ep:1968 tt:#2a2422',  // Chevrolet Caprice, 1968
  0,  // retirado d341: Ford Galaxie 500, 1961 y 1962; se parecía a d335, Chevrolet Bel Air y Biscayne, 1961 y 1962 (0.82)
  0,  // retirado d342: Ford Galaxie 500, 1963 y 1964; se parecía a d335, Chevrolet Bel Air y Biscayne, 1961 y 1962 (0.63)
  'us66 533 197 141 302 f:doblev t:vertical c:1 p:.75/.18/4/marco dentro peso:1.3',  // Ford Galaxie 500, 1965 y 1966
  'us66 542 198 141 302 f:doblev t:vertical c:.7 p:.7/.2/1/partida dentro ep:1968 tt:#1c1d1f',  // Ford Galaxie 500 y LTD, 1967 y 1968
  'us62 513 193 138 295 t:redonda p:.6/.2/4/panal c:.75 cola:1.3',  // Dodge Dart y Polara, 1961 y 1962
  'us62 530 197 141 305 f:redondo t:redonda p:.55/.2/0/panal c:.6 ep:1964',  // Dodge 440 y Polara, 1963 y 1964
  'us66 540 203 143 307 t:gota c:.9 p:.7/.18/3/partida',  // Dodge Polara y Monaco, 1965 y 1966
  'us66 541 203 140 302 f:doblev t:vertical p:.7/.19/3/marco c:.95 dentro',  // Plymouth Fury III, 1965 y 1966
  'us66 556 202 141 315 t:ancha c:1 p:.7/.18/0/panal faldillas',  // Chrysler Newport y New Yorker, 1965 y 1966
  'us62 543 196 141 310 t:redonda f:doble p:.6/.24/1/partida ep:1962',  // Pontiac Catalina, 1961 y 1962
  'us66 545 203 141 307 f:doblev t:ancha c:.6 p:.62/.24/1/partida dentro ep:1965',  // Pontiac Catalina y Parisienne, 1965 y 1966
  0,  // retirado d352: Buick LeSabre, 1965 a 1968; se parecía a d351, Pontiac Catalina y Parisienne, 1965 y 1966 (0.93)
  'us62 547 197 143 312 t:aleta aleta:.03 p:.72/.17/3/marco faldillas ep:1962',  // Oldsmobile Dynamic 88, 1961 a 1964
  'us62 565 203 141 328 aleta:.13 t:aleta p:.8/.2/3/panal ep:1962',  // Cadillac Sedan de Ville, 1961 a 1964
  'us66 570 203 141 329 f:doblev t:vertical aleta:.05 p:.75/.2/4/panal faldillas dentro tt:#1c1d1f',  // Cadillac Sedan de Ville, 1965 a 1968
  'us62 540 200 136 312 aleta:0 c:1 t:gota p:.75/.16/0/panal cola:1.15 yn:.88 -cromada',  // Lincoln Continental, 1961 a 1965
  // Los sesenta: medianos y compactos
  'co62 489 182 138 272 p:.7/.16/4/marco f:doble t:vertical peso:1',  // Rambler Classic, 1963 a 1966
  'co62 450 178 139 269 p:.62/.14/3/marco t:chica c:.75 peso:1.6 ep:1964',  // Rambler American, 1964 a 1969
  'co62 451 185 143 254 c:.6 p:.5/.16/4/panal t:redonda ep:1961',  // Rambler American, 1961 a 1963
  0,  // retirado d360: Ford Falcon, 1960 a 1963; se parecía a d369, Chevrolet Chevy II 100 y 300, 1962 a 1965 (0.78)
  'co62 461 182 139 278 c:1 t:redonda p:.72/.14/4/marco ep:1964 cromada peso:1',  // Ford Falcon, 1964 y 1965
  'co70 468 186 139 282 c:.8 t:redonda f:redondo p:.7/.15/0/panal ep:1967 peso:1',  // Ford Falcon, 1966 a 1970
  'co62 467 179 136 270 c:.55 t:gota f:doble p:.36/.2/0/panal tt:#ece8d8 ep:1961 peso:1',  // Plymouth Valiant V-200, 1960 a 1962
  'co62 473 178 136 269 c:.8 t:redonda f:redondo p:.62/.17/4/marco ep:1964 peso:1.8',  // Chrysler Valiant V200, 1963 a 1966
  0,  // retirado d365: Chrysler Valiant V200, 1967 a 1969; se parecía a d495, Dodge Dart, 1970 a 1973 (0.97)
  'co62 498 177 137 282 c:.7 t:redonda f:redondo p:.62/.17/1/partida ep:1964 peso:1',  // Dodge Dart, 1963 a 1966
  0,  // retirado d367: Dodge Dart, 1967 a 1969; se parecía a d495, Dodge Dart, 1970 a 1973 (0.93)
  'co62 457 170 131 274 c:.5 p:.2/.02/0/lisa f:doble t:redonda2 cola:1.0 cab:.55 ep:1962',  // Chevrolet Corvair, 1960 a 1964
  'co62 465 180 140 279 c:.95 t:cuadro f:redondo p:.7/.13/3/marco ep:1963',  // Chevrolet Chevy II 100 y 300, 1962 a 1965
  'us66 493 189 136 292 f:doble t:vertical p:.7/.15/3/marco peso:1',  // Chevrolet Chevelle Malibu, 1964 y 1965
  'us66 500 190 137 292 c:.7 f:doble t:ancha p:.75/.17/0/panal ep:1967 peso:1',  // Chevrolet Chevelle Malibu, 1966 y 1967
  'us66 511 193 137 295 c:.55 f:doble t:cuadro rr:1.3 ep:1969 tt:#1c1d1f peso:1',  // Chevrolet Chevelle Malibu, 1968 a 1970
  0,  // retirado d373: Ford Fairlane 500, 1966 y 1967; se parecía a d371, Chevrolet Chevelle Malibu, 1966 y 1967 (0.85)
  'us62 501 181 139 293 t:redonda f:doble p:.6/.18/4/panal c:.8 aleta:.02',  // Ford Fairlane, 1962 a 1965
  'us66 517 191 137 297 t:redonda f:doble c:.9 p:.7/.17/2/panal',  // Dodge Coronet, 1965 a 1967
  0,  // retirado d376: Dodge Coronet, 1968 a 1970; se parecía a d375, Dodge Coronet, 1965 a 1967 (0.66)
  0,  // retirado d377: Rambler Rebel y Classic, 1967 a 1970; se parecía a d375, Dodge Coronet, 1965 a 1967 (0.92)
  'us62 499 178 137 287 t:redonda c:.85 p:.5/.22/1/partida ep:1963',  // Pontiac Tempest, 1961 a 1963
  // Los sesenta: cupés
  'cu60 533 200 139 302 t:redonda3 tt:#ece8d8 peso:1',  // Chevrolet Impala SS, 1961 a 1964
  'cu60 541 202 138 302 t:redonda3 c:.45 rr:2.2 cola:1.05 ep:1966 -cromada peso:.9',  // Chevrolet Impala de techo rápido, 1965 a 1968
  'cu60 533 197 140 302 f:doblev dentro t:vertical p:.75/.18/4/marco rr:1.8 ep:1966',  // Ford Galaxie 500 XL, 1965 y 1966
  'cu60 521 196 133 287 t:redonda c:.4 p:.75/.14/0/panal tt:#2a2422 ep:1962',  // Ford Thunderbird, 1961 a 1963
  'cu60 521 196 133 287 t:corrida c:.95 p:.75/.16/0/panal tt:#1c1d1f ep:1965',  // Ford Thunderbird, 1964 a 1966
  'cu67 461 173 130 274 peso:1.6 t:tres f:redondo ep:1965',  // Ford Mustang de techo duro, 1965 y 1966
  'cu67 461 173 130 274 rr:2.9 cola:.42 fr:#ece8d8 f:redondo ep:1965 -hardtop',  // Ford Mustang Fastback, 1965 y 1966
  'cu67 466 180 131 274 rr:2.9 cola:.36 p:.66/.2/0/panal c:.7 -hardtop ep:1967 peso:1',  // Ford Mustang Fastback, 1967 y 1968
  'cu67 476 182 130 274 f:doble p:.62/.18/0/panal rr:1.7 ep:1969 peso:1',  // Ford Mustang, 1969 y 1970
  'cu67 483 181 131 282 oculto f:oculto p:.95/.18/0/vertical t:corrida ep:1967 dentro peso:.8',  // Mercury Cougar, 1967 y 1968
  'cu67 470 184 130 274 p:.8/.17/0/panal f:redondo t:cuadro c:.5 peso:1 dentro',  // Chevrolet Camaro, 1967 y 1968
  'cu67 472 188 130 274 c:.65 f:oculto p:.9/.17/0/panal fr:#17181a t:ancha dentro ep:1969',  // Chevrolet Camaro SS, 1969
  'cu67 480 184 125 274 f:doblev p:.6/.2/1/partida t:delgada c:.55 dentro',  // Pontiac Firebird, 1967 a 1969
  'cu67 478 178 136 269 rr:3.4 cola:.3 c:.6 f:redondo p:.4/.14/1/partida t:gota -hardtop ep:1965 peso:.9',  // Plymouth Barracuda, 1964 a 1966
  'cu67 490 182 134 274 c:.4 f:redondo p:.4/.12/1/partida rr:2.4 cola:.55 t:cuadro ep:1968',  // Plymouth Barracuda, 1967 a 1969
  'cu67 480 183 131 277 c:.55 f:redondo p:.75/.15/0/panal rr:2.5 t:ancha ep:1969 peso:1.2',  // AMC y VAM Javelin, 1968 a 1970
  'cu67 497 177 134 282 c:.9 f:redondo p:.75/.15/3/marco t:ancha tt:#1c1d1f ep:1968',  // Dodge Dart GT, 1967 a 1969
  'cu67 450 178 137 269 c:.75 f:redondo p:.62/.14/3/marco t:chica tt:#ece8d8 ep:1965',  // Rambler American Hardtop, 1964 a 1969
  'cu67 460 182 138 278 c:1 f:redondo t:redonda p:.7/.14/4/marco tt:#ece8d8 ep:1964 cromada',  // Ford Falcon Futura Hardtop, 1963 a 1965
  'cu60 500 190 135 292 c:.6 f:doble t:cuadro rr:2.0 cola:1.0 fr:#17181a -cromada ep:1967 peso:1',  // Chevrolet Chevelle SS 396, 1966 y 1967
  'cu71 501 193 134 284 fr:#17181a t:cuadro f:doble p:.72/.16/0/panal peso:1 ep:1969',  // Chevrolet Chevelle SS, 1968 a 1970
  'cu71 511 189 133 292 f:doble t:delgada p:.5/.16/1/partida c:.5 ep:1967',  // Pontiac GTO, 1964 a 1967
  'cu71 528 195 135 297 f:oculto p:.95/.15/0/panal t:redonda2 rr:2.6 dentro cola:.7 ep:1968',  // Dodge Charger R/T, 1968 a 1970
  'cu71 515 194 134 295 f:doble p:.75/.14/2/panal t:vertical fr:#17181a c:.8 ep:1968',  // Plymouth Road Runner, 1968 a 1970
  'cu60 537 201 135 302 c:.3 f:oculto p:.8/.15/0/panal t:barra dentro rr:1.9 -cromada ep:1967',  // Buick Riviera, 1966 a 1970
  'cu60 536 199 134 302 f:oculto p:.9/.12/3 t:barra dentro c:.5 rr:2.4 cola:.8 faldillas -cromada ep:1966',  // Oldsmobile Toronado, 1966 a 1970
  'cu60 456 170 130 274 c:.4 p:.2/.02/0/lisa f:doble t:redonda2 rr:2.0 cola:.9 -cromada ep:1966',  // Chevrolet Corvair Monza, 1965 a 1969
  'cu67 445 177 126 249 f:oculto p:.5/.08/3 rr:2.4 cola:.55 c:.4 t:redonda2 cab:.8 ep:1965 -hardtop',  // Chevrolet Corvette Sting Ray, 1963 a 1967
  // Los sesenta: vagonetas
  'va66 535 200 145 302 t:redonda2 ep:1963',  // Chevrolet Bel Air Wagon, 1961 a 1964
  'va66 541 203 147 302 c:.6 t:vertical ma:#7a4a2a ep:1967',  // Chevrolet Caprice Estate, 1966 a 1968
  'va66 533 200 145 302 f:doblev dentro ma:#6a4226 t:vertical peso:1',  // Ford Country Squire, 1965 a 1968
  'va66 482 182 140 278 f:redondo t:redonda p:.7/.14/4/marco ep:1963',  // Ford Falcon Ranch Wagon, 1960 a 1965
  'va66 450 178 142 269 f:redondo t:chica p:.62/.14/3/marco peso:.9 ep:1965',  // Rambler American Wagon, 1964 a 1969
  'va66 473 178 137 269 f:redondo t:vertical p:.62/.17/4/marco ep:1964',  // Chrysler Valiant V200 Guayín, 1963 a 1966
  'va66 500 192 140 292 t:vertical c:.75 p:.7/.15/3/marco ep:1965',  // Chevrolet Chevelle Wagon, 1964 a 1967
  'va66 489 182 141 272 f:doble t:vertical p:.7/.16/4/marco c:.85 bi:#ece8d8 ep:1964',  // Rambler Classic Cross Country, 1963 a 1966
  // Los sesenta: europeos y japoneses
  'eu64 399 149 138 227 p:.1/.02/0/lisa f:redondo t:redonda c:1 cola:.72 peso:1.2',  // Renault 8, 1962 a 1976
  'eu64 420 153 139 227 p:.1/.02/0/lisa f:doble t:tablero c:1 cola:.95',  // Renault 10, 1965 a 1971
  'eu64 424 164 145 265 c:.35 p:.6/.14/4/marco f:rect t:vertical rr:2.7 cola:.16 dos:no ep:1967',  // Renault 16, 1965 a 1980
  'eu64 412 149 142 238 p:.72/.13/4/marco f:doble t:redonda peso:1.6',  // Datsun Bluebird 410 y 411, 1963 a 1967
  'eu64 412 156 140 242 p:.7/.12/3/marco f:doble t:ancha c:.95 ep:1969 peso:1.8',  // Datsun Bluebird 510, 1968 a 1973
  'eu64 380 145 135 228 p:.6/.12/3/marco f:redondo t:cuadro c:.7 ep:1967 peso:.8',  // Datsun Sunny B10, 1966 a 1970
  'eu64 403 161 142 242 p:.6/.14/4/marco f:redondo t:redonda c:1',  // Fiat 124, 1966 a 1974
  0,  // retirado d422: Fiat 1500 y 1300, 1961 a 1967; se parecía a d435, Alfa Romeo Giulia, 1962 a 1978 (0.99)
  'eu64 451 169 146 264 p:.62/.14/3/marco f:redondo t:redonda ep:1964 peso:1',  // Opel Rekord A y B, 1963 a 1966
  'eu64 457 175 146 267 c:.55 p:.66/.13/3/marco f:rect t:ancha ep:1968 peso:1.2',  // Opel Rekord C, 1967 a 1971
  'eu64 418 157 140 242 c:.6 p:.5/.12/3/marco f:redondo t:cuadro ep:1968 dos',  // Opel Kadett B, 1965 a 1973
  0,  // retirado d426: Opel Kapitän, 1964 a 1968; se parecía a d437, Toyota Crown S50, 1967 a 1971 (0.90)
  'eu64 473 180 150 270 p:.28/.3/0/vertical f:alto aleta:.04 t:vertical cromada ep:1963 peso:.7',  // Mercedes-Benz 190 y 220 «Fintail», 1959 a 1968
  'eu64 490 181 144 275 p:.3/.32/0/vertical f:alto t:ancha c:.7 ep:1967',  // Mercedes-Benz 250 S W108, 1965 a 1972
  'eu64 470 177 144 275 p:.3/.27/0/vertical f:alto t:ancha c:.75 ep:1970 peso:.8',  // Mercedes-Benz 200 a 280 W114 y W115, 1968 a 1976
  0,  // retirado d430: BMW 1500 a 2000, 1962 a 1972; se parecía a d423, Opel Rekord A y B, 1963 a 1966 (0.98)
  'eu64 423 159 141 250 p:.24/.18/0/vertical f:redondo t:redonda c:.85 dos cab:.45 ep:1969',  // BMW 1602 y 2002, 1966 a 1977
  'eu64 442 162 145 265 p:.6/.18/4/marco f:redondo t:aleta aleta:.02 c:.8',  // Peugeot 404, 1960 a 1975
  0,  // retirado d433: Ford Cortina Mk I, 1962 a 1966; se parecía a d431, BMW 1602 y 2002, 1966 a 1977 (0.70)
  'eu64 427 165 139 249 p:.72/.12/3/marco f:redondo t:vertical c:1 ep:1968 peso:.6',  // Ford Cortina Mk II, 1966 a 1970
  'eu64 456 156 144 251 p:.4/.18/1/partida f:doble t:redonda2 c:.95',  // Alfa Romeo Giulia, 1962 a 1978
  'eu64 399 148 144 235 p:.1/.02/0/lisa f:redondo t:redonda c:.95 cola:.7 ep:1963',  // Simca 1000, 1961 a 1978
  'eu64 470 180 145 269 p:.66/.16/4/marco f:doble t:redonda c:.9 ep:1968',  // Toyota Crown S50, 1967 a 1971
  'eu64 399 151 138 228 p:.66/.12/3/marco f:redondo t:tablero c:.7 dos ep:1969',  // Toyota Corolla E10, 1966 a 1970
  0,  // retirado d439: Toyota Corona T40, 1964 a 1970; se parecía a d418, Datsun Bluebird 410 y 411, 1963 a 1967 (0.73)
  'eu64 426 164 147 240 p:.1/.02/0/lisa rr:2.7 cola:.12 c:.35 f:redondo t:ancha dos ep:1967 peso:1',  // Volkswagen 1600 Fastback, 1965 a 1973
  'eu64 423 161 147 240 p:.1/.02/0/lisa c:.4 f:redondo t:vertical dos cola:.7 ep:1964',  // Volkswagen 1500 Notchback, 1961 a 1969
  'hb62 305 141 135 204 dos f:redondo c:.4 r:.25 p:.55/.16/0/vertical peso:.8',  // Austin y Morris Mini, 1959 a 1969
  'hb62 366 149 155 244 c:.75 yn:.88 p:.4/.16/3/marco t:chica rr:.25 r:.31 tres peso:.9',  // Renault 4, 1961 a 1976
  'hb62 383 148 160 240 f:saltones c:.25 yn:.86 p:.36/.2/3/panal rr:1.1 salpicaderas t:chica r:.31 w:acero peso:.6',  // Citroën 2CV, 1948 a 1990
  'hb62 360 150 153 240 f:rect c:.75 p:.6/.12/2 rr:.8 t:vertical w:acero ep:1969',  // Citroën Dyane, 1967 a 1983
  'hb62 388 154 142 237 c:.6 p:.66/.13/4/marco f:redondo t:vertical ep:1966',  // Austin 1100 y Morris 1100, 1962 a 1974
  // Los sesenta: deportivos y convertibles
  'cu67 414 163 131 240 p:.1/.02/0/lisa f:redondo c:.1 yn:.62 t:gota rr:2.0 cola:.65 pr:1.4 ep:1968 -hardtop peso:1',  // Volkswagen Karmann Ghia, 1955 a 1974
  'cu67 416 161 132 221 p:.1/.02/0/lisa f:saltones c:.05 yn:.62 t:gota rr:3.2 cola:.14 cab:.5 ep:1968 -hardtop peso:.7',  // Porsche 911, 1964 a 1973
  'cu67 401 167 131 210 p:.1/.02/0/lisa f:redondo c:.0 yn:.66 t:gota rr:2.6 cola:.35 cab:.4 ep:1960 -hardtop',  // Porsche 356, 1950 a 1965
  'cu67 385 146 113 210 p:.1/.02/0/lisa f:redondo c:.05 yn:.6 yc:.78 t:redonda rr:2.2 cola:.4 cab:.35 ep:1966 -hardtop peso:.6',  // Renault Alpine A110 y Dinalpin, 1965 a 1974
  'cu67 445 166 122 244 p:.3/.1/2/marco f:redondo c:.1 yn:.68 cab:1.0 cola:.42 rr:2.0 w:rayos t:chica ep:1964 -hardtop peso:.6',  // Jaguar E-Type, 1961 a 1974
  'cu67 440 170 128 245 p:.5/.12/3/marco f:redondo c:.4 t:vertical aleta:.05 rr:2.0 ep:1965 -hardtop',  // Volvo P1800, 1961 a 1973
  'cu67 408 158 131 235 p:.4/.1/1/marco f:redondo c:.4 t:cuadro ep:1967',  // Alfa Romeo Giulia Sprint GT, 1963 a 1977
  'ro55 389 152 125 231 p:.5/.14/0/vertical f:redondo t:vertical ep:1966 peso:.7',  // MG B, 1962 a 1980
  'ro55 397 147 127 239 p:.36/.16/0/vertical f:redondo ep:1958',  // MG A, 1955 a 1962
  'ro55 368 145 121 211 p:.5/.12/3/marco c:.2 f:redondo t:vertical w:acero ep:1966',  // Triumph Spitfire, 1962 a 1980
  'ro55 384 141 127 224 p:.5/.14/0/vertical f:saltones c:.25 cola:.85 ep:1958',  // Triumph TR3, 1955 a 1962
  'ro55 400 154 124 234 p:.4/.16/0/vertical f:redondo c:.25 cab:.95 ep:1960',  // Austin-Healey 3000, 1959 a 1967
  'ro55 448 177 131 259 p:.4/.16/0/vertical f:redondo t:redonda2 c:.15 w:cara cab:.95 bi:#ece8d8',  // Chevrolet Corvette, 1953 a 1962
  'ro55 429 176 130 240 p:.42/.1/1/marco f:alto t:ancha c:.5 cab:.9 w:copa ep:1967 peso:.6',  // Mercedes-Benz 230 SL a 280 SL, 1963 a 1971
  'ro55 446 178 126 262 p:.2/.02/0/lisa f:oculto c:.2 t:redonda2 cab:.8 ep:1972 w:cinco',  // Chevrolet Corvette C3 Convertible, 1968 a 1975
  'ro65 461 173 130 274 f:redondo p:.6/.16/0/panal t:cuadro peso:1.2',  // Ford Mustang Convertible, 1965 a 1968
  'ro65 533 200 139 302 t:redonda3 peso:.8 ep:1963',  // Chevrolet Impala Convertible, 1961 a 1964
  'ro65 541 202 139 302 t:redonda3 c:.45 -cromada ep:1966',  // Chevrolet Impala Convertible, 1965 a 1968
  'ro65 533 197 140 302 f:doblev t:cuadro p:.8/.2/0/panal c:1 cola:1.3 ep:1965',  // Ford Galaxie 500 Convertible, 1965 y 1966
  'ro65 508 188 149 292 f:redondo t:aleta aleta:.1 yn:.92 yc:1.04 yt:1.0 pr:.75 p:.95/.22/2/marco c:.5 ep:1957',  // Chevrolet Bel Air Convertible, 1955 a 1957
  'ro65 570 204 140 330 aleta:.3 t:redonda faldillas p:.8/.18/4/panal ep:1959 tapiz:#ece8d8',  // Cadillac Serie 62 Convertible, 1959
  'ro65 470 184 130 274 f:redondo p:.8/.17/0/panal c:.5 dentro ep:1968 -cromada',  // Chevrolet Camaro Convertible, 1967 a 1969
  'ro65 407 154 150 240 f:redondo c:.15 p:.1/.02/0/lisa t:gota yn:.72 kc:2 vd:.72 cola:.75 salpicaderas w:copa ep:1966 -cromada peso:1',  // Volkswagen Sedán Cabriolet, 1949 a 1979
  'ro55 361 142 144 210 f:redondo p:.1/.02/0/lisa c:.1 yn:.8 yc:.98 yt:.92 cola:.9 cab:.2 ep:1960 w:copa',  // Renault Floride y Caravelle, 1958 a 1968 (medidas probables)
  // Los setenta: americanos grandes
  'us70 548 203 141 302 t:redonda3 p:.62/.18/3/partida peso:1',  // Chevrolet Impala y Caprice, 1969 y 1970
  'us70 551 202 139 309 t:ancha p:.6/.22/0/panal c:.6 ep:1971 peso:1',  // Chevrolet Impala, 1971 a 1973
  'us76 566 202 139 309 f:doble t:ancha p:.6/.2/4/marco tt:#2a2422 ep:1974 -moldura',  // Chevrolet Caprice Classic, 1974 a 1976
  'us70 544 203 137 307 f:oculto p:.95/.17/0/vertical dentro t:cuadro tt:#1c1d1f peso:1',  // Ford LTD, 1969 y 1970
  'us70 549 201 137 307 f:doble t:barra p:.7/.2/1/partida peso:1 ep:1972 c:.9',  // Ford Galaxie 500, 1971 a 1973
  'us76 566 202 139 307 f:oculto p:.95/.22/0/vertical dentro t:ancha tt:#e9e3d0 ep:1975',  // Ford LTD, 1974 a 1978
  0,  // retirado d477: Dodge Monaco, 1969 a 1973; se parecía a d472, Chevrolet Impala, 1971 a 1973 (0.79)
  'us76 572 203 139 309 f:oculto p:.95/.2/0/panal dentro t:ancha',  // Dodge Royal Monaco, 1974 a 1977
  0,  // retirado d479: Plymouth Fury III, 1969 a 1973; se parecía a d472, Chevrolet Impala, 1971 a 1973 (0.68)
  'us76 586 202 138 315 f:oculto p:.4/.28/0/vertical t:vertical faldillas tt:#e9e3d0 ep:1975',  // Chrysler New Yorker Brougham, 1974 a 1978
  'us76 586 203 138 330 p:.55/.26/0/panal t:aleta aleta:.03 tt:#e9e3d0 faldillas f:doble ep:1975 -moldura',  // Cadillac Sedan de Ville, 1971 a 1976
  'us76 592 203 140 323 f:oculto p:.3/.32/0/vertical t:vertical faldillas tt:#1c1d1f',  // Lincoln Continental Town Car, 1975 a 1979
  0,  // retirado d483: Buick LeSabre, 1971 a 1976; se parecía a d478, Dodge Royal Monaco, 1974 a 1977 (0.79)
  'us82 538 193 142 295 f:doblec t:ancha p:.55/.2/4/marco ep:1978 peso:1.2',  // Chevrolet Caprice Classic, 1977 a 1990
  'us82 536 197 138 290 f:doblec t:ancha p:.4/.24/0/vertical ep:1981 peso:1.3',  // Ford LTD y Crown Victoria, 1979 a 1991
  'us82 544 196 141 290 f:doblec t:barra p:.4/.27/0/vertical tt:#2a2422 ep:1986 peso:1.3',  // Ford y Mercury Grand Marquis, 1983 a 1991
  'us82 556 199 142 298 f:doblec t:vertical p:.32/.3/0/vertical tt:#e9e3d0 ep:1984 faldillas',  // Lincoln Town Car, 1981 a 1989
  'us82 561 194 144 308 f:doblec t:aleta aleta:.02 p:.5/.25/0/panal tt:#5b2127 ep:1982',  // Cadillac Fleetwood Brougham, 1977 a 1992
  // Los setenta: medianos y compactos
  'us70 508 192 137 284 f:redondo t:ancha p:.7/.16/4/marco c:.7 ep:1972 peso:1',  // Chevrolet Chevelle Malibu, 1970 a 1972
  'us76 526 195 136 295 f:redondo t:redonda2 p:.6/.2/0/panal c:.6 ep:1974 peso:.9 -moldura',  // Chevrolet Malibu, 1973 a 1977
  'co79 489 182 138 274 f:rect t:ancha p:.62/.2/0/vertical peso:1.6 ep:1980',  // Chevrolet Malibu, 1978 a 1983
  'co70 482 184 136 282 f:redondo t:cuadro p:.66/.15/3/marco ep:1969 peso:1',  // Chevrolet Nova, 1968 a 1974
  'co79 499 183 137 282 f:redondo t:vertical p:.66/.16/4/panal ep:1976 c:.85 peso:.9',  // Chevrolet Nova, 1975 a 1979
  'co79 448 173 135 266 vd:.86 f:rect t:vertical p:.55/.13/4 rr:2.2 cola:.3 ep:1981',  // Chevrolet Citation, 1980 a 1985
  'co70 488 181 137 282 f:redondo t:ancha p:.75/.15/1/partida peso:2 ep:1971',  // Dodge Dart, 1970 a 1973
  'co70 508 177 138 282 f:redondo t:ancha p:.6/.18/0/vertical peso:2 ep:1975 tt:#2a2422',  // Dodge Dart y Valiant Volaré, 1974 a 1976
  'co70 483 181 137 274 f:redondo t:tablero p:.62/.14/4/panal peso:1.8 ep:1970 c:.95 tt:#17181a cromada',  // Chrysler Valiant Acapulco, 1970 a 1973
  0,  // retirado d498: Valiant Volaré de carrocería F, 1976 a 1980; se parecía a d500, Dodge Dart de carrocería M, 1980 a 1982 (0.99)
  'co79 523 188 140 286 f:doblec t:vertical p:.36/.24/0/vertical tt:#5b2127 peso:1.4 ep:1980',  // Chrysler LeBaron y Dodge Diplomat, 1977 a 1989
  'co79 517 188 139 286 f:rect t:ancha p:.6/.2/4/panal peso:1.4 ep:1981 c:1 -moldura',  // Dodge Dart de carrocería M, 1980 a 1982
  'co70 493 179 135 279 f:redondo t:redonda2 p:.7/.13/0/panal peso:1.2 ep:1973 c:.65',  // Ford Maverick de cuatro puertas, 1971 a 1977
  'us70 520 195 137 295 f:doble t:ancha p:.62/.2/0/panal c:.75 ep:1973',  // Ford Gran Torino, 1972 a 1976
  0,  // retirado d503: Ford Granada, 1975 a 1980; se parecía a d491, Chevrolet Malibu, 1978 a 1983 (0.85)
  'co79 492 180 133 268 f:doblec t:ancha p:.5/.16/3/panal peso:2.2 ep:1980 c:1 cola:.95',  // Ford Fairmont, 1978 a 1983
  'co79 497 180 135 268 f:doblec t:barra p:.4/.22/0/vertical tt:#1c1d1f peso:1 ep:1982 cola:.98',  // Ford Elite II, 1981 a 1983
  'co70 455 180 133 274 f:redondo t:ancha p:.65/.13/4/panal peso:1.8 ep:1972 c:.7',  // AMC Hornet y VAM American, 1970 a 1977
  'co79 467 180 131 274 f:rect t:ancha p:.6/.18/0/vertical peso:1.6 ep:1980 c:.8',  // AMC Concord y VAM American, 1978 a 1983
  'us70 521 196 138 300 f:redondo2 t:tablero p:.6/.16/2/partida c:.5 peso:1.4 ep:1974',  // AMC Matador y VAM Classic, 1971 a 1977
  // Los setenta: cupés
  0,  // retirado d509: Dodge Dart Swinger, 1970 a 1973; se parecía a d510, Valiant Duster y Super Bee, 1970 a 1976 (0.78)
  'cu71 489 182 134 274 f:redondo p:.8/.13/0/panal t:tres rr:3.1 cola:.42 cab:.7 fr:#e4e1d6 peso:2 ep:1971 dentro',  // Valiant Duster y Super Bee, 1970 a 1976
  'cu71 520 201 133 292 f:doble p:.8/.15/1/partida t:redonda2 c:.35 rr:2.3 ep:1972 peso:.8',  // Dodge Charger, 1971 a 1974
  'cu71 487 194 129 279 f:doble p:.8/.12/0/panal t:barra c:.6 dentro ep:1970',  // Dodge Challenger, 1970 a 1974
  'cu71 474 190 129 274 f:redondo p:.7/.13/0/panal t:cuadro c:.55 ep:1970',  // Plymouth Barracuda, 1970 a 1974
  'cu71 456 179 133 262 f:redondo p:.72/.12/0/panal t:redonda2 rr:2.3 cola:.6 peso:1.8 ep:1972',  // Ford Maverick, 1970 a 1977
  'cu71 481 188 127 277 f:redondo p:.6/.17/0/panal t:barra rr:4.2 cola:.2 fr:#17181a peso:1 ep:1972 dentro -hardtop',  // Ford Mustang Mach 1, 1971 a 1973
  'cu71 481 188 129 277 f:redondo p:.6/.17/3/marco t:cuadro rr:1.6 cola:.9 tt:#e9e3d0 ep:1972 c:.7',  // Ford Mustang Hardtop, 1971 a 1973
  'cu71 445 178 127 244 f:redondo p:.45/.15/0/panal t:cuadro rr:1.6 cola:.65 peso:.9 ep:1976 tt:#2a2422 -hardtop',  // Ford Mustang II, 1974 a 1978
  'cu71 478 189 125 274 f:redondo p:.3/.18/0/panal t:redonda2 c:.25 rr:2.8 cola:.45 peso:1 ep:1972 -hardtop dentro',  // Chevrolet Camaro, 1970 a 1973
  'cu71 502 189 125 275 f:redondo p:.6/.15/0/panal t:ancha c:.35 rr:2.8 cola:.5 peso:1 ep:1978 -hardtop d:no',  // Chevrolet Camaro, 1974 a 1981
  'cu71 487 186 128 274 f:doblec p:.5/.09/0/panal t:barra c:.4 rr:2.8 cola:.5 fr:#c9a23a ep:1977 -hardtop d:no',  // Pontiac Firebird Trans Am, 1970 a 1981
  'cu71 527 197 134 294 f:redondo p:.5/.2/0/panal t:vertical c:.6 cab:.9 ep:1972 tt:#2a2422',  // Chevrolet Monte Carlo, 1970 a 1972
  'cu77 541 197 135 295 f:redondo2 p:.4/.2/0/panal t:vertical tt:#2a2422 ep:1975 -moldura c:.6 cab:.9',  // Chevrolet Monte Carlo, 1973 a 1977
  'cu71 469 184 134 282 f:redondo p:.62/.14/3/marco t:cuadro ep:1970 rr:1.7',  // Chevrolet Nova SS, 1968 a 1974
  'cu71 477 184 130 279 f:redondo p:.75/.13/0/panal t:corrida c:.3 rr:3 cola:.42 fr:#b5433a peso:1 ep:1972',  // AMC y VAM Javelin AMX, 1971 a 1974
  'cu71 455 180 131 274 f:redondo p:.65/.13/4/panal t:ancha rr:2.6 cola:.4 fr:#17181a peso:1.6 ep:1973 -hardtop',  // VAM Rambler American Rally, 1972 a 1977
  'cu71 533 196 131 290 f:saltones p:.6/.12/3 t:redonda2 c:.05 rr:3 cola:.35 peso:1 ep:1974 -hardtop',  // AMC Matador Coupé y VAM Classic AMX, 1974 a 1978
  'cu77 546 196 134 292 f:redondo2 p:.42/.24/0/vertical t:vertical tt:#e9e3d0 peso:.8 ep:1976',  // Chrysler Cordoba, 1975 a 1979
  'cu77 547 199 135 289 f:doblec p:.44/.2/0/vertical t:barra tt:#2a2422 peso:.9 ep:1978 cab:.86',  // Ford Thunderbird, 1977 a 1979
  0,  // retirado d529: Mercury Cougar XR-7, 1974 a 1979; se parecía a d527, Chrysler Cordoba, 1975 a 1979 (0.89)
  'cu77 579 203 134 306 f:oculto p:.3/.34/0/vertical t:vertical refaccion:no tt:#e9e3d0 cab:1.1 ep:1977 cola:1.2',  // Lincoln Continental Mark V, 1972 a 1979
  'cu77 569 203 138 321 f:doblec p:.5/.22/0/panal t:aleta faldillas ep:1978 cab:1.0',  // Cadillac Eldorado, 1971 a 1978
  'cu77 508 183 138 274 f:doblec p:.4/.22/0/vertical t:vertical peso:1.4 ep:1981 tt:#2a2422',  // Chevrolet Monte Carlo, 1978 a 1988
  'cu77 508 181 137 275 f:doblec p:.36/.24/0/vertical t:barra c:.8 ep:1981',  // Oldsmobile Cutlass Supreme, 1978 a 1988
  'cu77 509 182 139 275 f:doblec p:.32/.28/0/vertical t:tablero c:.6 rr:2.2 w:rayos ep:1984',  // Buick Regal, 1978 a 1987
  'cu77 508 180 134 268 f:doblec p:.44/.18/0/panal t:ancha c:.95 tt:#5b2127 ep:1981 cab:.7',  // Ford Thunderbird, 1980 a 1982
  // Los setenta y ochenta: compactos de dos y cinco puertas
  'hb75 409 179 132 244 dos f:redondo p:.6/.14/4/panal rr:1.5 c:.8 cab:.62 vd:.8 peso:1.6 t:redonda',  // AMC y VAM Gremlin, 1970 a 1978
  'hb75 436 196 134 254 dos f:saltones p:.36/.12/3 rr:1.1 c:.05 cab:.3 vd:.85 peso:1.2 t:vertical',  // AMC y VAM Pacer, 1975 a 1980
  'hb75 422 183 131 244 dos f:rect p:.6/.13/0/panal rr:2.7 c:.6 cab:.62 vd:.82 peso:1 t:ancha ep:1980',  // AMC Spirit y VAM Rally, 1979 a 1983
  'hb75 415 176 127 239 dos f:redondo p:.5/.12/2 rr:3 c:.5 cab:.55 vd:.8 t:redonda',  // Ford Pinto Runabout, 1971 a 1980
  'cu84 431 166 127 246 f:redondo p:.6/.12/4/panal t:ancha c:.5 rr:3 cola:.25 vd:.8 ep:1973',  // Chevrolet Vega, 1971 a 1977
  'hb75 367 154 141 240 f:rect p:.5/.1/2 rr:.7 c:.6 dos peso:1.8 t:vertical vd:.62 d:negra',  // Renault 5, 1972 a 1984
  'hb75 401 168 143 251 f:cuadro p:.4/.1/2 rr:.9 c:.8 yn:.78 t:vertical ep:1978',  // Volkswagen Brasilia, 1974 a 1982
  0,  // retirado d543: Chevrolet Chevette de tres puertas, 1976 a 1987; se parecía a d545, Datsun Cherry F-II, 1974 a 1978 (0.88)
  'hb75 358 151 140 236 f:redondo p:.6/.12/4 dos rr:.8 c:.75 t:cuadro ep:1977 d:negra peso:.8',  // Ford Fiesta Mk I, 1976 a 1983
  'hb75 383 154 135 230 f:redondo p:.55/.12/3 dos rr:1.3 c:.45 t:cuadro ep:1976',  // Datsun Cherry F-II, 1974 a 1978
  'hb75 389 161 136 240 f:rect p:.55/.13/4 rr:.9 c:.9 t:vertical ep:1980 d:negra',  // Datsun Samurai (A10 hatchback), 1978 a 1983
  'hb75 399 155 140 236 f:redondo p:.6/.1/3 rr:.45 c:1 t:vertical ep:1975 peso:.7 d:cromo tres',  // Fiat 128 Familiare, 1969 a 1985
  // Los setenta: Datsun, Renault, Opel, Volkswagen y otros que rodaron en la ciudad
  'eu74 418 158 139 245 f:doble p:.7/.13/4/marco t:redonda c:.65 peso:2.2',  // Datsun Bluebird 160J, 1973 a 1977
  'eu74 433 161 139 245 f:doble p:.7/.14/3/marco t:ancha c:.55 rr:1.4 peso:1.4 ep:1973',  // Datsun Bluebird 610, 1971 a 1976
  'eu74 394 154 137 234 f:doble p:.66/.12/3/panal t:redonda c:.7 peso:1 ep:1975',  // Datsun Sunny B210, 1973 a 1978
  'eu84 420 160 139 240 f:doblec p:.6/.13/4 t:ancha peso:2.2 ep:1979 c:.95',  // Datsun A10 Violet, 1977 a 1981
  'eu84 436 166 139 253 f:rect p:.6/.13/4/panal t:ancha peso:1.8 ep:1981 -moldura',  // Datsun Bluebird 910, 1979 a 1983
  'eu84 416 162 139 240 f:rect p:.62/.12/4 t:cuadro peso:3 ep:1984 c:1',  // Nissan Tsuru I (B11), 1984 a 1987
  'eu84 428 162 135 241 f:doblec p:.6/.11/0/panal t:barra dos rr:1.7 c:.95 ep:1985 peso:1',  // Nissan Hikari (B12 cupé), 1987 a 1992
  'eu84 446 169 141 255 f:rect p:.55/.12/3 t:ancha ep:1986 c:1',  // Nissan Stanza (T11), 1981 a 1986
  'eu74 434 164 143 244 f:rect p:.7/.13/4 t:vertical c:.8 rr:1.4 cola:.68 vd:.82 peso:3',  // Renault 12, 1971 a 1980
  'eu84 438 168 141 244 f:rect p:.66/.12/4 t:ancha c:.8 rr:1.6 vd:.84 peso:2 ep:1981',  // Renault 18, 1979 a 1987
  'eu84 416 165 138 248 f:doblec p:.62/.11/3 t:ancha c:.75 cola:.62 peso:2 ep:1985',  // Renault Alliance, 1983 a 1987
  'hb86 404 165 137 248 f:doblec p:.62/.11/3 t:vertical rr:.9 c:.7 dos peso:1',  // Renault Encore, 1984 a 1987
  'cu84 425 163 134 244 f:doblec p:.5/.1/3 t:ancha rr:2.4 cola:.4 c:.6 vd:.82 ep:1977 d:cromo',  // Renault 17, 1971 a 1979
  'eu74 446 172 141 267 f:rect p:.62/.14/4/panal t:ancha c:.75 ep:1973 peso:1',  // Opel Rekord D, 1972 a 1977
  0,  // retirado d562: Opel Kadett C, 1973 a 1979; se parecía a d548, Datsun Bluebird 160J, 1973 a 1977 (0.98)
  0,  // retirado d563: Opel Ascona A, 1970 a 1975; se parecía a d549, Datsun Bluebird 610, 1971 a 1976 (0.81)
  'cu71 434 163 133 243 f:doble p:.6/.12/0/panal t:redonda2 rr:2.2 cola:.5 vd:.78 ep:1973',  // Opel Manta A, 1970 a 1975
  'eu74 418 160 141 247 f:doblec p:.1/.02/0/lisa t:ancha c:.9 vd:.8 ep:1975 cola:.62 rr:1.4 peso:.8',  // Volkswagen Passat B1, 1973 a 1981
  'eu74 455 168 147 250 f:doble p:.1/.02/0/lisa t:vertical rr:2.6 cola:.18 c:.6 ep:1971',  // Volkswagen 411 y 412, 1968 a 1974
  'hb75 378 164 162 240 f:redondo p:.1/.02/0/lisa rr:.2 c:1 kc:7 yn:.86 pr:.2 t:chica w:acero abierto peso:1.8 bi:no',  // Volkswagen Safari, 1970 a 1980
  'eu74 413 159 142 245 f:rect p:.6/.13/3 t:vertical c:.95 ep:1974',  // Fiat 128, 1969 a 1985
  'eu74 430 170 137 257 f:rect p:.65/.13/4/panal t:ancha c:.85 ep:1977 dos peso:.6',  // Ford Cortina y Taunus, 1976 a 1982
  0,  // retirado d570: Ford Escort Mk I, 1968 a 1974; se parecía a d572, Toyota Corolla E20, 1970 a 1978 (0.99)
  'cu71 419 165 129 256 f:rect p:.55/.12/2/panal t:ancha rr:2.4 cola:.42 cab:.7 ep:1971 vd:.72 -hardtop',  // Ford Capri, 1969 a 1974
  'eu74 399 157 138 234 f:redondo p:.6/.12/3 t:cuadro c:.6 ep:1973',  // Toyota Corolla E20, 1970 a 1978
  'cu71 416 162 131 243 f:doble p:.5/.13/0/panal t:barra rr:2.2 cola:.5 ep:1973 vd:.76',  // Toyota Celica A20, 1970 a 1977
  'cu71 411 163 128 230 f:saltones p:.45/.13/2 t:barra rr:2.6 cola:.24 cab:.85 c:.3 ep:1972 vd:.72 -hardtop w:rayos',  // Datsun 240Z y 260Z, 1970 a 1978
  'eu74 370 150 132 220 f:redondo p:.5/.1/2 t:vertical c:.4 ep:1974 dos cola:.36 rr:1.7 peso:.8',  // Honda Civic, 1973 a 1979
  // Los setenta y ochenta: alemanes, suecos y otros
  'eu84 473 179 144 280 f:alto p:.3/.24/0/vertical t:ancha c:.75 ep:1979 d:cromo cab:.5 peso:1',  // Mercedes-Benz 200 a 300 W123, 1976 a 1985
  'eu84 499 182 143 293 f:alto p:.3/.26/0/vertical t:ancha c:.65 ep:1984 cab:.5',  // Mercedes-Benz Clase S W126, 1979 a 1991
  'eu84 496 187 142 287 f:alto p:.3/.27/0/vertical t:ancha c:.7 ep:1976 d:cromo cab:.52',  // Mercedes-Benz 280 S W116, 1972 a 1980
  'eu84 442 168 138 266 f:cuadro p:.3/.2/0/vertical t:ancha c:.7 ep:1987 cab:.42 peso:.9',  // Mercedes-Benz 190 E, 1982 a 1993
  'eu84 474 174 145 280 f:cuadro p:.3/.23/0/vertical t:ancha c:.6 ep:1990 cab:.44',  // Mercedes-Benz 300 E W124, 1984 a 1996
  'eu84 436 161 138 256 f:doble p:.22/.16/0/vertical t:cuadro c:.9 dos cab:.46 ep:1979',  // BMW 320i E21, 1975 a 1983
  'eu84 462 169 142 264 f:doble p:.22/.18/0/vertical t:ancha c:.95 cab:.46 ep:1982',  // BMW 528i E28, 1981 a 1988
  0,  // retirado d583: Audi 80 y 4000 B2, 1978 a 1986; se parecía a d579, Mercedes-Benz 190 E, 1982 a 1993 (0.93)
  'eu93 479 181 142 269 f:rect p:.4/.12/4 t:barra c:.4 ep:1986 cola:.7',  // Audi 100 y 5000, 1982 a 1991
  'eu84 490 171 144 264 f:redondo p:.36/.18/0/panal t:vertical c:1 ep:1978 d:negra vd:.92',  // Volvo 244, 1974 a 1993
  'eu84 479 176 143 277 f:rect p:.36/.2/0/vertical t:vertical c:1 ep:1985 yt:1.0',  // Volvo 740 y 760, 1982 a 1992
  'eu93 474 169 142 252 f:rect p:.36/.12/2/partida t:cuadro rr:2.6 cola:.3 c:.6 ep:1984 pr:.9 vd:.98',  // Saab 900, 1978 a 1993
  'eu84 449 169 146 274 f:rect p:.5/.15/3/panal t:vertical c:.7 ep:1974 d:cromo',  // Peugeot 504, 1968 a 1983
  'eu84 494 177 137 287 f:doblec p:.36/.2/0/vertical t:vertical c:.55 cab:.62 ep:1982 d:cromo',  // Jaguar XJ6, 1968 a 1992
  'eu84 520 183 149 304 f:doble p:.26/.32/0/vertical t:vertical c:.85 cab:.62 ep:1972 d:cromo tt:#17181a',  // Rolls-Royce Silver Shadow, 1965 a 1980
  // Los ochenta: compactos de tracción delantera
  'co85 447 173 133 253 f:rect p:.55/.15/0/panal t:ancha peso:2.4 ep:1982',  // Dodge Dart K y Valiant Volaré K, 1982 a 1988
  0,  // retirado d592: Dodge Dart E y Dodge 600, 1983 a 1988; se parecía a d600, Chevrolet Celebrity, 1982 a 1990 (0.92)
  'co85 454 173 134 262 f:doblec p:.4/.17/0/vertical t:vertical peso:1.6 ep:1985 tt:#2a2422',  // Chrysler LeBaron K, 1982 a 1988
  'co85 470 174 134 263 f:doblec p:.36/.2/0/vertical t:barra tt:#e9e3d0 ep:1987 peso:1',  // Chrysler New Yorker, 1983 a 1988
  'co85 441 171 134 246 f:cuadro p:.45/.07/3 t:ancha rr:2.4 cola:.3 c:.55 ep:1989 peso:2.4',  // Chrysler Shadow, 1987 a 1994
  'co85 460 173 136 263 f:cuadro p:.45/.11/3 t:barra c:.6 ep:1991 peso:2.4',  // Chrysler Spirit, 1990 a 1995
  'us92 490 175 140 276 f:cuadro p:.36/.14/0/vertical t:barra c:.75 ep:1990 peso:.8',  // Chrysler New Yorker, 1989 a 1993
  'co85 441 168 138 257 f:doblec p:.55/.08/3 t:ancha c:.85 ep:1984 peso:1.8',  // Chevrolet Cavalier, 1982 a 1987
  'co85 453 168 137 257 f:rect p:.45/.06/2 t:ancha c:.6 ep:1990 peso:2',  // Chevrolet Cavalier, 1988 a 1994
  'co85 479 176 137 266 f:doblec p:.55/.13/4/panal t:ancha c:.9 ep:1985 peso:2',  // Chevrolet Celebrity, 1982 a 1990
  'co85 481 176 136 266 f:doblec p:.42/.17/0/vertical t:barra c:.75 ep:1988 peso:1.8',  // Buick Century, 1982 a 1996
  'co85 483 177 137 266 f:doblec p:.44/.13/0/panal t:vertical c:.6 ep:1990 peso:1.8',  // Oldsmobile Cutlass Ciera, 1982 a 1996
  0,  // retirado d603: Pontiac Sunbird, 1984 a 1994; se parecía a d599, Chevrolet Cavalier, 1988 a 1994 (0.74)
  'us92 469 173 133 263 f:rect p:.36/.06/1/partida t:corrida c:.5 ep:1992 peso:1',  // Pontiac Grand Am, 1992 a 1998
  'us92 488 181 139 273 f:rect p:.5/.07/2 t:barra c:.4 ep:1991 peso:1',  // Chevrolet Lumina, 1990 a 1994
  'us92 478 180 138 269 f:rect p:.12/.05/0/lisa t:ancha c:.2 ep:1988 peso:1.6',  // Ford Taurus, 1986 a 1991
  'us92 488 181 137 269 f:delgado p:.3/.05/1 t:ancha c:.25 ep:1993 peso:1.4',  // Ford Taurus, 1992 a 1995
  'co85 451 174 134 254 f:rect p:.4/.07/2 t:barra c:.45 ep:1990 peso:1.6',  // Ford Ghia y Mercury Topaz, 1988 a 1994
  // Los ochenta: cupés
  'cu84 475 175 131 255 f:doblec p:.45/.09/2 t:ancha c:.85 peso:1.6 rr:2.6 cola:.35 ep:1981',  // Ford Mustang, 1979 a 1986
  'cu84 456 173 132 255 f:rect p:.3/.03/0/lisa t:ancha c:.7 peso:1.4 rr:2.6 cola:.35 ep:1989',  // Ford Mustang LX y GT, 1987 a 1993
  'cu84 501 180 135 264 f:doblec p:.4/.1/3/panal t:barra c:.1 rr:2.0 cola:.6 peso:.9 ep:1985',  // Ford Thunderbird, 1983 a 1988
  'cu84 489 178 135 264 f:doblec p:.4/.14/0/vertical t:vertical c:.4 rr:1.0 cola:.85 ep:1986 tt:#5b2127',  // Mercury Cougar, 1983 a 1988
  'cu84 488 183 127 256 f:doblec p:.3/.03/0/lisa t:ancha c:.45 rr:3.6 cola:.16 cab:.7 peso:1 aleron w:cinco ep:1987',  // Chevrolet Camaro IROC-Z, 1982 a 1992
  0,  // retirado d614: Pontiac Firebird Trans Am, 1982 a 1992; se parecía a d613, Chevrolet Camaro IROC-Z, 1982 a 1992 (0.85)
  'cu84 444 176 128 246 f:doblec p:.3/.03/0/lisa t:barra c:.35 rr:3 cola:.2 peso:1.3 ep:1987 vd:.94',  // Dodge Daytona y Chrysler Phantom, 1984 a 1993
  'cu84 455 173 133 254 f:doblec p:.5/.14/0/panal t:ancha c:.95 rr:1.4 peso:1 ep:1983',  // Dodge Magnum 400, 1983 a 1985
  'cu84 470 173 129 255 f:oculto p:.6/.08/3 t:barra c:.2 rr:2.2 cola:.55 peso:1.2 ep:1989 dentro',  // Chrysler LeBaron Coupé y Phantom R/T, 1987 a 1993
  'cu84 440 168 132 257 f:rect p:.45/.06/2 t:ancha c:.5 rr:2 cola:.5 peso:1.4 ep:1990',  // Chevrolet Cavalier Z24, 1988 a 1994
  'cu84 448 180 119 245 f:oculto p:.2/.02/0/lisa t:redonda2 c:.2 rr:3.6 cola:.14 cab:.95 ep:1986 w:multi -moldura',  // Chevrolet Corvette C4, 1984 a 1996
  'cu84 407 175 119 237 f:oculto p:.2/.02/0/lisa t:barra c:.45 rr:1.2 cola:1.0 cab:.12 ep:1985',  // Pontiac Fiero, 1984 a 1988
  'cu84 420 168 127 240 f:oculto p:.3/.04/0/lisa t:barra c:.5 rr:3 cola:.2 cab:.6 ep:1983',  // Porsche 924 y 944, 1976 a 1991
  'cu84 429 165 131 253 f:doblec p:.4/.07/2 t:barra c:.8 rr:3.2 cola:.14 cab:.3 ep:1984 vd:.88',  // Volkswagen Scirocco II, 1981 a 1992
  // Los ochenta y noventa: hatchbacks
  'hb86 396 165 138 238 f:rect p:.4/.08/2 rr:1.4 dos peso:.9 ep:1986 vd:.86',  // Ford Escort, 1981 a 1990
  'hb86 372 158 141 242 f:rect p:.4/.07/2 rr:.5 c:.4 peso:.9 d:no ep:1987',  // Renault 5 Supercinq, 1984 a 1996
  'hb86 367 156 137 236 f:rect p:.35/.1/2 dos rr:.9 c:.7 ep:1987 peso:.7',  // SEAT Ibiza I, 1984 a 1993
  'hb86 370 156 138 242 f:rect p:.35/.09/3 dos rr:.6 c:.6 ep:1986 peso:.8',  // Peugeot 205, 1983 a 1998
  'hb86 364 155 142 236 f:cuadro p:.4/.08/2 rr:.45 c:.95 ep:1985 peso:.6',  // Fiat Uno, 1983 a 1995
  'hb86 403 166 129 238 f:oculto p:.3/.03/0/lisa dos rr:1.8 c:.4 ep:1986 cab:.35 t:barra',  // Honda Civic hatchback, 1984 a 1987
  // Vagonetas de los setenta a los noventa
  'va66 566 202 145 309 f:doble p:.6/.22/0/panal ma:#7a4a2a c:.65 ep:1973',  // Chevrolet Caprice Estate, 1971 a 1976
  'va66 567 202 145 307 f:oculto dentro p:.95/.2/0/vertical ma:#6a4226 ep:1974 peso:1',  // Ford Country Squire, 1969 a 1978
  'va66 459 180 134 274 f:redondo p:.65/.13/4/panal t:ancha c:.7 rr:1.2 ep:1973 peso:1',  // AMC Hornet Sportabout y VAM Camioneta American, 1972 a 1977
  'va80 485 181 138 268 ma:#6a4226 f:doblec p:.5/.16/3/panal peso:1.4',  // Ford Fairmont Guayín, 1978 a 1983
  'va80 491 182 140 274 p:.62/.2/0/vertical peso:1.4 ep:1980 c:1 t:tablero',  // Chevrolet Malibu Guayín, 1978 a 1983
  'va80 513 185 142 286 f:redondo p:.55/.18/0/panal peso:1.4 ep:1978 c:.9',  // Dodge Aspen y Valiant Volaré Guayín, 1976 a 1980
  'va80 448 173 134 253 p:.55/.15/0/panal d:negra peso:1.4 ep:1983 vd:.94',  // Dodge Dart K Guayín, 1982 a 1988
  'va80 454 173 134 254 f:doblec p:.4/.17/0/vertical ma:#6a4226 ep:1985 vd:.94',  // Chrysler LeBaron Town & Country, 1982 a 1988
  'va80 485 176 138 266 f:doblec p:.55/.13/4/panal c:.9 ep:1986 d:negra',  // Chevrolet Celebrity Guayín, 1984 a 1990
  'va80 485 180 140 269 f:rect p:.12/.05/0/lisa c:.25 yn:.72 ep:1988 d:no',  // Ford Taurus Guayín, 1986 a 1995
  'va80 441 164 146 244 f:rect p:.7/.13/4 c:.8 ep:1975 peso:1.8 vd:.82',  // Renault 12 Guayín, 1971 a 1980
  'va80 448 168 140 244 f:rect p:.66/.12/4 c:.75 ep:1982 d:negra vd:.84 peso:1',  // Renault 18 Guayín, 1979 a 1987
  'va80 419 159 142 245 f:doble p:.7/.13/4/marco c:.65 ep:1974 peso:1.2 vd:.76',  // Datsun Bluebird 160J Guayín, 1973 a 1977
  'va80 431 160 145 240 f:doblec p:.6/.13/4 ep:1980 peso:1.2 vd:.78',  // Datsun A10 Guayín, 1978 a 1983
  'va80 397 164 144 240 f:rect p:.1/.02/0/lisa -barras c:.6 dos rr:.7 ep:1972 vd:.76 yn:.78',  // Volkswagen Variant 1600, 1965 a 1973
  'va80 418 160 138 247 f:rect p:.5/.1/3 dos -barras rr:1 c:.95 d:negra ep:1984 vd:.8',  // Volkswagen Parati, 1982 a 1995
  'va80 556 202 144 290 f:doblec p:.4/.24/0/vertical ma:#6a4226 ep:1984',  // Ford LTD Country Squire, 1979 a 1991
  // Todoterreno y camionetas familiares
  'tt60 335 149 172 203 abierto refaccion p:.36/.3/0/vertical peso:1.2 yb:1',  // Willys y VAM Jeep CJ-5, 1955 a 1983
  'tt60 376 153 176 237 p:.36/.3/0/vertical refaccion dos tt:#e9e3d0 ep:1979',  // Jeep CJ-7, 1976 a 1986
  'tt60 388 168 175 237 p:.36/.26/0/vertical f:rect refaccion dos tt:#1c1d1f ep:1989 peso:1',  // Jeep Wrangler YJ, 1987 a 1995
  'tt60 333 157 170 203 p:.4/.3/0/vertical refaccion abierto ep:1946 rin:no yn:1.02 c:.95 f:redondo peso:.5',  // Willys MB, 1941 a 1949
  'tt60 442 168 197 279 p:.5/.18/3/panal f:redondo refaccion tres canastilla ep:1972',  // Land Rover Serie III 109, 1958 a 1985
  'tt60 362 168 197 224 p:.36/.2/3/panal f:redondo dos refaccion ep:1966',  // Land Rover Serie II 88, 1958 a 1985
  'tt60 384 167 194 229 p:.5/.14/1/marco f:redondo dos tt:#e9e3d0 refaccion ep:1970',  // Toyota Land Cruiser FJ40, 1960 a 1984
  'tt60 387 174 181 234 p:.75/.15/3/marco f:redondo dos dentro tt:#e9e3d0 ep:1968',  // Ford Bronco, 1966 a 1977
  'tt60 421 175 175 254 p:.7/.18/1/partida f:redondo dos dentro tt:#e9e3d0 ep:1967',  // International Scout 800, 1965 a 1971
  'tt60 421 178 168 254 p:.7/.2/0/vertical f:redondo dos dentro ep:1975 c:.85',  // International Scout II, 1971 a 1980
  'tt60 450 178 178 260 p:.6/.18/2 f:redondo salpicaderas -cromada ep:1962 tres',  // Rural Ramírez, 1961 a 1967 (probable)
  'tt78 468 202 182 270 dos f:redondo p:.62/.22/2/marco tt:#e9e3d0 ep:1975 peso:1',  // Chevrolet Blazer K5, 1973 a 1980
  'tt78 469 202 183 270 dos f:doblec p:.7/.24/2/marco dentro ep:1984 peso:1',  // Chevrolet Blazer K5, 1981 a 1991
  'tt78 471 202 183 269 dos f:redondo p:.8/.15/0/vertical t:cuadro w:rayos peso:1.4 ep:1977 tt:#e9e3d0',  // Dodge Ramcharger, 1974 a 1980
  'tt78 469 202 185 269 dos f:rect p:.62/.2/0/panal peso:1.8 ep:1986 -moldura c:.95',  // Dodge Ramcharger, 1981 a 1993
  'tt78 457 201 191 264 dos f:rect p:.62/.2/3/panal refaccion peso:1.2 ep:1981 tt:#e9e3d0',  // Ford Bronco, 1978 a 1986
  'tt78 467 201 189 266 dos f:cuadro p:.62/.2/3/marco refaccion c:.75 ep:1990',  // Ford Bronco, 1987 a 1996
  'tt78 466 190 168 276 f:rect p:.75/.18/0/vertical ma:#7a4a2a barras peso:1 tres',  // Jeep Wagoneer, 1963 a 1991
  'tt78 556 202 182 329 f:doblec p:.7/.24/2/marco tres barras peso:1.6 ep:1983 dentro',  // Chevrolet Suburban, 1973 a 1991
  'tt78 551 198 190 323 f:redondo p:.66/.2/2/marco tres tt:#e9e3d0 ep:1970',  // Chevrolet Suburban, 1967 a 1972
  'tt78 505 194 188 290 f:redondo p:.66/.14/2/marco c:.6 tres bi:#e9e3d0 ep:1962 t:chica',  // Chevrolet Suburban Carryall, 1960 a 1966
  'tt78 558 203 186 334 f:rect p:.6/.24/0/panal tres barras ep:1997 c:.45 d:cromo peso:1.6 -moldura',  // Chevrolet Suburban, 1992 a 1999
  'tt92 424 179 161 258 f:rect p:.5/.18/0/vertical c:.95 peso:1.6 ep:1990',  // Jeep Cherokee XJ, 1984 a 2001
  'tt92 432 166 163 255 f:rect p:.5/.14/2/partida dos ep:1988 c:.95',  // Chevrolet Blazer S-10, 1983 a 1994
  'tt92 468 178 172 284 f:rect p:.45/.14/3 ep:1992 c:.75 d:no peso:1.4',  // Ford Explorer, 1991 a 1994
  'tt92 436 169 167 265 f:rect p:.45/.12/3 dos ep:1988 c:.9',  // Nissan Pathfinder WD21, 1986 a 1995
  'tt92 366 163 166 220 f:cuadro p:.45/.12/2 dos ep:1993 c:.85 refaccion peso:.8',  // Suzuki Sidekick, 1989 a 1998
  'tt60 343 146 167 203 f:rect p:.5/.16/0/vertical dos refaccion abierto ep:1988 c:1 peso:.8',  // Suzuki Samurai, 1985 a 1995
  'tt92 442 178 178 254 f:redondo p:.6/.14/4 c:1 yn:1.0 refaccion:no ep:1985 w:acero -barras',  // Range Rover Classic, 1970 a 1996
  'tt60 451 170 195 285 f:redondo p:.5/.2/3/panal refaccion ep:1988 c:1 tres d:negra peso:.6',  // Mercedes-Benz 300 GD, 1979 a 1992
  'tt60 370 168 164 220 f:redondo p:.4/.16/2/panal refaccion dos ep:1984 c:1 d:negra peso:.5',  // Lada Niva, 1977 a 2021
  // Pickups
  'pi62 484 200 192 292 f:redondo p:.75/.18/2/marco c:.6 yn:1.12 t:chica ep:1959 peso:1',  // Chevrolet Apache, 1958 y 1959
  'pi62 523 199 180 323 f:doble p:.85/.14/1/marco c:.7 dentro tt:#e9e3d0 peso:1.2 ep:1961',  // Chevrolet C-10, 1960 a 1963
  'pi62 525 200 179 323 f:redondo p:.85/.18/3/marco c:.7 dentro ep:1965 peso:1.2',  // Chevrolet C-10, 1964 a 1966
  'pi72 530 200 180 323 f:redondo p:.9/.2/1/marco c:.8 dentro bi:#e9e3d0 peso:1.4 ep:1968',  // Chevrolet C-10, 1967 a 1972
  'pi72 539 202 178 334 f:redondo p:.66/.24/2/marco tt:#e9e3d0 peso:1.6 ep:1976',  // Chevrolet C-10 y Cheyenne, 1973 a 1980
  'pi84 542 202 177 334 f:doblec p:.9/.24/2/marco dentro peso:1.6 ep:1985',  // Chevrolet C-15 y Cheyenne, 1981 a 1991
  'pi62 510 201 192 300 f:redondo p:.9/.22/1/panal dentro c:.85 yn:1.12 ep:1958',  // Ford F-100, 1957 a 1960
  'pi62 510 201 190 290 f:redondo p:.9/.18/2/panal dentro c:.95 tt:#e9e3d0 peso:1.2 ep:1964',  // Ford F-100, 1961 a 1966
  'pi72 517 202 178 297 f:redondo p:.62/.2/1/partida peso:1.6 ep:1970 c:.95 bi:#e9e3d0',  // Ford F-100, 1967 a 1972
  'pi72 540 201 177 338 f:redondo p:.62/.2/2/panal peso:1.6 ep:1975 c:.85',  // Ford F-100 y F-150, 1973 a 1979
  'pi84 528 200 176 296 f:rect p:.62/.2/3/panal peso:1.8 ep:1983',  // Ford F-150, 1980 a 1986
  'pi84 532 201 179 296 f:cuadro p:.62/.17/3/panal c:.7 peso:1.6 ep:1989',  // Ford F-150, 1987 a 1991
  'pi84 532 201 180 296 f:cuadro p:.5/.2/3/marco c:.5 yn:1.0 peso:1.6 ep:1994 -moldura',  // Ford F-150 y Lobo, 1992 a 1996
  'pi62 495 203 185 290 f:doble p:.6/.2/3/panal c:.9 ep:1963',  // Dodge D-100, 1961 a 1971
  'pi72 525 202 178 333 f:redondo p:.62/.2/3/panal peso:1.6 ep:1976 c:.7 yn:1.02',  // Dodge D-100 y D-150, 1972 a 1980
  'pi84 530 201 178 333 f:rect p:.62/.22/0/panal peso:1.8 ep:1986 c:.9 -moldura',  // Dodge Ram y Custom 150, 1981 a 1993
  'pi72 493 200 178 335 f:redondo p:.6/.2/4/panal c:.95 tt:#e9e3d0 ep:1971',  // International 1110 y 100, 1969 a 1975
  'pi72 493 200 175 305 f:redondo p:.75/.2/0/vertical c:.9 ep:1975 yn:1.08',  // Jeep Gladiator y J-10, 1963 a 1987
  'pi75 390 152 154 239 f:redondo p:.6/.12/3/marco peso:1.4 ep:1968 tt:no t:chica',  // Datsun 520 y 521 Pick Up, 1965 a 1972
  'pi75 431 158 155 253 f:doble p:.62/.13/2/marco peso:2.4 ep:1975',  // Datsun 620 Pick Up, 1972 a 1979
  'pi75 438 161 158 253 f:rect p:.62/.14/4/panal peso:2.4 ep:1982 c:.95 d:negra',  // Datsun y Nissan 720 Pick Up, 1980 a 1986
  'pi75 443 165 159 265 f:rect p:.5/.14/2/partida peso:2.4 ep:1989 c:.9 d:negra moldura',  // Nissan Pick Up D21, 1986 a 1993
  0,  // retirado d699: Chevrolet LUV, 1972 a 1980; se parecía a d696, Datsun 620 Pick Up, 1972 a 1979 (0.64)
  'pi75 437 160 158 258 f:redondo p:.6/.13/3/panal ep:1976 peso:1 c:.65',  // Toyota Hilux, 1972 a 1978
  'pi75 443 169 157 261 f:rect p:.6/.14/3/panal ep:1986 peso:.9 c:.95',  // Toyota Hilux, 1984 a 1988
  'pi75 446 169 161 274 f:rect p:.5/.13/3 ep:1987 peso:1 c:.9 d:negra',  // Ford Ranger, 1983 a 1992
  'pi75 455 164 155 275 f:rect p:.5/.14/2/partida ep:1987 c:.95 d:negra',  // Chevrolet S-10, 1982 a 1993
  'cu71 521 193 139 295 f:redondo p:.62/.2/0/panal t:vertical c:.6 ep:1975 rr:.3 cola:2.0 -hardtop tt:no',  // Chevrolet El Camino con caja cubierta, 1973 a 1977
  'pi75 512 182 137 297 yc:.96 yn:.86 yt:.96 f:doblec p:.62/.18/0/panal peso:1 ep:1983 cab:.5 pr:1.2 cl:.18 r:.33 moldura',  // Chevrolet El Camino y GMC Caballero, 1978 a 1987
  'pi75 521 200 135 300 yc:.96 yn:.86 yt:.96 f:doble p:.62/.18/0/panal ep:1973 cab:.55 pr:1.3 cl:.18 r:.345',  // Ford Ranchero, 1972 a 1979
  'pi75 398 159 141 235 yc:.96 yn:.8 yt:.98 f:rect p:.4/.1/3 ep:1984 cl:.18 d:negra r:.29 pr:1.2 peso:1.2',  // Volkswagen Caddy y pickup Caribe, 1979 a 1992
  'pi75 438 172 192 240 yc:1.22 yn:1.12 yt:1.12 vd:1.05 cab:-.94 pr:.32 kc:1.3 c:.35 f:redondo p:.2/.03/0/lisa t:vertical r:.33 peso:1.2 ep:1974',  // Volkswagen Combi Pick Up, 1967 a 1990
  // Camionetas cerradas
  'vn62 428 172 194 240 f:redondo p:.1/.02/0/lisa c:.15 bi:no tt:#e9e3d0 t:chica peso:1.4 yn:1.14 ep:1963',  // Volkswagen Combi T1, 1950 a 1967
  'vn62 428 172 196 240 f:redondo p:.4/.05/2 c:.3 tt:#e9e3d0 t:vertical peso:2 ep:1971 yn:1.12',  // Volkswagen Combi T2 «bay window», 1968 a 1979
  'vn62 457 185 195 246 f:redondo p:.5/.18/2/panal c:.95 t:vertical ep:1986 yn:1.12 d:negra pr:.55',  // Volkswagen Caravelle T3, 1980 a 1992
  'vn62 427 166 196 229 f:redondo p:.55/.12/3/marco c:.6 t:chica ep:1963 peso:.8',  // Ford Econoline, 1961 a 1967
  'vn62 427 177 195 229 f:redondo p:.6/.08/2 c:.8 t:redonda ep:1966 peso:.8',  // Dodge A100, 1964 a 1970
  'vn62 429 176 192 229 f:redondo p:.5/.1/3 c:.75 t:chica ep:1965 yn:1.05 carga',  // Chevrolet Chevy Van, 1964 a 1970
  'vn62 432 168 192 250 f:redondo p:.4/.18/3/panal c:.35 t:chica ep:1960 peso:.7',  // DKW F89 L y F1000, 1949 a 1968
  'vn62 432 169 190 235 f:doble p:.55/.12/3/marco c:.85 t:vertical ep:1978 pr:.4 peso:1.6',  // Datsun y Nissan Ichi Van (Vanette C120), 1979 a 1987 (probable)
  'vn62 438 169 195 235 f:rect p:.5/.1/3 c:.9 t:vertical ep:1984 pr:.5 d:negra peso:1.4',  // Toyota Hiace H50, 1982 a 1989
  'vn62 443 169 197 235 f:rect p:.5/.09/2 c:.85 t:vertical ep:1990 pr:.55 d:negra peso:1.6 tres',  // Nissan Urvan E24, 1986 a 2001
  'vn76 453 203 205 279 f:redondo p:.6/.2/3/panal peso:1.4 ep:1975',  // Dodge Tradesman y Sportsman, 1971 a 1977
  'vn76 488 203 203 279 f:rect p:.6/.18/3/panal peso:1.4 ep:1985 tres',  // Dodge Ram Van, 1978 a 1993
  'vn76 453 202 203 279 f:redondo p:.6/.18/3/marco c:.7 peso:1.2 ep:1974 carga',  // Chevrolet G10 Van, 1971 a 1982
  'vn76 454 202 205 279 f:doblec p:.75/.2/2/marco dentro peso:1.2 ep:1988 bi:#cfc3a6 tres',  // Chevrolet Sportvan, 1983 a 1995
  'vn76 480 203 203 314 f:redondo p:.6/.2/2/panal cab:.12 peso:1.2 ep:1971',  // Ford Econoline, 1969 a 1974
  'vn76 524 203 208 351 f:rect p:.6/.22/3/panal cab:.02 peso:1.4 ep:1983 bi:#cfc3a6 tres',  // Ford Club Wagon, 1975 a 1991
  'vn76 420 158 182 235 f:redondo p:.5/.16/3/panal r:.32 yn:1.0 yc:1.1 c:.8 w:acero ep:1973 carga peso:.7 tumba:.1',  // Renault 4 F6 «Fourgonnette», 1961 a 1986
  'vn76 416 178 172 246 f:rect p:.4/.07/2 r:.3 yc:1.08 yn:.86 pr:1 cab:.1 t:barra ma:#6a4226 ep:1987 peso:1.6 tres d:negra',  // Chrysler y Dodge Caravan, 1984 a 1990
  'vn76 449 182 183 303 f:rect p:.5/.13/3 r:.33 yc:1.08 yn:.86 pr:1.3 cab:-.1 t:vertical ep:1990 peso:1 d:negra tres',  // Ford Aerostar, 1986 a 1997
  'vn76 449 197 190 282 f:doblec p:.5/.16/2/marco r:.34 yc:1.12 yn:.98 pr:1 cab:.02 t:vertical ep:1989 peso:1 tres',  // Chevrolet Astro, 1985 a 1994
];
export const CLASICOS_DE_BASE = 'd031 d040 d084 d089 d112 d114 d120 d133 d156 d197 d216';
