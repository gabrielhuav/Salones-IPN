"""Pruebas sin fotos ni TensorFlow: vectores sintéticos para la lógica de evaluación."""
import pathlib
import sys
import unittest

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import galeria_planteles as gp  # noqa: E402


def sintetico(semilla=0):
    r = np.random.default_rng(semilla)
    base = {"a": r.normal(size=960), "b": r.normal(size=960), "otro": r.normal(size=960)}
    E, y, g = [], [], []
    for k, v in base.items():
        for i in range(8):
            E.append(gp.unit(np.stack([v + r.normal(scale=0.6, size=960) for _ in range(3)])))
            y.append(k)
            g.append(f"{k}{i % 4}")
    return np.stack(E), np.array(y), np.array(g)


class Pruebas(unittest.TestCase):
    def test_deja_fuera_al_grupo(self):
        E, y, g = sintetico()
        # Si la consulta pudiera verse a sí misma, su similitud sería 1.
        res = gp.evaluar(E, y, g, ["a", "b", "otro"])
        self.assertTrue(all(max(p.values()) < 0.99 for _, _, p in res))

    def test_clases_separables(self):
        E, y, g = sintetico()
        res = gp.evaluar(E, y, g, ["a", "b", "otro"])
        self.assertGreater(sum(a == b for a, b, _ in res) / len(res), 0.9)

    def test_umbral_cumple_precision(self):
        E, y, g = sintetico()
        U = gp.umbrales(gp.evaluar(E, y, g, ["a", "b", "otro"]), ["a", "b", "otro"])
        self.assertNotIn("otro", U)
        for k in ("a", "b"):
            self.assertIsNotNone(U[k]["umbral"])
            self.assertGreaterEqual(U[k]["en_umbral"]["precision"], gp.PRECISION_MIN)
            self.assertGreaterEqual(U[k]["en_umbral"]["aceptadas"], gp.ACEPTADAS_MIN)

    def test_vistas_y_recorte(self):
        from PIL import Image
        v = gp.vistas(Image.new("RGB", (640, 480), (10, 20, 30)))
        self.assertEqual(len(v), 3)
        self.assertEqual(v[0].shape, (224, 224, 3))
        self.assertEqual(v[0].dtype, np.float32)


if __name__ == "__main__":
    unittest.main()
