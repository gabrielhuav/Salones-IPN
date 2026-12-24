#!/usr/bin/env python3
"""Centro Interdisciplinario de Ciencias de la Salud, Unidad Santo Tomás. Uso: python3 casco-santo-tomas/cics_santo_tomas.py [--copas]"""
from comun import *
E = Escuela('cics-santo-tomas')
E.ajustar([('edificio-e', '226494'), ('edificio-d', '226493'), ('edificio-f', '226492'), ('edificio-g', '226491'), ('edificio-i', '226489'), ('edificio-a', 'dca7c')])
FOTO = 'Fotografías de cics-sto.ipn.mx.'
PIPC = 'Programa interno de protección civil del CICS.'
APROX = 'Fachada aproximada: no hallé foto exterior.'
BL, GUINDA, GRIS = '#efece5', '#7a2f41', '#d2cdc2'
n3 = 'Tres niveles según el programa interno de protección civil.'
ret = lambda f, **k: {'muro': BL, 'marco': GUINDA, 'antepecho': BL, 'banda': GUINDA, 'lados': {'n': 'reticula', 's': 'reticula', 'e': 'ciego', 'o': 'ciego'}, 'remate': GUINDA, 'fuente': f, **k}
E.edificio('edificio-d', ['226493'], 3, n3, ret(FOTO + ' Retícula guinda con muros blancos y la letra D en el testero.'), azotea='#c4bdb1')
E.edificio('edificio-a', E.h('dca7c'), 3, n3, ret('Se supone igual al Edificio D. ' + APROX, lados={'e': 'reticula', 'o': 'corredor', 'n': 'ciego', 's': 'ciego'}, columna=GUINDA), origen=CERTEZAS['microsoft'], azotea='#c4bdb1', nota='Quince aulas.'); E.fuera('dca7c', 'Es el Edificio A (plano/edificio-a).')
E.edificio('edificio-b', E.h('231f6').difference(E.croquis['edificio-a'].buffer(0.2)), 3, n3, {'muro': BL, 'banda': GRIS, 'lados': {'s': 'cinta', 'n': 'cinta', 'todos': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, origen=CERTEZAS['microsoft'], azotea='#c4bdb1'); E.fuera('231f6', 'Es el Edificio B (plano/edificio-b).')
E.edificio('edificio-c', E.p('edificio-c').difference(unary_union([E.croquis['edificio-a'], E.croquis['edificio-b']]).buffer(0.4)), 1, 'Un nivel según el programa interno de protección civil.', {'muro': BL, 'entrepiso': 4.0, 'lados': {'e': 'vidrio', 'todos': 'cinta', 'o': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, azotea='#c9c2b6', nota='Microsoft detecta sólo su extremo sur.')
E.edificio('edificio-e', ['226494'], 3, n3, {'muro': BL, 'banda': GRIS, 'lados': {'s': {'t': 'cinta', 'pb': 'vidrio'}, 'n': 'cinta', 'e': 'cinta', 'o': 'ciego'}, 'remate': GUINDA, 'fuente': PIPC + ' ' + APROX}, azotea='#c4bdb1')
E.edificio('edificio-f', ['226492'], 2, 'Aproximado: sin dato en el programa interno.', {'muro': BL, 'banda': GRIS, 'lados': {'n': 'cinta', 's': 'cinta', 'o': 'cinta', 'e': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, azotea='#c4bdb1')
E.edificio('edificio-g', ['226491'], 2, 'Dos niveles para la Clínica de Optometría; el de Odontología no consta.', {'muro': BL, 'banda': GRIS, 'lados': {'s': {'t': 'cinta', 'pb': 'vidrio'}, 'n': 'cinta', 'o': 'cinta', 'e': 'ciego'}, 'remate': GUINDA, 'fuente': PIPC + ' ' + APROX}, azotea='#c4bdb1')
E.edificio('edificio-h', ['226490'], 2, 'Aproximado: un solo recinto, dibujado con la altura de dos pisos.', {'muro': BL, 'lados': {'todos': 'ciego', 'n': {'t': 'ciego', 'pb': 'vidrio'}}, 'cubierta': {'tipo': 'escalonada', 'n': 1, 'paso': 2.4, 'alto': 1.0}, 'remate': GUINDA, 'fuente': APROX}, azotea='#c9c2b6')
resto = unary_union([E.croquis['edificio-h'], E.croquis['edificio-g']])
bloque = unary_union([E.h('226489'), E.h('b73e9')]).difference(resto.buffer(0.3)).buffer(-0.3, join_style=2).buffer(0.3, join_style=2)
E.edificio('edificio-i', mayor(bloque), 2, 'Aproximado: sin dato en el programa interno.', {'muro': BL, 'banda': GRIS, 'lados': {'n': 'cinta', 's': 'cinta', 'o': {'t': 'cinta', 'pb': 'vidrio'}, 'e': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, origen=CERTEZAS['osm'] + ' El cuerpo que sale al norte es de Microsoft y coincide con el plano oficial.', azotea='#c4bdb1')
E.fuera('226489', 'Unida a su cuerpo norte en plano/edificio-i.'); E.fuera('b73e9', 'Unida al Edificio I en plano/edificio-i.')
masa = lambda: unary_union(list(E.croquis.values()))
E.edificio('edificio-j', E.p('edificio-j').difference(masa().buffer(0.6)), 1, 'Aproximado: sin dato en el programa interno.', {'muro': BL, 'lados': {'o': 'cinta', 'todos': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, azotea='#c4bdb1', nota='Microsoft detecta un cuerpo del mismo tamaño unos 10 m al oriente, sobre el lindero con el Estadio; su lugar exacto queda por confirmar.')
E.edificio('edificio-k', E.p('edificio-k').difference(masa().buffer(0.4)), 1, 'Aproximado: sin dato.', {'muro': GRIS, 'fuente': APROX}, azotea='#bfb8ac')
E.edificio('cuerpo-f-g', E.p('cuerpo-f-g').difference(masa().buffer(0.3)), 1, 'Aproximado: sin dato.', {'muro': GRIS, 'fuente': APROX}, azotea='#bfb8ac')
E.edificio('portico-acceso', E.p('portico-acceso', 0.5).difference(masa().buffer(0.5)), 1, 'Un nivel visible en la foto institucional.', {'muro': GUINDA, 'marco': GUINDA, 'lama': '#e8e4da', 'lados': {'o': 'parteluces', 'e': 'vidrio', 'todos': 'ciego'}, 'remate': '#efece5', 'fuente': FOTO + ' Entrada con las letras IPN, CICS y UST en celosía.'}, azotea='#8d5a66')
for c, dz in (('caseta-gallos', 0), ('caseta-maestros', -5.6)): E.edificio(c, shapely.affinity.translate(E.p(c, None), 0, dz).difference(masa().buffer(0.4)), 1, 'Estimado por su tamaño.', {'muro': BL, 'entrepiso': 2.7, 'lados': {'todos': {'t': 'ventanas', 'vano': 1.8}}, 'remate': GUINDA, 'fuente': APROX}, nota='El ajuste la dejaba fuera del lindero; se corrió 5.6 m al norte.' if dz else None)
for h in ('09fd6', 'cfb2c', '34f76'):
    if any(i.startswith('overture/' + h) for i in E.H): E.fuera(h, 'Está sobre el lindero oriente, hacia el Estadio Casillero Jacinto Licea; el plano del CICS no la dibuja ahí.')

m = masa()
PIT = {e['osm']: Polygon([E.xz(p) for p in e['puntos']]).buffer(0) for e in E.osm['elementos'] if e['etiquetas'].get('leisure') == 'pitch'}
for i, (o, g, d) in enumerate((('way/578595673', PIT['way/578595673'], 'basketball'), ('way/578595672', PIT['way/578595672'], 'basketball')), 1):
    f = f'Cancha de OpenStreetMap ({o}). ' + FOTO + ' Piso verde con líneas de varios deportes.'
    E.superficie(f'cancha-{i}', 'cancha', g, deporte=d, resta=m.buffer(0.3), fuente=f); E.pieza(f'cancha-{i}-piso', 'piso', 'huella', f, poligono=anillo(mayor(g.difference(m.buffer(0.3)))), color='#5f927c', y=0.146, capa='cancha')
    E.lineas(f'cancha{i}', g, 'basketball', f); E.lineas(f'cancha{i}v', mayor(g.buffer(-1.8, join_style=2)), 'volleyball', f, color='#e3c04a', y=0.172); E.excluir.append({'osm': o, 'motivo': f'Dibujada con su piso en plano/cancha-{i}.'})
E.pieza('piso-general', 'piso', 'aproximado', 'El plano oficial no distingue pisos; se dibuja como piso duro.', poligono=anillo(E.predio.buffer(-0.2)), color='#d3ccbf', y=0.045)
# Cajones junto a cada marca «E» del plano: hasta seis, donde quepan sin tocar edificios ni canchas
ocupado = unary_union([m.buffer(0.8), E.croquis['cancha-1'], E.croquis['cancha-2']] + [E.croquis[f'cancha-{i}'].buffer(0.5) for i in (1, 2)]); filas = []; pads = []
u0 = np.subtract(*eje(E.croquis['edificio-d'])[::-1]); u0 = u0 / np.hypot(*u0); v0 = np.array([-u0[1], u0[0]])
for i in range(1, 8):
    c = np.array(E.p(f'estacionamiento-{i}', None).centroid.coords[0]); mejor = None
    for n in (6, 5, 4, 3):
        for u, v in ((u0, v0), (v0, u0)):
            for dx in np.arange(-6, 6.1, 1.5):
                for dz in np.arange(-6, 6.1, 1.5):
                    p = c + u * dx + v * dz; R = Polygon([p - u * n * 1.25 - v * 2.5, p + u * n * 1.25 - v * 2.5, p + u * n * 1.25 + v * 2.5, p - u * n * 1.25 + v * 2.5])
                    if E.predio.buffer(-0.8).contains(R) and not R.intersects(ocupado) and (mejor is None or abs(dx) + abs(dz) < mejor[0]): mejor = (abs(dx) + abs(dz), R, p - u * (n * 1.25 + .02) - v * 2.5, p + u * (n * 1.25 + .02) - v * 2.5)
        if mejor: break
    if mejor: filas.append(dict(a=[r2(k) for k in mejor[2]], b=[r2(k) for k in mejor[3]], hacia=1)); pads.append(mejor[1]); ocupado = unary_union([ocupado, mejor[1]]); E.croquis[f'estacionamiento-{i}'] = mejor[1]
E.pieza('cajones', 'cajones', 'aproximado', CERTEZAS['plano'] + ' El plano marca cada estacionamiento con una letra E, sin contorno; el número de cajones es supuesto.', nombre='Cajones de estacionamiento', filas=filas, semilla=61)
for k, R in enumerate(pads): E.sup[f'estacionamiento-{k + 1}'] = ('plaza', R, 'x')
s = testero(E.croquis['edificio-d'], lambda x, z: x); E.pieza('rotulo-d', 'rotulo', 'foto', FOTO + ' Letra D en el testero.', texto='D', y=8.0, ancho=5.5, color='#741d3c', **s)
s = testero(E.croquis['edificio-a'], lambda x, z: -z); E.pieza('rotulo-a', 'rotulo', 'aproximado', 'Rótulo de orientación.', texto='A', y=8.0, ancho=5, color='#741d3c', **s)
P = E.croquis['portico-acceso']; s = testero(P, lambda x, z: x, 0.9); E.pieza('rotulo-cics', 'rotulo', 'foto', FOTO + ' Letras de la entrada.', texto='CICS UST', y=4.4, ancho=6.5, color='#f3efe6', **s)
ex = unary_union([E.croquis['cancha-1'], E.croquis['cancha-2']]).buffer(3).convex_hull.difference(m.buffer(0.8)).intersection(E.predio.buffer(-1))
E.pieza('personas-explanada', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(mayor(ex)), cuantas=36, semilla=62)
E.barda = {'alto': 2.6, 'reja': {'color': GUINDA, 'murete': 0.7}, 'supuesto': 'Reja sobre murete, aproximada: sigue el contorno y se abre donde un camino de OSM o un acceso del plano lo cruzan.'}
E.guardar('Croquis oficial del CICS Unidad Santo Tomás y su programa interno de protección civil, ajustados a las huellas de OpenStreetMap. Las letras son las del plano.', arriates=True, extra_duras=pads,
          croquis={'cenlex-01': 'quitar', 'cenlex-02': 'quitar', 'cenlex': 'quitar'},
          fuentes={'intro': 'Centro Interdisciplinario de Ciencias de la Salud del IPN, Unidad Santo Tomás, en Avenida de los Maestros y Calzada de los Gallos, Ciudad de México.',
                   'fuentes': [('Croquis y zonificación del CICS', E.trazo['fuente'], 'Plano con letras de edificios, niveles y usos'), ('Manual de nuevo ingreso 2027-1', 'https://www.cics-sto.ipn.mx/assets/files/cicssto/docs/estudiantes/se/manual-nuevo-ingreso-2027-1.pdf', 'Servicios del Edificio de Gobierno por piso'), ('Memoria documental 2013 a 2018 del POI-IPN', 'https://www.poi.ipn.mx/assets/files/poi/docs/Memorias/memoria-documental-2013-2018.pdf', 'Edificio de aulas de 2016')],
                   'aproximado': ['**Contorno norte.** OSM deja fuera los edificios A, B y C; ese tramo sale del plano.', '**Niveles** de F, H, I, J y K: ninguna fuente los da.', '**Edificio J.** Su lugar exacto junto al lindero oriente queda por confirmar.', '**Jardines.** El plano no los pinta; se supone suelo verde donde hay árboles.', '**Fachadas**, salvo la del Edificio D y la del pórtico.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
                   'limites': ['El CENLEX es un vecino y no se dibuja.']})
