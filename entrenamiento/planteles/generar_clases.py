"""Lista de clases por plantel a partir de las maquetas (mismos IDs del mapa).

Uso, desde la raíz del repositorio:
    python entrenamiento/planteles/generar_clases.py
Escribe entrenamiento/planteles/clases_planteles.json. No cambia ninguna maqueta.
"""
import json
import pathlib

RAIZ = pathlib.Path(__file__).resolve().parents[2]
SALIDA = pathlib.Path(__file__).resolve().parent / "clases_planteles.json"

# Términos para buscar fotos públicas con licencia libre (ver fuentes_publicas.md).
BUSQUEDA = {
    "esime-azcapotzalco": ["ESIME Azcapotzalco"],
    "esime-culhuacan": ["ESIME Culhuacán", "ESIME Culhuacan"],
    "esime-ticoman": ["ESIME Ticomán", "ESIME Ticoman"],
    "esime-zacatenco": ["ESIME Zacatenco", "Unidad Profesional Adolfo López Mateos"],
    "upibi": ["UPIBI IPN"],
    "upiicsa": ["UPIICSA"],
    "upiita": ["UPIITA"],
}


def main():
    datos = {"version": 1, "nota": "Clases = IDs de edificio de cada maqueta, más «otro». No se inventan edificios.", "planteles": {}}
    for clave, terminos in BUSQUEDA.items():
        m = json.loads((RAIZ / f"campus-{clave}" / "maqueta.json").read_text(encoding="utf-8"))
        edificios = [{"id": e["id"], "nombre": e.get("nombre", e["id"])} for e in m.get("edificios", [])]
        datos["planteles"][clave] = {"busqueda": terminos, "clases": edificios + [{"id": "otro", "nombre": "Exterior sin edificio claro"}]}
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(SALIDA.name, {k: len(v["clases"]) for k, v in datos["planteles"].items()})


if __name__ == "__main__":
    main()
