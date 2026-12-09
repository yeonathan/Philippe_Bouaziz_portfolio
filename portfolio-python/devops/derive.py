"""Mesure de la dérive de répartition entre deux échantillons."""
from collections import Counter

from .commun import lire


def analyser():
    populations = {"reference": Counter(), "courante": Counter()}
    for ligne in lire("derive_ml.csv"):
        populations[ligne["periode"]][ligne["segment"]] += int(ligne["effectif"])
    ref, act = populations["reference"], populations["courante"]
    ecarts = [{"libelle": k, "valeur": round(abs(act[k] / act.total() - ref[k] / ref.total()) * 100, 6)}
              for k in sorted(ref.keys() | act.keys())]
    distance = sum(ligne["valeur"] for ligne in ecarts) / 2
    seuil = 10.0
    return {"indicateurs": {"distance_pct": distance, "seuil_pct": seuil, "alerte": distance >= seuil},
            "serie": ecarts, "unite": "points de pourcentage"}
