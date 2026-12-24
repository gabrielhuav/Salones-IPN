#!/usr/bin/env python3
"""Extracto de OpenStreetMap de un plantel cuando Overpass no responde: lee Overture Maps en su depósito público de S3.

Overture redistribuye los objetos de OSM con su identificador (ODbL 1.0) y añade huellas de Google Open Buildings y
Microsoft ML Buildings, también bajo ODbL. Escribe campus-<slug>/osm.json con el formato de descargar-osm.mjs; las huellas
que no son de OSM llevan el id «overture/<gers>» y la etiqueta `source`.

    python3 -m pip install pyarrow shapely requests
    python3 generador-planteles/descargar_overture.py <slug> [versión, p. ej. 2026-12-16.0]

El plantel debe estar en planteles.json con "areas" (ways de OSM) o "poligono", y con "centro": [lat, lon] para acotar la consulta.
"""
import concurrent.futures as cf, io, json, pathlib, re, sys
import pyarrow.parquet as pq, requests
from shapely import wkb
from shapely.geometry import Polygon

B = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
RAIZ = pathlib.Path(__file__).resolve().parent.parent
S = requests.Session()
S.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=12, max_retries=3))
TEMAS = [('buildings', 'building'), ('base', 'land_use'), ('base', 'land'), ('transportation', 'segment')]


class Remoto(io.RawIOBase):
    """Archivo de sólo lectura por rangos HTTP; el pie del parquet se pide una sola vez."""
    def __init__(self, url, n): self.url, self.n, self.p, self.cola = url, n, 0, None
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.p
    def seek(self, o, w=0): self.p = o if w == 0 else self.p + o if w == 1 else self.n + o; return self.p
    def _pide(self, a, b): r = S.get(self.url, headers={'Range': f'bytes={a}-{b - 1}'}, timeout=60); r.raise_for_status(); return r.content
    def read(self, k=-1):
        a, b = self.p, self.n if k < 0 else min(self.n, self.p + k); self.p = b
        if a >= b: return b''
        t0 = max(0, self.n - 1_500_000)
        if a >= t0:
            if self.cola is None: self.cola = self._pide(t0, self.n)
            return self.cola[a - t0:b - t0]
        return self._pide(a, b)


def listar(prefijo):
    salida, sigue = [], None
    while True:
        t = S.get(B, params={'list-type': '2', 'prefix': prefijo, **({'continuation-token': sigue} if sigue else {})}, timeout=60).text
        salida += [(k, int(n)) for k, n in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>', t) if k.endswith('.parquet')]
        m = re.search(r'<NextContinuationToken>([^<]+)', t)
        if not m: return salida
        sigue = m[1]


def leer(archivo, bb):
    f = pq.ParquetFile(Remoto(B + archivo[0], archivo[1])); md = f.metadata
    col = {md.schema.column(i).path: i for i in range(md.num_columns)}; ejes = [col[f'bbox.{k}'] for k in ('xmin', 'xmax', 'ymin', 'ymax')]
    filas = []
    for g in range(md.num_row_groups):
        s = [md.row_group(g).column(i).statistics for i in ejes]
        if all(s) and not (s[0].min <= bb[2] and s[1].max >= bb[0] and s[2].min <= bb[3] and s[3].max >= bb[1]): continue
        filas += [r for r in f.read_row_group(g).to_pylist() if r['bbox']['xmin'] <= bb[2] and r['bbox']['xmax'] >= bb[0] and r['bbox']['ymin'] <= bb[3] and r['bbox']['ymax'] >= bb[1]]
    return filas


def id_osm(r):
    for s in r['sources']:
        m = re.fullmatch(r'([nwr])(\d+)@\d+', str(s.get('record_id') or ''))
        if s['dataset'] == 'OpenStreetMap' and m: return {'n': 'node', 'w': 'way', 'r': 'relation'}[m[1]] + '/' + m[2]
    return None


def main():
    slug = sys.argv[1]; plantel = json.loads((RAIZ / 'generador-planteles/planteles.json').read_text('utf8'))[slug]
    version = sys.argv[2] if len(sys.argv) > 2 else sorted(re.findall(r'<Prefix>release/([^/<]+)/', S.get(B, params={'prefix': 'release/', 'delimiter': '/', 'list-type': '2'}, timeout=60).text))[-1]
    lat, lon = plantel['centro']; d = plantel.get('radioGrados', 0.004); bb = (lon - d, lat - d, lon + d, lat + d)
    datos = {}
    for tema, tipo in TEMAS:
        with cf.ThreadPoolExecutor(10) as ex:
            datos[tipo] = [r for fs in ex.map(lambda a: leer(a, bb), listar(f'release/{version}/theme={tema}/type={tipo}/')) for r in fs]
        print(tipo, len(datos[tipo]), flush=True)
    areas = set(plantel.get('areas', [])); contornos, elementos, vistos, base = [], [], set(), ''
    punto = lambda c: [round(c[1], 7), round(c[0], 7)]
    geom = {}
    for tipo, filas in datos.items():
        for r in filas:
            g = wkb.loads(r['geometry']); oid = id_osm(r) or 'overture/' + r['id']
            base = max([base] + [str(s.get('version') or '') for s in r['sources'] if s['dataset'] == 'OpenStreetMap'])
            t = {k: v for k, v in (r.get('source_tags') or []) if k in ('leisure', 'landuse', 'natural', 'sport', 'surface', 'amenity', 'operator')}
            if (r.get('names') or {}).get('primary'): t['name'] = r['names']['primary']
            if tipo == 'building':
                t['building'] = r.get('class') or 'yes'
                if r.get('num_floors'): t['building:levels'] = str(r['num_floors'])
                if oid.startswith('overture/'): t['source'] = r['sources'][0]['dataset']
            if tipo == 'segment':
                if r.get('class') not in ('footway', 'pedestrian', 'path', 'steps', 'living_street', 'service') or oid.startswith('overture/'): continue
                t['highway'] = r['class']
            geom[oid] = (tipo, g, t)
    predio = Polygon([(b, a) for a, b in plantel['poligono']]) if plantel.get('poligono') else None
    for a in areas: predio = geom[a][1] if predio is None else predio.union(geom[a][1])
    for oid, (tipo, g, t) in geom.items():
        if oid in vistos: continue
        vistos.add(oid)
        if g.geom_type not in ('Polygon', 'LineString', 'Point'): continue
        e = {'osm': oid, 'etiquetas': t}
        if g.geom_type == 'Point': e['punto'] = punto(g.coords[0])
        else: e['puntos'] = [punto(c) for c in (g.exterior if g.geom_type == 'Polygon' else g).coords]
        if oid in areas: contornos.append(e); continue
        if not t or not g.intersects(predio): continue
        if g.geom_type == 'Polygon' and g.intersection(predio).area < 0.5 * g.area: continue
        elementos.append(e)
    if plantel.get('poligono'): contornos.append({'osm': None, 'etiquetas': {'name': 'Polígono de trabajo'}, 'puntos': plantel['poligono'] + plantel['poligono'][:1]})
    elementos.sort(key=lambda e: (e['osm'].split('/')[0], e['osm'].split('/')[1].zfill(40)))
    salida = {'plantel': slug, 'fuente': f'OpenStreetMap vía Overture Maps {version} (Overpass no disponible)',
              'licencia': 'ODbL 1.0 · © colaboradores de OpenStreetMap · https://www.openstreetmap.org/copyright · Huellas «overture/…»: Google Open Buildings y Microsoft ML Buildings vía Overture Maps Foundation (ODbL 1.0)',
              'baseOsm': base or None, 'consulta': f's3://overturemaps-us-west-2/release/{version}/ · bbox {",".join(f"{v:.5f}" for v in bb)}', 'contornos': contornos, 'elementos': elementos}
    destino = RAIZ / f'campus-{slug}' / 'osm.json'; destino.parent.mkdir(exist_ok=True)
    destino.write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', 'utf8')
    print(f'{slug}: {len(contornos)} contorno(s), {len(elementos)} elementos · base OSM {base}')


if __name__ == '__main__':
    main()
