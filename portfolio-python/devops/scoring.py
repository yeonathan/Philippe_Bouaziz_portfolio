"""Inférence logistique sur un exemple synthétique de résiliation."""
import json
import math

from .commun import RACINE


def analyser(anciennete=12, tickets=4):
    if not 0 <= anciennete <= 120 or not 0 <= tickets <= 100:
        raise ValueError("Ancienneté de 0 à 120 mois et tickets de 0 à 100.")
    modele = json.loads((RACINE / "modele.json").read_text())
    b1, b2 = modele["coefficients"]
    logit = modele["interception"] + b1 * anciennete + b2 * tickets
    proba = 1 / (1 + math.exp(-logit))
    return {"indicateurs": {"anciennete_mois": anciennete, "tickets": tickets,
                            "score": round(proba, 6), "version_modele": modele["version"]},
            "serie": [{"libelle": "Risque simulé", "valeur": round(proba * 100, 2)}],
            "unite": "%"}
