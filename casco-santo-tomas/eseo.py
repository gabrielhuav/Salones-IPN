#!/usr/bin/env python3
"""Escuela Superior de Enfermería y Obstetricia. Uso: python3 casco-santo-tomas/eseo.py [--copas]"""
from comun import *
E = Escuela('eseo')
E.ajustar([('060', '16750'), ('014', '45999'), ('002', '45998'), ('017', 'cbe15'), ('037', '23394'), ('080+090+050+040', '26498+16755')])

FOTO = 'Fotografías de eseo.ipn.mx (Conócenos, Instalaciones).'
MEM23 = 'Planta baja, primer, segundo y tercer piso en la Memoria 2023 de la ESEO.'
AREA = 'Estimado: con cuatro niveles las huellas suman cerca de los 8 570 m² construidos del plano oficial.'
APROX = 'Fachada aproximada: no hallé foto exterior.'
corre = lambda i: mayor(shapely.affinity.translate(E.p(i, None), -3.3, -0.4).intersection(E.predio.buffer(-0.4)))   # locales al poniente: pegados al paño real del edificio
BLANCO, ROSA, LADRILLO, TEJA, NEGRO = '#efece6', '#d9a3b6', '#8f6456', '#a0766a', '#2c2e31'

A, B = E.h('26498'), E.h('16755')
borde = lambda g, sur: sorted(map(tuple, np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]), key=lambda q: q[1], reverse=sur)[:2]
union = shapely.MultiPoint(borde(A, True) + borde(B, False)).convex_hull      # tramo que OSM deja sin trazar y el plano oficial muestra continuo
aulas = mayor(unary_union([A, B, union.buffer(0.05, join_style=2)])).simplify(0.1)
gob = E.h('16750').difference(aulas.buffer(0.02))
E.edificio('050', aulas, 4, MEM23, {'muro': BLANCO, 'banda': '#d8d2c8', 'lados': {'e': 'cinta', 'o': 'cinta', 's': 'cinta', 'n': 'ciego'}, 'pb': 'ventanas', 'remate': '#c9c1b6', 'zocalo': ROSA, 'altoZocalo': 0.9, 'fuente': FOTO + ' El pasillo interior tiene muros claros y franja rosa. ' + APROX},
           origen=CERTEZAS['osm'] + ' OSM traza el cuerpo en dos tramos; el plano oficial lo muestra continuo y aquí se unen.', incluye=['090'], nota='La Sala de Audiovisual está en el segundo piso, según la Memoria 2022.', azotea='#c4bcb0')
E.fuera('26498', 'Repartida en plano/050.'); E.fuera('16755', 'Repartida en plano/050.'); E.fuera('16750', 'Recortada en plano/060 para no encimarse con el Edificio de Aulas.')
E.edificio('060', gob, 4, AREA, {'muro': BLANCO, 'banda': '#d8d2c8', 'lados': {'n': 'cinta', 's': {'t': 'cinta', 'pb': 'vidrio'}, 'o': 'ciego', 'e': 'ciego'}, 'pb': 'ventanas', 'remate': '#c9c1b6', 'perfil': '#3a3d40', 'zocalo': ROSA, 'altoZocalo': 0.6, 'fuente': FOTO + ' Cancelería oscura y puertas de vidrio en la planta baja. ' + APROX}, origen=CERTEZAS['osm'], azotea='#c4bcb0')
E.edificio('070', E.p('070').difference(aulas.buffer(0.05)), 2, 'Aproximado: un solo recinto, dibujado con la altura de dos pisos. El programa le da 250 lugares.', {'muro': '#e9e5dd', 'lados': {'todos': 'ciego', 's': {'t': 'ciego', 'pb': 'vidrio'}}, 'cubierta': {'tipo': 'escalonada', 'n': 2, 'paso': 2.4, 'alto': 1.2}, 'remate': '#c9c1b6', 'fuente': 'Planta en abanico del plano oficial. ' + APROX},
           nota='OSM traza ahí un rectángulo de 28 × 10 m.', azotea='#bdb6aa'); E.fuera('46000', 'Se dibuja con la planta en abanico del plano oficial (plano/070).')
E.edificio('080', corre('080').difference(aulas.buffer(0.05)), 1, 'Un nivel visible en la foto institucional.', {'lados': {'todos': 'vidrio'}, 'perfil': NEGRO, 'muro': '#7d8c90', 'cubierta': {'tipo': 'lamina', 'alto': 0.9, 'vuelo': 0.4, 'color': '#c9d2d3'}, 'zocalo': '#d8d5cd', 'fuente': FOTO + ' Sala con estructura metálica negra, muros de vidrio y techo de lámina translúcida.'}, nota='Es el anexo acristalado; el resto de la Biblioteca ocupa el extremo norte del Edificio de Aulas.')
E.edificio('040', corre('040').difference(aulas.buffer(0.05)), 1, 'Aproximado: local angosto adosado.', {'muro': BLANCO, 'fuente': APROX}, azotea='#b9b2a6')
E.edificio('cuerpo-poniente-040', corre('cuerpo-poniente-040').difference(unary_union([E.croquis['080'], E.croquis['040']]).buffer(0.1)), 1, 'Aproximado: sin dato.', {'muro': '#e6e2da', 'fuente': APROX}, azotea='#b9b2a6')
E.edificio('014', ['45999'], 1, 'Un nivel visible en la foto institucional.', {'muro': ROSA, 'lados': {'o': 'vidrio', 'todos': 'ventanas'}, 'perfil': NEGRO, 'cubierta': {'tipo': 'lamina', 'alto': 0.8, 'vuelo': 0.7, 'color': '#7f5a56'}, 'fuente': FOTO + ' Muros rosas, ventanas oscuras y techo inclinado.'})
E.edificio('002', E.p('002'), 1, 'Un nivel visible en la foto institucional.', {'muro': '#e4e1da', 'marco': LADRILLO, 'antepecho': '#dedbd4', 'vidrio': '#e6e9ea', 'lados': {'todos': 'reticula'}, 'modulo': 2.4, 'cubierta': {'tipo': 'cuatroaguas', 'alto': 1.7, 'vuelo': 0.7, 'color': TEJA}, 'fuente': FOTO + ' Pilares de ladrillo, antepecho claro, cortinas blancas y techo de teja.'}, nota='OSM traza una huella que rebasa el lindero; se usa la del plano.'); E.fuera('45998', 'Rebasa el lindero de la escuela; se dibuja plano/002.')
E.edificio('017', E.p('017'), 2, 'Dos niveles visibles en la foto de la cancha de voleibol.', {'muro': '#d5d3ce', 'marco': '#c6c5c0', 'antepecho': LADRILLO, 'vidrio': '#2f363b', 'perfil': '#55595c', 'lados': {'todos': 'reticula', 'e': 'ciego'}, 'modulo': 3.4, 'remate': '#a9a7a1', 'fuente': FOTO + ' Marcos de concreto, antepechos de ladrillo y ventanas oscuras.'}, nota='Microsoft detecta ahí una huella menor.', azotea='#b3ada2'); E.fuera('cbe15', 'Coincide con el Gimnasio, que se dibuja con la planta del plano oficial.')
E.edificio('025', E.p('025'), 1, 'Un nivel visible en la foto institucional.', {'muro': '#4b4f52', 'lados': {'o': 'vidrio', 'todos': 'ciego'}, 'perfil': '#e08a2c', 'zocalo': LADRILLO, 'altoZocalo': 0.7, 'cubierta': {'tipo': 'lamina', 'alto': 0.5, 'vuelo': 0.5, 'color': '#aeb3b5', 'eje': 'u'}, 'fuente': FOTO + ' Cancel oscuro con postes naranja, zócalo de ladrillo y techo de lámina.'})
E.edificio('046', E.p('046'), 1, 'Un nivel visible en la foto institucional.', {'muro': '#e8e8e6', 'lados': {'todos': 'ciego', 'e': 'parteluces'}, 'fuente': FOTO + ' Caseta blanca con rejillas.'}, azotea='#c9c6bf')
E.edificio('036', E.p('036'), 1, 'Un nivel visible en la foto institucional.', {'muro': ROSA, 'entrepiso': 2.7, 'perfil': NEGRO, 'remate': NEGRO, 'lados': {'todos': {'t': 'ventanas', 'vano': 1.9, 'altoVano': 1.0}}, 'fuente': FOTO + ' Caseta rosa con ventanas y cancelería negra.'})
E.edificio('024', E.p('024'), 1, 'Un nivel visible en la foto institucional.', {'muro': ROSA, 'entrepiso': 2.8, 'perfil': NEGRO, 'lados': {'todos': {'t': 'ventanas', 'vano': 3.4, 'altoVano': 1.2}}, 'cubierta': {'tipo': 'cuatroaguas', 'alto': 0.6, 'vuelo': 0.4, 'color': '#3b3d40'}, 'fuente': FOTO + ' Módulo de ladrillo pintado de rosa con ventanas corridas.'})
k = E.h('ea8af').centroid
kiosco = Polygon([(k.x + 3.6 * math.cos(math.pi * (i + 0.5) / 4), k.y + 3.6 * math.sin(math.pi * (i + 0.5) / 4)) for i in range(8)])
E.edificio('000', kiosco, 1, 'Un nivel visible en la foto institucional.', {'entrepiso': 2.6, 'abierto': {'cada': 3.4, 'seccion': 0.5, 'color': LADRILLO}, 'cubierta': {'tipo': 'cuatroaguas', 'alto': 1.7, 'vuelo': 0.9, 'color': TEJA}, 'piso': '#b5694f', 'fuente': FOTO + ' Pilares de ladrillo y techo de teja.'}, origen=CERTEZAS['google'] + ' Octágono del plano oficial.', tipo='edificio'); E.fuera('ea8af', 'Es el Kiosco, dibujado con su octágono (plano/000).')
E.edificio('techumbre-estacionamiento', E.h('c6939').intersection(E.predio.buffer(-0.4)), 1, 'Cubierta ligera.', {'entrepiso': 3.0, 'abierto': {'cada': 5, 'seccion': 0.16, 'color': '#8f9599', 'lados': 'largos'}, 'cubierta': {'tipo': 'boveda', 'alto': 1.1, 'vuelo': 0.2, 'color': '#e3eaec'}, 'fuente': FOTO + ' Cubierta curva y translúcida sobre armaduras metálicas.'}, nombre='Techumbre del estacionamiento delantero', origen=CERTEZAS['microsoft']); E.fuera('c6939', 'Recortada al predio en plano/techumbre-estacionamiento.')
E.fuera('af303', 'Coincide con el anexo de la Biblioteca que dibuja el plano oficial.'); E.fuera('23394', 'Detección sobre la cancha de voleibol; la foto institucional la muestra descubierta.')
E.fuera('cd002', 'Detección sobre la banqueta de Prolongación de Carpio, en su mayor parte fuera del predio.'); E.fuera('c6109', 'Detección de 14 m² sobre el estacionamiento delantero, donde el plano no dibuja construcción.')
E.omitidos = [{'id': '090', 'motivo': 'Está en el segundo piso del Edificio de Aulas (Memoria 2022).'}]

masa = unary_union([g for i, g in E.croquis.items() if i != 'techumbre-estacionamiento'])
pitch = Polygon([E.xz(p) for p in next(e for e in E.osm['elementos'] if e['etiquetas'].get('leisure') == 'pitch')['puntos']])
pitch = pitch.intersection(E.predio.buffer(-0.5))
canchas = unary_union([pitch.buffer(0.4), E.p('037')])
for i in range(1, 12): E.superficie(f'032-{i}', 'jardin', resta=unary_union([masa.buffer(1.1), canchas]))
E.superficie('038', 'estacionamiento', resta=masa.buffer(0.9)); E.superficie('039', 'estacionamiento', resta=masa.buffer(0.9))
E.superficie('037', 'cancha', deporte='volleyball', fuente=CERTEZAS['plano'] + ' ' + FOTO)
E.superficie('049', 'plaza')
E.superficie('035', 'cancha', pitch, deporte='basketball', fuente='Cancha de OpenStreetMap (way/1189235723), recortada al predio. ' + FOTO)
E.excluir.append({'osm': 'way/1189235723', 'motivo': 'La cancha rebasa el lindero; se dibuja recortada en plano/035.'})
E.lineas('voleibol', E.croquis['037'], 'volleyball', FOTO)
E.lineas('basquet', pitch, 'basketball', FOTO + ' Líneas amarillas.', color='#d9b23c')
q = E.croquis['037']; dentro = q.buffer(-0.55, join_style=2)
E.pieza('piso-general', 'piso', 'aproximado', 'El plano oficial sólo pinta de verde los jardines; el resto se dibuja como piso duro.', poligono=anillo(E.predio.buffer(-0.2)), color='#d2cabd', y=0.045)
E.pieza('voleibol-borde', 'piso', 'plano', E.sup['037'][2] + ' Franja perimetral.', poligono=anillo(q), color='#dfe4e2', y=0.146, capa='cancha')
E.pieza('voleibol-piso', 'piso', 'foto', FOTO + ' Piso verde agua con líneas blancas.', poligono=anillo(dentro), color='#79ada0', y=0.15, capa='cancha')
E.pieza('futbol-piso', 'piso', 'huella', 'Cancha de OpenStreetMap (way/1189235723). ' + FOTO + ' Piso verde oscuro con líneas amarillas.', poligono=anillo(pitch), color='#4f7f74', y=0.146, capa='cancha')
# Plaza de adoquín rojizo alrededor del kiosco
pl = Polygon([(k.x - 8.2, k.y - 7.6), (k.x + 5.6, k.y - 7.6), (k.x + 5.6, k.y + 6.6), (k.x - 8.2, k.y + 6.6)]).difference(unary_union([masa.difference(kiosco).buffer(1.2), canchas] + [g for t, g, _ in E.sup.values() if t == 'jardin']))
E.pieza('adoquin-kiosco', 'piso', 'foto', FOTO + ' Adoquín rojizo entre la cancha y el Kiosco. Borde aproximado.', poligono=anillo(mayor(pl.buffer(-0.1))), color='#b98672', y=0.1)
c49 = E.croquis['049'].centroid
E.pieza('contenedor', 'volumen', 'foto', FOTO + ' Contenedor metálico en patio con malla verde.', p=[c49.x, c49.y], medidas=[2.4, 1.5, 1.6], giro=0.6, color='#aab1b4')
b14 = marco14 = E.croquis['014'].minimum_rotated_rectangle
s = mayor(E.croquis['060']).minimum_rotated_rectangle
E.pieza('rotulo-eseo', 'rotulo', 'aproximado', 'Rótulo de orientación; no reproduce emblemas.', texto='ESEO', p=[0, 0], y=11.9, ancho=7, giroY=0, color='#741d3c')
E.pieza('personas-patio', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(pl.convex_hull), huecos=[[k.x, k.y, 1.2]], cuantas=14, semilla=31)
frente = E.croquis['038']; 
E.pieza('personas-frente', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(mayor(E.croquis['060'].buffer(5).difference(E.croquis['060'].buffer(1.2)).difference(masa.buffer(1)).intersection(E.predio.buffer(-1)))), cuantas=8, semilla=32)
E.barda = {'alto': 2.6, 'reja': {'color': '#8a2432', 'murete': 0.5}, 'supuesto': 'Reja guinda sobre murete, como en la foto de la caseta y en la Memoria 2024 (rejas perimetrales). Sigue el contorno de OSM; el alto es estimado.'}

# rótulo al centro de la testero poniente de Gobierno, que es ciego
c = np.array(s.exterior.coords)[:4]; lados = [(c[i], c[(i + 1) % 4]) for i in range(4)]
a, b = min((l for l in lados if np.hypot(*(l[1] - l[0])) < 20), key=lambda l: (l[0] + l[1])[0])
m = (a + b) / 2; d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); n = n if n[0] < 0 else -n
E.piezas[[p['id'] for p in E.piezas].index('rotulo-eseo')].update(p=[r2(m[0] + n[0] * 0.35), r2(m[1] + n[1] * 0.35)], giroY=r2(math.atan2(n[0], n[1])))
E.guardar('Planta de conjunto oficial de la ESEO (División de Infraestructura Física del IPN, marzo de 2019, eseo.ipn.mx), ajustada a las huellas de OpenStreetMap. Las claves son las del plano.',
          croquis={'035': {'detalle': 'Dos juegos marcados sobre el mismo piso. Contorno de OpenStreetMap.'}}, abiertas=('techumbre-estacionamiento',),
          fuentes={
              'intro': 'Escuela Superior de Enfermería y Obstetricia del IPN, en Prolongación de Carpio y Plan de Ayala, Casco de Santo Tomás, Ciudad de México.',
              'fuentes': [
                  ('Infraestructura de la ESEO', 'https://www.eseo.ipn.mx/conocenos/instalaciones.html', 'Planta de conjunto con superficies, claves y fotografías'),
                  ('Memoria 2023 de la ESEO', 'https://ipn.mx/assets/files/secgeneral/docs/memorias/m2023/ns/eseo.pdf', 'Aulas en planta baja y tres pisos'),
                  ('Memoria 2022 de la ESEO', 'https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2022/02-ns/eseo.pdf', 'Audiovisual en el segundo piso; edificios impermeabilizados'),
                  ('Memoria 2024 de la ESEO', 'https://www.ipn.mx/assets/files/secgeneral/docs/memorias/m2024/ns/eseoxe.pdf', 'Rejas perimetrales y techumbre de Posgrado en el tercer piso'),
                  ('Memoria del programa de licenciatura, CGFIE', 'https://www.siie.cgfie.ipn.mx/_documents/pdf_programas/eseo.pdf', 'Aforos y cajones de estacionamiento')],
              'aproximado': ['**Niveles de Gobierno.** Los cuatro niveles se dedujeron de la superficie construida del plano. Los de Aulas sí están documentados.', '**Fachadas de Aulas, Gobierno y Auditorio.** No hallé foto exterior. Las del gimnasio, cuadrilátero, kiosco, cafetería, mantenimiento, caseta y CAE siguen las fotos oficiales.', '**Dos construcciones junto a la cancha.** Las detectó Google y el plano no las trae; quedan sin identificar.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
              'limites': ['El plano oficial es de 2019.', 'La memoria del programa cita un estacionamiento subterráneo y una azotea verde que ninguna fuente ubica; no se dibujan.']})
