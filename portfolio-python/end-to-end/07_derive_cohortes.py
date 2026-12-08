"""Comparer la distribution des services de deux cohortes d’ancienneté."""
import pandas as pd

from commun import charger_telco, executer


def traiter():
    """Détecter des écarts de composition en utilisant une distance explicite."""
    df = charger_telco()
    recente = df[df["tenure"] <= 12]
    historique = df[df["tenure"] > 12]
    seuil = 0.15
    lignes = []
    for colonne in ("Contract", "InternetService", "PaymentMethod", "TechSupport"):
        avant = historique[colonne].value_counts(normalize=True)
        apres = recente[colonne].value_counts(normalize=True)
        distance = float(avant.sub(apres, fill_value=0).abs().sum() / 2)
        lignes.append({"variable": colonne, "distance": distance, "alerte": distance >= seuil})
    tableau = pd.DataFrame(lignes).sort_values("distance", ascending=False)
    return {
        "clients_anciennete_jusqua_12_mois": len(recente), "clients_anciennete_plus_de_12_mois": len(historique),
        "seuil": seuil, "alertes": tableau.loc[tableau["alerte"], "variable"].tolist(),
        "protocole": "Comparaison de cohortes dans un seul instantané",
    }, tableau


if __name__ == "__main__":
    executer("07_derive_cohortes", traiter)
