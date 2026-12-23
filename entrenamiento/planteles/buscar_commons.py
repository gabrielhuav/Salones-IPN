"""Busca y descarga fotos públicas con licencia libre de Wikimedia Commons por plantel.

Requiere que la red permita commons.wikimedia.org (API) y upload.wikimedia.org (archivos).
Las fotos se guardan en una carpeta PRIVADA fuera del repositorio, con un manifiesto que
conserva autor, licencia y enlace de cada una (lo pide la licencia). Después, el profesor
etiqueta la columna «clase» con un ID de clases_planteles.json y revisa caras antes de usar.

Uso:
    python buscar_commons.py <carpeta_privada> [--plantel upiicsa] [--max 60]
"""
import argparse
import csv
import io
import json
import pathlib
import re
import time
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = 120_000_000

API = "https://commons.wikimedia.org/w/api.php"
AGENTE = "SalonesIPN-corpus/1.0 (investigacion academica)"
LICENCIAS = ("cc0", "public domain", "pd", "cc by", "cc-by", "cc by-sa", "cc-by-sa")  # sin NC ni ND
REPO = pathlib.Path(__file__).resolve().parents[2]
CLASES = pathlib.Path(__file__).resolve().parent / "clases_planteles.json"


def abrir(url, intentos=12):
    """Respeta Retry-After cuando Wikimedia limita la velocidad (HTTP 429)."""
    for n in range(intentos):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENTE}), timeout=60)
        except urllib.error.HTTPError as e:
            if e.code != 429 or n == intentos - 1:
                raise
            espera = int(e.headers.get("Retry-After") or 30)
            print(f"Wikimedia pide esperar {espera} s")
            time.sleep(espera + 20)


def pedir(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json", "formatversion": 2, "maxlag": 5})
    with abrir(url) as r:
        return json.load(r)


def limpio(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()


def buscar(termino, maximo):
    d = pedir({"action": "query", "generator": "search", "gsrsearch": f'"{termino}" filetype:bitmap',
               "gsrnamespace": 6, "gsrlimit": min(50, maximo), "prop": "imageinfo",
               "iiprop": "url|extmetadata|mime|size|sha1"})
    for p in d.get("query", {}).get("pages", []):
        ii = (p.get("imageinfo") or [{}])[0]
        meta = ii.get("extmetadata", {})
        lic = limpio(meta.get("LicenseShortName", {}).get("value")).lower()
        if not lic.startswith(LICENCIAS) or "nc" in lic.split("-") or "nd" in lic.split("-"):
            continue
        if ii.get("mime") not in ("image/jpeg", "image/png"):
            continue
        yield {"titulo": p["title"], "url_pagina": ii.get("descriptionurl"), "url": ii.get("url"),  # original en upload.wikimedia.org; se reduce aquí
               "sha1": ii.get("sha1"), "autor": limpio(meta.get("Artist", {}).get("value"))[:120], "licencia": lic}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("salida", type=pathlib.Path)
    ap.add_argument("--plantel")
    ap.add_argument("--max", type=int, default=60)
    a = ap.parse_args()
    s = a.salida.resolve()
    if REPO in s.parents or s == REPO:
        raise SystemExit("La carpeta de fotos debe quedar fuera del repositorio.")
    planteles = json.loads(CLASES.read_text(encoding="utf-8"))["planteles"]
    (s / "imagenes").mkdir(parents=True, exist_ok=True)
    filas, vistos = [], set()
    fh = open(s / "manifiesto.csv", "w", newline="", encoding="utf-8")
    w = csv.writer(fh)
    w.writerow(["imagen", "plantel", "clase", "grupo", "interior", "excluir", "fuente", "autor", "licencia", "url"])
    for clave, info in planteles.items():
        if a.plantel and clave != a.plantel:
            continue
        for termino in info["busqueda"]:
            for f in buscar(termino, a.max):
                if f["sha1"] in vistos:
                    continue
                vistos.add(f["sha1"])
                nombre = f"{clave}_{len(filas) + 1:04d}.jpg"
                try:
                    with abrir(f["url"]) as r:
                        im = Image.open(io.BytesIO(r.read()))
                    im = ImageOps.exif_transpose(im).convert("RGB")
                    im.thumbnail((1024, 1024))
                    im.save(s / "imagenes" / nombre, quality=90)  # sin EXIF
                except Exception as e:  # una foto que falla no detiene la búsqueda
                    print("omitida:", f["titulo"], type(e).__name__)
                    continue
                # grupo = autor: fotos de una misma persona no se evalúan contra sí mismas
                filas.append([nombre, clave, "", f["autor"] or f["titulo"], "", "", "wikimedia_commons", f["autor"], f["licencia"], f["url_pagina"]])
                w.writerow(filas[-1])
                fh.flush()
                time.sleep(5)
    fh.close()
    print(f"{len(filas)} fotos con licencia libre en {s}. Falta etiquetar la columna «clase».")


if __name__ == "__main__":
    main()
