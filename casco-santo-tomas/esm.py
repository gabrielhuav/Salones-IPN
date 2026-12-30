#!/usr/bin/env python3
"""Escuela Superior de Medicina. Uso: python3 casco-santo-tomas/esm.py [--copas]
Después: node campus-esm/detalle-50-zonas.mjs."""
from comun import *
E = Escuela('esm')
E.ajustar([('011', '516744'), ('060', '559116'), ('070', '559106+559114'), ('004', '559107'), ('071', '559108'), ('008', '559115'), ('046', '559109'), ('022', '559110'), ('062', '226503'), ('073', '226505')])
FOTO = 'Mapa 2026 en perspectiva y fotografías de esm.ipn.mx (Conócenos, Instalaciones).'
DIR = 'Directorio de instalaciones de la ESM.'
APROX = 'Fachada aproximada: no hallé foto exterior.'
BL, GR, PIEDRA, GUINDA = '#ece8df', '#d6d1c6', '#6f6a63', '#7a2f41'
n4, n3 = 'Planta baja y tres pisos. ' + DIR, 'Planta baja y dos pisos. ' + DIR

lab = {'muro': BL, 'marco': '#dcd7cb', 'banda': '#cfc8bb', 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'remate': '#bdb5a6', 'fuente': FOTO + ' Cuatro hileras de ventanas y dos cuerpos de acceso salientes al sur.'}
E.edificio('070', ['559106', '559114'], 4, n4, lab, azotea='#9a7569')
E.edificio('004', ['559107'], 4, n4, {'muro': BL, 'banda': '#d5cfc3', 'lados': {'n': 'cinta', 's': {'t': 'cinta', 'pb': 'vidrio'}, 'e': 'cinta', 'o': 'ciego'}, 'remate': GUINDA, 'fuente': FOTO + ' Muro claro con el escudo en la esquina de la entrada y vestíbulo de vidrio.'}, azotea='#98746a')
E.edificio('071', ['559108'], 4, n4, {'muro': '#e8e4da', 'banda': '#f0ede6', 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'remate': '#cfc8ba', 'fuente': FOTO + ' Ventana corrida entre franjas claras.'}, azotea='#947369')
E.edificio('060', ['559116'], 3, n3, {'muro': BL, 'marco': '#cbc4b7', 'antepecho': '#e2ddd2', 'lados': {'e': 'corredor', 'o': 'reticula', 'n': 'ciego', 's': 'ciego'}, 'fuente': DIR + ' ' + APROX}, azotea='#9c776b')
E.edificio('011', ['516744'], 2, 'Planta baja y primer piso. ' + DIR, {'muro': '#e6e2d8', 'lados': {'s': {'t': 'cinta', 'pb': 'vidrio'}, 'e': {'t': 'cinta', 'pb': 'vidrio'}, 'o': 'cinta', 'n': 'ciego'}, 'remate': GUINDA, 'fuente': FOTO + ' Entrada acristalada.'}, azotea='#95695e')
E.edificio('008', ['559115'], 2, 'El directorio cita planta de acceso y primer piso.', {'muro': '#e3ded3', 'lados': {'todos': 'ciego', 'o': {'t': 'ciego', 'pb': 'vidrio'}}, 'cubierta': {'tipo': 'escalonada', 'n': 3, 'paso': 3.0, 'alto': 3.0}, 'remate': '#c4bcae', 'fuente': FOTO + ' Planta en abanico, pórtico curvo de columnas y cubierta escalonada.'}, azotea='#8f4b41')
E.edificio('046', ['559109'], 2, 'Planta baja y primer piso. ' + DIR, {'muro': PIEDRA, 'marco': '#c9c3b7', 'banda': '#cfc9bd', 'lados': {'o': 'cinta', 'e': 'cinta', 'n': 'ciego', 's': 'ciego'}, 'fuente': FOTO + ' Muros de piedra oscura y ventana corrida.'}, azotea='#8f7d77')
E.edificio('022', ['559110'], 1, 'Un nivel en el mapa 2026.', {'muro': GR, 'entrepiso': 4.0, 'lados': {'e': 'ventanas', 'o': 'ventanas', 'todos': 'ciego'}, 'cubierta': {'tipo': 'dientes', 'n': 5, 'alto': 1.3, 'vuelo': 0.1, 'color': '#9a877a'}, 'fuente': 'Un nivel en el mapa 2026. Cubierta y fachada aproximadas.'})
E.edificio('009', ['559111'], 1, 'Un nivel alto en el mapa 2026; por confirmar.', {'muro': '#dfdacf', 'entrepiso': 4.6, 'lados': {'e': 'ventanas', 'o': 'ventanas', 'todos': 'ciego'}, 'fuente': 'Nave larga en el mapa 2026. ' + APROX}, azotea='#8b5d52', incluye=['009-anexos'], nota='OSM traza en una sola huella el Bioterio y sus cuerpos contiguos.')
E.edificio('062', ['226503'], 1, 'Un nivel en el mapa 2026.', {'muro': '#ebe9e3', 'entrepiso': 2.9, 'lados': {'e': 'ventanas', 'o': 'ventanas', 'todos': 'ciego'}, 'cubierta': {'tipo': 'dosaguas', 'alto': 0.7, 'vuelo': 0.3, 'color': '#8f4a40'}, 'fuente': 'Nave angosta de aulas prefabricadas en el mapa 2026. ' + APROX})
E.edificio('073', ['226505'], 1, 'Un nivel en el mapa 2026.', {'muro': '#e4dfd4', 'lados': {'n': 'ventanas', 's': 'cinta', 'todos': 'ciego'}, 'fuente': APROX}, azotea='#94483f')
E.edificio('020', ['3817b'], 1, 'Un nivel en el mapa 2026.', {'muro': GR, 'fuente': APROX}, azotea='#a99a90')
E.edificio('025', E.p('025'), 1, 'Un nivel en el mapa 2026.', {'muro': GR, 'lados': {'todos': 'ventanas'}, 'cubierta': {'tipo': 'lamina', 'alto': 0.7, 'vuelo': 0.3, 'color': '#94483f'}, 'fuente': 'Conjunto de cuartos en el croquis oficial. ' + APROX}, nota='OSM sólo traza la mitad oriente (way/1189226504).'); E.fuera('226504', 'Es la mitad oriente de Talleres, que se dibuja completo con el plano oficial (plano/025).')
E.edificio('014', E.p('014').difference(E.croquis['004'].buffer(0.05)), 2, 'Altura dibujada en el mapa 2026; por confirmar.', {'muro': '#e8e3d8', 'lados': {'n': {'t': 'cinta', 'pb': 'vidrio'}, 'todos': 'cinta', 's': 'ciego'}, 'fuente': APROX}, azotea='#9c7468')
E.edificio('048', E.p('048'), 1, 'Un nivel en el mapa 2026.', {'muro': GR, 'lados': {'todos': 'ciego', 's': 'parteluces'}, 'fuente': APROX}, azotea='#bdb6aa')
E.edificio('cuarto-basura', ['d6a27'], 1, 'Un nivel en el mapa 2026.', {'muro': GR, 'lados': {'todos': 'ciego'}, 'fuente': APROX})
E.edificio('caseta-entrada', E.p('caseta-entrada', 0.6), 1, 'Estimado por su tamaño.', {'muro': BL, 'entrepiso': 2.7, 'lados': {'todos': {'t': 'ventanas', 'vano': 2.2}}, 'remate': GUINDA, 'fuente': APROX})
pre = lambda f: {'muro': '#efede6', 'entrepiso': 2.8, 'modulo': 2.6, 'lados': {'n': {'t': 'ventanas', 'vano': 1.7}, 's': {'t': 'ventanas', 'vano': 1.7, 'puertas': [0]}, 'todos': 'ciego'}, 'zocalo': '#8c8f92', 'altoZocalo': 0.25, 'cubierta': {'tipo': 'dosaguas', 'alto': 0.55, 'vuelo': 0.25, 'color': '#dcdedc'}, 'fuente': f}
for i in range(1, 8): E.edificio(f'061-{i}', E.p(f'061-{i}').buffer(-0.15, join_style=2), 1, 'Sólo planta baja. ' + DIR, pre('Aula prefabricada. ' + APROX), nota='Microsoft detecta seis de estos módulos.')
for i in range(1, 10): E.edificio(f'072-{i}', E.p(f'072-{i}').buffer(-0.15, join_style=2), 1, 'Sólo planta baja. ' + DIR, pre('Aula prefabricada. ' + APROX), nota='Microsoft detecta el conjunto.')
E.omitidos = [{'id': '009-anexos', 'motivo': 'Va en la misma huella de OSM que el Bioterio.'}, {'id': 'cuerpo-maestros', 'motivo': 'OSM ya incluye en la huella del Bioterio un cuerpo saliente en ese lugar; no se dibuja aparte.'}]
E.fuera('68660', 'Detección sobre la cancha: el croquis oficial y las fotos muestran una cancha con tableros. Queda por confirmar si hoy tiene techumbre.')

masa = unary_union(list(E.croquis.values()))
cancha = E.p('cancha')
for i in range(1, 12): E.superficie(f'jardin-{i}', 'jardin', resta=unary_union([masa.buffer(1.1), cancha.buffer(0.6)]))
for k in 'abc': E.superficie(f'estacionamiento-{k}', 'estacionamiento', resta=masa.buffer(0.9))
E.superficie('plaza-entrada', 'plaza', resta=masa.buffer(0.2)); E.superficie('011-terraza', 'plaza', resta=masa.buffer(0.05))
E.superficie('cancha', 'cancha', deporte='basketball')
E.pieza('piso-general', 'piso', 'aproximado', 'El plano oficial sólo pinta de verde los jardines; el resto se dibuja como piso duro.', poligono=anillo(E.predio.buffer(-0.2)), color='#d3ccbf', y=0.045)
E.pieza('cancha-piso', 'piso', 'plano', CERTEZAS['plano'] + ' Color aproximado.', poligono=anillo(cancha), color='#7f9c8f', y=0.146, capa='cancha'); E.lineas('cancha', cancha, 'basketball', CERTEZAS['plano'])
# andador central techado, de oriente a poniente, al sur del 70
a = np.array(E.p('andador-central').minimum_rotated_rectangle.exterior.coords)[:4]; m1, m2 = sorted([((a[i] + a[(i + 1) % 4]) / 2) for i in range(4) if np.hypot(*(a[(i + 1) % 4] - a[i])) < 12], key=lambda q: q[0])
E.pieza('andador-central', 'paso', 'plano', CERTEZAS['plano'] + ' ' + FOTO + ' Pasillo techado con columnas.', nombre='Andador central techado', eje=[m1 + (m2 - m1) * 0.06, m1 + (m2 - m1) * 0.97], ancho=3.6, cada=5.5, alto=2.9, techo='#a9a49a')
E.croquis['andador-central'] = LineString([m1, m2]).buffer(1.9, cap_style=2)
E.superficie('andador-c', 'andador', linea=[tuple(m1), tuple(m2)])
# pórtico curvo del auditorio: columnas sobre el borde poniente de su huella
au = E.croquis['008']; b = np.array(au.exterior.coords); c = au.centroid
arco = [tuple(p + (p - [c.x, c.y]) / np.hypot(*(p - [c.x, c.y])) * 2.2) for p in b[:-1] if p[0] < c.x + 3 and p[1] > c.y - 14]
arco = sorted(arco, key=lambda p: p[0]) if len(arco) > 1 else arco
if len(arco) > 2: E.pieza('portico-auditorio', 'paso', 'foto', FOTO + ' Pórtico curvo de columnas frente al Auditorio. Trazo aproximado.', nombre='Pórtico del Auditorio', eje=arco, ancho=3.0, cada=3.4, alto=4.2, techo='#d5cfc3', hileras=[1])
es = E.p('008-escalinata'); E.superficie('008-escalinata', 'plaza', es, resta=masa.buffer(0.2))
g = E.croquis['004']; x0, z0, x1, z1 = g.bounds
pl = mayor(E.croquis['plaza-entrada']); q = np.array(pl.minimum_rotated_rectangle.exterior.coords)[:4]
if np.hypot(*(q[1] - q[0])) < np.hypot(*(q[2] - q[1])): q = np.roll(q, -1, axis=0)
ej = lambda t, v: tuple(q[0] + (q[1] - q[0]) * t + (q[3] - q[0]) * v)
E.pieza('jardineras-entrada', 'macetas', 'foto', FOTO + ' Jardineras redondas en la plaza de entrada. Número aproximado.', nombre='Jardineras redondas', puntos=[ej(t, v) for t in (0.2, 0.38, 0.56, 0.74) for v in (0.2, 0.8)])
E.pieza('personas-plaza', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(pl), cuantas=16, semilla=41)
E.pieza('personas-andador', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(LineString([m1, m2]).buffer(1.3)), cuantas=26, semilla=42)
E.pieza('rotulo-esm', 'rotulo', 'aproximado', 'Rótulo de orientación; no reproduce emblemas.', texto='ESM', p=[0, 0], y=11.7, ancho=8, giroY=0, color='#741d3c')
E.piezas[-1].update(testero(E.croquis['071'], lambda x, z: -x))
E.barda = {'alto': 2.6, 'reja': {'color': '#4c5054', 'murete': 0.7}, 'supuesto': 'Reja sobre murete, aproximada: sigue el contorno de OSM y se abre donde un camino de OSM o un acceso del plano lo cruzan.'}
E.guardar('Mapa y croquis oficiales de la ESM (esm.ipn.mx, Conócenos, Instalaciones), ajustados a las huellas de OpenStreetMap. Los números son los del plano.', copas={'factor': 1.2},
          fuentes={'intro': 'Escuela Superior de Medicina del IPN, entre Plan de San Luis, Salvador Díaz Mirón, Avenida de los Maestros y Manuel Carpio, Casco de Santo Tomás, Ciudad de México.',
                   'fuentes': [('Instalaciones de la ESM', 'https://www.esm.ipn.mx/conocenos/instalaciones.html', 'Croquis, mapa 2026, directorio por piso y fotografías')],
                   'aproximado': ['**Aulas prefabricadas 61 y 72.** El croquis dibuja siete y nueve módulos sin rotular; la posición sale de ahí.', '**Fachadas** del Anexo Aulas, Bioterio, Cirugía, Talleres, Cafetería y módulos: no hallé foto exterior.', '**Cancha.** Microsoft detecta ahí una construcción. Falta confirmar si hoy tiene techumbre.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
                   'limites': ['El directorio no da la altura de la Cafetería ni del Bioterio.']})
