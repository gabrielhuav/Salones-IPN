"""Geometría pura en Python para el cotejo XYZ de los planteles del IPN.

Generaliza las utilidades de `streetview_barrido.py` y `cotejo_xyz.py` de
Salones UAM para soportar polígonos simples convexos y cóncavos mediante
triangulación (recorte de orejas), sin dependencias externas.
"""
import math
from collections import defaultdict


EPS = 1e-12


def area_firmada(puntos):
    if len(puntos) < 3:
        return 0.0
    total = 0.0
    for i in range(len(puntos)):
        ax, ay = puntos[i]
        bx, by = puntos[(i + 1) % len(puntos)]
        total += ax * by - bx * ay
    return total / 2.0


def area(puntos):
    return abs(area_firmada(puntos))


def limpiar_poligono(puntos):
    """Elimina vértices repetidos consecutivos y el cierre duplicado."""
    salida = []
    for p in puntos:
        pt = (float(p[0]), float(p[1]))
        if not salida or math.hypot(pt[0] - salida[-1][0], pt[1] - salida[-1][1]) > EPS:
            salida.append(pt)
    while len(salida) > 1 and math.hypot(salida[0][0] - salida[-1][0], salida[0][1] - salida[-1][1]) <= EPS:
        salida.pop()
    return salida


def _cruz(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def _punto_en_triangulo(p, a, b, c):
    c1 = _cruz(a, b, p)
    c2 = _cruz(b, c, p)
    c3 = _cruz(c, a, p)
    tiene_neg = (c1 < -EPS) or (c2 < -EPS) or (c3 < -EPS)
    tiene_pos = (c1 > EPS) or (c2 > EPS) or (c3 > EPS)
    return not (tiene_neg and tiene_pos)


def triangular(puntos):
    """Triangula un polígono simple (convexo o cóncavo) en triángulos CCW."""
    pts = limpiar_poligono(puntos)
    if len(pts) < 3:
        return []
    if area_firmada(pts) < 0:
        pts.reverse()
    if len(pts) == 3:
        return [pts] if area(pts) > EPS * 1e-4 else []

    tris = []
    resto = list(pts)
    guard = 0
    max_iter = len(resto) * len(resto) + 10
    while len(resto) > 3 and guard < max_iter:
        guard += 1
        n = len(resto)
        corto = False
        # Primero intentar quitar vértices colineales
        for i in range(n):
            a = resto[(i - 1) % n]
            b = resto[i]
            c = resto[(i + 1) % n]
            if abs(_cruz(a, b, c)) <= EPS:
                abx, aby = b[0] - a[0], b[1] - a[1]
                cbx, cby = c[0] - b[0], c[1] - b[1]
                if abx * cbx + aby * cby >= -EPS:
                    resto.pop(i)
                    corto = True
                    break
        if corto:
            continue
        for i in range(n):
            a = resto[(i - 1) % n]
            b = resto[i]
            c = resto[(i + 1) % n]
            if _cruz(a, b, c) <= EPS:
                continue
            if any(
                resto[j] not in (a, b, c) and _punto_en_triangulo(resto[j], a, b, c)
                for j in range(n)
            ):
                continue
            tris.append([a, b, c])
            resto.pop(i)
            corto = True
            break
        if not corto:
            # Respaldo ante casi-colinealidad numérica: elegir el giro más cercano a convexo
            mejor = min(range(n), key=lambda i: abs(_cruz(resto[(i - 1) % n], resto[i], resto[(i + 1) % n])))
            a = resto[(mejor - 1) % n]
            b = resto[mejor]
            c = resto[(mejor + 1) % n]
            if abs(_cruz(a, b, c)) > 0:
                tris.append([a, b, c])
            resto.pop(mejor)
    if len(resto) == 3 and area(resto) > 0:
        tris.append(resto)
    return tris


def centroide_triangulos(tris):
    total = 0.0
    cx = 0.0
    cy = 0.0
    for a, b, c in tris:
        w = abs(_cruz(a, b, c)) / 2.0
        total += w
        cx += w * (a[0] + b[0] + c[0]) / 3.0
        cy += w * (a[1] + b[1] + c[1]) / 3.0
    if total <= 0:
        return tris[0][0]
    return (cx / total, cy / total)


def centroide(puntos):
    tris = triangular(puntos)
    if not tris:
        pts = limpiar_poligono(puntos)
        return pts[0] if pts else (0.0, 0.0)
    return centroide_triangulos(tris)


def bbox(puntos):
    xs = [p[0] for p in puntos]
    ys = [p[1] for p in puntos]
    return min(xs), min(ys), max(xs), max(ys)


def recorte(puntos, eje, limite, signo):
    """Intersección de un polígono convexo con un semiplano horizontal o vertical."""
    if not puntos:
        return []
    salida = []
    prev = puntos[-1]
    for curr in puntos:
        da = signo * (prev[eje] - limite)
        db = signo * (curr[eje] - limite)
        dentro_a = da >= 0
        dentro_b = db >= 0
        if dentro_a != dentro_b:
            t = da / (da - db)
            salida.append((
                prev[0] + t * (curr[0] - prev[0]),
                prev[1] + t * (curr[1] - prev[1]),
            ))
        if dentro_b:
            salida.append(curr)
        prev = curr
    return salida


def inter(puntos, rect):
    for i, limite in enumerate(rect):
        puntos = recorte(puntos, i % 2, limite, 1 if i < 2 else -1)
        if not puntos:
            return []
    return puntos


def diferencia(puntos, rect):
    """Resta un rectángulo a un polígono convexo sin contar dos veces solapes."""
    if not puntos:
        return []
    x, y, x2, y2 = bbox(puntos)
    a, b, c, d = rect
    if x >= c or y >= d or x2 <= a or y2 <= b:
        return [puntos]
    if x >= a and y >= b and x2 <= c and y2 <= d:
        return []
    partes = []
    actual = puntos
    for i, limite in enumerate(rect):
        signo = 1 if i < 2 else -1
        fuera = recorte(actual, i % 2, limite, -signo)
        if area(fuera) > 0:
            partes.append(fuera)
        actual = recorte(actual, i % 2, limite, signo)
        if not actual:
            break
    return partes


def excluir(partes, rect):
    return [p for parte in partes for p in diferencia(parte, rect)]


def inter_partes(partes, rect):
    salida = 0.0
    for parte in partes:
        q = inter(parte, rect)
        if q:
            salida += area(q)
    return salida


def proyectar_afin(geo, u, v):
    """Convierte píxeles (u, v) del PNG a (lat, lon) usando georreferencia.json."""
    a, b = geo["superiorIzquierda"]
    c, d = geo["superiorDerecha"]
    e, f = geo["inferiorIzquierda"]
    w, h = float(geo["ancho"]), float(geo["alto"])
    lat = a + (c - a) * u / w + (e - a) * v / h
    lon = b + (d - b) * u / w + (f - b) * v / h
    return (lat, lon)


def pixel_afin(geo, lat, lon):
    """Convierte (lat, lon) a píxeles (u, v) del PNG (inversa de proyectar_afin)."""
    a, b = geo["superiorIzquierda"]
    c, d = geo["superiorDerecha"]
    e, f = geo["inferiorIzquierda"]
    w, h = float(geo["ancho"]), float(geo["alto"])
    det = (c - a) * (f - b) - (d - b) * (e - a)
    u = w * ((lat - a) * (f - b) - (lon - b) * (e - a)) / det
    v = h * ((lon - b) * (c - a) - (lat - a) * (d - b)) / det
    return (u, v)


def caja_geo(geo):
    """Devuelve (lon_min, lat_min, lon_max, lat_max) de las cuatro esquinas."""
    w, h = float(geo["ancho"]), float(geo["alto"])
    esquinas = [proyectar_afin(geo, u, v) for u, v in ((0, 0), (w, 0), (0, h), (w, h))]
    lats = [p[0] for p in esquinas]
    lons = [p[1] for p in esquinas]
    return min(lons), min(lats), max(lons), max(lats)


def ventana_mercator(r, limites_geo=None, holgura=0.02):
    """Extremos (oeste, sur, este, norte) tras retirar márgenes en Mercator web."""
    lat, lon = float(r["lat"]), float(r["lon"])
    zoom = int(r["zoom"])
    if zoom < 1 or zoom > 23:
        raise ValueError(f'{r["id"]} · zoom fuera de rango ({zoom})')
    if limites_geo is not None:
        oeste0, sur0, este0, norte0 = limites_geo
        if not (sur0 - holgura <= lat <= norte0 + holgura and oeste0 - holgura <= lon <= este0 + holgura):
            raise ValueError(f'{r["id"]} · centro ({lat}, {lon}) fuera de la georreferencia de la escuela')
    ancho = int(r["ancho"])
    alto = int(r["alto"])
    izq = int(r["izq"])
    arriba = int(r["arriba"])
    der = int(r["der"])
    abajo = int(r["abajo"])
    if min(izq, arriba, der, abajo) < 0 or izq + der >= ancho or arriba + abajo >= alto:
        raise ValueError(f'{r["id"]} · márgenes incompatibles con el tamaño de la vista')
    paso = 2 * math.pi / (256 * 2 ** zoom)
    centro = math.asinh(math.tan(math.radians(lat)))
    oeste = lon + math.degrees((izq - ancho / 2) * paso)
    este = lon + math.degrees((ancho / 2 - der) * paso)
    sur = math.degrees(math.atan(math.sinh(centro - (alto / 2 - abajo) * paso)))
    norte = math.degrees(math.atan(math.sinh(centro + (alto / 2 - arriba) * paso)))
    return (oeste, sur, este, norte)


def tesela_xyz(lat, lon, zoom=21):
    """Devuelve (z, x, y) de la tesela Web Mercator que contiene (lat, lon)."""
    n = 2 ** zoom
    tx = (180.0 + lon) / 360.0 * n
    ty = (1.0 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2.0 * n
    return zoom, int(tx), int(ty)


def huecos(partes):
    """Reúne los fragmentos contiguos que dejan los cortes rectangulares."""
    if not partes:
        return []
    grupos = list(range(len(partes)))
    lados = defaultdict(list)
    for i, p in enumerate(partes):
        for a, b in zip(p, p[1:] + p[:1]):
            for k in (0, 1):
                if abs(a[k] - b[k]) < 1e-12:
                    inicio, fin = sorted((a[1 - k], b[1 - k]))
                    if fin - inicio > 1e-12:
                        lados[k, round(a[k], 10)].append((inicio, fin, i))

    def raiz(i):
        while grupos[i] != i:
            grupos[i] = grupos[grupos[i]]
            i = grupos[i]
        return i

    for tramos in lados.values():
        fin = -math.inf
        previo = None
        for inicio, extremo, i in sorted(tramos):
            if previo is not None and inicio < fin - 1e-12:
                grupos[raiz(i)] = raiz(previo)
            if extremo > fin:
                fin, previo = extremo, i
    unidos = defaultdict(list)
    for i, p in enumerate(partes):
        unidos[raiz(i)].append(p)
    return sorted(unidos.values(), key=lambda g: sum(area(q) for q in g), reverse=True)


def planear_rejilla(tris_lonlat, zoom=21, ancho=1707, alto=906, izq=126, arriba=80, der=114, abajo=112, solape=0.12):
    """Calcula la rejilla mínima de centros (lat, lon) que cubre todos los triángulos."""
    todos = [p for t in tris_lonlat for p in t]
    lon_min, lat_min, lon_max, lat_max = bbox(todos)
    lat_ref = (lat_min + lat_max) / 2.0
    paso = 2 * math.pi / (256 * 2 ** zoom)
    merc_y = lambda lat: math.asinh(math.tan(math.radians(lat)))
    inv_merc_y = lambda my: math.degrees(math.atan(math.sinh(my)))

    util_w = ancho - izq - der
    util_h = alto - arriba - abajo
    if util_w <= 0 or util_h <= 0:
        raise ValueError("El área útil de la ventana es nula o negativa")

    dlon_util = math.degrees(util_w * paso)
    dmy_util = util_h * paso
    paso_lon = dlon_util * (1.0 - solape)
    paso_my = dmy_util * (1.0 - solape)

    # Desfase del centro de pantalla respecto al centro del rectángulo útil
    off_lon = math.degrees((der - izq) / 2.0 * paso)
    off_my = (arriba - abajo) / 2.0 * paso

    my_min = merc_y(lat_min)
    my_max = merc_y(lat_max)

    def generar_centros(v0, v1, ancho_util, paso_v):
        if v1 - v0 <= ancho_util:
            return [(v0 + v1) / 2.0]
        centros = []
        c = v0 + ancho_util / 2.0
        limite = v1 - ancho_util / 2.0
        while c < limite - paso_v * 0.05:
            centros.append(c)
            c += paso_v
        if not centros or abs(centros[-1] - limite) > ancho_util * 0.02:
            centros.append(limite)
        return centros

    lons_util = generar_centros(lon_min, lon_max, dlon_util, paso_lon)
    mys_util = generar_centros(my_min, my_max, dmy_util, paso_my)

    # Orden en serpentina (norte a sur) para minimizar saltos en Edge
    centros = []
    for fila, my_u in enumerate(reversed(mys_util)):
        orden_lons = lons_util if fila % 2 == 0 else list(reversed(lons_util))
        for lon_u in orden_lons:
            lat_r = round(inv_merc_y(my_u + off_my), 7)
            lon_r = round(lon_u + off_lon, 7)
            rect = ventana_mercator({
                "id": "PLAN",
                "lat": lat_r,
                "lon": lon_r,
                "zoom": zoom,
                "ancho": ancho,
                "alto": alto,
                "izq": izq,
                "arriba": arriba,
                "der": der,
                "abajo": abajo,
            })
            if inter_partes(tris_lonlat, rect) > 0:
                centros.append({
                    "lat": lat_r,
                    "lon": lon_r,
                    "zoom": zoom,
                    "rect": rect,
                })
    # Comprobar cobertura teórica exacta con las coordenadas redondeadas que verá Edge
    faltan = list(tris_lonlat)
    for c in centros:
        faltan = excluir(faltan, c["rect"])
    if sum(area(p) for p in faltan) > 1e-16:
        for grupo in huecos(faltan):
            cx, cy = centroide(max(grupo, key=area))
            centros.append({
                "lat": round(cy, 7),
                "lon": round(cx, 7),
                "zoom": zoom,
            })
    for c in centros:
        c.pop("rect", None)
    return centros
