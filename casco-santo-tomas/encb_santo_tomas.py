#!/usr/bin/env python3
"""Escuela Nacional de Ciencias Biológicas, Unidad Santo Tomás. Uso: python3 casco-santo-tomas/encb_santo_tomas.py [--copas]
Después: node campus-encb-santo-tomas/detalle-50-zonas.mjs, que añade la estructura blanca, la entrada y los techos."""
from comun import *
E = Escuela('encb-santo-tomas')
E.ajustar([('edificio-15', '412327'), ('edificio-9', '412328'), ('edificio-40', '516749'), ('edificio-41', '516747'), ('edificio-26+edificio-27', '226508'), ('edificio-19', '226506'), ('edificio-37', '516734'), ('edificio-29+edificio-28', '179906'), ('edificio-50', '696516')])
PATIO, CORAL = 'Muros claros con remates color coral, vistos en fotos del patio. Reparto de ventanas aproximado.', '#b5573c'
PL = 'Plano oficial ENCB Santo Tomás.'
APROX = 'Fachada aproximada: no hallé foto exterior.'
SIN = 'Aproximado: ninguna fuente consultada da sus niveles.'
TAM = 'Estimado por su tamaño.'
MEDIO = 'El plano oficial y OSM difieren aquí unos metros; manda la huella de OSM.'
BL, GR, VERDE, GUINDA, CONC = '#ece8de', '#d8d3c7', '#5e7a68', '#7a2f41', '#cbc6ba'
corta = lambda g, q: mayor(g.intersection(Polygon(q)))
def fach(largo='ns', tipo='cinta', pb=None, **k):
    """Fachada genérica: ventanas en los lados largos y testeros ciegos."""
    l = {'t': tipo, 'pb': pb} if pb else tipo
    return {'muro': BL, 'banda': GR, 'lados': {**{c: 'ciego' for c in 'nseo'}, **{c: l for c in largo}}, 'remate': '#b9b2a4', 'fuente': APROX, **k}
chico = lambda **k: {'muro': GR, 'entrepiso': 3.0, 'lados': {'todos': 'ciego'}, 'fuente': APROX, **k}
vivero = lambda tipo='boveda': {'muro': '#dfe8e3', 'entrepiso': 3.2, 'vidrio': '#b9d3cb', 'marco': '#e8ebe8', 'lados': {'todos': 'vidrio'}, 'cubierta': {'tipo': tipo, 'alto': 1.2, 'vuelo': 0.1, 'color': '#d3e2dc'}, 'fuente': 'Invernadero en el plano oficial. Forma aproximada.'}
abierto = lambda alto=3.2: {'entrepiso': alto, 'abierto': {'cada': 4, 'seccion': 0.18, 'color': '#8d9296'}, 'cubierta': {'tipo': 'lamina', 'alto': 0.6, 'vuelo': 0.3, 'color': '#b9bfc0'}, 'fuente': 'OSM lo marca como cobertizo (building=shelter). Forma aproximada.'}

# --- conjunto principal: el cuerpo de Gobierno y sus alas
G, C = E.h('978950'), E.h('17508554')
nivel1 = 'Aproximado: se iguala con los edificios 4 y 6, donde la leyenda cita un segundo piso.'
E.edificio('edificio-7', corta(G, [(-140, 40), (-107.4, 40), (-109.6, 90), (-140, 90)]), 3, nivel1, fach(remate=GUINDA), origen=CERTEZAS['osm'] + ' OSM traza 7, 1 y el cuerpo siguiente en una sola huella; el corte sale del plano.', azotea='#8f5247')
E.edificio('edificio-1', corta(G, [(-107.4, 40), (-63.6, 40), (-65.6, 90), (-109.6, 90)]), 3, nivel1, fach(tipo='reticula', pb='vidrio', marco='#dcd7cb', remate=GUINDA), origen=CERTEZAS['osm'] + ' El corte con sus vecinos sale del plano.', azotea='#8f5247')
E.edificio('cuerpo-1-9', corta(G, [(-63.6, 40), (-30, 40), (-30, 90), (-65.6, 90)]), 3, nivel1, fach(remate=GUINDA), origen=CERTEZAS['osm'] + ' El corte sale del plano.', azotea='#8f5247')
E.edificio('edificio-4', corta(C, [(-102.1, 20), (-88, 20), (-88, 70), (-107, 70), (-103.4, 36.2)]), 3, E.T['edificio-4']['fuenteNiveles'], fach('eo', remate=CORAL, fuente=PATIO), origen=CERTEZAS['osm'] + ' OSM llama Edificio Común al conjunto 4, 6 y 14.', azotea='#8f5247')
E.edificio('edificio-6', corta(C, [(-77.05, 56.04), (-74.76, 40), (-60, 40), (-60, 70), (-78.2, 70)]), 3, E.T['edificio-6']['fuenteNiveles'], fach('eo', remate=CORAL, fuente=PATIO), origen=CERTEZAS['osm'] + ' OSM llama Edificio Común al conjunto 4, 6 y 14.', azotea='#8f5247')
E.edificio('edificio-14', corta(C, [(-130, 10), (-102.1, 10), (-102.1, 30.65), (-103.4, 36.3), (-130, 36.3)]), 2, SIN, fach(remate=CORAL, fuente=PATIO), origen=CERTEZAS['osm'] + ' OSM llama Edificio Común al conjunto 4, 6 y 14.', azotea='#8f5247')
E.edificio('muro-escalada', ['945095'], 3, 'Aproximado: altura supuesta para un muro de escalada.', chico(muro='#9a8f7e', fuente='OSM lo llama Muro de Escalada. Forma aproximada.'), nombre='Muro de escalada', corto='')
E.fuera('17508554', 'Repartida en los edificios 4, 6 y 14 con el plano oficial.'); E.fuera('978950', 'Repartida en los edificios 7, 1 y el cuerpo 1-9 con el plano oficial.')
E.edificio('edificio-9', ['412328'], 3, 'Aproximado: el plano cita sótano, sin decir cuántos pisos.', fach('eo', remate=GUINDA), azotea='#8f5247', nota='El sótano no se dibuja.')
E.edificio('edificio-15', ['412327'], 3, SIN, fach('eo', 'reticula', marco='#d6d0c4', remate=GUINDA), azotea='#8f5247', nota='OSM lo llama Histología.')
E.edificio('edificio-12', ['412331', '412332'], 2, SIN, fach(remate=CORAL, fuente=PATIO), azotea='#8f5247', nota=MEDIO)
base = unary_union([E.croquis['edificio-12'], E.h('db47a')]).buffer(0.15)
for k in range(1, 5): E.edificio(f'edificio-13-{k}', E.p(f'edificio-13-{k}').difference(base).buffer(-0.1).buffer(0.1), 1, TAM, chico(lados={'e': 'ventanas', 'o': 'ventanas', 'n': 'ciego', 's': 'ciego'}, cubierta={'tipo': 'dosaguas', 'alto': 0.7, 'vuelo': 0.2, 'color': '#c9ccca'}), nota='El plano dibuja cuatro naves en peine al norte del edificio 12; se recortan donde OSM ya pone el 12.')
E.edificio('edificio-5', ['412320'], 1, TAM, chico(lados={'todos': 'vidrio'}, remate=GUINDA), azotea='#7d4238', nota="OSM lo llama Olga's food.")
E.edificio('escalera-caracol', ['647314'], 3, 'Aproximado: se iguala con el edificio 4.', {'muro': CONC, 'lados': {'todos': 'parteluces'}, 'lama': '#e4e0d6', 'fuente': 'La leyenda del plano cita la escalera de caracol del edificio 4; OSM traza un cuerpo circular en ese lugar.'}, nombre='Escalera de caracol del edificio 4', corto='')
E.edificio('cuerpo-circular', ['696515'], 3, 'Aproximado: se iguala con el edificio 6.', {'muro': CONC, 'lados': {'todos': 'parteluces'}, 'lama': '#e4e0d6', 'fuente': 'Cuerpo circular de OSM entre los edificios 1 y 6. Forma aproximada.'}, nombre='Cuerpo circular junto al edificio 6', corto='', nota='Uso por confirmar.')
# --- norte del conjunto
V = E.h('226508'); B = E.h('179906')
E.edificio('edificio-26', corta(V, [(-70, -40), (-40.4, -40), (-43.6, 10), (-70, 10)]), 2, SIN, fach(), origen=CERTEZAS['osm'] + ' OSM traza 26 y 27 juntos; el corte sale del plano.', azotea='#8b4a40')
E.edificio('edificio-27', corta(V, [(-40.4, -40), (0, -40), (0, 10), (-43.6, 10)]), 2, SIN, fach(pb='vidrio'), origen=CERTEZAS['osm'] + ' OSM traza 26 y 27 juntos; el corte sale del plano.', azotea='#8b4a40', nota='OSM lo llama Laboratorio Nacional de Vacunología y Virus Tropicales.')
E.fuera('226508', 'Repartida en los edificios 26 y 27 con el plano oficial.')
E.edificio('edificio-28', corta(B, [(-20, -40), (11.6, -40), (6.2, 12), (-20, 12)]), 2, SIN, fach(), origen=CERTEZAS['osm'] + ' OSM traza 28 y 29 juntos; el corte sale del plano.', azotea='#8b4a40')
E.edificio('edificio-29', corta(B, [(11.6, -40), (40, -40), (40, 14), (6.2, 14)]), 2, SIN, fach('nse'), origen=CERTEZAS['osm'] + ' OSM traza 28 y 29 juntos y los llama Bioterio; el corte sale del plano.', azotea='#8b4a40')
E.fuera('179906', 'Repartida en los edificios 28 y 29 con el plano oficial.')
E.edificio('gimnasio', ['444931'], 1, TAM, chico(muro='#e2ddd2', entrepiso=4.2, lados={'n': 'cinta', 'todos': 'ciego'}, cubierta={'tipo': 'lamina', 'alto': 0.8, 'vuelo': 0.2, 'color': '#8b4a40'}), nombre='Gimnasio de la ENCB', corto='Gym', nota='No aparece en el plano oficial; sale de OSM (Gym ENCB).', azotea='#8b4a40')
E.edificio('anexo-gimnasio', ['444932'], 1, TAM, chico(), nombre='Anexo del gimnasio', corto='', nota='No aparece en el plano oficial; uso por confirmar.', azotea='#8b4a40')
E.edificio('edificio-32', ['226507'], 2, SIN, fach('nseo'), azotea='#9c675b', incluye=['edificio-32-2'], nota='OSM lo llama Flecha y lo traza en una sola huella con su cuerpo triangular.')
E.edificio('edificio-37', ['516734'], 2, 'Planta baja y primer piso en la leyenda.', fach('nseo', pb='vidrio', remate=GUINDA), azotea='#8b4a40')
E.edificio('cobertizo-37', ['444934'], 1, 'Cubierta ligera.', abierto(), nombre='Paso cubierto de la Biblioteca', corto='')
E.edificio('edificio-36', ['945096'], 1, TAM, chico(entrepiso=4.4, lados={'s': 'ventanas', 'todos': 'ciego'}, cubierta={'tipo': 'lamina', 'alto': 1.0, 'vuelo': 0.2, 'color': '#93503f'}), nota='Se reconoce por su lugar en el plano.', azotea='#93503f')
E.edificio('cobertizo-36', ['142043'], 1, 'Cubierta ligera.', abierto(4), nombre='Cobertizo entre Calderas y Biblioteca', corto='', nota='Sale de OSM; uso por confirmar.')
# --- lindero norponiente: el plano queda unos metros afuera del contorno de OSM
corre = lambda i, dx, dz: shapely.affinity.translate(E.p(i, None), dx, dz).intersection(E.predio.buffer(-0.4))
CO = ' El ajuste la dejaba sobre el lindero; se corrió {:.0f} m hacia adentro.'
for i, dx, dz in (('edificio-20', 5.5, 9.5), ('edificio-21', 4.0, 5.4), ('edificio-22', 4.0, 5.4), ('edificio-23', 4.0, 5.4), ('edificio-34', 3.4, 5), ('edificio-35', 3.4, 5.4)): E.edificio(i, mayor(corre(i, dx, dz)), 1, TAM, chico(), nota=CO.format(math.hypot(dx, dz)).strip(), azotea='#bdb6aa')
E.edificio('edificio-33', E.h('bd516'), 1, TAM, chico(), origen=CERTEZAS['google'], azotea='#b7b0a4'); E.fuera('bd516', 'Es el Incinerador (plano/edificio-33).')
E.fuera('0ca4f', 'Franja sobre el lindero donde el plano dibuja 21, 22 y 23 por separado.')
cis = E.h('412309'); E.edificio('edificio-24', mayor(corre('edificio-24', -6, -1).difference(unary_union([cis.buffer(1.2)] + [E.croquis[f'edificio-{k}'].buffer(0.6) for k in (21, 22, 23)]))), 1, TAM, chico(), nota='Se corrió 6 m para acompañar a la cisterna que traza OSM.')
E.edificio('edificio-25', ['412309'], 1, 'Tanque a nivel de piso; altura estimada.', {'muro': CONC, 'entrepiso': 1.4, 'lados': {'todos': 'ciego'}, 'fuente': 'Tanque circular en el plano oficial y en OSM.'}, azotea='#a9b5b8')
E.edificio('edificio-30', E.p('edificio-30'), 1, TAM, chico(lados={'e': 'ventanas', 'o': 'ventanas', 'todos': 'ciego'}), azotea='#bdb6aa'); E.edificio('edificio-31', E.p('edificio-31'), 1, TAM, chico(entrepiso=2.4), azotea='#a9a498'); E.edificio('edificio-39', E.p('edificio-39', 0.8), 1, TAM, chico(), azotea='#b7b0a4')
E.edificio('edificio-10', ['945097'], 1, SIN, fach('nseo'), azotea='#c0b9ad'); E.edificio('edificio-11', ['516733'], 2, SIN, fach('nseo'), azotea='#95513f', nota=MEDIO)
# --- poniente
E.edificio('edificio-19', ['226506'], 2, SIN, fach('nseo'), azotea='#c4bdb1', nota='OSM lo llama Enfermería.'); E.edificio('edificio-18', ['945094'], 1, TAM, chico(lados={'todos': 'ventanas'}), azotea='#c0b9ad', nota=MEDIO)
E.edificio('edificio-16', ['235720'], 1, SIN, fach('nseo'), azotea='#bdb6aa'); E.edificio('edificio-17', mayor(corre('edificio-17', 4, 3).difference(E.croquis['edificio-16'].buffer(0.6))), 1, TAM, chico(), nota=CO.format(5).strip())
E.fuera('647306', 'Aula de Montañismo: OSM la traza dentro del edificio 15; se señala con su muro.')
E.edificio('mini-muro', E.h('647307').difference(E.croquis['edificio-15'].buffer(0.05)), 1, TAM, chico(muro='#9a8f7e', entrepiso=3.6, fuente='OSM lo llama Mini muro de Escalada. Forma aproximada.'), nombre='Mini muro de escalada', corto='', origen=CERTEZAS['osm']); E.fuera('647307', 'Recortada contra el edificio 15 en plano/mini-muro.')
for i in ('edificio-2', 'edificio-3'): E.edificio(i, E.p(i, 0.6), 1, TAM, chico(lados={'todos': 'ventanas'}, remate=GUINDA), azotea='#c0b9ad')
# --- área anexa
E.edificio('edificio-40', ['516749'], 2, SIN, fach('nseo', remate=GUINDA), azotea='#9f877b'); E.edificio('edificio-41', ['516747'], 2, SIN, fach('nseo', remate=GUINDA), azotea='#9f877b')
E.edificio('edificio-50', ['696516', '226512'], 2, SIN, fach('nseo', pb='vidrio'), azotea='#e8e5dd'); E.edificio('edificio-52', ['516737'], 2, SIN, fach('nseo', remate=GUINDA), azotea='#a08a7c', nota=MEDIO)
for k, c in ((1, '142040'), (2, '142041')): E.edificio(f'cobertizo-52-{k}', [c], 1, 'Cubierta ligera.', abierto(), nombre=f'Cobertizo {k} de Bioquímica', corto='', nota='Sale de OSM; uso por confirmar.')
E.edificio('edificio-48', ['516742'], 1, SIN, fach('nseo'), azotea='#c0b9ad'); E.edificio('edificio-49', ['945101'], 1, SIN, fach('nseo'), azotea='#c4bdb1')
E.edificio('edificio-44', ['945100'], 1, TAM, vivero('dientes'), nota='OSM lo llama Botánica.')
E.edificio('edificio-42-1', ['945102'], 1, 'Cubierta ligera.', abierto(), incluye=['edificio-42-2'], nota='El plano pone aquí dos invernaderos chicos; OSM traza un solo cobertizo, Rincón Brujo. Falta confirmar qué queda en sitio.')
an = unary_union([E.croquis[f'edificio-{k}'] for k in (40, 41, 48)]).buffer(0.6)
for i in ('edificio-43-1', 'edificio-43-2', 'edificio-45', 'edificio-46', 'edificio-47'): g = mayor(E.p(i).difference(an)); E.edificio(i, g, 1, TAM, chico(entrepiso=2.8) if i.endswith('47') else vivero())
E.edificio('edificio-51', mayor(corre('edificio-51', 6, -4.5)), 1, TAM, chico(), nota='Se corrió 7 m con el edificio 50, que en OSM está más al norte.', azotea='#b7b0a4')
E.omitidos = [{'id': 'edificio-32-2', 'motivo': 'Va en la misma huella de OSM que el edificio 32.'}, {'id': 'edificio-42-2', 'motivo': 'Va en el cobertizo que OSM traza ahí.'}]

m = unary_union(list(E.croquis.values())); cam = unary_union([LineString([E.xz(p) for p in e['puntos']]).buffer(3.4 if e['etiquetas']['highway'] == 'service' else 1.3) for e in E.osm['elementos'] if 'highway' in e['etiquetas']])
cuello = Polygon([(33.04, 22.75), (40.9, 14.27), (55.87, 15.16), (55.53, 22.2)]).buffer(0.05)
for k, g in enumerate(partes(E.predio.buffer(-0.2).difference(cuello))): E.pieza('piso-general' if not k else f'piso-general-{k + 1}-piso', 'piso', 'aproximado', 'El plano oficial no distingue pisos; se dibuja como piso duro.', poligono=anillo(g), color='#d3ccbf', y=0.045)
# estacionamientos
filas, pads = E.cajones_junto([f'estacionamiento-{i}' for i in range(1, 9)], unary_union([m.buffer(0.9), cam, cuello]), (85, 12.9), ns=(10, 8, 6, 4), radio=16.5)
E.pieza('cajones', 'cajones', 'aproximado', PL + ' Marca cada estacionamiento con una letra E, sin contorno; el lugar exacto y el número de cajones son supuestos.', nombre='Cajones de estacionamiento', filas=filas, semilla=81)
# sombrillas: nueve huellas de OSM en el patio 8 y cuatro áreas del plano
def sombrilla(k, x, z, cert, f):
    E.pieza(f'sombrilla-{k}', 'volumen', cert, f, p=[x, z], medidas=[0.09, 0.09, 2.35], giro=0.4, color='#d9d9d6'); E.pieza(f'sombrilla-{k}-lona', 'volumen', cert, f, p=[x, z], medidas=[2.3, 2.3, 0.14], base=2.3, giro=0.4, color='#4f7fa6'); E.pieza(f'sombrilla-{k}-mesa', 'volumen', 'aproximado', f, p=[x, z], medidas=[1.0, 1.0, 0.74], giro=0.4, color='#c9c4b8')
n = 0
for c in range(647315, 647324):
    q = E.h(str(c)).centroid; n += 1; sombrilla(n, q.x, q.y, 'huella', 'Sombrilla trazada en OSM (building=shelter) en el patio 8.'); E.fuera(str(c), 'Sombrilla del patio 8, dibujada como pieza.')
puntos = []
for k in range(1, 5):
    c = E.p(f'sombrillas-{k}', None).centroid
    for t in range(0, 360, 20):
        for r in (3.2, 6.2):
            q = Point(c.x + r * math.cos(math.radians(t)), c.y + r * math.sin(math.radians(t)))
            if sum(p[2] == k for p in puntos) < 5 and E.predio.buffer(-2).contains(q) and q.distance(unary_union([m, cam] + pads)) > 1.8 and all(q.distance(Point(p[:2])) > 3.4 for p in puntos): puntos.append((q.x, q.y, k))
for x, z, k in puntos: n += 1; sombrilla(n, x, z, 'plano', PL + f' Área recreativa con sombrillas {k}. Número y lugar aproximados.')
patio = E.p('edificio-8').difference(m.buffer(0.8)); E.superficie('edificio-8', 'plaza', patio, fuente=CERTEZAS['plano'])
for k in range(1, 5):
    s = [Point(p[:2]).buffer(2.4) for p in puntos if p[2] == k]
    if s: E.superficie(f'sombrillas-{k}', 'plaza', unary_union(s).convex_hull, resta=unary_union([m.buffer(0.5)] + pads), fuente=CERTEZAS['plano'])
# puente peatonal: tablero y escaleras entre los puntos que traza OSM
f = 'Puente peatonal del plano oficial. OSM traza su paso y sus dos escaleras (way/1189246437, 1189246436 y 1189246434). Altura y barandal aproximados.'
def tramo(id, a, b, ancho, base, alto, color, lado=0, **k):
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.hypot(*d); w = np.array([-d[1], d[0]]) / L; c = (a + b) / 2 + w * lado
    E.pieza(id, 'volumen', 'huella', f, p=[r2(c[0]), r2(c[1])], medidas=[r2(L), ancho, alto], base=r2(base), giro=r2(math.atan2(d[1], d[0])), color=color, **k)
P0, P1 = (32.6, 16.2), (59.2, 19.0); H = 5.2
tramo('puente', P0, P1, 2.6, H - 0.35, 0.35, '#bdb9ae', nombre='Puente peatonal sobre Plan de Ayala')
for l, s in (('n', -1.25), ('s', 1.25)): tramo(f'puente-baranda-{l}', P0, P1, 0.08, H, 1.15, VERDE, s)
for a, b, i in (((19.4, 18.0), P0, 'poniente'), ((66.4, 20.4), P1, 'oriente')):
    a, b = np.array(a), np.array(b); N = 16
    for k in range(N): tramo(f'puente-escalera-{i}-{k + 1}', a + (b - a) * k / N, a + (b - a) * (k + 1) / N, 2.2, max(0, H * (k + 1) / N - 0.5), min(0.5, H * (k + 1) / N), '#c9c4b8')
for k, t in enumerate((0.03, 0.97)): p = np.array(P0) + (np.array(P1) - P0) * t; E.pieza(f'puente-apoyo-{k + 1}', 'volumen', 'aproximado', f, p=[p[0], p[1]], medidas=[0.5, 1.8, H - 0.35], giro=0.1, color=CONC)
for w in ('way/1189246434', 'way/1189246436', 'way/1189246437'): E.excluir.append({'osm': w, 'motivo': 'Es el puente peatonal; va elevado como pieza propia.'})
E.croquis['puente-peatonal'] = LineString([(19.4, 18.0), P0, P1, (66.4, 20.4)]).buffer(1.4, cap_style=2)
E.croquis['puerta-7'] = Polygon([(37, 9.6), (41, 10.6), (40, 14), (36, 13)])
E.pieza('rotulo-encb', 'rotulo', 'aproximado', 'Rótulo de orientación; no reproduce emblemas.', texto='ENCB', y=8.2, ancho=8, color='#741d3c', **testero(E.croquis['edificio-15'], lambda x, z: -z))
for i, k in (('edificio-37', '37'), ('edificio-40', '40'), ('edificio-41', '41'), ('edificio-50', '50'), ('edificio-52', '52'), ('edificio-9', '9')):
    s = testero(E.croquis[i], lambda x, z: -z); E.pieza(f'rotulo-{k}', 'rotulo', 'aproximado', 'Rótulo de orientación con el número del plano.', texto=k, y=E.edificios[[e['id'] for e in E.edificios].index(i)]['pisos'] * 3.4 + 0.1, ancho=4, color='#741d3c', **s)
E.pieza('personas-patio-8', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(mayor(patio)), cuantas=30, semilla=82)
E.pieza('personas-entrada', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(LineString([(-84, 82), (-89, 114)]).buffer(1.8)), cuantas=16, semilla=83)
E.pieza('personas-anexa', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(LineString([(80, 21), (134, 28)]).buffer(1.6)), cuantas=16, semilla=84)
E.barda = {'alto': 2.6, 'reja': {'color': '#4c5a50', 'murete': 0.7}, 'abiertas': [[33.2, 12, 55.7, 25]], 'supuesto': 'Reja sobre murete, aproximada: sigue el contorno de OSM, se abre donde un camino lo cruza y no pasa sobre Plan de Ayala, bajo el puente peatonal.'}
E.guardar('Plano oficial ENCB Santo Tomás, ajustado a las huellas de OpenStreetMap. Los números son los del plano.', croquis={'estacionamiento-6': 'quitar'}, arriates=True, extra_duras=pads + [cuello, E.croquis['puente-peatonal'].buffer(0.5)], abiertas=('cobertizo-52-1', 'cobertizo-52-2', 'cobertizo-36', 'cobertizo-37'),
          fuentes={'intro': 'Escuela Nacional de Ciencias Biológicas del IPN, Unidad Lázaro Cárdenas, en Prolongación de Carpio y Plan de Ayala, Casco de Santo Tomás, Ciudad de México. Son dos manzanas unidas por un puente peatonal.',
                   'fuentes': [('Plano ENCB Santo Tomás', E.trazo['fuente'], 'Números, nombres y servicios de cada edificio')],
                   'aproximado': ['**Niveles.** Sólo constan los de los edificios 4, 6 y 37. Los demás son una estimación y falta verlos en sitio.', '**Fachadas.** No hallé fotografías exteriores utilizables: todas son genéricas.', '**Construcciones chicas** (2, 3, 13, 17, 20 a 24, 30, 31, 34, 35, 39, 43, 45, 46, 47 y 51): su huella sale del plano, con un error medio de 3 m. Algunas se corrieron para no quedar fuera del lindero.', '**Estacionamientos y sombrillas del plano.** El plano sólo pone una marca; el acomodo es supuesto. La marca 6 no se dibuja, porque cae sobre la huella del edificio 52.', '**Jardines.** El plano no los pinta; se supone suelo verde donde hay árboles.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
                   'limites': ['La leyenda deja en blanco los números 27 y 28.', 'Los sótanos que cita el plano no se dibujan.', 'Las construcciones que sólo detectan Google o Microsoft quedan sin identificar.']})
