"""Préparer deux jeux de données pour le tableau de bord EDA hors ligne."""
import argparse
import json
from pathlib import Path
from random import Random

from sklearn.datasets import load_iris


def jeux_de_donnees():
    iris = load_iris()
    fleurs = [
        {"groupe": str(iris.target_names[espece]), "dimensions": valeurs.tolist()}
        for valeurs, espece in zip(iris.data, iris.target)
    ]
    rng = Random(42)
    ventes = [
        {
            "mois": f"2025-{mois:02d}",
            "produit": produit,
            "unites": rng.randint(28, 64) + (mois in (11, 12)) * 20,
            "prix": prix,
        }
        for mois in range(1, 13)
        for produit, prix in [("Café", 8.5), ("Thé", 6.2), ("Chocolat", 5.9)]
    ]
    return {"iris": fleurs, "ventes": ventes}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--sortie", type=Path,
        default=Path(__file__).resolve().parents[1] / "dashboard" / "donnees.js",
    )
    args = parser.parse_args()
    args.sortie.parent.mkdir(parents=True, exist_ok=True)
    contenu = json.dumps(jeux_de_donnees(), ensure_ascii=False)
    args.sortie.write_text(f"const donnees = {contenu};\n", encoding="utf-8")
    print(f"Données du dashboard écrites dans {args.sortie}")
