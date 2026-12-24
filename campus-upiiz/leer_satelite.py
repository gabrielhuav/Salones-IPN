#!/usr/bin/env python3
"""Suelo, vegetación, tono de techos y relieve de la UPIIZ a partir de datos satelitales abiertos.

Lee por rangos HTTP sólo la ventana del predio y escribe satelite.json con datos derivados. No guarda ninguna imagen.
    python3 campus-upiiz/leer_satelite.py        # necesita numpy y requests
Fuentes:
  · Copernicus Sentinel-2 L2A, 10 m por píxel, dos fechas despejadas: temporada húmeda y temporada seca.
  · Altura de dosel de 1 m de Meta y World Resources Institute (CC BY 4.0).
  · Copernicus DEM GLO-30, 30 m por píxel.
"""
import json, math, pathlib, struct, zlib
import numpy as np, requests

AQUI = pathlib.Path(__file__).resolve().parent
S2 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/13/Q/GF/2026/{m}/{e}/{b}.tif'
ESCENAS = {'humeda': (9, 'S2B_13QGF_20260928_0_L2A'), 'seca': (4, 'S2C_13QGF_20260426_0_L2A')}
DOSEL = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/023123330.tif'
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N22_00_W103_00_DEM/Copernicus_DSM_COG_10_N22_00_W103_00_DEM.tif'
R, PASO = 6378137, 10
S = requests.Session()


def rango(url, a, n):
    r = S.get(url, headers={'Range': f'bytes={a}-{a + n - 1}'}, timeout=60); r.raise_for_status(); return r.content


class Tiff:
    """Lector mínimo de GeoTIFF en la nube: primer nivel, teselas o tiras, sin compresión o con Deflate o LZW."""
    TIPOS = {1: 'B', 2: 's', 3: 'H', 4: 'I', 12: 'd', 16: 'Q'}

    def __init__(self, url):
        self.url, self.h = url, rango(url, 0, 262144)
        self.o = '<' if self.h[:2] == b'II' else '>'; big = self._n('H', self.h[2:4]) == 43
        pos = self._n('Q', self.h[8:16]) if big else self._n('I', self.h[4:8])
        n = self._n('Q', self._lee(pos, 8)) if big else self._n('H', self._lee(pos, 2)); z, k = (20, 8) if big else (12, 2)
        crudo, self.t = self._lee(pos + k, n * z), {}
        for i in range(n):
            q = crudo[i * z:i * z + z]; tag, tipo = struct.unpack(self.o + 'HH', q[:4]); f = self.TIPOS.get(tipo)
            if not f: continue
            c = self._n('Q', q[4:12]) if big else self._n('I', q[4:8]); v = q[12:] if big else q[8:]; m = struct.calcsize(f) * c
            d = v[:m] if m <= len(v) else self._lee(self._n('Q' if big else 'I', v), m)
            self.t[tag] = d if f == 's' else struct.unpack(f'{self.o}{c}{f}', d)
        (self.sx, self.sy), (self.x0, self.y0) = self.t[33550][:2], self.t[33922][3:5]

    def _n(self, f, b): return struct.unpack(self.o + f, b)[0]
    def _lee(self, a, n): return self.h[a:a + n] if a + n <= len(self.h) else rango(self.url, a, n)

    def ventana(self, i0, j0, i1, j1):
        t = self.t; W, H = t[256][0], t[257][0]; tw, th = (t[322][0], t[323][0]) if 322 in t else (W, t[278][0])
        pos, tam = t.get(324) or t[273], t.get(325) or t[279]; comp, pred, bits = t[259][0], t.get(317, (1,))[0], t[258][0]
        dt = np.dtype(f"{self.o}{ {1: 'u', 3: 'f'}[t.get(339, (1,))[0]]}{bits // 8}"); nx = -(-W // tw); sale = np.zeros((j1 - j0, i1 - i0), dt)
        for b in range(j0 // th, (j1 - 1) // th + 1):
            for a in range(i0 // tw, (i1 - 1) // tw + 1):
                k = b * nx + a
                if not tam[k]: continue
                d = rango(self.url, pos[k], tam[k]); d = zlib.decompress(d) if comp in (8, 32946) else lzw(d) if comp == 5 else d
                if pred == 3:     # predictor de coma flotante
                    q = np.cumsum(np.frombuffer(d, 'u1').reshape(th, -1), axis=1, dtype='u1').reshape(th, bits // 8, tw)[:, ::-1].transpose(0, 2, 1)
                    m = np.frombuffer(q.tobytes(), '<f4').reshape(th, tw)
                else:
                    m = np.frombuffer(d, dt).reshape(-1, tw); m = np.cumsum(m, axis=1, dtype=dt) if pred == 2 else m
                X, Y = a * tw, b * th; ax, bx, ay, by = max(i0, X), min(i1, X + tw), max(j0, Y), min(j1, Y + th)
                sale[ay - j0:by - j0, ax - i0:bx - i0] = m[ay - Y:by - Y, ax - X:bx - X]
        return sale.astype(float)

    def muestrear(self, E, N, bilineal=True):
        """Valor en coordenadas del ráster, interpolado o del píxel que las contiene."""
        fx, fy = (E - self.x0) / self.sx, (self.y0 - N) / self.sy; i0, j0 = int(fx.min()) - 2, int(fy.min()) - 2
        v = self.ventana(i0, j0, int(fx.max()) + 3, int(fy.max()) + 3)
        if not bilineal: return v[np.floor(fy).astype(int) - j0, np.floor(fx).astype(int) - i0]
        fx, fy = fx - i0 - .5, fy - j0 - .5; i, j = np.floor(fx).astype(int), np.floor(fy).astype(int); a, b = fx - i, fy - j
        return v[j, i] * (1 - a) * (1 - b) + v[j, i + 1] * a * (1 - b) + v[j + 1, i] * (1 - a) * b + v[j + 1, i + 1] * a * b


def lzw(b):
    sale, tabla, w, previo, pos, buf, nb = bytearray(), [bytes([i]) for i in range(256)] + [b'', b''], 9, None, 0, 0, 0
    while True:
        while nb < w:
            if pos >= len(b): return bytes(sale)
            buf = (buf << 8) | b[pos]; pos += 1; nb += 8
        c = (buf >> (nb - w)) & ((1 << w) - 1); nb -= w; buf &= (1 << nb) - 1
        if c == 257: return bytes(sale)
        if c == 256: tabla, w, previo = tabla[:258], 9, None; continue
        if previo is None: e = tabla[c]
        else: e = tabla[c] if c < len(tabla) else previo + previo[:1]; tabla.append(previo + e[:1])
        sale += e; previo = e; n = len(tabla); w = 9 if n < 511 else 10 if n < 1023 else 11 if n < 2047 else 12


def utm13(lat, lon):
    a, f, k0 = R, 1 / 298.257223563, .9996; e2 = f * (2 - f); ep = e2 / (1 - e2); p, l = np.radians(lat), np.radians(lon + 105)
    N = a / np.sqrt(1 - e2 * np.sin(p) ** 2); T = np.tan(p) ** 2; C = ep * np.cos(p) ** 2; A = l * np.cos(p)
    M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32) * np.sin(2 * p) + 15 * e2 ** 2 / 256 * np.sin(4 * p) + e2 ** 3 * (-5 / 256 * p - 45 / 1024 * np.sin(2 * p) + 45 / 1024 * np.sin(4 * p) - 35 / 3072 * np.sin(6 * p)))
    return 5e5 + k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5 / 120), k0 * (M + N * np.tan(p) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T) * A ** 6 / 720))


def main():
    osm = json.loads((AQUI / 'osm.json').read_text('utf8')); K = math.pi * R / 180; c = osm['contornos'][0]['puntos']
    O = [round((min(v) + max(v)) / 2, 7) for v in zip(*c)]; kx = K * math.cos(math.radians(O[0]))
    xz = lambda p: ((p[1] - O[1]) * kx, -(p[0] - O[0]) * K); predio = [xz(p) for p in c[:-1]]
    x0, x1 = math.floor(min(p[0] for p in predio) / PASO) * PASO, math.ceil(max(p[0] for p in predio) / PASO) * PASO
    z0, z1 = math.floor(min(p[1] for p in predio) / PASO) * PASO, math.ceil(max(p[1] for p in predio) / PASO) * PASO

    def malla(paso, x0=x0, x1=x1, z0=z0, z1=z1):
        X, Z = np.meshgrid(np.arange(x0 + paso / 2, x1, paso), np.arange(z0 + paso / 2, z1, paso)); return X, Z, O[0] - Z / K, O[1] + X / kx

    X, Z, la, lo = malla(PASO); E, N = utm13(la, lo); banda = {}
    for k, (m, e) in ESCENAS.items():
        for b in ('B02', 'B03', 'B04', 'B08'): banda[k, b] = Tiff(S2.format(m=m, e=e, b=b)).muestrear(E, N)
    ndvi = {k: (banda[k, 'B08'] - banda[k, 'B04']) / (banda[k, 'B08'] + banda[k, 'B04']) for k in ESCENAS}
    brillo = {k: (banda[k, 'B02'] + banda[k, 'B03'] + banda[k, 'B04']) / 3 for k in ESCENAS}
    # V: planta viva en la temporada húmeda. C: suelo claro o pavimento claro en las dos fechas. O: lo demás.
    clase = np.where(ndvi['humeda'] >= .30, 'V', np.where((ndvi['humeda'] < .2) & (brillo['humeda'] > 1450) & (brillo['seca'] > 1750), 'C', 'O'))

    def tono(anillo):     # color medio de los píxeles más metidos en la huella, en la fecha seca
        xs, zs = [p[0] for p in anillo], [p[1] for p in anillo]; cx, cz = sum(xs) / len(xs), sum(zs) / len(zs); m = np.array([[cx + (p[0] - cx) * t, cz + (p[1] - cz) * t] for p in anillo for t in (0, .35)])
        i, j = ((m[:, 0] - x0) / PASO - .5).round().astype(int), ((m[:, 1] - z0) / PASO - .5).round().astype(int)
        return [round(float(np.median(banda['seca', b][j, i]))) for b in ('B04', 'B03', 'B02')]

    X1, Z1, la1, lo1 = malla(1); mx, my = np.radians(lo1) * R, np.log(np.tan(np.pi / 4 + np.radians(la1) / 2)) * R
    dosel = Tiff(DOSEL).muestrear(mx, my, False)
    dentro = np.zeros(X1.shape, bool)
    for (ax, az), (bx, bz) in zip(predio, predio[1:] + predio[:1]): dentro ^= ((az > Z1) != (bz > Z1)) & (X1 < (bx - ax) * (Z1 - az) / (bz - az if bz != az else 1e-9) + ax)
    alt = Tiff(DEM).muestrear(lo, la)
    d10 = dentro[5::10, 5::10]
    salida = {
        'nota': 'Datos derivados, sin imágenes. Cada celda mide 10 m; una celda mezcla lo que hay en ella, así que nada menor de unos 10 m se distingue.',
        'fuentes': {'suelo': 'Copernicus Sentinel-2 L2A (datos modificados de Copernicus Sentinel, 2026): ' + ' y '.join(e for _, e in ESCENAS.values()),
                    'dosel': 'High Resolution Canopy Height Maps, Meta y World Resources Institute, CC BY 4.0, tesela 023123330',
                    'relieve': 'Copernicus DEM GLO-30 (© DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, provisto bajo Copernicus por la Unión Europea y la ESA)'},
        'origen': O, 'celda': PASO, 'xMin': x0, 'zMin': z0,
        'clases': {'V': 'vegetación viva en septiembre (NDVI de 0.30 o más)', 'C': 'suelo o pavimento claro en las dos fechas', 'O': 'suelo oscuro, pastizal ralo, asfalto o mezcla'},
        'filas': [''.join(f) for f in clase],
        'cotas': [[round(float(v)) for v in f] for f in alt],
        'relievePredio': {'minima': round(float(alt[d10].min())), 'maxima': round(float(alt[d10].max()))},
        'dosel': {'maximoPredio': round(float(dosel[dentro].max()), 1), 'areaMayorDe3m': int((dosel[dentro] >= 3).sum())},
        'reflectanciaTechos': {e['osm']: tono([xz(p) for p in e['puntos'][:-1]]) for e in osm['elementos'] if 'building' in e['etiquetas'] and e['osm'].startswith('way/')},
    }
    texto = json.dumps(salida, ensure_ascii=False, indent=1)
    import re
    texto = re.sub(r'\[\s+(-?[\d.]+(?:,\s+-?[\d.]+)*)\s+\]', lambda m: '[' + re.sub(r'\s+', ' ', m[1]) + ']', texto)
    (AQUI / 'satelite.json').write_text(texto + '\n', 'utf8')
    print(clase.shape, {k: int((clase[d10] == k).sum()) for k in 'VCO'}, salida['relievePredio'], salida['dosel']); print(salida['reflectanciaTechos'])
    print('\n'.join(''.join(c if d else ' ' for c, d in zip(f, g)) for f, g in zip(clase, d10)))


if __name__ == '__main__':
    main()
