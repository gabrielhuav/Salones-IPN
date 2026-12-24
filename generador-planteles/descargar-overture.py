"""Extrae de Overture Maps el contorno y los elementos de un plantel y los guarda en campus-<slug>/osm.json.

Alternativa a descargar-osm.mjs para los planteles que declaran «overture» en planteles.json. Lee por rangos el
Parquet que la Overture Maps Foundation publica en su S3 y sólo guarda lo que cae en el predio.
Uso: python3 generador-planteles/descargar-overture.py <slug> [<slug>…]      Requiere pyarrow y shapely.

Licencia de los datos: ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation; una parte de las
construcciones viene de Microsoft ML Buildings (ODbL) y de Google Open Buildings (CC BY 4.0).
"""
import json
import os
import pathlib
import sys
from concurrent.futures import ThreadPoolExecutor

import pyarrow.compute as pc
import pyarrow.fs as pafs
import pyarrow.parquet as pq
import shapely
from shapely.ops import unary_union

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
TIPOS = ['base/land_use', 'base/land', 'base/infrastructure', 'buildings/building', 'transportation/segment']
ETIQUETAS = {'leisure', 'landuse', 'amenity', 'sport', 'surface', 'natural', 'parking', 'man_made', 'barrier', 'place', 'power',
             'operator', 'short_name', 'access', 'backrest'}


def leer_tema(s3, version, tema, caja):
    """Filas de un tema cuyo recuadro toca la caja; las estadísticas del Parquet evitan bajar el resto."""
    t, tipo = tema.split('/')
    base = f'overturemaps-us-west-2/release/{version}/theme={t}/type={tipo}/'
    archivos = [f.path for f in s3.get_file_info(pafs.FileSelector(base)) if f.path.endswith('.parquet')]
    x0, y0, x1, y1 = caja

    def uno(ruta):
        pf = pq.ParquetFile(s3.open_input_file(ruta))
        columnas = {pf.metadata.schema.column(i).path: i for i in range(pf.metadata.num_columns)}
        filas = []
        for g in range(pf.metadata.num_row_groups):
            grupo = pf.metadata.row_group(g)
            e = {k: grupo.column(columnas[f'bbox.{k}']).statistics for k in ('xmin', 'xmax', 'ymin', 'ymax')}
            if e['xmin'] and not (e['xmin'].min <= x1 and e['xmax'].max >= x0 and e['ymin'].min <= y1 and e['ymax'].max >= y0):
                continue
            tabla = pf.read_row_group(g)
            b = tabla['bbox'].combine_chunks()
            m = pc.and_(pc.and_(pc.less_equal(b.field('xmin'), x1), pc.greater_equal(b.field('xmax'), x0)),
                        pc.and_(pc.less_equal(b.field('ymin'), y1), pc.greater_equal(b.field('ymax'), y0)))
            filas += tabla.filter(m).to_pylist()
        return filas

    with ThreadPoolExecutor(12) as grupo:
        return [f for lista in grupo.map(uno, archivos) for f in lista]


def id_de(fila):
    """way/123 si la geometría viene de OSM; si no, el identificador GERS de Overture."""
    s = (fila.get('sources') or [{}])[0]
    r = (s.get('record_id') or '').split('@')[0]
    if s.get('dataset') == 'OpenStreetMap' and r[:1] in 'nwr' and r[1:].isdigit():
        return {'n': 'node', 'w': 'way', 'r': 'relation'}[r[0]] + '/' + r[1:]
    return 'overture/' + fila['id']


def etiquetas_de(tipo, fila):
    t = {k: v for k, v in (fila.get('source_tags') or []) if k in ETIQUETAS}
    nombre = (fila.get('names') or {}).get('primary')
    if nombre:
        t['name'] = nombre
    if tipo == 'building':
        t['building'] = fila.get('class') or 'yes'
        if fila.get('num_floors'):
            t['building:levels'] = str(fila['num_floors'])
    if tipo == 'segment' and fila.get('subtype') == 'road':
        t['highway'] = fila.get('class')
        if fila.get('subclass'):
            t['service'] = fila['subclass']
    return t


def puntos(coords):
    return [[round(y, 7), round(x, 7)] for x, y, *_ in coords]


def extraer(slug, plantel, s3, cache=None):
    cfg = plantel['overture']
    temas = {}
    for tema in TIPOS:
        tipo = tema.split('/')[1]
        if cache:
            datos = json.loads((pathlib.Path(cache) / f'{tipo}.json').read_text())
            temas[tipo] = [(shapely.geometry.shape(f['geometry']), f['properties']) for f in datos['features']]
        else:
            temas[tipo] = [(shapely.from_wkb(f['geometry']), f) for f in leer_tema(s3, cfg['version'], tema, cfg['caja'])]
    contornos, elementos, vistos = [], [], set()
    zonas = [(g, f) for g, f in temas['land_use'] if id_de(f) in plantel['areas']]
    if len(zonas) != len(plantel['areas']):
        raise SystemExit(f'{slug}: falta el contorno en Overture')
    predio = unary_union([g for g, _ in zonas])
    for g, f in zonas:
        contornos.append({'osm': id_de(f), 'etiquetas': etiquetas_de('land_use', f), 'puntos': puntos(g.exterior.coords)})
    for tipo, filas in temas.items():
        for g, f in filas:
            i = id_de(f)
            if i in plantel['areas'] or not g.intersects(predio) or (tipo == 'land' and f.get('class') != 'tree'):
                continue
            if g.geom_type == 'Polygon' and g.intersection(predio).area < 0.3 * g.area:
                continue
            if tipo == 'land_use' and f.get('class') not in ('garden', 'pitch', 'plaza', 'track', 'grass'):
                continue
            base = {'osm': i, 'etiquetas': etiquetas_de(tipo, f)}
            origen = (f.get('sources') or [{}])[0].get('dataset')
            if origen != 'OpenStreetMap':
                base['conjunto'] = origen
            if g.geom_type == 'Point':
                e = {**base, 'punto': puntos([g.coords[0]])[0]}
            elif g.geom_type == 'LineString':
                e = {**base, 'puntos': puntos(g.coords)}
            elif g.geom_type == 'Polygon':
                e = {**base, 'puntos': puntos(g.exterior.coords)}
            else:
                continue
            clave = json.dumps(e, sort_keys=True)
            if clave not in vistos:
                vistos.add(clave)
                elementos.append(e)
    elementos.sort(key=lambda e: (e['osm'], json.dumps(e)))
    salida = {
        'plantel': slug,
        'fuente': f"Overture Maps {cfg['version']} (S3 público de la Overture Maps Foundation)",
        'distribucion': 'overture',
        'licencia': 'ODbL 1.0 · © colaboradores de OpenStreetMap, Overture Maps Foundation · Microsoft ML Buildings (ODbL) · Google Open Buildings (CC BY 4.0) · https://docs.overturemaps.org/attribution/',
        'baseOsm': cfg['version'][:10],
        'consulta': f"caja {cfg['caja']}; elementos que tocan {', '.join(plantel['areas'])}",
        'contornos': contornos,
        'elementos': elementos,
    }
    destino = RAIZ / f'campus-{slug}' / 'osm.json'
    destino.parent.mkdir(exist_ok=True)
    destino.write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{slug}: {len(contornos)} contorno(s), {len(elementos)} elementos')


if __name__ == '__main__':
    args = sys.argv[1:]
    cache = args.pop(args.index('--cache') + 1) if '--cache' in args else None
    args = [a for a in args if a != '--cache']
    planteles = json.loads((AQUI / 'planteles.json').read_text(encoding='utf-8'))
    opciones = {'proxy_options': os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
    if os.environ.get('SSL_CERT_FILE'):
        opciones['tls_ca_file_path'] = os.environ['SSL_CERT_FILE']
    s3 = None if cache else pafs.S3FileSystem(anonymous=True, region='us-west-2', **opciones)
    for slug in args or [s for s, p in planteles.items() if 'overture' in p]:
        extraer(slug, planteles[slug], s3, cache)
