#!/usr/bin/env python3
"""Baja los datos abiertos de la UPIIT (sede de Guillermo Valle) y escribe osm.json y vegetacion.json.

    python3 -m pip install pyarrow requests numpy
    python3 campus-upiit/descargar.py [versión de Overture, p. ej. 2026-12-16.0]

- Contorno, edificios, calles y huellas: Overture Maps, depósito oficial en S3. Trae objetos de OpenStreetMap con su
  identificador y huellas de Microsoft ML Buildings y Google Open Buildings (tema «buildings», ODbL 1.0).
- Cruces, semáforos, rejas, fuente y estacionamientos vecinos: tema «base/infrastructure» de Overture (OpenStreetMap, ODbL 1.0).
- Punto de la escuela: tema «places» de Overture. Sólo se guarda el del IPN.
- Copas: High Resolution Canopy Height Maps de Meta y World Resources Institute, 1 m (CC BY 4.0).
"""
import concurrent.futures as cf, io, json, math, pathlib, re, struct, sys, zlib
import numpy as np, pyarrow.compute as pc, pyarrow.parquet as pq, requests

AQUI = pathlib.Path(__file__).resolve().parent
OV = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
CHM = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{}.tif'
ORIGEN = (19.3233, -98.2333)                       # el mismo de trazo.mjs
CAJA = (-98.2352, 19.3218, -98.2313, 19.3247)      # oeste, sur, este, norte
PREDIO = 'way/96166907'
INFRA = ('parking', 'crossing', 'gate', 'lift_gate', 'fountain', 'traffic_signals', 'bus_stop')
K = math.pi / 180 * 6378137; KX = K * math.cos(math.radians(ORIGEN[0]))
metros = lambda lon, lat: ((lon - ORIGEN[1]) * KX, -(lat - ORIGEN[0]) * K)
S = requests.Session(); S.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=16, max_retries=3))


def rango(url, a, n):
    r = S.get(url, headers={'Range': f'bytes={a}-{a + n - 1}'}, timeout=60); r.raise_for_status(); return r.content


class Remoto(io.RawIOBase):
    """Archivo de sólo lectura por rangos HTTP; el pie del parquet se pide una vez."""
    def __init__(s, url, n): s.u, s.n, s.p, s.cola = url, n, 0, None
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p + o if w == 1 else s.n + o; return s.p
    def read(s, k=-1):
        a, b = s.p, s.n if k < 0 else min(s.n, s.p + k); s.p = b
        if a >= b: return b''
        t = max(0, s.n - 1_500_000)
        if a >= t:
            if s.cola is None: s.cola = rango(s.u, t, s.n - t)
            return s.cola[a - t:b - t]
        return rango(s.u, a, b - a)


def listar(prefijo):
    salida, sigue = [], None
    while True:
        t = S.get(OV, params={'list-type': '2', 'prefix': prefijo, **({'continuation-token': sigue} if sigue else {})}, timeout=60).text
        salida += [(k, int(n)) for k, n in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>', t) if k.endswith('.parquet')]
        m = re.search(r'<NextContinuationToken>([^<]+)', t)
        if not m: return salida
        sigue = m[1]


def leer(archivo):
    f = pq.ParquetFile(Remoto(OV + archivo[0], archivo[1])); md = f.metadata; filas = []
    col = {md.schema.column(i).path: i for i in range(md.num_columns)}; ejes = [col[f'bbox.{k}'] for k in ('xmin', 'xmax', 'ymin', 'ymax')]
    for g in range(md.num_row_groups):
        s = [md.row_group(g).column(i).statistics for i in ejes]
        if all(s) and not (s[0].min <= CAJA[2] and s[1].max >= CAJA[0] and s[2].min <= CAJA[3] and s[3].max >= CAJA[1]): continue
        t = f.read_row_group(g); b = t['bbox'].combine_chunks()
        filas += t.filter(pc.and_(pc.and_(pc.less_equal(b.field('xmin'), CAJA[2]), pc.greater_equal(b.field('xmax'), CAJA[0])), pc.and_(pc.less_equal(b.field('ymin'), CAJA[3]), pc.greater_equal(b.field('ymax'), CAJA[1])))).to_pylist()
    return filas


def anillo(b):
    """Punto, línea o contorno exterior de un WKB. Lo demás (multipolígonos) no hace falta aquí."""
    e = '<' if b[0] else '>'; tipo = struct.unpack_from(e + 'I', b, 1)[0] % 1000
    if tipo == 1: return 'punto', [struct.unpack_from(e + 'dd', b, 5)]
    if tipo not in (2, 3): return None, []
    o = 5 if tipo == 2 else 9; n = struct.unpack_from(e + 'I', b, o)[0]
    return ('linea', 'poligono')[tipo - 2], [struct.unpack_from(e + 'dd', b, o + 4 + 16 * i) for i in range(n)]


def overture(version):
    contornos, elementos, vistos, base = [], [], set(), ''
    for tema, tipo in [('buildings', 'building'), ('base', 'land_use'), ('transportation', 'segment'), ('base', 'infrastructure'), ('places', 'place')]:
        with cf.ThreadPoolExecutor(12) as ex: filas = [r for f in ex.map(leer, listar(f'release/{version}/theme={tema}/type={tipo}/')) for r in f]
        for r in filas:
            if tipo == 'place' and not (r.get('names') or {}).get('primary', '').startswith('Instituto Politécnico Nacional'): continue
            if tipo == 'infrastructure' and r.get('class') not in INFRA: continue
            s = r['sources'][0]; m = re.fullmatch(r'([nwr])(\d+)@\d+', str(s.get('record_id') or '')); clase, p = anillo(r['geometry'])
            oid = {'n': 'node', 'w': 'way', 'r': 'relation'}[m[1]] + '/' + m[2] if s['dataset'] == 'OpenStreetMap' and m else 'overture/' + r['id']
            if not clase or oid in vistos: continue
            vistos.add(oid)
            t = {k: v for k, v in (r.get('source_tags') or []) if k in ('amenity', 'leisure', 'landuse', 'operator')}
            if (r.get('names') or {}).get('primary'): t['name'] = r['names']['primary']
            if tipo == 'building': t['building'] = r.get('class') or 'yes'
            if tipo == 'segment': t['highway'] = r.get('class') or 'yes'
            if tipo == 'infrastructure': t['infra'] = r['class']
            if tipo == 'place': t['lugar'] = 'IPN'; s = {**s, 'confidence': r.get('confidence')}
            if oid.startswith('overture/'): t['source'] = s['dataset']; t.update({'confidence': round(s['confidence'], 2)} if s.get('confidence') else {})
            else: base = max(base, str(s.get('update_time') or ''))
            (contornos if oid == PREDIO else elementos).append({'osm': oid, 'etiquetas': t, 'puntos': [[round(b, 7), round(a, 7)] for a, b in p]})
    elementos.sort(key=lambda e: e['osm'])
    return {'plantel': 'upiit', 'fuente': f'Overture Maps {version}: OpenStreetMap, Microsoft ML Buildings y Google Open Buildings', 'licencia': 'ODbL 1.0 · © colaboradores de OpenStreetMap · https://www.openstreetmap.org/copyright · Huellas «overture/…»: Microsoft ML Buildings y Google Open Buildings vía Overture Maps Foundation',
            'baseOsm': base, 'consulta': f's3://overturemaps-us-west-2/release/{version}/ · bbox {",".join(map(str, CAJA))}', 'contornos': contornos, 'elementos': elementos}


def dosel():
    """Altura de dosel alrededor del predio. El GeoTIFF va por líneas comprimidas (deflate, predictor horizontal)."""
    lat, lon = ORIGEN; n = 2 ** 9; tx, ty = int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    q = ''.join(str(((tx >> i) & 1) + 2 * ((ty >> i) & 1)) for i in range(8, -1, -1)); url = CHM.format(q)
    cab = rango(url, 0, 16); assert cab[:4] == b'II+\0', 'Se esperaba BigTIFF'
    ini = struct.unpack('<Q', cab[8:])[0]; ifd = rango(url, ini, 8192); T = {}
    for i in range(struct.unpack_from('<Q', ifd)[0]):
        t, ty_, c = struct.unpack_from('<HHQ', ifd, 8 + 20 * i); T[t] = (ty_, c, struct.unpack_from('<Q', ifd, 20 + 20 * i)[0])
    ancho = T[256][2] & 0xffffffff; assert T[259][2] & 0xffff == 8 and T[278][2] & 0xffffffff == 1, 'Formato distinto del previsto'
    esc = struct.unpack('<d', rango(url, T[33550][2], 8))[0]; x0, y0 = struct.unpack('<dd', rango(url, T[33922][2] + 24, 16))
    R = 6378137; mx, my = R * math.radians(lon), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)); m = esc * math.cos(math.radians(lat))
    px, py = (mx - x0) / esc, (y0 - my) / esc; a, b, c, d = int(px - 180 / m), int(px + 180 / m), int(py - 150 / m), int(py + 150 / m)
    des, tam = [struct.unpack(f'<{d - c}{ {4: "I", 16: "Q"}[T[k][0]] }', rango(url, T[k][2] + c * w, (d - c) * w)) for k in (273, 279) for w in [{4: 4, 16: 8}[T[k][0]]]]
    fila = lambda i: np.cumsum(np.frombuffer(zlib.decompress(rango(url, des[i], tam[i]))[:ancho], 'u1'), dtype='u1')[a:b] if tam[i] else np.zeros(b - a, 'u1')
    with cf.ThreadPoolExecutor(12) as ex: A = np.stack(list(ex.map(fila, range(d - c)))).astype(float)
    return A, (a - px + 0.5) * m, (c - py + 0.5) * m, m, q


def copas(A, x0, z0, m):
    """Un árbol por máximo local de altura; radio según la altura. El tronco individual es una estimación."""
    P = [(A[i, j], j, i) for i, j in zip(*np.where(A >= 3))]; P.sort(reverse=True); lista = []
    for h, j, i in P:
        r = min(4.2, 1.3 + 0.26 * h); x, z = x0 + j * m, z0 + i * m
        if all(math.hypot(x - q[0], z - q[1]) > (r + q[2]) * 0.74 for q in lista): lista.append([round(x, 1), round(z, 1), round(r, 1), round(float(h), 1)])
    return lista


if __name__ == '__main__':
    version = sys.argv[1] if len(sys.argv) > 1 else '2026-12-16.0'
    d = overture(version); (AQUI / 'osm.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', 'utf8')
    A, x0, z0, m, q = dosel(); c = copas(A, x0, z0, m)
    (AQUI / 'vegetacion.json').write_text('{\n "fuente": "High Resolution Canopy Height Maps, Meta y World Resources Institute, 1 m, CC BY 4.0",\n' + f' "mosaico": "{q}", "imagen": "2019-02-03",\n "nota": "[x, z, radio, altura] en metros desde el origen. Copa real; el tronco individual es una estimación.",\n "copas": {json.dumps(c)}\n}}\n', 'utf8')
    print(f"{len(d['contornos'])} contorno, {len(d['elementos'])} elementos, {len(c)} copas")
