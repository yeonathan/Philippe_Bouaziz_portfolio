"""Préparer deux jeux de données pour le tableau de bord EDA hors ligne."""
import argparse
import json
from pathlib import Path
from lire_csv import lire_lignes

ESPECES = ("setosa", "versicolor", "virginica")
MESURES = ("longueur_sepale", "largeur_sepale", "longueur_petale", "largeur_petale")


def jeux_de_donnees():
    fleurs = [
        {"groupe": ESPECES[int(ligne["espece"])], "dimensions": [float(ligne[mesure]) for mesure in MESURES]}
        for ligne in lire_lignes("iris.csv")
    ]
    ventes = [
        {"mois": ligne["mois"], "produit": ligne["produit"], "unites": int(ligne["unites"]), "prix": float(ligne["prix_unitaire"])}
        for ligne in lire_lignes("../notebooks/ventes_exemple.csv")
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
