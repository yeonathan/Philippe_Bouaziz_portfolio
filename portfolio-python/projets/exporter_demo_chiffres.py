"""Exporter le réseau du projet 04 et des exemples de test pour GitHub Pages."""

import base64
import json
from pathlib import Path
from runpy import run_path

import numpy as np


def encoder(valeurs):
    """Sérialiser les poids en float32 little-endian."""
    return base64.b64encode(np.asarray(valeurs, dtype="<f4").tobytes()).decode("ascii")


if __name__ == "__main__":
    projet = Path(__file__).with_name("04_chiffres.py")
    resultats = run_path(str(projet))
    normalisation, reseau = resultats["modele"].steps
    scaler = normalisation[1]
    mlp = reseau[1]
    x_test, y_test = resultats["x_test"], resultats["y_test"]
    exemples = []

    for chiffre in mlp.classes_:
        index = np.flatnonzero(y_test == chiffre)[0]
        image = x_test[index]
        exemples.append({
            "label": int(chiffre),
            "pixels": image.astype(int).tolist(),
            "prediction": int(resultats["modele"].predict([image])[0]),
        })

    donnees = {
        "mean": scaler.mean_.tolist(),
        "scale": scaler.scale_.tolist(),
        "classes": mlp.classes_.tolist(),
        "layers": [
            {"weights": encoder(poids), "bias": biais.tolist()}
            for poids, biais in zip(mlp.coefs_, mlp.intercepts_)
        ],
        "examples": exemples,
    }
    destination = projet.resolve().parents[2] / "demos" / "chiffres" / "modele.json"
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(donnees, separators=(",", ":")) + "\n", encoding="utf-8")
    print(destination)
