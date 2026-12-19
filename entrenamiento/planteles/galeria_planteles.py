"""Galería de reconocimiento por plantel, con el mismo método de UAM Azcapotzalco y ESCOM.

Método (igual que entrenamiento/modelo y el repositorio UAM):
1. El extractor congelado escom_embeddings.tflite (MobileNetV3Large, 960 valores)
   convierte cada foto en tres vistas: centro, mitad izquierda y mitad derecha.
2. Se evalúa dejando fuera a cada grupo de autores; la consulta es el recorte
   central, como el teléfono. Puntaje de una clase: media de las 3 similitudes
   más altas.
3. Una clase entra si tiene al menos 5 fotos de 2 grupos; las demás pasan a «otro»,
   que compite pero nunca da destino (la app dice «no sé»).
4. Umbral por clase: el menor con precisión >= 0,90 y al menos 5 aceptadas.

Las fotos NUNCA entran al repositorio. El manifiesto y las fotos viven en una carpeta
privada; aquí sólo quedan código, conteos y, si el profesor lo aprueba, vectores.

Uso:
    python galeria_planteles.py <carpeta_corpus> <manifiesto.csv> <extractor.tflite> <salida> [--plantel upiicsa]

Columnas del manifiesto (ver manifiesto_plantilla.csv):
    imagen, plantel, clase, grupo, interior, excluir, fuente, autor, licencia, url
"""
import argparse
import collections
import csv
import hashlib
import json
import pathlib

import numpy as np
from PIL import Image, ImageOps

MIN_FOTOS, MIN_GRUPOS = 5, 2
PRECISION_MIN, ACEPTADAS_MIN = 0.90, 5
REPO = pathlib.Path(__file__).resolve().parents[2]


def interprete(ruta):
    try:
        from ai_edge_litert.interpreter import Interpreter
    except ImportError:  # mismo intérprete que entrenamiento/modelo
        import tensorflow as tf
        Interpreter = tf.lite.Interpreter
    it = Interpreter(model_path=str(ruta), num_threads=4)
    it.allocate_tensors()
    ent, sal = it.get_input_details()[0]["index"], it.get_output_details()[0]["index"]

    def vec(a):
        it.set_tensor(ent, a[None])
        it.invoke()
        return it.get_tensor(sal)[0].astype(np.float32)
    return vec


def recorte_central(im, n=224):
    w, h = im.size
    s = n / min(w, h)
    im = im.resize((max(n, round(w * s)), max(n, round(h * s))), Image.BILINEAR)
    w, h = im.size
    l, t = (w - n) // 2, (h - n) // 2
    return np.asarray(im.crop((l, t, l + n, t + n)), dtype=np.float32)


def vistas(im):
    w, h = im.size
    out = [recorte_central(im)]
    if w > h:
        out += [recorte_central(im.crop((0, 0, int(w * 0.66), h))), recorte_central(im.crop((int(w * 0.34), 0, w, h)))]
    else:
        out += [recorte_central(im.crop((0, 0, w, int(h * 0.66)))), recorte_central(im.crop((0, int(h * 0.34), w, h)))]
    return out


def unit(v):
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


def si(x):
    return str(x).strip().lower() in ("si", "sí", "true", "1", "x")


def evaluar(E, y, g, clases):
    """Deja fuera a cada grupo completo; devuelve (real, predicha, puntajes)."""
    res = []
    for i in range(len(y)):
        tr = g != g[i]
        P, c = E[tr].reshape(-1, E.shape[-1]), np.repeat(y[tr], E.shape[1])
        sim = P @ E[i, 0]
        pun = {k: float(np.sort(sim[c == k])[-3:].mean()) for k in clases if (c == k).any()}
        res.append((y[i], max(pun, key=pun.get) if pun else "otro", pun))
    return res


def umbrales(res, clases):
    out = {}
    for k in clases:
        if k == "otro":
            continue
        tot = sum(1 for a, _, _ in res if a == k)
        curva, umbral = [], None
        for t in np.arange(0.55, 0.91, 0.01):
            ac = [a for a, b, p in res if b == k and p.get(k, -1) >= t]
            if not ac:
                continue
            prec, rec = sum(a == k for a in ac) / len(ac), sum(a == k for a in ac) / max(1, tot)
            curva.append({"umbral": round(float(t), 2), "precision": round(prec, 3), "recobrado": round(rec, 3), "aceptadas": len(ac)})
            if umbral is None and prec >= PRECISION_MIN and len(ac) >= ACEPTADAS_MIN:
                umbral = round(float(t), 2)
        fila = next((c for c in curva if c["umbral"] == umbral), None)
        out[k] = {"fotos": tot, "umbral": umbral, "en_umbral": fila, "curva": curva}
    return out


def plantel(nombre, filas, corpus, vec, sha_modelo):
    vistos, datos = set(), []
    for f in filas:
        ruta = corpus / f["imagen"]
        if si(f.get("interior")) or si(f.get("excluir")) or not f.get("clase"):
            continue
        h = hashlib.sha256(ruta.read_bytes()).hexdigest()
        if h in vistos:  # copias exactas cuentan una vez
            continue
        vistos.add(h)
        datos.append({"ruta": ruta, "clase": f["clase"], "grupo": f.get("grupo") or f.get("autor") or f["imagen"]})
    if not datos:
        return None
    cuenta = collections.Counter(d["clase"] for d in datos)
    grupos = collections.defaultdict(set)
    for d in datos:
        grupos[d["clase"]].add(d["grupo"])
    clases = sorted(c for c in cuenta if c != "otro" and cuenta[c] >= MIN_FOTOS and len(grupos[c]) >= MIN_GRUPOS) + ["otro"]
    for d in datos:
        if d["clase"] not in clases:
            d["clase"] = "otro"
    E = []
    for d in datos:
        im = ImageOps.exif_transpose(Image.open(d["ruta"])).convert("RGB")
        im.thumbnail((1024, 1024))
        E.append(unit(np.stack([vec(v) for v in vistas(im)])))
    E = np.stack(E)
    y = np.array([d["clase"] for d in datos])
    g = np.array([d["grupo"] for d in datos])
    res = evaluar(E, y, g, clases)
    exact = sum(a == b for a, b, _ in res) / len(res)
    U = umbrales(res, clases)
    galeria = {
        "version": 2, "plantel": nombre, "estado": "candidata; no integrada en la app",
        "modelo": "escom_embeddings.tflite", "sha256_modelo": sha_modelo, "dimension": 960,
        "formato_entrada": "RGB float32 0..255; orientación corregida; recorte central; resize bilinear",
        "normalizacion_salida": "L2", "metrica": "coseno; media de las 3 similitudes más altas por clase",
        "umbral_no_se": 0.8, "umbrales_por_clase": {k: v["umbral"] for k, v in U.items()},
        "clases": clases, "prototipos": {c: np.round(E[y == c].reshape(-1, E.shape[-1]), 6).tolist() for c in clases},
        "privacidad": "Inferencia local. No contiene fotos, nombres ni rutas.",
    }
    informe = {
        "plantel": nombre, "fotos": len(datos), "grupos": len(set(g.tolist())),
        "fotos_por_clase": dict(collections.Counter(y.tolist())),
        "grupos_por_clase": {c: len(set(g[y == c].tolist())) for c in clases},
        "clases_descartadas_por_pocas_fotos": sorted(set(cuenta) - set(clases)),
        "exactitud_dejando_fuera_grupos": round(exact, 3),
        "matriz": {a: dict(collections.Counter(b for x, b, _ in res if x == a)) for a in clases},
        "por_clase": U,
    }
    return galeria, informe


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("corpus", type=pathlib.Path)
    ap.add_argument("manifiesto", type=pathlib.Path)
    ap.add_argument("extractor", type=pathlib.Path)
    ap.add_argument("salida", type=pathlib.Path)
    ap.add_argument("--plantel")
    a = ap.parse_args()
    for p in (a.corpus.resolve(), a.salida.resolve()):
        if REPO in p.parents or p == REPO:
            raise SystemExit(f"{p} está dentro del repositorio: el corpus y las salidas van en una carpeta privada.")
    filas = list(csv.DictReader(open(a.manifiesto, encoding="utf-8-sig", newline="")))
    vec = interprete(a.extractor)
    sha = hashlib.sha256(a.extractor.read_bytes()).hexdigest()
    a.salida.mkdir(parents=True, exist_ok=True)
    resumen = {}
    for nombre in sorted({f["plantel"] for f in filas}):
        if a.plantel and nombre != a.plantel:
            continue
        r = plantel(nombre, [f for f in filas if f["plantel"] == nombre], a.corpus, vec, sha)
        if not r:
            continue
        gal, inf = r
        (a.salida / f"{nombre}_galeria.json").write_text(json.dumps(gal, ensure_ascii=False), encoding="utf-8")
        (a.salida / f"{nombre}_informe.json").write_text(json.dumps(inf, ensure_ascii=False, indent=1), encoding="utf-8")
        resumen[nombre] = {"fotos": inf["fotos"], "grupos": inf["grupos"], "clases": len(gal["clases"]) - 1,
                           "exactitud": inf["exactitud_dejando_fuera_grupos"],
                           "umbral_por_clase": {k: (v["umbral"], v["en_umbral"]) for k, v in inf["por_clase"].items()}}
    (a.salida / "resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(resumen, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
