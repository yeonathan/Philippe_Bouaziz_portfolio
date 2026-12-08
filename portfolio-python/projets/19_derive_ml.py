"""Surveiller une dérive de la répartition des segments reçus par un modèle."""
import argparse
from collections import Counter

from lire_csv import lire_lignes


def surveiller(lignes, seuil):
    groupes = {"reference": Counter(), "courante": Counter()}
    for ligne in lignes:
        effectif = int(ligne["effectif"])
        if effectif < 0 or ligne["periode"] not in groupes:
            raise ValueError("Période inconnue ou effectif négatif.")
        groupes[ligne["periode"]][ligne["segment"]] += effectif

    reference, courante = groupes["reference"], groupes["courante"]
    total_reference, total_courant = reference.total(), courante.total()
    if min(total_reference, total_courant) <= 0:
        raise ValueError("Chaque période doit contenir au moins une observation.")

    ecarts = []
    for segment in sorted(reference.keys() | courante.keys()):
        avant = reference[segment] / total_reference
        apres = courante[segment] / total_courant
        ecarts.append(abs(apres - avant))
        print(f"{segment} | référence {avant:.0%} | courante {apres:.0%}")

    distance = sum(ecarts) / 2
    statut = "alerte de dérive" if distance + 1e-12 >= seuil else "sous le seuil"
    print(f"Distance de variation totale : {distance:.1%} | seuil : {seuil:.1%} | {statut}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--csv", default="derive_ml.csv")
    parser.add_argument("--seuil", type=float, default=0.10)
    args = parser.parse_args()
    if not 0 < args.seuil <= 1:
        parser.error("--seuil doit être dans l’intervalle ]0, 1]")
    surveiller(lire_lignes(args.csv), args.seuil)
