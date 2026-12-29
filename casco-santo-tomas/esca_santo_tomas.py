#!/usr/bin/env python3
"""Escuela Superior de Comercio y Administración, Unidad Santo Tomás. Uso: python3 casco-santo-tomas/esca_santo_tomas.py [--copas]
Después: node campus-esca-santo-tomas/detalle-50-zonas.mjs, que añade fachada, torres de escalera y entrada."""
from comun import *
E = Escuela('esca-santo-tomas')
E.ajustar([('edificio-e', '595674'), ('edificio-d', '226525'), ('edificio-b', '226520'), ('edificio-a', '226522'), ('edificio-c', '226523+226521'), ('edificio-f', '226517'), ('edificio-g', '226524'), ('auditorio', '226519'), ('biblioteca', '226518'), ('edificio-h', '516739')])
LAM = 'Lámina en perspectiva de escasto.ipn.mx (Conócenos, Instalaciones).'
DIR = 'Directorio de instalaciones de la ESCA Santo Tomás.'
APROX = 'Fachada aproximada: no hallé foto exterior.'
ENTRE = 'La lámina oficial está en perspectiva y sin escala: su orden entre los edificios es el de la lámina y la medida es aproximada.'
BL, GUINDA, CONC, OSC = '#efece5', '#7a2f41', '#cbc6ba', '#4b4a4c'
n4, n3 = 'Planta baja y tres pisos. ' + DIR, 'Planta baja y dos pisos. ' + DIR
largos = lambda e, o=None, **k: {'e': e, 'o': o or e, 'n': 'ciego', 's': 'ciego', **k}

E.edificio('edificio-a', ['226522'], 3, n3, {'muro': '#d9d4c9', 'lama': OSC, 'banda': OSC, 'marco': OSC, 'columna': GUINDA, 'lados': largos('parteluces', 'corredor'), 'remate': '#3f3e40', 'fuente': LAM + ' Fachada oscura de parteluces horizontales. Pasillo abierto al poniente, visto en satélite.'}, azotea='#b39d8c')
E.edificio('edificio-b', ['226520'], 3, n3, {'muro': BL, 'banda': BL, 'columna': GUINDA, 'lados': largos('reticula', 'corredor'), 'remate': GUINDA, 'fuente': LAM + ' Pasillos abiertos con barandal blanco y columnas guinda. El pasillo da al poniente, visto en satélite.'}, azotea='#b39d8c')
E.edificio('edificio-c', ['226523', '226521'], 3, n3, {'muro': CONC, 'banda': '#dcd8cd', 'lados': {'s': {'t': 'cinta', 'pb': 'vidrio'}, 'todos': 'cinta', 'o': 'ciego'}, 'remate': '#aaa598', 'fuente': LAM + ' Frente largo que remata en curva al oriente.'}, azotea='#ad968a', nota='OSM la traza en dos huellas: el frente recto y la curva que se une con A y B.')
E.edificio('edificio-d', ['226525'], 4, n4, {'muro': BL, 'banda': '#d8d3c8', 'lados': largos('cinta'), 'remate': GUINDA, 'fuente': LAM + ' Ventanas corridas entre franjas claras.'}, azotea='#94554a')
E.edificio('edificio-e', ['595674'], 4, n4, {'muro': BL, 'banda': '#d8d3c8', 'lados': {'s': {'t': 'cinta', 'pb': 'vidrio'}, 'n': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'remate': GUINDA, 'fuente': LAM + ' Cubo de escalera saliente al frente.'}, azotea='#94554a')
E.edificio('edificio-f', ['226517'], 3, n3, {'muro': '#e4dfd4', 'banda': '#d3cdc1', 'lados': largos('cinta'), 'remate': '#bbb3a5', 'fuente': LAM + ' Muros claros y ventanas corridas.'}, azotea='#94554a')
E.edificio('edificio-g', ['226524'], 4, n4, {'muro': '#e4dfd4', 'banda': GUINDA, 'lados': largos({'t': 'cinta', 'pb': 'vidrio'}, 'cinta'), 'remate': GUINDA, 'fuente': APROX}, azotea='#b39f8c')
E.edificio('edificio-h', ['516739'], 4, n4, {'muro': '#e9e5dc', 'banda': '#d8d3c8', 'marco': GUINDA, 'lados': {'e': {'t': 'cinta', 'pb': 'vidrio'}, 'n': 'cinta', 's': 'cinta', 'o': 'ciego'}, 'remate': '#cfc8ba', 'fuente': LAM + ' Fachada clara con pórtico guinda.'}, azotea='#80625a')
E.edificio('auditorio', ['226519'], 2, 'Altura dibujada en la lámina; por confirmar.', {'muro': '#dcd7cc', 'lados': {'todos': 'ciego', 's': {'t': 'ciego', 'pb': 'vidrio'}}, 'cubierta': {'tipo': 'escalonada', 'n': 2, 'paso': 3.0, 'alto': 2.2}, 'remate': '#935a4b', 'fuente': LAM + ' Vestíbulo acristalado hacia el Edificio C. La cubierta es aproximada.'}, azotea='#b39c8d')
E.edificio('biblioteca', ['226518'], 1, 'Un nivel dibujado en la lámina.', {'muro': BL, 'entrepiso': 4.4, 'lados': {'n': 'ventanas', 's': 'vidrio', 'e': 'vidrio', 'o': 'ventanas'}, 'remate': GUINDA, 'fuente': 'Un nivel en la lámina. ' + APROX}, azotea='#9c5a47')
E.edificio('cuerpo-patio', E.h('68b0c'), 3, 'La lámina dibuja un nivel, pero el satélite muestra una torre de escalera a la altura del edificio. Por confirmar.', {'muro': CONC, 'lados': {'todos': 'ventanas'}, 'fuente': APROX}, origen=CERTEZAS['microsoft'], azotea='#935a4b'); E.fuera('68b0c', 'Es el cuerpo bajo del patio D y B (plano/cuerpo-patio).')
E.edificio('cuerpo-b-a', E.h('bec84'), 3, 'La lámina dibuja un nivel, pero el satélite muestra una torre de escalera a la altura del edificio. Por confirmar.', {'muro': CONC, 'lados': {'todos': 'ventanas'}, 'fuente': APROX}, origen=CERTEZAS['microsoft'], azotea='#935a4b'); E.fuera('bec84', 'Es el cuerpo entre A y B (plano/cuerpo-b-a).')
# Base inclinada del conjunto: u va de poniente a oriente y v de norte a sur, como las huellas
ang = math.atan2(26, 204); u, v = np.array([math.cos(ang), math.sin(ang)]), np.array([-math.sin(ang), math.cos(ang)])
caja = lambda x, z, a, b: Polygon([tuple(np.array([x, z]) + u * i * a / 2 + v * j * b / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
cd = caja(-6.2, -50.5, 6, 15).difference(E.croquis['edificio-d'].buffer(0.02))
E.edificio('cuerpo-d', cd, 1, 'Un nivel dibujado en la lámina.', {'muro': CONC, 'lados': {'todos': 'cinta', 'e': 'ciego'}, 'fuente': APROX}, origen=ENTRE, azotea='#935a4b')
for k, x, z, dx, dz in ((1, -86, 69, 5.5, 3), (2, -50, 80, 4.5, 3), (3, 0, 86.4, 4, 3), (4, 11, 87.8, 4, 3)):
    E.edificio(f'caseta-{k}', caja(x, z, dx, dz), 1, 'Un nivel dibujado en la lámina.', {'muro': BL, 'entrepiso': 2.7, 'lados': {'todos': {'t': 'ventanas', 'vano': 1.8}}, 'remate': GUINDA, 'fuente': APROX}, origen=ENTRE + ' Se pone junto al acceso que traza OSM.')
E.croquis['acceso-carpio'] = caja(4.8, 89.5, 5, 2.5); E.croquis['acceso-poniente'] = caja(-81.5, 78.5, 5, 2.5)

masa = unary_union(list(E.croquis.values())); cancha = Polygon([E.xz(p) for e in E.osm['elementos'] if e['osm'] == 'way/1189235721' for p in e['puntos']])
f = 'Cancha de OpenStreetMap (way/1189235721). La memoria del programa la describe para basquetbol y voleibol.'
E.superficie('cancha', 'cancha', cancha, deporte='basketball', fuente=f); E.pieza('cancha-piso', 'piso', 'huella', f + ' Color aproximado.', poligono=anillo(cancha.buffer(-0.2, join_style=2)), color='#6d8fa3', y=0.146, capa='cancha')
E.lineas('cancha', cancha, 'basketball', f); E.lineas('cancha-v', cancha.buffer(-2.4, join_style=2), 'volleyball', f, color='#e3c04a', y=0.172); E.excluir.append({'osm': 'way/1189235721', 'motivo': 'Dibujada con su piso en plano/cancha.'})
E.pieza('piso-general', 'piso', 'aproximado', 'La lámina oficial pinta las plazas de gris; el resto se dibuja como piso duro.', poligono=anillo(E.predio.buffer(-0.2)), color='#d3ccbf', y=0.045)
# pasillos techados de losa guinda
PAS = {'andador-poniente': [(-49.8, -82), (-55.6, -40), (-57.6, -25), (-60.4, -20), (-63.4, 3), (-62.4, 21.5)], 'andador-central': [(-12.8, -83.5), (-22.3, -4), (-24.6, 26.2)], 'andador-e': [(-14.5, -83.4), (21.2, -77.6)],
       'andador-h': [(-80.6, -35.6), (-57.6, -32.6)], 'andador-transversal': [(-55, -32.2), (-6.4, -26)], 'andador-transversal-2': [(12.6, -24.4), (32.2, -21.8)]}
nom = {'andador-poniente': 'Pasillo techado F, G y C', 'andador-central': 'Pasillo techado E y Auditorio', 'andador-e': 'Pasillo techado frente a E', 'andador-h': 'Pasillo techado G y H', 'andador-transversal': 'Pasillo techado Auditorio, D y B'}
for i, q in PAS.items():
    E.pieza(i, 'paso', 'plano', LAM + ' Pasillo cubierto de losa guinda con columnas. ' + ENTRE, nombre=nom.get(i, 'Pasillo techado entre D y B'), eje=q, ancho=2.6, cada=5, alto=2.8, techo='#8a3446', colores=['#d9d4c9'])
    E.superficie(i + '-piso', 'andador', linea=q, fuente=ENTRE); g = LineString(q).buffer(1.4, cap_style=2); base = i.replace('-2', '')
    E.croquis[base] = g if base == i else E.croquis[base]
pasos = unary_union([LineString(q).buffer(2.2) for q in PAS.values()])
vias = unary_union([LineString([E.xz(p) for p in e['puntos']]).buffer(3.4) for e in E.osm['elementos'] if 'highway' in e['etiquetas']])
# estacionamientos: hileras pegadas a los caminos de servicio de OSM
filas, pads = [], []
def hilera(id, a, n, d, h, evita=None):
    """n cajones de 2.5 m desde `a`, en la dirección d, con fondo de 5 m hacia h (±1)."""
    d = np.array(d) / np.hypot(*d); w = np.array([-d[1], d[0]]) * h; a = np.array(a); lib = []
    for k in range(n):
        p = a + d * 2.5 * k; R = Polygon([p, p + d * 2.5, p + d * 2.5 + w * 5, p + w * 5])
        lib.append(E.predio.buffer(-0.5).contains(R) and not R.intersects(evitar))
    k = 0
    while k < n:
        if not lib[k]: k += 1; continue
        j = k
        while j < n and lib[j]: j += 1
        if j - k > 2: p, q = a + d * 2.5 * k, a + d * (2.5 * j + .02); filas.append(dict(a=[r2(c) for c in p], b=[r2(c) for c in q], hacia=h)); pads.append((id, Polygon([p, q, q + w * 5, p + w * 5])))
        k = j
evitar = unary_union([masa.buffer(0.8), pasos] + [E.H[i].buffer(1) for i in E.H if i not in E.usados and i.split('/')[1][:5] in ('18cf3', '1e6bb', '24c17', '061e1')])
s = (87, 14); hilera('estacionamiento-sur-1', (-70, 48.9), 28, s, -1); hilera('estacionamiento-sur-2', (14, 62.3), 17, (51, 7), -1); hilera('estacionamiento-poniente', (-72.6, -12), 24, (-9, 65), 1)
filas += [dict(a=[-68, 59.7], b=[-3.81, 70.03], hacia=h) for h in (1, -1)]  # doble fila central, vista en satélite
E.pieza('cajones', 'cajones', 'aproximado', LAM + ' Tres zonas de estacionamiento, puestas junto a los caminos de servicio de OSM. El número de cajones es supuesto. La doble fila central se ve en el satélite de Google Maps, sólo para mirar.', nombre='Cajones de estacionamiento', filas=filas, semilla=71)
for i in dict(pads): g = unary_union([q for j, q in pads if j == i]); E.croquis[i] = g.convex_hull; E.sup[i] = ('plaza', g, 'x')
pp = unary_union([q for _, q in pads])
# plaza cívica con asta, al sur de A y de la curva de C
pz = Polygon([(66, 40.5), (76, 41.5), (75, 59), (61, 57), (59, 49)]); E.superficie('plaza-bandera', 'plaza', pz, resta=unary_union([masa.buffer(0.4), vias, pp]), fuente=ENTRE)
E.pieza('asta', 'volumen', 'plano', LAM + ' Asta de la plaza cívica. Sin bandera ni emblema.', nombre='Asta de la plaza cívica', p=[68.5, 49.5], medidas=[0.16, 0.16, 11], giro=0, color='#e8e8e6'); E.pieza('asta-base', 'volumen', 'aproximado', 'Base del asta, aproximada.', nombre='Base del asta', p=[68.5, 49.5], medidas=[2.6, 2.6, 0.5], giro=r2(ang), color=CONC)
E.pieza('jardineras-plaza', 'macetas', 'plano', LAM + ' Jardineras de la plaza cívica. Número y lugar aproximados.', nombre='Jardineras de la plaza', puntos=[(68.5 + 5.5 * math.cos(t), 49.5 + 5.5 * math.sin(t)) for t in (0.4, 1.4, 2.4, 3.6, 4.6, 5.6)])
duro = unary_union([masa.buffer(1.2), cancha.buffer(1.2), pasos.buffer(0.3), vias, pp.buffer(0.6), pz.buffer(0.6)])
JAR = {'jardin-1': [(-46, -101), (74, -84), (78, -66), (68, -64), (60, -82), (24, -90)], 'jardin-2': [(-11.5, -81), (0, -79), (-9, -4), (-19.5, -5)], 'jardin-3': [(19, -76), (40, -74), (27, 28), (7, 0)],
       'jardin-4': [(54, -84), (68, -62), (54, 34), (38, 30)], 'jardin-5': [(80, -58), (104, 66), (108, 96), (60, 90), (77, 60), (66, 36)], 'jardin-6': [(-60.5, 2), (-20, 7), (22, 5), (24, 34), (-61, 21)]}
for i, q in JAR.items(): E.superficie(i, 'jardin', Polygon(q).buffer(0), resta=duro, fuente=ENTRE)
E.pieza('muro-e', 'volumen', 'foto', LAM + ' Muro rojo junto al cubo de escalera del Edificio E. Sin emblema; medidas aproximadas.', nombre='Muro rojo del Edificio E', p=[-28.6, -80.3], medidas=[4.2, 0.35, 11.5], giro=r2(ang), color='#94414a')
# La torre de la entrada y el nombre de la escuela se dibujan en campus-esca-santo-tomas/detalle-50-zonas.mjs.
for i, t, y in (('edificio-d', 'D', 11.4), ('edificio-g', 'G', 11.4), ('edificio-f', 'F', 8), ('edificio-b', 'B', 8)):
    s = testero(E.croquis[i], (lambda x, z: z) if i in ('edificio-b', 'edificio-f') else (lambda x, z: -z)); E.pieza('rotulo-' + t.lower(), 'rotulo', 'aproximado', 'Rótulo de orientación.', texto=t, y=y, ancho=4.5, color='#741d3c', **s)
patio = Polygon([(-24, 9), (-21, -3), (-10, -2), (10, 1), (18, 26), (-10, 26)]).difference(unary_union([masa.buffer(1), pasos])); E.pieza('personas-patio', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(mayor(patio)), cuantas=26, semilla=72)
E.pieza('personas-andador', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(LineString(PAS['andador-central'][:2]).buffer(1.0)), cuantas=22, semilla=73)
E.pieza('personas-plaza', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(pz.buffer(-1.5)), cuantas=12, semilla=74)
E.barda = {'alto': 2.6, 'reja': {'color': '#6d2b3a', 'murete': 0.6}, 'supuesto': 'Reja sobre murete, aproximada: sigue el contorno de OSM y se abre donde un camino de OSM lo cruza.'}
E.guardar('Lámina oficial de la ESCA Santo Tomás (escasto.ipn.mx, Conócenos, Instalaciones). Las letras son las de la lámina; las huellas son de OpenStreetMap.', extra_duras=[pp, vias, pz], arriates=True,
          fuentes={'ajuste': 'La lámina está en perspectiva, así que el ajuste sólo sirvió para reconocer cada edificio: ninguna medida sale de él.', 'intro': 'Escuela Superior de Comercio y Administración del IPN, Unidad Santo Tomás, en Prolongación de Carpio, Casco de Santo Tomás, Ciudad de México. Incluye los edificios G y H de Posgrado.',
                   'fuentes': [('Instalaciones de la ESCA Santo Tomás', 'https://www.escasto.ipn.mx/conocenos/instalaciones.html', 'Lámina en perspectiva y directorio por piso'), ('Memoria documental 2013 a 2018 del POI-IPN', 'https://www.poi.ipn.mx/assets/files/poi/docs/Memorias/memoria-documental-2013-2018.pdf', 'Cancha compartida')],
                   'aproximado': ['**Pasillos techados, jardines, plaza cívica y casetas.** La lámina está en perspectiva: se respeta su orden y se acomodan entre las huellas de OSM.', '**Contorno poniente.** OSM no incluye el Edificio H en el predio; ese tramo se trazó alrededor de su huella.', '**Frente sur.** OSM lleva el predio más al sur que la lámina. Las construcciones que ahí detectan Google y Microsoft quedan sin identificar.', '**Alturas** del Auditorio y de los cuerpos bajos: se leen en la lámina.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
                   'limites': ['La lámina no permite medir: ninguna huella de edificio con letra sale de ella.']})
