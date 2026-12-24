#!/usr/bin/env python3
"""Mide el campus con datos satelitales abiertos y guarda sólo los resultados en observado.json (ninguna imagen).

    python3 -m pip install numpy scipy shapely rasterio requests pyarrow
    python3 generador-planteles/descargar_overture.py upiig 2026-12-16.0     # osm.json
    python3 campus-upiig/observar.py

  · Alturas: Google Open Buildings 2.5D Temporal, 2016 a 2023 (CC BY 4.0).
  · Tonos de azotea y vegetación: Sentinel-2 L2A de Copernicus, 10 m, promedio de fechas despejadas de 2026.
  · Copas: altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0).
  · Canal, puentes y lugares con nombre: Overture Maps.
Metros locales del generador: x al este y z al sur desde el centro del contorno.
"""
import concurrent.futures as cf, json, math, os, pathlib, re, sys
import numpy as np, rasterio, requests
from rasterio.features import rasterize, shapes
from rasterio.transform import from_origin
from rasterio.warp import transform
from rasterio.windows import from_bounds
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.optimize import minimize
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon, shape

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent / 'generador-planteles'))
import descargar_overture as ov
VERSION, ANIOS = '2026-12-16.0', range(2016, 2024)
os.environ['GDAL_DISABLE_READDIR_ON_OPEN'] = 'EMPTY_DIR'
osm = json.loads((AQUI / 'osm.json').read_text('utf8'))
K = math.pi * 6378137 / 180
_c = osm['contornos'][0]['puntos']
O = [round((min(v) + max(v)) / 2, 7) for v in zip(*_c)]
KX = K * math.cos(math.radians(O[0]))
xz = lambda p: ((p[1] - O[1]) * KX, -(p[0] - O[0]) * K)
PREDIO = Polygon([xz(p) for p in _c])
r1 = lambda pts: [[round(float(x), 1), round(float(z), 1)] for x, z in pts]

# Malla común de 0.5 m
X0, Z0, X1, Z1, PX = -400, -290, 400, 290, 2
GX, GZ = np.meshgrid(np.arange(X0, X1, 1 / PX) + .25, np.arange(Z0, Z1, 1 / PX) + .25)
LON, LAT, MALLA = O[1] + GX / KX, O[0] - GZ / K, from_origin(X0, -Z0, 1 / PX, 1 / PX)
mascara = lambda g: rasterize([(Polygon([(x, -z) for x, z in g.exterior.coords]), 1)], GX.shape, transform=MALLA).astype(bool)
def llevar(a, t, crs, orden=0):
    x, y = transform('EPSG:4326', crs, LON.ravel(), LAT.ravel())
    c, r = (np.array(x) - t.c) / t.a - .5, (np.array(y) - t.f) / t.e - .5
    return map_coordinates(a, [r, c], order=orden, mode='constant' if orden == 0 else 'nearest').reshape(GX.shape)
def ventana(url, margen, banda=1):
    with rasterio.open('/vsicurl/' + url) as r:
        xs, ys = transform('EPSG:4326', r.crs, [O[1] - 420 / KX, O[1] + 420 / KX], [O[0] - 310 / K, O[0] + 310 / K])
        w = from_bounds(min(xs) - margen, min(ys) - margen, max(xs) + margen, max(ys) + margen, r.transform).round_offsets().round_lengths()
        return r.read(banda, window=w).astype(float), r.window_transform(w), r.crs
correr = lambda a, dx, dz: np.roll(a, (round(dz * PX), round(dx * PX)), (0, 1))

huellas = {e['osm']: (Polygon([xz(p) for p in e['puntos']]), e['etiquetas'].get('source', '')) for e in osm['elementos'] if 'building' in e['etiquetas']}

# ---------------------------------------------------------------- alturas
GOB = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/842bc_{}_06_30/tile_w2Fqt0IoSVM.tif'
def altura(a):
    b, t, crs = ventana(GOB.format(a), 5, 2)
    return llevar(b, t, crs)
with cf.ThreadPoolExecutor(8) as ex: H = np.array(list(ex.map(altura, ANIOS)))
# La capa de alturas y las huellas de Microsoft salen de imágenes distintas: se busca el corrimiento que mejor las encima.
grandes = np.zeros(GX.shape)
for g, f in huellas.values():
    if f.startswith('Microsoft') and g.area > 400: grandes += mascara(g)
tope = np.minimum(H.mean(0), 8)
corr = max(((correr(tope, dx, dz) * grandes).sum(), dx, dz) for dx in np.arange(0, 14, .5) for dz in np.arange(0, 12, .5))[1:]
HM = np.array([correr(h, *corr) for h in H])
alturas = {}
for i, (g, f) in huellas.items():
    capa = HM if f.startswith('Microsoft') else H              # las de Google ya están en el marco de la capa
    m = mascara(g.buffer(-1.5) if g.area > 150 else g)
    por = [round(float(np.median(h[m])), 1) for h in capa]
    alturas[i] = {'area': round(g.area), 'anios': por, 'mediana': round(float(np.median(por)), 1), 'p90': round(float(np.percentile(np.median(capa, 0)[m], 90)), 1)}

# Biblioteca: triángulo que mejor cubre el volumen del extremo noroeste, ausente en las huellas vectoriales.
med = HM.mean(0); w = (GX > -225) & (GX < -160) & (GZ > -250) & (GZ < -190); m = med[w] > 4.2; px, pz = GX[w], GZ[w]
def falta(v):
    p = v.reshape(3, 2); s = np.array([(p[(i + 1) % 3][0] - p[i][0]) * (pz - p[i][1]) - (p[(i + 1) % 3][1] - p[i][1]) * (px - p[i][0]) for i in range(3)])
    d = (s > 0).all(0) | (s < 0).all(0); return 1 - (d & m).sum() / (d | m).sum()
sol = min((minimize(falta, np.array([-204, -236, -170, -232, -207, -202.]) + np.random.default_rng(k).normal(0, 1.5, 6), method='Nelder-Mead', options={'maxiter': 600}) for k in range(6)), key=lambda r: r.fun)
tri = Polygon(sol.x.reshape(3, 2)); mt = mascara(tri.buffer(-2))
biblioteca = {'triangulo': r1(sol.x.reshape(3, 2)), 'coincidencia': round(1 - sol.fun, 2), 'area': round(tri.area), 'anios': [round(float(np.median(h[mt])), 1) for h in HM]}
biblioteca['mediana'] = round(float(np.median(biblioteca['anios'])), 1)

# ---------------------------------------------------------------- Sentinel-2
S2 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
def fechas(mes):
    t = requests.get(S2, params={'list-type': '2', 'prefix': f'sentinel-s2-l2a-cogs/14/Q/KJ/2026/{mes}/', 'delimiter': '/'}, timeout=30).text
    return [p for p in re.findall(r'<Prefix>([^<]+)</Prefix>', t) if p.count('/') == 7]
def escena(p):
    try:
        if np.isin(ventana(S2 + p + 'SCL.tif', 0)[0], (0, 1, 3, 8, 9, 10)).mean() > .01: return None
        b = [ventana(S2 + p + f'{k}.tif', 40) for k in ('B04', 'B03', 'B02', 'B08')]
        return p.split('/')[6], np.array([q[0] for q in b]), b[0][1], b[0][2]
    except (rasterio.errors.RasterioError, IndexError): return None
with cf.ThreadPoolExecutor(12) as ex: ESC = [e for e in ex.map(escena, [p for m in range(1, 13) for p in fechas(m)]) if e]
ESC = [e for e in ESC if e[1].shape == ESC[0][1].shape]
S = np.array([llevar(b, ESC[0][2], ESC[0][3], 3) for b in np.mean([e[1] for e in ESC], 0)])
NDVI = (S[3] - S[0]) / (S[3] + S[0])
def tono(m):
    v = np.clip((S[:3][:, m].mean(1) - 250) / 4200, 0, 1) ** .55
    return '#' + ''.join(f'{round(255 * c):02x}' for c in v)
nucleo = lambda g: g.buffer(-3) if g.buffer(-3).area > 20 else g
tonos = {i: tono(mascara(nucleo(Polygon([(x - 5, z - 2.5) for x, z in g.exterior.coords]) if f.startswith('Microsoft') else g))) for i, (g, f) in huellas.items() if g.area > 45}
verdes = []
suave = np.where(mascara(PREDIO), gaussian_filter(NDVI, 3), 0)
for g, v in shapes((suave > .33).astype('uint8'), transform=MALLA):
    p = shape(g).simplify(2).buffer(0)
    if v and p.area > 60 and p.geom_type == 'Polygon':
        verdes.append({'exterior': r1([(x, -y) for x, y in p.exterior.coords[:-1]]), 'interiores': [r1([(x, -y) for x, y in h.coords[:-1]]) for h in p.interiors if Polygon(h).area > 40]})

# ---------------------------------------------------------------- copas
C = llevar(*ventana('https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/023301113.tif', 5))
rng = np.random.default_rng(20261224); copas = []; dentro = PREDIO.buffer(-.8)
cand = []
for x in np.arange(-380, 380, 1.5):
    for z in np.arange(-270, 270, 1.5):
        a, b = x + rng.uniform(-.7, .7), z + rng.uniform(-.7, .7); h = float(C[min(GX.shape[0] - 1, int((b - Z0) * PX)), min(GX.shape[1] - 1, int((a - X0) * PX))])
        if h >= 2 and dentro.contains(Point(a, b)): cand.append((h, a, b))
for h, x, z in sorted(cand, reverse=True):
    r = min(4, 1.3 + h * .2)
    if all(math.hypot(x - q[0], z - q[1]) > (r + q[2]) * .74 for q in copas): copas.append([round(x, 1), round(z, 1), round(r, 1), round(h * 1.1, 1)])

# ---------------------------------------------------------------- canal, puentes y lugares con nombre
d = .0045; bb = (O[1] - d, O[0] - d, O[1] + d, O[0] + d)
def tema(t, k):
    with cf.ThreadPoolExecutor(10) as ex: return [r for fs in ex.map(lambda a: ov.leer(a, bb), ov.listar(f'release/{VERSION}/theme={t}/type={k}/')) for r in fs]
lin = lambda r: LineString([xz((c[1], c[0])) for c in wkb.loads(r['geometry']).coords])
canal = [{'osm': ov.id_osm(r), 'eje': r1(p.coords)} for r in tema('base', 'water') if wkb.loads(r['geometry']).geom_type == 'LineString' for q in [lin(r).intersection(PREDIO)] for p in (q.geoms if q.geom_type.startswith('Multi') else [q]) if p.length > 5]
puentes = [{'osm': ov.id_osm(r), 'eje': r1(lin(r).coords)} for r in tema('base', 'infrastructure') if r['class'] == 'bridge' and wkb.loads(r['geometry']).geom_type == 'LineString' and lin(r).intersects(PREDIO)]
lugares = []
for r in tema('places', 'place'):
    g = wkb.loads(r['geometry']); p = Point(xz((g.y, g.x)))
    if PREDIO.contains(p): lugares.append({'nombre': r['names']['primary'], 'fuente': r['sources'][0]['dataset'], 'confianza': round(r.get('confidence') or 0, 2), 'p': r1([(p.x, p.y)])[0]})

(AQUI / 'observado.json').write_text(json.dumps({
    'nota': 'Medidas derivadas de datos abiertos con observar.py. No contiene imágenes.', 'origen': O,
    'alturas': {'fuente': 'Google Open Buildings 2.5D Temporal v1 (CC BY 4.0), capa building_height, 2016 a 2023', 'corrimiento': list(map(float, corr)), 'huellas': alturas, 'biblioteca': biblioteca},
    'sentinel': {'fuente': 'Sentinel-2 L2A, contiene datos modificados de Copernicus Sentinel 2026', 'fechas': sorted(e[0] for e in ESC), 'tonos': tonos, 'verdes': verdes},
    'copas': {'fuente': 'Altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0)', 'lista': copas},
    'canal': canal, 'puentes': puentes, 'lugares': lugares}, ensure_ascii=False, separators=(',', ':')).replace('],[', '],\n[').replace('},"', '},\n"') + '\n', 'utf8')
print('corrimiento', corr, '· biblioteca', biblioteca, '· fechas', len(ESC), '· copas', len(copas), '· verdes', len(verdes), '· canal', canal, puentes, lugares)
