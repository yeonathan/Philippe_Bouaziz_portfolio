"""Contrôle des transactions avant chargement."""
from collections import Counter
from decimal import Decimal, InvalidOperation

from .commun import lire


def analyser():
    lignes = lire("qualite.csv")
    anomalies = Counter()
    vus = set()
    for ligne in lignes:
        identifiant = ligne["id"].strip()
        if not identifiant:
            anomalies["Identifiants manquants"] += 1
        elif identifiant in vus:
            anomalies["Doublons"] += 1
        vus.add(identifiant)
        try:
            montant = Decimal(ligne["montant"])
            if not montant.is_finite() or montant < 0:
                anomalies["Montants invalides"] += 1
        except InvalidOperation:
            anomalies["Montants invalides"] += 1
    return {"indicateurs": {"lignes": len(lignes), "anomalies": anomalies.total()},
            "serie": [{"libelle": k, "valeur": v} for k, v in sorted(anomalies.items())],
            "unite": "anomalies"}
