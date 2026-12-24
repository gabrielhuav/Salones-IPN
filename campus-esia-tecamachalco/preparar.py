#!/usr/bin/env python3
"""Datos propios de ESIA Tecamachalco a partir de osm.json, el plano oficial del IPN y la altura de copas de Meta/WRI.

Escribe correspondencia.json, arquitectura.json, referencia-aerea.json, zonas-50.json y mapa.js.
    python3 -m pip install numpy shapely rasterio
    python3 campus-esia-tecamachalco/preparar.py [--copas]     # --copas vuelve a leer el ráster de alturas
Después: construir-maqueta.mjs, exportar, documentar.mjs, construir-visor.mjs, sitio-web/construir.mjs y verificadores.
"""
import json, math, pathlib, sys
import numpy as np
from shapely.geometry import LineString, MultiPoint, Point, Polygon
from shapely.ops import unary_union

AQUI = pathlib.Path(__file__).resolve().parent
osm = json.loads((AQUI / 'osm.json').read_text('utf8'))
K = math.pi * 6378137 / 180
_c = osm['contornos'][0]['puntos'][:-1]
O = [round((min(v) + max(v)) / 2, 7) for v in zip(*_c)]
xz = lambda p: (round((p[1] - O[1]) * K * math.cos(math.radians(O[0])), 2), round(-(p[0] - O[0]) * K, 2))
E = {e['osm']: e for e in osm['elementos']}
P = lambda i: Polygon([xz(p) for p in E[i]['puntos']])
PREDIO = Polygon([xz(p) for p in _c])
r1 = lambda pts: [[round(float(x), 1), round(float(z), 1)] for x, z in pts]
escribir = lambda n, d: (AQUI / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf8')

# ---------------------------------------------------------------- fuentes
F = {
    'osm': 'Huella de OpenStreetMap (ODbL 1.0).',
    'plano': 'Plano oficial de la escuela (esiatec.ipn.mx, Instalaciones), georreferenciado con seis edificios de OSM: residuo medio de 1.0 m.',
    'foto': 'Fotografías oficiales de la escuela (esiatec.ipn.mx: Instalaciones, Historia e Inicio).',
    '1974': 'Fotografía de archivo publicada por la escuela en Historia (antecedentes.jpg).',
    '135': 'Fotografías de la explanada en .135 Mag, 13 feb 2020 (entrevista a Gerardo Buendía).',
    'ob': 'Huella de Google Open Buildings vía Overture Maps (ODbL 1.0).',
    'ms': 'Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0).',
}

# ---------------------------------------------------------------- identificación
ov = {i[9:17]: i for i in E if i.startswith('overture/')}
centro = {k: P(i).centroid for k, i in ov.items()}
cerca = lambda x, z, d=6: min((i for k, i in ov.items()), key=lambda i: P(i).centroid.distance(Point(x, z)))
UTE, CASETA_NE, CASETA_S, PASO_OTE = cerca(113, -65), cerca(83, -102), cerca(15, 112), cerca(3, -12)
W = lambda n: f'way/{n}'
ident = [
    ('gobierno', 'Edificio de Gobierno', 'G', W(1539101286), 2, 'Planta baja y planta alta en el directorio oficial de instalaciones; building:levels=2 en OSM.'),
    ('edificio-1', 'Edificio 1', '1', W(1539101287), 4, 'Planta baja y tres pisos (aulas 1-101 a 1-311) en el directorio oficial; building:levels=4 en OSM.'),
    ('edificio-2', 'Edificio 2', '2', W(1539101288), 4, 'Planta baja y tres pisos (aulas 2-001 a 2-213 y posgrado) en el directorio oficial; building:levels=4 en OSM.'),
    ('edificio-3', 'Edificio 3 y Biblioteca', '3', W(1539101289), 1, 'building:levels=1 en OSM; el directorio oficial no lo divide en pisos (aulas 3-001 a 3-006). El nivel va sobre pilotis.'),
    ('cafeteria', 'Cafetería', 'CAF', W(1539101290), 2, 'building:levels=2 en OSM.'),
    ('laboratorios', 'Laboratorios', 'LAB', W(1539101291), 2, 'Nivel de canchas y primer piso en el directorio oficial. OSM dice building:levels=1.'),
    ('gimnasio', 'Gimnasio', 'GIM', W(1539101293), 1, 'Aproximado: sin dato de niveles en OSM ni en el directorio.'),
    ('ute', 'Unidad de Tecnología Educativa y Campus Virtual', 'UTE', UTE, 1, 'Aproximado: sin dato de niveles.'),
    ('anexo-norte', 'Anexo entre la UTE y las Aulas PF', '', W(1539101295), 1, 'building:levels=1 en OSM. El plano oficial lo muestra sin rótulo.'),
    ('aulas-pf', 'Aulas PF', 'PF', W(1539101294), 1, 'building:levels=1 en OSM.'),
    ('cae', 'Centro de Apoyo a Estudiantes', 'CAE', W(1539101296), 1, 'building:levels=1 en OSM, con el nombre «Centro de Atención Escolar».'),
    ('salon-pf-1', 'Salón PF 1', '', W(1539101299), 1, 'building:levels=1 en OSM.'),
    ('salon-pf-2', 'Salón PF 2', '', W(1539101298), 1, 'building:levels=1 en OSM.'),
    ('salon-pf-3', 'Salón PF 3', '', W(1539101297), 1, 'building:levels=1 en OSM.'),
    ('caseta-norte', 'Caseta del acceso vehicular norte', '', CASETA_NE, 1, 'Aproximado por su tamaño (14 m²). El uso se deduce de su posición junto al acceso.'),
    ('caseta-sur', 'Construcción menor del estacionamiento sur', '', CASETA_S, 1, 'Aproximado por su tamaño (15 m²).'),
]
usados = {i[3] for i in ident}
sobran = [i for i in ov.values() if i not in usados]
excluir = [{'osm': PASO_OTE, 'motivo': 'Es el paso a cubierto oriente de la explanada: se dibuja como paso con columnas (arquitectura.json).'},
           {'osm': W(1539101292), 'motivo': 'La multicancha se dibuja con su pintura y porterías desde arquitectura.json, sobre el mismo polígono de OSM.'}]
for i in sobran:
    if i == PASO_OTE: continue
    c = P(i).centroid
    if c.distance(Point(-4, 5)) < 40 and c.y > -40: excluir.append({'osm': i, 'motivo': 'Detección automática sobre la explanada y sus pasos a cubierto; el plano oficial y las fotos muestran ahí la plaza abierta.'})
escribir('correspondencia.json', {
    'fuente': 'Plano oficial de instalaciones de la ESIA Tecamachalco (esiatec.ipn.mx/conocenos/instalaciones.html), superpuesto a las huellas de OpenStreetMap: los seis edificios principales coinciden con un residuo medio de 1.0 m, y los nombres de OSM concuerdan con los del plano.',
    'edificios': [{'id': a, 'nombre': b, 'corto': c, 'osm': [d], 'pisos': n, 'pisosFuente': f, **({'incluye': ['biblioteca']} if a == 'edificio-3' else {})} for a, b, c, d, n, f in ident],
    'excluir': excluir,
    'omitidos': [{'id': 'biblioteca', 'motivo': 'Comparte la huella del Edificio 3. El plano oficial le asigna la parte sur, cerca de tres quintos del edificio; el muro divisorio requiere visita.'}],
})
H = {i[0]: P(i[3]) for i in ident}

# ---------------------------------------------------------------- arquitectura
BLANCO, GRANITO, ROJO, AZUL = '#ebe8df', '#cfc7b8', '#9c3a33', '#2b3548'
barra = {'tipo': 'bloque', 'niveles': 4, 'entrepiso': 3.4, 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'muro': BLANCO, 'muroCiego': '#f1eee6', 'remate': ROJO,
         'fuente': f"{F['1974']} {F['135']} Antepechos claros corridos, cintas de ventana, testeros ciegos y remate rojo."}
liviano = lambda fuente, muro='#e6e3da', **k: {'tipo': 'bloque', 'niveles': 1, 'entrepiso': 3.0, 'lados': {}, 'muro': muro, 'modulo': 2.4, 'fuente': fuente, **k}
edificios = {
    'edificio-1': barra, 'edificio-2': barra,
    'laboratorios': {**barra, 'niveles': 2, 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'cinta', 'o': 'cinta'}, 'muro': '#dfdbd0', 'remate': None, 'fuente': F['foto'] + ' En la foto de las canchas se ven dos bandas de ventana sobre muro claro. Las fachadas sur y oriente son aproximadas.'},
    'gobierno': {'tipo': 'voladizo', 'planta': 3.6, 'entrepiso': 3.8, 'remetido': {'n': 2.6, 'e': 3.4, 's': 0.8, 'o': 0.8}, 'muro': '#ddd6c9', 'muroCiego': GRANITO, 'remate': ROJO, 'remate2': AZUL,
                 'lados': {'e': 'ciego', 'n': {'ciegoHasta': 9, 'desde': 'fin'}, 's': 'cinta', 'o': 'cinta'}, 'pilotis': {'ejesU': 6, 'ejesV': 3, 'color': '#c9cdc4', 'seccion': [0.6, 0.95]},
                 'mural': {'u': 8, 'v': -4, 'largo': 14, 'color': '#a06a52'}, 'cubos': [[-52.7, 28.9, 2.6], [-70.5, 25, 2.2]],
                 'fuente': f"{F['135']} {F['foto']} Volumen alto de piedra clara, ciego hacia la explanada, sobre pilotis; planta baja acristalada con mural y vestíbulo. Los dos cubos de azotea están en el plano oficial. El largo del paño ciego norte y la posición del mural son aproximados."},
    'edificio-3': {'tipo': 'bovedas', 'planta': 3, 'alto': 3.4, 'franjas': 8, 'flecha': 0.8, 'muro': '#ddd8cc', 'nucleo': {'largo': 0.72, 'color': '#8b5e4c'}, 'pilotis': {'ejesU': 5, 'ejesV': 3, 'color': '#e4e2da', 'seccion': [0.7, 0.45]},
                   'fuente': F['foto'] + ' La foto del jardín muestra el volumen sobre pilotis. ' + F['plano'] + ' Las franjas longitudinales de la cubierta se ven en el plano; su perfil abovedado y su número son aproximados.'},
    'cafeteria': {'tipo': 'hojas', 'color': '#c96f5b', 'altoCresta': 7.6, 'altoBorde': 5.6, 'arranqueBorde': 2.3, 'sinBanqueta': True,
                  'crestas': [[[19, -9.8], [51.4, -15.5]], [[20.8, -3.8], [53, -10.6]], [[21, 0], [54.2, -5.8]]],
                  'bordes': [[[24, -12.6], [43.8, -16.3]], [[24.8, -7.2], [47, -11.2]], [[27.6, -1], [48, -6.2]], [[26.6, 3.4], [48.8, -1.2]]],
                  'cuerpo': [[29.6, -11.3], [42.8, -13.7], [44.9, -2.3], [31.7, 0.1]],
                  'fuente': F['osm'] + ' La planta en puntas sale de OSM y del plano oficial. ' + F['foto'] + ' En la foto de las canchas las hojas color coral bajan hasta el terreno. Las alturas y el pliegue intermedio son aproximados.'},
    'gimnasio': liviano(F['osm'] + ' Fachada aproximada.', '#ded9cd', entrepiso=4.6, modulo=2.4),
    'ute': liviano(F['ms'] + ' ' + F['plano'] + ' Fachada aproximada.'),
    'anexo-norte': liviano(F['osm'] + ' La cubierta clara se ve en el plano oficial. Fachada aproximada.', '#f0eee8'),
    'aulas-pf': liviano(F['osm'] + ' ' + F['plano'] + ' Fachada aproximada.', '#eceae2', lados={'e': 'ciego', 'o': 'ciego'}),
    'cae': liviano(F['osm'] + ' ' + F['plano'] + ' Fachada aproximada.', '#e4dfd2'),
    **{f'salon-pf-{k}': liviano(F['osm'] + ' Aula ligera: fachada aproximada.', '#f1efe9', lados={'n': 'ciego', 's': 'ciego'}) for k in (1, 2, 3)},
}
edificios['laboratorios'].pop('remate')

EXPL = [[4.9, 8.5], [6.6, 18.2], [4.6, 21.4], [1.4, 22.2], [-35.5, 31.4], [-35.4, 30.2], [-40.2, 6.9], [-64.2, 11.8], [-66.4, 2.2], [-40, -4.6], [-0.9, -13.4], [1.4, -13.4]]
JN = [[-1, -27.4], [8.6, -31], [22.5, -38.4], [33, -50.4], [51.8, -77.4], [62, -89.5], [70.5, -92.5], [76.5, -70], [77.5, -58], [69, -56], [66.5, -43], [70, -21.5], [59, -23.2], [16, -14.6], [6.6, -13], [4.4, -28]]
PATIO = [[59, -23.2], [72.5, -20.6], [74.5, -10], [70, -7], [56.5, -4], [55, 1], [24, 7], [9.8, 9.6], [6.6, -13], [16, -14.6]]
J3 = [[23.4, 35.4], [87, 23], [73, 45], [54, 43], [47.6, 38.6], [47, 36.1], [23.3, 40.7]]
EST_S = [[21.5, 79], [24.5, 95], [20, 111], [3, 117.5], [-14, 109.5], [-39, 96], [-37.5, 86.5]]
EST_O = [[-88.4, 14], [-82.6, 46], [-98, 49], [-131, 53], [-141, 30], [-134.5, 5], [-122, -5.5], [-104, -10.5], [-92.4, -7]]
EST_N = [[72.5, -101], [79, -108], [95.6, -103.4], [97.5, -84], [102.6, -84.4], [104, -75.6], [107.6, -52.6], [84, -51], [77.8, -57], [76.6, -70]]
rng = np.random.default_rng(20261224)
macetas = r1([(8.8 - .9 * 0 + 1.2 * math.sin(i) * .3 + (-3.2), 4 - i * 3.6 + 3) for i in range(0)] + [(3.2 - i * .62, 4.6 - i * 3.7) for i in range(5)] + [(-2.8 - i * 5.8, 21.4 + i * 1.47) for i in range(5)])
piezas = [
    # suelos
    dict(id='explanada', tipo='piso', poligono=EXPL, color='#8f867c', y=0.105, certeza='plano', fuente=F['plano'] + ' ' + F['135'] + ' Adoquín oscuro.'),
    dict(id='jardin-norte', tipo='piso', capa='jardin', poligono=JN, color='#8fb865', y=0.06, certeza='plano', fuente=F['plano']),
    dict(id='patio-cafeteria', tipo='piso', poligono=PATIO, color='#b9aea1', y=0.09, certeza='plano', fuente=F['plano']),
    dict(id='jardin-edificio-3', tipo='piso', capa='jardin', poligono=J3, color='#8fb865', y=0.06, certeza='plano', fuente=F['plano'] + ' ' + F['foto']),
    dict(id='jardin-entre-1-y-2', tipo='piso', capa='jardin', poligono=[[2, 27], [7.4, 36], [14.6, 34.8], [17.4, 50], [-58, 64.6], [-80, 47], [-36, 38], [-34.5, 36.2]], color='#7fa85a', y=0.055, certeza='plano', fuente=F['plano']),
    dict(id='estacionamiento-sur', tipo='piso', capa='estacionamiento', poligono=EST_S, color='#8d8a84', y=0.08, certeza='plano', fuente=F['plano'] + ' Circuito vial de OSM.'),
    dict(id='estacionamiento-poniente', tipo='piso', capa='estacionamiento', poligono=EST_O, color='#8d8a84', y=0.08, certeza='plano', fuente=F['plano'] + ' Circuito vial de OSM.'),
    dict(id='estacionamiento-norte', tipo='piso', capa='estacionamiento', poligono=EST_N, color='#8d8a84', y=0.08, certeza='plano', fuente=F['plano'] + ' Circuito vial de OSM.'),
    dict(id='isleta-o1', tipo='piso', capa='jardin', poligono=[[-108.6, 0], [-104.4, 0], [-99.6, 34], [-104.6, 41], [-110.6, 42], [-113.6, 8]], color='#8fb865', y=0.1, certeza='plano', fuente=F['plano'] + ' Isleta arbolada entre los carriles.'),
    dict(id='isleta-n1', tipo='piso', capa='jardin', poligono=[[87.6, -63], [93.4, -64], [89.4, -93], [82.2, -92.4]], color='#9fae7c', y=0.1, certeza='aproximado', fuente='Isleta central del circuito vial de OSM. Su borde es aproximado.'),
    # explanada
    dict(id='marca-explanada', tipo='cuadro', p=[-19.6, 6.4], lado=9.2, giro=-0.194, color='#3f9f6b', certeza='plano', fuente=F['plano'] + ' ' + F['135'] + ' Cuadro verde con borde blanco y centro claro.'),
    dict(id='raya-explanada', tipo='raya', eje=[[-34, 27], [3.2, 17.8]], color='#8fc3de', ancho=0.16, certeza='foto', fuente=F['135'] + ' Posición aproximada.'),
    dict(id='pabellon', tipo='piramide', p=[-28.6, 24.6], lado=5.4, alto=5.2, giro=-0.24, certeza='foto', fuente=F['135'] + ' Pabellón del arq. Alejandro Sánchez Aragón, frente al Edificio 1. Medidas y punto exacto aproximados.'),
    dict(id='paso-oriente', tipo='paso', eje=[[7.4, 19.4], [1.5, -25.6]], ancho=4.6, cada=4.6, certeza='huella', fuente=F['ob'] + ' ' + F['135']),
    dict(id='portico-explanada', tipo='paso', eje=[[1.6, -26.4], [-7.6, -25]], ancho=4.2, cada=4.4, certeza='huella', fuente=F['ob'] + ' Remate del paso oriente, en la puerta que el plano oficial rotula «Salida».'),
    dict(id='paso-sur', tipo='paso', eje=[[4.8, 23.6], [-34.6, 33.6]], ancho=4.6, cada=4.5, colores=['#eceae3', '#2f6fb3', '#eceae3', '#eceae3', '#c8392f', '#eceae3', '#e3b233', '#eceae3'], certeza='plano', fuente=F['plano'] + ' ' + F['135'] + ' Losa de canto claro, remate rojo y algunas columnas de color.'),
    dict(id='paso-principal', tipo='paso', eje=[[-64.6, 11], [-70.4, -17.6]], ancho=3.6, cada=4.6, certeza='plano', fuente=F['plano'] + ' Eje del andador de OSM. El plano deja ver el tramo junto a Gobierno; el resto es aproximado.'),
    dict(id='macetas-explanada', tipo='macetas', puntos=macetas, certeza='foto', fuente=F['135'] + ' Reparto aproximado.'),
    dict(id='faroles-explanada', tipo='faroles', puntos=[[-8, -10.4], [-30, -5.2], [-52, 0.2]], giro=-0.23, certeza='foto', fuente=F['135'] + ' Un farol rojo doble visible; el reparto es aproximado.'),
    dict(id='antena', tipo='antena', p=[12.5, 23.6], base=13.65, alto=22, certeza='foto', fuente=F['135'] + ' Torre roja y blanca sobre la azotea del Edificio 2. Altura estimada con la foto.'),
    dict(id='rotulo-gobierno', tipo='rotulo', texto='ESIA', p=[-36.55, 22.6], y=6.1, ancho=7, giroY=1.768, color='#1f4fa8', certeza='aproximado', fuente='Rótulo de orientación; no reproduce los emblemas de la fachada.'),
    dict(id='rotulo-edificio-2', tipo='rotulo', texto='2', p=[5.9, 28.7], y=11.4, ancho=6, giroY=-1.768, color='#741d3c', certeza='aproximado', fuente='Rótulo de orientación.'),
    dict(id='rotulo-edificio-1', tipo='rotulo', texto='1', p=[21.1, 57.8], y=11.4, ancho=6, giroY=1.374, color='#741d3c', certeza='aproximado', fuente='Rótulo de orientación.'),
    # enlace entre edificios
    dict(id='pasarela-1-2', tipo='paso', eje=[[16.5, 34], [19.5, 50.8]], ancho=4.4, base=1.5, alto=2.8, cada=4.2, abreEn=2, certeza='foto', fuente=F['1974'] + ' ' + F['plano'] + ' La altura del tablero es aproximada: la maqueta no representa los desniveles del terreno.'),
    dict(id='escalinata-bauhaus', tipo='escalinata', p=[15.7, 43], giro=-0.18, ancho=5, alto=1.5, escalones=10, colores=['#c9302c', '#e2a51f', '#1f4fa8', '#17181a'], certeza='aproximado', fuente=F['foto'] + ' Escalinata intervenida en 2019 por los 100 años de la Bauhaus. Existe en foto; su lugar junto a la pasarela es una inferencia.'),
    dict(id='mural-bauhaus', tipo='mural', p=[13.2, 47], giro=-0.18, largo=5, alto=2.6, certeza='aproximado', fuente=F['foto'] + ' Mural contiguo a la escalinata. Lugar inferido.'),
    # jardín del Edificio 3
    dict(id='sendero-a', tipo='sendero', eje=[[21, 38.6], [31.3, 33.8], [40, 32.6], [47.6, 35], [53.5, 36.5]], ancho=1.8, certeza='plano', fuente=F['plano'] + ' ' + F['foto']),
    dict(id='sendero-b', tipo='sendero', eje=[[27, 37.8], [35, 36.6], [43, 32], [52, 28.8], [64, 28.4]], ancho=1.8, certeza='plano', fuente=F['plano'] + ' ' + F['foto']),
    dict(id='foro-jardin', tipo='gradas', p=[56, 33.6], radio=3.6, filas=3, desde=3.3, hasta=5.9, certeza='plano', fuente=F['plano'] + ' Superficie circular clara junto al Edificio 3. Las gradas son aproximadas.'),
    dict(id='espejo-jardin', tipo='piso', capa='alberca', poligono=[[58, 38.6], [62.4, 36.6], [66, 38], [64.4, 42], [59.6, 43.2], [56.6, 41.4]], color='#7fbfae', y=0.11, certeza='plano', fuente=F['plano'] + ' Superficie color turquesa. El plano no aclara si es agua.'),
    dict(id='seto-j1', tipo='seto', eje=[[24, 40], [31.5, 35.6], [40, 34.4], [45, 35.4]], ancho=0.9, alto=1.1, color='#a9a83a', certeza='foto', fuente=F['foto'] + ' Seto verde amarillento a lo largo del sendero. Trazo aproximado.'),
    dict(id='seto-j2', tipo='seto', eje=[[29, 32.3], [38, 30.8], [44, 29.6], [52, 27.2]], ancho=0.9, alto=1.1, color='#a9a83a', certeza='foto', fuente=F['foto'] + ' Trazo aproximado.'),
    dict(id='escultura-jardin', tipo='volumen', p=[36.5, 34.6], medidas=[0.5, 0.5, 1.9], color='#9aa0a2', certeza='foto', fuente=F['foto'] + ' Pieza metálica pequeña entre setos. Forma esquemática.'),
    # jardín norte
    dict(id='arriate-n1', tipo='seto', eje=[[23.9 + 3 * math.cos(t), -26.6 + 3 * math.sin(t)] for t in np.linspace(0, 2 * math.pi, 13)], ancho=0.8, alto=0.7, color='#6f9440', certeza='plano', fuente=F['plano'] + ' Arriate circular del jardín.'),
    dict(id='arriate-n2', tipo='seto', eje=[[53.2 + 2.6 * math.cos(t), -38.4 + 2.6 * math.sin(t)] for t in np.linspace(0, 2 * math.pi, 13)], ancho=0.8, alto=0.7, color='#6f9440', certeza='plano', fuente=F['plano'] + ' Arriate del jardín.'),
    dict(id='andador-canchas', tipo='sendero', eje=[[66, -13], [67.8, -26], [65.6, -40], [66.6, -54], [76, -58.5]], ancho=2.6, certeza='plano', fuente=F['plano'] + ' Franja pavimentada entre el jardín y la cancha.'),
    dict(id='seto-cafeteria', tipo='seto', recto=True, eje=[[18, -16.6], [40, -20.9]], ancho=0.8, alto=0.7, certeza='aproximado', fuente='Borde entre el patio y el jardín; aproximado.'),
    # canchas
    dict(id='multicancha', tipo='multicancha', poligono=r1(list(P(W(1539101292)).exterior.coords)[:-1]), color='#1f6fc4', borde='#c4553f', certeza='huella', fuente=F['osm'] + ' ' + F['foto'] + ' Azul con margen terracota, zonas grises, líneas amarillas y porterías. El trazo de las líneas es aproximado.'),
    dict(id='contenedor', tipo='volumen', p=[84.6, -11.4], medidas=[6.1, 2.4, 2.6], giro=-0.176, color='#eceef0', certeza='foto', fuente=F['foto'] + ' Contenedor blanco al sur de la cancha. Punto aproximado.'),
    # estacionamientos
    dict(id='cajones-poniente', tipo='cajones', semilla=11, filas=[dict(a=[-94.4, -2], b=[-87.6, 40], hacia=-1), dict(a=[-121.6, 3], b=[-117, 42], hacia=1), dict(a=[-134.6, 14], b=[-131.8, 46], hacia=1)], certeza='plano', fuente=F['plano'] + ' Hileras de autos en el plano. Las rayas y la ocupación son decorativas.'),
    dict(id='cajones-sur', tipo='cajones', semilla=12, filas=[dict(a=[10, 80.2], b=[-34, 89], hacia=1), dict(a=[8, 91.8], b=[-18, 97.8], hacia=1), dict(a=[8, 91.8], b=[-18, 97.8], hacia=-1), dict(a=[12, 103.6], b=[-10, 108.8], hacia=-1)], certeza='plano', fuente=F['plano'] + ' Decorativo en rayas y ocupación.'),
    dict(id='cajones-norte', tipo='cajones', semilla=13, filas=[dict(a=[102, -60], b=[98.8, -83], cordon=True, hacia=1), dict(a=[91, -64.4], b=[87, -92], hacia=1), dict(a=[80.8, -62], b=[74.4, -91], cordon=True, hacia=-1)], certeza='plano', fuente=F['plano'] + ' Decorativo en rayas y ocupación.'),
    dict(id='personas-explanada', tipo='personas', poligono=EXPL, huecos=[[-28.6, 24.6, 4.5]], cuantas=34, semilla=21, certeza='decorativo', fuente='Personas decorativas.'),
    dict(id='personas-patio', tipo='personas', poligono=[[12, -10], [18, -13], [58, -22], [68, -20], [68, -12], [56, -14], [44, -18.6], [22, -14]], cuantas=12, semilla=22, certeza='decorativo', fuente='Personas decorativas.'),
    dict(id='personas-jardin', tipo='personas', poligono=[[23, 38.6], [31.3, 34.6], [40, 33.3], [46, 34.4], [46, 35.2], [40, 34], [31.5, 35.4], [24, 39.2]], cuantas=6, semilla=23, certeza='decorativo', fuente='Personas decorativas.'),
]
for p in piezas:
    for k in ('eje', 'poligono'):
        if k in p: p[k] = [[round(float(a), 2), round(float(b), 2)] for a, b in p[k]]
escribir('arquitectura.json', {'nota': 'Cuerpos y piezas propias de la ESIA Tecamachalco. certeza: huella (dato vectorial), plano (medido sobre el plano oficial), foto (se ve en foto, posición aproximada), aproximado o decorativo.', 'fuentes': F, 'edificios': edificios, 'piezas': piezas})

# ---------------------------------------------------------------- copas (altura de dosel de Meta/WRI)
def leer_copas():
    import rasterio
    from rasterio.warp import transform
    from rasterio.windows import from_bounds
    url = '/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/023310032.tif'
    d = 180 / K
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='50'), rasterio.open(url) as r:
        xs, ys = transform('EPSG:4326', r.crs, [O[1] - d, O[1] + d], [O[0] - d, O[0] + d])
        v = from_bounds(xs[0], ys[0], xs[1], ys[1], r.transform); a = r.read(1, window=v).astype(float); t = r.window_transform(v)
    c = math.cos(math.radians(O[0])); mx, my = O[1] * K, 6378137 * math.log(math.tan(math.pi / 4 + math.radians(O[0]) / 2))
    return a, lambda x, z: a[min(a.shape[0] - 1, max(0, int((my - z / c - t.f) / t.e))), min(a.shape[1] - 1, max(0, int((mx + x / c - t.c) / t.a)))]

previa = AQUI / 'referencia-aerea.json'
duras = unary_union([Polygon(EXPL), P(W(1539101292)).buffer(1.2)] + [LineString(p['eje']).buffer(p['ancho'] / 2 + .8) for p in piezas if p['tipo'] in ('paso', 'sendero')]
                    + [LineString([f['a'], f['b']]).buffer(6.2 if not f.get('cordon') else 3) for p in piezas if p['tipo'] == 'cajones' for f in p['filas']] + [Point(56, 33.6).buffer(7), Polygon([[9, 36], [16, 34.6], [18, 50], [10, 51]])])
if '--copas' in sys.argv or not previa.exists():
    _, alt = leer_copas(); copas = []; huellas = unary_union(list(H.values())).buffer(1.6)
    cand = [(x + rng.uniform(-1.6, 1.6), z + rng.uniform(-1.6, 1.6)) for x in np.arange(-160, 160, 1.6) for z in np.arange(-140, 140, 1.6)]
    cand = sorted(((float(alt(x, z)), x, z) for x, z in cand if PREDIO.contains(Point(x, z))), reverse=True)
    for hh, x, z in cand:
        if hh < 3: break
        p = Point(x, z)
        if huellas.contains(p) or duras.contains(p): continue
        r = min(4.4, 1.4 + hh * 0.17)
        if all(math.hypot(x - q[0], z - q[1]) > (r + q[2]) * 0.72 for q in copas): copas.append([round(x, 1), round(z, 1), round(r, 1), round(min(hh * 1.15, 24), 1)])
else: copas = json.loads(previa.read_text('utf8'))['copas']
pav = [p['poligono'] for p in piezas if p['tipo'] == 'piso' and p.get('capa') == 'estacionamiento']
escribir('referencia-aerea.json', {
    'fuente': 'Altura de dosel de 1 m de Meta y World Resources Institute (High Resolution Canopy Height Maps, imagen Maxar del 25 mar 2020, CC BY 4.0) y plano oficial del IPN',
    'resumen': f'Sin Esri World Imagery en este plantel. Las {len(copas)} copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Marcan masas arboladas reales; cada tronco es una estimación. Los tonos de cubierta son aproximados y siguen las fotos y el plano oficial.',
    'fuenteCopas': 'altura de dosel de Meta/WRI, 1 m',
    'notaEntorno': 'Derivado de huellas de OSM, del plano oficial del IPN, de fotografías y de la altura de dosel de Meta/WRI, sin visita: la barda, las líneas de juego, los cajones y las fachadas menores son aproximaciones. Cada pieza de arquitectura.json declara su certeza.',
    'azoteas': {'gobierno': '#a0635a', 'edificio-1': '#a4675e', 'edificio-2': '#a4675e', 'edificio-3': '#8f4f43', 'laboratorios': '#a9a49b', 'gimnasio': '#d9d6cd', 'ute': '#a39d94', 'anexo-norte': '#efeeea', 'aulas-pf': '#c9c5bb', 'cae': '#d2cdc2',
                'salon-pf-1': '#e9e7e1', 'salon-pf-2': '#e9e7e1', 'salon-pf-3': '#e9e7e1', 'cafeteria': '#c96f5b', 'caseta-norte': '#cfcac0', 'caseta-sur': '#cfcac0', **{'osm-' + i.replace('/', '-'): '#cfcac0' for i in sobran if i not in {x['osm'] for x in excluir}}},
    'copas': copas, 'pasto': [], 'pavimento': []})

# ---------------------------------------------------------------- 50 zonas dentro del predio
def zonas(n=50, vueltas=60):
    x0, z0, x1, z1 = PREDIO.bounds; m = np.array([(x, z) for x in np.arange(x0, x1, 1.5) for z in np.arange(z0, z1, 1.5) if PREDIO.contains(Point(x, z))])
    c = m[np.random.default_rng(50).choice(len(m), n, replace=False)]
    for _ in range(vueltas):
        k = ((m[:, None] - c[None]) ** 2).sum(2).argmin(1); c = np.array([m[k == i].mean(0) if (k == i).any() else c[i] for i in range(n)])
    from shapely import voronoi_polygons
    v = voronoi_polygons(MultiPoint(c), extend_to=PREDIO.buffer(50)); cel = [g.intersection(PREDIO) for g in v.geoms]
    cel = [max(g.geoms, key=lambda q: q.area) if g.geom_type != 'Polygon' else g for g in cel]
    filas = sorted(cel, key=lambda g: g.centroid.y); orden = []
    for i in range(0, n, 5): orden += sorted(filas[i:i + 5], key=lambda g: g.centroid.x)
    return orden
Z = zonas(); assert len(Z) == 50 and all(PREDIO.buffer(.01).contains(g) for g in Z), 'zonas fuera del predio'
assert abs(sum(g.area for g in Z) - PREDIO.area) < 1, 'las zonas no cubren el predio'
maq = AQUI / 'maqueta.json'; arb = json.loads(maq.read_text('utf8'))['entorno'].get('arbolesObservados', []) if maq.exists() else []
def geo(p):
    if 'poligono' in p: return Polygon(p['poligono'])
    if 'eje' in p: return LineString(p['eje']).buffer(p.get('ancho', 1) / 2)
    if 'filas' in p and p['tipo'] == 'cajones': return unary_union([LineString([f['a'], f['b']]).buffer(3) for f in p['filas']])
    if 'puntos' in p: return MultiPoint(p['puntos']).buffer(.8)
    return Point(p['p']).buffer(2)
salida = []
nombre = {i[0]: i[1] for i in ident}
for i, g in enumerate(Z, 1):
    ed = [k for k, h in H.items() if h.intersection(g).area > 6]; pz = [p for p in piezas if p['certeza'] != 'decorativo' and not p['id'].startswith('rotulo') and geo(p).intersection(g).area > .5]
    salida.append({'zona': f'Z{i:02d}', 'area': round(g.area), 'centro': r1([(g.centroid.x, g.centroid.y)])[0], 'edificios': ed, 'piezas': [p['id'] for p in pz], 'arboles': sum(g.contains(Point(a[0], a[1])) for a in arb), 'poligono': r1(list(g.exterior.coords)[:-1])})
escribir('zonas-50.json', {'metodo': 'Partición de Voronói con centros equilibrados (Lloyd): 50 celdas contiguas que cubren todo el predio de OSM y no salen de él. Numeradas de norte a sur y, dentro de cada franja, de poniente a oriente.', 'areaPredio': round(PREDIO.area), 'zonas': salida})

# ---------------------------------------------------------------- croquis web
x0, z0, x1, z1 = PREDIO.bounds; s = 2.5; u = lambda pts: [[round((x - x0 + 14) * s), round((z - z0 + 14) * s)] for x, z in pts]
el = []
def pon(i, nom, tipo, pol, det, corto='', altura=0):
    q = Polygon(pol); c = q.representative_point() if not q.contains(q.centroid) else q.centroid
    el.append({'id': i, 'nombre': nom, **({'corto': corto} if corto else {}), 'tipo': tipo, 'altura': altura, 'poligono': u(pol), 'etiqueta': u([(c.x, c.y)])[0], 'detalle': det})
sup = {p['id']: p for p in piezas}
pon('jardin-norte', 'Jardín norte', 'jardin', JN, 'Área verde entre la cafetería, la cancha y Prolongación Agua Caliente.')
pon('jardin-edificio-3', 'Jardín del Edificio 3', 'jardin', J3, 'Jardín con senderos curvos entre el Edificio 2 y el Edificio 3.')
pon('explanada', 'Explanada', 'referencia', EXPL, 'Plaza de adoquín entre Gobierno y el Edificio 2. En ella están el cuadro verde y el pabellón piramidal.', 'EXP')
pon('canchas', 'Multicancha', 'referencia', list(P(W(1539101292)).exterior.coords)[:-1], 'Cancha de usos múltiples de 983 m² según OpenStreetMap, con básquetbol, voleibol y futbol.', 'C')
for i, n, q in (('estacionamiento-poniente', 'Estacionamiento poniente', EST_O), ('estacionamiento-sur', 'Estacionamiento sur', EST_S), ('estacionamiento-norte', 'Estacionamiento norte', EST_N)):
    pon(i, n, 'estacionamiento', q, {'estacionamiento-poniente': 'Junto a Gobierno, con entrada por el acceso vehicular poniente.', 'estacionamiento-sur': 'Detrás del Edificio 1, sobre la calle interior del lindero sur.', 'estacionamiento-norte': 'Junto a la UTE y las Aulas PF, con entrada por el acceso vehicular norte.'}[i], 'E')
detalle = {
    'gobierno': 'Planta baja: sala de exposiciones, auditorio, Protección Civil y consultorio psicológico. Planta alta: Dirección, subdirecciones y departamentos académicos.',
    'edificio-1': 'Planta baja: Gestión Escolar, prácticas profesionales, audiovisuales 1 y 2, sala de exámenes profesionales y sala de maestros. Pisos 1 a 3: academias y aulas 1-101 a 1-311.',
    'edificio-2': 'Planta baja: servicio social, consultorio médico y aulas 2-001 a 2-014. Pisos: laboratorio de cómputo 2-104, Unidad de Informática, lenguas extranjeras, aulas 2-201 a 2-213 y Sección de Posgrado.',
    'edificio-3': 'Aulas 3-001 a 3-006 y área de copiado. Comparte cuerpo con la Biblioteca.',
    'cafeteria': 'Cubierta de hojas plegadas color coral que bajan hasta el terreno.',
    'laboratorios': 'Nivel de canchas: Estructuras, Ciencias de la Tierra y almacén de Topografía. Primer piso: Instalaciones, Materiales, Maquetas y Bioclimática.',
}
for a, b, c, d, n, f in ident:
    pon(a, b, 'edificio', list(H[a].exterior.coords)[:-1], detalle.get(a, f if 'OSM' not in f else 'Construcción de un nivel.'), c, 10 + 6 * n)
b3 = list(H['edificio-3'].exterior.coords)[:-1]; lado = lambda t: [[b3[1][0] + (b3[2][0] - b3[1][0]) * t, b3[1][1] + (b3[2][1] - b3[1][1]) * t], [b3[0][0] + (b3[3][0] - b3[0][0]) * t, b3[0][1] + (b3[3][1] - b3[0][1]) * t]]
q = lado(0.41); pon('biblioteca', 'Biblioteca', 'edificio', [q[0], b3[2], b3[3], q[1]], 'Parte sur del cuerpo del Edificio 3 según el plano oficial. La división es aproximada.', 'BIB', 16)
for i, n, x, z, d in (('acceso-principal', 'Acceso principal', -70.6, -20.2, 'Entrada peatonal por Prolongación Agua Caliente, frente a Gobierno.'), ('puerta-explanada', 'Puerta de la explanada', -3.4, -29.2, 'El plano oficial la rotula «Salida». Está al final del paso a cubierto oriente.'),
                      ('acceso-vehicular-poniente', 'Acceso vehicular poniente', -129, 6.4, 'Entrada al estacionamiento junto a Gobierno.'), ('acceso-vehicular-norte', 'Acceso vehicular norte', 74.6, -104.6, 'Entrada al estacionamiento de la UTE y las Aulas PF.')):
    pon(i, n, 'acceso', [[x - 1.8, z - 1.8], [x + 1.8, z - 1.8], [x + 1.8, z + 1.8], [x - 1.8, z + 1.8]], d, 'A')
M = {'nombre': 'ESIA Tecamachalco', 'titulo': 'Escuela Superior de Ingeniería y Arquitectura, Unidad Tecamachalco', 'descripcion': 'Edificios, laboratorios, explanada, cancha y accesos de la escuela en Naucalpan. El norte queda hacia arriba y las alturas son esquemáticas.',
     'fuente': 'https://www.esiatec.ipn.mx/conocenos/instalaciones.html', 'atribucion': '© colaboradores de OpenStreetMap', 'urlAtribucion': 'https://www.openstreetmap.org/copyright',
     'ancho': round((x1 - x0 + 28) * s), 'alto': round((z1 - z0 + 28) * s), 'contorno': u(list(PREDIO.exterior.coords)[:-1])}
(AQUI / 'mapa.js').write_text('window.MAPA_IPN = {\n' + ''.join(f'  {k}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in M.items()) + '  elementos: [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in el) + '\n  ]\n};\n', 'utf8')
print(f'{len(ident)} construcciones, {len(piezas)} piezas, {len(copas)} copas, {len(el)} elementos del croquis, zonas de {min(z["area"] for z in salida)} a {max(z["area"] for z in salida)} m²')
