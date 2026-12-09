"""Agrégation mensuelle des ventes avec calcul décimal."""
from collections import defaultdict
from decimal import Decimal

from .commun import lire


def analyser():
    lignes = lire("transactions.csv")
    mois = defaultdict(Decimal)
    for ligne in lignes:
        mois[ligne["date"][:7]] += int(ligne["quantite"]) * Decimal(ligne["prix"])
    return {"indicateurs": {"transactions": len(lignes), "total_eur": float(sum(mois.values()))},
            "serie": [{"libelle": k, "valeur": float(v)} for k, v in sorted(mois.items())],
            "unite": "€"}
