"""Préparer une liste CRM de clients prioritaires avec un seuil et un quota."""
from commun import VARIABLES, charger_telco, classification, executer, partition


def scorer(modele, lot, quota, seuil):
    if not lot["customerID"].is_unique or lot["customerID"].isna().any():
        raise ValueError("Le lot contient des identifiants invalides.")
    x = lot[VARIABLES]
    if x.isna().any().any():
        raise ValueError("Le lot contient des champs obligatoires manquants.")
    scores = modele.predict_proba(x)[:, 1]
    tableau = lot[["customerID"]].assign(score=scores)
    eligibles = tableau.loc[tableau["score"] >= seuil]
    return eligibles.sort_values(["score", "customerID"], ascending=[False, True]).head(quota)


def traiter():
    """Rejouer un export de scoring sur un lot tenu à l’écart et sans étiquettes."""
    train, _, test = partition(charger_telco())
    lot = test[["customerID", *VARIABLES]]
    quota, seuil = 100, 0.50
    tableau = scorer(classification(train), lot, quota, seuil)
    return {
        "clients_recus": len(lot), "clients_exportes": len(tableau),
        "quota": quota, "seuil": seuil, "cible_incluse_dans_export": False,
    }, tableau


if __name__ == "__main__":
    executer("08_scoring_par_lot", traiter)
