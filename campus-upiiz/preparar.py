#!/usr/bin/env python3
"""Datos propios de la UPIIZ a partir de osm.json y satelite.json.

Escribe correspondencia.json, arquitectura.json, referencia-aerea.json y mapa.js.
    python3 campus-upiiz/preparar.py             # necesita numpy
"""
import json, math, pathlib
import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
leer = lambda n: json.loads((AQUI / n).read_text('utf8'))
escribir = lambda n, d: (AQUI / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf8')
osm, sat = leer('osm.json'), leer('satelite.json')
K, O = math.pi * 6378137 / 180, sat['origen']
xz = lambda p: [round((p[1] - O[1]) * K * math.cos(math.radians(O[0])), 2), round(-(p[0] - O[0]) * K, 2)]
PREDIO = [xz(p) for p in osm['contornos'][0]['puntos'][:-1]]
E = {}
for e in osm['elementos']: E.setdefault(e['osm'], e)
H = lambda i: [xz(p) for p in E[i]['puntos'][:-1]]
W = lambda n: f'way/{n}'

F = {
    'osm': 'Huella, nombre y niveles de OpenStreetMap (ODbL 1.0), leídos en Overture Maps 2026-12-16.0.',
    's2': 'Copernicus Sentinel-2, 28 sep y 26 abr 2026, 10 m por píxel.',
    'manual': 'Manual de Organización de la UPIIZ (IPN), hojas 4 y 5.',
}

# ---------------------------------------------------------------- identificación
P3 = 'building:levels=3 en OSM. La Jornada Zacatecas (10 jun 2026) habla de tres pisos en el edificio de aulas.'
ident = [
    ('aulas-1', 'Aulas 1', 'A1', 847719736, 3, P3, 'Edificio de tres niveles. El manual del IPN reparte entre los dos edificios de aulas 36 salones, 6 aulas magnas y 36 cubículos.'),
    ('aulas-2', 'Aulas 2', 'A2', 847719737, 3, P3, 'Edificio de tres niveles, al norte de Aulas 1.'),
    ('gobierno', 'Gobierno: Gestión Escolar y auditorio', 'G', 847719738, 2, 'building:levels=2 en OSM.', 'OSM lo nombra «Gestión Escolar y auditorio». El manual del IPN prevé la biblioteca y el auditorio en el edificio de Gobierno.'),
    ('ligeros-1', 'Laboratorios Ligeros I', 'LL1', 847719739, 2, 'building:levels=2 en OSM.', 'Los dos edificios de laboratorios ligeros reúnen química, biología, física, control, electrónica y cómputo. El reparto entre ambos no está documentado.'),
    ('ligeros-2', 'Laboratorios Ligeros II', 'LL2', 847719740, 2, 'building:levels=2 en OSM.', 'Comparte usos con Laboratorios Ligeros I. El reparto entre ambos no está documentado.'),
    ('pesados-1', 'Laboratorios Pesados I', 'LP1', 847719742, 1, 'Aproximado: sin dato de niveles. Se dibuja como nave de una planta alta.', 'Uno de los dos edificios de laboratorios pesados: Mecatrónica, o Alimentos y Ambiental. Falta confirmar cuál. Altura aproximada.'),
    ('pesados-2', 'Laboratorios Pesados II', 'LP2', 847719741, 1, 'Aproximado: sin dato de niveles. Se dibuja como nave de una planta alta.', 'Uno de los dos edificios de laboratorios pesados: Mecatrónica, o Alimentos y Ambiental. Falta confirmar cuál. Altura aproximada.'),
    ('cafeteria', 'Cafeterías Empresariales', 'CAF', 847719743, 1, 'Aproximado: sin dato de niveles.', 'Nombre de OpenStreetMap. La página de instalaciones de la UPIIZ muestra la cafetería por separado. Altura aproximada.'),
]
escribir('correspondencia.json', {
    'fuente': 'Los ocho edificios con nombre salen de OpenStreetMap y coinciden en número y uso con el Manual de Organización de la UPIIZ: dos de aulas, dos de laboratorios ligeros, dos de laboratorios pesados, Gobierno y cafetería. El croquis oficial del IPN no se ha podido consultar. Las huellas pequeñas de Google y Microsoft quedan sin identificar.',
    'documento': {
        'intro': 'La web muestra UPIIZ Zacatecas en planta, relieve y 3D. La app Android todavía no lo incluye. El plano y el modelo se generan con [generador-planteles](../generador-planteles/README.md) y conservan los identificadores del [croquis web](index.html).',
        'geometria': 'Predio, ocho edificios con nombre, canchas, estacionamiento y caminos de OpenStreetMap, con base del 2026-12-05. Once huellas menores de Google Open Buildings y una de Microsoft ML Buildings, detectadas por computadora. Todo se leyó de Overture Maps 2026-12-16.0, bajo ODbL 1.0, © colaboradores de OpenStreetMap. [Extracto](osm.json) · [Fuentes](FUENTES.md) · [Licencia](https://www.openstreetmap.org/copyright).',
        'exactitud': 'La exactitud absoluta depende del trazado de OSM. Se comparó con Sentinel-2 a 10 m por píxel y los techos caen en su lugar; no se contrastó con imagen aérea de alta resolución ni con medidas de campo.',
        'sinIdentificar': 'La maqueta dibuja 12 construcciones que no están en OpenStreetMap. Las detectó un algoritmo de Google (11) o de Microsoft (1) sobre imagen satelital, así que alguna puede no existir. No llevan nombre.'},
    'edificios': [{'id': a, 'nombre': b, 'corto': c, 'osm': [W(d)], 'pisos': n, 'pisosFuente': f} for a, b, c, d, n, f, _ in ident],
    'excluir': [{'osm': W(911219816), 'motivo': 'Es la bahía de ascenso frente al acceso peatonal. Corre a menos de 5 m del lindero y termina fuera de él: no se dibuja, porque la barda supuesta y las casetas quedarían en un lugar que OSM no registra.'}],
    'omitidos': [
        {'id': 'biblioteca', 'motivo': 'La UPIIZ tiene biblioteca, prevista en Gobierno según su manual. Falta confirmar su lugar.'},
        {'id': 'cecyt-18', 'motivo': 'El CECyT 18 comparte el domicilio y laboratorios. No se documenta un edificio propio.'},
        {'id': 'canchas-voleibol-fronton', 'motivo': 'Un sitio de terceros las menciona. No están en OSM y no se distinguen a 10 m por píxel.'},
        {'id': 'posgrado-polifuncional', 'motivo': 'Edificios anunciados para la segunda fase. No hay prueba de que existan.'},
    ],
})
ID = {W(i[3]): i[0] for i in ident}

# ---------------------------------------------------------------- suelo observado por Sentinel-2
def dentro(p, a):
    r = False
    for (ax, az), (bx, bz) in zip(a, a[1:] + a[:1]):
        if (az > p[1]) != (bz > p[1]) and p[0] < (bx - ax) * (p[1] - az) / (bz - az) + ax: r = not r
    return r

def simplificar(a, tol):     # Douglas-Peucker
    if len(a) < 3: return a
    (x0, y0), (x1, y1) = a[0], a[-1]; l = math.hypot(x1 - x0, y1 - y0) or 1e-9
    d = [abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / l if l > 1e-6 else math.hypot(x - x0, y - y0) for x, y in a]
    k = max(range(len(a)), key=d.__getitem__)
    return simplificar(a[:k + 1], tol)[:-1] + simplificar(a[k:], tol) if d[k] > tol else [a[0], a[-1]]

def campo(X, Z, a):     # rejilla: dentro del anillo y distancia a su borde
    d, r = np.full(X.shape, 1e9), np.zeros(X.shape, bool)
    for (ax, az), (bx, bz) in zip(a, a[1:] + a[:1]):
        t = np.clip(((X - ax) * (bx - ax) + (Z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); d = np.minimum(d, np.hypot(X - ax - t * (bx - ax), Z - az - t * (bz - az)))
        if az != bz: r ^= ((az > Z) != (bz > Z)) & (X < (bx - ax) * (Z - az) / (bz - az) + ax)
    return r, d

FINO = 1
def manchas(clase, minimo, evitar=()):
    """Manchas de una clase, recortadas al predio: [(exterior, huecos)]."""
    m = np.array([[c == clase for c in f] for f in sat['filas']], float); m = np.pad(m, 1, mode='edge'); n = int(sat['celda'] / FINO)
    alto, ancho = len(sat['filas']) * n, len(sat['filas'][0]) * n
    y, x = (np.arange(alto) + .5) / n + .5, (np.arange(ancho) + .5) / n + .5; j, i = y.astype(int), x.astype(int); b, a = (y - j)[:, None], (x - i)[None]
    v = m[j][:, i] * (1 - a) * (1 - b) + m[j][:, i + 1] * a * (1 - b) + m[j + 1][:, i] * (1 - a) * b + m[j + 1][:, i + 1] * a * b
    X, Z = rejilla(); d0, b0 = campo(X, Z, PREDIO); m1 = (v >= .5) & d0 & (b0 > 1.6)
    for a, margen in evitar: d1, b1 = campo(X, Z, a); m1 &= ~(d1 | (b1 < margen))
    return contornos(m1, minimo)

def rejilla():
    n = int(sat['celda'] / FINO); alto, ancho = len(sat['filas']) * n, len(sat['filas'][0]) * n
    return np.meshgrid(sat['xMin'] + (np.arange(ancho) + .5) * FINO, sat['zMin'] + (np.arange(alto) + .5) * FINO)

def base(tapadas, rebase=3):
    """El predio menos lo que cubren las manchas, con un traslape de 3 m: así no hay dos suelos casi a la misma altura que parpadeen de lejos."""
    X, Z = rejilla(); d0, _ = campo(X, Z, PREDIO); m = d0.copy()
    for a, hue in tapadas:
        d, b = campo(X, Z, a); q = d & (b > rebase)
        for h in hue: d, b = campo(X, Z, h); q &= ~(d | (b < rebase))
        m &= ~q
    r = contornos(m, 25); mayor = max(r, key=lambda t: max(p[0] for p in t[0]) - min(p[0] for p in t[0]))
    return [(PREDIO, mayor[1])] + [t for t in r if t is not mayor]

def contornos(m1, minimo):
    ok = np.zeros((m1.shape[0] + 2, m1.shape[1] + 2), bool); esq = lambda i, j: (sat['xMin'] + i * FINO, sat['zMin'] + j * FINO)
    ok[1:-1, 1:-1] = m1
    # Aristas del borde con la celda llena a la izquierda; al encadenarlas salen exteriores y huecos con sentidos opuestos.
    sig = {}
    for j, i in zip(*np.nonzero(ok)):
        for (dj, di), a, b in (((-1, 0), (i, j), (i + 1, j)), ((0, 1), (i + 1, j), (i + 1, j + 1)), ((1, 0), (i + 1, j + 1), (i, j + 1)), ((0, -1), (i, j + 1), (i, j))):
            if not ok[j + dj, i + di]: sig.setdefault((int(a[0]) - 1, int(a[1]) - 1), []).append((int(b[0]) - 1, int(b[1]) - 1))
    anillos = []
    while sig:
        ini = next(iter(sig)); p, r = ini, [ini]
        while True:
            q = sig[p].pop()
            if not sig[p]: del sig[p]
            if q == ini: break
            r.append(q); p = q
        r = [esq(*q) for q in r]; s = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2
        if abs(s) < minimo: continue
        h = len(r) // 2; r = simplificar(r[:h + 1], 1.1)[:-1] + simplificar(r[h:] + r[:1], 1.1)[:-1]
        anillos.append((s, [[round(a, 1), round(b, 1)] for a, b in r]))
    ext = [a for s, a in anillos if s > 0]; hue = [a for s, a in anillos if s < 0]
    return [(a, [h for h in hue if dentro(h[0], a)]) for a in ext]

EXPLANADA = [[-2.6, -106], [58.6, -105], [58.6, -40], [-2.6, -40]]
PATIO = [[111.4, -67], [125.2, -67], [125.2, -43], [111.4, -43]]
blancos = [H(W(847719741)), H(W(847719742)), PATIO]
# Los techos blancos deslumbran a los píxeles vecinos: el suelo claro no se cuenta a menos de 12 m de ellos.
verdes = manchas('V', 250); claros = manchas('C', 250, [(a, 12) for a in blancos] + [(EXPLANADA, 0)])
piezas = [dict(id=f'suelo-base-{k}', tipo='piso', poligono=a, huecos=h, color='#bfb28e', y=0.055, certeza='satelite', fuente=F['s2'] + ' Color general del terreno sin vegetación densa; el contorno exterior es el de OSM.')
          for k, (a, h) in enumerate(base(verdes + claros + [(EXPLANADA, [])]), 1)]
for k, (a, h) in enumerate(verdes, 1):
    piezas.append(dict(id=f'vegetacion-{k}', tipo='piso', capa='jardin', poligono=a, huecos=h, color='#a3aa74', y=0.062, certeza='satelite', fuente=F['s2'] + ' Matorral o pastizal que reverdece con la lluvia. No hay árboles de 3 m o más en el mapa de dosel de Meta y WRI.'))
for k, (a, h) in enumerate(claros, 1):
    piezas.append(dict(id=f'suelo-claro-{k}', tipo='piso', poligono=a, huecos=h, color='#d9c6a2', y=0.068, certeza='satelite', fuente=F['s2'] + ' Suelo descubierto o pavimento claro en las dos fechas.'))
piezas += [
    dict(id='explanada-central', tipo='piso', poligono=EXPLANADA, color='#dfcfaf', y=0.074, certeza='satelite', fuente=F['s2'] + ' Superficie clara y despejada entre Aulas y Laboratorios. Su borde sigue los andadores de OSM. No se sabe si es tierra, grava o pavimento.'),
    dict(id='patio-laboratorios', tipo='piso', poligono=PATIO, color='#f3f1ea', y=0.14, certeza='satelite', fuente=F['s2'] + ' Superficie muy clara entre los dos edificios de laboratorios ligeros, tan brillante como los techos blancos. Puede ser una cubierta o un piso; se dibuja al ras.'),
]
piezas += [
    dict(id='piso-basquetbol', tipo='piso', poligono=H(W(1335185508)), color='#e4d9c8', y=0.147, certeza='satelite', fuente=F['osm'] + ' ' + F['s2'] + ' Piso muy claro en las dos fechas, como concreto sin pintar.'),
    dict(id='cesped-futbol', tipo='piso', poligono=H(W(847719751)), color='#7a9a63', y=0.147, certeza='satelite', fuente=F['osm'] + ' ' + F['s2'] + ' Verde oscuro también en temporada seca.'),
]
for i, t, x, z, y, a, g in (('aulas-1', 'AULAS 1', -73, -62.8, 9.0, 11, 0), ('aulas-2', 'AULAS 2', -73, -104.2, 9.0, 11, 0), ('gobierno', 'GOBIERNO', -190.3, -94.6, 5.8, 10, -.838),
                            ('ligeros-1', 'LIGEROS I', 92.4, -47.2, 5.8, 10, 0), ('ligeros-2', 'LIGEROS II', 143.4, -47.2, 5.8, 10, 0), ('pesados-1', 'PESADOS I', 93.8, 12.2, 3.2, 12, 0),
                            ('pesados-2', 'PESADOS II', 145.8, 14.2, 3.2, 12, 0), ('cafeteria', 'CAFETERÍA', 117.5, -129.2, 2.9, 6, 0)):
    piezas.append(dict(id=f'rotulo-{i}', tipo='rotulo', texto=t, p=[x, z], y=y, ancho=a, giroY=g, color='#741d3c', certeza='aproximado', fuente='Rótulo de orientación; no representa un letrero real.'))

# ---------------------------------------------------------------- cuerpos
FA = ' La fachada es aproximada: no se consultó ninguna fotografía.'
nave = {'tipo': 'bloque', 'niveles': 1, 'entrepiso': 7.2, 'sill': 5.0, 'modulo': 3.2, 'muro': '#e6e3da', 'lados': {}, 'fuente': F['osm'] + ' ' + F['s2'] + ' Techo blanco en las dos fechas. Altura de nave de 7.2 m y ventanas altas supuestas por su uso de laboratorio pesado.' + FA}
ligero = {'tipo': 'bloque', 'niveles': 2, 'entrepiso': 3.4, 'muro': '#e9e2d3', 'lados': {}, 'modulo': 1.8, 'fuente': F['osm'] + ' ' + F['s2'] + ' Techo terracota.' + FA}
edificios = {'ligeros-1': ligero, 'ligeros-2': ligero, 'pesados-1': nave, 'pesados-2': {**nave, 'fuente': nave['fuente'] + ' En la imagen, el tercio poniente del techo es menos brillante.'},
             'cafeteria': {**ligero, 'niveles': 1}}
escribir('arquitectura.json', {'nota': 'Cuerpos y piezas propias de la UPIIZ. certeza: huella (dato vectorial), satelite (se distingue en Sentinel-2, con borde de unos 10 m) o aproximado.', 'fuentes': F, 'edificios': edificios, 'piezas': piezas})

# ---------------------------------------------------------------- techos
def tono(r):     # reflectancia → sRGB, aclarada para igualar el rango de los demás planteles
    g = [min(.94, v / 1e4 * 1.9) for v in r]; return '#' + ''.join(f'{round(255 * (12.92 * v if v < .0031308 else 1.055 * v ** (1 / 2.4) - .055)):02x}' for v in g)
escribir('referencia-aerea.json', {
    'fuente': 'Copernicus Sentinel-2 L2A (datos modificados de Copernicus Sentinel, 2026) y altura de dosel de Meta y World Resources Institute (CC BY 4.0)',
    'resumen': 'Sin Esri World Imagery en este plantel. El suelo, la vegetación y el tono de los ocho techos con nombre salen de Copernicus Sentinel-2 a 10 m por píxel, en una fecha húmeda y una seca de 2026. El mapa de altura de dosel de Meta y World Resources Institute (CC BY 4.0) no muestra árboles de 3 m o más en el predio, así que la maqueta no dibuja ninguno. Las construcciones sin identificar llevan un tono neutro por falta de dato.',
    'notaEntorno': 'Derivado de huellas de OSM y de Sentinel-2 a 10 m por píxel, sin visita: la barda, las líneas de juego, los cajones y las fachadas son aproximaciones. Cada pieza de arquitectura.json declara su certeza.',
    'azoteas': {**{ID[k]: tono(v) for k, v in sat['reflectanciaTechos'].items()}, **{'osm-' + k.replace('/', '-'): '#cfcac0' for k in E if k.startswith('overture/')}}, 'copas': [], 'pasto': [], 'pavimento': []})

# ---------------------------------------------------------------- croquis web
x0, z0, x1, z1 = min(p[0] for p in PREDIO), min(p[1] for p in PREDIO), max(p[0] for p in PREDIO), max(p[1] for p in PREDIO)
s = 1.1; u = lambda a: [[round((x - x0 + 20) * s), round((z - z0 + 20) * s)] for x, z in a]
el = []
def pon(i, nombre, tipo, a, detalle, corto='', altura=0, etiqueta=None):
    c = etiqueta or [sum(p[0] for p in a) / len(a), sum(p[1] for p in a) / len(a)]
    el.append({'id': i, 'nombre': nombre, **({'corto': corto} if corto else {}), 'tipo': tipo, 'altura': altura, 'poligono': u(a), 'etiqueta': u([c])[0], 'detalle': detalle})
pon('explanada', 'Explanada central', 'referencia', EXPLANADA, 'Superficie clara y despejada entre las aulas y los laboratorios. Se distingue en la imagen de satélite; su contorno es aproximado.', 'EXP')
pon('cancha-futbol', 'Cancha de futbol', 'referencia', H(W(847719751)), 'Cancha de césped con iluminación, según OpenStreetMap.', 'F')
pon('cancha-basquetbol', 'Cancha de básquetbol', 'referencia', H(W(1335185508)), 'Cancha con dos canastas, según OpenStreetMap.', 'B')
pon('estacionamiento', 'Estacionamiento', 'estacionamiento', H(W(847719744)), 'Estacionamiento de asfalto junto al acceso vehicular.', 'E', etiqueta=[224, 62])
for a, b, c, d, n, f, det in ident: pon(a, b, 'edificio', H(W(d)), det, c, 6 + 5 * n)
for i, n, x, z, d in (('acceso-peatonal', 'Acceso peatonal', 15, -10, 'Un andador de OpenStreetMap llega aquí desde la bahía del Circuito Cerro del Gato. Falta confirmar la puerta.'),
                      ('acceso-vehicular', 'Acceso vehicular', 262, 145, 'Puerta registrada en OpenStreetMap, junto al estacionamiento.')):
    pon(i, n, 'acceso', [[x - 4, z - 4], [x + 4, z - 4], [x + 4, z + 4], [x - 4, z + 4]], d, 'A')
M = {'nombre': 'UPIIZ', 'titulo': 'Unidad Profesional Interdisciplinaria de Ingeniería, Campus Zacatecas',
     'descripcion': 'Edificios, laboratorios, canchas y accesos de la unidad en Ciudad Administrativa, Zacatecas. El norte queda hacia arriba y las alturas son esquemáticas. Lo aproximado se indica en cada lugar.',
     'fuente': 'https://www.openstreetmap.org/way/847719752', 'atribucion': '© colaboradores de OpenStreetMap', 'urlAtribucion': 'https://www.openstreetmap.org/copyright',
     'ancho': round((x1 - x0 + 40) * s), 'alto': round((z1 - z0 + 40) * s), 'contorno': u(PREDIO)}
(AQUI / 'mapa.js').write_text('window.MAPA_IPN = {\n' + ''.join(f'  {k}: {json.dumps(v, ensure_ascii=False)},\n' for k, v in M.items()) + '  elementos: [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in el) + '\n  ]\n};\n', 'utf8')
print(f"{len(ident)} edificios con nombre, {len(piezas)} piezas, {len(el)} elementos del croquis")
