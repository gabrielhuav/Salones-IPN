// mas-vistos.mjs · Las tres listas de Gabriel (30 de diciembre de 2026) con los autos más vistos en México, lugares 1 a 400, y qué diseños cubren cada uno. El lugar 100 no venía en la lista.
// Cada renglón: lugar|modelo, modelo… Cada modelo se busca al inicio de la nota del vehículo real («=» distingue un año o una versión con una expresión regular). La prueba falla si alguno queda sin diseño.
//   node carros/mas-vistos.mjs           dice qué falta y escribe frecuencia.js (qué parte del tráfico le toca a cada diseño, sin nombres)
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {todos, notaCompleta} from './notas.mjs';
/** Hasta qué lugar deben estar cubiertos los renglones: sube con cada fase. */
export const HASTA = 400;
const TEXTO = `
1|Nissan Versa
2|Nissan Tsuru
3|Chevrolet Aveo
4|Nissan .*(NP300|Frontier)
5|Nissan March
6|Volkswagen Jetta
7|Kia Rio
8|Kia K3
9|Chevrolet (Beat|Spark)
10|Nissan Sentra
11|Volkswagen Vento
12|Nissan Tiida
13|Chevrolet Chevy(?! (II|Van))
14|Mazda ?3
15|Mazda CX-30
16|Nissan Kicks
17|Volkswagen Virtus
18|Mazda ?2, Mazda 2 sed
19|Hyundai Grand i10
20|Toyota Hilux
21|MG ?5
22|Honda CR-V
23|Toyota Corolla(?! Cross)
24|Chevrolet Onix
25|Volkswagen Sedán
26|Nissan Urvan
27|Toyota Yaris
28|Suzuki Swift
29|Honda Civic
30|Toyota Avanza
31|Volkswagen Polo
32|SEAT Ibiza
33|Ford Figo, Ford (Fiesta )?Ikon
34|Dodge Attitude
35|Honda HR-V
36|Kia Seltos
37|Kia Sportage
38|Toyota RAV4
39|Chevrolet Trax, Chevrolet Tracker
40|Ford Ranger
41|Mitsubishi L200
42|Honda City
43|Volkswagen Taos
44|Hyundai Creta
45|Suzuki Ignis
46|Renault Kwid
47|Ford Fiesta
48|Chevrolet Cavalier
49|Toyota Hiace
50|Kia K4
51|Kia Forte
52|Mazda CX-5(?!0)
53|Mazda CX-3(?!0)
54|Nissan X-Trail
55|Volkswagen Tiguan, Volkswagen Tiguan=2018
56|Renault Duster
57|Volkswagen Nivus, Volkswagen Taigun
58|Kia Sonet
59|RAM 700, RAM 700=2021
60|RAM 1200
61|Toyota Tacoma
62|Chevrolet Silverado, Chevrolet .*Cheyenne
63|Ford F-150, Ford .*Lobo
64|Toyota Prius
65|Toyota Corolla Cross
66|Toyota Raize
67|Hyundai Tucson
68|Dodge Journey
69|Suzuki Ertiga
70|Geely Emgrand
71|Chirey Tiggo 2, Chirey Tiggo 4
72|MG ZS
73|JAC Frison
74|Volkswagen Gol
75|Ford Focus
76|Chevrolet Tornado
77|Peugeot Partner, Peugeot Rifter
78|Ford Transit(?! Bus)
79|Suzuki Baleno, Suzuki Fronx
80|Toyota Sienna
81|Honda Odyssey
82|Nissan Altima
83|Toyota Camry
84|Honda Accord
85|Jeep Compass
86|Jeep Renegade
87|Volkswagen Teramont, Volkswagen Cross Sport
88|Ford Escape
89|Ford Explorer
90|Chevrolet Captiva, Chevrolet Captiva=2022
91|Chevrolet Groove
92|MG ?3
93|Haval Jolion
94|Suzuki Jimny
95|Honda BR-V
96|Mitsubishi Xpander
97|Changan CS55, Changan Alsvin
98|BYD Dolphin Mini, BYD Song
99|Fiat Uno, Fiat Uno=2011, Fiat Mobi
101|Chevrolet Sonic
102|Chevrolet Cruze
103|Chevrolet Matiz
104|Chevrolet Corsa
105|Chevrolet Astra
106|Chevrolet Meriva
107|Chevrolet Zafira
108|Chevrolet Optra
109|Chevrolet Vectra
110|Chevrolet Malibu
111|Chevrolet Impala
112|Chevrolet S-?10
113|Chevrolet Colorado
114|Chevrolet Suburban
115|Chevrolet Tahoe
116|Chevrolet Traverse
117|Chevrolet Equinox, Chevrolet Equinox=2010, Chevrolet Equinox=2018
118|Chevrolet Blazer=19, Chevrolet Blazer=2019
119|Nissan Platina
120|Nissan Aprio
121|Nissan Tsuru II, Nissan Hikari
122|Nissan Lucino
123|Nissan Maxima, Nissan Maxima=2016
124|Nissan Pathfinder
125|Nissan Murano
126|Nissan Juke
127|Nissan Note
128|Nissan March Active, Nissan .*V-Drive
129|Nissan Magnite
130|Nissan Titan
131|Volkswagen Bora
132|Volkswagen .*Clásico
133|Volkswagen Caribe
134|Volkswagen Atlantic
135|Volkswagen Combi
136|Volkswagen Eurovan, Volkswagen Transporter
137|Volkswagen Caddy furgoneta
138|Volkswagen Saveiro
139|Volkswagen CrossFox
140|Volkswagen Lupo
141|Volkswagen SportVan
142|Volkswagen Beetle, Volkswagen Beetle=2012, Volkswagen New Beetle
143|Volkswagen Passat
144|Volkswagen Touareg
145|Volkswagen Amarok
146|Ford Ka
147|Ford Courier
148|Ford EcoSport, Ford EcoSport=2004
149|Ford Fusion
150|Ford Edge
151|Ford Expedition
152|Ford Mustang
153|Ford Topaz, Ford Ghia
154|Ford Contour, .*Mystique
155|Ford Windstar, Ford Freestar
156|Dodge Stratus
157|Dodge Neon, Dodge Neon=2017
158|Dodge Atos
159|Dodge i10
160|Dodge Avenger
161|Dodge Caliber
162|Dodge Dart=201
163|Dodge Durango
164|Dodge Grand Caravan, Chrysler Voyager, Chrysler Town
165|Chrysler Cirrus, Chrysler Sebring
166|Chrysler PT Cruiser
167|Chrysler 300
168|RAM 1500, RAM 2500, RAM 4000
169|RAM ProMaster, RAM ProMaster Rapid
170|Honda Fit
171|Honda Pilot
172|Honda Ridgeline
173|Toyota Highlander
174|Toyota 4Runner
175|Toyota Sequoia
176|Toyota Tundra
177|Toyota C-HR
178|Hyundai Accent, Hyundai Accent hatchback
179|Hyundai Elantra
180|Hyundai Sonata
181|Hyundai Santa Fe, Hyundai Santa Fe=desde 2024
182|Hyundai Creta Grand
183|Hyundai HB20
184|Kia Soul
185|Kia Niro
186|Kia Sorento
187|Kia Sedona, Kia Carnival
188|Mazda ?6
189|Mazda CX-9(?!0), Mazda CX-90
190|Mazda CX-7(?!0)
191|Mazda CX-50
192|Suzuki Ciaz
193|Suzuki S-Cross
194|Suzuki Vitara, Suzuki Grand Vitara
195|Suzuki XL7
196|Renault Logan
197|Renault Sandero, Renault .*Stepway
198|Renault Clio
199|Renault M[eé]gane
200|Renault Koleos, Renault Koleos=2009
201|Renault Kangoo
202|Renault Oroch
203|Renault Kardian
204|SEAT León
205|SEAT Toledo
206|SEAT Arona
207|SEAT Ateca
208|SEAT Córdoba, SEAT Córdoba=2009
209|Peugeot 206, Peugeot 207, Peugeot 208
210|Peugeot 301
211|Peugeot 2008, Peugeot 3008
212|Peugeot Manager, Peugeot Expert
213|Fiat Palio, Fiat Palio=2012, Fiat Strada
214|Fiat 500
215|Fiat Argo, Fiat Cronos
216|Fiat Ducato
217|Mitsubishi Mirage(?! G4), Mitsubishi Mirage G4
218|Mitsubishi Outlander
219|Mitsubishi ASX
220|Mitsubishi Montero(?! Sport), Mitsubishi Montero Sport
221|Jeep Patriot
222|Jeep Liberty
223|Jeep Grand Cherokee, Jeep Grand Cherokee=2011
224|Jeep Wrangler
225|GMC Sierra
226|GMC Terrain
227|GMC Acadia
228|GMC Yukon
229|Buick Encore(?! GX), Buick Encore GX
230|Buick Envision
231|Buick Verano, Buick Regal
232|Mercedes-Benz Clase C
233|Mercedes-Benz Clase A, Mercedes-Benz Clase A sed
234|Mercedes-Benz GLA, Mercedes-Benz GLC
235|Mercedes-Benz Sprinter
236|BMW Serie 3
237|BMW Serie 1
238|BMW X1, BMW X3, BMW X5
239|Audi A3
240|Audi A4, Audi A4 B9
241|Audi Q3, Audi Q5
242|MINI Cooper
243|Volvo XC40, Volvo XC60
244|Acura RDX, Acura MDX
245|Infiniti QX50, Infiniti QX60
246|Lincoln MKZ, Lincoln Corsair, Lincoln Navigator
247|Cadillac Escalade
248|Subaru Crosstrek
249|Subaru Forester, Subaru Outback
250|Subaru Impreza, Subaru WRX
251|MG HS
252|MG RX5, MG RX8
253|MG GT
254|Chirey Tiggo 7
255|Chirey Tiggo 8
256|Omoda C5
257|Omoda O5
258|Jaecoo 7
259|JAC Sei ?2, JAC Sei ?3, JAC Sei ?4
260|JAC J7
261|JAC E10X
262|JAC Sunray
263|Changan CS35
264|Changan UNI-T, Changan UNI-K
265|Changan Hunter
266|BYD King
267|BYD Yuan Plus, BYD Yuan Pro
268|BYD Shark
269|Geely Coolray
270|Geely Starray, Geely GX3
271|GWM Ora 03
272|GWM Poer
273|Haval H6
274|BAIC X35, BAIC X55
275|BAIC BJ40
276|DFSK Seres 500, DFSK K01
277|Foton Tunland
278|Foton View
279|Isuzu ELF
280|Hino Serie 300
281|Pontiac Matiz, Pontiac G3
282|Pontiac Sunfire, Pontiac Grand Am
283|Pontiac Torrent
284|Saturn Vue
285|Mercury Sable, .*Grand Marquis
286|Oldsmobile Cutlass
287|(Dodge|Chrysler) Spirit, (Dodge|Chrysler) Shadow
288|Volkswagen Golf A2, Volkswagen Golf A3, Volkswagen Golf A4, Volkswagen Golf (GTI )?A7
289|.*Nissan Ichi ?[vV]an
290|(Nissan|Datsun) .* (D21|Estaquitas)
291|Toyota Celica, Toyota Paseo
292|Honda CR-X, Honda Civic del Sol
293|Suzuki Samurai, Suzuki Sidekick
294|Geo Metro, Geo Tracker
295|Datsun .*160J, Datsun Bluebird, Datsun.*[Pp]ick
296|Renault 12, Renault Alliance
297|Smart Fortwo
298|MINI Countryman
299|Cupra Formentor
300|Cupra León
301|Chevrolet Camaro
302|Chevrolet Corvette, Chevrolet Corvette C8
303|Dodge Challenger
304|Dodge Charger=20
305|Ford Bronco=(19[67]), Ford Bronco=202
306|Ford F-150 Raptor, Ford Ranger Raptor
307|RAM 1500 TRX, RAM 1500 Rebel
308|Volkswagen Golf GTI, Volkswagen Jetta GLI
309|Volkswagen Brasilia
310|Volkswagen Safari
311|Volkswagen Hormiga
312|Nissan Hikari
313|Nissan 350Z, Nissan 370Z
314|Mazda MX-5, Mazda MX-5 .ND
315|Toyota Supra
316|Toyota Land Cruiser(?! Prado), Toyota Land Cruiser 200, Toyota Land Cruiser Prado
317|Honda Civic Type R
318|Chevrolet Cavalier Z24
319|Ford Maverick=197
320|.*Super Bee, Valiant Duster
321|(Dodge Daytona|Chrysler).*Phantom, Chrysler LeBaron
322|Chrysler New Yorker
323|Renault 5
324|Ford Econoline
325|Jeep Grand Wagoneer=(19[678]), Jeep Grand Wagoneer=202
326|Jeep Gladiator=20
327|Mitsubishi Lancer Evolution
328|Subaru WRX STI
329|Volkswagen Golf R
330|MINI John Cooper Works
331|Mercedes-Benz Clase G
332|Mercedes-Benz Clase E, Mercedes-Benz Clase E W213
333|Mercedes-Benz Clase S, Mercedes-Benz Clase S W223
334|Mercedes-Benz CLA
335|Mercedes-Benz GLE, Mercedes-Benz GLS
336|BMW Serie 4, BMW Serie 4 Gran
337|BMW Serie 5, BMW Serie 5 .G30, BMW Serie 7, BMW Serie 7=desde
338|BMW X4, BMW X6
339|BMW X7
340|Audi A5, Audi A7
341|Audi A6, Audi A8
342|Audi Q7, Audi Q8
343|Porsche Cayenne
344|Porsche Macan
345|Porsche Panamera
346|Land Rover Range Rover(?! (Evoque|Velar)), Land Rover Range Rover=desde 2022
347|Land Rover Range Rover Evoque, Land Rover Range Rover Velar
348|Land Rover Defender
349|Lexus RX, Lexus NX
350|Lexus LX, Lexus GX
351|Volvo XC90
352|Volvo S60, Volvo S90
353|Infiniti QX80
354|Infiniti Q50, Infiniti Q60
355|Acura TLX, Acura Integra
356|Lincoln Navigator
357|Lincoln Aviator, Lincoln Nautilus
358|Cadillac XT5, Cadillac XT6
359|Cadillac CT5, Cadillac CTS
360|Jaguar F-Pace, Jaguar E-Pace
361|Alfa Romeo Giulia, Alfa Romeo Giulia=2017, Alfa Romeo Stelvio
362|Maserati Levante
363|Maserati Ghibli, Maserati Quattroporte
364|Genesis GV70, Genesis GV80
365|Tesla Model 3, Tesla Model Y
366|Porsche 911 Carrera, Porsche 911 Turbo, Porsche 911 GT3
367|Porsche 718 Cayman, Porsche 718 Boxster
368|Porsche Taycan
369|Audi TT
370|Audi R8
371|Audi RS ?3, Audi RS ?5, Audi RS ?6
372|BMW M2, BMW M3, BMW M4
373|BMW M5, BMW X5 M, BMW X6 M
374|BMW Z4
375|Mercedes-AMG C ?63, Mercedes-AMG E ?63
376|Mercedes-AMG GT
377|Nissan GT-R
378|Toyota GR Yaris
379|Jaguar F-Type
380|Lotus Emira, Lotus Elise
381|Dodge Viper
382|Ford Mustang Shelby GT350, Ford Mustang Shelby GT500
383|Chevrolet Camaro ZL1, Chevrolet Corvette Z06
384|Cadillac CTS-V, Cadillac CT5-V
385|Lamborghini Urus
386|Lamborghini Huracán
387|Lamborghini Aventador, Lamborghini Revuelto
388|Ferrari 488, Ferrari F8
389|Ferrari Roma, Ferrari Portofino
390|Ferrari 296, Ferrari SF90
391|Ferrari Purosangue
392|McLaren 570S, McLaren 720S, McLaren Artura
393|Aston Martin Vantage, Aston Martin DB11, Aston Martin DBX
394|Bentley Continental GT
395|Bentley Bentayga
396|Rolls-Royce Ghost, Rolls-Royce Phantom
397|Rolls-Royce Cullinan
398|Tesla Model S, Tesla Cybertruck
399|MG Cyberster
400|BYD Seal(?!i)`;
export const LISTA = TEXTO.trim().split('\n').map(r => { const i = r.indexOf('|'); return {lugar: +r.slice(0, i), modelos: r.slice(i + 1).split(', ').map(m => { const [nombre, vers] = m.split('='); return {nombre: nombre.replace(/\(\?!.*$/, '').replace(/\.\*/g, '').replace(/[?\\()[\]]/g, '').replace(/\|/g, ' o ').replace('vVan', 'Van').trim(), sirve: n => n.split(/ [/·] |; /).some(p => new RegExp('^(' + nombre + ')(?![\\w])').test(p)) && (!vers || new RegExp(', .*' + vers).test(n))}; })}; });
/** [{lugar, modelos: [{nombre, disenos}]}] con los diseños activos que cubren cada renglón. */
export function cobertura() { const ids = todos().filter(id => !/^[ts]/.test(id)); return LISTA.map(r => ({lugar: r.lugar, modelos: r.modelos.map(m => ({nombre: m.nombre, disenos: ids.filter(id => m.sirve(notaCompleta(id) ?? ''))}))})); }
const DECADAS = {treinta: 1939, cuarenta: 1949, cincuenta: 1959, sesenta: 1969, setenta: 1979, ochenta: 1989, noventa: 1999, 'dos mil': 2009};
/** Último año en que se hizo el vehículo de una nota. */
export const ultimoAño = n => /, desde /.test(n) ? 2026 : Math.max(0, ...[...n.replace(/^[^,(]*/, '').matchAll(/\b(?:19|20)\d\d\b/g)].map(m => +m[0]), ...Object.entries(DECADAS).filter(([d]) => n.includes('años ' + d)).map(d => d[1]));
/** Qué tanto se ve un renglón según su lugar: baja poco a poco del 1 al 300; los clásicos de colección, los de lujo y los exóticos (301 en adelante) casi no salen. */
export const porLugar = l => l > 365 ? .04 : l > 330 ? .16 : l > 300 ? .2 : .6 + 10 * Math.exp(-l / 55);
/** Qué tanto queda en la calle de una versión según el último año en que se hizo. */
export const porEdad = y => y >= 2015 ? 1 : y >= 2008 ? .7 : y >= 2000 ? .35 : y >= 1990 ? .12 : y >= 1970 ? .03 : .01;
/** Map diseño → parte del tráfico particular (suma 1). El peso de cada renglón se reparte entre sus versiones según su edad; el diseño que cubre dos renglones suma los dos. El que no está en las listas no aparece: Gabriel pidió que sólo circulen los de sus listas (31 de diciembre de 2026). */
export function partes() {
  const w = new Map(); for (const r of cobertura()) { const ids = [...new Set(r.modelos.flatMap(m => m.disenos))].filter(id => /^d/.test(id)), edad = ids.map(id => porEdad(ultimoAño(notaCompleta(id)))), s = edad.reduce((a, b) => a + b, 0); ids.forEach((id, i) => w.set(id, (w.get(id) ?? 0) + porLugar(r.lugar) * edad[i] / s)); }
  const total = [...w.values()].reduce((a, b) => a + b, 0); return new Map([...w].map(([id, x]) => [id, x / total]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)));
}
/** Texto de frecuencia.js: la parte de cada diseño en diezmillonésimas, sólo por clave. */
export const frecuencia = () => `// frecuencia.js · Qué tan seguido se ve cada auto en la calle. Lo escribe mas-vistos.mjs a partir de las listas de Gabriel; no se edita a mano. Sólo claves, sin nombres.
/** «diseño.parte» en diezmillonésimas del tráfico particular, del más común al más raro. Los que no están aquí no circulan. */
export const PARTES = '${[...partes()].map(([id, x]) => id.slice(1) + '.' + Math.max(1, Math.round(x * 1e7))).join(' ')}';
`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(new URL('./frecuencia.js', import.meta.url), frecuencia());
  const c = cobertura(), faltan = c.flatMap(r => r.modelos.filter(m => !m.disenos.length).map(m => `${r.lugar} ${m.nombre}`)); console.log(`Renglones: ${c.length} · completos: ${c.filter(r => r.modelos.every(m => m.disenos.length)).length} · modelos que faltan: ${faltan.length}`); console.log(faltan.join(' · '));
}
