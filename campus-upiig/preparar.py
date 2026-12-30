#!/usr/bin/env python3
"""Arma los datos de UPIIG a partir de osm.json (descargar_overture.py) y observado.json (observar.py). Sin red.

    python3 campus-upiig/preparar.py
Escribe correspondencia.json, arquitectura.json, referencia-aerea.json y mapa.js, y añade a osm.json los contornos derivados
(ids «derivado/…»). Después: construir-maqueta.mjs, zonas.mjs, exportar-nodo.mjs, documentar.mjs, construir-visor.mjs y verificadores.
"""
import json, math, pathlib
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

AQUI = pathlib.Path(__file__).resolve().parent
osm, obs = (json.loads((AQUI / n).read_text('utf8')) for n in ('osm.json', 'observado.json'))
K = math.pi * 6378137 / 180; O = obs['origen']; KX = K * math.cos(math.radians(O[0]))
xz = lambda p: ((p[1] - O[1]) * KX, -(p[0] - O[0]) * K)
grados = lambda pts: [[round(O[0] - z / K, 7), round(O[1] + x / KX, 7)] for x, z in pts]
r1 = lambda pts: [[round(float(x), 1), round(float(z), 1)] for x, z in pts]
escribir = lambda n, d: (AQUI / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf8')
osm['elementos'] = [e for e in osm['elementos'] if not e['osm'].startswith('derivado/')]
crudas = {e['osm']: e for e in osm['elementos'] if 'building' in e['etiquetas']}
ID = {i[9:13]: i for i in crudas}                    # cuatro primeros signos del identificador de Overture
P = {k: Polygon([xz(p) for p in crudas[i]['puntos']]) for k, i in ID.items()}
ALT = {k: obs['alturas']['huellas'][i]['mediana'] for k, i in ID.items()}
eid = lambda k: 'osm-' + ID[k].replace('/', '-', 1)  # id que asigna construir-maqueta.mjs a una huella sin identificar
def fuente_de(k):
    return f"Huella de {crudas[ID[k]]['etiquetas']['source']} vía Overture Maps (ODbL 1.0)."

F = {
    'gob': 'Altura: mediana 2016–2023 de Google Open Buildings 2.5D Temporal (CC BY 4.0), error típico de 1.5 m.',
    's2': 'Sentinel-2 de Copernicus, 10 m: promedio de fechas despejadas de 2026.',
    'arkin': 'Artículo de Arkin sobre la obra de David Muñoz Suárez Arquitectos (arkin.mx/upiig, 29 feb 2024).',
    'osm': 'Trazo de OpenStreetMap (ODbL 1.0).',
    'dosel': 'Altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0).',
}

# ---------------------------------------------------------------- cuerpos derivados: huellas partidas por altura
D = {}
def derivar(i, pol, nota): D[i] = {'osm': f'derivado/{i}', 'etiquetas': {'building': 'yes', 'nota': nota}, 'puntos': grados(list(pol) + [pol[0]])}
derivar('biblioteca', obs['alturas']['biblioteca']['triangulo'], 'Triángulo ajustado a la capa de alturas de Open Buildings Temporal')
derivar('polifuncional', [(-170.6, -69.0), (-140.3, -66.2), (-145.3, -15.9), (-175.5, -18.7)], 'Cuerpo alto de la huella de Microsoft')
derivar('polifuncional-poniente', [(-188.9, -58.8), (-201.4, -59.9), (-203.0, -42.0), (-188.2, -40.6), (-188.7, -35.8), (-174.0, -34.4), (-171.6, -59.0), (-179.5, -60.8), (-188.6, -61.7)], 'Cuerpo bajo de la huella de Microsoft')
derivar('polifuncional-oriente', [(-142.9, -42.4), (-137.1, -42.2), (-137.8, -34.5), (-143.6, -35.0)], 'Saliente de la huella de Microsoft')
derivar('cafeteria', [(-216.4, -117.6), (-181.9, -114.9), (-182.7, -104.5), (-217.1, -108.2)], 'Barra de la cruz')
derivar('cafeteria-norte', [(-202.9, -130.9), (-193.4, -130.6), (-194.3, -116.0), (-203.6, -116.7)], 'Brazo norte de la cruz')
derivar('cafeteria-sur', [(-205.4, -107.0), (-196.4, -106.0), (-197.1, -96.6), (-206.1, -97.3)], 'Brazo sur de la cruz')
derivar('frente-a', [(-90.2, -51.3), (-57.8, -47.3), (-59.7, -28.9), (-92.2, -32.3)], 'Cuerpo alto de la huella de Microsoft')
derivar('frente-b', [(-71.9, -56.2), (-61.7, -55.2), (-62.4, -47.9), (-72.6, -49.2)], 'Saliente norte de la huella de Microsoft')
PARTIDAS = {'ce73': 'polifuncional, polifuncional-poniente y polifuncional-oriente', 'ef6d': 'cafeteria y cafeteria-sur', 'c97e': 'cafeteria-norte', 'ea54': 'frente-a y frente-b'}
PLANAS = {'ab56': 'franja-rojiza-norte', '2b9d': 'franja-canal', '4249': 'cuadro-poniente', '15c4': 'cuadro-sur', 'edeb': 'plancha-patio'}
MINIMAS = {'e256': 'mide 11 m² y se encima con otra detección', 'df84': 'mide 18 m² y está pegada a una barra'}
CANCHAS = {'98b1': 'cancha-poniente', '9016': 'cancha-oriente'}
osm['elementos'] += D.values()
osm['derivados'] = 'Los elementos «derivado/…» no son de OSM: preparar.py los obtiene de las huellas de Overture y de observado.json.'
escribir('osm.json', osm)
Q = {k: Polygon([xz(p) for p in e['puntos']]) for k, e in D.items()}

# ---------------------------------------------------------------- identificación
BIB, tri = obs['alturas']['biblioteca'], 'Planta triangular, como la describe Arkin; es el único volumen triangular del campus.'
pf = lambda m, n: f'Aproximado: {n} por una altura estimada de {m} m.'
ident = [
    ('biblioteca', 'Biblioteca Bicentenario', 'BIB', 'biblioteca', 2, pf(BIB['mediana'], 2), tri),
    ('cafeteria', 'Cafetería', 'CAF', 'cafeteria', 1, pf(ALT['ef6d'], 1), 'Planta en cruz, como la describe Arkin, y el punto «Cafetería UPIIG» de Overture a 7 m.'),
    ('cafeteria-norte', 'Cafetería, brazo norte', '', 'cafeteria-norte', 1, pf(ALT['c97e'], 1), 'Parte de la cruz.'),
    ('cafeteria-sur', 'Cafetería, brazo sur', '', 'cafeteria-sur', 1, pf(ALT['ef6d'], 1), 'Parte de la cruz.'),
    ('polifuncional', 'Edificio Polifuncional', 'POL', 'polifuncional', 4, pf(ALT['ce73'], 4), 'Volumen más alto del campus y punto «Auditorio» de Overture en su interior; las memorias del IPN ponen el auditorio en el Polifuncional.'),
    ('polifuncional-poniente', 'Edificio Polifuncional, cuerpo bajo poniente', '', 'polifuncional-poniente', 2, 'Aproximado: 2 por una altura estimada de 6 m.', 'Parte de la misma huella.'),
    ('polifuncional-oriente', 'Edificio Polifuncional, saliente oriente', '', 'polifuncional-oriente', 3, 'Aproximado: 3 por una altura estimada de 10 m.', 'Parte de la misma huella.'),
]
BARRAS = ['bae6', '9320', '48a7', '4e46', '0459', '072e', 'bbdc', '008e']
lados = lambda g: sorted((round(math.dist(c[0], c[1])) for c in [g.minimum_rotated_rectangle.exterior.coords[i:i + 2] for i in (0, 1)]), reverse=True)
medida = lambda g: '{} × {} m'.format(*lados(g))
pistas = {}
for k in BARRAS: pistas[eid(k)] = f'Barra de {medida(P[k])}, unos {ALT[k]:g} m de alto. Por su forma puede ser de aulas o laboratorios ligeros.'
for k in ('6b44', 'c76f'): pistas[eid(k)] = f'Nave de cubierta blanca de {medida(P[k])}, unos {ALT[k]:g} m de alto. Posible laboratorio pesado.'
pistas[eid('5d33')] = f"Nave menor de cubierta blanca de {medida(P['5d33'])}, unos {ALT['5d33']:g} m de alto."
pistas['osm-derivado-frente-a'] = f"Cuerpo de {medida(Q['frente-a'])}, unos {ALT['ea54']:g} m de alto, frente al acceso surponiente. Posible Edificio de Gobierno."
pistas['osm-derivado-frente-b'] = 'Saliente norte del mismo cuerpo.'
pistas[eid('5ff5')] = f"Cuerpo bajo de {medida(P['5ff5'])}, unos {ALT['5ff5']:g} m de alto, unido al anterior."
pistas[eid('a9a5')] = f"Construcción de {medida(P['a9a5'])}, unos {ALT['a9a5']:g} m de alto, junto a las canchas."
for k in P:
    if k not in PARTIDAS and k not in PLANAS and k not in MINIMAS and k not in CANCHAS and eid(k) not in pistas: pistas[eid(k)] = f'Construcción menor de {round(P[k].area)} m²; altura sin resolver a esta escala.'
# Rótulos públicos de Google Maps consultados el 29 de diciembre de 2026, sólo como nombre; por confirmar en sitio.
ROTULOS = {'bae6': ('Laboratorios Ligeros 1', 'LL1', 3), '9320': ('Aulas 2', 'A2', 3), '48a7': ('Aulas 1', 'A1', 3), '0459': ('Aulas 3', 'A3', 3), '072e': ('Aulas 4', 'A4', 3), '008e': ('Posgrado', 'POS', 3), '6b44': ('Laboratorios Pesados 1', 'LP1', 1), 'a9a5': ('Gimnasio', 'GIM', 1), 'frente-a': ('Edificio de Gobierno', 'G', 2)}
NOTA_ROTULO = 'Nombre según el rótulo público de Google Maps, consultado el 29 de diciembre de 2026 sólo para mirar. Confirmar en sitio.'
id_rotulo = lambda s: f'osm-derivado-{s}' if s == 'frente-a' else eid(s)
for s in ROTULOS: pistas.pop(id_rotulo(s), None)
excluir = [{'osm': ID[k], 'motivo': f'Se divide por altura en {v}.'} for k, v in PARTIDAS.items()]
excluir += [{'osm': ID[k], 'motivo': f'La capa de alturas marca {ALT[k]:g} m: se dibuja como superficie ({v}), no como edificio.'} for k, v in PLANAS.items()]
excluir += [{'osm': ID[k], 'motivo': f'Sin altura ({ALT[k]:g} m), de 31 × 17 m y color azul violeta en Sentinel-2: se dibuja como cancha ({v}).'} for k, v in CANCHAS.items()]
excluir += [{'osm': ID[k], 'motivo': f'Detección automática descartada: {v}.'} for k, v in MINIMAS.items()]
escribir('correspondencia.json', {
    'fuente': 'OpenStreetMap sólo traza aquí el contorno, las calles y el dren: las huellas son de Microsoft ML Buildings y Google Open Buildings vía Overture Maps, y la de la biblioteca sale de la capa de alturas. Los nombres se asignaron por forma en planta y altura, contrastadas con la descripción de Arkin y las memorias del IPN (FUENTES.md), más los puntos con nombre de Overture Maps. No hay plano oficial de por medio.',
    'edificios': [{'id': a, 'nombre': b, 'corto': c, 'osm': [f'derivado/{d}'], 'pisos': n, 'pisosFuente': f, 'nota': t} for a, b, c, d, n, f, t in ident] + [{'id': id_rotulo(s), 'nombre': n, 'corto': c, 'osm': [id_rotulo(s)[4:].replace('-', '/', 1)], 'pisos': q, 'pisosFuente': 'Aproximado, por la altura estimada.', 'nota': NOTA_ROTULO} for s, (n, c, q) in ROTULOS.items()],
    'excluir': excluir, 'pistas': pistas,
    'omitidos': [
        {'id': 'torre-agua', 'motivo': 'Arkin la describe junto a Gobierno. Ningún dato abierto muestra su lugar; no se dibuja.'},
        {'id': 'pesados', 'motivo': 'Una de las dos naves de cubierta blanca lleva el rótulo Pesados 1 en Google Maps; falta confirmar el uso de la otra.'},
        {'id': 'aulas-ligeros', 'motivo': 'Seis barras tienen rótulo en Google Maps; faltan por identificar la larga al oriente del canal y la del extremo nororiente.'},
    ]})

# ---------------------------------------------------------------- arquitectura
ROJA, GRIS, BLANCA, ROSA, MURO = '#a3675a', '#a9a298', '#f2f2ee', '#b58d82', '#ebe5d8'
azoteas = {eid(k): ROJA for k in ('bae6', '9320', '48a7', '4e46', '008e', '5ff5')} | {eid(k): GRIS for k in ('0459', '072e')} | {eid('bbdc'): '#b09480'} | {eid(k): BLANCA for k in ('6b44', 'c76f', '5d33')}
azoteas |= {eid('a9a5'): '#cfa99b', 'osm-derivado-frente-a': '#cbbcb0', 'osm-derivado-frente-b': ROJA, 'biblioteca': ROJA, 'cafeteria': ROJA, 'cafeteria-norte': ROJA, 'cafeteria-sur': ROJA, 'polifuncional': ROSA, 'polifuncional-poniente': ROJA, 'polifuncional-oriente': ROSA}
azoteas |= {'osm-overture-bae68c77-b5f3-4ee5-80e0-aa4ec3b7be82': '#a9776a', 'osm-overture-9320f08c-9f8f-4e3f-9d07-f34339515341': '#a9776a', 'osm-overture-48a757e5-8546-4eee-ba01-125bc8acd744': '#a9776a', 'osm-overture-4e460cd4-d991-404a-a9e5-ab9d499224de': '#a4675a', 'osm-overture-008ea6ba-07ca-40ca-8b59-3be54c75e3e2': '#a3655a', 'osm-overture-5ff5436c-6185-431d-82c8-8313b03f6c7b': '#9c5548', 'osm-overture-045974f1-2ec2-48e1-87ac-a33033b28c77': '#a0978d', 'osm-overture-072e232e-7f0c-4222-b94b-a3172bb04d4b': '#a59e96', 'osm-overture-bbdcc4e4-a18b-4988-8d24-30373cfbc108': '#a99e92', 'osm-overture-6b444f56-8051-4314-b7b6-69933ebc6d85': '#ebeae6', 'osm-overture-c76fae8a-af89-4de1-8ec6-ebfb98451e3a': '#ebeae6', 'osm-overture-5d33ed3f-c821-425a-8028-05425b81b79a': '#e8e5df', 'osm-overture-0ea2ac1d-57fb-4c8f-a922-c8fc14f79f5d': '#9d7b70', 'osm-overture-a9a52004-28a1-40b8-842b-189a8beb693c': '#a48d83', 'osm-derivado-frente-a': '#a5a19c', 'osm-derivado-frente-b': '#8f4d40', 'polifuncional': '#aa958c', 'polifuncional-poniente': '#9a5c4f', 'polifuncional-oriente': '#c9c3b8', 'cafeteria': '#9a6257', 'cafeteria-norte': '#97584b', 'cafeteria-sur': '#97584b'}  # tonos vistos en Google Maps el 29 de diciembre de 2026
for i in list(pistas) + [id_rotulo(s) for s in ROTULOS]: azoteas.setdefault(i, '#a79c8b')
FACH = 'La fachada es genérica: no hay foto con licencia abierta.'
def barra(k):
    n = 3; ep = round((ALT[k] - .45) / n, 2)
    return {'tipo': 'bloque', 'niveles': n, 'entrepiso': ep, 'sill': 0.95, 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'muro': MURO, 'muroCiego': '#d9cbb8', 'remate': '#8f4a3b' if azoteas[eid(k)] == ROJA else '#8d8a84',
            'fuente': f"{fuente_de(k)} {F['gob']} Tono de azotea: {F['s2']} {F['arkin']} Describe aulas con ventilación cruzada: de ahí las cintas de ventana en los lados largos. {FACH} Los tres niveles son aproximados."}
def nave(k, sill):
    return {'tipo': 'bloque', 'niveles': 1, 'entrepiso': round(ALT[k] - .45, 2), 'sill': sill, 'modulo': 4.5, 'lados': {}, 'muro': '#dcdcd6', 'remate': '#b9bcbb', 'fuente': f"{fuente_de(k)} {F['gob']} Cubierta blanca: {F['s2']} {FACH} La franja alta de ventana es supuesta."}
bajo = lambda alto, fuente, **k: {'tipo': 'bloque', 'niveles': 1, 'entrepiso': round(alto - .45, 2), 'sill': 1.0, 'modulo': 2.4, 'lados': {}, 'muro': MURO, 'remate': '#8f4a3b', 'fuente': f"{fuente} {F['gob']} {FACH}", **k}
edificios = {eid(k): barra(k) for k in BARRAS} | {eid(k): nave(k, s) for k, s in (('6b44', 7.2), ('c76f', 7.2), ('5d33', 3.8))}
edificios |= {
    'cafeteria': bajo(5.4, fuente_de('ef6d'), sinBanqueta=True, lados={'e': 'ciego', 'o': 'ciego'}), 'cafeteria-norte': bajo(4.6, fuente_de('c97e'), sinBanqueta=True), 'cafeteria-sur': bajo(4.8, fuente_de('ef6d'), sinBanqueta=True),
    'polifuncional': {'tipo': 'bloque', 'niveles': 4, 'entrepiso': 3.35, 'sill': 1.5, 'modulo': 3, 'lados': {'n': {'ciegoHasta': 18}, 's': {'ciegoHasta': 18}, 'e': 'cinta', 'o': 'ciego'}, 'muro': '#e6ded0', 'muroCiego': '#d8c9b6', 'remate': '#a06a5c',
                      'fuente': f"{fuente_de('ce73')} {F['gob']} Tono de azotea: {F['s2']} {FACH} Los cuatro niveles y los paños ciegos son supuestos."},
    'osm-derivado-frente-a': {'tipo': 'bloque', 'niveles': 2, 'entrepiso': 4.25, 'sill': 0.7, 'modulo': 2.2, 'lados': {}, 'muro': MURO, 'remate': '#8a7f72', 'fuente': f"{fuente_de('ea54')} {F['gob']} {FACH}"},
    eid('5ff5'): bajo(ALT['5ff5'], fuente_de('5ff5')), eid('a9a5'): bajo(ALT['a9a5'], fuente_de('a9a5')),
}
huella = lambda k: r1(P[k].exterior.coords[:-1])
PREDIO = Polygon([xz(p) for p in osm['contornos'][0]['puntos']])
def franja(eje, ancho): return r1(LineString(eje).buffer(ancho / 2, cap_style=2, join_style=2).intersection(PREDIO).exterior.coords[:-1])
canal = obs['canal'][0]['eje']
piso = lambda i, pol, color, y, certeza, fuente, capa='plaza', **k: dict(id=i, tipo='piso', capa=capa, poligono=pol, color=color, y=y, certeza=certeza, fuente=fuente, **k)
circ = lambda x, z, r, n=22: r1([(x + r * math.cos(2 * math.pi * i / n), z + r * math.sin(2 * math.pi * i / n)) for i in range(n)])
S2B = F['s2'] + ' Borde trazado sobre píxeles de 10 m: ±5 m.'
vias = unary_union([LineString([xz(p) for p in e['puntos']]).buffer(3.4) for e in osm['elementos'] if 'highway' in e['etiquetas']])
anillo_ote = next(e for e in osm['elementos'] if e['osm'] == 'way/1261380972'); loop_pte = next(e for e in osm['elementos'] if e['osm'] == 'way/870798805')
PATIO = [(-103.5, -194), (-62.5, -188.6), (-69.4, -139), (-110.4, -144.5)]
SUR = [(37.6, -62), (158.6, -41.8), (163.8, -39.8), (161.8, -23.6), (35.6, -43.2)]
FRENTE = [(182, -25.6), (234.4, -18.4), (251.6, -16.2), (333.6, -5), (336, -2.4), (336, 1.6), (333.8, 3.4), (252, -8.8), (182, -20.2)]
DESP = [(-263, 82), (-181, 84), (-196, 238), (-276, 232)]
piezas = [
    piso('canal', franja(canal, 15), '#a18f70', 0.045, 'huella', f"Eje del dren: {F['osm']} Ancho de unos 15 m: {S2B}", 'jardin'),
    piso('canal-fondo', franja(canal, 4), '#7f7c5c', 0.052, 'aproximado', 'Fondo del dren; ancho supuesto.', 'jardin'),
    piso('patio-pavimentado', r1(PATIO), '#aaa7a0', 0.075, 'satelite', f'Superficie gris continua. {S2B} Uso no identificado.', 'estacionamiento'),
    piso('estacionamiento-oriente', r1(Polygon([xz(p) for p in anillo_ote['puntos']]).buffer(3.2).exterior.coords[:-1]), '#8f8d88', 0.07, 'huella', f"Circuito vial de OSM y superficie gris. {F['s2']}", 'estacionamiento'),
    piso('estacionamiento-surponiente', r1(Polygon([xz(p) for p in loop_pte['puntos']] ).buffer(2.4).exterior.coords[:-1]), '#8f8d88', 0.07, 'huella', f"Circuito con pasillo de estacionamiento (parking_aisle) en OSM. {F['osm']}", 'estacionamiento'),
    piso('frente-sur', r1(SUR), '#827e79', 0.07, 'satelite', f'Superficie gris continua entre dos calles de OSM. {S2B} Puede ser estacionamiento.', 'estacionamiento'),
    piso('frente-suroriente', r1(FRENTE), '#827e79', 0.07, 'satelite', f'Franja gris entre dos calles de OSM. {S2B}', 'estacionamiento'),
    piso('terreno-despejado', r1(DESP), '#8e7159', 0.05, 'satelite', f'Terreno sin vegetación de unos 80 × 150 m con hileras de árboles a los lados. {S2B} Uso no identificado.', 'jardin'),
    piso('patio-biblioteca', r1([(-168.5, -229.5), (-206.2, -199.6), (-187, -196), (-168, -210)]), '#d9d2c2', 0.08, 'aproximado', f"Mancha clara junto al lado largo de la biblioteca. {S2B} Coincide con el patio triangular que describe Arkin; el borde es aproximado."),
    piso('mancha-clara', circ(-207, -183, 6.6), '#efece2', 0.085, 'satelite', f'Superficie muy clara de unos 13 m, sin altura en Open Buildings. {S2B} Uso no identificado.'),
    piso('franja-rojiza-norte', huella('ab56'), '#a98468', 0.07, 'huella', f"{fuente_de('ab56')} Sin altura. Uso no identificado."),
    piso('franja-canal', huella('2b9d'), '#b3a68e', 0.075, 'huella', f"{fuente_de('2b9d')} Sin altura, sobre el dren. Uso no identificado."),
    piso('cuadro-poniente', huella('4249'), '#c3b595', 0.07, 'huella', f"{fuente_de('4249')} Sin altura. Uso no identificado."),
    piso('cuadro-sur', huella('15c4'), '#b5a888', 0.07, 'huella', f"{fuente_de('15c4')} Sin altura. Uso no identificado."),
    piso('plancha-patio', huella('edeb'), '#b8b09f', 0.085, 'huella', f"{fuente_de('edeb')} Sin altura. Uso no identificado."),
    dict(id='cajones-oriente', tipo='cajones', semilla=11, ocupacion=0.92, filas=[dict(a=[240.6, -46], b=[253.6, -141], hacia=1), dict(a=[240.6, -46], b=[253.6, -141], hacia=-1)], certeza='aproximado', fuente='Fila doble al centro del circuito de OSM. Las rayas y los autos son decorativos.'),
    dict(id='cajones-surponiente', tipo='cajones', semilla=12, ocupacion=0.6, filas=[dict(a=[-109.8, 69.2], b=[-79.6, 73.4], hacia=1), dict(a=[-110.4, 86.2], b=[-80, 90.2], hacia=-1)], certeza='aproximado', fuente='Filas junto al pasillo de estacionamiento de OSM. Las rayas y los autos son decorativos.'),
    {'id': 'cajones-frente', 'tipo': 'cajones', 'semilla': 13, 'ocupacion': 0.88, 'filas': [{'a': [41, -60.6], 'b': [156, -41.4], 'hacia': 1}, {'a': [38, -43.4], 'b': [159, -24.6], 'hacia': -1}, {'a': [186, -24.4], 'b': [331, -4.8], 'hacia': 1}], 'certeza': 'aproximado', 'fuente': 'Autos en batería en la vista satelital de Google Maps, vista el 29 de diciembre de 2026 sólo para mirar. Número y lugar estimados.'},
]
def domo(i, x, z, base, lado, giro, fuente, n=3):
    return [dict(id=f'{i}-{j + 1}', tipo='volumen', p=[x, z], base=round(base + j * .55, 2), medidas=[round(lado * (1 - j / n * .72), 2)] * 2 + [.55], giro=giro, color=['#d7dde0', '#b9c7cd', '#9fb3bc'][j % 3], certeza='aproximado', fuente=fuente) for j in range(n)]
for j, (x, z) in enumerate([(-198.6, -228.6), (-187.6, -228), (-200, -217.4)]): piezas += domo(f'domo-biblioteca-{j + 1}', x, z, 7.0, 4.6, .124, F['arkin'] + ' Domos piramidales; número, tamaño y lugar supuestos.')
piezas += domo('domo-cafeteria', -199.6, -111.6, 5.4, 6.4, .09, F['arkin'] + ' Domos escalonados; número, tamaño y lugar supuestos.', 4)
rot = lambda i, t, p, y, ancho, g: dict(id=i, tipo='rotulo', texto=t, p=p, y=y, ancho=ancho, giroY=g, color='#741d3c', certeza='aproximado', fuente='Rótulo de orientación; no reproduce ningún letrero.')
piezas += [rot('rotulo-biblioteca', 'BIBLIOTECA', [-188.35, -216.35], 3.4, 5, .68), rot('rotulo-cafeteria', 'CAFETERÍA', [-181.9, -109.7], 3.1, 7, 1.49), rot('rotulo-polifuncional', 'POLIFUNCIONAL', [-140.35, -60.6], 12.45, 6.5, 1.47)]
gente = lambda i, pol, n, s: dict(id=i, tipo='personas', poligono=r1(pol), cuantas=n, semilla=s, certeza='decorativo', fuente='Personas decorativas.')
piezas += [gente('personas-biblioteca', [(-176, -222), (-198, -203), (-188, -198), (-171, -211)], 12, 21), gente('personas-patio', PATIO, 22, 22), gente('personas-cafeteria', [(-180, -114), (-140, -110), (-141, -98), (-181, -102)], 14, 23), gente('personas-canchas', [(-137, 143), (-117, 141), (-116, 146), (-137, 148)], 6, 24)]
escribir('arquitectura.json', {'nota': 'certeza: huella (dato vectorial), satelite (visto a 10 m), aproximado o decorativo.', 'fuentes': F, 'edificios': edificios, 'piezas': piezas})

escribir('detalles-zonas.json', {
    'fuente': 'Huellas de Google Open Buildings vía Overture Maps, capa de alturas de Open Buildings Temporal y Sentinel-2.',
    'notaSuperficies': 'Canchas: huellas de Google Open Buildings (ODbL 1.0) sin altura y de color azul violeta en Sentinel-2. El deporte se supone por la medida.',
    'superficiesExtra': [{'id': i, 'tipo': 'cancha', 'deporte': 'basketball', 'cesped': False, 'color': '#7f76a0', 'poligono': huella(k), 'nota': f"{fuente_de(k)} {F['s2']} Deporte supuesto por la medida."} for k, i in CANCHAS.items()]})

# ---------------------------------------------------------------- vegetación y tonos
duro = unary_union([Polygon(p['poligono']) for p in piezas if p['tipo'] == 'piso' and p.get('capa') != 'jardin'] + [LineString(canal).buffer(2.5)])
from shapely.geometry import Point
copas = [c for c in obs['copas']['lista'] if not duro.contains(Point(c[:2]))]
escribir('referencia-aerea.json', {
    'fuente': 'Sentinel-2 de Copernicus (2026) y altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0)',
    'resumen': f'Sin Esri World Imagery en este plantel. Las {len(copas)} copas candidatas y su altura salen de la altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0): marcan hileras y masas reales, pero cada tronco es una estimación. Las manchas verdes salen del índice de vegetación de Sentinel-2 a 10 m, promedio de {len(obs["sentinel"]["fechas"])} fechas de 2026. Los tonos de azotea se clasifican en cuatro familias (rojiza, rosada, gris y blanca) con esa misma fuente.',
    'fuenteCopas': 'altura de dosel de Meta/WRI, 1 m',
    'notaEntorno': 'Derivado de OSM, huellas abiertas, alturas satelitales, Sentinel-2 y altura de dosel, sin visita ni plano oficial: la barda, los accesos, las líneas de juego, los cajones y las fachadas son aproximaciones. Cada pieza de arquitectura.json declara su certeza.',
    'azoteas': azoteas, 'copas': copas, 'pasto': obs['sentinel']['verdes'], 'pavimento': []})

# ---------------------------------------------------------------- croquis web
x0, z0, x1, z1 = PREDIO.bounds; s = 1.35; u = lambda pts: [[round((x - x0 + 12) * s), round((z - z0 + 12) * s)] for x, z in pts]
el = []
def pon(i, nombre, tipo, pol, detalle, corto='', altura=0):
    g = Polygon(pol); c = g.centroid if g.contains(g.centroid) else g.representative_point()
    el.append({'id': i, 'nombre': nombre, **({'corto': corto} if corto else {}), 'tipo': tipo, 'altura': altura, 'poligono': u(pol), 'etiqueta': u([(c.x, c.y)])[0], 'detalle': detalle})
pon('predio', 'Predio de la UPIIG', 'jardin', list(PREDIO.exterior.coords)[:-1], 'Contorno de OpenStreetMap: 19.3 hectáreas.')
sup = {p['id']: p['poligono'] for p in piezas if p['tipo'] == 'piso'}
pon('estacionamiento-oriente', 'Estacionamiento oriente', 'estacionamiento', sup['estacionamiento-oriente'], 'Circuito al oriente del campus.', 'E')
pon('estacionamiento-surponiente', 'Estacionamiento surponiente', 'estacionamiento', sup['estacionamiento-surponiente'], 'Junto al acceso surponiente.', 'E')
pon('patio-pavimentado', 'Patio pavimentado', 'referencia', sup['patio-pavimentado'], 'Superficie pavimentada entre las barras de aulas. Su uso no está confirmado.')
pon('frente-sur', 'Estacionamiento principal', 'referencia', sup['frente-sur'], 'Estacionamiento frente a las naves.')
pon('terreno-despejado', 'Pista y campo', 'referencia', sup['terreno-despejado'], 'Pista de tierra con campo de pasto al sur del campus.')
pon('canal', 'Canal', 'referencia', sup['canal'], 'Dren que cruza el campus de norte a sur.')
pon('canchas', 'Canchas', 'referencia', r1(unary_union([P['98b1'], P['9016']]).convex_hull.exterior.coords[:-1]), 'Dos canchas de unos 31 × 17 m. El deporte se supone por la medida.', 'C')
det = {'biblioteca': 'Edificio triangular al norponiente del campus.', 'cafeteria': 'Edificio en cruz al poniente, al sur de la biblioteca.', 'polifuncional': 'El volumen más alto del campus. Aquí está el auditorio.'}
for a, b, c, d, n, *_ in ident: pon(a, b, 'edificio', r1(Q[d].exterior.coords[:-1]), det.get(a, 'Parte del mismo edificio.'), c, n * 3)
for s, (n, c, q) in ROTULOS.items():
    g = Q[s] if s == 'frente-a' else P[s]; pon(id_rotulo(s), n, 'edificio', r1(g.exterior.coords[:-1]), NOTA_ROTULO, c, 6)
for k, t in pistas.items():
    g = Q[k[13:]] if k.startswith('osm-derivado-') else P[k[13:17]]
    if g.area < 90: continue
    pon('sin-' + (k[13:] if k.startswith('osm-derivado-') else k[13:17]), 'Edificio sin identificar', 'edificio', r1(g.exterior.coords[:-1]), t, '', 6)
(AQUI / 'mapa.js').write_text('window.MAPA_IPN = ' + json.dumps({
    'nombre': 'UPIIG Guanajuato', 'titulo': 'Unidad Profesional Interdisciplinaria de Ingeniería, Campus Guanajuato',
    'descripcion': 'Ubica los edificios de la UPIIG en Guanajuato Puerto Interior, Silao. Los nombres de aulas, laboratorios, Posgrado, Gimnasio y Gobierno salen de rótulos públicos y falta confirmarlos en sitio.',
    'fuente': 'https://docs.overturemaps.org/attribution/', 'atribucion': '© colaboradores de OpenStreetMap, Google y Microsoft vía Overture Maps', 'urlAtribucion': 'https://www.openstreetmap.org/copyright',
    'ancho': round((x1 - x0 + 24) * s), 'alto': round((z1 - z0 + 24) * s), 'elementos': ['@']}, ensure_ascii=False, indent=1).replace('"@"', ',\n  '.join(json.dumps(e, ensure_ascii=False) for e in el)) + ';\n', 'utf8')
print(f'{len(ident)} cuerpos con nombre, {len(pistas)} sin identificar, {len(excluir)} huellas excluidas, {len(piezas)} piezas, {len(copas)} copas')
