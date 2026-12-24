"""Revisión por 50 zonas de los planteles descargados de Overture.

Uso: python3 generador-planteles/revisar-zonas.py <slug> [<slug>…]      (necesita shapely)

Parte el predio en 50 zonas de la misma área: 10 franjas a lo largo de su eje mayor y 5 celdas en cada una, así que
ninguna cae fuera. Para cada zona compara la maqueta con las huellas de Google Open Buildings y escribe:
  campus-<slug>/zonas.json                    contorno en metros locales, contenido, fuentes y pendientes
  campus-<slug>/REVISION_50_ZONAS_<fecha>.md  la tabla legible
  campus-<slug>/plano_zonas.svg               plano con las zonas numeradas
Todo sale de los datos del repositorio; nada de la tabla se escribe a mano.
"""
import json, math, pathlib, re, sys
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FECHA = '2026-12-24'
FRANJAS, CELDAS = 10, 5
K = math.pi * 6378137 / 180
NOMBRE_SUPERFICIE = {'cancha': 'cancha', 'pista': 'pista', 'jardin': 'jardín', 'estacionamiento': 'estacionamiento', 'plaza': 'plaza o andador', 'pavimento': 'pavimento', 'agua': 'agua'}
NOMBRE_PIEZA = {'torreAgua': 'torre de agua'}


def leer(ruta):
    return json.loads(ruta.read_text(encoding='utf8'))


def poligono(p):
    return Polygon(p['exterior'], p.get('interiores') or None).buffer(0)


def corte(forma, eje, fraccion):
    """Coordenada que deja la fracción pedida del área de un lado (0: x, 1: z)."""
    a, b = forma.bounds[eje], forma.bounds[eje + 2]
    for _ in range(60):
        m = (a + b) / 2
        lado = box(-1e4, -1e4, m, 1e4) if eje == 0 else box(-1e4, -1e4, 1e4, m)
        if forma.intersection(lado).area < forma.area * fraccion:
            a = m
        else:
            b = m
    return (a + b) / 2


def partir(predio):
    rect = predio.minimum_rotated_rectangle.exterior.coords
    lado = max(((rect[i], rect[i + 1]) for i in range(2)), key=lambda s: math.dist(*s))
    giro = math.degrees(math.atan2(lado[1][1] - lado[0][1], lado[1][0] - lado[0][0]))
    # La numeración empieza en el extremo norte del predio (z crece hacia el sur).
    if math.sin(math.radians(giro)) < 0:
        giro += 180
    recto = affinity.rotate(predio, -giro, origin=(0, 0))
    zonas, xs = [], [-1e4] + [corte(recto, 0, i / FRANJAS) for i in range(1, FRANJAS)] + [1e4]
    for i in range(FRANJAS):
        franja = recto.intersection(box(xs[i], -1e4, xs[i + 1], 1e4))
        zs = [-1e4] + [corte(franja, 1, j / CELDAS) for j in range(1, CELDAS)] + [1e4]
        zonas += [affinity.rotate(franja.intersection(box(-1e4, zs[j], 1e4, zs[j + 1])), giro, origin=(0, 0)) for j in range(CELDAS)]
    return zonas


def partes(g):
    return [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and p.area > 0.05]


def may(t):
    return t[0].upper() + t[1:]


def lista(textos):
    return '; '.join(dict.fromkeys(t for t in textos if t))


def revisar(slug):
    d = RAIZ / f'campus-{slug}'
    m, corr, google, cro = (leer(d / n) for n in ('maqueta.json', 'correspondencia.json', 'huellas-google.json', 'croquis.json'))
    det, ent = m['entorno']['detallesZonas'], m['entorno']
    predio = unary_union([Polygon(a) for a in m['predio']])
    lat0, lon0 = m['unidad']['origen'] if isinstance(m['unidad'].get('origen'), list) else origen(d)
    aM = lambda q: ((q[1] - lon0) * K * math.cos(math.radians(lat0)), -(q[0] - lat0) * K)
    detectadas = [(h['confianza'], Polygon([aM(q) for q in h['puntos']]).buffer(0)) for h in google['huellas']]
    osm = {e['osm']: e for e in leer(d / 'osm.json')['elementos']}
    excluidas = []
    for e in m['excluidos']:
        x = osm.get(e['osm'])
        if x and x.get('puntos'):
            excluidas.append((e, Polygon([aM(q) for q in x['puntos']]).buffer(0)))
    edificios = [(e, unary_union([poligono(p) for p in e['poligonos']])) for e in m['edificios']]
    oficial = det['ajuste'] is not None
    superficies = [(s['tipo'], None, 'OSM', poligono(p)) for s in m['superficies'] for p in s['poligonos']]
    superficies += [(s['tipo'], s.get('nombre'), 'croquis oficial', Polygon(s['poligono']).buffer(0)) for s in det['superficiesExtra']]
    caminos = [LineString(c['puntos']) for c in m['caminos'] if len(c['puntos']) > 1]
    arboles = [('OSM', p) for p in m['arboles']] + [('croquis oficial', p) for p in ent.get('arbolesCroquis') or []] + [('ilustrativo', p) for p in ent['arbolesIlustrativos']]
    grupos = {}
    for p in det['piezas']:
        if 'x' in p:
            grupos.setdefault(p['grupo'], (p['x'], p['z'], p['fuente']))
        elif p.get('puntos') or p.get('poligono'):
            q = Polygon(p.get('puntos') or p['poligono']).centroid
            grupos.setdefault(p['grupo'], (q.x, q.y, p['fuente']))
    accesos = [(a.get('nombre'), a['en']) for a in cro.get('accesos', [])]

    zonas = []
    for i, z in enumerate(partir(predio), 1):
        hay, hecho, falta, contraste = [], [], [], []
        dentro = [(e, g) for e, g in edificios if g.intersection(z).area > 1]
        for e, g in dentro:
            nombre = e['nombre'] if e['identificado'] else 'Construcción sin nombre en las fuentes'
            fuente = e.get('fuenteHuella') or ('OSM' if (e['osm'] or [''])[0].startswith(('way', 'relation')) else 'Microsoft ML Buildings')
            hay.append(f"{nombre} (huella: {fuente})")
            hecho.append(f"Volumen de {e['pisos']} {'nivel' if e['pisos'] == 1 else 'niveles'}" + (', fachada con los colores de la escuela' if e.get('estilo') else ''))
            if e.get('nota'):
                hecho.append(e['nota'].rstrip('.'))
            corto = (e['corto'] or nombre) if e['identificado'] else 'la construcción sin nombre'
            if e.get('aproximado'):
                falta.append(f'medir la huella de {corto}')
            if e['pisosFuente'].startswith('Estimado'):
                falta.append(f'confirmar los niveles de {corto}')
            if not e['identificado']:
                falta.append('confirmar el uso de la construcción sin nombre')
            mejor = max(detectadas, key=lambda h: h[1].intersection(g).area, default=None)
            comun = mejor[1].intersection(g).area if mejor else 0
            iou = comun / (mejor[1].area + g.area - comun) if mejor else 0
            contraste.append(f"{may(corto)}: " + ('su huella es la de Google y el croquis la confirma' if 'Google' in fuente else f'coincide con Google ({iou:.0%} de traslape)' if iou >= .5 else f'Google sólo cubre una parte ({comun / g.area:.0%})' if comun / g.area >= .15 else 'Google no la detecta'))
        for tipo, nombre, fuente, g in superficies:
            a = g.intersection(z).area
            if a > 4:
                hay.append(f"{nombre or NOMBRE_SUPERFICIE.get(tipo, tipo).capitalize()} ({fuente})")
                if tipo == 'cancha':
                    hecho.append('Cancha con sus líneas de juego')
                elif tipo == 'estacionamiento':
                    hecho.append('Estacionamiento con cajones y autos')
                elif tipo in ('plaza', 'pavimento', 'jardin'):
                    hecho.append({'plaza': 'Piso de plaza o andador', 'pavimento': 'Pavimento', 'jardin': 'Jardín'}[tipo])
                if fuente != 'OSM':
                    falta.append('ajustar en sitio las superficies tomadas del croquis')
        for nombre, (x, y, fuente) in grupos.items():
            if z.contains(Point(x, y)):
                hecho.append(f"{re.sub(r'(-osm)?-[0-9]+$', '', nombre).replace('-', ' ').capitalize()} ({fuente.split(';')[0].split(',')[0].rstrip('.')})")
        n = {f: sum(z.contains(Point(p[0], p[1])) for g, p in arboles if g == f) for f in ('OSM', 'croquis oficial', 'ilustrativo')}
        for f, c in n.items():
            if c:
                (hecho if f == 'ilustrativo' else hay).append(f"{c} {'árbol' if c == 1 else 'árboles'} " + ({'ilustrativo': 'ilustrativo' if c == 1 else 'ilustrativos'}.get(f) or f'({f})'))
        if n['ilustrativo']:
            falta.append('posición real de los árboles')
        if any(c.intersection(z).length > 2 for c in caminos):
            hay.append('Caminos (OSM)')
            hecho.append('Andadores o vialidad')
        for nombre, en in accesos:
            if z.distance(Point(en)) < 3:
                hay.append(f'{nombre} (croquis oficial)')
                hecho.append('Vano en la barda')
        if z.boundary.intersection(predio.boundary.buffer(.05)).length > 1:
            hecho.append('Barda en el lindero de OSM')
        for e, g in excluidas:
            if g.centroid.within(z) or g.intersection(z).area > g.area / 2:
                contraste.append(f"Detección automática de {g.area:.0f} m² no incluida: {e['motivo'][0].lower()}{e['motivo'][1:].rstrip('.')}")
                if 'confirmar' in e['motivo'] or 'confirmada' in e['motivo']:
                    falta.append('comprobar en sitio la detección no incluida')
        modelo = unary_union([g for _, g in edificios] + [g for _, g in excluidas]) if edificios else Polygon()
        sueltas = [(c, g) for c, g in detectadas if g.centroid.within(z) and g.intersection(modelo).area < g.area * .15]
        for c, g in sueltas:
            contraste.append(f'Google detecta {g.area:.0f} m² (confianza {c:.2f}) sin respaldo en el croquis ni en OSM; no se dibuja')
            falta.append('comprobar en sitio la detección no incluida')
        for p in corr['omitidos']:
            if p.get('en') and z.distance(Point(p['en'])) < .01:
                falta.append(p['motivo'][0].lower() + p['motivo'][1:].rstrip('.'))
        zonas.append({
            'id': f'Z{i:02d}', 'areaM2': round(z.area, 1), 'centro': [round(z.representative_point().x, 1), round(z.representative_point().y, 1)],
            'poligonos': [[[round(x, 2), round(y, 2)] for x, y in p.exterior.coords[:-1]] for p in partes(z)],
            'construcciones': [e['id'] for e, _ in dentro],
            'hay': lista(hay) or 'Terreno libre: ni el croquis ni OSM dibujan nada', 'contraste': lista(contraste) or 'Sin construcciones en ninguna fuente',
            'hecho': lista(hecho) or 'Suelo del predio', 'falta': lista(falta) or 'comprobar con imagen aérea que siga libre' if not hay else lista(falta) or 'nada pendiente con las fuentes disponibles',
        })
    salida = {'fecha': FECHA, 'metodo': f'{FRANJAS} franjas de igual área a lo largo del eje mayor del predio y {CELDAS} celdas de igual área en cada franja; metros locales de maqueta.json (x este, z sur).', 'zonas': zonas}
    (d / 'zonas.json').write_text(json.dumps(salida, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')

    total = sum(z['areaM2'] for z in zonas)
    con = lambda f: sum(1 for z in zonas if f(z))
    a = det['ajuste']
    md = [f"# {cro['titulo']} · Revisión por 50 zonas · 24 de diciembre de 2026", '',
          f'El predio ({total:,.0f} m²) se parte en **50 zonas de {total / 50:,.0f} m²**, todas adentro. La numeración empieza en la franja del extremo norte; el plano numerado es [`plano_zonas.svg`](plano_zonas.svg) y los contornos están en [`zonas.json`](zonas.json).', '',
          f"- **Zonas con construcciones:** {con(lambda z: z['construcciones'])} de 50.",
          f"- **Construcciones:** {len(edificios)}, de ellas {sum(1 for e, _ in edificios if e.get('aproximado'))} con huella aproximada (≈ en el visor).",
          f"- **Ajuste del croquis oficial a las huellas:** error medio de {a['errorValidacionMetros']} m y máximo de {a['errorMaximoMetros']} m, quitando un punto a la vez. Lo que sólo sale del croquis tiene ese margen." if a else '- Sin ajuste de croquis.',
          '- **Contraste:** cada construcción se compara con Google Open Buildings v3 (mayo de 2023). Las detecciones sin respaldo en el croquis ni en OSM no se dibujan.',
          '- **Sin imagen aérea:** el arbolado ilustrativo y el tono de las azoteas quedan por contrastar, como se hizo en los demás planteles.', '',
          '| Zona | Qué hay y su fuente | Contraste | Qué se hizo | Qué falta |', '| --- | --- | --- | --- | --- |']
    md += [f"| `{z['id']}` | {z['hay']}. | {may(z['contraste'])}. | {z['hecho']}. | {may(z['falta'])}. |" for z in zonas]
    generales = [p for p in corr['omitidos'] if not p.get('en')]
    if generales:
        md += ['', '## Pendientes sin zona', ''] + [f"- {p['motivo']}" for p in generales]
    md += ['', '© colaboradores de OpenStreetMap, Overture Maps Foundation (ODbL) · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0). Se genera con `python3 generador-planteles/revisar-zonas.py ' + slug + '`.', '']
    (d / f'REVISION_50_ZONAS_{FECHA}.md').write_text('\n'.join(md), encoding='utf8')
    (d / 'plano_zonas.svg').write_text(plano(m['unidad'].get('nombre') or slug, predio, edificios, superficies, zonas), encoding='utf8')
    print(f"{slug}: 50 zonas de {total / 50:.0f} m², {con(lambda z: z['construcciones'])} con construcciones")


def origen(d):
    c = [q for x in leer(d / 'osm.json')['contornos'] for q in x['puntos']]
    return tuple(round((min(v) + max(v)) / 2, 7) for v in zip(*c))


def plano(titulo, predio, edificios, superficies, zonas):
    E, mg = 5, 60
    x0, z0, x1, z1 = predio.bounds
    # Un predio angosto se centra en un lienzo donde caben el título, la leyenda y el aviso.
    w = max(1180, round((x1 - x0) * E + mg * 2))
    mx = round((w - (x1 - x0) * E) / 2)
    h = round((z1 - z0) * E + mg * 2 + 40)
    P = lambda a: ' '.join(f'{(x - x0) * E + mx:.0f},{(z - z0) * E + mg + 30:.0f}' for x, z in a)
    color = {'cancha': '#a9c98f', 'pista': '#d9a184', 'jardin': '#cfe0b4', 'estacionamiento': '#d3d1cb', 'plaza': '#e6ded2', 'pavimento': '#e3e1db'}
    tam = max(15, round(math.sqrt(predio.area / 50) * E * .2))
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" font-family="Liberation Sans, Arial, sans-serif">', f'<title>{titulo}: 50 zonas de revisión</title>', f'<rect width="{w}" height="{h}" fill="#fffdf8"/>',
         f'<text x="{mg}" y="42" font-size="26" font-weight="700" fill="#741d3c">{titulo} · 50 zonas</text>']
    s += [f'<polygon points="{P(p.exterior.coords[:-1])}" fill="#eef0e4" stroke="#5d5a55" stroke-width="4"/>' for p in partes(predio)]
    s += [f'<polygon points="{P(p.exterior.coords[:-1])}" fill="{color.get(t, "#e6ded2")}"/>' for t, _, _, g in superficies for p in partes(g.intersection(predio))]
    s += [f'<polygon points="{P(p.exterior.coords[:-1])}" fill="{"#c9a3ae" if e.get("aproximado") else "#741d3c"}"/>' for e, g in edificios for p in partes(g)]
    s += [f'<polygon points="{P(p)}" fill="none" stroke="#1f4a94" stroke-width="2"/>' for z in zonas for p in z['poligonos']]
    for estilo in ('fill="none" stroke="#fffdf8" stroke-width="5" stroke-linejoin="round"', 'fill="#12305f"'):
        s += [f'<text x="{(z["centro"][0] - x0) * E + mx:.0f}" y="{(z["centro"][1] - z0) * E + mg + 30 + tam * .35:.0f}" font-size="{tam}" font-weight="700" text-anchor="middle" {estilo}>{int(z["id"][1:])}</text>' for z in zonas]
    s += [f'<text x="{mg}" y="{h - 34}" font-size="17" fill="#4f4b48">Vino: huella de OSM o Microsoft · rosa: huella aproximada · azul: zonas</text>',
          f'<text x="{mg}" y="{h - 12}" font-size="15" fill="#4f4b48">© colaboradores de OpenStreetMap, Overture Maps Foundation, Microsoft, Google Open Buildings</text>',
          f'<text x="{w - mg}" y="{h - 34}" font-size="22" font-weight="700" text-anchor="end" fill="#741d3c">copyright @gabrielhuav</text>', '</svg>', '']
    return '\n'.join(s)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for s in sys.argv[1:]:
        revisar(s)
