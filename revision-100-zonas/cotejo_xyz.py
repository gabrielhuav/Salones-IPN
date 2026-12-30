"""Cotejo geométrico XYZ de las 32 escuelas del IPN, sin conexión a Maps.

Portado de `docs/revision-2500/azc/cotejo_xyz.py` de Salones UAM sobre las
mallas de `revision-100-zonas/<cod>/malla.json`.

Ejemplos:
  python -B revision-100-zonas/cotejo_xyz.py --todas --base --escribir
  python -B revision-100-zonas/cotejo_xyz.py --todas
  python -B revision-100-zonas/cotejo_xyz.py --escuela ESC --planear --json
  python -B revision-100-zonas/cotejo_xyz.py --escuela ESC --avance
  python -B revision-100-zonas/cotejo_xyz.py --escuela ESC --escribir
"""
import argparse
import csv
import io
import json
import math
import re
import sys
from pathlib import Path

from geometria_xyz import (
    area,
    bbox,
    caja_geo,
    centroide,
    centroide_triangulos,
    excluir,
    huecos,
    inter_partes,
    pixel_afin,
    planear_rejilla,
    proyectar_afin,
    tesela_xyz,
    triangular,
    ventana_mercator,
)


AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
ESCUELAS_JSON = AQUI / "escuelas.json"
CAPAS = {"Mapa": "mapa", "Satélite": "satelite"}
CAMPOS_ENCUADRES = "id,capa,lat,lon,zoom,ancho,alto,izq,arriba,der,abajo,observacion".split(",")
ZOOM_DEFECTO = 21


def cargar_escuelas():
    return json.loads(ESCUELAS_JSON.read_text(encoding="utf-8"))


def leer_plano_config(carpeta, geo):
    """Lee {xMin, zMin, pxPorMetro} de maqueta.json, campus_editado/geo o trazo.mjs."""
    dir_campus = RAIZ / carpeta
    maq = dir_campus / "maqueta.json"
    if maq.exists():
        datos = json.loads(maq.read_text(encoding="utf-8"))
        return datos["unidad"]["plano"]
    if "calibracion" in geo and isinstance(geo["calibracion"], dict) and "encuadre" in geo["calibracion"]:
        return geo["calibracion"]["encuadre"]
    trazo = dir_campus / "trazo.mjs"
    if trazo.exists():
        texto = trazo.read_text(encoding="utf-8")
        m = re.search(r"export\s+const\s+PLANO\s*=\s*\{([^}]+)\}", texto)
        if not m:
            raise ValueError(f"No se encontró PLANO en {trazo}")
        bloque = m.group(1)
        out = {}
        for k in ("xMin", "xMax", "zMin", "zMax", "pxPorMetro"):
            km = re.search(rf"\b{k}\s*:\s*(-?\d+(?:\.\d+)?)", bloque)
            if km:
                out[k] = float(km.group(1))
        if {"xMin", "zMin", "pxPorMetro"} <= set(out):
            return out
    raise ValueError(f"No se pudo determinar la configuración del plano para {carpeta}")


def cargar_destinos_por_zona(dir_campus, zonas):
    """Asocia destinos de rutas.json (si existe) a las zonas que contienen su punto."""
    ruta_json = dir_campus / "rutas.json"
    if not ruta_json.exists():
        return {}
    datos = json.loads(ruta_json.read_text(encoding="utf-8"))
    nodos = {n["id"]: n for n in datos.get("nodos", [])}
    por_zona = {z["id"]: [] for z in zonas}
    for d in datos.get("destinos", []):
        nodo = nodos.get(d.get("nodo"))
        if not nodo:
            continue
        x = nodo.get("x")
        z_coord = nodo.get("z")
        if x is None or z_coord is None:
            continue
        pt = (float(x), float(z_coord))
        for z in zonas:
            bx0, bz0, bx1, bz1 = bbox(z["poligono"])
            if bx0 <= pt[0] <= bx1 and bz0 <= pt[1] <= bz1:
                # Comprobar dentro de alguno de los triángulos
                if any(_en_triangulo(pt, t) for t in z["tris_xz"]):
                    por_zona[z["id"]].append(d.get("nombre") or d.get("id", ""))
                    break
    return {k: " · ".join(v) for k, v in por_zona.items() if v}


def _en_triangulo(pt, tri):
    a, b, c = tri
    def cruz(p1, p2, p3):
        return (p2[0] - p1[0]) * (p3[1] - p1[1]) - (p2[1] - p1[1]) * (p3[0] - p1[0])
    c1, c2, c3 = cruz(a, b, pt), cruz(b, c, pt), cruz(c, a, pt)
    return not (((c1 < -1e-9) or (c2 < -1e-9) or (c3 < -1e-9)) and ((c1 > 1e-9) or (c2 > 1e-9) or (c3 > 1e-9)))


def cargar_escuela(cod, escuelas):
    cod_up = cod.upper()
    if cod_up not in escuelas:
        raise ValueError(f"Escuela desconocida: {cod}")
    info = escuelas[cod_up]
    carpeta = info["carpeta"]
    dir_campus = RAIZ / carpeta
    dir_rev = AQUI / cod_up.lower()
    geo = json.loads((dir_campus / "georreferencia.json").read_text(encoding="utf-8"))
    plano = leer_plano_config(carpeta, geo)
    malla = json.loads((dir_rev / "malla.json").read_text(encoding="utf-8"))
    x_min = float(plano["xMin"])
    z_min = float(plano["zMin"])
    px_m = float(plano["pxPorMetro"])

    def xz_a_px(p):
        return ((float(p[0]) - x_min) * px_m, (float(p[1]) - z_min) * px_m)

    def xz_a_lonlat(p):
        u, v = xz_a_px(p)
        lat, lon = proyectar_afin(geo, u, v)
        return (lon, lat)

    zonas = []
    area_malla = 0.0
    for z in malla["zonas"]:
        poly = [(float(p[0]), float(p[1])) for p in z["poligono"]]
        tris_xz = triangular(poly)
        if not tris_xz:
            raise ValueError(f'{cod_up} · {z["id"]} sin triángulos válidos')
        a_xz = sum(area(t) for t in tris_xz)
        area_malla += a_xz
        # Usar centroide geométrico real en XZ
        cx, cz = centroide_triangulos(tris_xz)
        u, v = xz_a_px((cx, cz))
        lat, lon = proyectar_afin(geo, u, v)
        u2, v2 = pixel_afin(geo, lat, lon)
        err = math.hypot(u2 - u, v2 - v)
        if err > 1e-6:
            raise ValueError(f'{cod_up} · {z["id"]} proyección incoherente (error={err:.2e} px)')
        # Coherencia con lat/lon almacenados en malla.json (puede diferir un poco si la zona es cóncava)
        tris_ll = [[xz_a_lonlat(pt) for pt in t] for t in tris_xz]
        zonas.append({
            "id": z["id"],
            "poligono": poly,
            "tris_xz": tris_xz,
            "tris_ll": tris_ll,
            "area_xz": a_xz,
            "cx": cx,
            "cz": cz,
            "u": u,
            "v": v,
            "lat": lat,
            "lon": lon,
            "edificios": " ".join(z.get("edificios", {}).keys()),
        })

    if area_malla <= 0:
        raise ValueError(f"{cod_up} · área total de malla nula")
    destinos = cargar_destinos_por_zona(dir_campus, zonas)
    for z in zonas:
        z["destinos"] = destinos.get(z["id"], "")

    return {
        "cod": cod_up,
        "nombre": info["nombre"],
        "carpeta": carpeta,
        "dir_rev": dir_rev,
        "geo": geo,
        "caja_geo": caja_geo(geo),
        "area_malla": area_malla,
        "zonas": zonas,
        "tris_predio_ll": [t for z in zonas for t in z["tris_ll"]],
    }


def leer_encuadres(ruta, limites_geo):
    vistas = {capa: {} for capa in CAPAS}
    if not ruta.exists():
        return vistas, False
    with ruta.open(encoding="utf-8-sig", newline="") as archivo:
        lector = csv.DictReader(archivo)
        if lector.fieldnames != CAMPOS_ENCUADRES:
            raise ValueError(f"Revisar columnas de {ruta} (esperadas: {CAMPOS_ENCUADRES}, leídas: {lector.fieldnames})")
        for r in lector:
            clave, capa = r["id"], r["capa"]
            if (
                None in r
                or None in r.values()
                or capa not in CAPAS
                or not re.fullmatch(capa[0] + r"[0-9]{2,4}", clave)
                or clave in vistas[capa]
                or not r["observacion"].strip()
            ):
                raise ValueError(f"{ruta.name} · fila {lector.line_num} incompleta, repetida o incompatible")
            try:
                vistas[capa][clave] = ventana_mercator(r, limites_geo)
            except ValueError as exc:
                raise ValueError(f"{ruta.name} · {clave} · {exc}") from exc
    return vistas, True


def porcentaje(resto, total):
    if total <= 0:
        return 0.0
    if resto <= 1e-16:
        return 100.0
    return min(99.9999, max(0.0, 100.0 * (1.0 - resto / total)))


def cubrir_partes(tris_ll, vistas_capa):
    partes = list(tris_ll)
    cruces = {}
    for clave, rect in vistas_capa.items():
        medida = inter_partes(partes, rect)
        if medida > 0:
            # Para elegir la vista principal, usar intersección sobre toda la zona
            cruces[clave] = inter_partes(tris_ll, rect)
            partes = excluir(partes, rect)
    principal = max(cruces, key=cruces.get, default="")
    falta = sum(area(p) for p in partes)
    return cruces, principal, falta


def calcular_fichas(esc, vistas, zoom_tesela=ZOOM_DEFECTO):
    total_ll = sum(area(t) for t in esc["tris_predio_ll"])
    escala_m2 = esc["area_malla"] / total_ll
    fichas = []
    for z in esc["zonas"]:
        tz, tx, ty = tesela_xyz(z["lat"], z["lon"], zoom_tesela)
        pts_ll = [p for t in z["tris_ll"] for p in t]
        oeste, sur, este, norte = bbox(pts_ll)
        a_z = sum(area(t) for t in z["tris_ll"])
        ficha = {
            "zona": z["id"],
            "x": f'{z["cx"]:.5f}',
            "y": 0,
            "z": f'{z["cz"]:.5f}',
            "png_x": f'{z["u"]:.5f}',
            "png_y": f'{z["v"]:.5f}',
            "lat": f'{z["lat"]:.10f}',
            "lon": f'{z["lon"]:.10f}',
            "tesela_z": tz,
            "tesela_x": tx,
            "tesela_y": ty,
            "lat_min": f"{sur:.10f}",
            "lat_max": f"{norte:.10f}",
            "lon_min": f"{oeste:.10f}",
            "lon_max": f"{este:.10f}",
            "edificios": z["edificios"],
            "destinos": z["destinos"],
        }
        for capa, sufijo in CAPAS.items():
            ids, principal, falta = cubrir_partes(z["tris_ll"], vistas[capa])
            ficha[sufijo + "_encuadres"] = " ".join(ids)
            ficha[sufijo + "_principal"] = principal
            ficha[sufijo + "_porcentaje"] = f"{porcentaje(falta, a_z):.4f}"
        fichas.append(ficha)

    resumen = {}
    for capa, sufijo in CAPAS.items():
        faltan = list(esc["tris_predio_ll"])
        for rect in vistas[capa].values():
            if faltan:
                faltan = excluir(faltan, rect)
        resto = sum(area(p) for p in faltan)
        completas = sum(r[sufijo + "_porcentaje"] == "100.0000" for r in fichas)
        parciales = sum(bool(r[sufijo + "_encuadres"]) for r in fichas) - completas
        pendientes = len(fichas) - completas - parciales
        pct = porcentaje(resto, total_ll)
        resumen[capa] = {
            "encuadres": len(vistas[capa]),
            "completas": completas,
            "parciales": parciales,
            "pendientes": pendientes,
            "porcentaje": pct,
            "faltan": faltan,
            "escala_m2": escala_m2,
        }
    return fichas, resumen


def imprimir_resumen(cod, resumen, mostrar_huecos=False):
    for capa, s in resumen.items():
        print(
            f'{cod} · {capa:8s} · {s["encuadres"]:3d} encuadres · '
            f'{s["completas"]:3d} completas · {s["parciales"]:3d} parciales · '
            f'{s["pendientes"]:3d} pendientes · {s["porcentaje"]:.4f} % del predio'
        )
        if mostrar_huecos and s["faltan"]:
            grupos = huecos(s["faltan"])
            for i, g in enumerate(grupos[:20], 1):
                oeste, sur, este, norte = bbox([p for pol in g for p in pol])
                m2 = sum(area(q) for q in g) * s["escala_m2"]
                lon_i, lat_i = centroide(max(g, key=area))
                print(
                    f"  Hueco {i} · {m2:.2f} m² · lat {sur:.7f}..{norte:.7f} · "
                    f"lon {oeste:.7f}..{este:.7f} · punto interior {lat_i:.7f}, {lon_i:.7f}"
                )
            if len(grupos) > 20:
                print(f"  ... ({len(grupos) - 20} huecos adicionales)")


def tabla_csv(fichas):
    salida = io.StringIO()
    escritor = csv.DictWriter(salida, fieldnames=list(fichas[0].keys()), lineterminator="\n")
    escritor.writeheader()
    escritor.writerows(fichas)
    return salida.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sel = parser.add_mutually_exclusive_group(required=True)
    sel.add_argument("--escuela", nargs="+", help="Uno o más códigos (p. ej. ESC EMZ EQE)")
    sel.add_argument("--todas", action="store_true", help="Procesar las 32 escuelas")

    modo = parser.add_mutually_exclusive_group()
    modo.add_argument("--planear", action="store_true", help="Calcular la rejilla de centros a zoom 21")
    modo.add_argument("--avance", action="store_true", help="Informar cobertura y huecos sin escribir")
    modo.add_argument("--escribir", action="store_true", help="Regenerar zonas-xyz.csv")

    parser.add_argument("--base", action="store_true", help="Con --escribir, permitir generar CSV base sin encuadres-xyz.csv")
    parser.add_argument("--json", action="store_true", help="Con --planear, imprimir salida en JSON")
    parser.add_argument("--zoom", type=int, default=ZOOM_DEFECTO)
    parser.add_argument("--ancho", type=int, default=1707)
    parser.add_argument("--alto", type=int, default=906)
    parser.add_argument("--izq", type=int, default=126)
    parser.add_argument("--arriba", type=int, default=80)
    parser.add_argument("--der", type=int, default=114)
    parser.add_argument("--abajo", type=int, default=112)
    parser.add_argument("--solape", type=float, default=0.12)
    args = parser.parse_args()

    escuelas = cargar_escuelas()
    codigos = sorted(escuelas.keys()) if args.todas else [c.upper() for c in args.escuela]

    if args.planear:
        planes = {}
        for cod in codigos:
            esc = cargar_escuela(cod, escuelas)
            centros = planear_rejilla(
                esc["tris_predio_ll"],
                zoom=args.zoom,
                ancho=args.ancho,
                alto=args.alto,
                izq=args.izq,
                arriba=args.arriba,
                der=args.der,
                abajo=args.abajo,
                solape=args.solape,
            )
            planes[cod] = {
                "nombre": esc["nombre"],
                "carpeta": esc["carpeta"],
                "zonas": len(esc["zonas"]),
                "area_m2": round(esc["area_malla"], 1),
                "zoom": args.zoom,
                "ventana": {
                    "ancho": args.ancho,
                    "alto": args.alto,
                    "izq": args.izq,
                    "arriba": args.arriba,
                    "der": args.der,
                    "abajo": args.abajo,
                },
                "centros": centros,
            }
            if not args.json:
                print(
                    f'{cod} · {esc["nombre"]:22s} · {len(esc["zonas"]):3d} zonas · '
                    f'{esc["area_malla"]:9.0f} m² · {len(centros):3d} encuadres/capa ({len(centros)*2:3d} total)'
                )
        if args.json:
            print(json.dumps(planes, ensure_ascii=False, indent=2))
        return

    fallos = []
    total_zonas = 0
    for cod in codigos:
        esc = cargar_escuela(cod, escuelas)
        total_zonas += len(esc["zonas"])
        ruta_enc = esc["dir_rev"] / "encuadres-xyz.csv"
        ruta_sal = esc["dir_rev"] / "zonas-xyz.csv"
        vistas, tiene_enc = leer_encuadres(ruta_enc, esc["caja_geo"])
        fichas, resumen = calcular_fichas(esc, vistas, args.zoom)
        texto = tabla_csv(fichas)

        if args.avance:
            imprimir_resumen(cod, resumen, mostrar_huecos=True)
            continue

        if args.escribir:
            if not tiene_enc and not args.base:
                raise SystemExit(f"{cod}: falta {ruta_enc}; usa --base si deseas escribir zonas-xyz.csv inicial.")
            with ruta_sal.open("w", encoding="utf-8", newline="") as f:
                f.write(texto)
            imprimir_resumen(cod, resumen, mostrar_huecos=False)
            continue

        # Modo verificación
        if not ruta_sal.exists() or ruta_sal.read_text(encoding="utf-8").replace("\r\n", "\n") != texto:
            fallos.append(f"{cod}: zonas-xyz.csv desactualizado o ausente (regenerar con --escribir).")
        if tiene_enc:
            for capa, s in resumen.items():
                if s["porcentaje"] < 100.0 or s["parciales"] > 0 or s["pendientes"] > 0:
                    fallos.append(f'{cod}: cobertura incompleta en {capa} ({s["porcentaje"]:.4f} %, {s["parciales"]} parciales, {s["pendientes"]} pendientes).')
        else:
            print(f'{cod} · {len(esc["zonas"]):3d} zonas · base XYZ válida (sin encuadres-xyz.csv aún)')

    if not args.avance and not args.escribir:
        if fallos:
            for f in fallos:
                print("ERROR:", f, file=sys.stderr)
            raise SystemExit(1)
        print(f"OK · {len(codigos)} escuelas verificadas · {total_zonas} zonas XYZ coherentes.")


if __name__ == "__main__":
    main()
