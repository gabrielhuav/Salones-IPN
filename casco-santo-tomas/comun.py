"""Herramientas comunes de las seis escuelas del Casco de Santo Tomás.

Cada escuela tiene su script (<slug>.py) con lo que se sabe de ella. Aquí están: el ajuste del plano oficial sobre las huellas
de Overture/OSM, la escritura de los archivos que lee el generador y el arbolado de Meta/WRI.

    python3 -m pip install numpy scipy shapely rasterio
    python3 generador-planteles/descargar_overture.py <slug>       # osm.json
    python3 casco-santo-tomas/<slug>.py [--copas]
"""
import json, math, pathlib, sys
import numpy as np
import shapely
import shapely.affinity
from scipy.interpolate import RBFInterpolator
from shapely.geometry import LineString, MultiPolygon, Point, Polygon
from shapely.ops import unary_union

RAIZ = pathlib.Path(__file__).resolve().parent.parent
K = math.pi * 6378137 / 180
CERTEZAS = {
    'osm': 'Huella de OpenStreetMap (ODbL 1.0).',
    'google': 'Huella de Google Open Buildings vía Overture Maps (ODbL 1.0).',
    'microsoft': 'Huella de Microsoft ML Buildings vía Overture Maps (ODbL 1.0).',
    'plano': 'Medida sobre el plano oficial, ya ajustado a las huellas de OSM.',
}
r2 = lambda v: round(float(v), 2)
anillo = lambda g: [[r2(x), r2(z)] for x, z in list(g.exterior.coords)[:-1]]
partes = lambda g: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > 0.2]
mayor = lambda g: max(partes(g), key=lambda p: p.area)


def testero(gg, cumple, lejos=0.35):
    """Punto y giro para un rótulo al centro del lado del rectángulo de `gg` con menor `cumple(x, z)`."""
    r = np.array(gg.minimum_rotated_rectangle.exterior.coords)[:4]; L = [(r[i], r[(i + 1) % 4]) for i in range(4)]; a, b = min(L, key=lambda l: cumple(*(l[0] + l[1]) / 2))
    m = (a + b) / 2; d = (b - a) / np.hypot(*(b - a)); n = np.array([-d[1], d[0]]); cc = gg.minimum_rotated_rectangle.centroid
    if np.dot(n, m - [cc.x, cc.y]) < 0: n = -n
    return dict(p=[r2(m[0] + n[0] * lejos), r2(m[1] + n[1] * lejos)], giroY=r2(math.atan2(n[0], n[1])))
def eje(g, metido=0.0):
    """Eje largo del rectángulo mínimo de un polígono, de poniente a oriente o de norte a sur."""
    r = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]
    if np.hypot(*(r[1] - r[0])) < np.hypot(*(r[2] - r[1])): r = np.roll(r, -1, axis=0)
    a, b = (r[0] + r[3]) / 2, (r[1] + r[2]) / 2; d = (b - a) / np.hypot(*(b - a)); a, b = a + d * metido, b - d * metido
    return sorted([tuple(a), tuple(b)], key=lambda q: q[0] + q[1])


class Escuela:
    def __init__(self, slug):
        self.slug, self.dir = slug, RAIZ / f'campus-{slug}'
        self.plantel = json.loads((RAIZ / 'generador-planteles/planteles.json').read_text('utf8'))[slug]
        self.osm = json.loads((self.dir / 'osm.json').read_text('utf8'))
        self.trazo = json.loads((RAIZ / f'casco-santo-tomas/trazos/{slug}.json').read_text('utf8'))
        c = [p for k in self.osm['contornos'] for p in k['puntos']]
        self.O = [round((min(v) + max(v)) / 2, 7) for v in zip(*c)]
        self.cos = math.cos(math.radians(self.O[0]))
        self.predio = unary_union([Polygon([self.xz(p) for p in k['puntos']]) for k in self.osm['contornos']])
        self.H, self.origen = {}, {}
        for e in self.osm['elementos']:
            if e['etiquetas'].get('building') and len(e.get('puntos', [])) > 3:
                self.H[e['osm']] = Polygon([self.xz(p) for p in e['puntos']]).buffer(0)
                s = e['etiquetas'].get('source', '')
                self.origen[e['osm']] = 'google' if 'Google' in s else 'microsoft' if 'Microsoft' in s else 'osm'
        self.T = {e['id']: e for e in self.trazo['elementos']}
        self.edificios, self.excluir, self.plano, self.piezas, self.sup, self.usados = [], [], [], [], {}, set()
        self.croquis, self.azoteas, self.barda, self.omitidos = {}, {}, None, []

    # grados ↔ metros (x al este, z al sur), con la misma proyección del generador
    def xz(self, p): return ((p[1] - self.O[1]) * K * self.cos, -(p[0] - self.O[0]) * K)
    def gr(self, x, z): return [round(self.O[0] - z / K, 8), round(self.O[1] + x / (K * self.cos), 8)]

    def id(self, corto):
        """Id completo a partir de sus últimas cifras (way) o de sus primeras letras (overture)."""
        q = [i for i in self.H if i == corto or i.endswith(corto) or i.startswith('overture/' + corto)]
        assert len(q) == 1, f'{self.slug}: {corto} → {q}'
        return q[0]
    def h(self, *cortos): return unary_union([self.H[self.id(c)] for c in cortos])

    def ajustar(self, pares, esquinas=False):
        """Plano oficial → metros. pares: [(ids del trazo, ids de huellas)]. Afín por mínimos cuadrados; con esquinas=True, placa delgada (láminas en perspectiva)."""
        a, b = [], []
        for t, o in pares:
            g, k = unary_union([self.poli(i) for i in t.split('+')]), self.h(*o.split('+'))
            a.append(g.centroid.coords[0]); b.append(k.centroid.coords[0])
        a, b = np.array(a), np.array(b)
        M, *_ = np.linalg.lstsq(np.c_[a, np.ones(len(a))], b, rcond=None)
        res = np.hypot(*(np.c_[a, np.ones(len(a))] @ M - b).T)
        self.residuo = {'pares': len(a), 'medio': r2(res.mean()), 'maximo': r2(res.max()), 'metodo': 'afín'}
        self.M = M
        self.f = lambda q: np.c_[q, np.ones(len(q))] @ M
        if esquinas:
            ca, cb = [], []
            for t, o in pares:
                g, k = unary_union([self.poli(i) for i in t.split('+')]), self.h(*o.split('+'))
                ra = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]; rb = np.array(k.minimum_rotated_rectangle.exterior.coords)[:4]
                pa, usados = self.f(ra), set()
                c0, c1 = pa.mean(0), rb.mean(0)
                for i in np.argsort(-np.hypot(*(pa - c0).T)):
                    j = min((j for j in range(4) if j not in usados), key=lambda j: np.hypot(*((pa[i] - c0) - (rb[j] - c1)))); usados.add(j)
                    ca.append(ra[i]); cb.append(rb[j])
            r = RBFInterpolator(np.array(ca), np.array(cb), kernel='thin_plate_spline', smoothing=esquinas if esquinas is not True else 1.0)
            self.f = lambda q: np.round(r(q), 4)
            self.residuo['metodo'] = 'placa delgada sobre las esquinas de los edificios'
            self.residuo['medio'] = r2(np.hypot(*(r(np.array(ca)) - np.array(cb)).T).mean())
        print(self.slug, 'ajuste', self.residuo)

    def poli(self, i): return Polygon(self.T[i]['poligono']).buffer(0)
    def p(self, i, dentro=0.3):
        """Polígono del trazo `i` en metros, recortado al predio."""
        g = shapely.transform(shapely.segmentize(self.poli(i), 60), self.f).simplify(0.15).buffer(0)
        return mayor(g.intersection(self.predio.buffer(-dentro))) if dentro is not None else g

    # ---- lo que va a la maqueta
    def edificio(self, id, geo, pisos, fuente, fachada=None, *, osm=None, nombre=None, corto=None, nota=None, tipo=None, azotea=None, incluye=None, origen=None, certeza=None):
        """geo: ids cortos de huellas (lista) o una geometría en metros. Una geometría va a huellas-plano.json con el origen que se diga."""
        t = self.T.get(id, {})
        e = {'id': id, 'pisos': pisos, 'pisosFuente': fuente}
        if isinstance(geo, (list, tuple)):
            ids = [self.id(c) for c in geo]; g = unary_union([self.H[i] for i in ids]); e['osm'] = ids; self.usados.update(ids)
            origen = origen or ' + '.join(dict.fromkeys(CERTEZAS[self.origen[i]] for i in ids))
        else:
            g = geo; e['osm'] = [f'plano/{id}'] if len(partes(g)) == 1 else [f'plano/{id}-{k + 1}' for k in range(len(partes(g)))]
            origen = origen or CERTEZAS['plano']
            for i, q in zip(e['osm'], partes(g)): self._al_plano(i, q, {'building': 'yes', 'source': origen})
        if id not in self.T: e['fueraDelCroquis'] = True
        if nombre or id not in self.T: e['nombre'] = nombre or id
        if corto is not None: e['corto'] = corto
        if tipo: e['tipo'] = tipo
        if incluye: e['incluye'] = incluye
        e['nota'] = ' '.join(x for x in (origen, nota) if x)
        if fachada: e['fachada'] = fachada
        if azotea: self.azoteas[id] = azotea
        self.edificios.append(e); self.croquis[id] = g
        return g

    def _al_plano(self, i, q, etiquetas):
        cierra = lambda a: a + a[:1]
        e = {'osm': i, 'etiquetas': etiquetas, 'puntos': cierra([self.gr(x, z) for x, z in anillo(q)])}
        self.plano.append(e)

    def superficie(self, id, tipo, g=None, *, deporte=None, nombre=None, linea=None, ancho=2.4, fuente=None, resta=None):
        """tipo: jardin, cancha, estacionamiento, plaza, andador o servicio. Sale del trazo `id` si no se da la geometría."""
        et = {'jardin': {'leisure': 'garden'}, 'cancha': {'leisure': 'pitch', 'surface': 'concrete', **({'sport': deporte} if deporte else {})}, 'estacionamiento': {'amenity': 'parking'},
              'plaza': {'area:highway': 'footway'}, 'andador': {'highway': 'footway'}, 'servicio': {'highway': 'service'}}[tipo]
        et = {**et, 'source': fuente or CERTEZAS['plano']}
        if linea is not None:
            self.plano.append({'osm': f'plano/{id}', 'etiquetas': et, 'puntos': [self.gr(*q) for q in linea]}); return
        g = self.p(id) if g is None else g.intersection(self.predio.buffer(-0.2))
        if resta is not None: g = g.difference(resta)
        g = g.buffer(-0.05).buffer(0.05)
        if not partes(g): return
        self.croquis[id] = mayor(g); self.sup[id] = (tipo, g, fuente or CERTEZAS['plano'])
        for k, q in enumerate(sorted(partes(g), key=lambda p: -p.area)):
            if q.area > 3: self._al_plano(f'plano/{id}' + (f'-{k + 1}' if k else ''), Polygon(q.exterior), et)
        return g

    def pieza(self, id, tipo, certeza, fuente, **k):
        for c in ('eje', 'poligono', 'p', 'puntos'):
            if c in k: k[c] = [r2(v) for v in k[c]] if c == 'p' else [[r2(a), r2(b)] for a, b in k[c]]
        self.piezas.append({'id': id, 'tipo': tipo, 'certeza': certeza, 'fuente': fuente, **k})

    def lineas(self, id, g, deporte, fuente, color='#f3f1e8', ancho=0.1, y=0.168):
        """Líneas de juego sobre el rectángulo de la cancha, con las proporciones de entorno.mjs. basketball, volleyball o soccer."""
        q = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]; a, b = q[1] - q[0], q[2] - q[1]
        if np.hypot(*a) < np.hypot(*b): a, b = b, a
        L, W, c = np.hypot(*a), np.hypot(*b), q.mean(0); u, v = a / L, b / W; l, w = L / 2 - 0.6, W / 2 - 0.6
        P = lambda *s: [tuple(c + u * i + v * j) for i, j in s]
        arco = lambda i, j, r, t0, t1, n=16: P(*[(i + r * math.cos(t0 + (t1 - t0) * k / n), j + r * math.sin(t0 + (t1 - t0) * k / n)) for k in range(n + 1)])
        R = lambda i0, j0, i1, j1: P((i0, j0), (i1, j0), (i1, j1), (i0, j1), (i0, j0))
        S = [R(-l, -w, l, w), P((0, -w), (0, w))]
        if deporte == 'basketball':
            fl, al = min(5.8, l * .42), min(4.9, w * .68); S.append(arco(0, 0, min(1.8, w * .25), 0, 2 * math.pi, 24))
            for s in (-1, 1): S += [R(s * l, -al / 2, s * (l - fl), al / 2), arco(s * (l - fl), 0, al * .37, math.pi / 2 * s, math.pi * (1.5 if s > 0 else .5))]
        elif deporte == 'volleyball':
            sv = min(6.4, l * .53); S += [P((s * sv, -w), (s * sv, w)) for s in (-1, 1)] + [P((-sv, 0), (sv, 0))]
        else:
            S.append(arco(0, 0, min(9.15, w * .27), 0, 2 * math.pi, 24)); fa, aa = min(16.5, l * .3), min(40.3, w * 1.2)
            for s in (-1, 1): S.append(R(s * l, -aa / 2, s * (l - fa), aa / 2))
        for k, e in enumerate(S): self.pieza(f'linea-{id}-{k + 1}', 'raya', 'aproximado', fuente + ' Trazo de las líneas aproximado.', eje=e, color=color, ancho=ancho, y=y)

    def cajones_junto(self, marcas, ocupado, dir, ns=(6, 5, 4, 3), radio=6):
        """Una hilera de cajones lo más cerca posible de cada marca del plano, sin tocar `ocupado`. Devuelve filas para la pieza «cajones» y sus polígonos."""
        u0 = np.array(dir) / np.hypot(*dir); v0 = np.array([-u0[1], u0[0]]); filas, pads = [], []; dentro = self.predio.buffer(-0.8); pasos = np.arange(-radio, radio + .1, 1.5)
        for i in marcas:
            c = np.array(self.p(i, None).centroid.coords[0]); mejor = None
            for n in ns:
                for u, v in ((u0, v0), (v0, u0)):
                    for dx in pasos:
                        for dz in pasos:
                            if mejor is not None and abs(dx) + abs(dz) >= mejor[0]: continue
                            p = c + u * dx + v * dz; R = Polygon([p - u * n * 1.25 - v * 2.5, p + u * n * 1.25 - v * 2.5, p + u * n * 1.25 + v * 2.5, p - u * n * 1.25 + v * 2.5])
                            if dentro.contains(R) and not R.intersects(ocupado): mejor = (abs(dx) + abs(dz), R, p - u * (n * 1.25 + .02) - v * 2.5, p + u * (n * 1.25 + .02) - v * 2.5)
                if mejor: break
            if mejor:
                filas.append(dict(a=[r2(k) for k in mejor[2]], b=[r2(k) for k in mejor[3]], hacia=1)); pads.append(mejor[1]); ocupado = unary_union([ocupado, mejor[1]])
                self.croquis[i] = mejor[1]; self.sup[i] = ('plaza', mejor[1], 'x')
        return filas, pads

    def fuera(self, corto, motivo): self.excluir.append({'osm': self.id(corto), 'motivo': motivo})

    # ---- arbolado
    def copas(self, duras, minimo=3, factor=1.0):
        previa = self.dir / 'referencia-aerea.json'
        if '--copas' not in sys.argv and previa.exists(): return json.loads(previa.read_text('utf8'))['copas']
        import rasterio
        from rasterio.warp import transform
        from rasterio.windows import from_bounds
        d = 260 / K
        u = '/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/023310032.tif'
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='50'), rasterio.open(u) as r:
            xs, ys = transform('EPSG:4326', r.crs, [self.O[1] - d, self.O[1] + d], [self.O[0] - d, self.O[0] + d])
            w = from_bounds(xs[0], ys[0], xs[1], ys[1], r.transform); a = r.read(1, window=w).astype(float); t = r.window_transform(w)
        mx, my = self.O[1] * K, 6378137 * math.log(math.tan(math.pi / 4 + math.radians(self.O[0]) / 2))
        alt = lambda x, z: a[min(a.shape[0] - 1, max(0, int((my - z / self.cos - t.f) / t.e))), min(a.shape[1] - 1, max(0, int((mx + x / self.cos - t.c) / t.a)))]
        rng = np.random.default_rng(20261224); x0, z0, x1, z1 = self.predio.bounds
        c = [(x + rng.uniform(-1.2, 1.2), z + rng.uniform(-1.2, 1.2)) for x in np.arange(x0, x1, 1.5) for z in np.arange(z0, z1, 1.5)]
        pts = shapely.points(np.array(c)); libre = shapely.contains(self.predio.buffer(-1), pts) & ~shapely.contains(duras, pts)
        c = sorted(((float(alt(x, z)), x, z) for (x, z), l in zip(c, libre) if l), reverse=True); copas = []
        for h, x, z in c:
            if h < minimo: break
            r = min(4.6, 1.3 + h * 0.17)
            if all(math.hypot(x - q[0], z - q[1]) > (r + q[2]) * 0.78 * factor for q in copas): copas.append([round(x, 1), round(z, 1), round(r, 1), round(min(h * 1.1, 24), 1)])
        return copas

    # ---- salida
    def guardar(self, fuente, notas=None, extra_duras=(), croquis=None, copas=None, abiertas=(), fuentes=None, arriates=False):
        esc = lambda n, d, s=1: (self.dir / n).write_text(json.dumps(d, ensure_ascii=False, indent=s) + '\n', 'utf8')
        masa = unary_union([g for e in self.edificios for g in partes(self.croquis[e['id']])])
        for i, g in self.H.items():
            if i in self.usados or i in {x['osm'] for x in self.excluir}: continue
            if g.intersection(masa).area > 0.35 * g.area: self.excluir.append({'osm': i, 'motivo': 'Se encima con una construcción ya dibujada; se conserva la de la lista de edificios.'})
        pega = [g.buffer(1.6) for e in self.edificios for g in partes(self.croquis[e['id']]) if e['id'] not in abiertas]
        duras = unary_union(pega + [g.buffer(0.8) for t, g, _ in self.sup.values() if t in ('cancha', 'plaza')] + [LineString(p['eje']).buffer(p.get('ancho', 1.5) / 2 + 0.8) for p in self.piezas if 'eje' in p and p['tipo'] != 'raya'] + list(extra_duras))
        c = self.copas(duras, **(copas or {}))
        if arriates:
            # El plano no pinta jardines: se supone suelo verde bajo las masas arboladas.
            firme = unary_union([masa.buffer(1.0)] + [g.buffer(0.5) for t, g, _ in self.sup.values()] + [LineString(p['eje']).buffer(p.get('ancho', 1.5) / 2 + 0.3) for p in self.piezas if 'eje' in p and p['tipo'] != 'raya'] + list(extra_duras)
                                + [LineString([self.xz(q) for q in e['puntos']]).buffer(1.5 if e['etiquetas']['highway'] != 'service' else 3) for e in self.osm['elementos'] if 'highway' in e['etiquetas'] and len(e.get('puntos', [])) > 1])
            verde = unary_union([Point(x, z).buffer(r * 0.75) for x, z, r, _ in c]).buffer(1.4).buffer(-1.4).difference(firme).intersection(self.predio.buffer(-0.3)).buffer(-0.5).buffer(0.5).simplify(0.4)
            for k, g in enumerate(sorted((g for g in partes(verde) if g.area > 12), key=lambda g: -g.area)):
                # un anillo simple por arriate: los huecos grandes se abren con un corte
                for h in g.interiors:
                    if Polygon(h).area > 6: c0 = Polygon(h).centroid; g = g.difference(LineString([(c0.x, c0.y), (c0.x, self.predio.bounds[3] + 1)]).buffer(0.05))
                for j, q in enumerate(partes(g)):
                    if q.area > 6: self._al_plano(f'plano/arriate-{k + 1}' + (f'-{j + 1}' if j else ''), Polygon(q.exterior), {'leisure': 'garden', 'source': 'Suelo verde supuesto bajo las masas arboladas de Meta/WRI, donde el plano oficial no pinta jardín.'})
        esc('huellas-plano.json', {'nota': 'Huellas y superficies medidas sobre el plano oficial de la escuela y colocadas en grados con el ajuste a OpenStreetMap. «source» dice de dónde sale cada una. No son un levantamiento.', 'plano': self.trazo['fuente'], 'ajuste': self.residuo, 'elementos': self.plano})
        esc('correspondencia.json', {'fuente': fuente, 'edificios': self.edificios, 'excluir': self.excluir, 'omitidos': self.omitidos, **({'barda': self.barda} if self.barda else {})})
        esc('arquitectura.json', {'nota': 'Piezas propias de la escuela. certeza: huella (dato vectorial), plano (medido sobre el plano oficial), foto (se ve en foto, posición aproximada), aproximado o decorativo.', 'edificios': {}, 'piezas': self.piezas})
        esc('referencia-aerea.json', {
            'fuente': 'Altura de dosel de 1 m de Meta y World Resources Institute (High Resolution Canopy Height Maps, CC BY 4.0) y plano oficial del IPN',
            'resumen': f'Sin Esri World Imagery en este plantel. Las {len(c)} copas candidatas y su altura salen de los mapas de altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0). Marcan masas arboladas reales; cada tronco es una estimación. Los tonos de azotea son aproximados.',
            'fuenteCopas': 'altura de dosel de Meta/WRI, 1 m',
            'notaEntorno': 'Derivado de huellas de OSM y Overture, del plano oficial del IPN, de fotografías institucionales y de la altura de dosel de Meta/WRI, sin visita: la barda, las líneas de juego, los cajones y las fachadas sin foto son aproximaciones.',
            'azoteas': {**{e['id']: '#bdb6aa' for e in self.edificios}, **{'osm-' + i.replace('/', '-'): '#c3bdb1' for i in self.H if i not in self.usados and i not in {x['osm'] for x in self.excluir}}, **self.azoteas}, 'copas': c, 'pasto': [], 'pavimento': []})
        self._croquis(croquis or {})
        if fuentes: self._documentos(fuentes)
        print(self.slug, len(self.edificios), 'construcciones,', len(self.plano), 'del plano,', len(self.piezas), 'piezas,', len(c), 'copas')

    def _croquis(self, cambios):
        """mapa.js con las medidas corregidas: norte arriba y la misma geometría de la maqueta."""
        todo = unary_union([self.predio] + [g for g in self.croquis.values()]); x0, z0, x1, z1 = todo.bounds
        s = round(min(1160 / (x1 - x0 + 16), 980 / (z1 - z0 + 16)), 2); u = lambda q: [[round((x - x0 + 8) * s), round((z - z0 + 8) * s)] for x, z in q]
        m, el = self.trazo, []
        E = {e['id']: e for e in self.edificios}
        for id in [*self.T, *[i for i in E if i not in self.T]]:
            t = dict(self.T.get(id, {'id': id, 'nombre': E.get(id, {}).get('nombre', id), 'tipo': 'edificio', 'corto': '', 'detalle': ''}))
            g = self.croquis.get(id)
            if g is None:
                if cambios.get(id) == 'quitar': continue
                g = self.p(id, None)
            assert partes(g), f'{self.slug}: {id} sin geometría'
            q = mayor(g); c = q.centroid if q.contains(q.centroid) else q.representative_point()
            t.update(poligono=u(anillo(q)), etiqueta=u([(c.x, c.y)])[0])
            if id in E and t['tipo'] == 'edificio':
                e = E[id]; t.update(altura=8 + 9 * e['pisos'], niveles=e['pisos'], fuenteNiveles=e['pisosFuente'])
            t.update(cambios.get(id) or {}); el.append(t)
        J = lambda v: json.dumps(v, ensure_ascii=False)
        cab = {'nombre': m['nombre'], 'titulo': m['titulo'], 'descripcion': m['descripcion'], 'fuente': m['fuente'], 'atribucion': '© colaboradores de OpenStreetMap', 'urlAtribucion': 'https://www.openstreetmap.org/copyright',
               'ancho': round((x1 - x0 + 16) * s), 'alto': round((z1 - z0 + 16) * s), 'metrosPorUnidad': round(1 / s, 4), 'contorno': u(anillo(mayor(self.predio))), 'predios': [u(anillo(p)) for p in partes(self.predio)]}
        cab.update({k: v for k, v in cambios.get('_', {}).items()})
        (self.dir / 'mapa.js').write_text('window.MAPA_IPN = {\n' + ''.join(f'  {k}: {J(v)},\n' for k, v in cab.items()) + '  elementos: [\n' + ',\n'.join('    ' + J(e) for e in el) + '\n  ]\n};\n', 'utf8')

    def _documentos(self, F):
        """README.md y FUENTES.md. F: {intro, fuentes: [(nombre, url, uso)], niveles, forma, sin_resultado, limites}."""
        s, m = self.slug, self.trazo; cel = lambda v: str(v).replace('|', '/')
        nom = lambda e: e.get('nombre') or self.T[e['id']]['nombre']
        origen = {k: sum(1 for i in self.usados if self.origen[i] == k) for k in ('osm', 'google', 'microsoft')}
        enc = lambda ids: ', '.join(f'[{i}](https://www.openstreetmap.org/{i})' if i.startswith('way/') else f'`{i}`' for i in ids)
        (self.dir / 'FUENTES.md').write_text(f"""# {m['nombre']} · fuentes

Consulta del 24 de diciembre de 2026. Las láminas y fotografías se miraron en su sitio; no se guardan en el repositorio. Google Maps no se calcó ni se midió.

| Qué | Fuente | Licencia o uso |
| --- | --- | --- |
| Contorno, huellas y caminos | OpenStreetMap vía [Overture Maps]({'https://docs.overturemaps.org/attribution/'}) {self.osm['consulta'].split('release/')[1].split('/')[0]} | ODbL 1.0, © colaboradores de OpenStreetMap |
| Huellas que OSM no traza | Google Open Buildings y Microsoft ML Buildings, vía Overture Maps | ODbL 1.0 |
| Altura y lugar de los árboles | [High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forests/), Meta y World Resources Institute | CC BY 4.0 |
""" + ''.join(f'| {cel(u)} | [{cel(n)}]({w}) | Consulta; sólo datos y rasgos |\n' for n, w, u in F['fuentes']) + f"""
## Cómo se colocó el plano oficial

Se ajustó sobre {self.residuo['pares']} huellas ({self.residuo['metodo']}). El error medio es de {self.residuo['medio']} m y el máximo de {self.residuo.get('maximo', '—')} m. Lo que sólo sale del plano hereda ese error. Está en [huellas-plano.json](huellas-plano.json), con el origen de cada polígono.

## Construcciones

| Nombre | Niveles | Origen de los niveles | Huella |
| --- | ---: | --- | --- |
""" + ''.join(f"| {cel(nom(e))} | {e['pisos']} | {cel(e['pisosFuente'])} | {enc(e['osm'])}. {cel(e['nota'])} |\n" for e in self.edificios) + """
## Huellas que no se usaron

""" + (''.join(f"- `{x['osm']}`: {x['motivo']}\n" for x in self.excluir) or 'Ninguna.\n') + """
## Forma de los edificios

""" + ''.join(f"- **{nom(e)}:** {e['fachada']['fuente']}\n" for e in self.edificios if e.get('fachada', {}).get('fuente')) + '\n## Límites\n\n' + ''.join(f'- {x}\n' for x in F['limites'] + ['Cada nivel mide 3.4 m por supuesto, salvo casetas y techumbres; ninguna altura se midió.', 'La maqueta es plana. No se consultó Esri World Imagery, porque la red de esta sesión no lo permite, y no hubo visita.']), 'utf8')
        (self.dir / 'README.md').write_text(f"""# {m['nombre']}

{F['intro']} Abre [el croquis](index.html) para buscar un lugar, o el [visor de maquetas](../generador-planteles/Visor_planteles_autonomo.html) para verla en 3D.

![Plano 2D](plano_2d.png)

| Archivo | Contenido |
| --- | --- |
| [REVISION_50_ZONAS.md](REVISION_50_ZONAS.md) | Qué hay en cada zona, qué se hizo, con qué fuente y qué falta. |
| [FUENTES.md](FUENTES.md) | De dónde sale cada dato, con su licencia. |
| [MAPA_MOVIL.md](MAPA_MOVIL.md) | Ficha del plano y del modelo que usa la app. |
| [correspondencia.json](correspondencia.json) | Identificación, niveles y fachada de cada construcción. |
| [huellas-plano.json](huellas-plano.json) | Lo medido sobre el plano oficial. |
| [arquitectura.json](arquitectura.json) | Piezas propias, con su certeza. |

## Qué es aproximado

""" + ''.join(f'- {x}\n' for x in F['aproximado']) + f"""
## Volver a generarlo

```sh
python3 generador-planteles/descargar_overture.py {s}
python3 casco-santo-tomas/{s.replace('-', '_')}.py --copas
node generador-planteles/construir-maqueta.mjs {s}
node generador-planteles/servidor.mjs            # exportar GLB y PNG desde el visor
node casco-santo-tomas/zonas.mjs {s}
node generador-planteles/documentar.mjs {s}
```
""", 'utf8')
