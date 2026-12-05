"""Comprueba que Android conservó los archivos ESCOM de la migración."""

import hashlib
import json
from pathlib import Path
import unittest


REPORT = Path(__file__).resolve().parents[1]
ROOT = REPORT.parents[1]
GALLERIES = ("escom_galeria.json", "corpus/maestro/escom.json", "corpus/combinado/escom.json")


class ArtefactosEscomTests(unittest.TestCase):
    def test_conserva_bytes_y_modelo_de_las_tres_galerias(self):
        manifest = json.loads((REPORT / "artefactos_escom.json").read_text(encoding="utf-8"))
        assets = ROOT / manifest["assets_directory"]
        expected = {"escom_embeddings.tflite", "escom_extras.json", *GALLERIES}
        self.assertEqual(set(manifest["files"]), expected)

        keys = manifest["files"]
        for name, identity in keys.items():
            with self.subTest(asset=name):
                data = (assets / name).read_bytes()
                self.assertEqual(len(data), identity["bytes"])
                self.assertEqual(hashlib.sha256(data).hexdigest(), identity["sha256"])
                if name in GALLERIES:
                    gallery = json.loads(data)
                    self.assertEqual(gallery["sha256_modelo"], keys["escom_embeddings.tflite"]["sha256"])
                    self.assertEqual(gallery["dimension"], 960)
