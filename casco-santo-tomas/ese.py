#!/usr/bin/env python3
"""Escuela Superior de Economía. Uso: python3 casco-santo-tomas/ese.py [--copas]"""
from comun import *
E = Escuela('ese')
E.ajustar([('edificio-c', '595675'), ('edificio-b', '226515'), ('edificio-d', '226513'), ('edificio-j', '595665'), ('edificio-a', '226516'), ('edificio-h', '226514'), ('edificio-e', '226502')])
FOTO = 'Fotografías de ese.ipn.mx (Conócenos, Instalaciones).'
APROX = 'Fachada aproximada: no hallé foto exterior.'
BL, GUINDA, CONC = '#eeebe4', '#7a2f41', '#cbc6ba'
VISTO = 'Contados en la foto institucional.'
testeros = {'e': 'cinta', 'o': 'cinta', 'n': 'ciego', 's': 'ciego'}

E.edificio('edificio-a', ['226516'], 3, VISTO, {'muro': BL, 'banda': '#dedad0', 'lados': {'s': {'t': 'parteluces', 'pb': 'vidrio'}, 'n': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'lama': '#e9e6de', 'zocalo': GUINDA, 'altoZocalo': 1.0, 'remate': GUINDA, 'fuente': FOTO + ' Muros blancos inclinados con vanos triangulares y zoclo guinda; aquí se simplifican como parteluces.'}, azotea='#c3bcb0')
E.edificio('edificio-b', ['226515'], 2, VISTO, {'muro': BL, 'banda': GUINDA, 'marco': GUINDA, 'antepecho': BL, 'lados': {'e': 'corredor', 'o': 'reticula', 'n': 'ciego', 's': 'ciego'}, 'columna': GUINDA, 'remate': GUINDA, 'fuente': FOTO + ' Muros blancos con trabes guinda y letra B sobre el muro ciego. El lado del pasillo es una suposición.'}, azotea='#bdb6aa')
E.edificio('edificio-c', ['595675'], 2, VISTO, {'muro': BL, 'banda': GUINDA, 'marco': '#d9d4c9', 'lados': testeros, 'remate': GUINDA, 'fuente': FOTO + ' Paralelo al B, con trabes guinda.'}, azotea='#bdb6aa')
E.edificio('edificio-d', ['226513'], 3, VISTO, {'muro': BL, 'banda': CONC, 'lados': {'n': 'cinta', 's': 'cinta', 'e': 'ciego', 'o': 'ciego'}, 'zocalo': GUINDA, 'altoZocalo': 1.0, 'remate': '#c9c3b6', 'fuente': FOTO + ' Ventanas corridas entre trabes y testero blanco con zoclo guinda.'}, azotea='#c3bcb0')
E.edificio('edificio-j', ['595665'], 3, 'Directorio de la SEPI ESE: planta baja, primer y segundo piso.', {'muro': '#d3cec3', 'banda': '#c2bdb1', 'lados': {'e': {'t': 'cinta', 'pb': 'vidrio'}, 'o': 'cinta', 'n': 'ciego', 's': 'ciego'}, 'remate': '#a9a498', 'fuente': FOTO + ' Concreto claro con ventana corrida y rampa azul.'}, azotea='#bfb9ad')
E.edificio('edificio-e', ['226502'], 1, 'Aproximado: bodega sin dato de niveles.', {'muro': '#ddd8cd', 'entrepiso': 4.2, 'lados': {'e': 'ventanas', 'todos': 'ciego'}, 'cubierta': {'tipo': 'lamina', 'alto': 0.9, 'vuelo': 0.3, 'color': '#b7bab9'}, 'fuente': APROX})
E.edificio('edificio-f', ['226501'], 1, 'Aproximado: sin dato de niveles.', {'muro': BL, 'entrepiso': 3.8, 'lados': {'e': 'vidrio', 'n': 'vidrio', 'todos': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, azotea='#c7c0b4')
E.edificio('edificio-h', ['226514'], 2, 'Aproximado: un solo recinto, dibujado con la altura de dos pisos.', {'muro': BL, 'lados': {'todos': 'ciego', 'n': {'t': 'ciego', 'pb': 'vidrio'}}, 'zocalo': GUINDA, 'altoZocalo': 1.0, 'cubierta': {'tipo': 'escalonada', 'n': 2, 'paso': 2.0, 'alto': 1.8}, 'remate': GUINDA, 'fuente': 'Auditorio unido al Edificio A. ' + APROX}, azotea='#c3bcb0', nota='El plano oficial lo dibuja en abanico; se usa la huella de OSM.')
dentro = E.predio.buffer(-0.4)
E.edificio('edificio-g', E.h('1b3c2').intersection(dentro).difference(unary_union([E.p('estacionamiento-2')])), 1, 'Aproximado: sin dato de niveles.', {'muro': BL, 'entrepiso': 3.8, 'lados': {'todos': 'cinta', 's': 'ciego'}, 'remate': GUINDA, 'fuente': APROX}, origen=CERTEZAS['microsoft'] + ' Recortada al predio.', azotea='#c7c0b4'); E.fuera('1b3c2', 'Recortada al predio en plano/edificio-g.')
E.edificio('edificio-i', E.h('10756').intersection(dentro), 1, 'Cubierta ligera.', {'entrepiso': 7.0, 'abierto': {'cada': 6, 'seccion': 0.35, 'color': '#8d9296', 'lados': 'largos'}, 'cubierta': {'tipo': 'boveda', 'alto': 2.6, 'vuelo': 0.4, 'color': '#dfe3e4'}, 'fuente': 'Google detecta una construcción del tamaño exacto de las canchas, y el plano oficial les da letra de edificio. Hipótesis inicial de techumbre descartada por el contraste aéreo. detalle.mjs conserva sólo las canchas.'}, origen=CERTEZAS['google'], nota='Falta confirmar la techumbre en sitio.'); E.fuera('10756', 'Recortada al predio en plano/edificio-i.')
E.fuera('6ffd8', 'Detección pegada a las canchas, sin apoyo en el plano.') if any(i.startswith('overture/6ffd8') for i in E.H) else None
mod = lambda: {'muro': '#efede6', 'entrepiso': 2.8, 'modulo': 2.6, 'lados': {'n': {'t': 'ventanas', 'vano': 1.7}, 's': {'t': 'ventanas', 'vano': 1.7, 'puertas': [0]}, 'todos': 'ciego'}, 'cubierta': {'tipo': 'dosaguas', 'alto': 0.5, 'vuelo': 0.25, 'color': '#dcdedc'}, 'fuente': 'Módulo suelto del plano oficial. ' + APROX}
for i in range(1, 6): E.edificio(f'modulo-f{i}', E.p(f'modulo-f{i}').buffer(-0.15, join_style=2), 1, 'Estimado por su tamaño.', mod(), nota='Microsoft y Google detectan parte de estos módulos.')
for i in range(1, 7): E.edificio(f'modulo-j{i}', E.p(f'modulo-j{i}').buffer(-0.15, join_style=2), 1, 'Estimado por su tamaño.', mod(), nota='Microsoft y Google detectan parte de estos módulos.')
for i in (1, 2): E.edificio(f'caseta-{i}', E.p(f'caseta-{i}', 0.5), 1, 'Estimado por su tamaño.', {'muro': BL, 'entrepiso': 2.7, 'lados': {'todos': {'t': 'ventanas', 'vano': 1.8}}, 'remate': GUINDA, 'fuente': APROX})

masa = unary_union([g for i, g in E.croquis.items() if i != 'edificio-i']); todo = unary_union(list(E.croquis.values()))
for i in range(1, 13): E.superficie(f'jardin-{i}', 'jardin', resta=todo.buffer(1.0))
for i in (1, 2, 3): E.superficie(f'estacionamiento-{i}', 'estacionamiento', resta=masa.buffer(0.9))
E.superficie('via-gobierno', 'plaza', resta=masa.buffer(0.3), fuente=CERTEZAS['plano'] + ' Vía de vehículos.')
E.pieza('piso-general', 'piso', 'aproximado', 'El plano oficial sólo pinta de verde los jardines; el resto se dibuja como piso duro.', poligono=anillo(E.predio.buffer(-0.2)), color='#d3ccbf', y=0.045)
# dos canchas abiertas, en el sentido corto
q = E.croquis['edificio-i'].buffer(-1.2, join_style=2); a, b = map(np.array, eje(q)); r = np.array(q.minimum_rotated_rectangle.exterior.coords)[:4]
if np.hypot(*(r[1] - r[0])) < np.hypot(*(r[2] - r[1])): r = np.roll(r, -1, axis=0)
for k in (0, 1):
    u = lambda t: r[0] + (r[1] - r[0]) * t; v = lambda t: r[3] + (r[2] - r[3]) * t; t0, t1 = (0.0, 0.485) if k == 0 else (0.515, 1.0)
    c = Polygon([u(t0), u(t1), v(t1), v(t0)]); E.superficie(f'cancha-{k + 1}', 'cancha', c, deporte='basketball', fuente='Canchas del Edificio I. OpenStreetMap traza una (way/1189235719); el reparto en dos es aproximado.')
    E.pieza(f'cancha-{k + 1}-piso', 'piso', 'aproximado', 'Color aproximado.', poligono=anillo(c), color='#6f93a8', y=0.146, capa='cancha'); E.lineas(f'cancha{k + 1}', c, 'basketball', 'Canchas del Edificio I.')
E.excluir.append({'osm': 'way/1189235719', 'motivo': 'Se dibujan las dos canchas del Edificio I (plano/cancha-1 y plano/cancha-2).'})
# andador techado guinda entre B y C
B, C = E.croquis['edificio-b'], E.croquis['edificio-c']; m = [((np.array(p) + np.array(s)) / 2) for p, s in zip(eje(B), eje(C))]
E.pieza('andador-techado', 'paso', 'foto', FOTO + ' Andador techado de estructura guinda entre los edificios B y C. Lugar aproximado.', nombre='Andador techado', eje=[tuple(m[0] + (m[1] - m[0]) * 0.04), tuple(m[1] - (m[1] - m[0]) * 0.04)], ancho=2.8, cada=5, alto=2.8, techo='#8a3446', colores=['#7a2f41'])
E.superficie('andador-bc', 'andador', linea=[tuple(m[0]), tuple(m[1])])
s = testero(B, lambda x, z: -z); E.pieza('rotulo-b', 'rotulo', 'foto', FOTO + ' Letra B sobre el muro ciego.', texto='B', y=5.0, ancho=5, color='#741d3c', **s)
s = testero(E.croquis['edificio-d'], lambda x, z: x); E.pieza('rotulo-d', 'rotulo', 'aproximado', 'Rótulo de orientación.', texto='D', y=8.4, ancho=5, color='#741d3c', **s)
s = testero(E.croquis['edificio-a'], lambda x, z: -x); E.pieza('rotulo-ese', 'rotulo', 'aproximado', 'Rótulo de orientación; no reproduce emblemas.', texto='ESE', y=8.4, ancho=7, color='#741d3c', **s)
J = E.croquis['edificio-j']; s = testero(J, lambda x, z: -x, 2.4)
E.pieza('rampa-posgrado', 'volumen', 'foto', FOTO + ' Rampa azul en la entrada de Posgrado. Lugar y medidas aproximados.', nombre='Rampa de Posgrado', p=s['p'], medidas=[9, 1.5, 0.5], giro=r2(math.atan2(*np.subtract(*eje(J))[::-1])), color='#4d79a8')
E.pieza('personas-andador', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(LineString([tuple(m[0]), tuple(m[1])]).buffer(3)), cuantas=20, semilla=51)
E.pieza('personas-gobierno', 'personas', 'decorativo', 'Personas decorativas.', poligono=anillo(mayor(E.croquis['edificio-a'].buffer(5).difference(todo.buffer(0.8)))), cuantas=14, semilla=52)
E.barda = {'alto': 2.6, 'reja': {'color': '#6d2b3a', 'murete': 0.6}, 'supuesto': 'Reja sobre murete, aproximada: sigue el contorno y se abre donde un camino de OSM o un acceso del plano lo cruzan.'}
E.guardar('Plano oficial 2025 de la ESE (ese.ipn.mx, Conócenos, Instalaciones), ajustado a las huellas de OpenStreetMap. Las letras son las del plano.', abiertas=('edificio-i',),
          fuentes={'intro': 'Escuela Superior de Economía del IPN, en Plan de Agua Prieta, Casco de Santo Tomás, Ciudad de México. Incluye su Sección de Posgrado (Edificio J).',
                   'fuentes': [('Instalaciones de la ESE', 'https://www.ese.ipn.mx/conocenos/instalaciones.html', 'Plano 2025 con letras y fotografías'), ('Memoria documental 2013 a 2018 del POI-IPN', 'https://www.poi.ipn.mx/assets/files/poi/docs/Memorias/memoria-documental-2013-2018.pdf', 'Edificio de Posgrado: aulas, elevador, rampas y andadores')],
                   'aproximado': ['**Contorno norte.** OSM no incluye Posgrado en el predio; ese tramo sale del plano.', '**Techumbre de las canchas.** El contraste del 27 de diciembre mostró las canchas abiertas. Se retiró la cubierta supuesta.', '**Fachadas** de Almacenes, Cafetería, Usos Múltiples, Auditorio y módulos: no hallé foto exterior.', '**Árboles.** Marcan masas reales; cada tronco es una estimación. Autos y personas son decorativos.'],
                   'limites': ['No hay dato publicado de niveles para los edificios E, F, G y H.']})
